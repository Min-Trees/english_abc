import React from 'react';

/**
 * Shared stat card: icon + value + label.
 * Simple white & blue theme.
 */
export function StatCard({ icon, value, label, color = '#2563eb', onClick }) {
  const inner = (
    <div className="clay-card" style={{ padding: 18, textAlign: 'center', height: '100%' }}>
      <div style={{ fontSize: '1.6rem', marginBottom: 8 }} aria-hidden="true">
        {icon}
      </div>
      <div style={{ fontWeight: 800, fontSize: '1.3rem', color, marginBottom: 4 }}>{value}</div>
      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{label}</div>
    </div>
  );
  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', textAlign: 'inherit', width: '100%' }}
        aria-label={`${label}: ${value}`}
      >
        {inner}
      </button>
    );
  }
  return inner;
}

export default StatCard;
