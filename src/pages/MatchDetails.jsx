import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronLeft, Trophy, Calendar, MapPin, Radio, Shield, Award } from 'lucide-react';
import { matchService } from '../services/matchService';
import { Loading } from '../components/Loading';
import { isSupabaseConfigured } from '../services/supabase';

export const MatchDetails = () => {
  const { id } = useParams();
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMatch = async () => {
      try {
        if (isSupabaseConfigured()) {
          const data = await matchService.getMatchById(id);
          setMatch(data);
        } else {
          // Placeholder match details
          setMatch({
            id,
            match_number: 1,
            status: 'completed',
            team1: { name: 'CS Warriors', short_name: 'CSW', primary_color: '#059669' },
            team2: { name: 'CS Kings', short_name: 'CSK', primary_color: '#F59E0B' },
            team1_score: '96/4',
            team1_overs: '10.0',
            team2_score: '78/8',
            team2_overs: '10.0',
            result_summary: 'CS Warriors won by 18 runs',
            overs_limit: 10,
            venue: 'College Cricket Ground',
            match_date: '2026-08-28T10:00:00Z',
            toss_summary: 'CS Warriors won the toss and elected to bat first',
            player_of_match: { name: 'Rahul Sharma', role: 'Batsman' },
            tournament: { name: 'Annual Sports Day 2026' }
          });
        }
      } catch (err) {
        console.error('Error fetching match:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMatch();
  }, [id]);

  if (loading) return <Loading fullPage />;
  if (!match) {
    return (
      <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
        <h2>Match not found</h2>
        <Link to="/matches" className="btn btn-primary" style={{ marginTop: '1rem' }}>
          Back to Matches
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingBottom: '4rem' }}>
      {/* Match Header Hero */}
      <div className="glass-card" style={{ padding: '2.5rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginBottom: '1.75rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '1rem', textAlign: 'center' }}>
          <div>
            <span className="badge badge-completed" style={{ marginRight: '0.75rem' }}>{match.status?.toUpperCase()}</span>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Match #{match.match_number} • {match.tournament?.name || 'Smart Cricket Tournament 2026'}
            </span>
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            📍 {match.venue || 'College Cricket Ground'}
          </div>
        </div>

        {/* Big Teams Clash */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: '2rem', textAlign: 'center' }}>
          <div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>{match.team1?.name}</h2>
            <div style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--turf-emerald)', margin: '0.5rem 0' }}>
              {match.team1_score || '96/4'}
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>({match.team1_overs || '10.0'} Overs)</div>
          </div>

          <div style={{ color: 'var(--text-muted)', fontWeight: 800, fontSize: '1.2rem' }}>
            VS
          </div>

          <div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>{match.team2?.name}</h2>
            <div style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--championship-gold)', margin: '0.5rem 0' }}>
              {match.team2_score || '78/8'}
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>({match.team2_overs || '10.0'} Overs)</div>
          </div>
        </div>

        {/* Result Callout */}
        <div style={{
          marginTop: '2rem',
          background: 'var(--bg-secondary)',
          padding: '1rem',
          borderRadius: 'var(--radius-md)',
          textAlign: 'center',
          fontWeight: 700,
          color: 'var(--turf-emerald)',
          fontSize: '1.1rem',
          border: '1px solid var(--border-subtle)'
        }}>
          🏆 {match.result_summary || 'CS Warriors won by 18 runs'}
        </div>
      </div>

      {/* Toss, Rules & Player of Match Highlights */}
      <div className="grid-2">
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--championship-gold)' }}>
            📜 Match Rules & Playing Conditions
          </h3>
          <p style={{ color: 'var(--text-main)', fontSize: '0.92rem', lineHeight: 1.6, fontWeight: 600 }}>
            {match.custom_rules || 'Official ICC T10 Rules (Max 2 overs per bowler, Powerplay 3 overs)'}
          </p>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.5rem' }}>
            {match.toss_summary || 'Toss elected to bat first.'}
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--turf-emerald)' }}>
            🌟 Player of the Match
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Award size={24} color="var(--championship-gold)" />
            <div>
              <strong style={{ color: 'var(--text-main)', fontSize: '1rem' }}>
                {match.player_of_match?.name || 'Rahul Sharma'}
              </strong>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Top performance of the clash
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MatchDetails;
