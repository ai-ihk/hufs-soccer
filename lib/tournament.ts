import exampleInfo from "@/data/example/tournament.json";
import exampleMatches from "@/data/example/matches.json";
import liveInfo from "@/data/live/tournament.json";
import liveMatches from "@/data/live/matches.json";
import teamList from "@/data/teams.json";
import { resolveMatches } from "./resolve";
import type { RawInfo, RawMatch, Team, Tournament } from "./types";

const teams = teamList as Team[];

function build(base: Tournament["base"], info: RawInfo, raw: RawMatch[]): Tournament {
  return {
    base,
    title: `${info.year} ${info.name}`,
    name: info.name,
    host: info.host,
    matchMinutes: info.matchMinutes,
    pretendNow: info.pretendNow ?? null,
    teams,
    matches: resolveMatches(teams, raw),
  };
}

/** 실제 대회 */
export const live = build("", liveInfo, liveMatches as unknown as RawMatch[]);

/** 화면을 미리 보기 위한 가짜 대회. /example 주소에서만 보인다. */
export const example = build(
  "/example",
  exampleInfo,
  exampleMatches as unknown as RawMatch[],
);
