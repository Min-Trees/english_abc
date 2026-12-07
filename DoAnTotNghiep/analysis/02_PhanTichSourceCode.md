# PHÂN TÍCH TOÀN BỘ SOURCE CODE DỰ ÁN ABC ENGLISH

**Phạm vi phân tích:** Toàn bộ mã nguồn tại `d:\Job\DNM\abc-english` (Backend Spring Boot, Frontend React, cấu hình Docker/Nginx/Proxy, script kiểm thử và di trú dữ liệu PostgreSQL).  
**Nguyên tắc:** Mọi số liệu, tên lớp, endpoint, cấu hình và trạng thái triển khai dưới đây được trích xuất trực tiếp từ mã nguồn và môi trường kiểm thử thực tế, không chỉnh sửa source code dự án.

---

## 1. Định danh và Mục đích Hệ thống

- **Tên hệ thống:** **ABC English** — Nền tảng học tiếng Anh trực tuyến tích hợp Trí tuệ nhân tạo (AI-Powered English Learning Platform).
- **Mục đích:** Xây dựng hệ sinh thái học tiếng Anh toàn diện theo khung tham chiếu châu Âu **CEFR (A1–C2)**, kết hợp học liệu có cấu trúc (Khóa học – Bài học – Từ vựng – Truyện tương tác), luyện tập 4 kỹ năng với AI chấm điểm tự động và nhận diện giọng nói (Groq LLM + Whisper), hệ thống lặp lại ngắt quãng (Spaced Repetition SM-2), sổ tay lỗi sai thông minh (Mistake Bank), thử thách hàng ngày và gamification.
- **Bài toán thực tế cần giải quyết:**
  1. Khắc phục mô hình học trực tuyến một chiều ("one-size-fits-all") bằng hồ sơ năng lực cá nhân (`UserLearningProfile`), kế hoạch học vi mô hàng ngày (`daily-plan`), ngân hàng lỗi sai (`UserMistake`) và ôn tập từ vựng ngắt quãng (`SavedWord`).
  2. Tự động hóa khâu chấm bài tự luận (Writing), dịch thuật (Translation) và phản xạ nói (Speaking STT + Rubric Evaluation) vốn tốn nhiều nhân lực giáo viên.
  3. Duy trì động lực học tập dài hạn thông qua chuỗi ngày học liên tiếp (Streak), điểm kinh nghiệm (XP), huy hiệu (Badges), bảng xếp hạng (Leaderboard) và hỗ trợ cộng đồng/cố vấn (Forum, Mentor, Chat 1-1).
  4. Tối ưu trải nghiệm đa nền tảng (Desktop Responsive + Mobile-First App Shell + PWA cài đặt ngoại tuyến).

---

## 2. Đối tượng sử dụng và Các tác nhân (Actors)

| Tác nhân | Vai trò kỹ thuật (`User.Role` / Hệ thống) | Phạm vi tương tác chính |
|---|---|---|
| **Khách (Guest)** | Chưa xác thực JWT | Xem trang giới thiệu, khóa học/từ vựng/diễn đàn công khai, BXH, đăng ký, đăng nhập, quên mật khẩu OTP |
| **Học viên (Student)** | `STUDENT` | Học khóa học/video/story, làm bài tập/thi, luyện 4 kỹ năng AI, ôn Flashcard SM-2, xem lộ trình cá nhân hóa & sổ lỗi sai, nhận chứng chỉ, hỏi đáp forum & chat mentor |
| **Giáo viên / Cố vấn (Teacher / Mentor)** | `TEACHER` | Toàn bộ quyền học tập + tạo/sửa khóa học, bài học, phụ đề, từ vựng bài học, bài tập/mini-test, sinh câu hỏi AI, xem bài nộp học viên, nhận phân công hướng dẫn (`MentorAssignment`) và nhắn tin 1-1 |
| **Quản trị viên (Admin)** | `ADMIN` | Toàn quyền hệ thống: xem thống kê tổng hợp, quản lý/khóa/đổi vai trò người dùng, phê duyệt khóa học/bài tập, gán mentor, reset dữ liệu demo (`/api/admin/reset/all`) |
| **Hệ thống AI (External Service)** | Groq Cloud API | LLM `qwen/qwen3.8-27b` (chat, sinh bài tập, chấm Writing/Speaking/Translation, kiểm tra ngữ pháp) và Whisper `whisper-large-v3-turbo` (chuyển giọng nói thành văn bản STT) |

---

## 3. Kiến trúc Phần mềm và Công nghệ thực tế

### 3.1. Kiến trúc tổng thể (3-Tier Web & PWA Architecture)

Hệ thống được thiết kế theo mô hình **Client–Server tách biệt (Decoupled SPA + Stateless REST API)**:
- **Tầng trình diễn (Frontend SPA + PWA):** React `18.2.0` (`react-router-dom` `6.22.0`, `axios` `1.6.7`, `@tanstack/react-query` `5.100.8`, `recharts` `3.8.1`, `lucide-react` `1.14.0`, `react-toastify` `11.1.0`), thiết kế CSS thuần với **Design Tokens** (`index.css`, `App.css`, `ThemeContext.js` hỗ trợ Dark/Light Mode), Service Worker (`public/sw.js`) và `manifest.json` hỗ trợ PWA. Giao diện di động có vỏ ứng dụng riêng (`MobileHeader`, `MobileDrawer`, `MobileBottomNav`) và hỗ trợ cử chỉ chạm vuốt (`FlashcardPage`).
- **Tầng giao tiếp & Bảo mật:** Giao thức HTTP/JSON qua REST API (`http://localhost:8085/api` ở môi trường dev thông qua `setupProxy.js`; hoặc Nginx reverse proxy `/api/` trong Docker). Xác thực phi trạng thái bằng **JWT (JSON Web Token)** chuẩn `io.jsonwebtoken:jjwt` `0.12.5` qua bộ lọc `JwtAuthenticationFilter` (`OncePerRequestFilter`) kết hợp BCrypt `PasswordEncoder` và RBAC (`@EnableMethodSecurity(prePostEnabled = true)`).
- **Tầng nghiệp vụ Backend:** Spring Boot `3.2.5` trên **Java 17** theo mô hình phân lớp chuẩn `Controller → Service → Repository → Entity`, tích hợp reactive `WebClient` (Spring WebFlux) để gọi Groq API bất đồng bộ/có timeout (30–60 giây) và `@Async` cho chấm thi hàng loạt (`TestAIGradingService`).
- **Tầng dữ liệu:** **PostgreSQL** (`abcenglish` tại cổng `5432`) làm CSDL chính ở runtime/production với **44 bảng (515 cột)**; **H2 in-memory** dùng riêng cho profile kiểm thử (`@Profile("test")`). Di trú cấu trúc tự động qua `DatabaseMigrationRunner` chạy `schema-migration.sql` khi khởi động, và nạp dữ liệu mở qua `DataInitializer` (`@Order(1)`) + `SeedDataImporter` (`@Order(2)` đọc `seed/seed-data.json`).

### 3.2. So sánh công nghệ trong tài liệu cũ với mã nguồn thực tế (Kiểm chứng)

| Thành phần | Tài liệu cũ (`DacTa_HeThong.md` / `application.properties`) | Trạng thái thực tế trong mã nguồn |
|---|---|---|
| CSDL | Tài liệu cũ ghi MySQL | **PostgreSQL** (`org.postgresql:postgresql`, `PostgreSQLDialect`); H2 dùng cho test |
| Giao diện | Tài liệu cũ ghi Material UI | **Custom CSS Design Tokens** + `lucide-react` + `recharts` + `react-toastify` (không dùng MUI) |
| Redis | Có dependency/cấu hình trong `application.properties` (`management.health.redis.enabled=false`) | **Chưa sử dụng** trong bất kỳ lớp Java nào (chỉ khai báo cấu hình tùy chọn) |
| WebSocket | Có `spring-boot-starter-websocket` trong `pom.xml` và `/ws/` trong `nginx.conf` | **Chưa triển khai** WebSocket/STOMP endpoint; Chat & Notification dùng **REST Polling** |
| Email (JavaMail) | Có `spring-boot-starter-mail` và `spring.mail.*` | **Chưa tích hợp gửi mail thật**; quên mật khẩu lưu OTP vào `password_reset_tokens` và trả về JSON cho mục đích demo |
| OAuth2 Social | Route `POST /api/auth/social/{provider}` | Trả về HTTP **501 Not Implemented** có kiểm soát |

---

## 4. Các Thuật toán và Cơ chế Xử lý Cốt lõi

1. **Thuật toán Lặp lại Ngắt quãng (Spaced Repetition System — SM-2 biến thể):**
   - Triển khai tại `VocabularyService.reviewWord()` và `FlashcardService.reviewCard()` trên thực thể `SavedWord` (`intervalDays`, `nextReviewDate`, `reviewCount`, `correctCount`, `learned`).
   - Công thức cập nhật khoảng cách ôn tập theo 4 mức tự đánh giá:
     - `AGAIN (0)`: đặt lại `intervalDays = 1`, `correctCount = 0`.
     - `HARD (1)`: `max(1, round(interval * 1.2))` (ở `FlashcardService`) hoặc giữ nguyên `max(1, interval)` (ở `VocabularyService`).
     - `GOOD (2)`: `interval * 2` (hoặc `3` ngày nếu mới).
     - `EASY (3)`: `round(interval * 2.5)` (hoặc `4` ngày nếu mới).
   - Điều kiện đánh dấu đã thuộc (`learned = true`): `reviewCount >= 3` với `rating >= 2` (`VocabularyService`), hoặc `correctCount >= 5 && intervalDays >= 21` (`FlashcardService`), hoặc `correctCount >= 3` (`SavedWordService`).
2. **Đánh giá trình độ & Ghi nhận Lỗi sai Tự động (`PlacementController`):**
   - Cung cấp 15 câu hỏi chuẩn hóa trải đều 5 cấp độ A1–C1 và 4 kỹ năng (Grammar, Vocabulary, Reading, Listening với `audioScript` phát qua Web Speech API).
   - Chấm điểm tỷ lệ đúng toàn bài (`>= 86% → C1`, `>= 70% → B2`, `>= 50% → B1`, `>= 30% → A2`, `< 30% → A1`), tính điểm ước lượng 4 kỹ năng (`listening`, `reading`, `writing`, `speaking`), cập nhật `User.level` và `UserLearningProfile`, đồng thời tự động ghi toàn bộ câu sai vào bảng `user_mistakes` kèm `errorTag` và `aiExplanation`.
3. **Kế hoạch học tập thích ứng & Sổ tay lỗi sai (`PersonalizationService`):**
   - Sinh 3 nhiệm vụ vi mô mỗi ngày (`task-srs` đếm thẻ đến hạn `nextReviewDate <= today`, `task-mistake` đếm lỗi chưa khắc phục, `task-core` theo `targetGoal` và `dailyTimeCommitment`).
   - Sinh bài tập "Rửa hận" (`generateMistakeQuiz`) từ danh sách `UserMistake` chưa giải quyết (`resolved = false`).
4. **Chấm điểm & Sinh bài tập AI với cơ chế Fallback an toàn (`AIService`, `AIGradingService`, `AIExerciseService`, `TestAIGradingService`):**
   - Gọi Groq API (`/openai/v1/chat/completions` với `qwen/qwen3.8-27b`, timeout 30–60s; hoặc `/openai/v1/audio/transcriptions` với `whisper-large-v3-turbo` tối đa 10MB).
   - Phân tích cấu trúc JSON trả về (loại bỏ markdown code fence nếu có). Nếu thiếu `GROQ_API_KEY` hoặc API lỗi/timeout, hệ thống chuyển sang **chấm điểm cục bộ (heuristic fallback)** dựa trên số từ, cấu trúc câu và điểm mặc định có kiểm soát, không gây treo hoặc sập HTTP 500.
5. **Chấm bài thi đa dạng câu hỏi & Quản lý Phiên thi (`TestManagementService`, `TestFlowService`):**
   - Hỗ trợ 10 loại câu hỏi (`MULTIPLE_CHOICE`, `FILL_BLANK`, `MATCHING`, `DRAG_DROP`, `ESSAY`, `TRANSLATION`, `PRONUNCIATION`, `LISTENING_CONTENT`, `READING_PASSAGE`, `SPEAKING_PROMPT`).
   - Quản lý vòng đời `TestSession` (`IN_PROGRESS → SUBMITTED / TIMED_OUT`), tính thời gian còn lại theo máy chủ, hỗ trợ Auto-save (`answersJson`) và Resume.
6. **Phân tích Học tập & Cấp Chứng chỉ (`AnalyticsService`, `CertificateService`):**
   - Tổng hợp điểm trung bình theo kỹ năng từ `ExerciseSubmission` và `QuizResult`, chuỗi 14 ngày gần nhất, phát hiện kỹ năng yếu (`< 6.5`) và mạnh (`>= 8.0`).
   - Điều kiện cấp chứng chỉ: hoàn thành 100% bài học trong khóa (`MIN_COMPLETION_RATIO = 1.0`), sinh mã định danh duy nhất `certificate_code`.

---

## 5. Kiến trúc Triển khai

1. **Môi trường phát triển cục bộ:**
   - PowerShell automation script `run.ps1` (khởi chạy Backend trên cổng `8085`, Frontend CRA dev server trên cổng `3001`, tự động tạo `.env`, dừng tiến trình và kiểm tra trạng thái cổng).
   - `frontend/src/setupProxy.js` chuyển tiếp toàn bộ yêu cầu `/api/*` từ cổng `3001` sang `http://localhost:8085`.
2. **Môi trường Container hóa (`docker-compose.yml`):**
   - Multi-stage build cho Backend (`eclipse-temurin:17-jdk` → `eclipse-temurin:17-jre`, cổng `8080`) và Frontend (`node:18-alpine` → `nginx:alpine`, cổng `80` ánh xạ ra `3000:80`).
   - Nginx (`frontend/nginx.conf`) phục vụ SPA (`try_files $uri $uri/ /index.html`) và reverse proxy `/api/` (timeout 300s).

---

## 6. Đánh giá Điểm nổi bật, Hạn chế và Rủi ro Kỹ thuật

### 6.1. Điểm nổi bật
- Bao phủ nghiệp vụ đầy đủ cho một nền tảng EdTech ngoại ngữ (44 bảng dữ liệu, 41 Controller, 270 API endpoints, 35+ trang giao diện React).
- Kho học liệu thực tế phong phú được chuẩn hóa từ các nguồn dữ liệu mở (`SeedDataImporter`): **11.085 từ vựng** (79% có nghĩa tiếng Việt chuẩn), **11 khóa học**, **113 bài học**, **27 bộ bài tập** với **1.079 câu hỏi**.
- Tích hợp AI thực chất cả văn bản (LLM) lẫn giọng nói (Whisper STT) kèm cơ chế fallback đảm bảo tính sẵn sàng.
- Hỗ trợ Mobile-First + PWA + Dark/Light Mode + Command Palette (`Ctrl+K`) và có bộ kiểm thử tự động thực thi thành công (**172/172 test Backend** trên H2 và **34/34 test Frontend** trên Jest).

### 6.2. Hạn chế và Rủi ro Kỹ thuật cần lưu ý
1. **Bảo mật một số endpoint công khai:** `ApplicationConfig` cho phép truy cập công khai `/api/personalization/**`, `/api/flashcards/**`, `/api/placement/**`, `/api/ai/**`, `/api/agent/**`; trong đó `PersonalizationController` và `FlashcardController` fallback về `userId = 1L` nếu không có JWT, dễ gây rò rỉ hoặc ghi đè dữ liệu người dùng #1 trên môi trường production nếu không siết lại.
2. **Phân quyền chưa đồng nhất ở nhóm quản lý nội dung:** `CourseManagementController` và `LessonManagementController` chưa gắn `@PreAuthorize("hasAnyRole('TEACHER','ADMIN')")` ở cấp Controller như `AdminController`/`TeacherController`.
3. **Chưa kích hoạt các thành phần thời gian thực và gửi thư:** WebSocket/Redis/JavaMail mới chỉ dừng ở mức khai báo dependency/cấu hình, OTP đặt lại mật khẩu đang trả trực tiếp trong response JSON để phục vụ demo.
4. **Hiệu năng truy vấn danh mục từ vựng:** Một số phương thức trong `VocabularyService` (`filterVocabulary`, `getCategoryList`, `searchVocabulary`) dùng `vocabRepository.findAll()` rồi lọc trên RAM — khi bảng `vocabulary_words` có hơn 11.000 dòng sẽ làm tăng độ trễ và tiêu tốn bộ nhớ so với truy vấn SQL/Specification có phân trang.
5. **Tính nhất quán dữ liệu giữa hai module trùng lặp:** Hệ thống tồn tại song song `RecommendationService` (dữ liệu tĩnh mẫu) và `PersonalizationService` (dữ liệu động từ DB); cũng như tồn tại cả `ExerciseController` (`/api/exercises/v2`) và `EnhancedExerciseController` (`/api/exercises`), `TestController` và `TestManagementController` và `TestFlowController`.
