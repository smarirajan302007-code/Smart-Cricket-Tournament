import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Radio, RefreshCw, Volume2, Share2, Sparkles, Activity } from 'lucide-react';
import { ScoreCard } from '../components/ScoreCard';
import { matchService } from '../services/matchService';
import { scoringService } from '../services/scoringService';
import { Loading } from '../components/Loading';
import { isSupabaseConfigured } from '../services/supabase';
import { BackButton } from '../components/BackButton';

export const LiveScore = () => {
  const [searchParams] = useSearchParams();
  const matchIdParam = searchParams.get('match');

  const [match, setMatch] = useState(null);
  const [currentInnings, setCurrentInnings] = useState(null);
  const [balls, setBalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastEvent, setLastEvent] = useState('');

  // Initial load
  useEffect(() => {
    const fetchLiveMatch = async () => {
      try {
        if (isSupabaseConfigured()) {
          let liveData = null;
          if (matchIdParam) {
            liveData = await matchService.getMatchById(matchIdParam);
          } else {
            liveData = await matchService.getLiveMatch();
          }

          if (liveData) {
            setMatch(liveData);
            const activeInnings = liveData.innings?.find(i => i.is_active) || liveData.innings?.[0];
            setCurrentInnings(activeInnings);

            if (activeInnings) {
              const ballsHistory = await scoringService.getInningsBalls(activeInnings.id);
              setBalls(ballsHistory || []);
            }
          }
        } else {
          // Placeholder live match data matching user prompt
          setMatch({
            id: 'm1',
            team1: { name: 'CS Warriors', short_name: 'CSW' },
            team2: { name: 'CS Kings', short_name: 'CSK' },
            status: 'live'
          });
          setCurrentInnings({
            id: 'inn1',
            batting_team_name: 'CS Warriors',
            bowling_team_name: 'CS Kings',
            total_runs: 76,
            wickets: 3,
            overs: 8.2,
            current_run_rate: 9.12
          });
          setBalls([
            { id: 'b6', ball_number_display: '8.2', runs_scored: 1, commentary: 'Vikram Singh to Rahul Sharma: 1 run, pushed to deep cover.', ball_type: 'normal' },
            { id: 'b5', ball_number_display: '8.1', runs_scored: 4, commentary: 'FOUR! Smashed over extra cover boundary!', ball_type: 'four' },
            { id: 'b4', ball_number_display: '7.6', runs_scored: 0, commentary: 'Defended cleanly back to the bowler.', ball_type: 'dot' },
            { id: 'b3', ball_number_display: '7.5', runs_scored: 0, commentary: 'OUT! Caught at mid-on! Big breakthrough for CS Kings!', ball_type: 'wicket' },
            { id: 'b2', ball_number_display: '7.4', runs_scored: 6, commentary: 'MAXIMUM! Cracking pull shot over deep square leg for SIX!', ball_type: 'six' },
            { id: 'b1', ball_number_display: '7.3', runs_scored: 1, commentary: 'Worked away to midwicket for a single.', ball_type: 'normal' },
          ]);
        }
      } catch (err) {
        console.error('Live score error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLiveMatch();
  }, [matchIdParam]);

  // Subscribe to Realtime if innings is loaded
  useEffect(() => {
    if (!currentInnings?.id || !isSupabaseConfigured()) return;

    const channel = scoringService.subscribeToInnings(
      currentInnings.id,
      (newBall) => {
        setBalls(prev => [newBall, ...prev]);
        setLastEvent(`Ball Recorded: ${newBall.commentary || 'Score update'}`);
      },
      (updatedInnings) => {
        setCurrentInnings(prev => ({ ...prev, ...updatedInnings }));
      }
    );

    return () => {
      scoringService.unsubscribe(channel);
    };
  }, [currentInnings?.id]);

  if (loading) return <Loading fullPage text="Connecting to Realtime Score Center..." />;

  return (
    <div className="container" style={{ paddingBottom: '4rem' }}>
      {/* Centered Top Notification Bar */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '2rem',
        gap: '1rem',
        textAlign: 'center'
      }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <span className="badge badge-live" style={{ fontSize: '0.85rem', padding: '0.35rem 0.85rem' }}>
            <span className="pulse-dot" /> LIVE BALL-BY-BALL
          </span>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Real-time feed without manual page refresh
          </span>
        </div>

        <button 
          onClick={() => window.location.reload()} 
          className="btn btn-secondary btn-sm"
        >
          <RefreshCw size={14} /> Refresh Feed
        </button>
      </div>

      {/* Main Realtime ScoreCard */}
      <div style={{ marginBottom: '2.5rem' }}>
        <ScoreCard 
          battingTeam={match?.team1?.name || 'CS Warriors'}
          bowlingTeam={match?.team2?.name || 'CS Kings'}
          score={currentInnings ? `${currentInnings.total_runs}/${currentInnings.wickets}` : '76/3'}
          overs={currentInnings?.overs ? String(currentInnings.overs) : '8.2'}
          crr={currentInnings?.current_run_rate ? String(currentInnings.current_run_rate) : '9.12'}
          recentBalls={['1', '4', '0', 'W', '6', '1']}
        />
      </div>

      {/* Live Ball-by-Ball Commentary Feed */}
      <div className="glass-card" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Radio size={20} color="#EF4444" />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Ball-by-Ball Live Commentary</h3>
          </div>
          <span className="badge badge-role">Auto-Updating</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {balls.map((b, idx) => {
            const isFour = b.runs_scored === 4 || b.ball_type === 'four';
            const isSix = b.runs_scored === 6 || b.ball_type === 'six';
            const isWkt = b.is_wicket || b.ball_type === 'wicket';

            return (
              <div 
                key={b.id || idx}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '1rem',
                  padding: '0.85rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  background: isWkt 
                    ? 'rgba(239, 68, 68, 0.1)' 
                    : (isSix ? 'rgba(245, 158, 11, 0.1)' : (isFour ? 'rgba(59, 130, 246, 0.1)' : 'var(--bg-secondary)')),
                  border: isWkt 
                    ? '1px solid rgba(239, 68, 68, 0.3)' 
                    : (isSix ? '1px solid rgba(245, 158, 11, 0.3)' : '1px solid var(--border-subtle)'),
                  transition: 'transform var(--transition-fast)'
                }}
              >
                <div style={{
                  padding: '0.2rem 0.5rem',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-tertiary)',
                  fontFamily: 'var(--font-heading)',
                  fontWeight: 800,
                  fontSize: '0.85rem',
                  color: 'var(--turf-emerald)',
                  whiteSpace: 'nowrap'
                }}>
                  {b.over_number !== undefined ? `${b.over_number}.${b.ball_number}` : (b.ball_number_display || '8.2')}
                </div>

                <div style={{ flex: 1 }}>
                  <p style={{
                    fontSize: '0.92rem',
                    color: isWkt ? '#FCA5A5' : (isSix ? '#FCD34D' : 'var(--text-main)'),
                    fontWeight: (isSix || isFour || isWkt) ? 700 : 500,
                    lineHeight: 1.5
                  }}>
                    {b.commentary || `${b.runs_scored} runs scored.`}
                  </p>
                </div>

                <div>
                  <span className={`ball-circle ${isWkt ? 'ball-wicket' : (isSix ? 'ball-six' : (isFour ? 'ball-four' : 'ball-dot'))}`}>
                    {isWkt ? 'W' : (b.runs_scored ?? 0)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default LiveScore;
