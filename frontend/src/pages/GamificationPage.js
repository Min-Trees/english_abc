import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { gamificationAPI } from '../api/api';
import PageHeader from '../components/ui/PageHeader';
import StatCard from '../components/ui/StatCard';
import { LoadingState, EmptyState } from '../components/ui/StateBlocks';
import { IconAward, IconCalendar, IconCheck, IconFlame, IconMedal, IconTrophy } from '@tabler/icons-react';

const TABS = [
  { id: 'overview', label: 'Tổng quan' },
  { id: 'streaks', label: 'Streak' },
  { id: 'badges', label: 'Huy hiệu' },
  { id: 'leaderboard', label: 'Bảng xếp hạng' },
];

export default function GamificationPage() {
  const { user } = useAuth();
  const [levelInfo, setLevelInfo] = useState(null);
  const [streak, setStreak] = useState(null);
  const [badges, setBadges] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [lvRes, streakRes, badgeRes, lbRes] = await Promise.allSettled([
        gamificationAPI.getLevel(),
        gamificationAPI.getStreak(),
        gamificationAPI.getBadges(),
        gamificationAPI.getLeaderboard(10),
      ]);
      if (lvRes.status === 'fulfilled') setLevelInfo(lvRes.value.data);
      if (streakRes.status === 'fulfilled') setStreak(streakRes.value.data);
      if (badgeRes.status === 'fulfilled') {
        const raw = badgeRes.value.data;
        const list = Array.isArray(raw) ? raw : [];
        setBadges(list.map((b) => (b.badge ? { ...b.badge, earnedAt: b.earnedAt, earned: true } : b)));
      }
      if (lbRes.status === 'fulfilled') {
        const raw = lbRes.value.data;
        setLeaderboard(Array.isArray(raw) ? raw : raw?.data || []);
      }
    } catch {}
    finally { setLoading(false); }
  };

  const recordActivity = async () => {
    try {
      await gamificationAPI.recordActivity();
      fetchAll();
    } catch {}
  };

  if (loading && !levelInfo && !streak) {
    return (
      <div className="page-wrap">
        <PageHeader title="Thành tựu" subtitle="Theo dõi XP, streak và bảng xếp hạng" />
        <LoadingState message="Đang tải thành tựu..." />
      </div>
    );
  }

  return (
    <div className="page-wrap">
      <PageHeader
        title="Thành tựu"
        subtitle="Theo dõi XP, streak và bảng xếp hạng"
        action={<button type="button" className="clay-btn clay-btn-primary" onClick={recordActivity}>Điểm danh hôm nay</button>}
      />

      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {TABS.map(t => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className="clay-btn"
            aria-pressed={tab === t.id}
            style={tab === t.id
              ? { background: '#2563eb', color: '#fff', borderColor: '#2563eb' }
              : { background: '#fff', color: '#334155' }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {(tab === 'overview') && (
        <div>
          {levelInfo ? (
            <div className="clay-card" style={{ padding: 24, marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
                <div style={{
                  width: 84, height: 84, borderRadius: 16,
                  background: '#eff6ff', border: '1px solid #dbeafe',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 800, fontSize: '1.6rem', color: '#1d4ed8',
                  flexShrink: 0,
                }}>
                  {user?.level || levelInfo.level || '?'}
                </div>
                <div style={{ flex: 1, minWidth: 240 }}>
                  <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#0f172a', marginBottom: 2 }}>
                    Level {user?.level || levelInfo.level} · {levelInfo.totalXp} XP
                  </div>
                  <div style={{ background: '#eef2ff', borderRadius: 999, height: 8, overflow: 'hidden', margin: '10px 0 6px' }}>
                    <div style={{ width: `${levelInfo.progressPercent || 0}%`, height: '100%', background: '#2563eb', borderRadius: 999 }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#64748b' }}>
                    <span>{levelInfo.currentThreshold} XP</span>
                    <span>Còn {levelInfo.xpToNextLevel} XP lên tiếp</span>
                    <span>{levelInfo.nextThreshold} XP</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <LoadingState message="Đang tải level..." />
          )}

          <div className="grid-auto">
            <StatCard icon={<IconFlame size={20} />} label="Streak hiện tại" value={`${streak?.currentStreak || 0} ngày`} />
            <StatCard icon={<IconTrophy size={20} />} label="Streak dài nhất" value={`${streak?.longestStreak || 0} ngày`} />
            <StatCard icon={<IconAward size={20} />} label="Huy hiệu" value={badges.filter((b) => b.earned).length || badges.length} />
            <StatCard icon={<IconCalendar size={20} />} label="Ngày học" value={streak?.totalActiveDays ?? streak?.totalDays ?? 0} />
          </div>
        </div>
      )}

      {tab === 'streaks' && (
        <div>
          <div className="clay-card" style={{ padding: 28, marginBottom: 16, textAlign: 'center' }}>
            <div style={{ fontWeight: 800, fontSize: '2.4rem', color: '#1d4ed8', marginBottom: 2 }}>
              {streak?.currentStreak || 0} ngày
            </div>
            <div style={{ color: '#64748b', marginBottom: 16 }}>Streak hiện tại</div>
            <button type="button" className="clay-btn clay-btn-primary" onClick={recordActivity}>
              Điểm danh hôm nay
            </button>
          </div>
          <div className="grid-2">
            <div className="clay-card" style={{ padding: 20, textAlign: 'center' }}>
              <div style={{ fontWeight: 800, fontSize: '1.4rem', color: '#0f172a' }}>{streak?.longestStreak || 0}</div>
              <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Streak dài nhất</div>
            </div>
            <div className="clay-card" style={{ padding: 20, textAlign: 'center' }}>
              <div style={{ fontWeight: 800, fontSize: '1.4rem', color: '#0f172a' }}>{streak?.totalActiveDays ?? streak?.totalDays ?? 0}</div>
              <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Tổng ngày học</div>
            </div>
          </div>
          <div className="clay-card" style={{ padding: 20, marginTop: 16 }}>
            <h3 style={{ fontWeight: 700, marginBottom: 12, color: '#0f172a', fontSize: '0.95rem' }}>Mục tiêu tuần</h3>
            <div style={{ display: 'flex', gap: 8 }}>
              {[1, 2, 3, 4, 5, 6, 7].map(day => {
                const done = day <= (streak?.weeklyProgress || 0);
                return (
                  <div key={day} style={{
                    flex: 1, height: 36, borderRadius: 8,
                    background: done ? '#2563eb' : '#f1f5f9',
                    border: '1px solid #e2e8f0',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700, fontSize: '0.8rem',
                    color: done ? '#fff' : '#94a3b8',
                  }}>
                    {done ? <IconCheck size={16} /> : day}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'badges' && (
        <div>
          {badges.length === 0 ? (
            <EmptyState icon={<IconAward size={20} />} title="Chưa có huy hiệu" subtitle="Hoàn thành bài tập và streak để nhận huy hiệu." />
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12 }}>
              {badges.map((ub, i) => (
                <div key={ub.id || i} className="clay-card" style={{ padding: 16, textAlign: 'center', opacity: ub.earned === false ? 0.7 : 1 }}>
                  <div style={{ fontSize: '2.2rem', marginBottom: 6 }}>{ub.icon || <IconMedal size={16} />}</div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a', marginBottom: 2 }}>
                    {ub.name}
                  </div>
                  {ub.description && (
                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: 6 }}>{ub.description}</div>
                  )}
                  <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                    {ub.earnedAt ? new Date(ub.earnedAt).toLocaleDateString('vi-VN') : (ub.earned === false ? 'Chưa đạt' : '')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'leaderboard' && (
        <div>
          {leaderboard.length === 0 ? (
            <EmptyState icon={<IconMedal size={20} />} title="Chưa có dữ liệu xếp hạng" subtitle="Hãy hoàn thành bài tập để lên bảng xếp hạng." />
          ) : leaderboard.map((entry, i) => (
            <div key={entry.userId || i} className="clay-card" style={{ padding: '14px 18px', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{
                  width: 34, height: 34, borderRadius: 10,
                  background: i === 0 ? '#2563eb' : '#eff6ff',
                  border: '1px solid #dbeafe',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 800, fontSize: '0.95rem',
                  color: i === 0 ? '#fff' : '#1d4ed8',
                }}>
                  {entry.rank || i + 1}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.92rem' }}>
                    {entry.fullName || entry.username}
                    {entry.userId === user?.id && <span style={{ color: '#2563eb', fontSize: '0.78rem', marginLeft: 6 }}>(Bạn)</span>}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Level {entry.level || 'A1'}</div>
                </div>
                <div style={{ fontWeight: 800, fontSize: '1rem', color: '#1d4ed8' }}>
                  {entry.totalPoints ?? entry.points ?? 0} XP
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
