"use client";
import { MotionConfig, useReducedMotion } from "motion/react";
import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";

interface Prefs { pipHidden: boolean; motionOff: boolean }
const Ctx = createContext<Prefs & { set: (p: Partial<Prefs>) => void }>({ pipHidden: false, motionOff: false, set: () => {} });
const KEY = "foldaway:prefs";

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Prefs>({ pipHidden: false, motionOff: false });

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
      if (saved) setPrefs({ pipHidden: !!saved.pipHidden, motionOff: !!saved.motionOff });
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
