import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Radio, 
  Calendar, 
  Users, 
  UserCheck, 
  BarChart3, 
  ShieldCheck, 
  LogIn, 
  LogOut, 
  Menu, 
  X,
  Award,
  Settings,
  LayoutDashboard,
  Play,
  Eye,
  Sun,
  Moon,
  ArrowLeft
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { ThemeToggle } from './ThemeToggle';

export const Navbar = () => {
  const { admin, isAdmin, logout } = useAuth();
  const { isLight, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 50,
      background: isLight ? 'rgba(250, 243, 236, 0.94)' : 'rgba(7, 11, 20, 0.94)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border-subtle)',
      boxShadow: isLight ? '0 4px 20px rgba(234, 88, 12, 0.06)' : '0 4px 20px rgba(0, 0, 0, 0.3)',
      transition: 'background var(--transition-normal)'
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '4.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          {/* Back Button before Smart Cricket Logo on all subpages */}
          {location.pathname !== '/' && (
            <button
              onClick={() => navigate(-1)}
              className="btn btn-secondary btn-sm"
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                padding: 0,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
                flexShrink: 0
              }}
              title="Go Back"
              aria-label="Back"
            >
              <ArrowLeft size={18} />
            </button>
          )}

          {/* Brand Logo with 3D Bevel */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexShrink: 0 }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '50%',
              background: isLight 
                ? 'linear-gradient(135deg, #FB923C, #EA580C)' 
                : 'linear-gradient(135deg, var(--turf-emerald), #065F46)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFF',
              fontSize: '1.35rem',
              boxShadow: isLight ? '0 8px 20px rgba(234, 88, 12, 0.35)' : '0 4px 14px var(--turf-emerald-glow)',
              border: '2px solid rgba(255, 255, 255, 0.4)'
            }}>
              🏏
            </div>
            <div>
              <div style={{
                fontFamily: 'var(--font-heading)',
                fontWeight: 900,
                fontSize: '1.25rem',
                lineHeight: 1.1,
                letterSpacing: '-0.02em',
                color: isLight ? '#1C1917' : '#FFFFFF',
              }}>
                SMART CRICKET
              </div>
              <div style={{
                fontSize: '0.68rem',
                fontWeight: 800,
                letterSpacing: '0.14em',
                color: 'var(--championship-gold)',
                textTransform: 'uppercase'
              }}>
                {isAdminRoute ? 'Admin Control Hub' : 'Tournament System'}
              </div>
            </div>
          </Link>
        </div>

        {/* Desktop Nav Links */}
        <nav style={{
          display: 'none',
          alignItems: 'center',
          gap: '0.4rem',
          ...(window.innerWidth > 960 ? { display: 'flex' } : {})
        }} className="desktop-nav">
          
          {/* Admin Navigation when viewing Admin pages */}
          {isAdminRoute ? (
            <>
              <Link 
                to="/admin" 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.5rem 0.95rem',
                  borderRadius: 'var(--radius-full)',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  color: isActive('/admin') ? 'var(--championship-gold)' : 'var(--text-secondary)',
                  background: isActive('/admin') ? 'rgba(234, 88, 12, 0.15)' : 'transparent',
                  border: isActive('/admin') ? '1px solid rgba(234, 88, 12, 0.3)' : '1px solid transparent',
                }}
              >
                <LayoutDashboard size={16} />
                <span>Dashboard</span>
              </Link>

              <Link 
                to="/admin/scoring" 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.5rem 0.95rem',
                  borderRadius: 'var(--radius-full)',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  color: isActive('/admin/scoring') ? '#DC2626' : 'var(--text-secondary)',
                  background: isActive('/admin/scoring') ? 'rgba(220, 38, 38, 0.12)' : 'transparent',
                  border: isActive('/admin/scoring') ? '1px solid rgba(220, 38, 38, 0.3)' : '1px solid transparent',
                }}
              >
                <Play size={15} />
                <span>Live Scorer</span>
              </Link>

              <Link 
                to="/admin/matches" 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.5rem 0.95rem',
                  borderRadius: 'var(--radius-full)',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  color: isActive('/admin/matches') ? 'var(--turf-emerald)' : 'var(--text-secondary)',
                  background: isActive('/admin/matches') ? 'rgba(5, 150, 105, 0.12)' : 'transparent',
                }}
              >
                <Calendar size={16} /> Matches
              </Link>

              <Link 
                to="/admin/teams" 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.5rem 0.95rem',
                  borderRadius: 'var(--radius-full)',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  color: isActive('/admin/teams') ? 'var(--turf-emerald)' : 'var(--text-secondary)',
                  background: isActive('/admin/teams') ? 'rgba(5, 150, 105, 0.12)' : 'transparent',
                }}
              >
                <Users size={16} /> Teams
              </Link>

              <Link 
                to="/admin/players" 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.5rem 0.95rem',
                  borderRadius: 'var(--radius-full)',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  color: isActive('/admin/players') ? 'var(--turf-emerald)' : 'var(--text-secondary)',
                  background: isActive('/admin/players') ? 'rgba(5, 150, 105, 0.12)' : 'transparent',
                }}
              >
                <UserCheck size={16} /> Players
              </Link>

              <Link 
                to="/admin/tournament" 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.5rem 0.95rem',
                  borderRadius: 'var(--radius-full)',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  color: isActive('/admin/tournament') ? 'var(--turf-emerald)' : 'var(--text-secondary)',
                  background: isActive('/admin/tournament') ? 'rgba(5, 150, 105, 0.12)' : 'transparent',
                }}
              >
                <Settings size={16} /> Settings
              </Link>
            </>
          ) : (
            /* Public Fan Navigation */
            <>
              <Link 
                to="/live" 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.5rem 0.95rem',
                  borderRadius: 'var(--radius-full)',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  color: isActive('/live') ? '#DC2626' : 'var(--text-main)',
                  background: isActive('/live') ? 'rgba(220, 38, 38, 0.12)' : 'transparent',
                  border: isActive('/live') ? '1px solid rgba(220, 38, 38, 0.3)' : '1px solid transparent',
                  transition: 'all var(--transition-fast)'
                }}
              >
                <Radio size={16} color="#DC2626" />
                <span>Live Score</span>
                <span className="pulse-dot" style={{ width: '6px', height: '6px' }} />
              </Link>

              <Link 
                to="/matches" 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.5rem 0.95rem',
                  borderRadius: 'var(--radius-full)',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  color: isActive('/matches') ? 'var(--turf-emerald)' : 'var(--text-secondary)',
                  background: isActive('/matches') ? 'rgba(5, 150, 105, 0.1)' : 'transparent',
                }}
              >
                <Calendar size={16} /> Matches
              </Link>

              <Link 
                to="/teams" 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.5rem 0.95rem',
                  borderRadius: 'var(--radius-full)',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  color: isActive('/teams') ? 'var(--turf-emerald)' : 'var(--text-secondary)',
                  background: isActive('/teams') ? 'rgba(5, 150, 105, 0.1)' : 'transparent',
                }}
              >
                <Users size={16} /> Teams
              </Link>

              <Link 
                to="/players" 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.5rem 0.95rem',
                  borderRadius: 'var(--radius-full)',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  color: isActive('/players') ? 'var(--turf-emerald)' : 'var(--text-secondary)',
                  background: isActive('/players') ? 'rgba(5, 150, 105, 0.1)' : 'transparent',
                }}
              >
                <UserCheck size={16} /> Players
              </Link>

              <Link 
                to="/points-table" 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.5rem 0.95rem',
                  borderRadius: 'var(--radius-full)',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  color: isActive('/points-table') ? 'var(--turf-emerald)' : 'var(--text-secondary)',
                  background: isActive('/points-table') ? 'rgba(5, 150, 105, 0.1)' : 'transparent',
                }}
              >
                <Award size={16} /> Points Table
              </Link>

              <Link 
                to="/statistics" 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.5rem 0.95rem',
                  borderRadius: 'var(--radius-full)',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  color: isActive('/statistics') ? 'var(--turf-emerald)' : 'var(--text-secondary)',
                  background: isActive('/statistics') ? 'rgba(5, 150, 105, 0.1)' : 'transparent',
                }}
              >
                <BarChart3 size={16} /> Statistics
              </Link>
            </>
          )}
        </nav>

        {/* Right Actions: Theme Toggle + Circular Profile Avatar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
          {/* Light / Dark Mode Toggle */}
          <ThemeToggle variant="button" />

          {/* Circular Profile Avatar / Login Button */}
          {isAdmin ? (
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  background: isLight 
                    ? 'linear-gradient(135deg, #FB923C, #EA580C)' 
                    : 'linear-gradient(135deg, var(--turf-emerald), #065F46)',
                  border: '2px solid rgba(255, 255, 255, 0.4)',
                  boxShadow: isLight ? '0 4px 14px rgba(234, 88, 12, 0.3)' : '0 4px 14px var(--turf-emerald-glow)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFF',
                  cursor: 'pointer',
                  padding: 0,
                  position: 'relative',
                  transition: 'transform var(--transition-fast)'
                }}
                title={`Admin Profile: ${admin?.name || 'Administrator'}`}
                aria-label="Admin Profile"
              >
                <ShieldCheck size={20} color="#FFF" />
                {/* Online Status Ring Dot */}
                <span style={{
                  position: 'absolute',
                  bottom: '0px',
                  right: '0px',
                  width: '11px',
                  height: '11px',
                  borderRadius: '50%',
                  background: '#10B981',
                  border: '2px solid var(--bg-primary)'
                }} />
              </button>

              {/* 3D Profile Dropdown Menu */}
              {profileMenuOpen && (
                <div 
                  className="glass-card"
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 12px)',
                    right: 0,
                    width: '230px',
                    padding: '1rem',
                    zIndex: 100,
                    boxShadow: 'var(--clay-shadow)',
                    border: '1.5px solid var(--border-light)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.5rem'
                  }}
                >
                  {/* Admin Info Header */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', paddingBottom: '0.65rem', borderBottom: '1px solid var(--border-subtle)' }}>
                    <div style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #FB923C, #EA580C)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#FFF',
                      fontSize: '1rem'
                    }}>
                      🛡️
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--text-main)' }}>
                        {admin?.name || 'Administrator'}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--championship-gold)', fontWeight: 700, textTransform: 'uppercase' }}>
                        Admin Active
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  {isAdminRoute ? (
                    <Link 
                      to="/" 
                      onClick={() => setProfileMenuOpen(false)}
                      className="btn btn-secondary btn-sm"
                      style={{ justifyContent: 'flex-start', borderRadius: 'var(--radius-md)' }}
                    >
                      <Eye size={15} /> Switch to Public View
                    </Link>
                  ) : (
                    <Link 
                      to="/admin" 
                      onClick={() => setProfileMenuOpen(false)}
                      className="btn btn-gold btn-sm"
                      style={{ justifyContent: 'flex-start', borderRadius: 'var(--radius-md)' }}
                    >
                      <LayoutDashboard size={15} /> Admin Console
                    </Link>
                  )}

                  <Link 
                    to="/admin/tournament" 
                    onClick={() => setProfileMenuOpen(false)}
                    className="btn btn-secondary btn-sm"
                    style={{ justifyContent: 'flex-start', borderRadius: 'var(--radius-md)' }}
                  >
                    <Settings size={15} /> Settings & Classes
                  </Link>

                  <button 
                    onClick={() => { setProfileMenuOpen(false); handleLogout(); }}
                    className="btn btn-secondary btn-sm"
                    style={{
                      justifyContent: 'flex-start',
                      color: '#EF4444',
                      borderRadius: 'var(--radius-md)',
                      borderTop: '1px solid var(--border-subtle)',
                      paddingTop: '0.6rem',
                      marginTop: '0.2rem'
                    }}
                  >
                    <LogOut size={15} /> Log Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link 
              to="/login" 
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: isLight 
                  ? 'linear-gradient(135deg, #FB923C, #EA580C)' 
                  : 'linear-gradient(135deg, var(--turf-emerald), #065F46)',
                border: '2px solid rgba(255, 255, 255, 0.4)',
                boxShadow: isLight ? '0 4px 14px rgba(234, 88, 12, 0.3)' : '0 4px 14px var(--turf-emerald-glow)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFF',
                flexShrink: 0
              }}
              title="Admin Portal Login"
              aria-label="Admin Portal Login"
            >
              <ShieldCheck size={20} color="#FFF" />
            </Link>
          )}

          {/* Mobile menu button */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="btn btn-secondary btn-sm mobile-toggle-btn"
            style={{ width: '38px', height: '38px', borderRadius: '50%', padding: 0 }}
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div style={{
          background: 'var(--bg-secondary)',
          borderTop: '1px solid var(--border-subtle)',
          padding: '1.25rem 1.5rem 1.75rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
          boxShadow: 'var(--clay-shadow)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Appearance:</span>
            <ThemeToggle variant="switch" />
          </div>

          {isAdminRoute ? (
            <>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--championship-gold)', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                ADMIN CONSOLE NAVIGATION
              </div>
              <Link 
                to="/admin" 
                onClick={() => setMobileMenuOpen(false)}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem', color: 'var(--championship-gold)', fontWeight: 700 }}
              >
                <LayoutDashboard size={18} /> Admin Dashboard
              </Link>
              <Link 
                to="/admin/scoring" 
                onClick={() => setMobileMenuOpen(false)}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem', color: '#DC2626' }}
              >
                <Play size={18} /> Live Match Scorer
              </Link>
              <Link 
                to="/admin/matches" 
                onClick={() => setMobileMenuOpen(false)}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem', color: 'var(--text-main)' }}
              >
                <Calendar size={18} /> Schedule Matches
              </Link>
              <Link 
                to="/admin/teams" 
                onClick={() => setMobileMenuOpen(false)}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem', color: 'var(--text-main)' }}
              >
                <Users size={18} /> Teams & Squads
              </Link>
              <Link 
                to="/admin/players" 
                onClick={() => setMobileMenuOpen(false)}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem', color: 'var(--text-main)' }}
              >
                <UserCheck size={18} /> Player Registrations
              </Link>
              <Link 
                to="/admin/tournament" 
                onClick={() => setMobileMenuOpen(false)}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem', color: 'var(--text-main)' }}
              >
                <Settings size={18} /> Tournament Settings & Classes
              </Link>
              <Link 
                to="/" 
                onClick={() => setMobileMenuOpen(false)}
                className="btn btn-secondary btn-sm"
                style={{ justifyContent: 'flex-start', marginTop: '0.5rem' }}
              >
                <Eye size={16} /> Switch to Public View
              </Link>
            </>
          ) : (
            <>
              <Link 
                to="/live" 
                onClick={() => setMobileMenuOpen(false)}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem', color: '#DC2626', fontWeight: 700 }}
              >
                <Radio size={18} color="#DC2626" /> Live Score <span className="pulse-dot" />
              </Link>
              <Link 
                to="/matches" 
                onClick={() => setMobileMenuOpen(false)}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem', color: 'var(--text-main)' }}
              >
                <Calendar size={18} /> Matches & Fixtures
              </Link>
              <Link 
                to="/teams" 
                onClick={() => setMobileMenuOpen(false)}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem', color: 'var(--text-main)' }}
              >
                <Users size={18} /> Teams
              </Link>
              <Link 
                to="/players" 
                onClick={() => setMobileMenuOpen(false)}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem', color: 'var(--text-main)' }}
              >
                <UserCheck size={18} /> Players
              </Link>
              <Link 
                to="/points-table" 
                onClick={() => setMobileMenuOpen(false)}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem', color: 'var(--text-main)' }}
              >
                <Award size={18} /> Points Table
              </Link>
              <Link 
                to="/statistics" 
                onClick={() => setMobileMenuOpen(false)}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem', color: 'var(--text-main)' }}
              >
                <BarChart3 size={18} /> Statistics
              </Link>

              {isAdmin ? (
                <Link 
                  to="/admin" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn btn-gold btn-sm"
                  style={{ justifyContent: 'flex-start', marginTop: '0.5rem', borderRadius: '9999px' }}
                >
                  <ShieldCheck size={16} /> Admin Console
                </Link>
              ) : (
                <Link 
                  to="/login" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn btn-gold btn-sm"
                  style={{ justifyContent: 'flex-start', marginTop: '0.5rem', borderRadius: '9999px' }}
                >
                  <ShieldCheck size={16} /> Admin Login
                </Link>
              )}
            </>
          )}
        </div>
      )}

      <style>{`
        @media (min-width: 1080px) {
          .desktop-nav {
            display: flex !important;
          }
          .mobile-toggle-btn {
            display: none !important;
          }
        }
        @media (max-width: 1079px) {
          .desktop-nav {
            display: none !important;
          }
          .mobile-toggle-btn {
            display: inline-flex !important;
          }
        }
      `}</style>
    </header>
  );
};

export default Navbar;
