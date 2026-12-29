import { useState, useRef, useEffect } from 'react';
import { speechAPI, agentAPI } from '../api/api';
import { Mic, Square, Volume2, Sparkles, RefreshCw, CheckCircle2, AlertCircle } from './icons';
import { IconBulb, IconCheck, IconCircleCheck, IconMicrophone2, IconNotes, IconPlayerRecord, IconRobot } from '@tabler/icons-react';

const S = {
  container: { padding: '24px', maxWidth: 800, margin: '0 auto' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  titleBox: { display: 'flex', alignItems: 'center', gap: 10 },
  title: { fontSize: '1.25rem', fontWeight: 800, color: '#1a202c', margin: 0 },
  prompt: {
    background: '#2563eb',
    borderRadius: 16,
    padding: 20,
    color: 'white',
    marginBottom: 20,
    boxShadow: '0 4px 14px rgba(236, 72, 153, 0.25)',
  },
  promptText: { fontSize: '1.1rem', fontWeight: 600, lineHeight: 1.6, margin: 0 },
  promptSub: { margin: '10px 0 0', fontSize: '0.9rem', opacity: 0.9, lineHeight: 1.5 },
  listenPromptBtn: {
    marginTop: 12,
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '6px 14px',
    borderRadius: 20,
    background: 'rgba(255, 255, 255, 0.25)',
    border: '1px solid rgba(255, 255, 255, 0.4)',
    color: 'white',
    fontSize: '0.82rem',
    fontWeight: 700,
    cursor: 'pointer',
    backdropFilter: 'blur(4px)',
  },
  recordSection: {
    background: '#ffffff',
    border: '2px solid #e2e8f0',
    borderRadius: 16,
    padding: 24,
    textAlign: 'center',
    marginBottom: 20,
  },
  recordBtn: {
    width: 76,
    height: 76,
    borderRadius: '50%',
    border: 'none',
    background: '#2563eb',
    color: 'white',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 16px rgba(236, 72, 153, 0.35)',
    margin: '0 auto 14px',
    transition: 'all 0.2s',
  },
  recordBtnActive: {
    transform: 'scale(1.05)',
    background: '#2563eb',
    boxShadow: '0 0 0 8px rgba(220, 38, 38, 0.2)',
  },
  recordStatus: { color: '#64748b', fontSize: '0.9rem', fontWeight: 600, marginBottom: 12 },
  transcriptBox: {
    background: '#f8fafc',
    borderRadius: 12,
    padding: 16,
    fontSize: '0.92rem',
    color: '#334155',
    marginTop: 14,
    border: '1px solid #e2e8f0',
    textAlign: 'left',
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
    marginTop: 16,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    boxShadow: '0 4px 14px rgba(236, 72, 153, 0.3)',
  },
  gradingBox: {
    marginTop: 20,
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
  feedbackText: { color: '#475569', lineHeight: 1.7, fontSize: '0.93rem', margin: 0 },
  detailsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginTop: 16 },
  detailCard: { padding: '12px 16px', borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' },
  detailLabel: { fontSize: '0.78rem', color: '#64748b', fontWeight: 700, marginBottom: 4 },
  detailScore: { fontSize: '1.2rem', fontWeight: 900, color: '#1a202c' },
  detailComment: { fontSize: '0.82rem', color: '#475569', marginTop: 4, lineHeight: 1.4 },
  tipsBox: { marginTop: 16, padding: '14px 18px', borderRadius: 12, background: '#eff6ff', border: '1px solid #bfdbfe' },
  listTitle: { fontSize: '0.85rem', fontWeight: 800, marginBottom: 8, color: '#1e40af' },
  listItem: { fontSize: '0.88rem', color: '#334155', marginBottom: 4, lineHeight: 1.5 },
};

export default function Speaking({ question, answer, onAnswer, result, grading, onGrade }) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState(answer || '');
  const [audioUrl, setAudioUrl] = useState(null);
  const [audioBlob, setAudioBlob] = useState(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [localGrading, setLocalGrading] = useState(false);
  const [localResult, setLocalResult] = useState(null);

  const mediaRecorderRef = useRef(null);
  const timerRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    if (answer && !transcript) {
      setTranscript(answer);
    }
  }, [answer]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, []);

  const speakPrompt = () => {
    const textToSpeak = question?.question || question?.content || '';
    if (!textToSpeak || !window.speechSynthesis || isRecording) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(textToSpeak);
    utter.lang = 'en-US';
    utter.rate = 0.9;
    window.speechSynthesis.speak(utter);
  };

  const startRecording = async () => {
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      setPermissionDenied(false);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = mediaRecorder;
      const chunks = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        setAudioBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);

        // Send directly to backend Groq Whisper for real STT
        await transcribeAudio(blob);

        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error('Microphone error:', err);
      setPermissionDenied(true);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const transcribeAudio = async (blob) => {
    setTranscribing(true);
    try {
      const formData = new FormData();
      formData.append('file', blob, 'speaking_record.webm');
      formData.append('prompt', question?.question || 'Speaking exercise');

      const response = await speechAPI.transcribe(formData);
      const transcribedText = response?.data?.transcript || response?.data?.text || '';

      if (transcribedText) {
        setTranscript(transcribedText);
        if (onAnswer) onAnswer(transcribedText);
      } else {
        setTranscript('Không thể nhận diện giọng nói. Vui lòng thử lại.');
      }
    } catch (err) {
      console.error('Transcription error:', err);
      // Fallback: notify user to review or re-record
      setTranscript('Lỗi khi xử lý giọng nói. Vui lòng kiểm tra kết nối mạng và thử lại.');
    } finally {
      setTranscribing(false);
    }
  };

  const handleGradeAction = async () => {
    if (onGrade) {
      onGrade();
      return;
    }

    // If onGrade is not provided by parent, handle grading locally using speechAPI / agentAPI
    setLocalGrading(true);
    try {
      if (audioBlob) {
        const formData = new FormData();
        formData.append('file', audioBlob, 'speaking_record.webm');
        formData.append('prompt', question?.question || 'English speaking practice');
        formData.append('mode', 'free');

        const res = await speechAPI.transcribeAndScore(formData);
        if (res.data) {
          setLocalResult(res.data);
        }
      } else if (transcript) {
        const res = await agentAPI.scoreAnswer({
          skillType: 'SPEAKING',
          userText: transcript,
          prompt: question?.question || '',
        });
        if (res.data) {
          setLocalResult({
            score: res.data.content?.score || res.data.score,
            feedback: res.data.content?.feedback || res.data.feedback,
            suggestions: res.data.content?.suggestions || res.data.suggestions,
            rubric: res.data.content?.rubric || res.data.rubric,
          });
        }
      }
    } catch (err) {
      console.error('Grading error:', err);
    } finally {
      setLocalGrading(false);
    }
  };

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const effectiveResult = result || localResult;
  const isGradingNow = grading || localGrading;

  const aiScore = effectiveResult?.aiScore ?? effectiveResult?.score;
  const aiFeedback = effectiveResult?.aiFeedback ?? effectiveResult?.feedback;
  const aiDetails = effectiveResult?.aiDetails ?? effectiveResult?.criteria ?? [];
  const tips = effectiveResult?.pronunciationTips ?? (effectiveResult?.suggestions ? [effectiveResult.suggestions] : []);
  const accuracy = effectiveResult?.transcriptAccuracy;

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
          <span style={{ fontSize: '1.5rem' }}><IconMicrophone2 size={16} /></span>
          <h2 style={S.title}>Luyện nói cùng AI</h2>
        </div>
        <span style={{ fontSize: '0.8rem', background: '#fbcfe8', color: '#9d174d', padding: '4px 10px', borderRadius: 12, fontWeight: 700 }}>
          Groq Whisper STT
        </span>
      </div>

      <div style={S.prompt}>
        <p style={S.promptText}>{question?.question || 'Trả lời câu hỏi bằng tiếng Anh:'}</p>
        {question?.content && (
          <p style={S.promptSub}>{question.content}</p>
        )}
        <button style={S.listenPromptBtn} onClick={speakPrompt} type="button">
          <Volume2 size={15} /> Nghe phát âm mẫu
        </button>
      </div>

      {permissionDenied ? (
        <div style={{
          textAlign: 'center', padding: 20, color: '#dc2626',
          background: '#fef2f2', borderRadius: 12, border: '1px solid #fecaca',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        }}>
          <AlertCircle size={20} />
          <span>Không thể truy cập microphone. Vui lòng cho phép quyền truy cập micro trên trình duyệt.</span>
        </div>
      ) : (
        <div style={S.recordSection}>
          <button
            style={{ ...S.recordBtn, ...(isRecording ? S.recordBtnActive : {}) }}
            onClick={isRecording ? stopRecording : startRecording}
            disabled={effectiveResult !== null || transcribing}
            type="button"
            title={isRecording ? 'Nhấn để dừng ghi âm' : 'Nhấn để bắt đầu ghi âm'}
          >
            {isRecording ? <Square size={28} /> : <Mic size={28} />}
          </button>

          <div style={S.recordStatus}>
            {isRecording ? (
              <span style={{ color: '#dc2626' }}><><IconPlayerRecord size={16} /> Đang ghi âm...</> {formatTime(recordingTime)}</span>
            ) : transcribing ? (
              <span style={{ color: '#3b82f6' }}><><IconRobot size={16} /> AI đang nhận diện giọng nói qua Groq Whisper...</></span>
            ) : transcript ? (
              <span style={{ color: '#1d4ed8' }}><><IconCircleCheck size={16} /> Đã ghi âm xong (</>{formatTime(recordingTime)})</span>
            ) : (
              <span>Nhấn nút mic để bắt đầu nói</span>
            )}
          </div>

          {audioUrl && (
            <div style={{ marginTop: 12, marginBottom: 12 }}>
              <audio src={audioUrl} controls style={{ height: 40, width: '100%', maxWidth: 400 }} />
            </div>
          )}

          {transcript && (
            <div style={S.transcriptBox}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontWeight: 800, color: '#1e293b', fontSize: '0.85rem' }}>
                  <><IconNotes size={16} /> Bản ghi âm nhận diện:</>
                </span>
                <button
                  type="button"
                  onClick={() => { setTranscript(''); setAudioUrl(null); setAudioBlob(null); setLocalResult(null); }}
                  style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.78rem' }}
                >
                  <RefreshCw size={12} /> Ghi lại
                </button>
              </div>
              <div style={{ fontStyle: 'italic', lineHeight: 1.6, color: '#0f172a' }}>
                "{transcript}"
              </div>
            </div>
          )}

          {transcript && !effectiveResult && (
            <button
              style={{ ...S.btnGrade, ...(isGradingNow ? { opacity: 0.6, cursor: 'not-allowed' } : {}) }}
              onClick={handleGradeAction}
              disabled={isGradingNow}
              type="button"
            >
              <Sparkles size={18} />
              {isGradingNow ? <><IconRobot size={16} /> Đang chấm điểm...</> : <><IconRobot size={16} /> Chấm điểm bằng AI</>}
            </button>
          )}
        </div>
      )}

      {isGradingNow && (
        <div style={{ ...S.gradingBox, opacity: 0.85, textAlign: 'center', padding: 40 }}>
          <div style={{ fontSize: '2.5rem', marginBottom: 12, animation: 'pulse 1.5s infinite' }}><IconRobot size={16} /></div>
          <div style={{ color: '#1e293b', fontWeight: 700, fontSize: '1.05rem', marginBottom: 6 }}>
            AI đang phân tích độ chuẩn xác phát âm...
          </div>
          <div style={{ color: '#64748b', fontSize: '0.85rem' }}>
            Đánh giá phát âm, ngữ điệu và độ lưu loát bằng mô hình AI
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
              <div style={S.feedbackTitle}>Kết quả phát âm & đánh giá</div>
              <div style={{ color: '#64748b', fontSize: '0.85rem' }}>Thang điểm: 0 - 10 (Chuẩn CEFR)</div>
              {accuracy && (
                <div style={{ marginTop: 4, fontSize: '0.82rem', color: '#059669', fontWeight: 600 }}>
                  <><IconCheck size={16} /> Độ khớp bản ghi:</> {accuracy}
                </div>
              )}
            </div>
          </div>

          {aiFeedback && (
            <div style={{ marginBottom: 16 }}>
              <div style={S.feedbackTitle}>Nhận xét từ AI</div>
              <p style={S.feedbackText}>{aiFeedback}</p>
            </div>
          )}

          {aiDetails.length > 0 && (
            <div>
              <div style={S.feedbackTitle}>Tiêu chí chi tiết</div>
              <div style={S.detailsGrid}>
                {aiDetails.map((d, i) => (
                  <div key={i} style={S.detailCard}>
                    <div style={S.detailLabel}>{d.criterion || d.aspect || 'Tiêu chí'}</div>
                    <div style={S.detailScore}>{d.score != null ? `${d.score}/10` : '-'}</div>
                    {d.comment && <div style={S.detailComment}>{d.comment}</div>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {tips.length > 0 && (
            <div style={S.tipsBox}>
              <div style={S.listTitle}><><IconBulb size={16} /> Mẹo cải thiện phát âm</></div>
              {tips.map((t, i) => (
                <div key={i} style={S.listItem}>• {typeof t === 'string' ? t : JSON.stringify(t)}</div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
