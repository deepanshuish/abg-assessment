const express = require('express');
const supabase = require('../services/supabase');
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');

const router = express.Router();

// GET /api/sessions/:sessionId/questions — list questions for a session (admin)
router.get('/sessions/:sessionId/questions', auth, adminOnly, async (req, res) => {
  const { data, error } = await supabase
    .from('questions')
    .select('*')
    .eq('session_id', req.params.sessionId)
    .order('display_order');

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// PATCH /api/questions/:id — edit or approve a question (admin)
router.patch('/:id', auth, adminOnly, async (req, res) => {
  const allowed = ['question_text', 'options', 'correct_answer', 'explanation', 'difficulty', 'approved', 'display_order'];
  const updates = {};
  allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });

  const { data, error } = await supabase
    .from('questions')
    .update(updates)
    .eq('id', req.params.id)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// DELETE /api/questions/:id — delete a question (admin)
router.delete('/:id', auth, adminOnly, async (req, res) => {
  const { error } = await supabase.from('questions').delete().eq('id', req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ message: 'Question deleted' });
});

module.exports = router;
