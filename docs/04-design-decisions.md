# Design decisions

How the demo got to where it is (27–29 November 2026), and why. Each decision gives what was chosen, the reason, and what it replaced. Where a decision was later reversed, both are recorded. Evidence lives in [01-research.md](01-research.md), the original proposal in [02-plan.md](02-plan.md).

Most of the site is used on a phone (mobile is the largest access segment in Indian online travel, see research §1), so phones were the design target and wider screens were adapted from them, not the other way round. Section 2 shows how the experience was raised step by step; section 5 collects the phone rules in one place.

## 1. Foundations

| Decision | Why | Notes |
|---|---|---|
| India market, prices in ₹ per person, `5N / 6D` style | Confirmed by the client (plan §11) | Indian digit grouping everywhere (₹1,31,862) |
| The site's job: prove we are real, show the full price, start a quote in under a minute, keep the traveller on one link | Research §2: fake UPI pages, hidden charges, a preference for humans on big trips | Every later choice was checked against this |
| Selling point: the **Foldlink**, one private page per trip | Answers hidden costs, group money friction and distrust together | Not marketed as a first: group voting and split pay exist elsewhere (research §8) |
| Guide: **Pip, a paper plane** | Matches "fold/unfold", draws a route, readable at 24px; a car only suits road trips, a plain widget looks like a chat ad | Approved by the client |
| Look: "boarding pass meets origami" | Creases, torn and perforated edges, dashed routes and stamps carry the fold idea without extra imagery | |
| Voice: warm, short, specific; no fake urgency, counters or reviews | Competitors' crowded, discount-first pages were the weak point (research §3) | Sample prices are labelled as samples |
| Demo now, production endpoints ready to switch | Client answer to plan §11 | The site only calls its own `/api/v1`; see [03-api.md](03-api.md) |

## 2. How the experience was raised, round by round

Each round started from the previous one seen on a phone, usually with the client's reaction to it, and fixed the biggest thing that still got in the way. The direction over time: from **showing everything** to **showing the next step**.

| Round | What we noticed | What changed | Effect |
|---|---|---|---|
| 1. Complete | Nothing to react to yet | Built the whole demo from the plan: 49 places, Foldlink, Pip, planner, visa hub, services | Every feature existed, but the site was long and felt like any agency |
| 2. Character | The first seconds were forgettable | Pip's entrance flight, the torn-paper hero, one continuous curved route, marigold main buttons | The site has a recognisable personality before anything is read |
| 3. Friction | Small controls fought the thumb | Arrows instead of a scrollbar on mood cards, 44px touch targets, 16px inputs, a phone type scale, tour notes that close themselves, sliding page changes with a still dock | Fewer missed taps and no surprise zooming |
| 4. Length | Phone pages ran for many screens | Three places in the hero instead of a card stack, a drawer cabinet instead of a long trip list | Less scrolling, but still a lot of content per page |
| 5. Feel | Night mode looked blue and muddy; the site was silent | Neutral greys with marigold accents; synthesised sound that starts on first tap and mutes in one place | Polish that rewards attention without forcing it |
| 6. Measure | Layout choices were being argued by taste | The card lab: nine list layouts in phone frames that count cards on screen and screens of scrolling | Decisions taken on numbers; three lab ideas made it into the site |
| 7. Restructure | The site listed things but did not follow how people decide | Rebuilt around one path: **browse** (two home shelves) → **compare** (picker drawer) → **find on the map** (Explore) → **decide** (plan) → **keep** (fixed plans and the Foldlink page) | Each page now has one job and hands over to the next |
| 8. Cut | Too many filters, a sample trip mixed with real ones, all 49 places on the home page | Filters down to mood and budget, the demo Foldlink removed, home down to two shelves | Shorter pages and nothing that pretends |
| 9. Details from use | Things felt slightly off in the hand | One photo that grows instead of two, smoother springs, the picker opens on your picks and shows their count, the budget applies when you leave the box, the map lifted clear of the dock, no stray focus ring after a tap | The interactions feel finished rather than functional |
| 10. Coherence | Two home sections no longer fitted the rest | Services as a 2 × 3 grid on phones; the wooden sign replaced by round photos that filter the shelves in place | The home page reads as one designed piece |

What made it work:
- **Real phone widths every round.** Each change was checked at 375–390px in light and dark mode before it was shown.
- **Remove before adding.** Rounds 4, 8 and 10 mostly took things away.
- **One job per screen.** When a section did two jobs (browse and filter, sample and real), it was split or cut.
- **Fix the feel last, but fix it.** Rounds 5 and 9 changed no features and are the ones people notice.

## 3. Visual system

- **Colour roles.** Ink text on Sky, all pairs checked for contrast (plan §4). In the hero revision **marigold became the main button colour** and blue moved to links and focus rings, because yellow buttons stood out against the photos and the blue page accents.
- **Night mode** uses neutral greys (#141414, #1f1f1f, #2a2a2a) with no blue or purple cast; links and focus use light grey, and primary actions, sliders and the current page use marigold. A blue-tinted dark mode looked muddy next to warm photos.
- **Type.** Bricolage Grotesque for headings, Instrument Sans for text, Caveat only for Pip's handwritten notes so the hand-lettering means "Pip is talking".
- **Icons** are Phosphor (instead of the planned Lucide) for the duotone weight that suits the paper look.
- **Motion** uses Motion only; GSAP was dropped because one library covers the scroll route and the UI transitions. Springs are given as a visual duration and a small bounce so paper feels light, not rubbery.
- **Sound** is synthesised in the browser, so there are no audio files to load. It starts only after the first tap (browsers require it), mutes from one header button, and pauses when the tab is hidden.
- **Reduced motion** and the "Animations" switch give a static page; nothing is only reachable through an animation.

## 4. Home page, from start to now

| Stage | Decision | Why |
|---|---|---|
| Entrance | Pip glides in, unfolds into the opening sheet, then flies a zig-zag route down the page with sections arriving beside it. Plays once per session; any tap, key or scroll skips it | A memorable first second that never blocks someone in a hurry |
| Hero | Torn-edged paper sheet, left-aligned, mood chips, draggable postcards with Shuffle | "Where do you want to feel next?": 81% choose by feeling (research §2) |
| Mood cards | Side arrow buttons instead of a scrollbar | Scrollbars looked broken on paper; swiping still works |
| Popular trips | First a drawer cabinet (names stacked, one drawer open) | Avoided a long card list on phones |
| Card lab | Nine layouts built side by side at `/lab/cards`, each in a phone frame that **measures cards on screen and screens of scrolling** | Choosing a list layout by numbers, not by taste. Kept as a reference, not linked from the site |
| Shelves | Drawers replaced by **two shelves only** (Misty hills, Coastal), each ending in "See all on the map" | All 49 places made the page too long; two interesting shelves are a taster, the map holds the rest. Beach places stay on the coast shelf so nothing repeats |
| Demo Foldlink | Removed, with every "see a sample" link | A fake trip next to real ones confused what was yours |
| Fixed plans | Trips you actually made appear first, as folded boarding passes | Your own trip is the most relevant thing on a return visit |
| Services | 2 × 3 grid on phones, mosaic on desktop | Six stacked photo tiles took about 1.6 screens; the grid fits all six on one (432px) and nothing needs a tap to be read |
| Who is coming along? | Pixel-art trail sign, then **retired**. Now a row of five round photos placed **above the shelves**, filtering them in place | The wooden texture clashed with the paper look, and as a separate section it sent people away to Explore. Above the shelves, the change happens right under your thumb |

## 5. Mobile decisions

### Layout and reach

| Rule | Detail | Why |
|---|---|---|
| Bottom dock | Explore, Foldlink, Ask Pip (raised centre), Visa, Services | Primary navigation in the thumb zone |
| Header only on home | Other pages show a small "Home" link in the top left corner | The dock already navigates; a full header on every page cost 64px of every screen |
| Pip on phones | A help button in the dock rather than a free-flying guide | A plane crossing small screens covers content |
| Tour notes | Dismissible, close themselves after five seconds | On narrow screens the note can pass over content, so it must never linger |
| One screen per job | The Explore map and its strip fit between the header and the dock (`100dvh − 23rem`, at least 400px) | Measured: the strip previously sat under the dock |
| Peeking rows | Shelf cards are 74% wide, map tickets 84% | The next card showing is the signal that the row swipes |
| Position counters | "1 / 6" beside each shelf on phones | Tells you how far a row goes without a scrollbar |
| Hero cards | Three places for the chosen mood, two or one on short screens | The hero must not push everything below the fold |
| No horizontal page scroll | Checked at 375px and 390px on every change | |

### Touch

| Rule | Detail | Why |
|---|---|---|
| Targets | Buttons 40px and chips 36px visually, with invisible margin to about 44px | Compact look without missed taps |
| Every swipe has a button | Mood arrows, Shuffle, pick buttons on cards, World/India chips | Swipes are invisible and inaccessible on their own |
| Picker tab is tap only | No drag-to-open from the right edge | A drag from the screen edge is the phone's Back gesture |
| Pick button sits outside the card link | Overlaid on the photo or ticket | A tap on "Pick" must never open the trip |

### Typing

| Rule | Detail | Why |
|---|---|---|
| 16px form text | All inputs | Smaller text makes iPhone zoom the page |
| Right keyboard | Budget box uses the number pad with a Done key | No switching keyboards to type an amount |
| Apply on leave, not per key | The budget applies on leaving the box or pressing Done, then snaps to the cheapest and dearest trips; above the dearest means any budget | Typing 1, 15, 150, 15000 would make the map jump four times |
| Phone type scale | Smaller headings below 640px | Desktop headings wrapped into five lines |

### Page by page

- **Explore** became a **map with a ticket strip** (from the lab). Price pins on a dotted coastline map, cheapest first; all of India is one pin that opens the India map, because 20 Indian pins on a world map overlap into a blob. Tapping a pin brings its ticket up; swiping the strip lights the pin and pans the map. A **Passes** view lists the same places as origami passes for people who prefer a list.
- **Filters** were cut to **mood and budget** in one bar, 35% / 65% with a divider. Mood is a custom menu with a live count per mood (not the native select, which opens a full-screen wheel on phones and hides the counts). Budget is a slider plus an editable ₹ amount. The old row of filter chips took two lines and pushed the map down.
- **Picker** is a tab on the right edge, halfway down. It opens a drawer at 82% width (the page still shows behind it, so you know where you are) with a two-column grid of photo, name and price, quick chips at the top, and the trip on show highlighted. On Explore, tapping a card closes the drawer and shows that trip on the map, clearing any filter that hides it. Elsewhere the tab appears with the first pick and leaves with the last. Whenever something is picked, the tab shows the count and the drawer opens on the picks, with a price bar per pick and the lowest marked. Up to four picks, kept on the device.
- **Fixed plans** are **origami boarding passes**. Unfolding grows the pass's own photo slice into the full picture: one image element, never a second copy (an early version showed two images and read as a glitch). The fold, the photo and the list around it move as one spring, and the opened pass scrolls itself into view.
- **Similar places** on trip pages became a **ticket wallet of origami passes**. Folded, the four passes tuck into each other so all four fit in 256px (the tall cards took about 3.2 screens). Tapping one unfolds it in place with its single growing photo; the passes below slide down and stop tucking, so nothing covers its buttons. It is the same pass as Explore's Passes view, so a place looks the same wherever it appears.
- **Plan my trip** starts with the place, because length, price and add-ons all depend on it. A searchable list replaces the dropdown (a native select of 49 names on a phone is a long wheel with no photos or prices): search, India/International chips, your picks first, one tap to choose. A trip page passes its place in, so that plan opens on the next step.
- **Open and close** are animated everywhere they happen: FAQs and service panels grow and fade, sheets slide up and away. Instant jumps made it hard to see what had changed.
- **Foldlink tab** now opens `/foldlink`, a list of your real trips with an empty state that leads to "Plan my trip", instead of a sample trip.
- **Page changes** slide left or right by tab order while the header and dock stay still (View Transitions), with an instant change as the fallback.

## 6. Accessibility decisions

- Menus and toggles carry real states (`aria-pressed`, `aria-expanded`, listbox and options), and the mood menu works with arrow keys, Enter and Escape.
- Focus returns to the picker tab only after closing with Escape, so a tap close does not leave a focus ring on screen.
- Live counts ("6 places, cheapest first") are announced as status text.
- Sections added after load (fixed plans) are not part of Pip's tour, because the tour hides tour sections until they are revealed and would have hidden them for good.

## 7. Reversed or retired

| Was | Now | Reason |
|---|---|---|
| Drawer cabinet of popular trips | Two shelves plus the map | Fewer places on the home page; the map shows everything |
| Pixel-art trail sign (phones) and photo arches (desktop) | One row of round photos above the shelves | Wood clashed with paper; the section sat apart from browsing |
| Sample Foldlink and home demo | Your own trips, saved on the device | Real beats sample once someone has planned |
| Many Explore filters | Mood and budget | Enough to narrow 49 places; anything more pushed the map off screen |
| GSAP for the scroll route | Motion only | One library |

The trail sign's files (`TrailSign.tsx`, `Reveal.tsx`, the pixel art, its styles, sound and font) are still in the repository, unused, until the client decides whether to keep them.

## 8. Open

- Offline vouchers, installable app, Deals, Stories, downloadable receipts and the "After" stage are not built.
- Picks and fixed plans live only on one device; accounts are phase 4.
- Photos are partly CC BY / CC BY-SA and need replacing with the agency's own before launch.
- No real-user testing yet: every phone decision here is checked in a browser at 375–390px, not with travellers.
