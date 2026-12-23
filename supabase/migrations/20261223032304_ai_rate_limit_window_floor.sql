-- ai rate limit window floor: a signed-in user can call check_ai_rate_limit()
-- themselves, and a window of 0 seconds counted as "expired" every time, which
-- set their counter back to 1 and made the limit free to reset.
--
-- The window is now never shorter than the 60 seconds the edge functions use
-- (AI_RATE_WINDOW_SECONDS in _shared/ai.ts). Calling it directly can still use
-- up your own budget, but no longer refill it. Setting that variable above 60
-- needs this floor raised to match.
create or replace function check_ai_rate_limit(p_limit int, p_window_seconds int)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  -- greatest() skips nulls, so a null window gets the floor too.
  window_length interval := make_interval(secs => greatest(p_window_seconds, 60));
  new_count int;
begin
  if uid is null then
    return false;
  end if;

  insert into ai_rate_limit as r (user_id, window_start, count)
  values (uid, now(), 1)
  on conflict (user_id) do update set
    window_start = case
      when r.window_start < now() - window_length then now()
      else r.window_start
    end,
    count = case
      when r.window_start < now() - window_length then 1
      else r.count + 1
    end
  returning r.count into new_count;

  return new_count <= p_limit;
end;
$$;
