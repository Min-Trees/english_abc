import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { placementAPI } from '../api/api';
import {
  IconAward, IconBook, IconCheck, IconChevronLeft, IconChevronRight,
  IconClock, IconFileText, IconHeadphones, IconLoader2, IconSparkles,
  IconTarget, IconTrophy, IconVolume, IconX,
} from '../components/icons';

const LEVEL_CONFIG = {
  A1: { label: 'Beginner', color: 'var(--brand-emerald)', bg: 'var(--brand-emerald-light)' },
  A2: { label: 'Elementary', color: 'var(--brand-blue)', bg: 'var(--brand-blue-light)' },
  B1: { label: 'Intermediate', color: 'var(--brand-purple)', bg: 'var(--brand-purple-light)' },
  B2: { label: 'Upper Intermediate', color: 'var(--brand-amber)', bg: 'var(--brand-amber-light)' },
  C1: { label: 'Advanced', color: 'var(--brand-rose)', bg: 'var(--brand-rose-light)' },
  C2: { label: 'Proficiency', color: 'var(--brand-rose)', bg: 'var(--brand-rose-light)' },
};

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function formatTime(seconds) {
  const m = Math.floor(Math.max(0, seconds) / 60);
  const s = Math.max(0, seconds) % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function PlacementTestPage() {
  const navigate = useNavigate();

  const [stage, setStage] = useState('intro'); // intro | exam | result
  const [questions, setQuestions] = useState([]);
  const [examMeta, setExamMeta] = useState(null);
  const [loading, setLoading] = useState(true);

  const [answers, setAnswers] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30 * 60);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [showNavigator, setShowNavigator] = useState(false);

  const submittedRef = useRef(false);

  // ---- Load đề ----
  useEffect(() => {
    document.title = 'Kiểm tra đầu vào - ABC English';
    placementAPI.getQuestions()
      .then(res => {
        const payload = res.data || {};
        setQuestions(payload.data || []);
        setExamMeta(payload.exam || null);
        if (payload.exam?.timeLimitSeconds) setTimeLeft(payload.exam.timeLimitSeconds);
      })
      .catch(() => toast.error('Không tải được đề kiểm tra. Vui lòng thử lại.'))
      .finally(() => setLoading(false));
  }, []);

  // ---- Timer ----
  useEffect(() => {
    if (stage !== 'exam') return undefined;
    if (timeLeft <= 0) {
      submitExam(true);
      return undefined;
    }
    const id = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, timeLeft]);

  const currentQ = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const progressPct = questions.length ? Math.round(((currentIndex + 1) / questions.length) * 100) : 0;

  // ---- Nhóm câu theo part ----
  const partGroups = useMemo(() => {
    const groups = [];
    questions.forEach((q, idx) => {
      const last = groups[groups.length - 1];
      if (!last || last.part !== q.part) {
        groups.push({ part: q.part, title: q.partTitle, section: q.section, start: idx, count: 1 });
      } else {
        last.count++;
      }
    });
    return groups;
  }, [questions]);

  const handlePlayAudio = (text) => {
    if (!text || typeof window === 'undefined') return;
    if (!('speechSynthesis' in window)) {
      toast.info('Trình duyệt không hỗ trợ phát audio. Hãy mở transcript bên dưới.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    utterance.onstart = () => setIsPlayingAudio(true);
    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);
    window.speechSynthesis.speak(utterance);
  };

  const selectOption = (opt) => {
    if (!currentQ) return;
    setAnswers(prev => ({ ...prev, [currentQ.id]: opt }));
  };

  const submitExam = async (auto = false) => {
    if (submittedRef.current) return;
    const unanswered = questions.length - Object.keys(answers).length;
    if (!auto && unanswered > 0) {
      // eslint-disable-next-line no-alert
      const ok = window.confirm(`Bạn còn ${unanswered} câu chưa trả lời. Vẫn nộp bài?`);
      if (!ok) return;
    }
    submittedRef.current = true;
    setSubmitting(true);
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    try {
      const res = await placementAPI.submit({ answers });
      setResult(res.data);
      setStage('result');
      toast.success(auto ? 'Hết giờ - bài đã được nộp tự động!' : 'Đã nộp bài và phân tích trình độ!');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      submittedRef.current = false;
      toast.error(err.response?.data?.error || 'Có lỗi khi nộp bài. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  const startExam = () => {
    setStage('exam');
    setTimeLeft(examMeta?.timeLimitSeconds || 30 * 60);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div style={styles.centerBox}>
        <IconLoader2 size={34} className="spin" color="var(--brand-blue)" />
        <h3 style={styles.loadingTitle}>Đang tải đề kiểm tra chuẩn TOEIC...</h3>
        <p style={styles.loadingHint}>Listening (Part 2-4) · Reading (Part 5-7)</p>
      </div>
    );
  }

  if (stage === 'intro') {
    const parts = examMeta?.parts || [];
    return (
      <div style={{ maxWidth: 820, margin: '0 auto', padding: '8px 0 40px' }}>
        <div style={styles.introHero}>
          <div style={styles.introBadge}>
            <IconTrophy size={14} /> PLACEMENT TEST · TOEIC FORMAT
          </div>
          <h1 style={styles.introTitle}>Bài kiểm tra đầu vào</h1>
          <p style={styles.introSubtitle}>
            Đề thi mô phỏng cấu trúc TOEIC Listening &amp; Reading giúp xác định chính xác trình độ CEFR
            và xây dựng lộ trình học cá nhân hóa cho bạn.
          </p>

          <div style={styles.metaRow}>
            <div style={styles.metaCard}>
              <IconBook size={19} color="var(--brand-blue)" />
              <div>
                <div style={styles.metaValue}>{examMeta?.totalQuestions || questions.length}</div>
                <div style={styles.metaLabel}>câu hỏi</div>
              </div>
            </div>
            <div style={styles.metaCard}>
              <IconClock size={19} color="var(--brand-purple)" />
              <div>
                <div style={styles.metaValue}>{Math.round((examMeta?.timeLimitSeconds || 1800) / 60)}</div>
                <div style={styles.metaLabel}>phút</div>
              </div>
            </div>
            <div style={styles.metaCard}>
              <IconHeadphones size={19} color="var(--brand-emerald)" />
              <div>
                <div style={styles.metaValue}>{examMeta?.listeningCount ?? 13}</div>
                <div style={styles.metaLabel}>câu Listening</div>
              </div>
            </div>
            <div style={styles.metaCard}>
              <IconTarget size={19} color="var(--brand-amber)" />
              <div>
                <div style={styles.metaValue}>{examMeta?.readingCount ?? 23}</div>
                <div style={styles.metaLabel}>câu Reading</div>
              </div>
            </div>
          </div>
        </div>

        <div style={styles.card}>
          <h3 style={styles.cardHeading}>Cấu trúc đề thi</h3>
          <div style={styles.partList}>
            {parts.map(p => (
              <div key={p.part} style={styles.partRow}>
                <div style={{
                  ...styles.partTag,
                  background: p.section === 'LISTENING' ? 'var(--brand-emerald-light)' : 'var(--brand-blue-light)',
                  color: p.section === 'LISTENING' ? 'var(--brand-emerald)' : 'var(--brand-blue)',
                }}>
                  {p.section === 'LISTENING' ? <IconHeadphones size={13} /> : <IconBook size={13} />}
                  {p.section === 'LISTENING' ? 'Nghe' : 'Đọc'}
                </div>
                <div style={{ flex: 1, fontWeight: 700, fontSize: '0.88rem', color: 'var(--text)' }}>{p.title}</div>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>{p.questionCount} câu</div>
              </div>
            ))}
          </div>

          <div style={styles.noteBox}>
            <IconSparkles size={16} color="var(--brand-amber)" />
            <div style={{ fontSize: '0.8rem', lineHeight: 1.6, color: 'var(--text-secondary)' }}>
              <b>Lưu ý:</b> Phần Listening phát audio qua trình duyệt (nhấn nút Nghe). Bạn có thể chuyển câu tự do
              và quay lại kiểm tra. Khi hết giờ, bài sẽ được nộp tự động.
            </div>
          </div>

          <button type="button" onClick={startExam} style={styles.startBtn}>
            <IconSparkles size={17} /> Bắt đầu làm bài
          </button>
          <button type="button" onClick={() => navigate('/dashboard')} style={styles.skipBtn}>
            Để sau - quay về Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (stage === 'result' && result) {
    const level = result.level || result.cefrLevel || 'B1';
    const info = LEVEL_CONFIG[level] || LEVEL_CONFIG.B1;
    const breakdown = result.skillBreakdown || {};

    return (
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '8px 0 48px' }}>
        <div style={styles.resultHero}>
          <div style={{ ...styles.awardCircle, background: info.bg, color: info.color }}>
            <IconAward size={38} />
          </div>
          <h1 style={styles.resultTitle}>Kết quả kiểm tra đầu vào</h1>
          <p style={styles.resultSubtitle}>Bài test chuẩn TOEIC đã phân tích trình độ của bạn</p>

          <div style={styles.scoreRow}>
            <div style={{ textAlign: 'center' }}>
              <div style={styles.scoreLabel}>TOEIC SCORE</div>
              <div style={{ ...styles.scoreValue, color: info.color }}>{result.toeicScore}</div>
              <div style={styles.scoreMax}>/ 990</div>
            </div>
            <div style={styles.scoreDivider} />
            <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ ...styles.cefrPill, background: info.bg, color: info.color }}>
                CEFR {level} · {info.label}
              </div>
              <div style={styles.scoreDetail}>
                Đúng <b>{result.correctCount}/{result.totalQuestions}</b> câu ({result.percentage}%)
              </div>
              <div style={styles.scoreDetail}>
                Listening: <b>{result.listeningScaled}</b> · Reading: <b>{result.readingScaled}</b>
              </div>
            </div>
          </div>
        </div>

        <div style={styles.card}>
          <h3 style={styles.cardHeading}>Phân tích theo kỹ năng</h3>
          {[
            { key: 'listening', label: 'Nghe hiểu (Listening)', color: 'var(--brand-emerald)' },
            { key: 'reading', label: 'Đọc hiểu (Reading)', color: 'var(--brand-blue)' },
            { key: 'grammar', label: 'Ngữ pháp', color: 'var(--brand-purple)' },
            { key: 'vocabulary', label: 'Từ vựng', color: 'var(--brand-amber)' },
            { key: 'comprehension', label: 'Đọc hiểu đoạn văn', color: 'var(--brand-rose)' },
          ].map(row => {
            const data = breakdown[row.key];
            const pct = data?.percent ?? 0;
            return (
              <div key={row.key} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text)' }}>{row.label}</span>
                  <span style={{ fontSize: '0.8rem', fontWeight: 800, color: row.color }}>
                    {pct}% {data ? `(${data.correct}/${data.total})` : ''}
                  </span>
                </div>
                <div style={styles.barTrack}>
                  <div style={{ ...styles.barFill, width: `${pct}%`, background: row.color }} />
                </div>
              </div>
            );
          })}

          {(result.strengths?.length > 0 || result.weaknesses?.length > 0) && (
            <div style={styles.swGrid}>
              {result.strengths?.length > 0 && (
                <div style={{ ...styles.swCard, background: 'var(--brand-emerald-light)', borderColor: 'rgba(16,185,129,0.3)' }}>
                  <div style={{ ...styles.swTitle, color: 'var(--brand-emerald)' }}>
                    <IconCheck size={14} /> Điểm mạnh
                  </div>
                  {result.strengths.map(s => <div key={s} style={styles.swItem}>• {s}</div>)}
                </div>
              )}
              {result.weaknesses?.length > 0 && (
                <div style={{ ...styles.swCard, background: 'var(--brand-rose-light)', borderColor: 'rgba(244,63,94,0.3)' }}>
                  <div style={{ ...styles.swTitle, color: 'var(--brand-rose)' }}>
                    <IconX size={14} /> Cần cải thiện
                  </div>
                  {result.weaknesses.map(s => <div key={s} style={styles.swItem}>• {s}</div>)}
                </div>
              )}
            </div>
          )}

          {result.levelGuide && (
            <div style={styles.levelGuide}>
              <div style={{ fontWeight: 800, fontSize: '0.88rem', marginBottom: 4 }}>
                Trình độ {level} tương ứng TOEIC {result.levelGuide.range}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                {result.levelGuide.description}
              </div>
            </div>
          )}

          {result.mistakesRecorded > 0 && (
            <div style={{ ...styles.noteBox, background: 'var(--brand-rose-light)', borderColor: 'rgba(244,63,94,0.25)' }}>
              <IconTarget size={16} color="var(--brand-rose)" />
              <div style={{ fontSize: '0.8rem', lineHeight: 1.6, color: 'var(--text-secondary)' }}>
                Đã lưu <b>{result.mistakesRecorded} câu làm sai</b> vào <b>Sổ tay lỗi sai</b> để bạn ôn tập lại trong lộ trình.
              </div>
            </div>
          )}

          <button type="button" onClick={() => navigate('/recommendations')} style={styles.startBtn}>
            <IconSparkles size={17} /> Xem lộ trình cá nhân hóa
          </button>
          <button type="button" onClick={() => navigate('/dashboard')} style={styles.skipBtn}>
            Vào Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!currentQ) {
    return (
      <div style={styles.centerBox}>
        <p style={{ color: 'var(--text-secondary)' }}>Không có câu hỏi nào. Vui lòng thử lại sau.</p>
      </div>
    );
  }

  const lowTime = timeLeft <= 300;

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '4px 0 40px' }}>
      {/* Exam header */}
      <div style={styles.examHeader}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span style={styles.examTitleSmall}>PLACEMENT TEST</span>
          <span style={{
            ...styles.sectionTag,
            background: currentQ.section === 'LISTENING' ? 'var(--brand-emerald-light)' : 'var(--brand-blue-light)',
            color: currentQ.section === 'LISTENING' ? 'var(--brand-emerald)' : 'var(--brand-blue)',
          }}>
            {currentQ.section === 'LISTENING' ? <IconHeadphones size={12} /> : <IconBook size={12} />}
            {currentQ.partTitle}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ ...styles.timer, ...(lowTime ? styles.timerLow : {}) }}>
            <IconClock size={15} /> {formatTime(timeLeft)}
          </div>
          <button type="button" onClick={() => setShowNavigator(v => !v)} style={styles.navToggle}>
            {answeredCount}/{questions.length}
          </button>
        </div>
      </div>

      <div style={styles.progressTrackThin}>
        <div style={{ ...styles.progressFillThin, width: `${progressPct}%` }} />
      </div>

      {/* Navigator */}
      {showNavigator && (
        <div style={styles.navigatorPanel}>
          <div style={styles.navigatorTitle}>Danh sách câu hỏi</div>
          {partGroups.map(g => (
            <div key={g.part} style={{ marginBottom: 10 }}>
              <div style={styles.navGroupLabel}>{g.title}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {questions.slice(g.start, g.start + g.count).map((q, i) => {
                  const idx = g.start + i;
                  const isAnswered = !!answers[q.id];
                  const isCurrent = idx === currentIndex;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => { setCurrentIndex(idx); setShowNavigator(false); }}
                      style={{
                        ...styles.navPill,
                        ...(isCurrent ? styles.navPillCurrent : isAnswered ? styles.navPillAnswered : {}),
                      }}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Question card */}
      <div style={styles.questionCard}>
        <div style={styles.questionMeta}>
          <span style={styles.qNumber}>Câu {currentIndex + 1}/{questions.length}</span>
          <span style={styles.qLevel}>{currentQ.level}</span>
        </div>

        {currentQ.audioScript && (
          <div style={styles.audioBox}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: '0.84rem', color: 'var(--brand-emerald)' }}>
                <IconHeadphones size={16} /> Nghe đoạn audio
              </div>
              <button
                type="button"
                onClick={() => handlePlayAudio(currentQ.audioScript)}
                disabled={isPlayingAudio}
                style={{ ...styles.playBtn, opacity: isPlayingAudio ? 0.65 : 1 }}
              >
                <IconVolume size={16} /> {isPlayingAudio ? 'Đang phát...' : 'Phát audio'}
              </button>
            </div>
            <details style={{ marginTop: 10 }}>
              <summary style={{ cursor: 'pointer', fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                Transcript (mở nếu không nghe được)
              </summary>
              <p style={{ fontSize: '0.82rem', marginTop: 8, color: 'var(--text-secondary)', whiteSpace: 'pre-line', lineHeight: 1.6 }}>
                {currentQ.audioScript}
              </p>
            </details>
          </div>
        )}

        {currentQ.passage && (
          <div style={styles.passageBox}>
            <div style={styles.passageLabel}><IconFileText size={13} /> Đoạn văn</div>
            <p style={{ ...styles.passageText, whiteSpace: 'pre-line' }}>{currentQ.passage}</p>
          </div>
        )}

        <h2 style={styles.questionText}>{currentQ.question}</h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          {currentQ.options.map((opt, idx) => {
            const selected = answers[currentQ.id] === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => selectOption(opt)}
                style={{ ...styles.optionBtn, ...(selected ? styles.optionBtnSelected : {}) }}
              >
                <span style={{ ...styles.optionLetter, ...(selected ? styles.optionLetterSelected : {}) }}>
                  {OPTION_LETTERS[idx]}
                </span>
                <span style={{ flex: 1, textAlign: 'left' }}>{opt}</span>
                {selected && <IconCheck size={17} color="var(--brand-blue)" strokeWidth={3} />}
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <button
          type="button"
          onClick={() => setCurrentIndex(i => Math.max(0, i - 1))}
          disabled={currentIndex === 0}
          style={{ ...styles.navBtn, opacity: currentIndex === 0 ? 0.4 : 1 }}
        >
          <IconChevronLeft size={16} /> Câu trước
        </button>

        {currentIndex < questions.length - 1 ? (
          <button
            type="button"
            onClick={() => setCurrentIndex(i => Math.min(questions.length - 1, i + 1))}
            style={styles.navBtnPrimary}
          >
            Câu tiếp <IconChevronRight size={16} />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => submitExam(false)}
            disabled={submitting}
            style={{ ...styles.submitBtn, opacity: submitting ? 0.7 : 1 }}
          >
            {submitting
              ? <><IconLoader2 size={16} className="spin" /> Đang chấm...</>
              : <><IconSparkles size={16} /> Nộp bài</>}
          </button>
        )}
      </div>

      {currentIndex < questions.length - 1 && (
        <button type="button" onClick={() => submitExam(false)} disabled={submitting} style={styles.quickSubmit}>
          Nộp bài sớm ({answeredCount}/{questions.length} đã làm)
        </button>
      )}
    </div>
  );
}

const styles = {
  centerBox: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: '80px 20px', textAlign: 'center' },
  loadingTitle: { fontSize: '1.15rem', fontWeight: 800, color: 'var(--text)' },
  loadingHint: { fontSize: '0.85rem', color: 'var(--text-muted)' },

  introHero: {
    background: 'linear-gradient(135deg, var(--brand-blue) 0%, var(--brand-purple) 100%)',
    borderRadius: 20, padding: '32px 28px 24px', color: '#fff', marginBottom: 16,
    boxShadow: '0 12px 32px rgba(37, 99, 235, 0.25)',
  },
  introBadge: {
    display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.68rem', fontWeight: 800,
    letterSpacing: '1px', background: 'rgba(255,255,255,0.18)', padding: '5px 12px',
    borderRadius: 999, marginBottom: 14,
  },
  introTitle: { fontSize: '1.9rem', fontWeight: 900, marginBottom: 8, letterSpacing: '-0.5px' },
  introSubtitle: { fontSize: '0.9rem', lineHeight: 1.65, opacity: 0.92, maxWidth: 560, marginBottom: 22 },
  metaRow: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 10 },
  metaCard: {
    display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(255,255,255,0.95)',
    borderRadius: 14, padding: '12px 14px', color: 'var(--text)',
  },
  metaValue: { fontSize: '1.25rem', fontWeight: 900, lineHeight: 1.1 },
  metaLabel: { fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', marginTop: 2 },

  card: {
    background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: 18,
    padding: '24px 22px', boxShadow: 'var(--shadow)',
  },
  cardHeading: { fontSize: '1rem', fontWeight: 900, color: 'var(--text)', marginBottom: 14 },
  partList: { display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 },
  partRow: {
    display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px',
    borderRadius: 11, background: 'var(--bg-soft)', border: '1px solid var(--border)',
  },
  partTag: {
    display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.68rem',
    fontWeight: 800, padding: '3px 8px', borderRadius: 6, flexShrink: 0,
  },
  noteBox: {
    display: 'flex', alignItems: 'flex-start', gap: 9, padding: '12px 14px',
    borderRadius: 12, background: 'var(--brand-amber-light)',
    border: '1px solid rgba(245,158,11,0.3)', marginBottom: 18,
  },
  startBtn: {
    width: '100%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    padding: '14px 20px', borderRadius: 13, border: 'none', cursor: 'pointer',
    background: 'var(--brand-blue)', color: '#fff', fontWeight: 800, fontSize: '0.95rem',
    boxShadow: '0 8px 20px rgba(37,99,235,0.3)',
  },
  skipBtn: {
    width: '100%', marginTop: 10, padding: '10px', borderRadius: 12, border: 'none',
    background: 'transparent', color: 'var(--text-muted)', fontWeight: 700,
    fontSize: '0.82rem', cursor: 'pointer', textDecoration: 'underline',
  },

  resultHero: {
    background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: 20,
    padding: '30px 26px', textAlign: 'center', marginBottom: 16, boxShadow: 'var(--shadow-lg)',
  },
  awardCircle: {
    width: 72, height: 72, borderRadius: '50%', display: 'inline-flex',
    alignItems: 'center', justifyContent: 'center', marginBottom: 14,
  },
  resultTitle: { fontSize: '1.5rem', fontWeight: 900, color: 'var(--text)', marginBottom: 4 },
  resultSubtitle: { fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: 22 },
  scoreRow: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, flexWrap: 'wrap' },
  scoreLabel: { fontSize: '0.65rem', fontWeight: 800, letterSpacing: '1.4px', color: 'var(--text-muted)', marginBottom: 2 },
  scoreValue: { fontSize: '3rem', fontWeight: 900, lineHeight: 1 },
  scoreMax: { fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700 },
  scoreDivider: { width: 1, height: 64, background: 'var(--border)' },
  cefrPill: { display: 'inline-block', fontSize: '0.8rem', fontWeight: 800, padding: '5px 12px', borderRadius: 999 },
  scoreDetail: { fontSize: '0.82rem', color: 'var(--text-secondary)' },

  barTrack: { height: 7, borderRadius: 4, background: 'var(--border)', overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4, transition: 'width 0.6s ease' },
  swGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px,1fr))', gap: 10, marginTop: 16 },
  swCard: { padding: '12px 14px', borderRadius: 12, border: '1px solid' },
  swTitle: { display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.8rem', fontWeight: 800, marginBottom: 6 },
  swItem: { fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.6 },
  levelGuide: {
    marginTop: 16, padding: '13px 15px', borderRadius: 12,
    background: 'var(--brand-blue-light)', border: '1px solid var(--brand-blue-border)',
  },

  examHeader: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    gap: 10, flexWrap: 'wrap', marginBottom: 10,
  },
  examTitleSmall: { fontSize: '0.66rem', fontWeight: 900, letterSpacing: '1.2px', color: 'var(--text-muted)' },
  sectionTag: { display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.7rem', fontWeight: 800, padding: '4px 9px', borderRadius: 7 },
  timer: { display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.85rem', fontWeight: 900, color: 'var(--text)', background: 'var(--bg-soft)', padding: '5px 11px', borderRadius: 9 },
  timerLow: { color: 'var(--brand-rose)', background: 'var(--brand-rose-light)' },
  navToggle: {
    fontSize: '0.78rem', fontWeight: 800, color: 'var(--brand-blue)',
    background: 'var(--brand-blue-light)', border: '1px solid var(--brand-blue-border)',
    padding: '5px 11px', borderRadius: 9, cursor: 'pointer',
  },
  progressTrackThin: { height: 5, borderRadius: 3, background: 'var(--border)', overflow: 'hidden', marginBottom: 16 },
  progressFillThin: { height: '100%', background: 'linear-gradient(90deg, var(--brand-blue), var(--brand-purple))', transition: 'width 0.25s ease' },

  navigatorPanel: {
    background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: 14,
    padding: '14px 16px', marginBottom: 16, boxShadow: 'var(--shadow)',
  },
  navigatorTitle: { fontSize: '0.82rem', fontWeight: 800, color: 'var(--text)', marginBottom: 10 },
  navGroupLabel: { fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: 6 },
  navPill: {
    width: 30, height: 30, borderRadius: 8, border: '1px solid var(--border)',
    background: 'var(--card-bg)', color: 'var(--text-muted)', fontWeight: 700,
    fontSize: '0.74rem', cursor: 'pointer',
  },
  navPillCurrent: { background: 'var(--brand-blue)', borderColor: 'var(--brand-blue)', color: '#fff' },
  navPillAnswered: { background: 'var(--brand-emerald-light)', borderColor: 'rgba(16,185,129,0.4)', color: 'var(--brand-emerald)' },

  questionCard: {
    background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: 18,
    padding: '22px 20px', boxShadow: 'var(--shadow)', marginBottom: 16,
  },
  questionMeta: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 },
  qNumber: { fontSize: '0.72rem', fontWeight: 800, color: 'var(--text-muted)' },
  qLevel: { fontSize: '0.66rem', fontWeight: 800, color: 'var(--brand-blue)', background: 'var(--brand-blue-light)', padding: '2px 7px', borderRadius: 5 },
  audioBox: {
    padding: '13px 14px', borderRadius: 12, background: 'var(--bg-soft)',
    border: '1px solid var(--border)', marginBottom: 16,
  },
  playBtn: {
    display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 14px',
    borderRadius: 9, border: '1px solid var(--brand-emerald)', background: 'var(--card-bg)',
    color: 'var(--brand-emerald)', fontWeight: 800, fontSize: '0.78rem', cursor: 'pointer',
  },
  passageBox: {
    padding: '14px 16px', borderRadius: 12, background: 'var(--bg-soft)',
    border: '1px solid var(--border)', marginBottom: 16,
  },
  passageLabel: {
    display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.7rem', fontWeight: 800,
    color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 8,
  },
  passageText: { fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.75 },
  questionText: { fontSize: '1.02rem', fontWeight: 800, color: 'var(--text)', lineHeight: 1.55, marginBottom: 18 },
  optionBtn: {
    display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px',
    borderRadius: 12, border: '1.5px solid var(--border)', background: 'var(--card-bg)',
    color: 'var(--text)', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  optionBtnSelected: {
    borderColor: 'var(--brand-blue)', background: 'var(--brand-blue-light)',
    color: 'var(--brand-blue-dark)', fontWeight: 700,
    boxShadow: '0 2px 10px rgba(37,99,235,0.12)',
  },
  optionLetter: {
    width: 26, height: 26, borderRadius: 7, background: 'var(--bg-soft)',
    color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 800, fontSize: '0.76rem', flexShrink: 0,
  },
  optionLetterSelected: { background: 'var(--brand-blue)', color: '#fff' },

  navBtn: {
    display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 16px',
    borderRadius: 11, border: '1.5px solid var(--border)', background: 'var(--card-bg)',
    color: 'var(--text-secondary)', fontWeight: 700, fontSize: '0.84rem', cursor: 'pointer',
  },
  navBtnPrimary: {
    display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 20px',
    borderRadius: 11, border: 'none', background: 'var(--brand-blue)', color: '#fff',
    fontWeight: 800, fontSize: '0.84rem', cursor: 'pointer',
  },
  submitBtn: {
    display: 'inline-flex', alignItems: 'center', gap: 6, padding: '11px 22px',
    borderRadius: 11, border: 'none', cursor: 'pointer', color: '#fff', fontWeight: 800,
    fontSize: '0.86rem', background: 'linear-gradient(135deg, var(--brand-blue), var(--brand-purple))',
  },
  quickSubmit: {
    display: 'block', margin: '16px auto 0', background: 'none', border: 'none',
    color: 'var(--text-muted)', fontSize: '0.78rem', fontWeight: 700,
    cursor: 'pointer', textDecoration: 'underline',
  },
};
