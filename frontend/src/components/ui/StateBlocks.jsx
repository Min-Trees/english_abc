import React from 'react';
import { IconAlertTriangle } from '@tabler/icons-react';

export function LoadingState({ icon = "", title = 'Đang tải...', subtitle }) {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 240 }}
    >
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '2.2rem', marginBottom: 10 }} aria-hidden="true">
          {icon}
        </div>
        <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '1rem', marginBottom: 4 }}>{title}</div>
        {subtitle && <div style={{ color: '#64748b', fontSize: '0.9rem' }}>{subtitle}</div>}
      </div>
    </div>
  );
}

export function EmptyState({ icon = "", title = 'Chưa có dữ liệu', subtitle, action }) {
  return (
    <div className="clay-card" style={{ padding: 32, textAlign: 'center' }}>
      <div style={{ fontSize: '2.2rem', marginBottom: 10 }} aria-hidden="true">
        {icon}
      </div>
      <h3 style={{ fontWeight: 800, color: '#0f172a', marginBottom: 6, fontSize: '1.05rem' }}>{title}</h3>
      {subtitle && (
        <p style={{ color: '#64748b', marginBottom: 16, lineHeight: 1.6, fontSize: '0.9rem' }}>
          {subtitle}
        </p>
      )}
      {action}
    </div>
  );
}

export function ErrorState({ message = 'Có lỗi xảy ra. Vui lòng thử lại.', onRetry }) {
  return (
    <div
      role="alert"
      style={{
        padding: '10px 14px',
        borderRadius: 10,
        marginBottom: 16,
        background: '#fef2f2',
        border: '1px solid #fecaca',
        color: '#991b1b',
        fontSize: '0.9rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
      }}
    >
      <span><IconAlertTriangle size={16} /> {message}</span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#dc2626', fontWeight: 700 }}
        >
          Thử lại
        </button>
      )}
    </div>
  );
}
