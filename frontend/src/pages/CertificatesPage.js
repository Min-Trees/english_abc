import { useState, useEffect } from 'react';
import { certificateAPI, courseAPI } from '../api/api';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Award, Download, ExternalLink, Loader2, Sparkles, Lock } from '../components/icons';
import { PageHeader, LoadingState, EmptyState } from '../components/ui';
import { IconTrophy } from '@tabler/icons-react';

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
      const win = window.open('', '_blank', 'width=1024,height=780');
      if (!win) return;

      const issuedAt = data?.issuedAtLabel || data?.issuedAt || '';
      const isToeic = /toeic/i.test(data?.courseTitle || '');
      // Quy đổi điểm trung bình /10 sang TOEIC ước tính (thang 10-990) giống bảng điểm ETS.
      const toeicScore = Math.max(10, Math.min(990, Math.round((data?.finalScore ?? 0) * 99)));
      win.document.write(`
        <!DOCTYPE html>
        <html lang="vi">
          <head>
            <meta charset="utf-8" />
            <title>Chứng chỉ - ${data?.courseTitle || ''}</title>
            <style>
              @page { size: A4 landscape; margin: 0; }
              * { box-sizing: border-box; }
              body { font-family: Georgia, 'Times New Roman', serif; margin: 0; padding: 24px;
                     color: #0f172a; background: #eef2f7; }
              .cert {
                position: relative; max-width: 1000px; margin: 0 auto; background: #fffdf8;
                border: 2px solid #b08d3f; padding: 10px;
              }
              .inner { border: 1px solid #d8c48a; padding: 44px 56px; text-align: center; position: relative; }
              .corner { position: absolute; width: 70px; height: 70px; border-color: #b08d3f; border-style: solid; }
              .c-tl { top: 8px; left: 8px; border-width: 3px 0 0 3px; }
              .c-tr { top: 8px; right: 8px; border-width: 3px 3px 0 0; }
              .c-bl { bottom: 8px; left: 8px; border-width: 0 0 3px 3px; }
              .c-br { bottom: 8px; right: 8px; border-width: 0 3px 3px 0; }
              .seal {
                position: absolute; top: -34px; left: 50%; transform: translateX(-50%);
                width: 92px; height: 92px; border-radius: 50%;
                background: radial-gradient(circle at 35% 30%, #f7e08a, #c9971a 62%, #a67c0e);
                border: 3px double #fff4c9; box-shadow: 0 3px 10px rgba(0,0,0,.25);
                display: flex; flex-direction: column; align-items: center; justify-content: center;
                color: #4a3406; font-weight: bold; letter-spacing: 1px;
              }
              .seal .big { font-size: 22px; line-height: 1; }
              .seal .small { font-size: 9px; margin-top: 3px; }
              .brand { color: #1f3a8a; font-weight: bold; letter-spacing: 3px; font-size: 13px; text-transform: uppercase; }
              .brand-sub { color: #8a6d2f; font-size: 11px; letter-spacing: 2px; margin-top: 2px; }
              h1 { font-size: 40px; margin: 22px 0 2px; letter-spacing: 2px; color: #14224a; font-family: Georgia, serif; }
              .en { color: #8a6d2f; font-style: italic; font-size: 15px; margin-bottom: 22px; }
              .lead { color: #475569; font-size: 15px; margin: 0 0 8px; }
              .value { font-size: 30px; font-weight: bold; color: #14224a; margin: 0 0 4px;
                       border-bottom: 1px solid #d8c48a; display: inline-block; padding: 0 24px 6px; }
              .course { font-size: 21px; font-weight: bold; color: #1f3a8a; margin: 2px 0 20px; }
              .scores { display: flex; justify-content: center; gap: 16px; margin: 18px 0 26px; flex-wrap: wrap; }
              .score-box { border: 1px solid #d8c48a; background: #fffbf0; padding: 10px 26px; border-radius: 4px; }
              .score-box .k { font-size: 11px; color: #8a6d2f; letter-spacing: 1.5px; text-transform: uppercase; }
              .score-box .v { font-size: 22px; font-weight: bold; color: #14224a; }
              .footer { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 30px; }
              .sign { text-align: center; width: 240px; }
              .sign .line { border-top: 1px solid #94a3b8; margin-bottom: 6px; padding-top: 4px;
                            font-style: italic; font-size: 15px; color: #1f3a8a; }
              .sign .role { font-size: 12px; color: #64748b; }
              .verify { text-align: left; font-size: 11px; color: #64748b; line-height: 1.7; max-width: 280px; }
              .code { font-family: 'Courier New', monospace; color: #1f3a8a; font-weight: bold; letter-spacing: .5px; }
              @media print {
                body { background: #fff; padding: 0; }
                .cert { border-color: #000; max-width: none; }
              }
            </style>
          </head>
          <body>
            <div class="cert">
              <div class="inner">
                <span class="corner c-tl"></span><span class="corner c-tr"></span>
                <span class="corner c-bl"></span><span class="corner c-br"></span>
                <div class="seal"><span class="big">ABC</span><span class="small">ENGLISH</span></div>

                <div class="brand">ABC English Learning Platform</div>
                <div class="brand-sub">Accredited English Language Center</div>

                <h1>CHỨNG CHỈ HOÀN THÀNH</h1>
                <div class="en">Certificate of Completion</div>

                <p class="lead">Chứng nhận học viên</p>
                <div class="value">${data?.recipientName || ''}</div>

                <p class="lead" style="margin-top:18px;">đã hoàn thành xuất sắc khóa học</p>
                <div class="course">${data?.courseTitle || ''}</div>

                <div class="scores">
                  <div class="score-box">
                    <div class="k">Trình độ CEFR</div>
                    <div class="v">${data?.level || '—'}</div>
                  </div>
                  <div class="score-box">
                    <div class="k">Điểm trung bình</div>
                    <div class="v">${data?.finalScore ?? 0} / 10</div>
                  </div>
                  ${isToeic ? `
                  <div class="score-box">
                    <div class="k">TOEIC ước tính</div>
                    <div class="v">${toeicScore} / 990</div>
                  </div>` : ''}
                </div>

                <div class="footer">
                  <div class="verify">
                    Ngày cấp: <strong>${issuedAt}</strong><br />
                    Số chứng chỉ: <span class="code">${data?.certificateCode || ''}</span><br />
                    ${data?.totalLessons ? `Hoàn thành: ${data.totalLessons} bài học<br />` : ''}
                    Xác minh tại: abcenglish.vn/verify
                  </div>
                  <div class="sign">
                    <div class="line">${data?.instructor || 'ABC English'}</div>
                    <div class="role">Giảng viên phụ trách</div>
                  </div>
                  <div class="sign">
                    <div class="line">Academic Director</div>
                    <div class="role">Giám đốc học thuật</div>
                  </div>
                </div>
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
          {certificates.map((cert) => {
            const isToeic = /toeic/i.test(cert.courseTitle || cert.courseName || '');
            const toeicScore = Math.max(10, Math.min(990, Math.round((cert.finalScore ?? 0) * 99)));
            return (
            <div key={cert.id} className="clay-card" style={{ overflow: 'hidden' }}>
              {/* Header */}
              <div style={{
                background: 'linear-gradient(135deg, #14224a 0%, #1f3a8a 55%, #8a6d2f 130%)',
                padding: '24px',
                textAlign: 'center',
                color: '#ffffff',
                position: 'relative',
              }}>
                <div style={{
                  width: 54, height: 54, margin: '0 auto 10px', borderRadius: '50%',
                  background: 'radial-gradient(circle at 35% 30%, #f7e08a, #c9971a 62%, #a67c0e)',
                  border: '2px double #fff4c9', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#4a3406', fontWeight: 800, fontSize: '0.8rem', letterSpacing: 1,
                }}>ABC</div>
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
                  {isToeic && (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: 10, background: '#fffbeb', borderRadius: 10, border: '1px solid #fde68a' }}>
                      <div style={{ fontSize: '0.75rem', color: '#92400e' }}>TOEIC ước tính</div>
                      <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#92400e' }}>{toeicScore} / 990</div>
                    </div>
                  )}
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
            ); })}
        </div>
      )}
    </div>
  );
};

export default CertificatesPage;
