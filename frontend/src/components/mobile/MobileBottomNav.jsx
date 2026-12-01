import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Compass, BookOpen, Flame, Menu } from 'lucide-react';

/**
 * Native-style Mobile Bottom Navigation Bar (Visible on <= 768px).
 * Gives users 1-thumb fast access to core learning hubs.
 */
export default function MobileBottomNav({ onOpenDrawer }) {
  const location = useLocation();

  const navItems = [
    { to: '/dashboard', label: 'Trang chủ', icon: Home },
    { to: '/recommendations', label: 'Lộ trình AI', icon: Compass },
    { to: '/courses', label: 'Khóa học', icon: BookOpen },
    { to: '/daily-challenge', label: 'Thử thách', icon: Flame },
  ];

  return (
    <nav className="mobile-bottom-nav" aria-label="Điều hướng chính dưới màn hình">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = location.pathname === item.to;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={`bottom-nav-item ${isActive ? 'active' : ''}`}
            aria-current={isActive ? 'page' : undefined}
          >
            <div className="bottom-nav-icon-wrap">
              <Icon size={20} />
            </div>
            <span className="bottom-nav-label">{item.label}</span>
          </NavLink>
        );
      })}

      {/* 5th Button: Open Full Drawer Menu */}
      <button
        type="button"
        onClick={onOpenDrawer}
        className="bottom-nav-item bottom-nav-menu-btn"
        aria-label="Mở tất cả chức năng"
      >
        <div className="bottom-nav-icon-wrap">
          <Menu size={20} />
        </div>
        <span className="bottom-nav-label">Menu</span>
      </button>
    </nav>
  );
}
