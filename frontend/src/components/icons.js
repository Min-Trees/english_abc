/**
 * ============================================================
 *  ABC English - Icon System (Tabler Icons)
 * ============================================================
 *  Toàn bộ icon của ứng dụng được nạp từ @tabler/icons-react.
 *  Module này đóng vai trò adapter: giữ nguyên API quen thuộc
 *  (size / color / strokeWidth / className) nhưng render icon Tabler.
 *
 *  Cách dùng:
 *    import { IconHome, IconUser } from '../components/icons';
 *    <IconHome size={20} color="var(--brand-blue)" />
 * ============================================================
 */
import React from 'react';
import {
  IconAlertCircle as TbAlertCircle,
  IconAlertHexagon as TbAlertHexagon,
  IconAlertTriangle as TbAlertTriangle,
  IconArrowsShuffle as TbArrowsShuffle,
  IconArrowDown as TbArrowDown,
  IconArrowLeft as TbArrowLeft,
  IconArrowRight as TbArrowRight,
  IconArrowUp as TbArrowUp,
  IconAward as TbAward,
  IconBarbell as TbBarbell,
  IconBell as TbBell,
  IconBolt as TbBolt,
  IconBook as TbBook,
  IconBookmark as TbBookmark,
  IconBrain as TbBrain,
  IconBulb as TbBulb,
  IconCalendar as TbCalendar,
  IconCalendarCheck as TbCalendarCheck,
  IconCamera as TbCamera,
  IconChartBar as TbChartBar,
  IconChartHistogram as TbChartHistogram,
  IconChartLine as TbChartLine,
  IconChartPie as TbChartPie,
  IconCheck as TbCheck,
  IconChecks as TbChecks,
  IconChevronDown as TbChevronDown,
  IconChevronLeft as TbChevronLeft,
  IconChevronRight as TbChevronRight,
  IconChevronUp as TbChevronUp,
  IconCircle as TbCircle,
  IconCircleCheck as TbCircleCheck,
  IconCircleX as TbCircleX,
  IconClock as TbClock,
  IconCompass as TbCompass,
  IconCrown as TbCrown,
  IconCrosshair as TbCrosshair,
  IconDeviceFloppy as TbDeviceFloppy,
  IconDownload as TbDownload,
  IconEdit as TbEdit,
  IconExternalLink as TbExternalLink,
  IconEye as TbEye,
  IconEyeOff as TbEyeOff,
  IconFileText as TbFileText,
  IconFilter as TbFilter,
  IconFlame as TbFlame,
  IconGrid3x3 as TbGrid3x3,
  IconGripVertical as TbGripVertical,
  IconHeadphones as TbHeadphones,
  IconHelpCircle as TbHelpCircle,
  IconHome as TbHome,
  IconLayoutDashboard as TbLayoutDashboard,
  IconList as TbList,
  IconListCheck as TbListCheck,
  IconLoader as TbLoader,
  IconLoader2 as TbLoader2,
  IconLock as TbLock,
  IconLogout as TbLogout,
  IconMail as TbMail,
  IconMap as TbMap,
  IconMedal as TbMedal,
  IconMenu2 as TbMenu2,
  IconMessage as TbMessage,
  IconMessageCircle as TbMessageCircle,
  IconMicrophone as TbMicrophone,
  IconMicrophoneOff as TbMicrophoneOff,
  IconMoon as TbMoon,
  IconPencil as TbPencil,
  IconPlayerPause as TbPlayerPause,
  IconPlayerPlay as TbPlayerPlay,
  IconPlus as TbPlus,
  IconRefresh as TbRefresh,
  IconRobot as TbRobot,
  IconRotate as TbRotate,
  IconSchool as TbSchool,
  IconSearch as TbSearch,
  IconSend as TbSend,
  IconSettings as TbSettings,
  IconShield as TbShield,
  IconSparkles as TbSparkles,
  IconSquare as TbSquare,
  IconStar as TbStar,
  IconSubtitles as TbSubtitles,
  IconSun as TbSun,
  IconTarget as TbTarget,
  IconTestPipe as TbTestPipe,
  IconThumbUp as TbThumbUp,
  IconTool as TbTool,
  IconTrash as TbTrash,
  IconTrendingUp as TbTrendingUp,
  IconTrophy as TbTrophy,
  IconUpload as TbUpload,
  IconUser as TbUser,
  IconUserCheck as TbUserCheck,
  IconUsers as TbUsers,
  IconVideo as TbVideo,
  IconVolume as TbVolume,
  IconWand as TbWand,
  IconX as TbX,
} from '@tabler/icons-react';


/**
 * Bọc icon Tabler để tương thích hoàn toàn với API kiểu Lucide:
 *  - size (mặc định 24)
 *  - color
 *  - strokeWidth -> stroke
 *  - className / style / onClick / aria-*
 */
export function createIcon(TablerIcon, displayName) {
  const Icon = React.forwardRef(function TablerIconAdapter(
    { size = 24, strokeWidth, stroke, color, ...rest },
    ref
  ) {
    return (
      <TablerIcon
        ref={ref}
        size={size}
        stroke={stroke ?? strokeWidth ?? 1.75}
        color={color}
        {...rest}
      />
    );
  });
  Icon.displayName = displayName || TablerIcon.displayName || 'TablerIcon';
  return Icon;
}

// ---- Exports (giữ tên quen thuộc để code cũ chạy không cần sửa) ----
export const AlertCircle = createIcon(TbAlertCircle, 'AlertCircle');
export const AlertTriangle = createIcon(TbAlertTriangle, 'AlertTriangle');
export const ArrowDown = createIcon(TbArrowDown, 'ArrowDown');
export const ArrowLeft = createIcon(TbArrowLeft, 'ArrowLeft');
export const ArrowRight = createIcon(TbArrowRight, 'ArrowRight');
export const ArrowUp = createIcon(TbArrowUp, 'ArrowUp');
export const Award = createIcon(TbAward, 'Award');
export const BarChart = createIcon(TbChartBar, 'BarChart');
export const BarChart2 = createIcon(TbChartBar, 'BarChart2');
export const Bell = createIcon(TbBell, 'Bell');
export const Book = createIcon(TbBook, 'Book');
export const BookMarked = createIcon(TbBookmark, 'BookMarked');
export const BookOpen = createIcon(TbBook, 'BookOpen');
export const Bot = createIcon(TbRobot, 'Bot');
export const Brain = createIcon(TbBrain, 'Brain');
export const BrainCircuit = createIcon(TbBrain, 'BrainCircuit');
export const Calendar = createIcon(TbCalendar, 'Calendar');
export const CalendarCheck = createIcon(TbCalendarCheck, 'CalendarCheck');
export const Camera = createIcon(TbCamera, 'Camera');
export const Check = createIcon(TbCheck, 'Check');
export const CheckCheck = createIcon(TbChecks, 'CheckCheck');
export const CheckCircle = createIcon(TbCircleCheck, 'CheckCircle');
export const CheckCircle2 = createIcon(TbCircleCheck, 'CheckCircle2');
export const ChevronDown = createIcon(TbChevronDown, 'ChevronDown');
export const ChevronLeft = createIcon(TbChevronLeft, 'ChevronLeft');
export const ChevronRight = createIcon(TbChevronRight, 'ChevronRight');
export const ChevronUp = createIcon(TbChevronUp, 'ChevronUp');
export const Circle = createIcon(TbCircle, 'Circle');
export const Clock = createIcon(TbClock, 'Clock');
export const Compass = createIcon(TbCompass, 'Compass');
export const Crosshair = createIcon(TbCrosshair, 'Crosshair');
export const Crown = createIcon(TbCrown, 'Crown');
export const Download = createIcon(TbDownload, 'Download');
export const Dumbbell = createIcon(TbBarbell, 'Dumbbell');
export const Edit = createIcon(TbEdit, 'Edit');
export const Edit3 = createIcon(TbEdit, 'Edit3');
export const ExternalLink = createIcon(TbExternalLink, 'ExternalLink');
export const Eye = createIcon(TbEye, 'Eye');
export const EyeOff = createIcon(TbEyeOff, 'EyeOff');
export const FileText = createIcon(TbFileText, 'FileText');
export const Filter = createIcon(TbFilter, 'Filter');
export const Flame = createIcon(TbFlame, 'Flame');
export const GraduationCap = createIcon(TbSchool, 'GraduationCap');
export const Grid3X3 = createIcon(TbGrid3x3, 'Grid3X3');
export const GripVertical = createIcon(TbGripVertical, 'GripVertical');
export const Headphones = createIcon(TbHeadphones, 'Headphones');
export const HelpCircle = createIcon(TbHelpCircle, 'HelpCircle');
export const Home = createIcon(TbHome, 'Home');
export const LayoutDashboard = createIcon(TbLayoutDashboard, 'LayoutDashboard');
export const Lightbulb = createIcon(TbBulb, 'Lightbulb');
export const List = createIcon(TbList, 'List');
export const ListChecks = createIcon(TbListCheck, 'ListChecks');
export const Loader = createIcon(TbLoader, 'Loader');
export const Loader2 = createIcon(TbLoader2, 'Loader2');
export const Lock = createIcon(TbLock, 'Lock');
export const LogOut = createIcon(TbLogout, 'LogOut');
export const Mail = createIcon(TbMail, 'Mail');
export const Map = createIcon(TbMap, 'Map');
export const Medal = createIcon(TbMedal, 'Medal');
export const Menu = createIcon(TbMenu2, 'Menu');
export const MessageCircle = createIcon(TbMessageCircle, 'MessageCircle');
export const MessageSquare = createIcon(TbMessage, 'MessageSquare');
export const Mic = createIcon(TbMicrophone, 'Mic');
export const MicOff = createIcon(TbMicrophoneOff, 'MicOff');
export const Moon = createIcon(TbMoon, 'Moon');
export const Pause = createIcon(TbPlayerPause, 'Pause');
export const PenLine = createIcon(TbPencil, 'PenLine');
export const PenTool = createIcon(TbTool, 'PenTool');
export const Play = createIcon(TbPlayerPlay, 'Play');
export const PlayCircle = createIcon(TbPlayerPlay, 'PlayCircle');
export const Plus = createIcon(TbPlus, 'Plus');
export const RefreshCw = createIcon(TbRefresh, 'RefreshCw');
export const RotateCcw = createIcon(TbRotate, 'RotateCcw');
export const Save = createIcon(TbDeviceFloppy, 'Save');
export const Search = createIcon(TbSearch, 'Search');
export const Send = createIcon(TbSend, 'Send');
export const Settings = createIcon(TbSettings, 'Settings');
export const Shield = createIcon(TbShield, 'Shield');
export const ShieldAlert = createIcon(TbAlertHexagon, 'ShieldAlert');
export const Shuffle = createIcon(TbArrowsShuffle, 'Shuffle');
export const Sparkles = createIcon(TbSparkles, 'Sparkles');
export const Square = createIcon(TbSquare, 'Square');
export const Star = createIcon(TbStar, 'Star');
export const Subtitles = createIcon(TbSubtitles, 'Subtitles');
export const Sun = createIcon(TbSun, 'Sun');
export const Target = createIcon(TbTarget, 'Target');
export const TestTube = createIcon(TbTestPipe, 'TestTube');
export const ThumbsUp = createIcon(TbThumbUp, 'ThumbsUp');
export const Trash2 = createIcon(TbTrash, 'Trash2');
export const TrendingUp = createIcon(TbTrendingUp, 'TrendingUp');
export const Trophy = createIcon(TbTrophy, 'Trophy');
export const Upload = createIcon(TbUpload, 'Upload');
export const User = createIcon(TbUser, 'User');
export const UserCheck = createIcon(TbUserCheck, 'UserCheck');
export const Users = createIcon(TbUsers, 'Users');
export const Video = createIcon(TbVideo, 'Video');
export const Volume2 = createIcon(TbVolume, 'Volume2');
export const Wand2 = createIcon(TbWand, 'Wand2');
export const X = createIcon(TbX, 'X');
export const XCircle = createIcon(TbCircleX, 'XCircle');
export const Zap = createIcon(TbBolt, 'Zap');

// Charts phụ (dùng ở analytics)
export const ChartBar = createIcon(TbChartBar, 'ChartBar');
export const ChartLine = createIcon(TbChartLine, 'ChartLine');
export const ChartPie = createIcon(TbChartPie, 'ChartPie');
export const ChartHistogram = createIcon(TbChartHistogram, 'ChartHistogram');

// Bộ icon mặc định cho placeholder/loading
export const Spinner = Loader2;

// ============================================================
//  Alias theo chuẩn đặt tên Tabler (Icon*)
//  Dùng cho code mới: import { IconHome } from '../components/icons'
// ============================================================
export const IconAlertCircle = AlertCircle;
export const IconAlertTriangle = AlertTriangle;
export const IconArrowLeft = ArrowLeft;
export const IconArrowRight = ArrowRight;
export const IconAward = Award;
export const IconBell = Bell;
export const IconBook = Book;
export const IconBrain = Brain;
export const IconCalendar = Calendar;
export const IconCheck = Check;
export const IconChevronDown = ChevronDown;
export const IconChevronLeft = ChevronLeft;
export const IconChevronRight = ChevronRight;
export const IconClock = Clock;
export const IconCompass = Compass;
export const IconDownload = Download;
export const IconExternalLink = ExternalLink;
export const IconEye = Eye;
export const IconEyeOff = EyeOff;
export const IconFileText = FileText;
export const IconFilter = Filter;
export const IconFlame = Flame;
export const IconHeadphones = Headphones;
export const IconHome = Home;
export const IconLayoutDashboard = LayoutDashboard;
export const IconList = List;
export const IconLoader = Loader;
export const IconLoader2 = Loader2;
export const IconLock = Lock;
export const IconLogout = LogOut;
export const IconMail = Mail;
export const IconMenu = Menu;
export const IconMessage = MessageSquare;
export const IconMessageCircle = MessageCircle;
export const IconMicrophone = Mic;
export const IconMoon = Moon;
export const IconPencil = Edit;
export const IconPlayerPlay = Play;
export const IconPlus = Plus;
export const IconRobot = Bot;
export const IconSchool = GraduationCap;
export const IconSearch = Search;
export const IconSend = Send;
export const IconSettings = Settings;
export const IconSparkles = Sparkles;
export const IconStar = Star;
export const IconSun = Sun;
export const IconTarget = Target;
export const IconTrash = Trash2;
export const IconTrophy = Trophy;
export const IconUser = User;
export const IconUsers = Users;
export const IconVideo = Video;
export const IconVolume = Volume2;
export const IconX = X;
