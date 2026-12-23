import { Fragment } from "react";
import type { Side } from "@/lib/types";

/** "페르시아어·이란학과"처럼 긴 이름은 가운뎃점 뒤에서만 줄이 바뀐다. */
export function TeamName({ side }: { side: Side }) {
  if (!side.team) return side.label;
  const parts = side.label.split("·");
  return parts.map((part, i) => (
    <Fragment key={i}>
      <span className="nowrap">
        {part}
        {i < parts.length - 1 && "·"}
      </span>
      <wbr />
    </Fragment>
  ));
}
