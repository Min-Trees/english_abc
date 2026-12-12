import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { onboardingAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';
import {
  IconArrowLeft, IconArrowRight, IconCheck, IconChevronRight, IconClock,
  IconCompass, IconLoader2, IconTarget, IconTrophy, IconUser,
} from '../components/icons';
import {
  IconBallFootball, IconBook, IconBook2, IconBooks, IconBriefcase, IconBuilding,
  IconDeviceLaptop, IconHandStop, IconMessage, IconMessageCircle, IconMicroscope,
  IconMovie, IconPlane, IconSchool, IconSeedling, IconSoup, IconTrendingUp,
} from '@tabler/icons-react';

const IconFlag = IconTarget;

/** Mã icon ngữ nghĩa -> component Tabler (backend trả về field `icon`). */
const ICON_MAP = {
  seedling: IconSeedling,
  book: IconBook,
  book2: IconBook2,
  books: IconBooks,
  school: IconSchool,
  trophy: IconTrophy,
  briefcase: IconBriefcase,
  target: IconTarget,
  plane: IconPlane,
  message: IconMessage,
  'message-circle': IconMessageCircle,
  building: IconBuilding,
  laptop: IconDeviceLaptop,
  'trending-up': IconTrendingUp,
  movie: IconMovie,
  microscope: IconMicroscope,
  football: IconBallFootball,
  soup: IconSoup,
};

function OptionIcon({ code, size = 20, color }) {
  const Cmp = ICON_MAP[code];
  if (!Cmp) return null;
  return <Cmp size={size} color={color} />;
}

/**
 * Onboarding sau khi đăng ký, TRƯỚC bài kiểm tra đầu vào.
 *
 * Bước 1: Trình độ hiện tại (tự đánh giá)
 * Bước 2: Trình độ mong muốn + mục tiêu
 * Bước 3: Mục đích học + chủ đề quan tâm
 * Bước 4: Thời lượng cam kết mỗi ngày -> Xác nhận
 *
 * Sau khi lưu -> chuyển sang /placement-test (TOEIC format).
 */
const FALLBACK_OPTIONS = {
  levels: [
    { code: 'A1', label: 'A1 - Beginner', description: 'Mới bắt đầu, biết vài từ và câu chào hỏi cơ bản', toeic: '10 - 250', icon: 'seedling' },
    { code: 'A2', label: 'A2 - Elementary', description: 'Hiểu câu đơn giản, giao tiếp chủ đề quen thuộc', toeic: '255 - 400', icon: 'book' },
    { code: 'B1', label: 'B1 - Intermediate', description: 'Xử lý tình huống thường ngày, viết email đơn giản', toeic: '405 - 600', icon: 'book2' },
    { code: 'B2', label: 'B2 - Upper Intermediate', description: 'Giao tiếp tự tin, làm việc bằng tiếng Anh', toeic: '605 - 780', icon: 'books' },
    { code: 'C1', label: 'C1 - Advanced', description: 'Thành thạo, thuyết trình và đàm phán', toeic: '785 - 990', icon: 'school' },
  ],
  purposes: [
    { code: 'WORK', label: 'Công việc', icon: 'briefcase' },
    { code: 'EXAM', label: 'Thi cử', icon: 'target' },
    { code: 'STUDY', label: 'Học tập', icon: 'school' },
    { code: 'TRAVEL', label: 'Du lịch', icon: 'plane' },
    { code: 'DAILY', label: 'Giao tiếp hằng ngày', icon: 'message' },
  ],
  goals: [
    { code: 'COMMUNICATION', label: 'Giao tiếp tự nhiên', icon: 'message-circle' },
    { code: 'TOEIC', label: 'Luyện thi TOEIC', icon: 'briefcase' },
    { code: 'IELTS', label: 'Luyện thi IELTS', icon: 'target' },
    { code: 'BUSINESS', label: 'Tiếng Anh công sở', icon: 'building' },
  ],
  interests: [
    { code: 'TECHNOLOGY', label: 'Công nghệ', icon: 'laptop' },
    { code: 'BUSINESS', label: 'Kinh doanh', icon: 'trending-up' },
    { code: 'TRAVEL', label: 'Du lịch', icon: 'plane' },
    { code: 'ENTERTAINMENT', label: 'Giải trí - Phim ảnh', icon: 'movie' },
    { code: 'SCIENCE', label: 'Khoa học', icon: 'microscope' },
    { code: 'SPORTS', label: 'Thể thao', icon: 'football' },
    { code: 'FOOD', label: 'Ẩm thực', icon: 'soup' },
    { code: 'EDUCATION', label: 'Giáo dục', icon: 'books' },
  ],
  dailyCommitments: [
    { minutes: 15, label: '15 phút/ngày', description: 'Nhẹ nhàng, duy trì thói quen' },
    { minutes: 30, label: '30 phút/ngày', description: 'Cân bằng - được khuyến nghị' },
    { minutes: 45, label: '45 phút/ngày', description: 'Tăng tốc, mục tiêu rõ ràng' },
    { minutes: 60, label: '60+ phút/ngày', description: 'Cấp tốc cho kỳ thi sắp tới' },
  ],
};

const STEPS = [
  { id: 1, title: 'Trình độ hiện tại', icon: IconUser },
  { id: 2, title: 'Mục tiêu của bạn', icon: IconTarget },
  { id: 3, title: 'Sở thích & mục đích', icon: IconCompass },
  { id: 4, title: 'Cam kết học tập', icon: IconClock },
];

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [options, setOptions] = useState(FALLBACK_OPTIONS);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const [selfAssessedLevel, setSelfAssessedLevel] = useState('');
  const [targetLevel, setTargetLevel] = useState('');
  const [targetGoal, setTargetGoal] = useState('COMMUNICATION');
  const [studyPurpose, setStudyPurpose] = useState('');
  const [interests, setInterests] = useState([]);
  const [dailyCommitment, setDailyCommitment] = useState(30);

  const [alreadyDone, setAlreadyDone] = useState(false);

  useEffect(() => { document.title = 'Thiết lập hồ sơ học tập - ABC English'; }, []);

  useEffect(() => {
    let cancelled = false;
    onboardingAPI.getOptions()
      .then(res => {
        if (cancelled) return;
        const data = res.data?.data;
        if (data) setOptions({ ...FALLBACK_OPTIONS, ...data });
      })
      .catch(() => { /* dùng fallback */ })
      .finally(() => { if (!cancelled) setLoadingOptions(false); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    // Nếu quay lại trang này sau khi đã hoàn thành onboarding -> đi thẳng vào test
    onboardingAPI.getStatus()
      .then(res => {
        const d = res.data?.data;
        if (d?.onboardingCompleted) setAlreadyDone(true);
      })
      .catch(() => {});
  }, []);

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [step]);

  const activeLevels = useMemo(
    () => options.levels.filter(l => l.code !== 'C2' || selfAssessedLevel === 'C1' || selfAssessedLevel === 'C2'),
    [options.levels, selfAssessedLevel]
  );

  const toggleInterest = (code) => {
    setInterests(prev => prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code]);
  };

  const validateStep = () => {
    if (step === 1 && !selfAssessedLevel) { toast.error('Hãy chọn trình độ hiện tại của bạn'); return false; }
    if (step === 2 && !targetLevel) { toast.error('Hãy chọn trình độ mong muốn đạt được'); return false; }
    if (step === 3 && !studyPurpose) { toast.error('Hãy chọn mục đích học tiếng Anh của bạn'); return false; }
    return true;
  };

  const next = () => { if (validateStep()) setStep(s => Math.min(4, s + 1)); };
  const back = () => setStep(s => Math.max(1, s - 1));

  const handleFinish = async () => {
    setSubmitting(true);
    try {
      await onboardingAPI.submit({
        selfAssessedLevel,
        targetLevel,
        targetGoal,
        studyPurpose,
        interests,
        dailyCommitment,
      });
      toast.success("Đã lưu hồ sơ học tập. Bắt đầu bài kiểm tra đầu vào!");
      navigate('/placement-test');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không lưu được hồ sơ. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  const progress = Math.round((step / STEPS.length) * 100);

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.badge}>THIẾT LẬP HỒ SƠ HỌC TẬP</div>
          <h1 style={styles.title}>
            Xin chào{user?.fullName ? `, ${user.fullName}` : ''}<>! <IconHandStop size={16} /></>
          </h1>
          <p style={styles.subtitle}>
            Trả lời vài câu hỏi để chúng tôi cá nhân hóa lộ trình học và bài kiểm tra đầu vào của bạn.
          </p>
        </div>

        {/* Steps indicator */}
        <div style={styles.stepsRow}>
          {STEPS.map((s, idx) => {
            const active = step === s.id;
            const done = step > s.id;
            const Icon = s.icon;
            return (
              <React.Fragment key={s.id}>
                <div style={{ ...styles.stepChip, ...(active ? styles.stepChipActive : done ? styles.stepChipDone : {}) }}>
                  <div style={{ ...styles.stepCircle, ...(active || done ? styles.stepCircleActive : {}) }}>
                    {done ? <IconCheck size={14} strokeWidth={3} /> : <Icon size={14} />}
                  </div>
                  <span style={styles.stepLabel}>{s.title}</span>
                </div>
                {idx < STEPS.length - 1 && <div style={{ ...styles.stepLine, ...(step > s.id ? styles.stepLineDone : {}) }} />}
              </React.Fragment>
            );
          })}
        </div>

        <div style={styles.progressTrack}>
          <div style={{ ...styles.progressFill, width: `${progress}%` }} />
        </div>

        {/* Card */}
        <div style={styles.card}>
          {loadingOptions ? (
            <div style={styles.loadingBox}>
              <IconLoader2 size={28} className="spin" />
              <span>Đang tải lựa chọn...</span>
            </div>
          ) : (
            <>
              {step === 1 && (
                <section>
                  <h2 style={styles.sectionTitle}>Trình độ tiếng Anh hiện tại của bạn?</h2>
                  <p style={styles.sectionHint}>Đừng lo nếu chưa chắc chắn — bài test đầu vào sẽ giúp xác định chính xác.</p>
                  <div style={styles.levelGrid}>
                    {options.levels.map(lv => {
                      const selected = selfAssessedLevel === lv.code;
                      return (
                        <button
                          key={lv.code}
                          type="button"
                          onClick={() => setSelfAssessedLevel(lv.code)}
                          style={{ ...styles.levelCard, ...(selected ? styles.levelCardSelected : {}) }}
                          aria-pressed={selected}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                            <span style={{ display: 'inline-flex' }}><OptionIcon code={lv.icon} size={24} color="var(--brand-blue)" /></span>
                            {selected && <IconCheck size={16} color="var(--brand-blue)" strokeWidth={3} />}
                          </div>
                          <div style={styles.levelCode}>{lv.code}</div>
                          <div style={styles.levelLabel}>{lv.label.replace(`${lv.code} - `, '')}</div>
                          <div style={styles.levelDesc}>{lv.description}</div>
                          <div style={styles.levelToeic}>TOEIC ~ {lv.toeic}</div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {step === 2 && (
                <section>
                  <h2 style={styles.sectionTitle}>Bạn muốn đạt trình độ nào?</h2>
                  <p style={styles.sectionHint}>Chọn mục tiêu phù hợp trong 3 - 6 tháng tới.</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 28 }}>
                    {activeLevels.map(lv => {
                      const selected = targetLevel === lv.code;
                      return (
                        <button
                          key={lv.code}
                          type="button"
                          onClick={() => setTargetLevel(lv.code)}
                          style={{ ...styles.pill, ...(selected ? styles.pillSelected : {}) }}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <OptionIcon code={lv.icon} size={16} /> {lv.code} · TOEIC {lv.toeic}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <h2 style={{ ...styles.sectionTitle, fontSize: '1rem' }}>Mục tiêu chính của bạn là gì?</h2>
                  <div style={styles.optionGrid2}>
                    {options.goals.map(g => {
                      const selected = targetGoal === g.code;
                      return (
                        <button
                          key={g.code}
                          type="button"
                          onClick={() => setTargetGoal(g.code)}
                          style={{ ...styles.optionCard, ...(selected ? styles.optionCardSelected : {}) }}
                        >
                          <span style={{ display: 'inline-flex' }}><OptionIcon code={g.icon} size={20} color="var(--brand-blue)" /></span>
                          <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>{g.label}</span>
                          {selected && <IconCheck size={15} color="var(--brand-blue)" strokeWidth={3} />}
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {step === 3 && (
                <section>
                  <h2 style={styles.sectionTitle}>Bạn học tiếng Anh để làm gì?</h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 28 }}>
                    {options.purposes.map(p => {
                      const selected = studyPurpose === p.code;
                      return (
                        <button
                          key={p.code}
                          type="button"
                          onClick={() => setStudyPurpose(p.code)}
                          style={{ ...styles.listOption, ...(selected ? styles.optionCardSelected : {}) }}
                        >
                          <span style={{ display: 'inline-flex' }}><OptionIcon code={p.icon} size={22} color="var(--brand-blue)" /></span>
                          <span style={{ flex: 1, textAlign: 'left' }}>
                            <span style={{ display: 'block', fontWeight: 800, fontSize: '0.92rem' }}>{p.label}</span>
                            {p.description && (
                              <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
                                {p.description}
                              </span>
                            )}
                          </span>
                          <div style={{ ...styles.radio, ...(selected ? styles.radioActive : {}) }}>
                            {selected && <div style={styles.radioDot} />}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <h2 style={{ ...styles.sectionTitle, fontSize: '1rem' }}>Chủ đề bạn quan tâm (chọn nhiều)</h2>
                  <p style={styles.sectionHint}>Nội dung bài học, từ vựng sẽ ưu tiên các chủ đề này.</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {options.interests.map(it => {
                      const selected = interests.includes(it.code);
                      return (
                        <button
                          key={it.code}
                          type="button"
                          onClick={() => toggleInterest(it.code)}
                          style={{ ...styles.chip, ...(selected ? styles.chipSelected : {}) }}
                        >
                          <OptionIcon code={it.icon} size={15} /> {it.label}
                          {selected && <IconCheck size={13} strokeWidth={3} />}
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {step === 4 && (
                <section>
                  <h2 style={styles.sectionTitle}>Bạn có thể dành bao nhiêu thời gian mỗi ngày?</h2>
                  <p style={styles.sectionHint}>Hệ thống sẽ chia nhỏ bài học để phù hợp quỹ thời gian của bạn.</p>
                  <div style={styles.optionGrid2}>
                    {options.dailyCommitments.map(d => {
                      const selected = dailyCommitment === d.minutes;
                      return (
                        <button
                          key={d.minutes}
                          type="button"
                          onClick={() => setDailyCommitment(d.minutes)}
                          style={{ ...styles.optionCard, ...(selected ? styles.optionCardSelected : {}) }}
                        >
                          <IconClock size={18} color={selected ? 'var(--brand-blue)' : 'var(--text-muted)'} />
                          <span style={{ fontWeight: 800, fontSize: '0.92rem' }}>{d.label}</span>
                          <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', textAlign: 'center' }}>{d.description}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Summary */}
                  <div style={styles.summary}>
                    <div style={styles.summaryTitle}>
                      <IconFlag size={16} color="var(--brand-blue)" /> Tóm tắt hồ sơ của bạn
                    </div>
                    <SummaryRow label="Trình độ hiện tại" value={selfAssessedLevel || '—'} />
                    <SummaryRow label="Mục tiêu" value={`${targetLevel || '—'} · ${options.goals.find(g => g.code === targetGoal)?.label || targetGoal}`} />
                    <SummaryRow label="Mục đích" value={options.purposes.find(p => p.code === studyPurpose)?.label || '—'} />
                    <SummaryRow label="Chủ đề" value={interests.length ? interests.map(c => options.interests.find(i => i.code === c)?.label || c).join(', ') : 'Chưa chọn'} />
                    <SummaryRow label="Thời lượng" value={`${dailyCommitment} phút/ngày`} />
                  </div>

                  <div style={styles.examNote}>
                    <IconTrophy size={18} color="var(--brand-amber)" />
                    <div>
                      <b>Bước tiếp theo: Bài kiểm tra đầu vào chuẩn TOEIC</b>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                        36 câu · 30 phút · gồm Listening (Part 2-4) và Reading (Part 5-7). Kết quả quy đổi thang 10-990.
                      </div>
                    </div>
                  </div>
                </section>
              )}
            </>
          )}

          {/* Footer nav */}
          <div style={styles.footer}>
            <div>
              {step > 1 && (
                <button type="button" onClick={back} style={styles.btnGhost}>
                  <IconArrowLeft size={16} /> Quay lại
                </button>
              )}
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                style={{ ...styles.btnLink }}
              >
                Làm sau
              </button>
              {step < 4 ? (
                <button type="button" onClick={next} style={styles.btnPrimary}>
                  Tiếp tục <IconArrowRight size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinish}
                  disabled={submitting}
                  style={{ ...styles.btnPrimary, opacity: submitting ? 0.7 : 1 }}
                >
                  {submitting ? <><IconLoader2 size={16} className="spin" /> Đang lưu...</> : <>Vào bài kiểm tra <IconChevronRight size={16} /></>}
                </button>
              )}
            </div>
          </div>
        </div>

        {alreadyDone && (
          <div style={styles.alert}>
            Bạn đã hoàn thành khảo sát trước đó. Bạn có thể cập nhật lại hoặc{' '}
            <button type="button" onClick={() => navigate('/placement-test')} style={styles.alertLink}>
              làm bài kiểm tra ngay
            </button>.
          </div>
        )}
      </div>
    </div>
  );
}

function SummaryRow({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: '7px 0', borderBottom: '1px dashed var(--border)' }}>
      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>{label}</span>
      <span style={{ fontSize: '0.84rem', color: 'var(--text)', fontWeight: 700, textAlign: 'right' }}>{value}</span>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100%',
    background: 'var(--bg)',
    padding: '32px 16px 64px',
  },
  container: { maxWidth: 760, margin: '0 auto' },
  header: { textAlign: 'center', marginBottom: 28 },
  badge: {
    display: 'inline-block', fontSize: '0.68rem', fontWeight: 800, letterSpacing: '1.2px',
    color: 'var(--brand-blue)', background: 'var(--brand-blue-light)',
    border: '1px solid var(--brand-blue-border)', borderRadius: 999, padding: '5px 12px', marginBottom: 14,
  },
  title: { fontSize: '1.7rem', fontWeight: 900, color: 'var(--text)', marginBottom: 6 },
  subtitle: { fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, maxWidth: 520, margin: '0 auto' },

  stepsRow: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 14 },
  stepChip: {
    display: 'flex', alignItems: 'center', gap: 7, padding: '6px 10px', borderRadius: 999,
    background: 'var(--card-bg)', border: '1px solid var(--border)',
  },
  stepChipActive: { borderColor: 'var(--brand-blue)', background: 'var(--brand-blue-light)' },
  stepChipDone: { borderColor: 'var(--brand-emerald)', background: 'var(--brand-emerald-light)' },
  stepCircle: {
    width: 22, height: 22, borderRadius: '50%', background: 'var(--bg-soft)',
    color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  stepCircleActive: { background: 'var(--brand-blue)', color: '#fff' },
  stepLabel: { fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-secondary)' },
  stepLine: { width: 22, height: 2, background: 'var(--border)', borderRadius: 2 },
  stepLineDone: { background: 'var(--brand-emerald)' },

  progressTrack: { height: 6, borderRadius: 3, background: 'var(--border)', overflow: 'hidden', marginBottom: 22, maxWidth: 320, margin: '0 auto 22px' },
  progressFill: { height: '100%', background: 'linear-gradient(90deg, var(--brand-blue), var(--brand-purple))', borderRadius: 3, transition: 'width 0.3s ease' },

  card: {
    background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: 18,
    boxShadow: 'var(--shadow-lg)', padding: '26px 24px',
  },
  loadingBox: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: '48px 0', color: 'var(--text-muted)', fontWeight: 600 },

  sectionTitle: { fontSize: '1.15rem', fontWeight: 900, color: 'var(--text)', marginBottom: 6 },
  sectionHint: { fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 18, lineHeight: 1.55 },

  levelGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 10 },
  levelCard: {
    display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-start',
    padding: '14px 14px 12px', borderRadius: 14, background: 'var(--card-bg)',
    border: '1.5px solid var(--border)', cursor: 'pointer', textAlign: 'left',
    transition: 'all 0.15s ease',
  },
  levelCardSelected: {
    borderColor: 'var(--brand-blue)', background: 'var(--brand-blue-light)',
    boxShadow: '0 4px 14px rgba(37, 99, 235, 0.12)',
  },
  levelCode: { fontSize: '1.1rem', fontWeight: 900, color: 'var(--text)' },
  levelLabel: { fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)' },
  levelDesc: { fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.45 },
  levelToeic: { fontSize: '0.68rem', fontWeight: 700, color: 'var(--brand-blue)', background: 'var(--bg-soft)', padding: '2px 7px', borderRadius: 6, marginTop: 2 },

  pill: {
    padding: '9px 14px', borderRadius: 999, border: '1.5px solid var(--border)',
    background: 'var(--card-bg)', color: 'var(--text-secondary)', fontWeight: 700,
    fontSize: '0.82rem', cursor: 'pointer',
  },
  pillSelected: { borderColor: 'var(--brand-blue)', background: 'var(--brand-blue)', color: '#fff' },

  optionGrid2: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 },
  optionCard: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
    padding: '16px 12px', borderRadius: 14, border: '1.5px solid var(--border)',
    background: 'var(--card-bg)', cursor: 'pointer',
  },
  optionCardSelected: { borderColor: 'var(--brand-blue)', background: 'var(--brand-blue-light)' },

  listOption: {
    display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px',
    borderRadius: 14, border: '1.5px solid var(--border)', background: 'var(--card-bg)', cursor: 'pointer',
  },
  radio: {
    width: 20, height: 20, borderRadius: '50%', border: '2px solid var(--border)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  radioActive: { borderColor: 'var(--brand-blue)' },
  radioDot: { width: 10, height: 10, borderRadius: '50%', background: 'var(--brand-blue)' },

  chip: {
    display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 13px',
    borderRadius: 999, border: '1.5px solid var(--border)', background: 'var(--card-bg)',
    color: 'var(--text-secondary)', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer',
  },
  chipSelected: { borderColor: 'var(--brand-blue)', background: 'var(--brand-blue-light)', color: 'var(--brand-blue-dark)' },

  summary: {
    marginTop: 24, padding: '16px 18px', borderRadius: 14,
    background: 'var(--bg-soft)', border: '1px solid var(--border)',
  },
  summaryTitle: { display: 'flex', alignItems: 'center', gap: 7, fontWeight: 800, fontSize: '0.88rem', color: 'var(--text)', marginBottom: 10 },

  examNote: {
    marginTop: 16, padding: '13px 16px', borderRadius: 14, display: 'flex', gap: 10,
    alignItems: 'flex-start', background: 'var(--brand-amber-light)',
    border: '1px solid rgba(245, 158, 11, 0.3)', fontSize: '0.86rem', color: 'var(--text)',
  },

  footer: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 26, flexWrap: 'wrap' },
  btnPrimary: {
    display: 'inline-flex', alignItems: 'center', gap: 7, padding: '11px 22px',
    borderRadius: 12, border: 'none', cursor: 'pointer',
    background: 'var(--brand-blue)', color: '#fff', fontWeight: 800, fontSize: '0.9rem',
    boxShadow: '0 6px 16px rgba(37, 99, 235, 0.25)',
  },
  btnGhost: {
    display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 16px',
    borderRadius: 12, border: '1.5px solid var(--border)', background: 'transparent',
    color: 'var(--text-secondary)', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer',
  },
  btnLink: {
    background: 'none', border: 'none', color: 'var(--text-muted)',
    fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer', textDecoration: 'underline',
  },
  alert: {
    marginTop: 18, padding: '12px 16px', borderRadius: 12, fontSize: '0.82rem',
    background: 'var(--brand-blue-light)', border: '1px solid var(--brand-blue-border)',
    color: 'var(--text-secondary)', textAlign: 'center',
  },
  alertLink: { background: 'none', border: 'none', color: 'var(--brand-blue)', fontWeight: 800, cursor: 'pointer', textDecoration: 'underline', fontSize: '0.82rem' },
};
