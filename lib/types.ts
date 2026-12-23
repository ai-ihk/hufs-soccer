export type RoundKey = "r64" | "r32" | "r16" | "qf" | "sf" | "third" | "final";

export type Tone = "navy" | "gold" | "gray" | "silver";

export type Team = {
  id: string;
  name: string;
  /** 경기 목록처럼 좁은 곳에 쓰는 짧은 이름 */
  short: string;
  /** 동그란 마크에 쓸 국기 (public/flags). 두 나라 말을 배우는 과는 두 개 */
  flags?: string[];
  /** 국기가 없는 과의 마크에 쓸 글자와 색 */
  mark?: string;
  tone?: Tone;
  /** 그 학과 언어로 쓴 '골'. 언어 학과가 아니면 "골" */
  goal: string;
  /** goal 단어의 언어 코드 (예: de, fr, ko) */
  lang: string;
};

/** data/*.json 에 사람이 적는 경기 한 줄 */
export type RawMatch = {
  id: string;
  round: RoundKey;
  date?: string | null;
  time?: string | null;
  venue?: string | null;
  /** 팀 id, "winner:경기id", "loser:경기id", 아직 모르면 null */
  home: string | null;
  away: string | null;
  score?: [number, number] | null;
  /** 승부차기 점수 */
  pens?: [number, number] | null;
  /** 몰수승, 기권승처럼 점수로 승자를 알 수 없을 때만 적는다 */
  winner?: "home" | "away";
  note?: string | null;
  postponed?: boolean;
};

export type RawInfo = {
  name: string;
  year: number;
  host: string;
  matchMinutes: number;
  /** 예시 화면에서만 쓰는 가짜 현재 시각 (예: "2027-04-05T18:10") */
  pretendNow?: string | null;
};

export type Side = {
  team: Team | null;
  /** 화면에 보일 이름. 팀이 정해지기 전에는 "32강 3경기 승자" */
  label: string;
  goals: number | null;
  pens: number | null;
  won: boolean;
  /** 이 자리로 올라오는 앞 경기의 id */
  from: string | null;
};

export type Match = {
  id: string;
  round: RoundKey;
  number: number;
  title: string;
  date: string | null;
  time: string | null;
  venue: string | null;
  home: Side;
  away: Side;
  done: boolean;
  postponed: boolean;
  note: string | null;
};

export type Tournament = {
  /** 링크 앞에 붙는 주소. 예시 화면은 "/example" */
  base: "" | "/example";
  /** 앱 이름으로도 쓰는 대회 이름. "2027 외대월드컵" */
  title: string;
  name: string;
  host: string;
  matchMinutes: number;
  pretendNow: string | null;
  teams: Team[];
  matches: Match[];
};
