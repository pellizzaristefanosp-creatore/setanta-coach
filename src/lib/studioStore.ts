import { useSyncExternalStore } from "react";
import { emptyStudio, type StudioState } from "./studio";

const KEY = "setanta-coach:studio:v1";

function load(): StudioState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as StudioState;
      if (s && s.version === 1) return { ...emptyStudio(), ...s, reports: { ...emptyStudio().reports, ...s.reports } };
    }
  } catch {
    /* niente memoria: si riparte da zero */
  }
  return emptyStudio();
}

let state: StudioState = load();
const listeners = new Set<() => void>();

export function getStudio(): StudioState {
  return state;
}

export function setStudio(fn: (s: StudioState) => StudioState) {
  state = fn(state);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* spazio pieno o modalità privata */
  }
  listeners.forEach((l) => l());
}

export function useStudio(): StudioState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
  );
}
