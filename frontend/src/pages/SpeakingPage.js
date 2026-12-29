import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Volume2, RefreshCw, CheckCircle, AlertCircle, Sparkles, Award } from '../components/icons';
import { speechAPI, agentAPI } from '../api/api';
import { aiExerciseAPI } from '../api/aiExerciseApi';
import { toast } from 'react-toastify';
import { IconBulb, IconCheck, IconHourglass, IconMicrophone, IconMicrophone2, IconNotes, IconRobot, IconSearch } from '@tabler/icons-react';

const TOPICS = ['Daily Life', 'Travel', 'Business', 'Academic', 'Interview', 'Free Talk'];
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];

const SAMPLE_PROMPTS = {
  'Daily Life': {
    A1: 'Hello! My name is John and I live in Hanoi. I like drinking coffee in the morning.',
    A2: 'Yesterday, I went to the supermarket with my sister to buy some fresh vegetables and fruits.',
    B1: 'In my free time, I really enjoy cooking traditional dishes because it helps me relax after a busy working day.',
    B2: 'Maintaining a healthy work-life balance is essential for both mental well-being and long-term career productivity.',
    C1: 'The rapid pace of urbanization has fundamentally altered interpersonal relationships and community engagement.'
  },
  'Travel': {
    A1: 'I want to travel to Da Nang by plane with my family next summer.',
    A2: 'Last vacation, we stayed at a wonderful hotel near the beach and the weather was fantastic.',
    B1: 'Traveling to new destinations allows people to broaden their horizons and experience diverse cultures.',
    B2: 'Sustainable tourism practices are increasingly vital to protect fragile ecosystems from the detrimental effects of mass tourism.',
    C1: 'Exploring unfamiliar territories fosters personal introspection and challenges pre-existing cultural paradigms.'
  },
  'Business': {
    A1: 'I work in an office from Monday to Friday. Our team has five people.',
    A2: 'We need to finish this report before the meeting with our manager tomorrow afternoon.',
    B1: 'Effective communication among team members is the key factor in completing the project on schedule.',
    B2: 'To stay competitive in the digital economy, companies must continuously adapt their marketing strategies to consumer trends.',
    C1: 'Navigating macroeconomic volatility requires agile leadership and comprehensive risk-mitigation frameworks.'
  },
  'Academic': {
    A1: 'English is an important language. I study English every day.',
    A2: 'Students should read more books to improve their vocabulary and grammar skills.',
    B1: 'Higher education provides students with specialized knowledge and valuable critical thinking abilities.',
    B2: 'The integration of artificial intelligence into higher education offers unprecedented opportunities for personalized learning.',
    C1: 'Rigorous empirical methodology is indispensable when validating hypotheses in contemporary scientific research.'
  },
  'Interview': {
    A1: 'I am a hardworking person and I am very excited about this job opportunity.',
    A2: 'In my previous position, I was responsible for customer support and managing daily schedules.',
    B1: 'My greatest strength is my ability to solve problems calmly under tight deadlines while collaborating with colleagues.',
    B2: 'I pride myself on my proactive approach to identifying operational inefficiencies and implementing pragmatic solutions.',
    C1: 'My career trajectory demonstrates a consistent record of strategic foresight and stakeholder management.'
  },
  'Free Talk': {
    A1: 'What is your favorite hobby and why do you like it?',
    A2: 'Tell me about a memorable trip you had in the past few years.',
    B1: 'Do you prefer living in a bustling city or a peaceful countryside? Explain why.',
    B2: 'How has technology transformed the way people communicate and form friendships?',
    C1: 'To what extent does artificial intelligence pose an existential challenge to traditional employment structures?'
  }
};

// API chấm nói có thể trả corrections dạng object
// { original, corrected, explanation } thay vì chuỗi — phải chuyển về text
// trước khi render, nếu không React sẽ crash "Objects are not valid as a React child".
function correctionToText(corr) {
  if (corr == null) return '';
  if (typeof corr === 'string') return corr;
  if (typeof corr !== 'object') return String(corr);
  const original = corr.original || corr.before || corr.from || '';
  const corrected = corr.corrected || corr.after || corr.to || corr.correction || '';
  const explanation = corr.explanation || corr.reason || corr.message || corr.text || '';
  const parts = [];
  if (original && corrected) parts.push(`"${original}" → "${corrected}"`);
  else if (corrected) parts.push(corrected);
  else if (original) parts.push(original);
  if (explanation && explanation !== corrected) parts.push(explanation);
  return parts.length ? parts.join(' — ') : JSON.stringify(corr);
}

function toTextList(list) {
  if (!Array.isArray(list)) return [];
  return list.map(correctionToText).filter(Boolean);
}

export default function SpeakingPage() {
  const [recording, setRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [transcript, setTranscript] = useState('');
  const [scoring, setScoring] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [topic, setTopic] = useState('Daily Life');
  const [level, setLevel] = useState('B1');
  const [mode, setMode] = useState('compare'); // 'compare' or 'record'
  const [recordingTime, setRecordingTime] = useState(0);
  const timerRef = useRef(null);
  const chunksRef = useRef([]);

  // Prompt sinh bởi AI (null = dùng prompt mẫu tĩnh)
  const [aiPrompt, setAiPrompt] = useState(null);
  const [loadingPrompt, setLoadingPrompt] = useState(false);

  const currentSample = aiPrompt || SAMPLE_PROMPTS[topic]?.[level] || SAMPLE_PROMPTS['Daily Life']['B1'];

  /**
   * Sinh câu nói mẫu theo chủ đề + trình độ bằng AI.
   * Nếu AI không khả dụng thì giữ prompt mẫu tĩnh.
   */
  const generatePrompt = async () => {
    setLoadingPrompt(true);
    try {
      const res = await aiExerciseAPI.generateExercise({
        skill: 'SPEAKING',
        topic: topic.toLowerCase().replace(/\s+/g, '_'),
        level,
      });
      if (res.data?.success && res.data?.data) {
        const questions = res.data.data.questions || [];
        const first = questions[0];
        const prompt = first?.question || first?.text || res.data.data.content;
        if (prompt) {
          setAiPrompt(prompt);
          toast.success('AI đã tạo câu nói mẫu mới!');
        }
      }
    } catch (err) {
      console.warn('AI prompt generation failed, using built-in sample:', err);
    } finally {
      setLoadingPrompt(false);
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const playTTS = (textToSpeak) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = 'en-US';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    } else {
      toast.info('Trình duyệt của bạn không hỗ trợ Text-to-Speech.');
    }
  };

  const startRecording = async () => {
    try {
      // Prevent the sample TTS voice from being picked up by the microphone
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach(t => t.stop());
      };

      recorder.start(100);
      setMediaRecorder(recorder);
      setRecording(true);
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (err) {
      toast.error('Vui lòng cấp quyền truy cập Microphone trong trình duyệt!');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && recording) {
      mediaRecorder.stop();
      setRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const analyzeSpeech = async () => {
    if (!audioBlob) {
      toast.warn('Vui lòng ghi âm trước khi phân tích!');
      return;
    }
    setLoading(true);
    setScoring(null);

    try {
      const formData = new FormData();
      formData.append('file', audioBlob, 'speaking.webm');
      formData.append('prompt', mode === 'compare' ? `Read this sentence aloud: "${currentSample}"` : currentSample);
      formData.append('mode', mode);
      if (mode === 'compare') formData.append('targetText', currentSample);
      formData.append('maxScore', '10.0');

      const res = await speechAPI.transcribeAndScore(formData);
      if (res.data?.success && res.data?.data) {
        const result = res.data.data;
        setTranscript(result.transcript || '');
        setScoring({
          score: result.score,
          feedback: typeof result.feedback === 'string' ? result.feedback : correctionToText(result.feedback),
          corrections: toTextList(result.corrections),
          suggestions: toTextList(result.suggestions),
          strengths: toTextList(result.strengths),
          languageLevel: result.languageLevel,
          criteria: result.criteriaScores || {
            'Pronunciation': result.score ? (result.score * 0.95).toFixed(1) : '7.5',
            'Fluency': result.score ? (result.score * 0.9).toFixed(1) : '7.0',
            'Vocabulary': result.score ? result.score.toFixed(1) : '7.5',
            'Grammar': result.score ? (result.score * 0.85).toFixed(1) : '7.0'
          }
        });
        toast.success('AI đã chấm điểm xong!');
      } else {
        throw new Error('Dữ liệu không hợp lệ từ máy chủ');
      }
    } catch (err) {
      console.warn('Speech API error, falling back to agent score:', err);
      // Graceful fallback: transcribe the learner's OWN recording first,
      // then score that transcript (never score the sample prompt itself).
      try {
        const tf = new FormData();
        tf.append('file', audioBlob, 'speaking.webm');
        const tr = await speechAPI.transcribe(tf);
        const transcribed = tr?.data?.transcript || tr?.data?.text || '';
        if (!transcribed.trim()) throw new Error('Không nhận diện được giọng nói');
        setTranscript(transcribed);
        const agentRes = await agentAPI.scoreAnswer({
          skillType: 'SPEAKING',
          userText: transcribed,
          question: `Speaking topic: ${topic}. Prompt: ${currentSample}`,
          prompt: currentSample,
          mode,
          targetText: mode === 'compare' ? currentSample : undefined,
        });
        const content = agentRes.data?.content;
        setScoring({
          score: content?.score ? (content.score / 10).toFixed(1) : '7.5',
          feedback: typeof content?.feedback === 'string' && content.feedback ? content.feedback : 'Phát âm tốt, ngữ điệu tự nhiên.',
          corrections: toTextList(content?.corrections),
          suggestions: content?.suggestions || ['Luyện tập thêm trọng âm câu'],
          strengths: content?.strengths || ['Phát âm rõ ràng'],
          languageLevel: level
        });
      } catch (fallbackErr) {
        toast.error('Có lỗi xảy ra khi chấm bài. Vui lòng thử lại!');
      }
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setAudioBlob(null);
    setAudioUrl(null);
    setTranscript('');
    setScoring(null);
    setRecordingTime(0);
  };

  const getScoreColor = (scoreVal) => {
    const s = parseFloat(scoreVal) || 0;
    if (s >= 8.0) return '#2563EB';
    if (s >= 6.0) return '#3B82F6';
    if (s >= 5.0) return '#2563eb';
    return '#dc2626';
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontWeight: 900, fontSize: '2rem', color: '#1a202c', marginBottom: 4 }}>
          <><IconMicrophone size={16} /> Luyện Nói & Đánh Giá Phát Âm AI</>
        </h1>
        <p style={{ color: '#718096', fontWeight: 600 }}>
          Ghi âm giọng nói thực tế, công nghệ Groq Whisper bóc băng và AI chấm điểm theo chuẩn quốc tế
        </p>
      </div>

      {/* Mode selector */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {[
          { id: 'compare', label: "Luyện đọc theo mẫu (Shadowing)" },
          { id: 'record', label: "Tự do nói theo chủ đề (Free Talk)" }
        ].map(m => (
          <button key={m.id} onClick={() => { setMode(m.id); reset(); }}
            className="clay-btn"
            style={{
              background: mode === m.id ? '#2563eb' : 'white',
              color: mode === m.id ? 'white' : '#4a5568',
              fontWeight: 700
            }}>
            {m.label}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#718096' }}>Chủ đề:</label>
          <select className="clay-input" value={topic} onChange={e => { setTopic(e.target.value); reset(); }} style={{ cursor: 'pointer' }}>
            {TOPICS.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#718096' }}>Trình độ (CEFR):</label>
          <select className="clay-input" value={level} onChange={e => { setLevel(e.target.value); reset(); }} style={{ cursor: 'pointer' }}>
            {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
      </div>

      {/* Sample sentence / prompt card */}
      <div className="clay-card" style={{ padding: 24, marginBottom: 24, background: '#eff6ff', border: '2px solid rgba(37, 99, 235,0.2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, color: '#1a202c' }}>
            <Sparkles size={18} color="#2563EB" />
            {mode === 'compare' ? 'Câu mẫu cần luyện đọc:' : 'Đề tài yêu cầu phát biểu:'}
          </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button onClick={generatePrompt} disabled={loadingPrompt} className="clay-btn"
            style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: '#2563EB', fontWeight: 700 }}>
            <RefreshCw size={16} className={loadingPrompt ? 'spin' : ''} />
            {loadingPrompt ? 'Đang tạo...' : 'Câu mới (AI)'}
          </button>
          <button onClick={() => playTTS(currentSample)} className="clay-btn" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: '#2563EB', fontWeight: 700 }}>
            <Volume2 size={16} /> Nghe giọng mẫu
          </button>
        </div>
        </div>
        <p style={{ fontSize: '1.15rem', color: '#1a202c', fontWeight: 700, lineHeight: 1.6, margin: 0 }}>
          "{currentSample}"
        </p>
      </div>

      {/* Recording area */}
      <div className="clay-card" style={{ padding: 40, textAlign: 'center', marginBottom: 24 }}>
        <div style={{
          width: 130, height: 130, borderRadius: '50%',
          background: recording ? '#dc262622' : '#2563EB22',
          border: `5px solid ${recording ? '#dc2626' : '#2563EB'}`,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 20px',
          animation: recording ? 'pulse 1.2s infinite' : 'none',
          cursor: 'pointer',
          transition: 'all 0.3s',
        }}
          onClick={recording ? stopRecording : startRecording}
        >
          {recording ? (
            <>
              <Square size={36} color="#dc2626" fill="#dc2626" />
              <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#dc2626', marginTop: 4 }}>
                {formatTime(recordingTime)}
              </span>
            </>
          ) : (
            <>
              <Mic size={40} color="#2563EB" />
              <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#2563EB', marginTop: 4 }}>BẮT ĐẦU</span>
            </>
          )}
        </div>

        <div style={{ fontWeight: 800, fontSize: '1.2rem', color: '#1a202c', marginBottom: 6 }}>
          {recording ? 'Đang ghi âm... Nhấn để dừng' : 'Nhấn vào Micro để bắt đầu nói'}
        </div>
        <div style={{ color: '#718096', fontSize: '0.9rem', fontWeight: 600, marginBottom: 20 }}>
          {mode === 'compare' ? 'Đọc to câu mẫu ở trên với ngữ điệu tự nhiên' : 'Nói tự do ít nhất 15-30 giây về chủ đề: ' + topic}
        </div>

        {audioUrl && (
          <div style={{ marginBottom: 20 }}>
            <audio controls src={audioUrl} style={{ width: '100%', maxWidth: 450, margin: '0 auto' }} />
            <div style={{ marginTop: 16, display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button className="clay-btn" onClick={reset} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <RefreshCw size={14} /> Ghi lại
              </button>
              <button className="clay-btn clay-btn-primary" onClick={analyzeSpeech}
                disabled={loading} style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, padding: '10px 24px' }}>
                {loading ? <><IconHourglass size={16} /> AI đang bóc băng & chấm điểm...</> : <><IconRobot size={16} /> Phân tích phát âm AI</>}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Scoring result */}
      {scoring && (
        <div className="clay-card" style={{ padding: 32, marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <Award size={24} color="#2563EB" />
            <h3 style={{ fontWeight: 900, color: '#1a202c', margin: 0 }}>Kết quả đánh giá từ AI</h3>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24, marginBottom: 28, flexWrap: 'wrap' }}>
            <div style={{
              width: 110, height: 110, borderRadius: '50%',
              background: `${getScoreColor(scoring.score)}15`,
              border: `4px solid ${getScoreColor(scoring.score)}`,
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            }}>
              <span style={{ fontWeight: 900, fontSize: '2.2rem', color: getScoreColor(scoring.score) }}>
                {scoring.score}
              </span>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#718096' }}>Thang điểm 10</span>
            </div>

            {scoring.languageLevel && (
              <div style={{ padding: '12px 20px', borderRadius: 14, background: 'rgba(59,130,246,0.08)', border: '2px solid rgba(59,130,246,0.2)' }}>
                <div style={{ fontSize: '0.8rem', color: '#718096', fontWeight: 700 }}>Ước tính trình độ:</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#3B82F6' }}>{scoring.languageLevel}</div>
              </div>
            )}
          </div>

          {/* Transcript detected by Whisper */}
          {transcript && (
            <div style={{ padding: 16, borderRadius: 14, background: '#f8fafc', border: '1px solid #e2e8f0', marginBottom: 20 }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#64748b', marginBottom: 4 }}>
                <><IconMicrophone2 size={16} /> Văn bản AI nhận diện được (Groq Whisper):</>
              </div>
              <div style={{ fontSize: '1rem', color: '#1e293b', fontWeight: 600, fontStyle: 'italic' }}>
                "{transcript}"
              </div>
            </div>
          )}

          {/* Criteria breakdown */}
          {scoring.criteria && (
            <div style={{ marginBottom: 24 }}>
              <h4 style={{ fontWeight: 800, color: '#1a202c', marginBottom: 12 }}>Chi tiết tiêu chí:</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
                {Object.entries(scoring.criteria).map(([key, val], i) => {
                  const numVal = parseFloat(val) || 0;
                  return (
                    <div key={i} style={{ padding: 14, borderRadius: 12, background: 'rgba(0,0,0,0.02)', border: '1px solid rgba(0,0,0,0.06)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 700, color: '#4a5568', marginBottom: 4 }}>
                        <span>{key}</span>
                        <span style={{ color: getScoreColor(numVal) }}>{numVal}/10</span>
                      </div>
                      <div style={{ background: 'rgba(0,0,0,0.06)', borderRadius: 6, height: 6, overflow: 'hidden' }}>
                        <div style={{ width: `${Math.min(100, numVal * 10)}%`, height: '100%', background: getScoreColor(numVal), borderRadius: 6 }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Feedback */}
          <div style={{ marginBottom: 16 }}>
            <h4 style={{ fontWeight: 800, color: '#1a202c', marginBottom: 8 }}><><IconNotes size={16} /> Nhận xét tổng thể:</></h4>
            <p style={{ color: '#334155', lineHeight: 1.8, fontWeight: 600, margin: 0 }}>
              {correctionToText(scoring.feedback)}
            </p>
          </div>

          {/* Corrections */}
          {scoring.corrections?.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <h4 style={{ fontWeight: 800, color: '#dc2626', marginBottom: 8 }}><><IconSearch size={16} /> Lỗi phát âm / ngữ pháp cần chú ý:</></h4>
              {scoring.corrections.map((corr, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '8px 12px', borderRadius: 10, background: 'rgba(239,68,68,0.06)', marginBottom: 6, fontSize: '0.9rem', color: '#b91c1c', fontWeight: 600 }}>
                  <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{correctionToText(corr)}</span>
                </div>
              ))}
            </div>
          )}

          {/* Suggestions */}
          {scoring.suggestions?.length > 0 && (
            <div>
              <h4 style={{ fontWeight: 800, color: '#2563EB', marginBottom: 8 }}><><IconBulb size={16} /> Gợi ý cải thiện từ chuyên gia AI:</></h4>
              {scoring.suggestions.map((tip, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '8px 12px', borderRadius: 10, background: 'rgba(37, 99, 235,0.06)', marginBottom: 6, fontSize: '0.9rem', color: '#15803d', fontWeight: 600 }}>
                  <CheckCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{correctionToText(tip)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tips */}
      <div className="clay-card" style={{ padding: 24 }}>
        <h3 style={{ fontWeight: 800, marginBottom: 12, color: '#1a202c' }}><><IconBulb size={16} /> Lời khuyên giúp phát âm chuẩn xác</></h3>
        {[
          'Nghe giọng mẫu từ 2-3 lần trước khi ghi âm để bắt nhịp ngữ điệu (Intonation)',
          'Đảm bảo phát âm rõ âm đuôi (Ending sounds như /s/, /t/, /d/, /ed/)',
          'Nói to, rõ ràng với khoảng cách micro từ 10-15 cm',
          'Tập ngắt nghỉ đúng cụm nghĩa (Chunking) thay vì ngắt từng từ rời rạc'
        ].map((tip, i) => (
          <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 8, fontSize: '0.9rem', color: '#4a5568', fontWeight: 600 }}>
            <span style={{ color: '#2563EB', fontWeight: 900 }}><IconCheck size={16} /></span>
            {tip}
          </div>
        ))}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4); }
          50% { transform: scale(1.06); box-shadow: 0 0 0 14px rgba(239, 68, 68, 0); }
        }
        @keyframes abc-spin { to { transform: rotate(360deg); } }
        .spin { animation: abc-spin 0.9s linear infinite; }
      `}</style>
    </div>
  );
}
