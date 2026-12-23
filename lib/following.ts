"use client";

import { useMemo, useSyncExternalStore } from "react";

const KEY = "hufs-worldcup:following";
const EMPTY = "[]";
const listeners = new Set<() => void>();
/** 저장이 막힌 브라우저에서는 이 값만 쓴다. */
let memory = EMPTY;

function read() {
  try {
    return localStorage.getItem(KEY) ?? EMPTY;
  } catch {
    return memory;
  }
}

function parse(raw: string): string[] {
  try {
    const value = JSON.parse(raw);
    return Array.isArray(value) ? value.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function toggleFollow(id: string) {
  const now = parse(read());
  memory = JSON.stringify(now.includes(id) ? now.filter((x) => x !== id) : [...now, id]);
  try {
    localStorage.setItem(KEY, memory);
  } catch {
    // 저장이 안 되면 이 화면을 여는 동안만 기억한다.
  }
  listeners.forEach((listener) => listener());
}

/** 팔로우한 학과의 id 목록. 이 기기에만 저장된다. */
export function useFollowing() {
  const raw = useSyncExternalStore(subscribe, read, () => EMPTY);
  return useMemo(() => parse(raw), [raw]);
}
