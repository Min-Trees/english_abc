begin;

delete from exercise_submissions where exercise_id in (9,10,11,12,19,23,24);
delete from exercise_questions where exercise_id in (9,10,11,12,19,23,24);
delete from exercises where id in (9,10,11,12,19,23,24);

-- lessons belonging to IELTS courses 10,11
delete from lesson_contents where lesson_id in (select id from lessons where course_id in (10,11));
delete from lesson_vocabulary where lesson_id in (select id from lessons where course_id in (10,11));
delete from lesson_progress where lesson_id in (select id from lessons where course_id in (10,11));
delete from lessons where course_id in (10,11);

-- IELTS vs TOEFL forum post
delete from forum_comments where post_id in (select id from forum_posts where title ilike '%ielts%');
delete from forum_upvotes where post_id in (select id from forum_posts where title ilike '%ielts%');
delete from forum_posts where title ilike '%ielts%';

delete from courses where id in (10,11);

-- switch IELTS goal profiles to TOEIC
update user_learning_profiles set target_goal = 'TOEIC' where target_goal ilike '%ielts%';

commit;
