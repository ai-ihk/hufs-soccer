import { ROUND_LABEL, ROUND_ORDER } from "./resolve";
import type { Match, Side, Team, Tournament } from "./types";

export const has = (match: Match, teamId: string) =>
  match.home.team?.id === teamId || match.away.team?.id === teamId;

export const sideOf = (match: Match, teamId: string): Side =>
  match.home.team?.id === teamId ? match.home : match.away;

export const otherSide = (match: Match, teamId: string): Side =>
  match.home.team?.id === teamId ? match.away : match.home;

/** 한 학과의 경기를 라운드 순서로 */
export function matchesOf(t: Tournament, teamId: string) {
  return t.matches
    .filter((m) => has(m, teamId))
    .sort((a, b) => ROUND_ORDER.indexOf(a.round) - ROUND_ORDER.indexOf(b.round));
}

/** "8강 진출", "32강 탈락"처럼 지금 어디까지 갔는지 */
export function statusOf(t: Tournament, teamId: string) {
  const mine = matchesOf(t, teamId);
  const last = mine[mine.length - 1];
  if (!last) return "대진 추첨 전";
  const { won } = sideOf(last, teamId);
  if (last.round === "final" && last.done) return won ? "우승" : "준우승";
  if (last.round === "third" && last.done) return won ? "3위" : "4위";
  if (!last.done) return `${ROUND_LABEL[last.round]} 진출`;
  return won ? `${ROUND_LABEL[last.round]} 승리` : `${ROUND_LABEL[last.round]} 탈락`;
}

export function byName(a: Team, b: Team) {
  return a.name.localeCompare(b.name, "ko");
}

/** 점수 글꼴의 키릴 문자는 기본이 불가리아식 모양이라, 몽골어도 러시아어처럼 그리게 한다. */
export function shapeLang(lang: string) {
  return lang === "mn" ? "ru" : lang;
}
