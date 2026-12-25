-- Writing's mistakes are kept too now, and those can be a misspelt word.

alter table mistakes drop constraint if exists mistakes_kind_check;
alter table mistakes add constraint mistakes_kind_check
  check (kind in ('grammar', 'vocabulary', 'phrasing', 'spelling'));
