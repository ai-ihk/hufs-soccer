import Link from "next/link";
import { byName, statusOf } from "@/lib/team";
import type { Tournament } from "@/lib/types";
import { Crest } from "./Crest";
import { FollowStar } from "./Follow";

/** 참가 학과 전체 */
export function TeamList({ t }: { t: Tournament }) {
  return (
    <ul>
      {[...t.teams].sort(byName).map((team) => (
        <li className="team-row" key={team.id}>
          <Link href={`${t.base}/team/${team.id}`}>
            <Crest team={team} size={32} />
            <span>
              {team.name}
              {t.matches.length > 0 && <small>{statusOf(t, team.id)}</small>}
            </span>
          </Link>
          <FollowStar team={team} />
        </li>
      ))}
    </ul>
  );
}
