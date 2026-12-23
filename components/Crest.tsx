import type { Team } from "@/lib/types";

function Flag({ code, size }: { code: string; size: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/flags/${code}.webp`} width={size} height={size} alt="" decoding="async" />;
}

/** 학과의 동그란 마크. 언어 학과는 국기, 나머지는 줄임말. 팀이 정해지기 전에는 빈 원 */
export function Crest({ team, size = 28 }: { team: Team | null; size?: number }) {
  const box = { width: size, height: size };
  if (!team) return <span className="crest crest-open" style={box} aria-hidden="true" />;
  if (team.flags?.length === 2) {
    const small = Math.round(size * 0.68);
    return (
      <span className="crest-two" style={box}>
        {team.flags.map((code) => (
          <span key={code} className="crest" style={{ width: small, height: small }}>
            <Flag code={code} size={small} />
          </span>
        ))}
      </span>
    );
  }
  if (team.flags) {
    return (
      <span className="crest" style={box}>
        <Flag code={team.flags[0]} size={size} />
      </span>
    );
  }
  return (
    <span
      className={`crest crest-mark tone-${team.tone}`}
      style={{ ...box, fontSize: size * (team.mark!.length > 1 ? 0.38 : 0.5) }}
      aria-hidden="true"
    >
      {team.mark}
    </span>
  );
}
