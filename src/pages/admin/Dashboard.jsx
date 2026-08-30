import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, 
  Trophy, 
  Calendar, 
  Users, 
  Radio, 
  UserCheck, 
  Activity, 
  Award, 
  PlusCircle, 
  Play, 
  Settings, 
  Clock, 
  CheckCircle,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { matchService } from '../../services/matchService';
import { teamService } from '../../services/teamService';
import { BackButton } from '../../components/BackButton';
import { Loading } from '../../components/Loading';

export const AdminDashboard = () => {
  const { admin } = useAuth();
  const [matches, setMatches] = useState([]);
  const [teams, setTeams] = useState([]);
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [matchTab, setMatchTab] = useState('all'); // 'all' | 'live' | 'upcoming' | 'completed'

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [matchList, teamList, playerList] = await Promise.all([
          matchService.getMatches(),
          teamService.getTeams(),
          teamService.getPlayers()
        ]);
        setMatches(matchList || []);
        setTeams(teamList || []);
        setPlayers(playerList || []);
      } catch (err) {
        console.error('Error fetching admin dashboard overview:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const liveMatches = matches.filter(m => m.status === 'live');
  const upcomingMatches = matches.filter(m => m.status === 'upcoming');
  const completedMatches = matches.filter(m => m.status === 'completed');

  const filteredMatches = matches.filter(m => {
    if (matchTab === 'all') return true;
    return m.status === matchTab;
  });

  return (
    <div className="container" style={{ paddingBottom: '4rem' }}>
      {/* Centered Header & Quick Action Buttons */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--championship-gold)', fontWeight: 700, fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.35rem' }}>
          <ShieldCheck size={18} /> TOURNAMENT ADMINISTRATOR CONSOLE
        </div>
        <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.6rem)', fontWeight: 900, marginBottom: '0.5rem' }}>
          🛡️ Tournament Control Center
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '640px', margin: '0 auto 1.5rem auto' }}>
          Master overview of match fixtures, live umpire scoring, team squads & player registrations
        </p>

        <div style={{ display: 'flex', gap: '0.65rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/admin/scoring" className="btn btn-crimson btn-sm">
            <Radio size={15} /> Open Live Scorer
          </Link>
          <Link to="/admin/matches" className="btn btn-gold btn-sm">
            <Calendar size={15} /> Schedule Match
          </Link>
          <Link to="/admin/players" className="btn btn-primary btn-sm">
            <PlusCircle size={15} /> Add Player
          </Link>
        </div>
      </div>

      {loading ? (
        <Loading fullPage text="Loading Tournament Overview..." />
      ) : (
        <>
          {/* Key Metrics Row */}
          <div className="grid-4" style={{ marginBottom: '2rem' }}>
            <div className="glass-card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase' }}>
                <span>Total Matches</span>
                <Calendar size={18} color="var(--championship-gold)" />
              </div>
              <div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--text-main)', marginTop: '0.4rem' }}>
                {matches.length}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                {liveMatches.length} Live • {upcomingMatches.length} Upcoming • {completedMatches.length} Done
              </div>
            </div>

            <div className="glass-card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase' }}>
                <span>Participating Teams</span>
                <Users size={18} color="var(--turf-emerald)" />
              </div>
              <div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--turf-emerald)', marginTop: '0.4rem' }}>
                {teams.length}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                <Link to="/admin/teams" style={{ color: 'var(--turf-emerald)', textDecoration: 'underline' }}>Manage Teams & Squads</Link>
              </div>
            </div>

            <div className="glass-card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase' }}>
                <span>Registered Players</span>
                <UserCheck size={18} color="#60A5FA" />
              </div>
              <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#60A5FA', marginTop: '0.4rem' }}>
                {players.length}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                <Link to="/admin/players" style={{ color: '#60A5FA', textDecoration: 'underline' }}>View Player Directory</Link>
              </div>
            </div>

            <div className="glass-card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase' }}>
                <span>Tournament Year</span>
                <Trophy size={18} color="var(--championship-gold)" />
              </div>
              <div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--championship-gold)', marginTop: '0.4rem' }}>
                2026
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                Annual Sports Day Edition
              </div>
            </div>
          </div>

          {/* Active Live Match Spotlight (if any) */}
          {liveMatches.length > 0 && (
            <div className="glass-card" style={{
              padding: '1.75rem',
              marginBottom: '2.5rem',
              border: '1px solid rgba(239, 68, 68, 0.5)',
              background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(13, 21, 39, 0.95) 100%)'
            }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="badge badge-live">
                    <span className="pulse-dot" /> LIVE MATCH IN PROGRESS
                  </span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Match #{liveMatches[0].match_number} • {liveMatches[0].venue}
                  </span>
                </div>

                <Link to={`/admin/scoring?match=${liveMatches[0].id}`} className="btn btn-crimson btn-sm">
                  <Radio size={16} /> Open Umpire Scorer Console
                </Link>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1.5rem', background: 'var(--bg-secondary)', padding: '1.25rem 1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                  <div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>{liveMatches[0].team1?.name || 'Team 1'}</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--turf-emerald)' }}>
                      {liveMatches[0].team1_score || '76/3'}
                    </div>
                  </div>
                  <div style={{ fontSize: '1.1rem', color: 'var(--text-muted)', fontWeight: 600 }}>vs</div>
                  <div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>{liveMatches[0].team2?.name || 'Team 2'}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Yet to bat</div>
                  </div>
                </div>

                <div style={{ fontSize: '0.9rem', color: 'var(--championship-gold-light)', fontWeight: 600 }}>
                  ⚡ {liveMatches[0].result_summary || '1st Innings in progress'}
                </div>
              </div>
            </div>
          )}

          {/* Match Overview Board Section */}
          <div className="glass-card" style={{ padding: '2rem', marginBottom: '2.5rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', gap: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Calendar size={20} color="var(--championship-gold)" /> Match Overview Board
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  Complete schedule and live score status for all tournament clashes
                </p>
              </div>

              {/* Tabs */}
              <div style={{ display: 'flex', gap: '0.4rem', background: 'var(--bg-secondary)', padding: '0.3rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                {['all', 'live', 'upcoming', 'completed'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setMatchTab(tab)}
                    style={{
                      padding: '0.35rem 0.85rem',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      textTransform: 'capitalize',
                      background: matchTab === tab ? 'var(--turf-emerald)' : 'transparent',
                      color: matchTab === tab ? '#000' : 'var(--text-secondary)',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'all var(--transition-fast)'
                    }}
                  >
                    {tab} ({tab === 'all' ? matches.length : (tab === 'live' ? liveMatches.length : (tab === 'upcoming' ? upcomingMatches.length : completedMatches.length))})
                  </button>
                ))}
              </div>
            </div>

            {/* Overview Table */}
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-muted)', fontSize: '0.78rem', textTransform: 'uppercase' }}>
                    <th style={{ padding: '0.75rem' }}>Match #</th>
                    <th style={{ padding: '0.75rem' }}>Fixture (Clash)</th>
                    <th style={{ padding: '0.75rem' }}>Schedule & Venue</th>
                    <th style={{ padding: '0.75rem' }}>Scores / Outcome</th>
                    <th style={{ padding: '0.75rem', textAlign: 'center' }}>Status</th>
                    <th style={{ padding: '0.75rem', textAlign: 'right' }}>Admin Controls</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMatches.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        No matches found for this filter tab.
                      </td>
                    </tr>
                  ) : (
                    filteredMatches.map((m) => (
                      <tr key={m.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td style={{ padding: '1rem 0.75rem', fontWeight: 800, color: 'var(--championship-gold)' }}>
                          #{m.match_number}
                        </td>
                        <td style={{ padding: '1rem 0.75rem', fontWeight: 700, color: 'var(--text-main)' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span>{m.team1?.name || 'Team 1'}</span>
                            <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>vs</span>
                            <span>{m.team2?.name || 'Team 2'}</span>
                          </div>
                        </td>
                        <td style={{ padding: '1rem 0.75rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                          <div>📅 {new Date(m.match_date || Date.now()).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
                          <div style={{ color: 'var(--text-muted)' }}>📍 {m.venue} ({m.overs_limit || 10} Ov)</div>
                        </td>
                        <td style={{ padding: '1rem 0.75rem' }}>
                          {m.status === 'upcoming' ? (
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                              0/0 (0.0 ov) • Scheduled
                            </span>
                          ) : m.team1_score ? (
                            <span style={{ fontWeight: 700, color: 'var(--turf-emerald)' }}>
                              {m.team1_score} {m.team1_overs && `(${m.team1_overs} ov)`}
                            </span>
                          ) : (
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                              {m.result_summary || '0/0 (0.0 ov)'}
                            </span>
                          )}
                        </td>
                        <td style={{ padding: '1rem 0.75rem', textAlign: 'center' }}>
                          <span className={`badge ${m.status === 'live' ? 'badge-live' : (m.status === 'completed' ? 'badge-completed' : 'badge-upcoming')}`}>
                            {m.status === 'live' && <span className="pulse-dot" style={{ width: '5px', height: '5px' }} />}
                            {m.status}
                          </span>
                        </td>
                        <td style={{ padding: '1rem 0.75rem', textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Link
                              to={`/admin/scoring?match=${m.id}`}
                              className="btn btn-crimson btn-sm"
                              style={{ padding: '0.35rem 0.65rem' }}
                              title="Launch Live Scorer"
                            >
                              <Play size={13} /> Scorer
                            </Link>
                            <Link
                              to="/admin/matches"
                              className="btn btn-secondary btn-sm"
                              style={{ padding: '0.35rem 0.55rem' }}
                              title="Manage Match"
                            >
                              Edit
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Management Suite Cards */}
          <div className="grid-3">
            <Link to="/admin/players" className="glass-card interactive" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(96, 165, 250, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60A5FA' }}>
                  <UserCheck size={22} />
                </div>
                <ChevronRight size={18} color="var(--text-muted)" />
              </div>
              <h4 style={{ fontSize: '1.1rem', fontWeight: 800, marginTop: '0.5rem' }}>Player Directory</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.5 }}>
                Add new players with Roll Number, College Class & Playing Role.
              </p>
            </Link>

            <Link to="/admin/teams" className="glass-card interactive" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--turf-emerald)' }}>
                  <Users size={22} />
                </div>
                <ChevronRight size={18} color="var(--text-muted)" />
              </div>
              <h4 style={{ fontSize: '1.1rem', fontWeight: 800, marginTop: '0.5rem' }}>Team & Squad Builder</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.5 }}>
                Assign Captains, Vice-Captains, and select player groups for squads.
              </p>
            </Link>

            <Link to="/admin/tournament" className="glass-card interactive" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--championship-gold)' }}>
                  <Settings size={22} />
                </div>
                <ChevronRight size={18} color="var(--text-muted)" />
              </div>
              <h4 style={{ fontSize: '1.1rem', fontWeight: 800, marginTop: '0.5rem' }}>Tournament & Classes</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.5 }}>
                Manage college classes, departments, tournament details & admins.
              </p>
            </Link>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
