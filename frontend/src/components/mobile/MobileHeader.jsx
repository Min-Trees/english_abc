import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Menu, BookOpen, Sun, Moon, Flame, Zap, Search } from 'lucide-react';

export default function MobileHeader({ onOpenDrawer }) {
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  return (
    <header className="mobile-header" aria-label="Thanh điều hướng di động">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {/* Drawer Trigger Button */}
        <button
          type="button"
          onClick={onOpenDrawer}
          aria-label="Mở danh mục chức năng"
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            border: '1px solid var(--border)',
            background: 'var(--card-bg)',
            color: 'var(--text)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          <Menu size={19} />
        </button>

        {/* Brand Logo */}
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6 }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              background: 'linear-gradient(135deg, var(--brand-blue), var(--brand-purple))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              boxShadow: '0 2px 6px rgba(37, 99, 235, 0.3)',
              flexShrink: 0,
            }}
          >
            <BookOpen size={15} />
          </div>
          <span style={{ fontWeight: 800, fontSize: '0.96rem', color: 'var(--text)', whiteSpace: 'nowrap' }}>
            ABC<span className="mobile-hide-sm" style={{ color: 'var(--brand-blue)' }}> English</span>
          </span>
        </Link>
      </div>

      {/* Right User Stats & Theme Toggle */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {user && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 3,
              padding: '3px 7px',
              borderRadius: 16,
              background: 'var(--brand-amber-light)',
              color: 'var(--brand-amber)',
              fontSize: '0.72rem',
              fontWeight: 800,
              whiteSpace: 'nowrap',
            }}
            title="Chuỗi ngày học tập (Streak)"
          >
            <Flame size={13} />
            <span>{user.streak || 1}d</span>
          </div>
        )}

        {user && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              padding: '3px 7px',
              borderRadius: 16,
              background: 'var(--brand-blue-light)',
              color: 'var(--brand-blue)',
              fontSize: '0.72rem',
              fontWeight: 800,
              whiteSpace: 'nowrap',
            }}
            title="Điểm kinh nghiệm (XP / Points)"
          >
            <Zap size={13} />
            <span>{user.totalPoints || 0}</span>
          </div>
        )}

        {/* Quick Search Trigger */}
        <button
          type="button"
          onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }))}
          aria-label="Tìm kiếm nhanh"
          style={{
            width: 32,
            height: 32,
            borderRadius: 9,
            border: '1px solid var(--border)',
            background: 'var(--card-bg)',
            color: 'var(--text)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          <Search size={15} />
        </button>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? 'Giao diện sáng' : 'Giao diện tối'}
          style={{
            width: 32,
            height: 32,
            borderRadius: 9,
            border: '1px solid var(--border)',
            background: 'var(--card-bg)',
            color: isDark ? 'var(--brand-amber)' : 'var(--brand-blue)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          {isDark ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        {/* User Avatar */}
        {user ? (
          <Link to="/gamification" style={{ textDecoration: 'none', flexShrink: 0 }}>
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: '50%',
                background: 'var(--brand-blue)',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '0.78rem',
              }}
            >
              {(user.username || 'U')[0].toUpperCase()}
            </div>
          </Link>
        ) : (
          <Link to="/login" style={{ textDecoration: 'none' }}>
            <button className="clay-btn clay-btn-primary" style={{ padding: '5px 10px', fontSize: '0.75rem' }}>
              Đăng nhập
            </button>
          </Link>
        )}
      </div>
    </header>
  );
}
