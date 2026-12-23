"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BracketIcon, FlagIcon, PitchIcon } from "./icons";

export function Tabs() {
  const pathname = usePathname();
  const base = pathname.startsWith("/example") ? "/example" : "";
  const here = pathname.slice(base.length) || "/";
  const tabs = [
    { href: "/", label: "경기", icon: <PitchIcon />, on: here === "/" || here.startsWith("/match") },
    { href: "/bracket", label: "대진표", icon: <BracketIcon />, on: here === "/bracket" },
    { href: "/teams", label: "참가 학과", icon: <FlagIcon />, on: here === "/teams" },
  ];

  return (
    <nav className="tabs" aria-label="주요 화면">
      <div className="tabs-in">
        {tabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href === "/" ? base || "/" : `${base}${tab.href}`}
            aria-current={tab.on ? "page" : undefined}
          >
            {tab.icon}
            {tab.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
