import { useLocation } from "react-router-dom";

// The new UI (v2) is served at the root: /dashboard, /login, …
// The classic UI (v1) is deprecated and lives under /v1 until it is removed.
export const CLASSIC_BASE = "/v1";

export function isClassicPath(pathname) {
  return pathname === CLASSIC_BASE || pathname.startsWith(`${CLASSIC_BASE}/`);
}

// "/v1" while the user is in the classic UI, "" in the new UI. Prefix every
// absolute in-app link with it so navigation stays inside the same UI.
export function useBasePath() {
  const { pathname } = useLocation();
  return isClassicPath(pathname) ? CLASSIC_BASE : "";
}
