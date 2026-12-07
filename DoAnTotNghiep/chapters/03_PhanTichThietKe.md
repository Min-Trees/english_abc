# CHƯƠNG 3. KHẢO SÁT, PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG

Chương này trình bày đầy đủ kết quả khảo sát bài toán, đặc tả yêu cầu chức năng và phi chức năng, thiết kế mô hình Use Case kèm đặc tả chi tiết, thiết kế kiến trúc phần mềm đa tầng, mô hình hóa hành vi – thuật toán (Sơ đồ lớp, Sơ đồ hoạt động, Sơ đồ tuần tự, Lưu đồ SM-2, Vòng đời phiên thi `TestSession`) và thiết kế cơ sở dữ liệu quan hệ (ERD tổng thể, phân rã và ánh xạ thực thể) cho hệ thống ABC English.

## 3.1. Khảo sát hiện trạng và phân tích yêu cầu

### 3.1.1. Tác nhân tham gia và yêu cầu chức năng

Từ khảo sát nhu cầu học tiếng Anh trực tuyến theo khung năng lực CEFR (A1–C2) và thực trạng vận hành lớp học số, hệ thống ABC English xác định 4 tác nhân người dùng (trong đó Khách vãng lai là trạng thái chưa xác thực của người dùng) cùng 1 tác nhân hệ thống ngoài là **Groq AI Cloud API**:

1. **Khách vãng lai (Guest):** Chưa có hoặc chưa đăng nhập tài khoản; có quyền xem trang giới thiệu Landing Page, tra cứu danh mục khóa học công khai, xem danh mục từ vựng và sử dụng trang đăng ký/đăng nhập/khôi phục mật khẩu.
2. **Học viên (`STUDENT`):** Tác nhân trung tâm sử dụng toàn bộ hệ sinh thái học tập: kiểm tra năng lực đầu vào, theo học khóa học – bài học đa phương tiện, tra cứu & lưu từ vựng CEFR, ôn tập Flashcard theo thuật toán SM-2, luyện tập Story Mode, làm bài tập và bài kiểm tra trực tuyến 4 kỹ năng, tương tác AI Agent/chấm điểm AI/sinh bài tập AI, quản lý trung tâm Cá nhân hóa AI (lộ trình thích ứng hàng ngày, Sổ tay lỗi sai, mục tiêu học tập), tham gia Thử thách hàng ngày, Gamification, Diễn đàn, Chat Cố vấn và nhận chứng chỉ.
3. **Giáo viên / Cố vấn (`TEACHER`):** Ngoài các quyền xem học liệu cơ bản, chịu trách nhiệm biên soạn và quản trị học liệu giảng dạy (Khóa học, Bài học, Nội dung bài học, Phụ đề video, Từ vựng bài học, Bài tập, Bài kiểm tra/Mini-test, Story Mode) thông qua `TeacherContentController`, `CourseManagementController` và `LessonManagementController`; theo dõi và nhắn tin hướng dẫn học viên được phân công qua `MentorController` và `ChatController`.
4. **Quản trị viên (`ADMIN`):** Toàn quyền quản lý hệ thống qua `AdminController` và `ResetController`, bao gồm thống kê tổng quan, quản lý tài khoản người dùng (cập nhật vai trò, kích hoạt/vô hiệu hóa, xóa), xem báo cáo phân tích và bảo trì/đặt lại dữ liệu.
5. **Hệ thống ngoài — Groq AI Cloud API:** Cung cấp năng lực suy luận LLM (`qwen/qwen3.8-27b`) cho chấm điểm Writing/Speaking, sinh bài tập động, hỏi đáp ngữ pháp và mô hình nhận diện giọng nói `whisper-large-v3-turbo` cho phiên âm bài nói tiếng Anh.

Từ cấu hình `ApplicationConfig.java` và các annotation `@PreAuthorize` trên 41 Controller, ma trận kiểm soát truy cập theo vai trò (RBAC) được chuẩn hóa tại Bảng 3. 1.

| Nhóm tài nguyên / Chức năng (Base API) | Khách (Chưa đăng nhập) | Học viên (`STUDENT`) | Giáo viên (`TEACHER`) | Quản trị viên (`ADMIN`) | Ghi chú cơ chế kiểm soát thực tế |
| :--- | :---: | :---: | :---: | :---: | :--- |
| Xác thực, Đăng ký, Quên mật khẩu (`/api/auth/**`) | Cho phép | Cho phép | Cho phép | Cho phép | `permitAll()` trong `SecurityFilterChain`; `socialLogin` trả HTTP 501 |
| Đọc Khóa học, Bài học, Từ vựng, Câu chuyện (`GET`) | Cho phép | Cho phép | Cho phép | Cho phép | `permitAll()` cho `GET /api/courses/**`, `/api/lessons/**`, `/api/vocabulary/**`, `/api/stories/**`, `/api/tests/**`, `/api/forum/**` |
| Học tập cá nhân, Làm bài, Thi, Lưu từ, Flashcard, Diễn đàn (ghi) | Từ chối (401) | Cho phép | Cho phép | Cho phép | Yêu cầu JWT hợp lệ qua `JwtAuthenticationFilter` |
| Cá nhân hóa (`/api/personalization/**`) & Flashcard (`/api/flashcards/**`) | Mở (Fallback ID=1) | Cho phép | Cho phép | Cho phép | **Lưu ý hiện trạng:** Khai báo `permitAll()` trong `ApplicationConfig`; nếu chưa gửi JWT, Service tự dùng `userId = 1L` |
| Dịch vụ AI (`/api/ai/**`, `/api/agent/**`, `/api/ai-exercises/**`, `/api/speech/**`) | Theo cấu hình mở | Cho phép | Cho phép | Cho phép | `/api/ai/**`, `/api/agent/**`, `/api/ai-exercises/**` mở cho kiểm thử; lấy ngữ cảnh người dùng từ token nếu có |
| Quản lý nội dung Giáo viên (`/api/teacher/**`) | Từ chối (401) | Từ chối (403) | Cho phép | Cho phép | Bảo vệ bởi `@PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")` |
| Quản lý Khóa học & Bài học (`/api/course-management/**`, `/api/lesson-management/**`) | Cho phép (`GET`) / Từ chối (`POST/PUT/DELETE` nếu thiếu JWT) | Theo kiểm tra JWT | Cho phép | Cho phép | Kiểm tra `jwtService.extractUserId(request) != null` cho thao tác ghi; chưa gắn `@PreAuthorize` theo role |
| Cố vấn học tập (`/api/mentor/**`) & Chat (`/api/chat/**`) | Từ chối (401) | Cho phép (nhận/gửi) | Cho phép (hướng dẫn) | Cho phép | Phân biệt luồng theo `userId` và role |
| Quản trị & Đặt lại hệ thống (`/api/admin/**`) | Từ chối (401) | Từ chối (403) | Từ chối (403) | Cho phép | `AdminController` bảo vệ bởi `@PreAuthorize("hasRole('ADMIN')")` |

<p align="center"><em>Bảng 3. 1: Ma trận phân quyền kiểm soát truy cập theo vai trò (RBAC)</em></p>

### 3.1.2. Yêu cầu phi chức năng và quy tắc nghiệp vụ cốt lõi

**Yêu cầu phi chức năng:** Các tiêu chí kỹ thuật về hiệu năng, bảo mật, độ tin cậy và khả năng đáp ứng giao diện được tổng hợp tại Bảng 3. 2.

| Nhóm yêu cầu | Mã YC | Nội dung chi tiết | Căn cứ kỹ thuật trong hệ thống |
| :--- | :---: | :--- | :--- |
| **Bảo mật** | NFR-01 | Mật khẩu người dùng không bao giờ được lưu dạng văn bản thuần trong CSDL. | Sử dụng `BCryptPasswordEncoder` (`PasswordEncoder`) trong `ApplicationConfig`. |
| **Bảo mật** | NFR-02 | Xác thực API không lưu trạng thái session phía máy chủ; khóa bí mật và API Key không lưu cứng vào kho mã nguồn công khai. | `SessionCreationPolicy.STATELESS`, `JwtService` HS256 (thời hạn 24 giờ = `86.400.000 ms`), nạp khóa qua `.env` / `dotenv-java`. |
| **Khả dụng & Tin cậy** | NFR-03 | Dịch vụ AI phải chịu được sự cố mạng hoặc thiếu khóa API mà không làm gián đoạn hoàn toàn trải nghiệm người dùng. | Các hàm gọi Groq API trong `AIService`, `AIGradingService`, `AIExerciseService`, `TestAIGradingService` đều có khối `try-catch` và kết quả *fallback* cục bộ. |
| **Toàn vẹn thi cử** | NFR-04 | Phiên làm bài kiểm tra có đếm ngược thời gian, tự động lưu nháp câu trả lời và ngăn mất dữ liệu khi tải lại trang. | Thực thể `TestSession` lưu `remainingSeconds`, `answersJson`, `sectionProgressJson`, `autoSubmitted` và chuyển trạng thái `IN_PROGRESS` $\rightarrow$ `SUBMITTED` / `TIMED_OUT`. |
| **Trải nghiệm đa thiết bị** | NFR-05 | Giao diện hiển thị tối ưu không tràn ngang (*horizontal overflow*) trên cả màn hình Desktop và Mobile (`390x844 px`), hỗ trợ Sáng/Tối. | CSS Design Tokens (`index.css`, `mobile-polish.css`), `BottomTabBar`, `MobileDrawer`, biểu tượng vector Lucide và PWA `manifest.json`. |
| **Khả năng bảo trì** | NFR-06 | Cô lập môi trường kiểm thử tự động hoàn toàn khỏi CSDL vận hành thực tế. | Profile `test` sử dụng H2 in-memory (`create-drop`), tách biệt với PostgreSQL `:5432`. |

<p align="center"><em>Bảng 3. 2: Yêu cầu phi chức năng của hệ thống ABC English</em></p>

**Các quy tắc nghiệp vụ cốt lõi:**
- **BR-01 (Lặp lại ngắt quãng theo nguyên lý SM-2):** Khi người học ôn tập một thẻ `SavedWord` thông qua `FlashcardService`, 4 mức đánh giá ánh xạ sang cập nhật `intervalDays` như sau: `again` đặt lại $1$ ngày và `correctCount = 0`; `hard` nhân $\times 1.2$; `good` nhân $\times 2.0$; `easy` nhân $\times 2.5$. Thẻ được đánh dấu đã thuộc (`learned = true`) khi đạt `correctCount >= 5` và `intervalDays >= 21`.
- **BR-02 (Sổ tay lỗi sai `UserMistake`):** Khi học viên làm sai câu hỏi hoặc gửi ghi nhận lỗi sai, hệ thống lưu câu sai kèm thẻ phân loại (`errorTag`) và lời giải thích AI. Một lỗi chỉ được đánh dấu `resolved = true` khi người học thực hành lại chính xác liên tiếp hoặc xác nhận giải quyết qua endpoint `/mistakes/{id}/resolve`.
- **BR-03 (Chấm điểm đa phần trong bài thi):** Với bài thi kết hợp (`MIXED`), câu hỏi trắc nghiệm (`MULTIPLE_CHOICE`, `FILL_BLANK`) được đối chiếu đáp án tự động trên server; câu hỏi tự luận (`ESSAY`, `WRITING`) và nói (`SPEAKING_PROMPT`) được `TestAIGradingService` đánh giá chi tiết, lưu vào bảng `test_question_results` trước khi tổng hợp `TestResult`.
- **BR-04 (Xác thực OTP khôi phục mật khẩu):** Một địa chỉ email chỉ được yêu cầu tối đa **5 mã OTP trong 1 giờ**, mỗi mã gồm 6 chữ số có thời hạn hiệu lực **15 phút** và đánh dấu `used = true` ngay sau khi sử dụng thành công.
- **BR-05 (Cấp chứng chỉ hoàn thành khóa học):** Học viên chỉ đủ điều kiện tạo chứng chỉ (`CertificateController`) khi tỷ lệ hoàn thành bài học và điểm đạt ngưỡng quy định của khóa học; mỗi chứng chỉ sinh mã tra cứu duy nhất (`certificate_code`).

## 3.2. Thiết kế Use Case

### 3.2.1. Sơ đồ Use Case tổng quát

Hình 3. 1 mô tả bức tranh tổng thể các nhóm chức năng chính của ABC English cùng mối liên hệ tương tác giữa các tác nhân **Khách**, **Học viên**, **Giáo viên**, **Quản trị viên** và tác nhân dịch vụ ngoài **Groq AI Cloud**.

![Sơ đồ Use Case tổng quát](../diagrams/01_usecase_tong_quat.svg)
<p align="center"><em>Hình 3. 1: Sơ đồ Use Case tổng quát hệ thống ABC English</em></p>

### 3.2.2. Sơ đồ Use Case phân rã theo tác nhân Học viên – Cá nhân hóa và AI

Hình 3. 2 phân rã chi tiết cụm chức năng dành riêng cho **Học viên** tập trung vào chuỗi nghiệp vụ thích ứng gồm Kiểm tra đầu vào, Trung tâm Cá nhân hóa AI (`Personalization`), Luyện tập AI 4 kỹ năng, Cố vấn AI Agent, Ôn tập Flashcard SM-2, Story Mode và Thi trực tuyến.

![Sơ đồ Use Case Học viên - Cá nhân hóa và AI](../diagrams/02_usecase_hoc_vien_ai.svg)
<p align="center"><em>Hình 3. 2: Sơ đồ Use Case phân rã cho tác nhân Học viên – Cá nhân hóa và Trí tuệ nhân tạo</em></p>

### 3.2.3. Sơ đồ Use Case phân rã theo tác nhân Giáo viên, Cố vấn và Quản trị viên

Hình 3. 3 trình bày chi tiết phạm vi tác nghiệp của **Giáo viên/Cố vấn** (biên soạn khóa học, bài học, phụ đề, bài kiểm tra, quản lý học viên được gán và nhắn tin) và **Quản trị viên** (quản trị tài khoản, phân quyền, thống kê toàn hệ thống và bảo trì dữ liệu).

![Sơ đồ Use Case Giáo viên, Cố vấn và Quản trị viên](../diagrams/03_usecase_giao_vien_admin.svg)
<p align="center"><em>Hình 3. 3: Sơ đồ Use Case phân rã cho tác nhân Giáo viên, Cố vấn và Quản trị viên</em></p>

## 3.3. Đặc tả chi tiết các Use Case tiêu biểu

Tuân thủ cấu trúc chuẩn của báo cáo đồ án mẫu, 16 Use Case trọng tâm đại diện cho toàn bộ nghiệp vụ của ABC English được đặc tả đầy đủ trong các bảng từ Bảng 3. 3 đến Bảng 3. 18.

| Thuộc tính | Nội dung đặc tả (`UC-01`) |
| :--- | :--- |
| **Mã & Tên Use Case** | `UC-01` — Đăng ký, đăng nhập và quản lý phiên JWT |
| **Tác nhân chính** | Khách vãng lai, Học viên, Giáo viên, Quản trị viên |
| **Mô tả** | Cho phép người dùng tạo tài khoản mới (vai trò mặc định `STUDENT`, chọn nhóm tuổi/trình độ) hoặc đăng nhập bằng tên đăng nhập/email và mật khẩu để nhận cặp thông tin phiên làm việc JWT. |
| **Điều kiện tiên quyết** | Thiết bị kết nối mạng; trường nhập liệu tuân thủ định dạng tối thiểu. |
| **Điều kiện sau thực hiện** | Tài khoản được lưu vào bảng `users` (mật khẩu băm BCrypt); trình duyệt lưu JWT token vào `localStorage` và điều hướng vào Dashboard theo vai trò. |
| **Luồng sự kiện chính** | 1. Người dùng truy cập `/login` hoặc `/register` và điền thông tin.<br>2. Frontend gửi `POST /api/auth/login` (hoặc `/register`) tới `AuthController`.<br>3. `AuthService` xác thực thông tin qua `AuthenticationManager`, tìm `User`, tạo JWT (`JwtService`) kèm claims `userId`, `role`.<br>4. Server trả về JSON gồm `token`, `userId`, `username`, `email`, `fullName`, `role`, `level`.<br>5. Frontend cập nhật `AuthContext` và chuyển hướng sang `/dashboard` (hoặc `/admin`, `/teacher`). |
| **Luồng thay thế** | - Gọi `POST /api/auth/refresh` khi token sắp hết hạn để gia hạn phiên.<br>- Gọi `POST /api/auth/change-password` sau khi đăng nhập để đổi mật khẩu mới. |
| **Luồng ngoại lệ** | - Sai mật khẩu/tên đăng nhập: trả HTTP 401.<br>- Trùng username hoặc email khi đăng ký: `AuthService` ném ngoại lệ và trả HTTP 400 kèm thông báo lỗi.<br>- Đăng nhập mạng xã hội (`POST /api/auth/social/{provider}`): hiện trả HTTP 501 Not Implemented. |
| **Quy tắc nghiệp vụ** | Mật khẩu mã hóa bằng `BCryptPasswordEncoder`; thời hạn JWT mặc định 24 giờ (`86.400.000 ms`). |

<p align="center"><em>Bảng 3. 3: Đặc tả Use Case UC-01 — Đăng ký, đăng nhập và quản lý phiên JWT</em></p>

| Thuộc tính | Nội dung đặc tả (`UC-02`) |
| :--- | :--- |
| **Mã & Tên Use Case** | `UC-02` — Khôi phục mật khẩu bằng mã OTP |
| **Tác nhân chính** | Người dùng quên mật khẩu |
| **Mô tả** | Hỗ trợ người dùng yêu cầu mã xác thực OTP 6 chữ số theo email đã đăng ký, xác minh OTP và thiết lập mật khẩu mới. |
| **Điều kiện tiên quyết** | Email người dùng tồn tại trong bảng `users`. |
| **Điều kiện sau thực hiện** | Mã OTP được đánh dấu `used = true` trong `password_reset_tokens`; mật khẩu mới được cập nhật dạng BCrypt trong `users`. |
| **Luồng sự kiện chính** | 1. Người dùng nhập email tại màn hình `/forgot-password`.<br>2. Frontend gửi `POST /api/auth/forgot-password`.<br>3. `AuthService` tạo mã OTP 6 chữ số ngẫu nhiên, lưu bản ghi `PasswordResetToken` với `expiresAt = now + 15 phút`.<br>4. Người dùng nhập mã OTP gửi tới `POST /api/auth/verify-otp`.<br>5. Sau khi xác nhận hợp lệ, người dùng gửi mật khẩu mới qua `POST /api/auth/reset-password`. |
| **Luồng thay thế** | Trong môi trường demo hiện tại chưa cấu hình SMTP thật, server trả kèm mã OTP trong payload JSON phản hồi của `/forgot-password` để người dùng kiểm thử ngay luồng đặt lại mật khẩu. |
| **Luồng ngoại lệ** | - Email không tồn tại: trả thông báo lỗi an toàn.<br>- Quá 5 yêu cầu trong 60 phút: từ chối cấp OTP mới.<br>- OTP sai hoặc quá hạn 15 phút: từ chối xác nhận đặt lại mật khẩu. |
| **Quy tắc nghiệp vụ** | Tuân thủ quy tắc BR-04 về giới hạn 5 lần/giờ và thời gian sống OTP 15 phút. |

<p align="center"><em>Bảng 3. 4: Đặc tả Use Case UC-02 — Khôi phục mật khẩu bằng mã OTP</em></p>

| Thuộc tính | Nội dung đặc tả (`UC-03`) |
| :--- | :--- |
| **Mã & Tên Use Case** | `UC-03` — Kiểm tra đánh giá trình độ đầu vào (Placement Test) |
| **Tác nhân chính** | Học viên |
| **Mô tả** | Học viên thực hiện bài đánh giá đầu vào trải rộng các cấp độ A1–C1 để hệ thống xác định trình độ CEFR hiện tại và đề xuất lộ trình học tập phù hợp. |
| **Điều kiện tiên quyết** | Người dùng truy cập trang `/placement-test` (hỗ trợ cả người dùng đã đăng nhập để lưu kết quả vào hồ sơ). |
| **Điều kiện sau thực hiện** | Kết quả kiểm tra đầu vào được tính toán trả về và cập nhật trình độ `User.level` tương ứng; đồng thời có thể kết hợp vào hồ sơ `user_learning_profiles`. |
| **Luồng sự kiện chính** | 1. Frontend gọi `GET /api/placement/questions` (hoặc `POST /api/placement/start`) để nhận bộ 15 câu hỏi trải từ A1 đến C1 (bao gồm câu hỏi ngữ pháp, đọc hiểu, từ vựng và nghe kèm kịch bản âm thanh).<br>2. Học viên lần lượt chọn đáp án trên giao diện Desktop hoặc Mobile.<br>3. Nhấn nộp bài để gọi `POST /api/placement/submit` kèm danh sách câu trả lời.<br>4. `PlacementController` chấm điểm từng câu, quy đổi điểm phần trăm sang bậc CEFR (A1–C2), lưu lịch sử và trả kết quả chẩn đoán kèm liên kết gợi ý lộ trình. |
| **Luồng thay thế** | Nếu học viên đã từng làm bài trước đó, gọi `GET /api/placement/result` để xem lại lịch sử đánh giá gần nhất. |
| **Luồng ngoại lệ** | Gửi thiếu câu trả lời: hệ thống tính các câu bỏ trống là sai và vẫn hoàn tất quy đổi điểm trên tổng số câu quy chuẩn. |
| **Quy tắc nghiệp vụ** | Ngân hàng đầu vào hiện sử dụng tập 15 câu cố định phân tầng theo mức độ A1–C1; kết quả được liên kết tự động với hồ sơ cá nhân hóa. |

<p align="center"><em>Bảng 3. 5: Đặc tả Use Case UC-03 — Kiểm tra đánh giá trình độ đầu vào</em></p>

| Thuộc tính | Nội dung đặc tả (`UC-04`) |
| :--- | :--- |
| **Mã & Tên Use Case** | `UC-04` — Học tập theo Khóa học, Bài học và Theo dõi tiến độ |
| **Tác nhân chính** | Học viên |
| **Mô tả** | Học viên tìm kiếm khóa học theo trình độ A1–C2, đăng ký khóa học, xem nội dung bài học đa phương tiện (văn bản, video, phụ đề, từ vựng bài học) và cập nhật tiến độ hoàn thành. |
| **Điều kiện tiên quyết** | Khóa học và bài học tồn tại ở trạng thái hoạt động trong bảng `courses` và `lessons`. |
| **Điều kiện sau thực hiện** | Cập nhật bản ghi `user_progress` / `lesson_progress`; cộng XP và kiểm tra điều kiện cấp chứng chỉ trong bảng `certificates`. |
| **Luồng sự kiện chính** | 1. Học viên duyệt danh sách tại `/courses` (`GET /api/courses` hoặc `/level/{level}`).<br>2. Chọn khóa học và nhấn ghi danh (`POST /api/courses/{courseId}/enroll`).<br>3. Mở bài học chi tiết qua `GET /api/lesson-flow/{id}` và `/content` để học lý thuyết, phụ đề (`video_subtitles`) và từ vựng liên kết (`lesson_vocabulary`).<br>4. Làm bài tập thực hành/mini-test trong luồng bài học.<br>5. Hệ thống gọi `POST /api/lessons/{id}/complete` cập nhật `completed = true` và `score` trong `user_progress`. |
| **Luồng thay thế** | Học viên lọc khóa học theo từ khóa (`GET /api/courses/search`) hoặc xem riêng khóa đã ghi danh (`GET /api/courses/my`). |
| **Luồng ngoại lệ** | Truy cập ID khóa học/bài học không tồn tại: trả HTTP 404/400 kèm thông báo không tìm thấy dữ liệu. |
| **Quy tắc nghiệp vụ** | Tuân thủ BR-05: sau khi hoàn thành toàn bộ bài học và đạt điểm chuẩn, học viên có thể kích hoạt `POST /api/certificate/{courseId}/generate`. |

<p align="center"><em>Bảng 3. 6: Đặc tả Use Case UC-04 — Học tập theo Khóa học, Bài học và Theo dõi tiến độ</em></p>

| Thuộc tính | Nội dung đặc tả (`UC-05`) |
| :--- | :--- |
| **Mã & Tên Use Case** | `UC-05` — Tra cứu từ vựng CEFR và Lưu từ cá nhân |
| **Tác nhân chính** | Học viên |
| **Mô tả** | Cho phép tra cứu kho 11.085 từ vựng theo cấp độ A1–C2 và chủ đề, xem phiên âm IPA, nghĩa tiếng Việt, ví dụ minh họa và lưu từ yêu thích vào sổ từ cá nhân. |
| **Điều kiện tiên quyết** | Cơ sở dữ liệu có dữ liệu bảng `vocabulary_words`. |
| **Điều kiện sau thực hiện** | Từ được thêm vào bảng `saved_words` gắn với `userId`, khởi tạo `intervalDays = 1` và `nextReviewDate` để sẵn sàng đưa vào hàng đợi Flashcard SM-2. |
| **Luồng sự kiện chính** | 1. Học viên mở trang `/vocabulary` (`GET /api/vocabulary` có phân trang/lọc theo `level`, `category`, `keyword`).<br>2. Nghe phát âm qua Web Speech API trình duyệt hoặc audio URL.<br>3. Nhấn nút "Lưu từ" kích hoạt `POST /api/saved-words`.<br>4. `SavedWordService` kiểm tra trùng lặp `(userId, vocabularyId)`, tạo bản ghi `SavedWord` mới và trả kết quả. |
| **Luồng thay thế** | - Bỏ lưu từ bằng `DELETE /api/saved-words/{vocabularyId}`.<br>- Lưu trực tiếp từ vựng gợi ý xuất hiện trong màn hình làm bài tập (`POST /api/exercises/save-word`). |
| **Luồng ngoại lệ** | Từ đã tồn tại trong danh sách đã lưu của người dùng: bỏ qua tạo trùng hoặc trả thông báo đã lưu trước đó. |
| **Quy tắc nghiệp vụ** | Mỗi cặp `(userId, vocabularyId)` là duy nhất trong sổ từ cá nhân hóa của học viên. |

<p align="center"><em>Bảng 3. 7: Đặc tả Use Case UC-05 — Tra cứu từ vựng CEFR và Lưu từ cá nhân</em></p>

| Thuộc tính | Nội dung đặc tả (`UC-06`) |
| :--- | :--- |
| **Mã & Tên Use Case** | `UC-06` — Ôn tập Flashcard theo thuật toán lặp lại ngắt quãng SM-2 |
| **Tác nhân chính** | Học viên |
| **Mô tả** | Học viên ôn tập các thẻ từ vựng đến hạn trong ngày dưới dạng lật thẻ Flashcard và đánh giá mức độ nhớ để thuật toán SM-2 tự động tính lịch ôn tiếp theo. |
| **Điều kiện tiên quyết** | Học viên có ít nhất 1 từ vựng đã lưu trong `saved_words` hoặc thêm mới thẻ trong trang Flashcards. |
| **Điều kiện sau thực hiện** | Cập nhật `reviewCount`, `correctCount`, `intervalDays`, `nextReviewDate`, `lastReviewedAt` và trạng thái `learned` của bản ghi `SavedWord`. |
| **Luồng sự kiện chính** | 1. Học viên mở `/flashcards`, Frontend gọi `GET /api/flashcards/today` (hoặc `/api/saved-words/flashcards`) và `GET /api/flashcards/stats`.<br>2. Hệ thống lọc các thẻ có `nextReviewDate <= today` hoặc chưa học.<br>3. Học viên xem mặt trước (từ vựng, phiên âm), lật mặt sau (nghĩa tiếng Việt, ví dụ).<br>4. Học viên chọn mức độ ghi nhớ (Quên / Khó / Tốt / Dễ tương ứng thang đánh giá SM-2).<br>5. Frontend gửi `POST /api/flashcards/review` (hoặc `/api/saved-words/flashcards/review`).<br>6. Backend tính toán lại khoảng cách ngày `intervalDays` và `nextReviewDate`, cập nhật vào CSDL và trả về thẻ tiếp theo. |
| **Luồng thay thế** | Nếu đã hoàn thành hết thẻ đến hạn hôm nay, học viên có thể chọn "Ôn luyện lại tất cả" (`GET /api/flashcards/all`) hoặc nhấn thêm thẻ mới. |
| **Luồng ngoại lệ** | Danh sách đến hạn rỗng: giao diện hiển thị trạng thái hoàn thành mục tiêu trong ngày. |
| **Quy tắc nghiệp vụ** | Tuân thủ chặt chẽ công thức SM-2 tại quy tắc nghiệp vụ BR-01. |

<p align="center"><em>Bảng 3. 8: Đặc tả Use Case UC-06 — Ôn tập Flashcard theo thuật toán SM-2</em></p>

| Thuộc tính | Nội dung đặc tả (`UC-07`) |
| :--- | :--- |
| **Mã & Tên Use Case** | `UC-07` — Luyện tập đọc hiểu tương tác theo ngữ cảnh (Story Mode) |
| **Tác nhân chính** | Học viên |
| **Mô tả** | Người học tham gia các câu chuyện tiếng Anh phân đoạn theo từng bước (`StoryStep`), đọc diễn biến kèm minh họa và trả lời câu hỏi ngữ cảnh để mở khóa bước tiếp theo. |
| **Điều kiện tiên quyết** | Bảng `stories` và `story_steps` có nội dung câu chuyện đang hoạt động (`active = true`). |
| **Điều kiện sau thực hiện** | Lưu hoặc cập nhật bản ghi `UserStoryProgress` ghi nhận bước hiện tại, số câu đúng và điểm số hoàn thành. |
| **Luồng sự kiện chính** | 1. Học viên chọn câu chuyện tại `/stories` (`GET /api/stories`).<br>2. Bắt đầu câu chuyện qua `GET /api/stories/{id}` hoặc tiếp tục tiến trình từ `UserStoryProgress`.<br>3. Đọc đoạn văn bản `content` của `StoryStep` thứ $k$ và trả lời câu hỏi trắc nghiệm 3 lựa chọn (`optionA`, `optionB`, `optionC`).<br>4. Gửi đáp án qua endpoint nộp bước để kiểm tra với `correctOption` và hiển thị `explanation`.<br>5. Khi hoàn tất bước cuối cùng, cập nhật `completed = true` và điểm tổng kết. |
| **Luồng thay thế** | Người học thoát giữa chừng được bảo toàn `currentStep` để lần truy cập sau tiếp tục đúng vị trí đã dừng. |
| **Luồng ngoại lệ** | Story không có `StoryStep` nào: hệ thống thông báo câu chuyện đang cập nhật nội dung. |
| **Quy tắc nghiệp vụ** | Các bước được sắp xếp nghiêm ngặt theo thứ tự `stepOrder ASC` nhờ khóa ngoại `story_steps.story_id -> stories.id`. |

<p align="center"><em>Bảng 3. 9: Đặc tả Use Case UC-07 — Luyện tập Story Mode tương tác đa bước</em></p>

| Thuộc tính | Nội dung đặc tả (`UC-08`) |
| :--- | :--- |
| **Mã & Tên Use Case** | `UC-08` — Thi trực tuyến 4 kỹ năng với quản lý phiên `TestSession` |
| **Tác nhân chính** | Học viên |
| **Mô tả** | Tổ chức kỳ thi trực tuyến đầy đủ (từ vựng, ngữ pháp, đọc, nghe, viết, nói) có bộ đếm thời gian, chuyển phần thi (`TestSection`), tự động lưu nháp và nộp bài an toàn. |
| **Điều kiện tiên quyết** | Học viên đăng nhập hợp lệ; bài thi `Test` đang kích hoạt (`active = true`) và có câu hỏi trong `test_questions`. |
| **Điều kiện sau thực hiện** | Phiên `TestSession` chuyển sang trạng thái `SUBMITTED` hoặc `TIMED_OUT`; tạo bản ghi `TestResult` và danh sách `TestQuestionResult`. |
| **Luồng sự kiện chính** | 1. Học viên chọn bài thi tại `/tests` và khởi tạo phiên làm bài qua `TestFlowController` / `TestSessionController`.<br>2. Hệ thống tạo bản ghi `TestSession` với trạng thái `IN_PROGRESS`, `startedAt`, `expiredAt` và `remainingSeconds`.<br>3. Trong quá trình làm bài, mỗi thay đổi đáp án hoặc chuyển câu được tự động lưu nháp (`draft = true`) vào `test_answers` và `answersJson`.<br>4. Học viên nhấn "Nộp bài" (hoặc hết giờ hệ thống tự nộp với `autoSubmitted = true`).<br>5. `TestFlowService` khóa phiên thi, chấm tự động phần khách quan, gọi AI cho phần tự luận/nói (nếu có) và trả về kết quả chi tiết. |
| **Luồng thay thế** | Nếu người dùng lỡ tải lại trình duyệt khi `remainingSeconds > 0`, hệ thống khôi phục phiên `IN_PROGRESS` cùng toàn bộ đáp án đã lưu nháp. |
| **Luồng ngoại lệ** | Hết giờ khi mất kết nối: khi đồng bộ lại hoặc gọi nộp bài trễ, hệ thống ghi nhận trạng thái `TIMED_OUT` dựa trên `expiredAt`. |
| **Quy tắc nghiệp vụ** | Tuân thủ BR-03; một phiên đã `SUBMITTED` không cho phép chỉnh sửa lại đáp án. |

<p align="center"><em>Bảng 3. 10: Đặc tả Use Case UC-08 — Thi trực tuyến 4 kỹ năng với Phiên thi TestSession</em></p>

| Thuộc tính | Nội dung đặc tả (`UC-09`) |
| :--- | :--- |
| **Mã & Tên Use Case** | `UC-09` — Chấm điểm tự động bài Viết và Nói bằng Groq AI & Whisper |
| **Tác nhân chính** | Học viên, Hệ thống ngoài Groq AI Cloud |
| **Mô tả** | Đánh giá chuyên sâu bài viết tiếng Anh (grammar, vocabulary, coherence, score) và bài nói tiếng Anh (chuyển âm thanh thành văn bản qua Whisper và chấm phát âm/nội dung qua LLM). |
| **Điều kiện tiên quyết** | Cấu hình biến môi trường `GROQ_API_KEY` (hoặc kích hoạt chế độ fallback khi không có khóa); tệp âm thanh bài nói dưới 10 MB. |
| **Điều kiện sau thực hiện** | Lưu điểm số AI (`aiScore`), nhận xét chi tiết (`aiFeedback`), trạng thái `aiGraded = true` vào `test_answers`, `exercise_submissions` hoặc trả về ngay cho người học. |
| **Luồng sự kiện chính** | 1. Học viên nhập đoạn văn Writing hoặc ghi âm giọng nói Speaking trên trình duyệt.<br>2. Đối với Speaking: Frontend gửi `multipart/form-data` lên `POST /api/speech/transcribe-and-score` hoặc `/api/ai-exercises/grade-speaking`.<br>3. `SpeechService` gọi Groq Whisper (`whisper-large-v3-turbo`) thu về bản văn bản transcript.<br>4. `AIGradingService` / `TestAIGradingService` ghép đề bài, đáp án và rubric vào System Prompt gửi tới Groq LLM (`qwen/qwen3.8-27b`).<br>5. Backend phân tích chuỗi JSON trả về, lưu kết quả và hiển thị điểm thành phần, lỗi cần sửa cùng gợi ý cải thiện. |
| **Luồng thay thế** | Ở trình duyệt hỗ trợ tốt SpeechRecognition, người dùng có thể dùng ghi âm kết hợp transcript trình duyệt để giảm độ trễ mạng. |
| **Luồng ngoại lệ** | - File audio vượt quá 10 MB: từ chối với lỗi payload quá lớn.<br>- Groq API timeout/429/thiếu khóa: kích hoạt thuật toán chấm điểm dự phòng dựa trên độ dài, tỷ lệ khớp từ khóa (*fallback heuristic*) và thông báo trạng thái. |
| **Quy tắc nghiệp vụ** | Đầu ra AI luôn được làm sạch các thẻ suy nghĩ (`<think>...</think>`) hoặc markdown fence trước khi parse JSON. |

<p align="center"><em>Bảng 3. 11: Đặc tả Use Case UC-09 — Chấm điểm tự động bài Viết và Nói bằng AI</em></p>

| Thuộc tính | Nội dung đặc tả (`UC-10`) |
| :--- | :--- |
| **Mã & Tên Use Case** | `UC-10` — Trung tâm Cá nhân hóa AI & Kế hoạch nhiệm vụ hàng ngày |
| **Tác nhân chính** | Học viên |
| **Mô tả** | Tổng hợp hồ sơ mục tiêu CEFR, số lỗi sai chưa xử lý và số thẻ từ vựng đến hạn để sinh kế hoạch 3 nhiệm vụ vi mô thích ứng trong ngày cùng lời khuyên chiến lược. |
| **Điều kiện tiên quyết** | Bảng `user_learning_profiles` được khởi tạo tự động nếu học viên truy cập lần đầu. |
| **Điều kiện sau thực hiện** | Hồ sơ mục tiêu được lưu/cập nhật trong `user_learning_profiles`; danh sách nhiệm vụ thích ứng và chỉ số 4 kỹ năng được hiển thị trên Dashboard và AI Adaptive Hub. |
| **Luồng sự kiện chính** | 1. Học viên truy cập `/recommendations` (hoặc xem thẻ tóm tắt tại `/dashboard`).<br>2. Frontend gọi song song `GET /api/personalization/profile`, `GET /api/personalization/daily-plan` và `GET /api/personalization/mistakes`.<br>3. `PersonalizationService` đọc hồ sơ học tập, đếm số thẻ Flashcard đến hạn và số `UserMistake` chưa giải quyết (`resolved = false`).<br>4. Sinh danh sách nhiệm vụ thích ứng ưu tiên theo thời lượng cam kết (ví dụ: Nhiệm vụ #1 Ôn 10 từ vựng SM-2, Nhiệm vụ #2 Rửa hận N câu sai, Nhiệm vụ #3 Chinh phục 1 bài học chủ đề còn yếu).<br>5. Cho phép học viên chỉnh sửa mục tiêu, thời gian học mỗi ngày qua `PUT /api/personalization/profile` và làm mới phân tích. |
| **Luồng thay thế** | Người học có thể chuyển sang trang `/learning-path` (`LearningPathController`) để xem lộ trình dài hạn theo tuần/mục tiêu từng bước. |
| **Luồng ngoại lệ** | Nếu học viên truy cập không kèm JWT hợp lệ, `PersonalizationController` hiện fallback về tài khoản mặc định ID 1 để duy trì khả năng trình diễn. |
| **Quy tắc nghiệp vụ** | Điểm mạnh/yếu 4 kỹ năng trong hồ sơ được dùng làm căn cứ đề xuất thứ tự ưu tiên bài học tiếp theo. |

<p align="center"><em>Bảng 3. 12: Đặc tả Use Case UC-10 — Trung tâm Cá nhân hóa AI & Nhiệm vụ hàng ngày</em></p>

| Thuộc tính | Nội dung đặc tả (`UC-11`) |
| :--- | :--- |
| **Mã & Tên Use Case** | `UC-11` — Quản lý Sổ tay lỗi sai (`UserMistake`) và Tái luyện tập |
| **Tác nhân chính** | Học viên |
| **Mô tả** | Ghi nhận tự động các câu hỏi mà người học trả lời sai, phân loại theo nhãn lỗi (`errorTag`), cho phép tạo bài tập ôn lại chuyên biệt ("Rửa hận câu sai") và đánh dấu đã khắc phục. |
| **Điều kiện tiên quyết** | Có bản ghi `UserMistake` trong bảng `user_mistakes`. |
| **Điều kiện sau thực hiện** | Các bản ghi lỗi sai được cập nhật `consecutiveCorrectCount`, `lastReviewedAt` và chuyển `resolved = true` khi người học giải quyết xong. |
| **Luồng sự kiện chính** | 1. Học viên mở tab "Sổ tay lỗi sai" tại `/recommendations`.<br>2. Frontend gọi `GET /api/personalization/mistakes` hiển thị các lỗi chưa khắc phục kèm câu hỏi gốc, đáp án sai đã chọn, đáp án đúng và giải thích.<br>3. Học viên chọn chế độ luyện tập lại (`GET /api/personalization/mistakes/quiz`) để làm lại chính các câu từng sai.<br>4. Khi trả lời đúng hoặc xác nhận đã nắm vững, Frontend gọi `POST /api/personalization/mistakes/{id}/resolve` để giảm số lỗi tồn đọng. |
| **Luồng thay thế** | Khi làm bài tập trong hệ thống có câu trả lời sai, dịch vụ tự động hoặc Frontend gọi `POST /api/personalization/mistakes` để thêm vào sổ tay. |
| **Luồng ngoại lệ** | Hết lỗi sai chưa xử lý: hệ thống hiển thị thông báo chúc mừng và chuyển trọng tâm sang bài học mới. |
| **Quy tắc nghiệp vụ** | Tuân thủ BR-02 về theo dõi số lần đúng liên tiếp và trạng thái `resolved`. |

<p align="center"><em>Bảng 3. 13: Đặc tả Use Case UC-11 — Quản lý Sổ tay lỗi sai và Tái luyện tập</em></p>

| Thuộc tính | Nội dung đặc tả (`UC-12`) |
| :--- | :--- |
| **Mã & Tên Use Case** | `UC-12` — Sinh bài tập luyện tập động theo chủ đề với AI |
| **Tác nhân chính** | Học viên, Hệ thống ngoài Groq AI Cloud |
| **Mô tả** | Cho phép người học lựa chọn kỹ năng, chủ đề và trình độ CEFR mong muốn để AI tạo bộ câu hỏi luyện tập mới tức thì, làm bài và chấm điểm trực tuyến. |
| **Điều kiện tiên quyết** | Danh mục kỹ năng, chủ đề và trình độ cấu hình sẵn trong `AIExerciseConfig`. |
| **Điều kiện sau thực hiện** | Bộ bài tập sinh ra được lưu lại phục vụ làm bài (`exercises` / lịch sử phiên làm bài) và chấm điểm vào `exercise_submissions`. |
| **Luồng sự kiện chính** | 1. Học viên vào trang `/ai-exercises`.<br>2. Frontend gọi `GET /api/ai-exercises/skills`, `/topics`, `/levels` để điền bộ lọc cấu hình.<br>3. Học viên chọn tham số (ví dụ: Grammar, chủ đề Conditionals, cấp độ B1, số lượng câu) và gửi `POST /api/ai-exercises/generate`.<br>4. `AIExerciseService` gửi yêu cầu cấu trúc JSON tới Groq API, tạo danh sách câu hỏi và trả về giao diện.<br>5. Học viên làm bài và nhấn nộp qua `POST /api/ai-exercises/submit` (hoặc chấm từng câu Writing/Speaking qua `/grade-single`, `/grade-speaking`). |
| **Luồng thay thế** | Xem lại các bộ đề AI đã làm qua `GET /api/ai-exercises/history`. |
| **Luồng ngoại lệ** | Khi AI trả về dữ liệu thiếu trường hoặc quá thời gian chờ, service dùng bộ câu hỏi mẫu dự phòng phù hợp trình độ để tránh lỗi trang trắng. |
| **Quy tắc nghiệp vụ** | Prompt ép buộc trả về định dạng JSON chuẩn gồm câu hỏi, 4 lựa chọn (nếu là trắc nghiệm), đáp án đúng và giải thích ngắn gọn. |

<p align="center"><em>Bảng 3. 14: Đặc tả Use Case UC-12 — Sinh bài tập luyện tập động theo chủ đề với AI</em></p>

| Thuộc tính | Nội dung đặc tả (`UC-13`) |
| :--- | :--- |
| **Mã & Tên Use Case** | `UC-13` — Tương tác Trợ lý Cố vấn học tập AI Agent |
| **Tác nhân chính** | Học viên, Hệ thống ngoài Groq AI Cloud |
| **Mô tả** | Cung cấp khung trò chuyện hỏi đáp tiếng Anh 24/7 với trợ lý AI Agent, hỗ trợ giải thích ngữ pháp, dịch nghĩa theo ngữ cảnh, chấm câu nhanh và đưa ra gợi ý học tập cá nhân. |
| **Điều kiện tiên quyết** | Kết nối dịch vụ AI hoặc fallback nội bộ; có thể truy cập từ trang `/agent` hoặc nút `FloatingAssistant` trên mọi màn hình. |
| **Điều kiện sau thực hiện** | Tin nhắn hỏi và phản hồi được lưu lịch sử vào bảng `ai_chat_history`. |
| **Luồng sự kiện chính** | 1. Học viên mở trợ lý nổi hoặc trang `/agent`, xem lại lịch sử qua `GET /api/agent/history`.<br>2. Nhập câu hỏi ngữ pháp/từ vựng/luyện hội thoại và gửi `POST /api/agent/chat`.<br>3. `AIService` truy xuất ngữ cảnh hội thoại và trình độ người học, gọi Groq LLM để sinh câu trả lời sư phạm song ngữ Anh – Việt.<br>4. Lưu cặp hội thoại vào `ai_chat_history` và hiển thị tức thì dưới dạng bong bóng chat. |
| **Luồng thay thế** | Người học nhấn chọn gợi ý định hướng học tập `GET /api/agent/guidance/{userId}` hoặc chấm điểm câu đơn `POST /api/agent/score`. |
| **Luồng ngoại lệ** | Mất kết nối API Groq: trả về thông điệp hướng dẫn ngoại tuyến lịch sự và gợi ý truy cập mục từ vựng/bài tập cục bộ. |
| **Quy tắc nghiệp vụ** | Lịch sử chat được phân tách theo `userId` để giữ tính riêng tư giữa các học viên. |

<p align="center"><em>Bảng 3. 15: Đặc tả Use Case UC-13 — Tương tác Trợ lý Cố vấn học tập AI Agent</em></p>

| Thuộc tính | Nội dung đặc tả (`UC-14`) |
| :--- | :--- |
| **Mã & Tên Use Case** | `UC-14` — Tham gia Thử thách hàng ngày, Gamification và Diễn đàn |
| **Tác nhân chính** | Học viên (Diễn đàn mở thêm cho Giáo viên, Quản trị viên) |
| **Mô tả** | Duy trì động lực học tập qua Thử thách mỗi ngày (Daily Challenge 4 phần), hệ thống điểm XP, chuỗi Streak, Huy hiệu Badge, Bảng xếp hạng và cộng đồng Hỏi – Đáp (Forum). |
| **Điều kiện tiên quyết** | Người học đăng nhập để ghi nhận thành tích cá nhân (`user_challenges`, `user_badges`, lịch sử hoàn thành bài tập/bài thi). |
| **Điều kiện sau thực hiện** | Cộng điểm XP, nâng hạng trên `RankingController`, mở khóa huy hiệu mới hoặc đăng bài/bình luận lên bảng `forum_posts`, `forum_comments`. |
| **Luồng sự kiện chính** | 1. Học viên mở `/daily-challenge` (`GET /api/daily`) gồm 4 phần Reading, Listening, Vocabulary, Writing.<br>2. Hoàn thành và gửi `POST /api/daily/submit` để nhận XP (`xpReward`) và duy trì chuỗi ngày học liên tiếp tính từ lịch sử `user_challenges`.<br>3. Tại `/forum`, học viên xem danh sách bài viết (`GET /api/forum/posts`), đăng câu hỏi mới (`POST /api/forum/posts`), bình luận (`POST /api/forum/posts/{id}/comments`), upvote (`forum_upvotes`) hoặc đánh dấu câu trả lời hay nhất (`POST /api/forum/posts/{postId}/accept/{commentId}`). |
| **Luồng thay thế** | - Hỗ trợ công cụ AI kiểm tra ngữ pháp ngay khi soạn bài diễn đàn (`POST /api/forum/ai/check-grammar`).<br>- Xem bảng xếp hạng theo ngày, tuần, tháng hoặc cấp độ CEFR (`/api/ranking/daily`, `/weekly`, `/level/{level}`). |
| **Luồng ngoại lệ** | Cố gắng nộp lại thử thách cùng ngày đã hoàn thành: không cộng trùng XP và hiển thị kết quả đã đạt. |
| **Quy tắc nghiệp vụ** | Mỗi câu trả lời được chấp nhận trên diễn đàn cộng uy tín (`forumReputation`, `acceptedAnswers`) cho tác giả bình luận. |

<p align="center"><em>Bảng 3. 16: Đặc tả Use Case UC-14 — Tham gia Thử thách hàng ngày, Gamification và Diễn đàn</em></p>

| Thuộc tính | Nội dung đặc tả (`UC-15`) |
| :--- | :--- |
| **Mã & Tên Use Case** | `UC-15` — Biên soạn Khóa học, Bài học, Mini-test và Theo dõi học viên |
| **Tác nhân chính** | Giáo viên / Cố vấn (`TEACHER`), Quản trị viên (`ADMIN`) |
| **Mô tả** | Cho phép giảng viên xây dựng cấu trúc khóa học, biên tập bài học kèm nội dung đa phương tiện, phụ đề, từ vựng, tạo bài tập/mini-test và hướng dẫn học viên qua Mentor Chat. |
| **Điều kiện tiên quyết** | Đăng nhập bằng tài khoản có vai trò `TEACHER` hoặc `ADMIN`. |
| **Điều kiện sau thực hiện** | Cập nhật dữ liệu vào các bảng `courses`, `lessons`, `lesson_contents`, `video_subtitles`, `lesson_vocabulary`, `mini_tests`, `mini_test_questions`, `mentor_assignments` và `chat_messages`. |
| **Luồng sự kiện chính** | 1. Giáo viên truy cập cổng `/teacher` hoặc trang quản lý khóa học/bài học.<br>2. Thực hiện tạo/cập nhật khóa học qua `CourseManagementController` (`POST /api/course-management`), sắp xếp thứ tự bài học (`PUT /{courseId}/lessons/order`).<br>3. Biên soạn chi tiết nội dung bài học, phụ đề và mini-test qua `LessonManagementController` và `TeacherContentController`.<br>4. Theo dõi danh sách học viên phụ trách (`GET /api/mentor/students`) và trao đổi trực tiếp qua `POST /api/mentor/messages/{assignmentId}`. |
| **Luồng thay thế** | Giáo viên xem thống kê mức độ hoàn thành của từng khóa học qua `GET /api/course-management/{courseId}/stats`. |
| **Luồng ngoại lệ** | Học viên cố truy cập `/api/teacher/**`: Spring Security chặn ngay bằng mã lỗi HTTP 403 Forbidden. |
| **Quy tắc nghiệp vụ** | Nhóm API `/api/teacher/**` bắt buộc `@PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")`. |

<p align="center"><em>Bảng 3. 17: Đặc tả Use Case UC-15 — Biên soạn Khóa học, Bài học và Theo dõi học viên</em></p>

| Thuộc tính | Nội dung đặc tả (`UC-16`) |
| :--- | :--- |
| **Mã & Tên Use Case** | `UC-16` — Quản trị hệ thống, người dùng, thống kê và bảo trì |
| **Tác nhân chính** | Quản trị viên (`ADMIN`) |
| **Mô tả** | Cung cấp bảng điều khiển toàn cục giúp Quản trị viên giám sát chỉ số vận hành hệ thống, phân quyền vai trò tài khoản, khóa/mở khóa người dùng, duyệt nội dung và theo dõi bảng xếp hạng. |
| **Điều kiện tiên quyết** | Tài khoản đăng nhập sở hữu vai trò `ADMIN`. |
| **Điều kiện sau thực hiện** | Trạng thái người dùng, vai trò hoặc dữ liệu thống kê/bảo trì được cập nhật tức thời trong PostgreSQL. |
| **Luồng sự kiện chính** | 1. Quản trị viên mở `/admin`.<br>2. Hệ thống tải tổng hợp thống kê qua `GET /api/admin/stats` (tổng số users phân theo Role/Level, tổng khóa học, bài học, từ vựng, bài tập, tỷ lệ hoàn thành) và `GET /api/admin/analytics`.<br>3. Duyệt danh sách người dùng (`GET /api/admin/users` có phân trang và lọc).<br>4. Cập nhật vai trò (`PUT /api/admin/users/{userId}/role`), thay đổi trạng thái kích hoạt (`PUT /users/{userId}/status`) hoặc xóa tài khoản vi phạm (`DELETE /users/{userId}`). |
| **Luồng thay thế** | Khi cần làm mới môi trường kiểm thử nội bộ, Quản trị viên có thể gọi phân hệ bảo trì (`ResetController` `/api/admin/reset/all`). |
| **Luồng ngoại lệ** | Mọi tài khoản không phải `ADMIN` truy cập `/api/admin/**`: từ chối ngay lập tức với HTTP 403 Forbidden. |
| **Quy tắc nghiệp vụ** | Toàn bộ `AdminController` được gắn annotation `@PreAuthorize("hasRole('ADMIN')")` ở mức lớp. |

<p align="center"><em>Bảng 3. 18: Đặc tả Use Case UC-16 — Quản trị hệ thống, người dùng, thống kê và bảo trì</em></p>

## 3.4. Thiết kế Kiến trúc Phần mềm

### 3.4.1. Sơ đồ ngữ cảnh và kiến trúc tổng thể 3 tầng

Hệ thống ABC English tuân theo kiến trúc ứng dụng Web hiện đại gồm 3 tầng tách biệt (Presentation Layer – Application/Business Layer – Data & External AI Layer), giao tiếp qua giao thức HTTP/REST sử dụng định dạng JSON và bảo vệ bằng JWT (Hình 3. 4).

![Kiến trúc tổng thể 3 tầng ABC English](../diagrams/04_kien_truc_tong_the.svg)
<p align="center"><em>Hình 3. 4: Sơ đồ kiến trúc tổng thể 3 tầng hệ thống ABC English</em></p>

### 3.4.2. Kiến trúc phân lớp Backend và cấu trúc Module

Ở phía máy chủ (`backend/src/main/java/com/abcenglish/`), 144+ tệp mã nguồn Java (gồm 41 Controller, 39 Service, 44 Entity cùng các Repository, DTO, Security và Config) được tổ chức chặt chẽ theo mô hình phân lớp như minh họa ở Hình 3. 5:
- **Security Filter Layer:** Thực thi lọc chuỗi JWT trước khi chuyển tiếp vào DispatcherServlet.
- **Controller Layer:** Tiếp nhận HTTP Request, trích xuất `userId`/vai trò, kiểm tra đầu vào cơ bản và chuẩn hóa gói phản hồi (`ApiResponse<T>` hoặc cấu trúc Map thống nhất).
- **Service Layer:** Đóng gói toàn bộ logic nghiệp vụ (thuật toán SM-2, tổng hợp kế hoạch cá nhân hóa, quản lý phiên thi, quy trình chấm bài AI, Gamification), quản lý giao dịch `@Transactional` và giao tiếp HTTP bất đồng bộ qua `WebClient`.
- **Repository Layer & Entity Layer:** Giao tiếp trực tiếp với PostgreSQL qua Spring Data JPA / Hibernate ORM.

![Kiến trúc phân lớp Backend Spring Boot](../diagrams/05_kien_truc_backend_layered.svg)
<p align="center"><em>Hình 3. 5: Sơ đồ kiến trúc phân lớp Backend Spring Boot và các phân hệ nghiệp vụ</em></p>

### 3.4.3. Kiến trúc Frontend và thích ứng Mobile-First

Ứng dụng giao diện React 18 tại `frontend/src/` áp dụng cấu trúc phân lớp theo chức năng (Hình 3. 6):
- **Tầng Khởi tạo & Bảo vệ (`App.js`, `AuthContext`, `ThemeContext`, `QueryClientProvider`):** Bao bọc định tuyến và trạng thái đăng nhập/giao diện toàn cục.
- **Tầng Điều hướng & Khung bố cục (`Layout.jsx`, `BottomTabBar.jsx`, `MobileDrawer.jsx`, `GlobalSearchModal.jsx`):** Tự động chuyển đổi linh hoạt giữa Sidebar truyền thống trên Desktop (`> 768 px`) và bộ đôi Mobile Header + Bottom Tab Bar + Drawer trượt trên thiết bị di động (`<= 768 px`), đi kèm phím tắt tìm kiếm nhanh `Ctrl+K`.
- **Tầng API & Service Worker (`api.js`, `aiExerciseApi.js`, `sw.js`, `manifest.json`):** Tập trung toàn bộ 20+ nhóm hàm gọi API kèm Interceptor tự động gắn Bearer Token.

![Kiến trúc Frontend React và thích ứng Mobile-First](../diagrams/06_kien_truc_frontend_mobile.svg)
<p align="center"><em>Hình 3. 6: Sơ đồ kiến trúc Frontend React 18 và thành phần thích ứng Mobile-First</em></p>

### 3.4.4. Luồng xác thực JWT và kiểm soát phân quyền Spring Security

Cơ chế xác thực phi trạng thái và kiểm soát phân quyền hai tầng được thiết kế theo trình tự xử lý thể hiện tại Hình 3. 7:

1. Người dùng gửi yêu cầu kèm tiêu đề `Authorization: Bearer <token>`.
2. `JwtAuthenticationFilter` bỏ qua kiểm tra token nếu header trống hoặc không đúng tiền tố `Bearer `, chuyển tiếp cho bộ lọc tiếp theo đánh giá luật `permitAll()`/`authenticated()`.
3. Khi có token, `JwtService` giải mã bằng khóa bí mật HMAC-SHA256 (`HS256`), kiểm tra hạn sử dụng `exp`, trích xuất `username` và đối chiếu `CustomUserDetailsService`.
4. Nếu hợp lệ, đối tượng `UsernamePasswordAuthenticationToken` mang quyền `ROLE_<STUDENT|TEACHER|ADMIN>` được nạp vào `SecurityContextHolder` chỉ trong phạm vi một request.
5. Ở tầng phương thức, Spring Security kiểm tra `@PreAuthorize` trước khi chạy thân hàm Controller; nếu vi phạm vai trò sẽ trả mã lỗi chuẩn HTTP 403 Forbidden.

![Luồng xác thực JWT và kiểm soát phân quyền](../diagrams/07_luong_xac_thuc_jwt.svg)
<p align="center"><em>Hình 3. 7: Luồng xác thực JWT phi trạng thái và kiểm soát truy cập Spring Security</em></p>

## 3.5. Thiết kế Hành vi, Tương tác và Thuật toán

### 3.5.1. Sơ đồ lớp miền thực thể cốt lõi

Hình 3. 8 mô tả sơ đồ lớp rút gọn các thực thể trung tâm xoay quanh bốn trục nghiệp vụ chính: **Người dùng & Hồ sơ cá nhân hóa** (`User`, `UserLearningProfile`, `UserMistake`), **Học liệu & Từ vựng** (`Course`, `Lesson`, `VocabularyWord`, `SavedWord`), **Khảo thí & Đánh giá** (`Test`, `TestSection`, `TestQuestion`, `TestSession`, `TestAnswer`, `TestResult`) và **Động lực & Hỗ trợ** (`DailyChallenge`, `UserChallenge`, `LearningPath`, `AIChatHistory`). Chi tiết đầy đủ thuộc tính của tất cả 44 thực thể được trình bày trong Từ điển dữ liệu ở Phụ lục A.

![Sơ đồ lớp miền thực thể cốt lõi](../diagrams/08_class_diagram_core.svg)
<p align="center"><em>Hình 3. 8: Sơ đồ lớp (Class Diagram) miền thực thể cốt lõi của hệ thống</em></p>

### 3.5.2. Sơ đồ hoạt động: Quy trình học cá nhân hóa và Sổ tay lỗi sai

Sơ đồ hoạt động ở Hình 3. 9 thể hiện vòng lặp khép kín giúp người học thích ứng tiến độ mỗi ngày: bắt đầu từ khâu đánh giá trình độ hoặc hồ sơ mục tiêu, hệ thống đồng thời kiểm tra thẻ SM-2 đến hạn và lỗi sai tồn đọng trong `UserMistake` để tổng hợp 3 nhiệm vụ vi mô. Sau khi hoàn thành nhiệm vụ sửa lỗi hoặc luyện từ vựng, trạng thái lỗi sai và chỉ số năng lực kỹ năng được cập nhật ngược lại vào cơ sở dữ liệu phục vụ cho chu kỳ ngày kế tiếp.

![Sơ đồ hoạt động quy trình cá nhân hóa và Sổ tay lỗi sai](../diagrams/09_activity_ca_nhan_hoa.svg)
<p align="center"><em>Hình 3. 9: Sơ đồ hoạt động quy trình học cá nhân hóa và xử lý Sổ tay lỗi sai</em></p>

### 3.5.3. Sơ đồ hoạt động: Luyện tập AI 4 kỹ năng và Chấm điểm tự động

Hình 3. 10 mô tả luồng rẽ nhánh giữa kỹ năng Viết (nhập văn bản) và kỹ năng Nói (thu âm giọng nói gửi qua Groq Whisper Speech-to-Text để tạo transcript), trước khi hội tụ về bước tổng hợp Prompt có cấu trúc gửi LLM (`qwen/qwen3.8-27b`), phân tích JSON an toàn (có cơ chế fallback nếu thiếu khóa API hoặc sai định dạng) và ghi nhận kết quả đánh giá.

![Sơ đồ hoạt động luyện tập AI 4 kỹ năng và chấm điểm](../diagrams/10_activity_ai_cham_diem.svg)
<p align="center"><em>Hình 3. 10: Sơ đồ hoạt động phân hệ luyện tập AI và chấm điểm tự động Writing/Speaking</em></p>

### 3.5.4. Sơ đồ tuần tự: Thi trực tuyến & Chấm điểm AI và Ôn tập SM-2

Hai quy trình tương tác phức tạp nhất của hệ thống được đặc tả theo trình tự thời gian thông qua Sơ đồ tuần tự (Sequence Diagram):

- **Hình 3. 11:** Mô tả đầy đủ quá trình Học viên khởi tạo phiên thi `TestSession`, lưu nháp đáp án theo thời gian thực khi chuyển câu, nộp bài kết thúc phiên, kích hoạt `TestAIGradingService` gọi Groq AI chấm phần tự luận/nói và lưu đồng bộ xuống `TestResult` + `TestQuestionResult`.
- **Hình 3. 12:** Mô tả tương tác giữa Giao diện Flashcard React, `FlashcardController`/`SavedWordController`, `SavedWordService` và PostgreSQL khi tải bộ thẻ đến hạn trong ngày và thực thi cập nhật tham số thuật toán SM-2 sau mỗi lần học viên đánh giá thẻ.

![Sơ đồ tuần tự thi trực tuyến và chấm bài AI](../diagrams/11_sequence_thi_va_cham_ai.svg)
<p align="center"><em>Hình 3. 11: Sơ đồ tuần tự quy trình thi trực tuyến có lưu nháp và chấm bài AI</em></p>

![Sơ đồ tuần tự ôn tập Flashcard SM-2](../diagrams/12_sequence_sm2_flashcard.svg)
<p align="center"><em>Hình 3. 12: Sơ đồ tuần tự quy trình ôn tập Flashcard theo thuật toán SM-2</em></p>

### 3.5.5. Lưu đồ thuật toán SM-2 và Vòng đời trạng thái phiên thi `TestSession`

Hình 3. 13 kết hợp trực quan hai thiết kế lõi ở mức thuật toán và máy trạng thái:
- **Lưu đồ thuật toán SM-2 & Biến thể cài đặt (bên trái):** Mô tả quy tắc cập nhật chu kỳ lặp chuẩn SM-2 với ngưỡng chất lượng $q \ge 3$ cùng phép biến đổi sang 4 mức đánh giá thực tế (`again`, `hard`, `good`, `easy`) cài đặt trong `FlashcardService`.
- **Biểu đồ trạng thái `TestSession` (bên phải):** Mô tả 6 trạng thái hợp lệ của phiên thi trực tuyến trong enum `TestStatus` (`NOT_STARTED`, `IN_PROGRESS`, `SECTION_COMPLETED`, `SUBMITTED`, `TIMED_OUT`, `ABANDONED`) và các sự kiện chuyển trạng thái như bắt đầu đếm giờ, hoàn thành từng phần, chủ động nộp bài, hết thời gian hệ thống tự nộp hoặc hủy phiên thi.

![Lưu đồ thuật toán SM-2 và Trạng thái phiên thi TestSession](../diagrams/13_flowchart_sm2_state_session.svg)
<p align="center"><em>Hình 3. 13: Lưu đồ thuật toán lặp lại ngắt quãng SM-2 và sơ đồ trạng thái phiên thi TestSession</em></p>

## 3.6. Thiết kế Cơ sở dữ liệu

### 3.6.1. Mô hình thực thể kết hợp (ERD) tổng thể và phân rã

Cơ sở dữ liệu thực tế của ABC English trên PostgreSQL (`abcenglish`) gồm **44 bảng và 515 cột**. Nhằm bảo đảm độ rõ nét học thuật, lược đồ ERD được chia thành hai góc nhìn chuyên sâu:
- **Hình 3. 14:** Mô hình ERD tập trung vào cụm **Người dùng, Cá nhân hóa AI, Từ vựng SM-2, Giao tiếp và Gamification** (`users`, `password_reset_tokens`, `user_learning_profiles`, `user_mistakes`, `vocabulary_words`, `saved_words`, `ai_chat_history`, `daily_challenges`, `user_challenges`, `user_badges`, `notifications`, `mentor_assignments`, `chat_messages`).
- **Hình 3. 15:** Mô hình ERD phân hệ **Học liệu khóa học, Bài tập, Story Mode, Thi trực tuyến và Diễn đàn** (`courses`, `lessons`, `lesson_contents`, `video_subtitles`, `lesson_vocabulary`, `lesson_progress`, `user_progress`, `lesson_completion_settings`, `certificates`, `exercises`, `exercise_questions`, `exercise_submissions`, `stories`, `story_steps`, `user_story_progress`, `tests`, `test_sections`, `test_questions`, `test_sessions`, `test_answers`, `test_results`, `test_question_results`, `mini_tests`, `mini_test_questions`, `mini_test_results`, `lesson_tests`, `lesson_test_results`, `forum_posts`, `forum_comments`, `forum_upvotes`, `quiz_results`).

![ERD tổng thể Người dùng - Cá nhân hóa - AI](../diagrams/14_erd_tong_the.svg)
<p align="center"><em>Hình 3. 14: Mô hình thực thể kết hợp (ERD) phân hệ Người dùng, Cá nhân hóa AI và Gamification</em></p>

![ERD phân hệ Học liệu - Thi - Diễn đàn](../diagrams/15_erd_hoc_lieu_va_thi.svg)
<p align="center"><em>Hình 3. 15: Mô hình thực thể kết hợp (ERD) phân hệ Học liệu, Story Mode, Thi trực tuyến và Cộng đồng</em></p>

### 3.6.2. Mô hình dữ liệu logic, vật lý và bảng quan hệ các thực thể chính

Một đặc điểm kiến trúc quan trọng được phát hiện khi kiểm tra trực tiếp lược đồ PostgreSQL (`pg_schema.json`) là thiết kế **liên kết logic theo ID (`user_id`, `course_id`, `lesson_id`, `test_id`, `session_id`)** được Hibernate/JPA ánh xạ rộng rãi trên phần lớn các bảng để tăng tính linh hoạt khi chèn dữ liệu khởi tạo (`SeedDataImporter`) và bảo trì dữ liệu cục bộ; trong khi quan hệ khóa ngoại vật lý cứng (`FOREIGN KEY`) được khai báo rõ cho cặp cha–con chặt chẽ `story_steps.story_id -> stories.id`. Song song đó, nhiều cột khóa tự nhiên và cặp duy nhất được đặt ràng buộc `UNIQUE` ở tầng vật lý nhằm bảo toàn tính duy nhất dữ liệu như `users.username`, `users.email`, `user_learning_profiles.user_id`, `lesson_completion_settings.lesson_id`, `certificates.certificate_code` và cặp `(course_id, user_id)` trong `certificates`.

Bảng 3. 19 tổng hợp phân nhóm toàn bộ 44 bảng CSDL thực tế trong PostgreSQL kèm vai trò và mối liên kết nghiệp vụ (đặc tả chi tiết từng cột và kiểu dữ liệu của cả 44 bảng xem đầy đủ tại **Phụ lục A**).

| STT | Phân hệ nghiệp vụ | Các bảng thuộc phân hệ (Tổng: 44 bảng) | Ràng buộc và liên kết trọng tâm |
| :---: | :--- | :--- | :--- |
| 1 | Tài khoản, Cố vấn & Giao tiếp (5 bảng) | `users`, `password_reset_tokens`, `mentor_assignments`, `chat_messages`, `notifications` | `users.id` là khóa trung tâm liên kết `user_id` trên các bảng khác; `users.username` và `users.email` là UNIQUE; `mentor_assignments` ghép cặp `(mentor_id, student_id)`. |
| 2 | Cá nhân hóa AI & Trợ lý ảo (3 bảng) | `user_learning_profiles`, `user_mistakes`, `ai_chat_history` | `user_learning_profiles.user_id` UNIQUE (quan hệ 1-1 với `users`); `user_mistakes` lưu câu sai kèm `error_tag` và cờ `resolved`. |
| 3 | Khóa học, Bài học & Chứng chỉ (9 bảng) | `courses`, `lessons`, `lesson_contents`, `video_subtitles`, `lesson_vocabulary`, `lesson_completion_settings`, `lesson_progress`, `user_progress`, `certificates` | `lessons.course_id` $\rightarrow$ `courses.id`; `lesson_contents`, `video_subtitles`, `lesson_vocabulary` và `lesson_completion_settings` (UNIQUE `lesson_id`) tham chiếu `lesson_id`; `certificates` có UNIQUE `certificate_code` và `(course_id, user_id)`. |
| 4 | Từ vựng & Flashcard SM-2 (2 bảng) | `vocabulary_words`, `saved_words` | `saved_words` lưu `user_id` + `vocabulary_id` cùng `interval_days`, `next_review_date` cho thuật toán SM-2. |
| 5 | Story Mode tương tác (3 bảng) | `stories`, `story_steps`, `user_story_progress` | Ràng buộc khóa ngoại vật lý `story_steps.story_id` $\rightarrow$ `stories.id`; tiến trình theo `(user_id, story_id)`. |
| 6 | Bài tập, Mini-test & Khảo thí trực tuyến (16 bảng) | `exercises`, `exercise_questions`, `exercise_submissions`, `lesson_tests`, `lesson_test_results`, `mini_tests`, `mini_test_questions`, `mini_test_results`, `tests`, `test_sections`, `test_questions`, `test_sessions`, `test_answers`, `test_results`, `test_question_results`, `quiz_results` | `test_sections` và `test_questions` gắn với `test_id`; `test_answers` và `test_results` gắn với `test_sessions.id`; kết quả chấm AI lưu trong `test_question_results`; `mini_test_questions` gắn với `mini_test_id`. |
| 7 | Gamification & Diễn đàn cộng đồng (6 bảng) | `daily_challenges`, `user_challenges`, `user_badges`, `forum_posts`, `forum_comments`, `forum_upvotes` | `user_challenges` liên kết `user_id` và `challenge_id`; `forum_comments` tham chiếu `post_id`; `forum_upvotes` chống bình chọn trùng theo `(user_id, target_type, target_id)`. |

<p align="center"><em>Bảng 3. 19: Danh mục phân nhóm 44 bảng cơ sở dữ liệu PostgreSQL và liên kết cốt lõi</em></p>

Từ quá trình phân tích thiết kế CSDL, một lưu ý kỹ thuật quan trọng được ghi nhận để phục vụ kiểm thử và nâng cấp ở Chương 5: một số cột lưu chuỗi JSON kết quả bài làm như `lesson_test_results.answers_json` và `test_results.question_results` hiện đang dùng kiểu `VARCHAR(255)` mặc định của Hibernate thay vì `TEXT`, có thể gây tràn độ dài nếu bài kiểm tra có quá nhiều câu hỏi chi tiết. Việc phát hiện sớm từ lược đồ vật lý là cơ sở quý giá giúp hoàn thiện thiết kế trước khi vận hành quy mô lớn.
