import type { Match } from "@/lib/types";
import type { Phase } from "@/lib/time";

const PHASE_TEXT: Partial<Record<Phase, string>> = {
  live: "진행 중",
  waiting: "결과 입력 전",
  postponed: "연기",
};

export function ScoreCenter({ match, phase }: { match: Match; phase: Phase }) {
  if (phase === "done") {
    const { home, away } = match;
    return (
      <>
        {home.goals !== null && away.goals !== null ? (
          <span className="score">
            <b className={home.won ? "" : "dim"}>{home.goals}</b>
            <span className="visually-hidden"> 대 </span>
            <b className={away.won ? "" : "dim"}>{away.goals}</b>
          </span>
        ) : (
          <span className="center-note">{match.note ?? "종료"}</span>
        )}
        {home.pens !== null && away.pens !== null && (
          <span className="center-note">
            승부차기 {home.pens}:{away.pens}
          </span>
        )}
      </>
    );
  }
  const text = PHASE_TEXT[phase];
  return (
    <>
      <span className={match.time ? "kickoff" : "center-note"}>{match.time ?? "시간 미정"}</span>
      {text && <span className={`center-note ${phase}`}>{text}</span>}
    </>
  );
}
