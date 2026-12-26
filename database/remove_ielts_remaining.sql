-- Dọn sạch tàn dư IELTS còn lại trong DB (không phân biệt hoa/thường).
BEGIN;

-- exercises có IELTS ở title/topic/category/description
delete from exercise_submissions where exercise_id in (
  select id from exercises
  where title ilike '%ielts%' or topic ilike '%ielts%'
     or category ilike '%ielts%' or description ilike '%ielts%');
delete from exercise_questions where exercise_id in (
  select id from exercises
  where title ilike '%ielts%' or topic ilike '%ielts%'
     or category ilike '%ielts%' or description ilike '%ielts%');
delete from exercises
  where title ilike '%ielts%' or topic ilike '%ielts%'
     or category ilike '%ielts%' or description ilike '%ielts%';

-- mô tả khóa học còn nhắc IELTS
update courses
  set description = replace(replace(description, 'luyện thi IELTS', 'luyện thi TOEIC'), 'IELTS', 'TOEIC')
  where description ilike '%ielts%';

-- giải thích câu hỏi còn nhắc IELTS
update exercise_questions
  set explanation = replace(replace(explanation, 'IELTS', 'TOEIC'), 'ielts', 'toeic')
  where explanation ilike '%ielts%';

COMMIT;
