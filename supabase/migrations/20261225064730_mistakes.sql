-- What a learner got wrong and is practising to get right: each fix the AI
-- examiner gave, and how far along it is. The app keeps its own copy and works
-- offline; this one is what their other devices see.
--
-- `key` is the slip and its fix without case or punctuation (mistakeKey in
-- supabase/functions/_shared/mistakes.ts), so making the same mistake again
-- starts the same row over instead of adding another.

create table if not exists mistakes (
  owner_id uuid not null references auth.users (id) on delete cascade,
  key text not null check (char_length(key) <= 450),
  said text not null check (char_length(said) <= 200),
  better text not null check (char_length(better) <= 200),
  why text not null default '' check (char_length(why) <= 300),
  source text not null check (source in ('speaking', 'writing')),
  step smallint not null default 0 check (step between 0 and 5),
  due_at timestamptz not null,
  changed_at timestamptz not null,
  primary key (owner_id, key)
);

alter table mistakes enable row level security;

create policy "Users can read their own mistakes"
  on mistakes for select using (auth.uid() = owner_id);
create policy "Users can add their own mistakes"
  on mistakes for insert with check (auth.uid() = owner_id);
create policy "Users can update their own mistakes"
  on mistakes for update using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- A phone that was offline for a week sends its old copy when it's back: that
-- mustn't undo what was practised elsewhere since.
create or replace function keep_newer_mistake() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.changed_at < old.changed_at then
    return null;
  end if;
  return new;
end;
$$;

create trigger mistakes_keep_newer
  before update on mistakes
  for each row execute function keep_newer_mistake();
