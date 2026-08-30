import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Radio, RotateCcw, Award, CheckCircle, AlertCircle, Play, UserCheck, Shield, Users, RefreshCw } from 'lucide-react';
import { ScoreCard } from '../../components/ScoreCard';
import { matchService } from '../../services/matchService';
import { teamService } from '../../services/teamService';
import { scoringService } from '../../services/scoringService';
import { BackButton } from '../../components/BackButton';
import { Loading } from '../../components/Loading';

export const AdminScoring = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const matchIdParam = searchParams.get('match');

  const [matches, setMatches] = useState([]);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [loading, setLoading] = useState(true);

  // Teams & Squads
  const [team1Players, setTeam1Players] = useState([]);
  const [team2Players, setTeam2Players] = useState([]);

  // Scoring Engine State - Starts at 0 for upcoming/fresh matches
  const [runs, setRuns] = useState(0);
  const [wickets, setWickets] = useState(0);
  const [legalBallsInOver, setLegalBallsInOver] = useState(0);
  const [completedOvers, setCompletedOvers] = useState(0);
  const [currentInningsNum, setCurrentInningsNum] = useState(1);

  // Batsmen & Bowler
  const [striker, setStriker] = useState({ id: 'p1', name: 'Striker', runs: 0, balls: 0, fours: 0, sixes: 0 });
  const [nonStriker, setNonStriker] = useState({ id: 'p2', name: 'Non-Striker', runs: 0, balls: 0, fours: 0, sixes: 0 });
  const [currentBowler, setCurrentBowler] = useState({ id: 'b1', name: 'Bowler', overs: '0.0', maidens: 0, runs: 0, wickets: 0 });

  // Ball History
  const [recentBalls, setRecentBalls] = useState([]);
  const [showWicketModal, setShowWicketModal] = useState(false);
  const [wicketType, setWicketType] = useState('Caught');
  const [newBatsmanId, setNewBatsmanId] = useState('');
  const [customBatsmanName, setCustomBatsmanName] = useState('');

  const loadMatchesAndCurrent = async () => {
    try {
      setLoading(true);
      const matchList = await matchService.getMatches();
      setMatches(matchList || []);

      let activeM = null;
      if (matchIdParam) {
        activeM = matchList?.find(m => m.id === matchIdParam);
      }
      if (!activeM && matchList?.length > 0) {
        activeM = matchList.find(m => m.status === 'live') || matchList[0];
      }

      setSelectedMatch(activeM);

      if (activeM) {
        // Parse existing score if match is live or has scores
        if (activeM.team1_score && activeM.status === 'live') {
          const scoreParts = activeM.team1_score.split('/');
          const parsedRuns = parseInt(scoreParts[0], 10) || 0;
          const parsedWickets = parseInt(scoreParts[1], 10) || 0;
          setRuns(parsedRuns);
          setWickets(parsedWickets);

          if (activeM.team1_overs) {
            const overParts = activeM.team1_overs.split('.');
            setCompletedOvers(parseInt(overParts[0], 10) || 0);
            setLegalBallsInOver(parseInt(overParts[1], 10) || 0);
          }
        } else {
          // Upcoming match must strictly start at 0
          setRuns(0);
          setWickets(0);
          setCompletedOvers(0);
          setLegalBallsInOver(0);
          setRecentBalls([]);
        }

        // Load squads
        const [p1, p2] = await Promise.all([
          teamService.getPlayers(activeM.team1_id || activeM.team1?.id),
          teamService.getPlayers(activeM.team2_id || activeM.team2?.id)
        ]);
        setTeam1Players(p1 || []);
        setTeam2Players(p2 || []);

        if (p1 && p1.length >= 2) {
          setStriker({ id: p1[0].id, name: p1[0].name, runs: 0, balls: 0, fours: 0, sixes: 0 });
          setNonStriker({ id: p1[1].id, name: p1[1].name, runs: 0, balls: 0, fours: 0, sixes: 0 });
        } else if (p1 && p1.length === 1) {
          setStriker({ id: p1[0].id, name: p1[0].name, runs: 0, balls: 0, fours: 0, sixes: 0 });
          setNonStriker({ id: 'p2-custom', name: 'Batter 2', runs: 0, balls: 0, fours: 0, sixes: 0 });
        }

        if (p2 && p2.length >= 1) {
          setCurrentBowler({ id: p2[0].id, name: p2[0].name, overs: '0.0', maidens: 0, runs: 0, wickets: 0 });
        }
      }
    } catch (err) {
      console.error('Error loading scorer matches:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMatchesAndCurrent();
  }, [matchIdParam]);

  const handleMatchSelect = (mId) => {
    setSearchParams({ match: mId });
  };

  // Switch Strike
  const swapStrike = () => {
    const temp = striker;
    setStriker(nonStriker);
    setNonStriker(temp);
  };

  // Helper to record legal ball
  const handleLegalBall = async (runVal) => {
    const newTotalRuns = runs + runVal;
    setRuns(newTotalRuns);

    // Update striker stats
    const updatedStriker = {
      ...striker,
      runs: striker.runs + runVal,
      balls: striker.balls + 1,
      fours: runVal === 4 ? striker.fours + 1 : striker.fours,
      sixes: runVal === 6 ? striker.sixes + 1 : striker.sixes,
    };
    setStriker(updatedStriker);

    // Update bowler runs
    setCurrentBowler(prev => ({ ...prev, runs: prev.runs + runVal }));

    // Update Ball History
    const ballLabel = String(runVal);
    setRecentBalls(prev => [...prev.slice(-7), ballLabel]);

    // Handle legal ball count & Over completion
    let newOvers = completedOvers;
    let newBalls = legalBallsInOver + 1;

    if (newBalls >= 6) {
      newOvers += 1;
      newBalls = 0;
      setCompletedOvers(newOvers);
      setLegalBallsInOver(0);
      // Change strike at end of over
      setStriker(nonStriker);
      setNonStriker(updatedStriker);
    } else {
      setLegalBallsInOver(newBalls);
      // Odd runs rotate strike
      if (runVal % 2 !== 0) {
        setStriker(nonStriker);
        setNonStriker(updatedStriker);
      }
    }

    // When first ball is scored, match becomes live and calculates score
    if (selectedMatch) {
      try {
        const currentOversStr = `${newOvers}.${newBalls}`;
        await matchService.updateMatch(selectedMatch.id, {
          status: 'live',
          team1_score: `${newTotalRuns}/${wickets}`,
          team1_overs: currentOversStr,
          result_summary: `Match in progress (${currentInningsNum === 1 ? '1st Innings' : '2nd Innings'})`
        });
      } catch (err) {
        console.warn('Live score sync warning:', err.message);
      }
    }
  };

  // Extras: Wide, No-Ball, Bye, Leg-Bye
  const handleExtra = async (type) => {
    let extraRuns = 1;
    let label = 'wd';
    if (type === 'no-ball') label = 'nb';
    else if (type === 'bye') label = '1b';
    else if (type === 'leg-bye') label = '1lb';

    const newTotalRuns = runs + extraRuns;
    setRuns(newTotalRuns);
    setRecentBalls(prev => [...prev.slice(-7), label]);

    let newOvers = completedOvers;
    let newBalls = legalBallsInOver;

    if (type === 'bye' || type === 'leg-bye') {
      newBalls += 1;
      if (newBalls >= 6) {
        newOvers += 1;
        newBalls = 0;
        setCompletedOvers(newOvers);
        setLegalBallsInOver(0);
        swapStrike();
      } else {
        setLegalBallsInOver(newBalls);
        swapStrike();
      }
    }

    if (selectedMatch) {
      try {
        await matchService.updateMatch(selectedMatch.id, {
          status: 'live',
          team1_score: `${newTotalRuns}/${wickets}`,
          team1_overs: `${newOvers}.${newBalls}`
        });
      } catch (err) {
        console.warn('Sync warning:', err.message);
      }
    }
  };

  // Wicket
  const handleConfirmWicket = async () => {
    const newWickets = wickets + 1;
    setWickets(newWickets);
    setRecentBalls(prev => [...prev.slice(-7), 'W']);
    setCurrentBowler(prev => ({ ...prev, wickets: prev.wickets + 1 }));

    // Find incoming player name
    const incomingPlayer = battingSquad.find(p => p.id === newBatsmanId);
    const nextName = incomingPlayer?.name || customBatsmanName || `Batter #${newWickets + 2}`;

    setStriker({
      id: newBatsmanId || `p-${Date.now()}`,
      name: nextName,
      runs: 0,
      balls: 0,
      fours: 0,
      sixes: 0
    });

    let newOvers = completedOvers;
    let newBalls = legalBallsInOver + 1;
    if (newBalls >= 6) {
      newOvers += 1;
      newBalls = 0;
      setCompletedOvers(newOvers);
      setLegalBallsInOver(0);
    } else {
      setLegalBallsInOver(newBalls);
    }

    if (selectedMatch) {
      try {
        await matchService.updateMatch(selectedMatch.id, {
          status: 'live',
          team1_score: `${runs}/${newWickets}`,
          team1_overs: `${newOvers}.${newBalls}`
        });
      } catch (err) {
        console.warn('Sync warning:', err.message);
      }
    }

    setShowWicketModal(false);
    setNewBatsmanId('');
    setCustomBatsmanName('');
  };

  // Reset/Start Fresh 0 Score for this match
  const handleResetScore = async () => {
    if (window.confirm('Reset this match score back to 0/0 (0.0 ov)?')) {
      setRuns(0);
      setWickets(0);
      setCompletedOvers(0);
      setLegalBallsInOver(0);
      setRecentBalls([]);
      if (selectedMatch) {
        await matchService.updateMatch(selectedMatch.id, {
          team1_score: '0/0',
          team1_overs: '0.0',
          result_summary: 'Match scheduled / awaiting start'
        });
      }
    }
  };

  const battingSquad = currentInningsNum === 1 ? team1Players : team2Players;
  const bowlingSquad = currentInningsNum === 1 ? team2Players : team1Players;

  const currentOversDisplay = `${completedOvers}.${legalBallsInOver}`;
  const totalBallsBowled = (completedOvers * 6) + legalBallsInOver;
  const currentRunRate = totalBallsBowled > 0 ? ((runs / totalBallsBowled) * 6).toFixed(2) : '0.00';

  if (loading) return <Loading fullPage text="Opening Live Scorer Console..." />;

  return (
    <div className="container" style={{ paddingBottom: '4rem' }}>
      {/* Top Header & Match Switcher */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '2rem',
        gap: '1rem',
        background: 'var(--bg-secondary)',
        padding: '1.25rem 1.5rem',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--border-subtle)'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: selectedMatch?.status === 'live' ? '#EF4444' : 'var(--championship-gold)', fontWeight: 700, fontSize: '0.85rem' }}>
            {selectedMatch?.status === 'live' ? <span className="pulse-dot" /> : <span>⏰</span>} 
            OFFICIAL LIVE SCORER PAD ({selectedMatch?.status?.toUpperCase() || 'UPCOMING'})
          </div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 900, marginTop: '0.2rem' }}>
            {selectedMatch?.team1?.name || 'CS Warriors'} vs {selectedMatch?.team2?.name || 'CS Kings'}
          </h1>
          {selectedMatch?.custom_rules && (
            <div style={{ fontSize: '0.78rem', color: 'var(--championship-gold)', marginTop: '0.25rem', fontWeight: 600 }}>
              📜 Match Rules: {selectedMatch.custom_rules}
            </div>
          )}
        </div>

        {/* Match Selector Dropdown & Quick Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Active Match:</label>
          <select
            className="form-select"
            style={{ width: '250px' }}
            value={selectedMatch?.id || ''}
            onChange={(e) => handleMatchSelect(e.target.value)}
          >
            {matches.map(m => (
              <option key={m.id} value={m.id}>
                Match #{m.match_number}: {m.team1?.name || 'Team 1'} vs {m.team2?.name || 'Team 2'} ({m.status})
              </option>
            ))}
          </select>
          <button onClick={swapStrike} className="btn btn-secondary btn-sm" title="Swap Striker & Non-Striker">
            🔄 Swap Strike
          </button>
          <button onClick={handleResetScore} className="btn btn-secondary btn-sm" title="Reset score to 0/0">
            <RotateCcw size={14} /> Reset 0
          </button>
        </div>
      </div>

      {/* Live Preview Scorecard */}
      <div style={{ marginBottom: '2rem' }}>
        <ScoreCard 
          battingTeam={selectedMatch?.team1?.name || 'CS Warriors'}
          bowlingTeam={selectedMatch?.team2?.name || 'CS Kings'}
          score={`${runs}/${wickets}`}
          overs={currentOversDisplay}
          crr={currentRunRate}
          striker={striker}
          nonStriker={nonStriker}
          currentBowler={{ ...currentBowler, overs: currentOversDisplay }}
          recentBalls={recentBalls}
        />
      </div>

      {/* Crease & Bowler Selection Row */}
      <div className="grid-3" style={{ marginBottom: '1.75rem' }}>
        {/* Striker Select */}
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <label className="form-label" style={{ color: 'var(--turf-emerald)' }}>🏏 Striker (*)</label>
          <select
            className="form-select"
            value={striker.id}
            onChange={(e) => {
              const p = battingSquad.find(x => x.id === e.target.value);
              if (p) setStriker({ ...striker, id: p.id, name: p.name });
            }}
          >
            {battingSquad.map(p => (
              <option key={p.id} value={p.id}>{p.name} ({p.role})</option>
            ))}
          </select>
        </div>

        {/* Non-Striker Select */}
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <label className="form-label" style={{ color: 'var(--text-secondary)' }}>🏏 Non-Striker</label>
          <select
            className="form-select"
            value={nonStriker.id}
            onChange={(e) => {
              const p = battingSquad.find(x => x.id === e.target.value);
              if (p) setNonStriker({ ...nonStriker, id: p.id, name: p.name });
            }}
          >
            {battingSquad.map(p => (
              <option key={p.id} value={p.id}>{p.name} ({p.role})</option>
            ))}
          </select>
        </div>

        {/* Bowler Select */}
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <label className="form-label" style={{ color: 'var(--championship-gold)' }}>🎯 Current Bowler</label>
          <select
            className="form-select"
            value={currentBowler.id}
            onChange={(e) => {
              const p = bowlingSquad.find(x => x.id === e.target.value);
              if (p) setCurrentBowler({ ...currentBowler, id: p.id, name: p.name });
            }}
          >
            {bowlingSquad.map(p => (
              <option key={p.id} value={p.id}>{p.name} ({p.bowling_style || p.role})</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Scorer Control Pad */}
      <div className="grid-2">
        {/* Runs Input Pad */}
        <div className="glass-card" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1.25rem', color: 'var(--turf-emerald)' }}>
            🏏 Legal Deliveries (Calculate Runs)
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
            <button onClick={() => handleLegalBall(0)} className="btn btn-secondary btn-lg" style={{ fontSize: '1.5rem', fontWeight: 800 }}>0 (Dot)</button>
            <button onClick={() => handleLegalBall(1)} className="btn btn-secondary btn-lg" style={{ fontSize: '1.5rem', fontWeight: 800 }}>1 Single</button>
            <button onClick={() => handleLegalBall(2)} className="btn btn-secondary btn-lg" style={{ fontSize: '1.5rem', fontWeight: 800 }}>2 Double</button>
            <button onClick={() => handleLegalBall(3)} className="btn btn-secondary btn-lg" style={{ fontSize: '1.5rem', fontWeight: 800 }}>3 Runs</button>
            <button onClick={() => handleLegalBall(4)} className="btn btn-primary btn-lg" style={{ fontSize: '1.4rem', fontWeight: 900, background: 'rgba(59, 130, 246, 0.3)', color: '#60A5FA', borderColor: '#3B82F6' }}>4 (FOUR)</button>
            <button onClick={() => handleLegalBall(6)} className="btn btn-gold btn-lg" style={{ fontSize: '1.4rem', fontWeight: 900 }}>6 (SIX)</button>
          </div>
        </div>

        {/* Extras & Wickets Pad */}
        <div className="glass-card" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1.25rem', color: 'var(--championship-gold)' }}>
            ⚠️ Extras & Dismissals
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
            <button onClick={() => handleExtra('wide')} className="btn btn-secondary btn-lg" style={{ color: '#C084FC', fontWeight: 700 }}>
              Wide (+1)
            </button>
            <button onClick={() => handleExtra('no-ball')} className="btn btn-secondary btn-lg" style={{ color: '#FCD34D', fontWeight: 700 }}>
              No-Ball (+1)
            </button>
            <button onClick={() => handleExtra('bye')} className="btn btn-secondary btn-lg">
              Bye (1b)
            </button>
            <button onClick={() => handleExtra('leg-bye')} className="btn btn-secondary btn-lg">
              Leg-Bye (1lb)
            </button>
          </div>

          <div style={{ marginTop: '1.5rem' }}>
            <button 
              onClick={() => setShowWicketModal(true)} 
              className="btn btn-crimson btn-lg" 
              style={{ width: '100%', fontSize: '1.25rem', letterSpacing: '0.05em' }}
            >
              🔴 WICKET OUT
            </button>
          </div>
        </div>
      </div>

      {/* Wicket Modal */}
      {showWicketModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.8)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '1rem'
        }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '460px', padding: '2rem', border: '1px solid rgba(239, 68, 68, 0.5)' }}>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#FCA5A5', marginBottom: '1rem' }}>
              Confirm Dismissal (Wicket)
            </h3>
            
            <div className="form-group">
              <label className="form-label">Dismissal Type</label>
              <select className="form-select" value={wicketType} onChange={(e) => setWicketType(e.target.value)}>
                <option value="Bowled">Bowled</option>
                <option value="Caught">Caught</option>
                <option value="LBW">LBW</option>
                <option value="Run Out">Run Out</option>
                <option value="Stumped">Stumped</option>
                <option value="Hit Wicket">Hit Wicket</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Select Next Incoming Batter</label>
              <select
                className="form-select"
                value={newBatsmanId}
                onChange={(e) => setNewBatsmanId(e.target.value)}
              >
                <option value="">-- Choose from Team Squad --</option>
                {battingSquad.map(p => (
                  <option key={p.id} value={p.id}>{p.name} ({p.role})</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Or Type Batter Name</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g. Suresh Raina" 
                value={customBatsmanName}
                onChange={(e) => setCustomBatsmanName(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
              <button onClick={handleConfirmWicket} className="btn btn-crimson" style={{ flex: 1 }}>
                Confirm Out
              </button>
              <button onClick={() => setShowWicketModal(false)} className="btn btn-secondary">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminScoring;
