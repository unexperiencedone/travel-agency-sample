import { useSyncExternalStore } from "react";

/**
 * The "stage" is whatever page area is showing one trip at a time, such as the Explore map. The picker uses this to
 * highlight the trip on stage and to ask the stage to show another one instead of leaving the page.
 */
type Show = (slug: string) => void;
const shows = new Set<Show>();
const listeners = new Set<() => void>();
let state: { active: string | null; present: boolean } = { active: null, present: false };

const emit = (next: Partial<typeof state>) => {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const SERVER = { active: null, present: false };

/** Which trip the stage shows, and whether there is a stage on this page at all. */
export const useStage = () => useSyncExternalStore(subscribe, () => state, () => SERVER);

/** The stage reports the trip it is showing. */
export const setStageActive = (slug: string | null) => { if (slug !== state.active) emit({ active: slug }); };

/** A stage registers how to show a trip; the returned function unregisters it. */
export function registerStage(show: Show) {
  shows.add(show);
  emit({ present: true });
  return () => {
    shows.delete(show);
    emit({ present: shows.size > 0, active: shows.size ? state.active : null });
  };
}

/** Asks the stage to show a trip. False when there is no stage, so the caller can navigate instead. */
export function showOnStage(slug: string) {
  if (!shows.size) return false;
  shows.forEach((s) => s(slug));
  return true;
}
