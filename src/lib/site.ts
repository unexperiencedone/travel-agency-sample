export const SITE = { name: "Foldaway", tagline: "One link. Whole trip." } as const;

export const photo = (slug: string) => `/images/dest/${slug}.webp`;
export const themePhoto = (slug: string) => `/images/themes/${slug}.webp`;

export function whatsappLink(text: string): string | null {
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "");
  return number ? `https://wa.me/${number}?text=${encodeURIComponent(text)}` : null;
}

export const MOODS = [
  { id: "slow", label: "Slow" },
  { id: "wild", label: "Wild" },
  { id: "romantic", label: "Romantic" },
  { id: "beach", label: "Beachy" },
  { id: "soulful", label: "Soulful" },
  { id: "city", label: "City lights" },
] as const;

export const TRAVELLER_TYPES = [
  { id: "couple", label: "Couple" },
  { id: "family", label: "Family" },
  { id: "friends", label: "Friends" },
  { id: "solo", label: "Solo" },
  { id: "seniors", label: "Seniors" },
] as const;

export const NAV = [
  { href: "/explore", label: "Explore" },
  { href: "/trip/demo", label: "Foldlink" },
  { href: "/visa", label: "Visa help" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
] as const;
