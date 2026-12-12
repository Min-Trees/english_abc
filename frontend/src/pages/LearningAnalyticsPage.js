import React, { useEffect, useState } from 'react';
import { analyticsAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { BarChart2, TrendingUp, Target, Zap, AlertTriangle, CheckCircle } from '../components/icons';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { PageHeader, StatCard, SkillBar, LoadingState, EmptyState } from '../components/ui';
import { IconAlertTriangle, IconArrowRight, IconBooks, IconCalendar, IconChartBar, IconNotes, IconStar, IconTrendingUp, IconTrophy } from '@tabler/icons-react';

const SKILL_COLORS = {
  WRITING: '#DBEAFE', SPEAKING: '#2563eb',
  READING: '#3b82f6', LISTENING: '#06b6d4',
};

export default function LearningAnalyticsPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsAPI.getMyAnalytics()
      .then(r => setData(r.data))
      .catch((err) => {
        console.error('Error loading analytics:', err);
        setData(null);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="page-wrap">
        <LoadingState icon={<IconChartBar size={20} />} title="Đang tải dữ liệu..." subtitle="Phân tích tiến độ và điểm mạnh/yếu của bạn" />
      </div>
    );
  }

  if (!data || data.totalExercises === 0) {
    return (
      <div className="page-wrap" style={{ maxWidth: 700 }}>
        <EmptyState
          icon={<IconTrendingUp size={20} />}
          title="Chưa có dữ liệu"
          subtitle="Hãy hoàn thành ít nhất một bài tập để hệ thống phân tích quá trình học tập của bạn!"
        />
      </div>
    );
  }

  const radarData = Object.entries(data.skillAverages || {}).map(([skill, score]) => ({
    skill: skill.slice(0, 4),
    score,
    fullMark: 10,
  }));

  return (
    <div className="page-wrap">
      <PageHeader
        icon={<IconChartBar size={20} />}
        title="Thống Kê Học Tập"
        subtitle="Phân tích tiến độ và điểm mạnh/yếu của bạn"
      />

      {/* Summary cards */}
      <div className="grid-auto" style={{ marginBottom: 28 }}>
        {[
          { icon: <IconNotes size={18} />, label: 'Bài đã làm', value: data.totalExercises, color: '#2563EB' },
          { icon: <IconStar size={18} />, label: 'Điểm TB', value: `${data.overallAverage}/10`, color: '#2563eb' },
          { icon: <IconCalendar size={18} />, label: 'Ngày học', value: data.activeDays, color: '#3b82f6' },
          { icon: <IconTrophy size={18} />, label: 'Tổng điểm', value: user?.totalPoints || 0, color: '#DBEAFE' },
          { icon: <IconBooks size={18} />, label: 'Level hiện tại', value: data.currentLevel, color: '#3b82f6' },
        ].map((stat, i) => (
          <StatCard key={i} icon={stat.icon} label={stat.label} value={stat.value} color={stat.color} />
        ))}
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        {/* Radar chart */}
        <div className="clay-card" style={{ padding: 24 }}>
          <h3 style={{ fontWeight: 800, color: '#1a202c', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Target size={18} color="#2563EB" /> Kỹ năng tổng quan
          </h3>
          {radarData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="skill" tick={{ fontSize: 12, fontWeight: 700 }} />
                <Radar name="Score" dataKey="score" stroke="#2563EB" fill="#2563EB" fillOpacity={0.2} />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#718096' }}>Chưa đủ dữ liệu</div>
          )}
        </div>

        {/* Score trend */}
        <div className="clay-card" style={{ padding: 24 }}>
          <h3 style={{ fontWeight: 800, color: '#1a202c', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
            <TrendingUp size={18} color="#3b82f6" /> Xu hướng điểm số
          </h3>
          {data.scoreTrend?.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={data.scoreTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 10]} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => [`${v}/10`, 'Điểm']} />
                <Line type="monotone" dataKey="score" stroke="#2563EB" strokeWidth={2} dot={{ fill: '#2563EB', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#718096' }}>Chưa đủ dữ liệu</div>
          )}
        </div>
      </div>

      {/* Skill averages */}
      <div className="clay-card" style={{ padding: 24, marginBottom: 24 }}>
        <h3 style={{ fontWeight: 800, color: '#1a202c', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
          <BarChart2 size={18} color="#3b82f6" /> Điểm trung bình theo kỹ năng
        </h3>
        <div className="grid-auto">
          {Object.entries(data.skillAverages || {}).map(([skill, score]) => (
            <SkillBar key={skill} label={skill} score={score} max={10} color={SKILL_COLORS[skill]} />
          ))}
        </div>
      </div>

      {/* Weak/Strong + Recommendations */}
      <div className="grid-2">
        <div className="clay-card" style={{ padding: 24 }}>
          <h3 style={{ fontWeight: 800, color: '#1a202c', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertTriangle size={18} color="#dc2626" /> Điểm cần cải thiện
          </h3>
          {data.weakSkills?.length > 0 ? (
            data.weakSkills.map((s, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 12, background: 'rgba(239,68,68,0.06)', border: '2px solid rgba(239,68,68,0.12)', marginBottom: 8 }}>
                <span style={{ fontSize: '1rem' }}><IconAlertTriangle size={16} /></span>
                <span style={{ fontWeight: 700, color: '#dc2626' }}>{s}</span>
              </div>
            ))
          ) : (
            <div style={{ color: '#2563EB', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle size={18} /> Không có điểm yếu rõ ràng
            </div>
          )}
        </div>

        <div className="clay-card" style={{ padding: 24 }}>
          <h3 style={{ fontWeight: 800, color: '#1a202c', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Zap size={18} color="#2563EB" /> Gợi ý từ AI
          </h3>
          {data.recommendations?.map((rec, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 14px', borderRadius: 12, background: 'rgba(37, 99, 235,0.06)', border: '2px solid rgba(37, 99, 235,0.12)', marginBottom: 8 }}>
              <span style={{ color: '#2563EB', fontWeight: 900, flexShrink: 0 }}><IconArrowRight size={16} /></span>
              <span style={{ fontSize: '0.85rem', color: '#4a5568', fontWeight: 600 }}>{rec}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
