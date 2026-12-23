import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { matchesOf, statusOf } from "@/lib/team";
import type { Tournament } from "@/lib/types";
import { BackLink } from "./BackLink";
import { Bracket } from "./Bracket";
import { Card } from "./Card";
import { Crest } from "./Crest";
import { FollowButton } from "./Follow";
import { FollowedTeams } from "./FollowedTeams";
import { Matches } from "./Matches";
import { MatchList } from "./MatchList";
import { MatchView } from "./MatchView";
import { TeamList } from "./TeamList";

function Bar({ title, back, action }: { title: string; back?: string; action?: ReactNode }) {
  return (
    <header className="bar">
      <div className="bar-in">
        {back && <BackLink home={back} />}
        <h1 className={back ? "small" : undefined}>{title}</h1>
        {action}
      </div>
    </header>
  );
}

function BeforeDraw({ children }: { children: ReactNode }) {
  return (
    <section className="card hint">
      <h2>아직 대진 추첨 전이에요</h2>
      <p>{children}</p>
    </section>
  );
}

export function HomeScreen({ t }: { t: Tournament }) {
  return (
    <>
      <Bar title={t.title} />
      <main>
        {t.matches.length > 0 ? (
          <Matches t={t} />
        ) : (
          <div className="stack">
            <BeforeDraw>추첨이 끝나고 날짜가 정해지면 경기 일정이 여기에 올라와요.</BeforeDraw>
            <Card title="참가 학과" aside={`${t.teams.length}팀`}>
              <TeamList t={t} />
            </Card>
          </div>
        )}
      </main>
    </>
  );
}

export function BracketScreen({ t }: { t: Tournament }) {
  return (
    <>
      <Bar title="대진표" />
      <main>
        {t.matches.length > 0 ? (
          <Bracket t={t} />
        ) : (
          <div className="stack">
            <BeforeDraw>추첨이 끝나면 결승까지 이어지는 대진표가 여기에 열려요.</BeforeDraw>
          </div>
        )}
      </main>
    </>
  );
}

export function FollowingScreen({ t }: { t: Tournament }) {
  return (
    <>
      <Bar title="팔로잉" />
      <main className="stack">
        <FollowedTeams t={t} />
        <Card title="모든 학과" aside={`${t.teams.length}팀`}>
          <TeamList t={t} />
        </Card>
      </main>
    </>
  );
}

export function TeamScreen({ t, id }: { t: Tournament; id: string }) {
  const team = t.teams.find((x) => x.id === id);
  if (!team) notFound();
  const mine = matchesOf(t, id);
  const next = mine.filter((m) => !m.done);
  const past = mine.filter((m) => m.done).reverse();

  return (
    <>
      <Bar title="" back={t.base || "/"} action={<FollowButton team={team} />} />
      <main>
        <div className="hero team-hero">
          <Crest team={team} size={72} />
          <div>
            <h2>{team.name}</h2>
            <p>{statusOf(t, id)}</p>
          </div>
        </div>
        <div className="stack">
          {next.length > 0 && (
            <Card title="다음 경기" aside={next[0].title}>
              <MatchList t={t} matches={next} />
            </Card>
          )}
          {past.length > 0 && (
            <Card title="지난 경기">
              <MatchList t={t} matches={past} />
            </Card>
          )}
          {mine.length === 0 && (
            <BeforeDraw>추첨이 끝나면 이 학과의 경기가 여기에 나와요.</BeforeDraw>
          )}
        </div>
      </main>
    </>
  );
}

export function MatchScreen({ t, id }: { t: Tournament; id: string }) {
  const match = t.matches.find((m) => m.id === id);
  if (!match) notFound();
  return (
    <>
      <Bar title={match.title} back={t.base || "/"} />
      <main>
        <MatchView t={t} id={id} />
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
