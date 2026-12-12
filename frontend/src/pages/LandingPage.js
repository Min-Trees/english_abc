import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { courseAPI } from '../api/api';
import PageHeader from '../components/ui/PageHeader';
import { IconArrowRight, IconMessage, IconNotes, IconRobot, IconStar, IconTarget } from '@tabler/icons-react';

const FEATURES = [
  { icon: <IconRobot size={18} />, title: 'AI Scoring', desc: 'Chấm điểm 4 kỹ năng với nhận xét chi tiết.' },
  { icon: <IconNotes size={18} />, title: 'Exercise Generator', desc: 'Tự động tạo bài tập theo topic và level.' },
  { icon: <IconMessage size={18} />, title: 'AI Chatbot', desc: 'Hỏi đáp 24/7 về ngữ pháp, từ vựng.' },
  { icon: <IconTarget size={18} />, title: 'Learning Guidance', desc: 'Lộ trình cá nhân hóa theo kết quả của bạn.' },
];

const STATS = [
  { number: '10,000+', label: 'Học viên' },
  { number: '500+', label: 'Bài tập' },
  { number: "4.8", label: 'Đánh giá' },
  { number: '95%', label: 'Cải thiện' },
];

const LEVEL_COLORS = { A1: '#2563eb', A2: '#3b82f6', B1: '#60a5fa', B2: '#1d4ed8', C1: '#1e40af' };

export default function LandingPage() {
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    courseAPI.getAll().then(r => setCourses((r.data || []).slice(0, 4))).catch(() => {});
  }, []);

  return (
    <div className="page-wrap">
      <PageHeader
        title="Học tiếng Anh cùng AI"
        subtitle="Chấm điểm, tạo bài tập và lộ trình cá nhân hóa — đơn giản, hiệu quả."
        action={<Link to="/register"><button type="button" className="clay-btn clay-btn-primary">Bắt đầu miễn phí</button></Link>}
      />

      <div className="grid-auto" style={{ marginBottom: 20 }}>
        {STATS.map((s, i) => (
          <div key={i} className="clay-card" style={{ padding: 16, textAlign: 'center' }}>
            <div style={{ fontWeight: 800, fontSize: '1.3rem', color: '#1d4ed8' }}>{s.number}</div>
            <div style={{ fontSize: '0.82rem', color: '#64748b' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <h2 style={{ fontWeight: 800, fontSize: '1.1rem', color: '#0f172a', margin: '20px 0 12px' }}>Tính năng nổi bật</h2>
      <div className="grid-auto">
        {FEATURES.map((f, i) => (
          <div key={i} className="clay-card" style={{ padding: 18 }}>
            <div style={{ fontSize: '1.6rem', marginBottom: 8 }}>{f.icon}</div>
            <div style={{ fontWeight: 800, marginBottom: 4, color: '#0f172a' }}>{f.title}</div>
            <div style={{ fontSize: '0.88rem', color: '#64748b', lineHeight: 1.6 }}>{f.desc}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '24px 0 12px' }}>
        <h2 style={{ fontWeight: 800, fontSize: '1.1rem', color: '#0f172a', margin: 0 }}>Khóa học nổi bật</h2>
        <Link to="/courses" style={{ color: '#2563eb', fontWeight: 700, fontSize: '0.88rem' }}><>Xem tất cả <IconArrowRight size={16} /></></Link>
      </div>
      <div className="grid-auto">
        {(courses.length > 0 ? courses : [
          { id: 1, title: 'English for Beginners', level: 'A1', instructor: 'Ms. Sarah Johnson', totalLessons: 24, enrolledCount: 1250, rating: 4.8 },
          { id: 2, title: 'Elementary English', level: 'A2', instructor: 'Mr. David Chen', totalLessons: 32, enrolledCount: 980, rating: 4.7 },
          { id: 3, title: 'Pre-Intermediate', level: 'B1', instructor: 'Ms. Emily Parker', totalLessons: 40, enrolledCount: 750, rating: 4.9 },
          { id: 4, title: 'Intermediate English', level: 'B2', instructor: 'Mr. James Wilson', totalLessons: 48, enrolledCount: 520, rating: 4.6 },
        ]).map(course => <CourseCard key={course.id} course={course} />)}
      </div>
    </div>
  );
}

function CourseCard({ course }) {
  const color = LEVEL_COLORS[course.level] || '#2563eb';
  return (
    <Link to={`/courses/${course.id}`} style={{ textDecoration: 'none' }}>
      <div className="clay-card" style={{ padding: 18 }}>
        <div style={{
          height: 90, borderRadius: 10, marginBottom: 12,
          background: '#eff6ff', border: '1px solid #dbeafe',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '2rem', fontWeight: 800, color: '#1d4ed8',
        }}>
          {course.level || 'A1'}
        </div>
        <div style={{
          display: 'inline-block', background: '#eff6ff',
          color, fontWeight: 800, fontSize: '0.72rem',
          padding: '2px 8px', borderRadius: 999, marginBottom: 6,
        }}>
          {course.level}
        </div>
        <h3 style={{ fontWeight: 800, fontSize: '0.95rem', color: '#0f172a', marginBottom: 4 }}>{course.title}</h3>
        <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: 8 }}>{course.instructor}</p>
        <div style={{ display: 'flex', gap: 12, fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>
          <span>{course.totalLessons} bài</span>
          <span>{(course.enrolledCount || 0).toLocaleString()} HV</span>
          <span><IconStar size={16} /> {course.rating}</span>
        </div>
      </div>
    </Link>
  );
}
