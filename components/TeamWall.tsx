"use client";

import type { CSSProperties } from "react";
import { measureGoal, shapeLang } from "@/lib/goal-word";
import { setMyTeam, useMyTeam } from "@/lib/my-team";
import type { Team } from "@/lib/types";
import { Star } from "./icons";

export function TeamWall({ teams }: { teams: Team[] }) {
  const myTeam = useMyTeam();
  const sorted = [...teams].sort((a, b) => a.name.localeCompare(b.name, "ko"));

  return (
    <ul className="wall">
      {sorted.map((team) => {
        const mine = team.id === myTeam;
        return (
          <li key={team.id}>
            <button
              type="button"
              aria-pressed={mine}
              onClick={() => setMyTeam(mine ? null : team.id)}
            >
              <Star filled={mine} />
              <span className="wall-name">{team.name}</span>
              <span
                className="wall-goal"
                lang={shapeLang(team.lang)}
                dir="auto"
                aria-hidden="true"
                style={{ "--word": measureGoal(team.goal).width } as CSSProperties}
              >
                {team.goal}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
