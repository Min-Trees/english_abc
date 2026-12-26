-- Xóa các khóa IELTS bị seed-data.json tạo lại (id 13, 14) cùng bài học/kết quả liên quan.
BEGIN;

delete from lesson_contents where lesson_id in (select id from lessons where course_id in (13,14));
delete from lesson_vocabulary where lesson_id in (select id from lessons where course_id in (13,14));
delete from lesson_progress where lesson_id in (select id from lessons where course_id in (13,14));
delete from user_progress where course_id in (13,14) or lesson_id in (select id from lessons where course_id in (13,14));
delete from quiz_results where course_id in (13,14) or lesson_id in (select id from lessons where course_id in (13,14));
delete from lessons where course_id in (13,14);
delete from courses where id in (13,14);

COMMIT;
