# Travel agency research (27 November 2026)

**Assumption:** the agency is India-based and sells to Indian travellers in INR. No market was given. If this is wrong, sections 3, 5 and 6 need redoing.

**How reliable this is:** figures come from web search summaries of mostly secondary sources (news, analyst teasers, vendor blogs). They are good enough to set design direction. Verify any number before it appears on the live site.

## 1. Market

| Finding | Source |
|---|---|
| India's online travel agency market is forecast to reach Rs 3,835 billion by FY28, about 13% a year | [Motilal Oswal via ANI](https://aninews.in/news/business/indian-online-travel-agency-market-to-reach-rs-3835-billion-by-fy28-outpacing-global-growth-motilal-oswal20260618131205/) |
| Online share of the travel market rose from 33% (FY20) to 42% (FY26) | [VIDEC via TravTalk](https://travtalkindia.com/india-travel-market-navigates-disruptions-sustains-growth-momentum-videc-report/) |
| Mobile is the largest access segment; apps were 81.3% of MakeMyTrip key-brand transactions in FY26 | [Mordor Intelligence](https://www.mordorintelligence.com/industry-reports/online-travel-market-in-india) |
| UAE and Saudi Arabia took 33.5% of departures Jan–Aug 2026; Vietnam arrivals +33%, Philippines +32%, Japan and South Korea +19% | [WiT](https://www.webintravel.com/indias-outbound-travel-shifts-as-gcc-holds-asian-destinations-gain-ground/), [TTN](https://www.ttnworldwide.com/ArticleTA/490067/asian-destinations-gain-ground-as-indian-outbound-travel-market-diversifies_colon-videc) |
| Domestic: Himachal, Goa, Rajasthan, Sikkim remain popular | [Deccan Herald](https://www.deccanherald.com/india/karnataka/bengaluru/bengaluru-overtakes-delhi-as-indias-top-domestic-flight-destination-for-year-end-travel-4232514) |

## 2. How a website helps an agency

- AI chatbot use for international trip planning went from 10% (2024) to 24% (2026), yet surveys show a preference for humans on important trips ([Luxury Travel Advisor](https://www.luxurytraveladvisor.com/your-business/how-luxury-travel-advisors-compete-ai-trip-planning-doubles), [AI trust round-up](https://www.travelerstoday.com/articles/60573/20260723/ai-travel-recommendations-distrusted-most-travelers-multiple-reports-find.htm)). Trust figures conflict widely between surveys.
- Booking.com's 2027 predictions, as reported: 81% would choose a destination by how they want to feel ([Forbes](https://www.forbes.com/sites/alexledsom/2026/10/27/2027-travel-trends-paradox-shows-travelers-want-more-and-less/)). This supports a mood-based finder.
- Fake travel pages collecting non-refundable UPI payments are a reported problem ([example](https://travelsagaholidays.in/blog/thailand-scams-to-avoid-for-indians-in-2026/)). A site with verifiable registration, address, reviews and receipts is itself a selling point.
- Unexpected costs (forex markup, fees, taxes) are a recurring complaint in commercial blogs ([example](https://xotik.in/hidden-charges-in-international-travel/)).

So the site's jobs are, in order: **prove we are real, show the full price, get a quote started in under a minute, and keep the traveller on one page until they are home.**

## 3. Competitors

Read directly from their homepages. Black Tomato (403) and WanderOn (429) could not be read. Several pages were only partly read.

| Brand | Headline wording | Offer structure | Starting prices seen | Trust device |
|---|---|---|---|---|
| [PickYourTrail](https://pickyourtrail.com/) | "Customize your sooper hit holiday" | Custom builder; filter by Couple / Family / Friends / Solo / Seniors | Bali ₹43,854; Thailand ₹30,400 | Ratings, "143+ trips booked last week" |
| [Veena World](https://www.veenaworld.com/) | "We Plan It. You Just Show Up." | Group tours; Women's, Seniors', Honeymoon specials | Kerala ₹41,000; Europe ₹1,20,000 | Tour managers, review counts |
| [Thomas Cook India](https://www.thomascook.in/) | "Save Up to 30% on holidays!" | Holidays, forex, flights, hotels, cruise, insurance, gift cards | Bali ₹21,400; Europe ₹83,300 | Legacy (1881), loyalty points |
| [Intrepid](https://www.intrepidtravel.com/) | "Real and remarkable small group trips worldwide" | Styles: Basic / Original / Comfort / Premium | USD pricing | B Corp, ratings on cards |
| [G Adventures](https://www.gadventures.com/) | "Travel your heart out" | Travel styles, rail, festivals, private | Not captured | Lifetime Deposits, loyalty club |
| [Atlys](https://www.atlys.com/) | "On Time or 100% money back" | Visa only, one card per country | Fees not shown in the read | A single measurable promise |

Prices are listing snapshots with differing inclusions, so they are not comparable like for like.

**What works:** traveller-type filters, "from ₹X per person" on cards, themed collections, one concrete promise (Atlys).

**What is weak (my judgement):** crowded homepages, discount-first headlines, "from" prices without clear inclusions, inconsistent trust numbers on the same page (seen on Veena World and PickYourTrail), enquiry forms as the main online step.

## 4. Services that can be sold or delivered online

| Service | How it works online | Build effort | Note |
|---|---|---|---|
| Holiday packages (fixed and custom) | Browse, tweak, quote, pay deposit | Medium | Core revenue |
| Visa assistance | Checklist, upload, status tracker | Medium | Never promise approval; embassies decide ([context](https://visanow.in/on-time-guaranteed.html)) |
| Flights and hotels | Request-a-quote first; live API later | Low, then high | Live inventory needs a supplier contract |
| Travel insurance | Plan comparison via partner | Medium | Check IRDAI rules for who may sell |
| Forex and forex card | Rate request via partner | Low | Needs an RBI-authorised partner |
| Group, corporate, MICE | Brief form and proposal link | Low | |
| Honeymoon, family, seniors, pilgrimage | Themed collections | Low | |
| Transfers, cabs, rail, activities | Add-ons inside a trip | Low | |
| Video consultation | Calendar booking | Low | Answers the human-trust finding |
| Trip documents and 24x7 help | Trip page plus WhatsApp | Medium | |
| Gift cards, EMI | Payment gateway | Low to medium | |

## 5. Wording and plans

**Category language in use:** "Customise", "Group Tours", "Escorted", "Guaranteed departures", "Honeymoon", "Family", "Women's Special", "Seniors' Special", "Visa free destinations", "Trending destinations", "From ₹X per person", "5N/6D", "Enquire Now", "Get Quote", "Request a Callback".

**Honeymoon budget guide (per couple, 6–7 days, [one blog](https://www.excitingtales.com/blog/what-couples-actually-spend-on-an-international-honeymoon-india-budget-guide-2026)):** Vietnam ₹1.1–1.6 lakh, Thailand ₹1.3–1.9 lakh, Dubai ₹1.5–2.1 lakh, Europe ₹3.0–4.2 lakh.

## 6. Compliance to confirm with a professional

| Item | What sources say |
|---|---|
| TCS on overseas tour packages | Flat 2% from 1 April 2026 ([source](https://tripcabinet.com/blog/tcs-on-foreign-travel-tour-packages-2026)); one older page still shows 5%/20% |
| GST for tour operators | 5% without most input credit, or 18% with it; treatment of international packages is disputed ([source](https://taxguru.in/goods-and-service-tax/gst-domestic-international-tours-key-rules-traveller.html)) |
| DPDP Rules 2025 | Core consent and security duties from 13 May 2027 ([source](https://www.tcsa.in/resources/dpdp-rules-2025-implementation-roadmap)) |
| Passport uploads | Sensitive in practice: encryption, access control, deletion schedule |
| Registrations | Ministry of Tourism / IATA / TAAI: show only what the agency actually holds (rules not researched) |

## 7. Design, mobile and motion

- I found **no travel-agency winner** in the 2026 Awwwards results searched. This does not prove there is none.
- Baymard's detailed travel UX findings are paywalled ([benchmark](https://baymard.com/blog/travel-accommodations-ux-benchmark-2026)). The mobile rules in the plan are design practice, not cited research.
- Core Web Vitals targets: LCP ≤ 2.5 s, INP ≤ 200 ms ([web.dev](https://web.dev/articles/defining-core-web-vitals-thresholds)), CLS ≤ 0.1.
- Motion: respect `prefers-reduced-motion`, offer a toggle, avoid heavy parallax ([Smashing Magazine](https://www.smashingmagazine.com/2020/09/design-reduced-motion-sensitivities)).

## 8. Group travel and the selling-proposition gap

- A June 2026 US survey (CIT Bank/Harris, vendor-sponsored) reports 82% would rather overpay than discuss money on group trips; a UK poll also shows friction ([72Point](https://talkingpoints.72point.com/2026/11/money-washing-up-and-what-to-do-cause-the-most-friction-on-group-holidays/)). No India-specific data was found.
- Group voting and pay-your-share **already exist**: [Travafa](https://www.travafa.com/) (India) and [Pindrop](https://pindroptravel.com/guides/split-payments). Our idea must not be marketed as a first. The opening is combining it with an agency's itemised price, visa tracking and human help on one link. This is untested.

## Not covered

Skyscanner and Expedia 2027 reports, Rive or mascot-specific UX research, browser support for newer CSS animation features, insurance and forex licensing rules, and customer interviews.
