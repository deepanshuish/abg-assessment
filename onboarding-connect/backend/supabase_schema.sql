-- ============================================================
-- Onboarding Connect — Supabase Schema
-- Run this entire file in Supabase → SQL Editor → New Query
-- ============================================================

-- Sessions table
CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  presenter_name TEXT,
  session_date DATE,
  ppt_url TEXT,
  session_summary TEXT,
  status TEXT DEFAULT 'draft',
  -- draft | processing | ready | unlocked | closed
  unlock_time TIMESTAMP,
  deadline_minutes INT DEFAULT 5,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Questions table
CREATE TABLE IF NOT EXISTS questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  question_type TEXT,
  -- 'mcq' | 'scenario' | 'true_false' | 'reflection'
  options JSONB,
  correct_answer TEXT,
  explanation TEXT,
  difficulty TEXT DEFAULT 'medium',
  approved BOOLEAN DEFAULT false,
  display_order INT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Participants table
-- Note: id is UUID but NOT auto-generated — it will match the auth user id
CREATE TABLE IF NOT EXISTS participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  employee_id TEXT UNIQUE,
  department TEXT,
  batch TEXT DEFAULT 'Batch-June-2025',
  email TEXT UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT DEFAULT 'participant',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Admin users table
CREATE TABLE IF NOT EXISTS admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT DEFAULT 'admin',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Responses table
CREATE TABLE IF NOT EXISTS responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id UUID REFERENCES participants(id),
  question_id UUID REFERENCES questions(id),
  session_id UUID REFERENCES sessions(id),
  selected_answer TEXT,
  is_correct BOOLEAN,
  time_taken_seconds INT,
  is_slow_response BOOLEAN DEFAULT false,
  started_at TIMESTAMP,
  answered_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Leaderboard table
CREATE TABLE IF NOT EXISTS leaderboard (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id UUID REFERENCES participants(id) UNIQUE,
  batch TEXT DEFAULT 'Batch-June-2025',
  total_score INT DEFAULT 0,
  total_questions_attempted INT DEFAULT 0,
  total_correct INT DEFAULT 0,
  average_time_seconds FLOAT,
  sessions_completed INT DEFAULT 0,
  rank INT,
  is_top_candidate BOOLEAN DEFAULT false,
  last_updated TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_questions_session_id ON questions(session_id);
CREATE INDEX IF NOT EXISTS idx_responses_participant_id ON responses(participant_id);
CREATE INDEX IF NOT EXISTS idx_responses_session_id ON responses(session_id);
CREATE INDEX IF NOT EXISTS idx_leaderboard_rank ON leaderboard(rank);

-- Disable RLS for all tables (we use the service key on the backend)
ALTER TABLE sessions DISABLE ROW LEVEL SECURITY;
ALTER TABLE questions DISABLE ROW LEVEL SECURITY;
ALTER TABLE participants DISABLE ROW LEVEL SECURITY;
ALTER TABLE admins DISABLE ROW LEVEL SECURITY;
ALTER TABLE responses DISABLE ROW LEVEL SECURITY;
ALTER TABLE leaderboard DISABLE ROW LEVEL SECURITY;

-- Confirm success
SELECT 'Schema created successfully!' AS result;
