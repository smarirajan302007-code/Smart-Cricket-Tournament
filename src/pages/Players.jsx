import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserCheck, Search, Filter, PlusCircle, Trash2, Edit3, CheckCircle, AlertCircle, X, Camera, User } from 'lucide-react';
import { teamService } from '../services/teamService';
import { PlayerCard } from '../components/PlayerCard';
import { Loading } from '../components/Loading';
import { BackButton } from '../components/BackButton';
import { useAuth } from '../context/AuthContext';

export const Players = () => {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [players, setPlayers] = useState([]);
  const [classes, setClasses] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [classFilter, setClassFilter] = useState('all');
  const [loading, setLoading] = useState(true);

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
      const [playerData, classData] = await Promise.all([
        teamService.getPlayers(),
        teamService.getClasses()
      ]);
      setPlayers(playerData || []);
      setClasses(classData || []);
      if (classData?.length > 0 && !className) {
        setClassName(classData[0].name);
      }
    } catch (err) {
      console.error('Error fetching players:', err);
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
    if (!isAdmin) {
      navigate('/login', { state: { from: '/players', requiresAuth: true } });
      return;
    }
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
    if (!isAdmin) {
      navigate('/login', { state: { from: '/players', requiresAuth: true } });
      return;
    }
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

  const filtered = players.filter(p => {
    const matchesSearch = p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.roll_no?.toLowerCase().includes(search.toLowerCase()) ||
      p.team?.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.team_name?.toLowerCase().includes(search.toLowerCase());

    const matchesRole = roleFilter === 'all' || p.role?.toLowerCase() === roleFilter.toLowerCase();
    const matchesClass = classFilter === 'all' || p.class_name === classFilter;
    return matchesSearch && matchesRole && matchesClass;
  });

  return (
    <div className="container" style={{ paddingBottom: '4rem' }}>
      {/* Centered Page Header */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--turf-emerald)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.35rem' }}>
          TOURNAMENT DIRECTORY
        </div>
        <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.6rem)', fontWeight: 900, marginBottom: '0.5rem' }}>
          🏏 Player Profiles
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '600px', margin: '0 auto 1.5rem auto' }}>
          Registered player statistics, batting averages, bowling figures, photos, and department classes
        </p>

        {/* Centered Filter, Search & Add Bar */}
        <div style={{ display: 'flex', gap: '0.65rem', justifyContent: 'center', flexWrap: 'wrap', alignItems: 'center' }}>
          <select 
            className="form-select" 
            style={{ width: '150px' }}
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
            style={{ width: '140px' }}
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="all">All Roles</option>
            <option value="batsman">Batsman</option>
            <option value="bowler">Bowler</option>
            <option value="all-rounder">All-Rounder</option>
            <option value="wicket-keeper">Wicket Keeper</option>
          </select>

          <input
            type="text"
            className="form-input"
            style={{ width: '220px', textAlign: 'center' }}
            placeholder="Search name or roll no..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button onClick={openAddModal} className="btn btn-gold">
            <PlusCircle size={17} /> Register Player
          </button>
        </div>
      </div>

      {loading ? (
        <Loading fullPage />
      ) : filtered.length === 0 ? (
        <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          <UserCheck size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
          <h3>No players found</h3>
          <p>Click "Register Player" above to add players to the tournament.</p>
        </div>
      ) : (
        <div className="grid-cards">
          {filtered.map((player) => (
            <PlayerCard 
              key={player.id} 
              player={player} 
              onEdit={openEditModal}
              onDelete={handleDeletePlayer}
            />
          ))}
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

export default Players;
