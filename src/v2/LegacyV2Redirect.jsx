import { Navigate, useLocation } from "react-router-dom";

// The new UI used to live under /v2 before it became the default. Send old
// /v2/... links to the same page at the root.
function LegacyV2Redirect() {
  const { pathname, search } = useLocation();
  const target = pathname.replace(/^\/v2/, "") || "/";
  return <Navigate replace to={`${target}${search}`} />;
}

export default LegacyV2Redirect;
