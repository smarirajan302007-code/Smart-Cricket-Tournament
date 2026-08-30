import React, { useState, useEffect } from 'react';
import { Trophy, Award } from 'lucide-react';
import { PointsTable as PointsTableComponent } from '../components/PointsTable';
import { matchService } from '../services/matchService';
import { Loading } from '../components/Loading';
import { isSupabaseConfigured } from '../services/supabase';
import { BackButton } from '../components/BackButton';

export const PointsTable = () => {
  const [standings, setStandings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStandings = async () => {
      try {
        if (isSupabaseConfigured()) {
          const data = await matchService.getPointsTable();
          setStandings(data || []);
        }
      } catch (err) {
        console.error('Points table error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStandings();
  }, []);

  return (
    <div className="container" style={{ paddingBottom: '4rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--championship-gold)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.35rem' }}>
          STANDINGS & QUALIFICATION
        </div>
        <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.6rem)', fontWeight: 900, marginBottom: '0.5rem' }}>
          🏆 Tournament Points Table
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '600px', margin: '0 auto' }}>
          Real-time group rankings, Net Run Rate (NRR), match results, and finals qualification status
        </p>
      </div>

      {loading ? (
        <Loading fullPage />
      ) : (
        <PointsTableComponent standings={standings} />
      )}
    </div>
  );
};

export default PointsTable;
