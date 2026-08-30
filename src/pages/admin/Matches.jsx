import React, { useState, useEffect } from 'react';
import { Calendar, PlusCircle, Trash2, Edit3, Shield, CheckCircle, AlertCircle, X, ScrollText } from 'lucide-react';
import { matchService } from '../../services/matchService';
import { teamService } from '../../services/teamService';
import { Loading } from '../../components/Loading';

export const AdminMatches = () => {
  const [matches, setMatches] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingMatch, setEditingMatch] = useState(null);

  // Form Fields
  const [team1Id, setTeam1Id] = useState('');
  const [team2Id, setTeam2Id] = useState('');
  const [matchNumber, setMatchNumber] = useState(1);
  const [matchDate, setMatchDate] = useState('2026-08-28T10:00');
  const [venue, setVenue] = useState('College Cricket Ground');
  const [oversLimit, setOversLimit] = useState(10);
  const [status, setStatus] = useState('upcoming');
  const [customRules, setCustomRules] = useState('Official ICC T10 Rules (Max 2 overs per bowler, Powerplay 3 overs)');
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  const loadData = async () => {
    try {
      setLoading(true);
      const [matchList, teamList] = await Promise.all([
        matchService.getMatches(),
        teamService.getTeams()
      ]);
      setMatches(matchList || []);
      setTeams(teamList || []);

      if (teamList?.length >= 2) {
        if (!team1Id) setTeam1Id(teamList[0].id);
        if (!team2Id) setTeam2Id(teamList[1].id);
      }
    } catch (err) {
      console.error('Error loading matches/teams:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAddModal = () => {
    setEditingMatch(null);
    setMatchNumber(matches.length + 1);
    setTeam1Id(teams[0]?.id || '');
    setTeam2Id(teams[1]?.id || '');
    setMatchDate('2026-08-28T10:00');
    setVenue('College Cricket Ground');
    setOversLimit(10);
    setStatus('upcoming');
    setCustomRules('Official ICC T10 Rules (Max 2 overs per bowler, Powerplay 3 overs)');
    setStatusMsg({ type: '', text: '' });
    setShowModal(true);
  };

  const openEditModal = (m) => {
    setEditingMatch(m);
    setMatchNumber(m.match_number || 1);
    setTeam1Id(m.team1_id || m.team1?.id || '');
    setTeam2Id(m.team2_id || m.team2?.id || '');
    setMatchDate(m.match_date ? new Date(m.match_date).toISOString().slice(0, 16) : '2026-08-28T10:00');
    setVenue(m.venue || 'College Cricket Ground');
    setOversLimit(m.overs_limit || 10);
    setStatus(m.status || 'upcoming');
    setCustomRules(m.custom_rules || 'Official ICC T10 Rules (Max 2 overs per bowler, Powerplay 3 overs)');
    setStatusMsg({ type: '', text: '' });
    setShowModal(true);
  };

  const handleSaveMatch = async (e) => {
    e.preventDefault();
    setStatusMsg({ type: '', text: '' });

    if (!team1Id || !team2Id) {
      setStatusMsg({ type: 'error', text: 'Please select both teams.' });
      return;
    }

    if (team1Id === team2Id) {
      setStatusMsg({ type: 'error', text: 'Team 1 and Team 2 must be different teams.' });
      return;
    }

    const payload = {
      match_number: parseInt(matchNumber, 10),
      team1_id: team1Id,
      team2_id: team2Id,
      match_date: new Date(matchDate).toISOString(),
      venue: venue.trim(),
      overs_limit: parseInt(oversLimit, 10),
      status: status,
      custom_rules: customRules.trim() || 'Official ICC T10 Rules'
    };

    try {
      if (editingMatch) {
        await matchService.updateMatch(editingMatch.id, payload);
        setStatusMsg({ type: 'success', text: 'Fixture updated successfully!' });
      } else {
        await matchService.createMatch(payload);
        setStatusMsg({ type: 'success', text: 'Match scheduled successfully!' });
      }
      await loadData();
      setTimeout(() => setShowModal(false), 800);
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message || 'Error saving match.' });
    }
  };

  const handleDeleteMatch = async (id, matchNum) => {
    if (window.confirm(`Are you sure you want to delete Match #${matchNum}?`)) {
      try {
        await matchService.deleteMatch(id);
        setMatches(prev => prev.filter(m => m.id !== id));
      } catch (err) {
        alert('Error deleting match: ' + err.message);
      }
    }
  };

  return (
    <div className="container" style={{ paddingBottom: '4rem' }}>
      {/* Centered Admin Header */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--championship-gold)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.35rem' }}>
          ADMIN CONSOLE
        </div>
        <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.6rem)', fontWeight: 900, marginBottom: '0.5rem' }}>
          ⚙️ Match Scheduling & Fixtures
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '600px', margin: '0 auto 1.5rem auto' }}>
          Select teams to clash, schedule match timings, set over limits, and define match playing rules
        </p>

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <button onClick={openAddModal} className="btn btn-gold">
            <PlusCircle size={17} /> Schedule New Match
          </button>
        </div>
      </div>

      {/* Matches Table */}
      {loading ? (
        <Loading fullPage />
      ) : matches.length === 0 ? (
        <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          <Calendar size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
          <h3>No matches scheduled yet</h3>
          <p>Click "Schedule New Match" to create fixtures.</p>
        </div>
      ) : (
        <div className="glass-card" style={{ overflowX: 'auto', padding: '1.5rem', boxShadow: 'var(--clay-shadow)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-muted)', fontSize: '0.78rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Match #</th>
                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Teams Clash</th>
                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Date & Venue</th>
                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Playing Rules</th>
                <th style={{ padding: '0.75rem', textAlign: 'center' }}>Status</th>
                <th style={{ padding: '0.75rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {matches.map((m) => (
                <tr key={m.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '0.85rem 0.75rem', fontWeight: 800, color: 'var(--championship-gold)' }}>
                    #{m.match_number}
                  </td>
                  <td style={{ padding: '0.85rem 0.75rem' }}>
                    <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                      {m.team1?.name || 'Team 1'} <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>vs</span> {m.team2?.name || 'Team 2'}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {m.overs_limit} Overs Format
                    </div>
                  </td>
                  <td style={{ padding: '0.85rem 0.75rem' }}>
                    <div style={{ fontSize: '0.85rem' }}>
                      {new Date(m.match_date || Date.now()).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      📍 {m.venue || 'College Cricket Ground'}
                    </div>
                  </td>
                  <td style={{ padding: '0.85rem 0.75rem', maxWidth: '240px' }}>
                    <div style={{
                      fontSize: '0.78rem',
                      color: 'var(--championship-gold)',
                      background: 'rgba(245, 158, 11, 0.08)',
                      border: '1px solid rgba(245, 158, 11, 0.2)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '0.2rem 0.5rem',
                      display: 'inline-block',
                      whiteSpace: 'normal',
                      lineHeight: 1.3
                    }}>
                      📜 {m.custom_rules || 'Official ICC T10'}
                    </div>
                  </td>
                  <td style={{ padding: '0.85rem 0.75rem', textAlign: 'center' }}>
                    <span className={`badge ${m.status === 'live' ? 'badge-live' : (m.status === 'completed' ? 'badge-completed' : 'badge-upcoming')}`}>
                      {m.status === 'live' && <span className="pulse-dot" />}
                      {m.status}
                    </span>
                  </td>
                  <td style={{ padding: '0.85rem 0.75rem', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                      <button 
                        onClick={() => openEditModal(m)} 
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '0.35rem' }}
                        title="Edit Fixture"
                      >
                        <Edit3 size={15} />
                      </button>
                      <button 
                        onClick={() => handleDeleteMatch(m.id, m.match_number)} 
                        className="btn btn-secondary btn-sm"
                        style={{ color: '#FCA5A5', padding: '0.35rem' }}
                        title="Delete Match"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Match Modal */}
      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.85)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '0.75rem'
        }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: 'min(95vw, 560px)', maxHeight: '92vh', overflowY: 'auto', padding: '1.75rem', border: '1.5px solid var(--championship-gold)', boxShadow: 'var(--clay-shadow)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 800 }}>
                {editingMatch ? `Edit Match #${matchNumber}` : 'Schedule New Match'}
              </h3>
              <button onClick={() => setShowModal(false)} style={{ color: 'var(--text-muted)', cursor: 'pointer', background: 'none', border: 'none' }}>
                <X size={20} />
              </button>
            </div>

            {statusMsg.text && (
              <div style={{
                background: statusMsg.type === 'error' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                border: `1px solid ${statusMsg.type === 'error' ? 'rgba(239, 68, 68, 0.4)' : 'rgba(16, 185, 129, 0.4)'}`,
                borderRadius: 'var(--radius-md)',
                padding: '0.65rem 0.85rem',
                color: statusMsg.type === 'error' ? '#FCA5A5' : '#6EE7B7',
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                marginBottom: '1.25rem'
              }}>
                {statusMsg.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle size={16} />}
                <span>{statusMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleSaveMatch}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Select Team 1 *</label>
                  <select
                    className="form-select"
                    value={team1Id}
                    onChange={(e) => setTeam1Id(e.target.value)}
                    required
                  >
                    <option value="">-- Choose Team 1 --</option>
                    {teams.map(t => (
                      <option key={t.id} value={t.id}>{t.name} ({t.short_name})</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Select Team 2 *</label>
                  <select
                    className="form-select"
                    value={team2Id}
                    onChange={(e) => setTeam2Id(e.target.value)}
                    required
                  >
                    <option value="">-- Choose Team 2 --</option>
                    {teams.map(t => (
                      <option key={t.id} value={t.id}>{t.name} ({t.short_name})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Match Number</label>
                  <input
                    type="number"
                    className="form-input"
                    value={matchNumber}
                    onChange={(e) => setMatchNumber(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Overs Format</label>
                  <input
                    type="number"
                    className="form-input"
                    value={oversLimit}
                    onChange={(e) => setOversLimit(e.target.value)}
                    min={1}
                    max={50}
                    required
                  />
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Match Date & Time</label>
                  <input
                    type="datetime-local"
                    className="form-input"
                    value={matchDate}
                    onChange={(e) => setMatchDate(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Match Status</label>
                  <select
                    className="form-select"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option value="upcoming">Upcoming</option>
                    <option value="live">Live Now</option>
                    <option value="completed">Completed</option>
                    <option value="abandoned">Abandoned</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Venue / Ground</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. College Cricket Ground"
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                />
              </div>

              {/* Match Rules & Playing Conditions Option */}
              <div className="form-group" style={{
                background: 'var(--bg-secondary)',
                padding: '1rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)',
                marginTop: '0.5rem',
                marginBottom: '1.25rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                  <label className="form-label" style={{ marginBottom: 0, display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--championship-gold)' }}>
                    <ScrollText size={15} /> Match Rules & Playing Conditions
                  </label>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Admin configurable</span>
                </div>

                {/* Quick Presets */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', margin: '0.5rem 0' }}>
                  {[
                    'Official ICC T10 (2 ov/bowler, 3 ov Powerplay)',
                    'Standard T20 Rules (4 ov/bowler)',
                    '5 Overs Blitz (1 ov/bowler, 1 ov Powerplay)',
                    'Super Over on Tie • Free Hit on No-Balls',
                    'Box Cricket (Direct catch out, 2 runs boundaries)'
                  ].map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCustomRules(preset)}
                      style={{
                        background: customRules === preset ? 'rgba(234, 88, 12, 0.2)' : 'var(--bg-tertiary)',
                        border: `1px solid ${customRules === preset ? 'var(--championship-gold)' : 'var(--border-subtle)'}`,
                        color: customRules === preset ? 'var(--championship-gold)' : 'var(--text-secondary)',
                        borderRadius: 'var(--radius-full)',
                        padding: '0.22rem 0.6rem',
                        fontSize: '0.72rem',
                        cursor: 'pointer',
                        fontWeight: 600
                      }}
                    >
                      + {preset.split('(')[0]}
                    </button>
                  ))}
                </div>

                <textarea
                  className="form-input"
                  rows={2}
                  placeholder="Specify custom match rules, bowler over limits, powerplay overs, super over rules..."
                  value={customRules}
                  onChange={(e) => setCustomRules(e.target.value)}
                  style={{ width: '100%', resize: 'vertical', fontSize: '0.84rem', marginTop: '0.3rem' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
                <button type="submit" className="btn btn-gold" style={{ flex: 1 }}>
                  {editingMatch ? 'Update Match' : 'Schedule Match'}
                </button>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminMatches;
