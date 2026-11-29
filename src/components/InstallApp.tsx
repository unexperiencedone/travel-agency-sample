"use client";
import { DeviceMobile } from "@phosphor-icons/react/dist/ssr";
import { useEffect, useSyncExternalStore } from "react";

/** Chrome's install event. Not in the DOM types, since only Chromium browsers fire it. */
interface InstallEvent extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> }

// The browser fires its install event once, early, so it is kept here until someone taps "Install".
let deferred: InstallEvent | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

/** Registers the service worker and keeps the browser's install event. Mounted once in the root layout. */
export function AppShell() {
  useEffect(() => {
    const keep = (e: Event) => { e.preventDefault(); deferred = e as InstallEvent; emit(); };
    const done = () => { deferred = null; emit(); };
    window.addEventListener("beforeinstallprompt", keep);
    window.addEventListener("appinstalled", done);
    // Dev serves changing files under the same names, so a cache there only gets in the way.
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
    }
    return () => { window.removeEventListener("beforeinstallprompt", keep); window.removeEventListener("appinstalled", done); };
  }, []);
  return null;
}

type Mode = "prompt" | "ios" | "none";
const mode = (): Mode => {
  const standalone = matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone;
  if (standalone) return "none";
  if (deferred) return "prompt";
  // Safari on iPhone and iPad has no install event: the app is added from the Share menu.
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) ? "ios" : "none";
};

/** "Install the app" where the browser allows it; nothing once the app is installed or where it cannot be. */
export function InstallApp() {
  const how = useSyncExternalStore(subscribe, mode, () => "none" as Mode);
  if (how === "none") return null;
  if (how === "ios") {
    return (
      <p className="flex items-start gap-3 rounded-xl bg-sky p-3 text-sm">
        <DeviceMobile size={22} className="shrink-0" aria-hidden="true" />
        <span>Use it like an app: tap <b>Share</b>, then <b>Add to Home Screen</b>.</span>
      </p>
    );
  }
  return (
    <button type="button" className="btn btn-quiet gap-2" onClick={async () => {
      const e = deferred;
      if (!e) return;
      await e.prompt();
      await e.userChoice;
      deferred = null; // The event works only once.
      emit();
    }}>
      <DeviceMobile size={20} aria-hidden="true" /> Install the app
    </button>
  );
}
