import React from 'react';
import { Trophy, Activity, Target, Zap } from 'lucide-react';

export const ScoreCard = ({ 
  battingTeam = 'CS Warriors', 
  bowlingTeam = 'CS Kings', 
  score = '76/3', 
  overs = '8.2', 
  crr = '9.12',
  target = null,
  rrr = null,
  striker = { name: 'Rahul Sharma', runs: 34, balls: 21, fours: 4, sixes: 1 },
  nonStriker = { name: 'Amit Kumar', runs: 18, balls: 14, fours: 2, sixes: 0 },
  currentBowler = { name: 'Vikram Singh', overs: '1.2', maidens: 0, runs: 14, wickets: 1 },
  recentBalls = ['1', '4', '0', 'W', '6', '1']
}) => {

  const renderBallMarker = (ball, index) => {
    let cls = 'ball-circle ball-dot';
    if (ball === '4') cls = 'ball-circle ball-four';
    else if (ball === '6') cls = 'ball-circle ball-six';
    else if (ball === 'W' || ball === 'w') cls = 'ball-circle ball-wicket';
    else if (ball.includes('wd') || ball.includes('nb') || ball.includes('b') || ball.includes('lb')) cls = 'ball-circle ball-extra';

    return (
      <span key={index} className={cls}>
        {ball}
      </span>
    );
  };

  return (
    <div className="glass-card" style={{
      padding: '2rem',
      background: 'linear-gradient(180deg, rgba(13, 21, 39, 0.9) 0%, rgba(7, 11, 20, 0.95) 100%)',
      border: '1px solid rgba(16, 185, 129, 0.3)',
      boxShadow: '0 12px 40px rgba(0, 0, 0, 0.6)'
    }}>
      {/* Top Banner */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid var(--border-subtle)',
        paddingBottom: '1.25rem',
        marginBottom: '1.5rem',
        gap: '1rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span className="badge badge-live">
            <span className="pulse-dot" /> LIVE INNINGS
          </span>
          <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)' }}>
            {battingTeam} vs {bowlingTeam}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', fontSize: '0.9rem' }}>
          <div>
            <span style={{ color: 'var(--text-muted)' }}>CRR: </span>
            <strong style={{ color: 'var(--turf-emerald)' }}>{crr}</strong>
          </div>
          {target && (
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Target: </span>
              <strong style={{ color: 'var(--championship-gold)' }}>{target}</strong>
            </div>
          )}
          {rrr && (
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Req RR: </span>
              <strong style={{ color: '#F87171' }}>{rrr}</strong>
            </div>
          )}
        </div>
      </div>

      {/* Main Score Hero Section */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '1.5rem',
        background: 'var(--bg-secondary)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--border-light)',
        marginBottom: '1.75rem',
        gap: '1.5rem'
      }}>
        <div>
          <div style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', fontWeight: 700 }}>
            Batting: {battingTeam}
          </div>
          <div style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '3.5rem',
            fontWeight: 900,
            lineHeight: 1,
            color: 'var(--text-main)',
            letterSpacing: '-0.03em',
            margin: '0.4rem 0'
          }}>
            {score}
          </div>
          <div style={{ fontSize: '1.1rem', color: 'var(--turf-emerald)', fontWeight: 700 }}>
            {overs} Overs (Max 10)
          </div>
        </div>

        {/* Recent This Over */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '0.5rem' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            This Over Deliveries
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {recentBalls.map((b, i) => renderBallMarker(b, i))}
          </div>
        </div>
      </div>

      {/* Batsmen and Bowler Tables */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
        {/* Batsmen */}
        <div style={{ background: 'var(--bg-secondary)', padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--turf-emerald)', textTransform: 'uppercase', marginBottom: '0.75rem', letterSpacing: '0.05em' }}>
            🏏 Batter at Crease
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                {striker.name} <span style={{ color: 'var(--turf-emerald)' }}>*</span>
              </div>
              <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-secondary)' }}>
                <strong style={{ color: 'var(--text-main)' }}>{striker.runs}</strong> ({striker.balls}b, {striker.fours}x4, {striker.sixes}x6)
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>
                {nonStriker.name}
              </div>
              <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-secondary)' }}>
                <strong style={{ color: 'var(--text-main)' }}>{nonStriker.runs}</strong> ({nonStriker.balls}b, {nonStriker.fours}x4, {nonStriker.sixes}x6)
              </div>
            </div>
          </div>
        </div>

        {/* Current Bowler */}
        <div style={{ background: 'var(--bg-secondary)', padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--championship-gold)', textTransform: 'uppercase', marginBottom: '0.75rem', letterSpacing: '0.05em' }}>
            🎯 Current Bowler
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem', marginTop: '0.4rem' }}>
            <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>
              {currentBowler.name}
            </div>
            <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-secondary)' }}>
              <span>{currentBowler.overs} ov</span>
              <span>{currentBowler.runs} runs</span>
              <strong style={{ color: 'var(--live-crimson)' }}>{currentBowler.wickets} wkt</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScoreCard;
