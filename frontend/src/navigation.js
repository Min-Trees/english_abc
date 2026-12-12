/**
 * ============================================================
 *  ABC English - Navigation Config (Single Source of Truth)
 * ============================================================
 *  Tất cả menu (Sidebar desktop, MobileDrawer, MobileBottomNav,
 *  CommandPalette) đều đọc từ file này để tránh lệch nhau.
 *
 *  Cấu trúc:
 *   - group không có `collapsible`  -> hiển thị phẳng (mục chính)
 *   - group có `collapsible: true`  -> accordion, gộp các chức năng
 *                                      cùng nhóm vào một mục cha
 *   - item.match: danh sách prefix để nhận diện active
 *                 (ví dụ /lesson/123, /courses/5 vẫn sáng menu)
 * ============================================================
 */
import {
  LayoutDashboard, Map, BookOpen, Book, Sparkles, Dumbbell, Mic, Headphones,
  Target, Award, BarChart2, Trophy, MessageCircle, Bot, Calendar,
  GraduationCap, Shield, Users, User, FileText,
} from './components/icons';

const ALL_ROLES = ['STUDENT', 'TEACHER', 'ADMIN'];

/** Nhóm dành cho người học (mọi role đều dùng được). */
export const LEARNER_GROUPS = [
  {
    id: 'study',
    label: 'Học tập',
    roles: ALL_ROLES,
    items: [
      { to: '/dashboard', label: 'Tổng quan', icon: LayoutDashboard, match: ['/dashboard', '/lesson', '/video'] },
      { to: '/learning-path', label: 'Lộ trình cá nhân', icon: Map, match: ['/learning-path', '/recommendations'] },
      { to: '/courses', label: 'Khóa học', icon: BookOpen, match: ['/courses'] },
      { to: '/daily-challenge', label: 'Thử thách hằng ngày', icon: Calendar },
    ],
  },
  {
    id: 'practice',
    label: 'Luyện tập',
    collapsible: true,
    icon: Dumbbell,
    roles: ALL_ROLES,
    items: [
      { to: '/ai-exercises', label: 'Luyện tập AI', icon: Sparkles, match: ['/ai-exercises', '/ai-exercise'] },
      { to: '/exercises', label: 'Kho bài tập', icon: FileText },
      { to: '/speaking', label: 'Luyện nói', icon: Mic },
      { to: '/listening', label: 'Luyện nghe', icon: Headphones },
      { to: '/stories', label: 'Story Mode', icon: BookOpen, match: ['/stories'] },
    ],
  },
  {
    id: 'vocab',
    label: 'Từ vựng',
    collapsible: true,
    icon: Book,
    roles: ALL_ROLES,
    items: [
      { to: '/vocabulary', label: 'Kho từ vựng', icon: Book, match: ['/vocabulary'] },
      { to: '/flashcards', label: 'Flashcards (SRS)', icon: Sparkles },
    ],
  },
  {
    id: 'assess',
    label: 'Kiểm tra & Thi',
    collapsible: true,
    icon: Target,
    roles: ALL_ROLES,
    items: [
      { to: '/placement-test', label: 'Kiểm tra đầu vào', icon: Target },
      { to: '/complete-test', label: 'Phòng thi chuẩn', icon: Award, match: ['/complete-test', '/complete-result', '/exam-result'] },
    ],
  },
  {
    id: 'progress',
    label: 'Tiến độ',
    collapsible: true,
    icon: BarChart2,
    roles: ALL_ROLES,
    items: [
      { to: '/analytics', label: 'Phân tích tiến độ', icon: BarChart2 },
      { to: '/gamification', label: 'Thành tựu & Xếp hạng', icon: Trophy, match: ['/gamification', '/ranking'] },
      { to: '/certificates', label: 'Chứng chỉ', icon: Award },
    ],
  },
  {
    id: 'community',
    label: 'Cộng đồng & Trợ lý',
    collapsible: true,
    icon: MessageCircle,
    roles: ALL_ROLES,
    items: [
      { to: '/agent', label: 'Gia sư AI', icon: Bot },
      { to: '/forum', label: 'Diễn đàn', icon: MessageCircle },
    ],
  },
  {
    id: 'account',
    label: 'Tài khoản',
    roles: ALL_ROLES,
    items: [
      { to: '/profile', label: 'Hồ sơ & Cài đặt', icon: User },
    ],
  },
];

/** Nhóm riêng cho giáo viên. */
export const TEACHER_GROUP = {
  id: 'teacher',
  label: 'Giáo viên',
  collapsible: true,
  icon: GraduationCap,
  roles: ['TEACHER', 'ADMIN'],
  items: [
    { to: '/teacher', label: 'Tạo nội dung', icon: GraduationCap, match: ['/teacher'] },
    { to: '/lesson-create', label: 'Tạo bài học', icon: BookOpen, match: ['/lesson-create'] },
  ],
};

/** Nhóm riêng cho quản trị viên. */
export const ADMIN_GROUP = {
  id: 'admin',
  label: 'Quản trị',
  collapsible: true,
  icon: Shield,
  roles: ['ADMIN'],
  items: [
    { to: '/admin', label: 'Admin Dashboard', icon: Shield, match: ['/admin'] },
    { to: '/admin/users', label: 'Quản lý Users', icon: Users, match: ['/admin/users'] },
  ],
};

/** Trả về danh sách nhóm menu theo role hiện tại. */
export function getNavGroups(role = 'STUDENT') {
  const groups = [...LEARNER_GROUPS];
  if (role === 'TEACHER' || role === 'ADMIN') groups.push(TEACHER_GROUP);
  if (role === 'ADMIN') groups.push(ADMIN_GROUP);
  return groups.filter((g) => !g.roles || g.roles.includes(role));
}

/** Kiểm tra một item có đang active với pathname hiện tại không. */
export function isItemActive(pathname, item) {
  const paths = item.match || [item.to];
  return paths.some((p) => pathname === p || pathname.startsWith(p + '/'));
}

/**
 * Với nhiều item có thể cùng khớp (vd /admin và /admin/users),
 * chọn ra item khớp dài nhất để chỉ 1 mục sáng menu.
 */
export function resolveActivePath(pathname, items) {
  let best = null;
  let bestLen = -1;
  items.forEach((item) => {
    const paths = item.match || [item.to];
    paths.forEach((p) => {
      const hit = pathname === p || pathname.startsWith(p + '/');
      if (hit && p.length > bestLen) {
        best = item;
        bestLen = p.length;
      }
    });
  });
  return best;
}

/**
 * Trả về item active duy nhất cho một danh sách items.
 * (Tiện cho nơi chỉ cần 1 tập items phẳng.)
 */
export function getActiveItem(pathname, items) {
  return resolveActivePath(pathname, items);
}

/** Nhóm có chứa route đang active (dùng để tự mở accordion). */
export function findActiveGroupId(pathname, groups) {
  const group = groups.find((g) => g.items?.some((i) => isItemActive(pathname, i)));
  return group ? group.id : null;
}

/** Menu nhanh dưới đáy màn hình (mobile) - 4 mục + nút Menu. */
export const BOTTOM_NAV_ITEMS = [
  { to: '/dashboard', label: 'Trang chủ', icon: LayoutDashboard, match: ['/dashboard', '/lesson', '/video'] },
  { to: '/learning-path', label: 'Lộ trình', icon: Map, match: ['/learning-path', '/recommendations'] },
  { to: '/ai-exercises', label: 'Luyện AI', icon: Sparkles, match: ['/ai-exercises', '/ai-exercise'] },
  { to: '/daily-challenge', label: 'Thử thách', icon: Calendar },
];
