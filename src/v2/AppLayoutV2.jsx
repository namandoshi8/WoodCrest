import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import styled from "styled-components";
import {
  HiOutlineArrowUturnLeft,
  HiOutlineBars3,
  HiOutlineXMark,
  HiOutlineCalendarDays,
  HiOutlineCog6Tooth,
  HiOutlineHome,
  HiOutlineHomeModern,
  HiOutlineUsers,
} from "react-icons/hi2";
import { format } from "date-fns";

import HeaderMenu from "../ui/HeaderMenu";
import UserAvatar from "../features/authentication/UserAvatar";
import Uploader from "../data/Uploader";
import SocialLinks from "../ui/SocialLinks";
import {
  BACKDROPS,
  CLASSIC_BASE,
  SHOW_BACKDROP_PICKER,
  useBasePath,
} from "./useBasePath";
import { media } from "../styles/media";

const NAV = [
  { to: "dashboard", label: "Dashboard", icon: <HiOutlineHome /> },
  { to: "bookings", label: "Bookings", icon: <HiOutlineCalendarDays /> },
  { to: "cabins", label: "Cabins", icon: <HiOutlineHomeModern /> },
  { to: "users", label: "Users", icon: <HiOutlineUsers /> },
  { to: "settings", label: "Settings", icon: <HiOutlineCog6Tooth /> },
];

const TITLES = {
  dashboard: "Dashboard",
  bookings: "Bookings",
  checkin: "Check in",
  cabins: "Cabins",
  users: "Users",
  settings: "Settings",
  account: "Account",
};

const Shell = styled.div`
  display: grid;
  grid-template-columns: 25.6rem 1fr;
  height: 100vh;
  height: 100dvh;
  gap: 1.6rem;
  padding: 1.6rem;

  ${media.tablet} {
    grid-template-columns: 1fr;
    gap: 1rem;
    padding: 1rem;
  }
`;

const glass = `
  background: var(--surface-glass);
  border: 1px solid var(--surface-border);
  backdrop-filter: var(--glass-blur);
  -webkit-backdrop-filter: var(--glass-blur);
  box-shadow: var(--glass-shadow);
`;

const Sidebar = styled.aside`
  ${glass}
  border-radius: var(--border-radius-lg);
  padding: 2.4rem 1.6rem 1.6rem;
  display: flex;
  flex-direction: column;
  gap: 2.8rem;
  overflow-y: auto;

  /* Tablets and phones: the sidebar slides in from the left as a drawer */
  ${media.tablet} {
    position: fixed;
    z-index: 900;
    top: 1rem;
    bottom: 1rem;
    left: 1rem;
    width: min(28rem, calc(100vw - 6rem));
    transform: translateX(${(p) => (p.$open ? "0" : "calc(-100% - 2rem)")});
    transition: transform 0.3s ease;
    box-shadow: var(--shadow-lg);
  }
`;

const Scrim = styled.div`
  display: none;

  ${media.tablet} {
    display: block;
    position: fixed;
    inset: 0;
    z-index: 899;
    background: var(--backdrop-color);
    backdrop-filter: blur(3px);
    opacity: ${(p) => (p.$open ? 1 : 0)};
    pointer-events: ${(p) => (p.$open ? "auto" : "none")};
    transition: opacity 0.3s ease;
  }
`;

// Menu / close buttons, only shown when the sidebar is a drawer
const DrawerButton = styled.button`
  display: none;
  background: none;
  border: none;
  padding: 0.6rem;
  border-radius: var(--border-radius-sm);
  color: var(--color-grey-700);

  &:hover {
    background-color: var(--color-grey-100);
  }

  & svg {
    width: 2.4rem;
    height: 2.4rem;
  }

  ${media.tablet} {
    display: inline-flex;
  }
`;

const CloseButton = styled(DrawerButton)`
  position: absolute;
  top: 1.2rem;
  right: 1.2rem;
`;

const Brand = styled(Link)`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4rem;
`;

// The WoodCrest 3D logo, with a soft violet glow under it
const BrandLogo = styled.img`
  width: 16rem;
  height: auto;
  filter: drop-shadow(0 10px 24px rgba(var(--brand-rgb), 0.35));
  transition: transform 0.3s ease;

  ${Brand}:hover & {
    transform: translateY(-2px) scale(1.03);
  }
`;

const BrandCaption = styled.small`
  font-size: 1.05rem;
  font-weight: 600;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--color-grey-500);
`;

const NavLabel = styled.p`
  padding: 0 1.2rem;
  margin-bottom: 0.8rem;
  font-size: 1.1rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--color-grey-400);
`;

const NavList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`;

const Item = styled(NavLink)`
  position: relative;
  display: flex;
  align-items: center;
  gap: 1.2rem;
  padding: 1.1rem 1.2rem;
  border-radius: var(--border-radius-sm);
  font-size: 1.5rem;
  font-weight: 500;
  color: var(--color-grey-500);
  transition:
    color 0.2s,
    background-color 0.2s;

  & svg {
    width: 2.2rem;
    height: 2.2rem;
    transition: color 0.2s;
  }

  &:hover {
    color: var(--color-grey-800);
    background-color: var(--color-grey-100);
  }

  &.active {
    color: var(--color-grey-900);
    background: linear-gradient(
      90deg,
      rgba(var(--brand-rgb), 0.18),
      rgba(var(--accent-rgb), 0.06)
    );
  }

  &.active svg {
    color: var(--color-brand-500);
  }

  &.active::before {
    content: "";
    position: absolute;
    left: -1.6rem;
    top: 20%;
    bottom: 20%;
    width: 3px;
    border-radius: 0 3px 3px 0;
    background: var(--gradient-brand);
    box-shadow: 0 0 12px rgba(var(--brand-rgb), 0.8);
  }
`;

// Bottom of the sidebar: sample data, social profiles and the UI switch.
// Uploader and SocialLinks are the classic components, re-skinned here.
const SidebarTools = styled.div`
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 1.2rem;

  & > * {
    margin-top: 0;
  }

  /* Sample data card */
  & > div:first-child {
    padding: 1.4rem;
    gap: 0.8rem;
    border-radius: var(--border-radius-md);
    border: 1px solid var(--glass-border);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05);
  }

  & > div:first-child h3 {
    font-family: var(--font-display);
    font-size: 1.1rem;
    font-weight: 600;
    letter-spacing: 0.16em;
    color: var(--color-grey-500);
    text-align: left;
  }

  & > div:first-child button {
    font-size: 1.3rem;
    padding: 0.9rem 1.2rem;
  }

  /* Social links row */
  & > ul {
    padding: 0.8rem;
    border-radius: var(--border-radius-md);
    border: 1px solid var(--glass-border);
    background: var(--color-grey-50);
  }

  & > ul li {
    flex: 1;
  }

  & > ul a {
    gap: 0.4rem;
    padding: 0.6rem 0;
    border-radius: var(--border-radius-sm);
    font-size: 1.1rem;
    color: var(--color-grey-500);
    transition:
      color 0.2s,
      background-color 0.2s;
  }

  & > ul a:hover {
    transform: none;
    color: var(--color-grey-900);
    background: var(--color-grey-100);
  }

  & > ul svg {
    height: 1.8rem;
    width: auto;
    fill: currentColor;
  }

  & > ul a:hover svg {
    fill: var(--color-brand-500);
    filter: drop-shadow(0 0 6px rgba(var(--brand-rgb), 0.7));
  }
`;

// Jump between the backdrops on the same page (see SHOW_BACKDROP_PICKER).
const BackdropPicker = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.6rem;

  & > span {
    font-size: 1.1rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--color-grey-400);
  }

  & > div {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 0.4rem;
    padding: 0.3rem;
    border-radius: 999px;
    border: 1px solid var(--glass-border);
  }
`;

const BackdropOption = styled(Link)`
  text-align: center;
  padding: 0.4rem 0;
  border-radius: 999px;
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--color-grey-500);

  &:hover {
    color: var(--color-brand-500);
  }

  &[aria-current="true"] {
    color: var(--color-brand-50);
    background-image: var(--gradient-brand);
  }
`;

const SwitchLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--color-grey-500);

  &:hover {
    color: var(--color-brand-500);
  }

  & svg {
    width: 1.4rem;
    height: 1.4rem;
  }
`;

const Column = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.6rem;
  min-width: 0;
  min-height: 0;
`;

const Topbar = styled.header`
  ${glass}
  border-radius: var(--border-radius-lg);
  padding: 1.2rem 1.6rem 1.2rem 2.4rem;
  display: flex;
  align-items: center;
  gap: 2.4rem;

  ${media.tablet} {
    padding: 0.8rem 1rem;
    gap: 1rem;
  }
`;

// Phones: avatar only, no name
const AvatarWrap = styled.div`
  ${media.phone} {
    & span {
      display: none;
    }
  }
`;

const PageTitle = styled.div`
  display: flex;
  flex-direction: column;
  line-height: 1.25;
  margin-right: auto;
  min-width: 0;

  ${media.phone} {
    & span {
      display: none;
    }
  }

  & span {
    font-size: 1.2rem;
    color: var(--color-grey-500);
  }

  & strong {
    font-family: var(--font-display);
    font-size: 1.8rem;
    font-weight: 600;
    color: var(--color-grey-800);
  }
`;

const LiveDot = styled.span`
  ${media.tablet} {
    display: none !important;
  }

  display: inline-flex;
  align-items: center;
  gap: 0.8rem;
  padding: 0.6rem 1.2rem;
  border-radius: 999px;
  border: 1px solid var(--surface-border);
  font-size: 1.2rem;
  color: var(--color-grey-500);

  &::before {
    content: "";
    width: 0.7rem;
    height: 0.7rem;
    border-radius: 50%;
    background: var(--color-accent);
    box-shadow: 0 0 10px var(--color-accent);
  }
`;

const Main = styled.main`
  flex: 1;
  overflow: auto;
  border-radius: var(--border-radius-lg);
  padding: 1.6rem 1.6rem 6.4rem;

  ${media.tablet} {
    padding: 0.6rem 0.2rem 4rem;
  }
`;

const Container = styled.div`
  max-width: 128rem;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 3.2rem;
`;

function AppLayoutV2() {
  const { pathname: fullPath } = useLocation();
  const base = useBasePath();
  // The page's path without a background-preview prefix (/aurora/bookings → /bookings)
  const pathname = fullPath.slice(base.length) || "/";
  const section = pathname.split("/")[1] ?? "";
  const isDetail = pathname.split("/").length > 2;
  const title =
    section === "bookings" && isDetail ? "Booking" : (TITLES[section] ?? "");
  const classicPath = `${CLASSIC_BASE}${pathname === "/" ? "" : pathname}`;

  // Drawer state (tablets/phones). Close it on navigation and on Escape.
  const [navOpen, setNavOpen] = useState(false);
  useEffect(() => setNavOpen(false), [pathname]);
  useEffect(() => {
    if (!navOpen) return;
    const onKey = (e) => e.key === "Escape" && setNavOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [navOpen]);

  return (
    <Shell>
      <Scrim $open={navOpen} onClick={() => setNavOpen(false)} />
      <Sidebar id="v2-sidebar" $open={navOpen}>
        <CloseButton aria-label="Close menu" onClick={() => setNavOpen(false)}>
          <HiOutlineXMark />
        </CloseButton>
        <Brand to={`${base}/dashboard`}>
          <BrandLogo src="/woodcrest5.png" alt="WoodCrest" />
          <BrandCaption>Control center</BrandCaption>
        </Brand>

        <nav>
          <NavLabel>Workspace</NavLabel>
          <NavList>
            {NAV.map((item) => (
              <li key={item.to}>
                <Item to={`${base}/${item.to}`}>
                  {item.icon}
                  <span>{item.label}</span>
                </Item>
              </li>
            ))}
          </NavList>
        </nav>

        <SidebarTools>
          <Uploader />
          <SocialLinks />
          {SHOW_BACKDROP_PICKER && (
            <BackdropPicker>
              <span>Background</span>
              <div>
                {BACKDROPS.map((b) => (
                  <BackdropOption
                    key={b.backdrop}
                    to={`${b.id ? `/${b.id}` : ""}${pathname}`}
                    aria-current={base === (b.id ? `/${b.id}` : "")}
                  >
                    {b.label}
                  </BackdropOption>
                ))}
              </div>
            </BackdropPicker>
          )}
          <SwitchLink to={classicPath}>
            <HiOutlineArrowUturnLeft /> Classic UI (deprecated)
          </SwitchLink>
        </SidebarTools>
      </Sidebar>

      <Column>
        <Topbar>
          <DrawerButton
            aria-label="Open menu"
            aria-controls="v2-sidebar"
            aria-expanded={navOpen}
            onClick={() => setNavOpen(true)}
          >
            <HiOutlineBars3 />
          </DrawerButton>
          <PageTitle>
            <span>WoodCrest / {title}</span>
            <strong>{title}</strong>
          </PageTitle>
          <LiveDot>{format(new Date(), "EEE, MMM d yyyy")}</LiveDot>
          <AvatarWrap>
            <UserAvatar />
          </AvatarWrap>
          <HeaderMenu />
        </Topbar>

        <Main>
          <Container>
            <Outlet />
          </Container>
        </Main>
      </Column>
    </Shell>
  );
}

export default AppLayoutV2;
