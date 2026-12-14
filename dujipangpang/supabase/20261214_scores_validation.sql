-- 더지팡팡 전체 랭킹(public.dujipangpang_scores) 입력 검증 강화
-- 클라이언트(dujipangpang/index.html)의 nickClean / nickBad / scoreOk 와 같은 규칙.
-- 이 표만 바꾼다. 다른 표는 건드리지 않는다.

-- 1) 별명: 허용 문자만(한글·영문·숫자·공백·_.-), 앞뒤 공백 없음, 1~8자
alter table public.dujipangpang_scores
  add constraint dujipangpang_scores_nick_chars_check
  check (nick ~ '^[A-Za-z0-9가-힣ㄱ-ㅎㅏ-ㅣ _.-]+$' and nick = btrim(nick)) not valid;

-- 2) 점수: 한 판의 점수는 늘 (10 × 난이도 배율)의 배수
--    쉬움 e: 10, 보통 n: 15, 어려움 h: 20  (득점 = 10×콤보×황금×피버×배율, 퍼펙트 = 50×배율)
alter table public.dujipangpang_scores
  add constraint dujipangpang_scores_score_step_check
  check (score % (case diff when 'e' then 10 when 'n' then 15 else 20 end) = 0) not valid;

-- 3) 금지어 + 도배 방지 트리거
create or replace function public.dujipangpang_scores_guard()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  k text := regexp_replace(lower(new.nick), '[^a-z가-힣ㄱ-ㅎㅏ-ㅣ]', '', 'g');
  bad text[] := array['씨발','시발','씨빨','씨바','ㅅㅂ','ㅆㅂ','병신','븅신','ㅂㅅ','개새','좆','존나','졸라',
                      '지랄','ㅈㄹ','미친','ㅁㅊ','썅','니미','느금','엿먹','섹스','fuck','shit','bitch','sex','porn'];
  w text;
begin
  foreach w in array bad loop
    if position(w in k) > 0 then
      raise exception 'nick_banned' using errcode = 'check_violation';
    end if;
  end loop;

  -- 같은 별명은 1분에 3건, 전체는 1분에 30건까지
  if (select count(*) from public.dujipangpang_scores
       where nick = new.nick and created_at > now() - interval '1 minute') >= 3
     or (select count(*) from public.dujipangpang_scores
          where created_at > now() - interval '1 minute') >= 30 then
    raise exception 'rate_limited' using errcode = 'check_violation';
  end if;

  new.created_at := now();
  return new;
end;
$$;

revoke all on function public.dujipangpang_scores_guard() from public, anon, authenticated;

drop trigger if exists dujipangpang_scores_guard on public.dujipangpang_scores;
create trigger dujipangpang_scores_guard
  before insert on public.dujipangpang_scores
  for each row execute function public.dujipangpang_scores_guard();

create index if not exists dujipangpang_scores_created_at_idx
  on public.dujipangpang_scores (created_at desc);

-- 기존 행 확인 후 검증(현재 1건, 통과함)
alter table public.dujipangpang_scores validate constraint dujipangpang_scores_nick_chars_check;
alter table public.dujipangpang_scores validate constraint dujipangpang_scores_score_step_check;
