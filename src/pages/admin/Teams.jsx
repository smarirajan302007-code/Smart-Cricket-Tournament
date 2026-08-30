import React, { useState, useEffect } from 'react';
import { Users, PlusCircle, Trash2, Edit3, Shield, Crown, UserCheck, CheckCircle, AlertCircle, X, Camera } from 'lucide-react';
import { teamService } from '../../services/teamService';
import { Loading } from '../../components/Loading';
import { BackButton } from '../../components/BackButton';

export const AdminTeams = () => {
  const [teams, setTeams] = useState([]);
  const [allPlayers, setAllPlayers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingTeam, setEditingTeam] = useState(null);

  // Form Fields
  const [name, setName] = useState('');
  const [shortName, setShortName] = useState('');
  const [groupName, setGroupName] = useState('A');
  const [primaryColor, setPrimaryColor] = useState('#10B981');
  const [captainId, setCaptainId] = useState('');
  const [viceCaptainId, setViceCaptainId] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [selectedPlayerIds, setSelectedPlayerIds] = useState([]);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  const loadData = async () => {
    try {
      setLoading(true);
      const [teamList, playerList] = await Promise.all([
        teamService.getTeams(),
        teamService.getPlayers()
      ]);
      setTeams(teamList || []);
      setAllPlayers(playerList || []);
    } catch (err) {
      console.error('Error loading teams/players:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setStatusMsg({ type: 'error', text: 'Logo file size should be less than 2MB.' });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const openAddModal = () => {
    setEditingTeam(null);
    setName('');
    setShortName('');
    setGroupName('A');
    setPrimaryColor('#10B981');
    setCaptainId('');
    setViceCaptainId('');
    setLogoUrl('');
    setSelectedPlayerIds([]);
    setStatusMsg({ type: '', text: '' });
    setShowModal(true);
  };

  const openEditModal = (t) => {
    setEditingTeam(t);
    setName(t.name || '');
    setShortName(t.short_name || '');
    setGroupName(t.group_name || 'A');
    setPrimaryColor(t.primary_color || '#10B981');
    setCaptainId(t.captain_id || '');
    setViceCaptainId(t.vice_captain_id || '');
    setLogoUrl(t.logo_url || '');
    
    // Pre-select current players in this team
    const teamPlayerIds = allPlayers.filter(p => p.team_id === t.id).map(p => p.id);
    setSelectedPlayerIds(teamPlayerIds);
    setStatusMsg({ type: '', text: '' });
    setShowModal(true);
  };

  const togglePlayerSelection = (playerId) => {
    setSelectedPlayerIds(prev => 
      prev.includes(playerId) 
        ? prev.filter(id => id !== playerId)
        : [...prev, playerId]
    );
  };

  const handleSaveTeam = async (e) => {
    e.preventDefault();
    setStatusMsg({ type: '', text: '' });

    if (!name.trim() || !shortName.trim()) {
      setStatusMsg({ type: 'error', text: 'Team Name and Short Code are required.' });
      return;
    }

    const captainObj = allPlayers.find(p => p.id === captainId);
    const viceCaptainObj = allPlayers.find(p => p.id === viceCaptainId);

    const teamPayload = {
      name: name.trim(),
      short_name: shortName.trim().toUpperCase(),
      group_name: groupName,
      primary_color: primaryColor,
      captain_id: captainId || null,
      captain_name: captainObj?.name || null,
      vice_captain_id: viceCaptainId || null,
      vice_captain_name: viceCaptainObj?.name || null,
      logo_url: logoUrl || null,
    };

    try {
      if (editingTeam) {
        await teamService.updateTeam(editingTeam.id, teamPayload, selectedPlayerIds);
        setStatusMsg({ type: 'success', text: 'Team updated successfully!' });
      } else {
        await teamService.createTeam(teamPayload, selectedPlayerIds);
        setStatusMsg({ type: 'success', text: 'Team registered successfully!' });
      }
      await loadData();
      setTimeout(() => setShowModal(false), 800);
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message || 'Error saving team.' });
    }
  };

  const handleDeleteTeam = async (id, teamName) => {
    if (window.confirm(`Are you sure you want to delete ${teamName}?`)) {
      try {
        await teamService.deleteTeam(id);
        setTeams(prev => prev.filter(t => t.id !== id));
      } catch (err) {
        alert('Error deleting team: ' + err.message);
      }
    }
  };

  return (
    <div className="container" style={{ paddingBottom: '4rem' }}>
      {/* Centered Admin Header */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--championship-gold)', fontWeight: 700, fontSize: '0.82rem', letterSpacing: '0.08em', marginBottom: '0.35rem' }}>
          <Shield size={16} /> ADMIN MANAGEMENT
        </div>
        <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.6rem)', fontWeight: 900, marginBottom: '0.5rem' }}>
          🛡️ Teams & Squad Management ({teams.length})
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '600px', margin: '0 auto 1.5rem auto' }}>
          Register department teams, upload logos, appoint captains & vice-captains, and assign squads
        </p>

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <button onClick={openAddModal} className="btn btn-gold">
            <PlusCircle size={17} /> Create New Team
          </button>
        </div>
      </div>

      {/* Teams Grid */}
      {loading ? (
        <Loading fullPage />
      ) : teams.length === 0 ? (
        <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          <Users size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
          <h3>No teams registered yet</h3>
          <p>Click "Create New Team" to build tournament squads.</p>
        </div>
      ) : (
        <div className="grid-cards">
          {teams.map((team) => (
            <div key={team.id} className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', boxShadow: 'var(--clay-shadow)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{
                    width: '54px',
                    height: '54px',
                    borderRadius: '14px',
                    background: team.primary_color ? `linear-gradient(135deg, ${team.primary_color}, #0F172A)` : 'var(--bg-tertiary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.5rem',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    border: '2px solid rgba(255,255,255,0.2)',
                    overflow: 'hidden'
                  }}>
                    {team.logo_url ? (
                      <img src={team.logo_url} alt={team.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      '🏏'
                    )}
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>{team.name}</h3>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                      Code: {team.short_name} • Group {team.group_name || 'A'}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                  <button 
                    onClick={() => openEditModal(team)}
                    className="btn btn-secondary btn-sm"
                    style={{ padding: '0.35rem' }}
                    title="Edit Team & Squad"
                  >
                    <Edit3 size={15} />
                  </button>
                  <button 
                    onClick={() => handleDeleteTeam(team.id, team.name)}
                    className="btn btn-secondary btn-sm"
                    style={{ color: '#FCA5A5', padding: '0.35rem' }}
                    title="Delete Team"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              {/* Captain & Vice-Captain */}
              <div style={{
                background: 'var(--bg-secondary)',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.4rem',
                fontSize: '0.85rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)' }}>
                    <Crown size={14} color="var(--championship-gold)" />
                    <span>Captain:</span>
                  </div>
                  <strong style={{ color: 'var(--championship-gold)' }}>
                    {team.captain_name || team.captain?.name || 'TBD'}
                  </strong>
                </div>

                {team.vice_captain_name && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.4rem' }}>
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

              {/* Squad Preview List */}
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                <strong>Squad Roster ({allPlayers.filter(p => p.team_id === team.id).length} Players):</strong>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.5rem' }}>
                  {allPlayers.filter(p => p.team_id === team.id).length === 0 ? (
                    <span style={{ color: 'var(--text-muted)' }}>No players assigned yet.</span>
                  ) : (
                    allPlayers.filter(p => p.team_id === team.id).map(p => (
                      <span key={p.id} className="badge badge-role" style={{ fontSize: '0.72rem' }}>
                        {p.name} {p.jersey_number ? `#${p.jersey_number}` : ''}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Team Modal */}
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
          <div className="glass-card" style={{ width: '100%', maxWidth: 'min(95vw, 640px)', maxHeight: '92vh', overflowY: 'auto', padding: '1.75rem', border: '1.5px solid var(--championship-gold)', boxShadow: 'var(--clay-shadow)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 800 }}>
                {editingTeam ? 'Edit Team & Squad' : 'Create New Team'}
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

            <form onSubmit={handleSaveTeam}>
              {/* Logo Upload Section */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1.25rem',
                marginBottom: '1.25rem',
                padding: '1rem',
                background: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)'
              }}>
                <div style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '14px',
                  background: primaryColor ? `linear-gradient(135deg, ${primaryColor}, #0F172A)` : 'var(--bg-tertiary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px solid rgba(255, 255, 255, 0.3)',
                  overflow: 'hidden',
                  flexShrink: 0,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                }}>
                  {logoUrl ? (
                    <img src={logoUrl} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <Shield size={28} color="#FFF" />
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <label className="form-label" style={{ marginBottom: '0.35rem' }}>Team Crest / Logo</label>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                      <Camera size={14} /> Upload Logo
                      <input type="file" accept="image/*" onChange={handleLogoUpload} style={{ display: 'none' }} />
                    </label>
                    {logoUrl && (
                      <button type="button" onClick={() => setLogoUrl('')} className="btn btn-secondary btn-sm" style={{ color: '#FCA5A5' }}>
                        Remove
                      </button>
                    )}
                  </div>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Or paste logo URL (https://...)" 
                    value={logoUrl} 
                    onChange={(e) => setLogoUrl(e.target.value)} 
                    style={{ marginTop: '0.5rem', fontSize: '0.82rem', padding: '0.45rem 0.75rem' }} 
                  />
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Team Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. CS Warriors"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Short Code *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. CSW"
                    maxLength={5}
                    value={shortName}
                    onChange={(e) => setShortName(e.target.value.toUpperCase())}
                    required
                  />
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Group</label>
                  <select
                    className="form-select"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                  >
                    <option value="A">Group A</option>
                    <option value="B">Group B</option>
                    <option value="C">Group C</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Jersey Color</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <input
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      style={{ width: '45px', height: '42px', borderRadius: '8px', border: 'none', cursor: 'pointer', background: 'none' }}
                    />
                    <span style={{ fontSize: '0.85rem', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                      {primaryColor}
                    </span>
                  </div>
                </div>
              </div>

              {/* Captain and Vice-Captain Selection */}
              <div className="grid-2" style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem', border: '1px solid var(--border-subtle)' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--championship-gold)' }}>
                    <Crown size={14} /> Select Captain
                  </label>
                  <select
                    className="form-select"
                    value={captainId}
                    onChange={(e) => setCaptainId(e.target.value)}
                  >
                    <option value="">-- Choose Captain --</option>
                    {allPlayers.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.role} - {p.class_name || p.roll_no || ''})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--turf-emerald)' }}>
                    ⚡ Select Vice-Captain
                  </label>
                  <select
                    className="form-select"
                    value={viceCaptainId}
                    onChange={(e) => setViceCaptainId(e.target.value)}
                  >
                    <option value="">-- Choose Vice-Captain --</option>
                    {allPlayers.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.role} - {p.class_name || p.roll_no || ''})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Select Group of Players (Squad Roster) */}
              <div className="form-group">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <label className="form-label" style={{ marginBottom: 0 }}>
                    Select Group of Players for Squad ({selectedPlayerIds.length} Selected)
                  </label>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Click player to add/remove
                  </span>
                </div>

                <div style={{
                  maxHeight: '180px',
                  overflowY: 'auto',
                  background: 'var(--bg-secondary)',
                  borderRadius: 'var(--radius-md)',
                  padding: '0.75rem',
                  border: '1px solid var(--border-light)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.4rem'
                }}>
                  {allPlayers.length === 0 ? (
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '1rem' }}>
                      No players registered yet.
                    </div>
                  ) : (
                    allPlayers.map(p => {
                      const isSelected = selectedPlayerIds.includes(p.id);
                      return (
                        <div
                          key={p.id}
                          onClick={() => togglePlayerSelection(p.id)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '0.5rem 0.75rem',
                            borderRadius: 'var(--radius-sm)',
                            background: isSelected ? 'rgba(16, 185, 129, 0.2)' : 'var(--bg-tertiary)',
                            border: `1px solid ${isSelected ? 'var(--turf-emerald)' : 'transparent'}`,
                            cursor: 'pointer',
                            transition: 'all var(--transition-fast)'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => {}}
                              style={{ accentColor: 'var(--turf-emerald)' }}
                            />
                            <span style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-main)' }}>
                              {p.name}
                            </span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              ({p.roll_no || p.class_name || p.role})
                            </span>
                          </div>
                          <span className="badge badge-role" style={{ fontSize: '0.7rem' }}>
                            {p.role}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button type="submit" className="btn btn-gold" style={{ flex: 1 }}>
                  {editingTeam ? 'Update Team & Squad' : 'Create Team'}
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

export default AdminTeams;
