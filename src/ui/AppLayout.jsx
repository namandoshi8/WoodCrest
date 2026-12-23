import { Link, Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import styled from "styled-components";
import { CLASSIC_BASE } from "../v2/useBasePath";

const StyledAppLayout = styled.div`
  display: grid;
  grid-template-columns: 26rem 1fr;
  grid-template-rows: auto 1fr;
  height: 100vh;
`;

const Main = styled.main`
  background-color: var(--color-grey-50);
  padding: 4rem 4.8rem 6.4rem;
  overflow: scroll;
`;

const Container = styled.div`
  max-width: 120rem;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 3.2rem;
`;

const DeprecationBanner = styled.div`
  padding: 1.2rem 1.6rem;
  border-radius: var(--border-radius-md);
  border: 1px solid var(--color-yellow-700);
  background-color: var(--color-yellow-100);
  color: var(--color-yellow-700);
  font-size: 1.4rem;

  & a {
    font-weight: 600;
    text-decoration: underline;
  }
`;

/**
 * @deprecated Classic (v1) layout, served under /v1 and kept only until it is
 * removed. The default UI is src/v2/AppLayoutV2.
 */
function AppLayout() {
  const { pathname } = useLocation();
  const newUiPath = pathname.slice(CLASSIC_BASE.length) || "/";

  return (
    <StyledAppLayout>
      <Header />
      <Sidebar />
      <Main>
        <Container>
          <DeprecationBanner role="status">
            This classic interface is deprecated and will be removed.{" "}
            <Link to={newUiPath}>Switch to the new interface</Link>
          </DeprecationBanner>
          <Outlet />
        </Container>
      </Main>
    </StyledAppLayout>
  );
}

export default AppLayout;
