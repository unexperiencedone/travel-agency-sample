"use client";
import { createContext, useContext, useState, type ReactNode } from "react";
import type { Mood } from "@/lib/types";

const Ctx = createContext<{ mood: Mood; setMood: (m: Mood) => void }>({ mood: "slow", setMood: () => {} });

/** The mood picked on the opening sheet is the same one used further down the page. */
export function MoodProvider({ children }: { children: ReactNode }) {
  const [mood, setMood] = useState<Mood>("slow");
  return <Ctx.Provider value={{ mood, setMood }}>{children}</Ctx.Provider>;
}

export const useMood = () => useContext(Ctx);
