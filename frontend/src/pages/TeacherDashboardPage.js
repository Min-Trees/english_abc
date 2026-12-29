import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { courseManagementAPI, lessonManagementAPI, mentorAPI, teacherAPI } from '../api/api';
import { toast } from 'react-toastify';
import {
  BookOpen, Plus, Wand2, CheckCircle, XCircle, FileText, Eye, Save,
  Clock, Shield, ArrowRight, Trash2, Edit, ChevronDown, ChevronUp,
  GraduationCap, Video, BarChart2, Users, Award, Settings, Search, X,
  UserCheck, MessageCircle
} from '../components/icons';
import { IconArrowRight, IconCheck, IconClipboardText, IconHourglass, IconLock, IconStar, IconStopwatch, IconTarget } from '@tabler/icons-react';

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const EXERCISE_TYPES = [
  { value: 'VOCAB_QUIZ', label: 'Vocabulary Quiz' },
  { value: 'GRAMMAR', label: 'Grammar' },
  { value: 'LISTENING', label: 'Listening' },
  { value: 'READING', label: 'Reading' },
  { value: 'WRITING', label: 'Writing' },
  { value: 'SPEAKING', label: 'Speaking' },
  { value: 'DRAG_DROP', label: 'Drag & Drop' },
  { value: 'MIXED', label: 'Mixed' },
];

export default function TeacherDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAuthorized = user && (user.role === 'TEACHER' || user.role === 'ADMIN');

  const [activeTab, setActiveTab] = useState('lessons');

  // Courses
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [courseForm, setCourseForm] = useState({
    title: '', description: '', level: 'A1', instructor: '', thumbnailUrl: '', category: '', featured: false
  });

  // Lessons
  const [lessons, setLessons] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [lessonFilter, setLessonFilter] = useState('');
  const [loadingLessons, setLoadingLessons] = useState(false);

  // Exercises
  const [myExercises, setMyExercises] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [exerciseType, setExerciseType] = useState('VOCAB_QUIZ');
  const [level, setLevel] = useState(user?.level || 'A1');
  const [topic, setTopic] = useState('');
  const [duration, setDuration] = useState(15);
  const [generatedQuestions, setGeneratedQuestions] = useState([]);
  const [aiLessonId, setAiLessonId] = useState('');
  const [aiTitle, setAiTitle] = useState('');
  const [aiDescription, setAiDescription] = useState('');
  const [savedExerciseId, setSavedExerciseId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  // Submissions của học viên (theo bài tập được chọn)
  const [submissionsExerciseId, setSubmissionsExerciseId] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);

  // Stats
  const [stats, setStats] = useState({ totalCourses: 0, totalLessons: 0, totalExercises: 0, totalStudents: 0 });

  // Mentor assignment
  const [mentorStudents, setMentorStudents] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [assignForm, setAssignForm] = useState({ studentId: '', mentorId: '', learningGoal: '' });
  const [assigning, setAssigning] = useState(false);

  useEffect(() => {
    if (!isAuthorized) return;
    fetchCourses();
    fetchMyExercises();
    fetchStats();
  }, [isAuthorized]);

  useEffect(() => {
    if (selectedCourse) {
      fetchLessons(selectedCourse.id);
    }
  }, [selectedCourse]);

  useEffect(() => {
    setStats(prev => ({ ...prev, totalExercises: myExercises.length }));
  }, [myExercises.length]);

  const fetchCourses = async () => {
    try {
      const res = await courseManagementAPI.getAll();
      setCourses(res.data || []);
    } catch (e) { /* ignore */ }
  };

  const fetchLessons = async (courseId) => {
    setLoadingLessons(true);
    try {
      const res = await lessonManagementAPI.getLessonsByCourse(courseId);
      setLessons(res.data?.data || res.data || []);
    } catch (e) { setLessons([]); }
    setLoadingLessons(false);
  };

  const fetchMyExercises = async () => {
    try {
      const res = await teacherAPI.getMyExercises();
      setMyExercises(Array.isArray(res.data) ? res.data : (res.data?.data || []));
    } catch {
      // Fallback cũ: danh sách bài đang hoạt động (chỉ hiện khi API mine lỗi mạng)
      try {
        const r = await fetch('/api/exercises', { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
        if (r.ok) setMyExercises((await r.json()).data || []);
      } catch {}
    }
  };

  const fetchSubmissions = async (exerciseId) => {
    setSubmissionsExerciseId(exerciseId);
    setLoadingSubmissions(true);
    try {
      const res = await teacherAPI.getExerciseSubmissions(exerciseId);
      setSubmissions(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      setSubmissions([]);
      toast.error('Không tải được bài nộp của học viên');
    } finally {
      setLoadingSubmissions(false);
    }
  };

  const fetchMentorData = async () => {    try {
      const res = await mentorAPI.getStudents();
      setMentorStudents(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      setMentorStudents([]);
    }
    try {
      const res = await fetch('/api/users', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAllUsers(Array.isArray(data) ? data : []);
      }
    } catch (e) {
      setAllUsers([]);
    }
  };

  const handleAssignMentor = async () => {
    if (!assignForm.studentId || !assignForm.mentorId) {
      toast.warning('Vui lòng chọn cả học viên và mentor');
      return;
    }
    setAssigning(true);
    try {
      await mentorAPI.assign(
        Number(assignForm.mentorId),
        Number(assignForm.studentId),
        assignForm.learningGoal || null
      );
      toast.success('Đã phân công mentor thành công!');
      setAssignForm({ studentId: '', mentorId: '', learningGoal: '' });
      await fetchMentorData();
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Không thể phân công mentor');
    } finally {
      setAssigning(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await courseManagementAPI.getAll();
      const allCourses = res.data || [];
      let totalLessons = 0;
      for (const c of allCourses) {
        try {
          const lRes = await lessonManagementAPI.getLessonsByCourse(c.id);
          const ls = lRes.data?.data || lRes.data || [];
          totalLessons += ls.length;
        } catch {}
      }
      setStats({
        totalCourses: allCourses.length,
        totalLessons,
        totalExercises: myExercises.length,
        totalStudents: 0,
      });
    } catch {}
  };

  // ─── Course CRUD ──────────────────────────────────────────────────────────────

  const handleCreateCourse = async () => {
    if (!courseForm.title.trim()) { toast.error('Course title is required'); return; }
    setLoading(true);
    try {
      await courseManagementAPI.create({ ...courseForm, instructor: courseForm.instructor || user?.fullName || user?.username });
      toast.success('Course created successfully!');
      setCourseForm({ title: '', description: '', level: 'A1', instructor: '', thumbnailUrl: '', category: '', featured: false });
      fetchCourses();
      fetchStats();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to create course');
    }
    setLoading(false);
  };

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm('Delete this course and all its lessons?')) return;
    try {
      await courseManagementAPI.delete(courseId);
      toast.success('Course deleted');
      if (selectedCourse?.id === courseId) setSelectedCourse(null);
      fetchCourses();
      fetchStats();
    } catch (e) {
      toast.error('Failed to delete');
    }
  };

  // ─── Lesson CRUD ──────────────────────────────────────────────────────────────

  const handleDeleteLesson = async (lessonId) => {
    if (!window.confirm('Delete this lesson?')) return;
    try {
      await lessonManagementAPI.deleteLesson(lessonId);
      toast.success('Lesson deleted');
      if (selectedCourse) fetchLessons(selectedCourse.id);
      fetchStats();
    } catch (e) {
      toast.error('Failed to delete');
    }
  };

  // ─── Exercise CRUD ────────────────────────────────────────────────────────────

  const createLesson = async () => {
    if (!title.trim() || !selectedCourse) { toast.warn('Select a course and enter a title'); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/teacher/lessons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify({
          courseId: selectedCourse.id,
          title, content: description, durationMinutes: duration, orderIndex: lessons.length,
        }),
      });
      if (res.ok) {
        toast.success('Lesson created!');
        setTitle(''); setDescription('');
        if (selectedCourse) fetchLessons(selectedCourse.id);
      }
    } catch { toast.error('Error creating lesson'); }
    setLoading(false);
  };

  const createExercise = async () => {
    if (!title.trim()) { toast.warn('Vui lòng nhập tiêu đề bài tập'); return; }
    setLoading(true);
    try {
      const res = await teacherAPI.createExercise({
        title: title.trim(), description, type: exerciseType, level,
        topic: topic || null, durationMinutes: duration,
        courseId: selectedCourse?.id || null,
        lessonId: selectedLesson?.id || (aiLessonId ? Number(aiLessonId) : null),
      });
      const exerciseId = res.data?.data?.id || res.data?.id;
      if (!exerciseId) throw new Error('Không nhận được mã bài tập từ máy chủ');
      // Lưu câu hỏi (nếu có từ AI) với đúng thứ tự và loại câu; dừng ngay nếu một câu lỗi.
      for (let idx = 0; idx < generatedQuestions.length; idx++) {
        const q = generatedQuestions[idx];
        await teacherAPI.addQuestion(exerciseId, {
          question: q.question,
          type: q.type || 'MULTIPLE_CHOICE',
          options: q.options || [],
          correctAnswer: q.correctAnswer ?? '0',
          explanation: q.explanation || '',
          points: (q.type === 'ESSAY' || q.type === 'SPEAKING_PROMPT') ? 10 : 1,
          orderIndex: idx,
        });
      }
      setTitle(''); setDescription(''); setTopic(''); setGeneratedQuestions([]); setSavedExerciseId(null);
      fetchMyExercises();
      toast.success('Đã tạo bài tập! Bài đang ở trạng thái chờ duyệt — bấm Duyệt ở tab Created để học viên thấy bài.');
    } catch (e) {
      toast.error(e.response?.data?.message || e.message || 'Lỗi khi tạo bài tập');
    } finally { setLoading(false); }
  };

  const generateWithAI = async () => {
    if (!topic.trim() || !level) return;
    setGenerating(true);
    setSavedExerciseId(null);
    try {
      const res = await teacherAPI.generateExercises({
        type: exerciseType, level, topic: topic.trim(),
        title: (aiTitle || title || `${topic.trim()} - ${exerciseType}`).trim(),
        description: aiDescription || description || undefined,
        courseId: selectedCourse?.id || undefined,
        lessonId: aiLessonId ? Number(aiLessonId) : (selectedLesson?.id || undefined),
        save: false,
      });
      const questions = res.data?.data?.questions || res.data?.questions || [];
      setGeneratedQuestions(questions);
      if (!aiTitle.trim()) setAiTitle(`${topic.trim()} - ${exerciseType}`);
      if (questions.length > 0) toast.success(`AI đã tạo ${questions.length} câu hỏi! Xem trước rồi bấm Lưu bài tập.`);
      else toast.warning('AI chưa tạo được câu hỏi nào, vui lòng thử lại');
    } catch (e) {
      setGeneratedQuestions([]);
      toast.error(e.response?.data?.message || 'Lỗi khi tạo câu hỏi bằng AI. Vui lòng thử lại.');
    } finally { setGenerating(false); }
  };

  const saveGeneratedExercise = async () => {
    if (!generatedQuestions.length) return;
    const finalTitle = (aiTitle || title).trim();
    if (!finalTitle) { toast.warn('Vui lòng nhập tiêu đề bài tập trước khi lưu'); return; }
    setLoading(true);
    try {
      const res = await teacherAPI.saveGeneratedExercise({
        title: finalTitle,
        description: aiDescription || description || undefined,
        type: exerciseType, level, topic: topic.trim() || null,
        courseId: selectedCourse?.id || null,
        lessonId: aiLessonId ? Number(aiLessonId) : (selectedLesson?.id || null),
        questions: generatedQuestions,
      });
      const id = res.data?.data?.exerciseId || res.data?.data?.id || res.data?.exerciseId || res.data?.id;
      setSavedExerciseId(id || null);
      setGeneratedQuestions([]);
      fetchMyExercises();
      toast.success('Đã lưu bài tập AI (đang chờ duyệt). Bấm Duyệt ở tab Created để học viên thấy bài.');
      setActiveTab('pending');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Lỗi khi lưu bài tập AI');
    } finally { setLoading(false); }
  };

  const approveExercise = async (exerciseId) => {
    try {
      await teacherAPI.approveExercise(exerciseId);
      toast.success('Đã duyệt bài tập! Học viên có thể làm bài này trong bài học đã liên kết.');
      fetchMyExercises();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Không duyệt được bài tập');
    }
  };

  // ─── Render ───────────────────────────────────────────────────────────────

  // Load dữ liệu mentor khi mở tab (phải khai báo trước mọi early-return)
  useEffect(() => {
    if (activeTab === 'mentor') fetchMentorData();
  }, [activeTab]);

  if (!isAuthorized) {
    return (
      <div style={{ maxWidth: 600, margin: '80px auto', padding: '32px 24px', textAlign: 'center' }}>
        <Shield size={48} color="#3b82f6" style={{ marginBottom: 16 }} />
        <h2 style={{ fontWeight: 800, color: '#1a202c', marginBottom: 8 }}>Truy cập bị từ chối</h2>
        <p style={{ color: '#718096', fontWeight: 600, marginBottom: 20 }}>
          Chỉ Giáo viên mới có quyền truy cập trang này.
        </p>
        <a href="/admin" style={{ padding: '12px 24px', background: '#dc2626', color: 'white', borderRadius: 10, textDecoration: 'none', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <><IconArrowRight size={16} /> Trang Quản trị</>
        </a>
      </div>
    );
  }

  const filteredLessons = lessons.filter(l =>
    !lessonFilter || l.title?.toLowerCase().includes(lessonFilter.toLowerCase())
  );

  const TABS = [
    { id: 'dashboard', label: "Dashboard", icon: <BarChart2 size={16} /> },
    { id: 'courses', label: "Courses", icon: <GraduationCap size={16} /> },
    { id: 'lessons', label: "Lessons", icon: <BookOpen size={16} /> },
    { id: 'exercises', label: "Exercises", icon: <FileText size={16} /> },
    { id: 'ai', label: "AI Generator", icon: <Wand2 size={16} /> },
    { id: 'mentor', label: "Mentor", icon: <UserCheck size={16} /> },
    { id: 'pending', label: `Created (${myExercises.length})`, icon: <Settings size={16} /> },
  ];

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28 }}>
        <div style={{
          width: 52, height: 52, borderRadius: 14,
          background: '#2563eb',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <GraduationCap size={26} color="white" />
        </div>
        <div>
          <h1 style={{ fontWeight: 900, fontSize: '1.8rem', color: '#1a202c', margin: 0 }}>
            Teacher Dashboard
          </h1>
          <p style={{ color: '#718096', margin: 0, fontWeight: 500 }}>
            Quản lý khóa học, bài học và bài tập
          </p>
        </div>
        {user.role === 'ADMIN' && (
          <a href="/admin" style={{
            marginLeft: 'auto', padding: '8px 16px', borderRadius: 10,
            border: '2px solid #dc2626', color: '#dc2626', textDecoration: 'none',
            fontWeight: 700, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 6
          }}>
            <Shield size={14} /> Admin <ArrowRight size={14} />
          </a>
        )}
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 28 }}>
        {[
          { icon: <GraduationCap size={20} />, value: stats.totalCourses, label: 'Courses', color: '#3b82f6' },
          { icon: <BookOpen size={20} />, value: stats.totalLessons, label: 'Lessons', color: '#2563EB' },
          { icon: <FileText size={20} />, value: myExercises.length, label: 'Exercises', color: '#3b82f6' },
          { icon: <Users size={20} />, value: stats.totalStudents, label: 'Students', color: '#2563eb' },
        ].map((s, i) => (
          <div key={i} style={{
            background: 'white', borderRadius: 16, padding: '16px 20px',
            boxShadow: '0 2px 12px rgba(0,0,0,0.06)', display: 'flex', alignItems: 'center', gap: 12
          }}>
            <div style={{ color: s.color, flexShrink: 0 }}>{s.icon}</div>
            <div>
              <div style={{ fontWeight: 900, fontSize: '1.4rem', color: '#1a202c' }}>{s.value}</div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 24, overflowX: 'auto', paddingBottom: 4, flexWrap: 'wrap' }}>
        {TABS.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '8px 16px', borderRadius: 10, border: 'none',
              background: activeTab === tab.id
                ? '#2563eb'
                : 'white',
              color: activeTab === tab.id ? 'white' : '#64748b',
              fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 6,
              boxShadow: activeTab === tab.id ? '0 4px 12px rgba(59,130,246,0.3)' : '0 1px 4px rgba(0,0,0,0.06)',
              whiteSpace: 'nowrap',
            }}>
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* ─── DASHBOARD TAB ─── */}
      {activeTab === 'dashboard' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div className="clay-card" style={{ padding: 24 }}>
            <h3 style={{ margin: '0 0 16px', fontWeight: 800, color: '#1a202c' }}>Quick Actions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { label: 'Tạo khóa học mới', icon: <Plus size={16} />, color: '#3b82f6', action: () => setActiveTab('courses') },
                { label: 'Tạo bài học mới', icon: <BookOpen size={16} />, color: '#2563EB', action: () => setActiveTab('lessons') },
                { label: 'Tạo bài tập mới', icon: <FileText size={16} />, color: '#3b82f6', action: () => setActiveTab('exercises') },
                { label: 'Tạo bằng AI', icon: <Wand2 size={16} />, color: '#2563eb', action: () => setActiveTab('ai') },
              ].map((action, i) => (
                <button key={i} onClick={action.action}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px',
                    borderRadius: 12, border: 'none', background: `${action.color}10`,
                    color: action.color, fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer',
                    textAlign: 'left',
                  }}>
                  {action.icon} {action.label}
                </button>
              ))}
            </div>
          </div>

          <div className="clay-card" style={{ padding: 24 }}>
            <h3 style={{ margin: '0 0 16px', fontWeight: 800, color: '#1a202c' }}>Recent Courses</h3>
            {courses.length === 0 ? (
              <p style={{ color: '#94a3b8', fontSize: '0.875rem' }}>No courses yet</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {courses.slice(0, 5).map(c => (
                  <div key={c.id} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '8px 12px', borderRadius: 10, background: '#f8fafc'
                  }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.875rem', color: '#1a202c' }}>{c.title}</div>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{c.level || 'A1'} • {c.category || 'General'}</div>
                    </div>
                    <button onClick={() => { setSelectedCourse(c); setActiveTab('lessons'); }}
                      style={{ padding: '4px 10px', borderRadius: 8, border: '1px solid #e2e8f0', background: 'white', cursor: 'pointer', fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>
                      View
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── COURSES TAB ─── */}
      {activeTab === 'courses' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'start' }}>
          {/* Create form */}
          <div className="clay-card" style={{ padding: 24 }}>
            <h3 style={{ margin: '0 0 20px', fontWeight: 800, color: '#1a202c' }}>Tạo khóa học mới</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-group">
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4a5568', display: 'block', marginBottom: 4 }}>Title *</label>
                <input className="clay-input" value={courseForm.title}
                  onChange={e => setCourseForm(p => ({ ...p, title: e.target.value }))}
                  placeholder="VD: English A1 - Beginner" />
              </div>
              <div className="form-group">
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4a5568', display: 'block', marginBottom: 4 }}>Description</label>
                <textarea className="clay-textarea" rows={3} value={courseForm.description}
                  onChange={e => setCourseForm(p => ({ ...p, description: e.target.value }))}
                  placeholder="Mô tả khóa học..." />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4a5568', display: 'block', marginBottom: 4 }}>Level</label>
                  <select className="clay-input" value={courseForm.level}
                    onChange={e => setCourseForm(p => ({ ...p, level: e.target.value }))}>
                    {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4a5568', display: 'block', marginBottom: 4 }}>Category</label>
                  <input className="clay-input" value={courseForm.category}
                    onChange={e => setCourseForm(p => ({ ...p, category: e.target.value }))}
                    placeholder="VD: Grammar, Vocabulary..." />
                </div>
              </div>
              <div className="form-group">
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4a5568', display: 'block', marginBottom: 4 }}>Instructor</label>
                <input className="clay-input" value={courseForm.instructor}
                  onChange={e => setCourseForm(p => ({ ...p, instructor: e.target.value }))}
                  placeholder={user?.fullName || user?.username} />
              </div>
              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input type="checkbox" checked={courseForm.featured}
                    onChange={e => setCourseForm(p => ({ ...p, featured: e.target.checked }))} />
                  Featured course
                </label>
              </div>
              <button className="btn btn-primary btn-block" onClick={handleCreateCourse} disabled={loading} style={{ marginTop: 4 }}>
                <Plus size={16} /> {loading ? 'Creating...' : 'Tạo khóa học'}
              </button>
            </div>
          </div>

          {/* Course list */}
          <div>
            <h3 style={{ fontWeight: 800, color: '#1a202c', marginBottom: 12 }}>All Courses ({courses.length})</h3>
            {courses.length === 0 ? (
              <div className="clay-card" style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>
                <GraduationCap size={40} style={{ marginBottom: 8 }} />
                <p style={{ fontWeight: 600 }}>No courses yet</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {courses.map(c => (
                  <div key={c.id} className="clay-card" style={{
                    padding: '14px 16px',
                    border: selectedCourse?.id === c.id ? '2px solid #3b82f6' : '2px solid transparent',
                    background: selectedCourse?.id === c.id ? '#eff6ff' : 'white',
                    cursor: 'pointer',
                  }} onClick={() => setSelectedCourse(c)}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, color: '#1a202c', fontSize: '0.95rem', marginBottom: 4 }}>{c.title}</div>
                        <div style={{ display: 'flex', gap: 10, fontSize: '0.78rem', color: '#94a3b8', flexWrap: 'wrap' }}>
                          <span>{c.level || 'A1'}</span>
                          <span>•</span>
                          <span>{c.category || 'General'}</span>
                          <span>•</span>
                          <span>{c.enrolledCount || 0} enrolled</span>
                          {c.featured && <span style={{ color: '#2563eb' }}><><IconStar size={16} /> Featured</></span>}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button onClick={(e) => { e.stopPropagation(); navigate(`/lesson-create/${c.id}`); }}
                          className="btn btn-sm btn-outline" style={{ padding: '3px 8px' }}>
                          <Plus size={12} /> Lesson
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); handleDeleteCourse(c.id); }}
                          className="btn btn-sm" style={{ padding: '3px 8px', color: '#dc2626' }}>
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── LESSONS TAB ─── */}
      {activeTab === 'lessons' && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
            <h3 style={{ margin: 0, fontWeight: 800, color: '#1a202c' }}>Lessons Management</h3>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <select className="clay-input" style={{ padding: '6px 12px', fontSize: '0.875rem' }}
                value={selectedCourse?.id || ''}
                onChange={e => {
                  const c = courses.find(x => x.id === parseInt(e.target.value));
                  setSelectedCourse(c || null);
                }}>
                <option value="">Select a course...</option>
                {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
              {selectedCourse && (
                <button className="btn btn-primary btn-sm" onClick={() => navigate(`/lesson-create/${selectedCourse.id}`)}>
                  <Plus size={14} /> New Lesson
                </button>
              )}
            </div>
          </div>

          {selectedCourse ? (
            <>
              {/* Course info */}
              <div className="clay-card" style={{ padding: '12px 16px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontWeight: 700, color: '#1a202c' }}>{selectedCourse.title}</div>
                  <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                    {lessons.length} lessons • Level {selectedCourse.level || 'A1'}
                  </div>
                </div>
                <button className="btn btn-outline btn-sm" onClick={() => navigate(`/courses/${selectedCourse.id}`)}
                  style={{ marginLeft: 'auto' }}>
                  <Eye size={14} /> Preview
                </button>
              </div>

              {/* Search */}
              <div style={{ marginBottom: 12 }}>
                <input className="clay-input" placeholder="Search lessons..."
                  value={lessonFilter}
                  onChange={e => setLessonFilter(e.target.value)}
                  style={{ maxWidth: 300 }} />
              </div>

              {/* Lessons grid */}
              {loadingLessons ? (
                <div className="loading">Loading lessons...</div>
              ) : filteredLessons.length === 0 ? (
                <div className="clay-card" style={{ padding: 40, textAlign: 'center' }}>
                  <BookOpen size={40} color="#a0aec0" style={{ marginBottom: 8 }} />
                  <p style={{ color: '#94a3b8', fontWeight: 600 }}>No lessons yet</p>
                  <button className="btn btn-primary" onClick={() => navigate(`/lesson-create/${selectedCourse.id}`)} style={{ marginTop: 8 }}>
                    <Plus size={14} /> Create First Lesson
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {filteredLessons.map((lesson, idx) => (
                    <div key={lesson.id} className="clay-card" style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{
                          width: 36, height: 36, borderRadius: 10,
                          background: lesson.active === false ? '#fef3c7' : '#2563EB',
                          color: lesson.active === false ? '#92400e' : 'white',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontWeight: 900, fontSize: '0.875rem', flexShrink: 0
                        }}>
                          {lesson.active === false ? <IconLock size={16} /> : idx + 1}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 700, color: '#1a202c', marginBottom: 2 }}>{lesson.title}</div>
                          <div style={{ display: 'flex', gap: 12, fontSize: '0.78rem', color: '#94a3b8', flexWrap: 'wrap' }}>
                            {lesson.durationMinutes > 0 && <span><IconStopwatch size={16} /> {lesson.durationMinutes} phút</span>}
                            {lesson.orderIndex >= 0 && <span>#{lesson.orderIndex}</span>}
                            <span>{lesson.level || selectedCourse.level || 'A1'}</span>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                          <button className="btn btn-sm btn-outline"
                            onClick={() => navigate(`/lesson-create/${selectedCourse.id}/${lesson.id}`)}>
                            <Edit size={13} /> Edit
                          </button>
                          <button className="btn btn-sm"
                            onClick={() => handleDeleteLesson(lesson.id)}
                            style={{ color: '#dc2626' }}>
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="clay-card" style={{ padding: 48, textAlign: 'center' }}>
              <GraduationCap size={48} color="#a0aec0" style={{ marginBottom: 12 }} />
              <p style={{ color: '#94a3b8', fontWeight: 600, marginBottom: 12 }}>
                Select a course to manage its lessons
              </p>
              <button className="btn btn-primary" onClick={() => setActiveTab('courses')}>
                <Plus size={14} /> Go to Courses Tab
              </button>
            </div>
          )}
        </div>
      )}

      {/* ─── EXERCISES TAB ─── */}
      {activeTab === 'exercises' && (
        <div className="clay-card" style={{ padding: 24 }}>
          <h3 style={{ fontWeight: 800, color: '#1a202c', marginBottom: 20 }}>Tạo bài tập mới</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 12 }}>
            <div className="form-group">
              <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4a5568', display: 'block', marginBottom: 4 }}>Tiêu đề</label>
              <input className="clay-input" value={title} onChange={e => setTitle(e.target.value)}
                placeholder="VD: Vocabulary Quiz 1" />
            </div>
            <div className="form-group">
              <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4a5568', display: 'block', marginBottom: 4 }}>Loại</label>
              <select className="clay-input" value={exerciseType} onChange={e => setExerciseType(e.target.value)}>
                {EXERCISE_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4a5568', display: 'block', marginBottom: 4 }}>Level</label>
              <select className="clay-input" value={level} onChange={e => setLevel(e.target.value)}>
                {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group" style={{ marginBottom: 12 }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4a5568', display: 'block', marginBottom: 4 }}>Mô tả</label>
            <textarea className="clay-textarea" rows={2} value={description}
              onChange={e => setDescription(e.target.value)} placeholder="Mô tả bài tập..." />
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4a5568', display: 'block', marginBottom: 4 }}>Thời lượng (phút)</label>
              <input type="number" className="clay-input" value={duration}
                onChange={e => setDuration(Number(e.target.value))} style={{ width: 100 }} />
            </div>
            <button className="btn btn-primary" onClick={createExercise} disabled={!title.trim() || loading}>
              <Save size={14} /> {loading ? 'Đang tạo...' : 'Tạo bài tập'}
            </button>
          </div>
        </div>
      )}

      {/* ─── AI TAB ─── */}
      {activeTab === 'ai' && (
        <div>
          <div className="clay-card" style={{ padding: 24, marginBottom: 16 }}>
            <h3 style={{ fontWeight: 800, color: '#1a202c', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Wand2 size={20} color="#3b82f6" /> Tạo bài tập bằng AI
            </h3>
            <p style={{ color: '#718096', fontSize: '0.88rem', marginBottom: 20 }}>
              Nhập chủ đề, chọn bài học đích (để học viên thấy bài trong bài học đó), rồi để AI tạo câu hỏi. Xem trước, sửa tiêu đề nếu cần rồi Lưu — bài sẽ ở trạng thái chờ duyệt, bấm Duyệt ở tab Created.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 12 }}>
              <div className="form-group">
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4a5568', display: 'block', marginBottom: 4 }}>Tiêu đề bài tập</label>
                <input className="clay-input" value={aiTitle} onChange={e => setAiTitle(e.target.value)}
                  placeholder="VD: Bài tập Present Simple - Cơ bản" />
              </div>
              <div className="form-group">
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4a5568', display: 'block', marginBottom: 4 }}>Khóa học</label>
                <select className="clay-input" value={selectedCourse?.id || ''} onChange={e => {
                  const c = courses.find(x => String(x.id) === e.target.value) || null;
                  setSelectedCourse(c); setAiLessonId(''); setSelectedLesson(null);
                }}>
                  <option value="">-- Chọn khóa học --</option>
                  {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4a5568', display: 'block', marginBottom: 4 }}>Bài học áp dụng</label>
                <select className="clay-input" value={aiLessonId} onChange={e => {
                  setAiLessonId(e.target.value);
                  setSelectedLesson(lessons.find(l => String(l.id) === e.target.value) || null);
                }}>
                  <option value="">-- Không gắn bài học --</option>
                  {lessons.map(l => <option key={l.id} value={l.id}>{l.title}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
              <div className="form-group">
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4a5568', display: 'block', marginBottom: 4 }}>Chủ đề</label>
                <input className="clay-input" value={topic} onChange={e => setTopic(e.target.value)}
                  placeholder="VD: Present Simple, Greetings..." />
              </div>
              <div className="form-group">
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4a5568', display: 'block', marginBottom: 4 }}>Loại bài tập</label>
                <select className="clay-input" value={exerciseType} onChange={e => setExerciseType(e.target.value)}>
                  {EXERCISE_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4a5568', display: 'block', marginBottom: 4 }}>Level</label>
                <select className="clay-input" value={level} onChange={e => setLevel(e.target.value)}>
                  {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
            </div>
            <button onClick={generateWithAI} disabled={!topic.trim() || generating}
              style={{
                padding: '10px 24px', borderRadius: 10, border: 'none',
                background: !topic.trim() || generating ? '#94a3b8' : '#2563eb',
                color: 'white', fontWeight: 700, cursor: !topic.trim() || generating ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', gap: 8,
              }}>
              <Wand2 size={16} /> {generating ? 'Đang tạo...' : 'Tạo câu hỏi với AI'}
            </button>
          </div>

          {/* Preview */}
          {generatedQuestions.length > 0 && (
            <div className="clay-card" style={{ padding: 24 }}>
              <h4 style={{ fontWeight: 800, color: '#1a202c', marginBottom: 16 }}>
                <><IconClipboardText size={16} /> Preview (</>{generatedQuestions.length} câu hỏi)
              </h4>
              {generatedQuestions.map((q, i) => (
                <div key={i} style={{
                  padding: 14, borderRadius: 12, background: '#f8fafc',
                  border: '1px solid #e2e8f0', marginBottom: 10
                }}>
                  <div style={{ fontWeight: 700, color: '#1a202c', marginBottom: 6 }}>
                    Câu {i + 1}: {q.question}
                  </div>
                  {q.options && Array.isArray(q.options) && q.options.map((opt, j) => (
                    <div key={j} style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: 2 }}>
                      {String.fromCharCode(65 + j)}. {opt}
                    </div>
                  ))}
                  {(q.type === 'ESSAY' || q.type === 'SPEAKING_PROMPT') ? (
                    <div style={{ color: '#2563EB', fontSize: '0.85rem', fontWeight: 700, marginTop: 6 }}>
                      <><IconCheck size={16} /> Loại:</> {q.type === 'ESSAY' ? 'Viết luận — AI chấm' : 'Nói — ghi âm & AI chấm'}
                      {q.explanation && <div style={{ color: '#475569', fontWeight: 600, marginTop: 4 }}>{q.explanation}</div>}
                    </div>
                  ) : q.correctAnswer !== undefined && q.correctAnswer !== '' && (
                    <div style={{ color: '#2563EB', fontSize: '0.85rem', fontWeight: 700, marginTop: 6 }}>
                      <><IconCheck size={16} /> Đáp án:</> {q.options?.[parseInt(q.correctAnswer, 10)] || q.correctAnswer}
                    </div>
                  )}
                </div>
              ))}
              <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                <button className="btn btn-outline" onClick={() => setGeneratedQuestions([])}>
                  <Trash2 size={14} /> Xóa
                </button>
                <button className="btn btn-primary" onClick={saveGeneratedExercise} disabled={loading || !(aiTitle || title).trim()}>
                  <Save size={14} /> {loading ? 'Đang lưu...' : 'Lưu bài tập'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── MENTOR TAB ─── */}
      {activeTab === 'mentor' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'start' }}>
          {/* Assign form */}
          <div className="clay-card" style={{ padding: 24 }}>
            <h3 style={{ fontWeight: 800, color: '#1a202c', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
              <UserCheck size={20} color="#2563eb" /> Phân công Mentor
            </h3>
            <p style={{ color: '#718096', fontSize: '0.85rem', marginBottom: 20 }}>
              Gán một giảng viên làm mentor cho học viên. Học viên sẽ nhận được thông báo và có thể nhắn tin 1-1.
            </p>

            <div style={{ display: 'grid', gap: 14 }}>
              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4a5568', display: 'block', marginBottom: 4 }}>
                  Học viên *
                </label>
                <select
                  className="clay-input"
                  value={assignForm.studentId}
                  onChange={e => setAssignForm(p => ({ ...p, studentId: e.target.value }))}
                >
                  <option value="">-- Chọn học viên --</option>
                  {allUsers.filter(u => u.role === 'STUDENT').map(u => (
                    <option key={u.id} value={u.id}>
                      {u.fullName || u.username} ({u.level})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4a5568', display: 'block', marginBottom: 4 }}>
                  Mentor (giảng viên) *
                </label>
                <select
                  className="clay-input"
                  value={assignForm.mentorId}
                  onChange={e => setAssignForm(p => ({ ...p, mentorId: e.target.value }))}
                >
                  <option value="">-- Chọn mentor --</option>
                  {allUsers.filter(u => u.role === 'TEACHER' || u.role === 'ADMIN').map(u => (
                    <option key={u.id} value={u.id}>
                      {u.fullName || u.username}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4a5568', display: 'block', marginBottom: 4 }}>
                  Mục tiêu học tập
                </label>
                <input
                  className="clay-input"
                  value={assignForm.learningGoal}
                  onChange={e => setAssignForm(p => ({ ...p, learningGoal: e.target.value }))}
                  placeholder="VD: Luyện giao tiếp thuyết trình, chuẩn bị phỏng vấn TOEIC..."
                />
              </div>

              <button
                onClick={handleAssignMentor}
                disabled={assigning}
                className="clay-btn clay-btn-primary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, justifySelf: 'start' }}
              >
                {assigning ? <Clock size={16} /> : <UserCheck size={16} />}
                {assigning ? 'Đang phân công...' : 'Phân công mentor'}
              </button>
            </div>
          </div>

          {/* Current assignments */}
          <div className="clay-card" style={{ padding: 24 }}>
            <h3 style={{ fontWeight: 800, color: '#1a202c', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
              <MessageCircle size={20} color="#2563eb" /> Học viên được gán ({mentorStudents.length})
            </h3>
            {mentorStudents.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 30, color: '#94a3b8' }}>
                <Users size={36} style={{ marginBottom: 8 }} />
                <p style={{ fontWeight: 600 }}>Chưa có học viên nào được phân công</p>
              </div>
            ) : (
              mentorStudents.map((s, i) => (
                <div key={s.id ?? i} style={{
                  padding: '12px 16px', borderRadius: 12, background: 'rgba(0,0,0,0.02)',
                  border: '1px solid rgba(0,0,0,0.06)', marginBottom: 10,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{
                      width: 34, height: 34, borderRadius: 10, background: '#eff6ff',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 900, fontSize: '0.85rem', color: '#1d4ed8', flexShrink: 0,
                    }}>
                      {(s.student?.fullName || s.student?.username || 'U')[0].toUpperCase()}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, color: '#1a202c', fontSize: '0.88rem' }}>
                        {s.student?.fullName || s.student?.username}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#718096' }}>
                        Level {s.student?.level}
                        {s.mentor?.fullName ? ` · Mentor: ${s.mentor.fullName}` : ''}
                      </div>
                    </div>
                    {s.unreadMessages > 0 && (
                      <span style={{
                        background: '#dc2626', color: '#fff', borderRadius: 999,
                        padding: '2px 8px', fontSize: '0.7rem', fontWeight: 900,
                      }}>
                        {s.unreadMessages}
                      </span>
                    )}
                  </div>
                  {s.learningGoal && (
                    <div style={{ fontSize: '0.78rem', color: '#1d4ed8', fontWeight: 600, marginTop: 8 }}>
                      <IconTarget size={16} /> {s.learningGoal}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ─── PENDING TAB ─── */}
      {activeTab === 'pending' && (
        <div className="clay-card" style={{ padding: 24 }}>
          <h3 style={{ fontWeight: 800, color: '#1a202c', marginBottom: 20 }}>
            Bài tập đã tạo ({myExercises.length})
          </h3>
          {myExercises.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 40, color: '#94a3b8' }}>
              <FileText size={40} style={{ marginBottom: 8 }} />
              <p style={{ fontWeight: 600 }}>Chưa có bài tập nào được tạo</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {myExercises.map(ex => (
                <div key={ex.id} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '12px 16px', borderRadius: 12, background: '#f8fafc',
                  border: '1px solid #e2e8f0'
                }}>
                  <div>
                    <div style={{ fontWeight: 700, color: '#1a202c', marginBottom: 4 }}>{ex.title}</div>
                    <div style={{ display: 'flex', gap: 12, fontSize: '0.78rem', color: '#94a3b8', flexWrap: 'wrap' }}>
                      <span>{ex.type?.replace(/_/g, ' ')}</span>
                      <span>•</span>
                      <span>{ex.level}</span>
                      {ex.durationMinutes && <><span>•</span><span>{ex.durationMinutes} phút</span></>}
                    </div>
                  </div>
                  <span style={{
                    padding: '4px 12px', borderRadius: 20, fontSize: '0.78rem', fontWeight: 700,
                    background: ex.active ? '#2563EB22' : '#fef3c7',
                    color: ex.active ? '#15803d' : '#92400e',
                  }}>
                    {ex.active ? <><IconCheck size={16} /> Đã duyệt</> : <><IconHourglass size={16} /> Chờ duyệt</>}
                  </span>
                  {!ex.active && (
                    <button
                      onClick={() => approveExercise(ex.id)}
                      style={{
                        padding: '6px 12px', borderRadius: 8, border: 'none',
                        background: '#16a34a', color: 'white', fontWeight: 700, fontSize: '0.78rem',
                        cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0,
                      }}>
                      <IconCheck size={14} /> Duyệt bài
                    </button>
                  )}
                  <button
                    onClick={() => fetchSubmissions(ex.id)}
                    style={{
                      padding: '6px 12px', borderRadius: 8, border: '1.5px solid #2563eb',
                      background: 'white', color: '#2563eb', fontWeight: 700, fontSize: '0.78rem',
                      cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0,
                    }}>
                    <IconClipboardText size={14} /> Bài nộp
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {submissionsExerciseId && (
        <div className="clay-card" style={{ padding: 24, marginTop: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontWeight: 800, color: '#1a202c', margin: 0 }}>
              Bài nộp của học viên ({submissions.length})
            </h3>
            <button
              onClick={() => { setSubmissionsExerciseId(null); setSubmissions([]); }}
              style={{ border: 'none', background: 'transparent', color: '#94a3b8', cursor: 'pointer', fontWeight: 700 }}>
              Đóng
            </button>
          </div>
          {loadingSubmissions ? (
            <p style={{ color: '#94a3b8', fontWeight: 600 }}>Đang tải...</p>
          ) : submissions.length === 0 ? (
            <p style={{ color: '#94a3b8', fontWeight: 600 }}>Chưa có học viên nào nộp bài cho bài tập này.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {submissions.map(s => (
                <div key={s.id} style={{
                  padding: '12px 16px', borderRadius: 12, background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
                    <span style={{ fontWeight: 700, color: '#1a202c' }}>{s.studentName}</span>
                    <span style={{
                      padding: '2px 10px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 700,
                      background: s.correct ? '#2563EB22' : '#fee2e2',
                      color: s.correct ? '#15803d' : '#b91c1c',
                    }}>
                      {s.aiScore != null ? `${s.aiScore}/10` : (s.correct ? 'Đúng' : 'Sai')}
                    </span>
                  </div>
                  {s.userAnswer && (
                    <div style={{ fontSize: '0.82rem', color: '#4a5568' }}>
                      <strong>Trả lời:</strong> {s.userAnswer}
                    </div>
                  )}
                  {s.aiFeedback && (
                    <div style={{ fontSize: '0.82rem', color: '#718096', marginTop: 4 }}>
                      <strong>Nhận xét AI:</strong> {s.aiFeedback}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
