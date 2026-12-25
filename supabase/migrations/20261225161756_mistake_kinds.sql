-- What sort of mistake each one is, to group them, and for grammar the lesson
-- that teaches it (an id from src/data/grammar). Both null when nobody said:
-- those kept before this, and ones from an app that doesn't send them yet.

alter table mistakes
  add column if not exists kind text check (kind in ('grammar', 'vocabulary', 'phrasing')),
  add column if not exists lesson text check (lesson ~ '^[a-z0-9-]{1,60}$');

-- As before, the newer copy wins; but one that doesn't know its kind, from a
-- device not updated yet, mustn't wipe it.
create or replace function keep_newer_mistake() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.changed_at < old.changed_at then
    return null;
  end if;
  if new.kind is null then
    new.kind := old.kind;
    new.lesson := old.lesson;
  end if;
  return new;
end;
$$;
