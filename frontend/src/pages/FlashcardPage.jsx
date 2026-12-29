import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { flashcardAPI } from '../api/api';
import {
  IconArrowBackUp, IconBrain, IconCards, IconConfetti, IconHandFinger,
  IconMoodSad, IconPointer, IconThumbUp, IconMoodWink,
} from '@tabler/icons-react';

const RATINGS = [
  { key: 'again', label: 'Quên', sub: 'Ôn lại ngay', color: 'var(--brand-rose)', bg: 'var(--brand-rose-light)', icon: <IconArrowBackUp size={20} />, keyNum: '1' },
  { key: 'hard', label: 'Khó', sub: '~2 ngày', color: 'var(--brand-amber)', bg: 'var(--brand-amber-light)', icon: <IconMoodSad size={20} />, keyNum: '2' },
  { key: 'good', label: 'Nhớ tốt', sub: '~4 ngày', color: 'var(--brand-blue)', bg: 'var(--brand-blue-light)', icon: <IconThumbUp size={20} />, keyNum: '3' },
  { key: 'easy', label: 'Rất dễ', sub: '~7 ngày', color: 'var(--brand-emerald)', bg: 'var(--brand-emerald-light)', icon: <IconMoodWink size={20} />, keyNum: '4' },
];

export default function FlashcardPage() {
  const [cards, setCards] = useState([]);
  const [stats, setStats] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [addForm, setAddForm] = useState({ word: '', translation: '', pronunciation: '', level: 'A1' });
  const [addError, setAddError] = useState('');

  // Mobile Touch Swipe Gesture State
  const [touchStartX, setTouchStartX] = useState(0);
  const [touchDeltaX, setTouchDeltaX] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);

  const loadCards = useCallback(async () => {
    setLoading(true);
    try {
      const [cardsRes, statsRes] = await Promise.all([
        flashcardAPI.getToday(),
        flashcardAPI.getStats(),
      ]);
      if (cardsRes.data.success) {
        setCards(cardsRes.data.data || []);
        setDone((cardsRes.data.data || []).length === 0);
      }
      if (statsRes.data.success) {
        setStats(statsRes.data.data);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCards();
  }, [loadCards]);

  const currentCard = cards[currentIndex];

  const handleRating = async (rating) => {
    if (!currentCard || saving) return;
    setSaving(true);
    try {
      const res = await flashcardAPI.review(currentCard.vocabularyId, rating);
      const d = res.data?.data;
      if (rating === 'again' || d?.requeue) {
        // Thẻ quên: đưa xuống cuối hàng đợi để ôn lại ngay trong phiên này,
        // và cập nhật số liệu trên thẻ (reset chuỗi đúng) cho lần gặp tiếp theo.
        setCards((prev) => {
          const idx = prev.findIndex((c) => c.vocabularyId === currentCard.vocabularyId);
          if (idx === -1) return prev;
          const updated = { ...prev[idx], correctCount: 0, intervalDays: 0, reviewCount: (prev[idx].reviewCount || 0) + 1 };
          const next = [...prev.slice(0, idx), ...prev.slice(idx + 1), updated];
          return next;
        });
        setFlipped(false);
      } else if (currentIndex < cards.length - 1) {
        setCurrentIndex((i) => i + 1);
        setFlipped(false);
      } else {
        setDone(true);
        loadCards();
      }
    } catch {
      // silent
    } finally {
      setSaving(false);
    }
  };

  const handleFlip = () => {
    if (saving || Math.abs(touchDeltaX) > 10) return;
    setFlipped((f) => !f);
  };

  const handleTouchStart = (e) => {
    if (saving || !currentCard) return;
    setTouchStartX(e.touches[0].clientX);
    setTouchDeltaX(0);
    setIsSwiping(true);
  };

  const handleTouchMove = (e) => {
    if (!isSwiping || saving) return;
    const delta = e.touches[0].clientX - touchStartX;
    setTouchDeltaX(delta);
  };

  const handleTouchEnd = () => {
    if (!isSwiping || saving) return;
    setIsSwiping(false);
    // Chỉ chấm khi đã lật xem đáp án — vuốt trước đó không tính là "quên/nhớ".
    if (flipped && touchDeltaX > 85) {
      handleRating('good');
    } else if (flipped && touchDeltaX < -85) {
      handleRating('again');
    }
    setTouchDeltaX(0);
  };

  const handleAddCard = async (e) => {
    e.preventDefault();
    setAddError('');
    if (!addForm.word.trim() || !addForm.translation.trim()) {
      setAddError('Word and translation are required');
      return;
    }
    try {
      const res = await flashcardAPI.addCard(addForm);
      if (res.data.success) {
        setShowAddForm(false);
        setAddForm({ word: '', translation: '', pronunciation: '', level: 'A1' });
        loadCards();
      } else {
        setAddError(res.data.message || 'Failed to add card');
      }
    } catch {
      setAddError('Failed to add card');
    }
  };

  if (loading) {
    return (
      <div style={{ maxWidth: 640, margin: '0 auto', padding: '80px 24px', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: 16 }}><IconBrain size={48} color="var(--brand-blue)" /></div>
        <div style={{ color: '#64748b', fontSize: '1.1rem', fontWeight: 600 }}>Loading flashcards...</div>
      </div>
    );
  }

  // ── Empty / Done State ─────────────────────────────────────────
  if (done && cards.length === 0) {
    return (
      <div style={{ maxWidth: 640, margin: '0 auto', padding: '24px' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 900, color: '#1a202c', margin: '0 0 8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}><IconBrain size={32} /> Spaced Repetition</h1>
          <p style={{ color: '#64748b', margin: 0 }}>Smart vocabulary review</p>
        </div>

        {stats && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
            {[
              { label: 'Total Saved', value: stats.totalSaved, color: '#3b82f6' },
              { label: 'Learned', value: stats.totalLearned, color: '#2563EB' },
              { label: 'Due Today', value: stats.dueToday, color: '#2563eb' },
            ].map((s) => (
              <div key={s.label} style={{ background: 'white', borderRadius: 16, padding: 16, textAlign: 'center', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
                <div style={{ fontSize: '1.8rem', fontWeight: 900, color: s.color }}>{s.value || 0}</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>{s.label}</div>
              </div>
            ))}
          </div>
        )}

        <div style={{ textAlign: 'center', padding: '60px 0', background: 'white', borderRadius: 20, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <div style={{ fontSize: '5rem', marginBottom: 16 }}><IconConfetti size={72} color="var(--brand-blue)" /></div>
          <h2 style={{ color: '#1a202c', marginBottom: 8 }}>You're all done!</h2>
          <p style={{ color: '#64748b', marginBottom: 24 }}>
            {stats?.dueToday === 0 ? "No cards due for review today." : "You've reviewed all cards due today."}
          </p>
          <button
            onClick={() => { setDone(false); loadCards(); }}
            style={{ padding: '12px 24px', borderRadius: 12, border: 'none', background: '#3b82f6', color: 'white', fontWeight: 700, cursor: 'pointer', marginRight: 8 }}
          >
            Practice Again
          </button>
          <button
            onClick={() => setShowAddForm(true)}
            style={{ padding: '12px 24px', borderRadius: 12, border: '2px solid #e2e8f0', background: 'white', color: '#334155', fontWeight: 700, cursor: 'pointer' }}
          >
            + Add Card
          </button>
        </div>

        {renderAddForm()}
      </div>
    );
  }

  // ── Add Card Form ──────────────────────────────────────────────
  function renderAddForm() {
    if (!showAddForm) return null;
    return (
      <>
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 999 }} onClick={() => setShowAddForm(false)} />
        <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', background: 'white', borderRadius: 20, padding: 28, width: 440, maxWidth: '90vw', zIndex: 1000, boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
          <h3 style={{ margin: '0 0 20px', color: '#1a202c' }}>Add New Card</h3>
          <form onSubmit={handleAddCard} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b' }}>Word *</label>
              <input
                value={addForm.word}
                onChange={(e) => setAddForm((f) => ({ ...f, word: e.target.value }))}
                placeholder="e.g. beautiful"
                style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '2px solid #e2e8f0', fontSize: '1rem', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b' }}>Translation *</label>
              <input
                value={addForm.translation}
                onChange={(e) => setAddForm((f) => ({ ...f, translation: e.target.value }))}
                placeholder="e.g. đẹp"
                style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '2px solid #e2e8f0', fontSize: '1rem', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b' }}>Pronunciation</label>
              <input
                value={addForm.pronunciation}
                onChange={(e) => setAddForm((f) => ({ ...f, pronunciation: e.target.value }))}
                placeholder="e.g. /ˈbjuːtɪfl/"
                style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '2px solid #e2e8f0', fontSize: '1rem', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b' }}>Level</label>
              <select
                value={addForm.level}
                onChange={(e) => setAddForm((f) => ({ ...f, level: e.target.value }))}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '2px solid #e2e8f0', fontSize: '1rem', outline: 'none', background: 'white' }}
              >
                {['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            {addError && <div style={{ color: '#dc2626', fontSize: '0.85rem', fontWeight: 600 }}>{addError}</div>}
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button type="button" onClick={() => setShowAddForm(false)} style={{ flex: 1, padding: '12px', borderRadius: 10, border: '2px solid #e2e8f0', background: 'white', fontWeight: 700, cursor: 'pointer' }}>
                Cancel
              </button>
              <button type="submit" style={{ flex: 1, padding: '12px', borderRadius: 10, border: 'none', background: '#3b82f6', color: 'white', fontWeight: 700, cursor: 'pointer' }}>
                Add Card
              </button>
            </div>
          </form>
        </div>
      </>
    );
  }

  // ── Main Flashcard Review ──────────────────────────────────────
  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 900, color: '#1a202c', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}><IconCards size={26} /> Flashcards</h1>
          <p style={{ color: '#64748b', margin: '4px 0 0', fontSize: '0.85rem' }}>
            {currentIndex + 1} / {cards.length} cards remaining
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link
            to="/daily-challenge"
            style={{ padding: '8px 16px', borderRadius: 10, border: '2px solid #e2e8f0', background: 'white', textDecoration: 'none', color: '#64748b', fontWeight: 600, fontSize: '0.85rem' }}
          >
            Daily Challenge
          </Link>
          <button
            onClick={() => setShowAddForm(true)}
            style={{ padding: '8px 16px', borderRadius: 10, border: 'none', background: '#3b82f6', color: 'white', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer' }}
          >
            + Add Card
          </button>
        </div>
      </div>

      {/* Progress Stats */}
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 24 }}>
          {[
            { label: 'Đã lưu', value: stats.totalSaved, color: 'var(--brand-blue)' },
            { label: 'Thuộc sâu', value: stats.totalLearned, color: 'var(--brand-emerald)' },
            { label: 'Cần ôn hôm nay', value: stats.dueToday, color: 'var(--brand-rose)' },
            { label: 'Độ chính xác', value: `${Math.round(stats.accuracy || 0)}%`, color: 'var(--brand-purple)' },
          ].map((s) => (
            <div key={s.label} className="clay-card" style={{ padding: '12px 10px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600 }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Card with Mobile Touch Swipe & 3D Flip */}
      {currentCard && (
        <div
          onClick={handleFlip}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          style={{
            perspective: 1000,
            marginBottom: 20,
            cursor: 'pointer',
            position: 'relative',
            touchAction: 'pan-y',
          }}
        >
          {/* Swipe Indicator Badges on Mobile */}
          {touchDeltaX > 35 && (
            <div
              style={{
                position: 'absolute',
                top: 20,
                left: 20,
                zIndex: 30,
                background: 'var(--brand-emerald)',
                color: 'white',
                padding: '8px 16px',
                borderRadius: 20,
                fontWeight: 800,
                fontSize: '0.9rem',
                boxShadow: '0 4px 12px rgba(16, 185, 129, 0.4)',
                animation: 'fadeIn 0.15s ease',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <IconPointer size={18} /> NHỚ TỐT (+4 ngày)
              </span>
            </div>
          )}
          {touchDeltaX < -35 && (
            <div
              style={{
                position: 'absolute',
                top: 20,
                right: 20,
                zIndex: 30,
                background: 'var(--brand-rose)',
                color: 'white',
                padding: '8px 16px',
                borderRadius: 20,
                fontWeight: 800,
                fontSize: '0.9rem',
                boxShadow: '0 4px 12px rgba(244, 63, 94, 0.4)',
                animation: 'fadeIn 0.15s ease',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <IconPointer size={18} /> CHƯA NHỚ (ôn lại ngay)
              </span>
            </div>
          )}

          <div
            style={{
              position: 'relative',
              width: '100%',
              minHeight: 280,
              transition: isSwiping ? 'none' : 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
              transform: `translateX(${touchDeltaX}px) rotate(${touchDeltaX * 0.05}deg)`,
            }}
          >
            {/* Chỉ render mặt đang hiển thị: tránh lỗi 3D backface trên một số trình duyệt
                (Safari/Firefox cũ) khiến mặt sau không hiện nội dung khi lật. */}
            {!flipped ? (
              <div
                key="front"
                style={{
                  minHeight: 280,
                  background: 'linear-gradient(135deg, var(--brand-blue), var(--brand-purple))',
                  borderRadius: 24,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 32,
                  boxShadow: 'var(--shadow-glow)',
                  animation: 'cardFlipIn 0.28s ease',
                }}
              >
                <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.8rem', marginBottom: 12, fontWeight: 700, letterSpacing: '1px' }}>
                  THẺ TỪ VỰNG (FRONT)
                </div>
                <div style={{ color: 'white', fontSize: '2.5rem', fontWeight: 900, textAlign: 'center', marginBottom: 8 }}>
                  {currentCard.word}
                </div>
                {currentCard.pronunciation && (
                  <div style={{ color: 'rgba(255,255,255,0.85)', fontStyle: 'italic', fontSize: '1.1rem', marginBottom: 8 }}>
                    {currentCard.pronunciation}
                  </div>
                )}
                <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem', marginTop: 16 }}>
                  Chạm để lật xem nghĩa (hoặc nhấn phím Space) <IconHandFinger size={16} />
                </div>
                {currentCard.level && (
                  <div style={{ position: 'absolute', top: 16, right: 16, padding: '4px 10px', borderRadius: 99, background: 'rgba(255,255,255,0.25)', color: 'white', fontSize: '0.75rem', fontWeight: 800 }}>
                    {currentCard.level}
                  </div>
                )}
              </div>
            ) : (
              <div
                key="back"
                style={{
                  minHeight: 280,
                  background: 'var(--card-bg)',
                  borderRadius: 24,
                  padding: 32,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: 'var(--shadow-lg)',
                  border: '2px solid var(--border)',
                  animation: 'cardFlipIn 0.28s ease',
                }}
              >
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: 12, fontWeight: 700, letterSpacing: '1px' }}>
                  NGHĨA & NGỮ CẢNH (BACK)
                </div>
                <div style={{ color: 'var(--brand-blue)', fontSize: '2.2rem', fontWeight: 900, textAlign: 'center', marginBottom: 8 }}>
                  {currentCard.translation || 'Chưa có nghĩa cho thẻ này'}
                </div>
                <div style={{ fontSize: '1rem', color: 'var(--text-secondary)', fontStyle: 'italic', textAlign: 'center', lineHeight: 1.5 }}>
                  {currentCard.word}
                </div>
                <div style={{ marginTop: 16, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Đã ôn tập: {currentCard.reviewCount} lần · Nhớ đúng: {currentCard.correctCount} lần
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Rating Buttons */}
      {flipped && currentCard && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 20 }}>
          {RATINGS.map((r) => (
            <button
              key={r.key}
              onClick={() => handleRating(r.key)}
              disabled={saving}
              style={{
                padding: '14px 8px',
                borderRadius: 14,
                border: `1.5px solid ${r.color}`,
                background: r.bg,
                cursor: saving ? 'not-allowed' : 'pointer',
                opacity: saving ? 0.6 : 1,
                transition: 'all 0.2s',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 3,
              }}
            >
              <span style={{ fontSize: '1.3rem' }}>{r.icon}</span>
              <span style={{ fontWeight: 800, color: r.color, fontSize: '0.92rem' }}>{r.label}</span>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>{r.sub}</span>
            </button>
          ))}
        </div>
      )}

      {/* Flip hint */}
      {!flipped && currentCard && (
        <div style={{ textAlign: 'center', marginBottom: 18, color: 'var(--text-secondary)', fontSize: '0.88rem', fontWeight: 600 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><IconHandFinger size={16} /> Chạm thẻ để lật xem nghĩa · <IconPointer size={14} /> Vuốt trái (Quên) · <IconPointer size={14} /> Vuốt phải (Nhớ)</span>
        </div>
      )}

      {/* Review Progress Bar */}
      <div style={{ background: 'var(--bg-soft)', borderRadius: 10, height: 8, overflow: 'hidden' }}>
        <div
          style={{
            height: '100%',
            width: `${cards.length > 0 ? ((currentIndex) / cards.length) * 100 : 0}%`,
            background: 'var(--brand-blue)',
            transition: 'width 0.4s ease',
          }}
        />
      </div>
      <div style={{ textAlign: 'right', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>
        Đã ôn {currentIndex} / {cards.length} thẻ
      </div>

      {renderAddForm()}
    </div>
  );
}
