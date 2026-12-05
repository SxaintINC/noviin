-- 0008: quiz builder — images/diagrams on questions.
--
-- The quiz composer now lets a teacher or the school admin attach a picture
-- (a diagram, a chart, a photo of a passage) to any question. The image is
-- stored with the question so it travels with it into the student's paper.
--
-- Safe to run more than once:
--   node scripts/supabase-migrate.mjs 0008_quiz_builder.sql

alter table public.quiz_questions
  add column if not exists image_url text;

-- Students never read quiz_questions directly (that would leak the answer key),
-- so the picture has to come through quiz_for_student().
create or replace function public.quiz_for_student(p_quiz_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_quiz public.quizzes;
  v_student public.students;
  v_questions jsonb;
begin
  select * into v_student from public.students where user_id = auth.uid() limit 1;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'not_a_student');
  end if;

  select * into v_quiz from public.quizzes where id = p_quiz_id limit 1;
  if not found or v_quiz.school_id <> v_student.school_id then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;
  if v_quiz.class_id is not null and v_quiz.class_id <> v_student.class_id then
    return jsonb_build_object('ok', false, 'error', 'not_your_class');
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
           'id', q.id,
           'question', q.question,
           'options', q.options,
           'marks', q.marks,
           'position', q.position,
           'image_url', q.image_url
         ) order by q.position), '[]'::jsonb)
    into v_questions
  from public.quiz_questions q
  where q.quiz_id = p_quiz_id;

  return jsonb_build_object(
    'ok', true,
    'quiz', jsonb_build_object(
      'id', v_quiz.id,
      'title', v_quiz.title,
      'duration_minutes', v_quiz.duration_minutes,
      'status', v_quiz.status
    ),
    'questions', v_questions
  );
end;
$$;

revoke all on function public.quiz_for_student(uuid) from public;
grant execute on function public.quiz_for_student(uuid) to authenticated;
