import React from 'react';

export const Loading = ({ text = 'Loading Cricket Action...', fullPage = false }) => {
  const content = (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: fullPage ? '5rem 2rem' : '2.5rem 1rem',
      gap: '1rem'
    }}>
      <div style={{
        position: 'relative',
        width: '60px',
        height: '60px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {/* Outer pulsating ring */}
        <div style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          borderRadius: '50%',
          border: '3px solid transparent',
          borderTopColor: 'var(--turf-emerald)',
          borderRightColor: 'var(--championship-gold)',
          animation: 'spin 1s linear infinite'
        }} />
        {/* Inner cricket ball styled center */}
        <div style={{
          width: '34px',
          height: '34px',
          borderRadius: '50%',
          background: 'radial-gradient(circle at 35% 35%, #EF4444, #991B1B)',
          boxShadow: '0 0 15px rgba(239, 68, 68, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#FFF',
          fontSize: '18px'
        }}>
          🏏
        </div>
      </div>
      <p style={{
        fontFamily: 'var(--font-heading)',
        color: 'var(--text-secondary)',
        fontWeight: '600',
        fontSize: '0.95rem',
        letterSpacing: '0.02em'
      }}>
        {text}
      </p>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );

  if (fullPage) {
    return (
      <div style={{
        minHeight: '70vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {content}
      </div>
    );
  }

  return content;
};

export default Loading;
