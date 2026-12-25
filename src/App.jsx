import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

import GlobalStyles from "./styles/GlobalStyles";
import Dashboard from "./pages/Dashboard";
import Bookings from "./pages/Bookings";
import Cabins from "./pages/Cabins";
import Users from "./pages/Users";
import Settings from "./pages/Settings";
import Account from "./pages/Account";
import Login from "./pages/Login";
import PageNotFound from "./pages/PageNotFound";
import AppLayout from "./ui/AppLayout";
import { Toaster } from "react-hot-toast";
import Booking from "./pages/Booking";
import Checkin from "./pages/Checkin";
import ProtectedRoute from "./ui/ProtectedRoute";
import { DarkModeProvider } from "./context/DarkModeContext";
import { StyleSheetManager } from "styled-components";
import isPropValid from "@emotion/is-prop-valid";
import V2Styles from "./v2/V2Styles";
import V2Root from "./v2/V2Root";
import AppLayoutV2 from "./v2/AppLayoutV2";
import LoginV2 from "./v2/LoginV2";
import LegacyV2Redirect from "./v2/LegacyV2Redirect";
import { BACKDROPS } from "./v2/useBasePath";

// styled-components v6 forwards every prop to the DOM. Only forward valid
// HTML attributes, so styling props (active, isPaid, variation, …) stay out.
function shouldForwardProp(propName, target) {
  return typeof target === "string" ? isPropValid(propName) : true;
}

// The signed-in pages, shared by the default UI (/) and the classic UI (/v1). Paths are
// relative so they nest under either parent route.
function appPages() {
  return (
    <>
      <Route index element={<Navigate replace to="dashboard" />} />
      <Route path="dashboard" element={<Dashboard />} />
      <Route path="bookings" element={<Bookings />} />
      <Route path="bookings/:bookingId" element={<Booking />} />
      <Route path="checkin/:bookingId" element={<Checkin />} />
      <Route path="cabins" element={<Cabins />} />
      <Route path="users" element={<Users />} />
      <Route path="settings" element={<Settings />} />
      <Route path="account" element={<Account />} />
    </>
  );
}

// The new UI's routes: at the root, and again under each background preview
// prefix (/aurora, /topo, /grid).
function v2Pages() {
  return (
    <>
      <Route
        element={
          <ProtectedRoute>
            <AppLayoutV2 />
          </ProtectedRoute>
        }
      >
        {appPages()}
      </Route>
      <Route path="login" element={<LoginV2 />} />
      <Route path="*" element={<PageNotFound />} />
    </>
  );
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // staleTime: 60 * 1000,
      staleTime: 0,
    },
  },
});

function App() {
  return (
    <StyleSheetManager shouldForwardProp={shouldForwardProp}>
      <DarkModeProvider>
        <QueryClientProvider client={queryClient}>
          <ReactQueryDevtools initialIsOpen={false} />

          <GlobalStyles />
          <V2Styles />
          <BrowserRouter>
            <Routes>
              {/* Default UI (v2) */}
              <Route element={<V2Root />}>{v2Pages()}</Route>

              {/* The other backdrops of the new UI */}
              {BACKDROPS.filter((b) => b.id).map((b) => (
                <Route
                  key={b.id}
                  path={b.id}
                  element={<V2Root key={b.id} backdrop={b.backdrop} />}
                >
                  {v2Pages()}
                </Route>
              ))}

              {/* Classic UI (v1): deprecated, kept under /v1 until removed */}
              <Route path="v1">
                <Route
                  element={
                    <ProtectedRoute>
                      <AppLayout />
                    </ProtectedRoute>
                  }
                >
                  {appPages()}
                </Route>
                <Route path="login" element={<Login />} />
                <Route path="*" element={<PageNotFound />} />
              </Route>

              {/* Old links from when the new UI lived under /v2 */}
              <Route path="v2/*" element={<LegacyV2Redirect />} />
              <Route
                path="forest/*"
                element={<LegacyV2Redirect prefix="forest" />}
              />
            </Routes>
          </BrowserRouter>

          <Toaster
            position="top-center"
            gutter={12}
            containerStyle={{ margin: "8px" }}
            toastOptions={{
              success: {
                duration: 3000,
              },
              error: {
                duration: 5000,
              },
              style: {
                fontSize: "16px",
                maxWidth: "500px",
                padding: "16px 24px",
                backgroundColor: "var(--color-grey-0)",
                backdropFilter: "var(--glass-blur, none)",
                color: "var(--color-grey-700)",
              },
            }}
          />
        </QueryClientProvider>
      </DarkModeProvider>
    </StyleSheetManager>
  );
}

export default App;
