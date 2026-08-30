import React from 'react';
import { Link } from 'react-router-dom';
import { Radio, Calendar, MapPin, Trophy, ChevronRight, Play, Edit3, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const MatchCard = ({ match, showActions = true, onEdit, onDelete }) => {
  const { isAdmin } = useAuth();
  if (!match) return null;

  const isLive = match.status === 'live';
  const isCompleted = match.status === 'completed';
  const isUpcoming = match.status === 'upcoming';

  const innings1 = match.innings?.find(i => i.innings_number === 1);
  const innings2 = match.innings?.find(i => i.innings_number === 2);

  return (
    <div className={`glass-card ${isLive ? 'interactive' : ''}`} style={{
      padding: '1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '1.25rem',
      border: isLive ? '1px solid rgba(239, 68, 68, 0.4)' : undefined,
      boxShadow: isLive ? '0 0 25px rgba(239, 68, 68, 0.15)' : undefined
    }}>
      {/* Header Badge & Tournament */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {isLive && (
            <span className="badge badge-live">
              <span className="pulse-dot" /> LIVE MATCH
            </span>
          )}
          {isCompleted && (
            <span className="badge badge-completed">
              ✓ COMPLETED
            </span>
          )}
          {isUpcoming && (
            <span className="badge badge-upcoming">
              ⏰ UPCOMING
            </span>
          )}
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Match #{match.match_number || '1'} • {match.overs_limit || 10} Overs
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--championship-gold)', fontWeight: 600 }}>
            {match.tournament?.name || 'Annual Sports Day'}
          </span>
          {(onEdit || onDelete) && (
            <div style={{ display: 'inline-flex', gap: '0.3rem', marginLeft: '0.3rem' }}>
              {onEdit && (
                <button
                  onClick={(e) => { e.preventDefault(); onEdit(match); }}
                  className="btn btn-secondary btn-sm"
                  style={{ padding: '0.25rem' }}
                  title="Edit Match"
                >
                  <Edit3 size={13} />
                </button>
              )}
              {onDelete && (
                <button
                  onClick={(e) => { e.preventDefault(); onDelete(match.id, match.match_number); }}
                  className="btn btn-secondary btn-sm"
                  style={{ color: '#FCA5A5', padding: '0.25rem' }}
                  title="Delete Match"
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Teams & Scores Main Grid */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        {/* Team 1 */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.65rem 0.85rem',
          borderRadius: 'var(--radius-md)',
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-subtle)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: match.team1?.primary_color || 'var(--turf-emerald-dark)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1rem',
              color: '#FFF',
              fontWeight: 800
            }}>
              {match.team1?.short_name?.[0] || '1'}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.98rem', color: 'var(--text-main)' }}>
                {match.team1?.name || 'Team 1'}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {match.team1?.short_name || 'T1'}
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '1.2rem', color: isUpcoming ? 'var(--text-muted)' : 'var(--text-main)' }}>
              {isUpcoming ? '0/0' : (innings1 ? `${innings1.total_runs}/${innings1.wickets}` : (match.team1_score || '0/0'))}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {isUpcoming ? '(0.0 ov)' : (innings1 ? `(${innings1.overs} ov)` : (match.team1_overs ? `(${match.team1_overs} ov)` : '(0.0 ov)'))}
            </div>
          </div>
        </div>

        {/* Team 2 */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.65rem 0.85rem',
          borderRadius: 'var(--radius-md)',
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-subtle)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: match.team2?.primary_color || 'var(--electric-blue)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1rem',
              color: '#FFF',
              fontWeight: 800
            }}>
              {match.team2?.short_name?.[0] || '2'}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.98rem', color: 'var(--text-main)' }}>
                {match.team2?.name || 'Team 2'}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {match.team2?.short_name || 'T2'}
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '1.2rem', color: isUpcoming ? 'var(--text-muted)' : 'var(--text-main)' }}>
              {isUpcoming ? '0/0' : (innings2 ? `${innings2.total_runs}/${innings2.wickets}` : (match.team2_score || '0/0'))}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {isUpcoming ? '(0.0 ov)' : (innings2 ? `(${innings2.overs} ov)` : (match.team2_overs ? `(${match.team2_overs} ov)` : '(0.0 ov)'))}
            </div>
          </div>
        </div>
      </div>

      {/* Match Status Note / Result */}
      <div style={{ fontSize: '0.85rem', fontWeight: 600, color: isCompleted ? 'var(--turf-emerald)' : (isLive ? '#FCA5A5' : 'var(--text-secondary)') }}>
        {match.result_summary || (
          isLive 
            ? '🔴 Match in progress. Click to open live tracker.' 
            : `📅 ${new Date(match.match_date || Date.now()).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })} • ${match.venue || 'College Cricket Ground'}`
        )}
      </div>

      {/* Match Playing Rules Badge */}
      {match.custom_rules && (
        <div style={{
          fontSize: '0.74rem',
          color: 'var(--championship-gold)',
          background: 'rgba(245, 158, 11, 0.08)',
          border: '1px solid rgba(245, 158, 11, 0.22)',
          borderRadius: 'var(--radius-sm)',
          padding: '0.2rem 0.55rem',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.35rem',
          width: 'fit-content'
        }}>
          <span>📜</span>
          <span style={{ fontWeight: 600 }}>{match.custom_rules}</span>
        </div>
      )}

      {/* Bottom Actions */}
      {showActions && (
        <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap', marginTop: '0.35rem' }}>
          {isLive ? (
            <Link 
              to={`/live?match=${match.id}`} 
              className="btn btn-crimson btn-sm" 
              style={{ padding: '0.4rem 1rem', fontSize: '0.84rem' }}
            >
              <Radio size={14} /> Watch Live Score
            </Link>
          ) : (
            <Link 
              to={`/matches/${match.id}`} 
              className="btn btn-secondary btn-sm" 
              style={{ padding: '0.4rem 0.95rem', fontSize: '0.84rem' }}
            >
              View Details <ChevronRight size={14} />
            </Link>
          )}

          {/* Quick Umpire Scorer Link */}
          <Link
            to={`/admin/scoring?match=${match.id}`}
            className="btn btn-gold btn-sm"
            title="Launch Scorer"
            style={{ padding: '0.4rem 0.85rem', fontSize: '0.84rem' }}
          >
            <Play size={13} /> Scorer
          </Link>
        </div>
      )}
    </div>
  );
};

export default MatchCard;
