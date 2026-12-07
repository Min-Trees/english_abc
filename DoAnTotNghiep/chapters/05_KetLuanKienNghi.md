# CHƯƠNG 5. KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

## 5.1. Kết luận chung và đánh giá mức độ hoàn thành

Đồ án tốt nghiệp với đề tài *"Xây dựng Nền tảng Học Tiếng Anh Trực tuyến Tích hợp Trí tuệ Nhân tạo và Lộ trình Cá nhân hóa (ABC English)"* đã giải quyết trọn vẹn bài toán thiết kế và hiện thực hóa một hệ thống E-Learning hiện đại theo kiến trúc tách biệt Backend – Frontend, kết hợp giữa hệ thống quản lý học liệu chuẩn CEFR (A1–C2), thuật toán lặp lại ngắt quãng SM-2 và các mô hình trí tuệ nhân tạo hỗ trợ đa kỹ năng.

Từ quá trình đối chiếu trực tiếp toàn bộ mã nguồn (`backend/` và `frontend/`), lược đồ cơ sở dữ liệu PostgreSQL (`44` bảng, `515` cột), kết quả kiểm thử tự động (`206` ca kiểm thử đạt 100%) và kiểm chứng vận hành thực tế trên trình duyệt Desktop/Mobile, mức độ hoàn thành các mục tiêu của đề tài được tổng hợp khách quan trong Bảng 5. 1.

| STT | Mục tiêu / Phân hệ | Minh chứng thực tế trong mã nguồn và CSDL | Trạng thái hoàn thành |
| :---: | :--- | :--- | :--- |
| 1 | Kiến trúc RESTful Backend Java 17 / Spring Boot 3.2.5 & CSDL PostgreSQL | 41 Controller (270 endpoints), 39 Service, 44 Entity, 44 bảng/515 cột trên `abcenglish` | **Hoàn thành** |
| 2 | Xác thực JWT phi trạng thái & Phân quyền RBAC | `JwtService` (HS256, JJWT 0.12.5), `JwtAuthenticationFilter`, BCrypt, `@PreAuthorize` tại `AdminController` & `TeacherContentController`; 13/13 test phân quyền đạt | **Hoàn thành** |
| 3 | Kho học liệu Khóa học, Bài học, Story Mode & Chứng chỉ | 11 khóa học, 113 bài học, 290 từ bài học, `stories`/`story_steps`, `CertificateController` | **Hoàn thành** |
| 4 | Kho từ vựng CEFR & Flashcard lặp lại ngắt quãng SM-2 | 11.085 từ vựng (8.734 từ có nghĩa tiếng Việt chuẩn), `SavedWordService`, `FlashcardController`, 13/13 test SM-2 đạt | **Hoàn thành** |
| 5 | Trung tâm Cá nhân hóa AI (`AI Adaptive Hub`) & Sổ tay lỗi sai | `PersonalizationService`, `user_learning_profiles`, `user_mistakes`, nhiệm vụ vi mô 3 phần & tái luyện tập lỗi sai | **Hoàn thành** *(cần siết lại phân quyền JWT ở bước sau)* |
| 6 | Tích hợp Groq AI (`qwen/qwen3.8-27b`, `whisper-large-v3-turbo`) cho chấm bài & sinh bài tập | `AIService`, `AIGradingService`, `AIExerciseService`, `TestAIGradingService`, `SpeechService` kèm cơ chế fallback an toàn | **Hoàn thành** *(phụ thuộc `GROQ_API_KEY` khi chạy chế độ AI thật)* |
| 7 | Khảo thí trực tuyến 4 kỹ năng & Phiên thi `TestSession` | 27 bài tập (1.079 câu), 4 bài thi, 16 phiên thi, bộ đếm ngược & autosave `answersJson` | **Hoàn thành** |
| 8 | Gamification, Thử thách hàng ngày, Diễn đàn & Xếp hạng | 10 thử thách hàng ngày, XP/Streak/Badges, Forum + kiểm tra ngữ pháp AI; 43/43 test Forum & 13/13 test Leaderboard đạt | **Hoàn thành** |
| 9 | Giao diện React 18 Desktop & Tối ưu hóa Mobile-First + PWA | 18 ảnh chụp giao diện thực tế (Desktop `1440×900` và Mobile `390×844`), `BottomTabBar`, `MobileDrawer`, Design Tokens Dark/Light, 34/34 Jest test đạt | **Hoàn thành** |
| 10 | Quên mật khẩu qua Email SMTP, Social OAuth2, Chat thời gian thực WebSocket & Redis Cache | OTP lưu DB và trả trực tiếp qua JSON để demo; `socialLogin` trả HTTP 501; Chat dùng REST polling; Redis tắt health check | **Mức dự phòng / Chưa kích hoạt** |

<p align="center"><em>Bảng 5. 1: Đánh giá mức độ hoàn thành các mục tiêu và chức năng của đề tài</em></p>

## 5.2. Những hạn chế còn tồn tại và rủi ro kỹ thuật

Bên cạnh những kết quả đạt được, việc kiểm toán trung thực toàn bộ mã nguồn và cơ sở dữ liệu cho thấy hệ thống vẫn còn một số hạn chế và rủi ro kỹ thuật cần giải quyết trước khi triển khai thương mại quy mô rộng:

1. **Lỗ hổng phân quyền ở một số endpoint mở rộng:** Trong `ApplicationConfig.java`, các đường dẫn `/api/personalization/**` và `/api/flashcards/**` hiện được cấu hình `permitAll()`, đồng thời `PersonalizationController` tự gán `userId = 1L` khi không tìm thấy JWT nhằm thuận tiện kiểm thử nhanh. Tương tự, `CourseManagementController` và `LessonManagementController` mới chỉ kiểm tra người dùng đã đăng nhập (`userId != null`) chứ chưa gắn `@PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")`, dẫn đến nguy cơ học viên có thể thao tác vào API biên soạn học liệu nếu gọi trực tiếp ngoài giao diện.
2. **Thành phần hạ tầng thời gian thực và gửi thư chưa được kích hoạt thật:** Dù đã khai báo thư viện `spring-boot-starter-websocket`, `spring-boot-starter-data-redis` và `spring-boot-starter-mail` trong `pom.xml`, hệ thống thực tế vẫn sử dụng REST polling cho thông báo/nhắn tin, tắt kiểm tra Redis (`management.health.redis.enabled=false`) và trả mã OTP quên mật khẩu trực tiếp trong phản hồi JSON của API `/api/auth/forgot-password`. Khi đưa ra môi trường công khai (*Production*), hành vi trả OTP qua JSON là rủi ro bảo mật nghiêm trọng cần loại bỏ ngay.
3. **Giới hạn độ dài kiểu cột lưu chuỗi JSON trong một số bảng kết quả:** Kiểm tra trực tiếp lược đồ PostgreSQL cho thấy một số cột lưu cấu trúc JSON như `lesson_test_results.answers_json` hay `test_results.question_results` đang mang kiểu `VARCHAR(255)` mặc định do thiếu chú thích `@Column(columnDefinition = "TEXT")` ở lớp Entity. Nếu bài kiểm tra có danh sách câu trả lời dài, thao tác ghi có thể gặp lỗi cắt chuỗi hoặc ngoại lệ SQL.
4. **Dữ liệu học liệu và thuật toán đánh giá đầu vào còn điểm chưa đồng nhất:** Khoảng 21% từ vựng nâng cao trong 11.085 từ hiện sử dụng nhãn nghĩa tiếng Việt dự phòng theo chủ đề thay vì giải nghĩa chi tiết từng từ. Ngoài ra, `PlacementController` đang dùng ngân hàng cố định 15 câu hỏi chưa có tính năng thích ứng theo câu trả lời đúng/sai liên tiếp (IRT), và `RecommendationService` cũ vẫn giữ dữ liệu thống kê mẫu song song với `PersonalizationService` mới.
5. **Phụ thuộc dịch vụ AI bên thứ ba và chi phí suy luận:** Việc chấm điểm Writing/Speaking và sinh bài tập động phụ thuộc trực tiếp vào độ sẵn sàng và giới hạn lưu lượng (*rate limit*) của Groq Cloud API. Dù hệ thống đã có hàm *fallback*, chất lượng phản hồi ở chế độ fallback chỉ mang tính ước lượng cấu trúc thay vì phân tích ngữ nghĩa sâu như LLM.

## 5.3. Kiến nghị và hướng phát triển trong tương lai

Để khắc phục triệt để các hạn chế nêu trên và nâng tầm hệ thống thành sản phẩm giáo dục trực tuyến hoàn chỉnh, hướng phát triển được đề xuất theo ba giai đoạn rõ ràng:

### 5.3.1. Giai đoạn ngắn hạn (Hoàn thiện bảo mật và tính ổn định vận hành)

- Siết chặt `ApplicationConfig`: xóa `permitAll()` khỏi `/api/personalization/**` và `/api/flashcards/**`, loại bỏ cơ chế fallback `userId = 1L`, đồng thời bổ sung `@PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")` cho `CourseManagementController` và `LessonManagementController`.
- Cấu hình dịch vụ SMTP thực tế (hoặc dịch vụ gửi mail qua API) cho `AuthService.forgotPassword` để gửi OTP tới hộp thư người dùng và tuyệt đối không trả OTP trong JSON phản hồi; đồng thời kích hoạt luồng đăng nhập OAuth2 (Google/GitHub) thay cho mã HTTP 501 hiện tại.
- Bổ sung script di trú dữ liệu (Flyway/Liquibase) chuyển đổi toàn bộ các cột JSON (`answers_json`, `question_results`) sang kiểu `TEXT` hoặc `JSONB` của PostgreSQL, kết hợp tối ưu chỉ mục (`INDEX`) trên các cột khóa tìm kiếm như `user_id`, `next_review_date`, `error_tag`.
- Bổ sung kiểm thử tích hợp cho `PlacementController`, `PersonalizationController` và kịch bản giả lập phản hồi mạng Groq API bằng MockWebServer.

### 5.3.2. Giai đoạn trung hạn (Nâng cấp trải nghiệm thời gian thực và hiệu năng)

- Kích hoạt **Redis** làm tầng bộ nhớ đệm phân tán (*Distributed Cache*) cho danh mục khóa học, kho 11.085 từ vựng và bảng xếp hạng (Leaderboard), giúp giảm tải truy vấn lặp lại lên PostgreSQL.
- Hiện thực hóa kênh giao tiếp **WebSocket/STOMP** cho `ChatController` và `NotificationController` nhằm cung cấp thông báo tức thì và phòng trao đổi trực tiếp giữa Cố vấn và Học viên không cần polling định kỳ.
- Bổ sung trang biên dịch hoàn chỉnh 100% nghĩa tiếng Việt, từ loại và file âm thanh chuẩn bản ngữ cho 21% từ vựng còn lại trong `vocabulary_words`.

### 5.3.3. Giai đoạn dài hạn (Cá nhân hóa chuyên sâu dựa trên dữ liệu học tập)

- Thay thế ngân hàng 15 câu cố định ở `PlacementController` bằng mô hình **Kiểm tra thích ứng trên máy tính (Computerized Adaptive Testing — CAT / IRT)** giúp định vị chính xác trình độ CEFR chỉ qua ít câu hỏi hơn nhưng độ phân biệt cao hơn.
- Áp dụng mô hình **Theo dõi tri thức (Knowledge Tracing — BKT/DKT)** trên tập dữ liệu `user_mistakes` và `test_question_results` để dự đoán xác suất quên từng cấu trúc ngữ pháp của mỗi học viên, tự động kích hoạt bài luyện sửa lỗi trước khi điểm yếu tái diễn.
- Phát triển ứng dụng di động đa nền tảng hoặc nâng cấp hoàn chỉnh **PWA Offline Sync** (sử dụng IndexedDB trên trình duyệt kết hợp Service Worker) cho phép người học ôn tập Flashcard SM-2 ngay cả khi không có kết nối Internet và tự động đồng bộ lại máy chủ khi có mạng.
