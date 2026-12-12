import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../api/api';
import { toast } from 'react-toastify';
import {
  User, Lock, Camera, Save, Mail, Shield, Award, Target,
  Loader2, Eye, EyeOff
} from '../components/icons';

const AGE_GROUPS = [
  { value: 'KID', label: 'Trẻ em' },
  { value: 'TEEN', label: 'Thanh niên' },
  { value: 'ADULT', label: 'Người lớn' },
];

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export default function ProfilePage() {
  const { user, setUser: setAuthUser } = useAuth();
  const fileRef = useRef(null);

  const [tab, setTab] = useState('profile');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Profile form
  const [profile, setProfile] = useState({
    fullName: '', email: '', ageGroup: '', level: '', avatarUrl: '',
  });

  // Password form
  const [pw, setPw] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [showPw, setShowPw] = useState(false);

  // Learning goals (personalization profile)
  const [goals, setGoals] = useState(null);
  const [savingGoals, setSavingGoals] = useState(false);

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [pRes, gRes] = await Promise.all([
        userAPI.getProfile().catch(() => null),
        fetch('/api/personalization/profile', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        }).then(r => r.ok ? r.json() : null).catch(() => null),
      ]);

      const p = pRes?.data || null;
      if (p) {
        setProfile({
          fullName: p.fullName || '',
          email: p.email || '',
          ageGroup: p.ageGroup || '',
          level: p.level || '',
          avatarUrl: p.avatarUrl || '',
        });
      } else if (user) {
        setProfile({
          fullName: user.fullName || '',
          email: user.email || '',
          ageGroup: user.ageGroup || '',
          level: user.level || '',
          avatarUrl: user.avatarUrl || '',
        });
      }

      if (gRes?.data?.data) setGoals(gRes.data.data);
    } catch (err) {
      console.error('Load profile failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!profile.email.includes('@')) {
      toast.error('Email không hợp lệ');
      return;
    }
    setSaving(true);
    try {
      const res = await userAPI.updateProfile({
        fullName: profile.fullName,
        email: profile.email,
        ageGroup: profile.ageGroup || null,
        level: profile.level || null,
      });
      const updated = res.data;
      localStorage.setItem('user', JSON.stringify(updated));
      setAuthUser(updated);
      toast.success('Cập nhật hồ sơ thành công!');
    } catch (err) {
      console.error('Update profile failed:', err);
      toast.error(err?.response?.data?.error || err?.response?.data?.message || 'Không thể cập nhật hồ sơ');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!pw.oldPassword || !pw.newPassword) {
      toast.error('Vui lòng nhập đầy đủ mật khẩu cũ và mới');
      return;
    }
    if (pw.newPassword.length < 6) {
      toast.error('Mật khẩu mới phải có ít nhất 6 ký tự');
      return;
    }
    if (pw.newPassword !== pw.confirmPassword) {
      toast.error('Mật khẩu xác nhận không khớp');
      return;
    }
    setSaving(true);
    try {
      const res = await userAPI.changePassword({
        oldPassword: pw.oldPassword,
        newPassword: pw.newPassword,
      });
      if (res.data?.success) {
        toast.success('Đổi mật khẩu thành công!');
        setPw({ oldPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        toast.error(res.data?.message || 'Mật khẩu cũ không đúng');
      }
    } catch (err) {
      console.error('Change password failed:', err);
      toast.error(err?.response?.data?.error || err?.response?.data?.message || 'Không thể đổi mật khẩu');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ảnh tối đa 5MB');
      return;
    }
    setUploading(true);
    try {
      const res = await userAPI.uploadAvatar(file);
      const avatarUrl = res.data?.avatarUrl;
      if (avatarUrl) {
        setProfile(p => ({ ...p, avatarUrl }));
        // đồng bộ context
        const stored = JSON.parse(localStorage.getItem('user') || '{}');
        localStorage.setItem('user', JSON.stringify({ ...stored, avatarUrl }));
        setAuthUser({ ...stored, avatarUrl });
        toast.success('Đã cập nhật ảnh đại diện!');
      }
    } catch (err) {
      console.error('Upload avatar failed:', err);
      toast.error('Không thể tải ảnh lên');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleSaveGoals = async () => {
    setSavingGoals(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/personalization/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(goals),
      });
      if (res.ok) {
        toast.success('Đã lưu mục tiêu học tập');
      } else {
        toast.error('Không thể lưu mục tiêu');
      }
    } catch (err) {
      console.error('Save goals failed:', err);
      toast.error('Không thể lưu mục tiêu');
    } finally {
      setSavingGoals(false);
    }
  };

  const TABS = [
    { id: 'profile', label: 'Hồ sơ', icon: User },
    { id: 'password', label: 'Bảo mật', icon: Lock },
    { id: 'goals', label: 'Mục tiêu học tập', icon: Target },
  ];

  if (loading) {
    return (
      <div className="page-wrap" style={{ textAlign: 'center', padding: 80, color: '#718096', fontWeight: 700 }}>
        <Loader2 size={32} className="spin" style={{ marginBottom: 12 }} />
        <div>Đang tải hồ sơ...</div>
      </div>
    );
  }

  return (
    <div className="page-wrap">
      {/* Header card */}
      <div className="clay-card" style={{ padding: 28, marginBottom: 24, display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative' }}>
          {profile.avatarUrl ? (
            <img
              src={profile.avatarUrl.startsWith('http') ? profile.avatarUrl : `http://localhost:8085${profile.avatarUrl}`}
              alt="Avatar"
              style={{ width: 96, height: 96, borderRadius: 24, objectFit: 'cover', border: '3px solid #2563eb' }}
            />
          ) : (
            <div style={{
              width: 96, height: 96, borderRadius: 24,
              background: '#eff6ff', border: '3px solid #2563eb',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '2.2rem', fontWeight: 900, color: '#2563eb',
            }}>
              {(profile.fullName || profile.email || 'U')[0].toUpperCase()}
            </div>
          )}
          <button
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            style={{
              position: 'absolute', right: -6, bottom: -6,
              width: 34, height: 34, borderRadius: 12,
              background: '#2563eb', color: '#fff', border: '3px solid #fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: uploading ? 'wait' : 'pointer',
            }}
            title="Đổi ảnh đại diện"
          >
            {uploading ? <Loader2 size={15} className="spin" /> : <Camera size={15} />}
          </button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleAvatarUpload} />
        </div>

        <div style={{ flex: 1, minWidth: 240 }}>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#1a202c', marginBottom: 6 }}>
            {profile.fullName || 'Chưa có tên'}
          </h1>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 8 }}>
            <span style={{
              padding: '5px 12px', borderRadius: 999, background: '#eff6ff',
              border: '1px solid #dbeafe', color: '#1d4ed8', fontWeight: 800, fontSize: '0.78rem',
            }}>Level {profile.level || '—'}</span>
            <span style={{
              padding: '5px 12px', borderRadius: 999, background: '#f0fdf4',
              border: '1px solid #bbf7d0', color: '#15803d', fontWeight: 800, fontSize: '0.78rem',
            }}>{user?.role || 'STUDENT'}</span>
            {user?.totalPoints != null && (
              <span style={{
                padding: '5px 12px', borderRadius: 999, background: '#fffbeb',
                border: '1px solid #fde68a', color: '#b45309', fontWeight: 800, fontSize: '0.78rem',
                display: 'inline-flex', alignItems: 'center', gap: 5,
              }}>
                <Award size={12} /> {user.totalPoints} XP
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {TABS.map(t => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={active ? 'clay-btn clay-btn-primary' : 'clay-btn'}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <Icon size={16} /> {t.label}
            </button>
          );
        })}
      </div>

      {/* ── Profile tab ── */}
      {tab === 'profile' && (
        <div className="clay-card" style={{ padding: 28, maxWidth: 720 }}>
          <h2 style={{ fontWeight: 800, color: '#1a202c', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
            <User size={20} color="#2563eb" /> Thông tin cá nhân
          </h2>

          <div style={{ display: 'grid', gap: 18 }}>
            <div>
              <label style={{ display: 'block', fontWeight: 800, color: '#334155', marginBottom: 6, fontSize: '0.85rem' }}>
                Họ và tên
              </label>
              <input
                className="clay-input"
                value={profile.fullName}
                onChange={e => setProfile(p => ({ ...p, fullName: e.target.value }))}
                placeholder="Nguyễn Văn A"
              />
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 800, color: '#334155', marginBottom: 6, fontSize: '0.85rem' }}>
                <Mail size={13} style={{ verticalAlign: -2, marginRight: 4 }} /> Email
              </label>
              <input
                className="clay-input"
                type="email"
                value={profile.email}
                onChange={e => setProfile(p => ({ ...p, email: e.target.value }))}
                placeholder="email@example.com"
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontWeight: 800, color: '#334155', marginBottom: 6, fontSize: '0.85rem' }}>
                  Nhóm tuổi
                </label>
                <select
                  className="clay-input"
                  value={profile.ageGroup}
                  onChange={e => setProfile(p => ({ ...p, ageGroup: e.target.value }))}
                >
                  <option value="">-- Chọn --</option>
                  {AGE_GROUPS.map(g => (
                    <option key={g.value} value={g.value}>{g.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 800, color: '#334155', marginBottom: 6, fontSize: '0.85rem' }}>
                  Trình độ hiện tại
                </label>
                <select
                  className="clay-input"
                  value={profile.level}
                  onChange={e => setProfile(p => ({ ...p, level: e.target.value }))}
                >
                  <option value="">-- Chọn --</option>
                  {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 800, color: '#334155', marginBottom: 6, fontSize: '0.85rem' }}>
                Tên đăng nhập
              </label>
              <input className="clay-input" value={user?.username || ''} disabled
                style={{ background: '#f8fafc', cursor: 'not-allowed' }} />
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: 4 }}>
                Tên đăng nhập không thể thay đổi
              </div>
            </div>
          </div>

          <button
            onClick={handleSaveProfile}
            disabled={saving}
            className="clay-btn clay-btn-primary"
            style={{ marginTop: 24, display: 'inline-flex', alignItems: 'center', gap: 8 }}
          >
            {saving ? <Loader2 size={16} className="spin" /> : <Save size={16} />}
            {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
          </button>
        </div>
      )}

      {/* ── Password tab ── */}
      {tab === 'password' && (
        <div className="clay-card" style={{ padding: 28, maxWidth: 560 }}>
          <h2 style={{ fontWeight: 800, color: '#1a202c', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Shield size={20} color="#2563eb" /> Đổi mật khẩu
          </h2>
          <p style={{ color: '#64748b', fontWeight: 600, fontSize: '0.85rem', marginBottom: 20 }}>
            Mật khẩu mới phải có ít nhất 6 ký tự.
          </p>

          <div style={{ display: 'grid', gap: 18 }}>
            <div>
              <label style={{ display: 'block', fontWeight: 800, color: '#334155', marginBottom: 6, fontSize: '0.85rem' }}>
                Mật khẩu hiện tại
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  className="clay-input"
                  type={showPw ? 'text' : 'password'}
                  value={pw.oldPassword}
                  onChange={e => setPw(p => ({ ...p, oldPassword: e.target.value }))}
                  placeholder="••••••••"
                  style={{ paddingRight: 44 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(s => !s)}
                  style={{
                    position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', display: 'flex',
                  }}
                >
                  {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 800, color: '#334155', marginBottom: 6, fontSize: '0.85rem' }}>
                Mật khẩu mới
              </label>
              <input
                className="clay-input"
                type="password"
                value={pw.newPassword}
                onChange={e => setPw(p => ({ ...p, newPassword: e.target.value }))}
                placeholder="••••••••"
              />
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 800, color: '#334155', marginBottom: 6, fontSize: '0.85rem' }}>
                Xác nhận mật khẩu mới
              </label>
              <input
                className="clay-input"
                type="password"
                value={pw.confirmPassword}
                onChange={e => setPw(p => ({ ...p, confirmPassword: e.target.value }))}
                placeholder="••••••••"
              />
              {pw.confirmPassword && pw.newPassword !== pw.confirmPassword && (
                <div style={{ color: '#dc2626', fontSize: '0.78rem', fontWeight: 700, marginTop: 4 }}>
                  Mật khẩu không khớp
                </div>
              )}
            </div>
          </div>

          <button
            onClick={handleChangePassword}
            disabled={saving}
            className="clay-btn clay-btn-primary"
            style={{ marginTop: 24, display: 'inline-flex', alignItems: 'center', gap: 8 }}
          >
            {saving ? <Loader2 size={16} className="spin" /> : <Lock size={16} />}
            {saving ? 'Đang xử lý...' : 'Đổi mật khẩu'}
          </button>
        </div>
      )}

      {/* ── Goals tab ── */}
      {tab === 'goals' && (
        <div className="clay-card" style={{ padding: 28, maxWidth: 720 }}>
          <h2 style={{ fontWeight: 800, color: '#1a202c', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Target size={20} color="#2563eb" /> Mục tiêu học tập
          </h2>
          <p style={{ color: '#64748b', fontWeight: 600, fontSize: '0.85rem', marginBottom: 20 }}>
            Cấu hình mục tiêu để AI cá nhân hóa lộ trình và bài tập đề xuất.
          </p>

          {goals ? (
            <div style={{ display: 'grid', gap: 18 }}>
              <div>
                <label style={{ display: 'block', fontWeight: 800, color: '#334155', marginBottom: 6, fontSize: '0.85rem' }}>
                  Mục tiêu học tập
                </label>
                <select
                  className="clay-input"
                  value={goals.targetGoal || 'COMMUNICATION'}
                  onChange={e => setGoals(g => ({ ...g, targetGoal: e.target.value }))}
                >
                  <option value="COMMUNICATION">Giao tiếp hằng ngày</option>
                  <option value="IELTS">IELTS</option>
                  <option value="TOEIC">TOEIC</option>
                  <option value="BUSINESS">Tiếng Anh doanh nghiệp</option>
                  <option value="ACADEMIC">Tiếng Anh học thuật</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ display: 'block', fontWeight: 800, color: '#334155', marginBottom: 6, fontSize: '0.85rem' }}>
                    Điểm mục tiêu (0 - 10)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    step="0.5"
                    className="clay-input"
                    value={goals.targetScore ?? 7}
                    onChange={e => setGoals(g => ({ ...g, targetScore: parseFloat(e.target.value) || 7 }))}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: 800, color: '#334155', marginBottom: 6, fontSize: '0.85rem' }}>
                    Thời gian học mỗi ngày (phút)
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="240"
                    className="clay-input"
                    value={goals.dailyTimeCommitment ?? 20}
                    onChange={e => setGoals(g => ({ ...g, dailyTimeCommitment: parseInt(e.target.value) || 20 }))}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontWeight: 800, color: '#334155', marginBottom: 6, fontSize: '0.85rem' }}>
                  Khung giờ học yêu thích
                </label>
                <select
                  className="clay-input"
                  value={goals.preferredStudyTime || 'EVENING'}
                  onChange={e => setGoals(g => ({ ...g, preferredStudyTime: e.target.value }))}
                >
                  <option value="MORNING">Buổi sáng</option>
                  <option value="AFTERNOON">Buổi chiều</option>
                  <option value="EVENING">Buổi tối</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontWeight: 800, color: '#334155', marginBottom: 10, fontSize: '0.85rem' }}>
                  Điểm năng lực hiện tại
                </label>
                <div style={{ display: 'grid', gap: 10 }}>
                  {[
                    { key: 'listeningScore', label: 'Listening' },
                    { key: 'readingScore', label: 'Reading' },
                    { key: 'writingScore', label: 'Writing' },
                    { key: 'speakingScore', label: 'Speaking' },
                  ].map(s => (
                    <div key={s.key} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span style={{ width: 88, fontWeight: 700, fontSize: '0.82rem', color: '#475569' }}>{s.label}</span>
                      <input
                        type="range" min="0" max="10" step="0.5"
                        value={goals[s.key] ?? 6}
                        onChange={e => setGoals(g => ({ ...g, [s.key]: parseFloat(e.target.value) }))}
                        style={{ flex: 1, accentColor: '#2563eb' }}
                      />
                      <span style={{ width: 32, fontWeight: 800, color: '#2563eb', fontSize: '0.82rem' }}>
                        {(goals[s.key] ?? 6).toFixed(1)}
                      </span>
                    </div>
                  ))}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: 8 }}>
                  Điểm năng lực được hệ thống tự động cập nhật từ kết quả bài tập. Bạn có thể chỉnh thủ công.
                </div>
              </div>

              <button
                onClick={handleSaveGoals}
                disabled={savingGoals}
                className="clay-btn clay-btn-primary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, justifySelf: 'start' }}
              >
                {savingGoals ? <Loader2 size={16} className="spin" /> : <Save size={16} />}
                Lưu mục tiêu
              </button>
            </div>
          ) : (
            <div style={{ color: '#718096', fontWeight: 600, fontSize: '0.9rem' }}>
              Chưa có cấu hình mục tiêu. Hãy dùng trang <strong>Đề xuất</strong> để thiết lập.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
