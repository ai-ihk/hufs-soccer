# 2027 외대월드컵

한국외대 학과들이 겨루는 외대월드컵의 경기 일정, 결과, 대진표를 보여 주는 앱이에요. 한국외대 축구부가 운영해요.
`main`에 올리면 Vercel이 자동으로 배포해요.

사이트 주소: https://hufs-soccer.vercel.app

## 화면

| 주소 | 내용 |
| --- | --- |
| `/` | 날짜별 경기 일정과 결과 |
| `/bracket` | 대진표 |
| `/following` | 팔로우한 학과와 모든 학과. 별을 누르면 그 학과 경기가 목록 맨 위에 나와요 |
| `/match/경기id` | 경기 하나: 점수, 날짜, 장소, 두 팀이 올라온 길 |
| `/team/학과id` | 학과 하나: 다음 경기와 지난 경기 |
| `/example` | 가짜 대진과 점수로 채운 예시 화면. 검색에는 나오지 않아요 |

## 경기 넣기

대회 정보는 `data` 폴더에만 있어요. 화면 코드는 건드리지 않아도 돼요.

- `data/teams.json`: 참가 학과. `short`는 좁은 곳에 쓰는 짧은 이름, `flags`는 마크에 쓸 국기, `mark`와 `tone`은 국기가 없는 과의 마크 글자와 색, `goal`은 그 학과 언어로 쓴 "골"
- `data/live/tournament.json`: 대회 이름, 연도, 경기 시간(분)
- `data/live/matches.json`: 실제 경기. 지금은 추첨 전이라 비어 있어요

경기 한 줄은 이렇게 적어요.

```json
{"id": "r32-1", "round": "r32", "date": "2027-04-05", "time": "18:00", "venue": "대운동장", "home": "german", "away": "spanish", "score": [2, 1]}
```

- `round`: `r64` `r32` `r16` `qf`(8강) `sf`(4강) `third`(3·4위전) `final`(결승)
- `home`, `away`: 학과 id. 앞 경기 승자는 `"winner:r32-1"`, 패자는 `"loser:sf-1"`
- 아직 모르는 값(날짜, 시간, 장소, 상대, 점수)은 `null`
- 비겨서 승부차기를 했으면 `"score": [1, 1], "pens": [4, 3]`
- 몰수승이나 기권승은 `"winner": "home", "note": "몰수승"`

이긴 팀은 다음 경기로 자동으로 올라가요. 잘못 적으면 배포가 멈추고 어디가 틀렸는지 알려 줘요.

## 내 컴퓨터에서 실행하기

```bash
npm install
npm run dev
```

## 글꼴과 국기

글꼴은 Wanted Sans, Sofia Sans Extra Condensed, Noto Sans(모두 SIL Open Font License), 국기는 flag-icons(MIT License)를 써요.
