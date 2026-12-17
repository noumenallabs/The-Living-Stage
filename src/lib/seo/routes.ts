// Spec v11 9.3: every room the sitemap lists, by route key (see site.ts). /kuchipudi is a short link to the Kuchipudi
// room, which carries the canonical address, so it is left out of the sitemap.
import { loadAllTraditions } from "../content/loader.ts";
import type { RouteKey } from "./site";

export const STATIC_ROOM_ROUTES: readonly RouteKey[] = [
  "",
  "/theatre",
  "/tala",
  "/mudras",
  "/navarasa",
  "/atlas",
  "/archive",
  "/search",
  "/making-of",
];

export function roomRoutes(): RouteKey[] {
  return [...STATIC_ROOM_ROUTES, ...loadAllTraditions().map((t) => `/traditions/${t.id}`)];
}
