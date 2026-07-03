const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const express = require('express');
const cors = require('cors');
const supabase = require('./services/supabase');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', app: 'Onboarding Connect API', timestamp: new Date() });
});

// Database connection test
app.get('/health/db', async (req, res) => {
  try {
    const { data, error } = await supabase.from('sessions').select('count').limit(1);
    if (error) throw error;
    res.json({ status: 'ok', message: 'Supabase connected successfully' });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/sessions', require('./routes/sessions'));
app.use('/api/questions', require('./routes/questions'));
app.use('/api', require('./routes/questions')); // also mounts /api/sessions/:id/questions
app.use('/api/participant', require('./routes/participant'));
app.use('/api/admin', require('./routes/admin'));

app.listen(PORT, () => {
  console.log(`Onboarding Connect API running on http://localhost:${PORT}`);
});
