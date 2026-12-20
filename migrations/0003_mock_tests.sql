-- Student registration, mock-test attempts, and lightweight click/UTM analytics
-- for /ielts-test/, /reading-test/, /listening-test/.
-- Applied with: wrangler d1 migrations apply DB [--local|--remote]

CREATE TABLE mock_leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_content TEXT,
  utm_term TEXT,
  referrer TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE mock_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lead_id INTEGER NOT NULL REFERENCES mock_leads(id),
  test_id TEXT NOT NULL,
  skill TEXT NOT NULL,
  score INTEGER NOT NULL,
  total INTEGER NOT NULL,
  band REAL NOT NULL,
  time_spent_seconds INTEGER NOT NULL,
  wrong_numbers TEXT NOT NULL,
  top_traps TEXT NOT NULL,
  answers TEXT NOT NULL,
  submitted_at TEXT NOT NULL
);

CREATE INDEX mock_attempts_by_lead ON mock_attempts (lead_id, submitted_at DESC);
CREATE INDEX mock_attempts_by_test ON mock_attempts (test_id, submitted_at DESC);

CREATE TABLE mock_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event TEXT NOT NULL,
  page TEXT NOT NULL,
  target TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_content TEXT,
  utm_term TEXT,
  referrer TEXT,
  visitor_id TEXT,
  lead_id INTEGER REFERENCES mock_leads(id),
  created_at TEXT NOT NULL
);

CREATE INDEX mock_events_by_time ON mock_events (created_at DESC);
CREATE INDEX mock_events_by_utm ON mock_events (utm_source, event);
