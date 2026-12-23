"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useFollowing } from "@/lib/following";
import { ROUND_LABEL, ROUND_ORDER } from "@/lib/resolve";
import { has } from "@/lib/team";
import { byKickoff, dayLabel, parseNow, phaseOf, type Now } from "@/lib/time";
import type { Match, Tournament } from "@/lib/types";
import { useNow } from "@/lib/use-now";
import { Card } from "./Card";
import { MatchRow } from "./MatchRow";
import { StarIcon } from "./icons";

const NO_DATE = "날짜 미정";
const dayOf = (match: Match) => match.date ?? NO_DATE;

/** 처음 보여 줄 날: 오늘, 아니면 아직 안 끝난 경기가 있는 가장 빠른 날, 다 끝났으면 마지막 날 */
function firstDay(matches: Match[], days: string[], now: Now | null) {
  const today = now ? days.indexOf(now.date) : -1;
  if (today >= 0) return today;
  const open = days.findIndex((day) => matches.some((m) => dayOf(m) === day && !m.done));
  return open >= 0 ? open : days.length - 1;
}

function Day({
  t,
  matches,
  now,
  following,
}: {
  t: Tournament;
  matches: Match[];
  now: Now | null;
  following: string[];
}) {
  const sorted = [...matches].sort(byKickoff);
  const mine = sorted.filter((m) => following.some((id) => has(m, id)));
  const rest = sorted.filter((m) => !mine.includes(m));
  const row = (m: Match) => (
    <MatchRow key={m.id} match={m} phase={phaseOf(m, now, t.matchMinutes)} base={t.base} />
  );

  return (
    <>
      {mine.length > 0 && (
        <Card
          title={
            <>
              <StarIcon on size={18} />
              팔로잉
            </>
          }
        >
          <ul>{mine.map(row)}</ul>
        </Card>
      )}
      {ROUND_ORDER.filter((round) => rest.some((m) => m.round === round)).map((round) => (
        <Card key={round} title={ROUND_LABEL[round]} href={`${t.base}/bracket#${round}`}>
          <ul>{rest.filter((m) => m.round === round).map(row)}</ul>
        </Card>
      ))}
    </>
  );
}

/** 날짜를 옆으로 넘기며 보는 경기 목록 */
export function Matches({ t }: { t: Tournament }) {
  const now = useNow(t.pretendNow);
  const following = useFollowing();
  const days = [...new Set(t.matches.map(dayOf))].sort();
  const [index, setIndex] = useState(() =>
    firstDay(t.matches, days, t.pretendNow ? parseNow(t.pretendNow) : null),
  );
  /** 처음 그릴 때는 고른 날만 그리고, 화면이 준비되면 나머지 날을 옆에 붙인다. */
  const [ready, setReady] = useState(false);
  const pager = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const heading = useRef<number | null>(null);

  const slideTo = (next: number, smooth: boolean) => {
    const box = pager.current;
    if (!box) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollTo({
      left: next * box.clientWidth,
      behavior: smooth && !calm ? "smooth" : "instant",
    });
  };

  const pick = (next: number) => {
    touched.current = true;
    heading.current = next;
    slideTo(next, Math.abs(next - index) === 1);
    setIndex(next);
  };

  useLayoutEffect(() => setReady(true), []);
  useLayoutEffect(() => {
    if (ready) slideTo(index, false);
    // 준비된 순간 한 번만 자리를 맞춘다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  // 지금 날짜를 알게 되면 오늘로 옮긴다. 이미 다른 날을 보고 있으면 그대로 둔다.
  useEffect(() => {
    if (!now || touched.current) return;
    const today = firstDay(t.matches, days, now);
    if (today !== index) {
      heading.current = today;
      slideTo(today, false);
      setIndex(today);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now?.date]);

  // 고른 날의 길이만큼만 화면을 차지하게 한다.
  useEffect(() => {
    const box = pager.current;
    const page = box?.children[ready ? index : 0] as HTMLElement | undefined;
    if (!box || !page) return;
    const fit = () => {
      box.style.height = `${page.offsetHeight}px`;
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(page);
    return () => watch.disconnect();
  }, [index, ready]);

  useEffect(() => {
    const box = strip.current;
    const tab = box?.children[index] as HTMLElement | undefined;
    if (box && tab) box.scrollLeft = tab.offsetLeft - (box.clientWidth - tab.offsetWidth) / 2;
  }, [index]);

  const onScroll = () => {
    const box = pager.current!;
    const seen = Math.round(box.scrollLeft / box.clientWidth);
    if (heading.current !== null) {
      if (Math.abs(box.scrollLeft - heading.current * box.clientWidth) < 2) heading.current = null;
      return;
    }
    if (seen !== index) setIndex(seen);
  };

  return (
    <>
      <div className="tabs-bar">
        <div className="tabs" ref={strip} role="tablist" aria-label="날짜">
          {days.map((day, i) => (
            <button
              key={day}
              type="button"
              role="tab"
              id={`tab-${i}`}
              aria-controls={`day-${i}`}
              aria-selected={i === index}
              onClick={() => pick(i)}
            >
              {day === NO_DATE ? day : dayLabel(day, now)}
            </button>
          ))}
        </div>
      </div>
      <div
        className="pager"
        ref={pager}
        onScroll={ready ? onScroll : undefined}
        onPointerDown={() => {
          touched.current = true;
          heading.current = null;
        }}
      >
        {days.map((day, i) =>
          ready || i === index ? (
            <div
              key={day}
              className="page"
              role="tabpanel"
              id={`day-${i}`}
              aria-labelledby={`tab-${i}`}
              inert={i !== index}
            >
              <Day
                t={t}
                matches={t.matches.filter((m) => dayOf(m) === day)}
                now={now}
                following={following}
              />
            </div>
          ) : null,
        )}
      </div>
    </>
  );
}
