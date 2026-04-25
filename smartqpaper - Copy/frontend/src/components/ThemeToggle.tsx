import React from 'react';
import { useTheme } from '../context/ThemeContext';

export const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      style={{
        background: 'rgba(255, 255, 255, 0.1)',
        border: '1px solid var(--border-color)',
        borderRadius: '50px',
        padding: '8px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        cursor: 'pointer',
        color: 'var(--text-primary)',
        fontSize: '14px',
        fontWeight: 600,
        transition: 'all 0.3s ease',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        zIndex: 1000
      }}
      className="theme-toggle-btn"
    >
      <style>{`
        .theme-toggle-btn:hover {
          background: rgba(255, 255, 255, 0.15) !important;
          transform: translateY(-2px);
          box-shadow: 0 6px 15px rgba(0,0,0,0.2) !important;
        }
      `}</style>
      {theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode'}
    </button>
  );
};
