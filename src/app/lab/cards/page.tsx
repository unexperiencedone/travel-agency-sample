import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DestinationCard, fromPrice } from "@/components/DestinationCard";
import { Combo } from "@/components/lab/Combo";
import { Compass } from "@/components/lab/Compass";
import { budgetLine, decks, toPlace, type Place } from "@/components/lab/data";
import { Decks } from "@/components/lab/Decks";
import { MapView } from "@/components/lab/MapView";
import { Origami } from "@/components/lab/Origami";
import { Frame, FrameHead } from "@/components/lab/Parts";
import { Binder, Passes } from "@/components/lab/Passes";
import { Rolodex } from "@/components/lab/Rolodex";
import { Wallet } from "@/components/lab/Wallet";
import { services } from "@/server/services";

export const metadata: Metadata = { title: "Card layouts lab" };

const JUMPS = [["now", "Now"], ["wallet", "1 Wallet"], ["decks", "2 Decks"], ["passes", "3 Passes"], ["binder", "4 Binder"], ["map", "5 Map"], ["mix", "6 Mix"], ["origami", "7 Origami"], ["rolodex", "8 Rolodex"], ["compass", "9 Compass"], ["details", "Details"], ["where", "Where to use"]] as const;

/** Sections of the site that pile up cards on a phone today. Measured at 390 × 844, counting the 710px between the
    header and the bottom bar as one screen. */
const PILES: [string, string, string][] = [
  ["Explore: all destinations", "49 tall cards in one column", "39 screens"],
  ["Destination page: Similar places", "4 tall cards in one column", "3.2 screens"],
  ["Home: Everything around the trip", "6 tall photo tiles in one column", "1.6 screens"],
  ["Home: Start with a mood", "8 cards per mood, one at a time sideways", "1.1 screens, then 7 sideways steps"],
];

/** Rules that every layout here follows, so whichever is chosen keeps them. */
const DETAILS: [string, string][] = [
  ["Price and length always show", "Even folded, stacked or tucked into a wallet, every card keeps its price and nights visible, so nobody has to open a card just to compare."],
  ["Springs, not straight lines", "Cards fold, fan and flip on springs, so they carry a little weight and settle like paper instead of sliding at a fixed speed."],
  ["Controls within thumb reach", "Dials, pads and arrows sit in the bottom third, just above the Explore, Foldlink and Ask Pip bar. Sticky filters at the top are the one exception, and could move down too."],
];

/** A starting point for the decision, not a verdict. */
const FITS: [string, string, string][] = [
  ["Explore (49 places)", "7 Origami, or 6 Mix, with 9 Compass or 5 Map as a second view", "Origami keeps all 49 comparable, six or seven to a screen; the mix leads with shelves; the compass and map are for people who would rather choose a feeling or a place."],
  ["Explore: \"Help me choose\"", "9 Compass", "One puck instead of a filter form, and it never ends on zero results."],
  ["Shortlisting and comparing", "8 Rolodex", "Flipping with the thumb dial and swiping up to shortlist leads straight into a side-by-side comparison, and on to a Foldlink."],
  ["Explore search results", "3 Passes", "Results are already narrowed, so the densest list that keeps every detail wins."],
  ["Home: Start with a mood", "2 Decks, postcard fan", "Eight cards for one mood in a single swipeable stack keeps the home page short and playful."],
  ["Home: Everything around the trip", "1 Wallet, tap to open", "Six services as stubs fit on one screen; each opens to its photo and line."],
  ["Similar places, trip pages", "3 Passes or 2 Decks row", "Short lists that should not push the page down."],
];

export default async function CardLab() {
  const list = await services().catalog.list();
  const places: Place[] = list.map((d) => toPlace(d, fromPrice(d)));
  const budget = budgetLine(places);
  const shelves = decks(places, budget);

  return (
    <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-14 pb-24 pt-8 md:gap-20">
      <header className="grid max-w-3xl gap-4">
        <p className="font-semibold text-slate">Design lab · not linked from the site</p>
        <h1 className="text-4xl md:text-6xl">Card layouts for phones</h1>
        <p className="text-lg text-slate">
          Nine ways to show many cards on a phone without one long scroll. Every demo uses the real {places.length} destinations, photos and
          prices, sits in a frame the size of a phone screen between the header and the bottom bar, and measures itself as you use it.
        </p>
      </header>

      <nav aria-label="Layouts" className="sticky top-16 z-20 -mx-4 border-b border-line bg-sky/95 px-4 py-2 backdrop-blur md:-mx-8 md:px-8">
        <ul className="no-bar flex gap-2 overflow-x-auto">
          {JUMPS.map(([id, label]) => <li key={id} className="shrink-0"><a href={`#${id}`} className="chip">{label}</a></li>)}
        </ul>
      </nav>

      <section className="grid gap-4" aria-labelledby="piles-title">
        <h2 id="piles-title">Where cards pile up today</h2>
        <Table head={["Section", "What a phone shows", "Scrolling"]} rows={PILES} />
      </section>

      <Variation id="now" title="Now: tall cards, one per screen" frame={
        <Frame>
          <FrameHead title="All destinations">The current Explore list.</FrameHead>
          <ul className="grid gap-4 px-3 pb-6">{list.map((d) => <li key={d.slug} data-card className="grid"><DestinationCard d={d} morph={false} sizes="360px" /></li>)}</ul>
        </Frame>
      }>
        <p>The baseline. A 4:5 photo on top of the text makes each card about as tall as the screen, so seeing all {places.length} places takes dozens of swipes.</p>
      </Variation>

      <Variation id="wallet" n={1} title="Ticket wallet" frame={<Wallet places={places} />}
        good="Medium lists (5 to 15) where the name and price decide, and the photo is a bonus."
        cost="The photo is hidden until a stub is opened. Very long lists still need scrolling, just less of it.">
        <p>Tickets tucked into each other like passes in a travel wallet. Only the stub shows: a sliver of photo, name, length and price. Tap one and it opens to the full ticket.</p>
        <p>The second style keeps tickets full size and piles each one under the last as you scroll, so the one you are reading is always whole.</p>
      </Variation>

      <Variation id="decks" n={2} title="Curated decks" frame={<Decks decks={shelves} />}
        good="Big catalogues people browse by feeling: hills, beaches, weekends, budget."
        cost="Places on the same shelf are only seen by swiping into it; the same place can appear on several shelves.">
        <p>The list becomes six themed shelves. Scrolling down only moves between shelves; each shelf swipes sideways through up to {8} places, with a counter.</p>
        <p>The postcard fan turns each shelf into a stack you flick through, which feels like shuffling postcards and takes even less space.</p>
      </Variation>

      <Variation id="passes" n={3} title="Horizontal boarding passes" frame={<Passes places={places} />}
        good="Any long list where people compare: search results, filtered lists, &quot;see all&quot;."
        cost="Smaller photos, so it sells the place less than a big image does.">
        <p>The same ticket turned on its side: photo on the left, name and line in the middle, and a torn-off stub with length and price. Three to four fit on a screen and nothing needs a tap to reveal.</p>
      </Variation>

      <Variation id="binder" n={4} title="Travel binder" frame={<Binder places={places} budget={budget} />}
        good="Photo-led browsing, where the picture does the selling."
        cost="Two narrow columns leave little room for text, so details move into the quick-peek sheet.">
        <p>Index tabs stay pinned at the top. Below, a two-column wall of postcards, the right column dropped a little. Tap a postcard for a quick peek with the full ticket, without leaving the list.</p>
      </Variation>

      <Variation id="map" n={5} title="Map and ticket strip" frame={<MapView places={places} />}
        good="People who think in places (&quot;something near Bali&quot;), and spotting trips a list would bury."
        cost="Harder to compare prices across the whole catalogue; best as a second view next to a list.">
        <p>Price pins on a dotted map, with a strip of tickets along the bottom. Tap a pin and the strip jumps to it; swipe the strip and the pin lights up and the map follows. Pins that crowd together merge into one that lists them all; all of India is one pin that opens the India map.</p>
        <p>Only coastlines are drawn, no borders.</p>
      </Variation>

      <Variation id="mix" n={6} title="Suggested mix" frame={<Combo places={places} decks={shelves} budget={budget} />}
        good="The Explore page: overview first, then a fast way down to six or eight places."
        cost="Three patterns on one page. They hold together because all three use the same ticket style.">
        <p>Quick filter pills pinned under the header. By default, the six shelves with compact 16:10 tickets. Tap a pill, or a shelf&apos;s &quot;See all&quot;, and the list switches to boarding passes.</p>
      </Variation>

      <Variation id="origami" n={7} title="Origami fold-out spines" frame={<Origami places={places} />}
        good="The full catalogue when people compare on price and length: every trip stays readable, six or seven to a screen."
        cost="Photos are only a slice until a spine is unfolded, so the list sells on facts first.">
        <p>Every trip is a folded boarding pass about 72px tall, showing a slice of its photo, the name, the length and the price. Nothing that matters for comparing is hidden.</p>
        <p>Tap a spine and it unfolds along its creases: the photo leaf hinges down, then the leaf with the line and the button, each with a crease shadow that fades as it lies flat. The one that was open folds shut.</p>
      </Variation>

      <Variation id="rolodex" n={8} title="Rolodex with a thumb dial" frame={<Rolodex places={places} />}
        good="Flipping through everything with one thumb, then shortlisting three or four to compare."
        cost="One card at a time, so it is worse for scanning than a list; best for people who enjoy browsing.">
        <p>One card in front with the next few peeking behind it. Slide your thumb along the tick-mark dial above the bottom bar to flip through all {places.length} trips, grouped by budget or by region. Each tick clicks softly.</p>
        <p>Swipe a card up (or tap &quot;Swipe up to shortlist&quot;) and it folds away into a shortlist of up to four, which opens as a side-by-side comparison.</p>
      </Variation>

      <Variation id="compass" n={9} title="Vibe compass" frame={<Compass places={places} />}
        good="People who do not know where they want to go, only how it should feel and what it can cost."
        cost="It hides most trips on purpose, and needs a fallback list for people who want to see everything.">
        <p>Filtering is the interface. Drag one puck across a pad of budget against pace, with trip length as chips, and the deck deals itself down from {places.length} trips to the handful nearby. Each dot on the pad is a trip, so you can see where they cluster.</p>
        <p>Once it is down to a few, swipe through them as a pile of postcards. If nothing is in reach it shows the three nearest instead of an empty screen.</p>
      </Variation>

      <section id="details" className="grid scroll-mt-32 gap-4" aria-labelledby="details-title">
        <h2 id="details-title">Three details for whichever layout wins</h2>
        <ul className="grid gap-3 md:grid-cols-3">
          {DETAILS.map(([title, text]) => <li key={title} className="surface grid content-start gap-2 p-5"><strong className="font-display text-lg">{title}</strong><p className="text-sm text-slate">{text}</p></li>)}
        </ul>
      </section>

      <section id="where" className="grid scroll-mt-32 gap-4" aria-labelledby="where-title">
        <h2 id="where-title">Where each could go</h2>
        <p className="max-w-3xl text-slate">A starting point to decide from. Any layout can work in any section; these are the ones that fit each section&apos;s length and job best.</p>
        <Table head={["Section", "Suggested layout", "Why"]} rows={FITS} />
      </section>
    </div>
  );
}

function Variation({ id, n, title, frame, good, cost, children }: { id: string; n?: number; title: string; frame: ReactNode; good?: string; cost?: string; children: ReactNode }) {
  return (
    <section id={id} className="grid scroll-mt-32 grid-cols-[minmax(0,1fr)] items-start gap-6 md:grid-cols-[minmax(0,1fr)_400px] md:gap-12" aria-labelledby={`${id}-title`}>
      <div className="grid content-start gap-4 md:sticky md:top-36">
        <h2 id={`${id}-title`} className="flex items-baseline gap-3">
          {n && <span className="grid size-10 shrink-0 place-items-center rounded-full bg-marigold text-lg text-[#10213f]">{n}</span>}{title}
        </h2>
        <div className="grid max-w-[60ch] gap-3 text-slate">{children}</div>
        {(good || cost) && (
          <dl className="grid max-w-[60ch] gap-3 sm:grid-cols-2">
            {good && <div className="surface grid gap-1 p-4"><dt className="font-semibold">Good for</dt><dd className="text-sm text-slate">{good}</dd></div>}
            {cost && <div className="surface grid gap-1 p-4"><dt className="font-semibold">Trade-off</dt><dd className="text-sm text-slate">{cost}</dd></div>}
          </dl>
        )}
      </div>
      {frame}
    </section>
  );
}

function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="surface overflow-x-auto">
      <table className="w-full min-w-[34rem] text-left text-sm">
        <thead><tr className="border-b border-line">{head.map((h) => <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]} className="border-b border-line last:border-0">
              {r.map((c, i) => i === 0 ? <th key={i} scope="row" className="px-4 py-3 font-semibold">{c}</th> : <td key={i} className="px-4 py-3 text-slate">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
