import Link from "next/link";
import type { Match, Side } from "@/lib/types";
import type { Phase } from "@/lib/time";
import { ScoreCenter } from "./ScoreCenter";
import { Star } from "./icons";
import { TeamName } from "./TeamName";

function Name({ side, decided, mine }: { side: Side; decided: boolean; mine: boolean }) {
  const state = !side.team ? "open" : decided && !side.won ? "lost" : "";
  return (
    <span className={`row-name ${state}`}>
      {mine && <Star filled className="mine-star" />}
      <TeamName side={side} />
    </span>
  );
}

export function MatchRow({
  match,
  phase,
  base,
  myTeam,
}: {
  match: Match;
  phase: Phase;
  base: string;
  myTeam: string | null;
}) {
  const isMine = (side: Side) => myTeam !== null && side.team?.id === myTeam;
  return (
    <li>
      <Link className="row" href={`${base}/match/${match.id}`}>
        <Name side={match.home} decided={match.done} mine={isMine(match.home)} />
        <span className="row-center">
          <ScoreCenter match={match} phase={phase} />
        </span>
        <Name side={match.away} decided={match.done} mine={isMine(match.away)} />
      </Link>
    </li>
  );
}
