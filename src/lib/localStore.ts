import { useSyncExternalStore } from "react";

/**
 * A list kept in localStorage that every component on every page reads live, including other open tabs.
 * Reads as empty during the server render, so anything built on it appears only after hydration.
 */
export function localList<T>(key: string, valid: (item: unknown) => item is T, max = 50) {
  const empty: T[] = [];
  const listeners = new Set<() => void>();
  let cache: T[] | null = null;

  const read = (): T[] => {
    if (cache) return cache;
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
      cache = Array.isArray(saved) ? saved.filter(valid).slice(0, max) : [];
    } catch {
      cache = [];
    }
    return cache;
  };
  const write = (next: T[]) => {
    cache = next.slice(0, max);
    try { localStorage.setItem(key, JSON.stringify(cache)); } catch { /* private mode: kept for this visit only */ }
    listeners.forEach((l) => l());
  };
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    const sync = (e: StorageEvent) => { if (e.key === key) { cache = null; listener(); } };
    window.addEventListener("storage", sync);
    return () => { listeners.delete(listener); window.removeEventListener("storage", sync); };
  };
  const useList = () => useSyncExternalStore(subscribe, read, () => empty);
  return { read, write, use: useList };
}
