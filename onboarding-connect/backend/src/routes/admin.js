const express = require('express');
const supabase = require('../services/supabase');
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');

const router = express.Router();

// GET /api/admin/leaderboard — full leaderboard with participant details
router.get('/leaderboard', auth, adminOnly, async (req, res) => {
  const { data, error } = await supabase
    .from('leaderboard')
    .select('*, participants(full_name, employee_id, department, email, batch)')
    .order('rank');

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// GET /api/admin/top-candidates — top 5 with full profiles
router.get('/top-candidates', auth, adminOnly, async (req, res) => {
  const { data, error } = await supabase
    .from('leaderboard')
    .select('*, participants(full_name, employee_id, department, email, batch)')
    .eq('is_top_candidate', true)
    .order('rank')
    .limit(5);

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

module.exports = router;
