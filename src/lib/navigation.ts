/** Left-to-right order of the tabs, used to pick which way a page slides. */
const ORDER = ["/", "/explore", "/destinations", "/plan", "/trip", "/visa", "/services", "/about"];

const position = (path: string) => {
  const section = "/" + (path.split(/[?#]/)[0]!.split("/")[1] ?? "");
  const i = ORDER.indexOf(section);
  return i === -1 ? ORDER.length : i;
};

export const slideType = (from: string, to: string): "nav-back" | "nav-forward" =>
  position(to) < position(from) ? "nav-back" : "nav-forward";

/**
 * The address path as the site means it. When Vercel regenerates the cached home page in the background, the page
 * can carry "/index" as its address instead of "/", and every check for the home page then misses it.
 */
export const sitePath = (path: string) => (path === "/index" || path.startsWith("/index/") ? path.slice(6) || "/" : path);
