import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export const ThemeToggle = ({ variant = 'button' }) => {
  const { theme, toggleTheme, isLight } = useTheme();

  if (variant === 'switch') {
    return (
      <div 
        onClick={toggleTheme}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '9999px',
          padding: '4px 6px',
          cursor: 'pointer',
          boxShadow: 'var(--glass-shadow)',
          userSelect: 'none',
          gap: '6px',
          transition: 'all var(--transition-normal)'
        }}
        title={`Current: ${theme} theme. Click to switch.`}
      >
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '5px',
          padding: '4px 10px',
          borderRadius: '9999px',
          background: isLight ? 'linear-gradient(135deg, #FB923C, #EA580C)' : 'transparent',
          color: isLight ? '#FFF' : 'var(--text-muted)',
          fontSize: '0.8rem',
          fontWeight: 700,
          boxShadow: isLight ? '0 4px 12px rgba(234, 88, 12, 0.35)' : 'none',
          transition: 'all var(--transition-fast)'
        }}>
          <Sun size={14} />
          <span>Light</span>
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '5px',
          padding: '4px 10px',
          borderRadius: '9999px',
          background: !isLight ? 'linear-gradient(135deg, #10B981, #065F46)' : 'transparent',
          color: !isLight ? '#FFF' : 'var(--text-muted)',
          fontSize: '0.8rem',
          fontWeight: 700,
          boxShadow: !isLight ? '0 4px 12px rgba(16, 185, 129, 0.35)' : 'none',
          transition: 'all var(--transition-fast)'
        }}>
          <Moon size={14} />
          <span>Dark</span>
        </div>
      </div>
    );
  }

  // Compact navbar icon button
  return (
    <button
      onClick={toggleTheme}
      className="btn btn-secondary btn-sm"
      style={{
        borderRadius: '9999px',
        padding: '0.45rem 0.65rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.4rem',
        background: isLight ? 'rgba(251, 146, 60, 0.15)' : 'var(--bg-secondary)',
        border: `1px solid ${isLight ? 'rgba(251, 146, 60, 0.4)' : 'var(--border-subtle)'}`,
        color: isLight ? '#EA580C' : 'var(--championship-gold)'
      }}
      title={`Switch to ${isLight ? 'Dark Stadium' : 'Light Clay'} Theme`}
      aria-label="Toggle Theme"
    >
      {isLight ? <Moon size={16} color="#EA580C" /> : <Sun size={16} color="var(--championship-gold)" />}
      <span style={{ fontSize: '0.78rem', fontWeight: 700 }}>
        {isLight ? 'Dark Mode' : 'Light Mode'}
      </span>
    </button>
  );
};

export default ThemeToggle;
