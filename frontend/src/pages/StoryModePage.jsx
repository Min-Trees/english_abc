import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { storyAPI } from '../api/api';
import PageHeader from '../components/ui/PageHeader';
import { LoadingState, EmptyState } from '../components/ui/StateBlocks';
import { IconArrowLeft, IconArrowRight, IconBarbell, IconBook2, IconBooks, IconCheck, IconCircleCheck, IconCircleX, IconHandClick, IconTrophy, IconX } from '@tabler/icons-react';

function ProgressBar({ value, max }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div style={{ height: 8, background: '#eef2ff', borderRadius: 999, overflow: 'hidden', width: '100%' }}>
      <div style={{ height: '100%', width: `${pct}%`, background: '#2563eb', borderRadius: 999 }} />
    </div>
  );
}

export default function StoryModePage() {
  const { storyId } = useParams();
  const navigate = useNavigate();
  const [stories, setStories] = useState([]);
  const [currentStory, setCurrentStory] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [score, setScore] = useState(null);
  const [completed, setCompleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (storyId) {
      loadStory();
    } else {
      loadAllStories();
    }
  }, [storyId]);

  const loadAllStories = async () => {
    setLoading(true);
    try {
      const res = await storyAPI.getAll();
      if (res.data.success) {
        setStories(res.data.data || []);
      }
    } catch {
      setError('Không thể kết nối máy chủ');
    } finally {
      setLoading(false);
    }
  };

  const loadStory = async () => {
    setLoading(true);
    setError(null);
    setSelectedAnswer(null);
    setFeedback(null);
    try {
      const res = await storyAPI.getById(Number(storyId));
      if (res.data.success) {
        const data = res.data.data;
        setCurrentStory(data);
        setCurrentStep(data.currentStep || 0);
        setCompleted(data.completed || false);
        if (data.completed) {
          setScore(data.score);
        }
      } else {
        setError(res.data.message || 'Không tìm thấy truyện');
      }
    } catch {
      setError('Không tải được truyện');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = async (option) => {
    if (selectedAnswer || submitting) return;
    setSelectedAnswer(option);
    setSubmitting(true);

    try {
      const res = await storyAPI.submitAnswer(Number(storyId), currentStep + 1, option);
      if (res.data.success) {
        const data = res.data.data;
        setFeedback({
          correct: data.correct,
          correctAnswer: data.correctAnswer,
          explanation: data.explanation,
          isLastStep: data.isLastStep,
          score: data.score,
          correctCount: data.correctCount,
          totalSteps: data.totalSteps,
        });

        if (data.isLastStep) {
          setTimeout(() => {
            setCompleted(true);
            setScore(data.score);
            setCurrentStory((prev) => ({ ...prev, completed: true, score: data.score }));
          }, 1500);
        }
      }
    } catch {
      setSelectedAnswer(null);
      setFeedback(null);
    } finally {
      setSubmitting(false);
    }
  };

  const goNextStep = () => {
    if (feedback?.isLastStep) {
      setCompleted(true);
      setScore(feedback.score);
      return;
    }
    setCurrentStep((s) => s + 1);
    setSelectedAnswer(null);
    setFeedback(null);
  };

  const currentStepData = currentStory?.steps?.[currentStep];
  const steps = currentStory?.steps || [];
  const options = currentStepData?.options || [];

  if (loading) {
    return (
      <div className="page-wrap">
        <PageHeader title="Story Mode" subtitle="Học tiếng Anh qua truyện tương tác" />
        <LoadingState message="Đang tải truyện..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-wrap" style={{ textAlign: 'center' }}>
        <EmptyState icon={<IconBook2 size={20} />} title="Có lỗi" subtitle={error} action={<button type="button" className="clay-btn clay-btn-primary" onClick={() => navigate('/stories')}>Về danh sách</button>} />
      </div>
    );
  }

  if (!storyId) {
    return (
      <div className="page-wrap">
        <PageHeader title="Story Mode" subtitle="Học tiếng Anh qua truyện tương tác" />
        {stories.length === 0 ? (
          <EmptyState icon={<IconBooks size={20} />} title="Chưa có truyện" subtitle="Quay lại sau nhé." />
        ) : (
          <div className="grid-auto">
            {stories.map((story) => (
              <div key={story.id} className="clay-card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ height: 90, background: '#eff6ff', borderBottom: '1px solid #dbeafe', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.2rem' }}>
                  <IconBook2 size={16} />
                </div>
                <div style={{ padding: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <span style={{ padding: '2px 8px', borderRadius: 999, background: '#eff6ff', border: '1px solid #dbeafe', color: '#1d4ed8', fontSize: '0.72rem', fontWeight: 700 }}>
                      {story.level || 'A1'}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{story.estimatedMinutes} phút • {story.totalSteps} bước</span>
                  </div>
                  <h3 style={{ color: '#0f172a', margin: '0 0 6px', fontSize: '1rem', fontWeight: 800 }}>{story.title}</h3>
                  <p style={{ color: '#64748b', margin: '0 0 12px', fontSize: '0.85rem', lineHeight: 1.5 }}>{story.description}</p>
                  <Link
                    to={`/stories/${story.id}`}
                    style={{ display: 'block', textAlign: 'center', padding: '9px', borderRadius: 10, background: '#2563eb', color: '#fff', textDecoration: 'none', fontWeight: 700, fontSize: '0.88rem' }}
                  >
                    <>Đọc tiếp <IconArrowRight size={16} /></>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (completed || score !== null) {
    return (
      <div className="page-wrap" style={{ maxWidth: 640, textAlign: 'center' }}>
        <div style={{ fontSize: '3.5rem', marginBottom: 12 }}>
          {score >= 80 ? <IconTrophy size={16} /> : score >= 50 ? <IconHandClick size={16} /> : <IconBarbell size={16} />}
        </div>
        <h1 style={{ color: '#0f172a', fontSize: '1.6rem', marginBottom: 4, fontWeight: 800 }}>
          {score >= 80 ? 'Xuất sắc!' : score >= 50 ? 'Tốt lắm!' : 'Cố gắng thêm nhé!'}
        </h1>
        <div style={{ fontSize: '2.4rem', fontWeight: 800, color: '#1d4ed8', marginBottom: 20 }}>
          {score}%
        </div>
        <div className="clay-card" style={{ padding: 20, marginBottom: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, textAlign: 'left' }}>
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: 12 }}>
              <div style={{ color: '#64748b', fontSize: '0.8rem' }}>Đúng</div>
              <div style={{ color: '#1d4ed8', fontSize: '1.4rem', fontWeight: 800 }}>
                {currentStory?.correctCount ?? feedback?.correctCount ?? 0}
              </div>
            </div>
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: 12 }}>
              <div style={{ color: '#64748b', fontSize: '0.8rem' }}>Tổng</div>
              <div style={{ color: '#0f172a', fontSize: '1.4rem', fontWeight: 800 }}>
                {steps.length}
              </div>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <Link to="/stories" className="clay-btn" style={{ textDecoration: 'none' }}>Tất cả truyện</Link>
          <button type="button" onClick={loadStory} className="clay-btn clay-btn-primary">Đọc lại</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrap" style={{ maxWidth: 720 }}>
      <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <Link to="/stories" style={{ color: '#2563eb', textDecoration: 'none', fontSize: '0.88rem', fontWeight: 600 }}>
            <><IconArrowLeft size={16} /> Tất cả truyện</>
          </Link>
          <h1 style={{ margin: '4px 0 0', fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>
            {currentStory?.title}
          </h1>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ color: '#64748b', fontSize: '0.8rem' }}>Bước {currentStep + 1}/{steps.length}</div>
          <div style={{ color: '#1d4ed8', fontWeight: 700, fontSize: '0.88rem' }}>
            {currentStory?.correctCount || 0} đúng
          </div>
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <ProgressBar value={currentStep + 1} max={steps.length} />
      </div>

      {currentStepData && (
        <div className="clay-card" style={{ padding: 22, marginBottom: 16 }}>
          {currentStepData.imageUrl && (
            <img src={currentStepData.imageUrl} alt="" style={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 10, marginBottom: 12 }} />
          )}
          <div style={{ fontSize: '1rem', color: '#0f172a', lineHeight: 1.8, marginBottom: currentStepData.question ? 16 : 0 }}>
            {currentStepData.content}
          </div>

          {currentStepData.question && (
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: 14 }}>
              <div style={{ color: '#1d4ed8', fontWeight: 700, fontSize: '0.9rem', marginBottom: 10 }}>
                {currentStepData.question}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {options.map((opt, i) => {
                  const label = ['A', 'B', 'C'][i];
                  const isSelected = selectedAnswer === label;
                  const isCorrect = feedback?.correctAnswer === label;
                  const isWrong = isSelected && feedback && !feedback.correct;

                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => !feedback && handleAnswer(label)}
                      disabled={!!feedback}
                      style={{
                        padding: '12px 14px',
                        borderRadius: 10,
                        background: isCorrect ? '#eff6ff' : '#ffffff',
                        border: `1px solid ${isCorrect ? '#2563eb' : isWrong ? '#fca5a5' : isSelected ? '#2563eb' : '#e2e8f0'}`,
                        color: '#0f172a',
                        textAlign: 'left',
                        cursor: feedback ? 'default' : 'pointer',
                        fontWeight: 600,
                        fontSize: '0.92rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                      }}
                    >
                      <span style={{ width: 26, height: 26, borderRadius: '50%', background: isSelected || isCorrect ? '#2563eb' : '#f1f5f9', color: isSelected || isCorrect ? '#fff' : '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.78rem', flexShrink: 0 }}>
                        {label}
                      </span>
                      {opt}
                      {isCorrect && <span style={{ marginLeft: 'auto', color: '#2563eb' }}><IconCheck size={16} /></span>}
                      {isWrong && <span style={{ marginLeft: 'auto', color: '#dc2626' }}><IconX size={16} /></span>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {feedback && (
        <div className="clay-card" style={{ padding: 18, marginBottom: 16, borderColor: feedback.correct ? '#bfdbfe' : '#fecaca' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <span style={{ fontSize: '1.3rem' }}>{feedback.correct ? <IconCircleCheck size={16} /> : <IconCircleX size={16} />}</span>
            <span style={{ fontWeight: 700, color: feedback.correct ? '#1d4ed8' : '#dc2626', fontSize: '0.95rem' }}>
              {feedback.correct ? 'Đúng rồi!' : 'Chưa đúng'}
            </span>
          </div>
          {!feedback.correct && (
            <div style={{ color: '#0f172a', marginBottom: 6, fontSize: '0.9rem' }}>
              Đáp án đúng: <strong style={{ color: '#1d4ed8' }}>{feedback.correctAnswer}</strong>
            </div>
          )}
          {feedback.explanation && (
            <div style={{ color: '#64748b', fontSize: '0.88rem', lineHeight: 1.5 }}>
              {feedback.explanation}
            </div>
          )}
          <button
            type="button"
            onClick={goNextStep}
            className="clay-btn clay-btn-primary"
            style={{ marginTop: 12 }}
          >
            {feedback.isLastStep ? 'Xem kết quả' : <>Tiếp <IconArrowRight size={16} /></>}
          </button>
        </div>
      )}
    </div>
  );
}
