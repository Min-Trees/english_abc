import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { placementAPI } from '../api/api';
import {
  CheckCircle, ChevronRight, ChevronLeft, Volume2, Sparkles,
  Target, Award, ShieldAlert, ArrowRight, Brain
} from 'lucide-react';

const LEVEL_CONFIG = {
  A1: { label: '🌱 Beginner (A1)', color: 'var(--brand-emerald)', bg: 'var(--brand-emerald-light)' },
  A2: { label: '📗 Elementary (A2)', color: 'var(--brand-blue)', bg: 'var(--brand-blue-light)' },
  B1: { label: '📘 Pre-Intermediate (B1)', color: 'var(--brand-purple)', bg: 'rgba(139, 92, 246, 0.12)' },
  B2: { label: '📙 Intermediate (B2)', color: 'var(--brand-amber)', bg: 'var(--brand-amber-light)' },
  C1: { label: '📕 Advanced (C1)', color: 'var(--brand-rose)', bg: 'var(--brand-rose-light)' },
};

const SKILL_LABELS = {
  GRAMMAR: 'Ngữ pháp',
  VOCABULARY: 'Từ vựng',
  READING: 'Đọc hiểu',
  LISTENING: 'Nghe hiểu',
};

export default function PlacementTestPage() {
  const navigate = useNavigate();

  // Questions and progress
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Result and personalization settings
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [selectedGoal, setSelectedGoal] = useState('COMMUNICATION');
  const [dailyCommitment, setDailyCommitment] = useState(20);

  // Audio speech synthesis
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  useEffect(() => {
    loadQuestions();
  }, []);

  const loadQuestions = async () => {
    setLoading(true);
    try {
      const res = await placementAPI.getQuestions();
      if (res?.data?.data && res.data.data.length > 0) {
        setQuestions(res.data.data);
      }
    } catch (err) {
      console.error('Error loading placement questions:', err);
      toast.error('Không thể tải câu hỏi từ máy chủ. Vui lòng thử lại!');
    } finally {
      setLoading(false);
    }
  };

  const currentQ = questions[currentIndex];

  const handleSelectOption = (option) => {
    if (submitted) return;
    setAnswers(prev => ({
      ...prev,
      [currentQ.id]: option
    }));
  };

  const handlePlayAudio = (script) => {
    if (!script || isPlayingAudio) return;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(script);
      utterance.lang = 'en-US';
      utterance.rate = 0.88;
      utterance.onstart = () => setIsPlayingAudio(true);
      utterance.onend = () => setIsPlayingAudio(false);
      utterance.onerror = () => setIsPlayingAudio(false);
      window.speechSynthesis.speak(utterance);
    } else {
      toast.info('Trình duyệt của bạn không hỗ trợ phát âm thanh trực tiếp.');
    }
  };

  const handleSubmit = async () => {
    const answeredCount = Object.keys(answers).length;
    if (answeredCount < questions.length) {
      const confirmSubmit = window.confirm(`Bạn còn ${questions.length - answeredCount} câu chưa trả lời. Bạn có chắc chắn muốn nộp bài?`);
      if (!confirmSubmit) return;
    }

    setSubmitting(true);
    try {
      const res = await placementAPI.submit({
        answers,
        targetGoal: selectedGoal,
        dailyCommitment: dailyCommitment,
      });

      if (res?.data) {
        setResult(res.data);
        setSubmitted(true);
        toast.success('🎉 Đã hoàn thành bài kiểm tra và phân tích trình độ!');
      }
    } catch (err) {
      console.error('Submit placement error:', err);
      toast.error('Có lỗi xảy ra khi nộp bài. Vui lòng thử lại!');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="page-wrap" style={{ textAlign: 'center', padding: '60px 20px' }}>
        <div className="spin-anim" style={{ fontSize: '2.5rem', marginBottom: 16 }}>🧠</div>
        <h3 style={{ color: 'var(--text)', fontWeight: 800 }}>Đang chuẩn bị bài test thích ứng AI...</h3>
        <p style={{ color: 'var(--text-secondary)' }}>Tải ngân hàng câu hỏi chẩn đoán đa cấp độ (A1 - C1)</p>
      </div>
    );
  }

  // ================= RESULT SCREEN =================
  if (submitted && result) {
    const levelInfo = LEVEL_CONFIG[result.level] || LEVEL_CONFIG.B1;
    return (
      <div className="page-wrap" style={{ maxWidth: 680, margin: '0 auto' }}>
        <div className="clay-card" style={{ padding: '32px 24px', textAlign: 'center' }}>
          <div style={{
            width: 72, height: 72, borderRadius: '50%',
            background: levelInfo.bg, color: levelInfo.color,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: 16,
          }}>
            <Award size={38} />
          </div>

          <h1 style={{ fontWeight: 900, fontSize: '1.6rem', color: 'var(--text)', marginBottom: 6 }}>
            Kết Quả Chẩn Đoán Trình Độ
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: 24, lineHeight: 1.5 }}>
            Hệ thống AI đã phân tích chi tiết mức độ thông thạo 4 kỹ năng của bạn.
          </p>

          {/* Level Badge Card */}
          <div style={{
            padding: '20px 24px',
            borderRadius: 18,
            background: levelInfo.bg,
            border: `1px solid ${levelInfo.color}`,
            marginBottom: 24,
          }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 800, color: levelInfo.color, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>
              Cấp độ CEFR xác định
            </div>
            <div style={{ fontSize: '2.4rem', fontWeight: 900, color: levelInfo.color }}>
              {result.level}
            </div>
            <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text)' }}>
              {levelInfo.label}
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 6 }}>
              Trả lời đúng: <b>{result.correctCount}/{result.totalQuestions}</b> ({result.percentage}%)
            </div>
          </div>

          {/* 4-Skill Score Grid */}
          <div style={{ marginBottom: 24, textAlign: 'left' }}>
            <h4 style={{ fontWeight: 800, color: 'var(--text)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Brain size={17} color="var(--brand-blue)" /> Năng lực 4 kỹ năng ước tính:
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
              {[
                { label: 'Nghe (Listening)', score: result.skillScores?.listening || 6.0, icon: '🎧' },
                { label: 'Đọc (Reading)', score: result.skillScores?.reading || 6.5, icon: '📖' },
                { label: 'Viết (Writing)', score: result.skillScores?.writing || 5.5, icon: '✍️' },
                { label: 'Nói (Speaking)', score: result.skillScores?.speaking || 5.0, icon: '🗣️' },
              ].map((s, idx) => (
                <div key={idx} style={{
                  padding: '12px 14px', borderRadius: 12,
                  background: 'var(--bg-soft)', border: '1px solid var(--border)',
                }}>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                    {s.icon} {s.label}
                  </div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--brand-blue)', marginTop: 2 }}>
                    {s.score}/10
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mistake Bank Notification Pill */}
          {result.mistakesRecorded > 0 && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '12px 16px', borderRadius: 14,
              background: 'var(--brand-rose-light)', border: '1px solid rgba(239, 68, 68, 0.25)',
              color: 'var(--text)', fontSize: '0.86rem', textAlign: 'left',
              marginBottom: 24,
            }}>
              <ShieldAlert size={22} color="var(--brand-rose)" style={{ flexShrink: 0 }} />
              <div>
                Đã tự động lưu <b>{result.mistakesRecorded} câu hỏi làm sai</b> vào <b>Sổ tay lỗi sai</b> để bạn phục thù trong lộ trình hàng ngày!
              </div>
            </div>
          )}

          {/* Onboarding Preference Selector */}
          <div style={{
            padding: 20, borderRadius: 16,
            background: 'var(--bg-soft)', border: '1px solid var(--border)',
            textAlign: 'left', marginBottom: 24,
          }}>
            <h4 style={{ fontWeight: 800, color: 'var(--text)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Target size={17} color="var(--brand-blue)" /> Mục tiêu học tập cá nhân của bạn:
            </h4>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginBottom: 16 }}>
              {[
                { id: 'COMMUNICATION', label: '🗣️ Giao tiếp tự nhiên' },
                { id: 'IELTS', label: '🎯 Luyện thi IELTS' },
                { id: 'TOEIC', label: '💼 Luyện thi TOEIC' },
                { id: 'BUSINESS', label: '🏢 Tiếng Anh Công sở' },
              ].map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedGoal(item.id)}
                  className={`clay-btn ${selectedGoal === item.id ? 'clay-btn-primary' : ''}`}
                  style={{ padding: '10px 12px', fontSize: '0.82rem', justifyContent: 'center' }}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 8 }}>
              Thời lượng cam kết mỗi ngày:
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
              {[15, 20, 30, 45].map(mins => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setDailyCommitment(mins)}
                  className={`clay-btn ${dailyCommitment === mins ? 'clay-btn-primary' : ''}`}
                  style={{ padding: '8px 4px', fontSize: '0.8rem', justifyContent: 'center' }}
                >
                  {mins} phút
                </button>
              ))}
            </div>
          </div>

          {/* Action CTA */}
          <button
            type="button"
            onClick={() => navigate('/recommendations')}
            className="clay-btn clay-btn-primary"
            style={{
              width: '100%', height: 48, borderRadius: 14,
              fontSize: '1rem', fontWeight: 800, justifyContent: 'center', gap: 8,
            }}
          >
            <span>Bắt đầu Lộ trình Cá nhân hóa ngay</span>
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    );
  }

  // ================= ACTIVE TEST VIEW =================
  if (!currentQ) return null;

  const currentLevelInfo = LEVEL_CONFIG[currentQ.level] || LEVEL_CONFIG.B1;
  const answeredCount = Object.keys(answers).length;
  const progressPct = Math.round(((currentIndex + 1) / questions.length) * 100);

  return (
    <div className="page-wrap" style={{ maxWidth: 680, margin: '0 auto' }}>
      {/* Top Test Header Bar */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: 16, flexWrap: 'wrap', gap: 8,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{
            fontSize: '0.75rem', fontWeight: 800,
            padding: '4px 10px', borderRadius: 8,
            background: currentLevelInfo.bg, color: currentLevelInfo.color,
          }}>
            Cấp độ: {currentQ.level}
          </span>
          <span style={{
            fontSize: '0.75rem', fontWeight: 700,
            padding: '4px 8px', borderRadius: 8,
            background: 'var(--bg-soft)', color: 'var(--text-muted)',
          }}>
            {SKILL_LABELS[currentQ.skill] || currentQ.skill}
          </span>
        </div>

        <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-secondary)' }}>
          Câu {currentIndex + 1} / {questions.length} ({answeredCount} đã chọn)
        </div>
      </div>

      {/* Progress Bar */}
      <div style={{ height: 6, background: 'var(--border)', borderRadius: 3, marginBottom: 20, overflow: 'hidden' }}>
        <div style={{
          height: '100%', width: `${progressPct}%`,
          background: 'linear-gradient(90deg, var(--brand-blue), var(--brand-purple))',
          borderRadius: 3, transition: 'width 0.25s ease',
        }} />
      </div>

      {/* Question Card */}
      <div className="clay-card" style={{ padding: '24px 20px', marginBottom: 20 }}>
        {/* Audio Prompt if Listening Question */}
        {currentQ.audioScript && (
          <div style={{
            padding: 14, borderRadius: 12,
            background: 'var(--brand-blue-light)', border: '1px solid var(--brand-blue-border)',
            marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <div style={{ fontSize: '0.84rem', color: 'var(--brand-blue)', fontWeight: 700 }}>
              🎧 Đoạn hội thoại nghe hiểu:
            </div>
            <button
              type="button"
              onClick={() => handlePlayAudio(currentQ.audioScript)}
              disabled={isPlayingAudio}
              className="clay-btn"
              style={{ padding: '6px 14px', fontSize: '0.8rem', gap: 6, fontWeight: 700 }}
            >
              <Volume2 size={15} />
              {isPlayingAudio ? 'Đang phát...' : 'Nghe audio'}
            </button>
          </div>
        )}

        <h3 style={{
          fontSize: '1.15rem', fontWeight: 800, color: 'var(--text)',
          margin: '0 0 20px 0', lineHeight: 1.55,
        }}>
          {currentQ.question}
        </h3>

        {/* Options List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {currentQ.options?.map((opt, idx) => {
            const isSelected = answers[currentQ.id] === opt;
            const optionLetter = String.fromCharCode(65 + idx);

            return (
              <button
                key={opt}
                type="button"
                onClick={() => handleSelectOption(opt)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '13px 16px', borderRadius: 14,
                  border: `2px solid ${isSelected ? 'var(--brand-blue)' : 'var(--border)'}`,
                  background: isSelected ? 'var(--brand-blue-light)' : 'var(--card-bg)',
                  color: isSelected ? 'var(--brand-blue)' : 'var(--text)',
                  fontWeight: isSelected ? 800 : 600,
                  fontSize: '0.94rem', textAlign: 'left',
                  cursor: 'pointer', transition: 'all 0.15s ease',
                  boxShadow: isSelected ? '0 2px 8px rgba(37, 99, 235, 0.15)' : 'none',
                }}
              >
                <div style={{
                  width: 28, height: 28, borderRadius: 8,
                  background: isSelected ? 'var(--brand-blue)' : 'var(--bg-soft)',
                  color: isSelected ? '#ffffff' : 'var(--text-muted)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 800, fontSize: '0.82rem', flexShrink: 0,
                }}>
                  {optionLetter}
                </div>
                <span style={{ flex: 1 }}>{opt}</span>
                {isSelected && <CheckCircle size={18} color="var(--brand-blue)" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Navigation Buttons */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <button
          type="button"
          onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
          disabled={currentIndex === 0}
          className="clay-btn"
          style={{ padding: '10px 18px', gap: 6, opacity: currentIndex === 0 ? 0.4 : 1 }}
        >
          <ChevronLeft size={16} /> Câu trước
        </button>

        {currentIndex < questions.length - 1 ? (
          <button
            type="button"
            onClick={() => setCurrentIndex(prev => Math.min(questions.length - 1, prev + 1))}
            className="clay-btn clay-btn-primary"
            style={{ padding: '10px 22px', gap: 6, fontWeight: 700 }}
          >
            Tiếp theo <ChevronRight size={16} />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="clay-btn clay-btn-primary"
            style={{
              padding: '11px 26px', gap: 8, fontWeight: 800,
              background: 'linear-gradient(135deg, var(--brand-blue), var(--brand-purple))',
            }}
          >
            <Sparkles size={16} />
            {submitting ? 'Đang phân tích...' : 'Nộp bài & Xem kết quả'}
          </button>
        )}
      </div>

      {/* Question Number Pills Navigation */}
      <div style={{
        display: 'flex', gap: 6, overflowX: 'auto',
        padding: '18px 2px 8px', marginTop: 12,
        scrollbarWidth: 'none',
      }}>
        {questions.map((q, idx) => {
          const isAnswered = !!answers[q.id];
          const isCurrent = idx === currentIndex;

          return (
            <button
              key={q.id}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              style={{
                width: 32, height: 32, borderRadius: 10,
                border: isCurrent ? '2px solid var(--brand-blue)' : '1px solid var(--border)',
                background: isCurrent ? 'var(--brand-blue)' : isAnswered ? 'var(--brand-emerald-light)' : 'var(--card-bg)',
                color: isCurrent ? '#ffffff' : isAnswered ? 'var(--brand-emerald)' : 'var(--text-muted)',
                fontWeight: 800, fontSize: '0.78rem',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', flexShrink: 0,
              }}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}
