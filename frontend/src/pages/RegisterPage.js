import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import GoogleSignInButton from '../components/GoogleSignInButton';
import {
  IconBook, IconCheck, IconEye, IconEyeOff, IconLoader2, IconLock,
  IconMail, IconSchool, IconSparkles, IconUser, IconUsers,
} from '../components/icons';

const AGE_GROUPS = [
  { value: 'KID', Icon: IconUser, label: 'Trẻ em', desc: '6 – 12 tuổi' },
  { value: 'TEEN', Icon: IconUsers, label: 'Thanh thiếu niên', desc: '13 – 17 tuổi' },
  { value: 'ADULT', Icon: IconSchool, label: 'Người lớn', desc: '18+ tuổi' },
];

const BENEFITS = [
  'Kiểm tra đầu vào chuẩn TOEIC miễn phí',
  'Lộ trình cá nhân hóa theo mục tiêu',
  '11.000+ từ vựng, 1.000+ bài tập',
  'Theo dõi tiến độ & nhận chứng chỉ',
];

function passwordStrength(pw) {
  if (!pw) return { score: 0, label: '', color: 'var(--border)' };
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw) || /[^a-zA-Z0-9]/.test(pw)) score++;
  if (/\d/.test(pw) && /[a-zA-Z]/.test(pw)) score++;
  const map = [
    { label: '', color: 'var(--border)' },
    { label: 'Yếu', color: 'var(--brand-rose)' },
    { label: 'Trung bình', color: 'var(--brand-amber)' },
    { label: 'Khá', color: 'var(--brand-blue)' },
    { label: 'Mạnh', color: 'var(--brand-emerald)' },
  ];
  return { score, ...map[score] };
}

export default function RegisterPage() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', username: '', email: '', password: '', ageGroup: '' });
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { document.title = 'Đăng ký - ABC English'; }, []);

  const strength = passwordStrength(form.password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.ageGroup) {
      toast.error('Vui lòng chọn nhóm tuổi để chúng tôi cá nhân hóa nội dung');
      return;
    }
    if (form.password.length < 6) {
      toast.error('Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }
    setSubmitting(true);
    try {
      await register(form);
      toast.success("Tạo tài khoản thành công! Hãy thiết lập hồ sơ học tập");
      // Bước tiếp theo: onboarding (chọn trình độ, mục tiêu, sở thích) -> placement test
      navigate('/onboarding');
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data?.error || 'Đăng ký thất bại. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  const busy = loading || submitting;

  return (
    <div style={styles.page}>
      <div style={styles.shell} className="auth-shell-2col">
        {/* ===== Left: form ===== */}
        <div style={styles.formSide}>
          <Link to="/" style={styles.brand}>
            <div style={styles.brandMark}>
              <IconBook size={20} color="#fff" />
            </div>
            <span style={styles.brandText}>ABC <span style={{ color: 'var(--brand-blue)' }}>English</span></span>
          </Link>

          <div style={styles.formWrap}>
            <h1 style={styles.h1}>Tạo tài khoản mới</h1>
            <p style={styles.sub}>Bắt đầu hành trình học tiếng Anh của bạn chỉ trong 1 phút.</p>

            <GoogleSignInButton mode="signup" />

            <div style={styles.divider}>
              <span style={styles.dividerLine} />
              <span style={styles.dividerText}>hoặc đăng ký bằng email</span>
              <span style={styles.dividerLine} />
            </div>

            <form onSubmit={handleSubmit}>
              <label style={styles.label} htmlFor="fullName">Họ và tên</label>
              <div style={styles.inputWrap}>
                <span style={styles.inputIcon}><IconUser size={17} /></span>
                <input
                  id="fullName"
                  style={styles.input}
                  placeholder="Nguyễn Văn A"
                  autoComplete="name"
                  value={form.fullName}
                  onChange={e => setForm({ ...form, fullName: e.target.value })}
                />
              </div>

              <div style={styles.twoCol}>
                <div>
                  <label style={styles.label} htmlFor="username">Tên đăng nhập *</label>
                  <div style={styles.inputWrap}>
                    <span style={styles.inputIcon}><IconUser size={17} /></span>
                    <input
                      id="username"
                      style={styles.input}
                      placeholder="nguyenvana"
                      autoComplete="username"
                      value={form.username}
                      onChange={e => setForm({ ...form, username: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div>
                  <label style={styles.label} htmlFor="email">Email *</label>
                  <div style={styles.inputWrap}>
                    <span style={styles.inputIcon}><IconMail size={17} /></span>
                    <input
                      id="email"
                      style={styles.input}
                      type="email"
                      placeholder="email@example.com"
                      autoComplete="email"
                      value={form.email}
                      onChange={e => setForm({ ...form, email: e.target.value })}
                      required
                    />
                  </div>
                </div>
              </div>

              <label style={styles.label} htmlFor="password">Mật khẩu *</label>
              <div style={styles.inputWrap}>
                <span style={styles.inputIcon}><IconLock size={17} /></span>
                <input
                  id="password"
                  style={{ ...styles.input, paddingRight: 46 }}
                  type={showPass ? 'text' : 'password'}
                  placeholder="Ít nhất 6 ký tự"
                  autoComplete="new-password"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(v => !v)}
                  style={styles.eyeBtn}
                  aria-label={showPass ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                >
                  {showPass ? <IconEyeOff size={17} /> : <IconEye size={17} />}
                </button>
              </div>

              {form.password && (
                <div style={styles.strengthRow}>
                  <div style={styles.strengthTrack}>
                    <div style={{
                      ...styles.strengthFill,
                      width: `${(strength.score / 4) * 100}%`,
                      background: strength.color,
                    }} />
                  </div>
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, color: strength.color }}>
                    {strength.label}
                  </span>
                </div>
              )}

              <label style={{ ...styles.label, marginTop: 18 }}>Nhóm tuổi *</label>
              <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginBottom: 10 }}>
                Giúp chúng tôi chọn nội dung và giọng điệu phù hợp.
              </p>
              <div style={styles.ageGrid}>
                {AGE_GROUPS.map(ag => {
                  const selected = form.ageGroup === ag.value;
                  return (
                    <button
                      key={ag.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setForm(f => ({ ...f, ageGroup: ag.value }))}
                      style={{ ...styles.ageCard, ...(selected ? styles.ageCardSelected : {}) }}
                    >
                      <span style={{ display: 'inline-flex' }}>{ag.Icon ? <ag.Icon size={22} color="var(--brand-blue)" /> : null}</span>
                      <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--text)', display: 'block' }}>{ag.label}</span>
                      <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{ag.desc}</span>
                      {selected && (
                        <span style={styles.ageCheck}><IconCheck size={11} strokeWidth={3} color="#fff" /></span>
                      )}
                    </button>
                  );
                })}
              </div>

              <button
                type="submit"
                disabled={busy}
                style={{ ...styles.submitBtn, opacity: busy ? 0.7 : 1 }}
              >
                {busy ? <><IconLoader2 size={17} className="spin" /> Đang tạo tài khoản...</> : 'Tạo tài khoản miễn phí'}
              </button>

              <p style={styles.terms}>
                Bằng việc đăng ký, bạn đồng ý với <a href="#terms" style={styles.termsLink}>Điều khoản sử dụng</a> và{' '}
                <a href="#privacy" style={styles.termsLink}>Chính sách bảo mật</a> của ABC English.
              </p>
            </form>

            <p style={styles.bottomText}>
              Đã có tài khoản?{' '}
              <Link to="/login" style={styles.linkStrong}>Đăng nhập</Link>
            </p>
          </div>
        </div>

        {/* ===== Right: visual ===== */}
        <div style={styles.visualSide} className="auth-visual">
          <div style={styles.visualBlob1} />
          <div style={styles.visualBlob2} />
          <div style={styles.visualContent}>
            <div style={styles.visualBadge}><IconSparkles size={14} /> BẮT ĐẦU MIỄN PHÍ</div>
            <h2 style={styles.visualTitle}>Chỉ 3 bước<br />để có lộ trình riêng</h2>

            <div style={styles.stepList}>
              {[
                { n: 1, t: 'Tạo tài khoản', d: 'Bằng email hoặc Google, chỉ mất 30 giây.' },
                { n: 2, t: 'Chọn mục tiêu & sở thích', d: 'Trình độ hiện tại, mục tiêu, chủ đề quan tâm.' },
                { n: 3, t: 'Làm bài test chuẩn TOEIC', d: '36 câu trong 30 phút, nhận lộ trình ngay.' },
              ].map(s => (
                <div key={s.n} style={styles.stepItem}>
                  <div style={styles.stepNum}>{s.n}</div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '0.88rem' }}>{s.t}</div>
                    <div style={{ fontSize: '0.78rem', opacity: 0.85, marginTop: 2, lineHeight: 1.5 }}>{s.d}</div>
                  </div>
                </div>
              ))}
            </div>

            <ul style={styles.highlightList}>
              {BENEFITS.map(h => (
                <li key={h} style={styles.highlightItem}>
                  <span style={styles.checkDot}><IconCheck size={12} strokeWidth={3} color="#fff" /></span>
                  {h}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh', background: 'var(--bg)', display: 'flex',
    alignItems: 'center', justifyContent: 'center', padding: '24px 16px',
  },
  shell: {
    width: '100%', maxWidth: 1040, display: 'grid', gridTemplateColumns: '1fr',
    background: 'var(--card-bg)', borderRadius: 24, overflow: 'hidden',
    border: '1px solid var(--border)', boxShadow: '0 24px 60px -20px rgba(15,23,42,0.18)',
  },
  formSide: { padding: '32px 28px' },
  brand: { display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none', marginBottom: 28 },
  brandMark: {
    width: 38, height: 38, borderRadius: 11, background: 'var(--brand-blue)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: '0 6px 16px rgba(37,99,235,0.28)',
  },
  brandText: { fontSize: '1.05rem', fontWeight: 900, color: 'var(--text)', letterSpacing: '-0.3px' },
  formWrap: { maxWidth: 460, margin: '0 auto' },
  h1: { fontSize: '1.65rem', fontWeight: 900, color: 'var(--text)', letterSpacing: '-0.6px', marginBottom: 6 },
  sub: { fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: 20, lineHeight: 1.55 },

  divider: { display: 'flex', alignItems: 'center', gap: 10, margin: '18px 0' },
  dividerLine: { flex: 1, height: 1, background: 'var(--border)' },
  dividerText: { fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', whiteSpace: 'nowrap' },

  label: { display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text)', marginBottom: 7, marginTop: 13 },
  inputWrap: { position: 'relative', display: 'flex', alignItems: 'center' },
  inputIcon: { position: 'absolute', left: 14, color: 'var(--text-muted)', display: 'flex', pointerEvents: 'none' },
  input: {
    width: '100%', height: 46, borderRadius: 11, border: '1.5px solid var(--border)',
    background: 'var(--card-bg)', color: 'var(--text)', fontSize: '0.9rem',
    padding: '0 14px 0 42px', outline: 'none', fontWeight: 500,
    transition: 'border-color 0.15s, box-shadow 0.15s',
  },
  eyeBtn: {
    position: 'absolute', right: 12, background: 'none', border: 'none',
    color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', padding: 4,
  },
  twoCol: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 },

  strengthRow: { display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 },
  strengthTrack: { flex: 1, height: 5, borderRadius: 3, background: 'var(--border)', overflow: 'hidden' },
  strengthFill: { height: '100%', borderRadius: 3, transition: 'width 0.25s ease, background 0.25s ease' },

  ageGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 },
  ageCard: {
    position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center',
    gap: 3, padding: '12px 6px', borderRadius: 12, border: '1.5px solid var(--border)',
    background: 'var(--card-bg)', cursor: 'pointer', textAlign: 'center',
  },
  ageCardSelected: { borderColor: 'var(--brand-blue)', background: 'var(--brand-blue-light)' },
  ageCheck: {
    position: 'absolute', top: 6, right: 6, width: 17, height: 17, borderRadius: '50%',
    background: 'var(--brand-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center',
  },

  submitBtn: {
    width: '100%', height: 48, marginTop: 22, borderRadius: 12, border: 'none',
    cursor: 'pointer', background: 'var(--brand-blue)', color: '#fff',
    fontSize: '0.95rem', fontWeight: 800, display: 'flex', alignItems: 'center',
    justifyContent: 'center', gap: 8, boxShadow: '0 8px 20px rgba(37,99,235,0.28)',
  },
  terms: { fontSize: '0.7rem', color: 'var(--text-muted)', lineHeight: 1.6, marginTop: 14, textAlign: 'center' },
  termsLink: { color: 'var(--brand-blue)', fontWeight: 700, textDecoration: 'none' },
  bottomText: { fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: 20 },
  linkStrong: { color: 'var(--brand-blue)', fontWeight: 800, textDecoration: 'none' },

  visualSide: {
    display: 'none', position: 'relative', overflow: 'hidden',
    background: 'linear-gradient(150deg, #1e40af 0%, #2563eb 45%, #7c3aed 100%)',
    padding: '40px 34px', color: '#fff',
  },
  visualBlob1: {
    position: 'absolute', width: 320, height: 320, borderRadius: '50%',
    background: 'rgba(255,255,255,0.09)', top: -90, right: -90,
  },
  visualBlob2: {
    position: 'absolute', width: 220, height: 220, borderRadius: '50%',
    background: 'rgba(255,255,255,0.07)', bottom: -70, left: -60,
  },
  visualContent: { position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', height: '100%' },
  visualBadge: {
    display: 'inline-flex', alignItems: 'center', gap: 6, alignSelf: 'flex-start',
    fontSize: '0.64rem', fontWeight: 800, letterSpacing: '1.2px',
    background: 'rgba(255,255,255,0.16)', padding: '5px 12px', borderRadius: 999, marginBottom: 20,
  },
  visualTitle: { fontSize: '1.85rem', fontWeight: 900, lineHeight: 1.22, letterSpacing: '-0.8px', marginBottom: 22 },

  stepList: { display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 28 },
  stepItem: { display: 'flex', alignItems: 'flex-start', gap: 12 },
  stepNum: {
    width: 26, height: 26, borderRadius: '50%', background: 'rgba(255,255,255,0.2)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 900, fontSize: '0.78rem', flexShrink: 0,
  },

  highlightList: { listStyle: 'none', padding: 0, margin: 'auto 0 0', display: 'flex', flexDirection: 'column', gap: 10 },
  highlightItem: { display: 'flex', alignItems: 'center', gap: 9, fontSize: '0.84rem', fontWeight: 600 },
  checkDot: {
    width: 20, height: 20, borderRadius: '50%', background: 'rgba(255,255,255,0.22)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
};
