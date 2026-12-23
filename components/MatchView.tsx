"use client";

import Link from "next/link";
import { useState } from "react";
import { ROUND_LABEL, ROUND_ORDER } from "@/lib/resolve";
import { matchesOf, otherSide, shapeLang, sideOf } from "@/lib/team";
import { dayLabel, longDate, phaseOf, type Phase } from "@/lib/time";
import type { Match, Side, Tournament } from "@/lib/types";
import { useNow } from "@/lib/use-now";
import { Bracket } from "./Bracket";
import { Card } from "./Card";
import { Crest } from "./Crest";
import { MatchRow } from "./MatchRow";
import { SideName } from "./SideName";
import { CalendarIcon, NoteIcon, PinIcon } from "./icons";

const STATE: Record<Phase, string> = {
  done: "종료",
  live: "진행 중",
  waiting: "결과 입력 전",
  upcoming: "",
  postponed: "연기",
};

function TeamSpot({ side, base }: { side: Side; base: string }) {
  const inside = (
    <>
      <Crest team={side.team} size={64} />
      <span>
        <SideName side={side} full />
      </span>
    </>
  );
  return side.team ? (
    <Link className="spot" href={`${base}/team/${side.team.id}`}>
      {inside}
    </Link>
  ) : (
    <div className="spot open">{inside}</div>
  );
}

/** 넣은 골 수만큼 그 학과 말로 '골'을 적는다. 득점자를 받게 되면 이 자리에 넣는다. */
function Goals({ side }: { side: Side }) {
  return (
    <ul lang={side.team ? shapeLang(side.team.lang) : undefined}>
      {Array.from({ length: side.goals ?? 0 }, (_, i) => (
        <li key={i} dir="auto">
          {side.team?.goal}
        </li>
      ))}
    </ul>
  );
}

function Road({ t, match }: { t: Tournament; match: Match }) {
  const before = (side: Side) =>
    side.team
      ? matchesOf(t, side.team.id).filter(
          (m) => ROUND_ORDER.indexOf(m.round) < ROUND_ORDER.indexOf(match.round),
        )
      : [];
  const sides = [match.home, match.away].map((side) => ({ side, past: before(side) }));
  if (sides.every(({ past }) => past.length === 0)) return null;

  return (
    <Card title="여기까지 온 길">
      <div className="road">
        {sides.map(({ side, past }, i) => (
          <div key={i}>
            <h3>
              <SideName side={side} />
            </h3>
            {past.length === 0 && <p>{side.team ? "부전승으로 올라옴" : "앞 경기를 기다리는 중"}</p>}
            <ul>
              {past.map((m) => {
                const own = sideOf(m, side.team!.id);
                const other = otherSide(m, side.team!.id);
                return (
                  <li key={m.id}>
                    <Link href={`${t.base}/match/${m.id}`}>
                      <small>{ROUND_LABEL[m.round]}</small>
                      <b>{own.goals === null ? "승" : `${own.goals}-${other.goals}`}</b>
                      <Crest team={other.team} size={20} />
                      <span>{other.team!.short}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function MatchView({ t, id }: { t: Tournament; id: string }) {
  const now = useNow(t.pretendNow);
  const [tab, setTab] = useState<"info" | "bracket">("info");
  const match = t.matches.find((m) => m.id === id)!;
  const { home, away } = match;
  const phase = phaseOf(match, now, t.matchMinutes);
  const next = t.matches.find((m) => m.home.from === id || m.away.from === id);
  const scored = home.goals !== null && away.goals !== null;
  const facts = [
    {
      icon: <CalendarIcon />,
      name: "날짜",
      value: match.date
        ? `${longDate(match.date)}${match.time ? ` ${match.time}` : ", 시간 미정"}`
        : "날짜 미정",
    },
    { icon: <PinIcon />, name: "장소", value: match.venue ?? "장소 미정" },
    ...(match.note ? [{ icon: <NoteIcon />, name: "비고", value: match.note }] : []),
  ];

  return (
    <>
      <div className="hero">
        <div className="versus">
          <TeamSpot side={home} base={t.base} />
          <div className="versus-mid">
            {scored ? (
              <b>
                {home.goals} - {away.goals}
              </b>
            ) : (
              <b className={match.time ? "" : "undecided"}>
                {match.done ? "종료" : (match.time ?? "시간 미정")}
              </b>
            )}
            <span className={phase}>
              {phase === "upcoming"
                ? match.date
                  ? dayLabel(match.date, now)
                  : "날짜 미정"
                : STATE[phase]}
            </span>
            {home.pens !== null && away.pens !== null && (
              <span>
                승부차기 {home.pens} - {away.pens}
              </span>
            )}
          </div>
          <TeamSpot side={away} base={t.base} />
        </div>
        {scored && home.goals! + away.goals! > 0 && (
          <div className="goals" aria-hidden="true">
            <Goals side={home} />
            <i />
            <Goals side={away} />
          </div>
        )}
      </div>

      <div className="tabs-bar">
        <div className="tabs even" role="tablist" aria-label="경기 화면">
          {(
            [
              ["info", "요약"],
              ["bracket", "대진표"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              id={`match-tab-${key}`}
              aria-controls="match-panel"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div id="match-panel" role="tabpanel" aria-labelledby={`match-tab-${tab}`}>
        {tab === "info" ? (
          <div className="stack">
            <Card>
              <dl className="facts">
                {facts.map((fact) => (
                  <div key={fact.name}>
                    <dt>
                      {fact.icon}
                      <span className="visually-hidden">{fact.name}</span>
                    </dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </Card>
            <Road t={t} match={match} />
            {next && (
              <Card title="이긴 팀의 다음 경기" aside={next.title}>
                <ul>
                  <MatchRow
                    match={next}
                    phase={phaseOf(next, now, t.matchMinutes)}
                    base={t.base}
                  />
                </ul>
              </Card>
            )}
          </div>
        ) : (
          <Bracket t={t} round={match.round} focus={match.id} />
        )}
      </div>
    </>
  );
}
