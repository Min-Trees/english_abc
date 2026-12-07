# PHÂN TÍCH BÁO CÁO ĐỒ ÁN TỐT NGHIỆP MẪU

**Tài liệu tham chiếu:** `Mẫu_Đoàn Gia Bảo_D21CNTT06 (1).pdf` (99 trang PDF: 1 trang bìa + 18 trang đánh số La Mã `i–xviii` + 65 trang nội dung chính `1–65` + 15 trang Phụ lục `66–80`).  
**Mục đích:** Trích xuất chính xác bố cục, quy cách đánh số, văn phong học thuật, cấu trúc đặc tả, bảng biểu, sơ đồ và phần phụ lục của báo cáo mẫu để làm chuẩn mực trình bày cho báo cáo đồ án tốt nghiệp dự án **ABC English** (không sao chép nội dung hay thông tin cá nhân của mẫu).

---

## 1. Cấu trúc tổng thể của báo cáo mẫu

Báo cáo mẫu được tổ chức thành **3 phần lớn**:

1. **Phần đầu (Front Matter — đánh số La Mã `i` đến `xviii`, riêng trang bìa chính không đánh số):**
   - Trang bìa chính (cơ quan chủ quản/trường, viện/khoa, tên loại báo cáo, tên đề tài, thông tin sinh viên, lớp, khóa, ngành, giảng viên hướng dẫn, địa danh & thời gian).
   - Trang bìa phụ (trang `i`, lặp lại thông tin bìa chính).
   - Các trang chờ thủ tục hội đồng (`ii`–`vi`: trang trống dành cho phiếu nhận xét GVHD, GVPB, trang chấm điểm theo quy định đóng quyển).
   - Lời cam đoan (`vii`).
   - Lời cảm ơn (`viii`).
   - Tóm tắt (`ix`).
   - Mục lục (`x`–`xiii`).
   - Danh mục thuật ngữ viết tắt (`xiv`).
   - Danh mục bảng (`xv`–`xvi`).
   - Danh mục hình (`xvii`–`xviii`).
2. **Phần nội dung chính (Main Body — đánh số Ả Rập `1` đến `65`):**
   - **Chương 1. Tổng quan đề tài** (trang 1–4)
   - **Chương 2. Công nghệ sử dụng** (trang 5–7)
   - **Chương 3. Phân tích và thiết kế hệ thống** (trang 8–39)
   - **Chương 4. Cài đặt chương trình** (trang 40–61)
   - **Chương 5. Kết luận và kiến nghị** (trang 62–64)
   - **Tài liệu tham khảo** (trang 65)
3. **Phần Phụ lục (Back Matter — đánh số tiếp `66` đến `80`):**
   - **Phụ lục bảng** (bảng tổng hợp quan hệ giữa các bảng chính và chi tiết từ điển dữ liệu từng bảng).

---

## 2. Danh sách chương và tiểu mục trong báo cáo mẫu

| Cấp độ | Đề mục trong báo cáo mẫu | Ghi chú quy cách |
|---|---|---|
| Phần đầu | Lời cam đoan, Lời cảm ơn, Tóm tắt, Mục lục, Danh mục thuật ngữ viết tắt, Danh mục bảng, Danh mục hình | Tiêu đề IN HOA, căn giữa hoặc đầu trang mới |
| **Chương 1** | **CHƯƠNG 1. TỔNG QUAN ĐỀ TÀI** | Có đoạn mở đầu giới thiệu nội dung chương |
| Mục 1.1 – 1.6 | `1.1. Tên đề tài`, `1.2. Lý do chọn đề tài`, `1.3. Mục tiêu đề tài`, `1.4. Phương pháp nghiên cứu`, `1.5. Phạm vi nghiên cứu`, `1.6. Đối tượng nghiên cứu` | Mục tiêu chia 3 nhóm (cốt lõi, hỗ trợ, mở rộng); phạm vi tách nghiệp vụ & công nghệ |
| **Chương 2** | **CHƯƠNG 2. CÔNG NGHỆ SỬ DỤNG** | Mỗi công cụ/công nghệ chính trình bày 1 tiểu mục (`2.1`..`2.6`) |
| Mục 2.1 – 2.6 | IDE, Framework giao diện, Ngôn ngữ lập trình, API bên thứ ba, AI API, Nền tảng Backend/DB | Mỗi mục giải thích lý thuyết ngắn gọn + **vai trò thực tế trong đề tài** + 1 hình minh họa + trích dẫn `[n]` |
| **Chương 3** | **CHƯƠNG 3. PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG** | Chương trọng tâm về phân tích & mô hình hóa |
| 3.1 | `3.1. Phân tích yêu cầu` (`3.1.1. Yêu cầu chức năng thiết yếu`, `3.1.2. Yêu cầu phi chức năng`) | Có `Bảng 3.1` tổng hợp phân quyền vai trò trước khi liệt kê chi tiết theo từng tác nhân |
| 3.2 | `3.2. Thiết kế use case` (`3.2.1` Tổng quát; `3.2.2..3.2.7` Phân rã theo vai trò) | Mỗi sơ đồ là 1 hình `Hình 3.X` |
| 3.3 | `3.3. Đặc tả use case` (`3.3.1..3.3.16`) | Mỗi Use Case là 1 tiểu mục + 1 bảng đặc tả `Bảng 3.X` |
| 3.4 | `3.4. Sơ đồ hoạt động` (`3.4.1..3.4.7`) | Activity Diagram cho từng luồng nghiệp vụ chính |
| 3.5 | `3.5. Sơ đồ tuần tự` (`3.5.1..3.5.7`) | Sequence Diagram cho từng nghiệp vụ tương tác hệ thống |
| 3.6 | `3.6. Thiết kế cơ sở dữ liệu` (`3.6.1. Sơ đồ cơ sở dữ liệu`, `3.6.2. Chi tiết các bảng`) | Sơ đồ tổng thể đặt trong Chương 3; chi tiết từ điển dữ liệu tham chiếu sang Phụ lục bảng |
| **Chương 4** | **CHƯƠNG 4. CÀI ĐẶT CHƯƠNG TRÌNH** | Trọng tâm triển khai, giao diện và kiểm thử |
| 4.1 | `4.1. Triển khai hệ thống` (`4.1.1. Quy trình phát triển và triển khai công nghệ`, `4.1.2. Cấu hình môi trường và cài đặt hệ thống`) | Phần cứng/phần mềm, cấu hình DB, API keys (ẩn secret), quy trình Git/build |
| 4.2 – 4.8 | Giao diện và chức năng phân theo nhóm chung và từng vai trò sử dụng | Mỗi màn hình có tiểu mục `4.X.Y`, hình `Hình 4.Z` và đoạn giải thích chức năng |
| 4.9 | `4.9. Kiểm thử hệ thống` | Nêu tài khoản/môi trường kiểm thử + `Bảng 4.1` danh sách Test Case chi tiết |
| **Chương 5** | **CHƯƠNG 5. KẾT LUẬN VÀ KIẾN NGHỊ** | Tổng kết khách quan |
| 5.1 | `5.1. Kết luận` (`5.1.1. Các phần đã làm được`, `5.1.2. Các phần chưa làm được`) | Có `Bảng 5.1` đối chiếu Mục tiêu – Kết quả – Minh chứng – Mức độ hoàn thành |
| 5.2 | `5.2. Kiến nghị` | Các hướng hoàn thiện và phát triển tiếp theo |
| Sau nội dung | `TÀI LIỆU THAM KHẢO`, `PHỤ LỤC BẢNG` | Tài liệu đánh số `[1]..[n]`; Phụ lục bảng chứa `Bảng 3.18..3.46` |

---

## 3. Quy cách đánh số và trình bày bảng biểu, hình ảnh, trích dẫn

1. **Cách đánh số chương và tiểu mục:**
   - Chương: `CHƯƠNG <số>. <TÊN CHƯƠNG IN HOA>` (ví dụ: `CHƯƠNG 1. TỔNG QUAN ĐỀ TÀI`).
   - Tiểu mục cấp 2: `<chương>.<mục>. <Tên mục>` (ví dụ: `1.1. Tên đề tài`, `3.1. Phân tích yêu cầu`).
   - Tiểu mục cấp 3: `<chương>.<mục>.<tiểu mục>. <Tên tiểu mục>` (ví dụ: `3.1.1. Yêu cầu chức năng thiết yếu`).
2. **Cách đánh số và đặt tên bảng biểu:**
   - Định dạng: `Bảng <số chương>. <số thứ tự trong chương>: <Tiêu đề bảng>` (ví dụ: `Bảng 3. 1: Bảng phân quyền của các vai trò`, `Bảng 4. 1: Bảng danh sách testcase kiểm thử hệ thống`, `Bảng 5. 1: Đánh giá mức độ hoàn thành các chức năng của hệ thống`).
   - Đặc tả Use Case: Mỗi bảng gồm các hàng chuẩn: Mã & Tên Use Case (`UC-XX`), Mô tả, Actor, Luồng sự kiện chính (đánh số `1, 2, 3...`), Luồng sự kiện phụ/ngoại lệ, Tiền điều kiện, Hậu điều kiện.
   - Từ điển dữ liệu (Data Dictionary): Bảng 3 cột chuẩn `Tên cột | Kiểu dữ liệu | Mô tả` (có ghi chú `PK`, `FK -> <bảng>.<cột>`).
   - Bảng kiểm thử (`Bảng 4.1`): 5 cột `STT | Tên testcase | Input/Steps | Kết quả mong đợi | Kết quả` (hoặc mở rộng thêm cột điều kiện/kết quả thực tế theo yêu cầu đồ án mới).
3. **Cách đánh số hình ảnh và sơ đồ:**
   - Định dạng: `Hình <số chương>. <số thứ tự trong chương>: <Tiêu đề hình>` (ví dụ: `Hình 2. 1`, `Hình 3. 1`..`Hình 3. 22`, `Hình 4. 1`..`Hình 4. 23`).
   - Trong báo cáo mẫu có **6 hình** ở Chương 2, **22 hình** ở Chương 3 (7 Use Case, 7 Activity, 7 Sequence, 1 Database Schema), và **23 hình** ở Chương 4 (ảnh chụp giao diện thực tế).
4. **Cách viết kết luận:**
   - Tách bạch rõ **Các phần đã làm được** (có bảng đối chiếu mục tiêu – minh chứng – mức độ) và **Các phần chưa làm được** (nêu trung thực giới hạn phạm vi/thời gian/kiểm thử tải), sau đó đưa ra **Kiến nghị / Hướng phát triển** cụ thể.
5. **Cách trình bày tài liệu tham khảo:**
   - Theo chuẩn **IEEE tiếng Việt**: `[STT] Tác giả/Tổ chức, “Tên tài liệu/bài viết,” Nguồn/Nhà xuất bản, Ngày/Năm. [Trực tuyến]. Available: <URL>. [Đã truy cập <ngày>].`
   - Trích dẫn ngay trong nội dung bằng ký hiệu `[1]`, `[2]`...

---

## 4. Đặc điểm văn phong học thuật cần tuân thủ

- Ngôi thứ ba hoặc thể bị động khách quan trong nội dung chính (*"Hệ thống được thiết kế...", "Chương này trình bày..."*); chỉ dùng ngôi thứ nhất ở **Lời cam đoan** (*"Tôi..."*) và **Lời cảm ơn** (*"Em..."*).
- Không dùng từ ngữ hội thoại, không dùng emoji/icon trang trí trong nội dung học thuật, không viết kiểu quảng cáo sản phẩm.
- Mỗi chương đều mở đầu bằng 1 đoạn ngắn giới thiệu phạm vi chương.
- Mọi công nghệ giới thiệu ở Chương 2 đều gắn trực tiếp với bài toán thực tế của hệ thống đang xây dựng, tránh lý thuyết sách giáo khoa rời rạc.

---

## 5. Cấu trúc đề xuất áp dụng cho đồ án ABC English

Áp dụng khung **5 chương chuẩn mực của báo cáo mẫu**, đồng thời lồng ghép đầy đủ các phân tích chuyên sâu theo yêu cầu đề bài đối với hệ thống **ABC English** (nền tảng học tiếng Anh tích hợp AI, cá nhân hóa lộ trình, lặp lại ngắt quãng SM-2 và kiểm tra thích ứng):

- **Phần đầu:** Trang bìa, Trang bìa phụ, Lời cam đoan, Lời cảm ơn, Tóm tắt (tiếng Việt), Abstract (tiếng Anh), Mục lục, Danh mục thuật ngữ viết tắt, Danh mục bảng, Danh mục hình.
- **Chương 1. Tổng quan đề tài:** `1.1` Tên đề tài; `1.2` Lý do chọn đề tài & bối cảnh thực tế; `1.3` Phát biểu bài toán & tính cấp thiết; `1.4` Mục tiêu đề tài; `1.5` Phương pháp nghiên cứu; `1.6` Phạm vi & đối tượng nghiên cứu; `1.7` Ý nghĩa khoa học, thực tiễn, đóng góp của đề tài và bố cục báo cáo.
- **Chương 2. Cơ sở lý thuyết và công nghệ sử dụng:** Cơ sở lý thuyết (E-learning cá nhân hóa, CEFR A1–C2, Spaced Repetition SM-2, LLM & Whisper Speech-to-Text, RBAC & JWT) và các công nghệ thực tế của dự án (Java 17 & Spring Boot 3.2.5, Spring Security & JWT, Spring Data JPA & PostgreSQL, React 18 & Hệ sinh thái Frontend, Groq AI API & WebFlux, WebSocket/STOMP, Docker/PWA & Công cụ phát triển) kèm phân tích ưu/nhược điểm và lý do lựa chọn.
- **Chương 3. Khảo sát, phân tích và thiết kế hệ thống:**
  - `3.1` Khảo sát hiện trạng và phân tích yêu cầu (Yêu cầu chức năng theo tác nhân, Yêu cầu phi chức năng, Quy tắc nghiệp vụ, Ma trận phân quyền RBAC).
  - `3.2` Thiết kế Use Case (Tổng quát + phân rã theo tác nhân & nhóm chức năng) và `3.3` Đặc tả chi tiết Use Case.
  - `3.4` Kiến trúc hệ thống (Tổng thể, Phân lớp Backend, Kiến trúc Frontend, Thành phần/Module, Luồng dữ liệu & Bảo mật JWT).
  - `3.5` Thiết kế thuật toán và quy trình xử lý (Sơ đồ hoạt động, Sơ đồ tuần tự, Lưu đồ thuật toán SM-2, CAT Placement & Mistake Bank, Vòng đời trạng thái phiên thi/yêu cầu).
  - `3.6` Thiết kế cơ sở dữ liệu (ERD tổng thể & theo module, Mô hình logic/vật lý, Bảng quan hệ các thực thể chính — chi tiết 43 bảng đặt trong Phụ lục).
- **Chương 4. Xây dựng, triển khai và kiểm thử hệ thống:**
  - `4.1` Môi trường, công cụ, cấu trúc mã nguồn và cấu hình triển khai.
  - `4.2` Triển khai các phân hệ chức năng cốt lõi (kèm luồng dữ liệu, thành phần Frontend/Backend, API, bảng DB, kiểm tra hợp lệ và xử lý ngoại lệ).
  - `4.3` Giao diện thực tế (hoặc trạng thái ghi nhận trực tiếp từ hệ thống) theo từng nhóm người dùng.
  - `4.4` Kiểm thử và đánh giá hệ thống (Mục tiêu, Phạm vi, Phương pháp, Môi trường, Kết quả chạy bộ test thực tế Backend/Frontend và Bảng Test Case).
- **Chương 5. Kết luận và hướng phát triển:** `5.1` Kết luận (kèm Bảng đối chiếu mức độ hoàn thành thực tế: Đã hoàn thành / Hoàn thành một phần / Chưa hoàn thành), `5.2` Hạn chế tồn tại và rủi ro kỹ thuật, `5.3` Kiến nghị và hướng phát triển tương lai.
- **Tài liệu tham khảo:** Chuẩn IEEE, chỉ trích dẫn tài liệu chính thức có thật.
- **Phụ lục:** Phụ lục A (Data Dictionary đầy đủ 43 bảng PostgreSQL), Phụ lục B (Danh mục API Endpoints thực tế), Phụ lục C (Hướng dẫn cài đặt, cấu hình và triển khai), Phụ lục D (Trích dẫn thuật toán cốt lõi & Bảng Test Case mở rộng).
