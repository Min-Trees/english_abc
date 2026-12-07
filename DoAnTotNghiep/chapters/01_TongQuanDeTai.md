# CHƯƠNG 1. TỔNG QUAN ĐỀ TÀI

Chương mở đầu trình bày bức tranh tổng quan về đề tài nghiên cứu, xuất phát điểm từ nhu cầu thực tiễn trong công tác dạy và học tiếng Anh trực tuyến, đồng thời xác định rõ bài toán cần giải quyết, mục tiêu, đối tượng, phương pháp tiếp cận, phạm vi triển khai thực tế và bố cục tổng thể của báo cáo đồ án tốt nghiệp.

## 1.1. Tên đề tài

**Tên đề tài tiếng Việt:**  
Xây dựng Nền tảng Học Tiếng Anh Trực tuyến Tích hợp Trí tuệ Nhân tạo và Lộ trình Cá nhân hóa (ABC English).

**Tên đề tài tiếng Anh:**  
*Development of an AI-Integrated and Personalized Online English Learning Platform (ABC English).*

## 1.2. Lý do chọn đề tài và bối cảnh thực tế

Trong bối cảnh hội nhập kinh tế và chuyển đổi số toàn cầu, tiếng Anh giữ vai trò là ngôn ngữ cầu nối thiết yếu trong học thuật, kỹ thuật và thị trường lao động công nghệ thông tin. Cùng với sự phát triển nhanh chóng của hạ tầng Internet và thiết bị di động thông minh, mô hình học tập trực tuyến (E-Learning) đã trở thành phương thức tiếp cận tri thức phổ biến nhờ khả năng vượt qua giới hạn về thời gian và không gian. Theo chuẩn tham chiếu trình độ ngoại ngữ chung châu Âu (Common European Framework of Reference for Languages — CEFR), năng lực người học được phân chia thành sáu bậc từ A1 đến C2 trên bốn kỹ năng ngôn ngữ gồm Nghe (Listening), Nói (Speaking), Đọc (Reading) và Viết (Writing) [1].

Tuy nhiên, khảo sát thực tế cho thấy phần lớn các nền tảng học tiếng Anh trực tuyến truyền thống vẫn tồn tại ba hạn chế mang tính hệ thống:

1. **Thiếu tính cá nhân hóa lộ trình:** Người học ở nhiều trình độ và mục tiêu khác nhau thường được xếp vào cùng một chuỗi bài giảng tuyến tính cố định. Việc không chẩn đoán chính xác điểm yếu theo từng kỹ năng khiến người học mất thời gian vào các kiến thức đã vững hoặc bị quá tải trước nội dung vượt năng lực.
2. **Phản hồi chậm đối với kỹ năng sản xuất ngôn ngữ (Writing và Speaking):** Các hệ thống trắc nghiệm thuần túy chỉ đánh giá tự động câu hỏi lựa chọn nhiều đáp án hoặc điền từ, trong khi bài viết tự luận và bài nói tiếng Anh đòi hỏi giáo viên chấm thủ công với chi phí cao và độ trễ lớn.
3. **Thiếu cơ chế ôn tập trí nhớ dài hạn và tái luyện tập từ lỗi sai:** Người học thường quên từ vựng sau vài ngày tiếp thu và lặp lại cùng một lỗi ngữ pháp qua nhiều bài kiểm tra do thiếu thuật toán nhắc ôn khoa học và sổ tay tổng hợp lỗi sai có cấu trúc.

Sự bùng nổ của các Mô hình Ngôn ngữ Lớn (Large Language Models — LLM) và các mô hình nhận diện giọng nói đầu-cuối như Whisper thông qua hạ tầng suy luận tốc độ cao (như Groq Cloud API) mở ra khả năng xử lý ngôn ngữ tự nhiên với độ trễ thấp, phù hợp cho bài toán chấm điểm, nhận xét bài viết, phiên âm giọng nói và sinh bài tập động theo ngữ cảnh [2], [3]. Từ bối cảnh đó, việc nghiên cứu, thiết kế và xây dựng hệ thống **ABC English** kết hợp giữa khung học liệu CEFR A1–C2, thuật toán lặp lại ngắt quãng SM-2 [4], sổ tay lỗi sai tự động và năng lực AI đa kỹ năng là một hướng tiếp cận giàu tính thực tiễn và giá trị học thuật.

## 1.3. Phát biểu bài toán và tính cấp thiết

Bài toán đặt ra cho đề tài là xây dựng một nền tảng web học tiếng Anh trực tuyến hoàn chỉnh theo mô hình Client–Server, đáp ứng đồng thời ba nhóm người dùng chính gồm **Học viên (STUDENT)**, **Giáo viên (TEACHER)** và **Quản trị viên (ADMIN)**, giải quyết các yêu cầu cốt lõi sau:

- **Chuẩn hóa kho học liệu và khảo thí theo CEFR (A1–C2):** Quản lý có cấu trúc khóa học, bài học đa phương tiện, từ vựng chuẩn CEFR (11.085 từ vựng thực tế được lưu trữ trong hệ thống kèm phiên âm IPA, nghĩa tiếng Việt và câu ví dụ), câu chuyện tương tác (Story Mode), bài tập thực hành và bài kiểm tra trực tuyến theo phiên làm bài có giới hạn thời gian.
- **Tích hợp AI cho sinh nội dung và đánh giá 4 kỹ năng:** Ứng dụng LLM (`qwen/qwen3.8-27b` qua Groq Chat Completions API) để chấm điểm và nhận xét chi tiết bài Viết (AI Grading), sinh bài tập theo chủ đề và trình độ (AI Exercise Generator), hội thoại cố vấn học tập 24/7 (AI Agent/Mentor) và dùng mô hình `whisper-large-v3-turbo` để chuyển giọng nói thành văn bản phục vụ đánh giá kỹ năng Nói.
- **Cá nhân hóa tiến trình học và tối ưu trí nhớ dài hạn:** Thu thập kết quả kiểm tra đầu vào, hồ sơ mục tiêu học tập, dữ liệu lỗi sai khi làm bài để tổng hợp thành kế hoạch nhiệm vụ vi mô (Micro-learning) hàng ngày, đồng thời áp dụng thuật toán lặp lại ngắt quãng SM-2 lên danh sách từ vựng cá nhân đã lưu.
- **Đảm bảo tính gắn kết và trải nghiệm đa thiết bị:** Cung cấp hệ thống Gamification (điểm kinh nghiệm XP, chuỗi ngày học Streak, huy hiệu Badge, thử thách hàng ngày Daily Challenge, bảng xếp hạng), diễn đàn cộng đồng (Forum), trao đổi trực tiếp với giảng viên và giao diện Responsive tương thích từ máy tính để bàn đến điện thoại di động.

Tính cấp thiết của đề tài thể hiện ở việc thu hẹp khoảng cách giữa phương pháp học tập thụ động truyền thống và xu hướng giáo dục thông minh lấy người học làm trung tâm (Learner-Centered Adaptive Learning), trong đó công nghệ AI không thay thế hoàn toàn khung sư phạm mà đóng vai trò trợ lý phản hồi tức thì, nhất quán và tiết kiệm chi phí vận hành.

## 1.4. Mục tiêu nghiên cứu

### 1.4.1. Mục tiêu cốt lõi

- Phân tích yêu cầu nghiệp vụ, thiết kế kiến trúc phần mềm phân lớp và cơ sở dữ liệu quan hệ chặt chẽ cho hệ thống quản lý học tiếng Anh trực tuyến đa vai trò.
- Xây dựng hệ thống Backend RESTful API sử dụng Java 17 và Spring Boot 3.2.5 kết hợp Spring Security và JWT phi trạng thái, quản trị dữ liệu trên PostgreSQL với 44 bảng thực thể.
- Xây dựng giao diện người dùng (Frontend) bằng React 18 theo hướng đáp ứng đa màn hình (Desktop và Mobile-First), hỗ trợ chế độ Sáng/Tối (Light/Dark Mode) và chuẩn Progressive Web App (PWA) cơ bản.
- Tích hợp quy trình học tập cốt lõi: quản lý khóa học, bài học, từ vựng A1–C2, bài kiểm tra phân cấp, thi trực tuyến có quản lý phiên `TestSession` và chứng chỉ hoàn thành.

### 1.4.2. Mục tiêu hỗ trợ và cá nhân hóa bằng AI

- Triển khai thuật toán lặp lại ngắt quãng SM-2 cho phép tính toán hệ số dễ (*Easiness Factor*), số lần lặp và khoảng thời gian ôn tập kế tiếp dựa trên mức chất lượng tự đánh giá $q \in [0, 5]$ hoặc mức đơn giản hóa từ 1 đến 4 sao [4].
- Xây dựng phân hệ Cá nhân hóa AI (AI Adaptive Hub) bao gồm hồ sơ năng lực mục tiêu (`UserLearningProfile`), Sổ tay lỗi sai tự động (`UserMistake`) và danh sách nhiệm vụ thích ứng hàng ngày.
- Kết nối Groq Cloud API thông qua `WebClient` bất đồng bộ để cung cấp dịch vụ chấm bài viết, đánh giá phát âm/nói (kết hợp Web Speech API và Whisper), sinh bộ câu hỏi luyện tập và trợ lý AI Agent hỏi đáp ngữ pháp — từ vựng.

### 1.4.3. Mục tiêu quản trị, cộng đồng và mở rộng

- Hoàn thiện các phân hệ tăng động lực học tập gồm Thử thách hàng ngày (Daily Challenge 4 kỹ năng), Điểm XP, Chuỗi học tập, Huy hiệu và Bảng xếp hạng.
- Xây dựng diễn đàn trao đổi kiến thức (hỗ trợ tìm kiếm, bình luận, thích và đánh dấu đã giải quyết), phân hệ Quản trị viên (`AdminController`) và Quản lý nội dung cho Giáo viên (`TeacherContentController`, `CourseManagementController`, `LessonManagementController`).
- Kiểm chứng chất lượng phần mềm thông qua chạy thử nghiệm bộ kiểm thử đơn vị/tích hợp tự động (JUnit 5/MockMvc ở Backend và Jest/Testing Library ở Frontend) và kiểm tra giao diện thực tế trên trình duyệt.

## 1.5. Phương pháp nghiên cứu

Trong quá trình thực hiện đồ án, các phương pháp nghiên cứu khoa học và kỹ thuật phần mềm sau được phối hợp áp dụng:

1. **Phương pháp nghiên cứu tài liệu và khảo sát lý thuyết:** Tìm hiểu chuẩn khung năng lực CEFR, cơ chế thuật toán SuperMemo SM-2, tài liệu đặc tả chính thức của Spring Boot, Spring Security, chuẩn JWT RFC 7519, tài liệu PostgreSQL và đặc tả API suy luận LLM của Groq.
2. **Phương pháp phân tích và thiết kế hướng đối tượng (OOAD):** Sử dụng ngôn ngữ mô hình hóa thống nhất (UML) gồm sơ đồ Use Case, sơ đồ lớp, sơ đồ hoạt động, sơ đồ tuần tự, sơ đồ trạng thái và mô hình thực thể kết hợp (ERD) để đặc tả hệ thống trước khi cài đặt.
3. **Phương pháp phát triển phần mềm lặp và gia tăng (Iterative & Incremental):** Triển khai hệ thống theo từng nhóm module độc lập (Xác thực và Người dùng $\rightarrow$ Khóa học và Từ vựng $\rightarrow$ Khảo thí và Chấm điểm $\rightarrow$ Cá nhân hóa AI và Gamification $\rightarrow$ Tối ưu hóa giao diện Mobile), liên tục tích hợp và rà soát tính tương thích giữa Frontend và Backend.
4. **Phương pháp thực nghiệm và kiểm thử phần mềm:** Thiết lập profile kiểm thử tách biệt dùng cơ sở dữ liệu H2 trong bộ nhớ để thực thi kiểm thử đơn vị và kiểm thử tích hợp API; sử dụng Jest để kiểm thử các thành phần giao diện React; đồng thời vận hành hệ thống thực trên PostgreSQL để kiểm chứng luồng nghiệp vụ đầu cuối.

## 1.6. Đối tượng và phạm vi nghiên cứu

### 1.6.1. Đối tượng nghiên cứu

- **Đối tượng nghiệp vụ:** Quy trình học tập tiếng Anh cá nhân hóa, quy trình kiểm tra đánh giá 4 kỹ năng, cơ chế lưu vết lỗi sai và ôn tập từ vựng dài hạn cho người học tiếng Anh trực tuyến, cùng quy trình biên soạn học liệu của giáo viên và giám sát vận hành của quản trị viên.
- **Đối tượng kỹ thuật:** Kiến trúc ứng dụng web tách biệt Backend/Frontend (Spring Boot 3.2.5 + React 18), cơ chế xác thực JWT, cơ sở dữ liệu quan hệ PostgreSQL và giao thức tích hợp mô hình AI bên thứ ba qua RESTful HTTP client (`WebClient`).

### 1.6.2. Phạm vi nghiên cứu và triển khai thực tế

Để đảm bảo tính trung thực khoa học, đề tài phân định rõ ranh giới giữa những thành phần **đã triển khai hoàn chỉnh**, **mức mô phỏng/demo có fallback** và **chưa triển khai hoàn chỉnh** trong mã nguồn hiện hành (Bảng 1. 1).

| Nhóm phạm vi | Thành phần / Chức năng | Trạng thái thực tế trong mã nguồn | Ghi chú giới hạn |
| :--- | :--- | :--- | :--- |
| Học liệu & Từ vựng | 11 khóa học, 113 bài học, 11.085 từ vựng (A1–C2), Story Mode, Saved Words & Flashcard SM-2 | Đã triển khai hoàn chỉnh | Khoảng 79% từ vựng (8.734/11.085) đã có nghĩa tiếng Việt từ từ điển nội bộ; phần còn lại dùng nhãn dự phòng theo chủ đề |
| Khảo thí & Bài tập | Bài kiểm tra 4 kỹ năng, TestSession (bộ đếm giờ, autosave), 27 bài tập với 1.079 câu hỏi, Chứng chỉ | Đã triển khai hoàn chỉnh | Cấp chứng chỉ lưu cơ sở dữ liệu kèm mã xác thực |
| Trí tuệ nhân tạo (AI) | AI Agent/Mentor, AI Writing/Speaking Grading, AI Exercise Generator, Groq Whisper STT | Đã triển khai thực tế qua Groq API | Phụ thuộc khóa `GROQ_API_KEY`; khi thiếu khóa, một số dịch vụ có cơ chế trả về đánh giá heuristic cục bộ |
| Cá nhân hóa học tập | Hồ sơ năng lực, Sổ tay lỗi sai (`UserMistake`), Lộ trình thích ứng hàng ngày, Kiểm tra đầu vào | Đã triển khai | Placement Test sử dụng ngân hàng cố định 15 câu (chưa dùng IRT động); `RecommendationService` còn giữ dữ liệu mẫu bổ trợ |
| Giao tiếp & Bảo mật | JWT Auth, RBAC Admin/Teacher/Student, Forum, Teacher Content, Chat/Thông báo REST polling | Đã triển khai phần lớn | Chức năng quên mật khẩu trả mã OTP trực tiếp ở JSON phục vụ demo thay vì gửi SMTP thật; chưa kích hoạt Redis & WebSocket/STOMP; `socialLogin` trả HTTP 501 |
| Kiểm thử & Triển khai | 172 test Backend (JUnit 5/MockMvc), 34 test Frontend (Jest), Dockerfile & Docker Compose | Đã triển khai và thực thi đạt 100% | Cấu hình Docker định nghĩa kiến trúc đa container; thực nghiệm kiểm thử chạy trực tiếp trên PostgreSQL cục bộ và H2 |

<p align="center"><em>Bảng 1. 1: Đối chiếu mục tiêu nghiên cứu và phạm vi thực hiện thực tế của hệ thống ABC English</em></p>

## 1.7. Ý nghĩa, đóng góp của đề tài và bố cục báo cáo

### 1.7.1. Ý nghĩa khoa học và thực tiễn

- **Về mặt khoa học:** Đề tài minh họa cụ thể cách kết hợp các thuật toán giáo dục kinh điển (như SM-2 của P. A. Wozniak) với mô hình ngôn ngữ lớn hiện đại trong một kiến trúc hướng dịch vụ rõ ràng, đồng thời chỉ ra các bài toán thực tế về độ ổn định định dạng phản hồi (Structured JSON parsing), kiểm soát bảo mật và đồng bộ trạng thái phiên làm bài trực tuyến.
- **Về mặt thực tiễn:** Sản phẩm hoàn thiện có khả năng chạy trực tiếp trên hạ tầng cá nhân hoặc máy chủ nội bộ, phục vụ người học tiếng Anh tự rèn luyện cả 4 kỹ năng trên cả máy tính và điện thoại di động với chi phí hạ tầng thấp, đồng thời hỗ trợ giảng viên biên soạn và theo dõi tiến độ học tập.

### 1.7.2. Đóng góp chính của đề tài

1. Thiết kế và chuẩn hóa mô hình cơ sở dữ liệu quan hệ gồm **44 bảng và 515 cột** trên PostgreSQL, bao phủ toàn bộ vòng đời học liệu, khảo thí, cá nhân hóa, cộng đồng và gamification.
2. Xây dựng hệ thống Backend **41 Controller với 270 API endpoint** và **39 lớp Service**, tích hợp linh hoạt Groq Cloud AI (`qwen/qwen3.8-27b`, `whisper-large-v3-turbo`) cùng cơ chế kiểm soát lỗi/fallback an toàn.
3. Phát triển ứng dụng Frontend **React 18** gồm hệ thống thiết kế Design Tokens (Dark/Light Mode), bố cục **Mobile-First** (thanh điều hướng dưới cùng, ngăn kéo điều hướng trượt, cửa sổ tìm kiếm nhanh `Ctrl+K`) và bảng điều khiển phân tích trực quan.
4. Xây dựng bộ tài liệu phân tích truy vết 100% với mã nguồn thực tế, kèm **172 ca kiểm thử Backend** và **34 ca kiểm thử Frontend** chạy thành công không lỗi.

### 1.7.3. Bố cục báo cáo

Ngoài phần mở đầu (Lời cam đoan, Lời cảm ơn, Tóm tắt, Mục lục, Danh mục thuật ngữ — bảng — hình), Tài liệu tham khảo và Phụ lục, nội dung chính của báo cáo được tổ chức thành 5 chương:

- **Chương 1. Tổng quan đề tài:** Trình bày lý do chọn đề tài, bối cảnh thực tế, phát biểu bài toán, mục tiêu, phương pháp, phạm vi nghiên cứu và cấu trúc báo cáo.
- **Chương 2. Cơ sở lý thuyết và công nghệ sử dụng:** Giới thiệu cơ sở lý thuyết sư phạm — thuật toán (CEFR, SM-2, LLM, JWT/RBAC) và phân tích lựa chọn công nghệ thực tế tại Backend, Frontend, CSDL và triển khai.
- **Chương 3. Khảo sát, phân tích và thiết kế hệ thống:** Phân tích yêu cầu chức năng/phi chức năng, ma trận RBAC, xây dựng sơ đồ Use Case và đặc tả chi tiết 16 Use Case tiêu biểu, thiết kế kiến trúc phần mềm, sơ đồ lớp, sơ đồ hoạt động, sơ đồ tuần tự, lưu đồ thuật toán và mô hình cơ sở dữ liệu ERD.
- **Chương 4. Xây dựng, triển khai và kiểm thử hệ thống:** Mô tả môi trường cài đặt, cấu trúc mã nguồn, triển khai kỹ thuật từng phân hệ trọng tâm, minh họa giao diện thực tế trên Desktop và Mobile cùng báo cáo kết quả kiểm thử tự động và kịch bản kiểm thử chi tiết.
- **Chương 5. Kết luận và hướng phát triển:** Tổng kết kết quả đạt được so với mục tiêu, đánh giá trung thực các hạn chế và rủi ro kỹ thuật còn tồn tại, đề xuất hướng nâng cấp trong tương lai.
