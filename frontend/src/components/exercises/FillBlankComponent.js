import React, { useState, useRef } from 'react';
import { IconArrowRight, IconBulb, IconCheck, IconX } from '@tabler/icons-react';

export default function FillBlankComponent({ question, value, onChange, showResult, result }) {
  const [localValue, setLocalValue] = useState(value || '');
  const inputRef = useRef(null);

  const handleChange = (e) => {
    const text = e.target.value;
    setLocalValue(text);
    onChange(text);
  };

  const handleHintClick = () => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  if (showResult && result) {
    const isCorrect = result.correct;
    const userAnswer = result.userAnswer || '';
    const correctAnswer = result.correctAnswer || '';

    // Highlight differences
    const getHighlightedText = (user, correct) => {
      const u = user.trim().toLowerCase();
      const c = correct.trim().toLowerCase();
      if (u === c) return <span style={{ color: '#2563EB', fontWeight: 700 }}>{user}</span>;
      return (
        <>
          <span style={{ textDecoration: 'line-through', color: '#dc2626' }}>{user}</span>
          {<IconArrowRight size={16} />}
          <span style={{ color: '#2563EB', fontWeight: 700 }}>{correct}</span>
        </>
      );
    };

    return (
      <div style={{ marginTop: 12 }}>
        <div style={{
          padding: 16, borderRadius: 12, background: isCorrect ? '#f0fdf4' : '#fef2f2',
          border: `2px solid ${isCorrect ? '#2563EB33' : '#dc262633'}`,
        }}>
          <div style={{ marginBottom: 8 }}>
            <span style={{
              fontSize: '0.82rem', fontWeight: 700,
              color: isCorrect ? '#2563EB' : '#dc2626',
            }}>
              {isCorrect ? <><IconCheck size={16} /> Đúng!</> : <><IconX size={16} /> Chưa đúng</>}
            </span>
          </div>
          <div style={{ fontSize: '0.9rem', color: '#4a5568', lineHeight: 1.7 }}>
            <span style={{ fontWeight: 600 }}>Câu trả lời của bạn: </span>
            {getHighlightedText(userAnswer, correctAnswer)}
          </div>
        </div>

        {result.explanation && (
          <div style={{
            marginTop: 8, padding: 12, borderRadius: 10,
            background: '#3b82f611', border: '1px solid #3b82f633',
          }}>
            <span style={{ fontWeight: 700, color: '#3b82f6', fontSize: '0.82rem' }}><><IconBulb size={16} /> Gợi ý:</> </span>
            <span style={{ color: '#6b7280', fontSize: '0.82rem' }}>{result.explanation}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ marginTop: 12 }}>
      <div style={{ position: 'relative' }}>
        <input
          ref={inputRef}
          type="text"
          value={localValue}
          onChange={handleChange}
          placeholder="Nhập đáp án..."
          className="clay-input"
          style={{
            width: '100%',
            padding: '10px 14px',
            fontSize: '0.95rem',
            borderRadius: 12,
          }}
          autoComplete="off"
          spellCheck={false}
        />
      </div>
    </div>
  );
}
