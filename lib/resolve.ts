import type { Match, RawMatch, RoundKey, Side, Team } from "./types";

export const ROUND_LABEL: Record<RoundKey, string> = {
  r64: "64강",
  r32: "32강",
  r16: "16강",
  qf: "8강",
  sf: "4강",
  third: "3·4위전",
  final: "결승",
};

/** 앞 라운드부터 순서대로 */
export const ROUND_ORDER: RoundKey[] = ["r64", "r32", "r16", "qf", "sf", "third", "final"];

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

function isRealDate(value: string) {
  if (!DATE.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
}

function isScore(value: unknown): value is [number, number] {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    value.every((n) => Number.isInteger(n) && n >= 0)
  );
}

function parseRef(slot: string | null) {
  const found = slot?.match(/^(winner|loser):(.+)$/);
  return found ? { kind: found[1] as "winner" | "loser", id: found[2] } : null;
}

/** 잘못 적힌 곳을 모두 찾아 알려 준다. 문제가 있으면 배포가 멈춘다. */
export function findProblems(teams: Team[], raw: RawMatch[]): string[] {
  const problems: string[] = [];
  const teamIds = new Set<string>();
  for (const team of teams) {
    if (teamIds.has(team.id)) problems.push(`학과 id "${team.id}"가 두 번 있어요.`);
    teamIds.add(team.id);
    if (!team.name || !team.goal || !team.lang) {
      problems.push(`학과 "${team.id}"에 name, goal, lang 중 빠진 것이 있어요.`);
    }
  }

  const matches = new Map<string, RawMatch>();
  for (const match of raw) {
    if (matches.has(match.id)) problems.push(`경기 id "${match.id}"가 두 번 있어요.`);
    matches.set(match.id, match);
  }

  const seated = new Map<string, string>();
  const usedRefs = new Map<string, string>();

  for (const match of raw) {
    const at = `경기 "${match.id}"`;
    const order = ROUND_ORDER.indexOf(match.round);
    if (order < 0) problems.push(`${at}: round "${match.round}"는 쓸 수 없는 값이에요.`);
    if (match.date && !isRealDate(match.date)) {
      problems.push(`${at}: 날짜 "${match.date}"를 2027-04-05처럼 적어 주세요.`);
    }
    if (match.time && !TIME.test(match.time)) {
      problems.push(`${at}: 시간 "${match.time}"을 18:00처럼 적어 주세요.`);
    }

    for (const slot of [match.home, match.away]) {
      if (slot === null) continue;
      const ref = parseRef(slot);
      if (!ref) {
        if (!teamIds.has(slot)) problems.push(`${at}: "${slot}"라는 학과가 없어요.`);
        else if (seated.has(slot)) {
          problems.push(`${at}: "${slot}"가 ${seated.get(slot)}에도 들어 있어요.`);
        } else seated.set(slot, match.id);
        continue;
      }
      const source = matches.get(ref.id);
      if (!source) problems.push(`${at}: 앞 경기 "${ref.id}"가 없어요.`);
      else if (ROUND_ORDER.indexOf(source.round) >= order) {
        problems.push(`${at}: "${ref.id}"는 앞 라운드 경기가 아니에요.`);
      }
      if (usedRefs.has(slot)) {
        problems.push(`${at}: "${slot}"가 ${usedRefs.get(slot)}에도 쓰였어요.`);
      }
      usedRefs.set(slot, match.id);
    }

    if (match.score != null && !isScore(match.score)) {
      problems.push(`${at}: 점수는 [2, 1]처럼 0 이상의 숫자 두 개로 적어 주세요.`);
    }
    if (match.pens != null && !isScore(match.pens)) {
      problems.push(`${at}: 승부차기 점수는 [4, 3]처럼 적어 주세요.`);
    }
    if (isScore(match.score) && !match.winner) {
      const level = match.score[0] === match.score[1];
      if (level && !match.pens) {
        problems.push(`${at}: 비겼으면 승부차기 점수(pens)도 적어 주세요.`);
      }
      if (!level && match.pens) {
        problems.push(`${at}: 비기지 않았는데 승부차기 점수가 있어요.`);
      }
    }
    if (isScore(match.pens) && match.pens[0] === match.pens[1]) {
      problems.push(`${at}: 승부차기 점수가 같아서 승자를 알 수 없어요.`);
    }
    if (match.pens && !match.score) {
      problems.push(`${at}: 승부차기 점수만 있고 경기 점수가 없어요.`);
    }
  }
  return problems;
}

function winnerOf(match: RawMatch): "home" | "away" | null {
  if (match.winner) return match.winner;
  if (!match.score) return null;
  const [home, away] = match.score[0] === match.score[1] ? match.pens! : match.score;
  return home > away ? "home" : "away";
}

/** 사람이 적은 데이터를 화면에서 쓸 모양으로 바꾼다. 이긴 팀은 다음 경기로 자동으로 올라간다. */
export function resolveMatches(teams: Team[], raw: RawMatch[]): Match[] {
  const problems = findProblems(teams, raw);
  if (problems.length > 0) {
    throw new Error(`대회 데이터에 고칠 곳이 있어요.\n- ${problems.join("\n- ")}`);
  }

  const teamById = new Map(teams.map((team) => [team.id, team]));
  const resolved = new Map<string, Match>();
  const counts = new Map<RoundKey, number>();
  const numbers = new Map<string, number>();
  for (const match of raw) {
    const next = (counts.get(match.round) ?? 0) + 1;
    counts.set(match.round, next);
    numbers.set(match.id, next);
  }

  const titleOf = (match: RawMatch) =>
    counts.get(match.round) === 1
      ? ROUND_LABEL[match.round]
      : `${ROUND_LABEL[match.round]} ${numbers.get(match.id)}경기`;

  const seat = (slot: string | null, source: RawMatch, side: "home" | "away"): Side => {
    const index = side === "home" ? 0 : 1;
    const base = {
      goals: source.score?.[index] ?? null,
      pens: source.pens?.[index] ?? null,
      won: winnerOf(source) === side,
    };
    const ref = parseRef(slot);
    if (!ref) {
      const team = slot ? teamById.get(slot)! : null;
      return { ...base, team, label: team?.name ?? "미정", from: null };
    }
    const before = resolved.get(ref.id)!;
    const winner = before.home.won ? before.home : before.away.won ? before.away : null;
    const loser = before.home.won ? before.away : before.away.won ? before.home : null;
    const team = (ref.kind === "winner" ? winner : loser)?.team ?? null;
    const waiting = `${before.title} ${ref.kind === "winner" ? "승자" : "패자"}`;
    return { ...base, team, label: team?.name ?? waiting, from: ref.id };
  };

  const inOrder = [...raw].sort(
    (a, b) => ROUND_ORDER.indexOf(a.round) - ROUND_ORDER.indexOf(b.round),
  );
  for (const match of inOrder) {
    const home = seat(match.home, match, "home");
    const away = seat(match.away, match, "away");
    if (winnerOf(match) && (!home.team || !away.team)) {
      throw new Error(`경기 "${match.id}": 두 팀이 정해지기 전에 결과가 적혀 있어요.`);
    }
    resolved.set(match.id, {
      id: match.id,
      round: match.round,
      number: numbers.get(match.id)!,
      title: titleOf(match),
      date: match.date ?? null,
      time: match.time ?? null,
      venue: match.venue ?? null,
      home,
      away,
      done: winnerOf(match) !== null,
      postponed: match.postponed ?? false,
      note: match.note ?? null,
    });
  }
  return raw.map((match) => resolved.get(match.id)!);
}
