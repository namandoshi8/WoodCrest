import { useLocation } from "react-router-dom";

// The new UI (v2) is served at the root: /dashboard, /login, …
// The classic UI (v1) is deprecated and lives under /v1 until it is removed.
export const CLASSIC_BASE = "/v1";

// Backdrops of the new UI. The default (Forest) is served at the root; the
// others serve the whole app under their own prefix (/aurora/dashboard,
// /topo/bookings, /grid/login, …). `id` is the URL prefix ("" for the root) and
// `backdrop` is the variant V2Root draws.
export const DEFAULT_BACKDROP = "forest";
export const BACKDROPS = [
  { id: "", backdrop: DEFAULT_BACKDROP, label: "Forest" },
  { id: "aurora", backdrop: "aurora", label: "Aurora" },
  { id: "topo", backdrop: "topo", label: "Topo" },
  // The original backdrop: colour glow plus a square grid
  { id: "grid", backdrop: "grid", label: "Grid" },
];

// Shows the Background switcher in the sidebar, to compare the backdrops.
export const SHOW_BACKDROP_PICKER = false;

const PREFIXED_BACKDROPS = BACKDROPS.filter((b) => b.id).map((b) => b.id);

export function isClassicPath(pathname) {
  return pathname === CLASSIC_BASE || pathname.startsWith(`${CLASSIC_BASE}/`);
}

// The backdrop id a path is served under ("" for the root).
export function backdropFromPath(pathname) {
  const first = pathname.split("/")[1] ?? "";
  return PREFIXED_BACKDROPS.includes(first) ? first : "";
}

export function basePathFor(pathname) {
  if (isClassicPath(pathname)) return CLASSIC_BASE;
  const backdrop = backdropFromPath(pathname);
  return backdrop ? `/${backdrop}` : "";
}

// "/v1" in the classic UI, "/aurora" (etc.) in a background preview, "" in the
// new UI. Prefix every absolute in-app link with it so navigation stays inside
// the same UI.
export function useBasePath() {
  const { pathname } = useLocation();
  return basePathFor(pathname);
}

// The backdrop variant of the current page ("forest", "aurora", "topo", "grid").
export function useBackdrop() {
  const { pathname } = useLocation();
  const prefix = backdropFromPath(pathname);
  return BACKDROPS.find((b) => b.id === prefix).backdrop;
}

export function useIsClassic() {
  return useBasePath() === CLASSIC_BASE;
}
