-- The examiner's exact fixes, kept with the essay they're from, so opening an
-- old one shows what was wrong and not only its bands. A list of
-- { said, better, why, kind?, lesson? }; empty for essays marked before this.

alter table ielts_submissions
  add column if not exists fixes jsonb not null default '[]'
    check (jsonb_typeof(fixes) = 'array');
