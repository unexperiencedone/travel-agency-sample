"use client";
import { MotionConfig, useReducedMotion } from "motion/react";
import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";

/** Sound effects and music are on unless turned off; they start with the first tap or key press. */
interface Prefs { pipHidden: boolean; motionOff: boolean; soundOff: boolean; musicOff: boolean }
const START: Prefs = { pipHidden: false, motionOff: false, soundOff: false, musicOff: false };
const Ctx = createContext<Prefs & { set: (p: Partial<Prefs>) => void }>({ ...START, set: () => {} });
const KEY = "foldaway:prefs";

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Prefs>(START);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
      if (saved) setPrefs({ pipHidden: !!saved.pipHidden, motionOff: !!saved.motionOff, soundOff: !!saved.soundOff, musicOff: !!saved.musicOff });
    } catch { /* storage blocked: keep defaults */ }
  }, []);
  useEffect(() => {
    document.documentElement.dataset.motion = prefs.motionOff ? "off" : "on";
  }, [prefs.motionOff]);

  const set = (p: Partial<Prefs>) =>
    setPrefs((old) => {
      const next = { ...old, ...p };
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });

  return (
    <Ctx.Provider value={{ ...prefs, set }}>
      <MotionConfig reducedMotion={prefs.motionOff ? "always" : "user"}>{children}</MotionConfig>
    </Ctx.Provider>
  );
}

export const usePrefs = () => useContext(Ctx);

const noop = () => () => {};
/** True only after hydration, so server and first client render always match. */
export const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

export function useStill(): boolean {
  const system = useReducedMotion();
  const { motionOff } = usePrefs();
  const hydrated = useHydrated();
  return hydrated && (motionOff || !!system);
}
