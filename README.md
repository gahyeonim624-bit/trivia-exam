# 상식 모의고사

한국사 · 사자성어·속담 · 세계 지리 · 예술·문학 · 스포츠 · 랜덤(전 과목) 중 하나를 골라 푸는 주관식 상식 퀴즈.
세 번 틀리면 시험 종료, 초성 힌트 7번(첫 글자 힌트는 무료), 쉬운 문제부터 점점 어렵게. 랭킹은 카테고리별.

- React 19 + Vite + TypeScript, 테스트는 Vitest (`npm test`)
- 랭킹: Supabase (수도 퀴즈와 같은 프로젝트, `trivia_` 표)
- 배포: Vercel (main 브랜치에 push 하면 자동 배포)

## 처음 설정

1. Supabase → **SQL Editor** → `supabase/schema.sql` 붙여넣고 **Run**
2. `.env.local` 에 Supabase 주소와 publishable 키 (`.env.example` 참고)
3. Vercel 에서 이 저장소를 Import, 환경변수 `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` 입력 후 Deploy

## 문제 고치기

문제는 `src/data/<과목>.ts` 에 있어요. `answers` 의 첫 번째가 대표 정답(초성 힌트·정답 공개에 사용)이고,
나머지는 함께 인정하는 표기예요. 고친 뒤 `npm test` 로 형식(과목당 80문제, 등급당 20문제 등)을 확인하세요.

닉네임 주인은 브라우저마다 만든 비밀 토큰으로 확인해요. 브라우저 저장소를 지우면 같은 닉네임을 다시 쓸 수 없어요.
