import React from 'react';
import { Link } from 'react-router-dom';
import { Users, Crown, ChevronRight, Shield, Edit3, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const TeamCard = ({ team, onEdit, onDelete }) => {
  const { isAdmin } = useAuth();

  if (!team) return null;

  return (
    <div className="glass-card interactive" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {/* Team Logo or Avatar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{
            width: '52px',
            height: '52px',
            borderRadius: '12px',
            background: team.primary_color ? `linear-gradient(135deg, ${team.primary_color}, #0F172A)` : 'linear-gradient(135deg, var(--turf-emerald), #065F46)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.5rem',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            {team.logo_url ? (
              <img 
                src={team.logo_url} 
                alt={team.name} 
                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '12px' }} 
              />
            ) : (
              '🏏'
            )}
          </div>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)' }}>
              {team.name}
            </h3>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              {team.short_name || 'TEAM'}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          {team.group_name && (
            <span className="badge badge-role" style={{ fontSize: '0.7rem' }}>
              Group {team.group_name}
            </span>
          )}

          {/* Admin Controls */}
          {(isAdmin || onEdit) && (
            <div style={{ display: 'inline-flex', gap: '0.3rem', marginLeft: '0.25rem' }}>
              {onEdit && (
                <button
                  onClick={(e) => { e.preventDefault(); onEdit(team); }}
                  className="btn btn-secondary btn-sm"
                  style={{ padding: '0.3rem' }}
                  title="Edit Team & Squad"
                >
                  <Edit3 size={14} />
                </button>
              )}
              {onDelete && (
                <button
                  onClick={(e) => { e.preventDefault(); onDelete(team.id, team.name); }}
                  className="btn btn-secondary btn-sm"
                  style={{ color: '#FCA5A5', padding: '0.3rem' }}
                  title="Delete Team"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Details Row: Captain & Vice-Captain */}
      <div style={{
        background: 'var(--bg-secondary)',
        padding: '0.75rem 1rem',
        borderRadius: 'var(--radius-md)',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.35rem',
        fontSize: '0.85rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)' }}>
            <Crown size={14} color="var(--championship-gold)" />
            <span>Captain:</span>
          </div>
          <strong style={{ color: 'var(--championship-gold)' }}>
            {team.captain_name || team.captain?.full_name || 'TBD'}
          </strong>
        </div>

        {team.vice_captain_name && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.35rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)' }}>
              <span style={{ color: 'var(--turf-emerald)', fontSize: '0.75rem' }}>⚡</span>
              <span>Vice-Captain:</span>
            </div>
            <strong style={{ color: 'var(--turf-emerald)' }}>
              {team.vice_captain_name}
            </strong>
          </div>
        )}
      </div>

      {/* Action */}
      <Link 
        to={`/teams/${team.id}`}
        className="btn btn-secondary btn-sm" 
        style={{ width: '100%', justifyContent: 'space-between', marginTop: 'auto' }}
      >
        <span>View Squad ({team.players?.length || 11} Players)</span>
        <ChevronRight size={16} />
      </Link>
    </div>
  );
};

export default TeamCard;
