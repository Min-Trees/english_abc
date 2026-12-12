import { useState, useEffect } from 'react';
import { agentAPI } from '../api/api';
import { Sparkles, CheckCircle2, AlertTriangle, Lightbulb, RefreshCw, BookOpen } from './icons';
import { IconBookmarks, IconCheck, IconClipboardText, IconRobot } from '@tabler/icons-react';

const S = {
  container: { padding: '24px', maxWidth: 850, margin: '0 auto' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  titleBox: { display: 'flex', alignItems: 'center', gap: 10 },
  title: { fontSize: '1.25rem', fontWeight: 800, color: '#1a202c', margin: 0 },
  badge: { fontSize: '0.8rem', background: '#ede9fe', color: '#6d28d9', padding: '4px 10px', borderRadius: 12, fontWeight: 700 },
  instructions: {
    background: '#f8fafc',
    borderRadius: 14,
    padding: 16,
    fontSize: '0.92rem',
    color: '#334155',
    marginBottom: 16,
    border: '1px solid #e2e8f0',
    lineHeight: 1.6,
  },
  questionBox: {
    fontSize: '1.05rem',
    fontWeight: 700,
    color: '#1e293b',
    marginBottom: 14,
    lineHeight: 1.6,
  },
  textarea: {
    width: '100%',
    minHeight: 240,
    padding: 18,
    borderRadius: 14,
    border: '2px solid #e2e8f0',
    fontSize: '1rem',
    lineHeight: 1.7,
    fontFamily: 'inherit',
    resize: 'vertical',
    outline: 'none',
    transition: 'border-color 0.2s',
    boxSizing: 'border-box',
    background: '#ffffff',
  },
  wordCountBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '0.85rem',
    marginTop: 8,
    color: '#64748b',
    fontWeight: 600,
  },
  btnGrade: {
    padding: '12px 28px',
    borderRadius: 12,
    border: 'none',
    background: '#2563eb',
    color: 'white',
    fontWeight: 700,
    cursor: 'pointer',
    fontSize: '0.98rem',
    boxShadow: '0 4px 14px rgba(139, 92, 246, 0.35)',
    marginTop: 16,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
  },
  btnDisabled: { opacity: 0.5, cursor: 'not-allowed', boxShadow: 'none' },
  gradingBox: {
    marginTop: 24,
    padding: 24,
    borderRadius: 16,
    background: 'white',
    boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
    border: '1px solid #e2e8f0',
  },
  gradingHeader: { display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 },
  scoreCircle: {
    width: 80,
    height: 80,
    borderRadius: '50%',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.6rem',
    fontWeight: 900,
    flexShrink: 0,
  },
  feedbackTitle: { fontWeight: 800, color: '#1a202c', marginBottom: 8, fontSize: '0.98rem' },
  feedbackText: { color: '#334155', lineHeight: 1.7, fontSize: '0.93rem', margin: 0 },
  detailsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginTop: 16 },
  detailCard: { padding: '12px 16px', borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' },
  detailLabel: { fontSize: '0.78rem', color: '#64748b', fontWeight: 700, marginBottom: 4 },
  detailScore: { fontSize: '1.2rem', fontWeight: 900, color: '#1a202c' },
  detailComment: { fontSize: '0.82rem', color: '#475569', marginTop: 4, lineHeight: 1.4 },
  strengthBox: { marginTop: 16, padding: '14px 18px', borderRadius: 12, background: '#f0fdf4', border: '1px solid #bbf7d0' },
  weaknessBox: { marginTop: 10, padding: '14px 18px', borderRadius: 12, background: '#fef2f2', border: '1px solid #fecaca' },
  suggestionsBox: { marginTop: 10, padding: '14px 18px', borderRadius: 12, background: '#eff6ff', border: '1px solid #bfdbfe' },
  listTitle: { fontSize: '0.85rem', fontWeight: 800, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 },
  listItem: { fontSize: '0.88rem', color: '#334155', marginBottom: 4, lineHeight: 1.5 },
};

export default function Essay({ question, answer, onAnswer, result, grading, onGrade }) {
  const [text, setText] = useState(answer || '');
  const [localGrading, setLocalGrading] = useState(false);
  const [localResult, setLocalResult] = useState(null);

  useEffect(() => {
    if (answer && !text) {
      setText(answer);
    }
  }, [answer]);

  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
  const minWords = 30;

  const handleGradeAction = async () => {
    if (onGrade) {
      onGrade();
      return;
    }

    if (wordCount < minWords) return;
    setLocalGrading(true);
    try {
      const res = await agentAPI.scoreAnswer({
        skillType: 'WRITING',
        userText: text,
        prompt: question?.question || question?.content || 'Essay writing task',
      });
      const c = res.data?.content || res.data;
      setLocalResult({
        aiScore: c.score,
        aiFeedback: c.feedback,
        aiDetails: c.criteria || [],
        strengths: c.strengths || [],
        areasForImprovement: c.areasForImprovement || [],
        suggestions: c.suggestions ? [c.suggestions] : [],
      });
    } catch (err) {
      console.error('Essay grading error:', err);
    } finally {
      setLocalGrading(false);
    }
  };

  const effectiveResult = result || localResult;
  const isGradingNow = grading || localGrading;

  const aiScore = effectiveResult?.aiScore ?? effectiveResult?.score;
  const aiFeedback = effectiveResult?.aiFeedback ?? effectiveResult?.feedback;
  const aiDetails = effectiveResult?.aiDetails ?? effectiveResult?.criteria ?? [];
  const strengths = effectiveResult?.strengths ?? [];
  const weaknesses = effectiveResult?.areasForImprovement ?? effectiveResult?.weaknesses ?? [];
  const suggestions = effectiveResult?.suggestions ?? [];

  const getScoreColor = (score) => {
    if (score === null || score === undefined) return '#64748b';
    if (score >= 8) return '#10b981';
    if (score >= 6) return '#2563eb';
    return '#dc2626';
  };

  return (
    <div style={S.container}>
      <div style={S.header}>
        <div style={S.titleBox}>
          <span style={{ fontSize: '1.5rem' }}><IconBookmarks size={16} /></span>
          <h2 style={S.title}>Viết bài luận (Essay)</h2>
        </div>
        <span style={S.badge}>AI Essay Grading</span>
      </div>

      {question?.content && (
        <div style={S.instructions}>
          <strong><><IconClipboardText size={16} /> Yêu cầu bài luận:</></strong> {question.content}
        </div>
      )}

      <div style={S.questionBox}>
        {question?.question || 'Viết một bài luận hoàn chỉnh trả lời chủ đề sau:'}
      </div>

      <textarea
        style={{
          ...S.textarea,
          borderColor: wordCount >= minWords ? '#3b82f6' : '#e2e8f0',
        }}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          if (onAnswer) onAnswer(e.target.value);
        }}
        placeholder={`Viết bài luận của bạn ở đây bằng tiếng Anh (tối thiểu ${minWords} từ)...\n- Giới thiệu (Introduction)\n- Thân bài (Body paragraphs)\n- Kết luận (Conclusion)`}
        disabled={effectiveResult !== null}
      />

      <div style={S.wordCountBar}>
        <span style={{ color: wordCount >= minWords ? '#7c3aed' : '#dc2626' }}>
          {wordCount} từ {wordCount >= minWords ? <><IconCheck size={16} /> Đạt yêu cầu số lượng từ</> : `(tối thiểu ${minWords} từ)`}
        </span>
        {effectiveResult && (
          <button
            type="button"
            onClick={() => { setLocalResult(null); }}
            style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.82rem' }}
          >
            <RefreshCw size={13} /> Chấm lại
          </button>
        )}
      </div>

      {!effectiveResult && (
        <button
          style={{
            ...S.btnGrade,
            ...(wordCount < minWords || isGradingNow ? S.btnDisabled : {}),
          }}
          onClick={handleGradeAction}
          disabled={wordCount < minWords || isGradingNow}
          type="button"
        >
          <Sparkles size={18} />
          {isGradingNow ? <><IconRobot size={16} /> AI đang phân tích bài luận...</> : <><IconRobot size={16} /> Chấm bài luận bằng AI</>}
        </button>
      )}

      {isGradingNow && (
        <div style={{ ...S.gradingBox, opacity: 0.85, textAlign: 'center', padding: 40 }}>
          <div style={{ fontSize: '2.5rem', marginBottom: 12 }}><IconRobot size={16} /></div>
          <div style={{ color: '#1e293b', fontWeight: 700, fontSize: '1.05rem', marginBottom: 6 }}>
            AI đang chấm bài luận theo tiêu chuẩn học thuật...
          </div>
          <div style={{ color: '#64748b', fontSize: '0.85rem' }}>
            Đánh giá Task Achievement, Coherence & Cohesion, Lexical Resource, và Grammatical Range & Accuracy
          </div>
        </div>
      )}

      {effectiveResult && (
        <div style={S.gradingBox}>
          <div style={S.gradingHeader}>
            <div style={{ ...S.scoreCircle, background: `linear-gradient(135deg, ${getScoreColor(aiScore)}, ${getScoreColor(aiScore)}cc)` }}>
              {aiScore != null ? Number(aiScore).toFixed(1) : '?'}
            </div>
            <div>
              <div style={S.feedbackTitle}>Kết quả chấm bài luận</div>
              <div style={{ color: '#64748b', fontSize: '0.85rem' }}>Thang điểm: 0 - 10 (Chuẩn CEFR/IELTS)</div>
            </div>
          </div>

          {aiFeedback && (
            <div style={{ marginBottom: 18 }}>
              <div style={S.feedbackTitle}>Nhận xét từ AI Examiner</div>
              <p style={S.feedbackText}>{aiFeedback}</p>
            </div>
          )}

          {aiDetails.length > 0 && (
            <div style={{ marginBottom: 18 }}>
              <div style={S.feedbackTitle}>Chi tiết theo tiêu chí đánh giá</div>
              <div style={S.detailsGrid}>
                {aiDetails.map((d, i) => (
                  <div key={i} style={S.detailCard}>
                    <div style={S.detailLabel}>{d.criterion || 'Tiêu chí'}</div>
                    <div style={S.detailScore}>{d.score != null ? `${d.score}/10` : '-'}</div>
                    {d.comment && <div style={S.detailComment}>{d.comment}</div>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {strengths.length > 0 && (
            <div style={S.strengthBox}>
              <div style={{ ...S.listTitle, color: '#166534' }}>
                <CheckCircle2 size={16} /> Điểm mạnh của bài viết
              </div>
              {strengths.map((s, i) => (
                <div key={i} style={S.listItem}>• {typeof s === 'string' ? s : JSON.stringify(s)}</div>
              ))}
            </div>
          )}

          {weaknesses.length > 0 && (
            <div style={S.weaknessBox}>
              <div style={{ ...S.listTitle, color: '#991b1b' }}>
                <AlertTriangle size={16} /> Các điểm cần cải thiện
              </div>
              {weaknesses.map((w, i) => (
                <div key={i} style={S.listItem}>• {typeof w === 'string' ? w : JSON.stringify(w)}</div>
              ))}
            </div>
          )}

          {suggestions.length > 0 && (
            <div style={S.suggestionsBox}>
              <div style={{ ...S.listTitle, color: '#1e40af' }}>
                <Lightbulb size={16} /> Lời khuyên nâng cao điểm số
              </div>
              {suggestions.map((s, i) => (
                <div key={i} style={S.listItem}>• {typeof s === 'string' ? s : JSON.stringify(s)}</div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
