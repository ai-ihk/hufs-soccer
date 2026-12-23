"use client";

import Link from "next/link";
import { useState } from "react";
import { useMyTeam } from "@/lib/my-team";
import { ROUND_LABEL } from "@/lib/resolve";
import type { Match, RoundKey, Side, Tournament } from "@/lib/types";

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
        return side.team ? { kind: "bye", side } : { kind: "empty" };
      });
    });
    const first = cells.find((cell) => cell.kind === "match");
    if (!first) return columns;
    columns.unshift({ round: first.match.round, cells });
  }
}

/** 우리 학과가 지나온 길과, 계속 이기면 지나갈 길 */
function pathOf(matches: Match[], myTeam: string | null) {
  const path = new Set<string>();
  if (!myTeam) return path;
  const played = matches.filter((m) => [m.home, m.away].some((s) => s.team?.id === myTeam));
  played.forEach((m) => path.add(m.id));
  let current = played.find((m) => !m.done);
  while (current) {
    path.add(current.id);
    const id: string = current.id;
    current = matches.find((m) => m.home.from === id || m.away.from === id);
  }
  return path;
}

function BoxName({ side }: { side: Side }) {
  const long = side.team !== null && side.label.length > 9;
  return <span className={long ? "box-name long" : "box-name"}>{side.label}</span>;
}

function BoxLine({ side, match, mine }: { side: Side; match: Match; mine: boolean }) {
  const state = !side.team ? "open" : match.done && !side.won ? "lost" : "";
  return (
    <span className={`box-line ${state} ${mine ? "mine" : ""}`}>
      <BoxName side={side} />
      {side.goals !== null && (
        <span className="box-goals">
          {side.goals}
          {side.pens !== null && <small>({side.pens})</small>}
        </span>
      )}
    </span>
  );
}

export function Bracket({ t }: { t: Tournament }) {
  const myTeam = useMyTeam();
  const columns = buildColumns(t.matches);
  const current = columns.findIndex((column) =>
    column.cells.some((cell) => cell.kind === "match" && !cell.match.done),
  );
  const [picked, setPicked] = useState<number | null>(null);
  const start = picked ?? (current < 0 ? columns.length - 1 : current);
  const path = pathOf(t.matches, myTeam);
  const final = t.matches.find((m) => m.round === "final");
  const champion = final?.done ? (final.home.won ? final.home : final.away) : null;
  const third = t.matches.find((m) => m.round === "third");

  const box = (match: Match) => (
    <Link className="box" href={`${t.base}/match/${match.id}`}>
      <BoxLine side={match.home} match={match} mine={match.home.team?.id === myTeam} />
      <BoxLine side={match.away} match={match} mine={match.away.team?.id === myTeam} />
    </Link>
  );

  return (
    <>
      <div className="navy">
        <div className="wrap strip-wrap">
          <div className="strip strip-even" role="group" aria-label="라운드 고르기">
            {columns.map((column, i) => (
              <button
                key={column.round}
                type="button"
                aria-pressed={i === start}
                onClick={() => setPicked(i)}
              >
                {ROUND_LABEL[column.round]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bracket-wrap">
        <div className="bracket">
          {columns.slice(start).map((column, i, visible) => {
            const last = i === visible.length - 1;
            const pairs: Cell[][] = [];
            for (let k = 0; k < column.cells.length; k += 2) {
              pairs.push(column.cells.slice(k, k + 2));
            }
            return (
              <section className="col" key={column.round}>
                <h2>{ROUND_LABEL[column.round]}</h2>
                <div className="col-body">
                  {pairs.map((pair, p) => {
                    const linked = !last && pair.some((cell) => cell.kind !== "empty");
                    const onPath = (cell: Cell) =>
                      cell.kind === "match"
                        ? path.has(cell.match.id) &&
                          (!cell.match.done ||
                            [cell.match.home, cell.match.away].some(
                              (s) => s.won && s.team?.id === myTeam,
                            ))
                        : cell.kind === "bye" && cell.side.team?.id === myTeam;
                    const pairOn = pair.some(onPath);
                    return (
                      <div
                        key={p}
                        className={`pair ${linked ? "linked" : ""} ${pairOn ? "on" : ""}`}
                      >
                        {pair.map((cell, c) => (
                          <div key={c} className={`cell ${onPath(cell) ? "on" : ""}`}>
                            {cell.kind === "match" && box(cell.match)}
                            {cell.kind === "bye" && (
                              <div className="box bye">
                                <span
                                  className={`box-line ${cell.side.team?.id === myTeam ? "mine" : ""}`}
                                >
                                  <BoxName side={cell.side} />
                                </span>
                                <span className="box-line open">부전승</span>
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

        {champion && (
          <p className="champion">
            <span>우승</span>
            <b>{champion.label}</b>
          </p>
        )}
        {third && (
          <section className="third">
            <h2>{ROUND_LABEL.third}</h2>
            {box(third)}
          </section>
        )}
      </div>
    </>
  );
}
