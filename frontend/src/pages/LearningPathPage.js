import React, { useEffect, useState } from 'react';
import { learningPathAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Map, CheckCircle, Circle, ChevronRight, Target, Zap } from '../components/icons';
import { PageHeader, LoadingState, EmptyState } from '../components/ui';
import { IconMap, IconStopwatch, IconCheck } from '@tabler/icons-react';

const PRIORITY_COLOR = { HIGH: '#dc2626', MEDIUM: '#2563eb', LOW: '#2563EB' };

export default function LearningPathPage() {
  const { user } = useAuth();
  const [path, setPath] = useState(null);
  const [loading, setLoading] = useState(true);
  const [itemStatus, setItemStatus] = useState({});
  const [processingItem, setProcessingItem] = useState(null);

  useEffect(() => {
    learningPathAPI.getPath()
      .then(r => setPath(r.data))
      .catch((err) => {
        console.error('Error loading learning path:', err);
        setPath(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleItemAction = async (itemId, action) => {
    if (!user) return;
    setProcessingItem(itemId);
    try {
      const res = action === 'complete'
        ? await learningPathAPI.completeItem(itemId)
        : await learningPathAPI.startItem(itemId);
      const status = res.data?.status || (action === 'complete' ? 'COMPLETED' : 'IN_PROGRESS');
      setItemStatus(prev => ({ ...prev, [itemId]: status }));
    } catch (err) {
      console.error('Error updating learning path item:', err);
    } finally {
      setProcessingItem(null);
    }
  };

  if (loading) {
    return (
      <div className="page-wrap">
        <LoadingState icon={<IconMap size={20} />} title="Đang tạo lộ trình..." subtitle="Cá nhân hóa dựa trên trình độ của bạn" />
      </div>
    );
  }

  return (
    <div className="page-wrap">
      <PageHeader
        icon={<Map size={28} color="#2563EB" />}
        title="Lộ Trình Học"
        subtitle="Lộ trình cá nhân hóa dựa trên trình độ và điểm yếu của bạn"
      />

      {/* Current level + Next level */}
      <div className="grid-2" style={{ marginBottom: 28 }}>
        <div className="clay-card" style={{
          padding: 28,
          background: '#eff6ff',
        }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#718096', marginBottom: 8 }}>TRÌNH ĐỘ HIỆN TẠI</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 900, color: '#2563EB', marginBottom: 4 }}>
            {path?.currentLevel || user?.level}
          </div>
          {path?.ageGroup && (
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#718096' }}>
              Nhóm tuổi: {path.ageGroup}
            </div>
          )}
          {path?.estimatedWeeks && (
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4a5568', marginTop: 8 }}>
              <><IconStopwatch size={16} /> Ước tính</> {path.estimatedWeeks} tuần để lên level
            </div>
          )}
        </div>
        <div className="clay-card" style={{
          padding: 28,
          background: '#eff6ff',
        }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#718096', marginBottom: 8 }}>LEVEL TIẾP THEO</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 900, color: '#DBEAFE', marginBottom: 8 }}>
            {path?.nextLevel?.nextLevel || '—'}
          </div>
          <p style={{ fontSize: '0.85rem', color: '#4a5568', fontWeight: 600, margin: 0, lineHeight: 1.6 }}>
            {path?.nextLevel?.requirements || 'Tiếp tục luyện tập để tiến lên!'}
          </p>
        </div>
      </div>

      {/* Milestones */}
      {path?.milestones?.length > 0 && (
        <div className="clay-card" style={{ padding: 28, marginBottom: 24 }}>
          <h3 style={{ fontWeight: 800, color: '#1a202c', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Target size={20} color="#3b82f6" /> Mốc quan trọng
          </h3>
          <div style={{ position: 'relative' }}>
            {path.milestones.map((m, i) => (
              <div key={m.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 16 }}>
                <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ color: m.completed ? '#2563EB' : '#e2e8f0' }}>
                    {m.completed ? <CheckCircle size={24} fill="#2563EB" /> : <Circle size={24} />}
                  </div>
                  {i < path.milestones.length - 1 && (
                    <div style={{ width: 2, flex: 1, minHeight: 20, background: m.completed ? '#2563EB' : '#e2e8f0', margin: '4px 0' }} />
                  )}
                </div>
                <div style={{
                  flex: 1, padding: '12px 16px', borderRadius: 14,
                  background: m.completed ? 'rgba(37, 99, 235,0.06)' : 'rgba(0,0,0,0.02)',
                  border: `2px solid ${m.completed ? 'rgba(37, 99, 235,0.2)' : 'rgba(0,0,0,0.06)'}`,
                  marginBottom: 4,
                }}>
                  <div style={{ fontWeight: 800, color: m.completed ? '#1d4ed8' : '#1a202c', marginBottom: 4 }}>
                    {m.title}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#718096', fontWeight: 600 }}>
                    {m.completed ? `Hoàn thành (${m.score}/10)` : `Chưa hoàn thành`}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Suggested exercises */}
      {path?.suggestedExercises?.length > 0 && (
        <div className="clay-card" style={{ padding: 28, marginBottom: 24 }}>
          <h3 style={{ fontWeight: 800, color: '#1a202c', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Zap size={20} color="#2563eb" /> Bài tập gợi ý
          </h3>
          <div className="grid-auto">
            {path.suggestedExercises.map((ex, i) => {
              const itemId = String(ex.id);
              const status = itemStatus[itemId];
              const busy = processingItem === itemId;
              return (
              <div key={i} className="clay-card" style={{ padding: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <span style={{
                    padding: '3px 10px', borderRadius: 8,
                    background: PRIORITY_COLOR[ex.priority] + '22',
                    color: PRIORITY_COLOR[ex.priority],
                    fontWeight: 800, fontSize: '0.72rem',
                  }}>{ex.priority}</span>
                  <span style={{ fontWeight: 700, fontSize: '0.75rem', color: '#718096' }}>{ex.level}</span>
                </div>
                <div style={{ fontWeight: 800, color: '#1a202c', marginBottom: 6 }}>{ex.skill}</div>
                <p style={{ color: '#718096', fontWeight: 600, fontSize: '0.82rem', margin: 0, lineHeight: 1.5 }}>{ex.description}</p>
                <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <Link to="/exercises" style={{ textDecoration: 'none', color: '#2563EB', fontWeight: 800, fontSize: '0.85rem' }}>
                    Luyện ngay <ChevronRight size={14} />
                  </Link>
                  <button
                    disabled={busy || status === 'COMPLETED'}
                    onClick={() => handleItemAction(itemId, status ? 'complete' : 'start')}
                    className="clay-btn"
                    style={{
                      marginLeft: 'auto', padding: '6px 12px', fontSize: '0.78rem', fontWeight: 700,
                      background: status === 'COMPLETED' ? '#2563EB22' : 'white',
                      color: status === 'COMPLETED' ? '#15803d' : '#2563eb',
                      border: '1.5px solid #2563eb', borderRadius: 8,
                      cursor: busy || status === 'COMPLETED' ? 'default' : 'pointer',
                    }}>
                    {status === 'COMPLETED' ? (<><IconCheck size={14} /> Hoàn thành</>)
                      : status === 'IN_PROGRESS' ? (busy ? 'Đang lưu...' : 'Đánh dấu hoàn thành')
                      : (busy ? 'Đang lưu...' : 'Bắt đầu học')}
                  </button>
                </div>
              </div>
              );
            })}
          </div>
        </div>
      )}

      {/* No data fallback */}
      {!path && (
        <EmptyState
          icon={<IconMap size={20} />}
          title="Lộ trình đang được tạo"
          subtitle="Hãy hoàn thành một số bài tập để nhận lộ trình học tập cá nhân hóa!"
          action={
            <Link to="/exercises">
              <button className="clay-btn clay-btn-primary">Làm bài tập ngay</button>
            </Link>
          }
        />
      )}
    </div>
  );
}
