-- 0007: build the real class/subject tables from the school's setup JSON.
--
-- The onboarding wizard saves classes (with arms) and subjects to
-- public.schools.setup. Students and quizzes need rows in public.classes /
-- public.subjects, so this copies that list over, splitting each class into one
-- row per arm ("JSS 1" + "A"). Safe to run more than once.

create or replace function public.seed_structure_from_setup()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_school uuid := public.admin_school();
  v_setup jsonb;
  v_class jsonb;
  v_subject jsonb;
  v_arm text;
  v_name text;
  v_classes integer := 0;
  v_subjects integer := 0;
begin
  if v_school is null then
    raise exception 'not_school_admin' using errcode = '42501';
  end if;

  select setup into v_setup from public.schools where id = v_school;
  if v_setup is null then
    return jsonb_build_object('ok', false, 'error', 'no_setup');
  end if;

  for v_class in
    select value from jsonb_array_elements(coalesce(v_setup -> 'classes', '[]'::jsonb))
  loop
    v_name := coalesce(v_class ->> 'name', '');
    if v_name <> '' then
      if coalesce(v_class ->> 'arms', '') = '' then
        insert into public.classes (school_id, name, level)
        values (v_school, v_name, v_class ->> 'level')
        on conflict (school_id, name, coalesce(arm, '')) do nothing;
        v_classes := v_classes + 1;
      else
        foreach v_arm in array string_to_array(v_class ->> 'arms', ',') loop
          v_arm := trim(v_arm);
          if v_arm <> '' then
            insert into public.classes (school_id, name, arm, level)
            values (v_school, v_name, v_arm, v_class ->> 'level')
            on conflict (school_id, name, coalesce(arm, '')) do nothing;
            v_classes := v_classes + 1;
          end if;
        end loop;
      end if;
    end if;
  end loop;

  for v_subject in
    select value from jsonb_array_elements(coalesce(v_setup -> 'subjects', '[]'::jsonb))
  loop
    if coalesce(v_subject ->> 'name', '') <> '' then
      insert into public.subjects (school_id, name, code)
      values (v_school, v_subject ->> 'name', nullif(v_subject ->> 'code', ''))
      on conflict (school_id, name) do update
        set code = coalesce(excluded.code, public.subjects.code);
      v_subjects := v_subjects + 1;
    end if;
  end loop;

  return jsonb_build_object('ok', true, 'classes', v_classes, 'subjects', v_subjects);
end;
$$;

revoke all on function public.seed_structure_from_setup() from public;
grant execute on function public.seed_structure_from_setup() to authenticated;
