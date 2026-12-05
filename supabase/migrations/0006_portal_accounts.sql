-- 0006: real portal accounts, classes/subjects seeding, and the quiz flow.
--
-- Why this exists: Supabase's auth admin API needs the service_role key, which
-- must never reach the browser. These functions run as their owner (postgres)
-- and do the privileged work server-side, so the admin console can create a
-- student or teacher account with only the signed-in admin's session.
--
-- Every function that writes refuses unless the caller owns the school.
-- Safe to run more than once.

create extension if not exists pgcrypto with schema extensions;

-- ── SMALL HELPERS ────────────────────────────────────────────────────────────

create or replace function public.my_teacher_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select t.id from public.teachers t where t.user_id = auth.uid() limit 1;
$$;

create or replace function public.my_student_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select s.id from public.students s where s.user_id = auth.uid() limit 1;
$$;

-- The school the caller administers (null for teachers/students).
create or replace function public.admin_school()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select s.id from public.schools s where s.owner_id = auth.uid() limit 1;
$$;

-- ── AUTH USER CREATION ───────────────────────────────────────────────────────
-- Inserts the GoTrue rows a working password login needs: auth.users (with a
-- bcrypt hash) plus the matching email identity. Not exposed to clients.
create or replace function public.create_portal_user(
  p_email text,
  p_password text,
  p_full_name text,
  p_role text,
  p_school uuid
)
returns uuid
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_uid uuid := gen_random_uuid();
  v_email text := lower(trim(p_email));
begin
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change
  ) values (
    '00000000-0000-0000-0000-000000000000',
    v_uid,
    'authenticated',
    'authenticated',
    v_email,
    crypt(p_password, gen_salt('bf')),
    now(),
    jsonb_build_object('provider', 'email', 'providers', jsonb_build_array('email')),
    jsonb_build_object('full_name', p_full_name, 'role', p_role, 'school_id', p_school),
    now(), now(),
    '', '', '', ''
  );

  insert into auth.identities (
    id, user_id, provider_id, provider, identity_data,
    last_sign_in_at, created_at, updated_at
  ) values (
    gen_random_uuid(),
    v_uid,
    v_uid::text,
    'email',
    jsonb_build_object('sub', v_uid::text, 'email', v_email, 'email_verified', true),
    now(), now(), now()
  );

  return v_uid;
end;
$$;

revoke all on function public.create_portal_user(text, text, text, text, uuid) from public;

-- ── SEED CLASSES + SUBJECTS ──────────────────────────────────────────────────
-- The setup wizard keeps its classes/subjects in the school's `setup` JSON.
-- This copies them into real tables so students and exams can reference them.
create or replace function public.seed_school_structure(
  p_classes text[],
  p_subjects text[]
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_school uuid := public.admin_school();
  v_class text;
  v_subject text;
  v_classes integer := 0;
  v_subjects integer := 0;
begin
  if v_school is null then
    raise exception 'not_school_admin' using errcode = '42501';
  end if;

  foreach v_class in array coalesce(p_classes, array[]::text[]) loop
    if trim(v_class) <> '' then
      insert into public.classes (school_id, name)
      values (v_school, trim(v_class))
      on conflict (school_id, name, coalesce(arm, '')) do nothing;
      v_classes := v_classes + 1;
    end if;
  end loop;

  foreach v_subject in array coalesce(p_subjects, array[]::text[]) loop
    if trim(v_subject) <> '' then
      insert into public.subjects (school_id, name)
      values (v_school, trim(v_subject))
      on conflict (school_id, name) do nothing;
      v_subjects := v_subjects + 1;
    end if;
  end loop;

  return jsonb_build_object('ok', true, 'classes', v_classes, 'subjects', v_subjects);
end;
$$;

revoke all on function public.seed_school_structure(text[], text[]) from public;
grant execute on function public.seed_school_structure(text[], text[]) to authenticated;

-- ── CREATE A STUDENT ACCOUNT ─────────────────────────────────────────────────
-- Students log in with their registration number. The auth record still needs
-- an address, so one is derived from the reg no unless an email was supplied.
-- Returns the credentials ONCE so the office can hand them over.
create or replace function public.create_student_account(
  p_full_name text,
  p_reg_no text,
  p_class_id uuid,
  p_gender text,
  p_dob date,
  p_guardian_name text,
  p_guardian_phone text,
  p_email text,
  p_password text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_school uuid := public.admin_school();
  v_slug text;
  v_email text;
  v_uid uuid;
  v_student uuid;
  v_reg text := trim(p_reg_no);
begin
  if v_school is null then
    raise exception 'not_school_admin' using errcode = '42501';
  end if;
  if coalesce(trim(p_full_name), '') = '' then
    raise exception 'name_required';
  end if;
  if v_reg = '' then
    raise exception 'reg_no_required';
  end if;
  if coalesce(length(p_password), 0) < 8 then
    raise exception 'weak_password';
  end if;
  if exists (
    select 1 from public.students s
    where s.school_id = v_school and lower(s.reg_no) = lower(v_reg)
  ) then
    raise exception 'reg_no_taken';
  end if;

  v_slug := lower(regexp_replace(v_reg, '[^a-zA-Z0-9]', '', 'g'));
  v_email := coalesce(
    nullif(lower(trim(coalesce(p_email, ''))), ''),
    v_slug || '@students.noviin.app'
  );

  if exists (select 1 from auth.users u where lower(u.email) = v_email) then
    raise exception 'email_taken';
  end if;

  v_uid := public.create_portal_user(v_email, p_password, p_full_name, 'student', v_school);

  insert into public.students (
    school_id, user_id, reg_no, full_name, class_id, gender, date_of_birth,
    email, guardian_name, guardian_phone, status
  ) values (
    v_school, v_uid, v_reg, trim(p_full_name), p_class_id, p_gender, p_dob,
    v_email, p_guardian_name, p_guardian_phone, 'active'
  )
  returning id into v_student;

  insert into public.activity_logs (school_id, actor_id, kind, message)
  values (v_school, auth.uid(), 'student', trim(p_full_name) || ' added (' || v_reg || ')');

  return jsonb_build_object(
    'ok', true,
    'student_id', v_student,
    'user_id', v_uid,
    'login', v_reg,
    'email', v_email,
    'password', p_password
  );
end;
$$;

revoke all on function public.create_student_account(text, text, uuid, text, date, text, text, text, text) from public;
grant execute on function public.create_student_account(text, text, uuid, text, date, text, text, text, text) to authenticated;

-- ── INVITE A TEACHER ─────────────────────────────────────────────────────────
-- Creates the account with a temporary password. The console then asks Supabase
-- to email a "set your password" link, so the teacher chooses their own.
create or replace function public.create_teacher_account(
  p_full_name text,
  p_email text,
  p_role text,
  p_subjects text[],
  p_classes text[],
  p_password text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_school uuid := public.admin_school();
  v_email text := lower(trim(coalesce(p_email, '')));
  v_uid uuid;
  v_teacher uuid;
  v_staff text;
begin
  if v_school is null then
    raise exception 'not_school_admin' using errcode = '42501';
  end if;
  if coalesce(trim(p_full_name), '') = '' then
    raise exception 'name_required';
  end if;
  if v_email = '' or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'email_invalid';
  end if;
  if coalesce(length(p_password), 0) < 8 then
    raise exception 'weak_password';
  end if;
  if exists (select 1 from auth.users u where lower(u.email) = v_email) then
    raise exception 'email_taken';
  end if;

  select 'NVT/' || (100 + count(*)) into v_staff
  from public.teachers t where t.school_id = v_school;

  v_uid := public.create_portal_user(v_email, p_password, p_full_name, 'teacher', v_school);

  insert into public.teachers (
    school_id, user_id, staff_no, full_name, role, email, subjects, classes, status
  ) values (
    v_school, v_uid, v_staff, trim(p_full_name),
    coalesce(nullif(trim(coalesce(p_role, '')), ''), 'Subject teacher'),
    v_email, coalesce(p_subjects, array[]::text[]), coalesce(p_classes, array[]::text[]),
    'invited'
  )
  returning id into v_teacher;

  insert into public.activity_logs (school_id, actor_id, kind, message)
  values (v_school, auth.uid(), 'teacher', trim(p_full_name) || ' invited as teacher');

  return jsonb_build_object(
    'ok', true,
    'teacher_id', v_teacher,
    'user_id', v_uid,
    'staff_no', v_staff,
    'email', v_email,
    'password', p_password
  );
end;
$$;

revoke all on function public.create_teacher_account(text, text, text, text[], text[], text) from public;
grant execute on function public.create_teacher_account(text, text, text, text[], text[], text) to authenticated;

-- ── RESET A PORTAL PASSWORD ──────────────────────────────────────────────────
create or replace function public.reset_portal_password(p_user_id uuid, p_password text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_school uuid := public.admin_school();
begin
  if v_school is null then
    raise exception 'not_school_admin' using errcode = '42501';
  end if;
  if coalesce(length(p_password), 0) < 8 then
    raise exception 'weak_password';
  end if;
  if not exists (
    select 1 from public.students s where s.user_id = p_user_id and s.school_id = v_school
    union all
    select 1 from public.teachers t where t.user_id = p_user_id and t.school_id = v_school
  ) then
    raise exception 'not_in_school' using errcode = '42501';
  end if;

  update auth.users
  set encrypted_password = crypt(p_password, gen_salt('bf')),
      updated_at = now()
  where id = p_user_id;

  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.reset_portal_password(uuid, text) from public;
grant execute on function public.reset_portal_password(uuid, text) to authenticated;

-- ── LOGIN BY REGISTRATION NUMBER ─────────────────────────────────────────────
-- Called before sign-in, so anon must be able to run it. It only maps an
-- identifier to the address the login form should submit.
create or replace function public.portal_login_email(p_identifier text)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select email from (
    select s.email, 1 as pri
    from public.students s
    where lower(s.reg_no) = lower(trim(p_identifier))
    union all
    select s.email, 2
    from public.students s
    where lower(s.email) = lower(trim(p_identifier))
    union all
    select t.email, 3
    from public.teachers t
    where lower(t.email) = lower(trim(p_identifier))
  ) matches
  where email is not null
  order by pri
  limit 1;
$$;

revoke all on function public.portal_login_email(text) from public;
grant execute on function public.portal_login_email(text) to anon, authenticated;

-- ── POLICIES FOR QUIZZES AND ATTEMPTS ────────────────────────────────────────
-- 0005 gave the school owner full control. Teachers need to build quizzes, and
-- students need to read the quiz they are sitting (questions come through the
-- RPC below so the answer key never reaches the browser).

drop policy if exists "school read quizzes" on public.quizzes;
create policy "school read quizzes"
  on public.quizzes for select to authenticated
  using (school_id = public.my_school());

drop policy if exists "teachers manage quizzes" on public.quizzes;
create policy "teachers manage quizzes"
  on public.quizzes for all to authenticated
  using (school_id = public.my_school() and public.my_teacher_id() is not null)
  with check (school_id = public.my_school() and public.my_teacher_id() is not null);

drop policy if exists "teachers manage quiz questions" on public.quiz_questions;
create policy "teachers manage quiz questions"
  on public.quiz_questions for all to authenticated
  using (
    exists (select 1 from public.quizzes q where q.id = quiz_questions.quiz_id and q.school_id = public.my_school())
    and public.my_teacher_id() is not null
  )
  with check (
    exists (select 1 from public.quizzes q where q.id = quiz_questions.quiz_id and q.school_id = public.my_school())
    and public.my_teacher_id() is not null
  );

drop policy if exists "student read own attempts" on public.quiz_attempts;
create policy "student read own attempts"
  on public.quiz_attempts for select to authenticated
  using (student_id = public.my_student_id());

drop policy if exists "teacher read attempts" on public.quiz_attempts;
create policy "teacher read attempts"
  on public.quiz_attempts for select to authenticated
  using (school_id = public.my_school() and public.my_teacher_id() is not null);

-- Teachers and students need the class/subject names on their portals.
drop policy if exists "school read own teachers" on public.teachers;
create policy "school read own teachers"
  on public.teachers for select to authenticated
  using (school_id = public.my_school());

-- ── STUDENT QUIZ RPCS ────────────────────────────────────────────────────────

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
           'position', q.position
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

create or replace function public.submit_quiz_attempt(p_quiz_id uuid, p_answers jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_student public.students;
  v_quiz public.quizzes;
  v_score numeric := 0;
  v_max numeric := 0;
  v_question record;
begin
  select * into v_student from public.students where user_id = auth.uid() limit 1;
  if not found then
    raise exception 'not_a_student';
  end if;

  select * into v_quiz from public.quizzes where id = p_quiz_id limit 1;
  if not found or v_quiz.school_id <> v_student.school_id then
    raise exception 'not_found';
  end if;
  if v_quiz.class_id is not null and v_quiz.class_id <> v_student.class_id then
    raise exception 'not_your_class';
  end if;
  if v_quiz.status <> 'active' then
    raise exception 'quiz_not_active';
  end if;

  for v_question in
    select * from public.quiz_questions where quiz_id = p_quiz_id
  loop
    v_max := v_max + v_question.marks;
    if coalesce(p_answers ->> v_question.id::text, '') = coalesce(v_question.answer, '') then
      v_score := v_score + v_question.marks;
    end if;
  end loop;

  insert into public.quiz_attempts (
    school_id, quiz_id, student_id, submitted_at, score, max_score, answers, status
  ) values (
    v_student.school_id, p_quiz_id, v_student.id, now(), v_score, v_max, coalesce(p_answers, '{}'::jsonb), 'submitted'
  )
  on conflict (quiz_id, student_id) do update
    set submitted_at = now(),
        score = excluded.score,
        max_score = excluded.max_score,
        answers = excluded.answers,
        status = 'submitted';

  return jsonb_build_object('ok', true, 'score', v_score, 'max_score', v_max);
end;
$$;

revoke all on function public.submit_quiz_attempt(uuid, jsonb) from public;
grant execute on function public.submit_quiz_attempt(uuid, jsonb) to authenticated;

-- ── DONE ─────────────────────────────────────────────────────────────────────
-- The console calls: seed_school_structure, create_student_account,
-- create_teacher_account, reset_portal_password.
-- The login form calls: portal_login_email.
-- The student portal calls: quiz_for_student, submit_quiz_attempt.
