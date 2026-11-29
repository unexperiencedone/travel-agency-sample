"use client";
import { CaretLeft, Compass, FolderOpen, Question, Stamp } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { NAV, SITE, whatsappLink } from "@/lib/site";
import { InstallApp } from "./InstallApp";
import { Pip, type PipForm } from "./Pip";
import { usePrefs } from "./Prefs";
import { Sheet } from "./Sheet";
import { SoundToggle } from "./Sounds";

/**
 * The full header shows on the home page and on wide screens. On phones and tablets every other page drops it for a
 * small "Home" link in the top left corner: the bottom bar already holds the navigation, and the page gets the room.
 */
export function Header() {
  const path = usePathname();
  const [help, setHelp] = useState(false);
  const home = path === "/";
  return (
    <>
    {!home && <>
      {/* Keeps the page's heading clear of the link. */}
      <div aria-hidden="true" className="h-12 lg:hidden" />
      <Link href="/" style={{ viewTransitionName: "site-home" }}
        className="fixed left-3 top-[max(0.75rem,env(safe-area-inset-top))] z-30 flex h-9 items-center gap-1 rounded-full bg-paper/90 pl-2 pr-3 text-sm font-semibold shadow-[0_6px_16px_-8px_rgb(16_33_63/.45)] ring-1 ring-line backdrop-blur lg:hidden">
        <CaretLeft size={14} weight="bold" aria-hidden="true" />
        <Pip className="size-5" /> Home
      </Link>
      {path !== "/plan" && (
        // From a trip page it carries the place, so the plan starts with it chosen.
        <Link href={path.startsWith("/destinations/") ? `/plan?destination=${path.split("/")[2]}` : "/plan"} style={{ viewTransitionName: "site-plan" }}
          className="btn btn-primary fixed right-3 top-[max(0.75rem,env(safe-area-inset-top))] z-30 !h-9 !min-h-9 !px-3.5 !text-sm lg:hidden">Plan my trip</Link>
      )}
    </>}
    <header style={{ viewTransitionName: "site-header" }} className={`sticky top-0 z-30 border-b border-line bg-sky/90 backdrop-blur ${home ? "" : "max-lg:hidden"}`}>
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex min-h-11 items-center gap-2 font-display text-xl font-extrabold">
          <Pip className="size-8" /> {SITE.name}
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={here(path, n.href) ? "page" : undefined}
              className="rounded-full px-4 py-2.5 font-medium hover:bg-paper aria-[current=page]:bg-paper aria-[current=page]:text-blue dark:aria-[current=page]:text-pick">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <SoundToggle />
          <button type="button" onClick={() => setHelp(true)} className="chip hidden lg:inline-flex">Ask Pip</button>
          <Link href="/plan" className="btn btn-primary sm:!min-h-11">Plan my trip</Link>
        </div>
      </div>
      <HelpSheet open={help} onClose={() => setHelp(false)} />
    </header>
    </>
  );
}

/** A trip page belongs to the Foldlink tab. */
const here = (path: string, href: string) => path === href || (href === "/foldlink" && path.startsWith("/trip/"));

export function Dock() {
  const path = usePathname();
  const [help, setHelp] = useState(false);
  const { pipHidden } = usePrefs();
  const item = (href: string, label: string, Icon: typeof Compass) => (
    <Link href={href} aria-current={here(path, href) ? "page" : undefined}
      className="grid min-h-14 content-center justify-items-center gap-0.5 text-xs font-semibold text-slate aria-[current=page]:text-blue dark:aria-[current=page]:text-pick">
      <Icon size={22} weight={here(path, href) ? "fill" : "regular"} />
      {label}
    </Link>
  );
  return (
    <>
      <nav aria-label="Quick" style={{ viewTransitionName: "site-dock" }} className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] lg:hidden">
        {item("/explore", "Explore", Compass)}
        {item("/foldlink", "Foldlink", FolderOpen)}
        <button type="button" onClick={() => setHelp(true)} className="grid justify-items-center text-xs font-semibold">
          <span className="-mt-5 grid size-14 place-items-center sm:-mt-6 sm:size-16 rounded-full bg-marigold shadow-lg ring-4 ring-sky">
            {pipHidden ? <Question size={28} className="text-[#10213f]" /> : <Pip className="size-9 sm:size-11" />}
          </span>
          {pipHidden ? "Help" : "Ask Pip"}
        </button>
        {item("/visa", "Visa", Stamp)}
        {item("/services", "Services", Question)}
      </nav>
      <HelpSheet open={help} onClose={() => setHelp(false)} />
    </>
  );
}

const SHORTCUTS: { href: string; label: string; form: PipForm }[] = [
  { href: "/plan", label: "Plan a new trip", form: "plane" },
  { href: "/explore?mood=beach", label: "Beaches and islands", form: "boat" },
  { href: "/explore?mood=wild", label: "Road trips and mountains", form: "car" },
  { href: "/services#consultation", label: "Talk to a planner", form: "train" },
];

function HelpSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { pipHidden, motionOff, soundOff, musicOff, set } = usePrefs();
  const chat = whatsappLink("Hi, I need help planning a trip.");
  return (
    <Sheet open={open} onClose={onClose} title="Where to next?">
      <form action="/explore" className="flex gap-2">
        <input name="q" aria-label="Search destinations" placeholder="Try Kerala or Japan" className="input" />
        <button className="btn btn-primary">Search</button>
      </form>
      <ul className="grid gap-2">
        {SHORTCUTS.map((s) => (
          <li key={s.href}>
            <Link href={s.href} onClick={onClose} className="flex min-h-14 items-center gap-3 rounded-xl bg-sky px-3 font-semibold hover:text-blue">
              <Pip form={s.form} className="size-9" /> {s.label}
            </Link>
          </li>
        ))}
      </ul>
      {chat
        ? <a href={chat} target="_blank" rel="noopener noreferrer" className="btn btn-quiet">Chat on WhatsApp</a>
        : <Link href="/about#contact" onClick={onClose} className="btn btn-quiet">Send us a message</Link>}
      <InstallApp />
      <fieldset className="grid gap-1 border-t border-line pt-3">
        <legend className="sr-only">Display settings</legend>
        <label className="flex min-h-11 items-center justify-between">Show Pip
          <input type="checkbox" className="size-5 accent-[var(--pick)]" checked={!pipHidden} onChange={(e) => set({ pipHidden: !e.target.checked })} />
        </label>
        <label className="flex min-h-11 items-center justify-between">Animations
          <input type="checkbox" className="size-5 accent-[var(--pick)]" checked={!motionOff} onChange={(e) => set({ motionOff: !e.target.checked })} />
        </label>
        <label className="flex min-h-11 items-center justify-between">Sound effects and chimes
          <input type="checkbox" className="size-5 accent-[var(--pick)]" checked={!soundOff} onChange={(e) => set({ soundOff: !e.target.checked })} />
        </label>
        <label className="flex min-h-11 items-center justify-between">Music
          <input type="checkbox" className="size-5 accent-[var(--pick)]" checked={!musicOff} onChange={(e) => set({ musicOff: !e.target.checked })} />
        </label>
      </fieldset>
    </Sheet>
  );
}

export function Footer() {
  const links = [
    ["/plan", "Plan my trip"], ["/explore", "Destinations"], ["/visa", "Visa help"], ["/services", "Services"],
    ["/about", "About and contact"], ["/policies/privacy", "Privacy"], ["/policies/cancellation", "Cancellations"],
    ["/policies/terms", "Terms"], ["/credits", "Photo credits"],
  ] as const;
  return (
    <footer className="border-t border-line bg-paper pb-28 pt-12 lg:pb-12">
      <div className="wrap grid gap-8 md:grid-cols-[1fr_2fr]">
        <div className="grid content-start gap-2">
          <p className="font-display text-2xl font-extrabold">{SITE.name}</p>
          <p className="text-slate">{SITE.tagline}</p>
        </div>
        <ul className="grid grid-cols-2 gap-x-4 sm:grid-cols-3">
          {links.map(([href, label]) => (
            <li key={href}><Link href={href} className="inline-flex min-h-11 items-center hover:text-blue">{label}</Link></li>
          ))}
        </ul>
        <p className="text-sm text-slate md:col-span-2">Demonstration website. Prices are invented samples, no booking is made and no money moves.</p>
      </div>
    </footer>
  );
}
