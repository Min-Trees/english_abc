import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { userAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';
import {
  User, Award, MessageCircle, ArrowLeft, Loader2, Mail, Shield, GraduationCap, Target
} from '../components/icons';
import { IconUser } from '@tabler/icons-react';

const ROLE_LABEL = {
  STUDENT: 'Học viên',
  TEACHER: 'Giáo viên',
  ADMIN: 'Quản trị viên',
};

const AGE_LABEL = {
  KID: 'Trẻ em',
  TEEN: 'Thanh niên',
  ADULT: 'Người lớn',
};

export default function PublicProfilePage() {
  const { userId } = useParams();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    userAPI.getPublicProfile(userId)
      .then(r => {
        if (cancelled) return;
        setProfile(r.data);
      })
      .catch(err => {
        console.error('Load public profile failed:', err);
        if (!cancelled) setError('Không tìm thấy hồ sơ người dùng này.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [userId]);

  if (loading) {
    return (
      <div className="page-wrap" style={{ textAlign: 'center', padding: 80, color: '#718096', fontWeight: 700 }}>
        <Loader2 size={32} className="spin" style={{ marginBottom: 12 }} />
        <div>Đang tải hồ sơ...</div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="page-wrap">
        <div className="clay-card" style={{ padding: 48, textAlign: 'center', maxWidth: 480, margin: '0 auto' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: 12 }}><IconUser size={16} /></div>
          <p style={{ color: '#4a5568', fontWeight: 700, marginBottom: 20 }}>{error}</p>
          <button className="clay-btn clay-btn-primary" onClick={() => navigate(-1)}>
            <ArrowLeft size={16} /> Quay lại
          </button>
        </div>
      </div>
    );
  }

  const isSelf = currentUser?.id === profile.id;

  return (
    <div className="page-wrap" style={{ maxWidth: 720, margin: '0 auto' }}>
      <button
        onClick={() => navigate(-1)}
        className="clay-btn"
        style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 20 }}
      >
        <ArrowLeft size={16} /> Quay lại
      </button>

      <div className="clay-card" style={{ padding: 32, textAlign: 'center' }}>
        {profile.avatarUrl ? (
          <img
            src={profile.avatarUrl.startsWith('http') ? profile.avatarUrl : `http://localhost:8085${profile.avatarUrl}`}
            alt={profile.fullName || profile.username}
            style={{ width: 104, height: 104, borderRadius: 28, objectFit: 'cover', border: '3px solid #2563eb' }}
          />
        ) : (
          <div style={{
            width: 104, height: 104, borderRadius: 28, margin: '0 auto',
            background: '#eff6ff', border: '3px solid #2563eb',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '2.4rem', fontWeight: 900, color: '#2563eb',
          }}>
            {(profile.fullName || profile.username || 'U')[0].toUpperCase()}
          </div>
        )}

        <h1 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#1a202c', margin: '16px 0 4px' }}>
          {profile.fullName || profile.username}
        </h1>
        <div style={{ color: '#718096', fontWeight: 600, fontSize: '0.9rem' }}>
          @{profile.username}
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', marginTop: 16 }}>
          <span style={{
            padding: '5px 12px', borderRadius: 999, background: '#eff6ff',
            border: '1px solid #dbeafe', color: '#1d4ed8', fontWeight: 800, fontSize: '0.78rem',
            display: 'inline-flex', alignItems: 'center', gap: 5,
          }}>
            <GraduationCap size={12} /> {ROLE_LABEL[profile.role] || profile.role}
          </span>
          <span style={{
            padding: '5px 12px', borderRadius: 999, background: '#f0fdf4',
            border: '1px solid #bbf7d0', color: '#15803d', fontWeight: 800, fontSize: '0.78rem',
            display: 'inline-flex', alignItems: 'center', gap: 5,
          }}>
            <Target size={12} /> Level {profile.level || '—'}
          </span>
          {profile.ageGroup && (
            <span style={{
              padding: '5px 12px', borderRadius: 999, background: '#fffbeb',
              border: '1px solid #fde68a', color: '#b45309', fontWeight: 800, fontSize: '0.78rem',
            }}>
              {AGE_LABEL[profile.ageGroup] || profile.ageGroup}
            </span>
          )}
        </div>
      </div>

      <div className="clay-card" style={{ padding: 24, marginTop: 20 }}>
        <h2 style={{ fontWeight: 800, color: '#1a202c', marginBottom: 16, fontSize: '1.05rem' }}>
          Thông tin
        </h2>
        <div style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <User size={16} color="#64748b" />
            <span style={{ fontWeight: 700, color: '#475569', fontSize: '0.88rem' }}>Tên đăng nhập:</span>
            <span style={{ color: '#1a202c', fontWeight: 600, fontSize: '0.88rem' }}>{profile.username}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Mail size={16} color="#64748b" />
            <span style={{ fontWeight: 700, color: '#475569', fontSize: '0.88rem' }}>Email:</span>
            <span style={{ color: '#1a202c', fontWeight: 600, fontSize: '0.88rem' }}>{profile.email}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Shield size={16} color="#64748b" />
            <span style={{ fontWeight: 700, color: '#475569', fontSize: '0.88rem' }}>Vai trò:</span>
            <span style={{ color: '#1a202c', fontWeight: 600, fontSize: '0.88rem' }}>
              {ROLE_LABEL[profile.role] || profile.role}
            </span>
          </div>
          {profile.enabled === false && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#dc2626', fontWeight: 700, fontSize: '0.85rem' }}>
              <Award size={16} /> Tài khoản đang bị vô hiệu hoá
            </div>
          )}
        </div>
      </div>

      {!isSelf && (
        <div style={{ display: 'flex', gap: 10, marginTop: 20, justifyContent: 'center' }}>
          <Link to="/mentor" className="clay-btn clay-btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <MessageCircle size={16} /> Nhắn tin
          </Link>
        </div>
      )}
    </div>
  );
}
