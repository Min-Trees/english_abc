# PHỤ LỤC

## Phụ lục A: Từ điển dữ liệu đầy đủ 44 bảng PostgreSQL (`abcenglish`)

Tổng số bảng thực tế trong cơ sở dữ liệu PostgreSQL: **44 bảng** với **515 cột** được ghi nhận trực tiếp từ schema hệ thống.

### A.1. Bảng `ai_chat_history` (6 cột, 3 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('ai_chat_history_id_seq'::regclass)` |
| 2 | `ai_response` | `text` | YES | — |
| 3 | `conversation_context` | `character varying(255)` | YES | — |
| 4 | `created_at` | `timestamp without time zone` | YES | — |
| 5 | `user_id` | `bigint` | YES | — |
| 6 | `user_message` | `text` | NO | — |

### A.2. Bảng `certificates` (9 cột, 0 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('certificates_id_seq'::regclass)` |
| 2 | `certificate_code` | `character varying(40)` | NO | `UNIQUE` |
| 3 | `course_id` | `bigint` | NO | `UNIQUE` |
| 4 | `course_title` | `character varying(255)` | NO | — |
| 5 | `final_score` | `double precision` | NO | — |
| 6 | `issued_at` | `timestamp without time zone` | YES | — |
| 7 | `level` | `character varying(255)` | YES | — |
| 8 | `total_lessons` | `integer` | NO | — |
| 9 | `user_id` | `bigint` | NO | `UNIQUE` |

### A.3. Bảng `chat_messages` (6 cột, 1 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('chat_messages_id_seq'::regclass)` |
| 2 | `content` | `text` | NO | — |
| 3 | `receiver_id` | `bigint` | NO | — |
| 4 | `seen` | `boolean` | NO | — |
| 5 | `sender_id` | `bigint` | NO | — |
| 6 | `sent_at` | `timestamp without time zone` | YES | — |

### A.4. Bảng `courses` (16 cột, 11 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('courses_id_seq'::regclass)` |
| 2 | `category` | `text` | YES | — |
| 3 | `completed_lessons` | `integer` | NO | — |
| 4 | `created_at` | `timestamp without time zone` | YES | — |
| 5 | `description` | `text` | YES | — |
| 6 | `enrolled_count` | `integer` | NO | — |
| 7 | `featured` | `boolean` | NO | — |
| 8 | `instructor` | `text` | YES | — |
| 9 | `instructor_avatar` | `text` | YES | — |
| 10 | `level` | `character varying(255)` | YES | — |
| 11 | `rating` | `double precision` | NO | — |
| 12 | `thumbnail_url` | `text` | YES | — |
| 13 | `title` | `text` | NO | — |
| 14 | `total_lessons` | `integer` | NO | — |
| 15 | `updated_at` | `timestamp without time zone` | YES | — |
| 16 | `active` | `boolean` | YES | Default: `false` |

### A.5. Bảng `daily_challenges` (10 cột, 10 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('daily_challenges_id_seq'::regclass)` |
| 2 | `active` | `boolean` | NO | — |
| 3 | `challenge_date` | `date` | YES | — |
| 4 | `created_at` | `timestamp without time zone` | YES | — |
| 5 | `description` | `character varying(255)` | YES | — |
| 6 | `difficulty` | `character varying(255)` | YES | — |
| 7 | `target_goal` | `integer` | NO | — |
| 8 | `title` | `character varying(255)` | YES | — |
| 9 | `type` | `character varying(255)` | YES | — |
| 10 | `xp_reward` | `integer` | NO | — |

### A.6. Bảng `exercise_questions` (10 cột, 1079 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('exercise_questions_id_seq'::regclass)` |
| 2 | `content` | `text` | YES | — |
| 3 | `correct_answer` | `text` | YES | — |
| 4 | `exercise_id` | `bigint` | YES | — |
| 5 | `explanation` | `text` | YES | — |
| 6 | `options` | `text` | YES | — |
| 7 | `order_index` | `integer` | NO | — |
| 8 | `points` | `integer` | NO | — |
| 9 | `question` | `text` | NO | — |
| 10 | `type` | `character varying(255)` | YES | — |

### A.7. Bảng `exercise_submissions` (14 cột, 0 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('exercise_submissions_id_seq'::regclass)` |
| 2 | `ai_feedback` | `text` | YES | — |
| 3 | `ai_score` | `double precision` | YES | — |
| 4 | `correct` | `boolean` | NO | — |
| 5 | `correct_answer` | `character varying(255)` | YES | — |
| 6 | `exercise_id` | `bigint` | NO | — |
| 7 | `max_points` | `integer` | NO | — |
| 8 | `points_earned` | `integer` | NO | — |
| 9 | `question_id` | `bigint` | YES | — |
| 10 | `question_type` | `character varying(255)` | YES | — |
| 11 | `submitted_at` | `timestamp without time zone` | YES | — |
| 12 | `user_answer` | `text` | YES | — |
| 13 | `user_essay_answer` | `text` | YES | — |
| 14 | `user_id` | `bigint` | NO | — |

### A.8. Bảng `exercises` (17 cột, 27 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('exercises_id_seq'::regclass)` |
| 2 | `active` | `boolean` | NO | — |
| 3 | `answer_key` | `text` | YES | — |
| 4 | `category` | `text` | YES | — |
| 5 | `content` | `text` | YES | — |
| 6 | `created_at` | `timestamp without time zone` | YES | — |
| 7 | `created_by` | `bigint` | YES | — |
| 8 | `description` | `text` | YES | — |
| 9 | `duration_minutes` | `integer` | NO | — |
| 10 | `explanation` | `text` | YES | — |
| 11 | `instructions` | `text` | YES | — |
| 12 | `level` | `character varying(255)` | YES | — |
| 13 | `max_score` | `integer` | NO | — |
| 14 | `title` | `text` | NO | — |
| 15 | `topic` | `text` | YES | — |
| 16 | `type` | `character varying(255)` | YES | — |
| 17 | `updated_at` | `timestamp without time zone` | YES | — |

### A.9. Bảng `forum_comments` (7 cột, 7 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('forum_comments_id_seq'::regclass)` |
| 2 | `accepted` | `boolean` | NO | — |
| 3 | `content` | `text` | NO | — |
| 4 | `created_at` | `timestamp without time zone` | YES | — |
| 5 | `post_id` | `bigint` | NO | — |
| 6 | `upvote_count` | `integer` | NO | — |
| 7 | `user_id` | `bigint` | NO | — |

### A.10. Bảng `forum_posts` (12 cột, 6 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('forum_posts_id_seq'::regclass)` |
| 2 | `accepted_comment_id` | `bigint` | YES | — |
| 3 | `comment_count` | `integer` | NO | — |
| 4 | `content` | `text` | YES | — |
| 5 | `created_at` | `timestamp without time zone` | YES | — |
| 6 | `solved` | `boolean` | NO | — |
| 7 | `tags` | `character varying(255)` | YES | — |
| 8 | `title` | `character varying(255)` | NO | — |
| 9 | `updated_at` | `timestamp without time zone` | YES | — |
| 10 | `upvote_count` | `integer` | NO | — |
| 11 | `user_id` | `bigint` | NO | — |
| 12 | `view_count` | `integer` | NO | — |

### A.11. Bảng `forum_upvotes` (7 cột, 0 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('forum_upvotes_id_seq'::regclass)` |
| 2 | `comment_id` | `bigint` | YES | — |
| 3 | `created_at` | `timestamp without time zone` | YES | — |
| 4 | `post_id` | `bigint` | NO | — |
| 5 | `upvoted` | `boolean` | NO | — |
| 6 | `user_id` | `bigint` | NO | — |
| 7 | `vote_type` | `character varying(255)` | NO | — |

### A.12. Bảng `lesson_completion_settings` (12 cột, 0 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('lesson_completion_settings_id_seq'::regclass)` |
| 2 | `auto_unlock_next` | `boolean` | NO | — |
| 3 | `certificate_template` | `text` | YES | — |
| 4 | `completion_message` | `text` | YES | — |
| 5 | `created_at` | `timestamp without time zone` | YES | — |
| 6 | `lesson_id` | `bigint` | NO | `UNIQUE` |
| 7 | `min_exercise_score` | `integer` | NO | — |
| 8 | `min_test_score` | `integer` | NO | — |
| 9 | `require_content_view` | `boolean` | NO | — |
| 10 | `require_exercises` | `boolean` | NO | — |
| 11 | `require_mini_test` | `boolean` | NO | — |
| 12 | `updated_at` | `timestamp without time zone` | YES | — |

### A.13. Bảng `lesson_contents` (10 cột, 113 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('lesson_contents_id_seq'::regclass)` |
| 2 | `audio_url` | `text` | YES | — |
| 3 | `created_at` | `timestamp without time zone` | YES | — |
| 4 | `grammar_rules` | `text` | YES | — |
| 5 | `image_url` | `text` | YES | — |
| 6 | `key_points` | `text` | YES | — |
| 7 | `lesson_id` | `bigint` | NO | — |
| 8 | `text_content` | `text` | YES | — |
| 9 | `updated_at` | `timestamp without time zone` | YES | — |
| 10 | `vocabulary` | `text` | YES | — |

### A.14. Bảng `lesson_progress` (21 cột, 0 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('lesson_progress_id_seq'::regclass)` |
| 2 | `completed_sections` | `character varying(255)` | YES | — |
| 3 | `content_score` | `integer` | NO | — |
| 4 | `content_viewed` | `boolean` | NO | — |
| 5 | `content_viewed_at` | `timestamp without time zone` | YES | — |
| 6 | `course_id` | `bigint` | YES | — |
| 7 | `exercise_score` | `integer` | NO | — |
| 8 | `exercise_time_spent_seconds` | `integer` | NO | — |
| 9 | `exercises_completed` | `boolean` | NO | — |
| 10 | `exercises_completed_at` | `timestamp without time zone` | YES | — |
| 11 | `last_accessed_at` | `timestamp without time zone` | YES | — |
| 12 | `lesson_completed` | `boolean` | NO | — |
| 13 | `lesson_completed_at` | `timestamp without time zone` | YES | — |
| 14 | `lesson_id` | `bigint` | YES | — |
| 15 | `test_completed` | `boolean` | NO | — |
| 16 | `test_completed_at` | `timestamp without time zone` | YES | — |
| 17 | `test_score` | `integer` | NO | — |
| 18 | `test_time_spent_seconds` | `integer` | NO | — |
| 19 | `time_spent_seconds` | `integer` | NO | — |
| 20 | `total_score` | `integer` | NO | — |
| 21 | `user_id` | `bigint` | YES | — |

### A.15. Bảng `lesson_test_results` (15 cột, 0 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('lesson_test_results_id_seq'::regclass)` |
| 2 | `answers_json` | `character varying(255)` | YES | — |
| 3 | `correct_answers` | `integer` | NO | — |
| 4 | `course_id` | `bigint` | YES | — |
| 5 | `lesson_id` | `bigint` | YES | — |
| 6 | `passed` | `boolean` | NO | — |
| 7 | `score` | `double precision` | NO | — |
| 8 | `session_id` | `character varying(255)` | YES | — |
| 9 | `started_at` | `timestamp without time zone` | YES | — |
| 10 | `submitted_at` | `timestamp without time zone` | YES | — |
| 11 | `test_id` | `bigint` | YES | — |
| 12 | `time_spent_seconds` | `integer` | NO | — |
| 13 | `total_questions` | `integer` | NO | — |
| 14 | `user_id` | `bigint` | YES | — |
| 15 | `xp_earned` | `integer` | NO | — |

### A.16. Bảng `lesson_tests` (10 cột, 0 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('lesson_tests_id_seq'::regclass)` |
| 2 | `active` | `boolean` | NO | — |
| 3 | `created_at` | `timestamp without time zone` | YES | — |
| 4 | `description` | `text` | YES | — |
| 5 | `duration_minutes` | `integer` | NO | — |
| 6 | `lesson_id` | `bigint` | NO | — |
| 7 | `max_score` | `integer` | NO | — |
| 8 | `passing_score` | `integer` | NO | — |
| 9 | `title` | `character varying(255)` | NO | — |
| 10 | `updated_at` | `timestamp without time zone` | YES | — |

### A.17. Bảng `lesson_vocabulary` (10 cột, 290 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('lesson_vocabulary_id_seq'::regclass)` |
| 2 | `audio_url` | `text` | YES | — |
| 3 | `created_at` | `timestamp without time zone` | YES | — |
| 4 | `definition` | `text` | YES | — |
| 5 | `example` | `text` | YES | — |
| 6 | `lesson_id` | `bigint` | NO | — |
| 7 | `order_index` | `integer` | NO | — |
| 8 | `pronunciation` | `text` | YES | — |
| 9 | `translation` | `text` | YES | — |
| 10 | `word` | `text` | NO | — |

### A.18. Bảng `lessons` (11 cột, 113 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('lessons_id_seq'::regclass)` |
| 2 | `active` | `boolean` | NO | — |
| 3 | `content` | `text` | YES | — |
| 4 | `course_id` | `bigint` | YES | — |
| 5 | `created_at` | `timestamp without time zone` | YES | — |
| 6 | `duration_minutes` | `integer` | NO | — |
| 7 | `level` | `character varying(255)` | YES | — |
| 8 | `order_index` | `integer` | NO | — |
| 9 | `title` | `text` | NO | — |
| 10 | `updated_at` | `timestamp without time zone` | YES | — |
| 11 | `video_url` | `text` | YES | — |

### A.19. Bảng `mentor_assignments` (6 cột, 0 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('mentor_assignments_id_seq'::regclass)` |
| 2 | `assigned_at` | `timestamp without time zone` | YES | — |
| 3 | `learning_goal` | `character varying(500)` | YES | — |
| 4 | `mentor_id` | `bigint` | NO | — |
| 5 | `status` | `character varying(255)` | YES | — |
| 6 | `student_id` | `bigint` | NO | — |

### A.20. Bảng `mini_test_questions` (10 cột, 0 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('mini_test_questions_id_seq'::regclass)` |
| 2 | `content` | `text` | YES | — |
| 3 | `correct_answer` | `text` | YES | — |
| 4 | `explanation` | `text` | YES | — |
| 5 | `options` | `text` | YES | — |
| 6 | `order_index` | `integer` | NO | — |
| 7 | `points` | `integer` | NO | — |
| 8 | `question` | `text` | NO | — |
| 9 | `test_id` | `bigint` | NO | — |
| 10 | `type` | `character varying(255)` | YES | — |

### A.21. Bảng `mini_test_results` (14 cột, 0 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('mini_test_results_id_seq'::regclass)` |
| 2 | `ai_feedback` | `text` | YES | — |
| 3 | `completed_at` | `timestamp without time zone` | YES | — |
| 4 | `correct_answers` | `integer` | NO | — |
| 5 | `lesson_id` | `bigint` | YES | — |
| 6 | `passed` | `boolean` | NO | — |
| 7 | `percentage` | `character varying(255)` | YES | — |
| 8 | `question_results` | `character varying(255)` | YES | — |
| 9 | `score` | `integer` | NO | — |
| 10 | `test_id` | `bigint` | YES | — |
| 11 | `test_title` | `character varying(255)` | YES | — |
| 12 | `time_spent_seconds` | `integer` | NO | — |
| 13 | `total_questions` | `integer` | NO | — |
| 14 | `user_id` | `bigint` | YES | — |

### A.22. Bảng `mini_tests` (10 cột, 0 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('mini_tests_id_seq'::regclass)` |
| 2 | `active` | `boolean` | NO | — |
| 3 | `created_at` | `timestamp without time zone` | YES | — |
| 4 | `description` | `text` | YES | — |
| 5 | `duration_minutes` | `integer` | NO | — |
| 6 | `lesson_id` | `bigint` | NO | — |
| 7 | `max_score` | `integer` | NO | — |
| 8 | `passing_score` | `integer` | NO | — |
| 9 | `title` | `character varying(255)` | NO | — |
| 10 | `updated_at` | `timestamp without time zone` | YES | — |

### A.23. Bảng `notifications` (8 cột, 1 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('notifications_id_seq'::regclass)` |
| 2 | `created_at` | `timestamp without time zone` | YES | — |
| 3 | `is_read` | `boolean` | NO | — |
| 4 | `link` | `character varying(300)` | YES | — |
| 5 | `message` | `text` | YES | — |
| 6 | `title` | `character varying(200)` | NO | — |
| 7 | `type` | `character varying(40)` | NO | — |
| 8 | `user_id` | `bigint` | NO | — |

### A.24. Bảng `password_reset_tokens` (7 cột, 0 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('password_reset_tokens_id_seq'::regclass)` |
| 2 | `created_at` | `timestamp without time zone` | YES | — |
| 3 | `email` | `character varying(255)` | NO | — |
| 4 | `expires_at` | `timestamp without time zone` | YES | — |
| 5 | `otp` | `character varying(10)` | NO | — |
| 6 | `used` | `boolean` | NO | — |
| 7 | `user_id` | `bigint` | NO | — |

### A.25. Bảng `quiz_results` (9 cột, 5 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('quiz_results_id_seq'::regclass)` |
| 2 | `completed_at` | `timestamp without time zone` | YES | — |
| 3 | `correct_answers` | `integer` | NO | — |
| 4 | `course_id` | `bigint` | YES | — |
| 5 | `lesson_id` | `bigint` | YES | — |
| 6 | `quiz_type` | `character varying(255)` | YES | — |
| 7 | `score` | `double precision` | NO | — |
| 8 | `total_questions` | `integer` | NO | — |
| 9 | `user_id` | `bigint` | YES | — |

### A.26. Bảng `saved_words` (14 cột, 20 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('saved_words_id_seq'::regclass)` |
| 2 | `correct_count` | `integer` | NO | — |
| 3 | `interval_days` | `integer` | NO | — |
| 4 | `last_reviewed_at` | `timestamp without time zone` | YES | — |
| 5 | `learned` | `boolean` | NO | — |
| 6 | `level` | `character varying(255)` | YES | — |
| 7 | `next_review_date` | `date` | YES | — |
| 8 | `pronunciation` | `character varying(255)` | YES | — |
| 9 | `review_count` | `integer` | NO | — |
| 10 | `saved_at` | `timestamp without time zone` | YES | — |
| 11 | `translation` | `character varying(255)` | YES | — |
| 12 | `user_id` | `bigint` | NO | — |
| 13 | `vocabulary_id` | `bigint` | NO | — |
| 14 | `word` | `character varying(255)` | YES | — |

### A.27. Bảng `stories` (11 cột, 0 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('stories_id_seq'::regclass)` |
| 2 | `active` | `boolean` | NO | — |
| 3 | `category` | `character varying(255)` | YES | — |
| 4 | `cover_image_url` | `text` | YES | — |
| 5 | `created_at` | `timestamp without time zone` | YES | — |
| 6 | `created_by` | `bigint` | YES | — |
| 7 | `description` | `character varying(255)` | YES | — |
| 8 | `estimated_minutes` | `integer` | NO | — |
| 9 | `level` | `character varying(255)` | YES | — |
| 10 | `thumbnail_url` | `character varying(255)` | YES | — |
| 11 | `title` | `character varying(255)` | NO | — |

### A.28. Bảng `story_steps` (11 cột, 0 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('story_steps_id_seq'::regclass)` |
| 2 | `content` | `text` | NO | — |
| 3 | `correct_option` | `character varying(255)` | NO | — |
| 4 | `explanation` | `text` | YES | — |
| 5 | `image_url` | `text` | YES | — |
| 6 | `optiona` | `text` | YES | — |
| 7 | `optionb` | `text` | YES | — |
| 8 | `optionc` | `text` | YES | — |
| 9 | `question` | `text` | YES | — |
| 10 | `step_order` | `integer` | NO | — |
| 11 | `story_id` | `bigint` | NO | FK -> `stories.id` |

### A.29. Bảng `test_answers` (15 cột, 0 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('test_answers_id_seq'::regclass)` |
| 2 | `ai_feedback` | `text` | YES | — |
| 3 | `ai_graded` | `boolean` | NO | — |
| 4 | `ai_score` | `double precision` | YES | — |
| 5 | `answer` | `text` | YES | — |
| 6 | `answered_at` | `timestamp without time zone` | YES | — |
| 7 | `audio_url` | `text` | YES | — |
| 8 | `created_at` | `timestamp without time zone` | YES | — |
| 9 | `draft` | `boolean` | NO | — |
| 10 | `is_correct` | `boolean` | YES | — |
| 11 | `points` | `integer` | YES | — |
| 12 | `question_id` | `bigint` | YES | — |
| 13 | `question_index` | `integer` | NO | — |
| 14 | `session_id` | `bigint` | YES | — |
| 15 | `updated_at` | `timestamp without time zone` | YES | — |

### A.30. Bảng `test_question_results` (19 cột, 0 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('test_question_results_id_seq'::regclass)` |
| 2 | `ai_feedback` | `text` | YES | — |
| 3 | `ai_graded` | `boolean` | NO | — |
| 4 | `ai_score` | `double precision` | YES | — |
| 5 | `answered_at` | `timestamp without time zone` | YES | — |
| 6 | `audio_url` | `text` | YES | — |
| 7 | `correct_answer` | `text` | YES | — |
| 8 | `is_correct` | `boolean` | YES | — |
| 9 | `max_score` | `double precision` | YES | — |
| 10 | `points` | `integer` | YES | — |
| 11 | `question` | `text` | YES | — |
| 12 | `question_id` | `bigint` | YES | — |
| 13 | `question_index` | `integer` | NO | — |
| 14 | `question_results` | `character varying(255)` | YES | — |
| 15 | `question_type` | `character varying(255)` | YES | — |
| 16 | `result_id` | `bigint` | YES | — |
| 17 | `session_id` | `bigint` | YES | — |
| 18 | `test_id` | `bigint` | YES | — |
| 19 | `user_answer` | `text` | YES | — |

### A.31. Bảng `test_questions` (11 cột, 0 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('test_questions_id_seq'::regclass)` |
| 2 | `content` | `text` | YES | — |
| 3 | `correct_answer` | `text` | YES | — |
| 4 | `explanation` | `text` | YES | — |
| 5 | `lesson_id` | `bigint` | YES | — |
| 6 | `options` | `text` | YES | — |
| 7 | `order_index` | `integer` | NO | — |
| 8 | `points` | `integer` | NO | — |
| 9 | `question` | `text` | NO | — |
| 10 | `test_id` | `bigint` | YES | — |
| 11 | `type` | `character varying(255)` | YES | — |

### A.32. Bảng `test_results` (17 cột, 16 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('test_results_id_seq'::regclass)` |
| 2 | `completed_at` | `timestamp without time zone` | YES | — |
| 3 | `correct_answers` | `integer` | NO | — |
| 4 | `course_id` | `bigint` | YES | — |
| 5 | `lesson_id` | `bigint` | YES | — |
| 6 | `level` | `character varying(255)` | YES | — |
| 7 | `percentage` | `character varying(255)` | YES | — |
| 8 | `question_results` | `character varying(255)` | YES | — |
| 9 | `quiz_type` | `character varying(255)` | YES | — |
| 10 | `score` | `double precision` | NO | — |
| 11 | `test_id` | `bigint` | YES | — |
| 12 | `test_session_id` | `bigint` | YES | — |
| 13 | `test_title` | `character varying(255)` | YES | — |
| 14 | `test_type` | `character varying(255)` | YES | — |
| 15 | `time_spent_seconds` | `integer` | NO | — |
| 16 | `total_questions` | `integer` | NO | — |
| 17 | `user_id` | `bigint` | YES | — |

### A.33. Bảng `test_sections` (12 cột, 0 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('test_sections_id_seq'::regclass)` |
| 2 | `content` | `text` | YES | — |
| 3 | `duration_minutes` | `integer` | NO | — |
| 4 | `instructions` | `text` | YES | — |
| 5 | `max_score` | `integer` | NO | — |
| 6 | `order_index` | `integer` | NO | — |
| 7 | `questions_count` | `integer` | NO | — |
| 8 | `required` | `boolean` | NO | — |
| 9 | `shuffle_questions` | `boolean` | NO | — |
| 10 | `test_id` | `bigint` | YES | — |
| 11 | `title` | `character varying(255)` | NO | — |
| 12 | `type` | `character varying(255)` | YES | — |

### A.34. Bảng `test_sessions` (21 cột, 16 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('test_sessions_id_seq'::regclass)` |
| 2 | `answered_count` | `integer` | YES | — |
| 3 | `answers_json` | `text` | YES | — |
| 4 | `auto_submitted` | `boolean` | NO | — |
| 5 | `current_section` | `character varying(255)` | YES | — |
| 6 | `expired_at` | `timestamp without time zone` | YES | — |
| 7 | `has_sections` | `boolean` | NO | — |
| 8 | `level` | `character varying(255)` | YES | — |
| 9 | `questions_count` | `integer` | YES | — |
| 10 | `remaining_seconds` | `integer` | YES | — |
| 11 | `section_progress_json` | `text` | YES | — |
| 12 | `section_time_seconds` | `integer` | YES | — |
| 13 | `started_at` | `timestamp without time zone` | NO | — |
| 14 | `status` | `character varying(255)` | YES | — |
| 15 | `submitted_at` | `timestamp without time zone` | YES | — |
| 16 | `test_id` | `bigint` | NO | — |
| 17 | `test_title` | `character varying(255)` | YES | — |
| 18 | `test_type` | `character varying(255)` | YES | — |
| 19 | `timed` | `boolean` | NO | — |
| 20 | `total_time_seconds` | `integer` | YES | — |
| 21 | `user_id` | `bigint` | NO | — |

### A.35. Bảng `tests` (16 cột, 4 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('tests_id_seq'::regclass)` |
| 2 | `active` | `boolean` | NO | — |
| 3 | `category` | `character varying(255)` | YES | — |
| 4 | `created_at` | `timestamp without time zone` | YES | — |
| 5 | `created_by` | `bigint` | YES | — |
| 6 | `description` | `text` | YES | — |
| 7 | `duration_minutes` | `integer` | NO | — |
| 8 | `level` | `character varying(255)` | YES | — |
| 9 | `max_score` | `integer` | NO | — |
| 10 | `passing_score` | `integer` | NO | — |
| 11 | `question_data` | `text` | YES | — |
| 12 | `timed` | `boolean` | NO | — |
| 13 | `title` | `character varying(255)` | NO | — |
| 14 | `total_questions` | `integer` | NO | — |
| 15 | `type` | `character varying(255)` | YES | — |
| 16 | `updated_at` | `timestamp without time zone` | YES | — |

### A.36. Bảng `user_badges` (8 cột, 12 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('user_badges_id_seq'::regclass)` |
| 2 | `badge_description` | `character varying(255)` | YES | — |
| 3 | `badge_id` | `character varying(255)` | YES | — |
| 4 | `badge_name` | `character varying(255)` | YES | — |
| 5 | `earned_at` | `timestamp without time zone` | YES | — |
| 6 | `icon` | `character varying(255)` | YES | — |
| 7 | `rarity` | `character varying(255)` | YES | — |
| 8 | `user_id` | `bigint` | YES | — |

### A.37. Bảng `user_challenges` (8 cột, 8 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('user_challenges_id_seq'::regclass)` |
| 2 | `challenge_id` | `bigint` | YES | — |
| 3 | `completed` | `boolean` | NO | — |
| 4 | `completed_at` | `timestamp without time zone` | YES | — |
| 5 | `progress` | `integer` | NO | — |
| 6 | `started_at` | `timestamp without time zone` | YES | — |
| 7 | `user_id` | `bigint` | YES | — |
| 8 | `xp_earned` | `integer` | NO | — |

### A.38. Bảng `user_learning_profiles` (13 cột, 4 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('user_learning_profiles_id_seq'::regclass)` |
| 2 | `created_at` | `timestamp without time zone` | YES | — |
| 3 | `current_cefr_level` | `character varying(255)` | YES | — |
| 4 | `daily_time_commitment` | `integer` | YES | — |
| 5 | `listening_score` | `double precision` | YES | — |
| 6 | `preferred_study_time` | `character varying(255)` | YES | — |
| 7 | `reading_score` | `double precision` | YES | — |
| 8 | `speaking_score` | `double precision` | YES | — |
| 9 | `target_goal` | `character varying(255)` | YES | — |
| 10 | `target_score` | `double precision` | YES | — |
| 11 | `updated_at` | `timestamp without time zone` | YES | — |
| 12 | `user_id` | `bigint` | NO | `UNIQUE` |
| 13 | `writing_score` | `double precision` | YES | — |

### A.39. Bảng `user_mistakes` (12 cột, 6 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('user_mistakes_id_seq'::regclass)` |
| 2 | `ai_explanation` | `text` | YES | — |
| 3 | `consecutive_correct_count` | `integer` | NO | — |
| 4 | `correct_answer` | `text` | YES | — |
| 5 | `created_at` | `timestamp without time zone` | YES | — |
| 6 | `error_tag` | `character varying(255)` | YES | — |
| 7 | `last_reviewed_at` | `timestamp without time zone` | YES | — |
| 8 | `question_content` | `text` | YES | — |
| 9 | `question_type` | `character varying(255)` | YES | — |
| 10 | `resolved` | `boolean` | NO | — |
| 11 | `user_id` | `bigint` | NO | — |
| 12 | `user_wrong_answer` | `text` | YES | — |

### A.40. Bảng `user_progress` (9 cột, 11 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('user_progress_id_seq'::regclass)` |
| 2 | `completed` | `boolean` | NO | — |
| 3 | `completed_at` | `timestamp without time zone` | YES | — |
| 4 | `course_id` | `bigint` | YES | — |
| 5 | `last_accessed_at` | `timestamp without time zone` | YES | — |
| 6 | `lesson_id` | `bigint` | YES | — |
| 7 | `score` | `integer` | NO | — |
| 8 | `time_spent_minutes` | `integer` | NO | — |
| 9 | `user_id` | `bigint` | YES | — |

### A.41. Bảng `user_story_progress` (11 cột, 0 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('user_story_progress_id_seq'::regclass)` |
| 2 | `completed` | `boolean` | NO | — |
| 3 | `completed_at` | `timestamp without time zone` | YES | — |
| 4 | `correct_count` | `integer` | NO | — |
| 5 | `current_step` | `integer` | NO | — |
| 6 | `last_accessed_at` | `timestamp without time zone` | YES | — |
| 7 | `score` | `integer` | NO | — |
| 8 | `started_at` | `timestamp without time zone` | YES | — |
| 9 | `story_id` | `bigint` | NO | — |
| 10 | `total_steps` | `integer` | NO | — |
| 11 | `user_id` | `bigint` | NO | — |

### A.42. Bảng `users` (16 cột, 11 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('users_id_seq'::regclass)` |
| 2 | `accepted_answers` | `integer` | YES | — |
| 3 | `age_group` | `character varying(255)` | YES | — |
| 4 | `avatar_url` | `character varying(255)` | YES | — |
| 5 | `created_at` | `timestamp without time zone` | YES | — |
| 6 | `email` | `character varying(255)` | NO | `UNIQUE` |
| 7 | `enabled` | `boolean` | NO | — |
| 8 | `forum_answers` | `integer` | YES | — |
| 9 | `forum_posts` | `integer` | YES | — |
| 10 | `forum_reputation` | `integer` | YES | — |
| 11 | `full_name` | `character varying(255)` | YES | — |
| 12 | `level` | `character varying(255)` | YES | — |
| 13 | `password` | `character varying(255)` | NO | — |
| 14 | `role` | `character varying(255)` | YES | — |
| 15 | `updated_at` | `timestamp without time zone` | YES | — |
| 16 | `username` | `character varying(255)` | NO | `UNIQUE` |

### A.43. Bảng `video_subtitles` (9 cột, 0 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('video_subtitles_id_seq'::regclass)` |
| 2 | `content` | `character varying(255)` | YES | — |
| 3 | `created_at` | `timestamp without time zone` | YES | — |
| 4 | `end_time` | `integer` | NO | — |
| 5 | `language` | `character varying(255)` | YES | — |
| 6 | `lesson_id` | `bigint` | NO | — |
| 7 | `order_index` | `integer` | NO | — |
| 8 | `start_time` | `integer` | NO | — |
| 9 | `updated_at` | `timestamp without time zone` | YES | — |

### A.44. Bảng `vocabulary_words` (15 cột, 11085 bản ghi quan sát)

| STT | Tên cột | Kiểu dữ liệu | Cho phép NULL | Ràng buộc / Giá trị mặc định |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `bigint` | NO | `PK`; Default: `nextval('vocabulary_words_id_seq'::regclass)` |
| 2 | `audio_url` | `text` | YES | — |
| 3 | `category` | `text` | YES | — |
| 4 | `created_at` | `timestamp without time zone` | YES | — |
| 5 | `created_by` | `bigint` | YES | — |
| 6 | `definition` | `text` | YES | — |
| 7 | `example` | `text` | YES | — |
| 8 | `example_translation` | `text` | YES | — |
| 9 | `image_url` | `text` | YES | — |
| 10 | `level` | `character varying(255)` | YES | — |
| 11 | `pronunciation` | `text` | YES | — |
| 12 | `times_correct` | `integer` | NO | — |
| 13 | `times_reviewed` | `integer` | NO | — |
| 14 | `translation` | `text` | NO | — |
| 15 | `word` | `text` | NO | — |

## Phụ lục B: Danh mục đầy đủ API Endpoints theo 41 Controller

Hệ thống Backend cung cấp tổng cộng **270 endpoint** RESTful phân bổ trên **41 lớp Controller** dưới đây:

### B.1. `AIController` — Base path: `/api/ai` (3 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `POST` | `/api/ai/chat` | `public ResponseEntity<AIChatResponse> chat(` |
| 2 | `GET` | `/api/ai/history` | `public ResponseEntity<List<AIChatHistory>> getChatHistory(@RequestParam Long userId)` |
| 3 | `POST` | `/api/ai/writing-check` | `public ResponseEntity<Map<String, Object>> writingCheck(@RequestBody Map<String, Object> body)` |

### B.2. `AIExerciseController` — Base path: `/api/ai-exercises` (9 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `GET` | `/api/ai-exercises/skills` | `public ResponseEntity<ApiResponse<List<AIExerciseConfig.SkillOption>>> getSkills()` |
| 2 | `GET` | `/api/ai-exercises/topics` | `public ResponseEntity<ApiResponse<Map<String, Object>>> getTopics(@RequestParam String skill)` |
| 3 | `GET` | `/api/ai-exercises/levels` | `public ResponseEntity<ApiResponse<List<Map<String, String>>>> getLevels()` |
| 4 | `POST` | `/api/ai-exercises/generate` | `public ResponseEntity<ApiResponse<Map<String, Object>>> generateExercise(` |
| 5 | `POST` | `/api/ai-exercises/submit` | `public ResponseEntity<ApiResponse<Map<String, Object>>> submitExercise(` |
| 6 | `POST` | `/api/ai-exercises/grade-single` | `public ResponseEntity<ApiResponse<Map<String, Object>>> gradeSingleQuestion(` |
| 7 | `POST` | `/api/ai-exercises/transcribe` | `public ResponseEntity<ApiResponse<Map<String, Object>>> transcribeAudio(` |
| 8 | `POST` | `/api/ai-exercises/grade-speaking` | `public ResponseEntity<ApiResponse<Map<String, Object>>> gradeSpeaking(` |
| 9 | `GET` | `/api/ai-exercises/history` | `public ResponseEntity<ApiResponse<List<Object>>> getHistory(HttpServletRequest request)` |

### B.3. `AdminController` — Base path: `/api/admin` (9 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `GET` | `/api/admin/stats` | `public ResponseEntity<Map<String, Object>> getStats()` |
| 2 | `GET` | `/api/admin/users` | `public ResponseEntity<Map<String, Object>> getUsers(` |
| 3 | `GET` | `/api/admin/users/{userId}` | `public ResponseEntity<Map<String, Object>> getUserById(@PathVariable Long userId)` |
| 4 | `PUT` | `/api/admin/users/{userId}` | `public ResponseEntity<Map<String, Object>> updateUser(` |
| 5 | `PUT` | `/api/admin/users/{userId}/role` | `public ResponseEntity<Map<String, Object>> updateUserRole(` |
| 6 | `PUT` | `/api/admin/users/{userId}/status` | `public ResponseEntity<Map<String, Object>> updateUserStatus(` |
| 7 | `DELETE` | `/api/admin/users/{userId}` | `public ResponseEntity<Map<String, Object>> deleteUser(@PathVariable Long userId)` |
| 8 | `GET` | `/api/admin/reports` | `public ResponseEntity<Map<String, Object>> getReports()` |
| 9 | `GET` | `/api/admin/analytics` | `public ResponseEntity<Map<String, Object>> getAnalytics()` |

### B.4. `AgentController` — Base path: `/api/agent` (5 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `POST` | `/api/agent/chat` | `public ResponseEntity<Map<String, Object>> chat(@RequestBody Map<String, Object> request)` |
| 2 | `POST` | `/api/agent/score` | `public ResponseEntity<Map<String, Object>> scoreAnswer(@RequestBody Map<String, Object> requ...` |
| 3 | `POST` | `/api/agent/generate-exercises` | `public ResponseEntity<Map<String, Object>> generateExercises(@RequestBody Map<String, Object...` |
| 4 | `GET` | `/api/agent/guidance/{userId}` | `public ResponseEntity<Map<String, Object>> getGuidance(@PathVariable Long userId)` |
| 5 | `GET` | `/api/agent/history` | `public ResponseEntity<List<Map<String, Object>>> getHistory(` |

### B.5. `AnalyticsController` — Base path: `/api/analytics` (8 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `@GetMapping` | `/api/analytics` | `public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboard(HttpServletRequest requ...` |
| 2 | `GET` | `/api/analytics/my` | `public ResponseEntity<Map<String, Object>> getMyAnalytics(HttpServletRequest request)` |
| 3 | `GET` | `/api/analytics/stats` | `public ResponseEntity<ApiResponse<Map<String, Object>>> getStats(HttpServletRequest request)` |
| 4 | `GET` | `/api/analytics/skills` | `public ResponseEntity<ApiResponse<Map<String, Double>>> getSkills(HttpServletRequest request)` |
| 5 | `GET` | `/api/analytics/progress` | `public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getProgress(HttpServletRequest...` |
| 6 | `GET` | `/api/analytics/activity` | `public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getActivity(HttpServletRequest...` |
| 7 | `GET` | `/api/analytics/leaderboard` | `public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getLeaderboard(` |
| 8 | `GET` | `/api/analytics/vocabulary` | `public ResponseEntity<ApiResponse<Map<String, Object>>> getVocabAnalytics(HttpServletRequest...` |

### B.6. `AuthController` — Base path: `/api/auth` (9 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `POST` | `/api/auth/register` | `public ResponseEntity<Map<String, Object>> register(@RequestBody RegisterRequest request)` |
| 2 | `POST` | `/api/auth/login` | `public ResponseEntity<Map<String, Object>> login(@RequestBody AuthRequest request)` |
| 3 | `POST` | `/api/auth/logout` | `public ResponseEntity<Map<String, Object>> logout()` |
| 4 | `POST` | `/api/auth/refresh` | `public ResponseEntity<Map<String, Object>> refresh(@RequestBody(required = false) Map<String...` |
| 5 | `POST` | `/api/auth/forgot-password` | `public ResponseEntity<Map<String, Object>> forgotPassword(@RequestBody Map<String, Object> b...` |
| 6 | `POST` | `/api/auth/verify-otp` | `public ResponseEntity<Map<String, Object>> verifyOtp(@RequestBody Map<String, Object> body)` |
| 7 | `POST` | `/api/auth/reset-password` | `public ResponseEntity<Map<String, Object>> resetPassword(@RequestBody Map<String, Object> body)` |
| 8 | `POST` | `/api/auth/change-password` | `public ResponseEntity<Map<String, Object>> changePassword(HttpServletRequest request,` |
| 9 | `POST` | `/api/auth/social/{provider}` | `public ResponseEntity<Map<String, Object>> socialLogin(@PathVariable String provider,` |

### B.7. `CertificateController` — Base path: `/api/certificate` (5 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `GET` | `/api/certificate/my` | `public ResponseEntity<List<Map<String, Object>>> getMyCertificates(HttpServletRequest request)` |
| 2 | `GET` | `/api/certificate/{courseId}` | `public ResponseEntity<Map<String, Object>> getCertificate(HttpServletRequest request,` |
| 3 | `GET` | `/api/certificate/{courseId}/eligibility` | `public ResponseEntity<Map<String, Object>> checkEligibility(HttpServletRequest request,` |
| 4 | `POST` | `/api/certificate/{courseId}/generate` | `public ResponseEntity<Map<String, Object>> generate(HttpServletRequest request,` |
| 5 | `GET` | `/api/certificate/{courseId}/download` | `public ResponseEntity<Map<String, Object>> download(HttpServletRequest request,` |

### B.8. `ChatController` — Base path: `/api/chat` (6 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `POST` | `/api/chat/send` | `public ResponseEntity<Map<String, Object>> send(HttpServletRequest request,` |
| 2 | `GET` | `/api/chat/conversation/{otherUserId}` | `public ResponseEntity<Map<String, Object>> getConversation(HttpServletRequest request,` |
| 3 | `POST` | `/api/chat/conversation/{senderId}/seen` | `public ResponseEntity<Map<String, Object>> markAsSeen(HttpServletRequest request,` |
| 4 | `GET` | `/api/chat/unread-count` | `public ResponseEntity<Map<String, Object>> getUnreadCount(HttpServletRequest request)` |
| 5 | `GET` | `/api/chat/recent` | `public ResponseEntity<List<Map<String, Object>>> getRecentChats(HttpServletRequest request)` |
| 6 | `GET` | `/api/chat/contacts` | `public ResponseEntity<List<Map<String, Object>>> getContacts(HttpServletRequest request,` |

### B.9. `CourseController` — Base path: `/api/courses` (11 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `@GetMapping` | `/api/courses` | `public ResponseEntity<List<CourseDTO>> getAllCourses()` |
| 2 | `GET` | `/api/courses/featured` | `public ResponseEntity<List<CourseDTO>> getFeaturedCourses()` |
| 3 | `GET` | `/api/courses/level/{level}` | `public ResponseEntity<List<CourseDTO>> getCoursesByLevel(@PathVariable String level)` |
| 4 | `GET` | `/api/courses/{id}` | `public ResponseEntity<CourseDTO> getCourseById(@PathVariable Long id)` |
| 5 | `GET` | `/api/courses/{courseId}/lessons` | `public ResponseEntity<List<Lesson>> getLessons(@PathVariable Long courseId)` |
| 6 | `GET` | `/api/courses/{courseId}/progress` | `public ResponseEntity<Map<String, Object>> getCourseProgress(` |
| 7 | `GET` | `/api/courses/search` | `public ResponseEntity<List<CourseDTO>> searchCourses(` |
| 8 | `GET` | `/api/courses/my` | `public ResponseEntity<List<CourseDTO>> getMyCourses(HttpServletRequest request)` |
| 9 | `POST` | `/api/courses/{courseId}/enroll` | `public ResponseEntity<Map<String, Object>> enroll(@PathVariable Long courseId,` |
| 10 | `GET` | `/api/courses/{courseId}/chapters` | `public ResponseEntity<List<Map<String, Object>>> getChapters(@PathVariable Long courseId)` |
| 11 | `POST` | `/api/courses/{id}/approve` | `public ResponseEntity<Map<String, Object>> approveCourse(@PathVariable Long id)` |

### B.10. `CourseManagementController` — Base path: `/api/course-management` (11 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `@PostMapping` | `/api/course-management` | `public ResponseEntity<ApiResponse<Map<String, Object>>> createCourse(` |
| 2 | `PUT` | `/api/course-management/{id}` | `public ResponseEntity<ApiResponse<Map<String, Object>>> updateCourse(` |
| 3 | `DELETE` | `/api/course-management/{id}` | `public ResponseEntity<ApiResponse<Void>> deleteCourse(` |
| 4 | `@GetMapping` | `/api/course-management` | `public ResponseEntity<List<Course>> getAllCourses()` |
| 5 | `GET` | `/api/course-management/{id}` | `public ResponseEntity<CourseDetailDTO> getCourseById(@PathVariable Long id)` |
| 6 | `GET` | `/api/course-management/{id}/detail` | `public ResponseEntity<ApiResponse<CourseDetailDTO>> getCourseDetail(` |
| 7 | `GET` | `/api/course-management/level/{level}` | `public ResponseEntity<List<Course>> getCoursesByLevel(@PathVariable String level)` |
| 8 | `GET` | `/api/course-management/featured` | `public ResponseEntity<List<Course>> getFeaturedCourses()` |
| 9 | `POST` | `/api/course-management/{courseId}/enroll` | `public ResponseEntity<ApiResponse<Void>> enrollInCourse(` |
| 10 | `PUT` | `/api/course-management/{courseId}/lessons/order` | `public ResponseEntity<ApiResponse<Void>> reorderLessons(` |
| 11 | `GET` | `/api/course-management/{courseId}/stats` | `public ResponseEntity<ApiResponse<Map<String, Object>>> getCourseStats(` |

### B.11. `DailyChallengeController` — Base path: `/api/daily` (5 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `@GetMapping` | `/api/daily` | `public ResponseEntity<ApiResponse<Map<String, Object>>> getTodayChallenge(HttpServletRequest...` |
| 2 | `POST` | `/api/daily/submit` | `public ResponseEntity<ApiResponse<Map<String, Object>>> submitChallenge(` |
| 3 | `GET` | `/api/daily/week` | `public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getWeeklyProgress(HttpServletR...` |
| 4 | `GET` | `/api/daily/streak` | `public ResponseEntity<ApiResponse<Map<String, Object>>> getStreak(HttpServletRequest request)` |
| 5 | `GET` | `/api/daily/history` | `public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getHistory(` |

### B.12. `DashboardController` — Base path: `/api/dashboard` (1 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `GET` | `/api/dashboard/stats` | `public ResponseEntity<ApiResponse<Map<String, Object>>> getStats(` |

### B.13. `EnhancedExerciseController` — Base path: `/api/exercises` (8 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `@GetMapping` | `/api/exercises` | `public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAllExercises(` |
| 2 | `POST` | `/api/exercises/generate` | `public ResponseEntity<ApiResponse<AIExerciseData>> generateExercise(` |
| 3 | `GET` | `/api/exercises/{id}` | `public ResponseEntity<ApiResponse<Map<String, Object>>> getExerciseById(@PathVariable Long id)` |
| 4 | `POST` | `/api/exercises/{id}/submit` | `public ResponseEntity<ApiResponse<Map<String, Object>>> submitExercise(` |
| 5 | `POST` | `/api/exercises/suggest-vocab` | `public ResponseEntity<ApiResponse<List<Map<String, Object>>>> suggestVocabulary(` |
| 6 | `POST` | `/api/exercises/save-word` | `public ResponseEntity<ApiResponse<Void>> saveWordFromExercise(` |
| 7 | `GET` | `/api/exercises/results` | `public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getMyResults(HttpServletReques...` |
| 8 | `POST` | `/api/exercises/{id}/approve` | `public ResponseEntity<ApiResponse<Map<String, Object>>> approveExercise(@PathVariable Long id)` |

### B.14. `ExerciseController` — Base path: `/api/exercises/v2` (6 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `@GetMapping` | `/api/exercises/v2` | `public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAllExercises(` |
| 2 | `GET` | `/api/exercises/v2/{id}` | `public ResponseEntity<ApiResponse<Map<String, Object>>> getExerciseById(@PathVariable Long id)` |
| 3 | `POST` | `/api/exercises/v2/{id}/submit` | `public ResponseEntity<ApiResponse<Map<String, Object>>> submitExercise(` |
| 4 | `POST` | `/api/exercises/v2/{id}/grade-single` | `public ResponseEntity<ApiResponse<Map<String, Object>>> gradeSingleQuestion(` |
| 5 | `POST` | `/api/exercises/v2/create` | `public ResponseEntity<ApiResponse<Map<String, Object>>> createExercise(` |
| 6 | `GET` | `/api/exercises/v2/results` | `public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getUserResults(HttpServletRequ...` |

### B.15. `FlashcardController` — Base path: `/api/flashcards` (6 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `GET` | `/api/flashcards/today` | `public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getTodayCards(HttpServletReque...` |
| 2 | `POST` | `/api/flashcards/review` | `public ResponseEntity<ApiResponse<Map<String, Object>>> reviewCard(` |
| 3 | `GET` | `/api/flashcards/stats` | `public ResponseEntity<ApiResponse<Map<String, Object>>> getStats(HttpServletRequest request)` |
| 4 | `GET` | `/api/flashcards/all` | `public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAllCards(HttpServletRequest...` |
| 5 | `@PostMapping` | `/api/flashcards` | `public ResponseEntity<ApiResponse<Map<String, Object>>> addCard(` |
| 6 | `DELETE` | `/api/flashcards/{vocabularyId}` | `public ResponseEntity<ApiResponse<Void>> deleteCard(` |

### B.16. `ForumController` — Base path: `/api/forum` (17 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `GET` | `/api/forum/posts` | `public ResponseEntity<ApiResponse<Map<String, Object>>> getPosts(` |
| 2 | `GET` | `/api/forum/posts/search` | `public ResponseEntity<ApiResponse<Map<String, Object>>> searchPosts(` |
| 3 | `GET` | `/api/forum/tags` | `public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getPopularTags()` |
| 4 | `GET` | `/api/forum/posts/{id}` | `public ResponseEntity<ApiResponse<Map<String, Object>>> getPostById(` |
| 5 | `POST` | `/api/forum/posts` | `public ResponseEntity<ApiResponse<Map<String, Object>>> createPost(` |
| 6 | `PUT` | `/api/forum/posts/{id}` | `public ResponseEntity<ApiResponse<Map<String, Object>>> updatePost(` |
| 7 | `DELETE` | `/api/forum/posts/{id}` | `public ResponseEntity<ApiResponse<Void>> deletePost(` |
| 8 | `POST` | `/api/forum/posts/{id}/vote` | `public ResponseEntity<ApiResponse<Map<String, Object>>> votePost(` |
| 9 | `POST` | `/api/forum/posts/{id}/upvote` | `public ResponseEntity<ApiResponse<Map<String, Object>>> upvotePost(` |
| 10 | `GET` | `/api/forum/posts/{id}/comments` | `public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getComments(` |
| 11 | `POST` | `/api/forum/posts/{id}/comments` | `public ResponseEntity<ApiResponse<Map<String, Object>>> addComment(` |
| 12 | `DELETE` | `/api/forum/comments/{id}` | `public ResponseEntity<ApiResponse<Void>> deleteComment(` |
| 13 | `POST` | `/api/forum/comments/{id}/vote` | `public ResponseEntity<ApiResponse<Map<String, Object>>> voteComment(` |
| 14 | `POST` | `/api/forum/comments/{id}/upvote` | `public ResponseEntity<ApiResponse<Map<String, Object>>> upvoteComment(` |
| 15 | `POST` | `/api/forum/posts/{postId}/accept/{commentId}` | `public ResponseEntity<ApiResponse<Void>> acceptAnswer(` |
| 16 | `POST` | `/api/forum/ai/check-grammar` | `public ResponseEntity<ApiResponse<Map<String, Object>>> checkGrammar(` |
| 17 | `POST` | `/api/forum/ai/evaluate-answer` | `public ResponseEntity<ApiResponse<Map<String, Object>>> evaluateAnswer(` |

### B.17. `GamificationController` — Base path: `/api/gamification` (7 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `GET` | `/api/gamification/stats` | `public ResponseEntity<Map<String, Object>> getStats(HttpServletRequest request)` |
| 2 | `GET` | `/api/gamification/level` | `public ResponseEntity<Map<String, Object>> getLevel(HttpServletRequest request)` |
| 3 | `GET` | `/api/gamification/badges` | `public ResponseEntity<List<Map<String, Object>>> getAllBadges(HttpServletRequest request)` |
| 4 | `GET` | `/api/gamification/my-badges` | `public ResponseEntity<List<Map<String, Object>>> getMyBadges(HttpServletRequest request)` |
| 5 | `GET` | `/api/gamification/leaderboard` | `public ResponseEntity<List<Map<String, Object>>> getLeaderboard(` |
| 6 | `GET` | `/api/gamification/streak` | `public ResponseEntity<Map<String, Object>> getStreak(HttpServletRequest request)` |
| 7 | `POST` | `/api/gamification/activity` | `public ResponseEntity<Map<String, Object>> recordActivity(HttpServletRequest request)` |

### B.18. `HealthController` — Base path: `/api` (1 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `GET` | `/api/health` | `public ResponseEntity<Map<String, Object>> health()` |

### B.19. `LearningPathController` — Base path: `/api/learning-path` (4 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `@GetMapping` | `/api/learning-path` | `public ResponseEntity<Map<String, Object>> getPath(HttpServletRequest request)` |
| 2 | `POST` | `/api/learning-path/generate` | `public ResponseEntity<Map<String, Object>> generate(HttpServletRequest request)` |
| 3 | `POST` | `/api/learning-path/item/{itemId}/start` | `public ResponseEntity<Map<String, Object>> startItem(HttpServletRequest request,` |
| 4 | `POST` | `/api/learning-path/item/{itemId}/complete` | `public ResponseEntity<Map<String, Object>> completeItem(HttpServletRequest request,` |

### B.20. `LessonController` — Base path: `/api/lessons` (5 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `GET` | `/api/lessons/{id}` | `public ResponseEntity<ApiResponse<Map<String, Object>>> getLessonById(` |
| 2 | `GET` | `/api/lessons/course/{courseId}` | `public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getLessonsByCourse(@PathVariab...` |
| 3 | `POST` | `/api/lessons/{id}/start` | `public ResponseEntity<ApiResponse<Map<String, Object>>> startLesson(` |
| 4 | `POST` | `/api/lessons/{id}/complete` | `public ResponseEntity<ApiResponse<UserProgress>> completeLesson(` |
| 5 | `PUT` | `/api/lessons/{id}/progress` | `public ResponseEntity<ApiResponse<UserProgress>> updateProgress(` |

### B.21. `LessonFlowController` — Base path: `/api/lesson-flow` (6 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `GET` | `/api/lesson-flow/{id}` | `public ResponseEntity<ApiResponse<Map<String, Object>>> getLessonFlow(` |
| 2 | `GET` | `/api/lesson-flow/{id}/content` | `public ResponseEntity<ApiResponse<Map<String, Object>>> getLessonContent(` |
| 3 | `GET` | `/api/lesson-flow/{id}/exercises` | `public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getLessonExercises(` |
| 4 | `GET` | `/api/lesson-flow/{id}/exercise/{exerciseId}` | `public ResponseEntity<ApiResponse<Map<String, Object>>> getExerciseDetail(` |
| 5 | `GET` | `/api/lesson-flow/{id}/test` | `public ResponseEntity<ApiResponse<Map<String, Object>>> getLessonTest(` |
| 6 | `POST` | `/api/lesson-flow/{id}/progress` | `public ResponseEntity<ApiResponse<Map<String, Object>>> updateProgress(` |

### B.22. `LessonManagementController` — Base path: `/api/lesson-management` (22 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `POST` | `/api/lesson-management/lessons` | `public ResponseEntity<ApiResponse<LessonDetailDTO>> createLesson(` |
| 2 | `PUT` | `/api/lesson-management/lessons/{id}` | `public ResponseEntity<ApiResponse<LessonDetailDTO>> updateLesson(` |
| 3 | `DELETE` | `/api/lesson-management/lessons/{id}` | `public ResponseEntity<ApiResponse<Void>> deleteLesson(` |
| 4 | `GET` | `/api/lesson-management/lessons/course/{courseId}` | `public ResponseEntity<ApiResponse<List<LessonDetailDTO>>> getLessonsByCourse(` |
| 5 | `GET` | `/api/lesson-management/lessons/{id}` | `public ResponseEntity<ApiResponse<LessonDetailDTO>> getLessonById(@PathVariable Long id)` |
| 6 | `GET` | `/api/lesson-management/lessons/{id}/content` | `public ResponseEntity<ApiResponse<LessonContentDTO>> getLessonContent(@PathVariable Long id)` |
| 7 | `PUT` | `/api/lesson-management/lessons/{id}/content` | `public ResponseEntity<ApiResponse<LessonContentDTO>> saveLessonContent(` |
| 8 | `GET` | `/api/lesson-management/lessons/{lessonId}/subtitles` | `public ResponseEntity<ApiResponse<List<SubtitleDTO>>> getSubtitles(` |
| 9 | `PUT` | `/api/lesson-management/lessons/{lessonId}/subtitles` | `public ResponseEntity<ApiResponse<List<SubtitleDTO>>> saveSubtitles(` |
| 10 | `GET` | `/api/lesson-management/lessons/{lessonId}/vocabulary` | `public ResponseEntity<ApiResponse<List<LessonVocabularyDTO>>> getVocabulary(` |
| 11 | `PUT` | `/api/lesson-management/lessons/{lessonId}/vocabulary` | `public ResponseEntity<ApiResponse<List<LessonVocabularyDTO>>> saveVocabulary(` |
| 12 | `GET` | `/api/lesson-management/lessons/{lessonId}/exercises` | `public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getLessonExercises(` |
| 13 | `GET` | `/api/lesson-management/exercises/{exerciseId}` | `public ResponseEntity<ApiResponse<Map<String, Object>>> getExerciseDetail(` |
| 14 | `POST` | `/api/lesson-management/exercises` | `public ResponseEntity<ApiResponse<Map<String, Object>>> createExercise(` |
| 15 | `DELETE` | `/api/lesson-management/exercises/{id}` | `public ResponseEntity<ApiResponse<Void>> deleteExercise(` |
| 16 | `GET` | `/api/lesson-management/lessons/{lessonId}/mini-test` | `public ResponseEntity<ApiResponse<MiniTestDTO>> getMiniTest(` |
| 17 | `POST` | `/api/lesson-management/mini-tests` | `public ResponseEntity<ApiResponse<Map<String, Object>>> createMiniTest(` |
| 18 | `PUT` | `/api/lesson-management/mini-tests/{testId}` | `public ResponseEntity<ApiResponse<Map<String, Object>>> updateMiniTest(` |
| 19 | `POST` | `/api/lesson-management/lessons/{lessonId}/mini-test/submit` | `public ResponseEntity<ApiResponse<MiniTestResultDTO>> submitMiniTest(` |
| 20 | `GET` | `/api/lesson-management/lessons/{lessonId}/completion-settings` | `public ResponseEntity<ApiResponse<CompletionSettingsDTO>> getCompletionSettings(` |
| 21 | `PUT` | `/api/lesson-management/lessons/{lessonId}/completion-settings` | `public ResponseEntity<ApiResponse<CompletionSettingsDTO>> saveCompletionSettings(` |
| 22 | `GET` | `/api/lesson-management/lessons/{lessonId}/progress` | `public ResponseEntity<ApiResponse<Map<String, Object>>> getLessonProgress(` |

### B.23. `MentorController` — Base path: `/api/mentor` (6 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `GET` | `/api/mentor/students` | `public ResponseEntity<List<Map<String, Object>>> getStudents(HttpServletRequest request)` |
| 2 | `GET` | `/api/mentor/my-mentor` | `public ResponseEntity<Map<String, Object>> getMyMentor(HttpServletRequest request)` |
| 3 | `POST` | `/api/mentor/request` | `public ResponseEntity<Map<String, Object>> requestMentor(HttpServletRequest request,` |
| 4 | `GET` | `/api/mentor/messages/{assignmentId}` | `public ResponseEntity<List<Map<String, Object>>> getMessages(HttpServletRequest request,` |
| 5 | `POST` | `/api/mentor/messages/{assignmentId}` | `public ResponseEntity<Map<String, Object>> sendMessage(HttpServletRequest request,` |
| 6 | `POST` | `/api/mentor/assign` | `public ResponseEntity<Map<String, Object>> assign(HttpServletRequest request,` |

### B.24. `NotificationController` — Base path: `/api/notifications` (7 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `@GetMapping` | `/api/notifications` | `public ResponseEntity<Map<String, Object>> getNotifications(HttpServletRequest request,` |
| 2 | `GET` | `/api/notifications/unread/count` | `public ResponseEntity<Map<String, Object>> getUnreadCount(HttpServletRequest request)` |
| 3 | `GET` | `/api/notifications/unread-count` | `public ResponseEntity<Map<String, Object>> getUnreadCountAlt(HttpServletRequest request)` |
| 4 | `GET` | `/api/notifications/recent` | `public ResponseEntity<ApiResponse<List<Notification>>> getRecent(HttpServletRequest request)` |
| 5 | `PUT` | `/api/notifications/{id}/read` | `public ResponseEntity<ApiResponse<Boolean>> markAsRead(HttpServletRequest request,` |
| 6 | `PUT` | `/api/notifications/read-all` | `public ResponseEntity<ApiResponse<Integer>> markAllAsRead(HttpServletRequest request)` |
| 7 | `DELETE` | `/api/notifications/{id}` | `public ResponseEntity<ApiResponse<Boolean>> delete(HttpServletRequest request,` |

### B.25. `PersonalizationController` — Base path: `/api/personalization` (7 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `GET` | `/api/personalization/profile` | `public ResponseEntity<ApiResponse<UserLearningProfile>> getProfile(HttpServletRequest request)` |
| 2 | `PUT` | `/api/personalization/profile` | `public ResponseEntity<ApiResponse<UserLearningProfile>> updateProfile(HttpServletRequest req...` |
| 3 | `GET` | `/api/personalization/daily-plan` | `public ResponseEntity<ApiResponse<Map<String, Object>>> getDailyPlan(HttpServletRequest requ...` |
| 4 | `GET` | `/api/personalization/mistakes` | `public ResponseEntity<ApiResponse<List<UserMistake>>> getMistakes(HttpServletRequest request)` |
| 5 | `POST` | `/api/personalization/mistakes` | `public ResponseEntity<ApiResponse<UserMistake>> addMistake(HttpServletRequest request,` |
| 6 | `POST` | `/api/personalization/mistakes/{id}/resolve` | `public ResponseEntity<ApiResponse<Boolean>> resolveMistake(HttpServletRequest request,` |
| 7 | `GET` | `/api/personalization/mistakes/quiz` | `public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getMistakeQuiz(HttpServletRequ...` |

### B.26. `PlacementController` — Base path: `/api/placement` (4 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `GET` | `/api/placement/questions` | `public ResponseEntity<?> getQuestions()` |
| 2 | `POST` | `/api/placement/start` | `public ResponseEntity<?> startTest(@RequestParam(required = false) String level,` |
| 3 | `GET` | `/api/placement/result` | `public ResponseEntity<?> getResult(Authentication authentication)` |
| 4 | `POST` | `/api/placement/submit` | `public ResponseEntity<?> submitTest(            @RequestBody Map<String, Object> body,` |

### B.27. `ProgressController` — Base path: `/api/progress` (3 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `GET` | `/api/progress/lesson/{lessonId}` | `public ResponseEntity<ApiResponse<Map<String, Object>>> getLessonProgress(` |
| 2 | `GET` | `/api/progress/course/{courseId}` | `public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getCourseProgress(` |
| 3 | `GET` | `/api/progress/stats` | `public ResponseEntity<ApiResponse<Map<String, Object>>> getUserStats(HttpServletRequest requ...` |

### B.28. `RankingController` — Base path: `/api/ranking` (6 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `@GetMapping` | `/api/ranking` | `public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getRanking(` |
| 2 | `GET` | `/api/ranking/my-rank` | `public ResponseEntity<ApiResponse<Map<String, Object>>> getMyRank(` |
| 3 | `GET` | `/api/ranking/daily` | `public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getDailyRanking(` |
| 4 | `GET` | `/api/ranking/weekly` | `public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getWeeklyRanking(` |
| 5 | `GET` | `/api/ranking/monthly` | `public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getMonthlyRanking(` |
| 6 | `GET` | `/api/ranking/level/{level}` | `public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getRankingByLevel(` |

### B.29. `RecommendationController` — Base path: `/api/recommendations` (2 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `@GetMapping` | `/api/recommendations` | `public ResponseEntity<Map<String, Object>> getRecommendations(` |
| 2 | `GET` | `/api/recommendations/weekly-plan` | `public ResponseEntity<Map<String, Object>> getWeeklyPlan(` |

### B.30. `ResetController` — Base path: `/api/admin/reset` (1 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `POST` | `/api/admin/reset/all` | `public ResponseEntity<Map<String, String>> resetAll()` |

### B.31. `SavedWordController` — Base path: `/api/saved-words` (6 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `@GetMapping` | `/api/saved-words` | `public ResponseEntity<ApiResponse<List<SavedWord>>> getSavedWords(` |
| 2 | `@PostMapping` | `/api/saved-words` | `public ResponseEntity<ApiResponse<SavedWord>> saveWord(` |
| 3 | `DELETE` | `/api/saved-words/{vocabularyId}` | `public ResponseEntity<ApiResponse<Void>> unSaveWord(` |
| 4 | `GET` | `/api/saved-words/flashcards` | `public ResponseEntity<ApiResponse<List<SavedWord>>> getFlashcardWords(` |
| 5 | `POST` | `/api/saved-words/flashcards/review` | `public ResponseEntity<ApiResponse<SavedWord>> markAsReviewed(` |
| 6 | `GET` | `/api/saved-words/stats` | `public ResponseEntity<ApiResponse<Map<String, Object>>> getFlashcardStats(` |

### B.32. `SpeechController` — Base path: `/api/speech` (2 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `POST` | `/api/speech/transcribe` | `public ResponseEntity<Map<String, Object>> transcribe(@RequestParam("file") MultipartFile file)` |
| 2 | `POST` | `/api/speech/transcribe-and-score` | `public ResponseEntity<Map<String, Object>> transcribeAndScore(` |

### B.33. `StoryController` — Base path: `/api/stories` (4 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `@GetMapping` | `/api/stories` | `public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAllStories(HttpServletReque...` |
| 2 | `GET` | `/api/stories/{id}` | `public ResponseEntity<ApiResponse<Map<String, Object>>> getStory(` |
| 3 | `POST` | `/api/stories/{id}/answer` | `public ResponseEntity<ApiResponse<Map<String, Object>>> submitAnswer(` |
| 4 | `GET` | `/api/stories/progress` | `public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getUserProgress(HttpServletReq...` |

### B.34. `TeacherController` — Base path: `/api/teacher` (7 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `POST` | `/api/teacher/lessons` | `public ResponseEntity<ApiResponse<Map<String, Object>>> createLesson(` |
| 2 | `POST` | `/api/teacher/lessons/{id}` | `public ResponseEntity<ApiResponse<Map<String, Object>>> updateLesson(` |
| 3 | `POST` | `/api/teacher/exercises` | `public ResponseEntity<ApiResponse<Map<String, Object>>> createExercise(` |
| 4 | `POST` | `/api/teacher/exercises/{id}/questions` | `public ResponseEntity<ApiResponse<Map<String, Object>>> addQuestion(` |
| 5 | `POST` | `/api/teacher/generate-exercises` | `public ResponseEntity<ApiResponse<Map<String, Object>>> generateExercises(` |
| 6 | `POST` | `/api/teacher/generate-from-content` | `public ResponseEntity<ApiResponse<Map<String, Object>>> generateFromContent(` |
| 7 | `GET` | `/api/teacher/submissions` | `public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getSubmissions(HttpServletRequ...` |

### B.35. `TestController` — Base path: `/api/tests` (9 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `@GetMapping` | `/api/tests` | `public ResponseEntity<List<Map<String, Object>>> getAllTests(` |
| 2 | `GET` | `/api/tests/{id}` | `public ResponseEntity<Map<String, Object>> getTestById(` |
| 3 | `POST` | `/api/tests/{id}/start` | `public ResponseEntity<Map<String, Object>> startTest(` |
| 4 | `POST` | `/api/tests/{testId}/submit/{sessionId}` | `public ResponseEntity<Map<String, Object>> submitTest(` |
| 5 | `GET` | `/api/tests/results` | `public ResponseEntity<List<Map<String, Object>>> getMyResults(` |
| 6 | `GET` | `/api/tests/results/{id}` | `public ResponseEntity<Map<String, Object>> getResultById(` |
| 7 | `@PostMapping` | `/api/tests` | `public ResponseEntity<Map<String, Object>> createTest(` |
| 8 | `PUT` | `/api/tests/{id}` | `public ResponseEntity<Map<String, Object>> updateTest(` |
| 9 | `DELETE` | `/api/tests/{id}` | `public ResponseEntity<Map<String, Object>> deleteTest(@PathVariable Long id)` |

### B.36. `TestFlowController` — Base path: `/api/tests` (4 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `POST` | `/api/tests/{testId}/start` | `public ResponseEntity<ApiResponse<Map<String, Object>>> startTest(` |
| 2 | `POST` | `/api/tests/{testId}/submit` | `public ResponseEntity<ApiResponse<Map<String, Object>>> submitTest(` |
| 3 | `GET` | `/api/tests/history` | `public ResponseEntity<ApiResponse<Map<String, Object>>> getTestHistory(HttpServletRequest re...` |
| 4 | `POST` | `/api/tests/create` | `public ResponseEntity<ApiResponse<Map<String, Object>>> createTest(` |

### B.37. `TestManagementController` — Base path: `/api/test-management` (12 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `POST` | `/api/test-management/tests/{testId}/start` | `public ResponseEntity<Map<String, Object>> startTest(` |
| 2 | `POST` | `/api/test-management/sessions/{sessionId}/resume` | `public ResponseEntity<Map<String, Object>> resumeTest(` |
| 3 | `POST` | `/api/test-management/sessions/{sessionId}/autosave` | `public ResponseEntity<Map<String, Object>> autoSave(` |
| 4 | `POST` | `/api/test-management/tests/{testId}/submit` | `public ResponseEntity<Map<String, Object>> submitTest(` |
| 5 | `GET` | `/api/test-management/results/{resultId}` | `public ResponseEntity<Map<String, Object>> getResult(` |
| 6 | `GET` | `/api/test-management/sessions/in-progress` | `public ResponseEntity<List<Map<String, Object>>> getInProgressSessions(` |
| 7 | `GET` | `/api/test-management/sessions/{sessionId}` | `public ResponseEntity<Map<String, Object>> getSession(` |
| 8 | `POST` | `/api/test-management/grade/writing` | `public ResponseEntity<Map<String, Object>> gradeWriting(@RequestBody AIGradingRequest request)` |
| 9 | `POST` | `/api/test-management/grade/speaking` | `public ResponseEntity<Map<String, Object>> gradeSpeaking(@RequestBody AIGradingRequest request)` |
| 10 | `POST` | `/api/test-management/grade/batch` | `public ResponseEntity<Map<String, Object>> batchGrade(@RequestBody List<AIGradingRequest> re...` |
| 11 | `POST` | `/api/test-management/sessions/{sessionId}/section/complete` | `public ResponseEntity<Map<String, Object>> completeSection(` |
| 12 | `POST` | `/api/test-management/sessions/{sessionId}/lock` | `public ResponseEntity<Map<String, Object>> lockSession(` |

### B.38. `UserController` — Base path: `/api/users` (5 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `GET` | `/api/users/{id}` | `public ResponseEntity<UserDTO> getUserById(@PathVariable Long id)` |
| 2 | `GET` | `/api/users/username/{username}` | `public ResponseEntity<UserDTO> getUserByUsername(@PathVariable String username)` |
| 3 | `@GetMapping` | `/api/users` | `public ResponseEntity<List<UserDTO>> getAllUsers(@RequestParam(required = false) String role)` |
| 4 | `PUT` | `/api/users/{id}` | `public ResponseEntity<UserDTO> updateProfile(@PathVariable Long id, @RequestBody Map<String,...` |
| 5 | `POST` | `/api/users/{id}/password` | `public ResponseEntity<Map<String, Object>> changePassword(` |

### B.39. `UserProfileController` — Base path: `/api/user` (4 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `GET` | `/api/user/profile` | `public ResponseEntity<UserDTO> getProfile(HttpServletRequest request)` |
| 2 | `PUT` | `/api/user/profile` | `public ResponseEntity<?> updateProfile(HttpServletRequest request,` |
| 3 | `POST` | `/api/user/change-password` | `public ResponseEntity<Map<String, Object>> changePassword(HttpServletRequest request,` |
| 4 | `POST` | `/api/user/avatar` | `public ResponseEntity<Map<String, Object>> uploadAvatar(HttpServletRequest request,` |

### B.40. `VideoController` — Base path: `/api/video` (3 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `GET` | `/api/video/lesson/{lessonId}` | `public ResponseEntity<ApiResponse<Map<String, Object>>> getVideoData(@PathVariable Long less...` |
| 2 | `POST` | `/api/video/lookup` | `public ResponseEntity<ApiResponse<Map<String, Object>>> lookupWord(@RequestBody Map<String, ...` |
| 3 | `POST` | `/api/video/save` | `public ResponseEntity<ApiResponse<Map<String, Object>>> saveWordFromVideo(` |

### B.41. `VocabularyController` — Base path: `/api/vocabulary` (14 endpoints)

| STT | HTTP Mapping | Đường dẫn đầy đủ | Chữ ký phương thức Java |
| :---: | :--- | :--- | :--- |
| 1 | `@GetMapping` | `/api/vocabulary` | `public ResponseEntity<List<VocabDTO>> getAllVocabulary(` |
| 2 | `GET` | `/api/vocabulary/words` | `public ResponseEntity<List<VocabDTO>> getWords(` |
| 3 | `GET` | `/api/vocabulary/categories` | `public ResponseEntity<List<java.util.Map<String, Object>>> getCategories()` |
| 4 | `@PostMapping` | `/api/vocabulary` | `public ResponseEntity<ApiResponse<VocabDTO>> addVocabulary(` |
| 5 | `PUT` | `/api/vocabulary/{id}` | `public ResponseEntity<ApiResponse<VocabDTO>> updateVocabulary(` |
| 6 | `PATCH` | `/api/vocabulary/{id}` | `public ResponseEntity<ApiResponse<VocabDTO>> patchVocabulary(` |
| 7 | `DELETE` | `/api/vocabulary/{id}` | `public ResponseEntity<ApiResponse<Void>> deleteVocabulary(` |
| 8 | `DELETE` | `/api/vocabulary/my/{id}` | `public ResponseEntity<ApiResponse<Void>> deleteOwnVocabulary(` |
| 9 | `GET` | `/api/vocabulary/search` | `public ResponseEntity<List<VocabDTO>> searchVocabulary(` |
| 10 | `GET` | `/api/vocabulary/stats` | `public ResponseEntity<Map<String, Object>> getStats(HttpServletRequest request)` |
| 11 | `GET` | `/api/vocabulary/flashcards` | `public ResponseEntity<List<Map<String, Object>>> getFlashcards(HttpServletRequest request)` |
| 12 | `POST` | `/api/vocabulary/learn/{vocabularyId}` | `public ResponseEntity<ApiResponse<Map<String, Object>>> addToLearning(` |
| 13 | `POST` | `/api/vocabulary/review` | `public ResponseEntity<ApiResponse<Map<String, Object>>> reviewWord(` |
| 14 | `POST` | `/api/vocabulary/quiz` | `public ResponseEntity<ApiResponse<Map<String, Object>>> quiz(` |

## Phụ lục C: Hướng dẫn cài đặt, cấu hình biến môi trường an toàn và triển khai Docker

### C.1. Danh sách biến môi trường mẫu (`.env.example`)
Không lưu khóa thật trong kho mã nguồn. Khi triển khai cục bộ hoặc Docker, tạo tệp `.env` theo mẫu sau:

```dotenv
# Cổng máy chủ Backend
PORT=8085

# Kết nối PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=abcenglish
DB_USER=postgres
DB_PASSWORD=<nhap_mat_khau_postgresql>

# Bảo mật JWT (chuỗi bí mật >= 32 ký tự cho HS256)
JWT_SECRET=<nhap_chuoi_bi_mat_jwt_ngau_nhien>

# Tích hợp Groq AI Cloud
GROQ_API_KEY=<nhap_groq_api_key_cua_ban>
GROQ_API_MODEL=qwen/qwen3.8-27b
GROQ_WHISPER_MODEL=whisper-large-v3-turbo

# Cấu hình SMTP gửi mail OTP (nếu kích hoạt môi trường sản xuất)
MAIL_USERNAME=<optional_smtp_email>
MAIL_PASSWORD=<optional_smtp_app_password>
```

### C.2. Lệnh khởi chạy môi trường phát triển cục bộ
1. Khởi chạy PostgreSQL tạo CSDL `abcenglish` trên cổng `5432`.
2. Khởi chạy Backend:
```powershell
cd backend
mvn spring-boot:run
```
3. Khởi chạy Frontend:
```powershell
cd frontend
npm install
npm start
```
4. Chạy bộ kiểm thử tự động:
```powershell
cd backend; mvn test
cd frontend; $env:CI="true"; npm test -- --watchAll=false
```

### C.3. Triển khai bằng Docker Compose
Từ thư mục gốc dự án chứa `docker-compose.yml`:
```powershell
docker compose up -d --build
```
Lệnh trên tự động dựng 3 container `abc-english-db` (`postgres:15-alpine`), `abc-english-backend` (`eclipse-temurin:17-jre-alpine`) và `abc-english-frontend` (`nginx:alpine` phục vụ cổng `80`).

## Phụ lục D: Trích dẫn các đoạn mã thuật toán cốt lõi

### D.1. Cập nhật chu kỳ lặp lại ngắt quãng trong `FlashcardService.java` (dòng 64–98)
```java
int currentInterval = word.getIntervalDays() > 0 ? word.getIntervalDays() : 1;
int newInterval;

switch (rating.toLowerCase()) {
    case "again":
        newInterval = 1;
        break;
    case "hard":
        newInterval = Math.max(1, (int) Math.round(currentInterval * 1.2));
        break;
    case "good":
        newInterval = Math.max(1, currentInterval * 2);
        break;
    case "easy":
        newInterval = Math.max(1, (int) Math.round(currentInterval * 2.5));
        break;
    default:
        newInterval = currentInterval;
}

word.setIntervalDays(newInterval);
word.setNextReviewDate(LocalDate.now().plusDays(newInterval));
word.setLastReviewedAt(LocalDateTime.now());
word.setReviewCount(word.getReviewCount() + 1);

if (rating.equalsIgnoreCase("again")) {
    word.setCorrectCount(0);
} else {
    word.setCorrectCount(word.getCorrectCount() + 1);
    if (word.getCorrectCount() >= 5 && newInterval >= 21) {
        word.setLearned(true);
    }
}
savedWordRepository.save(word);
```

### D.2. Tổng hợp kế hoạch học tập thích ứng hàng ngày trong `PersonalizationService.java` (dòng 82–126)
```java
long unresolvedMistakesCount = mistakeRepository.countByUserIdAndResolvedFalse(userId);
List<Map<String, Object>> tasks = new ArrayList<>();

tasks.add(Map.of(
        "id", "task-srs",
        "title", dueFlashcardsCount > 0
                ? "Ôn tập " + dueFlashcardsCount + " từ vựng đến hạn (SRS)"
                : "Ôn tập 10 từ vựng mục tiêu",
        "duration", "5-7 phút",
        "route", "/flashcards",
        "type", "VOCABULARY"
));

tasks.add(Map.of(
        "id", "task-mistake",
        "title", unresolvedMistakesCount > 0
                ? "Sổ tay lỗi sai: Rửa hận " + unresolvedMistakesCount + " câu sai"
                : "Luyện tập bổ trợ phản xạ phát âm",
        "duration", "10 phút",
        "route", "/recommendations",
        "type", "REMEDIATION"
));

tasks.add(Map.of(
        "id", "task-core",
        "title", "Chinh phục 1 bài học chủ đề " + profile.getTargetGoal(),
        "duration", profile.getDailyTimeCommitment() + " phút",
        "route", "/learning-path",
        "type", "LESSON"
));
```

### D.3. Xác thực JWT phi trạng thái trong `JwtAuthenticationFilter.java` (dòng 41–63)
```java
if (authHeader == null || !authHeader.startsWith("Bearer ")) {
    filterChain.doFilter(request, response);
    return;
}
jwt = authHeader.substring(7);
try {
    username = jwtService.extractUsername(jwt);
    if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
        UserDetails userDetails = this.userDetailsService.loadUserByUsername(username);
        if (jwtService.isTokenValid(jwt, userDetails.getUsername())) {
            UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                    userDetails, null, userDetails.getAuthorities()
            );
            authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
            SecurityContextHolder.getContext().setAuthentication(authToken);
        }
    }
} catch (Exception e) {
    // Invalid token, continue without authentication
}
filterChain.doFilter(request, response);
```
