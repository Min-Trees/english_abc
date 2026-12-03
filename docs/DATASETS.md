# Nguồn dữ liệu mở cho ABC English

Tài liệu này liệt kê toàn bộ nguồn dữ liệu công khai đã dùng để xây dựng bộ
database khóa học / bài tập / từ vựng tiếng Anh, kèm giấy phép và cách nạp.

---

## 1. Tổng quan kết quả

| Chỉ số | Giá trị |
|---|---|
| Từ vựng (`vocabulary_words`) | **11.085** (A1–C2 đầy đủ 6 cấp) |
| → có nghĩa tiếng Việt thật | 8.734 (79%) |
| → có phiên âm IPA | 7.552 (68%) |
| → có ví dụ sử dụng | 3.822 (34%) |
| → chủ đề (`category`) | **245** chủ đề thực tế |
| Khóa học (`courses`) | **11** (5 khóa gốc + 6 từ nguồn mở) |
| Bài học (`lessons`) | **113** |
| Nội dung bài học (`lesson_contents`) | **113** |
| Từ vựng gắn bài học (`lesson_vocabulary`) | **290** |
| Bài tập (`exercises`) | **27** |
| Câu hỏi (`exercise_questions`) | **1.079** |
| Ngân hàng lỗi thường gặp | **40** |

Phân bố từ vựng theo CEFR: A1 = 1.100 · A2 = 1.739 · B1 = 2.891 · B2 = 3.240 · C1 = 1.158 · C2 = 957

> **Lọc chất lượng đã áp dụng:** loại 301 từ tiếng Đức lẫn từ nguồn Lexicon/EnglishCue
> (danh từ đứng riêng + câu ví dụ tiếng Đức), loại nghĩa dạng "viết tắt của X",
> và không còn ghép nghĩa tự động cho cụm danh từ (ví dụ "strong argument").

---

## 2. Danh sách nguồn dữ liệu

### 2.1 Từ vựng & ngữ pháp

| # | Nguồn | URL | Giấy phép | Dùng cho | Số lượng |
|---|---|---|---|---|---|
| 1 | **EnglishCue — English teaching datasets** | https://englishcue.app/datasets | CC BY 4.0 | Từ vựng theo chủ đề, collocations, idioms, phrasal verbs, từ dễ nhầm, dạng động từ | 2.525 + 429 + 255 + 327 + 120 + 1.000 |
| 2 | **Lexicon** (massimomazzariol/Lexicon) | https://github.com/massimomazzariol/Lexicon | MIT | Bộ từ vựng CEFR A1–C2 đã biên soạn: định nghĩa + ví dụ + liên kết từ | 12 pack (A1→C2) |
| 3 | **English CEFR Wordlist** (HuggingFace) | https://huggingface.co/datasets/w3nabil/english-cefr-wordlist | Mở | Từ + từ loại + mức CEFR (bổ sung phần còn thiếu) | ~9.984 |
| 4 | **language-learning-dataset-structured** | https://github.com/nezahatkorkmaz/language-learning-dataset-structured | MIT | 18.388 câu điền từ (fill-in-the-blank) + chương trình giáo dục A1–B2 | 18.388 |
| 5 | **Elispeak — common English mistakes** | https://github.com/elispeak/elispeak-common-english-mistakes | MIT | Ngân hàng lỗi thường gặp của người học Việt + câu luyện tập | 40 |

### 2.2 Bài đọc / nghe / nói / viết

| # | Nguồn | URL | Giấy phép | Dùng cho | Số lượng |
|---|---|---|---|---|---|
| 6 | **IELTS AI Dataset** (LuchoBazz) | https://github.com/LuchoBazz/ielts-ai-dataset | CC BY 4.0 | Bài đọc IELTS (passage + question groups TRUE/FALSE/NOT GIVEN, matching), đề writing Task 1/2, manifest listening | 4 bộ đọc + 1 đề viết |
| 7 | **conversation-topics** (jackships) | https://github.com/jackships/conversation-topics | CC BY 4.0 | Chủ đề thoại ESL / tranh luận / luyện viết (kèm follow-up questions) | 910 chủ đề |
| 8 | **HM.LearningEnglishScript** | https://github.com/HoangMy-Rudeus/HM.LearningEnglishScript | Mở | Kịch bản hội thoại IELTS Speaking & hội thoại văn phòng (B2–C1) | 30 kịch bản |

### 2.3 Từ điển Anh – Việt (nghĩa + IPA)

| # | Nguồn | URL | Giấy phép | Dùng cho | Số lượng |
|---|---|---|---|---|---|
| 9 | **minhqnd/dictionary** | https://github.com/minhqnd/dictionary | CC BY-SA 4.0 (đa giấy phép) | Nghĩa tiếng Việt + định nghĩa + IPA + ví dụ, cho 118.356 từ Anh | 443.116 định nghĩa VI |
| 10 | **vntk/dictionary** | https://github.com/vntk/dictionary | MIT | Từ điển Việt (nguồn dự phòng) | 31.327 mục |
| 11 | **toeic-600-words-dataset** | https://github.com/tranngocminhhieu/toeic-600-words-dataset | Mở | Nghĩa VI do người Việt biên soạn + phiên âm + ví dụ song ngữ + audio/image URL | 615 từ |
| 12 | **Wiktionary (Wiktextract / kaikki.org)** | https://kaikki.org/dictionary/English/ | CC BY-SA 4.0 | Bổ sung bản dịch tiếng Việt còn thiếu | +1.852 từ |

---

## 3. Kiến trúc pipeline

```
Internet (nguồn mở)
   │
   ├─ fetch_sources*.py ──────► dataset-sources/          (file thô)
   │       fetch_sources.py     EnglishCue, Lexicon, IELTS, Elispeak, CEFR
   │       fetch_sources2.py    EnglishCue (URL đúng), Lexicon 12 pack
   │       fetch_sources3.py    conversation-topics, HM dialogs
   │       fetch_sources4.py    toeic-600, vntk, minhqnd dictionary.db
   │       fetch_wiktionary.py  kaikki.org English dump → lọc bản dịch VI
   │
   ├─ build_vi_translations.py ─► dataset-sources/vi_translations.json
   │       (118.304 ánh xạ EN → nghĩa VI + IPA)
   │
   ├─ build_phrase_translations.py ─► dataset-sources/vi_phrase_translations.json
   │       (838 cụm từ: collocations / idioms / phrasal verbs)
   │
   └─ build_seed_data.py ──────► backend/src/main/resources/seed/seed-data.json
           │
           │  Chuẩn hoá: level A1–C2, lọc từ không phải tiếng Anh,
           │  gắn nghĩa VI + IPA + ví dụ, phân loại câu hỏi
           ▼   SeedDataImporter.java ──────► PostgreSQL
       @Order(2), chạy sau DataInitializer
       • courses / lessons / lesson_contents / lesson_vocabulary
       • vocabulary_words (theo lô 500 bản ghi)
       • exercises / exercise_questions
       • backfill: sinh câu hỏi MCQ cho bài tập còn trống
```

### Các file then chốt

| File | Vai trò |
|---|---|
| `fetch_sources.py` … `fetch_sources4.py`, `fetch_wiktionary.py` | Tải dữ liệu thô từ Internet |
| `build_vi_translations.py` | Trích bản dịch Việt + IPA từ SQLite từ điển |
| `build_phrase_translations.py` | Dịch cụm từ (bảng tra riêng + ghép từ thành phần) |
| `build_seed_data.py` | Transformer chính → `seed-data.json` |
| `backend/.../config/SeedDataImporter.java` | Importer Java → DB |
| `backend/src/main/resources/schema-migration.sql` | Mở rộng `varchar(255)` → `TEXT` |
| `apply_migration.py` | Chạy migration trực tiếp lên DB (idempotent) |
| `reset_content.py` | Xóa sạch bảng nội dung để nạp lại từ đầu |
| `verify_db.py` / `verify_api.py` | Kiểm tra dữ liệu trong DB và qua REST API |

---

## 4. Chạy lại pipeline

```bash
# 1) Tải nguồn (chỉ chạy 1 lần, file đã tải sẽ được bỏ qua)
python fetch_sources.py
python fetch_sources2.py
python fetch_sources3.py
python fetch_sources4.py
python fetch_wiktionary.py

# 2) Trích bản dịch Việt
python build_vi_translations.py
python build_phrase_translations.py

# 3) Gom về seed-data.json
python build_seed_data.py

# 4) Mở rộng cột DB (nếu chưa chạy)
python apply_migration.py

# 5) Reset + nạp lại
python reset_content.py
cd backend && mvn spring-boot:run
```

Importer chạy tự động khi khởi động backend và **idempotent** — chạy lại không
tạo bản ghi trùng.

---

## 5. Ánh xạ dữ liệu → schema

| Nguồn | Bảng đích | Ghi chú |
|---|---|---|
| curriculum outline + topics | `courses`, `lessons`, `lesson_contents` | 1 khóa = 1 level CEFR; mỗi topic = 1 bài học |
| curriculum words + từ điển | `lesson_vocabulary` | kèm `translation` (VI) + `pronunciation` (IPA) |
| EnglishCue + Lexicon + CEFR list | `vocabulary_words` | `translation` = nghĩa VI (NOT NULL), `definition` = định nghĩa EN, `pronunciation` = IPA |
| IELTS reading | `exercises` (READING) + `exercise_questions` | `content` = passage, `options` = JSON array, `correctAnswer` = index |
| grammar fill-blank | `exercises` (GRAMMAR) + `exercise_questions` | type = `FILL_BLANK`, 120 câu/level |
| IELTS writing | `exercises` (WRITING) + `exercise_questions` | type = `ESSAY`, chấm bằng AI |
| conversation-topics + HM dialogs | `exercises` (SPEAKING) + `exercise_questions` | type = `SPEAKING_PROMPT`, `content` = kịch bản thoại |
| Elispeak mistakes | `exercises` (GRAMMAR) + `exercise_questions` | type = `FILL_BLANK`, đáp án = câu đã sửa |

---

## 6. Endpoint liên quan

| Endpoint | Mô tả |
|---|---|
| `GET /api/courses` | Danh sách 11 khóa học (kèm `totalLessons`) |
| `GET /api/lessons/course/{id}` | Bài học của một khóa |
| `GET /api/lessons/{id}` | Chi tiết bài học + từ vựng gắn kèm |
| `GET /api/vocabulary` | Toàn bộ từ vựng (hỗ trợ `?level=` **và** `?category=` cùng lúc) |
| `GET /api/vocabulary/categories` | **245** chủ đề thực tể kèm số lượng từ — frontend dựng dropdown động |
| `GET /api/vocabulary/words` | Alias, có thêm tham số `?q=` tìm kiếm |
| `GET /api/exercises` | 27 bài tập, lọc theo `?type=` `?level=` `?skill=` `?topic=` |
| `GET /api/exercises/{id}` | Bài tập + danh sách câu hỏi + đáp án |
| `GET /api/progress/stats`, `/api/progress/course/{id}` | Tiến độ người dùng |
| `GET /api/analytics/my` | Thống kê học tập + đề xuất cá nhân hóa |
| `GET /api/learning-path` | Lộ trình + mốc thành tích theo CEFR |
| `GET /api/certificate/my` | Chứng chỉ đã nhận |
| `GET /api/notifications` | Thông báo |

> Lưu ý khi phát triển: `EnhancedExerciseController` đang ghi đè route `/api/exercises`,
> còn `ExerciseController` phục vụ `/api/exercises/v2`. Khi thêm field mới cần sửa
> **cả hai** để response nhất quán.

---

## 7. Ghi chú về giấy phép

- **MIT / CC BY 4.0** — dùng thương mại được, cần ghi công nhận nguồn.
  Đã lưu trong `seed-data.json` → `_meta.sources` để truy vết.
- **Wiktionary (CC BY-SA 4.0)** — dữ liệu từ điển có yêu cầu share-alike khi
  phân phối lại phần dẫn xuất; nên dùng cho nội bộ hoặc ghi công nhận rõ ràng.
- **IELTS AI Dataset (CC BY 4.0)** — nội dung do AI sinh, phù hợp luyện tập
  nhưng không nên coi là đề thi chính thức.
- **Toiec-600 / minhqnd dictionary** — dữ liệu từ điển cần kiểm tra giấy phép
  gốc của từng nguồn tổng hợp trước khi phát hành thương mại.

Với môi trường nội bộ / học tập, toàn bộ nguồn trên đều an toàn để sử dụng.
