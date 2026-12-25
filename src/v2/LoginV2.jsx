import styled from "styled-components";
import LoginForm from "../features/authentication/LoginForm";
import DarkModeToggle from "../ui/DarkModeToggle";
import { useBackdrop } from "./useBasePath";

const Layout = styled.main`
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  padding: 1.6rem;
  gap: 1.6rem;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }

  @media (max-width: 600px) {
    padding: 1rem;
  }
`;

const Hero = styled.section`
  position: relative;
  overflow: hidden;
  border-radius: var(--border-radius-lg);
  padding: 4.8rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2.4rem;
  text-align: center;
  /* Follows the light/dark theme like the other glass panels */
  color: var(--color-grey-800);
  background:
    radial-gradient(
      520px 380px at 50% 32%,
      var(--hero-glow-1),
      transparent 65%
    ),
    radial-gradient(
      500px 400px at 90% 90%,
      var(--hero-glow-2),
      transparent 60%
    ),
    var(--hero-bg);
  border: 1px solid var(--glass-border);
  backdrop-filter: var(--glass-blur);
  -webkit-backdrop-filter: var(--glass-blur);
  box-shadow: var(--glass-shadow);

  /* faint grid (the "grid" backdrop only) */
  &::after {
    display: ${(p) => (p.$grid ? "block" : "none")};
    content: "";
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(var(--grid-line) 1px, transparent 1px),
      linear-gradient(90deg, var(--grid-line) 1px, transparent 1px);
    background-size: 44px 44px;
    mask-image: radial-gradient(ellipse at center, #000 30%, transparent 75%);
    pointer-events: none;
  }

  & > * {
    position: relative;
    z-index: 1;
  }

  @media (max-width: 900px) {
    display: none;
  }
`;

// The WoodCrest 3D logo floating over the glow, with a slow bob
const HeroLogo = styled.img`
  width: 30rem;
  height: auto;
  filter: drop-shadow(0 24px 48px rgba(var(--brand-rgb), 0.45))
    drop-shadow(0 0 30px rgba(var(--accent-rgb), 0.15));
  animation: float 6s ease-in-out infinite;

  @keyframes float {
    0%,
    100% {
      transform: translateY(0);
    }
    50% {
      transform: translateY(-10px);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

// Shown above the form only when the hero panel is hidden (narrow screens)
const CardLogo = styled.img`
  display: none;
  width: 16rem;
  height: auto;
  align-self: center;
  filter: drop-shadow(0 10px 24px rgba(var(--brand-rgb), 0.35));

  @media (max-width: 900px) {
    display: block;
  }
`;

const Headline = styled.div`
  max-width: 52rem;

  & h1 {
    font-size: 4.4rem;
    line-height: 1.1;
    font-weight: 600;
    margin-bottom: 1.6rem;
  }

  & p {
    font-size: 1.6rem;
    color: var(--color-grey-500);
  }
`;

// Pinned to the bottom so the logo and headline stay centred together
const HeroFooter = styled.small`
  && {
    position: absolute;
    bottom: 3.2rem;
    left: 0;
    right: 0;
  }
  color: var(--color-grey-500);
`;

const Panel = styled.section`
  position: relative;
  display: grid;
  place-items: center;
`;

// Theme switch in the top-right corner of the form side
const ThemeCorner = styled.div`
  position: absolute;
  top: 0.8rem;
  right: 0.8rem;
  padding: 0.4rem;
  border-radius: 999px;
  border: 1px solid var(--glass-border);
  background: var(--surface-glass);
  backdrop-filter: var(--glass-blur);
  -webkit-backdrop-filter: var(--glass-blur);
  box-shadow: var(--glass-shadow);

  & button {
    border-radius: 999px;
  }
`;

const Card = styled.div`
  width: min(44rem, 100%);
  display: flex;
  flex-direction: column;
  gap: 2.4rem;

  & h2 {
    font-size: 2.8rem;
    font-weight: 600;
    color: var(--color-grey-800);
  }

  & p {
    color: var(--color-grey-500);
    font-size: 1.4rem;
  }

  /* LoginForm brings its own box; make it match the glass look */
  & form {
    border-radius: var(--border-radius-lg);
    border: 1px solid var(--glass-border);
    background: var(--surface-glass);
  }
`;

function LoginV2() {
  const backdrop = useBackdrop();
  return (
    <Layout>
      <Hero $grid={backdrop === "grid"}>
        <HeroLogo src="/woodcrest5.png" alt="WoodCrest" />
        <Headline>
          <h1>Manage every cabin from one seamless, centralized dashboard.</h1>
          <p>Bookings, check-ins and occupancy for WoodCrest Hotels.</p>
        </Headline>
        <HeroFooter>© {new Date().getFullYear()} WoodCrest Hotels</HeroFooter>
      </Hero>

      <Panel>
        <ThemeCorner>
          <DarkModeToggle />
        </ThemeCorner>
        <Card>
          <CardLogo src="/woodcrest5.png" alt="WoodCrest" />
          <div>
            <h2>Welcome back</h2>
            <p>Log in to your staff account.</p>
          </div>
          <LoginForm />
        </Card>
      </Panel>
    </Layout>
  );
}

export default LoginV2;
