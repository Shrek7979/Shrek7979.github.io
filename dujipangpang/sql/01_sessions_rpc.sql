-- 판마다 서버가 시작 시각을 기록하고, 제출은 그 판에서 한 번만 받는다.
-- 점수 상한: 서버가 잰 경과 시간(초) x 난이도별 초당 상한 (쉬움 150, 보통 250, 어려움 400).
-- 별명 규칙·금지어·연속 제출 제한은 기존 트리거 dujipangpang_scores_guard 가 그대로 검사한다.
create table if not exists public.dujipangpang_sessions(
  id uuid primary key default gen_random_uuid(),
  level text not null check (level in ('k','e','m','h')),
  diff text not null check (diff in ('e','n','h')),
  started_at timestamptz not null default now(),
  used_at timestamptz
);
create index if not exists dujipangpang_sessions_started_idx on public.dujipangpang_sessions(started_at);
alter table public.dujipangpang_sessions enable row level security;
revoke all on public.dujipangpang_sessions from anon, authenticated;

create or replace function public.dujipangpang_start(p_level text, p_diff text)
returns uuid language plpgsql security definer set search_path = public as $$
declare v uuid;
begin
  if p_level not in ('k','e','m','h') or p_diff not in ('e','n','h') then
    raise exception 'bad_args' using errcode = 'check_violation';
  end if;
  if (select count(*) from dujipangpang_sessions where started_at > now() - interval '1 minute') >= 300 then
    raise exception 'rate_limited' using errcode = 'check_violation';
  end if;
  delete from dujipangpang_sessions where started_at < now() - interval '1 day';
  insert into dujipangpang_sessions(level, diff) values (p_level, p_diff) returning id into v;
  return v;
end $$;

create or replace function public.dujipangpang_submit(p_session uuid, p_nick text, p_score integer)
returns void language plpgsql security definer set search_path = public as $$
declare s dujipangpang_sessions; secs numeric; rate int;
begin
  select * into s from dujipangpang_sessions where id = p_session for update;
  if not found or s.used_at is not null or s.started_at < now() - interval '30 minutes' then
    raise exception 'bad_session' using errcode = 'check_violation';
  end if;
  secs := extract(epoch from now() - s.started_at);
  rate := case s.diff when 'e' then 150 when 'n' then 250 else 400 end;
  if p_score is null or p_score > rate * secs then
    raise exception 'score_rejected' using errcode = 'check_violation';
  end if;
  update dujipangpang_sessions set used_at = now() where id = p_session;
  insert into dujipangpang_scores(level, diff, nick, score) values (s.level, s.diff, p_nick, p_score);
end $$;

revoke all on function public.dujipangpang_start(text,text) from public;
revoke all on function public.dujipangpang_submit(uuid,text,integer) from public;
grant execute on function public.dujipangpang_start(text,text) to anon, authenticated;
grant execute on function public.dujipangpang_submit(uuid,text,integer) to anon, authenticated;
