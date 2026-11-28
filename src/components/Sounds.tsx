"use client";
import { SpeakerHigh, SpeakerSlash } from "@phosphor-icons/react/dist/ssr";
import { useEffect } from "react";
import { play, setAudio, wake } from "@/lib/sound";
import { usePrefs } from "./Prefs";

/** Gives the page its sounds: a knock for each sign board, a chime for the main buttons, a paper swish when moving
    to another page and a soft tap for everything else that can be pressed. */
export function Sounds() {
  const { soundOff, musicOff } = usePrefs();
  const effects = !soundOff;
  const music = !musicOff;
  useEffect(() => setAudio({ effects, music }), [effects, music]);

  useEffect(() => {
    if (!effects && !music) return;
    // Browsers start audio only after a tap or key press, including music saved as on from a previous visit.
    const start = () => wake();
    const press = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>("a[href], button, [role='tab'], summary, input[type='checkbox'], input[type='radio']");
      if (!el || el.matches("[data-sound-toggle], :disabled")) return;
      if (el.matches(".plank")) {
        const board = el.closest("li");
        play("knock", board ? [...board.parentElement!.children].indexOf(board) : 0);
      } else if (el.matches(".btn-primary")) play("chime");
      else if (el instanceof HTMLAnchorElement && el.origin === location.origin && el.pathname !== location.pathname) play("swish");
      else play("tap");
    };
    // Several events, because browsers differ on which ones may start audio (iPhones need touchend).
    const starts = ["pointerdown", "touchend", "keydown", "click"] as const;
    starts.forEach((type) => document.addEventListener(type, start, true));
    document.addEventListener("click", press, true);
    return () => {
      starts.forEach((type) => document.removeEventListener(type, start, true));
      document.removeEventListener("click", press, true);
    };
  }, [effects, music]);
  return null;
}

/** One button for all sound: mutes or unmutes effects and music together. Finer control is in the help sheet. */
export function SoundToggle({ className = "" }: { className?: string }) {
  const { soundOff, musicOff, set } = usePrefs();
  const on = !soundOff || !musicOff;
  return (
    <button type="button" data-sound-toggle aria-pressed={!on} aria-label="Mute sound and music"
      onClick={() => {
        set({ soundOff: on, musicOff: on });
        if (!on) {
          setAudio({ effects: true, music: true });
          wake();
          play("chime");
        }
      }}
      className={`chip !size-10 !min-h-10 justify-center !p-0 sm:!size-11 ${className}`}>
      {on ? <SpeakerHigh size={20} weight="bold" /> : <SpeakerSlash size={20} />}
    </button>
  );
}
