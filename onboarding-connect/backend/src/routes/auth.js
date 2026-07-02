const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const supabase = require('../services/supabase');

const router = express.Router();

function makeToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.full_name },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// POST /api/auth/register — new hire self-registration
router.post('/register', async (req, res) => {
  const { full_name, email, password, employee_id, department, batch } = req.body;

  if (!full_name || !email || !password || !employee_id) {
    return res.status(400).json({ error: 'full_name, email, password, employee_id are required' });
  }

  try {
    // Check email not already taken
    const { data: existing } = await supabase
      .from('participants')
      .select('id')
      .eq('email', email)
      .single();

    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const password_hash = await bcrypt.hash(password, 10);

    const { data: participant, error } = await supabase
      .from('participants')
      .insert({
        full_name,
        email,
        password_hash,
        employee_id,
        department: department || null,
        batch: batch || 'Batch-June-2025',
        role: 'participant',
      })
      .select()
      .single();

    if (error) throw error;

    // Create empty leaderboard entry for this participant
    await supabase.from('leaderboard').insert({ participant_id: participant.id, batch: participant.batch });

    const token = makeToken(participant);
    res.status(201).json({ token, user: { id: participant.id, name: participant.full_name, email: participant.email, role: 'participant' } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/login — works for both participants and admins
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'email and password are required' });
  }

  try {
    // Try participants first
    let user = null;
    let table = 'participants';

    const { data: participant } = await supabase
      .from('participants')
      .select('*')
      .eq('email', email)
      .single();

    if (participant) {
      user = participant;
    } else {
      // Try admins
      const { data: admin } = await supabase
        .from('admins')
        .select('*')
        .eq('email', email)
        .single();
      if (admin) { user = admin; table = 'admins'; }
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = makeToken(user);
    res.json({ token, user: { id: user.id, name: user.full_name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/admin/create — create an admin account (protected: only if no admin exists yet, or called internally)
router.post('/admin/create', async (req, res) => {
  const { full_name, email, password, secret } = req.body;

  // Simple one-time secret guard so this endpoint can't be abused
  if (secret !== process.env.JWT_SECRET) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  if (!full_name || !email || !password) {
    return res.status(400).json({ error: 'full_name, email, password are required' });
  }

  try {
    const password_hash = await bcrypt.hash(password, 10);
    const { data: admin, error } = await supabase
      .from('admins')
      .insert({ full_name, email, password_hash, role: 'admin' })
      .select()
      .single();

    if (error) throw error;

    const token = makeToken(admin);
    res.status(201).json({ token, user: { id: admin.id, name: admin.full_name, email: admin.email, role: 'admin' } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
