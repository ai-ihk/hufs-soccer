import type { Match } from "./types";

/** 한국 시각의 날짜와, 그날 0시부터 지난 분 */
export type Now = { date: string; minutes: number };

const kst = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function kstNow(at: Date = new Date()): Now {
  const parts = Object.fromEntries(kst.formatToParts(at).map((p) => [p.type, p.value]));
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  };
}

const toMinutes = (time: string) => {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
};

export function parseNow(value: string): Now {
  const [date, time] = value.split("T");
  return { date, minutes: toMinutes(time) };
}

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export function weekday(date: string) {
  return WEEKDAYS[new Date(`${date}T00:00:00Z`).getUTCDay()];
}

/** 4월 5일 (월) */
export function longDate(date: string) {
  const [, month, day] = date.split("-").map(Number);
  return `${month}월 ${day}일 (${weekday(date)})`;
}

const dayNumber = (date: string) => Date.parse(`${date}T00:00:00Z`) / 86_400_000;

/** 어제, 오늘, 내일. 그 밖에는 4월 7일 (수) */
export function dayLabel(date: string, now: Now | null) {
  const away = now ? dayNumber(date) - dayNumber(now.date) : NaN;
  if (away === 0) return "오늘";
  if (away === -1) return "어제";
  if (away === 1) return "내일";
  return longDate(date);
}

export type Phase = "done" | "live" | "waiting" | "upcoming" | "postponed";

export function phaseOf(match: Match, now: Now | null, matchMinutes: number): Phase {
  if (match.done) return "done";
  if (match.postponed) return "postponed";
  if (!now || !match.date) return "upcoming";
  if (match.date < now.date) return "waiting";
  if (match.date > now.date || !match.time) return "upcoming";
  const kickoff = toMinutes(match.time);
  if (now.minutes < kickoff) return "upcoming";
  return now.minutes < kickoff + matchMinutes ? "live" : "waiting";
}

/** 날짜, 시간 순서. 아직 안 정해진 경기는 뒤로 간다. */
export function byKickoff(a: Match, b: Match) {
  const key = (m: Match) => `${m.date ?? "9999"} ${m.time ?? "99:99"}`;
  return key(a).localeCompare(key(b));
}
