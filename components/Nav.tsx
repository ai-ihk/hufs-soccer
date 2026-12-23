"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BracketIcon, PitchIcon, StarIcon } from "./icons";

export function Nav() {
  const pathname = usePathname();
  const base = pathname.startsWith("/example") ? "/example" : "";
  const here = pathname.slice(base.length) || "/";
  const items = [
    { href: "/", label: "경기", icon: <PitchIcon />, on: here === "/" || here.startsWith("/match") },
    { href: "/bracket", label: "대진표", icon: <BracketIcon />, on: here === "/bracket" },
    {
      href: "/following",
      label: "팔로잉",
      icon: <StarIcon />,
      on: here === "/following" || here.startsWith("/team"),
    },
  ];

  return (
    <nav className="nav" aria-label="주요 화면">
      <div className="nav-in">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href === "/" ? base || "/" : `${base}${item.href}`}
            aria-current={item.on ? "page" : undefined}
          >
            {item.icon}
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
