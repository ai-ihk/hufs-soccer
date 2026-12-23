"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useFollowing } from "@/lib/following";
import { ROUND_LABEL } from "@/lib/resolve";
import { has, sideOf } from "@/lib/team";
import type { Match, RoundKey, Side, Tournament } from "@/lib/types";
import { Card } from "./Card";
import { Crest } from "./Crest";

type Cell =
  | { kind: "match"; match: Match }
  | { kind: "bye"; side: Side }
  | { kind: "empty" };
type Column = { round: RoundKey; cells: Cell[] };

/** 결승에서 거꾸로 따라가며 라운드별 칸을 만든다. 앞 경기 없이 올라온 팀은 부전승 칸이 된다. */
function buildColumns(matches: Match[]): Column[] {
  const byId = new Map(matches.map((m) => [m.id, m]));
  const final = matches.find((m) => m.round === "final");
  if (!final) return [];
  const columns: Column[] = [{ round: "final", cells: [{ kind: "match", match: final }] }];
  for (;;) {
    const cells = columns[0].cells.flatMap((cell): Cell[] => {
      if (cell.kind !== "match") return [{ kind: "empty" }, { kind: "empty" }];
      return [cell.match.home, cell.match.away].map((side): Cell => {
        if (side.from) return { kind: "match", match: byId.get(side.from)! };
        if (!side.team) return { kind: "empty" };
        return { kind: "bye", side: { ...side, goals: null, pens: null } };
      });
    });
    const first = cells.find((cell) => cell.kind === "match");
    if (!first) return columns;
    columns.unshift({ round: first.match.round, cells });
  }
}

function Line({ side, match }: { side: Side; match?: Match }) {
  const state = !side.team ? "open" : match?.done && !side.won ? "lost" : "";
  return (
    <span className={`tie-line ${state}`}>
      <Crest team={side.team} size={20} />
      <span className="tie-name">{side.team?.short ?? side.label}</span>
      {side.goals !== null && (
        <b>
          {side.goals}
          {side.pens !== null && <small>({side.pens})</small>}
        </b>
      )}
    </span>
  );
}

export function Bracket({
  t,
  round,
  focus,
}: {
  t: Tournament;
  /** 처음 펼칠 라운드. 없으면 지금 진행 중인 라운드 */
  round?: RoundKey;
  /** 테두리로 표시할 경기 */
  focus?: string;
}) {
  const following = useFollowing();
  const columns = buildColumns(t.matches);
  const [picked, setPicked] = useState<RoundKey | undefined>(round);

  // 경기 목록의 라운드 제목을 누르고 들어오면 그 라운드부터 보여 준다. (/bracket#r16)
  useEffect(() => {
    if (round) return;
    const wanted = window.location.hash.slice(1) as RoundKey;
    if (wanted in ROUND_LABEL) setPicked(wanted);
  }, [round]);

  const current = columns.findIndex((column) =>
    column.cells.some((cell) => cell.kind === "match" && !cell.match.done),
  );
  const chosen = columns.findIndex((column) => column.round === picked);
  const start = chosen >= 0 ? chosen : current >= 0 ? current : columns.length - 1;

  const final = t.matches.find((m) => m.round === "final");
  const champion = final?.done ? (final.home.won ? final.home : final.away) : null;
  const third = t.matches.find((m) => m.round === "third");

  const tie = (match: Match) => (
    <Link
      className={match.id === focus ? "tie focus" : "tie"}
      href={`${t.base}/match/${match.id}`}
      aria-current={match.id === focus ? "true" : undefined}
    >
      <Line side={match.home} match={match} />
      <Line side={match.away} match={match} />
    </Link>
  );

  /** 팔로우한 팀이 이 칸을 지나 다음 라운드로 갔거나, 아직 갈 수 있는지 */
  const lit = (cell: Cell) => {
    if (cell.kind === "bye") return following.includes(cell.side.team!.id);
    if (cell.kind === "empty") return false;
    return following.some(
      (id) => has(cell.match, id) && (!cell.match.done || sideOf(cell.match, id).won),
    );
  };

  return (
    <>
      <div className={focus ? "tabs-bar inner" : "tabs-bar"}>
        <div className="tabs even" role="group" aria-label="라운드">
          {columns.map((column, i) => (
            <button
              key={column.round}
              type="button"
              aria-pressed={i === start}
              onClick={() => setPicked(column.round)}
            >
              {ROUND_LABEL[column.round]}
            </button>
          ))}
        </div>
      </div>

      <div className="bracket">
        {columns.slice(start).map((column, i, visible) => {
          const last = i === visible.length - 1;
          const pairs: Cell[][] = [];
          for (let k = 0; k < column.cells.length; k += 2) pairs.push(column.cells.slice(k, k + 2));
          return (
            <section className="col" key={column.round}>
              <h2>{ROUND_LABEL[column.round]}</h2>
              <div className="col-body">
                {pairs.map((pair, p) => {
                  const linked = !last && pair.some((cell) => cell.kind !== "empty");
                  return (
                    <div
                      key={p}
                      className={`pair ${linked ? "linked" : ""} ${pair.some(lit) ? "lit" : ""}`}
                    >
                      {pair.map((cell, c) => (
                        <div key={c} className={lit(cell) ? "cell lit" : "cell"}>
                          {cell.kind === "match" && tie(cell.match)}
                          {cell.kind === "bye" && (
                            <div className="tie bye">
                              <Line side={cell.side} />
                              <span className="tie-line open">부전승</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {(champion || third) && (
        <div className="stack">
          {champion?.team && (
            <Card title="우승">
              <p className="champion">
                <Crest team={champion.team} size={56} />
                {champion.team.name}
              </p>
            </Card>
          )}
          {third && <Card title={ROUND_LABEL.third}>{tie(third)}</Card>}
        </div>
      )}
    </>
  );
}
