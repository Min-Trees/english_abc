import React, { useState, useRef, useEffect } from 'react';
import { agentAPI, aiChatAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { Send, BookOpen, MessageCircle, Target, Volume2, Mic, MicOff, RefreshCw, CheckCircle, Sparkles, Award } from '../components/icons';
import { IconBooks, IconBriefcase, IconBulb, IconCheck, IconCircleCheck, IconHeartHandshake, IconHourglass, IconNotes, IconRobot, IconRuler2, IconSchool, IconTrophy } from '@tabler/icons-react';

const TABS = [
  { id: 'chat', label: "AI Tutor & Luyện nói", icon: <MessageCircle size={16} /> },
  { id: 'score', label: "Chấm điểm thông minh", icon: <Target size={16} /> },
  { id: 'exercise', label: "Tạo bài tập tự động", icon: <BookOpen size={16} /> },
];

const PERSONAS = [
  {
    id: 'FRIENDLY',
    name: 'Friendly Partner',
    icon: <IconHeartHandshake size={18} />,
    desc: 'Bạn đồng hành thân thiện luyện giao tiếp hằng ngày',
    prompt: 'You are a friendly, encouraging English conversation partner. Chat naturally, gently correct mistakes, and ask engaging follow-up questions.',
  },
  {
    id: 'IELTS',
    name: 'IELTS Examiner',
    icon: <IconSchool size={18} />,
    desc: 'Giám khảo IELTS chấm & phỏng vấn phong cách IELTS',
    prompt: 'You are an experienced IELTS examiner. Ask Part 1, 2, or 3 questions, evaluate answers according to Fluency, Lexical Resource, Grammatical Range, and Pronunciation, and give estimated band scores with constructive feedback.',
  },
  {
    id: 'GRAMMAR',
    name: 'Grammar Coach',
    icon: <IconBooks size={18} />,
    desc: 'Chuyên gia soi lỗi ngữ pháp và viết câu tự nhiên',
    prompt: 'You are an expert English grammar coach. Analyze the user’s sentences, highlight grammatical errors, explain the rules clearly with examples, and suggest natural native-like alternatives.',
  },
  {
    id: 'BUSINESS',
    name: 'Business English',
    icon: <IconBriefcase size={18} />,
    desc: 'Tiếng Anh thương mại, phỏng vấn và viết email',
    prompt: 'You are an executive Business English trainer. Help the user with professional vocabulary, formal email writing, meeting discussions, and interview preparation.',
  },
];

const SKILL_TYPES = ['WRITING', 'SPEAKING', 'READING', 'LISTENING'];
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];
const SKILL_FOR_EXERCISE = ['GRAMMAR', 'VOCABULARY', 'WRITING', 'READING', 'LISTENING', 'SPEAKING'];

export default function AgentPage() {
  const urlParams = new URLSearchParams(window.location.search);
  const defaultTab = urlParams.get('tab') || 'chat';
  const [activeTab, setActiveTab] = useState(defaultTab);

  return (
    <div style={{ maxWidth: 1050, margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <span style={{ fontSize: '2.4rem' }}><IconRobot size={16} /></span>
          <div>
            <h1 style={{ fontWeight: 900, fontSize: '2rem', color: '#1a202c', margin: 0 }}>
              AI English Tutor
            </h1>
            <p style={{ color: '#64748b', fontWeight: 600, margin: 0 }}>
              Trợ lý học tiếng Anh thông minh cá nhân hóa - Hỏi đáp, Chấm điểm bài tập & Tạo đề thi với AI
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="clay-btn"
            style={{
              background: activeTab === tab.id
                ? '#2563eb'
                : '#ffffff',
              color: activeTab === tab.id ? 'white' : '#4a5568',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: '0.92rem',
              fontWeight: 700,
              padding: '10px 18px',
              borderRadius: 14,
              border: activeTab === tab.id ? 'none' : '2px solid #e2e8f0',
              boxShadow: activeTab === tab.id ? '0 4px 12px rgba(37, 99, 235, 0.3)' : 'none',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'chat' && <ChatTab />}
      {activeTab === 'score' && <ScoreTab />}
      {activeTab === 'exercise' && <ExerciseTab />}
    </div>
  );
}

// ─── ChatTab with Multi-Persona, TTS & Speech Input ─────────────────────────
function ChatTab() {
  const { user } = useAuth();
  const [activePersona, setActivePersona] = useState(PERSONAS[0]);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Xin chào! Tôi là AI Tutor của ABC English. Bạn có thể luyện giao tiếp, hỏi về ngữ pháp, luyện phỏng vấn IELTS hoặc yêu cầu tôi sửa lỗi viết. Hãy bắt đầu câu chuyện nhé!",
      type: 'chatbot',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const bottomRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Tải lịch sử hội thoại AI từ server
  const toggleHistory = async () => {
    const next = !showHistory;
    setShowHistory(next);
    if (!next || history.length > 0) return;

    setHistoryLoading(true);
    try {
      // AuthResponse dùng field `userId` (không phải `id`)
      const storedUser = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null;
      const userId = storedUser?.userId ?? storedUser?.id ?? user?.userId;
      if (!userId) {
        toast.info('Chưa đăng nhập để xem lịch sử');
        return;
      }
      let data = null;
      try {
        const res = await agentAPI.getHistory(userId, 20);
        data = res.data;
      } catch (e) {
        // Fallback: lịch sử chat AI qua endpoint /api/ai/history
        const alt = await aiChatAPI.getHistory(userId);
        data = alt.data;
      }
      const list = Array.isArray(data) ? data : (data?.data || []);
      // Chuẩn hoá: /api/ai/history trả entity (userMessage/aiResponse), /api/agent/history trả map (message/response)
      setHistory(list.map(h => ({
        ...h,
        message: h.message ?? h.userMessage,
        response: h.response ?? h.aiResponse,
      })));
    } catch (err) {
      console.warn('Could not load AI history:', err);
    } finally {
      setHistoryLoading(false);
    }
  };

  const speakText = (text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    // Clean markdown for speech
    const cleanText = text.replace(/[*#_`]/g, '').replace(/•/g, ', ');
    const utter = new SpeechSynthesisUtterance(cleanText);
    utter.lang = 'en-US';
    utter.rate = 0.92;
    window.speechSynthesis.speak(utter);
  };

  const toggleSpeechInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.info('Trình duyệt của bạn không hỗ trợ nhận diện giọng nói trực tiếp.');
      return;
    }

    if (isListening) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognition.start();
      recognitionRef.current = recognition;
    } catch (err) {
      console.error(err);
      setIsListening(false);
    }
  };

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg = { role: 'user', content: input.trim() };
    setMessages((prev) => [...prev, userMsg]);
    const currentInput = input.trim();
    setInput('');
    setLoading(true);

    try {
      const promptWithPersona = `[Persona: ${activePersona.name} - ${activePersona.prompt}]\n${currentInput}`;
      let content = null;
      try {
        const { data } = await agentAPI.chat({
          message: promptWithPersona,
          sessionType: activePersona.id === 'IELTS' ? 'IELTS_COACH' : 'CHATBOT',
        });

        const c = data?.content || data;
        content = c.message || c.response || (typeof c === 'string' ? c : null);
        if (c.examples?.length) content += '\n\n**Ví dụ:**\n' + c.examples.map((e) => `• ${e}`).join('\n');
        if (c.tip) content += "**Tip:**" + c.tip;
      } catch (agentErr) {
        console.warn('agentAPI.chat failed, falling back to /api/ai/chat', agentErr);
        // Fallback: endpoint AI chat cơ bản
        const alt = await aiChatAPI.chat({
          message: promptWithPersona,
          userId: user?.userId ?? undefined,
        });
        const ad = alt.data?.data || alt.data || {};
        content = ad.response || ad.content || (typeof ad === 'string' ? ad : null);
      }

      if (!content) content = 'Tôi đã nhận được tin nhắn của bạn.';
      setMessages((prev) => [...prev, { role: 'assistant', content, type: 'chatbot' }]);
    } catch (err) {
      console.error('Chat error:', err);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Xin lỗi, tôi đang gặp sự cố kết nối tới máy chủ AI. Vui lòng thử lại sau giây lát!', type: 'chatbot' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="clay-card" style={{ overflow: 'hidden', padding: 0 }}>
      {/* Persona Bar */}
      <div style={{
        padding: '14px 20px',
        background: '#f8fafc',
        borderBottom: '2px solid #e2e8f0',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        overflowX: 'auto',
      }}>
        <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', flexShrink: 0 }}>
          Chế độ Tutor:
        </span>
        <div style={{ display: 'flex', gap: 8 }}>
          {PERSONAS.map((p) => {
            const isSelected = activePersona.id === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setActivePersona(p);
                  setMessages((prev) => [
                    ...prev,
                    {
                      role: 'assistant',
                      content: `Đã chuyển sang chế độ **${p.name}** (${p.desc}). Bạn muốn luyện tập nội dung gì tiếp theo?`,
                      type: 'chatbot',
                    },
                  ]);
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 12px',
                  borderRadius: 20,
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  border: isSelected ? '2px solid #2563EB' : '1px solid #cbd5e1',
                  background: isSelected ? '#dcfce7' : '#ffffff',
                  color: isSelected ? '#166534' : '#475569',
                  transition: 'all 0.15s',
                  whiteSpace: 'nowrap',
                }}
              >
                <span>{p.icon}</span>
                <span>{p.name}</span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={toggleHistory}
          className="clay-btn"
          style={{
            marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '6px 12px', fontSize: '0.8rem', flexShrink: 0,
            background: showHistory ? '#2563eb' : '#ffffff',
            color: showHistory ? '#fff' : '#475569',
          }}
        >
          <RefreshCw size={13} /> Lịch sử
        </button>
      </div>

      {/* Lịch sử hội thoại */}
      {showHistory && (
        <div style={{
          borderBottom: '2px solid #e2e8f0', background: '#f8fafc',
          maxHeight: 240, overflowY: 'auto', padding: '12px 20px',
        }}>
          {historyLoading ? (
            <div style={{ color: '#718096', fontWeight: 600, fontSize: '0.85rem', padding: 10 }}>
              <><IconHourglass size={16} /> Đang tải lịch sử...</>
            </div>
          ) : history.length === 0 ? (
            <div style={{ color: '#718096', fontWeight: 600, fontSize: '0.85rem', padding: 10 }}>
              Chưa có lịch sử hội thoại nào.
            </div>
          ) : (
            history.map((h, i) => (
              <div
                key={h.id ?? i}
                onClick={() => {
                  setMessages((prev) => [
                    ...prev,
                    { role: 'user', content: h.message },
                    { role: 'assistant', content: h.response, type: 'chatbot' },
                  ]);
                  setShowHistory(false);
                }}
                style={{
                  padding: '10px 14px', marginBottom: 8, background: '#ffffff',
                  borderRadius: 12, border: '1px solid #e2e8f0', cursor: 'pointer',
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.83rem', color: '#1d4ed8', marginBottom: 3 }}>
                  Bạn: {h.message}
                </div>
                <div style={{ fontSize: '0.82rem', color: '#475569', lineHeight: 1.5 }}>
                  <strong style={{ color: '#2563eb' }}>AI:</strong> {String(h.response || '').slice(0, 160)}
                  {String(h.response || '').length > 160 ? '…' : ''}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Messages Area */}
      <div style={{ height: 480, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
        {messages.map((msg, i) => {
          const isUser = msg.role === 'user';
          return (
            <div key={i} style={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start' }}>
              <div
                style={{
                  maxWidth: '82%',
                  padding: '14px 20px',
                  borderRadius: 20,
                  background: isUser ? '#2563eb' : '#f8fafc',
                  color: isUser ? 'white' : '#1e293b',
                  border: isUser ? 'none' : '2px solid #e2e8f0',
                  boxShadow: isUser ? '0 4px 12px rgba(37, 99, 235, 0.25)' : '0 2px 6px rgba(0,0,0,0.03)',
                  fontWeight: 500,
                  fontSize: '0.94rem',
                  lineHeight: 1.7,
                  whiteSpace: 'pre-wrap',
                }}
              >
                {!isUser && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <div style={{ fontWeight: 800, fontSize: '0.82rem', color: '#1d4ed8', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span>{activePersona.icon}</span>
                      <span>AI {activePersona.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakText(msg.content)}
                      title="Nghe phát âm"
                      style={{
                        background: '#e2e8f0',
                        border: 'none',
                        borderRadius: 12,
                        width: 28,
                        height: 28,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#475569',
                      }}
                    >
                      <Volume2 size={14} />
                    </button>
                  </div>
                )}
                {msg.content}
              </div>
            </div>
          );
        })}

        {loading && (
          <div style={{ display: 'flex', gap: 6, padding: '12px 18px', alignItems: 'center' }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#2563EB', animation: 'bounce 1s infinite' }} />
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#3b82f6', animation: 'bounce 1s 0.2s infinite' }} />
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#2563eb', animation: 'bounce 1s 0.4s infinite' }} />
            <span style={{ fontSize: '0.85rem', color: '#64748b', marginLeft: 6, fontWeight: 600 }}>AI đang soạn phản hồi...</span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input Bar */}
      <div style={{ padding: '16px 20px', borderTop: '2px solid #e2e8f0', display: 'flex', gap: 10, background: '#ffffff' }}>
        <button
          type="button"
          onClick={toggleSpeechInput}
          title={isListening ? 'Dừng thu âm' : 'Nói câu hỏi'}
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            border: `2px solid ${isListening ? '#dc2626' : '#e2e8f0'}`,
            background: isListening ? '#fef2f2' : '#f8fafc',
            color: isListening ? '#dc2626' : '#64748b',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
            transition: 'all 0.2s',
          }}
        >
          {isListening ? <MicOff size={20} /> : <Mic size={20} />}
        </button>

        <input
          className="clay-input"
          placeholder={`Nhắn tin với ${activePersona.name} bằng tiếng Anh hoặc tiếng Việt...`}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && send()}
          style={{ flex: 1, padding: '12px 16px', borderRadius: 14, fontSize: '0.94rem' }}
        />

        <button
          className="clay-btn clay-btn-primary"
          onClick={send}
          disabled={loading || !input.trim()}
          style={{
            padding: '12px 22px',
            borderRadius: 14,
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            opacity: loading || !input.trim() ? 0.6 : 1,
          }}
        >
          <Send size={18} /> Gửi
        </button>
      </div>
    </div>
  );
}

// ─── ScoreTab with Real AI Evaluation ────────────────────────────────────────
function ScoreTab() {
  const [form, setForm] = useState({
    skillType: 'WRITING',
    userText: '',
    correctAnswer: '',
    prompt: '',
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.userText.trim()) {
      toast.error('Vui lòng nhập nội dung bài làm để chấm điểm!');
      return;
    }
    setLoading(true);
    try {
      const { data } = await agentAPI.scoreAnswer({
        skillType: form.skillType,
        userText: form.userText,
        prompt: form.prompt || `Grade this ${form.skillType} submission`,
        correctAnswer: form.correctAnswer,
      });

      const c = data.content || data;
      setResult(c);
      toast.success('Đã chấm điểm hoàn tất!');
    } catch (err) {
      console.error('Scoring error:', err);
      toast.error('Có lỗi xảy ra khi chấm bài. Vui lòng thử lại!');
    } finally {
      setLoading(false);
    }
  };

  const scoreNum = result ? Number(result.score || 0) : 0;
  const scoreColor = scoreNum >= 8 ? '#1d4ed8' : scoreNum >= 6 ? '#d97706' : '#dc2626';

  return (
    <div style={{ display: 'grid', gridTemplateColumns: result ? '1fr 1fr' : '1fr', gap: 24 }}>
      <div className="clay-card" style={{ padding: 28 }}>
        <h3 style={{ fontWeight: 800, marginBottom: 20, color: '#1a202c', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Target size={20} color="#2563EB" />
          Chấm điểm bài làm bằng AI
        </h3>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 18 }}>
            <label style={{ display: 'block', fontWeight: 700, marginBottom: 6, color: '#334155', fontSize: '0.88rem' }}>
              Kỹ năng cần chấm
            </label>
            <select
              className="clay-input"
              value={form.skillType}
              onChange={(e) => setForm({ ...form, skillType: e.target.value })}
              style={{ cursor: 'pointer', padding: '10px 14px' }}
            >
              {SKILL_TYPES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: 18 }}>
            <label style={{ display: 'block', fontWeight: 700, marginBottom: 6, color: '#334155', fontSize: '0.88rem' }}>
              Chủ đề / Đề bài (tùy chọn)
            </label>
            <input
              className="clay-input"
              placeholder="VD: Describe your favorite hobby / Write an essay about climate change..."
              value={form.prompt}
              onChange={(e) => setForm({ ...form, prompt: e.target.value })}
              style={{ padding: '10px 14px' }}
            />
          </div>

          <div style={{ marginBottom: 18 }}>
            <label style={{ display: 'block', fontWeight: 700, marginBottom: 6, color: '#334155', fontSize: '0.88rem' }}>
              {form.skillType === 'WRITING'
                ? 'Nội dung bài viết (Essay/Paragraph)'
                : form.skillType === 'SPEAKING'
                ? 'Bản ghi âm / Transcript bài nói'
                : 'Câu trả lời của bạn'}
            </label>
            <textarea
              className="clay-textarea"
              placeholder={
                form.skillType === 'WRITING'
                  ? 'Nhập toàn bộ bài viết tiếng Anh của bạn tại đây...'
                  : form.skillType === 'SPEAKING'
                  ? 'Nhập transcript bài nói tiếng Anh của bạn...'
                  : 'Nhập câu trả lời...'
              }
              value={form.userText}
              onChange={(e) => setForm({ ...form, userText: e.target.value })}
              style={{ minHeight: 180, padding: 14, lineHeight: 1.6 }}
            />
          </div>

          {(form.skillType === 'READING' || form.skillType === 'LISTENING') && (
            <div style={{ marginBottom: 18 }}>
              <label style={{ display: 'block', fontWeight: 700, marginBottom: 6, color: '#334155', fontSize: '0.88rem' }}>
                Đáp án chuẩn (nếu có)
              </label>
              <input
                className="clay-input"
                placeholder="Nhập đáp án chuẩn để AI đối chiếu..."
                value={form.correctAnswer}
                onChange={(e) => setForm({ ...form, correctAnswer: e.target.value })}
              />
            </div>
          )}

          <button
            type="submit"
            className="clay-btn clay-btn-primary"
            style={{ width: '100%', padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: loading ? 0.7 : 1 }}
            disabled={loading}
          >
            <Sparkles size={18} />
            {loading ? 'AI đang phân tích và chấm điểm...' : 'Chấm điểm ngay'}
          </button>
        </form>
      </div>

      {result && (
        <div className="clay-card" style={{ padding: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ fontWeight: 800, margin: 0, color: '#1a202c', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Award size={20} color={scoreColor} />
              Kết quả đánh giá
            </h3>
            <span style={{ fontSize: '0.8rem', background: '#f1f5f9', color: '#475569', padding: '4px 10px', borderRadius: 10, fontWeight: 700 }}>
              {form.skillType}
            </span>
          </div>

          {/* Big Score Circle */}
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div
              style={{
                width: 96,
                height: 96,
                borderRadius: '50%',
                margin: '0 auto 12px',
                background: `#2563eb`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: `4px solid ${scoreColor}`,
              }}
            >
              <span style={{ fontWeight: 900, fontSize: '2.2rem', color: scoreColor }}>
                {scoreNum.toFixed(1)}
              </span>
            </div>
            <div style={{ fontWeight: 700, color: '#64748b', fontSize: '0.9rem' }}>
              Thang điểm 10 • {scoreNum >= 8 ? 'Xuất sắc' : scoreNum >= 6 ? 'Khá' : 'Cần rèn luyện thêm'}
            </div>
          </div>

          {/* Feedback */}
          {result.feedback && (
            <div style={{ marginBottom: 18, background: '#f8fafc', padding: 16, borderRadius: 14, border: '1px solid #e2e8f0' }}>
              <div style={{ fontWeight: 800, color: '#1a202c', marginBottom: 6, fontSize: '0.88rem' }}>
                <><IconNotes size={16} /> Nhận xét chi tiết:</>
              </div>
              <p style={{ color: '#334155', fontWeight: 500, lineHeight: 1.7, fontSize: '0.92rem', margin: 0 }}>
                {result.feedback}
              </p>
            </div>
          )}

          {/* Suggestions */}
          {result.suggestions && (
            <div style={{ marginBottom: 18, background: '#eff6ff', padding: 16, borderRadius: 14, border: '1px solid #bfdbfe' }}>
              <div style={{ fontWeight: 800, color: '#1e40af', marginBottom: 6, fontSize: '0.88rem' }}>
                <><IconBulb size={16} /> Gợi ý cải thiện:</>
              </div>
              <p style={{ color: '#1e3a8a', fontWeight: 500, lineHeight: 1.7, fontSize: '0.92rem', margin: 0 }}>
                {result.suggestions}
              </p>
            </div>
          )}

          {/* Rubric */}
          {result.rubric && (
            <div
              style={{
                padding: '12px 16px',
                borderRadius: 12,
                background: '#f0fdf4',
                border: '1px solid #bbf7d0',
                fontSize: '0.82rem',
                color: '#166534',
                fontWeight: 700,
              }}
            >
              <><IconRuler2 size={16} /> Tiêu chuẩn đánh giá:</> {result.rubric}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── ExerciseTab with Generation and Interactive Solve ────────────────────────
function ExerciseTab() {
  const [form, setForm] = useState({ topic: '', level: 'B1', skill: 'GRAMMAR', count: 5 });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setChecked(false);
    setAnswers({});
    try {
      const { data } = await agentAPI.generateExercises({
        topic: form.topic || 'General English',
        level: form.level,
        skill: form.skill,
        count: Number(form.count) || 5,
      });

      const c = data.content || data;
      setResult(c);
      toast.success('Đã tạo bài tập thành công!');
    } catch (err) {
      console.error('Exercise generation error:', err);
      toast.error('Có lỗi xảy ra khi tạo bài tập. Vui lòng thử lại!');
    } finally {
      setLoading(false);
    }
  };

  const checkAnswers = () => setChecked(true);

  const questionsList = result?.questions || [];
  const score = checked && questionsList.length > 0
    ? questionsList.filter((q) => answers[q.number] === q.correctAnswer).length
    : 0;

  return (
    <div>
      <div className="clay-card" style={{ padding: 28, marginBottom: 24 }}>
        <h3 style={{ fontWeight: 800, marginBottom: 20, color: '#1a202c', display: 'flex', alignItems: 'center', gap: 8 }}>
          <BookOpen size={20} color="#2563EB" />
          Tạo bài tập AI theo yêu cầu
        </h3>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 20 }}>
            <div>
              <label style={{ display: 'block', fontWeight: 700, marginBottom: 6, color: '#334155', fontSize: '0.85rem' }}>
                Chủ đề bài học
              </label>
              <input
                className="clay-input"
                placeholder="VD: Conditionals, Job Interview, Travel..."
                value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontWeight: 700, marginBottom: 6, color: '#334155', fontSize: '0.85rem' }}>
                Cấp độ (CEFR)
              </label>
              <select
                className="clay-input"
                value={form.level}
                onChange={(e) => setForm({ ...form, level: e.target.value })}
                style={{ cursor: 'pointer' }}
              >
                {LEVELS.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontWeight: 700, marginBottom: 6, color: '#334155', fontSize: '0.85rem' }}>
                Kỹ năng
              </label>
              <select
                className="clay-input"
                value={form.skill}
                onChange={(e) => setForm({ ...form, skill: e.target.value })}
                style={{ cursor: 'pointer' }}
              >
                {SKILL_FOR_EXERCISE.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontWeight: 700, marginBottom: 6, color: '#334155', fontSize: '0.85rem' }}>
                Số lượng câu hỏi
              </label>
              <input
                className="clay-input"
                type="number"
                min="3"
                max="10"
                value={form.count}
                onChange={(e) => setForm({ ...form, count: e.target.value })}
              />
            </div>
          </div>

          <button
            type="submit"
            className="clay-btn clay-btn-primary"
            disabled={loading}
            style={{ padding: '12px 24px', display: 'flex', alignItems: 'center', gap: 8, opacity: loading ? 0.7 : 1 }}
          >
            <Sparkles size={18} />
            {loading ? 'AI đang tạo bài tập...' : 'Tạo bài tập ngay'}
          </button>
        </form>
      </div>

      {result && questionsList.length > 0 && (
        <div className="clay-card" style={{ padding: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h3 style={{ fontWeight: 800, color: '#1a202c', margin: '0 0 4px 0' }}>
                <IconBooks size={16} /> {result.skill || form.skill} - {result.level || form.level}
              </h3>
              <div style={{ color: '#64748b', fontSize: '0.85rem', fontWeight: 600 }}>
                Chủ đề: {result.topic || form.topic || 'General'}
              </div>
            </div>

            {checked && (
              <div
                style={{
                  padding: '8px 20px',
                  borderRadius: 14,
                  fontWeight: 800,
                  fontSize: '1rem',
                  background: score >= questionsList.length * 0.8 ? '#dcfce7' : '#fee2e2',
                  color: score >= questionsList.length * 0.8 ? '#166534' : '#991b1b',
                  border: `2px solid ${score >= questionsList.length * 0.8 ? '#86efac' : '#fca5a5'}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <IconTrophy size={16} /> {score}/{questionsList.length} câu đúng ({(score / questionsList.length * 100).toFixed(0)}%)
              </div>
            )}
          </div>

          {questionsList.map((q, qi) => (
            <div
              key={qi}
              style={{
                marginBottom: 20,
                padding: 20,
                borderRadius: 16,
                background: checked
                  ? answers[q.number] === q.correctAnswer
                    ? '#f0fdf4'
                    : '#fef2f2'
                  : '#f8fafc',
                border: checked
                  ? `2px solid ${answers[q.number] === q.correctAnswer ? '#bbf7d0' : '#fecaca'}`
                  : '2px solid #e2e8f0',
              }}
            >
              <p style={{ fontWeight: 700, color: '#1a202c', marginBottom: 14, fontSize: '0.98rem' }}>
                <span style={{ color: '#1d4ed8', fontWeight: 900 }}>Câu {q.number}: </span>
                {q.question}
              </p>

              {q.options && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {q.options.map((opt, oi) => {
                    const isSelected = answers[q.number] === opt;
                    const isCorrect = opt === q.correctAnswer;
                    return (
                      <label
                        key={oi}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                          padding: '12px 16px',
                          borderRadius: 12,
                          cursor: checked ? 'default' : 'pointer',
                          background: checked
                            ? isCorrect
                              ? '#dcfce7'
                              : isSelected
                              ? '#fee2e2'
                              : '#ffffff'
                            : isSelected
                            ? '#dbeafe'
                            : '#ffffff',
                          border: `2px solid ${
                            checked
                              ? isCorrect
                                ? '#2563EB'
                                : isSelected
                                ? '#dc2626'
                                : '#e2e8f0'
                              : isSelected
                              ? '#3b82f6'
                              : '#e2e8f0'
                          }`,
                          fontWeight: 600,
                          fontSize: '0.92rem',
                          color: '#1e293b',
                          transition: 'all 0.15s',
                        }}
                      >
                        <input
                          type="radio"
                          name={`q${q.number}`}
                          value={opt}
                          checked={isSelected}
                          onChange={() => !checked && setAnswers({ ...answers, [q.number]: opt })}
                          disabled={checked}
                          style={{ accentColor: '#2563EB' }}
                        />
                        {opt}
                        {checked && isCorrect && (
                          <span style={{ color: '#1d4ed8', fontWeight: 800, marginLeft: 'auto' }}><><IconCheck size={16} /> Đáp án đúng</></span>
                        )}
                      </label>
                    );
                  })}
                </div>
              )}

              {checked && q.explanation && (
                <div
                  style={{
                    marginTop: 12,
                    padding: '10px 14px',
                    borderRadius: 10,
                    background: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    fontSize: '0.86rem',
                    color: '#1e40af',
                    fontWeight: 600,
                  }}
                >
                  <IconBulb size={16} /> {q.explanation}
                </div>
              )}
            </div>
          ))}

          {!checked ? (
            <button
              className="clay-btn clay-btn-primary"
              onClick={checkAnswers}
              disabled={Object.keys(answers).length < questionsList.length}
              style={{
                padding: '12px 28px',
                fontSize: '1rem',
                opacity: Object.keys(answers).length < questionsList.length ? 0.6 : 1,
              }}
            >
              <><IconCircleCheck size={16} /> Kiểm tra đáp án</>
            </button>
          ) : (
            <button
              className="clay-btn"
              onClick={() => { setChecked(false); setAnswers({}); }}
              style={{
                padding: '10px 20px',
                fontSize: '0.9rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <RefreshCw size={15} /> Làm lại bài này
            </button>
          )}
        </div>
      )}
    </div>
  );
}
