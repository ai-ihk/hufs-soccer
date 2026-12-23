import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { longDate, phaseOf } from "@/lib/time";
import type { Tournament } from "@/lib/types";
import { Bracket } from "./Bracket";
import { Fixtures } from "./Fixtures";
import { BackIcon } from "./icons";
import { MatchPitch } from "./MatchPitch";
import { MatchRow } from "./MatchRow";
import { TeamWall } from "./TeamWall";

function Masthead({ t, page }: { t: Tournament; page?: string }) {
  return (
    <header className="navy">
      <div className={page ? "wrap masthead" : "wrap masthead masthead-home"}>
        {page && <p>{t.title}</p>}
        <h1>{page ?? t.title}</h1>
      </div>
    </header>
  );
}

function Waiting({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="navy">
      <div className="wrap waiting">
        <h2>{title}</h2>
        <p>{children}</p>
        {action}
      </div>
    </div>
  );
}

export function HomeScreen({ t }: { t: Tournament }) {
  return (
    <>
      <Masthead t={t} />
      <main>
        {t.matches.length > 0 ? (
          <Fixtures t={t} />
        ) : (
          <>
            <Waiting title="아직 대진 추첨 전이에요">
              추첨이 끝나고 날짜가 정해지면 경기 일정이 여기에 올라와요.
            </Waiting>
            <section className="wrap list-wrap">
              <h2 className="group-head">
                참가 학과
                <small>{t.teams.length}팀</small>
              </h2>
              <TeamWall teams={t.teams} />
            </section>
          </>
        )}
      </main>
    </>
  );
}

export function BracketScreen({ t }: { t: Tournament }) {
  return (
    <>
      <Masthead t={t} page="대진표" />
      <main>
        {t.matches.length > 0 ? (
          <Bracket t={t} />
        ) : (
          <Waiting
            title="아직 대진 추첨 전이에요"
            action={<Link href={`${t.base}/teams`}>참가 학과 보기</Link>}
          >
            추첨이 끝나면 결승까지 이어지는 대진표가 여기에 열려요.
          </Waiting>
        )}
      </main>
    </>
  );
}

export function TeamsScreen({ t }: { t: Tournament }) {
  return (
    <>
      <Masthead t={t} page="참가 학과" />
      <main>
        <div className="navy">
          <p className="wrap intro">
            우리 학과를 고르면 그 학과 경기를 맨 앞에 보여 드려요. 오른쪽은 각 학과의 말로 쓴
            &lsquo;골&rsquo;이고, 골을 넣을 때마다 경기 화면에 하나씩 쌓여요.
          </p>
        </div>
        <section className="wrap list-wrap" aria-label="학과 목록">
          <TeamWall teams={t.teams} />
        </section>
      </main>
    </>
  );
}

export function MatchScreen({ t, id }: { t: Tournament; id: string }) {
  const match = t.matches.find((m) => m.id === id);
  if (!match) notFound();
  const next = t.matches.find((m) => m.home.from === id || m.away.from === id);
  const facts = [
    ["날짜", match.date ? longDate(match.date) : "미정"],
    ["시간", match.time ?? "미정"],
    ["장소", match.venue ?? "미정"],
    ...(match.note ? [["비고", match.note]] : []),
  ];

  return (
    <>
      <header className="navy">
        <div className="wrap back">
          <Link href={t.base || "/"}>
            <BackIcon />
            경기 목록
          </Link>
        </div>
      </header>
      <main>
        <div className="navy">
          <section className="wrap feature feature-large">
            <h1>{match.title}</h1>
            <MatchPitch
              match={match}
              clock={{ pretendNow: t.pretendNow, matchMinutes: t.matchMinutes }}
            />
          </section>
        </div>
        <div className="wrap list-wrap">
          <dl className="facts">
            {facts.map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          {next && (
            <section>
              <h2 className="group-head">
                이긴 팀의 다음 경기
                <small>{next.title}</small>
              </h2>
              <ul className="rows">
                <MatchRow
                  match={next}
                  phase={phaseOf(next, null, t.matchMinutes)}
                  base={t.base}
                  myTeam={null}
                />
              </ul>
            </section>
          )}
        </div>
      </main>
    </>
  );
}

export function matchTitle(t: Tournament, id: string) {
  const match = t.matches.find((m) => m.id === id);
  if (!match) return undefined;
  const { home, away } = match;
  const middle = home.goals !== null && away.goals !== null ? `${home.goals}:${away.goals}` : "대";
  return `${home.label} ${middle} ${away.label}`;
}
