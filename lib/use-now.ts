"use client";

import { useEffect, useState } from "react";
import { kstNow, parseNow, type Now } from "./time";

/** 지금 한국 시각. 처음 그릴 때는 null이고, 예시 화면에서는 정해 둔 시각으로 멈춰 있다. */
export function useNow(pretend: string | null): Now | null {
  const [now, setNow] = useState<Now | null>(pretend ? parseNow(pretend) : null);

  useEffect(() => {
    if (pretend) return;
    const tick = () => setNow(kstNow());
    tick();
    const timer = setInterval(tick, 30_000);
    return () => clearInterval(timer);
  }, [pretend]);

  return now;
}
