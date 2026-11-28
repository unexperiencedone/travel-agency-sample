"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { rupees } from "@/lib/format";
import { COORDS, MAPS, short, type Place } from "@/lib/places";
import { photo } from "@/lib/site";
import { setStageActive } from "@/lib/stage";
import { PickButton } from "./Picker";

type View = keyof typeof MAPS;
interface Pin { key: string; x: number; y: number; places: Place[]; india?: boolean }

/** Pins closer than this many pixels merge into one that lists all its places. */
const MERGE = 38;

/**
 * Explore as a map: price pins on a dotted map (coastlines only, no borders) and a strip of tickets along the
 * bottom. Tapping a pin brings its ticket up; swiping the strip lights the pin and pans the map to it.
 */
export function ExploreMap({ places, start, target }: { places: Place[]; start: View; target?: { slug: string; n: number } | null }) {
  const [view, setView] = useState<View>(start);
  const [focus, setFocus] = useState<string | null>(null);
  const [only, setOnly] = useState<string[] | null>(null);
  const area = useRef<HTMLDivElement>(null);
  const pan = useRef<HTMLDivElement>(null);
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
  // India fits inside the area; the world is as tall as the area and pans sideways when it is wider.
  const scale = view === "india" ? Math.min(size.w / map.width, size.h / map.height) : size.h / map.height;
  const mapW = map.width * scale;
  const mapH = map.height * scale;
  const project = (lon: number, lat: number) => ({
    x: ((lon - map.lon[0]) / (map.lon[1] - map.lon[0])) * mapW,
    y: ((map.lat[1] - lat) / (map.lat[1] - map.lat[0])) * mapH,
  });
  const at = (slug: string) => project(...(COORDS[slug] ?? [0, 0]));

  const india = useMemo(() => places.filter((p) => p.region === "india"), [places]);
  const inView = view === "india" ? india : places.filter((p) => p.region === "world");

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
    if (view === "world" && india.length) found.push({ key: "india", india: true, places: india, ...project(79, 22) });
    return found;
  }, [inView, india, mapW, mapH, view]); // eslint-disable-line react-hooks/exhaustive-deps

  const tickets = only ? inView.filter((p) => only.includes(p.slug)) : inView;

  const show = (slug: string, from: "pin" | "strip") => {
    setFocus(slug);
    if (from === "pin") {
      const card = strip.current?.querySelector<HTMLElement>(`[data-slug="${slug}"]`);
      if (card && strip.current) strip.current.scrollTo({ left: card.offsetLeft - 16, behavior: "smooth" });
    }
    if (view === "world" && pan.current) pan.current.scrollTo({ left: at(slug).x - pan.current.clientWidth / 2, behavior: "smooth" });
  };

  // Swiping the strip moves the highlight on the map to the ticket that is most in view.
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
  }, [tickets.length, view, only, mapW]); // eslint-disable-line react-hooks/exhaustive-deps

  // The picker shows on the map whichever trip is in focus, and can send a trip here: open its map, then bring it up.
  useEffect(() => { setStageActive(focus); }, [focus]);
  const [pending, setPending] = useState<string | null>(null);
  useEffect(() => {
    const p = target && places.find((x) => x.slug === target.slug);
    if (!p) return;
    setOnly(null);
    setView(p.region === "india" ? "india" : "world");
    setPending(p.slug);
  }, [target]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!pending || !mapW || !inView.some((p) => p.slug === pending)) return;
    const slug = pending;
    setPending(null);
    // Wait a frame for the strip of the right map to be in place.
    requestAnimationFrame(() => show(slug, "pin"));
  }, [pending, mapW, inView]); // eslint-disable-line react-hooks/exhaustive-deps

  const switchTo = (v: View) => { setView(v); setOnly(null); setFocus(null); };
  const pick = (pin: Pin) => {
    if (pin.india) return switchTo("india");
    setOnly(pin.places.length > 1 ? pin.places.map((p) => p.slug) : null);
    requestAnimationFrame(() => show(pin.places[0]!.slug, "pin"));
  };

  return (
    <div className="surface grid h-[calc(100dvh-19.25rem)] min-h-[400px] grid-rows-[minmax(0,1fr)_auto] overflow-hidden !rounded-[22px] md:h-[640px]">
      <div ref={area} className="relative min-h-0 bg-sky">
        <div ref={pan} className={`no-bar absolute inset-0 ${view === "world" ? "overflow-x-auto" : "overflow-hidden"}`}>
          <div className="relative mx-auto" style={{ width: mapW, height: mapH, marginTop: Math.max(0, (size.h - mapH) / 2) }}>
            <span aria-hidden="true" className="absolute inset-0 bg-slate/40" style={{ mask: `url(${map.src}) 0 0 / 100% 100%`, WebkitMask: `url(${map.src}) 0 0 / 100% 100%` }} />
            {pins.map((pin) => {
              const on = pin.places.some((p) => p.slug === focus);
              const first = pin.places[0]!;
              const label = pin.india ? `India · ${pin.places.length}` : pin.places.length > 1 ? `${short(first.price)} · ${pin.places.length}` : short(first.price);
              return (
                <button key={pin.key} type="button" onClick={() => pick(pin)} style={{ left: pin.x, top: pin.y, zIndex: on ? 5 : 1 }}
                  aria-label={pin.india ? `India, ${pin.places.length} places. Open the India map` : pin.places.map((p) => `${p.name}, ${rupees(p.price)}`).join("; ")}
                  className={`absolute -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold shadow-md transition-transform after:absolute after:left-1/2 after:top-full after:-ml-1 after:border-4 after:border-transparent ${on ? "scale-110 bg-marigold text-[#10213f] after:border-t-marigold" : pin.india ? "bg-deep text-white after:border-t-[var(--deep)]" : "bg-paper text-ink ring-1 ring-line after:border-t-[var(--paper)]"}`}>
                  {label}
                </button>
              );
            })}
          </div>
        </div>
        {view === "world" && size.w < mapW && <p className="pointer-events-none absolute left-3 top-3 rounded-full bg-paper/90 px-2.5 py-1 text-xs font-semibold text-slate">Drag the map sideways</p>}
      </div>

      <div className="grid gap-2 border-t border-line bg-paper pb-3 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4">
          <p role="status" className="text-sm font-semibold">
            {tickets.length} {only ? "places here" : view === "india" ? "in India" : "abroad"}
            {only && <button type="button" onClick={() => setOnly(null)} className="ml-2 font-semibold text-blue underline underline-offset-2">Show all</button>}
          </p>
          <div role="group" aria-label="Map" className="flex gap-1.5">
            {(["world", "india"] as const).map((v) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => switchTo(v)} className="chip !min-h-9 !px-3 !text-sm">{v === "world" ? "World" : "India"}</button>
            ))}
          </div>
        </div>
        {tickets.length ? (
          <ul ref={strip} key={`${view}-${only?.join() ?? "all"}`} className="no-bar flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4">
            {tickets.map((p) => (
              <li key={p.slug} data-slug={p.slug} className="relative w-[84%] shrink-0 snap-start sm:w-[21rem]">
                <Link href={`/destinations/${p.slug}`}
                  className={`grid h-24 grid-cols-[5rem_minmax(0,1fr)_auto] gap-3 rounded-[16px] bg-sky p-2 pr-3 ${focus === p.slug ? "ring-2 ring-marigold" : "ring-1 ring-line"}`}>
                  <span className="relative overflow-hidden rounded-[10px] bg-line"><Image src={photo(p.slug)} alt="" fill sizes="80px" className="photo object-cover" /></span>
                  <span className="min-w-0 pt-1"><strong className="block truncate font-display">{p.name}</strong><span className="block truncate text-xs text-slate">{p.area}</span></span>
                  <span className="grid content-center justify-items-end border-l-2 border-dashed border-line pl-3 text-right">
                    <strong className="text-sm">{rupees(p.price)}</strong>
                    <span className="text-[11px] text-slate">{p.nights}N / {p.nights + 1}D</span>
                  </span>
                </Link>
                {/* Outside the link, laid over the ticket's middle. */}
                <PickButton place={p} className="absolute bottom-2 left-[6.75rem] !min-h-8 !px-2.5 !text-xs" />
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-4 pb-2 text-sm text-slate">Nothing {view === "india" ? "in India" : "abroad"} matches. Try the {view === "india" ? "World" : "India"} map.</p>
        )}
      </div>
    </div>
  );
}
