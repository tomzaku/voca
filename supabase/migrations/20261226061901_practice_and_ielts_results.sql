-- Practice that used to live on one device: which speaking, listening and
-- reading items are done or saved, and every marked IELTS attempt. The app
-- keeps its own copy and works offline; these are what other devices see.

-- One row for each item a learner has touched. `key` is '<bank>:<item>'; the
-- items themselves are content in the app, not a table.
create table if not exists practice_marks (
  owner_id uuid not null references auth.users (id) on delete cascade,
  key text not null check (char_length(key) <= 140),
  times integer not null default 0 check (times between 0 and 100000),
  practiced_at timestamptz,
  saved boolean not null default false,
  correct smallint check (correct >= 0),
  total smallint check (total between 1 and 200),
  changed_at timestamptz not null,
  primary key (owner_id, key),
  check ((correct is null) = (total is null)),
  check (correct is null or correct <= total)
);

alter table practice_marks enable row level security;

create policy "Users can read their own practice"
  on practice_marks for select using (auth.uid() = owner_id);
create policy "Users can add their own practice"
  on practice_marks for insert with check (auth.uid() = owner_id);
create policy "Users can update their own practice"
  on practice_marks for update using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- A device that was offline sends its old copy when it's back: that mustn't
-- undo what was done elsewhere since.
create or replace function keep_newer_practice() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.changed_at < old.changed_at then
    return null;
  end if;
  return new;
end;
$$;

create trigger practice_marks_keep_newer
  before update on practice_marks
  for each row execute function keep_newer_practice();

-- Every marked attempt, never changed once made: a band is only worth showing
-- with the ones before it. `id` starts with the time in milliseconds, so it
-- sorts by when and the same attempt sent twice is one row.
create table if not exists ielts_results (
  owner_id uuid not null references auth.users (id) on delete cascade,
  id text not null check (char_length(id) <= 260),
  skill text not null check (skill in ('listening', 'reading', 'writing', 'speaking')),
  item_id text not null check (char_length(item_id) <= 200),
  taken_at timestamptz not null,
  -- The mock test it was part of, if any.
  mock text check (char_length(mock) <= 40),
  -- Listening and Reading are counted; Writing and Speaking are banded.
  correct smallint check (correct >= 0),
  total smallint check (total between 1 and 200),
  band_low numeric(2, 1) check (band_low between 0 and 9),
  band_high numeric(2, 1) check (band_high between 0 and 9),
  -- Speaking's feedback, so the last score opens on another device.
  feedback jsonb,
  primary key (owner_id, id),
  check ((correct is not null and total is not null and correct <= total)
      or (band_low is not null and band_high is not null and band_low <= band_high))
);

alter table ielts_results enable row level security;

create policy "Users can read their own IELTS results"
  on ielts_results for select using (auth.uid() = owner_id);
create policy "Users can add their own IELTS results"
  on ielts_results for insert with check (auth.uid() = owner_id);
