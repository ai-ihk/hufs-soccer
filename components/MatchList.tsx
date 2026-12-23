"use client";

import { phaseOf } from "@/lib/time";
import type { Match, Tournament } from "@/lib/types";
import { useNow } from "@/lib/use-now";
import { MatchRow } from "./MatchRow";

export function MatchList({ t, matches }: { t: Tournament; matches: Match[] }) {
  const now = useNow(t.pretendNow);
  return (
    <ul>
      {matches.map((m) => (
        <MatchRow key={m.id} match={m} phase={phaseOf(m, now, t.matchMinutes)} base={t.base} />
      ))}
    </ul>
  );
}
