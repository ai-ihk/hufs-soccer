"use client";

import { phaseOf } from "@/lib/time";
import type { Match, Tournament } from "@/lib/types";
import { useNow } from "@/lib/use-now";
import { Pitch } from "./Pitch";
import { ScoreCenter } from "./ScoreCenter";

export function MatchPitch({
  match,
  clock,
}: {
  match: Match;
  clock: Pick<Tournament, "pretendNow" | "matchMinutes">;
}) {
  const now = useNow(clock.pretendNow);
  return (
    <Pitch home={match.home} away={match.away} decided={match.done} large>
      <ScoreCenter match={match} phase={phaseOf(match, now, clock.matchMinutes)} />
    </Pitch>
  );
}
