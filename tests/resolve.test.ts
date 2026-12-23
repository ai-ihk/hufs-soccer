import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { findProblems, resolveMatches } from "../lib/resolve.ts";
import type { RawMatch, Team } from "../lib/types.ts";

const json = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const teams: Team[] = json("../data/teams.json");
const team = (id: string): Team => ({
  id,
  name: id.toUpperCase(),
  short: id.toUpperCase(),
  mark: id,
  tone: "navy",
  goal: "골",
  lang: "ko",
});
const four = ["a", "b", "c", "d"].map(team);

const bracket = (patch: Partial<RawMatch>[] = []): RawMatch[] => {
  const base: RawMatch[] = [
    { id: "sf-1", round: "sf", home: "a", away: "b" },
    { id: "sf-2", round: "sf", home: "c", away: "d" },
    { id: "third", round: "third", home: "loser:sf-1", away: "loser:sf-2" },
    { id: "final", round: "final", home: "winner:sf-1", away: "winner:sf-2" },
  ];
  return base.map((match, i) => ({ ...match, ...patch[i] }));
};

test("실제 데이터와 예시 데이터에 잘못 적힌 곳이 없다", () => {
  for (const name of ["live", "example"]) {
    assert.deepEqual(findProblems(teams, json(`../data/${name}/matches.json`)), []);
    resolveMatches(teams, json(`../data/${name}/matches.json`));
  }
});

test("모든 학과에 짧은 이름과 마크가 있다", () => {
  for (const { id, short, flags, mark, tone } of teams) {
    assert.ok(short, id);
    if (!flags) assert.ok(mark && tone, id);
    for (const code of flags ?? []) {
      assert.ok(existsSync(new URL(`../public/flags/${code}.webp`, import.meta.url)), code);
    }
  }
});

test("이긴 팀은 결승으로, 진 팀은 3·4위전으로 올라간다", () => {
  const [, , third, final] = resolveMatches(four, bracket([{ score: [2, 1] }, { score: [0, 3] }]));
  assert.deepEqual([final.home.label, final.away.label], ["A", "D"]);
  assert.deepEqual([third.home.label, third.away.label], ["B", "C"]);
});

test("비기면 승부차기로 승자를 정한다", () => {
  const [semi, , , final] = resolveMatches(four, bracket([{ score: [1, 1], pens: [3, 4] }]));
  assert.equal(semi.away.won, true);
  assert.equal(semi.home.won, false);
  assert.equal(final.home.label, "B");
  assert.equal(final.away.label, "4강 2경기 승자");
});

test("몰수승은 점수 없이 winner만 적어도 된다", () => {
  const [semi, , , final] = resolveMatches(four, bracket([{ winner: "home", note: "몰수승" }]));
  assert.equal(semi.done, true);
  assert.equal(semi.home.goals, null);
  assert.equal(final.home.label, "A");
});

test("결과가 없으면 끝난 경기가 아니다", () => {
  const [semi, , , final] = resolveMatches(four, bracket());
  assert.equal(semi.done, false);
  assert.equal(final.title, "결승");
  assert.equal(final.home.label, "4강 1경기 승자");
});

test("잘못 적으면 어디가 틀렸는지 알려 준다", () => {
  const cases: [Partial<RawMatch>[], RegExp][] = [
    [[{ score: [1, 1] }], /승부차기/],
    [[{ score: [2, 1], pens: [4, 3] }], /비기지 않았는데/],
    [[{ score: [1, 1], pens: [4, 4] }], /승부차기 점수가 같아서/],
    [[{ score: [-1, 0] }], /0 이상의 숫자/],
    [[{ home: "z" }], /"z"라는 학과가 없어요/],
    [[{}, { home: "a" }], /"a"가 sf-1에도/],
    [[{ date: "2027-02-30" }], /날짜/],
    [[{ time: "25:00" }], /시간/],
    [[{ home: "winner:final" }], /앞 라운드 경기가 아니에요/],
    [[{}, {}, {}, { away: "winner:sf-1" }], /에도 쓰였어요/],
    [[{}, {}, {}, { score: [1, 0] }], /두 팀이 정해지기 전/],
  ];
  for (const [patch, message] of cases) {
    assert.throws(() => resolveMatches(four, bracket(patch)), message);
  }
});
