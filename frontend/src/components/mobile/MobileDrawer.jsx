import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  X, BookOpen, Dumbbell, Bot, BarChart2, Map,
  LayoutDashboard, Users, Shield, MessageCircle,
  Sparkles, Trophy, Mic, Headphones,
  Target, Award, Calendar, GraduationCap,
  LogOut, Sun, Moon, Brain, ChevronRight
} from 'lucide-react';

export default function MobileDrawer({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const role = user?.role || 'STUDENT';

  if (!isOpen) return null;

  const handleLogout = () => {
    onClose();
    logout();
    navigate('/');
  };

  const navGroups = [
    {
      title: 'Học tập & Tiến độ',
      items: [
        { to: '/dashboard', icon: <LayoutDashboard size={18} />, label: 'Học tiếp' },
        { to: '/recommendations', icon: <Brain size={18} />, label: 'Cá nhân hóa AI (Hub)' },
        { to: '/learning-path', icon: <Map size={18} />, label: 'Lộ trình học' },
        { to: '/daily-challenge', icon: <Calendar size={18} />, label: 'Thử thách hàng ngày' },
        { to: '/vocabulary', icon: <BookOpen size={18} />, label: 'Kho từ vựng' },
        { to: '/flashcards', icon: <Sparkles size={18} />, label: 'Flashcards (SRS)' },
        { to: '/analytics', icon: <BarChart2 size={18} />, label: 'Phân tích tiến độ' },
      ],
    },
    {
      title: 'Luyện 4 Kỹ năng',
      items: [
        { to: '/speaking', icon: <Mic size={18} />, label: 'Luyện nói AI (Speaking)' },
        { to: '/listening', icon: <Headphones size={18} />, label: 'Luyện nghe (Listening)' },
        { to: '/ai-exercises', icon: <Sparkles size={18} />, label: 'Luyện tập AI' },
        { to: '/exercises', icon: <Dumbbell size={18} />, label: 'Kho bài tập' },
        { to: '/stories', icon: <BookOpen size={18} />, label: 'Story Mode' },
      ],
    },
    {
      title: 'Đánh giá & Thành tựu',
      items: [
        { to: '/placement-test', icon: <Target size={18} />, label: 'Kiểm tra đầu vào (CAT)' },
        { to: '/complete-test', icon: <Award size={18} />, label: 'Hệ thống thi chuẩn' },
        { to: '/courses', icon: <BookOpen size={18} />, label: 'Tất cả khóa học' },
        { to: '/gamification', icon: <Trophy size={18} />, label: 'Thành tựu & Xếp hạng' },
        { to: '/certificates', icon: <Award size={18} />, label: 'Chứng chỉ tốt nghiệp' },
      ],
    },
    {
      title: 'Cộng đồng & Trợ lý',
      items: [
        { to: '/agent', icon: <Bot size={18} />, label: 'Gia sư AI Tutor' },
        { to: '/forum', icon: <MessageCircle size={18} />, label: 'Diễn đàn trao đổi' },
      ],
    },
  ];

  if (role === 'TEACHER' || role === 'ADMIN') {
    navGroups.push({
      title: 'Giáo viên',
      items: [
        { to: '/teacher', icon: <GraduationCap size={18} />, label: 'Tạo nội dung' },
        { to: '/lesson-create', icon: <BookOpen size={18} />, label: 'Tạo bài học' },
      ],
    });
  }

  if (role === 'ADMIN') {
    navGroups.push({
      title: 'Quản trị hệ thống',
      items: [
        { to: '/admin', icon: <Shield size={18} />, label: 'Admin Dashboard' },
        { to: '/admin/users', icon: <Users size={18} />, label: 'Quản lý Users' },
      ],
    });
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 500 }}>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.6)',
          backdropFilter: 'blur(4px)',
          WebkitBackdropFilter: 'blur(4px)',
          animation: 'fadeIn 0.2s ease',
        }}
      />

      {/* Drawer Container */}
      <aside
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          bottom: 0,
          width: '82%',
          maxWidth: 320,
          background: 'var(--card-bg)',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: 'var(--shadow-lg)',
          animation: 'slideInLeft 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
          overflowY: 'auto',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {/* Drawer Header with User Card */}
        <div style={{
          padding: '20px 16px 16px',
          borderBottom: '1px solid var(--border)',
          background: 'var(--bg-soft)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  background: 'var(--brand-blue)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <BookOpen size={15} />
              </div>
              <span style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--text)' }}>
                ABC English
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng menu"
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                border: '1px solid var(--border)',
                background: 'var(--card-bg)',
                color: 'var(--text-secondary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={18} />
            </button>
          </div>

          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--brand-blue), var(--brand-purple))',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 900,
                  fontSize: '1.1rem',
                  flexShrink: 0,
                  boxShadow: '0 2px 8px rgba(37, 99, 235, 0.3)',
                }}
              >
                {(user.username || 'U')[0].toUpperCase()}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 800, color: 'var(--text)', fontSize: '0.95rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user.fullName || user.username}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Trình độ: <b style={{ color: 'var(--brand-blue)' }}>{user.level || 'B1'}</b> · {user.totalPoints || 0} pts
                </div>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to="/login" onClick={onClose} style={{ flex: 1, textDecoration: 'none' }}>
                <button className="clay-btn" style={{ width: '100%', padding: '8px 12px', fontSize: '0.84rem' }}>
                  Đăng nhập
                </button>
              </Link>
              <Link to="/register" onClick={onClose} style={{ flex: 1, textDecoration: 'none' }}>
                <button className="clay-btn clay-btn-primary" style={{ width: '100%', padding: '8px 12px', fontSize: '0.84rem' }}>
                  Đăng ký
                </button>
              </Link>
            </div>
          )}
        </div>

        {/* Navigation Item Groups */}
        <div style={{ flex: 1, padding: '12px 10px', overflowY: 'auto' }}>
          {navGroups.map((group, gIdx) => (
            <div key={gIdx} style={{ marginBottom: 16 }}>
              <div
                style={{
                  padding: '8px 10px 4px',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.6px',
                }}
              >
                {group.title}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {group.items.map((item) => {
                  const active = location.pathname === item.to;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={onClose}
                      style={{ textDecoration: 'none' }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '10px 12px',
                          borderRadius: 10,
                          background: active ? 'var(--brand-blue-light)' : 'transparent',
                          color: active ? 'var(--brand-blue)' : 'var(--text-secondary)',
                          fontWeight: active ? 700 : 500,
                          fontSize: '0.88rem',
                          transition: 'background-color 0.15s ease',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span style={{ color: active ? 'var(--brand-blue)' : 'var(--text-muted)' }}>
                            {item.icon}
                          </span>
                          <span>{item.label}</span>
                        </div>
                        <ChevronRight size={14} style={{ opacity: active ? 1 : 0.4 }} />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Drawer Footer Actions */}
        <div
          style={{
            padding: 14,
            borderTop: '1px solid var(--border)',
            background: 'var(--bg-soft)',
            display: 'flex',
            gap: 8,
          }}
        >
          <button
            type="button"
            onClick={toggleTheme}
            style={{
              flex: 1,
              height: 40,
              borderRadius: 10,
              border: '1px solid var(--border)',
              background: 'var(--card-bg)',
              color: 'var(--text)',
              fontSize: '0.84rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              cursor: 'pointer',
            }}
          >
            {isDark ? <Sun size={16} color="var(--brand-amber)" /> : <Moon size={16} color="var(--brand-blue)" />}
            <span>{isDark ? 'Giao diện sáng' : 'Giao diện tối'}</span>
          </button>

          {user && (
            <button
              type="button"
              onClick={handleLogout}
              style={{
                height: 40,
                padding: '0 14px',
                borderRadius: 10,
                border: '1px solid var(--border)',
                background: 'var(--card-bg)',
                color: 'var(--brand-rose)',
                fontSize: '0.84rem',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                cursor: 'pointer',
              }}
            >
              <LogOut size={16} />
              <span>Thoát</span>
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
