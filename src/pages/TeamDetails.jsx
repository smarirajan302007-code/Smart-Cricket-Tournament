import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Users, Crown, Calendar, ChevronLeft, Shield, Award } from 'lucide-react';
import { teamService } from '../services/teamService';
import { PlayerCard } from '../components/PlayerCard';
import { Loading } from '../components/Loading';
import { isSupabaseConfigured } from '../services/supabase';
import { useTheme } from '../context/ThemeContext';

export const TeamDetails = () => {
  const { id } = useParams();
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [team, setTeam] = useState(null);
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        if (isSupabaseConfigured()) {
          const data = await teamService.getTeamById(id);
          setTeam(data);
          setPlayers(data?.players || []);
        } else {
          // Placeholder fallback
          setTeam({
            id,
            name: 'CS Warriors',
            short_name: 'CSW',
            captain_name: 'Rahul Sharma',
            group_name: 'A',
            primary_color: '#059669',
            description: 'Defending champions representing the Computer Science Department.'
          });
          setPlayers([
            { id: 'p1', name: 'Rahul Sharma', role: 'Batsman', jersey_number: 7, total_runs: 184, total_wickets: 0, strike_rate: 165.2 },
            { id: 'p2', name: 'Amit Kumar', role: 'All-Rounder', jersey_number: 18, total_runs: 112, total_wickets: 5, strike_rate: 142.0 },
            { id: 'p3', name: 'Vikram Singh', role: 'Bowler', jersey_number: 99, total_runs: 24, total_wickets: 8, strike_rate: 110.0 },
            { id: 'p4', name: 'Rohan Verma', role: 'Wicket-Keeper', jersey_number: 10, total_runs: 88, total_wickets: 0, strike_rate: 130.5 },
          ]);
        }
      } catch (err) {
        console.error('Error fetching team details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTeam();
  }, [id]);

  if (loading) return <Loading fullPage />;
  if (!team) {
    return (
      <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
        <h2>Team not found</h2>
        <Link to="/teams" className="btn btn-primary" style={{ marginTop: '1rem' }}>
          Back to Teams
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingBottom: '4rem' }}>
      {/* Team Header Banner - Centered Theme-Aware */}
      <div className="glass-card" style={{
        padding: '2.75rem 2rem',
        marginBottom: '2.5rem',
        background: isLight 
          ? 'linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(254, 243, 232, 0.98) 100%)' 
          : `linear-gradient(135deg, rgba(13, 21, 39, 0.95), ${team.primary_color ? `${team.primary_color}33` : 'rgba(16, 185, 129, 0.15)'})`,
        border: '1.5px solid var(--border-light)',
        boxShadow: 'var(--clay-shadow)',
        textAlign: 'center'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.25rem' }}>
          <div style={{
            width: '88px',
            height: '88px',
            borderRadius: '22px',
            background: team.primary_color || 'var(--turf-emerald)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2.5rem',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
            border: '2.5px solid rgba(255, 255, 255, 0.25)',
            overflow: 'hidden'
          }}>
            {team.logo_url ? (
              <img src={team.logo_url} alt={team.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              '🏏'
            )}
          </div>

          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem', justifyContent: 'center' }}>
              <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.6rem)', fontWeight: 900 }}>{team.name}</h1>
              <span className="badge badge-role" style={{ fontSize: '0.82rem' }}>{team.short_name}</span>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '600px', margin: '0 auto 1.5rem auto' }}>
              {team.description || 'Registered college cricket squad.'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <div style={{ background: 'var(--bg-secondary)', padding: '0.6rem 1.4rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Captain</div>
              <div style={{ fontWeight: 700, color: 'var(--championship-gold)' }}>
                {team.captain?.full_name || team.captain_name || 'Rahul Sharma'}
              </div>
            </div>
            {team.vice_captain_name && (
              <div style={{ background: 'var(--bg-secondary)', padding: '0.6rem 1.4rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Vice Captain</div>
                <div style={{ fontWeight: 700, color: 'var(--turf-emerald)' }}>
                  {team.vice_captain_name}
                </div>
              </div>
            )}
            <div style={{ background: 'var(--bg-secondary)', padding: '0.6rem 1.4rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Squad Size</div>
              <div style={{ fontWeight: 700, color: 'var(--turf-emerald)' }}>
                {players.length || 11} Players
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Squad Roster */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--turf-emerald)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Official Squad
            </div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Team Players</h2>
          </div>
        </div>

        <div className="grid-cards">
          {players.map((player) => (
            <PlayerCard key={player.id} player={player} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default TeamDetails;
