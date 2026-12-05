-- 0009: storage bucket for question images/diagrams.
--
-- Question pictures are uploaded from the quiz builder and the resulting public
-- URL is saved on quiz_questions.image_url (0008). The bucket is public so a
-- student sitting a quiz can load the diagram without extra signed-URL calls;
-- only signed-in users may upload.
--
-- Safe to run more than once:
--   node scripts/supabase-migrate.mjs 0009_quiz_images_storage.sql

insert into storage.buckets (id, name, public)
values ('quiz-images', 'quiz-images', true)
on conflict (id) do update set public = true;

drop policy if exists "quiz images are public" on storage.objects;
create policy "quiz images are public"
  on storage.objects for select
  using (bucket_id = 'quiz-images');

drop policy if exists "school users upload quiz images" on storage.objects;
create policy "school users upload quiz images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'quiz-images');

drop policy if exists "school users replace quiz images" on storage.objects;
create policy "school users replace quiz images"
  on storage.objects for update to authenticated
  using (bucket_id = 'quiz-images')
  with check (bucket_id = 'quiz-images');

drop policy if exists "school users delete quiz images" on storage.objects;
create policy "school users delete quiz images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'quiz-images');
