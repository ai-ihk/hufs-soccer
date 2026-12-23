import type { CSSProperties, ReactNode } from "react";
import { measureGoal, shapeLang } from "@/lib/goal-word";
import type { Side } from "@/lib/types";
import { TeamName } from "./TeamName";

function Tally({ side }: { side: Side }) {
  if (!side.team || !side.goals) return null;
  const { width, lineHeight } = measureGoal(side.team.goal);
  const style = {
    "--n": side.goals,
    "--word": width,
    "--lh": lineHeight,
  } as CSSProperties;

  return (
    <ul className="tally" style={style} aria-hidden="true">
      {Array.from({ length: side.goals }, (_, i) => (
        <li key={i} lang={shapeLang(side.team!.lang)} dir="auto">
          {side.team!.goal}
        </li>
      ))}
    </ul>
  );
}

function Half({ side, decided }: { side: Side; decided: boolean }) {
  const state = side.won ? "won" : decided ? "lost" : side.team ? "" : "open";
  return (
    <div className={`half ${state}`}>
      <p className="half-name">
        <TeamName side={side} />
      </p>
      <Tally side={side} />
    </div>
  );
}

/** 위에서 내려다본 운동장. 왼쪽과 오른쪽이 두 팀의 진영이고, 넣은 골이 그 학과의 말로 쌓인다. */
export function Pitch({
  home,
  away,
  decided,
  children,
  large = false,
}: {
  home: Side;
  away: Side;
  decided: boolean;
  children: ReactNode;
  large?: boolean;
}) {
  return (
    <div className={large ? "pitch pitch-large" : "pitch"}>
      <div className="pitch-lines" aria-hidden="true">
        <i className="line-half" />
        <i className="line-box line-box-home" />
        <i className="line-box line-box-away" />
      </div>
      <Half side={home} decided={decided} />
      <div className="circle">{children}</div>
      <Half side={away} decided={decided} />
    </div>
  );
}
