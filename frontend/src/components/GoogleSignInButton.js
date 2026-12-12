import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../api/api';
import { IconLoader2 } from '@tabler/icons-react';

const GSI_SRC = 'https://accounts.google.com/gsi/client';

/**
 * Nút "Đăng nhập bằng Google" dùng Google Identity Services.
 *
 * - Tự tải script GSI khi mount.
 * - Lấy clientId từ backend (/api/auth/google/config) để tránh hard-code.
 * - Nếu chưa cấu hình clientId -> hiển thị nút disabled kèm hướng dẫn.
 */
export default function GoogleSignInButton({ mode = 'signin', onSuccess, onError }) {
  const navigate = useNavigate();
  const { loginWithGoogle } = useAuth();
  const buttonRef = useRef(null);
  const [config, setConfig] = useState({ enabled: false, clientId: '', loading: true });
  const [busy, setBusy] = useState(false);

  // 1. Lấy cấu hình Google từ backend
  useEffect(() => {
    let cancelled = false;
    let request;
    try {
      request = authAPI.googleConfig ? authAPI.googleConfig() : null;
    } catch {
      request = null;
    }
    if (!request || typeof request.then !== 'function') {
      // Môi trường test / API cũ chưa có endpoint -> tắt Google sign-in
      setConfig({ enabled: false, clientId: '', loading: false });
      return () => { cancelled = true; };
    }
    request
      .then(res => {
        if (cancelled) return;
        const data = res?.data || {};
        setConfig({
          enabled: !!data.enabled && !!data.clientId,
          clientId: data.clientId || '',
          loading: false,
        });
      })
      .catch(() => {
        if (!cancelled) setConfig({ enabled: false, clientId: '', loading: false });
      });
    return () => { cancelled = true; };
  }, []);

  // 2. Tải script GSI và render nút khi có clientId
  useEffect(() => {
    if (config.loading || !config.enabled) return;

    let cancelled = false;

    const initButton = () => {
      if (cancelled || !window.google?.accounts?.id || !buttonRef.current) return;
      window.google.accounts.id.initialize({
        client_id: config.clientId,
        callback: handleCredentialResponse,
        auto_select: false,
        cancel_on_tap_outside: true,
      });
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        text: mode === 'signup' ? 'signup_with' : 'signin_with',
        logo_alignment: 'center',
        width: 380,
      });
    };

    const handleCredentialResponse = async (response) => {
      if (!response?.credential) {
        toast.error('Không nhận được thông tin từ Google');
        return;
      }
      setBusy(true);
      try {
        const result = await loginWithGoogle(response.credential);
        toast.success("Đăng nhập Google thành công!");
        if (onSuccess) {
          onSuccess(result);
        } else if (!result.onboardingCompleted) {
          navigate('/onboarding');
        } else {
          navigate('/dashboard');
        }
      } catch (err) {
        const msg = err.response?.data?.error || 'Đăng nhập Google thất bại';
        toast.error(msg);
        if (onError) onError(err);
      } finally {
        setBusy(false);
      }
    };

    if (window.google?.accounts?.id) {
      initButton();
      return () => { cancelled = true; };
    }

    const existing = document.querySelector(`script[src="${GSI_SRC}"]`);
    if (existing) {
      existing.addEventListener('load', initButton);
      return () => {
        cancelled = true;
        existing.removeEventListener('load', initButton);
      };
    }

    const script = document.createElement('script');
    script.src = GSI_SRC;
    script.async = true;
    script.defer = true;
    script.onload = initButton;
    script.onerror = () => {
      if (!cancelled) toast.error('Không tải được Google Sign-In. Kiểm tra kết nối mạng.');
    };
    document.head.appendChild(script);

    return () => { cancelled = true; };
  }, [config, mode, navigate, loginWithGoogle, onSuccess, onError]);

  if (config.loading) {
    return (
      <div style={placeholderStyle}>
        <IconLoader2 size={18} className="spin" /> Đang kiểm tra Google Sign-In...
      </div>
    );
  }

  if (!config.enabled) {
    return (
      <div style={{ ...placeholderStyle, flexDirection: 'column', alignItems: 'flex-start', gap: 4, lineHeight: 1.5 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
          <GoogleGlyph />
          Google chưa được cấu hình
        </div>
        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
          Thêm <code style={codeStyle}>GOOGLE_CLIENT_ID</code> vào backend để bật đăng nhập Google.
        </div>
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', width: '100%', display: 'flex', justifyContent: 'center' }}>
      <div ref={buttonRef} style={{ width: '100%', display: 'flex', justifyContent: 'center' }} />
      {busy && (
        <div style={{
          position: 'absolute', inset: 0, background: 'var(--card-bg)', opacity: 0.85,
          display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 999,
          fontWeight: 700, fontSize: '0.85rem', gap: 8,
        }}>
          <IconLoader2 size={16} className="spin" /> Đang đăng nhập...
        </div>
      )}
    </div>
  );
}

const placeholderStyle = {
  width: '100%', minHeight: 44, display: 'flex', alignItems: 'center', justifyContent: 'center',
  gap: 8, borderRadius: 12, border: '1.5px dashed var(--border)',
  background: 'var(--bg-soft)', color: 'var(--text-secondary)',
  fontSize: '0.82rem', fontWeight: 600, padding: '10px 14px',
};

const codeStyle = {
  background: 'var(--border)', padding: '1px 5px', borderRadius: 4, fontSize: '0.7rem',
};

/** Logo Google 4 màu (SVG chuẩn) */
export function GoogleGlyph({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.29 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.71 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}
