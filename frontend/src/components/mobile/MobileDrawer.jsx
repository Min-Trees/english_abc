import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  X, BookOpen, LogOut, Sun, Moon, ChevronDown,
} from '../icons';
import { getNavGroups, resolveActivePath, findActiveGroupId } from '../../navigation';

export default function MobileDrawer({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const role = user?.role || 'STUDENT';

  const navGroups = getNavGroups(role);
  const activeItem = resolveActivePath(location.pathname, navGroups.flatMap((g) => g.items || []));

  // Accordion: nhóm đang bung. Mặc định mở nhóm chứa route hiện tại.
  const [openGroups, setOpenGroups] = useState({});

  // Đổi route -> tự mở nhóm tương ứng (giữ các nhóm người dùng đã mở)
  useEffect(() => {
    const activeId = findActiveGroupId(location.pathname, navGroups);
    if (!activeId) return;
    setOpenGroups((prev) => (prev[activeId] ? prev : { ...prev, [activeId]: true }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  // Mỗi lần mở drawer -> đảm bảo nhóm active đang bung
  useEffect(() => {
    if (!isOpen) return;
    const activeId = findActiveGroupId(location.pathname, navGroups);
    if (activeId) setOpenGroups({ [activeId]: true });
    else setOpenGroups({ study: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Early return phải đứng SAU tất cả hook để không vi phạm Rules of Hooks
  if (!isOpen) return null;

  const handleLogout = () => {
    onClose();
    logout();
    navigate('/');
  };

  const toggleGroup = (id) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Render 1 link lá
  const renderItem = (item) => {
    const Icon = item.icon;
    const active = activeItem === item;
    return (
      <Link
        key={item.to}
        to={item.to}
        onClick={onClose}
        style={{ textDecoration: 'none' }}
        aria-current={active ? 'page' : undefined}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '10px 12px 10px 6px',
            borderRadius: 10,
            background: active ? 'var(--brand-blue-light)' : 'transparent',
            color: active ? 'var(--brand-blue)' : 'var(--text-secondary)',
            fontWeight: active ? 700 : 500,
            fontSize: '0.9rem',
            position: 'relative',
            transition: 'background-color 0.15s ease',
          }}
        >
          {active && (
            <span
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: 0,
                top: '50%',
                transform: 'translateY(-50%)',
                width: 3,
                height: 18,
                borderRadius: 3,
                background: 'var(--brand-blue)',
              }}
            />
          )}
          <span style={{ display: 'flex', color: active ? 'var(--brand-blue)' : 'var(--text-muted)' }}>
            <Icon size={18} />
          </span>
          <span style={{ flex: 1 }}>{item.label}</span>
        </div>
      </Link>
    );
  };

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

      {/* Drawer */}
      <aside
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          bottom: 0,
          width: '84%',
          maxWidth: 330,
          background: 'var(--card-bg)',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: 'var(--shadow-lg)',
          animation: 'slideInLeft 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
          overflow: 'hidden',
        }}
      >
        {/* Header + user card */}
        <div
          style={{
            padding: '18px 16px 14px',
            borderBottom: '1px solid var(--border)',
            background: 'var(--bg-soft)',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <Link
              to="/dashboard"
              onClick={onClose}
              style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}
            >
              <div
                style={{
                  width: 28, height: 28, borderRadius: 8,
                  background: 'linear-gradient(135deg, var(--brand-blue), var(--brand-purple))',
                  color: 'white',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                <BookOpen size={15} />
              </div>
              <span style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--text)' }}>
                ABC English
              </span>
            </Link>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng menu"
              style={{
                width: 32, height: 32, borderRadius: 8,
                border: '1px solid var(--border)',
                background: 'var(--card-bg)',
                color: 'var(--text-secondary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={18} />
            </button>
          </div>

          {user ? (
            <Link
              to="/profile"
              onClick={onClose}
              style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}
            >
              <div
                style={{
                  width: 44, height: 44, borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--brand-blue), var(--brand-purple))',
                  color: 'white',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 900, fontSize: '1.1rem', flexShrink: 0,
                  boxShadow: '0 2px 8px rgba(37, 99, 235, 0.3)',
                }}
              >
                {(user.username || 'U')[0].toUpperCase()}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontWeight: 800, color: 'var(--text)', fontSize: '0.95rem',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}
                >
                  {user.fullName || user.username}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Trình độ: <b style={{ color: 'var(--brand-blue)' }}>{user.level || 'B1'}</b> · {user.totalPoints || 0} XP
                </div>
              </div>
            </Link>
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

        {/* Navigation groups (accordion) */}
        <div style={{ flex: 1, padding: '8px 10px 16px', overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}>
          {navGroups.map((group) => {
            const GroupIcon = group.icon;
            const hasActiveChild = group.items.includes(activeItem);
            const expanded = !!openGroups[group.id];

            // Nhóm phẳng: hiện tiêu đề + các mục
            if (!group.collapsible) {
              return (
                <div key={group.id} style={{ marginBottom: 10 }}>
                  <div
                    aria-hidden="true"
                    style={{
                      padding: '8px 10px 4px',
                      fontSize: '0.7rem',
                      fontWeight: 800,
                      color: 'var(--text-muted)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.6px',
                    }}
                  >
                    {group.label}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {group.items.map(renderItem)}
                  </div>
                </div>
              );
            }

            // Nhóm accordion: header bấm được + mục con khi mở
            return (
              <div key={group.id} style={{ marginBottom: 4 }}>
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  aria-expanded={expanded}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '11px 12px',
                    borderRadius: 10,
                    border: 'none',
                    background: hasActiveChild && !expanded ? 'var(--bg-soft)' : 'transparent',
                    color: hasActiveChild ? 'var(--brand-blue)' : 'var(--text-secondary)',
                    fontWeight: hasActiveChild ? 700 : 600,
                    fontSize: '0.92rem',
                    fontFamily: 'inherit',
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'background-color 0.15s ease, color 0.15s ease',
                    WebkitTapHighlightColor: 'transparent',
                  }}
                >
                  <span
                    style={{
                      display: 'flex',
                      color: hasActiveChild ? 'var(--brand-blue)' : 'var(--text-muted)',
                      flexShrink: 0,
                    }}
                  >
                    <GroupIcon size={18} />
                  </span>
                  <span style={{ flex: 1 }}>{group.label}</span>
                  <span
                    style={{
                      display: 'flex',
                      color: 'var(--text-muted)',
                      flexShrink: 0,
                      transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  >
                    <ChevronDown size={16} />
                  </span>
                </button>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateRows: expanded ? '1fr' : '0fr',
                    transition: 'grid-template-rows 0.24s cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  <div
                    style={{ overflow: 'hidden', minHeight: 0 }}
                    aria-hidden={!expanded}
                    {...(!expanded ? { inert: '' } : {})}
                  >
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 2,
                        marginLeft: 12,
                        paddingLeft: 10,
                        borderLeft: '1px solid var(--border)',
                        paddingTop: expanded ? 4 : 0,
                        paddingBottom: expanded ? 6 : 0,
                      }}
                    >
                      {group.items.map(renderItem)}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: 14,
            borderTop: '1px solid var(--border)',
            background: 'var(--bg-soft)',
            display: 'flex',
            gap: 8,
            flexShrink: 0,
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
