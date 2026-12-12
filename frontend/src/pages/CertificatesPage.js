import { useState, useEffect } from 'react';
import { certificateAPI, courseAPI } from '../api/api';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Award, Download, ExternalLink, Loader2, Sparkles, Lock } from '../components/icons';
import { PageHeader, LoadingState, EmptyState } from '../components/ui';
import { IconSchool, IconTrophy } from '@tabler/icons-react';

const CertificatesPage = () => {
  const [certificates, setCertificates] = useState([]);
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(null);
  const [generating, setGenerating] = useState(null);

  useEffect(() => {
    loadCertificates();
  }, []);

  const loadCertificates = async () => {
    try {
      const res = await certificateAPI.getMy();
      const data = res.data;
      setCertificates(Array.isArray(data) ? data : data?.content || []);
    } catch (err) {
      console.error('Error loading certificates:', err);
      setCertificates([]);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Kiểm tra các khóa học đã đăng ký nhưng chưa có chứng chỉ,
   * để gợi ý người học có thể cấp chứng chỉ.
   */
  const loadPending = async () => {
    try {
      const res = await courseAPI.getMyCourses();
      const courses = Array.isArray(res.data) ? res.data : (res.data?.data || []);
      const checks = await Promise.all(
        courses.map(c =>
          certificateAPI.checkEligibility(c.id)
            .then(r => ({ course: c, ...(r.data || {}) }))
            .catch(() => null)
        )
      );
      setPending(checks.filter(c => c && c.eligible && !c.alreadyIssued));
    } catch (err) {
      console.warn('Could not load pending certificates:', err);
    }
  };

  useEffect(() => {
    loadPending();
  }, []);

  const handleGenerate = async (courseId) => {
    setGenerating(courseId);
    try {
      const res = await certificateAPI.generate(courseId);
      if (res.data?.success !== false) {
        toast.success('Chứng chỉ đã được cấp thành công!');
        await loadCertificates();
        await loadPending();
      } else {
        toast.error(res.data?.message || res.data?.error || 'Không thể cấp chứng chỉ');
      }
    } catch (err) {
      console.error('Generate certificate failed:', err);
      toast.error(err?.response?.data?.message || err?.response?.data?.error || 'Không thể cấp chứng chỉ');
    } finally {
      setGenerating(null);
    }
  };

  const handleDownload = async (courseId) => {
    setDownloading(courseId);
    try {
      const res = await certificateAPI.download(courseId);
      const data = res.data;

      // Mở cửa sổ in để người dùng lưu dạng PDF
      const win = window.open('', '_blank', 'width=900,height=700');
      if (!win) return;

      const issuedAt = data?.issuedAtLabel || data?.issuedAt || '';
      win.document.write(`
        <!DOCTYPE html>
        <html lang="vi">
          <head>
            <meta charset="utf-8" />
            <title>Chứng chỉ - ${data?.courseTitle || ''}</title>
            <style>
              body { font-family: Georgia, 'Times New Roman', serif; margin: 0; padding: 40px; color: #0f172a; }
              .cert { border: 6px double #2563eb; padding: 48px; text-align: center; max-width: 800px; margin: 0 auto; }
              .brand { color: #2563eb; font-weight: bold; letter-spacing: 2px; font-size: 14px; text-transform: uppercase; }
              h1 { font-size: 34px; margin: 16px 0 8px; }
              .label { color: #64748b; font-size: 14px; margin: 24px 0 6px; }
              .value { font-size: 24px; font-weight: bold; }
              .meta { margin-top: 32px; font-size: 13px; color: #64748b; line-height: 1.8; }
              .code { font-family: monospace; color: #2563eb; font-weight: bold; }
              @media print { body { padding: 0; } .cert { border-color: #000; } }
            </style>
          </head>
          <body>
            <div class="cert">
              <div class="brand">ABC English Learning Platform</div>
              <h1>CHỨNG CHỈ HOÀN THÀNH</h1>
              <p style="color:#64748b; font-size:14px; font-style:italic;">Certificate of Completion</p>

              <div class="label">Chứng nhận học viên</div>
              <div class="value">${data?.recipientName || ''}</div>

              <div class="label">đã hoàn thành khóa học</div>
              <div class="value">${data?.courseTitle || ''}</div>

              <div class="label">Trình độ</div>
              <div class="value">${data?.level || ''}</div>

              <div class="label">Điểm trung bình</div>
              <div class="value">${data?.finalScore ?? 0} / 10</div>

              <div class="meta">
                Ngày cấp: ${issuedAt}<br />
                Mã chứng chỉ: <span class="code">${data?.certificateCode || ''}</span><br />
                ${data?.totalLessons ? `Số bài học hoàn thành: ${data.totalLessons}` : ''}
              </div>
            </div>
            <script>window.onload = function() { window.print(); };</script>
          </body>
        </html>
      `);
      win.document.close();
    } catch (err) {
      console.error('Error downloading certificate:', err);
      alert('Không thể tải chứng chỉ. Vui lòng thử lại.');
    } finally {
      setDownloading(null);
    }
  };

  if (loading) {
    return (
      <div className="page-wrap">
        <LoadingState icon={<IconTrophy size={20} />} title="Đang tải chứng chỉ..." subtitle="Khoảnh khắc!" />
      </div>
    );
  }

  return (
    <div className="page-wrap">
      <PageHeader
        icon={<Award size={28} color="#2563EB" />}
        title="Chứng Chỉ Của Tôi"
        subtitle="Các chứng chỉ bạn đã đạt được sau khi hoàn thành khóa học"
      />

      {/* Chứng chỉ đủ điều kiện cấp nhưng chưa được cấp */}
      {pending.length > 0 && (
        <div className="clay-card" style={{
          padding: 24, marginBottom: 24,
          background: '#eff6ff', border: '2px solid #dbeafe',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <Sparkles size={20} color="#2563eb" />
            <div style={{ fontWeight: 800, color: '#1a202c' }}>
              Bạn đã đủ điều kiện nhận chứng chỉ!
            </div>
          </div>
          <div style={{ display: 'grid', gap: 12 }}>
            {pending.map((p) => (
              <div key={p.course.id} style={{
                display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap',
                padding: '14px 18px', background: '#ffffff', borderRadius: 14,
                border: '1px solid #dbeafe',
              }}>
                <div style={{ flex: 1, minWidth: 180 }}>
                  <div style={{ fontWeight: 800, color: '#1a202c', marginBottom: 2 }}>
                    {p.course.title}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>
                    Điểm TB {p.averageScore ?? 0}/10 · {p.completedLessons}/{p.totalLessons} bài học
                  </div>
                </div>
                <button
                  onClick={() => handleGenerate(p.course.id)}
                  disabled={generating === p.course.id}
                  className="clay-btn clay-btn-primary"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                >
                  {generating === p.course.id
                    ? <Loader2 size={15} className="spin" />
                    : <Award size={15} />}
                  {generating === p.course.id ? 'Đang cấp...' : 'Cấp chứng chỉ'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {certificates.length === 0 ? (
        <EmptyState
          icon={<IconTrophy size={20} />}
          title={pending.length > 0 ? 'Chưa có chứng chỉ nào được cấp' : 'Chưa có chứng chỉ nào'}
          subtitle={pending.length > 0
            ? 'Bạn đã hoàn thành khóa học — hãy cấp chứng chỉ ở phần bên trên.'
            : 'Hoàn thành toàn bộ bài học của một khóa học để nhận chứng chỉ tốt nghiệp.'}
          action={
            pending.length > 0 ? null : (
              <Link to="/courses" className="clay-btn clay-btn-primary">
                Khám phá khóa học
              </Link>
            )
          }
        />
      ) : (
        <div className="grid-2">
          {certificates.map((cert) => (
            <div key={cert.id} className="clay-card" style={{ overflow: 'hidden' }}>
              {/* Header */}
              <div style={{
                background: '#2563eb',
                padding: '24px',
                textAlign: 'center',
                color: '#ffffff',
              }}>
                <div style={{ fontSize: '2.2rem', marginBottom: 6 }}><IconSchool size={16} /></div>
                <div style={{ fontWeight: 800, letterSpacing: 1.5, fontSize: '0.8rem', opacity: 0.9 }}>
                  ABC ENGLISH
                </div>
                <div style={{ fontWeight: 700, fontSize: '1.05rem', marginTop: 4 }}>
                  Chứng Chỉ Hoàn Thành
                </div>
              </div>

              {/* Body */}
              <div style={{ padding: 24 }}>
                <div style={{ textAlign: 'center', marginBottom: 20 }}>
                  <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: 4 }}>Học viên</div>
                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#0f172a' }}>
                    {cert.recipientName || cert.userName || 'Học viên'}
                  </div>
                </div>

                <div style={{ textAlign: 'center', marginBottom: 20 }}>
                  <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: 4 }}>Khóa học</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#2563eb' }}>
                    {cert.courseTitle || cert.courseName}
                  </div>
                </div>

                <div className="grid-2" style={{ gap: 12, marginBottom: 20 }}>
                  <div style={{ textAlign: 'center', padding: 12, background: '#eff6ff', borderRadius: 10, border: '1px solid #dbe4f5' }}>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Trình độ</div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>{cert.level || '—'}</div>
                  </div>
                  <div style={{ textAlign: 'center', padding: 12, background: '#eff6ff', borderRadius: 10, border: '1px solid #dbe4f5' }}>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Điểm trung bình</div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#2563eb' }}>
                      {cert.finalScore ?? 0}/10
                    </div>
                  </div>
                </div>

                <div style={{
                  fontSize: '0.8rem', color: '#64748b', textAlign: 'center',
                  padding: '10px 12px', background: '#f8fafc', borderRadius: 10,
                  border: '1px solid #e2e8f0', marginBottom: 16, lineHeight: 1.7,
                }}>
                  <div>Ngày cấp: {cert.issuedAtLabel || cert.issuedAt || '—'}</div>
                  <div style={{ fontFamily: 'monospace', color: '#2563eb', fontWeight: 700 }}>
                    Mã: {cert.certificateCode || cert.certificateNumber || '—'}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    onClick={() => handleDownload(cert.courseId)}
                    disabled={downloading === cert.courseId}
                    className="clay-btn clay-btn-primary"
                    style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                  >
                    {downloading === cert.courseId
                      ? <Loader2 size={16} className="spin" />
                      : <Download size={16} />}
                    Tải chứng chỉ
                  </button>
                  <Link
                    to={`/courses/${cert.courseId}`}
                    className="clay-btn"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                  >
                    <ExternalLink size={16} />
                    Khóa học
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CertificatesPage;
