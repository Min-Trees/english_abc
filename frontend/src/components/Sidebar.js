import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  BookOpen, Bot, ChevronLeft, ChevronRight, ChevronDown,
  Search, Sun, Moon, LogOut,
} from './icons';
import { IconArrowRight } from '@tabler/icons-react';
import {
  getNavGroups, findActiveGroupId, resolveActivePath,
} from '../navigation';

const SIDEBAR_WIDTH = 268;
const SIDEBAR_COLLAPSED = 76;

export default function Sidebar({ open, onToggle }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const role = user?.role || 'STUDENT';

  const groups = useMemo(() => getNavGroups(role), [role]);

  // Chỉ một mục được active (khớp path dài nhất) -> tránh /admin + /admin/users cùng sáng
  const activeItem = useMemo(
    () => resolveActivePath(location.pathname, groups.flatMap((g) => g.items || [])),
    [location.pathname, groups]
  );

  // Nhóm nào đang mở (accordion). Mặc định mở nhóm chứa route hiện tại.
  const [openGroups, setOpenGroups] = useState(() => {
    const activeId = findActiveGroupId(location.pathname, groups);
    return activeId ? { [activeId]: true } : {};
  });

  // Khi đổi route: luôn mở nhóm tương ứng, đóng các nhóm khác cho gọn.
  useEffect(() => {
    const activeId = findActiveGroupId(location.pathname, groups);
    if (!activeId) return;
    setOpenGroups((prev) => (prev[activeId] ? prev : { [activeId]: true }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const toggleGroup = (id) => {
    // Ở chế độ thu gọn: bấm vào nhóm sẽ mở rộng sidebar thay vì bung menu con
    if (!open && onToggle) {
      onToggle();
      setOpenGroups({ [id]: true });
      return;
    }
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const sidebarStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    height: '100vh',
    width: open ? SIDEBAR_WIDTH : SIDEBAR_COLLAPSED,
    background: 'var(--card-bg)',
    borderRight: '1px solid var(--border)',
    zIndex: 200,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    transition: 'width 0.25s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.25s ease, border-color 0.25s ease',
  };

  // ---------- Render 1 mục menu ----------
  const renderItem = (item, { nested = false } = {}) => {
    const Icon = item.icon;
    const active = activeItem === item;

    return (
      <Link
        key={item.to}
        to={item.to}
        style={{ textDecoration: 'none' }}
        aria-current={active ? 'page' : undefined}
        title={!open ? item.label : undefined}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: open ? (nested ? 10 : 12) : 0,
            justifyContent: open ? 'flex-start' : 'center',
            padding: open ? (nested ? '8px 12px' : '9px 12px') : '10px',
            marginLeft: open && nested ? 14 : 0,
            marginBottom: 2,
            borderRadius: 10,
            background: active ? 'var(--brand-blue-light)' : 'transparent',
            color: active ? 'var(--brand-blue)' : 'var(--text-secondary)',
            fontWeight: active ? 700 : 500,
            fontSize: nested ? '0.885rem' : '0.92rem',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            position: 'relative',
            transition: 'background-color 0.15s ease, color 0.15s ease',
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
                height: nested ? 16 : 20,
                borderRadius: 3,
                background: 'var(--brand-blue)',
              }}
            />
          )}
          <span
            style={{
              flexShrink: 0,
              display: 'flex',
              color: active ? 'var(--brand-blue)' : 'var(--text-muted)',
            }}
          >
            <Icon size={nested ? 17 : 19} />
          </span>
          {open && (
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</span>
          )}
        </div>
      </Link>
    );
  };

  // ---------- Render 1 nhóm ----------
  const renderGroup = (group) => {
    const expanded = !!openGroups[group.id];
    const hasActiveChild = group.items.includes(activeItem);

    // Nhóm phẳng (Học tập, Tài khoản): hiện trực tiếp từng mục
    if (!group.collapsible) {
      return (
        <div key={group.id} style={{ marginBottom: 6 }}>
          {open && (
            <div
              aria-hidden="true"
              style={{
                padding: '10px 12px 4px',
                fontSize: '0.68rem',
                fontWeight: 800,
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.7px',
                whiteSpace: 'nowrap',
              }}
            >
              {group.label}
            </div>
          )}
          {group.items.map((item) => renderItem(item))}
        </div>
      );
    }

    // Nhóm accordion
    const GroupIcon = group.icon;
    return (
      <div key={group.id} style={{ marginBottom: 2 }}>
        <button
          type="button"
          onClick={() => toggleGroup(group.id)}
          aria-expanded={open && expanded}
          title={!open ? group.label : undefined}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: open ? 12 : 0,
            justifyContent: open ? 'flex-start' : 'center',
            padding: open ? '9px 12px' : '10px',
            marginBottom: 2,
            borderRadius: 10,
            border: 'none',
            background: hasActiveChild && !expanded ? 'var(--bg-soft)' : 'transparent',
            color: hasActiveChild ? 'var(--brand-blue)' : 'var(--text-secondary)',
            fontWeight: hasActiveChild ? 700 : 600,
            fontSize: '0.92rem',
            fontFamily: 'inherit',
            cursor: 'pointer',
            textAlign: 'left',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            transition: 'background-color 0.15s ease, color 0.15s ease',
          }}
        >
          <span
            style={{
              flexShrink: 0,
              display: 'flex',
              color: hasActiveChild ? 'var(--brand-blue)' : 'var(--text-muted)',
            }}
          >
            <GroupIcon size={19} />
          </span>
          {open && (
            <>
              <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {group.label}
              </span>
              <span style={{ flexShrink: 0, display: 'flex', color: 'var(--text-muted)' }}>
                <ChevronDown
                  size={15}
                  style={{
                    transform: expanded ? 'rotate(0deg)' : 'rotate(-90deg)',
                    transition: 'transform 0.2s ease',
                  }}
                />
              </span>
            </>
          )}
        </button>

        {open && expanded && (
          <div style={{ marginBottom: 4 }}>
            {group.items.map((item) => renderItem(item, { nested: true }))}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <aside style={sidebarStyle} className="app-sidebar" aria-label="Thanh điều hướng chính">
        {/* Header: logo + nút thu gọn */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: open ? 'space-between' : 'center',
            padding: open ? '16px 14px' : '16px 0',
            borderBottom: '1px solid var(--border)',
            minHeight: 64,
            flexShrink: 0,
          }}
        >
          {open && (
            <Link
              to="/dashboard"
              style={{ display: 'flex', alignItems: 'center', gap: 10, overflow: 'hidden', textDecoration: 'none' }}
            >
              <div
                style={{
                  width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                  background: 'linear-gradient(135deg, var(--brand-blue), var(--brand-purple))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 2px 8px rgba(37, 99, 235, 0.3)',
                }}
              >
                <BookOpen size={18} color="white" />
              </div>
              <span style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--text)', whiteSpace: 'nowrap' }}>
                ABC<span style={{ color: 'var(--brand-blue)' }}> English</span>
              </span>
            </Link>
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

        {/* Tìm kiếm nhanh (Ctrl+K) */}
        <div style={{ padding: '10px 8px 4px', flexShrink: 0 }}>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }))}
            title="Tìm kiếm nhanh (Ctrl+K)"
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
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Search size={16} color="var(--brand-blue)" />
              {open && <span>Tìm kiếm...</span>}
            </span>
            {open && (
              <kbd
                style={{
                  fontSize: '0.68rem', padding: '2px 5px', borderRadius: 4,
                  background: 'var(--card-bg)', border: '1px solid var(--border)',
                  fontWeight: 700,
                }}
              >
                Ctrl+K
              </kbd>
            )}
          </button>
        </div>

        {/* Danh sách nhóm chức năng */}
        <nav
          aria-label="Điều hướng chính"
          style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: '8px 8px 12px' }}
        >
          {groups.map(renderGroup)}
        </nav>

        {/* Footer: user + theme + logout */}
        <div
          style={{
            padding: open ? '12px' : '12px 8px',
            borderTop: '1px solid var(--border)',
            flexShrink: 0,
            background: 'var(--card-bg)',
          }}
        >
          {user ? (
            <>
              <Link to="/profile" style={{ textDecoration: 'none' }}>
                <div
                  style={{
                    display: 'flex', alignItems: 'center',
                    gap: open ? 10 : 0,
                    justifyContent: open ? 'flex-start' : 'center',
                    marginBottom: 10,
                    padding: open ? 6 : 0,
                    borderRadius: 10,
                  }}
                  title={!open ? (user.fullName || user.username) : undefined}
                >
                  <div
                    style={{
                      width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                      background: 'var(--brand-blue-light)', border: '1px solid var(--brand-blue-border)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 800, fontSize: '0.9rem', color: 'var(--brand-blue)',
                    }}
                    aria-hidden="true"
                  >
                    {(user.username || 'U')[0].toUpperCase()}
                  </div>
                  {open && (
                    <div style={{ overflow: 'hidden', flex: 1 }}>
                      <div
                        style={{
                          fontWeight: 700, fontSize: '0.88rem', color: 'var(--text)',
                          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        }}
                      >
                        {user.fullName || user.username}
                      </div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        {user.role} · {user.level || 'B1'}
                      </div>
                    </div>
                  )}
                </div>
              </Link>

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
                aria-label="Đổi giao diện sáng/tối"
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
                  {open ? 'Đăng nhập' : <IconArrowRight size={16} />}
                </button>
              </Link>
            </div>
          )}
        </div>
      </aside>

      {/* FAB: Gia sư AI (chỉ mobile) */}
      <Link to="/agent" className="mobile-fab" aria-label="Hỏi gia sư AI">
        <Bot size={24} />
      </Link>
    </>
  );
}
