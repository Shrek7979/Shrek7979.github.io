-- 이 PR이 배포된 뒤 실행: 직접 INSERT를 막고 dujipangpang_submit 함수로만 기록을 받는다.
revoke insert on public.dujipangpang_scores from anon, authenticated;
revoke insert (level, diff, nick, score) on public.dujipangpang_scores from anon, authenticated;
drop policy if exists "dujipangpang insert" on public.dujipangpang_scores;
