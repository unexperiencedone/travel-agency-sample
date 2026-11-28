# Website plan

Evidence is in [01-research.md](01-research.md). Everything here is a proposal.

## 1. Brand

- **Working name:** Foldaway (placeholder; domain and trademark not checked)
- **Tagline:** "One link. Whole trip."
- **Hero headline:** "Where do you want to feel next?"
- **Sub-line:** "Pick a mood. Get a trip with every rupee shown. Real planners, on call."
- **Voice:** warm, short, specific. No "sooper deals", no fake urgency, no invented counters or reviews.

## 2. Selling proposition: the Foldlink

Every enquiry becomes one private web page that "unfolds" as the trip progresses. No app to install.

| Stage | What the link shows |
|---|---|
| Quote | Day-by-day plan and an itemised total: stay, transport, fees, service charge, GST, TCS |
| Tweak | Swap hotel, add a day, remove an activity; price updates and shows the difference |
| Group | Friends open the same link, vote, and each pays their share; money status visible to all |
| Visa | Per-person document checklist, upload, status timeline |
| Trip | Today's plan, vouchers (saved offline), one-tap WhatsApp to the planner |
| After | Receipts, photos, rebook |

**Why this one:** it targets hidden charges, group money friction and distrust of online agencies at once, and it puts the emphasis on online service.
**Honest limit:** group voting and split payment exist elsewhere. Our claim is the combination.
**Needs the business to agree:** itemised service charge, quote validity period, refund rules, planner response time.

## 3. Tour guide: a paper plane

| Option | Verdict |
|---|---|
| Car | Fits road trips only; odd for flights and cruises |
| Floating widget | Useful but has no personality; easy to mistake for a chat ad |
| **Paper plane** | **Recommended.** Matches "fold/unfold", tiny as SVG, draws a route line, recognisable at 24 px |

**"Pip", the plane, combined with a widget:**
- Hero: Pip unfolds from a sheet and draws a dashed flight path.
- Scroll: follows the path down the page, marking each section as a stop.
- Dock: lands in the bottom bar as "Ask Pip" (search, help, WhatsApp handover).
- Context: refolds into a boat (cruise), car (road trip) or train (rail).
- States: loading, empty results, success (a stamp), error.
- Limits: never covers content or buttons, no unprompted pop-ups, can be hidden, static under reduced motion, never the only way to do anything.

## 4. Visual direction: "boarding pass meets origami"

| Token | Hex | Use | Contrast checked |
|---|---|---|---|
| Ink | `#10213F` | Text | 15.1:1 on Sky |
| Sky | `#F6F8FC` | Background | |
| Flight blue | `#2447E8` | Primary action, links | White 6.7:1 |
| Sunset | `#FF7A4D` | Accent | Ink 6.2:1 (use ink text) |
| Palm | `#0B7A61` | Paid, approved | White 5.3:1 |
| Marigold | `#FFD25A` | Highlights | Ink 11.2:1 |
| Slate | `#52607A` | Secondary text | 6.0:1 on Sky |

- **Type (downloaded):** Bricolage Grotesque (headings), Instrument Sans (body), Caveat (Pip's notes only). Check that the rupee sign renders from the latin-ext files.
- **Motifs:** fold creases, perforated ticket edges, passport stamps, dashed routes.
- **Photography:** large and warm, one colour grade across all sources.

## 5. Mobile experience

```
┌──────────────────────────┐
│ Foldaway          ☰      │
│ Where do you want        │
│ to feel next?            │
│ [Slow] [Wild] [Romantic] │  mood chips
│ ┌──────────────────────┐ │
│ │ swipeable trip card  │ │  photo, 5N/6D, from ₹
│ └──────────────────────┘ │
│        - - ✈ - -         │  Pip's route
├──────────────────────────┤
│ Explore Trips ✈Pip Visa Help│  thumb-zone dock
└──────────────────────────┘
```

- Bottom dock; primary action always within thumb reach.
- Search as a 3-step bottom sheet: who, when (month or exact dates), budget.
- Destination cards that unfold into detail (shared-element transition, plain fade as fallback).
- Sticky price bar on trip pages with "See breakdown".
- Targets at least 44 px, visible button alternatives for every swipe, 16 px inputs, correct keyboards.
- Quote form: 4 fields first, details later; progress saved.
- Offline vouchers; installable web app in a later phase.
- Dark mode.

## 6. Sitemap

Home · Explore (mood, destination, traveller type, budget) · Trip detail · Plan my trip · Foldlink (private) · Visa hub and country pages · Services (flights and hotels, insurance, forex, group and corporate, consultation) · Deals · Stories and guides · About and verification · Contact · Policies (privacy, cancellation, terms)

**Home order:** hero and mood finder → trending trips → how the Foldlink works (interactive demo) → destinations (India / World) → services → traveller types → real planners and proof → FAQ → call to action.

## 7. Catalogue for launch

- **Domestic:** Kerala, Rajasthan, Goa, Himachal, Ladakh, Andaman, Varanasi
- **International:** Thailand, Vietnam, Bali, Dubai, Singapore, Maldives, Sri Lanka, Japan, Switzerland, Paris
- **Collections:** Honeymoon, Family, Friends, Solo, Seniors, Spiritual, Short breaks, Visa-easy (verify entry rules before publishing)

| Plan | For | Includes |
|---|---|---|
| **Sketch** (free) | Exploring | Itinerary draft, itemised estimate |
| **Fold** (standard package) | Most trips | Booking, Foldlink, visa checklist, chat help |
| **Fold Plus** | Complex or premium trips | Dedicated planner, video consult, priority help, visa document review |

Fees and benefits are for the business to set. Sample prices on the demo must be labelled as samples.

## 8. Technology

- Next.js (App Router), TypeScript, Tailwind CSS
- Motion for UI transitions; GSAP only for the scroll route; Pip as SVG first, Rive later if needed
- Content in typed local files for the demo; database and CMS in phase 2
- Payments (e.g. Razorpay), WhatsApp, auth, storage: phase 2, chosen then
- Hosting on Vercel or your existing host

**Quality targets:** LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1, WCAG 2.2 AA, tested at 360 px width. Awards depend on juries; these targets are what we control.

## 9. Phases

| Phase | Deliverable | Rough effort |
|---|---|---|
| 1 | Design system, Pip, home page mockup for approval | 2–3 days |
| 2 | Front-end demo: home, explore, trip, plan flow, sample Foldlink (no real payments), visa hub | 5–8 days |
| 3 | Polish: motion, accessibility, performance, SEO | 2–3 days |
| 4 | Production: database, accounts, payments, uploads, admin, legal pages | 3–6 weeks, scoped separately |

## 10. Assets

| Folder | Contents |
|---|---|
| `assets/images/` | 101 original JPEGs with `photo-manifest.json` |
| `assets/web/` | 800 px and 1600 px-max WebP copies |
| `assets/fonts/` | 3 variable fonts (latin and latin-ext) |
| `assets/icons/` | Lucide icons |
| `assets/licenses/` | Font and icon licences |
| `assets/CREDITS.md` | Licence, creator and source for each photo |

- Many photos are CC BY or CC BY-SA and need visible credit. The ones used on the site are credited at `/credits`.
- Some images are weak for hero use. Before launch, replace them with the agency's own or paid stock photography.
- Not collected: video, 3D models, partner logos. Pip will be drawn as original artwork.

## 11. Decisions needed

1. Market and city (assumed India) | yes for India
2. Agency name (or keep Foldaway for the demo) | go for the demo but remember to keep way for production keep endpoints exposed and already set in so we can just start by switching 
3. Approve the Foldlink and the paper plane | the idea is awesome its approved
4. Demo only, or production with payments | demo now, with production endpoints ready to switch (taken from answer 2)

## 12. Build status

The demo (phases 1 to 3) is built: 49 destinations, Foldlink, Pip, planner, visa hub and services. See [API and going live](03-api.md).

Changes from this plan: motion uses Motion only (no GSAP), icons are Phosphor, Pip appears as a help button on phones.

Home entrance and tour (added 28 November 2026): Pip glides in from the top right, unfolds into the opening page, folds again on scroll, flies a curly zig-zag route on all screen sizes while sections arrive beside it, and lands on the enquiry form. The entrance plays once per browser session and any click, key or scroll skips it. Reduced motion, "Animations" off or "Show Pip" off give a plain static page. This replaces the section 3 limits on covering content: the route runs in margins and gaps, but on narrow screens the plane and the dismissible tour note can pass over content. "Scroll to explore" was added at the requester's direction. Not built: offline vouchers, installable offline support, Deals, Stories and guides, receipts as downloads, and the "After" stage (photos, rebook). Production (phase 4) is not started.

Hero revision (28 November 2026): the entrance is now one continuous curved flight (about 3.2 seconds) with a dashed trail, touchdown and unfold. The opening sheet is textured, torn-edged paper with the main fold at the left, left-aligned text, mood chips, draggable postcards with Shuffle (a swipeable card on phones), a pointer tilt and "Fly in again". Yellow is now the main button colour; blue remains for links and focus outlines (this changes the section 4 colour roles). Pip's nose turns around when the reader scrolls up.

"Popular right now" is a drawer cabinet: eight place names stacked on the left, and the selected drawer slides out beside them, so phone readers do not scroll through a long card list. The India and world buttons are unchanged. Tour notes now close by themselves after five seconds.

Phones (below 640px) use a smaller type scale. Buttons are 40px and chips 36px tall visually, with an invisible margin that keeps the touch target at about 44px. Form fields stay at 16px text to prevent iPhone zoom.

Page changes use the browser View Transitions feature: the new page slides in from the right or left according to tab order, while the header and bottom bar stay still. Browsers without the feature, and readers with animations off, get an instant change.


The home page "Start with a mood" cards have a button on each side instead of a scrollbar; swiping still works.

On phones the opening sheet shows three places for the chosen mood (two or one on very short screens). Swipe or press the round button for others.

"Who is coming along?" on phones (below 768px) is an old pixel-art trail sign: clean weathered boards with grain, knots and cracks, rope threaded through each board. The art is drawn at 2px per art pixel on a phone and saved 4 times larger, so it stays crisp at any width (assets/pixel/generate.py). Lettering is Pixelify Sans, cut into the wood. Wider screens keep the five arch photo cards.

Night mode uses neutral greys with no blue or purple cast (page #141414, panels #1f1f1f and #2a2a2a). Links and focus rings use a light grey accent; checkboxes, sliders, the current page in the menus and the main buttons use marigold.

Sound: chimes, effects and music are synthesised in the browser (src/lib/sound.ts), so there are no audio files. It is on by default and starts with the first tap or key press (browsers allow audio no sooner). The speaker button in the header mutes it all; the help sheet has separate switches for effects and music. Sign boards knock on their own notes, main buttons chime, moving to another page makes a paper swish, other buttons tap, Pip's plane whooshes at each tour stop, and saved plans and sent requests ring a short arpeggio. The music is a slow, quiet loop of four chords (D, B minor, G, A) with a soft pad and bells from the D major pentatonic scale, kept well below the sound effects. Audio pauses when the tab is hidden.

Card layouts lab: /lab/cards (not linked from the site) shows nine ways to fit many cards on a phone, side by side with the current tall cards, each in a phone-sized frame that measures cards on screen and screens of scrolling as it is used: ticket wallet, curated decks (row or postcard fan), horizontal boarding passes, travel binder, map with a ticket strip, a suggested mix, origami fold-out spines, a rolodex flipped by a thumb dial (swipe up to shortlist and compare), and a vibe compass that narrows the deck by budget and pace. Its dotted maps come from Natural Earth coastlines (no borders), drawn by assets/lab/dot-maps.mjs.

Explore is now a map: price pins on the dotted map (coastlines only) with a ticket strip along the bottom, cheapest first; all of India is one pin on the world map that opens the India map. The only filters sit in one bar: a mood menu (not a native select) with a live count per mood, and the budget per person as a slider with an editable ₹ amount. The amount applies on leaving the box or pressing Done, never per keystroke, opens the number pad, and is clamped to the cheapest and dearest trips (above the dearest means any budget). Who-is-going from the home page shows as a removable chip. A Passes view shows the same places as origami passes. On a phone the map and its strip fit between the header and the bottom bar. The home page's "Popular right now" drawers are replaced by two shelves (hills, coast; beach places stay on the coast shelf so they do not repeat), each "See all" opening Explore on that mood. "Who is coming along?" sits just above them as a row of five round photos (the wooden trail sign is retired): choosing a group narrows both shelves right below and shows a removable chip; tapping it again clears it. "Everything around the trip, online" is a 2 × 3 grid on phones (all six on one screen) and keeps the mosaic on wider screens.

Picker: a tab on the right edge, halfway down, tap only (a drag from that edge is the phone's Back gesture). It opens a drawer with every destination as a two-column grid, quick chips at the top and the trip on show highlighted. On Explore the tab is always there and tapping a card closes the drawer and shows that trip on the map (clearing filters that hide it). Elsewhere it appears with the first pick and leaves with the last. Whenever anything is picked, the tab shows the number picked and the drawer opens on the picks to compare. Picks, up to four, are kept on this device (foldaway:picks).

Fixed plans: a trip made on the plan page is saved on this device (foldaway:plans) and shows on the home page and on the Foldlink page (/foldlink, the Foldlink tab; the sample trip and the home demo are gone) as a folded boarding pass. Unfolding grows its own photo slice into the full picture (one image element, never a second copy), then folds out per person, paid and left to pay, and a link to the Foldlink. The trip page keeps those numbers current. Snapshots only, so a trip the demo server has forgotten still shows here but its link may not open.

Similar places on each trip page are a ticket wallet of origami passes: the four folded passes tuck into each other (256px for all four on a phone, down from about 3.2 screens of tall cards), and tapping one unfolds it in place with the same single growing photo; the passes below slide down and leave a gap so nothing covers its buttons. Explore's Passes view uses the same pass (src/components/PlacePass.tsx).

On phones and tablets (below 1024px) only the home page keeps the full header. Every other page shows a small "Home" link fixed in the top left corner instead, since the bottom bar already holds the navigation; the page gains the header's height (the Explore map is about 60px taller). Wide screens keep the header everywhere. The sound switches stay in the help sheet (Ask Pip).

Plan my trip starts with the place (four steps: Where to, Who is going, When, Your style). Step one is a searchable list instead of a dropdown: type to narrow by name or area, filter by India or International, picks listed first, each row with photo, area, length and price per person; one tap (or Enter on the search) chooses and moves on, and later steps show the chosen place with a Change button. The price bar appears only once a place is chosen, and each step opens at its top. Coming from a trip page, the place is already chosen and the plan opens on Who is going. On phone pages without the header, a small Plan my trip button sits in the top right, opposite Home, and carries the place from a trip page.

Opening and closing are animated: FAQs and service panels grow to their height and fade in (with a + that turns to ×), and sheets slide up from the bottom on phones (fade and rise on wider screens) and slide away on close. Reduced motion and "Animations" off make them instant; browsers without the newer CSS simply open at once.

