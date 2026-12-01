import React from 'react';

/**
 * Shared skill progress bar — simple flat blue.
 */
export function SkillBar({ label, score = 0, max = 10, color, hint }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (score / max) * 100)) : 0;
  const autoColor = color || (pct >= 70 ? '#2563eb' : pct >= 40 ? '#3b82f6' : pct > 0 ? '#94a3b8' : '#cbd5e1');
  return (
    <div
      role="group"
      aria-label={`${label}: ${score} trên ${max}`}
      style={{
        padding: '12px 14px',
        borderRadius: 10,
        background: 'var(--card-bg)',
        border: '1px solid var(--border)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span style={{ fontWeight: 700, color: 'var(--text)', fontSize: '0.9rem' }}>{label}</span>
        <span style={{ fontWeight: 800, fontSize: '1rem', color: autoColor }}>
          {score > 0 ? `${score}/${max}` : 'N/A'}
        </span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
        style={{ height: 6, background: 'var(--bg-soft)', borderRadius: 999, overflow: 'hidden' }}
      >
        <div
          style={{
            height: '100%',
            borderRadius: 999,
            background: 'var(--brand-blue)',
            width: `${pct}%`,
          }}
        />
      </div>
      {hint && (
        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 6 }}>
          {hint}
        </div>
      )}
    </div>
  );
}

export default SkillBar;
