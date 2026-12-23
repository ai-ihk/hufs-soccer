"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { BackIcon } from "./icons";

/** 방금 보던 화면으로. 링크로 바로 들어왔으면 경기 목록으로 간다. */
export function BackLink({ home }: { home: string }) {
  const router = useRouter();
  return (
    <Link
      className="back"
      href={home}
      aria-label="뒤로"
      onClick={(event) => {
        const { navigation } = window as Window & { navigation?: { canGoBack: boolean } };
        if (!navigation?.canGoBack) return;
        event.preventDefault();
        router.back();
      }}
    >
      <BackIcon />
    </Link>
  );
}
