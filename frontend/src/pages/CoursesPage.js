import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { courseAPI } from '../api/api';
import { BookOpen, Users, Star, ChevronRight, Search, Flame } from '../components/icons';
import { IconAlertTriangle, IconBook2, IconBooks, IconHourglass, IconInbox, IconPlant, IconRefresh, IconRocket, IconSchool, IconSeedling, IconStar, IconTree } from '@tabler/icons-react';

const LEVELS = ['ALL', 'A1', 'A2', 'B1', 'B2', 'C1'];
const LEVEL_COLORS = { A1: '#2563eb', A2: '#3b82f6', B1: '#60a5fa', B2: '#1d4ed8', C1: '#1e40af' };
const LEVEL_EMOJIS = { A1: <IconSeedling size={18} />, A2: <IconPlant size={18} />, B1: <IconTree size={18} />, B2: <IconRocket size={18} />, C1: <IconStar size={18} /> };

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [selectedLevel, setSelectedLevel] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.resolve()
      .then(() => courseAPI.getAll())
      .then(r => {
        const data = Array.isArray(r?.data) ? r.data : (r?.data?.data || []);
        setCourses(data);
        setFiltered(data);
      }).catch(err => {
        console.error('Failed to load courses:', err);
        setError('Không thể tải danh sách khóa học. Vui lòng kiểm tra kết nối máy chủ rồi thử lại.');
      }).finally(() => setLoading(false));

    // Khóa học nổi bật
    // Lưu ý: getFeatured() có thể trả về undefined nếu API lỗi/mock thiếu,
    // nên phải chuẩn hoá trước khi gọi .then() để tránh TypeError.
    Promise.resolve()
      .then(() => courseAPI.getFeatured())
      .then(r => {
        const data = Array.isArray(r?.data) ? r.data : (r?.data?.data || []);
        setFeatured(data);
      })
      .catch(() => setFeatured([]));
  }, []);

  /**
   * Lọc theo trình độ — dùng API server-side `/courses/level/{level}`,
   * fallback về lọc client-side nếu API lỗi.
   */
  const filterByLevel = async (level) => {
    setSelectedLevel(level);
    if (level === 'ALL') {
      setFiltered(courses);
      return;
    }
    try {
      const res = await courseAPI.getByLevel(level);
      const data = Array.isArray(res.data) ? res.data : (res.data?.data || []);
      setFiltered(data);
    } catch (err) {
      console.warn('Level filter API failed, fallback to client-side:', err);
      setFiltered(courses.filter(c => c.level === level));
    }
  };

  const visibleCourses = search.trim()
    ? filtered.filter(c =>
      (c.title || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.description || '').toLowerCase().includes(search.toLowerCase()))
    : filtered;

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ marginBottom: 36 }}>
        <h1 style={{ fontWeight: 900, fontSize: '2rem', color: '#1a202c', marginBottom: 8 }}>
          <><IconBooks size={16} /> Khóa học tiếng Anh</>
        </h1>
        <p style={{ color: '#718096', fontWeight: 600 }}>Chọn cấp độ phù hợp và bắt đầu học ngay hôm nay</p>
      </div>

      {/* Search */}
      <div style={{ marginBottom: 20, position: 'relative', maxWidth: 480 }}>
        <Search
          size={17}
          color="#94a3b8"
          style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}
        />
        <input
          className="clay-input"
          placeholder="Tìm khóa học theo tên hoặc mô tả..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ padding: '11px 16px 11px 40px' }}
        />
      </div>

      {/* Level filter */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 32, flexWrap: 'wrap' }}>
        {LEVELS.map(level => (
          <button
            key={level}
            onClick={() => filterByLevel(level)}
            className="clay-btn"
            style={{
              background: selectedLevel === level
                ? (level === 'ALL' ? '#2563eb' : `#2563eb`)
                : 'white',
              color: selectedLevel === level ? (level === 'ALL' ? 'white' : '#1a202c') : '#4a5568',
              padding: '8px 20px', fontSize: '0.9rem',
            }}
          >
            {level !== 'ALL' && LEVEL_EMOJIS[level]} {level}
          </button>
        ))}
      </div>

      {/* Featured courses */}
      {!search.trim() && selectedLevel === 'ALL' && featured.length > 0 && (
        <div style={{ marginBottom: 36 }}>
          <h2 style={{
            fontWeight: 900, fontSize: '1.25rem', color: '#1a202c',
            marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <Flame size={20} color="#dc2626" /> Khóa học nổi bật
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
            {featured.slice(0, 3).map(course => (
              <Link key={course.id} to={`/courses/${course.id}`} style={{ textDecoration: 'none' }}>
                <div className="clay-card" style={{ padding: 0, overflow: 'hidden', cursor: 'pointer', border: '2px solid #dbeafe' }}>
                  <div style={{
                    padding: '18px 22px', background: 'linear-gradient(135deg, #2563eb, #3b82f6)',
                    color: '#fff',
                  }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 900, letterSpacing: 1, opacity: 0.9, marginBottom: 4 }}>
                      NỔI BẬT
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '1.02rem' }}>{course.title}</div>
                  </div>
                  <div style={{ padding: 18 }}>
                    <p style={{
                      fontSize: '0.83rem', color: '#718096', fontWeight: 600,
                      lineHeight: 1.6, marginBottom: 12,
                      display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
                    }}>
                      {course.description}
                    </p>
                    <div style={{ display: 'flex', gap: 14, fontSize: '0.8rem', fontWeight: 700, color: '#4a5568' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <BookOpen size={13} /> {course.totalLessons} bài
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#2563eb' }}>
                        <Star size={13} fill="#2563eb" /> {course.rating}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#718096', fontWeight: 700 }}>
          <><IconHourglass size={16} /> Đang tải...</>
        </div>
      ) : error ? (
        <div className="clay-card" style={{ padding: 48, textAlign: 'center' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: 12 }}><IconAlertTriangle size={16} /></div>
          <p style={{ color: '#4a5568', fontWeight: 700, marginBottom: 16 }}>{error}</p>
          <button className="clay-btn clay-btn-primary" onClick={() => window.location.reload()}>
            <><IconRefresh size={16} /> Thử lại</>
          </button>
        </div>
      ) : visibleCourses.length === 0 ? (
        <div className="clay-card" style={{ padding: 48, textAlign: 'center' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: 12 }}><IconInbox size={16} /></div>
          <p style={{ color: '#4a5568', fontWeight: 700, marginBottom: 6 }}>
            {search.trim()
              ? 'Không tìm thấy khóa học phù hợp'
              : (selectedLevel === 'ALL' ? 'Chưa có khóa học nào' : `Chưa có khóa học ở trình độ ${selectedLevel}`)}
          </p>
          <p style={{ color: '#718096', fontSize: '0.9rem' }}>
            {search.trim()
              ? 'Thử từ khóa khác hoặc xóa ô tìm kiếm.'
              : 'Hãy thử chọn trình độ khác hoặc quay lại sau.'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 24 }}>
          {visibleCourses.map(course => (
            <Link key={course.id} to={`/courses/${course.id}`} style={{ textDecoration: 'none' }}>
            <div className="clay-card" style={{ padding: 0, overflow: 'hidden', cursor: 'pointer' }}>
              {/* Course header */}
              <div style={{
                height: 140, padding: 24,
                background: `#2563eb`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '4rem',
              }}>
                {LEVEL_EMOJIS[course.level] || <IconBook2 size={16} />}
              </div>

              <div style={{ padding: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <span style={{
                    background: `${LEVEL_COLORS[course.level] || '#2563EB'}22`,
                    color: LEVEL_COLORS[course.level] || '#2563EB',
                    fontWeight: 800, fontSize: '0.75rem', padding: '3px 10px', borderRadius: 8,
                    border: `2px solid ${LEVEL_COLORS[course.level] || '#2563EB'}44`,
                  }}>
                    {course.level}
                  </span>
                </div>

                <h3 style={{ fontWeight: 800, fontSize: '1.05rem', color: '#1a202c', marginBottom: 8 }}>
                  {course.title}
                </h3>

                <p style={{ fontSize: '0.85rem', color: '#718096', fontWeight: 600, lineHeight: 1.6, marginBottom: 16 }}>
                  {course.description}
                </p>

                <div style={{ fontSize: '0.8rem', color: '#718096', fontWeight: 700, marginBottom: 16 }}>
                  <IconSchool size={16} /> {course.instructor}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, fontSize: '0.85rem', fontWeight: 700 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#4a5568' }}>
                    <BookOpen size={14} /> {course.totalLessons} bài học
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#4a5568' }}>
                    <Users size={14} /> {(course.enrolledCount || 0).toLocaleString()}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#2563eb' }}>
                    <Star size={14} fill="#2563eb" /> {course.rating}
                  </span>
                </div>

                <button className="clay-btn clay-btn-primary" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  Đăng ký học <ChevronRight size={16} />
                </button>
              </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
