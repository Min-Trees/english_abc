import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import {
  Search, BookOpen, Flame, Award,
  Sparkles, Zap, Moon, Sun, ArrowRight,
  Brain, Home, FileText, X
} from 'lucide-react';

export default function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const inputRef = useRef(null);

  const ACTIONS = [
    { id: 'dashboard', title: 'Trang chủ (Dashboard)', category: 'Điều hướng', icon: Home, route: '/dashboard' },
    { id: 'recommendations', title: 'Lộ trình Cá nhân hóa (AI Hub)', category: 'Học tập AI', icon: Brain, route: '/recommendations' },
    { id: 'placement', title: 'Kiểm tra xếp lớp thích ứng (CAT)', category: 'Học tập AI', icon: Award, route: '/placement-test' },
    { id: 'flashcards', title: 'Ôn tập Thẻ từ vựng (SRS SM-2)', category: 'Từ vựng', icon: Zap, route: '/flashcards' },
    { id: 'courses', title: 'Khám phá tất cả Khóa học', category: 'Khóa học', icon: BookOpen, route: '/courses' },
    { id: 'daily-challenge', title: 'Thử thách hàng ngày (Daily Challenge)', category: 'Luyện tập', icon: Flame, route: '/daily-challenge' },
    { id: 'exercises', title: 'Kho Bài tập 4 Kỹ năng', category: 'Luyện tập', icon: FileText, route: '/exercises' },
    { id: 'agent', title: 'Trò chuyện cùng Gia sư AI', category: 'AI Tutor', icon: Sparkles, route: '/agent' },
    { id: 'ranking', title: 'Bảng xếp hạng Học viên', category: 'Cộng đồng', icon: Award, route: '/ranking' },
    {
      id: 'theme',
      title: isDark ? 'Chuyển sang Giao diện Sáng (Light Mode)' : 'Chuyển sang Giao diện Tối (Dark Mode)',
      category: 'Giao diện',
      icon: isDark ? Sun : Moon,
      action: () => toggleTheme(),
    },
  ];

  // Listen for Ctrl+K or Cmd+K
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const filtered = ACTIONS.filter((item) =>
    item.title.toLowerCase().includes(query.toLowerCase()) ||
    item.category.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = (item) => {
    setIsOpen(false);
    if (item.action) {
      item.action();
    } else if (item.route) {
      navigate(item.route);
    }
  };

  const handleInputKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (filtered.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + (filtered.length || 1)) % (filtered.length || 1));
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      e.preventDefault();
      handleSelect(filtered[selectedIndex]);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        padding: '16vh 16px 20px',
        animation: 'fadeIn 0.15s ease',
      }}
      onClick={() => setIsOpen(false)}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 580,
          background: 'var(--card-bg)',
          borderRadius: 20,
          border: '1px solid var(--border)',
          boxShadow: '0 20px 48px rgba(0, 0, 0, 0.28)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          maxHeight: '70vh',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Bar Input */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '14px 18px',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <Search size={19} color="var(--brand-blue)" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Tìm chức năng, khóa học, bài học... (Ctrl+K)"
            style={{
              flex: 1,
              border: 'none',
              background: 'transparent',
              fontSize: '0.96rem',
              fontWeight: 600,
              color: 'var(--text)',
              outline: 'none',
            }}
          />
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 4,
            }}
            aria-label="Đóng"
          >
            <X size={18} />
          </button>
        </div>

        {/* Action List */}
        <div
          style={{
            overflowY: 'auto',
            padding: '8px',
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          {filtered.length === 0 ? (
            <div style={{ padding: '28px 16px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Không tìm thấy kết quả phù hợp với "{query}"
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === selectedIndex;

              return (
                <div
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '10px 14px',
                    borderRadius: 12,
                    background: isSelected ? 'var(--brand-blue-light)' : 'transparent',
                    color: isSelected ? 'var(--brand-blue)' : 'var(--text)',
                    cursor: 'pointer',
                    transition: 'all 0.1s ease',
                  }}
                >
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 9,
                      background: isSelected ? 'var(--brand-blue)' : 'var(--bg-soft)',
                      color: isSelected ? '#ffffff' : 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={16} />
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', lineHeight: 1.3 }}>
                      {item.title}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: isSelected ? 'var(--brand-blue)' : 'var(--text-muted)', fontWeight: 600 }}>
                      {item.category}
                    </div>
                  </div>

                  {isSelected && <ArrowRight size={15} color="var(--brand-blue)" />}
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts hint */}
        <div
          style={{
            padding: '10px 16px',
            borderTop: '1px solid var(--border)',
            background: 'var(--bg-soft)',
            fontSize: '0.74rem',
            color: 'var(--text-muted)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span>Dùng <b>↑</b> <b>↓</b> để chọn, <b>Enter</b> để điều hướng</span>
          <span><b>ESC</b> để thoát</span>
        </div>
      </div>
    </div>
  );
}
