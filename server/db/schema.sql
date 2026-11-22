-- ============================================================================
-- UpToSkills & UpToSkills Interns OS PostgreSQL Database Schema
-- Version: 2.4.0 Production Specification
-- Target Engine: PostgreSQL 14+ / Supabase / Neon / CockroachDB
-- ============================================================================

-- Extensions (UUID generation)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(32) NOT NULL DEFAULT 'candidate' CHECK (role IN ('candidate', 'intern', 'team_lead', 'admin', 'corporate', 'campus', 'guest')),
    avatar VARCHAR(512),
    coins INTEGER NOT NULL DEFAULT 20,
    xp INTEGER NOT NULL DEFAULT 100,
    profile_progress INTEGER NOT NULL DEFAULT 15,
    intern_id VARCHAR(64),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_intern_id ON users(intern_id);

-- 2. User Sessions & Auth Tokens
CREATE TABLE IF NOT EXISTS sessions (
    token VARCHAR(128) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(32) NOT NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    avatar VARCHAR(512),
    intern_id VARCHAR(64),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);

-- 3. Intern Tasks & Proof Submissions
CREATE TABLE IF NOT EXISTS tasks (
    id VARCHAR(64) PRIMARY KEY,
    intern_id VARCHAR(64) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    domain VARCHAR(128) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'submitted', 'approved', 'rejected')),
    deadline DATE NOT NULL,
    proof_url VARCHAR(512),
    proof_notes TEXT,
    rating NUMERIC(3, 1),
    feedback TEXT,
    submitted_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_tasks_intern_id ON tasks(intern_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);

-- 4. Intern Requests & Leaves
CREATE TABLE IF NOT EXISTS requests (
    id VARCHAR(64) PRIMARY KEY,
    intern_id VARCHAR(64) NOT NULL,
    intern_name VARCHAR(255) NOT NULL,
    type VARCHAR(32) NOT NULL CHECK (type IN ('leave', 'dispensation', 'escalation', 'technical')),
    reason TEXT NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    start_date DATE,
    end_date DATE,
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP WITH TIME ZONE,
    reviewed_by VARCHAR(64)
);

CREATE INDEX IF NOT EXISTS idx_requests_intern_id ON requests(intern_id);
CREATE INDEX IF NOT EXISTS idx_requests_status ON requests(status);

-- 5. Competitions & Hackathons
CREATE TABLE IF NOT EXISTS competitions (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    type VARCHAR(32) NOT NULL CHECK (type IN ('Hackathon', 'CTF', 'Coding', 'Design')),
    mode VARCHAR(32) NOT NULL CHECK (mode IN ('Online', 'Offline', 'Hybrid')),
    date VARCHAR(64) NOT NULL,
    registered BOOLEAN NOT NULL DEFAULT FALSE,
    banner_url VARCHAR(512),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Knowledge Documents (Admin Dynamic Ingestion)
CREATE TABLE IF NOT EXISTS knowledge_documents (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(64) NOT NULL,
    audience VARCHAR(32) NOT NULL CHECK (audience IN ('public', 'interns_os', 'shared', 'admin')),
    content TEXT NOT NULL,
    tags TEXT[] NOT NULL DEFAULT '{}',
    source_url VARCHAR(512) NOT NULL DEFAULT 'https://uptoskills.com',
    is_custom BOOLEAN NOT NULL DEFAULT TRUE,
    version INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_knowledge_audience ON knowledge_documents(audience);
CREATE INDEX IF NOT EXISTS idx_knowledge_category ON knowledge_documents(category);

-- Initial Master Seed Records (Idempotent INSERT ON CONFLICT DO NOTHING)
INSERT INTO users (id, name, email, password_hash, role, coins, xp, profile_progress, intern_id)
VALUES 
    ('usr-kapil-01', 'Kapil Deb Biswas ⭐', 'bhimchandrabiswas26@gmail.com', 'hash_59b3922e', 'intern', 80, 1450, 28, 'INT-2026-904'),
    ('usr-admin-01', 'UpToSkills Administrator', 'admin@uptoskills.com', 'hash_89849fa', 'admin', 500, 5000, 100, NULL),
    ('usr-candidate-01', 'Demo Student', 'student@example.com', 'hash_3697e884', 'candidate', 40, 320, 45, NULL)
ON CONFLICT (email) DO NOTHING;

INSERT INTO tasks (id, intern_id, title, description, domain, status, deadline, proof_url, proof_notes, rating, feedback)
VALUES
    ('TASK-101', 'INT-2026-904', 'Build Responsive Navigation & Mobile Menu Bar', 'Implement desktop navigation and accessible drawer menu using TailwindCSS.', 'Frontend Engineering', 'approved', '2026-11-20', 'https://github.com/kapildebbiswas97-creator/uptoskills-recreation/pull/1', 'All 5 viewports verified with 0 overflow.', 9.5, 'Excellent attention to responsive token sizing and zero-layout shift.'),
    ('TASK-102', 'INT-2026-904', 'Integrate Hybrid RAG Engine and Dual Assistant Models', 'Build BM25 and vector semantic search pipeline for both Public and Interns OS assistants.', 'AI / Full Stack', 'in_progress', '2026-11-25', NULL, NULL, NULL, NULL),
    ('TASK-103', 'INT-2026-904', 'Implement User Dashboard and Quick Actions Grid', 'Build the 3-column dashboard matching Screenshot 4 with Registered Competitions and Quick Actions.', 'UI/UX & Frontend', 'pending', '2026-11-28', NULL, NULL, NULL, NULL)
ON CONFLICT (id) DO NOTHING;

INSERT INTO competitions (id, title, type, mode, date, registered)
VALUES
    ('comp-01', 'CODEFEST 2026 National Hackathon', 'Hackathon', 'Online', 'Dec 15, 2026', false),
    ('comp-02', 'Evil Trust CTF Security Challenge', 'CTF', 'Online', 'Oct 24, 2026', false),
    ('comp-03', 'Startupthon 2.0 Venture Pitch', 'Coding', 'Hybrid', 'Jan 10, 2027', false)
ON CONFLICT (id) DO NOTHING;
