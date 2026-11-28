export const PLANS = [
  { name: "Sketch", for: "For exploring ideas", includes: ["Draft day-by-day plan", "Itemised estimate", "Shareable Foldlink"], featured: false },
  { name: "Fold", for: "For most trips", includes: ["Everything in Sketch", "Booking handled for you", "Document checklist", "Chat help"], featured: true },
  { name: "Fold Plus", for: "For complex or premium trips", includes: ["Everything in Fold", "A dedicated planner", "Video consultation", "Visa document review"], featured: false },
];

export const FAQ = [
  { q: "What is a Foldlink?", a: "A private web page for one trip. It holds the plan, the itemised price, group votes, each person's share, documents and receipts." },
  { q: "Who can see my Foldlink?", a: "Anyone you send it to. Treat it like a ticket and share it only with people on the trip." },
  { q: "Are these real prices?", a: "No. This is a demonstration with invented sample rates, and no payment is taken." },
  { q: "Can you guarantee my visa?", a: "No agency can. Embassies and immigration authorities decide. We can help you prepare documents." },
];

export const SERVICES = [
  { id: "flights", topic: "flights", title: "Flights and hotels", text: "Tell us your route, dates and comfort level. A planner replies with options.", prompt: "Route, dates and travellers", photo: "airplane-window" },
  { id: "insurance", topic: "insurance", title: "Travel insurance", text: "We pass your details to an insurance partner who explains cover and exclusions.", prompt: "Destination, dates and ages", photo: "suitcase" },
  { id: "forex", topic: "forex", title: "Forex", text: "Request currency or a forex card through an authorised partner.", prompt: "Currency, amount and travel date", photo: "map" },
  { id: "group", topic: "group", title: "Group and corporate", text: "Offsites, destination weddings, pilgrim groups and big family holidays.", prompt: "Group size, place and purpose", photo: "friends" },
  { id: "consultation", topic: "consultation", title: "Video consultation", text: "Book time to talk through a honeymoon, a senior-friendly route or several countries.", prompt: "What you want to plan, and a good time", photo: "couple" },
] as const;

export const POLICIES: Record<string, { title: string; points: string[] }> = {
  privacy: { title: "Privacy notice", points: [
    "This demo keeps trip details and enquiries in server memory only. They disappear when the server restarts.",
    "Document uploads are not collected. Only a status is recorded.",
    "Your display settings and unfinished plan are saved in your own browser.",
    "Before launch, replace this page with a notice reviewed for India's Digital Personal Data Protection Act and Rules." ] },
  cancellation: { title: "Cancellations and refunds", points: [
    "No bookings or payments happen on this demonstration site.",
    "The agency must set its cancellation windows, supplier charges and refund timelines here before launch." ] },
  terms: { title: "Terms of use", points: [
    "All prices, plans and destinations shown are illustrative.",
    "Nothing here is an offer to sell travel, insurance, foreign exchange or visa services.",
    "The agency must add its legal name, address, registrations and terms before launch." ] },
};
