import React, { useEffect, useState } from 'react';
import { rankingAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import {
  Trophy, Crown, Medal, TrendingUp, Flame, Star, ChevronUp, ChevronDown,
  Zap, Award, Target, BarChart2, Filter, Calendar
} from '../components/icons';
import { IconMedal, IconMedal2, IconRefresh, IconTrophy } from '@tabler/icons-react';

const LEVEL_COLORS = { A1: '#2563eb', A2: '#3b82f6', B1: '#60a5fa', B2: '#1d4ed8', C1: '#1e40af', C2: '#1e3a8a' };

export default function RankingPage() {
  const { user } = useAuth();
  const [ranking, setRanking] = useState([]);
  const [myRank, setMyRank] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('all');
  const [levelFilter, setLevelFilter] = useState('');
  const [limit, setLimit] = useState(20);

  const refreshRanking = () => {
    setLoading(true);
    Promise.all([
      rankingAPI.get(period, limit, levelFilter || null),
      rankingAPI.getMyRank(period),
    ])
      .then(([rankingRes, myRankRes]) => {
        setRanking(rankingRes.data || []);
        setMyRank(myRankRes.data);
      })
      .catch(() => toast.error('Không thể tải bảng xếp hạng'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    refreshRanking();
  }, [period, levelFilter, limit]);

  const getRankStyle = (rank) => {
    if (rank === 1) return { bg: '#2563eb', color: 'white', shadow: '0 4px 20px rgba(255,215,0,0.4)' };
    if (rank === 2) return { bg: '#2563eb', color: 'white', shadow: '0 4px 20px rgba(192,192,192,0.4)' };
    if (rank === 3) return { bg: '#2563eb', color: 'white', shadow: '0 4px 20px rgba(205,127,50,0.4)' };
    return { bg: 'rgba(0,0,0,0.04)', color: '#718096', shadow: 'none' };
  };

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontWeight: 900, fontSize: '1.8rem', color: '#1a202c', marginBottom: 8 }}>
          <Crown size={28} style={{ marginRight: 10, verticalAlign: 'middle', color: '#2563eb' }} />
          Bảng Xếp Hạng
        </h1>
        <p style={{ color: '#718096', fontWeight: 600 }}>
          Xem thứ hạng của bạn và so sánh với các học viên khác
        </p>
      </div>

      {/* My rank card */}
      {myRank && myRank.globalRank && (
        <div className="clay-card" style={{
          padding: 24, marginBottom: 24, textAlign: 'center',
          background: '#eff6ff',
          border: '2px solid rgba(37, 99, 235,0.3)',
        }}>
          <div style={{ fontSize: '0.85rem', color: '#718096', fontWeight: 700, marginBottom: 4 }}>Thứ hạng của bạn</div>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16 }}>
            <div style={{
              width: 64, height: 64, borderRadius: 20,
              background: '#2563eb',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 900, fontSize: '1.8rem', color: 'white',
            }}>
              #{myRank.globalRank}
            </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontWeight: 900, fontSize: '1.3rem', color: '#1a202c' }}>
                Top {myRank.totalParticipants > 0 ? Math.round(myRank.globalRank / myRank.totalParticipants * 100) : 0}%
              </div>
              <div style={{ fontSize: '0.85rem', color: '#718096', fontWeight: 600 }}>
                {myRank.totalPoints} XP • Level {myRank.level}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="clay-card" style={{ padding: 20, marginBottom: 24, display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 8 }}>
          {[
            { id: 'all', label: 'Tất cả', icon: <Trophy size={14} /> },
            { id: 'daily', label: 'Hôm nay', icon: <Zap size={14} /> },
            { id: 'weekly', label: 'Tuần', icon: <Flame size={14} /> },
            { id: 'monthly', label: 'Tháng', icon: <BarChart2 size={14} /> },
          ].map(p => (
            <button key={p.id} onClick={() => setPeriod(p.id)}
              className="clay-btn"
              style={{
                background: period === p.id ? '#2563eb' : 'white',
                color: period === p.id ? 'white' : '#4a5568',
                display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px',
              }}>
              {p.icon} {p.label}
            </button>
          ))}
        </div>

        <select className="clay-input" style={{ minWidth: 130 }} value={levelFilter}
          onChange={e => setLevelFilter(e.target.value)}>
          <option value="">Tất cả level</option>
          {['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(l => <option key={l} value={l}>{l}</option>)}
        </select>

        <select className="clay-input" style={{ minWidth: 140 }} value={limit}
          onChange={e => setLimit(Number(e.target.value))}>
          <option value={10}>Top 10</option>
          <option value={20}>Top 20</option>
          <option value={50}>Top 50</option>
          <option value={100}>Top 100</option>
        </select>

        <button className="clay-btn" onClick={refreshRanking} style={{ marginLeft: 'auto' }}>
          <><IconRefresh size={16} /> Làm mới</>
        </button>
      </div>

      {/* Top 3 podium */}
      {ranking.length >= 3 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 24 }}>
          {[1, 0, 2].map(idx => {
            const entry = ranking[idx];
            const rank = idx + 1;
            const style = getRankStyle(rank);
            return (
              <div key={rank} className="clay-card" style={{
                padding: '20px 16px', textAlign: 'center',
                background: rank === 1 ? 'rgba(255,215,0,0.08)' : 'white',
                border: rank === 1 ? '2px solid rgba(255,215,0,0.3)' : '2px solid transparent',
                order: rank === 1 ? -1 : rank,
              }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 16,
                  background: style.bg, boxShadow: style.shadow,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 12px', fontWeight: 900, fontSize: '1.3rem', color: style.color,
                }}>
                  {rank === 1 ? <IconMedal size={16} /> : rank === 2 ? <IconMedal2 size={16} /> : <IconMedal size={16} />}
                </div>
                <div style={{ fontWeight: 900, fontSize: '0.95rem', color: '#1a202c', marginBottom: 4 }}>
                  {entry.fullName}
                </div>
                <div style={{
                  padding: '2px 8px', borderRadius: 6, display: 'inline-block',
                  background: (LEVEL_COLORS[entry.level] || '#718096') + '22',
                  color: LEVEL_COLORS[entry.level] || '#718096',
                  fontWeight: 800, fontSize: '0.7rem', marginBottom: 8,
                }}>
                  {entry.level}
                </div>
                <div style={{ fontWeight: 900, fontSize: '1.2rem', color: '#3b82f6' }}>
                  {entry.totalPoints} XP
                </div>
                <div style={{ fontSize: '0.75rem', color: '#718096', fontWeight: 600 }}>
                  {entry.quizCount + entry.testCount} bài
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full ranking table */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#718096', fontWeight: 700 }}>
          Đang tải bảng xếp hạng...
        </div>
      ) : ranking.length === 0 ? (
        <div className="clay-card" style={{ padding: 60, textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: 12 }}><IconTrophy size={16} /></div>
          <div style={{ fontWeight: 800, color: '#1a202c', marginBottom: 8 }}>Chưa có dữ liệu</div>
          <p style={{ color: '#718096', fontWeight: 600 }}>Hãy làm bài kiểm tra để tham gia xếp hạng!</p>
        </div>
      ) : (
        <div className="clay-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'rgba(0,0,0,0.03)' }}>
                  {['#', 'Học viên', 'Level', 'XP', 'Bài Quiz', 'Bài Test', 'Điểm TB', 'Huy hiệu', 'Progress'].map(h => (
                    <th key={h} style={{ padding: '14px 16px', textAlign: 'center', fontWeight: 800, fontSize: '0.8rem', color: '#718096', whiteSpace: 'nowrap' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ranking.map((entry, i) => {
                  const style = getRankStyle(entry.rank);
                  const isMe = entry.userId === user?.id || entry.userId === user?.userId;
                  return (
                    <tr key={i} style={{
                      borderTop: '1px solid rgba(0,0,0,0.05)',
                      background: isMe ? 'rgba(139,92,246,0.05)' : undefined,
                    }}>
                      <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                        <div style={{
                          width: 32, height: 32, borderRadius: 10,
                          background: style.bg, boxShadow: style.shadow,
                          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                          fontWeight: 900, fontSize: '0.85rem', color: style.color,
                        }}>
                          {entry.rank <= 3 ? <IconMedal size={20} color={entry.rank === 1 ? '#eab308' : entry.rank === 2 ? '#94a3b8' : '#d97706'} /> : entry.rank}
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ fontWeight: 800, color: '#1a202c', fontSize: '0.9rem' }}>
                          {entry.fullName}
                          {isMe && <span style={{ marginLeft: 6, color: '#3b82f6', fontSize: '0.75rem' }}>(Bạn)</span>}
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                        <span style={{
                          padding: '3px 10px', borderRadius: 8,
                          background: (LEVEL_COLORS[entry.level] || '#718096') + '22',
                          color: LEVEL_COLORS[entry.level] || '#718096',
                          fontWeight: 800, fontSize: '0.75rem',
                        }}>
                          {entry.level}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                          <Zap size={14} color="#2563eb" />
                          <span style={{ fontWeight: 900, color: '#2563eb', fontSize: '0.9rem' }}>
                            {entry.totalPoints}
                          </span>
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 700, color: '#4a5568', fontSize: '0.85rem' }}>
                        {entry.quizCount}
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 700, color: '#4a5568', fontSize: '0.85rem' }}>
                        {entry.testCount}
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                        <span style={{
                          fontWeight: 800, fontSize: '0.85rem',
                          color: entry.avgScore >= 8 ? '#2563EB' : entry.avgScore >= 6 ? '#2563eb' : '#dc2626',
                        }}>
                          {entry.avgScore}/10
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                          <Award size={14} color="#3b82f6" />
                          <span style={{ fontWeight: 800, color: '#3b82f6', fontSize: '0.85rem' }}>
                            {entry.badgeCount}
                          </span>
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px', minWidth: 120 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <div style={{ flex: 1, height: 6, background: '#e2e8f0', borderRadius: 3, overflow: 'hidden' }}>
                            <div style={{
                              width: (entry.progressPercent || 0) + '%',
                              height: '100%',
                              background: '#2563eb',
                              borderRadius: 3,
                            }} />
                          </div>
                          <span style={{ fontWeight: 800, fontSize: '0.75rem', color: '#3b82f6', minWidth: 28 }}>
                            {entry.progressPercent || 0}%
                          </span>
                        </div>
                        {entry.xpToNextLevel > 0 && (
                          <div style={{ fontSize: '0.7rem', color: '#a0aec0', fontWeight: 600, textAlign: 'center', marginTop: 2 }}>
                            +{entry.xpToNextLevel} XP
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Level legend */}
      <div className="clay-card" style={{ padding: 20, marginTop: 20 }}>
        <div style={{ fontWeight: 800, color: '#1a202c', marginBottom: 12 }}>Chú thích</div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {Object.entries(LEVEL_COLORS).map(([level, color]) => (
            <div key={level} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 12, height: 12, borderRadius: 4, background: color }} />
              <span style={{ fontWeight: 700, fontSize: '0.8rem', color: '#4a5568' }}>{level}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
