# 두더지 랭킹 DB 변경 (Supabase ShrekMath_Hub)

1. `01_sessions_rpc.sql`: 판 시작 기록 표와 `dujipangpang_start`, `dujipangpang_submit` 함수. 추가만 하므로 언제 넣어도 됨.
2. `02_revoke_direct_insert.sql`: 이 PR이 배포된 **뒤에** 넣기. 표에 직접 INSERT 하던 길을 막아, 기록은 함수로만 들어오게 함.
