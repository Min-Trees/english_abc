import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import GoogleSignInButton, { GoogleGlyph } from '../components/GoogleSignInButton';
import {
  IconBook, IconCheck, IconEye, IconEyeOff, IconLoader2, IconLock,
  IconMail, IconSparkles, IconUser,
} from '../components/icons';

const HIGHLIGHTS = [
  'Lộ trình học cá nhân hóa bằng AI',
  '11.000+ từ vựng & 1.000+ bài tập',
  'Kiểm tra đầu vào chuẩn TOEIC',
  'Chứng chỉ & bảng xếp hạng thi đua',
];

export default function LoginPage() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { document.title = 'Đăng nhập - ABC English'; }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(form);
      toast.success("Chào mừng trở lại!");
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data?.error || 'Đăng nhập thất bại. Kiểm tra lại thông tin.');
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
            <h1 style={styles.h1}>Chào mừng trở lại</h1>
            <p style={styles.sub}>Đăng nhập để tiếp tục hành trình học tiếng Anh của bạn.</p>

            {/* Google */}
            <GoogleSignInButton mode="signin" />

            <div style={styles.divider}>
              <span style={styles.dividerLine} />
              <span style={styles.dividerText}>hoặc đăng nhập bằng tài khoản</span>
              <span style={styles.dividerLine} />
            </div>

            <form onSubmit={handleSubmit}>
              <label style={styles.label} htmlFor="username">Tên đăng nhập hoặc email</label>
              <div style={styles.inputWrap}>
                <span style={styles.inputIcon}><IconUser size={17} /></span>
                <input
                  id="username"
                  style={styles.input}
                  placeholder="Tên đăng nhập hoặc email"
                  autoComplete="username"
                  value={form.username}
                  onChange={e => setForm({ ...form, username: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={styles.label} htmlFor="password">Mật khẩu</label>
                <Link to="/forgot-password" style={styles.forgotLink}>Quên mật khẩu?</Link>
              </div>
              <div style={styles.inputWrap}>
                <span style={styles.inputIcon}><IconLock size={17} /></span>
                <input
                  id="password"
                  style={{ ...styles.input, paddingRight: 46 }}
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••"
                  autoComplete="current-password"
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

              <button
                type="submit"
                disabled={busy}
                style={{ ...styles.submitBtn, opacity: busy ? 0.7 : 1 }}
              >
                {busy ? <><IconLoader2 size={17} className="spin" /> Đang đăng nhập...</> : 'Đăng nhập'}
              </button>
            </form>

            <p style={styles.bottomText}>
              Chưa có tài khoản?{' '}
              <Link to="/register" style={styles.linkStrong}>Đăng ký miễn phí</Link>
            </p>

            <div style={styles.demoBox}>
              <IconSparkles size={14} color="var(--brand-amber)" />
              <span>Tài khoản demo: <b>demo</b> / <b>demo123</b></span>
            </div>
          </div>
        </div>

        {/* ===== Right: visual ===== */}
        <div style={styles.visualSide} className="auth-visual">
          <div style={styles.visualBlob1} />
          <div style={styles.visualBlob2} />
          <div style={styles.visualContent}>
            <div style={styles.visualBadge}><IconSparkles size={14} /> HỌC THÔNG MINH HƠN</div>
            <h2 style={styles.visualTitle}>Học tiếng Anh<br />theo cách của bạn</h2>
            <p style={styles.visualSub}>
              Nền tảng học tiếng Anh ứng dụng AI: lộ trình riêng, bài tập thích ứng và phản hồi tức thì.
            </p>
            <ul style={styles.highlightList}>
              {HIGHLIGHTS.map(h => (
                <li key={h} style={styles.highlightItem}>
                  <span style={styles.checkDot}><IconCheck size={12} strokeWidth={3} color="#fff" /></span>
                  {h}
                </li>
              ))}
            </ul>
            <div style={styles.visualQuote}>
              “Bài kiểm tra đầu vào chuẩn TOEIC giúp mình biết chính xác mình đang ở đâu và cần học gì.”
              <div style={styles.visualQuoteAuthor}>— Minh Anh, học viên B2</div>
            </div>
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
    width: '100%', maxWidth: 1000, display: 'grid', gridTemplateColumns: '1fr',
    background: 'var(--card-bg)', borderRadius: 24, overflow: 'hidden',
    border: '1px solid var(--border)', boxShadow: '0 24px 60px -20px rgba(15,23,42,0.18)',
  },
  formSide: { padding: '32px 28px', display: 'flex', flexDirection: 'column', minHeight: 560 },
  brand: { display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none', marginBottom: 32 },
  brandMark: {
    width: 38, height: 38, borderRadius: 11, background: 'var(--brand-blue)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: '0 6px 16px rgba(37,99,235,0.28)',
  },
  brandText: { fontSize: '1.05rem', fontWeight: 900, color: 'var(--text)', letterSpacing: '-0.3px' },
  formWrap: { flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', maxWidth: 420, width: '100%', margin: '0 auto' },
  h1: { fontSize: '1.7rem', fontWeight: 900, color: 'var(--text)', letterSpacing: '-0.6px', marginBottom: 6 },
  sub: { fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: 22, lineHeight: 1.55 },

  divider: { display: 'flex', alignItems: 'center', gap: 10, margin: '20px 0' },
  dividerLine: { flex: 1, height: 1, background: 'var(--border)' },
  dividerText: { fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', whiteSpace: 'nowrap' },

  label: { display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text)', marginBottom: 7, marginTop: 14 },
  inputWrap: { position: 'relative', display: 'flex', alignItems: 'center' },
  inputIcon: { position: 'absolute', left: 14, color: 'var(--text-muted)', display: 'flex', pointerEvents: 'none' },
  input: {
    width: '100%', height: 46, borderRadius: 11, border: '1.5px solid var(--border)',
    background: 'var(--card-bg)', color: 'var(--text)', fontSize: '0.9rem',
    padding: '0 14px 0 42px', outline: 'none', transition: 'border-color 0.15s, box-shadow 0.15s',
    fontWeight: 500,
  },
  eyeBtn: {
    position: 'absolute', right: 12, background: 'none', border: 'none',
    color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', padding: 4,
  },
  forgotLink: { fontSize: '0.75rem', fontWeight: 700, color: 'var(--brand-blue)', textDecoration: 'none', marginTop: 14 },

  submitBtn: {
    width: '100%', height: 48, marginTop: 22, borderRadius: 12, border: 'none',
    cursor: 'pointer', background: 'var(--brand-blue)', color: '#fff',
    fontSize: '0.95rem', fontWeight: 800, display: 'flex', alignItems: 'center',
    justifyContent: 'center', gap: 8, boxShadow: '0 8px 20px rgba(37,99,235,0.28)',
  },
  bottomText: { fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: 22 },
  linkStrong: { color: 'var(--brand-blue)', fontWeight: 800, textDecoration: 'none' },
  demoBox: {
    marginTop: 18, padding: '10px 14px', borderRadius: 10, display: 'flex',
    alignItems: 'center', gap: 8, justifyContent: 'center',
    background: 'var(--bg-soft)', border: '1px dashed var(--border)',
    fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 600,
  },

  visualSide: {
    display: 'none', position: 'relative', overflow: 'hidden',
    background: 'linear-gradient(150deg, #1e40af 0%, #2563eb 45%, #7c3aed 100%)',
    padding: '40px 36px', color: '#fff',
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
    background: 'rgba(255,255,255,0.16)', padding: '5px 12px', borderRadius: 999, marginBottom: 22,
  },
  visualTitle: { fontSize: '2rem', fontWeight: 900, lineHeight: 1.2, letterSpacing: '-0.8px', marginBottom: 12 },
  visualSub: { fontSize: '0.88rem', lineHeight: 1.65, opacity: 0.9, marginBottom: 26, maxWidth: 340 },
  highlightList: { listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 11 },
  highlightItem: { display: 'flex', alignItems: 'center', gap: 9, fontSize: '0.86rem', fontWeight: 600 },
  checkDot: {
    width: 20, height: 20, borderRadius: '50%', background: 'rgba(255,255,255,0.22)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  visualQuote: {
    marginTop: 'auto', padding: '16px 18px', borderRadius: 14,
    background: 'rgba(255,255,255,0.12)', fontSize: '0.82rem', lineHeight: 1.65,
    fontStyle: 'italic', border: '1px solid rgba(255,255,255,0.18)',
  },
  visualQuoteAuthor: { marginTop: 8, fontSize: '0.74rem', fontWeight: 700, fontStyle: 'normal', opacity: 0.85 },
};

// Responsive: hiển thị cột visual ở màn hình lớn
if (typeof document !== 'undefined') {
  const styleId = 'abc-auth-responsive';
  if (!document.getElementById(styleId)) {
    const el = document.createElement('style');
    el.id = styleId;
    el.textContent = `
      @media (min-width: 880px) {
        .auth-shell-2col { grid-template-columns: 1.05fr 0.95fr !important; }
        .auth-visual { display: flex !important; flex-direction: column; }
      }
      input:focus { border-color: var(--brand-blue) !important; box-shadow: 0 0 0 3px rgba(37,99,235,0.13) !important; }
    `;
    document.head.appendChild(el);
  }
}
