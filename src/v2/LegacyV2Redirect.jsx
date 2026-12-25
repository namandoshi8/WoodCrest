import { Navigate, useLocation } from "react-router-dom";

// Sends links under an old prefix to the same page at the root: /v2/... (the
// new UI before it became the default) and /forest/... (the Forest backdrop
// before it became the default).
function LegacyV2Redirect({ prefix = "v2" }) {
  const { pathname, search } = useLocation();
  const target = pathname.replace(new RegExp(`^/${prefix}`), "") || "/";
  return <Navigate replace to={`${target}${search}`} />;
}

export default LegacyV2Redirect;
