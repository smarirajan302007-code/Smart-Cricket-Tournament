import React from 'react';
import { Award, Flame, Target, Zap, Shield, TrendingUp } from 'lucide-react';
import { BackButton } from '../components/BackButton';

export const Statistics = () => {
  const topRunScorers = [
    { name: 'Rahul Sharma', team: 'CS Warriors', runs: 184, balls: 111, strikeRate: 165.2, fours: 22, sixes: 8, high: '82*' },
    { name: 'Amit Kumar', team: 'CS Kings', runs: 156, balls: 98, strikeRate: 159.1, fours: 16, sixes: 9, high: '64' },
    { name: 'Vikram Singh', team: 'CS Tigers', runs: 132, balls: 85, strikeRate: 155.3, fours: 14, sixes: 6, high: '55*' },
    { name: 'Rohit Verma', team: 'CS Warriors', runs: 118, balls: 80, strikeRate: 147.5, fours: 12, sixes: 4, high: '48' },
    { name: 'Suresh Raina', team: 'CS Titans', runs: 96, balls: 68, strikeRate: 141.2, fours: 9, sixes: 3, high: '42' },
  ];

  const topWicketTakers = [
    { name: 'Jasprit Bumrah', team: 'CS Titans', wickets: 9, overs: 6.0, economy: 5.20, best: '4/12' },
    { name: 'Rashid Khan', team: 'CS Kings', wickets: 8, overs: 6.0, economy: 5.80, best: '3/15' },
    { name: 'Mohammed Shami', team: 'CS Warriors', wickets: 7, overs: 6.0, economy: 6.10, best: '3/18' },
    { name: 'Yuzvendra Chahal', team: 'CS Tigers', wickets: 6, overs: 5.4, economy: 6.50, best: '2/14' },
    { name: 'Bhuvneshwar Kumar', team: 'CS Warriors', wickets: 5, overs: 6.0, economy: 6.80, best: '2/20' },
  ];

  return (
    <div className="container" style={{ paddingBottom: '4rem' }}>
      {/* Centered Page Header */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--turf-emerald)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.35rem' }}>
          LEADERBOARDS & ANALYTICS
        </div>
        <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.6rem)', fontWeight: 900, marginBottom: '0.5rem' }}>
          📊 Tournament Statistics
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '600px', margin: '0 auto' }}>
          Top run getters, leading wicket takers, highest strike rates, and tournament milestones
        </p>
      </div>

      {/* Top 2 Cards: Orange & Purple Cap */}
      <div className="grid-2" style={{ marginBottom: '2.5rem' }}>
        {/* Top Run Scorer */}
        <div className="glass-card" style={{
          padding: '2rem',
          border: '1.5px solid var(--border-gold)',
          background: 'linear-gradient(135deg, rgba(251, 146, 60, 0.12) 0%, var(--bg-card) 100%)',
          boxShadow: 'var(--clay-shadow)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <span className="badge badge-upcoming" style={{ fontWeight: 800 }}>🏆 TOP RUN SCORER</span>
            <Flame size={22} color="var(--championship-gold)" />
          </div>
          <h2 style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--championship-gold)' }}>
            Rahul Sharma
          </h2>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.25rem', fontWeight: 600 }}>
            CS Warriors • 3 Innings
          </div>
          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>TOTAL RUNS</div>
              <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--text-main)' }}>184</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>STRIKE RATE</div>
              <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--turf-emerald)' }}>165.2</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>HIGH SCORE</div>
              <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--text-main)' }}>82*</div>
            </div>
          </div>
        </div>

        {/* Top Wicket Taker */}
        <div className="glass-card" style={{
          padding: '2rem',
          border: '1.5px solid rgba(139, 92, 246, 0.35)',
          background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.12) 0%, var(--bg-card) 100%)',
          boxShadow: 'var(--clay-shadow)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <span className="badge" style={{ background: 'rgba(139, 92, 246, 0.15)', color: '#9333EA', border: '1px solid rgba(139, 92, 246, 0.35)', fontWeight: 800 }}>
              🎯 TOP WICKET TAKER
            </span>
            <Target size={22} color="#9333EA" />
          </div>
          <h2 style={{ fontSize: '2rem', fontWeight: 900, color: '#9333EA' }}>
            Jasprit Bumrah
          </h2>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.25rem', fontWeight: 600 }}>
            CS Titans • 6.0 Overs
          </div>
          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>WICKETS</div>
              <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--live-crimson)' }}>9</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>ECONOMY</div>
              <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--turf-emerald)' }}>5.20</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>BEST BOWLING</div>
              <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--text-main)' }}>4/12</div>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Tables Grid */}
      <div className="grid-2">
        {/* Most Runs Table */}
        <div className="glass-card" style={{ padding: '1.75rem', overflowX: 'auto', boxShadow: 'var(--clay-shadow)' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 900, marginBottom: '1.25rem', color: 'var(--championship-gold)' }}>
            🏏 Most Runs Leaders
          </h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-muted)', fontSize: '0.78rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '0.75rem 0.5rem', textAlign: 'left' }}>Player</th>
                <th style={{ padding: '0.75rem 0.5rem', textAlign: 'center' }}>Runs</th>
                <th style={{ padding: '0.75rem 0.5rem', textAlign: 'center' }}>SR</th>
                <th style={{ padding: '0.75rem 0.5rem', textAlign: 'center' }}>HS</th>
              </tr>
            </thead>
            <tbody>
              {topRunScorers.map((p, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '0.85rem 0.5rem', fontWeight: 700 }}>
                    {p.name} <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>({p.team})</span>
                  </td>
                  <td style={{ padding: '0.85rem 0.5rem', textAlign: 'center', fontWeight: 800, color: 'var(--turf-emerald)' }}>
                    {p.runs}
                  </td>
                  <td style={{ padding: '0.85rem 0.5rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    {p.strikeRate}
                  </td>
                  <td style={{ padding: '0.85rem 0.5rem', textAlign: 'center', fontWeight: 700 }}>
                    {p.high}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Most Wickets Table */}
        <div className="glass-card" style={{ padding: '1.75rem', overflowX: 'auto', boxShadow: 'var(--clay-shadow)' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 900, marginBottom: '1.25rem', color: '#9333EA' }}>
            🎯 Most Wickets Leaders
          </h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-muted)', fontSize: '0.78rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '0.75rem 0.5rem', textAlign: 'left' }}>Bowler</th>
                <th style={{ padding: '0.75rem 0.5rem', textAlign: 'center' }}>Wkts</th>
                <th style={{ padding: '0.75rem 0.5rem', textAlign: 'center' }}>Econ</th>
                <th style={{ padding: '0.75rem 0.5rem', textAlign: 'center' }}>Best</th>
              </tr>
            </thead>
            <tbody>
              {topWicketTakers.map((p, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '0.85rem 0.5rem', fontWeight: 700 }}>
                    {p.name} <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>({p.team})</span>
                  </td>
                  <td style={{ padding: '0.85rem 0.5rem', textAlign: 'center', fontWeight: 800, color: 'var(--live-crimson)' }}>
                    {p.wickets}
                  </td>
                  <td style={{ padding: '0.85rem 0.5rem', textAlign: 'center', color: 'var(--turf-emerald)', fontWeight: 700 }}>
                    {p.economy}
                  </td>
                  <td style={{ padding: '0.85rem 0.5rem', textAlign: 'center', fontWeight: 700 }}>
                    {p.best}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Statistics;
