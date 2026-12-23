-- Paying for Pro through payOS (a VietQR bank transfer; any bank app or MoMo).
--
-- One row per payment asked for. The price and the days are copied onto the row
-- when it's made, so changing the price never changes what someone already
-- agreed to. Rows are written only by the `payments` edge function, and Pro is
-- only ever added by settle_pro_payment() below.

create table if not exists pro_payments (
  -- payOS's `orderCode`: a number, unique for our account with them. It starts
  -- well clear of 123, which their webhook test sends.
  order_code bigint generated always as identity (start with 100001) primary key,
  -- Kept when an account is deleted: the money still arrived.
  user_id uuid references auth.users (id) on delete set null,
  amount int not null check (amount > 0),
  pro_days int not null check (pro_days between 1 and 3650),
  -- closed: ran out or was cancelled. Money that turns up late still settles it.
  status text not null default 'pending' check (status in ('pending', 'paid', 'closed')),
  qr_code text,
  checkout_url text,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  paid_at timestamptz,
  amount_paid int,
  -- What their Pro ran to once this was added.
  pro_expires_at timestamptz
);

create index if not exists pro_payments_user_idx on pro_payments (user_id, order_code desc);

-- As with vouchers: no policies and no grants, so only the server gets in.
alter table pro_payments enable row level security;
revoke all on pro_payments from public, anon, authenticated;
grant select, insert, update, delete on pro_payments to service_role;

-- Record that a payment arrived and add its days. Returns { status, pro_expires_at }:
--   ok | already | short | unknown
-- payOS may tell us twice, and the page asks for itself too, so this has to be
-- safe to call any number of times: FOR UPDATE queues them, and only the first adds days.
create or replace function settle_pro_payment(p_order_code bigint, p_amount int)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  pay public.pro_payments;
  new_expiry timestamptz;
begin
  select * into pay from public.pro_payments where order_code = p_order_code for update;
  if not found then
    return jsonb_build_object('status', 'unknown');
  end if;
  if pay.status = 'paid' then
    return jsonb_build_object('status', 'already', 'pro_expires_at', pay.pro_expires_at);
  end if;
  if p_amount is null or p_amount < pay.amount then
    return jsonb_build_object('status', 'short');
  end if;

  if pay.user_id is not null then
    -- Added on to what's left, as a voucher is. A lifetime grant is left alone.
    insert into public.pro_users as p (user_id, expires_at, note)
    values (pay.user_id, now() + make_interval(days => pay.pro_days), 'paid')
    on conflict (user_id) do update set
      expires_at = greatest(p.expires_at, now()) + make_interval(days => pay.pro_days),
      note = case when p.note = 'trial' then 'paid' else p.note end
    where p.expires_at is not null
    returning p.expires_at into new_expiry;
  end if;

  update public.pro_payments
  set status = 'paid', paid_at = now(), amount_paid = p_amount, pro_expires_at = new_expiry
  where order_code = p_order_code;

  return jsonb_build_object('status', 'ok', 'pro_expires_at', new_expiry);
end;
$$;

revoke execute on function settle_pro_payment(bigint, int) from public, anon, authenticated;
grant execute on function settle_pro_payment(bigint, int) to service_role;
