import React, { useState, useEffect } from 'react';
import { UserCheck, PlusCircle, Trash2, Edit3, Search, Filter, ShieldCheck, CheckCircle, AlertCircle, X, Camera, User } from 'lucide-react';
import { teamService } from '../../services/teamService';
import { Loading } from '../../components/Loading';
import { BackButton } from '../../components/BackButton';

export const AdminPlayers = () => {
  const [players, setPlayers] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState(null);

  // Form Fields
  const [name, setName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [className, setClassName] = useState('');
  const [role, setRole] = useState('Batsman');
  const [jerseyNumber, setJerseyNumber] = useState('');
  const [battingStyle, setBattingStyle] = useState('Right Hand Bat');
  const [bowlingStyle, setBowlingStyle] = useState('Right Arm Medium');
  const [photoUrl, setPhotoUrl] = useState('');
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  const loadData = async () => {
    try {
      setLoading(true);
      const [playerList, classList] = await Promise.all([
        teamService.getPlayers(),
        teamService.getClasses()
      ]);
      setPlayers(playerList || []);
      setClasses(classList || []);
      if (classList?.length > 0 && !className) {
        setClassName(classList[0].name);
      }
    } catch (err) {
      console.error('Error loading players/classes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setStatusMsg({ type: 'error', text: 'Image file size should be less than 2MB.' });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const openAddModal = () => {
    setEditingPlayer(null);
    setName('');
    setRollNo('');
    setClassName(classes[0]?.name || 'CSE - 3rd Year');
    setRole('Batsman');
    setJerseyNumber('');
    setBattingStyle('Right Hand Bat');
    setBowlingStyle('Right Arm Medium');
    setPhotoUrl('');
    setStatusMsg({ type: '', text: '' });
    setShowModal(true);
  };

  const openEditModal = (p) => {
    setEditingPlayer(p);
    setName(p.name || '');
    setRollNo(p.roll_no || '');
    setClassName(p.class_name || classes[0]?.name || '');
    setRole(p.role || 'Batsman');
    setJerseyNumber(p.jersey_number ? String(p.jersey_number) : '');
    setBattingStyle(p.batting_style || 'Right Hand Bat');
    setBowlingStyle(p.bowling_style || 'Right Arm Medium');
    setPhotoUrl(p.photo_url || '');
    setStatusMsg({ type: '', text: '' });
    setShowModal(true);
  };

  const handleSavePlayer = async (e) => {
    e.preventDefault();
    setStatusMsg({ type: '', text: '' });

    if (!name.trim()) {
      setStatusMsg({ type: 'error', text: 'Player Name is required.' });
      return;
    }

    const payload = {
      name: name.trim(),
      roll_no: rollNo.trim(),
      class_name: className,
      role: role,
      jersey_number: jerseyNumber ? parseInt(jerseyNumber, 10) : null,
      batting_style: battingStyle,
      bowling_style: bowlingStyle,
      photo_url: photoUrl || null,
    };

    try {
      if (editingPlayer) {
        await teamService.updatePlayer(editingPlayer.id, payload);
        setStatusMsg({ type: 'success', text: 'Player updated successfully!' });
      } else {
        await teamService.addPlayer(payload);
        setStatusMsg({ type: 'success', text: 'Player registered successfully!' });
      }
      await loadData();
      setTimeout(() => setShowModal(false), 800);
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message || 'Error saving player.' });
    }
  };

  const handleDeletePlayer = async (id, playerName) => {
    if (window.confirm(`Are you sure you want to delete ${playerName}?`)) {
      try {
        await teamService.deletePlayer(id);
        setPlayers(prev => prev.filter(p => p.id !== id));
      } catch (err) {
        alert('Error deleting player: ' + err.message);
      }
    }
  };

  const filteredPlayers = players.filter(p => {
    const matchesSearch = p.name?.toLowerCase().includes(search.toLowerCase()) || 
      p.roll_no?.toLowerCase().includes(search.toLowerCase());
    const matchesClass = classFilter === 'all' || p.class_name === classFilter;
    const matchesRole = roleFilter === 'all' || p.role === roleFilter;
    return matchesSearch && matchesClass && matchesRole;
  });

  return (
    <div className="container" style={{ paddingBottom: '4rem' }}>
      {/* Centered Admin Header */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--championship-gold)', fontWeight: 700, fontSize: '0.82rem', letterSpacing: '0.08em', marginBottom: '0.35rem' }}>
          <ShieldCheck size={16} /> ADMIN MANAGEMENT
        </div>
        <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.6rem)', fontWeight: 900, marginBottom: '0.5rem' }}>
          🏏 Player Directory ({players.length})
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '600px', margin: '0 auto 1.5rem auto' }}>
          Register players, assign roll numbers, upload photos, manage college classes, and assign team rosters
        </p>

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <button onClick={openAddModal} className="btn btn-gold">
            <PlusCircle size={17} /> Register New Player
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="glass-card" style={{ padding: '1.25rem', marginBottom: '2rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Search by player name or roll no..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <select 
            className="form-select" 
            style={{ width: '180px' }}
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
          >
            <option value="all">All Classes</option>
            {classes.map(c => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>

          <select 
            className="form-select" 
            style={{ width: '150px' }}
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="all">All Roles</option>
            <option value="Batsman">Batsman</option>
            <option value="Bowler">Bowler</option>
            <option value="All-Rounder">All-Rounder</option>
            <option value="Wicket-Keeper">Wicket-Keeper</option>
          </select>
        </div>
      </div>

      {/* Players Table */}
      {loading ? (
        <Loading fullPage />
      ) : filteredPlayers.length === 0 ? (
        <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          <UserCheck size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
          <h3>No players found</h3>
          <p>Click "Register New Player" to add players.</p>
        </div>
      ) : (
        <div className="glass-card" style={{ overflowX: 'auto', padding: '1.5rem', boxShadow: 'var(--clay-shadow)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-muted)', fontSize: '0.78rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Player Photo & Name</th>
                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Roll No</th>
                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Class / Dept</th>
                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Role</th>
                <th style={{ padding: '0.75rem', textAlign: 'center' }}>Jersey</th>
                <th style={{ padding: '0.75rem', textAlign: 'center' }}>Stats (Runs/Wkts)</th>
                <th style={{ padding: '0.75rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPlayers.map((p) => (
                <tr key={p.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '0.85rem 0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        background: 'var(--bg-tertiary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.85rem',
                        overflow: 'hidden',
                        flexShrink: 0
                      }}>
                        {p.photo_url ? (
                          <img src={p.photo_url} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          '👤'
                        )}
                      </div>
                      <div>
                        <strong style={{ color: 'var(--text-main)', fontSize: '0.95rem' }}>{p.name}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.team?.name || 'Free Agent'}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '0.85rem 0.75rem', fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--championship-gold)' }}>
                    {p.roll_no || '-'}
                  </td>
                  <td style={{ padding: '0.85rem 0.75rem', color: 'var(--text-secondary)' }}>
                    {p.class_name || '-'}
                  </td>
                  <td style={{ padding: '0.85rem 0.75rem' }}>
                    <span className="badge badge-role">{p.role}</span>
                  </td>
                  <td style={{ padding: '0.85rem 0.75rem', textAlign: 'center', fontWeight: 700 }}>
                    {p.jersey_number ? `#${p.jersey_number}` : '-'}
                  </td>
                  <td style={{ padding: '0.85rem 0.75rem', textAlign: 'center' }}>
                    <span style={{ color: 'var(--turf-emerald)', fontWeight: 700 }}>{p.total_runs || 0}r</span> / <span style={{ color: 'var(--live-crimson)', fontWeight: 700 }}>{p.total_wickets || 0}w</span>
                  </td>
                  <td style={{ padding: '0.85rem 0.75rem', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                      <button 
                        onClick={() => openEditModal(p)} 
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '0.35rem' }}
                        title="Edit Player Details"
                      >
                        <Edit3 size={15} />
                      </button>
                      <button 
                        onClick={() => handleDeletePlayer(p.id, p.name)} 
                        className="btn btn-secondary btn-sm"
                        style={{ color: '#FCA5A5', padding: '0.35rem' }}
                        title="Delete Player"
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

      {/* Add / Edit Player Modal */}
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
                {editingPlayer ? 'Edit Player Details' : 'Register New Player'}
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

            <form onSubmit={handleSavePlayer}>
              {/* Photo Upload Section */}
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
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  background: 'var(--bg-tertiary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px solid var(--championship-gold)',
                  overflow: 'hidden',
                  flexShrink: 0
                }}>
                  {photoUrl ? (
                    <img src={photoUrl} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <User size={30} color="var(--text-muted)" />
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <label className="form-label" style={{ marginBottom: '0.35rem' }}>Player Photo / Profile Picture</label>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                      <Camera size={14} /> Upload Photo
                      <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} />
                    </label>
                    {photoUrl && (
                      <button type="button" onClick={() => setPhotoUrl('')} className="btn btn-secondary btn-sm" style={{ color: '#FCA5A5' }}>
                        Remove
                      </button>
                    )}
                  </div>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Or paste image URL (https://...)" 
                    value={photoUrl} 
                    onChange={(e) => setPhotoUrl(e.target.value)} 
                    style={{ marginTop: '0.5rem', fontSize: '0.82rem', padding: '0.45rem 0.75rem' }} 
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Rahul Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Roll Number</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. 22CS101"
                    value={rollNo}
                    onChange={(e) => setRollNo(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Class / Department *</label>
                  <select
                    className="form-select"
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                    required
                  >
                    {classes.map(c => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select
                    className="form-select"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    <option value="Batsman">Batsman</option>
                    <option value="Bowler">Bowler</option>
                    <option value="All-Rounder">All-Rounder</option>
                    <option value="Wicket-Keeper">Wicket-Keeper</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Jersey Number</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="e.g. 7"
                    value={jerseyNumber}
                    onChange={(e) => setJerseyNumber(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Batting Style</label>
                  <select
                    className="form-select"
                    value={battingStyle}
                    onChange={(e) => setBattingStyle(e.target.value)}
                  >
                    <option value="Right Hand Bat">Right Hand Bat</option>
                    <option value="Left Hand Bat">Left Hand Bat</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Bowling Style</label>
                  <select
                    className="form-select"
                    value={bowlingStyle}
                    onChange={(e) => setBowlingStyle(e.target.value)}
                  >
                    <option value="Right Arm Fast">Right Arm Fast</option>
                    <option value="Right Arm Medium">Right Arm Medium</option>
                    <option value="Right Arm Spin">Right Arm Spin</option>
                    <option value="Left Arm Fast">Left Arm Fast</option>
                    <option value="Left Arm Spin">Left Arm Spin</option>
                    <option value="None">None</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
                <button type="submit" className="btn btn-gold" style={{ flex: 1 }}>
                  {editingPlayer ? 'Update Player' : 'Register Player'}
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

export default AdminPlayers;
