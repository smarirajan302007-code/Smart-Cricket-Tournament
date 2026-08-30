-- ==============================================================================
-- COMPLETE 1-CLICK SQL FIX FOR ROW LEVEL SECURITY (RLS) & ALL FORMS
-- Run this in your Supabase SQL Editor (SQL Editor -> New Query -> Run)
-- ==============================================================================

-- 1. Disable RLS on all tables so all operations (Matches, Teams, Players, Classes) work smoothly
ALTER TABLE IF EXISTS public.tournaments DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.teams DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.players DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.matches DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.innings DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.balls DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.match_results DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.admin_users DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.classes DISABLE ROW LEVEL SECURITY;

-- 2. Make tournament_id optional on matches and teams
ALTER TABLE IF EXISTS public.matches ALTER COLUMN tournament_id DROP NOT NULL;
ALTER TABLE IF EXISTS public.teams ALTER COLUMN tournament_id DROP NOT NULL;
ALTER TABLE IF EXISTS public.players ALTER COLUMN team_id DROP NOT NULL;
ALTER TABLE IF EXISTS public.matches ADD COLUMN IF NOT EXISTS custom_rules TEXT DEFAULT 'Official ICC T10 Rules (Max 2 overs per bowler, Powerplay 3 overs)';

-- 3. Add columns to Tournaments if not present
ALTER TABLE IF EXISTS public.tournaments ADD COLUMN IF NOT EXISTS edition TEXT DEFAULT 'Annual Sports Day';
ALTER TABLE IF EXISTS public.tournaments ADD COLUMN IF NOT EXISTS overs_limit INT DEFAULT 10;
ALTER TABLE IF EXISTS public.tournaments ADD COLUMN IF NOT EXISTS venue TEXT DEFAULT 'College Cricket Ground';
ALTER TABLE IF EXISTS public.tournaments ADD COLUMN IF NOT EXISTS format TEXT DEFAULT 'T10';

-- 4. Add Roll Number and Class Name to Players if not exists
ALTER TABLE IF EXISTS public.players ADD COLUMN IF NOT EXISTS roll_no TEXT;
ALTER TABLE IF EXISTS public.players ADD COLUMN IF NOT EXISTS class_name TEXT;
ALTER TABLE IF EXISTS public.players ADD COLUMN IF NOT EXISTS photo_url TEXT;

-- 5. Add Vice Captain and Logo to Teams if not exists
ALTER TABLE IF EXISTS public.teams ADD COLUMN IF NOT EXISTS vice_captain_id UUID;
ALTER TABLE IF EXISTS public.teams ADD COLUMN IF NOT EXISTS vice_captain_name TEXT;
ALTER TABLE IF EXISTS public.teams ADD COLUMN IF NOT EXISTS logo_url TEXT;

-- 6. Create Admin Users Table (Default credentials: admin / admin123)
CREATE TABLE IF NOT EXISTS public.admin_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    full_name TEXT DEFAULT 'Tournament Administrator',
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

INSERT INTO public.admin_users (username, password, full_name)
VALUES ('admin', 'admin123', 'Tournament Administrator')
ON CONFLICT (username) DO NOTHING;

-- 7. Create Classes Table (Managed by Admin)
CREATE TABLE IF NOT EXISTS public.classes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

INSERT INTO public.classes (name) VALUES 
('CSE - 3rd Year'),
('CSE - 4th Year'),
('IT - 3rd Year'),
('ECE - 3rd Year'),
('Mechanical - 4th Year'),
('Civil - 3rd Year')
ON CONFLICT (name) DO NOTHING;

-- 8. Grant full access permissions to anon and authenticated roles
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO anon, authenticated, service_role;

-- 9. Seed Default Tournament safely
INSERT INTO public.tournaments (name, year, start_date, status)
VALUES ('Annual Sports Day Cricket 2026', 2026, CURRENT_DATE, 'active')
ON CONFLICT DO NOTHING;
