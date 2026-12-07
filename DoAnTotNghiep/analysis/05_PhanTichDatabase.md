# PHÂN TÍCH CƠ SỞ DỮ LIỆU HỆ THỐNG ABC ENGLISH

**Hệ quản trị cơ sở dữ liệu:** PostgreSQL (`abcenglish`, Dialect `org.hibernate.dialect.PostgreSQLDialect`).  
**Cơ chế ánh xạ:** Spring Data JPA / Hibernate (`spring.jpa.hibernate.ddl-auto=update`) kết hợp script di trú `schema-migration.sql` chạy qua `DatabaseMigrationRunner` khi khởi động và Flyway script `V1__add_test_session_columns.sql`.  
**Tổng quy mô:** **44 bảng** (`515` cột).

---

## 1. Phân nhóm 44 bảng theo Miền nghiệp vụ

### Nhóm 1: Người dùng, Bảo mật & Cá nhân hóa (5 bảng)
1. `users` (16 cột, 11 bản ghi mẫu) — Tài khoản, vai trò (`STUDENT`, `TEACHER`, `ADMIN`), trình độ (`A1–C2`), nhóm tuổi (`KID`, `TEEN`, `ADULT`), uy tín diễn đàn. Ràng buộc `UNIQUE(username)`, `UNIQUE(email)`.
2. `password_reset_tokens` (7 cột) — Lưu OTP 6 số, thời hạn 15 phút, trạng thái `used`.
3. `user_learning_profiles` (13 cột, 4 bản ghi) — Hồ sơ mục tiêu học (`target_goal`, `target_score`, `daily_time_commitment`, `preferred_study_time`), điểm 4 kỹ năng (`listening_score`, `reading_score`, `writing_score`, `speaking_score`), `current_cefr_level`. Ràng buộc `UNIQUE(user_id)`.
4. `user_mistakes` (12 cột, 6 bản ghi) — Sổ tay lỗi sai (`question_type`, `question_content`, `user_wrong_answer`, `correct_answer`, `ai_explanation`, `error_tag`, `consecutive_correct_count`, `resolved`).
5. `ai_chat_history` (6 cột, 3 bản ghi) — Lịch sử hội thoại với Gia sư AI.

### Nhóm 2: Khóa học, Bài học & Chứng chỉ (9 bảng)
6. `courses` (16 cột, 11 bản ghi) — Danh mục khóa học CEFR, giảng viên, đánh giá, số lượt đăng ký, trạng thái phê duyệt (`active`).
7. `lessons` (11 cột, 113 bản ghi) — Bài học thuộc khóa (`course_id`), thứ tự `order_index`, `video_url`, `duration_minutes`.
8. `lesson_contents` (10 cột, 113 bản ghi) — Nội dung văn bản, quy tắc ngữ pháp, danh sách từ vựng, điểm chính, audio/image.
9. `lesson_vocabulary` (10 cột, 290 bản ghi) — Từ vựng gắn trực tiếp với từng bài học.
10. `lesson_completion_settings` (12 cột) — Quy tắc mở khóa & điều kiện hoàn thành bài học (`UNIQUE(lesson_id)`).
11. `lesson_progress` (21 cột) — Theo dõi chi tiết từng phần học (contentViewed, exercisesCompleted, testCompleted, thời gian, điểm số).
12. `user_progress` (9 cột, 11 bản ghi) — Tiến độ hoàn thành bài học theo khóa và user.
13. `video_subtitles` (9 cột) — Phụ đề video đồng bộ theo mốc thời gian (`start_time`, `end_time`, `language`).
14. `certificates` (9 cột) — Chứng chỉ tốt nghiệp khóa học (`UNIQUE(certificate_code)`, `UNIQUE(user_id, course_id)`).

### Nhóm 3: Từ vựng & Lặp lại Ngắt quãng (2 bảng)
15. `vocabulary_words` (15 cột, **11.085 bản ghi**) — Kho từ vựng CEFR A1–C2 (word, pronunciation IPA, translation VI, definition, example, example_translation, category, audio/image URL). Các cột văn bản được mở rộng sang `TEXT` qua `schema-migration.sql` để chứa định nghĩa dài từ Wiktionary/TVTD.
16. `saved_words` (14 cột, 20 bản ghi) — Sổ từ vựng cá nhân và thông số SM-2 (`interval_days`, `next_review_date`, `review_count`, `correct_count`, `learned`).

### Nhóm 4: Bài tập & Truyện tương tác (7 bảng)
17. `exercises` (17 cột, 27 bản ghi) — Bài tập 4 kỹ năng & ngữ pháp/từ vựng (`ExerciseType`).
18. `exercise_questions` (10 cột, **1.079 bản ghi**) — Câu hỏi chi tiết cho bài tập (`QuestionType` 10 loại).
19. `exercise_submissions` (14 cột) — Bài nộp và điểm chấm AI (`ai_score`, `ai_feedback`, `user_essay_answer`).
20. `quiz_results` (9 cột, 5 bản ghi) — Kết quả các lượt quiz ngắn.
21. `stories` (11 cột) — Truyện đọc tương tác phân cấp CEFR.
22. `story_steps` (11 cột) — Các bước đọc + câu hỏi trong truyện; có **khóa ngoại vật lý `story_id → stories(id)`** (`@ManyToOne`).
23. `user_story_progress` (11 cột) — Tiến độ đọc truyện của học viên.

### Nhóm 5: Hệ thống Thi & Đánh giá (12 bảng)
24. `tests` (16 cột, 4 bản ghi) — Đề thi chuẩn & Placement (`TestType`: 13 loại).
25. `test_sections` (12 cột) — Phân phần trong đề thi (`INFO`, `VOCABULARY`, `GRAMMAR`, `READING`, `LISTENING`, `WRITING`, `SPEAKING`, `MIXED`).
26. `test_questions` (11 cột) — Ngân hàng câu hỏi đề thi.
27. `test_sessions` (21 cột, 16 bản ghi) — Phiên làm bài thi có đếm ngược, trạng thái `TestStatus`, `answers_json`, `section_progress_json`, `auto_submitted`.
28. `test_answers` (15 cột) — Câu trả lời lưu nháp/chính thức theo từng câu và điểm AI.
29. `test_results` (17 cột, 16 bản ghi) — Tổng hợp kết quả thi.
30. `test_question_results` (19 cột) — Chi tiết chấm từng câu trong kết quả thi.
31. `lesson_tests` (10 cột) — Bài kiểm tra gắn với bài học.
32. `lesson_test_results` (15 cột) — Kết quả bài kiểm tra cuối bài học.
33. `mini_tests` (10 cột) — Bài kiểm tra nhanh trong bài học.
34. `mini_test_questions` (10 cột) — Câu hỏi của Mini-test.
35. `mini_test_results` (14 cột) — Kết quả Mini-test kèm `ai_feedback`.

### Nhóm 6: Gamification, Cộng đồng, Mentor & Thông báo (9 bảng)
36. `daily_challenges` (10 cột, 10 bản ghi) — Thử thách hàng ngày (6 loại `ChallengeType`, `xp_reward`).
37. `user_challenges` (8 cột, 8 bản ghi) — Tiến độ thực hiện thử thách của người dùng.
38. `user_badges` (8 cột, 12 bản ghi) — Huy hiệu đã đạt được (`rarity`, `earned_at`).
39. `forum_posts` (12 cột, 6 bản ghi) — Bài viết hỏi đáp trên diễn đàn (`tags`, `upvote_count`, `accepted_comment_id`, `solved`).
40. `forum_comments` (7 cột, 7 bản ghi) — Bình luận trả lời (`accepted`, `upvote_count`).
41. `forum_upvotes` (7 cột) — Ghi nhận lượt bình chọn Up/Down tránh vote trùng.
42. `mentor_assignments` (6 cột) — Phân công Mentor – Student (`ACTIVE`, `COMPLETED`, `CANCELLED`).
43. `chat_messages` (6 cột, 1 bản ghi) — Tin nhắn 1-1 (`sender_id`, `receiver_id`, `seen`).
44. `notifications` (8 cột, 1 bản ghi) — Thông báo cá nhân (`NotificationType`: 8 loại).

---

## 2. Đặc điểm thiết kế mô hình dữ liệu quan sát được

1. **Quan hệ vật lý vs Quan hệ logic:** Trong DDL thực tế của PostgreSQL, duy nhất `story_steps.story_id` sử dụng ràng buộc khóa ngoại vật lý (`FOREIGN KEY` thông qua `@ManyToOne` + `@OneToMany CascadeType.ALL`). Toàn bộ 43 bảng còn lại liên kết thông qua các trường định danh logic (`user_id`, `course_id`, `lesson_id`, `exercise_id`, `test_id`, `session_id`, `post_id`, `vocabulary_id`...) do tầng `Service`/`Repository` quản lý. Cách thiết kế này giúp tách module linh hoạt và tránh khóa chéo khi nhập dữ liệu hàng loạt (`SeedDataImporter`), nhưng đòi hỏi tầng ứng dụng phải tự đảm bảo toàn vẹn tham chiếu khi xóa bản ghi.
2. **Lưu trữ bán cấu trúc (JSON in TEXT):** Các trường `options` (`exercise_questions`, `test_questions`, `mini_test_questions`), `answers_json` và `section_progress_json` (`test_sessions`), `vocabulary` (`lesson_contents`) lưu chuỗi JSON trong cột `TEXT` để đáp ứng đa dạng định dạng câu hỏi mà không phải tạo thêm quá nhiều bảng phụ.
3. **Lưu ý cột văn bản dài khi di trú:** Bảng `lesson_test_results.answers_json`, `mini_test_results.question_results`, `test_results.question_results` và `test_question_results.question_results` trong Java Entity đang để mặc định `String` (`VARCHAR(255)` trong PostgreSQL) — nếu bài thi có nhiều câu trả lời chi tiết, chuỗi JSON có thể vượt 255 ký tự (một điểm hạn chế kỹ thuật cần lưu ý nâng lên `TEXT`).
