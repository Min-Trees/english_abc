-- ============================================================
-- Seed nội dung TOEIC mẫu: khóa học, bài học, bài tập + câu hỏi
-- Chạy 1 lần (an toàn khi chạy lại nhờ điều kiện NOT EXISTS theo title).
-- ============================================================
BEGIN;

-- 1) Khóa học TOEIC
INSERT INTO courses (title, description, level, category, instructor, rating, enrolled_count,
                     total_lessons, completed_lessons, featured, active, created_at, updated_at)
SELECT 'TOEIC Listening & Reading', 'Khoá luyện thi TOEIC chuẩn: Listening Part 1-4 và Reading Part 5-7, kèm đề mẫu và giải thích đáp án.', 'B1', 'TOEIC', 'ABC English', 4.8, 0, 6, 0, true, true, now(), now()
WHERE NOT EXISTS (SELECT 1 FROM courses WHERE title = 'TOEIC Listening & Reading');

-- 2) Bài học TOEIC
INSERT INTO lessons (title, content, level, duration_minutes, order_index, active, course_id, created_at, updated_at)
SELECT v.title, v.content, v.level, v.duration, v.ord, true, c.id, now(), now()
FROM courses c
CROSS JOIN (VALUES
  ('TOEIC Listening Part 1-4: Tổng quan', 'TOEIC Listening gồm 4 phần: Part 1 mô tả tranh, Part 2 hỏi-đáp, Part 3 hội thoại ngắn, Part 4 bài nói ngắn.', 'B1', 45, 1),
  ('TOEIC Reading Part 5: Incomplete Sentences', 'Chọn từ đúng để hoàn thành câu. Tập trung vào ngữ pháp và từ vựng thương mại.', 'B1', 40, 2),
  ('TOEIC Reading Part 6: Text Completion', 'Đọc đoạn văn ngắn (email, thông báo) và chọn từ/câu phù hợp cho chỗ trống.', 'B1', 40, 3),
  ('TOEIC Reading Part 7: Reading Comprehension', 'Đọc bài đọc dài (email, quảng cáo, bài báo) và trả lời câu hỏi chi tiết, suy luận.', 'B2', 50, 4),
  ('TOEIC Listening Part 3: Conversations', 'Nghe hội thoại công sở và trả lời câu hỏi về ý chính, chi tiết, hành động tiếp theo.', 'B1', 45, 5),
  ('TOEIC Test Practice: Mini Mock Test', 'Làm đề TOEIC rút gọn gồm Listening + Reading để làm quen áp lực thời gian.', 'B1', 60, 6)
) AS v(title, content, level, duration, ord)
WHERE c.title = 'TOEIC Listening & Reading'
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.title = v.title AND l.course_id = c.id);

-- 3) Bài tập TOEIC
INSERT INTO exercises (title, description, instructions, type, level, topic, category, max_score,
                       duration_minutes, active, content, created_at, updated_at)
SELECT v.title, v.descr, v.instr, v.type, v.level, v.topic, 'TOEIC', v.max_score, v.duration, true, v.content, now(), now()
FROM (VALUES
  ('TOEIC Reading Part 5 - Incomplete Sentences', 'Chọn đáp án đúng để hoàn thành câu (TOEIC Part 5).', 'Chọn 1 đáp án cho mỗi câu.', 'READING', 'B1', 'TOEIC Reading', 10, 15,
   'TOEIC Reading Part 5: 10 câu hỏi - ngữ pháp & từ vựng thương mại.'),
  ('TOEIC Reading Part 6 - Text Completion', 'Đọc email ngắn và chọn từ phù hợp cho chỗ trống (TOEIC Part 6).', 'Đọc đoạn văn, chọn 1 đáp án cho mỗi chỗ trống.', 'READING', 'B1', 'TOEIC Reading', 10, 15,
   'TOEIC Reading Part 6: Email công việc có 6 chỗ trống.'),
  ('TOEIC Reading Part 7 - Reading Comprehension', 'Đọc thông báo nội bộ và trả lời câu hỏi (TOEIC Part 7).', 'Đọc kỹ đoạn văn rồi chọn đáp án đúng.', 'READING', 'B2', 'TOEIC Reading', 10, 20,
   'TOEIC Reading Part 7: Thông báo công ty và 6 câu hỏi chi tiết/suy luận.'),
  ('TOEIC Listening Part 3 - Conversations', 'Nghe hội thoại văn phòng và trả lời câu hỏi (TOEIC Part 3).', 'Đọc transcript hỗ trợ, chọn đáp án đúng.', 'LISTENING', 'B1', 'TOEIC Listening', 10, 15,
   'TOEIC Listening Part 3: 6 câu hỏi dựa trên hội thoại ngắn (có transcript).')
) AS v(title, descr, instr, type, level, topic, max_score, duration, content)
WHERE NOT EXISTS (SELECT 1 FROM exercises e WHERE e.title = v.title);

-- 4) Câu hỏi Part 5 (Incomplete Sentences)
INSERT INTO exercise_questions (exercise_id, question, content, options, correct_answer, explanation, order_index, points, type)
SELECT e.id, v.q, NULL, v.opts, v.correct, v.expl, v.ord, 1, 'MULTIPLE_CHOICE'
FROM exercises e
CROSS JOIN (VALUES
  ('Ms. Lee will ___ the client meeting on Friday.', '["attend","attends","attending","attendance"]', '0', 'Sau "will" dùng động từ nguyên mẫu: attend.', 1),
  ('Please submit your expense report ___ the end of the month.', '["until","by","during","onto"]', '1', 'Thời hạn chót dùng "by".', 2),
  ('The new software is ___ than the previous version.', '["efficient","more efficient","most efficient","efficiently"]', '1', 'So sánh hơn với tính từ dài: more efficient.', 3),
  ('All employees are required to ___ the safety training.', '["complete","completes","completed","completion"]', '0', 'Sau "to" dùng động từ nguyên mẫu: complete.', 4),
  ('The shipment was delayed ___ bad weather conditions.', '["because","due to","although","despite"]', '1', '"due to" + cụm danh từ.', 5),
  ('Our company has ___ a new branch in Da Nang.', '["open","opened","opening","opens"]', '1', 'Hiện tại hoàn thành: has + V3: opened.', 6),
  ('The manager asked the team to work ___ to meet the deadline.', '["hard","hardly","hardness","harder than"]', '0', '"hard" là phó từ chỉ mức độ nỗ lực.', 7),
  ('If you have any questions, please ___ the IT department.', '["contact","contacts","contacted","contacting"]', '0', 'Câu mệnh lệnh: please + V nguyên mẫu.', 8),
  ('The conference room is ___ for the meeting at 9 a.m.', '["reserve","reserved","reserving","reservation"]', '1', 'Bị động: is + V3: reserved.', 9),
  ('We appreciate your ___ in this matter.', '["assist","assisted","assistance","assisting"]', '2', 'Sau tính từ sở hữu cần danh từ: assistance.', 10)
) AS v(q, opts, correct, expl, ord)
WHERE e.title = 'TOEIC Reading Part 5 - Incomplete Sentences'
  AND NOT EXISTS (SELECT 1 FROM exercise_questions eq WHERE eq.exercise_id = e.id AND eq.order_index = v.ord);

-- 5) Câu hỏi Part 6 (Text Completion)
INSERT INTO exercise_questions (exercise_id, question, content, options, correct_answer, explanation, order_index, points, type)
SELECT e.id, v.q, v.txt, v.opts, v.correct, v.expl, v.ord, 1, 'MULTIPLE_CHOICE'
FROM exercises e
CROSS JOIN (VALUES
  ('Choose the best word for blank (1):', 'To: All Staff\nFrom: HR Department\nSubject: Office Relocation\n\nDear colleagues,\nWe are pleased to announce that our office will move to a new building. The move will take place (1) ___ December 15. The new location offers more space and better facilities. Please (2) ___ your desk by December 20. A moving company will handle all equipment. If you have questions, contact HR (3) ___.', '["on","in","at","by"]', '0', 'Trước một ngày cụ thể (December 15) dùng giới từ "on".', 1),
  ('Choose the best word for blank (2):', NULL, '["clear","clears","cleared","clearing"]', '0', 'Sau "Please" dùng động từ nguyên mẫu: clear.', 2),
  ('Choose the best word for blank (3):', NULL, '["immediately","immediate","immediacy","immediateness"]', '0', 'Cần phó từ bổ nghĩa cho động từ: immediately.', 3),
  ('Choose the best sentence for blank (4):', 'Notice: The cafeteria will be closed for renovation from Monday to Wednesday. During this period, please use the vending machines on the second floor. (4) ___', '["The cafeteria will reopen on Thursday.","The cafeteria is always closed.","The vending machines are broken.","Please renovate the second floor."]', '0', 'Câu phù hợp ngữ cảnh thông báo đóng cửa tạm thời là thông báo mở cửa lại.', 4),
  ('Choose the best word for blank (5):', 'Memo: All staff must wear ID badges at all times. Visitors should sign in at the reception desk and (5) ___ a temporary badge.', '["receive","receives","received","receiving"]', '0', 'Liên từ "and" nối với "sign in": cần động từ nguyên mẫu: receive.', 5),
  ('Choose the best word for blank (6):', 'The maintenance team will be (6) ___ network upgrades this weekend. Please save your work before leaving on Friday.', '["performing","perform","performed","performance"]', '0', 'Sau "will be" cần V-ing (thì tiếp diễn): performing.', 6)
) AS v(q, txt, opts, correct, expl, ord)
WHERE e.title = 'TOEIC Reading Part 6 - Text Completion'
  AND NOT EXISTS (SELECT 1 FROM exercise_questions eq WHERE eq.exercise_id = e.id AND eq.order_index = v.ord);

-- 6) Câu hỏi Part 7 (Reading Comprehension)
INSERT INTO exercise_questions (exercise_id, question, content, options, correct_answer, explanation, order_index, points, type)
SELECT e.id, v.q, v.txt, v.opts, v.correct, v.expl, v.ord, 1, 'MULTIPLE_CHOICE'
FROM exercises e
CROSS JOIN (VALUES
  ('What is the purpose of the notice?', 'NOTICE\nGreenfield Company\n\nThe annual company picnic will be held on Saturday, July 12, from 10 a.m. to 4 p.m. at Riverside Park. All employees and their families are welcome. Lunch will be provided, but please bring your own drinks. Games and activities for children will be organized in the afternoon. Employees who plan to attend should RSVP to the HR office by July 5 so we can estimate the number of meals needed. In case of rain, the event will be moved to the company cafeteria.', '["To announce a company picnic","To advertise a new park","To recruit new employees","To cancel a meeting"]', '0', 'Thông báo nêu thời gian, địa điểm picnic thường niên của công ty.', 1),
  ('When will the picnic take place?', NULL, '["Saturday, July 12","Friday, July 5","Saturday, June 12","Sunday, July 12"]', '0', 'Đoạn văn ghi "Saturday, July 12".', 2),
  ('What are employees asked to bring?', NULL, '["Their own drinks","Lunch","Games","ID cards"]', '0', 'BTC cung cấp bữa trưa nhưng yêu cầu tự mang đồ uống.', 3),
  ('By when should employees RSVP?', NULL, '["July 5","July 12","June 5","The day of the event"]', '0', 'Thông báo yêu cầu RSVP trước ngày 5 tháng 7.', 4),
  ('Where will the event be held if it rains?', NULL, '["In the company cafeteria","At Riverside Park","In the HR office","It will be canceled"]', '0', 'Đoạn văn: "In case of rain, the event will be moved to the company cafeteria."', 5),
  ('Why should employees RSVP?', NULL, '["To estimate the number of meals","To pay for the picnic","To reserve parking","To get a gift"]', '0', 'RSVP giúp HR ước lượng số suất ăn.', 6)
) AS v(q, txt, opts, correct, expl, ord)
WHERE e.title = 'TOEIC Reading Part 7 - Reading Comprehension'
  AND NOT EXISTS (SELECT 1 FROM exercise_questions eq WHERE eq.exercise_id = e.id AND eq.order_index = v.ord);

-- 7) Câu hỏi Listening Part 3 (kèm transcript trong content)
INSERT INTO exercise_questions (exercise_id, question, content, options, correct_answer, explanation, order_index, points, type)
SELECT e.id, v.q, v.txt, v.opts, v.correct, v.expl, v.ord, 1, 'MULTIPLE_CHOICE'
FROM exercises e
CROSS JOIN (VALUES
  ('What are the speakers mainly discussing?', 'Man: Hi Sarah, do you have a minute? I need to talk about the quarterly report.\nWoman: Sure, Tom. What''s going on?\nMan: The sales figures for March seem to be missing from the spreadsheet.\nWoman: Oh, I see. I''ll check with the finance team and send you the updated file this afternoon.', '["A missing sales report","A new employee","A marketing campaign","An office move"]', '0', 'Người nam nói về số liệu bán hàng tháng 3 bị thiếu trong bảng tính.', 1),
  ('What will the woman probably do next?', NULL, '["Contact the finance team","Call a client","Print the report","Leave the office"]', '0', 'Cô ấy nói sẽ liên hệ nhóm tài chính và gửi file cập nhật.', 2),
  ('When will the woman send the updated file?', NULL, '["This afternoon","Tomorrow morning","Next week","Right now"]', '0', '"send you the updated file this afternoon".', 3),
  ('Where does this conversation most likely take place?', 'Woman: Good morning. How can I help you?\nMan: I''d like to return this laptop. It stopped working after two days.\nWoman: I''m sorry about that. Do you have the receipt?\nMan: Yes, here it is. Can I get a refund or exchange it?\nWoman: We can offer a full refund or a replacement. Which would you prefer?\nMan: I''ll take a replacement, please.', '["At an electronics store","At a bank","At a restaurant","At a train station"]', '0', 'Hội thoại về trả/đổi laptop ở cửa hàng điện tử.', 4),
  ('What problem does the man have?', NULL, '["His laptop stopped working","He lost his receipt","He missed a train","He forgot his wallet"]', '0', 'Laptop hỏng sau 2 ngày sử dụng.', 5),
  ('What does the man decide to do?', NULL, '["Get a replacement","Take a refund","Buy a new phone","Leave the store"]', '0', 'Người nam chọn đổi máy mới ("I''ll take a replacement").', 6)
) AS v(q, txt, opts, correct, expl, ord)
WHERE e.title = 'TOEIC Listening Part 3 - Conversations'
  AND NOT EXISTS (SELECT 1 FROM exercise_questions eq WHERE eq.exercise_id = e.id AND eq.order_index = v.ord);

COMMIT;

SELECT 'courses' t, count(*) FROM courses WHERE category = 'TOEIC'
UNION ALL SELECT 'lessons', count(*) FROM lessons WHERE course_id = (SELECT id FROM courses WHERE title = 'TOEIC Listening & Reading' LIMIT 1)
UNION ALL SELECT 'exercises', count(*) FROM exercises WHERE category = 'TOEIC'
UNION ALL SELECT 'questions', count(*) FROM exercise_questions WHERE exercise_id IN (SELECT id FROM exercises WHERE category = 'TOEIC');
