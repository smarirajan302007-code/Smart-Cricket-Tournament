import React from 'react';
import { User, Award, Zap, Activity, GraduationCap, Edit3, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const PlayerCard = ({ player, onEdit, onDelete }) => {
  const { isAdmin } = useAuth();

  if (!player) return null;

  const getRoleBadge = (role) => {
    switch (role?.toLowerCase()) {
      case 'batsman':
      case 'batter':
        return <span className="badge" style={{ background: 'rgba(59, 130, 246, 0.2)', color: '#93C5FD', border: '1px solid rgba(59, 130, 246, 0.4)' }}>🏏 Batsman</span>;
      case 'bowler':
        return <span className="badge" style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#FCA5A5', border: '1px solid rgba(239, 68, 68, 0.4)' }}>🎯 Bowler</span>;
      case 'all-rounder':
      case 'allrounder':
        return <span className="badge" style={{ background: 'rgba(245, 158, 11, 0.2)', color: '#FCD34D', border: '1px solid rgba(245, 158, 11, 0.4)' }}>⚡ All-Rounder</span>;
      case 'wicket-keeper':
      case 'keeper':
        return <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.2)', color: '#6EE7B7', border: '1px solid rgba(16, 185, 129, 0.4)' }}>🧤 Wicket Keeper</span>;
      default:
        return <span className="badge badge-role">{role || 'Player'}</span>;
    }
  };

  return (
    <div className="glass-card interactive" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flex: 1, minWidth: 0 }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--bg-tertiary), #1E293B)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-main)',
            fontSize: '1.25rem',
            border: '1px solid var(--border-light)',
            flexShrink: 0
          }}>
            {player.photo_url ? (
              <img 
                src={player.photo_url} 
                alt={player.name} 
                style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} 
              />
            ) : (
              <User size={22} color="var(--text-secondary)" />
            )}
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <h4 style={{ fontSize: '1.05rem', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {player.name}
              </h4>
              {player.jersey_number && (
                <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--championship-gold)' }}>
                  #{player.jersey_number}
                </span>
              )}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span>{player.team?.name || player.team_name || 'Free Agent'}</span>
              {player.roll_no && (
                <>
                  <span>•</span>
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--championship-gold)' }}>{player.roll_no}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Action Controls if onEdit / onDelete passed */}
        {(onEdit || onDelete) && (
          <div style={{ display: 'inline-flex', gap: '0.3rem' }}>
            {onEdit && (
              <button
                onClick={(e) => { e.preventDefault(); onEdit(player); }}
                className="btn btn-secondary btn-sm"
                style={{ padding: '0.3rem' }}
                title="Edit Player"
              >
                <Edit3 size={14} />
              </button>
            )}
            {onDelete && (
              <button
                onClick={(e) => { e.preventDefault(); onDelete(player.id, player.name); }}
                className="btn btn-secondary btn-sm"
                style={{ color: '#FCA5A5', padding: '0.3rem' }}
                title="Delete Player"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Class & Playing Role */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.1rem' }}>
        {getRoleBadge(player.role)}
        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', background: 'var(--bg-secondary)', padding: '0.2rem 0.5rem', borderRadius: '4px', border: '1px solid var(--border-subtle)' }}>
          {player.class_name || 'Class N/A'}
        </span>
      </div>

      {/* Stats Mini Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '0.5rem',
        background: 'var(--bg-secondary)',
        padding: '0.6rem',
        borderRadius: 'var(--radius-sm)',
        textAlign: 'center',
        fontSize: '0.8rem'
      }}>
        <div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>RUNS</div>
          <div style={{ fontWeight: 700, color: 'var(--turf-emerald)' }}>{player.total_runs ?? 0}</div>
        </div>
        <div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>WKTS</div>
          <div style={{ fontWeight: 700, color: 'var(--championship-gold)' }}>{player.total_wickets ?? 0}</div>
        </div>
        <div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>SR</div>
          <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{player.strike_rate ? Number(player.strike_rate).toFixed(1) : '-'}</div>
        </div>
      </div>
    </div>
  );
};

export default PlayerCard;
