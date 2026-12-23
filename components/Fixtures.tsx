"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useMyTeam } from "@/lib/my-team";
import { ROUND_LABEL, ROUND_ORDER } from "@/lib/resolve";
import { byKickoff, longDate, phaseOf, shortDate, weekday, type Now } from "@/lib/time";
import type { Match, Tournament } from "@/lib/types";
import { useNow } from "@/lib/use-now";
import { MatchRow } from "./MatchRow";
import { Pitch } from "./Pitch";
import { ScoreCenter } from "./ScoreCenter";

const NO_DATE = "날짜 미정";

/** 처음 보여 줄 날: 오늘, 아니면 아직 안 끝난 경기가 있는 가장 빠른 날, 다 끝났으면 마지막 날 */
function firstDay(matches: Match[], days: string[], now: Now | null) {
  if (now && days.includes(now.date)) return now.date;
  const open = days.find((day) => matches.some((m) => (m.date ?? NO_DATE) === day && !m.done));
  return open ?? days[days.length - 1];
}

function pickFeatured(matches: Match[], myTeam: string | null) {
  const sorted = [...matches].sort(byKickoff);
  const mine = sorted.filter((m) => [m.home, m.away].some((s) => myTeam && s.team?.id === myTeam));
  if (mine.length > 0) {
    const next = mine.find((m) => !m.done);
    return next
      ? { match: next, label: "우리 학과 다음 경기" }
      : { match: mine[mine.length - 1], label: "우리 학과 마지막 경기" };
  }
  const done = sorted.filter((m) => m.done);
  if (done.length > 0) return { match: done[done.length - 1], label: "가장 최근 결과" };
  return { match: sorted[0], label: "첫 경기" };
}

export function Fixtures({ t }: { t: Tournament }) {
  const now = useNow(t.pretendNow);
  const myTeam = useMyTeam();
  const [picked, setPicked] = useState<string | null>(null);
  const strip = useRef<HTMLDivElement>(null);

  const days = [...new Set(t.matches.map((m) => m.date ?? NO_DATE))].sort();
  const day = picked ?? firstDay(t.matches, days, now);
  const shown = t.matches.filter((m) => (m.date ?? NO_DATE) === day).sort(byKickoff);
  const rounds = ROUND_ORDER.filter((round) => shown.some((m) => m.round === round));

  const { match, label } = pickFeatured(t.matches, myTeam);
  const where = [
    match.date ? longDate(match.date) : NO_DATE,
    match.done ? match.time : null,
    match.venue,
  ].filter(Boolean);

  useEffect(() => {
    const box = strip.current;
    const chosen = box?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (!box || !chosen) return;
    box.scrollLeft = chosen.offsetLeft - (box.clientWidth - chosen.offsetWidth) / 2;
  }, [day]);

  return (
    <>
      <div className="navy">
        <section className="wrap feature" aria-label={label}>
          <div className="feature-head">
            <h2>{label}</h2>
            <span>{match.title}</span>
          </div>
          <Link className="feature-link" href={`${t.base}/match/${match.id}`}>
            <Pitch home={match.home} away={match.away} decided={match.done}>
              <ScoreCenter match={match} phase={phaseOf(match, now, t.matchMinutes)} />
            </Pitch>
          </Link>
          <p className="feature-where">{where.join(", ")}</p>
        </section>

        <div className="wrap strip-wrap">
          <div className="strip" ref={strip} role="group" aria-label="날짜 고르기">
            {days.map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={d === day}
                aria-label={d === NO_DATE ? d : longDate(d)}
                onClick={() => setPicked(d)}
              >
                {d === NO_DATE ? (
                  <span className="strip-open">{d}</span>
                ) : (
                  <>
                    <span>{d === now?.date ? "오늘" : weekday(d)}</span>
                    <b>{shortDate(d)}</b>
                  </>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="wrap list-wrap">
        {rounds.map((round) => {
          const group = shown.filter((m) => m.round === round);
          const venues = new Set(group.map((m) => m.venue));
          return (
            <section key={round}>
              <h2 className="group-head">
                {ROUND_LABEL[round]}
                {venues.size === 1 && group[0].venue && <small>{group[0].venue}</small>}
              </h2>
              <ul className="rows">
                {group.map((m) => (
                  <MatchRow
                    key={m.id}
                    match={m}
                    phase={phaseOf(m, now, t.matchMinutes)}
                    base={t.base}
                    myTeam={myTeam}
                  />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
