import Link from "next/link";
import type { Phase } from "@/lib/time";
import type { Match, Side } from "@/lib/types";
import { Crest } from "./Crest";
import { SideName } from "./SideName";

const STATE: Record<Phase, string> = {
  done: "종료",
  live: "LIVE",
  waiting: "대기",
  upcoming: "",
  postponed: "연기",
};

function nameClass(side: Side, match: Match) {
  if (!side.team) return "name open";
  return match.done && !side.won ? "name lost" : "name";
}

/** 경기 한 줄: 상태, 홈 팀, 점수나 시간, 원정 팀 */
export function MatchRow({ match, phase, base }: { match: Match; phase: Phase; base: string }) {
  const { home, away } = match;
  const scored = home.goals !== null && away.goals !== null;
  return (
    <li>
      <Link className="match" href={`${base}/match/${match.id}`}>
        <span className={`state ${phase}`}>{STATE[phase]}</span>
        <span className={`${nameClass(home, match)} home`}>
          <SideName side={home} />
        </span>
        <Crest team={home.team} />
        <span className="mid">
          {scored ? (
            <b>
              {home.goals} - {away.goals}
            </b>
          ) : (
            <span className={match.time ? "time" : "undecided"}>
              {match.done ? (match.note ?? "종료") : (match.time ?? "미정")}
            </span>
          )}
          {home.pens !== null && away.pens !== null && (
            <small>
              승부차기 {home.pens}-{away.pens}
            </small>
          )}
        </span>
        <Crest team={away.team} />
        <span className={nameClass(away, match)}>
          <SideName side={away} />
        </span>
      </Link>
    </li>
  );
}
