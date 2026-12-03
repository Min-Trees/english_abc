import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BookOpen, LogOut, User } from 'lucide-react';
import NotificationBell from './NotificationBell';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!user) {
    return (
      <nav style={{
        background: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        position: 'sticky', top: 0, zIndex: 100,
        padding: '0 24px',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 60 }}>
          <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 34, height: 34, borderRadius: 10,
              background: '#2563eb',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <BookOpen size={18} color="white" />
            </div>
            <span style={{ fontWeight: 800, fontSize: '1.2rem', color: '#0f172a' }}>
              ABC <span style={{ color: '#2563eb' }}>English</span>
            </span>
          </Link>
          <div style={{ display: 'flex', gap: 10 }}>
            <Link to="/login">
              <button className="clay-btn" style={{ padding: '8px 18px' }}>Đăng nhập</button>
            </Link>
            <Link to="/register">
              <button className="clay-btn clay-btn-primary" style={{ padding: '8px 18px' }}>Đăng ký</button>
            </Link>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <header style={{
      background: '#ffffff',
      borderBottom: '1px solid #e2e8f0',
      position: 'sticky', top: 0, zIndex: 100,
      padding: '0 24px',
      display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
      height: 60, gap: 10,
    }}>
      <div style={{
        padding: '5px 12px', borderRadius: 999,
        background: '#eff6ff', border: '1px solid #dbeafe',
        fontWeight: 700, fontSize: '0.82rem', color: '#1d4ed8',
      }}>
        {user.level} · {user.totalPoints || 0} pts
      </div>

      <NotificationBell />

      <div style={{ position: 'relative' }}>
        <button
          onClick={() => setMenuOpen(o => !o)}
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '6px 12px', borderRadius: 10, border: '1px solid #e2e8f0',
            background: '#ffffff', cursor: 'pointer',
            fontWeight: 600, fontSize: '0.85rem', color: '#0f172a',
          }}
        >
          <div style={{
            width: 28, height: 28, borderRadius: '50%',
            background: '#eff6ff', border: '1px solid #dbeafe',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 800, fontSize: '0.8rem', color: '#1d4ed8',
          }}>
            {(user.username || 'U')[0].toUpperCase()}
          </div>
          <span>{user.username}</span>
        </button>
        {menuOpen && (
          <div style={{
            position: 'absolute', right: 0, top: '110%',
            background: 'white', borderRadius: 12, padding: 6, minWidth: 170,
            boxShadow: '0 4px 12px rgba(37,99,235,0.08)',
            border: '1px solid #e2e8f0',
            zIndex: 300,
          }}>
            <Link to="/dashboard" style={{ display: 'block', padding: '8px 12px', fontSize: '0.85rem', color: '#334155', textDecoration: 'none' }}>Trang học tập</Link>
            <Link to="/profile" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', fontSize: '0.85rem', color: '#334155', textDecoration: 'none' }}>
              <User size={15} /> Hồ sơ &amp; Cài đặt
            </Link>
            <button
              onClick={handleLogout}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 8,
                padding: '8px 12px', borderRadius: 8, border: 'none',
                background: 'transparent', cursor: 'pointer',
                color: '#475569', fontWeight: 600, fontSize: '0.85rem',
              }}
            >
              <LogOut size={15} /> Đăng xuất
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
