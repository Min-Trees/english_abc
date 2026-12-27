import React, { useState, useEffect, useMemo } from 'react';
import { Play, Pause, Subtitles, Mic, RefreshCw, Loader2, CheckCircle, XCircle, Lightbulb } from '../components/icons';
import { aiExerciseAPI } from '../api/aiExerciseApi';
import { toast } from 'react-toastify';
import { IconFileText, IconHeadphones, IconHelp, IconRadio } from '@tabler/icons-react';

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];

const TOPICS = [
  { id: 'daily_conversation', label: 'Giao tiếp hàng ngày' },
  { id: 'travel', label: 'Du lịch' },
  { id: 'business', label: 'Kinh doanh' },
  { id: 'academic', label: 'Học thuật' },
  { id: 'job_interview', label: 'Phỏng vấn' },
  { id: 'news', label: 'Tin tức' },
];

// Tách transcript thành các câu để làm phụ đề
const splitSentences = (text) =>
  (text || '')
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map(s => s.trim())
    .filter(Boolean);

export default function ListeningPage() {
  const [level, setLevel] = useState('B1');
  const [topic, setTopic] = useState('daily_conversation');

  const [exercise, setExercise] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);

  const [playing, setPlaying] = useState(false);
  const [subtitles, setSubtitles] = useState(true);
  const [showTranscript, setShowTranscript] = useState(false);

  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Lấy transcript từ bài tập (nội dung đọc / kịch bản nghe)
  const transcript = useMemo(() => {
    if (!exercise) return '';
    if (exercise.transcript) return exercise.transcript;
    if (exercise.content) return exercise.content;
    const listening = questions.find(q =>
      (q.type || '').toUpperCase().includes('LISTENING') ||
      (q.type || '').toUpperCase().includes('FILL')
    );
    return listening?.content || listening?.text || listening?.question || '';
  }, [exercise, questions]);

  const sentences = useMemo(() => splitSentences(transcript), [transcript]);

  const loadExercise = async () => {
    setLoading(true);
    setResult(null);
    setAnswers({});
    setPlaying(false);
    try {
      const res = await aiExerciseAPI.generateExercise({ skill: 'LISTENING', topic, level });
      if (res.data?.success && res.data?.data) {
        setExercise(res.data.data);
        setQuestions(Array.isArray(res.data.data.questions) ? res.data.data.questions : []);
        toast.success('Đã tạo bài luyện nghe mới');
      } else {
        toast.error(res.data?.message || 'Không thể tạo bài luyện nghe');
      }
    } catch (err) {
      console.error('Failed to generate listening exercise:', err);
      toast.error('Không thể tải bài luyện nghe. Vui lòng thử lại!');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExercise();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async () => {
    if (!exercise?.exerciseId) return;
    setSubmitting(true);
    try {
      const res = await aiExerciseAPI.submitExercise({
        exerciseId: exercise.exerciseId,
        answers,
      });
      if (res.data?.success) {
        setResult(res.data.data.grading || {});
        toast.success('Đã chấm bài luyện nghe');
      } else {
        toast.error(res.data?.message || 'Không thể chấm bài');
      }
    } catch (err) {
      console.error('Failed to submit:', err);
      toast.error('Có lỗi xảy ra khi chấm bài');
    } finally {
      setSubmitting(false);
    }
  };

  const togglePlay = () => {
    // Phát transcript bằng Web Speech API (không có file audio thật cho bài AI sinh)
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      toast.error('Trình duyệt không hỗ trợ phát âm thanh.');
      return;
    }
    if (playing) {
      window.speechSynthesis.cancel();
      setPlaying(false);
      return;
    }
    if (!transcript) {
      toast.error('Chưa có nội dung để phát.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(transcript);
    utterance.lang = 'en-US';
    utterance.rate = 0.95;
    utterance.onend = () => setPlaying(false);
    utterance.onerror = () => setPlaying(false);
    window.speechSynthesis.speak(utterance);
    setPlaying(true);
  };

  // Dừng phát khi rời trang
  useEffect(() => () => {
    if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
  }, []);

  const answeredCount = Object.values(answers).filter(v => v && String(v).trim()).length;

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontWeight: 900, fontSize: '2rem', color: '#1a202c', marginBottom: 4 }}>
          <><IconHeadphones size={16} /> Luyện nghe</>
        </h1>
        <p style={{ color: '#718096', fontWeight: 600 }}>
          Nghe và trả lời câu hỏi — bài được AI sinh theo trình độ và chủ đề của bạn
        </p>
      </div>

      {/* Bộ lọc */}
      <div className="clay-card" style={{ padding: 20, marginBottom: 20, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div style={{ flex: 1, minWidth: 180 }}>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#4a5568', marginBottom: 6 }}>Trình độ</label>
          <select className="clay-input" value={level} onChange={e => setLevel(e.target.value)}>
            {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
        <div style={{ flex: 2, minWidth: 220 }}>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#4a5568', marginBottom: 6 }}>Chủ đề</label>
          <select className="clay-input" value={topic} onChange={e => setTopic(e.target.value)}>
            {TOPICS.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
        </div>
        <button className="clay-btn clay-btn-primary" onClick={loadExercise} disabled={loading}
          style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {loading ? <Loader2 size={16} className="spin" /> : <RefreshCw size={16} />}
          {loading ? 'Đang tạo...' : 'Bài mới'}
        </button>
      </div>

      {loading && (
        <div className="clay-card" style={{ padding: 48, textAlign: 'center', color: '#718096', fontWeight: 600 }}>
          <Loader2 size={28} className="spin" style={{ marginBottom: 12 }} />
          <div>Đang AI soạn bài luyện nghe cho bạn...</div>
        </div>
      )}

      {!loading && exercise && (
        <>
          {/* Audio Player */}
          <div className="clay-card" style={{ padding: 28, marginBottom: 20 }}>
            <h3 style={{ fontWeight: 800, marginBottom: 16, color: '#1a202c' }}>
              <IconRadio size={16} /> {exercise.title || 'Bài luyện nghe'}
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#2563EB', marginLeft: 10 }}>
                {exercise.level} · {exercise.questionCount || questions.length} câu hỏi
              </span>
            </h3>

            {/* Waveform */}
            <div style={{
              height: 56, borderRadius: 12, background: 'linear-gradient(135deg, rgba(59,130,246,0.1), rgba(37, 99, 235,0.1))',
              border: '2px solid rgba(59,130,246,0.2)', marginBottom: 18,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              overflow: 'hidden', position: 'relative',
            }}>
              {Array.from({ length: 50 }, (_, i) => (
                <div key={i} style={{
                  width: 3, height: 20 + Math.abs(Math.sin(i)) * 30,
                  background: playing ? 'rgba(59,130,246,0.6)' : 'rgba(59,130,246,0.18)',
                  borderRadius: 2, margin: '0 1px',
                  transition: 'background 0.3s',
                }} />
              ))}
            </div>

            {/* Phụ đề */}
            {subtitles && sentences.length > 0 && (
              <div style={{
                padding: '16px 24px', borderRadius: 12,
                background: 'rgba(59,130,246,0.06)',
                border: '2px solid rgba(59,130,246,0.15)',
                marginBottom: 18, textAlign: 'center',
              }}>
                {sentences.map((s, i) => (
                  <div key={i} style={{ fontSize: '1rem', color: '#2d3748', fontWeight: 600, lineHeight: 1.8 }}>
                    {s}
                  </div>
                ))}
              </div>
            )}

            {/* Controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
              <button onClick={togglePlay} className="clay-btn"
                style={{ background: '#2563EB22', border: '2px solid #2563EB44', color: '#2563EB', padding: '10px 18px', display: 'flex', alignItems: 'center', gap: 6 }}>
                {playing ? <><Pause size={16} /> Dừng</> : <><Play size={16} /> Phát</>}
              </button>

              <button onClick={() => setSubtitles(!subtitles)} className="clay-btn"
                style={{
                  background: subtitles ? '#3B82F622' : 'transparent',
                  color: subtitles ? '#3B82F6' : '#718096',
                  border: `2px solid ${subtitles ? '#3B82F644' : 'rgba(0,0,0,0.1)'}`,
                  display: 'flex', alignItems: 'center', gap: 6,
                }}>
                <Subtitles size={16} /> Phụ đề
              </button>

              <button onClick={() => setShowTranscript(!showTranscript)} className="clay-btn"
                style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <IconFileText size={16} /> {showTranscript ? 'Ẩn transcript' : 'Xem transcript'}
              </button>
            </div>

            {showTranscript && transcript && (
              <p style={{ marginTop: 16, color: '#4a5568', lineHeight: 2, fontWeight: 600, fontStyle: 'italic' }}>
                {transcript}
              </p>
            )}
          </div>

          {/* Câu hỏi */}
          {questions.length > 0 && (
            <div className="clay-card" style={{ padding: 28, marginBottom: 20 }}>
              <h3 style={{ fontWeight: 800, marginBottom: 18, color: '#1a202c' }}><><IconHelp size={16} /> Câu hỏi</></h3>

              {questions.map((q, qi) => (
                <div key={q.id || qi} style={{ marginBottom: 20, paddingBottom: 20, borderBottom: qi < questions.length - 1 ? '1px solid #e2e8f0' : 'none' }}>
                  <p style={{ fontWeight: 700, color: '#2d3748', marginBottom: 10 }}>
                    {qi + 1}. {q.question || q.text}
                  </p>

                  {Array.isArray(q.options) && q.options.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {q.options.map((opt, oi) => {
                        const answerKey = q.id != null ? `q_${q.id}` : `q_${qi}`;
                        const selected = answers[answerKey] === opt;
                        const qr = result?.questionResults?.find(r => String(r.questionId) === String(q.id ?? qi));
                        // isCorrect is per-question, NOT per-option: only compare against the resolved correct option
                        const correctOpt = qr?.correctOption || qr?.correctAnswer || '';
                        const optLetter = (opt || '').trim().match(/^([A-Za-z])[\.\)]\s*/);
                        const isThisCorrect = !result ? false
                          : optLetter
                            ? optLetter[1].toUpperCase() === String(correctOpt).trim().toUpperCase()
                              || (qr?.correct === true && selected)
                            : opt.trim().toLowerCase() === String(correctOpt).trim().toLowerCase()
                              || (qr?.correct === true && selected);
                        const isThisWrong = !!result && selected && !isThisCorrect;
                        const borderColor = isThisCorrect ? '#16a34a' : isThisWrong ? '#dc2626'
                          : selected ? '#2563EB' : 'rgba(0,0,0,0.08)';
                        const bg = isThisCorrect ? 'rgba(22,163,74,0.08)' : isThisWrong ? 'rgba(220,38,38,0.08)'
                          : selected ? 'rgba(37,99,235,0.06)' : '#fff';
                        return (
                          <button key={oi} onClick={() => setAnswers(a => ({ ...a, [answerKey]: opt }))}
                            style={{
                              textAlign: 'left', padding: '10px 14px', borderRadius: 10, cursor: 'pointer',
                              border: `2px solid ${borderColor}`,
                              background: bg,
                              fontWeight: (selected || isThisCorrect) ? 700 : 500, color: '#2d3748',
                              display: 'flex', alignItems: 'center', gap: 8,
                            }}>
                            {isThisCorrect && <CheckCircle size={16} color="#16a34a" />}
                            {isThisWrong && <XCircle size={16} color="#dc2626" />}
                            <span style={{ flex: 1 }}>{opt}</span>
                            {isThisCorrect && <span style={{ fontSize: '0.75rem', color: '#16a34a', fontWeight: 700 }}>Đáp án đúng</span>}
                            {isThisWrong && <span style={{ fontSize: '0.75rem', color: '#dc2626', fontWeight: 700 }}>Bạn chọn</span>}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <textarea className="clay-textarea" placeholder="Nhập câu trả lời của bạn..."
                      value={answers[q.id != null ? `q_${q.id}` : `q_${qi}`] || ''}
                      onChange={e => setAnswers(a => ({ ...a, [q.id != null ? `q_${q.id}` : `q_${qi}`]: e.target.value }))}
                      style={{ minHeight: 80 }} />
                  )}
                </div>
              ))}

              <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                <button className="clay-btn clay-btn-primary" onClick={handleSubmit}
                  disabled={submitting || answeredCount === 0}
                  style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {submitting ? <Loader2 size={16} className="spin" /> : <CheckCircle size={16} />}
                  Nộp bài ({answeredCount}/{questions.length})
                </button>
                {result?.score !== undefined && (
                  <span style={{ fontWeight: 800, color: '#2563EB', fontSize: '1.05rem' }}>
                    Điểm: {result.score}{result.totalCount ? ` (${result.correctCount}/${result.totalCount})` : ''}
                    {result.xpEarned ? ` · +${result.xpEarned} XP` : ''}
                  </span>
                )}
              </div>

              {result?.feedback && (
                <div style={{ marginTop: 16, padding: 16, borderRadius: 12, background: 'rgba(37, 99, 235,0.06)', border: '2px solid rgba(37, 99, 235,0.15)' }}>
                  <h4 style={{ fontWeight: 800, color: '#2563EB', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Lightbulb size={16} /> Nhận xét
                  </h4>
                  <p style={{ color: '#4a5568', lineHeight: 1.8, fontWeight: 600 }}>{result.feedback}</p>
                  {Array.isArray(result.suggestions) && result.suggestions.length > 0 && (
                    <ul style={{ marginTop: 10, paddingLeft: 20, color: '#4a5568', lineHeight: 1.9 }}>
                      {result.suggestions.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  )}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {!loading && !exercise && (
        <div className="clay-card" style={{ padding: 48, textAlign: 'center', color: '#718096', fontWeight: 600 }}>
          <Mic size={30} style={{ marginBottom: 12 }} />
          <div>Chưa có bài luyện nghe. Nhấn "Bài mới" để AI tạo cho bạn.</div>
        </div>
      )}

      <style>{`
        @keyframes abc-spin { to { transform: rotate(360deg); } }
        .spin { animation: abc-spin 0.9s linear infinite; }
      `}</style>
    </div>
  );
}
