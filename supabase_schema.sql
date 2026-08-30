-- ==============================================================================
-- SMART CRICKET TOURNAMENT MANAGEMENT SYSTEM
-- Updated Schema: Admin-Centric with Classes, Roll No, Captain & Vice-Captain
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. ENUMS
DO $$ BEGIN
    CREATE TYPE player_role AS ENUM ('Batsman', 'Bowler', 'All-Rounder', 'Wicket-Keeper');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE match_status AS ENUM ('upcoming', 'live', 'completed', 'abandoned');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE dismissal_type AS ENUM ('Bowled', 'Caught', 'LBW', 'Run Out', 'Stumped', 'Hit Wicket', 'Retired Hurt');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. ADMIN USERS TABLE (Credentials stored in DB, default: admin / admin123)
CREATE TABLE IF NOT EXISTS public.admin_users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    full_name TEXT DEFAULT 'Tournament Administrator',
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Insert default admin if not exists
INSERT INTO public.admin_users (username, password, full_name)
VALUES ('admin', 'admin123', 'Tournament Administrator')
ON CONFLICT (username) DO NOTHING;

-- 3. CLASSES TABLE (Managed by Admin)
CREATE TABLE IF NOT EXISTS public.classes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Seed default college classes
INSERT INTO public.classes (name) VALUES 
('CSE - 3rd Year'),
('CSE - 4th Year'),
('IT - 3rd Year'),
('ECE - 3rd Year'),
('Mechanical - 4th Year'),
('Civil - 3rd Year')
ON CONFLICT (name) DO NOTHING;

-- 4. TOURNAMENTS TABLE
CREATE TABLE IF NOT EXISTS public.tournaments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    edition TEXT DEFAULT 'Annual Sports Day',
    year INT DEFAULT 2026 NOT NULL,
    start_date DATE DEFAULT CURRENT_DATE NOT NULL,
    end_date DATE,
    venue TEXT DEFAULT 'College Cricket Ground' NOT NULL,
    overs_limit INT DEFAULT 10 NOT NULL,
    status TEXT DEFAULT 'active' CHECK (status IN ('upcoming', 'active', 'completed')),
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 5. TEAMS TABLE
CREATE TABLE IF NOT EXISTS public.teams (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tournament_id UUID REFERENCES public.tournaments(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    short_name VARCHAR(5) NOT NULL,
    group_name VARCHAR(10) DEFAULT 'A',
    primary_color VARCHAR(20) DEFAULT '#10B981',
    logo_url TEXT,
    description TEXT,
    captain_id UUID,
    vice_captain_id UUID,
    captain_name TEXT,
    vice_captain_name TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 6. PLAYERS TABLE (with roll_no, class_name, and team_id)
CREATE TABLE IF NOT EXISTS public.players (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES public.teams(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    roll_no TEXT,
    class_name TEXT,
    jersey_number INT,
    role player_role DEFAULT 'Batsman' NOT NULL,
    batting_style TEXT DEFAULT 'Right Hand Bat',
    bowling_style TEXT DEFAULT 'Right Arm Medium',
    photo_url TEXT,
    total_runs INT DEFAULT 0 NOT NULL,
    total_wickets INT DEFAULT 0 NOT NULL,
    balls_faced INT DEFAULT 0 NOT NULL,
    overs_bowled NUMERIC(5,1) DEFAULT 0.0 NOT NULL,
    runs_conceded INT DEFAULT 0 NOT NULL,
    strike_rate NUMERIC(6,2) DEFAULT 0.00 NOT NULL,
    economy NUMERIC(5,2) DEFAULT 0.00 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Add foreign key constraints between teams and players if not exists
DO $$ BEGIN
    ALTER TABLE public.teams 
    ADD CONSTRAINT fk_teams_captain FOREIGN KEY (captain_id) REFERENCES public.players(id) ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public.teams 
    ADD CONSTRAINT fk_teams_vice_captain FOREIGN KEY (vice_captain_id) REFERENCES public.players(id) ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- 7. MATCHES TABLE
CREATE TABLE IF NOT EXISTS public.matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tournament_id UUID REFERENCES public.tournaments(id) ON DELETE CASCADE NOT NULL,
    match_number INT NOT NULL,
    team1_id UUID REFERENCES public.teams(id) ON DELETE CASCADE NOT NULL,
    team2_id UUID REFERENCES public.teams(id) ON DELETE CASCADE NOT NULL,
    toss_winner_id UUID REFERENCES public.teams(id) ON DELETE SET NULL,
    toss_decision TEXT CHECK (toss_decision IN ('bat', 'bowl')),
    winner_id UUID REFERENCES public.teams(id) ON DELETE SET NULL,
    win_margin TEXT,
    status match_status DEFAULT 'upcoming' NOT NULL,
    match_date TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    venue TEXT DEFAULT 'College Cricket Ground' NOT NULL,
    overs_limit INT DEFAULT 10 NOT NULL,
    player_of_match_id UUID REFERENCES public.players(id) ON DELETE SET NULL,
    result_summary TEXT,
    team1_score TEXT,
    team1_overs TEXT,
    team2_score TEXT,
    team2_overs TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    CONSTRAINT check_different_teams CHECK (team1_id <> team2_id)
);

-- 8. INNINGS TABLE
CREATE TABLE IF NOT EXISTS public.innings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    match_id UUID REFERENCES public.matches(id) ON DELETE CASCADE NOT NULL,
    innings_number INT CHECK (innings_number IN (1, 2)) NOT NULL,
    batting_team_id UUID REFERENCES public.teams(id) ON DELETE CASCADE NOT NULL,
    bowling_team_id UUID REFERENCES public.teams(id) ON DELETE CASCADE NOT NULL,
    total_runs INT DEFAULT 0 NOT NULL,
    wickets INT DEFAULT 0 NOT NULL,
    overs NUMERIC(4,1) DEFAULT 0.0 NOT NULL,
    current_run_rate NUMERIC(5,2) DEFAULT 0.00 NOT NULL,
    is_active BOOLEAN DEFAULT false NOT NULL,
    is_completed BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    CONSTRAINT unique_innings_per_match UNIQUE (match_id, innings_number)
);

-- 9. BALLS TABLE (Realtime Deliveries)
CREATE TABLE IF NOT EXISTS public.balls (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    innings_id UUID REFERENCES public.innings(id) ON DELETE CASCADE NOT NULL,
    over_number INT NOT NULL,
    ball_number INT NOT NULL,
    batsman_id UUID REFERENCES public.players(id) ON DELETE SET NULL,
    non_striker_id UUID REFERENCES public.players(id) ON DELETE SET NULL,
    bowler_id UUID REFERENCES public.players(id) ON DELETE SET NULL,
    runs_scored INT DEFAULT 0 NOT NULL,
    extra_runs INT DEFAULT 0 NOT NULL,
    is_legal BOOLEAN DEFAULT true NOT NULL,
    is_wide BOOLEAN DEFAULT false NOT NULL,
    is_no_ball BOOLEAN DEFAULT false NOT NULL,
    is_bye BOOLEAN DEFAULT false NOT NULL,
    is_leg_bye BOOLEAN DEFAULT false NOT NULL,
    is_wicket BOOLEAN DEFAULT false NOT NULL,
    wicket_type dismissal_type,
    dismissed_player_id UUID REFERENCES public.players(id) ON DELETE SET NULL,
    commentary TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 10. ENABLE REALTIME
ALTER PUBLICATION supabase_realtime ADD TABLE public.balls;
ALTER PUBLICATION supabase_realtime ADD TABLE public.innings;
ALTER PUBLICATION supabase_realtime ADD TABLE public.matches;

-- 11. OPEN ACCESS / POLICIES
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tournaments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.innings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.balls ENABLE ROW LEVEL SECURITY;

-- Allow open read and write for the system (Admin authentication managed in app & DB)
DROP POLICY IF EXISTS "Public access admin_users" ON public.admin_users;
CREATE POLICY "Public access admin_users" ON public.admin_users FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public access classes" ON public.classes;
CREATE POLICY "Public access classes" ON public.classes FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public access tournaments" ON public.tournaments;
CREATE POLICY "Public access tournaments" ON public.tournaments FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public access teams" ON public.teams;
CREATE POLICY "Public access teams" ON public.teams FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public access players" ON public.players;
CREATE POLICY "Public access players" ON public.players FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public access matches" ON public.matches;
CREATE POLICY "Public access matches" ON public.matches FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public access innings" ON public.innings;
CREATE POLICY "Public access innings" ON public.innings FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public access balls" ON public.balls;
CREATE POLICY "Public access balls" ON public.balls FOR ALL USING (true) WITH CHECK (true);

-- 12. INITIAL TOURNAMENT & PLAYERS SEED DATA
DO $$
DECLARE
    v_tourn_id UUID;
    v_team_csw UUID;
    v_team_csk UUID;
    v_team_cst UUID;
    v_team_csn UUID;
    v_p_rahul UUID;
    v_p_amit UUID;
    v_p_rohit UUID;
    v_p_vikram UUID;
    v_p_suresh UUID;
    v_match_1 UUID;
    v_inn_1 UUID;
BEGIN
    -- Tournament
    INSERT INTO public.tournaments (name, edition, year, start_date, venue, overs_limit, status)
    VALUES ('Smart Cricket Tournament 2026', 'Annual Sports Day', 2026, '2026-08-28', 'College Cricket Ground', 10, 'active')
    RETURNING id INTO v_tourn_id;

    -- Teams
    INSERT INTO public.teams (tournament_id, name, short_name, group_name, primary_color, description)
    VALUES (v_tourn_id, 'CS Warriors', 'CSW', 'A', '#10B981', 'Computer Science Department Champions')
    RETURNING id INTO v_team_csw;

    INSERT INTO public.teams (tournament_id, name, short_name, group_name, primary_color, description)
    VALUES (v_tourn_id, 'CS Kings', 'CSK', 'A', '#F59E0B', 'Aggressive power-hitting squad')
    RETURNING id INTO v_team_csk;

    INSERT INTO public.teams (tournament_id, name, short_name, group_name, primary_color, description)
    VALUES (v_tourn_id, 'CS Tigers', 'CST', 'B', '#EF4444', 'Fast bowling unit')
    RETURNING id INTO v_team_cst;

    INSERT INTO public.teams (tournament_id, name, short_name, group_name, primary_color, description)
    VALUES (v_tourn_id, 'CS Titans', 'CSN', 'B', '#3B82F6', 'Balanced squad with experienced spin attack')
    RETURNING id INTO v_team_csn;

    -- Players with Name, Roll No, Class, Role
    INSERT INTO public.players (team_id, name, roll_no, class_name, jersey_number, role, batting_style, bowling_style, total_runs, total_wickets, strike_rate)
    VALUES 
    (v_team_csw, 'Rahul Sharma', '22CS101', 'CSE - 4th Year', 7, 'Batsman', 'Right Hand Bat', 'Right Arm Medium', 184, 0, 165.20)
    RETURNING id INTO v_p_rahul;

    INSERT INTO public.players (team_id, name, roll_no, class_name, jersey_number, role, batting_style, bowling_style, total_runs, total_wickets, strike_rate)
    VALUES 
    (v_team_csw, 'Amit Kumar', '22CS108', 'CSE - 4th Year', 18, 'All-Rounder', 'Right Hand Bat', 'Right Arm Off Break', 112, 5, 142.00)
    RETURNING id INTO v_p_amit;

    INSERT INTO public.players (team_id, name, roll_no, class_name, jersey_number, role, batting_style, bowling_style, total_runs, total_wickets, strike_rate)
    VALUES 
    (v_team_csw, 'Rohit Verma', '23CS205', 'CSE - 3rd Year', 45, 'Wicket-Keeper', 'Right Hand Bat', 'None', 92, 0, 138.50)
    RETURNING id INTO v_p_rohit;

    INSERT INTO public.players (team_id, name, roll_no, class_name, jersey_number, role, batting_style, bowling_style, total_runs, total_wickets, strike_rate)
    VALUES 
    (v_team_csk, 'Vikram Singh', '22IT104', 'IT - 3rd Year', 99, 'Bowler', 'Right Hand Bat', 'Right Arm Fast', 24, 8, 110.00)
    RETURNING id INTO v_p_vikram;

    INSERT INTO public.players (team_id, name, roll_no, class_name, jersey_number, role, batting_style, bowling_style, total_runs, total_wickets, strike_rate)
    VALUES 
    (v_team_csn, 'Suresh Raina', '21ME112', 'Mechanical - 4th Year', 3, 'All-Rounder', 'Left Hand Bat', 'Right Arm Off Break', 145, 2, 155.00)
    RETURNING id INTO v_p_suresh;

    -- Update Captain and Vice-Captain in CS Warriors
    UPDATE public.teams 
    SET captain_id = v_p_rahul, 
        captain_name = 'Rahul Sharma',
        vice_captain_id = v_p_amit,
        vice_captain_name = 'Amit Kumar'
    WHERE id = v_team_csw;

    -- Update Captain in CS Kings
    UPDATE public.teams 
    SET captain_id = v_p_vikram, 
        captain_name = 'Vikram Singh'
    WHERE id = v_team_csk;

    -- Matches
    INSERT INTO public.matches (tournament_id, match_number, team1_id, team2_id, status, match_date, venue, overs_limit, result_summary, team1_score, team1_overs)
    VALUES (v_tourn_id, 1, v_team_csw, v_team_csk, 'live', '2026-08-28 10:00:00+00', 'College Cricket Ground', 10, 'Match in progress (1st Innings)', '76/3', '8.2')
    RETURNING id INTO v_match_1;

    INSERT INTO public.matches (tournament_id, match_number, team1_id, team2_id, status, match_date, venue, overs_limit, result_summary)
    VALUES (v_tourn_id, 2, v_team_csk, v_team_cst, 'upcoming', '2026-08-28 11:30:00+00', 'College Cricket Ground - Pitch 1', 10, 'Scheduled at 11:30 AM');

    -- Live Innings
    INSERT INTO public.innings (match_id, innings_number, batting_team_id, bowling_team_id, total_runs, wickets, overs, current_run_rate, is_active, is_completed)
    VALUES (v_match_1, 1, v_team_csw, v_team_csk, 76, 3, 8.2, 9.12, true, false)
    RETURNING id INTO v_inn_1;

    -- Balls commentary
    INSERT INTO public.balls (innings_id, over_number, ball_number, batsman_id, bowler_id, runs_scored, is_legal, commentary)
    VALUES 
    (v_inn_1, 7, 3, v_p_rahul, v_p_vikram, 1, true, 'Worked away to midwicket for a single.'),
    (v_inn_1, 7, 4, v_p_rahul, v_p_vikram, 6, true, 'MAXIMUM! Cracking pull shot over deep square leg for SIX!'),
    (v_inn_1, 7, 5, v_p_rahul, v_p_vikram, 0, true, 'OUT! Caught at mid-on! Big breakthrough for CS Kings!'),
    (v_inn_1, 7, 6, v_p_amit, v_p_vikram, 0, true, 'Defended cleanly back to the bowler.'),
    (v_inn_1, 8, 1, v_p_amit, v_p_vikram, 4, true, 'FOUR! Smashed over extra cover boundary!'),
    (v_inn_1, 8, 2, v_p_rahul, v_p_vikram, 1, true, 'Vikram Singh to Rahul Sharma: 1 run, pushed to deep cover.');
END $$;
