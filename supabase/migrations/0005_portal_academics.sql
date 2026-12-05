-- 0005: academics, portals, results and scratch cards.
--
-- Ported from the first version of the product (the teacher/student dashboards
-- that lived in the earlier Firestore app) onto this project's Supabase model:
-- every table is scoped to a school, and a school is owned by the profile that
-- created it (see 0002/0003).
--
-- Safe to run more than once. Run it in the Supabase SQL Editor, or locally:
--   DB_URL=postgres://... node scripts/supabase-migrate.mjs

-- ── HELPERS ──────────────────────────────────────────────────────────────────

-- True when the signed-in user owns the given school.
create or replace function public.is_school_admin(target uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.schools s
    where s.id = target and s.owner_id = auth.uid()
  );
$$;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ── CLASSES ──────────────────────────────────────────────────────────────────

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools (id) on delete cascade,
  name text not null,                       -- "JSS 1"
  level text,                               -- "Junior secondary"
  arm text,                                 -- "A"
  form_teacher_id uuid,
  capacity integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists classes_school_idx on public.classes (school_id);
create unique index if not exists classes_school_name_key on public.classes (school_id, name, coalesce(arm, ''));

-- ── SUBJECTS ─────────────────────────────────────────────────────────────────

create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools (id) on delete cascade,
  name text not null,
  code text,
  created_at timestamptz not null default now()
);

create index if not exists subjects_school_idx on public.subjects (school_id);
create unique index if not exists subjects_school_name_key on public.subjects (school_id, name);

-- ── STUDENTS ─────────────────────────────────────────────────────────────────

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  reg_no text not null,
  full_name text not null,
  class_id uuid references public.classes (id) on delete set null,
  gender text,
  date_of_birth date,
  email text,
  phone text,
  guardian_name text,
  guardian_phone text,
  guardian_email text,
  address text,
  status text not null default 'active',    -- active | idle | new | suspended | graduated
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists students_school_idx on public.students (school_id);
create index if not exists students_class_idx on public.students (class_id);
create unique index if not exists students_school_reg_key on public.students (school_id, reg_no);

-- ── TEACHERS ─────────────────────────────────────────────────────────────────

create table if not exists public.teachers (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  staff_no text,
  full_name text not null,
  role text not null default 'Subject teacher',
  email text,
  phone text,
  subjects text[] not null default '{}',
  classes text[] not null default '{}',
  status text not null default 'active',    -- active | suspended | invited
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists teachers_school_idx on public.teachers (school_id);
create unique index if not exists teachers_school_staff_key on public.teachers (school_id, staff_no);

-- The school this user belongs to as a student or teacher (used by the portals).
-- Declared after students/teachers exist: a `language sql` function is validated
-- when it is created, so it cannot reference tables defined further down.
create or replace function public.my_school()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select s.id from public.schools s where s.owner_id = auth.uid() limit 1),
    (select t.school_id from public.teachers t where t.user_id = auth.uid() limit 1),
    (select st.school_id from public.students st where st.user_id = auth.uid() limit 1)
  );
$$;

-- ── EXAMS ────────────────────────────────────────────────────────────────────

create table if not exists public.exams (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools (id) on delete cascade,
  class_id uuid references public.classes (id) on delete set null,
  subject_id uuid references public.subjects (id) on delete set null,
  teacher_id uuid references public.teachers (id) on delete set null,
  title text not null,
  type text not null default 'Exam',        -- 1st CA | 2nd CA | Exam | Quiz
  session text,
  term text,
  exam_date date,
  start_time time,
  duration_minutes integer,
  total_marks integer not null default 100,
  body text not null default 'mixed',       -- objective | theory | mixed
  status text not null default 'scheduled', -- scheduled | active | completed
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists exams_school_idx on public.exams (school_id);
create index if not exists exams_class_idx on public.exams (class_id);

-- ── EXAM SCORES ──────────────────────────────────────────────────────────────
-- One row per student per exam. The teacher portal writes ca/objective/theory
-- and the database derives total + grade.

create table if not exists public.exam_scores (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools (id) on delete cascade,
  exam_id uuid not null references public.exams (id) on delete cascade,
  student_id uuid not null references public.students (id) on delete cascade,
  ca numeric(5,2) not null default 0,
  objective numeric(5,2) not null default 0,
  theory numeric(5,2) not null default 0,
  total numeric(6,2) generated always as (ca + objective + theory) stored,
  grade text,
  remark text,
  entered_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (exam_id, student_id)
);

create index if not exists exam_scores_school_idx on public.exam_scores (school_id);
create index if not exists exam_scores_student_idx on public.exam_scores (student_id);

-- ── TERM RESULTS ─────────────────────────────────────────────────────────────
-- The published summary a student sees once their scratch card is redeemed.

create table if not exists public.term_results (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools (id) on delete cascade,
  student_id uuid not null references public.students (id) on delete cascade,
  class_id uuid references public.classes (id) on delete set null,
  session text not null,
  term text not null,
  subjects_count integer not null default 0,
  total_score numeric(8,2) not null default 0,
  average numeric(5,2) not null default 0,
  position integer,
  grade text,
  remark text,
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, session, term)
);

create index if not exists term_results_school_idx on public.term_results (school_id);

-- ── QUESTION BANK ────────────────────────────────────────────────────────────

create table if not exists public.question_bank (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools (id) on delete cascade,
  subject_id uuid references public.subjects (id) on delete set null,
  class_id uuid references public.classes (id) on delete set null,
  question text not null,
  option_a text,
  option_b text,
  option_c text,
  option_d text,
  answer text,
  topic text,
  difficulty text default 'medium',         -- easy | medium | hard
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists question_bank_school_idx on public.question_bank (school_id);

-- ── QUIZZES ──────────────────────────────────────────────────────────────────

create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools (id) on delete cascade,
  exam_id uuid references public.exams (id) on delete cascade,
  class_id uuid references public.classes (id) on delete set null,
  subject_id uuid references public.subjects (id) on delete set null,
  title text not null,
  scheduled_at timestamptz,
  duration_minutes integer,
  status text not null default 'upcoming',  -- upcoming | active | closed
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists quizzes_school_idx on public.quizzes (school_id);

create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes (id) on delete cascade,
  question_bank_id uuid references public.question_bank (id) on delete set null,
  question text not null,
  options jsonb not null default '[]'::jsonb,
  answer text,
  marks integer not null default 1,
  position integer not null default 0
);

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools (id) on delete cascade,
  quiz_id uuid not null references public.quizzes (id) on delete cascade,
  student_id uuid not null references public.students (id) on delete cascade,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  score numeric(6,2),
  max_score numeric(6,2),
  answers jsonb not null default '{}'::jsonb,
  violations integer not null default 0,
  status text not null default 'in_progress', -- in_progress | submitted | abandoned
  unique (quiz_id, student_id)
);

create index if not exists quiz_attempts_school_idx on public.quiz_attempts (school_id);

-- ── SCRATCH CARDS ────────────────────────────────────────────────────────────
-- Result-checker stock sold at the bursary. PIN + PUK are the pair a student
-- types; each redemption decrements uses_left.

create table if not exists public.scratch_cards (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools (id) on delete cascade,
  serial text not null,
  pin text not null,
  puk text not null,
  batch text,
  used integer not null default 0,
  max_uses integer not null default 5,
  status text not null default 'active',    -- active | used | void
  generated_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (school_id, serial)
);

create index if not exists scratch_cards_school_idx on public.scratch_cards (school_id);
create index if not exists scratch_cards_pin_idx on public.scratch_cards (pin, puk);

create table if not exists public.result_access_logs (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools (id) on delete cascade,
  card_id uuid references public.scratch_cards (id) on delete set null,
  student_id uuid references public.students (id) on delete set null,
  session text,
  term text,
  accessed_at timestamptz not null default now()
);

create index if not exists result_access_logs_school_idx on public.result_access_logs (school_id);

-- ── PROMOTIONS ───────────────────────────────────────────────────────────────

create table if not exists public.promotions (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools (id) on delete cascade,
  student_id uuid not null references public.students (id) on delete cascade,
  from_class uuid references public.classes (id) on delete set null,
  to_class uuid references public.classes (id) on delete set null,
  session text not null,
  decision text not null default 'promoted', -- promoted | repeated | graduated
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists promotions_school_idx on public.promotions (school_id);

-- ── NOTIFICATIONS + ACTIVITY ─────────────────────────────────────────────────

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools (id) on delete cascade,
  user_id uuid references auth.users (id) on delete cascade,
  title text not null,
  body text,
  kind text default 'info',
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists notifications_user_idx on public.notifications (user_id);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools (id) on delete cascade,
  actor_id uuid references auth.users (id) on delete set null,
  kind text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create index if not exists activity_logs_school_idx on public.activity_logs (school_id);

-- ── UPDATED_AT TRIGGERS ──────────────────────────────────────────────────────

do $$
declare
  t text;
begin
  foreach t in array array[
    'classes', 'students', 'teachers', 'exams', 'exam_scores',
    'term_results', 'scratch_cards'
  ] loop
    execute format('drop trigger if exists %I_touch on public.%I', t, t);
    execute format(
      'create trigger %I_touch before update on public.%I for each row execute function public.touch_updated_at()',
      t, t
    );
  end loop;
end;
$$;

-- ── ROW LEVEL SECURITY ───────────────────────────────────────────────────────
-- Admins (the school owner) manage everything inside their school. Teachers and
-- students get read access to their own records; scratch cards are never
-- readable by students — they redeem through the function below.

alter table public.classes            enable row level security;
alter table public.subjects           enable row level security;
alter table public.students           enable row level security;
alter table public.teachers           enable row level security;
alter table public.exams              enable row level security;
alter table public.exam_scores        enable row level security;
alter table public.term_results       enable row level security;
alter table public.question_bank      enable row level security;
alter table public.quizzes            enable row level security;
alter table public.quiz_questions     enable row level security;
alter table public.quiz_attempts      enable row level security;
alter table public.scratch_cards      enable row level security;
alter table public.result_access_logs enable row level security;
alter table public.promotions         enable row level security;
alter table public.notifications      enable row level security;
alter table public.activity_logs      enable row level security;

-- Owner-managed tables: one policy covers select/insert/update/delete.
do $$
declare
  t text;
begin
  foreach t in array array[
    'classes', 'subjects', 'students', 'teachers', 'exams', 'exam_scores',
    'term_results', 'question_bank', 'quizzes',
    'quiz_attempts', 'scratch_cards', 'result_access_logs', 'promotions',
    'notifications', 'activity_logs'
  ] loop
    execute format('drop policy if exists %I_admin_all on public.%I', t, t);
    execute format(
      'create policy %I_admin_all on public.%I for all to authenticated using (public.is_school_admin(school_id)) with check (public.is_school_admin(school_id))',
      t, t
    );
  end loop;
end;
$$;

-- quiz_questions has no school_id of its own: it belongs to a quiz, so its
-- owner policy is scoped through that quiz.
drop policy if exists "quiz_questions_admin_all" on public.quiz_questions;
create policy "quiz_questions_admin_all"
  on public.quiz_questions for all to authenticated
  using (
    exists (
      select 1 from public.quizzes q
      where q.id = quiz_questions.quiz_id and public.is_school_admin(q.school_id)
    )
  )
  with check (
    exists (
      select 1 from public.quizzes q
      where q.id = quiz_questions.quiz_id and public.is_school_admin(q.school_id)
    )
  );

-- Staff can read the school's classes and subjects.
drop policy if exists "staff read classes" on public.classes;
create policy "staff read classes"
  on public.classes for select to authenticated
  using (school_id = public.my_school());

drop policy if exists "staff read subjects" on public.subjects;
create policy "staff read subjects"
  on public.subjects for select to authenticated
  using (school_id = public.my_school());

-- Teachers read their own record + the students in their school.
drop policy if exists "teacher read self" on public.teachers;
create policy "teacher read self"
  on public.teachers for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "teacher read students" on public.students;
create policy "teacher read students"
  on public.students for select to authenticated
  using (
    school_id = public.my_school()
    and exists (select 1 from public.teachers t where t.user_id = auth.uid())
  );

-- Students read only their own row.
drop policy if exists "student read self" on public.students;
create policy "student read self"
  on public.students for select to authenticated
  using (user_id = auth.uid());

-- Exams: everyone in the school can see the timetable.
drop policy if exists "school read exams" on public.exams;
create policy "school read exams"
  on public.exams for select to authenticated
  using (school_id = public.my_school());

-- Scores: a student sees their own; a teacher sees the school's.
drop policy if exists "student read own scores" on public.exam_scores;
create policy "student read own scores"
  on public.exam_scores for select to authenticated
  using (
    exists (
      select 1 from public.students st
      where st.id = exam_scores.student_id and st.user_id = auth.uid()
    )
  );

drop policy if exists "teacher manage scores" on public.exam_scores;
create policy "teacher manage scores"
  on public.exam_scores for all to authenticated
  using (
    school_id = public.my_school()
    and exists (select 1 from public.teachers t where t.user_id = auth.uid())
  )
  with check (
    school_id = public.my_school()
    and exists (select 1 from public.teachers t where t.user_id = auth.uid())
  );

-- Published results: students read their own once published.
drop policy if exists "student read published results" on public.term_results;
create policy "student read published results"
  on public.term_results for select to authenticated
  using (
    published
    and exists (
      select 1 from public.students st
      where st.id = term_results.student_id and st.user_id = auth.uid()
    )
  );

-- Notifications are personal.
drop policy if exists "own notifications" on public.notifications;
create policy "own notifications"
  on public.notifications for select to authenticated
  using (user_id = auth.uid());

-- ── SCRATCH CARD REDEMPTION ──────────────────────────────────────────────────
-- The student portal calls this instead of reading scratch_cards. It checks the
-- PIN/PUK pair, enforces remaining uses, decrements the counter and logs who
-- accessed which term.

create or replace function public.redeem_scratch_card(p_pin text, p_puk text, p_term text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_card public.scratch_cards;
  v_student public.students;
begin
  select * into v_card
  from public.scratch_cards
  where pin = p_pin and puk = p_puk
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'invalid_card');
  end if;

  if v_card.status = 'void' then
    return jsonb_build_object('ok', false, 'error', 'card_deactivated');
  end if;

  if v_card.status = 'used' or v_card.used >= v_card.max_uses then
    return jsonb_build_object('ok', false, 'error', 'card_exhausted');
  end if;

  select * into v_student
  from public.students
  where user_id = auth.uid()
  limit 1;

  update public.scratch_cards
  set used = used + 1,
      status = case when used + 1 >= max_uses then 'used' else status end
  where id = v_card.id
  returning * into v_card;

  insert into public.result_access_logs (school_id, card_id, student_id, term)
  values (v_card.school_id, v_card.id, v_student.id, p_term);

  return jsonb_build_object(
    'ok', true,
    'serial', v_card.serial,
    'uses_left', greatest(v_card.max_uses - v_card.used, 0)
  );
end;
$$;

revoke all on function public.redeem_scratch_card(text, text, text) from public;
grant execute on function public.redeem_scratch_card(text, text, text) to authenticated;

-- ── GRADE HELPER ─────────────────────────────────────────────────────────────
-- Schools configure their own bands in the setup wizard; this keeps the server
-- consistent by deriving from the school's saved setup JSON. Falls back to the
-- standard WAEC-style bands when a school has not customised them.

create or replace function public.grade_for(target_school uuid, score numeric)
returns text
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  bands jsonb;
  band jsonb;
begin
  select s.setup -> 'grading' into bands from public.schools s where s.id = target_school;
  if bands is null or jsonb_typeof(bands) <> 'array' then
    bands := '[
      {"grade":"A","min":70},{"grade":"B","min":60},{"grade":"C","min":50},
      {"grade":"D","min":45},{"grade":"E","min":40},{"grade":"F","min":0}
    ]'::jsonb;
  end if;

  for band in
    select elem from jsonb_array_elements(bands) as elem
    order by (elem ->> 'min')::int desc
  loop
    if score >= (band ->> 'min')::numeric then
      return band ->> 'grade';
    end if;
  end loop;

  return 'F';
end;
$$;

-- ── DONE ─────────────────────────────────────────────────────────────────────
-- Next step in the app: point the portal reads at these tables (they already
-- use matching shapes: lib/portal-data.ts) and swap the local scratch-card
-- check in lib/portal-store.ts for rpc("redeem_scratch_card").
