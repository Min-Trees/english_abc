-- ============================================================
-- Seed lịch sử học tập cho các tài khoản học viên mẫu
-- Chạy 1 lần trên PostgreSQL (dữ liệu demo để xem Tiến độ / Thống kê)
-- An toàn khi chạy lại: chỉ thêm bản ghi với ngày <= hôm nay.
-- ============================================================

-- 1) Lượt làm bài tập (Exercise submissions) cho 8 học viên seed
INSERT INTO exercise_submissions
    (user_id, exercise_id, question_id, question_type, user_answer, correct_answer,
     correct, points_earned, max_points, ai_score, ai_feedback, submitted_at)
SELECT u.id,
       ex.id,
       NULL,
       CASE (n % 4) WHEN 0 THEN 'MULTIPLE_CHOICE' WHEN 1 THEN 'FILL_BLANK'
                    WHEN 2 THEN 'READING_PASSAGE' ELSE 'WRITING' END,
       CASE (n % 4) WHEN 0 THEN 'Morning' WHEN 1 THEN 'hello' WHEN 2 THEN 'B' ELSE 'Short essay answer.' END,
       CASE (n % 4) WHEN 0 THEN 'Morning' WHEN 1 THEN 'hello' WHEN 2 THEN 'B' ELSE NULL END,
       (n % 5 <> 0),                                   -- ~80% đúng
       CASE WHEN (n % 5 <> 0) THEN 8 ELSE 3 END,
       10,
       CASE WHEN (n % 4 = 3) THEN 6.5 + (n % 3) ELSE NULL END,
       CASE WHEN (n % 4 = 3) THEN 'Good structure. Improve grammar in the second paragraph.' ELSE NULL END,
       (CURRENT_DATE - (n * 3) % 45) + (TIME '08:00:00' + ((n % 9) || ' hours')::interval) + ((n % 50) || ' minutes')::interval
FROM users u
JOIN (SELECT id FROM exercises ORDER BY id LIMIT 10) ex ON TRUE
JOIN generate_series(1, 12) AS n ON TRUE
WHERE u.username IN ('student','linda_lee','david_chen','emma_watson','alex_kim','minhpham','lisa_nguyen','tom_hardy')
  AND NOT EXISTS (
      SELECT 1 FROM exercise_submissions s
      WHERE s.user_id = u.id AND s.exercise_id = ex.id AND s.submitted_at = (CURRENT_DATE - (n * 3) % 45) + (TIME '08:00:00' + ((n % 9) || ' hours')::interval) + ((n % 50) || ' minutes')::interval
  );

-- 2) Kết quả quiz theo bài học
INSERT INTO quiz_results (user_id, lesson_id, course_id, quiz_type, score, correct_answers, total_questions, completed_at)
SELECT u.id, l.id, l.course_id, 'LESSON_QUIZ',
       6.0 + (n % 4),
       6 + (n % 4),
       10,
       (CURRENT_DATE - (n * 5) % 40) + ((n % 10) || ' hours')::interval
FROM users u
JOIN (SELECT id, course_id FROM lessons ORDER BY id LIMIT 8) l ON TRUE
JOIN generate_series(1, 6) AS n ON TRUE
WHERE u.username IN ('student','linda_lee','david_chen','emma_watson','alex_kim','minhpham','lisa_nguyen','tom_hardy')
  AND l.course_id IS NOT NULL
  AND NOT EXISTS (
      SELECT 1 FROM quiz_results q
      WHERE q.user_id = u.id AND q.lesson_id = l.id AND q.completed_at = (CURRENT_DATE - (n * 5) % 40) + ((n % 10) || ' hours')::interval
  );

-- 3) Tiến độ khóa học (user_progress)
INSERT INTO user_progress (user_id, course_id, lesson_id, completed, score, time_spent_minutes, last_accessed_at, completed_at)
SELECT u.id, l.course_id, l.id, (n % 3 <> 0), 65 + (n * 4) % 30, 25 + n * 5,
       (CURRENT_DATE - (n * 4) % 30) + ((n % 8) || ' hours')::interval,
       CASE WHEN (n % 3 <> 0) THEN (CURRENT_DATE - (n * 4) % 30) + ((n % 8) || ' hours')::interval ELSE NULL END
FROM users u
JOIN (SELECT id, course_id FROM lessons WHERE course_id IS NOT NULL ORDER BY id LIMIT 6) l ON TRUE
JOIN generate_series(1, 5) AS n ON TRUE
WHERE u.username IN ('student','linda_lee','david_chen','emma_watson','alex_kim','minhpham','lisa_nguyen','tom_hardy')
  AND NOT EXISTS (
      SELECT 1 FROM user_progress p WHERE p.user_id = u.id AND p.lesson_id = l.id
  );

-- 4) Tiến độ từng phần của bài học (lesson_progress)
INSERT INTO lesson_progress
    (user_id, lesson_id, course_id, content_viewed, content_viewed_at, content_score,
     exercises_completed, exercise_score, exercise_time_spent_seconds, exercises_completed_at,
     test_completed, test_score, test_time_spent_seconds, lesson_completed, total_score,
     time_spent_seconds, completed_sections, last_accessed_at,
     lesson_completed_at, test_completed_at)
SELECT u.id, l.id, l.course_id, TRUE,
       (CURRENT_DATE - (n * 2) % 25) + (TIME '09:00' + ((n % 6) || ' hours')::interval),
       70 + (n % 30),
       (n % 2 = 0),
       65 + (n * 7) % 35,
       420 + n * 60,
       CASE WHEN (n % 2 = 0) THEN (CURRENT_DATE - (n * 2) % 25) + (TIME '10:00' + ((n % 6) || ' hours')::interval) ELSE NULL END,
       (n % 3 = 0),
       CASE WHEN (n % 3 = 0) THEN 70 + (n % 25) ELSE 0 END,
       CASE WHEN (n % 3 = 0) THEN 300 ELSE 0 END,
       (n % 4 = 0),
       CASE WHEN (n % 4 = 0) THEN 80 ELSE 50 END,
       900 + n * 120,
       CASE WHEN (n % 2 = 0) THEN 'content,exercises' ELSE 'content' END,
       (CURRENT_DATE - (n * 2) % 25) + (TIME '09:00' + ((n % 6) || ' hours')::interval),
       CASE WHEN (n % 4 = 0) THEN (CURRENT_DATE - (n * 2) % 25) + (TIME '12:00' + ((n % 6) || ' hours')::interval) ELSE NULL END,
       CASE WHEN (n % 3 = 0) THEN (CURRENT_DATE - (n * 2) % 25) + (TIME '11:00' + ((n % 6) || ' hours')::interval) ELSE NULL END
FROM users u
JOIN (SELECT id, course_id FROM lessons WHERE course_id IS NOT NULL ORDER BY id LIMIT 5) l ON TRUE
JOIN generate_series(1, 4) AS n ON TRUE
WHERE u.username IN ('student','linda_lee','david_chen','emma_watson','alex_kim','minhpham','lisa_nguyen','tom_hardy')
  AND NOT EXISTS (
      SELECT 1 FROM lesson_progress lp WHERE lp.user_id = u.id AND lp.lesson_id = l.id
  );

-- 5) Từ vựng đã lưu cho ôn tập ngắt quãng (flashcard)
INSERT INTO saved_words
    (user_id, vocabulary_id, word, translation, pronunciation, level,
     review_count, correct_count, interval_days, next_review_date, learned, saved_at, last_reviewed_at)
SELECT u.id, v.id, v.word, v.translation, v.pronunciation, v.level,
       (n % 5), (n % 4), 1 + (n % 4),
       CURRENT_DATE + (n % 3),
       (n % 8 = 0),
       CURRENT_DATE - (n * 3) % 30,
       CASE WHEN n % 2 = 0 THEN CURRENT_DATE - (n % 7) ELSE NULL END
FROM users u
JOIN (SELECT id, word, translation, pronunciation, level FROM vocabulary_words
      WHERE translation NOT LIKE '(cần bổ sung%' ORDER BY id LIMIT 15) v ON TRUE
JOIN generate_series(1, 10) AS n ON TRUE
WHERE u.username IN ('student','linda_lee','david_chen','emma_watson','alex_kim','minhpham','lisa_nguyen','tom_hardy')
  AND NOT EXISTS (
      SELECT 1 FROM saved_words sw WHERE sw.user_id = u.id AND sw.vocabulary_id = v.id
  );

-- 6) Thử thách hằng ngày đã tham gia
INSERT INTO user_challenges (user_id, challenge_id, completed, progress, xp_earned, started_at, completed_at)
SELECT u.id, dc.id, (n % 2 = 0), CASE WHEN (n % 2 = 0) THEN 100 ELSE 40 END,
       CASE WHEN (n % 2 = 0) THEN 50 ELSE 0 END,
       dc.challenge_date::timestamp + INTERVAL '7 hours',
       CASE WHEN (n % 2 = 0) THEN dc.challenge_date::timestamp + INTERVAL '9 hours' ELSE NULL END
FROM users u
JOIN (SELECT id, challenge_date FROM daily_challenges ORDER BY challenge_date DESC LIMIT 6) dc ON TRUE
JOIN generate_series(1, 1) AS n ON TRUE
WHERE u.username IN ('student','linda_lee','david_chen','emma_watson','alex_kim','minhpham','lisa_nguyen','tom_hardy')
  AND NOT EXISTS (
      SELECT 1 FROM user_challenges uc WHERE uc.user_id = u.id AND uc.challenge_id = dc.id
  );

SELECT 'exercise_submissions' AS t, count(*) FROM exercise_submissions
UNION ALL SELECT 'quiz_results', count(*) FROM quiz_results
UNION ALL SELECT 'user_progress', count(*) FROM user_progress
UNION ALL SELECT 'lesson_progress', count(*) FROM lesson_progress
UNION ALL SELECT 'saved_words', count(*) FROM saved_words
UNION ALL SELECT 'user_challenges', count(*) FROM user_challenges;
