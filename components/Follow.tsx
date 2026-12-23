"use client";

import { toggleFollow, useFollowing } from "@/lib/following";
import type { Team } from "@/lib/types";
import { StarIcon } from "./icons";

/** 목록에 붙는 별표 */
export function FollowStar({ team }: { team: Team }) {
  const on = useFollowing().includes(team.id);
  return (
    <button
      type="button"
      className={on ? "star on" : "star"}
      aria-pressed={on}
      aria-label={`${team.name} 팔로우`}
      onClick={() => toggleFollow(team.id)}
    >
      <StarIcon on={on} />
    </button>
  );
}

/** 팀 화면 위쪽의 팔로우 버튼 */
export function FollowButton({ team }: { team: Team }) {
  const on = useFollowing().includes(team.id);
  return (
    <button
      type="button"
      className={on ? "follow on" : "follow"}
      aria-pressed={on}
      onClick={() => toggleFollow(team.id)}
    >
      <StarIcon on={on} size={18} />
      {on ? "팔로잉" : "팔로우"}
    </button>
  );
}
