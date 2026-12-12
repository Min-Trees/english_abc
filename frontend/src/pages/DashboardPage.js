import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { agentAPI, resultAPI, adminAPI, dailyAPI, personalizationAPI, dashboardAPI } from '../api/api';
import { Trophy, Target, ChevronRight, Shield, Settings, Brain, ShieldAlert, Flame, CalendarCheck, Crosshair } from '../components/icons';
import { PageHeader, StatCard } from '../components/ui';
import { IconArrowRight, IconBolt, IconBooks, IconBrain, IconCards, IconChartBar, IconCheck, IconCircleCheck, IconClipboardText, IconConfetti, IconFlame, IconHandStop, IconNotes, IconRobot, IconStar, IconStopwatch, IconTarget, IconTrophy, IconUsers } from '@tabler/icons-react';

function AdminSummary() {
  const [stats, setStats] = useState(null);
  useEffect(() => { adminAPI.getStats().then(r => setStats(r.data)).catch(() => {}); }, []);
  return (
    <div>
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 14, marginBottom: 24 }}>
          {[
            { label: 'Tổng users', value: stats.totalUsers, icon: <IconUsers size={18} />, color: '#3b82f6' },
            { label: 'Khóa học', value: stats.totalCourses, icon: <IconBooks size={18} />, color: '#2563EB' },
            { label: 'Bài tập', value: stats.totalExercises, icon: <IconNotes size={18} />, color: '#2563eb' },
            { label: 'Kết quả', value: stats.totalResults, icon: <IconCircleCheck size={18} />, color: '#3b82f6' },
          ].map((s, i) => (
            <div key={i} className="clay-card" style={{ padding: 18, textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', marginBottom: 6 }}>{s.icon}</div>
              <div style={{ fontWeight: 900, fontSize: '1.3rem', color: s.color }}>{s.value}</div>
              <div style={{ fontSize: '0.75rem', color: '#718096', fontWeight: 700 }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}
      <div className="grid-2">
        <Link to="/admin" style={{ textDecoration: 'none' }}>
          <div className="clay-card" style={{ padding: 24, textAlign: 'center', cursor: 'pointer', border: '2px solid rgba(239,68,68,0.2)' }}>
            <Shield size={32} color="#dc2626" style={{ marginBottom: 8 }} />
            <div style={{ fontWeight: 800, color: '#1a202c' }}>Admin Panel</div>
            <div style={{ fontSize: '0.8rem', color: '#718096', fontWeight: 600 }}>Quản lý users & hệ thống</div>
          </div>
        </Link>
        <Link to="/exercises" style={{ textDecoration: 'none' }}>
          <div className="clay-card" style={{ padding: 24, textAlign: 'center', cursor: 'pointer' }}>
            <span style={{ fontSize: '2rem', display: 'block', marginBottom: 8 }}><IconBooks size={16} /></span>
            <div style={{ fontWeight: 800, color: '#1a202c' }}>Bài tập</div>
            <div style={{ fontSize: '0.8rem', color: '#718096', fontWeight: 600 }}>Xem và quản lý bài tập</div>
          </div>
        </Link>
      </div>
    </div>
  );
}

function TeacherSummary() {
  return (
    <div className="grid-2">
      <Link to="/teacher" style={{ textDecoration: 'none' }}>
        <div className="clay-card" style={{ padding: 24, textAlign: 'center', cursor: 'pointer', border: '2px solid rgba(59,130,246,0.2)' }}>
          <Settings size={32} color="#3b82f6" style={{ marginBottom: 8 }} />
          <div style={{ fontWeight: 800, color: '#1a202c' }}>Teacher Panel</div>
          <div style={{ fontSize: '0.8rem', color: '#718096', fontWeight: 600 }}>Tạo và quản lý bài tập</div>
        </div>
      </Link>
      <Link to="/exercises" style={{ textDecoration: 'none' }}>
        <div className="clay-card" style={{ padding: 24, textAlign: 'center', cursor: 'pointer' }}>
          <span style={{ fontSize: '2rem', display: 'block', marginBottom: 8 }}><IconClipboardText size={16} /></span>
          <div style={{ fontWeight: 800, color: '#1a202c' }}>Xem bài tập</div>
          <div style={{ fontSize: '0.8rem', color: '#718096', fontWeight: 600 }}>Duyệt và chỉnh sửa</div>
        </div>
      </Link>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [guidance, setGuidance] = useState(null);
  const [results, setResults] = useState([]);
  const [dailyChallenge, setDailyChallenge] = useState(null);
  const [weeklyProgress, setWeeklyProgress] = useState([]);
  const [dailyPlan, setDailyPlan] = useState(null);
  const [unresolvedMistakesCount, setUnresolvedMistakesCount] = useState(0);
  const [dashStats, setDashStats] = useState(null);

  useEffect(() => {
    if (user?.userId) {
      agentAPI.getGuidance(user.userId).then(r => setGuidance(r.data)).catch(() => {});
      dashboardAPI.getStats()
        .then(r => setDashStats(r?.data?.data || r?.data || null))
        .catch(() => {});
    }
    resultAPI.getMyResults().then(r => setResults(r.data)).catch(() => {});
    loadDailyChallenge();
    loadPersonalization();
  }, [user]);

  const loadPersonalization = async () => {
    try {
      const [planRes, mistakesRes] = await Promise.all([
        personalizationAPI.getDailyPlan().catch(() => null),
        personalizationAPI.getMistakes().catch(() => null),
      ]);
      if (planRes?.data?.data) setDailyPlan(planRes.data.data);
      if (mistakesRes?.data?.data) {
        const unresolved = mistakesRes.data.data.filter(m => !m.resolved);
        setUnresolvedMistakesCount(unresolved.length);
      }
    } catch {}
  };

  const loadDailyChallenge = async () => {
    try {
      const res = await dailyAPI.getToday();
      if (res.data.success) {
        setDailyChallenge(res.data.data);
      }
      const weekRes = await dailyAPI.getWeek();
      if (weekRes.data.success) {
        setWeeklyProgress(weekRes.data.data || []);
      }
    } catch (err) {
      console.error('Error loading daily challenge:', err);
    }
  };

  const avgScore = results.length > 0
    ? (results.reduce((s, r) => s + (r.score || 0), 0) / results.length).toFixed(1)
    : '—';

  const quickActions = [
    { to: '/recommendations', icon: <IconBrain size={18} />, label: 'Lộ trình AI', desc: 'Thích ứng cá nhân', color: 'var(--brand-blue)' },
    { to: '/flashcards', icon: <IconCards size={18} />, label: 'Flashcards', desc: 'Lặp lại ngắt quãng SRS', color: 'var(--brand-purple)' },
    { to: '/placement-test', icon: <IconTarget size={18} />, label: 'Thi xếp lớp', desc: 'Kiểm tra trình độ CAT', color: 'var(--brand-amber)' },
    { to: '/agent', icon: <IconRobot size={18} />, label: 'AI Tutor', desc: 'Gia sư trò chuyện', color: 'var(--brand-blue)' },
    { to: '/exercises', icon: <IconNotes size={18} />, label: 'Bài tập', desc: 'Luyện 4 kỹ năng', color: 'var(--brand-emerald)' },
    { to: '/ranking', icon: <IconTrophy size={18} />, label: 'Bảng xếp hạng', desc: 'Thi đua bạn bè', color: 'var(--brand-rose)' },
  ];

  return (
    <div className="page-wrap">
      <PageHeader
        icon={<IconHandStop size={20} />}
        title={`Chào mừng trở lại, ${user?.fullName || user?.username}!`}
        subtitle="Tiếp tục hành trình học tiếng Anh của bạn hôm nay"
      />

      {/* Welcome summary */}
      <div className="clay-card" style={{
        padding: 24, marginBottom: 24,
        background: 'var(--card-bg)', border: '1px solid var(--border)',
      }}>
        <div className="grid-auto">
          <StatCard label="Level" value={user?.level || 'B1'} color="var(--brand-blue)" />
          <StatCard icon={<IconStar size={20} />} label="Điểm XP" value={user?.totalPoints || 0} color="var(--brand-amber)" />
          <StatCard icon={<IconChartBar size={20} />} label="Điểm TB" value={avgScore} color="var(--brand-emerald)" />
        </div>
      </div>

      {/* Learning Statistics (from /api/dashboard/stats) */}
      {dashStats && (
        <div className="clay-card" style={{
          padding: 24, marginBottom: 24,
          background: 'var(--card-bg)', border: '1px solid var(--border)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18, flexWrap: 'wrap' }}>
            <Crosshair size={20} color="var(--brand-blue)" />
            <h3 style={{ margin: 0, fontWeight: 800, fontSize: '1.1rem', color: 'var(--text)' }}>
              Thống kê học tập của bạn
            </h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, marginBottom: 20 }}>
            {[
              { label: 'Bài học hôm nay', value: dashStats.lessonsCompletedToday ?? 0, icon: <CalendarCheck size={16} />, color: 'var(--brand-blue)' },
              { label: 'Bài tập hôm nay', value: dashStats.exercisesDoneToday ?? 0, icon: <Target size={16} />, color: 'var(--brand-emerald)' },
              { label: 'Chuỗi học tập', value: `${dashStats.learningStreak ?? 0} ngày`, icon: <Flame size={16} />, color: 'var(--brand-amber)' },
              { label: 'Độ chính xác hôm nay', value: `${dashStats.accuracyToday ?? 0}%`, icon: <Trophy size={16} />, color: 'var(--brand-purple)' },
            ].map((s, i) => (
              <div key={i} style={{
                padding: '14px 16px', borderRadius: 14,
                background: 'var(--bg-soft)', border: '1px solid var(--border)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: s.color, marginBottom: 6 }}>
                  {s.icon}
                  <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--text-muted)' }}>{s.label}</span>
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--text)' }}>{s.value}</div>
              </div>
            ))}
          </div>

          {/* 7-day activity chart */}
          {Array.isArray(dashStats.weeklyActivity) && dashStats.weeklyActivity.length > 0 && (
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: 10 }}>
                Hoạt động 7 ngày gần nhất
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 96 }}>
                {dashStats.weeklyActivity.map((day, i) => {
                  const max = Math.max(...dashStats.weeklyActivity.map(d => d.completedLessons || 0), 1);
                  const h = Math.max(6, Math.round(((day.completedLessons || 0) / max) * 84));
                  return (
                    <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-secondary)' }}>
                        {day.completedLessons || 0}
                      </span>
                      <div style={{
                        width: '100%',
                        height: h,
                        borderRadius: '8px 8px 4px 4px',
                        background: (day.completedLessons || 0) > 0
                          ? 'linear-gradient(180deg, var(--brand-blue), var(--brand-purple))'
                          : 'var(--bg-soft)',
                        border: (day.completedLessons || 0) > 0 ? 'none' : '1px solid var(--border)',
                      }} />
                      <span style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                        {day.dayOfWeek || day.date?.slice(5)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Recent activity */}
          {Array.isArray(dashStats.recentActivity) && dashStats.recentActivity.length > 0 && (
            <div style={{ marginTop: 20 }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: 10 }}>
                Hoạt động gần đây
              </div>
              {dashStats.recentActivity.slice(0, 3).map((act, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '9px 13px', borderRadius: 10, marginBottom: 7,
                  background: 'var(--bg-soft)', border: '1px solid var(--border)',
                }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.86rem', color: 'var(--text)' }}>
                      {act.courseTitle}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      {act.completedAt ? new Date(act.completedAt).toLocaleString('vi-VN') : ''}
                      {act.timeSpentMinutes ? ` • ${act.timeSpentMinutes} phút` : ''}
                    </div>
                  </div>
                  {act.score != null && (
                    <span style={{ fontWeight: 900, fontSize: '0.9rem', color: 'var(--brand-blue)' }}>
                      {act.score}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* AI Adaptive Learning Hub Widget */}
      <div className="clay-card" style={{
        padding: 24, marginBottom: 28,
        background: 'var(--card-bg)', border: '1px solid var(--border)',
        boxShadow: 'var(--shadow-sm)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 42, height: 42, borderRadius: 12,
              background: 'linear-gradient(135deg, var(--brand-blue), var(--brand-purple))',
              color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}>
              <Brain size={22} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <h3 style={{ margin: 0, fontWeight: 800, fontSize: '1.15rem', color: 'var(--text)' }}>
                  Lộ trình Thích ứng AI hôm nay
                </h3>
                <span style={{
                  fontSize: '0.72rem', fontWeight: 800, padding: '2px 8px', borderRadius: 6,
                  background: 'var(--brand-blue-light)', color: 'var(--brand-blue)',
                }}>
                  Cấp độ {user?.level || 'B1'}
                </span>
              </div>
              <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                3 nhiệm vụ vi mô được thiết kế riêng theo điểm yếu & mục tiêu của bạn
              </p>
            </div>
          </div>

          <Link to="/recommendations" style={{ textDecoration: 'none' }}>
            <button className="clay-btn clay-btn-primary" style={{ padding: '8px 16px', fontSize: '0.84rem', gap: 6, fontWeight: 700 }}>
              <span>Vào học ngay</span>
              <ChevronRight size={15} />
            </button>
          </Link>
        </div>

        {/* 3 Tasks Preview */}
        {dailyPlan?.tasks && dailyPlan.tasks.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12, marginTop: 14 }}>
            {dailyPlan.tasks.map((task, i) => (
              <Link key={i} to={task.route || '/recommendations'} style={{ textDecoration: 'none' }}>
                <div style={{
                  padding: '14px 16px', borderRadius: 14,
                  background: 'var(--bg-soft)', border: '1px solid var(--border)',
                  transition: 'all 0.2s ease', cursor: 'pointer',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span style={{
                      fontSize: '0.72rem', fontWeight: 800, padding: '2px 6px', borderRadius: 6,
                      background: i === 0 ? 'var(--brand-blue-light)' : i === 1 ? 'var(--brand-rose-light)' : 'var(--brand-amber-light)',
                      color: i === 0 ? 'var(--brand-blue)' : i === 1 ? 'var(--brand-rose)' : 'var(--brand-amber)',
                    }}>
                      Nhiệm vụ #{i + 1}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                      <IconStopwatch size={16} /> {task.duration}
                    </span>
                  </div>
                  <div style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--text)', marginBottom: 4 }}>
                    {task.title}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                    {task.description}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Unresolved Mistakes Alert */}
        {unresolvedMistakesCount > 0 && (
          <div style={{
            marginTop: 16, padding: '10px 14px', borderRadius: 12,
            background: 'var(--brand-rose-light)', border: '1px solid rgba(239, 68, 68, 0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.86rem', color: 'var(--text)' }}>
              <ShieldAlert size={18} color="var(--brand-rose)" />
              <span>Bạn có <b>{unresolvedMistakesCount} câu hỏi</b> cần củng cố trong <b>Sổ tay lỗi sai</b>.</span>
            </div>
            <Link to="/recommendations" style={{ textDecoration: 'none' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--brand-rose)' }}>
                <>Luyện tập ngay <IconArrowRight size={16} /></>
              </span>
            </Link>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <h2 style={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--text)', marginBottom: 16 }}><><IconBolt size={16} /> Hành động nhanh</></h2>
      <div className="grid-auto" style={{ marginBottom: 32 }}>
        {quickActions.map((action, i) => (
          <Link key={i} to={action.to} style={{ textDecoration: 'none' }}>
            <div className="clay-card" style={{ padding: 20, textAlign: 'center', cursor: 'pointer' }}>
              <div style={{
                width: 52, height: 52, borderRadius: 16,
                background: 'var(--bg-soft)', border: '1px solid var(--border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.6rem', margin: '0 auto 10px',
              }}>
                {action.icon}
              </div>
              <div style={{ fontWeight: 800, color: 'var(--text)', marginBottom: 2, fontSize: '0.95rem' }}>{action.label}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{action.desc}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Daily Challenge Widget */}
      {dailyChallenge && (
        <div style={{ marginBottom: 32 }}>
          <h2 style={{ fontWeight: 800, fontSize: '1.3rem', color: '#1a202c', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <><IconTarget size={16} /> Daily Challenge</>
            {dailyChallenge.streak?.currentStreak > 0 && (
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                padding: '4px 12px', borderRadius: 100,
                fontSize: '0.8rem', fontWeight: 700,
                background: '#2563eb',
                color: 'white',
              }}>
                <IconFlame size={16} /> {dailyChallenge.streak.currentStreak} ngày
              </span>
            )}
          </h2>

          <Link to="/daily-challenge" style={{ textDecoration: 'none' }}>
            <div style={{
              background: dailyChallenge.alreadyCompleted
                ? '#2563eb'
                : '#2563eb',
              borderRadius: 20,
              padding: 24,
              color: 'white',
              cursor: 'pointer',
              position: 'relative',
              overflow: 'hidden',
              boxShadow: '0 8px 24px rgba(139, 92, 246, 0.3)',
              transition: 'transform 0.2s, box-shadow 0.2s',
            }}>
              {/* Decorative circles */}
              <div style={{
                position: 'absolute', top: -20, right: -20,
                width: 120, height: 120, borderRadius: '50%',
                background: 'rgba(255,255,255,0.1)',
              }} />
              <div style={{
                position: 'absolute', bottom: -30, right: 60,
                width: 80, height: 80, borderRadius: '50%',
                background: 'rgba(255,255,255,0.06)',
              }} />

              <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
                  <div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: 4 }}>
                      {dailyChallenge.title || 'Thử thách hàng ngày'}
                    </div>
                    <div style={{ fontSize: '0.9rem', opacity: 0.85 }}>
                      {dailyChallenge.description || 'Hoàn thành bài tập hôm nay để nhận XP!'}
                    </div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '2.5rem', marginBottom: 4 }}>
                      {dailyChallenge.alreadyCompleted ? <IconConfetti size={16} /> : <IconTarget size={16} />}
                    </div>
                    {dailyChallenge.alreadyCompleted ? (
                      <div style={{ fontSize: '0.8rem', fontWeight: 700, background: 'rgba(255,255,255,0.2)', padding: '4px 12px', borderRadius: 100 }}>
                        Đã hoàn thành
                      </div>
                    ) : (
                      <div style={{ fontSize: '0.8rem', fontWeight: 700, background: 'rgba(255,255,255,0.25)', padding: '4px 12px', borderRadius: 100 }}>
                        <><IconStar size={16} /> +</>{dailyChallenge.xpReward} XP
                      </div>
                    )}
                  </div>
                </div>

                {/* Challenge Sections Preview */}
                <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
                  {["Reading", "Listening", "Vocabulary", "Writing"].map((sec, i) => (
                    <div key={i} style={{
                      padding: '6px 14px',
                      background: 'rgba(255,255,255,0.15)',
                      borderRadius: 100,
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      backdropFilter: 'blur(4px)',
                    }}>
                      {sec}
                    </div>
                  ))}
                </div>

                {/* Progress indicator */}
                {dailyChallenge.progress?.completed && (
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: 6, fontWeight: 700 }}>
                      <span>Điểm số</span>
                      <span>{dailyChallenge.progress.score}/10</span>
                    </div>
                    <div style={{ height: 8, background: 'rgba(255,255,255,0.2)', borderRadius: 8, overflow: 'hidden' }}>
                      <div style={{
                        width: `${(dailyChallenge.progress.score / 10) * 100}%`,
                        height: '100%',
                        background: 'white',
                        borderRadius: 8,
                      }} />
                    </div>
                  </div>
                )}

                {/* Weekly mini progress */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {weeklyProgress.slice(0, 7).map((day, i) => (
                      <div key={i} style={{
                        width: 24, height: 24, borderRadius: '50%',
                        background: day.completed ? 'rgba(255,255,255,0.9)' : day.isFuture ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.3)',
                        border: day.isToday ? '2px solid white' : 'none',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.65rem', fontWeight: 900,
                        color: day.completed ? '#2563EB' : 'white',
                      }}>
                        {day.completed ? <IconCheck size={16} /> : i + 1}
                      </div>
                    ))}
                  </div>
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 4,
                    fontSize: '0.85rem', fontWeight: 700,
                    color: 'white',
                  }}>
                    {dailyChallenge.alreadyCompleted ? <>Ngày mai nhé <IconArrowRight size={16} /></> : <>Bắt đầu ngay <IconArrowRight size={16} /></>}
                  </div>
                </div>
              </div>
            </div>
          </Link>
        </div>
      )}

      <div className="grid-2">
        {/* Role-based section */}
        {(user?.role === 'ADMIN' || user?.role === 'TEACHER') && (
          <div className="clay-card" style={{ padding: 28, gridColumn: '1 / -1' }}>
            <h3 style={{ fontWeight: 800, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8, color: '#1a202c' }}>
              {user.role === 'ADMIN' ? <><Shield size={20} color="#dc2626" /> Quản lý hệ thống</> : <><Settings size={20} color="#3b82f6" /> Công cụ giảng dạy</>}
            </h3>
            {user.role === 'ADMIN' ? <AdminSummary /> : <TeacherSummary />}
          </div>
        )}

        {/* AI Guidance */}
        <div className="clay-card" style={{ padding: 28 }}>
          <h3 style={{ fontWeight: 800, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8, color: '#1a202c' }}>
            <Target size={20} color="#2563EB" /> Gợi ý từ AI
          </h3>
          {guidance ? (
            <div>
              <p style={{ color: '#4a5568', fontWeight: 600, marginBottom: 16, lineHeight: 1.7 }}>
                {guidance.content?.summary}
              </p>
              {guidance.content?.recommendations?.slice(0, 3).map((rec, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'flex-start', gap: 10,
                  padding: '10px 14px', borderRadius: 12,
                  background: 'rgba(37, 99, 235,0.06)', marginBottom: 8,
                  border: '2px solid rgba(37, 99, 235,0.12)',
                }}>
                  <span style={{ color: '#2563EB', fontWeight: 900, flexShrink: 0 }}><IconArrowRight size={16} /></span>
                  <span style={{ fontSize: '0.85rem', color: '#4a5568', fontWeight: 600 }}>{rec}</span>
                </div>
              ))}
              {guidance.content?.nextLesson && (
                <div style={{
                  marginTop: 16, padding: '12px 16px', borderRadius: 14,
                  background: '#eff6ff',
                  border: '2px solid rgba(37, 99, 235,0.3)',
                }}>
                  <div style={{ fontSize: '0.8rem', color: '#718096', fontWeight: 700 }}>Bài học tiếp theo</div>
                  <div style={{ fontWeight: 800, color: '#1a202c', marginTop: 4 }}>{guidance.content.nextLesson}</div>
                </div>
              )}
            </div>
          ) : (
            <div style={{ color: '#718096', fontWeight: 600, textAlign: 'center', padding: '24px 0' }}>
              <div style={{ fontSize: '2rem', marginBottom: 8 }}><IconTarget size={16} /></div>
              Hoàn thành một bài để nhận gợi ý từ AI!
            </div>
          )}
        </div>

        {/* Recent Results */}
        <div className="clay-card" style={{ padding: 28 }}>
          <h3 style={{ fontWeight: 800, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8, color: '#1a202c' }}>
            <Trophy size={20} color="#DBEAFE" /> Kết quả gần đây
          </h3>
          {results.length > 0 ? (
            results.slice(0, 5).map((r, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '10px 14px', borderRadius: 12,
                background: 'rgba(0,0,0,0.02)', marginBottom: 8,
                border: '2px solid rgba(0,0,0,0.04)',
              }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.9rem', color: '#1a202c' }}>
                    {r.skillType} {r.exercise ? `- ${r.exercise.title}` : ''}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#718096', fontWeight: 600 }}>
                    {new Date(r.completedAt).toLocaleDateString('vi-VN')}
                  </div>
                </div>
                <div style={{
                  fontWeight: 900, fontSize: '1.2rem',
                  color: r.score >= 8 ? '#2563EB' : r.score >= 5 ? '#2563eb' : '#dc2626',
                }}>
                  {r.score}/10
                </div>
              </div>
            ))
          ) : (
            <div style={{ color: '#718096', fontWeight: 600, textAlign: 'center', padding: '24px 0' }}>
              <div style={{ fontSize: '2rem', marginBottom: 8 }}><IconNotes size={16} /></div>
              Chưa có kết quả nào. Hãy bắt đầu làm bài!
            </div>
          )}
          <Link to="/progress" style={{ textDecoration: 'none' }}>
            <button className="clay-btn clay-btn-blue" style={{ width: '100%', marginTop: 12, fontSize: '0.9rem' }}>
              Xem tất cả <ChevronRight size={14} />
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
