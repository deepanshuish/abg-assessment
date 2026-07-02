const express = require('express');
const supabase = require('../services/supabase');
const auth = require('../middleware/auth');
const { recalculateLeaderboard } = require('../services/leaderboard');

const router = express.Router();

// GET /api/participant/sessions — list sessions visible to participant
router.get('/sessions', auth, async (req, res) => {
  const { data: sessions, error } = await supabase
    .from('sessions')
    .select('id, title, presenter_name, session_date, status, unlock_time, deadline_minutes, session_summary')
    .in('status', ['unlocked', 'closed'])
    .order('session_date', { ascending: true });

  if (error) return res.status(500).json({ error: error.message });

  // For each session, check if participant already completed it
  const participantId = req.user.id;
  const sessionIds = sessions.map(s => s.id);

  let completedSessionIds = new Set();
  if (sessionIds.length > 0) {
    const { data: responses } = await supabase
      .from('responses')
      .select('session_id')
      .eq('participant_id', participantId)
      .in('session_id', sessionIds);

    if (responses) {
      responses.forEach(r => completedSessionIds.add(r.session_id));
    }
  }

  const result = sessions.map(s => ({
    ...s,
    completed: completedSessionIds.has(s.id),
    is_active: s.status === 'unlocked',
  }));

  res.json(result);
});

// GET /api/participant/sessions/:id/start — get questions (enforces 5-min window)
router.get('/sessions/:id/start', auth, async (req, res) => {
  const { id } = req.params;
  const participantId = req.user.id;

  const { data: session } = await supabase
    .from('sessions')
    .select('*')
    .eq('id', id)
    .single();

  if (!session) return res.status(404).json({ error: 'Session not found' });
  if (session.status !== 'unlocked') return res.status(403).json({ error: 'This session is not currently open' });

  // Check if already completed
  const { data: existing } = await supabase
    .from('responses')
    .select('id')
    .eq('participant_id', participantId)
    .eq('session_id', id)
    .limit(1);

  if (existing && existing.length > 0) {
    return res.status(409).json({ error: 'You have already completed this session interaction' });
  }

  const { data: questions } = await supabase
    .from('questions')
    .select('id, question_text, question_type, options, difficulty, display_order')
    .eq('session_id', id)
    .eq('approved', true)
    .order('display_order');

  const deadlineMs = (session.deadline_minutes || 5) * 60 * 1000;
  const serverStartTime = new Date().toISOString();
  const deadline = new Date(Date.now() + deadlineMs).toISOString();

  res.json({ session, questions, server_start_time: serverStartTime, deadline });
});

// POST /api/participant/respond — submit one answer
router.post('/respond', auth, async (req, res) => {
  const { question_id, session_id, selected_answer, time_taken_seconds, started_at } = req.body;
  const participantId = req.user.id;

  if (!question_id || !session_id) {
    return res.status(400).json({ error: 'question_id and session_id are required' });
  }

  // Fetch correct answer + explanation (returned to frontend after submission)
  const { data: question } = await supabase
    .from('questions')
    .select('correct_answer, question_type, explanation, options')
    .eq('id', question_id)
    .single();

  if (!question) return res.status(404).json({ error: 'Question not found' });

  const is_correct = question.question_type === 'reflection'
    ? null
    : selected_answer?.toUpperCase() === question.correct_answer?.toUpperCase();

  const is_slow_response = time_taken_seconds > 45;

  const { data, error } = await supabase
    .from('responses')
    .insert({
      participant_id: participantId,
      question_id,
      session_id,
      selected_answer,
      is_correct,
      time_taken_seconds: time_taken_seconds || null,
      is_slow_response,
      started_at: started_at || null,
      answered_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });

  // Include correct_answer + explanation so the UI can show feedback
  res.status(201).json({
    ...data,
    correct_answer: question.correct_answer,
    explanation: question.explanation,
  });
});

// POST /api/participant/sessions/:id/complete — mark done, trigger leaderboard recalc
router.post('/sessions/:id/complete', auth, async (req, res) => {
  const { id } = req.params;
  const participantId = req.user.id;
  const batch = req.user.batch || 'Batch-June-2025';

  // Get participant's batch from DB (more reliable than JWT)
  const { data: participant } = await supabase
    .from('participants')
    .select('batch')
    .eq('id', participantId)
    .single();

  const participantBatch = participant?.batch || batch;

  // Trigger leaderboard recalculation
  await recalculateLeaderboard(participantId, participantBatch);

  // Fetch their updated rank
  const { data: lb } = await supabase
    .from('leaderboard')
    .select('rank, total_score, total_correct, total_questions_attempted, is_top_candidate, sessions_completed')
    .eq('participant_id', participantId)
    .single();

  res.json({ message: 'Session completed', leaderboard: lb });
});

// GET /api/participant/sessions/:id/result — get result for a completed session
router.get('/sessions/:id/result', auth, async (req, res) => {
  const { id } = req.params;
  const participantId = req.user.id;

  const { data: responses } = await supabase
    .from('responses')
    .select('*, questions(question_text, question_type, correct_answer, explanation, options)')
    .eq('participant_id', participantId)
    .eq('session_id', id);

  if (!responses || responses.length === 0) {
    return res.status(404).json({ error: 'No responses found for this session' });
  }

  const correct = responses.filter(r => r.is_correct === true).length;
  const total = responses.filter(r => r.questions?.question_type !== 'reflection').length;
  const avgTime = responses
    .map(r => r.time_taken_seconds)
    .filter(Boolean)
    .reduce((a, b, _, arr) => a + b / arr.length, 0);

  // Batch average time from all responses in this session
  const { data: allResponses } = await supabase
    .from('responses')
    .select('time_taken_seconds')
    .eq('session_id', id)
    .not('time_taken_seconds', 'is', null);

  const batchAvgTime = allResponses?.length
    ? allResponses.reduce((a, r) => a + r.time_taken_seconds, 0) / allResponses.length
    : null;

  const fasterThanPct = batchAvgTime
    ? Math.round(((batchAvgTime - avgTime) / batchAvgTime) * 100)
    : null;

  const { data: lb } = await supabase
    .from('leaderboard')
    .select('rank, total_score, is_top_candidate')
    .eq('participant_id', participantId)
    .single();

  const { data: totalParticipants } = await supabase
    .from('leaderboard')
    .select('id', { count: 'exact' });

  res.json({
    responses,
    summary: {
      correct,
      total,
      avg_time_seconds: Math.round(avgTime),
      batch_avg_time_seconds: batchAvgTime ? Math.round(batchAvgTime) : null,
      faster_than_pct: fasterThanPct,
      rank: lb?.rank || null,
      total_participants: totalParticipants?.length || 0,
      is_top_candidate: lb?.is_top_candidate || false,
    },
  });
});

// GET /api/participant/leaderboard — participant view (own rank + top 5 names only)
router.get('/leaderboard', auth, async (req, res) => {
  const participantId = req.user.id;

  const { data: myEntry } = await supabase
    .from('leaderboard')
    .select('rank, total_score, sessions_completed, is_top_candidate')
    .eq('participant_id', participantId)
    .single();

  const { data: top5 } = await supabase
    .from('leaderboard')
    .select('rank, participants(full_name, department)')
    .eq('is_top_candidate', true)
    .order('rank')
    .limit(5);

  const { count: totalParticipants } = await supabase
    .from('leaderboard')
    .select('*', { count: 'exact', head: true });

  res.json({
    my_rank: myEntry?.rank || null,
    my_score: myEntry?.total_score || 0,
    sessions_completed: myEntry?.sessions_completed || 0,
    is_top_candidate: myEntry?.is_top_candidate || false,
    total_participants: totalParticipants || 0,
    top_5: (top5 || []).map(t => ({
      rank: t.rank,
      name: t.participants?.full_name,
      department: t.participants?.department,
    })),
  });
});

module.exports = router;
