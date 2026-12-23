import Link from "next/link";
import type { ReactNode } from "react";
import { NextIcon } from "./icons";

export function Card({
  title,
  href,
  aside,
  children,
}: {
  title?: ReactNode;
  href?: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="card">
      {title && (
        <h2 className="card-head">
          {href ? (
            <Link href={href}>
              {title}
              <NextIcon />
            </Link>
          ) : (
            <span>
              {title}
              {aside && <small>{aside}</small>}
            </span>
          )}
        </h2>
      )}
      {children}
    </section>
  );
}
