import { Fragment } from "react";
import type { Side } from "@/lib/types";

/** 팀 이름. 긴 이름은 가운뎃점 뒤에서만 줄이 바뀐다. */
export function SideName({ side, full = false }: { side: Side; full?: boolean }) {
  if (!side.team) return side.label;
  const parts = (full ? side.team.name : side.team.short).split("·");
  if (parts.length === 1) return parts[0];
  return parts.map((part, i) => (
    <Fragment key={part}>
      <span className="nowrap">
        {part}
        {i < parts.length - 1 && "·"}
      </span>
      <wbr />
    </Fragment>
  ));
}
