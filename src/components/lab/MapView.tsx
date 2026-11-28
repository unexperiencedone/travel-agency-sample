"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { rupees } from "@/lib/format";
import { photo } from "@/lib/site";
import { COORDS, MAPS, short, type Place } from "./data";
import { Frame, Modes, nightsDays } from "./Parts";

type View = keyof typeof MAPS;
interface Pin { key: string; x: number; y: number; places: Place[]; india?: boolean }

/** Pins closer than this many pixels merge into one, which lists all its places in the strip. */
const MERGE = 38;

/** 5. Map and ticket strip: price pins on a dotted map, with a strip of tickets underneath that follows them. */
export function MapView({ places }: { places: Place[] }) {
  const [view, setView] = useState<View>("world");
  const [focus, setFocus] = useState<string | null>(null);
  const [only, setOnly] = useState<string[] | null>(null);
  const area = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLUListElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const el = area.current;
    if (!el) return;
    const read = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    read();
    const watch = new ResizeObserver(read);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const map = MAPS[view];
  // India fits inside the area; the world is as tall as the area and pans sideways.
  const scale = view === "india" ? Math.min(size.w / map.width, size.h / map.height) : size.h / map.height;
  const mapW = map.width * scale;
  const mapH = map.height * scale;
  const at = (slug: string) => {
    const [lon, lat] = COORDS[slug] ?? [0, 0];
    return { x: ((lon - map.lon[0]) / (map.lon[1] - map.lon[0])) * mapW, y: ((map.lat[1] - lat) / (map.lat[1] - map.lat[0])) * mapH };
  };

  const inView = useMemo(() => places.filter((p) => (view === "india" ? p.region === "india" : p.region === "world")), [places, view]);
  const pins = useMemo<Pin[]>(() => {
    if (!mapW) return [];
    const found: Pin[] = [];
    for (const p of [...inView].sort((a, b) => a.price - b.price)) {
      const { x, y } = at(p.slug);
      const near = found.find((c) => Math.hypot(c.x - x, c.y - y) < MERGE);
      if (near) {
        near.places.push(p);
        near.x += (x - near.x) / near.places.length;
        near.y += (y - near.y) / near.places.length;
      } else found.push({ key: p.slug, x, y, places: [p] });
    }
    // On the world map all of India is one pin that opens the India map.
    if (view === "world") {
      const india = places.filter((p) => p.region === "india");
      const [lon, lat] = [79, 22];
      found.push({ key: "india", india: true, places: india, x: ((lon - map.lon[0]) / (map.lon[1] - map.lon[0])) * mapW, y: ((map.lat[1] - lat) / (map.lat[1] - map.lat[0])) * mapH });
    }
    return found;
  }, [inView, mapW, mapH, view, places]);

  const tickets = only ? inView.filter((p) => only.includes(p.slug)) : inView;
  const pan = useRef<HTMLDivElement>(null);

  /** Brings a place into view in both the strip and the map. */
  const show = (slug: string, from: "pin" | "strip") => {
    setFocus(slug);
    if (from === "pin") {
      const card = strip.current?.querySelector<HTMLElement>(`[data-slug="${slug}"]`);
      if (card && strip.current) strip.current.scrollTo({ left: card.offsetLeft - 12, behavior: "smooth" });
    }
    if (view === "world" && pan.current) pan.current.scrollTo({ left: at(slug).x - pan.current.clientWidth / 2, behavior: "smooth" });
  };

  // Scrolling the strip moves the highlight on the map to the ticket in the middle.
  useEffect(() => {
    const row = strip.current;
    if (!row) return;
    const seen = new IntersectionObserver((entries) => {
      const best = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      const slug = (best?.target as HTMLElement | undefined)?.dataset.slug;
      if (slug) show(slug, "strip");
    }, { root: row, threshold: [0.75] });
    row.querySelectorAll("[data-slug]").forEach((el) => seen.observe(el));
    return () => seen.disconnect();
  }, [tickets.length, view, only, mapW]);

  const pick = (pin: Pin) => {
    if (pin.india) {
      setView("india");
      setOnly(null);
      setFocus(null);
      return;
    }
    setOnly(pin.places.length > 1 ? pin.places.map((p) => p.slug) : null);
    requestAnimationFrame(() => show(pin.places[0]!.slug, "pin"));
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <Modes label="Map" value={view} onChange={(v) => { setView(v); setOnly(null); setFocus(null); }} options={[["world", "Around the world"], ["india", "Within India"]]} />
      <Frame scrolls={false}>
        <div className="grid h-full grid-rows-[minmax(0,1fr)_auto]">
          <div ref={area} className="relative min-h-0">
            <div ref={pan} className={`no-bar absolute inset-0 ${view === "world" ? "overflow-x-auto" : "overflow-hidden"}`}>
              <div className="relative mx-auto" style={{ width: mapW, height: mapH, marginTop: Math.max(0, (size.h - mapH) / 2) }}>
                <span aria-hidden="true" className="absolute inset-0 bg-slate/40" style={{ mask: `url(${map.src}) 0 0 / 100% 100%`, WebkitMask: `url(${map.src}) 0 0 / 100% 100%` }} />
                {pins.map((pin) => {
                  const on = pin.places.some((p) => p.slug === focus);
                  const label = pin.india ? `India · ${pin.places.length}` : pin.places.length > 1 ? `${short(pin.places[0]!.price)} · ${pin.places.length}` : short(pin.places[0]!.price);
                  return (
                    <button key={pin.key} type="button" onClick={() => pick(pin)} style={{ left: pin.x, top: pin.y, zIndex: on ? 5 : 1 }}
                      aria-label={pin.india ? `India, ${pin.places.length} places, open the India map` : pin.places.map((p) => `${p.name} ${rupees(p.price)}`).join(", ")}
                      className={`absolute -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold shadow-md transition-transform after:absolute after:left-1/2 after:top-full after:-ml-1 after:border-4 after:border-transparent ${on ? "scale-110 bg-marigold text-[#10213f] after:border-t-marigold" : pin.india ? "bg-deep text-white after:border-t-[var(--deep)]" : "bg-paper text-ink ring-1 ring-line after:border-t-[var(--paper)]"}`}>
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
            {view === "world" && <p className="pointer-events-none absolute left-3 top-3 rounded-full bg-paper/90 px-2.5 py-1 text-[11px] font-semibold text-slate">Drag the map sideways</p>}
          </div>
          <div className="grid gap-2 border-t border-line bg-paper pb-3 pt-2">
            <div className="flex min-h-8 items-center justify-between px-3 text-sm">
              <strong>{tickets.length} {only ? "places here" : view === "india" ? "places in India" : "places abroad"}</strong>
              {only && <button type="button" onClick={() => setOnly(null)} className="font-semibold text-blue underline underline-offset-2">Show all</button>}
            </div>
            <ul ref={strip} key={`${view}-${only?.join() ?? "all"}`} className="no-bar flex snap-x snap-mandatory scroll-px-3 gap-2.5 overflow-x-auto px-3">
              {tickets.map((p) => (
                <li key={p.slug} data-slug={p.slug} className="w-[80%] shrink-0 snap-start">
                  <Link href={`/destinations/${p.slug}`} data-card
                    className={`grid grid-cols-[4.25rem_minmax(0,1fr)_auto] items-center gap-3 rounded-[16px] bg-sky p-2 pr-3 ${focus === p.slug ? "ring-2 ring-marigold" : "ring-1 ring-line"}`}>
                    <span className="relative size-[4.25rem] overflow-hidden rounded-[10px] bg-line"><Image src={photo(p.slug)} alt="" fill sizes="68px" className="photo object-cover" /></span>
                    <span className="min-w-0"><strong className="block truncate font-display">{p.name}</strong><span className="block truncate text-xs text-slate">{p.area}</span></span>
                    <span className="grid justify-items-end border-l-2 border-dashed border-line pl-3 text-right"><strong className="text-sm">{rupees(p.price)}</strong><span className="text-[11px] text-slate">{nightsDays(p.nights)}</span></span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Frame>
    </div>
  );
}
