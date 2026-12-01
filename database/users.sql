CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'visitor'
    CHECK (role IN ('visitor', 'admin')),
  created_at TIMESTAMP DEFAULT NOW()
);