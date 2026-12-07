# HỒ SƠ BÁO CÁO ĐỒ ÁN TỐT NGHIỆP — HỆ THỐNG ABC ENGLISH

Thư mục `DoAnTotNghiep/` lưu trữ toàn bộ tài liệu phân tích hệ thống, sơ đồ kỹ thuật SVG, ảnh chụp giao diện thực tế và bộ báo cáo hoàn chỉnh của đề tài **"Xây dựng Nền tảng Học Tiếng Anh Trực tuyến Tích hợp Trí tuệ Nhân tạo và Lộ trình Cá nhân hóa (ABC English)"**, được xây dựng trên cơ sở phân tích 100% mã nguồn thực tế và cấu trúc học thuật của báo cáo mẫu.

## Cấu trúc thư mục

| Thành phần | Đường dẫn | Nội dung chi tiết |
| :--- | :--- | :--- |
| **Báo cáo tổng hợp đầy đủ** | [`BaoCaoDoAnTotNghiep.md`](./BaoCaoDoAnTotNghiep.md) | Văn bản báo cáo hoàn chỉnh ghép từ Phần đầu đến Phụ lục |
| **Các chương tách rời** | [`chapters/00_PhanDau.md`](./chapters/00_PhanDau.md) – [`07_PhuLuc.md`](./chapters/07_PhuLuc.md) | Trang bìa, Lời cam đoan/cảm ơn, Mục lục, Chương 1–5, Tài liệu tham khảo IEEE, Phụ lục A–D (44 bảng & 270 API) |
| **Tài liệu phân tích & truy vết** | [`analysis/01_PhanTichBaoCaoMau.md`](./analysis/01_PhanTichBaoCaoMau.md) – [`06_DeCuongBaoCao.md`](./analysis/06_DeCuongBaoCao.md) | Phân tích báo cáo mẫu PDF 99 trang, phân tích mã nguồn, Ma trận truy vết (`TraceabilityMatrix`), danh sách chức năng, CSDL PostgreSQL & Đề cương |
| **Bộ sơ đồ kỹ thuật SVG** | [`diagrams/`](./diagrams/) | 17 sơ đồ chuẩn vector (`01_usecase_tong_quat.svg` đến `17_cau_hinh_moi_truong.svg`) |
| **Ảnh chụp giao diện thực tế** | [`screenshots/`](./screenshots/) | 18 ảnh chụp trực tiếp trên Chrome (`1440×900` Desktop & `390×844` Mobile) từ ứng dụng vận hành thực tế |

## Hướng dẫn bổ sung thông tin cá nhân trước khi nộp/in ấn

Vui lòng thay thế các thẻ đánh dấu `[... — BỔ SUNG SAU]` ở phần đầu của [`chapters/00_PhanDau.md`](./chapters/00_PhanDau.md) và [`BaoCaoDoAnTotNghiep.md`](./BaoCaoDoAnTotNghiep.md) gồm: Tên trường/khoa, Họ tên sinh viên, MSSV, Lớp/Khóa, Họ tên Giảng viên hướng dẫn, Cán bộ phản biện và Địa danh – Thời gian bảo vệ.

## Ghi chú tính toàn vẹn hệ thống

Toàn bộ nội dung trong `DoAnTotNghiep/` được xây dựng theo nguyên tắc chỉ đọc đối với mã nguồn dự án: không chỉnh sửa mã nguồn Backend/Frontend, không thay đổi cơ sở dữ liệu vận hành và không lưu khóa bí mật hay mật khẩu thật vào tài liệu.
