-- Voucher codes: the way someone becomes Pro without a row being added by hand.
--
-- Three separate limits, all set when the code is made:
--   pro_days          how long Pro lasts for whoever redeems it
--   max_redemptions   how many people can redeem it
--   expires_at        the last moment it can be redeemed
-- and each person can redeem a given code once.
--
-- Codes are made with `npm run voucher` (scripts/vouchers.mjs), which holds the
-- service-role key. Clients can't see either table: a readable `vouchers` would
-- hand every code to anyone who opened the network tab. The only way in is the
-- `vouchers` edge function, through redeem_voucher() below.

create table if not exists vouchers (
  id uuid primary key default gen_random_uuid(),
  -- Upper-case letters and digits only; what people type is normalised to this.
  code text not null unique check (code ~ '^[A-Z0-9]{8,32}$'),
  pro_days int not null check (pro_days between 1 and 3650),
  max_redemptions int not null check (max_redemptions between 1 and 100000),
  -- Kept here rather than counted from voucher_redemptions: those rows go when
  -- an account is deleted, which would hand the place back.
  redeemed_count int not null default 0,
  expires_at timestamptz not null,
  disabled_at timestamptz,
  note text,
  created_at timestamptz not null default now(),
  -- The function checks this first; the constraint is there in case it ever doesn't.
  constraint vouchers_within_limit check (redeemed_count between 0 and max_redemptions)
);

create table if not exists voucher_redemptions (
  voucher_id uuid not null references vouchers (id) on delete restrict,
  user_id uuid not null references auth.users (id) on delete cascade,
  redeemed_at timestamptz not null default now(),
  -- What their Pro ran to once this was added.
  pro_expires_at timestamptz not null,
  primary key (voucher_id, user_id)
);

create index if not exists voucher_redemptions_user_idx on voucher_redemptions (user_id);

-- RLS on with no policies: nothing for anon or authenticated. The grants go too,
-- so a policy added by mistake later still opens nothing.
alter table vouchers enable row level security;
alter table voucher_redemptions enable row level security;
revoke all on vouchers, voucher_redemptions from public, anon, authenticated;
grant select, insert, update, delete on vouchers, voucher_redemptions to service_role;

-- Redeem a code for a user. Returns { status, days, pro_expires_at }:
--   ok | invalid | already | expired | used_up | lifetime | rate_limited
-- Outcomes are returned, not raised: an exception would roll back the attempt
-- count with everything else, and guessing would be free.
create or replace function redeem_voucher(p_user_id uuid, p_code text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.vouchers;
  new_expiry timestamptz;
begin
  -- Ten tries an hour per account, right or wrong.
  if not public.check_anon_rate_limit('voucher:' || p_user_id::text, 10, 3600) then
    return jsonb_build_object('status', 'rate_limited');
  end if;

  -- FOR UPDATE is what makes the limit hold: two people after the last place
  -- queue here, and the second one reads the count the first one left.
  select * into v from public.vouchers where code = p_code for update;

  -- A disabled code answers like one that never existed.
  if not found or v.disabled_at is not null then
    return jsonb_build_object('status', 'invalid');
  end if;
  -- Before the limits, so trying your own code again says why.
  if exists (
    select 1 from public.voucher_redemptions r where r.voucher_id = v.id and r.user_id = p_user_id
  ) then
    return jsonb_build_object('status', 'already');
  end if;
  if v.expires_at <= now() then
    return jsonb_build_object('status', 'expired');
  end if;
  if v.redeemed_count >= v.max_redemptions then
    return jsonb_build_object('status', 'used_up');
  end if;
  -- Nothing to add to a lifetime grant, so don't spend a place on it.
  if exists (
    select 1 from public.pro_users p where p.user_id = p_user_id and p.expires_at is null
  ) then
    return jsonb_build_object('status', 'lifetime');
  end if;

  -- Added on to whatever is left of a trial or an earlier code, never replacing
  -- it. The WHERE keeps a lifetime grant made in the meantime from being cut short.
  insert into public.pro_users as p (user_id, expires_at, note)
  values (p_user_id, now() + make_interval(days => v.pro_days), 'voucher')
  on conflict (user_id) do update set
    expires_at = greatest(p.expires_at, now()) + make_interval(days => v.pro_days),
    -- No longer "on a trial" (see the pro_trial migration); other notes are ours to keep.
    note = case when p.note = 'trial' then 'voucher' else p.note end
  where p.expires_at is not null
  returning p.expires_at into new_expiry;
  if new_expiry is null then
    return jsonb_build_object('status', 'lifetime');
  end if;

  update public.vouchers set redeemed_count = redeemed_count + 1 where id = v.id;
  insert into public.voucher_redemptions (voucher_id, user_id, pro_expires_at)
  values (v.id, p_user_id, new_expiry);

  return jsonb_build_object('status', 'ok', 'days', v.pro_days, 'pro_expires_at', new_expiry);
end;
$$;

-- The user id is an argument, so only the server may call this: the edge
-- function takes it from the verified session.
revoke execute on function redeem_voucher(uuid, text) from public, anon, authenticated;
grant execute on function redeem_voucher(uuid, text) to service_role;
