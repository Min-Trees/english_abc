import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { recommendationAPI, personalizationAPI } from '../api/api';
import { useNavigate } from 'react-router-dom';
import {
  Brain, Sparkles, Target, CheckCircle, Clock,
  RefreshCw, ArrowRight, Check, Settings,
  RotateCcw, ShieldAlert, Zap, TrendingUp
} from '../components/icons';
import { toast } from 'react-toastify';
import { SkillBar, LoadingState } from '../components/ui';
import { IconArrowRight, IconBrain, IconBulb, IconCheck, IconTarget, IconX } from '@tabler/icons-react';

export default function RecommendationPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // State
  const [activeTab, setActiveTab] = useState('daily'); // 'daily', 'mistakes', 'goals'
  const [data, setData] = useState(null);
  const [dailyPlan, setDailyPlan] = useState(null);
  const [mistakes, setMistakes] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Re-quiz state
  const [quizMode, setQuizMode] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [quizResult, setQuizResult] = useState(null);

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [recRes, planRes, mistakesRes, profileRes] = await Promise.all([
        recommendationAPI.get().catch(() => null),
        personalizationAPI.getDailyPlan().catch(() => null),
        personalizationAPI.getMistakes().catch(() => null),
        personalizationAPI.getProfile().catch(() => null),
      ]);
      if (recRes?.data) setData(recRes.data);
      if (planRes?.data?.data) setDailyPlan(planRes.data.data);
      if (mistakesRes?.data?.data) setMistakes(mistakesRes.data.data);
      if (profileRes?.data?.data) setProfile(profileRes.data.data);
    } catch (err) {
      console.error('Error loading recommendations:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await loadAll();
      toast.success('Đã làm mới phân tích & kế hoạch thích ứng từ AI!');
    } catch (err) {
      toast.error('Có lỗi xảy ra khi làm mới lộ trình.');
    } finally {
      setRefreshing(false);
    }
  };

  const handleGoalUpdate = async (goal, commitment) => {
    try {
      const res = await personalizationAPI.updateProfile({
        targetGoal: goal,
        dailyTimeCommitment: commitment,
      });
      if (res?.data?.data) {
        setProfile(res.data.data);
        toast.success(`Đã cập nhật mục tiêu: ${goal} (${commitment} phút/ngày)`);
        // Refresh daily plan
        const planRes = await personalizationAPI.getDailyPlan();
        if (planRes?.data?.data) setDailyPlan(planRes.data.data);
      }
    } catch (err) {
      toast.error('Lỗi khi cập nhật mục tiêu');
    }
  };

  const handleResolveMistake = async (id) => {
    try {
      await personalizationAPI.resolveMistake(id);
      setMistakes(prev => prev.map(m => m.id === id ? { ...m, resolved: true } : m));
      toast.success('Đã đánh dấu đã sửa câu sai!');
    } catch (err) {
      toast.error('Không thể cập nhật lỗi');
    }
  };

  const handleStartReQuiz = async () => {
    try {
      const res = await personalizationAPI.getMistakeQuiz();
      if (res?.data?.data && res.data.data.length > 0) {
        setQuizQuestions(res.data.data);
        setQuizIndex(0);
        setSelectedAnswer('');
        setQuizResult(null);
        setQuizMode(true);
      } else {
        toast.info('Bạn chưa có câu hỏi sai nào cần ôn tập!');
      }
    } catch (err) {
      toast.error('Không thể tải bài tập ôn tập');
    }
  };

  const handleQuizAnswer = (answer) => {
    setSelectedAnswer(answer);
    const curr = quizQuestions[quizIndex];
    const isCorrect = answer.trim().toLowerCase() === curr.correctAnswer.trim().toLowerCase();
    setQuizResult(isCorrect);
    if (isCorrect) {
      handleResolveMistake(curr.id);
    }
  };

  const handleNextQuizQuestion = () => {
    if (quizIndex < quizQuestions.length - 1) {
      setQuizIndex(quizIndex + 1);
      setSelectedAnswer('');
      setQuizResult(null);
    } else {
      toast.success("Chúc mừng bạn đã hoàn thành bài ôn tập Sổ tay lỗi sai!");
      setQuizMode(false);
    }
  };

  if (loading) {
    return (
      <div className="page-wrap">
        <LoadingState
          icon={<IconBrain size={20} />}
          title="AI đang phân tích tiến trình học tập của bạn..."
          subtitle="Đánh giá điểm số 4 kỹ năng và tối ưu hóa lộ trình cá nhân hóa"
        />
      </div>
    );
  }

  const unresolvedMistakes = mistakes.filter(m => !m.resolved);

  return (
    <div className="page-wrap">
      {/* Hero Header Banner */}
      <div className="recommendation-hero-card">
        <div className="recommendation-hero-left">
          <div className="recommendation-title-row">
            <div className="recommendation-icon-box">
              <Brain size={22} />
            </div>
            <h1 className="recommendation-hero-title">Lộ trình Cá nhân hóa</h1>
            <span className="recommendation-hero-tag">AI Adaptive Hub · {profile?.currentCefrLevel || user?.level || 'B1'}</span>
          </div>
          <p className="recommendation-hero-desc">
            Hệ thống AI tự động tối ưu nhiệm vụ hàng ngày, lặp lại ngắt quãng (SRS) và bù đắp lỗ hổng kiến thức.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className="recommendation-refresh-btn"
          aria-label="Làm mới phân tích AI"
        >
          <RefreshCw size={14} style={{ animation: refreshing ? 'spin 1s infinite linear' : 'none' }} />
          <span>{refreshing ? 'Đang cập nhật...' : 'Làm mới phân tích AI'}</span>
        </button>
      </div>

      {/* Navigation Sub-Tabs: Zero-wrap Pill Bar with smooth horizontal swipe */}
      <div className="mobile-pill-bar" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'daily'}
          onClick={() => setActiveTab('daily')}
          className={`pill-tab ${activeTab === 'daily' ? 'active' : ''}`}
        >
          <Zap size={15} />
          <span>Hôm nay ({dailyPlan?.tasks?.length || 3})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'mistakes'}
          onClick={() => setActiveTab('mistakes')}
          className={`pill-tab ${activeTab === 'mistakes' ? 'active' : ''}`}
        >
          <ShieldAlert size={15} />
          <span>Sổ tay lỗi sai</span>
          {unresolvedMistakes.length > 0 && (
            <span className="pill-badge">
              {unresolvedMistakes.length}
            </span>
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'goals'}
          onClick={() => setActiveTab('goals')}
          className={`pill-tab ${activeTab === 'goals' ? 'active' : ''}`}
        >
          <Target size={15} />
          <span>Mục tiêu & Năng lực</span>
        </button>
      </div>

      {/* TAB 1: DAILY ADAPTIVE PLAN */}
      {activeTab === 'daily' && (
        <>
          {/* AI Daily Insight */}
          <div
            className="clay-card"
            style={{
              padding: 16,
              marginBottom: 20,
              background: 'var(--brand-blue-light)',
              border: '1px solid var(--brand-blue-border)',
            }}
          >
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: 'var(--brand-blue)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Sparkles size={18} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 800, color: 'var(--brand-blue)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>
                  Lời khuyên AI · Trình độ {profile?.currentCefrLevel || user?.level || 'B1'}
                </div>
                <p style={{ margin: 0, color: 'var(--text)', lineHeight: 1.55, fontSize: '0.88rem' }}>
                  {dailyPlan?.aiRecommendation || data?.aiInsight || "Hôm nay hãy ưu tiên giải quyết các câu sai trong Sổ tay lỗi sai và hoàn thành lượt ôn từ vựng theo chu kỳ SM-2."}
                </p>
              </div>
            </div>
          </div>

          {/* 3 Core Micro-Tasks */}
          <h3 style={{ fontWeight: 800, marginBottom: 14, color: 'var(--text)', fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Zap size={18} color="var(--brand-blue)" />
            3 Nhiệm vụ thích ứng hôm nay
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 28 }}>
            {dailyPlan?.tasks?.map((task, i) => (
              <div
                key={task.id || i}
                className="adaptive-task-card"
              >
                <div className="task-header-row">
                  <span
                    className="task-step-tag"
                    style={{
                      background: i === 0 ? 'var(--brand-blue-light)' : i === 1 ? 'var(--brand-rose-light)' : 'var(--brand-amber-light)',
                      color: i === 0 ? 'var(--brand-blue)' : i === 1 ? 'var(--brand-rose)' : 'var(--brand-amber)',
                    }}
                  >
                    Nhiệm vụ #{i + 1}
                  </span>
                  <span className="task-time-pill">
                    <Clock size={13} /> {task.duration}
                  </span>
                </div>

                <h4 className="task-card-title">{task.title}</h4>

                <p className="task-card-desc">
                  {task.description}
                </p>

                <button
                  type="button"
                  onClick={() => {
                    if (task.route === '/recommendations') {
                      setActiveTab('mistakes');
                    } else {
                      navigate(task.route);
                    }
                  }}
                  className="task-start-btn"
                >
                  <span>Bắt đầu ngay</span> <ArrowRight size={15} />
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      {/* TAB 2: MISTAKE BANK (SỔ TAY LỖI SAI) */}
      {activeTab === 'mistakes' && (
        <div>
          {quizMode ? (
            /* Re-Quiz Mode (Làm bài tập Rửa hận) */
            <div className="clay-card" style={{ padding: 28, maxWidth: 700, margin: '0 auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <span style={{ fontWeight: 800, color: 'var(--brand-blue)', fontSize: '0.88rem' }}>
                  <><IconTarget size={16} /> BÀI TẬP RỬA HẬN (</>{quizIndex + 1}/{quizQuestions.length})
                </span>
                <button
                  type="button"
                  onClick={() => setQuizMode(false)}
                  className="clay-btn"
                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                >
                  Thoát bài tập
                </button>
              </div>

              <div style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text)', marginBottom: 20 }}>
                {quizQuestions[quizIndex]?.question}
              </div>

              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 8 }}>
                  Lịch sử câu sai của bạn: <span style={{ color: 'var(--brand-rose)', textDecoration: 'line-through' }}>{quizQuestions[quizIndex]?.wrongAnswerHistory}</span>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <input
                    type="text"
                    value={selectedAnswer}
                    onChange={(e) => setSelectedAnswer(e.target.value)}
                    placeholder="Nhập câu trả lời chính xác..."
                    className="clay-input"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && selectedAnswer && quizResult === null) {
                        handleQuizAnswer(selectedAnswer);
                      }
                    }}
                  />
                  {quizResult === null && (
                    <button
                      type="button"
                      onClick={() => handleQuizAnswer(selectedAnswer)}
                      disabled={!selectedAnswer}
                      className="clay-btn clay-btn-primary"
                      style={{ padding: '8px 20px', whiteSpace: 'nowrap' }}
                    >
                      Kiểm tra
                    </button>
                  )}
                </div>
              </div>

              {quizResult !== null && (
                <div
                  style={{
                    padding: 16,
                    borderRadius: 12,
                    background: quizResult ? 'var(--brand-emerald-light)' : 'var(--brand-rose-light)',
                    border: `1px solid ${quizResult ? 'var(--brand-emerald)' : 'var(--brand-rose)'}`,
                    marginBottom: 20,
                  }}
                >
                  <div style={{ fontWeight: 800, color: quizResult ? 'var(--brand-emerald)' : 'var(--brand-rose)', marginBottom: 6 }}>
                    {quizResult ? <><IconCheck size={16} /> Chính xác! Bạn đã ghi nhớ thành công.</> : "Chưa đúng! Đáp án đúng là:" + quizQuestions[quizIndex]?.correctAnswer}
                  </div>
                  <div style={{ fontSize: '0.88rem', color: 'var(--text)', lineHeight: 1.5 }}>
                    <IconBulb size={16} /> <b>Giải thích:</b> {quizQuestions[quizIndex]?.explanation}
                  </div>
                </div>
              )}

              {quizResult !== null && (
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    onClick={handleNextQuizQuestion}
                    className="clay-btn clay-btn-primary"
                    style={{ padding: '10px 24px' }}
                  >
                    {quizIndex < quizQuestions.length - 1 ? <>Câu tiếp theo <IconArrowRight size={16} /></> : <>Hoàn thành bài tập <IconCheck size={16} /></>}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <h3 style={{ fontWeight: 800, color: 'var(--text)', margin: 0, fontSize: '1.15rem' }}>
                    Sổ Tay Lỗi Sai (Mistake Bank)
                  </h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
                    Tự động lưu trữ các câu bạn từng làm sai để ôn tập lại theo nguyên tắc bù đắp lỗ hổng.
                  </p>
                </div>
                {unresolvedMistakes.length > 0 && (
                  <button
                    type="button"
                    onClick={handleStartReQuiz}
                    className="clay-btn clay-btn-primary"
                    style={{ padding: '11px 22px', gap: 8, fontWeight: 700, borderRadius: 12 }}
                  >
                    <RotateCcw size={16} /> Làm bài tập Rửa hận ({unresolvedMistakes.length} câu)
                  </button>
                )}
              </div>

              {mistakes.length === 0 ? (
                <div className="clay-card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>
                  <CheckCircle size={48} color="var(--brand-emerald)" style={{ margin: '0 auto 12px' }} />
                  <h4>Sổ tay của bạn đang trống!</h4>
                  <p>Mỗi khi làm bài kiểm tra hoặc bài tập mà chọn sai, câu hỏi sẽ tự động được gom vào đây.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {mistakes.map((m) => (
                    <div
                      key={m.id}
                      className="clay-card"
                      style={{
                        padding: 18,
                        borderRadius: 16,
                        opacity: m.resolved ? 0.65 : 1,
                        borderLeft: `4px solid ${m.resolved ? 'var(--brand-emerald)' : 'var(--brand-rose)'}`,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                        <span style={{
                          fontSize: '0.74rem',
                          fontWeight: 800,
                          padding: '3px 8px',
                          borderRadius: 6,
                          background: 'var(--bg-soft)',
                          color: 'var(--text-muted)',
                        }}>
                          {m.questionType} · #{m.errorTag}
                        </span>
                        {m.resolved ? (
                          <span style={{ fontSize: '0.8rem', color: 'var(--brand-emerald)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <CheckCircle size={15} /> Đã khắc phục
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleResolveMistake(m.id)}
                            className="clay-btn"
                            style={{ padding: '5px 12px', fontSize: '0.78rem', borderRadius: 8, fontWeight: 700 }}
                          >
                            <Check size={13} /> Đã hiểu
                          </button>
                        )}
                      </div>

                      <div style={{ fontSize: '0.98rem', fontWeight: 700, color: 'var(--text)', marginBottom: 12, lineHeight: 1.5 }}>
                        {m.questionContent}
                      </div>

                      {/* Clean 2-column Pill Grid for Answers */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 8, marginBottom: 12 }}>
                        <div style={{
                          padding: '8px 12px',
                          borderRadius: 10,
                          background: 'var(--brand-rose-light)',
                          border: '1px solid var(--brand-rose-border, rgba(239, 68, 68, 0.2))'
                        }}>
                          <div style={{ fontSize: '0.72rem', color: 'var(--brand-rose)', fontWeight: 800, textTransform: 'uppercase' }}><><IconX size={16} /> Bạn đã chọn:</></div>
                          <div style={{ fontWeight: 800, color: 'var(--brand-rose)', textDecoration: 'line-through', fontSize: '0.92rem', marginTop: 2 }}>{m.userWrongAnswer}</div>
                        </div>
                        <div style={{
                          padding: '8px 12px',
                          borderRadius: 10,
                          background: 'var(--brand-emerald-light)',
                          border: '1px solid var(--brand-emerald-border, rgba(16, 185, 129, 0.2))'
                        }}>
                          <div style={{ fontSize: '0.72rem', color: 'var(--brand-emerald)', fontWeight: 800, textTransform: 'uppercase' }}><><IconCheck size={16} /> Đáp án đúng:</></div>
                          <div style={{ fontWeight: 800, color: 'var(--brand-emerald)', fontSize: '0.92rem', marginTop: 2 }}>{m.correctAnswer}</div>
                        </div>
                      </div>

                      <div style={{
                        padding: '10px 14px',
                        borderRadius: 10,
                        background: 'var(--bg-soft)',
                        fontSize: '0.84rem',
                        color: 'var(--text-secondary)',
                        lineHeight: 1.55,
                      }}>
                        <IconBulb size={16} /> <b>Giải thích chi tiết:</b> {m.aiExplanation}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 3: GOALS & 4-SKILL COMPETENCY */}
      {activeTab === 'goals' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Target Goal Customization Card */}
          <div className="clay-card" style={{ padding: 24 }}>
            <h3 style={{ fontWeight: 800, color: 'var(--text)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Settings size={20} color="var(--brand-blue)" /> Cài đặt Mục tiêu học tập cá nhân
            </h3>

            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontWeight: 700, fontSize: '0.88rem', color: 'var(--text)', marginBottom: 8 }}>
                Mục tiêu chính của bạn:
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8 }}>
                {[
                  { id: 'COMMUNICATION', label: 'Giao tiếp tự nhiên' },
                  { id: 'IELTS', label: 'Luyện thi IELTS' },
                  { id: 'TOEIC', label: 'Luyện thi TOEIC' },
                  { id: 'BUSINESS', label: 'Tiếng Anh Công sở' },
                ].map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleGoalUpdate(item.id, profile?.dailyTimeCommitment || 20)}
                    className={`clay-btn ${profile?.targetGoal === item.id ? 'clay-btn-primary' : ''}`}
                    style={{ padding: '9px 12px', fontSize: '0.82rem', textAlign: 'center', justifyContent: 'center' }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 700, fontSize: '0.88rem', color: 'var(--text)', marginBottom: 8 }}>
                Thời gian cam kết mỗi ngày:
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                {[15, 20, 30, 45].map(mins => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => handleGoalUpdate(profile?.targetGoal || 'COMMUNICATION', mins)}
                    className={`clay-btn ${profile?.dailyTimeCommitment === mins ? 'clay-btn-primary' : ''}`}
                    style={{ padding: '8px 4px', fontSize: '0.82rem', textAlign: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}
                  >
                    {mins} phút
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 4-Skill Radar / Progress Bar */}
          <div className="clay-card" style={{ padding: 24 }}>
            <h3 style={{ fontWeight: 800, color: 'var(--text)', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
              <TrendingUp size={20} color="var(--brand-emerald)" /> Bản đồ năng lực 4 kỹ năng hiện tại
            </h3>
            <div className="grid-2">
              <SkillBar label="Nghe (Listening)" score={profile?.listeningScore || 6.0} max={10} hint="Phản xạ nghe hội thoại và bắt key từ vựng tốt" />
              <SkillBar label="Đọc (Reading)" score={profile?.readingScore || 6.5} max={10} hint="Khả năng đọc hiểu văn bản và bài báo học thuật tốt" />
              <SkillBar label="Viết (Writing)" score={profile?.writingScore || 5.5} max={10} hint="Cần rèn luyện thêm liên từ nối và đa dạng cấu trúc ngữ pháp" />
              <SkillBar label="Nói (Speaking)" score={profile?.speakingScore || 5.0} max={10} hint="Cần cải thiện âm đuôi (/s/, /t/) và phản xạ ngữ điệu tự nhiên" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
