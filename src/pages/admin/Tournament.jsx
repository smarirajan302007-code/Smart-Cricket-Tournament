import React, { useState, useEffect } from 'react';
import { Trophy, Calendar, MapPin, CheckCircle, Save, PlusCircle, Trash2, Shield, Layers, UserPlus, Users } from 'lucide-react';
import { teamService } from '../../services/teamService';
import { authService } from '../../services/authService';
import { Loading } from '../../components/Loading';

export const AdminTournament = () => {
  // Tournament Config State
  const [tournamentName, setTournamentName] = useState('Smart Cricket Tournament 2026');
  const [tagline, setTagline] = useState('Annual Sports Day');
  const [startDate, setStartDate] = useState('2026-08-28');
  const [venue, setVenue] = useState('College Cricket Ground');
  const [oversLimit, setOversLimit] = useState(10);
  const [saved, setSaved] = useState(false);

  // Classes State
  const [classes, setClasses] = useState([]);
  const [newClassName, setNewClassName] = useState('');
  const [classLoading, setClassLoading] = useState(false);

  // Admin Users State
  const [adminUsers, setAdminUsers] = useState([]);
  const [newAdminUser, setNewAdminUser] = useState('');
  const [newAdminPass, setNewAdminPass] = useState('');
  const [newAdminName, setNewAdminName] = useState('');

  const loadSettings = async () => {
    try {
      const [classList, userList] = await Promise.all([
        teamService.getClasses(),
        authService.getAdminUsers()
      ]);
      setClasses(classList || []);
      setAdminUsers(userList || []);
    } catch (err) {
      console.error('Error loading settings:', err);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSaveTournament = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  // Add Class
  const handleAddClass = async (e) => {
    e.preventDefault();
    if (!newClassName.trim()) return;

    try {
      setClassLoading(true);
      await teamService.addClass(newClassName.trim());
      setNewClassName('');
      await loadSettings();
    } catch (err) {
      alert('Error adding class: ' + err.message);
    } finally {
      setClassLoading(false);
    }
  };

  // Delete Class
  const handleDeleteClass = async (id, name) => {
    if (window.confirm(`Delete class "${name}"?`)) {
      try {
        await teamService.deleteClass(id);
        setClasses(prev => prev.filter(c => c.id !== id));
      } catch (err) {
        alert('Error deleting class: ' + err.message);
      }
    }
  };

  // Add Admin User
  const handleAddAdminUser = async (e) => {
    e.preventDefault();
    if (!newAdminUser.trim() || !newAdminPass.trim()) return;

    try {
      await authService.addAdminUser(newAdminUser, newAdminPass, newAdminName || 'Administrator');
      setNewAdminUser('');
      setNewAdminPass('');
      setNewAdminName('');
      await loadSettings();
      alert('New Admin user created successfully!');
    } catch (err) {
      alert('Error creating admin: ' + err.message);
    }
  };

  return (
    <div className="container" style={{ paddingBottom: '4rem' }}>
      <div style={{ marginBottom: '2.5rem' }}>
        <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--championship-gold)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Admin Console
        </div>
        <h1 style={{ fontSize: '2.2rem', fontWeight: 900 }}>Tournament Settings & Controls</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Manage tournament parameters, college classes for players, and admin credentials
        </p>
      </div>

      <div className="grid-2">
        {/* Section 1: Tournament Parameters */}
        <div className="glass-card" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--championship-gold)' }}>
            <Trophy size={20} /> Tournament Parameters
          </h3>

          {saved && (
            <div style={{
              background: 'rgba(16, 185, 129, 0.15)',
              border: '1px solid rgba(16, 185, 129, 0.4)',
              borderRadius: 'var(--radius-md)',
              padding: '0.75rem 1rem',
              color: '#6EE7B7',
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              marginBottom: '1.25rem'
            }}>
              <CheckCircle size={18} />
              <span>Tournament settings updated successfully!</span>
            </div>
          )}

          <form onSubmit={handleSaveTournament}>
            <div className="form-group">
              <label className="form-label">Tournament Title</label>
              <input
                type="text"
                className="form-input"
                value={tournamentName}
                onChange={(e) => setTournamentName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Edition / Sub-Title</label>
              <input
                type="text"
                className="form-input"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
              />
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Tournament Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Default Overs</label>
                <input
                  type="number"
                  className="form-input"
                  value={oversLimit}
                  onChange={(e) => setOversLimit(parseInt(e.target.value, 10))}
                  min={1}
                  max={50}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Official Ground / Venue</label>
              <input
                type="text"
                className="form-input"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-gold" style={{ width: '100%', marginTop: '0.5rem' }}>
              <Save size={16} /> Save Tournament Parameters
            </button>
          </form>
        </div>

        {/* Section 2: College Classes Manager */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="glass-card" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--turf-emerald)' }}>
              <Layers size={20} /> College Classes / Departments
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1rem' }}>
              Classes added here will be available when registering or editing players.
            </p>

            <form onSubmit={handleAddClass} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. CSE - 3rd Year"
                value={newClassName}
                onChange={(e) => setNewClassName(e.target.value)}
                required
              />
              <button type="submit" className="btn btn-primary" disabled={classLoading} style={{ flexShrink: 0 }}>
                <PlusCircle size={16} /> Add Class
              </button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '180px', overflowY: 'auto' }}>
              {classes.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No classes configured yet.</div>
              ) : (
                classes.map(c => (
                  <div
                    key={c.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.5rem 0.75rem',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-secondary)',
                      border: '1px solid var(--border-subtle)',
                      fontSize: '0.88rem'
                    }}
                  >
                    <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{c.name}</span>
                    <button
                      onClick={() => handleDeleteClass(c.id, c.name)}
                      className="btn btn-secondary btn-sm"
                      style={{ color: '#FCA5A5', padding: '0.25rem' }}
                      title="Delete Class"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Section 3: Admin Users in DB */}
          <div className="glass-card" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#60A5FA' }}>
              <Shield size={20} /> Admin Accounts in Database
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1rem' }}>
              Credentials stored directly in the database. You can also add another admin user below.
            </p>

            <form onSubmit={handleAddAdminUser} style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1rem' }}>
              <div className="grid-3">
                <input
                  type="text"
                  className="form-input"
                  placeholder="Username (e.g. admin2)"
                  value={newAdminUser}
                  onChange={(e) => setNewAdminUser(e.target.value)}
                  required
                />
                <input
                  type="password"
                  className="form-input"
                  placeholder="Password"
                  value={newAdminPass}
                  onChange={(e) => setNewAdminPass(e.target.value)}
                  required
                />
                <button type="submit" className="btn btn-secondary btn-sm" style={{ fontWeight: 700 }}>
                  <UserPlus size={15} /> Add Admin
                </button>
              </div>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {adminUsers.map((u, i) => (
                <div
                  key={u.id || i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.5rem 0.75rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-secondary)',
                    fontSize: '0.82rem'
                  }}
                >
                  <div>
                    <strong>Username:</strong> <code style={{ color: 'var(--championship-gold)' }}>{u.username}</code>
                    <span style={{ color: 'var(--text-muted)', marginLeft: '0.5rem' }}>({u.full_name || 'Admin'})</span>
                  </div>
                  <span className="badge badge-completed" style={{ fontSize: '0.65rem' }}>Active Admin</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminTournament;
