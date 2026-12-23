# 2027 외대월드컵 앱 작업 안내

외대월드컵(한국외대 학과 대항 축구 대회)의 공식 앱. 일정, 결과, 대진표를 보여 준다.
앱 이름은 "2027 외대월드컵"이다. 운영하는 한국외대 축구부의 이름은 맨 아래에 작게만 쓴다.
운영자는 개발자가 아니며, AI에게 말로 부탁해서 내용을 바꾼다. 설명과 커밋 메시지는 한국어로 쓴다.

## 결과나 일정을 바꿀 때

- 고칠 곳은 `data/live/matches.json`뿐이다. 형식은 README의 "경기 넣기"를 따른다.
- 점수(`score`)만 넣으면 이긴 팀이 다음 경기로 자동으로 올라간다. 다음 경기의 `home`, `away`를 직접 바꾸지 않는다.
- 운영자가 말하지 않은 점수, 날짜, 장소는 지어내지 말고 `null`로 두거나 물어본다.
- 올리기 전에 `npm run build`를 돌린다. 테스트가 데이터까지 검사한다.
- `main`에 푸시하면 바로 실제 사이트에 반영된다.

## 지켜야 할 것

- 처음부터 토너먼트로 치르는 대회다. 조별리그와 순위표는 없다.
- 저장소가 공개되어 있다. 선수 이름, 사진, 연락처는 넣지 않는다.
- `data/example`과 `app/example`은 화면을 보여 주기 위한 가짜 대회다. 실제 데이터와 섞지 않는다.
- 색은 `app/globals.css` 맨 위의 HUFS 네 가지 색과 그 밝기만 바꾼 색을 쓴다. 네이비가 중심이다.
- 쓰는 방식은 FotMob 같은 축구 점수 앱을 따른다: 날짜를 옆으로 넘기는 경기 목록, 경기 상세와 탭, 팀 화면, 팔로잉, 대진표. 운영자가 직접 고른 방향이니 다른 구성으로 바꾸지 않는다. 로고, 아이콘, 색, 글꼴은 이 앱의 것을 쓰고 다른 앱의 것을 가져오지 않는다.
- 경기 상세의 점수 아래에는 넣은 골 수만큼 그 학과 언어의 "골"을 적는다. 득점자를 받게 되면 그 자리에 넣는다.
- 새 학과는 `data/teams.json`에 넣는다. 국기가 필요하면 `public/flags`에 정사각형 webp로 추가한다.
- 새 문자(예: 그리스어, 조지아어)를 쓰는 학과가 생기면 `app/fonts/goal`에 그 글자 글꼴을 추가한다.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
