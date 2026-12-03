import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  BookOpen, Dumbbell, Bot, BarChart2, Map,
  LayoutDashboard,
  Users, Shield, MessageCircle,
  Sparkles, Trophy, Mic, Headphones,
  Target, Award, Calendar, ChevronLeft, ChevronRight, GraduationCap,
  LogOut, Sun, Moon, Brain, Search, User
} from 'lucide-react';

const STUDENT_ITEMS = [
  { to: '/dashboard', icon: <LayoutDashboard size={20} />, label: 'Học tiếp', roles: ['STUDENT', 'TEACHER', 'ADMIN'] },
  { to: '/recommendations', icon: <Brain size={20} />, label: 'Cá nhân hóa AI', roles: ['STUDENT', 'TEACHER', 'ADMIN'] },
  { to: '/learning-path', icon: <Map size={20} />, label: 'Lộ trình học', roles: ['STUDENT', 'TEACHER', 'ADMIN'] },
  { to: '/ai-exercises', icon: <Sparkles size={20} />, label: 'Luyện tập AI', roles: ['STUDENT', 'TEACHER', 'ADMIN'] },
  { to: '/vocabulary', icon: <BookOpen size={20} />, label: 'Từ vựng', roles: ['STUDENT', 'TEACHER', 'ADMIN'] },
  { to: '/daily-challenge', icon: <Calendar size={20} />, label: 'Thử thách', roles: ['STUDENT', 'TEACHER', 'ADMIN'] },
  { to: '/analytics', icon: <BarChart2 size={20} />, label: 'Tiến độ', roles: ['STUDENT', 'TEACHER', 'ADMIN'] },
];

const MORE_STUDENT_ITEMS = [
  { to: '/placement-test', icon: <Target size={20} />, label: 'Kiểm tra đầu vào' },
  { to: '/courses', icon: <BookOpen size={20} />, label: 'Khóa học' },
  { to: '/flashcards', icon: <Sparkles size={20} />, label: 'Flashcards (SRS)' },
  { to: '/stories', icon: <BookOpen size={20} />, label: 'Story Mode' },
  { to: '/speaking', icon: <Mic size={20} />, label: 'Luyện nói' },
  { to: '/listening', icon: <Headphones size={20} />, label: 'Luyện nghe' },
  { to: '/exercises', icon: <Dumbbell size={20} />, label: 'Bài tập' },
  { to: '/complete-test', icon: <Target size={20} />, label: 'Hệ thống thi' },
  { to: '/forum', icon: <MessageCircle size={20} />, label: 'Diễn đàn' },
  { to: '/agent', icon: <Bot size={20} />, label: 'AI Tutor' },
  { to: '/certificates', icon: <Award size={20} />, label: 'Chứng chỉ' },
  { to: '/gamification', icon: <Trophy size={20} />, label: 'Thành tựu & BXH' },
  { to: '/profile', icon: <User size={20} />, label: 'Hồ sơ & Cài đặt' },
];

const BOTTOM_NAV_ITEMS = [
  { to: '/dashboard', icon: <LayoutDashboard size={20} />, label: 'Học tiếp' },
  { to: '/learning-path', icon: <Map size={20} />, label: 'Lộ trình' },
  { to: '/ai-exercises', icon: <Sparkles size={20} />, label: 'Luyện AI' },
  { to: '/daily-challenge', icon: <Calendar size={20} />, label: 'Thử thách' },
  { to: '/gamification', icon: <Trophy size={20} />, label: 'Hồ sơ' },
];

const NAV_ITEMS = [
  ...STUDENT_ITEMS,
  { divider: true, label: 'Khám phá thêm', roles: ['STUDENT', 'TEACHER', 'ADMIN'] },
  ...MORE_STUDENT_ITEMS.map((i) => ({ ...i, roles: ['STUDENT', 'TEACHER', 'ADMIN'] })),
  { divider: true, label: 'Giáo viên', roles: ['TEACHER', 'ADMIN'] },
  { to: '/teacher', icon: <GraduationCap size={20} />, label: 'Tạo nội dung', roles: ['TEACHER', 'ADMIN'] },
  { to: '/lesson-create', icon: <BookOpen size={20} />, label: 'Tạo bài học', roles: ['TEACHER', 'ADMIN'] },
  { divider: true, label: 'Quản trị', roles: ['ADMIN'] },
  { to: '/admin', icon: <Shield size={20} />, label: 'Dashboard', roles: ['ADMIN'] },
  { to: '/admin/users', icon: <Users size={20} />, label: 'Quản lý Users', roles: ['ADMIN'] },
];

export default function Sidebar({ open, onToggle }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const role = user?.role || 'STUDENT';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const visibleItems = NAV_ITEMS.filter(item => item.roles?.includes(role));

  const sidebarStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    height: '100vh',
    width: open ? 260 : 72,
    background: 'var(--card-bg)',
    borderRight: '1px solid var(--border)',
    zIndex: 200,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    transition: 'width 0.25s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.25s ease, border-color 0.25s ease',
  };

  return (
    <>
      <aside style={sidebarStyle} className="app-sidebar" aria-label="Thanh điều hướng chính">
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: open ? 'space-between' : 'center',
          padding: open ? '16px 14px' : '16px 0',
          borderBottom: '1px solid var(--border)',
          minHeight: 64,
          flexShrink: 0,
        }}>
          {open && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, overflow: 'hidden' }}>
              <div style={{
                width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                background: 'linear-gradient(135deg, var(--brand-blue), var(--brand-purple))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(37, 99, 235, 0.3)',
              }}>
                <BookOpen size={18} color="white" />
              </div>
              <span style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--text)', whiteSpace: 'nowrap' }}>
                ABC<span style={{ color: 'var(--brand-blue)' }}> English</span>
              </span>
            </div>
          )}
          <button
            onClick={onToggle}
            aria-label={open ? 'Thu gọn menu' : 'Mở rộng menu'}
            aria-expanded={open}
            title={open ? 'Thu gọn' : 'Mở rộng'}
            style={{
              width: 32, height: 32, borderRadius: 8, border: '1px solid var(--border)',
              background: 'var(--bg-soft)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--brand-blue)', flexShrink: 0,
            }}
          >
            {open ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
          </button>
        </div>

        {/* Quick Search Command Palette Trigger */}
        <div style={{ padding: '0 8px 6px' }}>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }))}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: open ? 'space-between' : 'center',
              padding: open ? '8px 12px' : '10px',
              borderRadius: 10,
              border: '1px solid var(--border)',
              background: 'var(--bg-soft)',
              color: 'var(--text-muted)',
              fontSize: '0.82rem',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
            title="Tìm kiếm nhanh (Ctrl+K)"
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Search size={16} color="var(--brand-blue)" />
              {open && <span>Tìm kiếm...</span>}
            </span>
            {open && (
              <kbd style={{
                fontSize: '0.68rem', padding: '2px 5px', borderRadius: 4,
                background: 'var(--card-bg)', border: '1px solid var(--border)',
                fontWeight: 700,
              }}>
                Ctrl+K
              </kbd>
            )}
          </button>
        </div>

        {/* Nav items */}
        <nav aria-label="Điều hướng chính" style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: '12px 8px' }}>
          {visibleItems.map((item, i) => {
            if (item.divider) {
              return open ? (
                <div key={`div-${i}`} aria-hidden="true" style={{
                  padding: '14px 10px 6px',
                  fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)',
                  textTransform: 'uppercase', whiteSpace: 'nowrap', letterSpacing: '0.5px',
                }}>
                  {item.label}
                </div>
              ) : (
                <div key={`div-${i}`} aria-hidden="true" style={{ margin: '10px 0', borderTop: '1px solid var(--border)' }} />
              );
            }

            const active = location.pathname === item.to;
            return (
              <Link key={item.to} to={item.to} style={{ textDecoration: 'none' }} aria-current={active ? 'page' : undefined}>
                <div style={{
                  display: 'flex', alignItems: 'center',
                  gap: open ? 12 : 0,
                  justifyContent: open ? 'flex-start' : 'center',
                  padding: open ? '10px 14px' : '10px',
                  borderRadius: 12, marginBottom: 3,
                  background: active ? 'var(--brand-blue-light)' : 'transparent',
                  color: active ? 'var(--brand-blue)' : 'var(--text-secondary)',
                  fontWeight: active ? 700 : 500,
                  fontSize: '0.92rem',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  transition: 'background-color 0.15s ease, color 0.15s ease',
                }}
                  title={!open ? item.label : undefined}
                >
                  <span style={{ flexShrink: 0, color: active ? 'var(--brand-blue)' : 'var(--text-muted)' }}>{item.icon}</span>
                  {open && <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</span>}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* User footer & Theme toggle */}
        <div style={{
          padding: open ? '14px 12px' : '12px 8px',
          borderTop: '1px solid var(--border)',
          flexShrink: 0,
          background: 'var(--card-bg)',
        }}>
          {user ? (
            <>
              <div style={{
                display: 'flex', alignItems: 'center',
                gap: open ? 10 : 0,
                justifyContent: open ? 'flex-start' : 'center',
                marginBottom: 10,
              }}>
                <div style={{
                  width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                  background: 'var(--brand-blue-light)', border: '1px solid var(--brand-blue-border)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 800, fontSize: '0.9rem', color: 'var(--brand-blue)',
                }} aria-hidden="true">
                  {(user.username || 'U')[0].toUpperCase()}
                </div>
                {open && (
                  <div style={{ overflow: 'hidden', flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {user.fullName || user.username}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{user.role} · {user.level || 'B1'}</div>
                  </div>
                )}
              </div>

              {/* Action Buttons: Theme Toggle & Logout */}
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  onClick={toggleTheme}
                  title={isDark ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
                  aria-label="Đổi giao diện sáng/tối"
                  style={{
                    flex: open ? '0 0 38px' : '1',
                    height: 38,
                    borderRadius: 10,
                    border: '1px solid var(--border)',
                    background: 'var(--bg-soft)',
                    color: isDark ? 'var(--brand-amber)' : 'var(--brand-blue)',
                    cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {isDark ? <Sun size={17} /> : <Moon size={17} />}
                </button>
                {open && (
                  <button
                    type="button"
                    onClick={handleLogout}
                    title="Đăng xuất"
                    aria-label="Đăng xuất"
                    style={{
                      flex: 1,
                      display: 'flex', alignItems: 'center', gap: 8,
                      justifyContent: 'center',
                      padding: '8px 12px',
                      borderRadius: 10,
                      border: '1px solid var(--border)',
                      background: 'var(--bg-soft)',
                      color: 'var(--text-secondary)',
                      fontWeight: 600, fontSize: '0.84rem',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <LogOut size={16} />
                    <span>Đăng xuất</span>
                  </button>
                )}
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button
                type="button"
                onClick={toggleTheme}
                title={isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
                style={{
                  width: '100%', height: 36,
                  borderRadius: 10, border: '1px solid var(--border)',
                  background: 'var(--bg-soft)',
                  color: isDark ? 'var(--brand-amber)' : 'var(--brand-blue)',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                {isDark ? <Sun size={16} /> : <Moon size={16} />}
              </button>
              <Link to="/login" style={{ textDecoration: 'none' }}>
                <button
                  className="clay-btn clay-btn-primary"
                  style={{
                    width: '100%', padding: '9px 12px',
                    borderRadius: 10, fontWeight: 700, fontSize: '0.85rem',
                  }}
                >
                  {open ? 'Đăng nhập' : '→'}
                </button>
              </Link>
            </div>
          )}
        </div>
      </aside>

      {/* Floating Action Button (Mobile Voice / AI Tutor) */}
      <Link to="/agent" className="mobile-fab" aria-label="Hỏi gia sư AI Tutor">
        <Bot size={24} />
      </Link>

      {/* Bottom Thumb Navigation for Mobile */}
      <nav className="bottom-nav" aria-label="Điều hướng nhanh mobile">
        {BOTTOM_NAV_ITEMS.map((item) => {
          const active = location.pathname === item.to;
          return (
            <Link key={item.to} to={item.to} className={active ? 'active' : ''} aria-current={active ? 'page' : undefined}>
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
