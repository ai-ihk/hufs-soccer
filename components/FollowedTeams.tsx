"use client";

import Link from "next/link";
import { useFollowing } from "@/lib/following";
import { matchesOf, statusOf } from "@/lib/team";
import type { Tournament } from "@/lib/types";
import { Crest } from "./Crest";
import { FollowStar } from "./Follow";
import { MatchList } from "./MatchList";

/** 팔로우한 학과마다 지금 상태와 다음 경기(없으면 마지막 경기) */
export function FollowedTeams({ t }: { t: Tournament }) {
  const following = useFollowing();
  const teams = t.teams.filter((team) => following.includes(team.id));

  if (teams.length === 0) {
    return (
      <section className="card hint">
        <h2>팔로우한 학과가 없어요</h2>
        <p>아래에서 별을 누르면 그 학과의 경기가 경기 목록 맨 위에 나와요.</p>
      </section>
    );
  }

  return teams.map((team) => {
    const mine = matchesOf(t, team.id);
    const shown = mine.find((m) => !m.done) ?? mine[mine.length - 1];
    return (
      <section className="card" key={team.id}>
        <div className="team-row head">
          <Link href={`${t.base}/team/${team.id}`}>
            <Crest team={team} size={32} />
            <span>
              {team.name}
              <small>{statusOf(t, team.id)}</small>
            </span>
          </Link>
          <FollowStar team={team} />
        </div>
        {shown && <MatchList t={t} matches={[shown]} />}
      </section>
    );
  });
}
