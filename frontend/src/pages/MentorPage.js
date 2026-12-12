import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { mentorAPI, agentAPI, chatAPI } from '../api/api';
import { MessageCircle, Send, User, Bot, Sparkles, Volume2, Clock, CheckCircle, Search, Users } from '../components/icons';
import { toast } from 'react-toastify';
import { IconMessage, IconSchool, IconTarget } from '@tabler/icons-react';

export default function MentorPage() {
  const { user } = useAuth();
  const [myMentor, setMyMentor] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [selectedConv, setSelectedConv] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState('human'); // 'human' | 'ai' | 'direct'

  // Direct chat (chatAPI) state
  const [contacts, setContacts] = useState([]);
  const [contactQuery, setContactQuery] = useState('');
  const [activeContact, setActiveContact] = useState(null);
  const [directMessages, setDirectMessages] = useState([]);
  const [directInput, setDirectInput] = useState('');
  const [directLoading, setDirectLoading] = useState(false);
  const directEndRef = useRef(null);

  // AI Mentor conversation state
  const [aiMessages, setAiMessages] = useState([
    {
      role: 'assistant',
      content: "Xin chào! Tôi là AI Mentor 24/7 của bạn tại ABC English. Tôi luôn ở đây để giúp bạn giải đáp ngữ pháp, định hướng lộ trình học tập, chữa bài tập hoặc luyện giao tiếp phản xạ. Hôm nay bạn muốn được hướng dẫn điều gì?",
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const messagesEndRef = useRef(null);
  const aiMessagesEndRef = useRef(null);

  const isMentor = user?.role === 'TEACHER' || user?.role === 'ADMIN';

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    aiMessagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [aiMessages, aiLoading]);

  useEffect(() => {
    directEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [directMessages]);

  // Load danh sách liên hệ khi vào chế độ chat trực tiếp
  useEffect(() => {
    if (mode === 'direct') {
      loadContacts();
    }
  }, [mode]);

  const loadContacts = async (q = '') => {
    setDirectLoading(true);
    try {
      const res = await chatAPI.getContacts(q || undefined);
      const data = res.data;
      setContacts(Array.isArray(data) ? data : (data?.data || []));
    } catch (err) {
      console.error('Load contacts failed:', err);
      toast.error('Không thể tải danh sách liên hệ');
    } finally {
      setDirectLoading(false);
    }
  };

  const openConversation = async (contact) => {
    setActiveContact(contact);
    setDirectMessages([]);
    setDirectLoading(true);
    try {
      const res = await chatAPI.getConversation(contact.id, 0, 50);
      const data = res.data;
      const list = Array.isArray(data) ? data : (data?.content || data?.messages || []);
      setDirectMessages(list);
    } catch (err) {
      console.error('Load conversation failed:', err);
    } finally {
      setDirectLoading(false);
    }
  };

  const sendDirectMessage = async () => {
    const text = directInput.trim();
    if (!text || !activeContact) return;
    setDirectInput('');
    // optimistic update
    const optimistic = {
      id: `tmp-${Date.now()}`,
      senderId: user?.id,
      receiverId: activeContact.id,
      content: text,
      sentAt: new Date().toISOString(),
      _pending: true,
    };
    setDirectMessages(prev => [...prev, optimistic]);
    try {
      await chatAPI.send(activeContact.id, text);
      const res = await chatAPI.getConversation(activeContact.id, 0, 50);
      const data = res.data;
      const list = Array.isArray(data) ? data : (data?.content || data?.messages || []);
      if (list.length) setDirectMessages(list);
    } catch (err) {
      console.error('Send direct message failed:', err);
      setDirectMessages(prev => prev.filter(m => m.id !== optimistic.id));
      toast.error('Không thể gửi tin nhắn');
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      if (isMentor) {
        const res = await mentorAPI.getStudents();
        if (res?.data) setConversations(res.data);
      } else {
        const res = await mentorAPI.getMentor();
        if (res?.data) {
          setMyMentor(res.data);
          if (res.data.hasMentor && res.data.id) {
            fetchMessages(res.data.id);
          } else {
            // Default to AI mode if no human mentor is assigned yet
            setMode('ai');
          }
        }
      }
    } catch (err) {
      console.error('Mentor fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (assignmentId) => {
    try {
      const res = await mentorAPI.getMessages(assignmentId);
      if (res?.data) setMessages(res.data);
    } catch (err) {
      console.error('Fetch messages error:', err);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) return;
    const assignmentId = isMentor ? selectedConv?.id : myMentor?.id;
    if (!assignmentId) return;

    try {
      const text = newMessage.trim();
      setNewMessage('');
      await mentorAPI.sendMessage(assignmentId, text);
      fetchMessages(assignmentId);
    } catch (err) {
      toast.error('Không thể gửi tin nhắn.');
    }
  };

  const sendAiMessage = async () => {
    if (!aiInput.trim() || aiLoading) return;
    const userText = aiInput.trim();
    const timeStr = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

    setAiMessages((prev) => [...prev, { role: 'user', content: userText, time: timeStr }]);
    setAiInput('');
    setAiLoading(true);

    try {
      const prompt = `[Mentor Mode: Patient Academic & Career English Mentor]\n${userText}`;
      const { data } = await agentAPI.chat({ message: prompt, sessionType: 'MENTOR' });
      const c = data?.content || data;
      const reply = c.message || c.response || (typeof c === 'string' ? c : 'Tôi đã nhận được câu hỏi của bạn.');

      setAiMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: reply,
          time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err) {
      setAiMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Xin lỗi, tôi đang gặp gián đoạn kết nối. Vui lòng thử lại sau giây lát!',
          time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  const speakText = (text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text.replace(/[*_#`]/g, ''));
    utter.lang = 'en-US';
    utter.rate = 0.92;
    window.speechSynthesis.speak(utter);
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 80, color: '#718096', fontWeight: 600 }}>
        Đang tải dữ liệu Mentor...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontWeight: 900, fontSize: '2rem', color: '#1a202c', margin: '0 0 6px 0' }}>
            <IconSchool size={16} /> {isMentor ? 'Học viên của tôi' : 'Cố vấn học tập (Mentor)'}
          </h1>
          <p style={{ color: '#64748b', fontWeight: 600, margin: 0 }}>
            {isMentor ? 'Theo dõi, giải đáp và định hướng cho học viên' : 'Trao đổi 1:1 với Mentor và nhận hỗ trợ 24/7 từ AI Mentor'}
          </p>
        </div>

        {!isMentor && (
          <div style={{ display: 'flex', gap: 8, background: '#f1f5f9', padding: 4, borderRadius: 14 }}>
            <button
              type="button"
              onClick={() => setMode('human')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 16px',
                borderRadius: 10,
                border: 'none',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer',
                background: mode === 'human' ? '#ffffff' : 'transparent',
                color: mode === 'human' ? '#1d4ed8' : '#64748b',
                boxShadow: mode === 'human' ? '0 2px 6px rgba(0,0,0,0.08)' : 'none',
              }}
            >
              <User size={15} /> Mentor giảng viên
            </button>
            <button
              type="button"
              onClick={() => setMode('ai')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 16px',
                borderRadius: 10,
                border: 'none',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer',
                background: mode === 'ai' ? '#ffffff' : 'transparent',
                color: mode === 'ai' ? '#2563eb' : '#64748b',
                boxShadow: mode === 'ai' ? '0 2px 6px rgba(0,0,0,0.08)' : 'none',
              }}
            >
              <Bot size={15} /> AI Mentor 24/7
            </button>
            <button
              type="button"
              onClick={() => setMode('direct')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 16px',
                borderRadius: 10,
                border: 'none',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer',
                background: mode === 'direct' ? '#ffffff' : 'transparent',
                color: mode === 'direct' ? '#1d4ed8' : '#64748b',
                boxShadow: mode === 'direct' ? '0 2px 6px rgba(0,0,0,0.08)' : 'none',
              }}
            >
              <Users size={15} /> Chat trực tiếp
            </button>
          </div>
        )}
      </div>

      {/* AI Mentor Mode */}
      {!isMentor && mode === 'ai' && (
        <div className="clay-card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: 560 }}>
          <div style={{ padding: '16px 20px', borderBottom: '2px solid #e2e8f0', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 38, height: 38, borderRadius: 12, background: '#dbeafe', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Bot size={22} color="#2563eb" />
              </div>
              <div>
                <div style={{ fontWeight: 800, color: '#1a202c', fontSize: '0.96rem' }}>AI Mentor 24/7</div>
                <div style={{ fontSize: '0.75rem', color: '#1d4ed8', fontWeight: 700 }}>● Luôn sẵn sàng hỗ trợ</div>
              </div>
            </div>
            <span style={{ fontSize: '0.78rem', background: '#eff6ff', color: '#1d4ed8', padding: '3px 10px', borderRadius: 8, fontWeight: 700 }}>
              Groq Powered
            </span>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
            {aiMessages.map((msg, i) => {
              const isUser = msg.role === 'user';
              return (
                <div key={i} style={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start' }}>
                  <div
                    style={{
                      maxWidth: '80%',
                      padding: '12px 18px',
                      borderRadius: 18,
                      background: isUser ? '#2563eb' : '#f8fafc',
                      color: isUser ? 'white' : '#1e293b',
                      border: isUser ? 'none' : '2px solid #e2e8f0',
                      boxShadow: isUser ? '0 4px 12px rgba(37, 99, 235, 0.2)' : 'none',
                      fontWeight: 500,
                      fontSize: '0.94rem',
                      lineHeight: 1.6,
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {!isUser && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <span style={{ fontWeight: 800, fontSize: '0.78rem', color: '#2563eb' }}>AI Mentor</span>
                        <button
                          type="button"
                          onClick={() => speakText(msg.content)}
                          style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: 2 }}
                        >
                          <Volume2 size={13} />
                        </button>
                      </div>
                    )}
                    {msg.content}
                    <div style={{ fontSize: '0.68rem', opacity: 0.7, marginTop: 4, textAlign: 'right' }}>
                      {msg.time}
                    </div>
                  </div>
                </div>
              );
            })}
            {aiLoading && (
              <div style={{ display: 'flex', gap: 6, padding: '8px 12px', alignItems: 'center', color: '#64748b', fontSize: '0.85rem' }}>
                <Sparkles size={16} color="#2563eb" /> AI Mentor đang suy nghĩ...
              </div>
            )}
            <div ref={aiMessagesEndRef} />
          </div>

          {/* Input */}
          <div style={{ padding: '16px 20px', borderTop: '2px solid #e2e8f0', display: 'flex', gap: 10, background: '#ffffff' }}>
            <input
              className="clay-input"
              placeholder="Đặt câu hỏi về bài học, lộ trình hoặc nhờ sửa bài..."
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendAiMessage()}
              style={{ flex: 1, padding: '12px 16px', borderRadius: 12, fontSize: '0.92rem' }}
            />
            <button
              className="clay-btn clay-btn-primary"
              onClick={sendAiMessage}
              disabled={aiLoading || !aiInput.trim()}
              style={{ padding: '12px 20px', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <Send size={16} /> Gửi
            </button>
          </div>
        </div>
      )}

      {/* Human Mentor Mode */}
      {(isMentor || mode === 'human') && (
        <div style={{ display: 'grid', gridTemplateColumns: isMentor ? '300px 1fr' : '1fr', gap: 24 }}>
          {/* Sidebar */}
          {isMentor ? (
            <div className="clay-card" style={{ padding: 0, overflow: 'hidden', height: 'fit-content' }}>
              <div style={{ padding: '16px 20px', borderBottom: '2px solid #e2e8f0', fontWeight: 800, color: '#1a202c' }}>
                Danh sách học viên ({conversations.length})
              </div>
              {conversations.length === 0 ? (
                <div style={{ padding: 24, textAlign: 'center', color: '#718096', fontWeight: 600 }}>
                  Chưa có học viên nào được gán
                </div>
              ) : (
                conversations.map((conv, i) => (
                  <div
                    key={i}
                    onClick={() => { setSelectedConv(conv); fetchMessages(conv.id); }}
                    style={{
                      padding: '14px 20px',
                      cursor: 'pointer',
                      borderBottom: '1px solid #f1f5f9',
                      background: selectedConv?.id === conv.id ? '#dcfce7' : 'transparent',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 10,
                          background: '#eff6ff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 900,
                          fontSize: '0.9rem',
                          color: '#1d4ed8',
                        }}
                      >
                        {(conv.student?.fullName || conv.student?.username || 'U')[0].toUpperCase()}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, color: '#1a202c', fontSize: '0.9rem' }}>
                          {conv.student?.fullName || conv.student?.username}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#718096' }}>Level: {conv.student?.level}</div>
                      </div>
                      {conv.unreadMessages > 0 && (
                        <div
                          style={{
                            width: 20,
                            height: 20,
                            borderRadius: '50%',
                            background: '#dc2626',
                            color: 'white',
                            fontSize: '0.7rem',
                            fontWeight: 900,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {conv.unreadMessages}
                        </div>
                      )}
                    </div>
                    {conv.learningGoal && (
                      <div style={{ fontSize: '0.75rem', color: '#718096', marginTop: 4 }}>
                        Mục tiêu: {conv.learningGoal}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          ) : (
            myMentor?.hasMentor && (
              <div className="clay-card" style={{ padding: 20, marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: 16,
                      background: '#2563eb',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 900,
                      fontSize: '1.4rem',
                      color: 'white',
                    }}
                  >
                    {(myMentor.mentor?.fullName || 'M')[0].toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontWeight: 900, fontSize: '1.15rem', color: '#1a202c' }}>
                      {myMentor.mentor?.fullName || 'Mentor Giảng Viên'}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: '#64748b' }}>Mentor cá nhân của bạn</div>
                    {myMentor.learningGoal && (
                      <div style={{ fontSize: '0.8rem', color: '#1d4ed8', fontWeight: 600, marginTop: 3 }}>
                        <><IconTarget size={16} /> Mục tiêu:</> {myMentor.learningGoal}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          )}

          {/* Chat Area */}
          <div className="clay-card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: 500 }}>
            {((isMentor && selectedConv) || (!isMentor && myMentor?.hasMentor)) ? (
              <>
                <div style={{ padding: '16px 20px', borderBottom: '2px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <MessageCircle size={18} color="#2563EB" />
                  <span style={{ fontWeight: 700, color: '#1a202c' }}>
                    {isMentor ? (selectedConv?.student?.fullName || selectedConv?.student?.username) : myMentor?.mentor?.fullName}
                  </span>
                </div>

                <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {messages.map((msg, i) => {
                    const isMine = msg.sender?.id === user?.id;
                    return (
                      <div key={i} style={{ display: 'flex', justifyContent: isMine ? 'flex-end' : 'flex-start' }}>
                        <div
                          style={{
                            maxWidth: '72%',
                            padding: '10px 16px',
                            borderRadius: 18,
                            background: isMine ? '#2563eb' : '#f1f5f9',
                            color: isMine ? 'white' : '#1e293b',
                            fontWeight: 500,
                            fontSize: '0.94rem',
                            lineHeight: 1.6,
                          }}
                        >
                          {msg.content}
                          <div style={{ fontSize: '0.68rem', opacity: 0.7, marginTop: 4, textAlign: 'right' }}>
                            {new Date(msg.sentAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                <div style={{ padding: '16px 20px', borderTop: '2px solid #e2e8f0', display: 'flex', gap: 10 }}>
                  <input
                    className="clay-input"
                    placeholder="Nhập tin nhắn cho mentor..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                    style={{ flex: 1, padding: '10px 16px', borderRadius: 12 }}
                  />
                  <button
                    className="clay-btn clay-btn-primary"
                    onClick={sendMessage}
                    style={{ padding: '10px 20px', borderRadius: 12 }}
                  >
                    <Send size={16} />
                  </button>
                </div>
              </>
            ) : (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
                <div style={{ textAlign: 'center', maxWidth: 450 }}>
                  <div style={{ fontSize: '3rem', marginBottom: 16 }}><IconSchool size={16} /></div>
                  <h3 style={{ fontWeight: 800, color: '#1a202c', marginBottom: 8 }}>
                    {isMentor ? 'Chọn một học viên để nhắn tin' : 'Bạn chưa được phân công Mentor giảng viên'}
                  </h3>
                  <p style={{ color: '#64748b', fontWeight: 500, lineHeight: 1.6, marginBottom: 20 }}>
                    {isMentor
                      ? 'Chọn học viên từ danh sách bên trái để bắt đầu buổi trao đổi.'
                      : 'Đừng lo lắng! Bạn có thể sử dụng ngay AI Mentor 24/7 để được giải đáp tức thì mọi thắc mắc về tiếng Anh.'}
                  </p>
                  {!isMentor && (
                    <button
                      type="button"
                      onClick={() => setMode('ai')}
                      className="clay-btn clay-btn-primary"
                      style={{ padding: '10px 24px', display: 'inline-flex', alignItems: 'center', gap: 8 }}
                    >
                      <Bot size={18} /> Chuyển sang AI Mentor 24/7
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Direct chat mode (chatAPI) ── */}
      {!isMentor && mode === 'direct' && (
        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 20, alignItems: 'start' }}>
          {/* Contacts list */}
          <div className="clay-card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '14px 16px', borderBottom: '2px solid #e2e8f0' }}>
              <div style={{ fontWeight: 800, color: '#1a202c', marginBottom: 10 }}>
                Liên hệ ({contacts.length})
              </div>
              <div style={{ position: 'relative' }}>
                <Search
                  size={15}
                  color="#94a3b8"
                  style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  className="clay-input"
                  placeholder="Tìm người dùng..."
                  value={contactQuery}
                  onChange={(e) => setContactQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') loadContacts(contactQuery);
                  }}
                  style={{ padding: '8px 12px 8px 32px', fontSize: '0.85rem' }}
                />
              </div>
            </div>

            {directLoading && contacts.length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', color: '#718096', fontWeight: 600 }}>
                Đang tải...
              </div>
            ) : contacts.length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', color: '#718096', fontWeight: 600, fontSize: '0.85rem' }}>
                Không tìm thấy người dùng
              </div>
            ) : (
              contacts.map((c, i) => (
                <div
                  key={c.id ?? i}
                  onClick={() => openConversation(c)}
                  style={{
                    padding: '12px 16px',
                    cursor: 'pointer',
                    borderBottom: '1px solid #f1f5f9',
                    background: activeContact?.id === c.id ? '#eff6ff' : 'transparent',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{
                      width: 34, height: 34, borderRadius: 10,
                      background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 900, fontSize: '0.85rem', color: '#1d4ed8', flexShrink: 0,
                    }}>
                      {(c.fullName || c.username || 'U')[0].toUpperCase()}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, color: '#1a202c', fontSize: '0.86rem' }}>
                        {c.fullName || c.username}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#718096' }}>
                        {c.role}{c.level ? ` · ${c.level}` : ''}
                      </div>
                    </div>
                    <Link
                      to={`/users/${c.id}`}
                      onClick={(e) => e.stopPropagation()}
                      title="Xem hồ sơ"
                      style={{ color: '#94a3b8', display: 'flex', padding: 4 }}
                    >
                      <User size={15} />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Conversation */}
          <div className="clay-card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: 520 }}>
            {activeContact ? (
              <>
                <div style={{ padding: '14px 20px', borderBottom: '2px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 10, background: '#2563eb',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 900, color: '#fff', fontSize: '0.9rem',
                  }}>
                    {(activeContact.fullName || activeContact.username || 'U')[0].toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, color: '#1a202c', fontSize: '0.92rem' }}>
                      {activeContact.fullName || activeContact.username}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      {activeContact.role} · {activeContact.level}
                    </div>
                  </div>
                </div>

                <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {directLoading ? (
                    <div style={{ textAlign: 'center', color: '#718096', fontWeight: 600, padding: 30 }}>
                      Đang tải tin nhắn...
                    </div>
                  ) : directMessages.length === 0 ? (
                    <div style={{ textAlign: 'center', color: '#718096', fontWeight: 600, padding: 30 }}>
                      Chưa có tin nhắn nào. Hãy gửi lời chào đầu tiên!
                    </div>
                  ) : (
                    directMessages.map((msg, i) => {
                      const isMine = msg.senderId === user?.id;
                      return (
                        <div key={msg.id ?? i} style={{ display: 'flex', justifyContent: isMine ? 'flex-end' : 'flex-start' }}>
                          <div style={{
                            maxWidth: '72%',
                            padding: '10px 16px',
                            borderRadius: 18,
                            background: isMine ? '#2563eb' : '#f1f5f9',
                            color: isMine ? 'white' : '#1e293b',
                            fontWeight: 500,
                            fontSize: '0.92rem',
                            lineHeight: 1.6,
                            opacity: msg._pending ? 0.6 : 1,
                          }}>
                            {msg.content}
                            <div style={{ fontSize: '0.68rem', opacity: 0.7, marginTop: 4, textAlign: 'right' }}>
                              {new Date(msg.sentAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={directEndRef} />
                </div>

                <div style={{ padding: '16px 20px', borderTop: '2px solid #e2e8f0', display: 'flex', gap: 10 }}>
                  <input
                    className="clay-input"
                    placeholder="Nhập tin nhắn..."
                    value={directInput}
                    onChange={(e) => setDirectInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && sendDirectMessage()}
                    style={{ flex: 1, padding: '10px 16px', borderRadius: 12 }}
                  />
                  <button
                    className="clay-btn clay-btn-primary"
                    onClick={sendDirectMessage}
                    style={{ padding: '10px 20px', borderRadius: 12 }}
                  >
                    <Send size={16} />
                  </button>
                </div>
              </>
            ) : (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
                <div style={{ textAlign: 'center', maxWidth: 400 }}>
                  <div style={{ fontSize: '3rem', marginBottom: 16 }}><IconMessage size={16} /></div>
                  <h3 style={{ fontWeight: 800, color: '#1a202c', marginBottom: 8 }}>
                    Chọn một người để bắt đầu chat
                  </h3>
                  <p style={{ color: '#64748b', fontWeight: 500, lineHeight: 1.6 }}>
                    Tìm kiếm giảng viên hoặc bạn học để trao đổi trực tiếp về bài học.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
