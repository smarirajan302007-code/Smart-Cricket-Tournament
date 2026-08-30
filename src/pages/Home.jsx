import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Radio, 
  Calendar, 
  Trophy, 
  Users, 
  ChevronRight, 
  MapPin, 
  Clock, 
  Zap, 
  Award, 
  Activity,
  BarChart2,
  Sparkles,
  Sun,
  Moon,
  ShieldCheck
} from 'lucide-react';
import { matchService } from '../services/matchService';
import { MatchCard } from '../components/MatchCard';
import { PointsTable } from '../components/PointsTable';
import { ThemeToggle } from '../components/ThemeToggle';
import { useTheme } from '../context/ThemeContext';
import { isSupabaseConfigured } from '../services/supabase';

export const Home = () => {
  const [liveMatch, setLiveMatch] = useState(null);
  const [upcomingMatches, setUpcomingMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isLight, theme, toggleTheme } = useTheme();

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        if (isSupabaseConfigured()) {
          const live = await matchService.getLiveMatch();
          const upcoming = await matchService.getMatches('upcoming');
          setLiveMatch(live);
          setUpcomingMatches(upcoming?.slice(0, 3) || []);
        }
      } catch (err) {
        console.error('Error fetching home data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadHomeData();
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem', paddingBottom: '4rem' }}>
      {/* Hero Tournament Banner - Centered Layout */}
      <section className="container">
        <div style={{
          position: 'relative',
          borderRadius: 'var(--radius-xl)',
          overflow: 'hidden',
          background: isLight 
            ? 'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(254, 243, 232, 0.98) 100%)' 
            : 'linear-gradient(135deg, rgba(13, 21, 39, 0.95) 0%, rgba(7, 11, 20, 0.98) 100%)',
          border: '1.5px solid var(--border-light)',
          padding: '3.75rem 2rem',
          boxShadow: 'var(--clay-shadow)',
          textAlign: 'center'
        }}>
          {/* Ambient 3D background clay orbs */}
          <div style={{
            position: 'absolute',
            top: '-20%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '600px',
            height: '400px',
            borderRadius: '50%',
            background: isLight 
              ? 'radial-gradient(circle, rgba(251, 146, 60, 0.25) 0%, transparent 70%)' 
              : 'radial-gradient(circle, rgba(16, 185, 129, 0.18) 0%, transparent 70%)',
            pointerEvents: 'none'
          }} />

          <div style={{ position: 'relative', zIndex: 1, maxWidth: '1240px', margin: '0 auto' }}>
            {/* Top Centered Badges */}
            <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
              <span className="badge badge-live">
                <span className="pulse-dot" /> 2026 EDITION
              </span>
              <span className="badge badge-upcoming">
                🏆 ANNUAL CHAMPIONSHIP
              </span>
            </div>

            {/* Main Centered Title */}
            <h1 style={{
              fontSize: 'clamp(2.4rem, 5.5vw, 4.2rem)',
              fontWeight: 900,
              lineHeight: 1.15,
              marginBottom: '1rem',
              letterSpacing: '-0.03em',
              textAlign: 'center'
            }}>
              🏏 SMART CRICKET <br />
              <span style={{
                color: isLight ? '#EA580C' : 'var(--championship-gold)',
                textShadow: isLight ? 'none' : '0 2px 14px rgba(245, 158, 11, 0.3)'
              }}>
                TOURNAMENT 2026
              </span>
            </h1>

            {/* Centered Subtitle */}
            <p style={{
              fontSize: '1.25rem',
              color: 'var(--text-secondary)',
              fontWeight: 500,
              marginBottom: '2rem',
              maxWidth: '680px',
              margin: '0 auto 2rem auto',
              textAlign: 'center'
            }}>
              Annual Sports Day • Intra-College 10-Over Premier Cricket Cup
            </p>

            {/* Centered Tournament Meta Badges */}
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '0.85rem',
              marginBottom: '2.5rem',
              fontSize: '0.9rem'
            }}>
              <div style={{
                background: 'var(--bg-secondary)',
                padding: '0.6rem 1.25rem',
                borderRadius: 'var(--radius-full)',
                border: '1px solid var(--border-subtle)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: 'var(--text-main)',
                boxShadow: '0 2px 6px rgba(0,0,0,0.03)'
              }}>
                <Calendar size={16} color="var(--championship-gold)" />
                <span style={{ fontWeight: 600 }}>28 Aug 2026</span>
              </div>
              <div style={{
                background: 'var(--bg-secondary)',
                padding: '0.6rem 1.25rem',
                borderRadius: 'var(--radius-full)',
                border: '1px solid var(--border-subtle)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: 'var(--text-main)',
                boxShadow: '0 2px 6px rgba(0,0,0,0.03)'
              }}>
                <Clock size={16} color="var(--turf-emerald)" />
                <span style={{ fontWeight: 600 }}>10:00 AM</span>
              </div>
              <div style={{
                background: 'var(--bg-secondary)',
                padding: '0.6rem 1.25rem',
                borderRadius: 'var(--radius-full)',
                border: '1px solid var(--border-subtle)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: 'var(--text-main)',
                boxShadow: '0 2px 6px rgba(0,0,0,0.03)'
              }}>
                <MapPin size={16} color="#DC2626" />
                <span style={{ fontWeight: 600 }}>College Cricket Ground</span>
              </div>
            </div>

            {/* Centered 3D Action Buttons */}
            <div style={{ display: 'flex', gap: '1.25rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '3rem' }}>
              <Link to="/live" className="btn btn-gold btn-lg" style={{ minWidth: '220px', justifyContent: 'center' }}>
                <Radio size={18} /> Watch Live Matches
              </Link>
              <Link to="/matches" className="btn btn-secondary btn-lg" style={{ minWidth: '180px', justifyContent: 'center' }}>
                View Fixtures <ChevronRight size={18} />
              </Link>
            </div>

            {/* Centered Tournament Format Quick Grid */}
            <div style={{
              background: 'var(--bg-secondary)',
              borderRadius: 'var(--radius-lg)',
              padding: '1.75rem 2rem',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--clay-shadow)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '1.5rem',
              alignItems: 'center',
              textAlign: 'center'
            }}>
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                  MATCH FORMAT
                </div>
                <strong style={{ fontSize: '1.05rem', color: 'var(--text-main)' }}>T10 (10 Overs)</strong>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                  TEAMS
                </div>
                <strong style={{ fontSize: '1.05rem', color: 'var(--turf-emerald)' }}>4 Department Teams</strong>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                  TOTAL FIXTURES
                </div>
                <strong style={{ fontSize: '1.05rem', color: 'var(--text-main)' }}>7 Matches</strong>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                  RULES
                </div>
                <strong style={{ fontSize: '1.05rem', color: 'var(--championship-gold)' }}>Official ICC T10</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Live Match Center Spotlight */}
      {liveMatch && (
        <section className="container">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <span className="badge badge-live">
              <span className="pulse-dot" /> LIVE ACTION NOW
            </span>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>In-Play Match</h2>
          </div>
          <MatchCard match={liveMatch} />
        </section>
      )}

      {/* 4. Schedule Highlights (3 Columns) */}
      <section className="container">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--championship-gold)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              MATCH DAY SCHEDULE
            </div>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 900 }}>Tournament Fixtures</h2>
          </div>
          <Link to="/matches" className="btn btn-secondary btn-sm">
            View All ({upcomingMatches.length + 1}) <ChevronRight size={16} />
          </Link>
        </div>

        <div className="grid-3">
          {/* Match 1 */}
          <div className="glass-card interactive" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span className="badge badge-upcoming">10:00 AM</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Match #1 • 10 Overs</span>
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.5rem' }}>
                CS Warriors vs CS Kings
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                Inaugural Clash • Group A Opener
              </p>
            </div>
            <Link to="/matches" className="btn btn-secondary btn-sm" style={{ width: '100%' }}>
              Match Details
            </Link>
          </div>

          {/* Match 2 */}
          <div className="glass-card interactive" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span className="badge badge-upcoming">12:30 PM</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Match #2 • 10 Overs</span>
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.5rem' }}>
                CS Tigers vs CS Titans
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                Rivalry Match • Group B Clash
              </p>
            </div>
            <Link to="/matches" className="btn btn-secondary btn-sm" style={{ width: '100%' }}>
              Match Details
            </Link>
          </div>

          {/* Final Match */}
          <div className="glass-card interactive" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span className="badge badge-upcoming">04:30 PM</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>FINAL • 10 Overs</span>
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.5rem' }}>
                Grand Final Showdown
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                Top 2 Qualifiers • Championship Match
              </p>
            </div>
            <Link to="/matches" className="btn btn-secondary btn-sm" style={{ width: '100%' }}>
              Match Details
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Standings & Fast Leaderboards */}
      <section className="container">
        <div className="grid-2">
          <PointsTable />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Realtime Engine Feature Box */}
            <div className="glass-card" style={{ padding: '1.75rem', borderLeft: '4px solid var(--turf-emerald)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <Sparkles size={22} color="var(--turf-emerald)" />
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Instant Realtime Scoring</h3>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1rem' }}>
                Every single legal delivery, boundary, wicket, and extra recorded by the official scorer is broadcast live across all screens instantly.
              </p>
              <Link to="/live" className="btn btn-primary btn-sm">
                Open Live Match Center
              </Link>
            </div>

            {/* Tournament Highlights Card */}
            <div className="glass-card" style={{ padding: '1.75rem', borderLeft: '4px solid var(--championship-gold)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <Trophy size={22} color="var(--championship-gold)" />
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Player Statistics & Records</h3>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1rem' }}>
                Track Orange Cap top run scorers, Purple Cap leading wicket takers, highest strike rates, and tournament individual player records.
              </p>
              <Link to="/statistics" className="btn btn-gold btn-sm">
                View Full Statistics
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
