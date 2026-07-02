const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const supabase = require('../services/supabase');
const { extractTextFromPDF } = require('../services/pdfParser');
const { generateQuestionsFromText } = require('../services/gemini');
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');

const router = express.Router();

const upload = multer({
  dest: path.join(__dirname, '../../uploads/'),
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Only PDF files are accepted'));
  },
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB
});

// POST /api/sessions — create a new session (admin)
router.post('/', auth, adminOnly, async (req, res) => {
  const { title, presenter_name, session_date } = req.body;
  if (!title) return res.status(400).json({ error: 'title is required' });

  const { data, error } = await supabase
    .from('sessions')
    .insert({ title, presenter_name, session_date, status: 'draft' })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
});

// GET /api/sessions — list all sessions (admin)
router.get('/', auth, adminOnly, async (req, res) => {
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// GET /api/sessions/:id — single session detail (admin)
router.get('/:id', auth, adminOnly, async (req, res) => {
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .eq('id', req.params.id)
    .single();

  if (error || !data) return res.status(404).json({ error: 'Session not found' });
  res.json(data);
});

// POST /api/sessions/:id/upload — upload PDF and trigger Gemini pipeline (admin)
router.post('/:id/upload', auth, adminOnly, upload.single('pdf'), async (req, res) => {
  const { id } = req.params;

  if (!req.file) return res.status(400).json({ error: 'No PDF file uploaded' });

  // Mark session as processing
  await supabase.from('sessions').update({ status: 'processing' }).eq('id', id);

  const filePath = req.file.path;

  try {
    // 1. Extract text from PDF
    const pptText = await extractTextFromPDF(filePath);
    if (!pptText || pptText.trim().length < 100) {
      throw new Error('PDF appears to be empty or image-only. Please export the PPT as a text-selectable PDF.');
    }

    // 2. Generate questions with Gemini
    const { session_summary, questions } = await generateQuestionsFromText(pptText);

    // 3. Save questions to DB (approved: false — admin must review)
    const rows = questions.map((q, i) => ({
      session_id: id,
      question_text: q.question_text,
      question_type: q.question_type,
      options: q.options,
      correct_answer: q.correct_answer,
      explanation: q.explanation,
      difficulty: q.difficulty,
      approved: false,
      display_order: q.display_order ?? i + 1,
    }));

    const { error: qErr } = await supabase.from('questions').insert(rows);
    if (qErr) throw qErr;

    // 4. Update session with summary and status
    await supabase
      .from('sessions')
      .update({ session_summary, status: 'ready', ppt_url: req.file.originalname })
      .eq('id', id);

    res.json({ message: 'Questions generated successfully', count: rows.length, session_summary });
  } catch (err) {
    // Revert status on failure
    await supabase.from('sessions').update({ status: 'draft' }).eq('id', id);
    res.status(500).json({ error: err.message });
  } finally {
    // Clean up temp file
    fs.unlink(filePath, () => {});
  }
});

// PATCH /api/sessions/:id/unlock — unlock session for participants (admin)
router.patch('/:id/unlock', auth, adminOnly, async (req, res) => {
  const { id } = req.params;

  // Check there are approved questions
  const { data: questions } = await supabase
    .from('questions')
    .select('id')
    .eq('session_id', id)
    .eq('approved', true);

  if (!questions || questions.length === 0) {
    return res.status(400).json({ error: 'Approve at least one question before unlocking' });
  }

  const { data, error } = await supabase
    .from('sessions')
    .update({ status: 'unlocked', unlock_time: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// PATCH /api/sessions/:id/close — close a session (admin)
router.patch('/:id/close', auth, adminOnly, async (req, res) => {
  const { data, error } = await supabase
    .from('sessions')
    .update({ status: 'closed' })
    .eq('id', req.params.id)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// GET /api/sessions/:id/analytics — analytics for a session (admin)
router.get('/:id/analytics', auth, adminOnly, async (req, res) => {
  const { id } = req.params;

  const { data: questions } = await supabase
    .from('questions')
    .select('id, question_text, display_order')
    .eq('session_id', id)
    .eq('approved', true)
    .order('display_order');

  const { data: responses } = await supabase
    .from('responses')
    .select('*')
    .eq('session_id', id);

  if (!responses) return res.json({ questions: [], responses: [] });

  const totalParticipants = [...new Set(responses.map(r => r.participant_id))].length;

  const questionStats = questions.map(q => {
    const qResponses = responses.filter(r => r.question_id === q.id);
    const correct = qResponses.filter(r => r.is_correct).length;
    const avgTime = qResponses.length
      ? qResponses.reduce((s, r) => s + (r.time_taken_seconds || 0), 0) / qResponses.length
      : 0;
    return {
      question_id: q.id,
      question_text: q.question_text,
      display_order: q.display_order,
      total_responses: qResponses.length,
      correct_count: correct,
      correct_pct: qResponses.length ? Math.round((correct / qResponses.length) * 100) : 0,
      avg_time_seconds: Math.round(avgTime),
    };
  });

  const hardest = [...questionStats].sort((a, b) => a.correct_pct - b.correct_pct)[0];

  // Slow responders: participants who took >45s on 3+ questions
  const participantSlowCounts = {};
  responses.forEach(r => {
    if (r.time_taken_seconds > 45) {
      participantSlowCounts[r.participant_id] = (participantSlowCounts[r.participant_id] || 0) + 1;
    }
  });
  const slowResponders = Object.entries(participantSlowCounts)
    .filter(([, count]) => count >= 3)
    .map(([participant_id, slow_count]) => ({ participant_id, slow_count }));

  const completedCount = [...new Set(
    responses.filter(r => r.is_correct !== null).map(r => r.participant_id)
  )].length;

  const avgScore = totalParticipants
    ? responses.filter(r => r.is_correct).length / totalParticipants
    : 0;

  res.json({
    total_participants: totalParticipants,
    completed_count: completedCount,
    completion_rate: totalParticipants ? Math.round((completedCount / totalParticipants) * 100) : 0,
    average_score: Math.round(avgScore * 10) / 10,
    question_stats: questionStats,
    hardest_question: hardest || null,
    slow_responders: slowResponders,
  });
});

module.exports = router;
