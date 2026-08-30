import React from 'react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer style={{
      marginTop: 'auto',
      background: 'var(--bg-secondary)',
      borderTop: '1px solid var(--border-subtle)',
      paddingTop: '2.5rem',
      paddingBottom: '2rem',
    }}>
      <div className="container">
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '2rem',
          marginBottom: '2rem'
        }}>
          {/* Brand Info */}
          <div style={{ maxWidth: '400px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.6rem' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #FB923C, #EA580C)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFF',
                fontSize: '1.1rem',
                boxShadow: '0 4px 12px rgba(234, 88, 12, 0.25)'
              }}>
                🏏
              </div>
              <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 900, fontSize: '1.15rem' }}>
                SMART CRICKET
              </span>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', lineHeight: 1.5 }}>
              Live scoring, tournament fixtures, team squads, and match analytics.
            </p>
          </div>

          {/* Important Tournament Links Only */}
          <nav style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '1.25rem',
            alignItems: 'center',
            fontSize: '0.88rem',
            fontWeight: 600
          }}>
            <Link to="/live" style={{ color: '#DC2626', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <span className="pulse-dot" style={{ width: '6px', height: '6px' }} /> Live Score
            </Link>
            <Link to="/matches" style={{ color: 'var(--text-secondary)' }}>
              Matches & Fixtures
            </Link>
            <Link to="/teams" style={{ color: 'var(--text-secondary)' }}>
              Teams
            </Link>
            <Link to="/players" style={{ color: 'var(--text-secondary)' }}>
              Players
            </Link>
            <Link to="/points-table" style={{ color: 'var(--text-secondary)' }}>
              Points Table
            </Link>
            <Link to="/statistics" style={{ color: 'var(--text-secondary)' }}>
              Statistics
            </Link>
          </nav>
        </div>

        {/* Bottom Minimal Copyright */}
        <div style={{
          paddingTop: '1.25rem',
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          fontSize: '0.8rem',
          color: 'var(--text-muted)'
        }}>
          <div>
            © 2026 Smart Cricket Tournament System. All rights reserved.
          </div>
          <div>
            Official College Championship Edition
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
