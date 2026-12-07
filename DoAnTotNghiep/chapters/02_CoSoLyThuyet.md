# CHƯƠNG 2. CƠ SỞ LÝ THUYẾT VÀ CÔNG NGHỆ SỬ DỤNG

Chương này hệ thống hóa các cơ sở lý thuyết về giáo dục thích ứng, thuật toán tối ưu trí nhớ và xử lý ngôn ngữ tự nhiên làm nền tảng thiết kế cho ABC English, đồng thời phân tích chi tiết các công nghệ Backend, Cơ sở dữ liệu, Frontend và công cụ triển khai thực tế đang vận hành trong mã nguồn dự án.

## 2.1. Cơ sở lý thuyết liên quan

### 2.1.1. Mô hình học trực tuyến thích ứng (Adaptive E-Learning) và khung năng lực CEFR

Khung tham chiếu trình độ ngoại ngữ chung châu Âu (**CEFR**) được Hội đồng châu Âu ban hành nhằm chuẩn hóa việc mô tả năng lực ngôn ngữ theo 6 cấp độ tăng dần: **A1** (Căn bản), **A2** (Sơ cấp), **B1** (Trung cấp), **B2** (Trung cấp cao), **C1** (Cao cấp) và **C2** (Thành thạo) [1]. Trong hệ thống ABC English, CEFR đóng vai trò trục phân loại thống nhất cho cả người dùng (`User.Level`), khóa học (`Course.Level`), từ vựng (`VocabularyWord.Level`), bài tập và ngân hàng câu hỏi kiểm tra đầu vào.

Khác với E-Learning tĩnh áp dụng cùng một giáo trình cho mọi đối tượng, mô hình **học tập thích ứng (Adaptive E-Learning)** điều chỉnh nội dung, độ khó và trình tự nhiệm vụ theo ba nguồn tín hiệu chính [5]:

1. **Hồ sơ năng lực đầu vào và mục tiêu (`UserLearningProfile`):** Ghi nhận trình độ hiện tại, trình độ mục tiêu (mặc định hướng tới cấp cao hơn như C2 hoặc tùy chỉnh), cam kết thời gian học mỗi ngày (phút/ngày) và trọng số năng lực ở 4 kỹ năng Nghe – Nói – Đọc – Viết.
2. **Lịch sử tương tác và lỗ hổng kiến thức (`UserMistake`):** Mọi câu trả lời sai trong quá trình làm bài tập hoặc kiểm tra được lưu lại thành các bản ghi lỗi sai theo phân loại chuyên mục, giúp hệ thống phát sinh nhiệm vụ "Sửa lỗi sai" ưu tiên xử lý trước khi người học bước sang chủ đề mới.
3. **Nhiệm vụ vi mô (Micro-learning):** Chia nhỏ mục tiêu dài hạn thành các phiên học ngắn 5–20 phút mỗi ngày (ôn tập từ vựng mục tiêu, xử lý lỗi sai đọng lại, chinh phục một bài học theo chủ đề phù hợp), giúp giảm tải nhận thức và duy trì thói quen học tập liên tục.

### 2.1.2. Thuật toán lặp lại ngắt quãng (Spaced Repetition — SM-2) và Ngân hàng lỗi sai

Đường cong lãng quên (Forgetting Curve) do Hermann Ebbinghaus đề xuất cho thấy trí nhớ ngắn hạn suy giảm theo hàm mũ nếu kiến thức không được gợi nhắc đúng thời điểm. Thuật toán **SuperMemo 2 (SM-2)** do Piotr Wozniak công bố năm 1990 tối ưu hóa khoảng thời gian giữa các lần ôn tập dựa trên độ khó chủ quan của từng thẻ từ vựng [4].

Trong một thẻ từ vựng đã lưu (`SavedWord`), trạng thái ghi nhớ được biểu diễn bởi ba tham số: số lần lặp thành công liên tiếp $n$ (`repetitions`), khoảng cách ngày tới lần ôn tiếp theo $I$ (`intervalDays`) và hệ số dễ $EF$ (`easeFactor`, giá trị khởi tạo $EF_0 = 2.5$, ngưỡng dưới $EF_{\min} = 1.3$). Khi người học đánh giá chất lượng ghi nhớ $q \in \{0, 1, 2, 3, 4, 5\}$, thuật toán cập nhật trạng thái theo quy tắc:

$$EF' = \max\Big(1.3,\; EF + \big(0.1 - (5 - q)(0.08 + (5 - q)\cdot 0.02)\big)\Big)$$

Với trường hợp nhớ đạt yêu cầu ($q \ge 3$):
- Nếu $n = 0$: $I_1 = 1$ ngày;
- Nếu $n = 1$: $I_2 = 6$ ngày;
- Nếu $n \ge 2$: $I_n = \operatorname{round}(I_{n-1} \cdot EF')$;
- Tăng $n \leftarrow n + 1$.

Ngược lại, nếu người học quên hoặc trả lời kém ($q < 3$): hệ thống đặt lại $n = 0$, $I = 1$ ngày để thẻ xuất hiện lại sớm ngay trong chu kỳ kế tiếp mà vẫn giữ lại thông tin lịch sử phục vụ thống kê. Trong mã nguồn thực tế (`FlashcardService.java` và `SavedWordService.java`), hệ thống áp dụng mô hình biến thể đơn giản hóa dựa trên nguyên lý SM-2: người học đánh giá theo 4 mức độ (`again`, `hard`, `good`, `easy`) tương ứng hệ số cập nhật `intervalDays` lần lượt là đặt lại $1$ ngày, nhân $1.2$, nhân $2.0$ và nhân $2.5$, tự động tính `nextReviewDate` và đánh dấu đã thuộc từ (`learned = true`) khi đạt `correctCount >= 5` và `intervalDays >= 21` (trong `FlashcardService`) hoặc đạt `LEARNED_THRESHOLD` ở luồng `SavedWordService`. Cách tiếp cận này giữ giao diện đơn giản trên cả Desktop và Mobile mà vẫn duy trì hiệu ứng giãn cách ôn tập hiệu quả (tuy nhiên bảng `saved_words` hiện chưa lưu riêng hệ số $EF$ cho từng từ).

### 2.1.3. Mô hình ngôn ngữ lớn (LLM) và nhận diện giọng nói trong khảo thí ngoại ngữ

Các Mô hình Ngôn ngữ Lớn (**LLM**) xây dựng trên kiến trúc Transformer có khả năng hiểu ngữ cảnh sâu, phân tích lỗi ngữ pháp, đánh giá mạch lạc lập luận (Coherence & Cohesion) và gợi ý diễn đạt tự nhiên gần với người bản xứ [2]. Để ứng dụng hiệu quả vào bài toán học ngoại ngữ cần giải quyết hai thách thức kỹ thuật:

- **Tính cấu trúc của đầu ra (Structured Output):** Khác với chatbot tự do, tính năng chấm bài Writing (`AIGradingService`, `TestAIGradingService`) và sinh bài tập (`AIExerciseService`) yêu cầu mô hình trả về chuỗi JSON tuân theo lược đồ xác định gồm điểm từng tiêu chí, danh sách lỗi sai, câu sửa gợi ý và câu hỏi trắc nghiệm. Hệ thống sử dụng kỹ thuật thiết lập prompt vai trò hệ thống (*System Prompt Engineering*) kết hợp bộ lọc tách khối JSON an toàn và cơ chế *fallback* cục bộ khi AI trả về định dạng bất thường hoặc mất kết nối.
- **Đánh giá kỹ năng Nói đa tầng:** Đối với bài tập Speaking, giọng nói người dùng ghi từ trình duyệt được chuyển qua mô hình nhận diện giọng nói tự động **Whisper** (`whisper-large-v3-turbo` trên hạ tầng Groq) để thu được bản phiên âm văn bản (*Transcript*) chính xác cao ngay cả khi có nhiễu nền hoặc giọng không phải bản ngữ [3]. Sau đó, bản phiên âm này được đối chiếu với câu mục tiêu hoặc gửi tới LLM để chấm phát âm, độ trôi chảy và ngữ pháp.

### 2.1.4. Xác thực phi trạng thái JWT và kiểm soát truy cập dựa trên vai trò (RBAC)

**JSON Web Token (JWT — RFC 7519)** là chuẩn mở cho phép truyền tải an toàn thông tin xác nhận danh tính giữa các bên dưới dạng đối tượng JSON được ký số [6]. Một chuỗi JWT gồm ba phần phân tách bởi dấu chấm: *Header* (thuật toán ký, ví dụ HS256), *Payload* (chứa các *Claims* như `sub` là username, `userId`, `role`, thời điểm phát hành `iat` và thời hạn `exp`) và *Signature* (chữ ký HMAC-SHA256 tạo bởi khóa bí mật phía máy chủ).

Ưu điểm của kiến trúc JWT phi trạng thái (*Stateless*) trong các hệ thống RESTful API là máy chủ không cần lưu trữ phiên đăng nhập trong bộ nhớ RAM (HTTP Session), giúp dễ dàng mở rộng chiều ngang nhiều instance và tương thích tự nhiên với ứng dụng Single Page Application (React) lẫn Progressive Web App trên di động. Kết hợp với mô hình **Role-Based Access Control (RBAC)** [7], hệ thống gán mỗi tài khoản một vai trò (`STUDENT`, `TEACHER`, `ADMIN`) và thực thi kiểm soát truy cập ở hai tầng:
1. **Tầng cấu hình đường dẫn HTTP (`SecurityFilterChain`):** Ràng buộc xác thực cho các nhóm endpoint nhạy cảm hoặc mở công khai tài nguyên đọc học liệu.
2. **Tầng phương thức (`@PreAuthorize`):** Kiểm tra quyền chi tiết theo vai trò trước khi thực thi logic nghiệp vụ tại Controller (ví dụ `@PreAuthorize("hasRole('ADMIN')")` ở `AdminController` hoặc `@PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")` ở `TeacherContentController`).

## 2.2. Công nghệ Backend và Cơ sở dữ liệu

### 2.2.1. Ngôn ngữ lập trình Java 17 và Framework Spring Boot 3.2.5

Backend của hệ thống được xây dựng trên nền tảng **Java 17 (LTS)** và **Spring Boot 3.2.5** (khai báo trong `backend/pom.xml`) [8]. Java 17 cung cấp kiểu bản ghi dữ liệu gọn nhẹ (*Text Blocks*, *Pattern Matching*, *Stream API* cải tiến), quản lý bộ nhớ ổn định và hiệu năng cao cho các tác vụ xử lý đồng thời. Spring Boot 3.2.5 áp dụng nguyên lý đảo ngược điều khiển (*Inversion of Control — IoC*) và tiêm phụ thuộc (*Dependency Injection*), tự động cấu hình máy chủ nhúng Apache Tomcat, quản lý giao dịch `@Transactional`, kiểm tra tính hợp lệ dữ liệu (`spring-boot-starter-validation`) và tổ chức mã nguồn theo kiến trúc 3 lớp chặt chẽ: **Controller $\rightarrow$ Service $\rightarrow$ Repository**.

### 2.2.2. Spring Security, JJWT 0.12.5 và mã hóa mật khẩu BCrypt

Tầng bảo mật kết hợp **Spring Security 6** (`spring-boot-starter-security`) với thư viện **JJWT 0.12.5** (`jjwt-api`, `jjwt-impl`, `jjwt-jackson`) [9]:
- Mật khẩu người dùng trước khi lưu xuống cơ sở dữ liệu được băm một chiều bằng thuật toán **BCrypt** (`BCryptPasswordEncoder`), tự động sinh chuỗi muối ngẫu nhiên (*Salt*) chống tấn công từ điển và bảng cầu vồng.
- Bộ lọc tùy biến `JwtAuthenticationFilter` kế thừa `OncePerRequestFilter` phân tích tiêu đề `Authorization: Bearer <token>`, xác thực chữ ký thông qua `JwtService`, nạp quyền `ROLE_<ROLE>` vào `SecurityContextHolder` với chính sách phiên `SessionCreationPolicy.STATELESS`.

### 2.2.3. Spring Data JPA, Hibernate ORM và Hệ quản trị CSDL PostgreSQL

Tầng truy cập dữ liệu sử dụng **Spring Data JPA** trên nền **Hibernate ORM** [10]. Việc sử dụng JPA cho phép ánh xạ trực tiếp 44 lớp thực thể Java (`@Entity`) sang các bảng quan hệ, sinh truy vấn tự động theo quy ước đặt tên phương thức (`findByUserIdOrderByCreatedAtDesc`) và viết truy vấn tối ưu JPQL/Native SQL khi cần thống kê phức tạp.

Hệ quản trị cơ sở dữ liệu chính của dự án là **PostgreSQL** (`abcenglish` trên cổng `5432`), đồng thời sử dụng **H2 Database** (in-memory, chế độ `create-drop` theo `@Profile("test")`) để cô lập dữ liệu khi chạy kiểm thử tự động. Bảng 2. 1 đối chiếu các phương án CSDL để lý giải việc lựa chọn PostgreSQL.

| Tiêu chí đánh giá | PostgreSQL (Lựa chọn chính) | MySQL | MongoDB (NoSQL) |
| :--- | :--- | :--- | :--- |
| Tính toàn vẹn quan hệ (ACID, Foreign Key) | Rất mạnh, hỗ trợ chuẩn SQL đầy đủ cho liên kết nhiều bảng (Khóa học – Bài học – Phiên thi) | Mạnh với InnoDB, nhưng ít tính năng nâng cao về kiểu mảng/JSONB so với PostgreSQL | Hạn chế ở các truy vấn Join nhiều bảng và ràng buộc tham chiếu phức tạp |
| Khả năng lưu trữ dữ liệu bán cấu trúc (JSON bài thi, lịch sử hội thoại) | Xuất sắc (hỗ trợ kiểu văn bản lớn, JSON/JSONB, chỉ mục linh hoạt) | Hỗ trợ JSON cơ bản | Rất tốt nhưng khó đảm bảo tính nhất quán bảng điểm và giao dịch tài khoản |
| Hỗ trợ trong hệ sinh thái Spring Boot & Docker | Tự nhiên qua `org.postgresql:postgresql` và `postgres:15-alpine` | Tốt qua MySQL Connector | Cần `spring-boot-starter-data-mongodb`, không dùng chung JPA |
| Kết hợp H2 cho môi trường kiểm thử | Tương thích cú pháp JPA/SQL tiêu chuẩn cao | Tương thích tốt | Không tương thích, phải dùng Mongo nhúng riêng |

<p align="center"><em>Bảng 2. 1: So sánh các hệ quản trị CSDL và lựa chọn PostgreSQL cho hệ thống</em></p>

### 2.2.4. Spring WebFlux (`WebClient`) và tích hợp Groq AI Cloud API

Thay vì dùng `RestTemplate` thế hệ cũ đang ở trạng thái bảo trì, Backend khai báo `spring-boot-starter-webflux` để sử dụng **`WebClient`** (`WebClient.Builder` khởi tạo trong `AppConfig`) thực hiện các cuộc gọi HTTP bất đồng bộ tới máy chủ **Groq Cloud API** (`https://api.groq.com/openai/v1`) [11]:
- **Tương tác LLM (`AIService`, `AIGradingService`, `AIExerciseService`, `TestAIGradingService`):** Gửi yêu cầu tới `/chat/completions` với mô hình mặc định `qwen/qwen3.8-27b` (cấu hình động qua biến môi trường `GROQ_API_MODEL`).
- **Nhận diện giọng nói (`SpeechService`):** Gửi yêu cầu `multipart/form-data` chứa tệp âm thanh (giới hạn tải lên tối đa 10 MB theo cấu hình `spring.servlet.multipart.max-file-size`) tới `/audio/transcriptions` với mô hình `whisper-large-v3-turbo`.

## 2.3. Công nghệ Frontend và Trải nghiệm người dùng

### 2.3.1. Thư viện React 18, React Router DOM 6 và TanStack React Query

Giao diện người dùng được phát triển theo kiến trúc ứng dụng trang đơn (SPA) bằng **React 18.2.0** [12]:
- **React Router DOM 6.22.0:** Tổ chức định tuyến khai báo cho hơn 25 đường dẫn nghiệp vụ từ Landing Page, Auth, Dashboard, AI Adaptive Hub, Học liệu, Thi trực tuyến, đến Cổng Giáo viên và Quản trị viên; tích hợp thành phần `PrivateRoute` kiểm tra ngữ cảnh đăng nhập và vai trò trước khi cho phép truy cập trang bảo vệ.
- **TanStack React Query 5.100.8:** Cấu hình tại lớp gốc `App.js` với `QueryClient` nhằm hỗ trợ quản lý trạng thái bất đồng bộ, bộ nhớ đệm truy vấn (`cache`) và tự động đồng bộ lại dữ liệu giao diện sau thao tác ghi, giảm các yêu cầu mạng lặp lại.
- **Context API (`AuthContext`, `ThemeContext`):** Quản lý trạng thái đăng nhập toàn cục (`user`, `token` lưu trong `localStorage`) và chế độ hiển thị Sáng/Tối đồng bộ với thuộc tính `data-theme`.

### 2.3.2. Giao tiếp HTTP qua Axios, Recharts và Hệ thống Design Tokens

- **Axios 1.6.7:** Đóng gói tập trung trong `frontend/src/api/api.js` (534 dòng) và `aiExerciseApi.js`, sử dụng *Request Interceptor* để tự động đính kèm header `Authorization: Bearer <token>` và *Response Interceptor* để xử lý lỗi HTTP 401/403 hoặc làm mới điều hướng nhất quán. Trong môi trường phát triển cục bộ trên cổng `3001`, tệp `setupProxy.js` sử dụng `http-proxy-middleware` chuyển tiếp mọi yêu cầu `/api/**` sang Backend cổng `8085`.
- **Recharts 3.8.1 & Lucide React 1.14.0:** Recharts cung cấp biểu đồ đường, biểu đồ cột và biểu đồ radar trực quan hóa xu hướng điểm số, phân bố 4 kỹ năng trên trang Tiến độ (`AnalyticsPage`) và Quản trị; Lucide React cung cấp bộ biểu tượng vector nhất quán, nhẹ.
- **Hệ thống Design Tokens CSS tùy biến:** Dự án sử dụng CSS thuần với biến thiết kế (`index.css`, `App.css`, `mobile-polish.css`) thay vì thư viện UI nặng nề như Material UI, giúp kiểm soát kích thước gói tải xuống, tốc độ phản hồi cảm ứng và thống nhất bảng màu Sáng/Tối.

### 2.3.3. Kiến trúc Mobile-First và Progressive Web App (PWA)

Nhằm giải quyết trải nghiệm chật chội trên màn hình điện thoại nhỏ (như `390x844 px`), hệ thống được nâng cấp theo triết lý **Mobile-First**:
- Tách nhóm thành phần chuyên biệt trong `src/components/mobile/` gồm **thanh điều hướng đáy cố định (`BottomTabBar`)** 5 nút truy cập nhanh, **ngăn kéo điều hướng trượt (`MobileDrawer`)**, **header gọn gàng** hiển thị nhanh chuỗi Streak và điểm XP, cùng hộp thoại tìm kiếm nhanh **Global Search Modal (`Ctrl+K`)** và trợ lý nổi **`FloatingAssistant`**.
- Tích hợp cấu hình **PWA** qua `public/manifest.json` và `public/sw.js` (Service Worker đăng ký trong `index.js`) cho phép lưu cache tài nguyên tĩnh cơ bản và cài đặt ứng dụng web lên màn hình chính điện thoại như một ứng dụng độc lập.

## 2.4. Công cụ phát triển, đóng gói và kiểm thử

- **Quản lý phụ thuộc & Build:** Apache Maven (Wrapper `mvnw` / `pom.xml`) cho Backend Java và npm (`react-scripts 5.0.1`) cho Frontend React. Biến môi trường cục bộ nạp tự động qua `dotenv-java 3.0.0`.
- **Đóng gói và triển khai:** Hệ thống cung cấp `docker-compose.yml` điều phối 3 container (`postgres:15-alpine`, Backend xây dựng multi-stage từ `eclipse-temurin:17-jdk-alpine`/`jre-alpine`, Frontend chạy trên `nginx:alpine` kèm cấu hình `frontend/nginx.conf` phục vụ SPA fallback và proxy `/api/`).
- **Kiểm thử tự động:** Backend sử dụng **JUnit 5**, **Mockito**, **Spring Security Test** và **MockMvc** (thông qua `spring-boot-starter-test`); Frontend sử dụng **Jest 27.5.1** và **React Testing Library**.
- **Quản lý mã nguồn:** Git và GitHub theo luồng làm việc phân nhánh và đồng bộ lịch sử commit.

## 2.5. Tổng hợp đánh giá mức độ phù hợp và trạng thái công nghệ

Một nguyên tắc quan trọng trong kiến trúc hệ thống là rà soát chính xác giữa **thư viện được khai báo** trong tập tin cấu hình (`pom.xml`, `package.json`, `application.properties`) và **mức độ sử dụng thực tế trong mã nguồn**. Bảng 2. 2 tổng hợp đầy đủ thực trạng này.

| Thành phần / Công nghệ | Phiên bản / Cấu hình | Vai trò thiết kế | Trạng thái sử dụng thực tế trong mã nguồn |
| :--- | :--- | :--- | :--- |
| Java & Spring Boot | Java 17 / `3.2.5` | Nền tảng RESTful API Backend | **Đang sử dụng tích cực** trên toàn bộ 41 Controller, 39 Service |
| PostgreSQL | `abcenglish` (`:5432`) | CSDL quan hệ chính | **Đang sử dụng tích cực** (44 bảng, 515 cột) |
| H2 Database | In-memory (`@Profile("test")`) | Cô lập dữ liệu kiểm thử | **Đang sử dụng tích cực** khi chạy `mvn test` (172 tests) |
| Spring Security + JJWT | `3.2.5` / `jjwt 0.12.5` | Xác thực JWT & phân quyền RBAC | **Đang sử dụng tích cực** (`JwtService`, `JwtAuthenticationFilter`) |
| Spring WebFlux (`WebClient`) | `3.2.5` | Gọi Groq Cloud AI & Whisper API | **Đang sử dụng tích cực** trong `AIService`, `SpeechService`, `AIExerciseService` |
| `dotenv-java` | `3.0.0` | Nạp biến môi trường từ `.env` | **Đang sử dụng tích cực** tại lớp khởi chạy ứng dụng |
| React & React Router DOM | `18.2.0` / `6.22.0` | Giao diện SPA và phân trang bảo vệ | **Đang sử dụng tích cực** trên toàn bộ các trang người dùng |
| Axios & TanStack React Query | `1.6.7` / `5.100.8` | Gọi API, interceptor & cache dữ liệu | **Đang sử dụng tích cực** (`api.js` và `App.js`) |
| Recharts & Lucide React | `3.8.1` / `1.14.0` | Biểu đồ tiến độ và hệ thống icon | **Đang sử dụng tích cực** trên Dashboard, Analytics, Admin |
| Spring WebSocket (`STOMP`) | `spring-boot-starter-websocket` | Kênh chat và thông báo thời gian thực | **Khai báo dự phòng**: chưa có lớp `@MessageMapping` xử lý; Chat & Notification hiện dùng REST polling |
| Spring Data Redis | `spring-boot-starter-data-redis` | Bộ nhớ đệm phân tán & session | **Chưa kích hoạt**: đã tắt kiểm tra health (`management.health.redis.enabled=false`) và chưa dùng trong Service |
| Spring Boot Starter Mail | `spring-boot-starter-mail` | Gửi email OTP khôi phục mật khẩu | **Chưa kích hoạt SMTP thật**: OTP lưu ở DB (`password_reset_tokens`) và trả trực tiếp qua JSON để phục vụ demo |
| Spring Boot Actuator | `spring-boot-starter-actuator` | Giám sát sức khỏe (`/actuator/health`) | **Đã cấu hình**, bị loại trừ ở profile `test` |

<p align="center"><em>Bảng 2. 2: Tổng hợp công nghệ, thư viện và trạng thái sử dụng thực tế trong hệ thống</em></p>

Nhận định tổng quan cho thấy tập công nghệ lõi gồm **Java 17 + Spring Boot 3.2.5 + PostgreSQL + React 18 + Groq Cloud API** hoàn toàn đáp ứng vững chắc yêu cầu về độ ổn định, tính mô-đun và khả năng mở rộng của hệ thống. Đồng thời, việc xác định rõ các thành phần đang ở trạng thái dự phòng như Redis, WebSocket và SMTP giúp đánh giá trung thực kiến trúc hiện tại và định hướng rõ lộ trình nâng cấp lên môi trường sản xuất ở Chương 5.
