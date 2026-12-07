# CHƯƠNG 4. XÂY DỰNG, TRIỂN KHAI VÀ KIỂM THỬ HỆ THỐNG

Chương 4 trình bày quá trình hiện thực hóa thiết kế thành mã nguồn hoàn chỉnh, bao gồm cấu trúc tổ chức dự án, kiến trúc triển khai và cấu hình môi trường, chi tiết triển khai kỹ thuật các phân hệ trọng tâm, hình ảnh giao diện thực tế vận hành trên máy tính và thiết bị di động, cùng kết quả chạy bộ kiểm thử tự động thực nghiệm ở cả Backend và Frontend.

## 4.1. Môi trường phát triển, cấu trúc mã nguồn và kiến trúc triển khai

### 4.1.1. Môi trường phát triển và cấu trúc mã nguồn

Toàn bộ dự án ABC English được tổ chức theo mô hình kho mã nguồn đơn (*Monorepo*) tách biệt rõ ràng giữa máy chủ API (`backend/`), ứng dụng giao diện (`frontend/`), tài liệu đặc tả (`docs/`) và kịch bản khởi chạy/kiểm chứng cục bộ (`run.ps1`, `verify_db.py`). Bảng 4. 1 thống kê cấu trúc các thư mục và thành phần cốt lõi trong mã nguồn.

| Đường dẫn thư mục / Tệp | Vai trò kỹ thuật và quy mô thực tế |
| :--- | :--- |
| `backend/pom.xml` | Khai báo phụ thuộc Maven: Java 17, Spring Boot 3.2.5, PostgreSQL, JJWT 0.12.5, WebFlux, Security, Lombok, H2 |
| `backend/src/main/java/com/abcenglish/controller/` | **41 lớp Controller** cung cấp **270 API endpoint** RESTful theo từng miền nghiệp vụ |
| `backend/src/main/java/com/abcenglish/service/` | **39 lớp Service** xử lý nghiệp vụ cốt lõi, SM-2, AI Prompting/Grading, TestSession, Analytics |
| `backend/src/main/java/com/abcenglish/entity/` | **44 lớp Entity JPA** ánh xạ tới 44 bảng và 515 cột trên PostgreSQL |
| `backend/src/main/java/com/abcenglish/repository/` | Các giao diện `JpaRepository` thực thi truy vấn dữ liệu quan hệ |
| `backend/src/main/java/com/abcenglish/security/` & `config/` | `ApplicationConfig`, `AppConfig`, `JwtService`, `JwtAuthenticationFilter`, `DataInitializer`, `SeedDataImporter` |
| `backend/src/main/resources/` | `application.properties`, `schema-migration.sql`, `V1__add_test_session_columns.sql`, dữ liệu seed từ vựng & khóa học |
| `backend/src/test/` | Bộ **172 ca kiểm thử** đơn vị và tích hợp chạy trên H2 in-memory (`@Profile("test")`) |
| `frontend/package.json` | Khai báo React 18.2.0, React Router DOM 6.22.0, Axios 1.6.7, TanStack React Query 5.100.8, Recharts 3.8.1, Lucide React |
| `frontend/src/api/` | `api.js` (534 dòng) và `aiExerciseApi.js` cấu hình Axios interceptor & 20+ nhóm hàm giao tiếp Backend |
| `frontend/src/context/` | `AuthContext.js` (quản lý JWT/User trong `localStorage`) và `ThemeContext.js` (Dark/Light Mode) |
| `frontend/src/components/` & `components/mobile/` | `Layout.jsx`, `BottomTabBar.jsx`, `MobileDrawer.jsx`, `GlobalSearchModal.jsx`, `FloatingAssistant.jsx` |
| `frontend/src/pages/` | Các trang chức năng từ Landing, Login, Dashboard, Adaptive Hub, Vocabulary, Flashcards, Tests, AI Exercises đến Admin/Teacher |
| `frontend/src/styles/` & `index.css`, `App.css` | Hệ thống Design Tokens và tệp `mobile-polish.css` tối ưu bố cục di động |
| `frontend/public/` | `manifest.json` và `sw.js` hỗ trợ cấu hình Progressive Web App (PWA) |
| `docker-compose.yml`, `backend/Dockerfile`, `frontend/Dockerfile` | Cấu hình đóng gói container PostgreSQL 15, Spring Boot JRE 17 và Nginx Alpine |

<p align="center"><em>Bảng 4. 1: Danh mục cấu trúc thư mục mã nguồn chính của hệ thống ABC English</em></p>

### 4.1.2. Kiến trúc triển khai và cấu hình biến môi trường

Hệ thống hỗ trợ hai phương thức vận hành linh hoạt: chạy trực tiếp trên máy chủ cục bộ (Backend cổng `8085`, Frontend proxy phát triển cổng `3001`, PostgreSQL cổng `5432`) hoặc triển khai đóng gói qua **Docker Compose** (Hình 4. 1). Khi chạy qua Docker, container `frontend` sử dụng **Nginx** phục vụ tệp build tĩnh của React tại cổng `80`, hỗ trợ chuyển tiếp mọi đường dẫn SPA về `index.html` (`try_files $uri /index.html`) và định tuyến ngược các yêu cầu `/api/**` tới container `backend:8085`, đồng thời kết nối container `postgres:15-alpine` qua mạng nội bộ riêng.

![Kiến trúc triển khai Docker Compose và Nginx](../diagrams/16_deployment_architecture.svg)
<p align="center"><em>Hình 4. 1: Kiến trúc triển khai Docker Compose và Reverse Proxy Nginx</em></p>

Cấu hình hệ thống tách biệt nghiêm ngặt tham số nhạy cảm khỏi mã nguồn thông qua cơ chế nạp biến môi trường (`dotenv-java` và biến môi trường hệ điều hành) cùng phân tách rõ ràng Profile sản xuất/phát triển (`application.properties`) và Profile kiểm thử (`src/test/resources/application.properties`), được minh họa tại Hình 4. 2.

![Cấu trúc cấu hình môi trường và phân tách Profile](../diagrams/17_cau_hinh_moi_truong.svg)
<p align="center"><em>Hình 4. 2: Cấu trúc cấu hình biến môi trường và phân tách Profile vận hành – kiểm thử</em></p>

Trên cơ sở dữ liệu PostgreSQL vận hành thực tế khi chụp giao diện và kiểm chứng hệ thống (`verify_db.py`), dữ liệu đã được nạp đầy đủ gồm: **11.085 từ vựng** (phân bố A1: 1.100; A2: 1.739; B1: 2.891; B2: 3.240; C1: 1.158; C2: 957; trong đó 8.734 từ chiếm ~79% có nghĩa tiếng Việt chuẩn hóa), **11 khóa học**, **113 bài học**, **290 từ vựng liên kết bài học**, **27 bài tập** với **1.079 câu hỏi**, **4 bài thi**, **16 phiên thi và kết quả thi**, **10 thử thách hàng ngày**, **11 tài khoản người dùng** (8 Student, 2 Teacher, 1 Admin) và **20 từ đã lưu mẫu**.

## 4.2. Triển khai các phân hệ chức năng chính

### 4.2.1. Phân hệ Xác thực, Phân quyền JWT và Khôi phục mật khẩu OTP

- **Mục đích:** Bảo vệ định danh người dùng trên kiến trúc API phi trạng thái, tách quyền rạch ròi giữa `STUDENT`, `TEACHER` và `ADMIN`, và cung cấp luồng khôi phục mật khẩu qua OTP.
- **Thành phần triển khai:** Backend gồm `AuthController` (9 endpoint tại `/api/auth/**`), `AuthService`, `JwtService`, `JwtAuthenticationFilter` và `ApplicationConfig`; Frontend gồm `LoginPage`, `RegisterPage`, `ForgotPasswordPage`, `AuthContext.js`, `PrivateRoute` trong `App.js` và Axios Request/Response Interceptor trong `api.js`.
- **Luồng xử lý & Kiểm tra hợp lệ:** Khi nhận yêu cầu đăng nhập, `AuthService` xác thực bằng `AuthenticationManager` đối chiếu mật khẩu băm BCrypt, sinh chuỗi JWT bằng khóa HMAC-SHA256 thời hạn `86.400.000 ms` (24 giờ). Với luồng quên mật khẩu, hệ thống đếm số lượng bản ghi `PasswordResetToken` trong vòng 1 giờ qua cho email đích; nếu dưới 5 yêu cầu thì tạo mã OTP 6 chữ số có hạn 15 phút lưu vào bảng `password_reset_tokens`.
- **Xử lý ngoại lệ & Lưu ý hiện trạng:** Mọi token hết hạn hoặc sai chữ ký bị `JwtAuthenticationFilter` bỏ qua nạp xác thực, dẫn đến HTTP 401 tại các endpoint bảo vệ. Chức năng `forgot-password` hiện trả OTP trực tiếp trong JSON phục vụ demo do chưa cấu hình SMTP thực tế; endpoint `/api/auth/social/{provider}` hiện trả HTTP `501 Not Implemented`.

### 4.2.2. Phân hệ Trung tâm Cá nhân hóa AI, Lộ trình học tập và Kiểm tra đầu vào

- **Mục đích:** Chuyển dịch từ mô hình học đồng loạt sang lộ trình thích ứng cá nhân dựa trên mục tiêu CEFR, thời lượng cam kết, thẻ từ vựng đến hạn và Sổ tay lỗi sai (`UserMistake`).
- **Thành phần triển khai:** Backend gồm `PersonalizationController` (`/api/personalization/**`), `PersonalizationService`, `PlacementController` (`/api/placement/**`), `LearningPathController`, `RecommendationController`; Frontend gồm `RecommendationsPage` (AI Adaptive Hub), `LearningPathPage` và `PlacementTestPage`.
- **Luồng xử lý:** `PersonalizationService.getDailyPlan(userId)` đọc hồ sơ `UserLearningProfile` (tự tạo bản ghi mặc định hướng mục tiêu C2, 20 phút/ngày nếu chưa có), truy vấn số thẻ `SavedWord` đến hạn hôm nay và số lỗi sai chưa giải quyết (`resolved = false`) trong `UserMistake` để sinh động danh sách 3 nhiệm vụ vi mô kèm thời lượng dự kiến (5–7 phút, 10 phút, 20 phút) và lời khuyên AI tương ứng. Với `PlacementController`, bộ 15 câu hỏi trải dài từ A1 đến C1 (bao gồm cả câu hỏi nghe kèm kịch bản audio) được chấm ngay sau khi nộp để gán bậc CEFR tương xứng.
- **Kiểm tra hợp lệ & Ngoại lệ:** Nếu `PersonalizationController` được gọi khi chưa đăng nhập (do `permitAll()` trong `ApplicationConfig`), tầng Service tự fallback sang `userId = 1L` để tránh lỗi null trên giao diện trình diễn. Ngoài ra, `RecommendationService` cũ vẫn được giữ song song nhưng trả dữ liệu thống kê mẫu nhằm bảo toàn tương thích ngược.

### 4.2.3. Phân hệ Từ vựng CEFR 11.085 từ và Flashcard lặp lại ngắt quãng SM-2

- **Mục đích:** Cung cấp kho từ vựng đồ sộ phân cấp A1–C2 kèm cơ chế lưu sổ từ cá nhân và lập lịch ôn tập khoa học giúp tối ưu hóa trí nhớ dài hạn.
- **Thành phần triển khai:** Backend gồm `VocabularyController`, `VocabularyService`, `SavedWordController` (`/api/saved-words/**`), `FlashcardController` (`/api/flashcards/**`), `SavedWordService`, `FlashcardService`; Frontend gồm `VocabularyPage`, `FlashcardsPage` và `FlashcardMobilePage`.
- **Cài đặt thuật toán lặp lại ngắt quãng trong mã nguồn:** Trong `FlashcardService.reviewCard(userId, vocabularyId, rating)`, khi người học đánh giá thẻ theo một trong 4 mức (`again`, `hard`, `good`, `easy`), `intervalDays` được cập nhật tương ứng thành `1` (đồng thời reset `correctCount = 0`), `Math.round(currentInterval * 1.2)`, `currentInterval * 2` hoặc `Math.round(currentInterval * 2.5)`, rồi tính `nextReviewDate = LocalDate.now().plusDays(newInterval)`. Khi `correctCount >= 5` và `newInterval >= 21`, từ được đánh dấu `learned = true`. Song song đó, `SavedWordService.markAsReviewed` cung cấp luồng đánh dấu đơn giản theo cờ `correct` và ngưỡng `LEARNED_THRESHOLD`. Chi tiết đoạn mã thực tế được trích dẫn tại Phụ lục D.
- **Kiểm tra hợp lệ & Ngoại lệ:** Kiểm tra trùng `(userId, vocabularyId)` trước khi chèn vào `saved_words`; nếu chưa có thẻ đến hạn trong ngày, API trả danh sách rỗng để giao diện hiển thị trạng thái hoàn thành mục tiêu và gợi ý chế độ luyện tập tự do.

### 4.2.4. Phân hệ Quản lý Khóa học, Bài học đa phương tiện và Story Mode

- **Mục đích:** Tổ chức nội dung giảng dạy có cấu trúc theo cấp độ từ A1 đến C2, kết hợp đọc hiểu, video kèm phụ đề song ngữ, từ vựng chuyên bài và học qua câu chuyện phân đoạn tương tác.
- **Thành phần triển khai:** Backend gồm `CourseController`, `LessonController`, `LessonFlowController`, `StoryController`, `CertificateController`; Frontend gồm `CoursesPage`, `CourseDetailPage`, `LessonFlowPage`, `StoryModePage`, `StoryPlayerPage` và `CertificatesPage`.
- **Luồng xử lý:** Mỗi khóa học (`courses`) chứa nhiều bài học (`lessons`) sắp xếp theo thứ tự; mỗi bài học liên kết tới nội dung lý thuyết (`lesson_contents`), phụ đề theo mốc thời gian (`video_subtitles`), từ vựng bài học (`lesson_vocabulary`) và cấu hình điều kiện hoàn thành (`lesson_completion_settings`). Trong **Story Mode**, các bước `story_steps` nối với `stories` bằng khóa ngoại vật lý, buộc người học đọc đoạn văn và chọn đáp án đúng trong 3 phương án trước khi mở bước tiếp theo, lưu vết vào `user_story_progress`.
- **Xử lý ngoại lệ:** Khi học viên yêu cầu cấp chứng chỉ (`POST /api/certificate/{courseId}/generate`), `CertificateService` kiểm tra điều kiện hoàn thành các bài học và điểm đạt ngưỡng; nếu chưa đủ điều kiện sẽ từ chối cấp chứng chỉ kèm tỷ lệ còn thiếu.

### 4.2.5. Phân hệ Thi trực tuyến `TestSession` và Chấm điểm AI (`TestAIGradingService`, `SpeechService`)

- **Mục đích:** Cung cấp môi trường thi mô phỏng thực tế 4 kỹ năng với bộ đếm thời gian, lưu nháp chống mất bài và chấm điểm tự luận/nói hoàn toàn tự động bằng Groq AI.
- **Thành phần triển khai:** Backend gồm `TestFlowController`, `TestSessionController`, `TestAIGradingService`, `AIGradingService`, `SpeechService`; Frontend gồm `TestsPage`, `TestDetailPage`, `WritingPracticePage`, `SpeakingPracticePage`, `ListeningPracticePage`.
- **Luồng xử lý:** Khi bắt đầu bài thi, `TestFlowService` tạo bản ghi `TestSession` (`status = IN_PROGRESS`, `startedAt`, `expiredAt`), theo dõi `remainingSeconds` và lưu bản nháp từng câu trả lời (`test_answers.draft = true`, đồng thời cập nhật `answersJson`). Khi học viên nộp bài hoặc hết giờ (`autoSubmitted = true`), phần trắc nghiệm được chấm bằng so khớp chuỗi chuẩn hóa; phần Writing/Speaking được chuyển sang `TestAIGradingService` gọi Groq Chat Completions (`qwen/qwen3.8-27b`). Với bài nói tải lên file ghi âm (`multipart/form-data`), `SpeechService` gửi âm thanh tới Groq Whisper (`/audio/transcriptions`) trước khi chấm nội dung.
- **Xử lý ngoại lệ & Giới hạn:** Tệp âm thanh vượt quá **10 MB** bị chặn ngay tại tầng Spring Multipart; nếu kết nối Groq gặp lỗi HTTP 4xx/5xx, timeout hoặc chưa cấu hình `GROQ_API_KEY`, lớp Service bắt ngoại lệ `WebClientResponseException`/`Exception` và kích hoạt hàm chấm heuristic cục bộ để phiên thi vẫn hoàn tất và trả kết quả hợp lệ cho người học.

### 4.2.6. Phân hệ Sinh bài tập động AI và Trợ lý AI Agent

- **Mục đích:** Tạo nguồn bài luyện tập phong phú không giới hạn theo kỹ năng/chủ đề/trình độ và cung cấp trợ lý hỏi đáp ngữ pháp 24/7.
- **Thành phần triển khai:** Backend gồm `AIExerciseController` (`/api/ai-exercises/**`), `AIExerciseService`, `AIExerciseConfig`, `AgentController` (`/api/agent/**`), `AIController`, `AIService`; Frontend gồm `AIExercisesPage`, `AgentPage`, `FloatingAssistant.jsx` và `aiExerciseApi.js`.
- **Luồng xử lý:** Tại phân hệ AI Exercise, người học chọn 3 tham số đầu vào (`skill`, `topic`, `level`), `AIExerciseService` sinh prompt có cấu trúc JSON, gửi qua `WebClient` tới Groq và lọc sạch phần văn bản thừa (`<think>`, markdown fences) trước khi deserialize thành danh sách câu hỏi gửi về giao diện. Mọi cuộc trò chuyện với trợ lý AI Agent được lưu theo `userId` vào bảng `ai_chat_history`.

### 4.2.7. Phân hệ Thử thách hàng ngày, Gamification và Diễn đàn cộng đồng

- **Mục đích:** Kích thích tính kiên trì học tập thông qua cơ chế phần thưởng XP, chuỗi học liên tiếp, huy hiệu, bảng xếp hạng và tương tác cộng đồng hỏi đáp.
- **Thành phần triển khai:** Backend gồm `DailyChallengeController` (`/api/daily/**`), `DailyChallengeService`, `GamificationController`, `RankingController`, `LeaderboardService`, `ForumController` (`/api/forum/**`), `ForumService`; Frontend gồm `DailyChallengePage`, `GamificationPage`, `LeaderboardPage`, `ForumPage`.
- **Luồng xử lý:** Mỗi ngày khi học viên mở `/daily-challenge`, `DailyChallengeService` lấy hoặc tự động sinh thử thách tổng hợp 4 phần (Reading, Listening, Vocabulary, Writing) phù hợp trình độ `User.level`. Hoàn thành thử thách cộng `xpReward` và cập nhật bảng `user_challenges`. Trên Diễn đàn, học viên có thể đăng câu hỏi kèm thẻ tag, bình luận, upvote (chống trùng lặp qua bảng `forum_upvotes`), đánh dấu câu trả lời được chấp nhận (`acceptAnswer`) và sử dụng công cụ AI kiểm tra ngữ pháp bài viết (`POST /api/forum/ai/check-grammar`).

### 4.2.8. Phân hệ Giáo viên, Cố vấn và Quản trị viên

- **Mục đích:** Trao quyền biên soạn học liệu, theo dõi học viên cho giảng viên và cung cấp công cụ giám sát, quản trị tài khoản toàn hệ thống cho quản trị viên.
- **Thành phần triển khai:** Backend gồm `TeacherContentController`, `CourseManagementController`, `LessonManagementController`, `MentorController`, `ChatController`, `AdminController`, `ResetController`; Frontend gồm `TeacherDashboardPage`, `MentorPage`, `ChatPage`, `AdminDashboardPage`.
- **Kiểm tra quyền & Xử lý dữ liệu:** `AdminController` chặn toàn bộ các vai trò khác bằng `@PreAuthorize("hasRole('ADMIN')")` và cung cấp thống kê phân bố người dùng theo Role (`STUDENT`, `TEACHER`, `ADMIN`), theo cấp độ (`A1`–`C2`), quản lý khóa/mở tài khoản và phân trang danh sách người dùng. Giảng viên quản trị nội dung bài học, phụ đề và mini-test thông qua bộ DTO chuẩn trong `LessonManagementDTO`.

### 4.2.9. Tối ưu hóa giao diện Mobile-First và Chế độ Sáng/Tối

- **Mục đích:** Đảm bảo người học sử dụng thuận tiện bằng một tay trên màn hình điện thoại (360–430 px chiều ngang) mà không gặp hiện tượng chữ nhỏ, tràn lề ngang hoặc thanh bên chiếm diện tích.
- **Thành phần triển khai:** CSS Design Tokens trong `index.css`, quy tắc responsive chuyên biệt trong `mobile-polish.css`, các component `BottomTabBar.jsx`, `MobileDrawer.jsx`, trang chuyên dụng `FlashcardMobilePage.jsx`, `GlobalSearchModal.jsx`, cùng `manifest.json` và `sw.js`.
- **Cơ chế thích ứng:** Ở độ rộng màn hình `<= 768 px`, thanh Sidebar cố định bên trái tự động ẩn đi; thay vào đó hệ thống hiển thị thanh tiêu đề di động gọn nhẹ (menu hamburger mở `MobileDrawer`, logo, huy hiệu Streak/XP, tìm kiếm, chuyển đổi Sáng/Tối, avatar) và thanh điều hướng đáy cố định 5 mục (`Trang chủ`, `Lộ trình AI`, `Khóa học`, `Thử thách`, `Menu`), tạo không gian hiển thị thẻ nhiệm vụ và nút hành động rộng rãi, dễ chạm.

## 4.3. Giao diện thực tế của hệ thống trên Desktop và Mobile

Toàn bộ các hình ảnh dưới đây được chụp trực tiếp từ hệ thống đang chạy thực tế (`http://localhost:3001` kết nối Backend `:8085` và PostgreSQL `:5432`) bằng trình duyệt Chrome ở hai kích thước chuẩn: Desktop (`1440x900 px`) và Mobile (`390x844 px`).

![Giao diện Trang chủ giới thiệu trên máy tính](../screenshots/01_landing_desktop.png)
<p align="center"><em>Hình 4. 3: Giao diện Trang chủ giới thiệu (Landing Page) trên máy tính (1440×900)</em></p>

![Giao diện Đăng nhập và Bảng điều khiển Học viên](../screenshots/03_dashboard_desktop.png)
<p align="center"><em>Hình 4. 4: Giao diện Bảng điều khiển Học viên (Dashboard) hiển thị thống kê 7 ngày và lộ trình thích ứng</em></p>

![Giao diện Trung tâm Cá nhân hóa AI Adaptive Hub](../screenshots/07_recommendations_desktop.png)
<p align="center"><em>Hình 4. 5: Giao diện Trung tâm Cá nhân hóa AI (AI Adaptive Hub) với 3 nhiệm vụ vi mô và Sổ tay lỗi sai</em></p>

![Giao diện Kho từ vựng CEFR trên máy tính](../screenshots/05_vocabulary_desktop.png)
<p align="center"><em>Hình 4. 6: Giao diện Kho từ vựng chuẩn CEFR kèm phiên âm IPA, nghĩa tiếng Việt và lưu thẻ cá nhân</em></p>

![Giao diện Đánh giá năng lực đầu vào trên máy tính](../screenshots/08_placement_desktop.png)
<p align="center"><em>Hình 4. 7: Giao diện Kiểm tra đánh giá trình độ đầu vào (Placement Test)</em></p>

![Giao diện Thống kê Tiến độ học tập trên máy tính](../screenshots/11_analytics_desktop.png)
<p align="center"><em>Hình 4. 8: Giao diện Thống kê Tiến độ và biểu đồ phân tích năng lực học viên</em></p>

![Giao diện Bảng điều khiển Quản trị viên Admin Dashboard](../screenshots/14_admin_desktop.png)
<p align="center"><em>Hình 4. 9: Giao diện Bảng điều khiển Quản trị viên (Admin Dashboard) hiển thị số liệu thực từ PostgreSQL</em></p>

Đối với thiết bị di động (`390x844 px`), Hình 4. 10 minh họa giao diện sau khi tối ưu hóa Mobile-First tại trang Dashboard, Trung tâm Cá nhân hóa AI, Flashcards SM-2 và Kiểm tra đầu vào: các thẻ thống kê xếp dọc gọn gàng, thanh Bottom Tab Bar cố định dưới đáy giúp chuyển trang tức thì, nút `Bắt đầu ngay` chiếm toàn chiều ngang dễ thao tác và hoàn toàn không xảy ra tràn ngang.

| Trang Dashboard (Mobile) | Trang Cá nhân hóa AI (Mobile) | Trang Flashcards SM-2 (Mobile) | Trang Placement Test (Mobile) |
| :---: | :---: | :---: | :---: |
| ![Dashboard Mobile](../screenshots/15_dashboard_mobile.png) | ![AI Hub Mobile](../screenshots/16_recommendations_mobile.png) | ![Flashcards Mobile](../screenshots/17_flashcards_mobile.png) | ![Placement Mobile](../screenshots/18_placement_mobile.png) |

<p align="center"><em>Hình 4. 10: Giao diện tối ưu cho thiết bị di động (390×844) trên các phân hệ trọng tâm</em></p>

*(Ghi chú: Các màn hình bổ trợ khác đã chụp và lưu trữ đầy đủ trong thư mục `DoAnTotNghiep/screenshots/` gồm Đăng nhập `02`, Khóa học `04`, Flashcards Desktop `06`, AI Exercises `09`, AI Agent `10`, Diễn đàn `12` và Gamification `13`.)*

## 4.4. Kiểm thử và đánh giá hệ thống

### 4.4.1. Mục tiêu, phạm vi, phương pháp và môi trường kiểm thử

Hoạt động kiểm thử nhằm xác minh tính đúng đắn của logic nghiệp vụ (đặc biệt là xác thực JWT, phân quyền RBAC, thuật toán SM-2, CRUD khóa học/bài tập/diễn đàn), khả năng xử lý ngoại lệ an toàn và tính nhất quán của giao diện người dùng. Hệ thống kết hợp ba phương pháp kiểm thử:
- **Kiểm thử đơn vị và tích hợp Backend (White-box & API Integration Testing):** Sử dụng JUnit 5, Mockito và Spring MockMvc trên profile `@Profile("test")` với cơ sở dữ liệu H2 trong bộ nhớ (để đảm bảo tính lặp lại và không làm biến đổi dữ liệu PostgreSQL thật).
- **Kiểm thử thành phần Frontend (Component & Interaction Testing):** Sử dụng Jest và React Testing Library (`npm test -- --watchAll=false`, chế độ `CI=true`) nhằm kiểm tra render UI, form validation, tương tác gọi API giả lập (mock) và xử lý thông báo lỗi trên các màn hình chính.
- **Kiểm thử chấp nhận đầu cuối trên môi trường thật (Live End-to-End Verification):** Khởi chạy đầy đủ PostgreSQL + Spring Boot `:8085` + React `:3001`, kiểm chứng đồng bộ số liệu với `verify_db.py` và chụp xác minh 18 màn hình Desktop/Mobile bằng trình duyệt Chrome thực.

### 4.4.2. Kết quả chạy bộ kiểm thử tự động Backend và Frontend

Kết quả thực thi trực tiếp bộ kiểm thử tự động trên mã nguồn hiện tại được ghi nhận chi tiết tại Bảng 4. 2. Toàn bộ **172 test case ở Backend** và **34 test case ở Frontend** (tổng cộng **206 ca kiểm thử tự động**) đều vượt qua với **0 lỗi và 0 trường hợp bị bỏ qua**.

| Thành phần | Lớp kiểm thử / Bộ kiểm thử (Test Suite) | Số test chạy | Thành công (Pass) | Thất bại / Bỏ qua | Thời gian (s) |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Backend** (`mvn test` — Profile `test`, H2) | `ForumServiceTest` | 24 | 24 | 0 / 0 | 0,209 |
| **Backend** | `ForumControllerIntegrationTest` | 19 | 19 | 0 / 0 | 1,148 |
| **Backend** | `JwtServiceTest` | 17 | 17 | 0 / 0 | 0,033 |
| **Backend** | `SecurityAuthorizationTest` | 13 | 13 | 0 / 0 | 0,514 |
| **Backend** | `LeaderboardServiceTest` | 13 | 13 | 0 / 0 | 0,036 |
| **Backend** | `LessonServiceTest` | 13 | 13 | 0 / 0 | 0,042 |
| **Backend** | `SavedWordServiceTest` | 13 | 13 | 0 / 0 | 0,032 |
| **Backend** | `AuthControllerIntegrationTest` | 12 | 12 | 0 / 0 | — |
| **Backend** | `CourseControllerIntegrationTest` | 11 | 11 | 0 / 0 | — |
| **Backend** | `DashboardServiceTest` | 10 | 10 | 0 / 0 | 0,167 |
| **Backend** | `EnhancedExerciseServiceTest` | 10 | 10 | 0 / 0 | 0,500 |
| **Backend** | `AuthServiceTest` | 9 | 9 | 0 / 0 | 1,286 |
| **Backend** | `CourseServiceTest` | 8 | 8 | 0 / 0 | 0,229 |
| **Tổng Backend** | **13 Test Classes (Surefire BUILD SUCCESS)** | **172** | **172** | **0 / 0** | **21,940** |
| **Frontend** (`CI=true npm test`) | `RegisterPage.test.js` | 10 | 10 | 0 / 0 | — |
| **Frontend** | `LoginPage.test.js` | 9 | 9 | 0 / 0 | — |
| **Frontend** | `CoursesPage.test.js` | 8 | 8 | 0 / 0 | — |
| **Frontend** | `VocabularyPage.test.js` | 7 | 7 | 0 / 0 | — |
| **Tổng Frontend** | **4 Test Suites (Jest)** | **34** | **34** | **0 / 0** | **3,738** |
| **Tổng cộng hệ thống** | **17 Bộ kiểm thử tự động** | **206** | **206** | **0 / 0** | **25,678** |

<p align="center"><em>Bảng 4. 2: Tổng hợp kết quả thực thi bộ kiểm thử tự động Backend (mvn test) và Frontend (npm test)</em></p>

### 4.4.3. Bảng tổng hợp Test Case kiểm thử chức năng, API, phân quyền và ngoại lệ

Bảng 4. 3 tổng hợp 24 kịch bản kiểm thử trọng tâm đại diện cho cả luồng thành công, luồng kiểm tra ràng buộc và luồng xử lý ngoại lệ thực tế trên hệ thống.

| Mã TC | Phân hệ | Kịch bản kiểm thử & Dữ liệu / Điều kiện đầu vào | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
| :---: | :--- | :--- | :--- | :--- | :---: |
| TC-01 | Xác thực | Đăng ký tài khoản hợp lệ qua `POST /api/auth/register` | Tạo user role `STUDENT`, mật khẩu mã hóa BCrypt, trả token JWT | Đạt trong `AuthServiceTest` & `AuthControllerIntegrationTest` | Pass |
| TC-02 | Xác thực | Đăng ký trùng `username` hoặc `email` đã tồn tại | Từ chối tạo tài khoản, trả mã lỗi HTTP 400 kèm thông báo | Từ chối đúng chuẩn | Pass |
| TC-03 | Xác thực | Đăng nhập đúng thông tin qua `POST /api/auth/login` | Trả HTTP 200 cùng `token`, `userId`, `role`, `level` | Trả đúng payload chuẩn | Pass |
| TC-04 | Xác thực | Đăng nhập sai mật khẩu | Từ chối đăng nhập, không cấp token (HTTP 401) | Chặn đúng yêu cầu | Pass |
| TC-05 | JWT | Giải mã token, kiểm tra claim `userId`, chữ ký sai hoặc token hết hạn | Token hợp lệ pass; token sửa chữ ký/hết hạn ném ngoại lệ | Đạt 17/17 test trong `JwtServiceTest` | Pass |
| TC-06 | Quên mật khẩu | Gọi `/forgot-password` $\rightarrow$ `/verify-otp` $\rightarrow$ `/reset-password` quá 5 lần/giờ | OTP hợp lệ cập nhật mật khẩu; vượt 5 lần bị từ chối | Xác minh logic tại `AuthServiceTest` | Pass |
| TC-07 | Phân quyền RBAC | Học viên (`STUDENT`) gọi `GET /api/admin/stats` | Từ chối truy cập với mã HTTP 403 Forbidden | Đạt trong `SecurityAuthorizationTest` | Pass |
| TC-08 | Phân quyền RBAC | Quản trị viên (`ADMIN`) gọi `GET /api/admin/stats` | Trả HTTP 200 kèm thống kê users, courses, vocabulary | Đạt & xác minh trên Admin UI (11 users, 11.085 từ) | Pass |
| TC-09 | Phân quyền RBAC | Học viên (`STUDENT`) truy cập endpoint `/api/teacher/**` | Từ chối truy cập với mã HTTP 403 Forbidden | Đạt trong `SecurityAuthorizationTest` | Pass |
| TC-10 | Phân quyền RBAC | Chưa đăng nhập gọi endpoint bảo vệ (như `/api/progress/stats`) | Chặn ngay với mã HTTP 401/403 | Đạt trong `SecurityAuthorizationTest` | Pass |
| TC-11 | Khóa học & Bài học | Truy vấn danh sách khóa học công khai và lọc theo trình độ CEFR | Trả đúng danh sách khóa học hoạt động từ DB | Đạt 11/11 test `CourseControllerIntegrationTest` & 8/8 `CoursesPage.test.js` | Pass |
| TC-12 | Bài học | Lấy danh sách bài học theo khóa và đánh dấu hoàn thành bài học | Cập nhật bản ghi `user_progress`, tính % tiến độ chính xác | Đạt 13/13 test trong `LessonServiceTest` | Pass |
| TC-13 | Từ vựng | Lọc từ vựng theo level (A1–C2), từ khóa trên trang `/vocabulary` | Render danh sách đúng từ 11.085 từ vựng, hiển thị IPA và nghĩa | Đạt 7/7 test `VocabularyPage.test.js` & chụp UI `05` | Pass |
| TC-14 | SavedWord & SM-2 | Lưu từ mới, tránh lưu trùng, ôn tập với đánh giá nhớ `quality >= 3` và `< 3` | Nhớ tốt tăng `intervalDays` (1 $\rightarrow$ 6 $\rightarrow$ ...); quên reset về 1 ngày | Đạt 13/13 test trong `SavedWordServiceTest` | Pass |
| TC-15 | Cá nhân hóa | Gọi `GET /api/personalization/daily-plan` và `mistakes` với profile thật | Trả về lời khuyên theo CEFR, 3 nhiệm vụ hàng ngày và số lỗi tồn đọng | Quan sát đúng `6 lỗi sai` & `3 nhiệm vụ` trên UI `07` & `16` | Pass |
| TC-16 | Bảng điều khiển | Tổng hợp thống kê Dashboard (XP, chuỗi 7 ngày, tỷ lệ chính xác) | Tính toán chính xác không lỗi khi người dùng mới chưa có bài tập | Đạt 10/10 test `DashboardServiceTest` & UI `03` | Pass |
| TC-17 | Bài tập & Chấm câu | Làm bài tập trắc nghiệm/điền từ, tính điểm và lưu `exercise_submissions` | Lưu kết quả đúng số câu, cập nhật điểm số | Đạt 10/10 test `EnhancedExerciseServiceTest` | Pass |
| TC-18 | Diễn đàn | Tạo bài viết, bình luận, upvote (không trùng), chấp nhận đáp án đúng | Cập nhật vote/reputation chính xác, giữ toàn vẹn tác giả | Đạt 24/24 test `ForumServiceTest` & 19/19 `ForumControllerIntegrationTest` | Pass |
| TC-19 | Bảng xếp hạng | Xếp hạng học viên theo XP/điểm số trong `LeaderboardService` | Sắp xếp giảm dần chính xác và trả thứ hạng cá nhân | Đạt 13/13 test `LeaderboardServiceTest` | Pass |
| TC-20 | Frontend Auth UI | Nhập form Đăng nhập / Đăng ký thiếu trường, sai email hoặc mật khẩu yếu | Hiển thị cảnh báo validate trực quan không gửi API rác | Đạt 9/9 `LoginPage.test.js` & 10/10 `RegisterPage.test.js` | Pass |
| TC-21 | AI & Whisper Fallback | Gửi yêu cầu chấm bài AI khi thiếu `GROQ_API_KEY` hoặc API timeout | Kích hoạt hàm chấm dự phòng an toàn, không văng lỗi 500 làm sập UI | Xác minh logic fallback trong `AIGradingService`/`AIExerciseService` | Pass |
| TC-22 | Thi trực tuyến | Kiểm tra vòng đời phiên thi `TestSession` và đếm ngược/nộp bài | Chuyển trạng thái `IN_PROGRESS` $\rightarrow$ `SUBMITTED` và lưu `test_results` | Xác minh 16 bản ghi thực tế trong `test_sessions` & `test_results` | Pass |
| TC-23 | Kiểm tra đầu vào | Mở `/placement-test` trên cả Desktop và Mobile | Hiển thị câu hỏi A1–C1 đầy đủ trên giao diện | Xác minh trên Chrome live `08_placement_desktop.png` & `18_placement_mobile.png` | Pass |
| TC-24 | Giao diện Mobile | Mở `/dashboard`, `/recommendations`, `/flashcards` ở độ rộng `390x844 px` | Ẩn Sidebar, hiện `BottomTabBar`, không tràn ngang nội dung | Xác minh trực quan không tràn lề trên `15`–`18_mobile.png` | Pass |

<p align="center"><em>Bảng 4. 3: Danh mục Test Case kiểm thử chức năng, API, phân quyền và xử lý ngoại lệ</em></p>

### 4.4.4. Đánh giá tổng quan kết quả kiểm thử

Qua thực nghiệm, hệ thống chứng minh được độ ổn định cao ở các luồng lõi gồm Xác thực JWT, Kiểm soát phân quyền Admin/Teacher, Học liệu & Tiến độ khóa học, Thuật toán SM-2, Diễn đàn và Bảng xếp hạng. Bên cạnh đó, quá trình rà soát mã nguồn và cấu hình bảo mật vẫn chỉ ra một số điểm cần lưu ý ở phiên bản hiện tại (như `permitAll()` ở `/api/personalization/**` và `/api/flashcards/**` nhằm phục vụ demo nhanh, hay việc chưa có unit test chuyên sâu cho riêng luồng gọi mạng thật của Groq AI để tránh phụ thuộc hạn mức API bên thứ ba). Những điểm tồn tại này được phân tích khách quan tại Chương 5.
