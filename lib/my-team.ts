"use client";

import { useSyncExternalStore } from "react";

const KEY = "hufs-soccer:my-team";
const listeners = new Set<() => void>();
/** 저장이 막힌 브라우저에서는 이 값만 쓴다. */
let memory: string | null = null;

function read() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return memory;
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

export function setMyTeam(id: string | null) {
  memory = id;
  try {
    if (id) localStorage.setItem(KEY, id);
    else localStorage.removeItem(KEY);
  } catch {
    // 저장이 안 되면 이 화면을 여는 동안만 기억한다.
  }
  listeners.forEach((listener) => listener());
}

/** 내가 고른 학과의 id. 이 기기에만 저장된다. */
export function useMyTeam() {
  return useSyncExternalStore(subscribe, read, () => null);
}
