import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Menu } from '../icons';
import { BOTTOM_NAV_ITEMS, resolveActivePath } from '../../navigation';

/**
 * Native-style Mobile Bottom Navigation Bar (visible on <= 768px).
 * 4 lối vào chính + nút Menu mở full drawer.
 * Danh sách lấy từ `src/navigation.js` để không lệch với sidebar.
 */
export default function MobileBottomNav({ onOpenDrawer }) {
  const location = useLocation();
  const activeItem = resolveActivePath(location.pathname, BOTTOM_NAV_ITEMS);

  return (
    <nav className="mobile-bottom-nav" aria-label="Điều hướng chính dưới màn hình">
      {BOTTOM_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activeItem === item;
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

      {/* Nút thứ 5: mở toàn bộ chức năng */}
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
