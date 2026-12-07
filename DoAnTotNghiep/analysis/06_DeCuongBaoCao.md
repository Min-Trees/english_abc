# ĐỀ CƯƠNG CHI TIẾT BÁO CÁO ĐỒ ÁN TỐT NGHIỆP

**Tên đề tài:** Xây dựng Nền tảng Học Tiếng Anh Trực tuyến Tích hợp Trí tuệ Nhân tạo và Lộ trình Cá nhân hóa (ABC English)  
**Cơ sở cấu trúc:** Tuân thủ khung 5 chương, quy cách đánh số (`Bảng X.Y`, `Hình X.Y`), cấu trúc đặc tả Use Case, từ điển dữ liệu, bảng kiểm thử và bảng đối chiếu kết quả của báo cáo mẫu `Mẫu_Đoàn Gia Bảo_D21CNTT06 (1).pdf`, đồng thời bổ sung đầy đủ các sơ đồ kiến trúc, thuật toán và tài liệu kỹ thuật theo chuẩn học thuật đồ án tốt nghiệp CNTT.

---

## CẤU TRÚC ĐỀ CƯƠNG CHI TIẾT

### PHẦN ĐẦU BÁO CÁO (`chapters/00_PhanDau.md`)
- Trang bìa chính (đánh dấu rõ các trường thông tin hành chính cần sinh viên bổ sung)
- Trang bìa phụ
- Lời cam đoan
- Lời cảm ơn
- Tóm tắt đồ án (Tiếng Việt)
- Abstract (Tiếng Anh)
- Mục lục chi tiết
- Danh mục thuật ngữ viết tắt (Bảng)
- Danh mục bảng biểu
- Danh mục hình ảnh và sơ đồ

### CHƯƠNG 1. TỔNG QUAN ĐỀ TÀI (`chapters/01_TongQuanDeTai.md`)
- `1.1.` Tên đề tài
- `1.2.` Lý do chọn đề tài và bối cảnh thực tế
- `1.3.` Phát biểu bài toán và tính cấp thiết
- `1.4.` Mục tiêu nghiên cứu (Mục tiêu cốt lõi, Mục tiêu hỗ trợ, Mục tiêu mở rộng và cá nhân hóa)
- `1.5.` Phương pháp nghiên cứu
- `1.6.` Đối tượng và phạm vi nghiên cứu (Phạm vi nghiệp vụ, phạm vi công nghệ và dữ liệu)
- `1.7.` Ý nghĩa khoa học, thực tiễn, đóng góp của đề tài và bố cục báo cáo

### CHƯƠNG 2. CƠ SỞ LÝ THUYẾT VÀ CÔNG NGHỆ SỬ DỤNG (`chapters/02_CoSoLyThuyet.md`)
- `2.1.` Cơ sở lý thuyết liên quan
  - `2.1.1.` Mô hình học trực tuyến thích ứng (Adaptive E-Learning) và khung năng lực CEFR (A1–C2)
  - `2.1.2.` Thuật toán lặp lại ngắt quãng (Spaced Repetition — SM-2) và Ngân hàng lỗi sai (Mistake Bank)
  - `2.1.3.` Mô hình ngôn ngữ lớn (LLM) và nhận diện giọng nói (Speech-to-Text Whisper) trong khảo thí ngoại ngữ
  - `2.1.4.` Xác thực phi trạng thái JWT và kiểm soát truy cập dựa trên vai trò (RBAC)
- `2.2.` Công nghệ Backend và Cơ sở dữ liệu
  - `2.2.1.` Ngôn ngữ lập trình Java 17 và Framework Spring Boot 3.2.5
  - `2.2.2.` Spring Security, JJWT 0.12.5 và mã hóa mật khẩu BCrypt
  - `2.2.3.` Spring Data JPA, Hibernate ORM và hệ quản trị cơ sở dữ liệu PostgreSQL (cùng H2 cho kiểm thử)
  - `2.2.4.` Spring WebFlux (`WebClient`) và tích hợp Groq AI Cloud API (`qwen/qwen3.8-27b`, `whisper-large-v3-turbo`)
- `2.3.` Công nghệ Frontend và Trải nghiệm người dùng
  - `2.3.1.` Thư viện React 18, React Router DOM 6 và TanStack React Query
  - `2.3.2.` Giao tiếp HTTP qua Axios, Recharts trực quan hóa dữ liệu và Design Tokens (Dark/Light Mode)
  - `2.3.3.` Kiến trúc Mobile-First và Progressive Web App (PWA)
- `2.4.` Công cụ phát triển, đóng gói và triển khai (Maven, Docker, Nginx, Git, JUnit/Jest)
- `2.5.` Tổng hợp đánh giá mức độ phù hợp và trạng thái sử dụng thực tế của công nghệ (phân biệt công nghệ đang chạy thực tế và thành phần khai báo dự phòng như Redis/WebSocket/JavaMail)

### CHƯƠNG 3. KHẢO SÁT, PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG (`chapters/03_PhanTichThietKe.md`)
- `3.1.` Khảo sát hiện trạng và phân tích yêu cầu
  - `3.1.1.` Yêu cầu chức năng theo tác nhân (kèm Bảng phân quyền RBAC chi tiết)
  - `3.1.2.` Yêu cầu phi chức năng và các quy tắc nghiệp vụ cốt lõi
- `3.2.` Thiết kế Use Case
  - `3.2.1.` Sơ đồ Use Case tổng quát (`svg`: `01_usecase_tong_quat.svg`)
  - `3.2.2.` Sơ đồ Use Case phân rã theo tác nhân Học viên – Cá nhân hóa & AI (`svg`: `02_usecase_hoc_vien_ai.svg`)
  - `3.2.3.` Sơ đồ Use Case phân rã theo tác nhân Giáo viên, Cố vấn & Quản trị viên (`svg`: `03_usecase_giao_vien_admin.svg`)
- `3.3.` Đặc tả chi tiết các Use Case tiêu biểu (`Bảng đặc tả UC-01 đến UC-16`)
- `3.4.` Thiết kế Kiến trúc Phần mềm
  - `3.4.1.` Sơ đồ ngữ cảnh và kiến trúc tổng thể 3 tầng (`svg`: `04_kien_truc_tong_the.svg`)
  - `3.4.2.` Kiến trúc phân lớp Backend và cấu trúc Module (`svg`: `05_kien_truc_backend_layered.svg`)
  - `3.4.3.` Kiến trúc Frontend, định tuyến và giao diện thích ứng Mobile (`svg`: `06_kien_truc_frontend_mobile.svg`)
  - `3.4.4.` Luồng xác thực JWT và kiểm soát phân quyền (`svg`: `07_luong_xac_thuc_jwt.svg`)
- `3.5.` Thiết kế Hành vi, Tương tác và Thuật toán
  - `3.5.1.` Sơ đồ lớp miền thực thể cốt lõi (`svg`: `08_class_diagram_core.svg`)
  - `3.5.2.` Sơ đồ hoạt động (Activity Diagram): Quy trình học cá nhân hóa & Sổ tay lỗi sai (`svg`: `09_activity_ca_nhan_hoa.svg`)
  - `3.5.3.` Sơ đồ hoạt động: Luyện tập AI 4 kỹ năng & Chấm điểm tự động (`svg`: `10_activity_ai_cham_diem.svg`)
  - `3.5.4.` Sơ đồ tuần tự (Sequence Diagram): Đăng nhập JWT, Thi trực tuyến và Chấm bài AI (`svg`: `11_sequence_thi_va_cham_ai.svg`, `12_sequence_sm2_flashcard.svg`)
  - `3.5.5.` Lưu đồ thuật toán SM-2 & Vòng đời trạng thái phiên thi `TestSession` (`svg`: `13_flowchart_sm2_state_session.svg`)
- `3.6.` Thiết kế Cơ sở dữ liệu
  - `3.6.1.` Mô hình thực thể kết hợp (ERD) tổng thể và phân rã theo module (`svg`: `14_erd_tong_the.svg`, `15_erd_hoc_lieu_thi.svg`)
  - `3.6.2.` Mô hình dữ liệu logic, vật lý và bảng quan hệ các thực thể chính (chi tiết 44 bảng trình bày tại Phụ lục A)

### CHƯƠNG 4. XÂY DỰNG, TRIỂN KHAI VÀ KIỂM THỬ HỆ THỐNG (`chapters/04_CaiDatKiemThu.md`)
- `4.1.` Môi trường, công cụ, cấu trúc mã nguồn và triển khai (`svg`: `16_deployment_architecture.svg`, `17_cau_hinh_moi_truong.svg`)
- `4.2.` Triển khai các phân hệ chức năng chính (mô tả mục đích, luồng dữ liệu, thành phần Frontend/Backend, API, bảng DB, kiểm tra hợp lệ và xử lý ngoại lệ)
- `4.3.` Giao diện thực tế của hệ thống trên Desktop và Mobile (ảnh chụp màn hình thật từ trình duyệt kèm SVG minh họa)
- `4.4.` Kiểm thử và đánh giá hệ thống
  - `4.4.1.` Mục tiêu, phạm vi, phương pháp và môi trường kiểm thử
  - `4.4.2.` Kết quả chạy bộ kiểm thử tự động Backend (`mvn test`: 172/172 Pass) và Frontend (`npm test`: 34/34 Pass)
  - `4.4.3.` Bảng tổng hợp Test Case chức năng, API, phân quyền và ngoại lệ (`Bảng 4.X`)

### CHƯƠNG 5. KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN (`chapters/05_KetLuanKienNghi.md`)
- `5.1.` Kết luận chung và đánh giá mức độ hoàn thành (`Bảng 5.1` đối chiếu kết quả – minh chứng – trạng thái)
- `5.2.` Những hạn chế còn tồn tại và rủi ro kỹ thuật
- `5.3.` Kiến nghị và hướng phát triển trong tương lai

### TÀI LIỆU THAM KHẢO (`chapters/06_TaiLieuThamKhao.md`)
- Trích dẫn chuẩn IEEE từ các nguồn tài liệu kỹ thuật chính thức có thật.

### PHỤ LỤC (`chapters/07_PhuLuc.md`)
- Phụ lục A: Từ điển dữ liệu (Data Dictionary) đầy đủ 44 bảng PostgreSQL
- Phụ lục B: Danh mục đầy đủ API Endpoints theo 41 Controller (270 endpoints)
- Phụ lục C: Hướng dẫn cài đặt, biến môi trường an toàn và triển khai Docker
- Phụ lục D: Trích dẫn các đoạn mã thuật toán cốt lõi
