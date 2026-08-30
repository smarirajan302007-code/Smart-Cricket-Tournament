import React from 'react';
import { Trophy, Award, TrendingUp } from 'lucide-react';

export const PointsTable = ({ standings = [] }) => {
  // Default mock data if empty
  const data = standings.length > 0 ? standings : [
    { rank: 1, team: 'CS Warriors', short: 'CSW', played: 3, won: 3, lost: 0, nr: 0, nrr: '+1.850', points: 6 },
    { rank: 2, team: 'CS Kings', short: 'CSK', played: 3, won: 2, lost: 1, nr: 0, nrr: '+0.420', points: 4 },
    { rank: 3, team: 'CS Tigers', short: 'CST', played: 3, won: 1, lost: 2, nr: 0, nrr: '-0.210', points: 2 },
    { rank: 4, team: 'CS Titans', short: 'CSN', played: 3, won: 0, lost: 3, nr: 0, nrr: '-2.050', points: 0 },
  ];

  return (
    <div className="glass-card" style={{ padding: '1.5rem', overflowX: 'auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Trophy size={20} color="var(--championship-gold)" />
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Tournament Standings</h3>
        </div>
        <span className="badge badge-completed">Group Stage</span>
      </div>

      <table style={{
        width: '100%',
        borderCollapse: 'collapse',
        textAlign: 'left',
        fontSize: '0.9rem'
      }}>
        <thead>
          <tr style={{
            borderBottom: '1px solid var(--border-light)',
            color: 'var(--text-muted)',
            fontSize: '0.78rem',
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}>
            <th style={{ padding: '0.75rem 0.5rem' }}>Pos</th>
            <th style={{ padding: '0.75rem 0.5rem' }}>Team</th>
            <th style={{ padding: '0.75rem 0.5rem', textAlign: 'center' }}>P</th>
            <th style={{ padding: '0.75rem 0.5rem', textAlign: 'center' }}>W</th>
            <th style={{ padding: '0.75rem 0.5rem', textAlign: 'center' }}>L</th>
            <th style={{ padding: '0.75rem 0.5rem', textAlign: 'center' }}>NR</th>
            <th style={{ padding: '0.75rem 0.5rem', textAlign: 'center' }}>NRR</th>
            <th style={{ padding: '0.75rem 0.5rem', textAlign: 'center', color: 'var(--championship-gold)', fontWeight: 800 }}>PTS</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => {
            const isTop2 = idx < 2;
            return (
              <tr 
                key={idx} 
                style={{
                  borderBottom: '1px solid var(--border-subtle)',
                  background: isTop2 ? 'rgba(16, 185, 129, 0.04)' : 'transparent',
                  transition: 'background var(--transition-fast)'
                }}
              >
                <td style={{ padding: '0.85rem 0.5rem', fontWeight: 700, color: isTop2 ? 'var(--turf-emerald)' : 'var(--text-secondary)' }}>
                  {row.rank || idx + 1}
                </td>
                <td style={{ padding: '0.85rem 0.5rem', fontWeight: 700, color: 'var(--text-main)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>{row.team?.name || row.team}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>({row.team?.short_name || row.short})</span>
                  </div>
                </td>
                <td style={{ padding: '0.85rem 0.5rem', textAlign: 'center', color: 'var(--text-secondary)' }}>{row.played ?? row.matches_played ?? 0}</td>
                <td style={{ padding: '0.85rem 0.5rem', textAlign: 'center', color: 'var(--turf-emerald)', fontWeight: 600 }}>{row.won ?? row.matches_won ?? 0}</td>
                <td style={{ padding: '0.85rem 0.5rem', textAlign: 'center', color: 'var(--live-crimson)' }}>{row.lost ?? row.matches_lost ?? 0}</td>
                <td style={{ padding: '0.85rem 0.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>{row.nr ?? row.no_result ?? 0}</td>
                <td style={{ padding: '0.85rem 0.5rem', textAlign: 'center', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>
                  {row.nrr ?? row.net_run_rate ?? '0.000'}
                </td>
                <td style={{ padding: '0.85rem 0.5rem', textAlign: 'center', fontWeight: 800, color: 'var(--championship-gold)', fontSize: '1rem' }}>
                  {row.points ?? 0}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div style={{ marginTop: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: 'var(--turf-emerald)' }} />
        <span>Top 2 teams qualify for the Finals</span>
      </div>
    </div>
  );
};

export default PointsTable;
