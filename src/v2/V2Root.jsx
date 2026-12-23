import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import styled, { keyframes } from "styled-components";

const drift = keyframes`
  0%   { transform: translate3d(0, 0, 0) scale(1); }
  33%  { transform: translate3d(6vw, 4vh, 0) scale(1.08); }
  66%  { transform: translate3d(-4vw, 7vh, 0) scale(0.95); }
  100% { transform: translate3d(0, 0, 0) scale(1); }
`;

// Fixed, behind everything: slow-moving colour blobs plus a faint grid. The
// glass panels blur whatever sits under them, so this is what gives them depth.
const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;

  &::after {
    content: "";
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(var(--grid-line) 1px, transparent 1px),
      linear-gradient(90deg, var(--grid-line) 1px, transparent 1px);
    background-size: 48px 48px;
    mask-image: radial-gradient(ellipse 80% 70% at 50% 30%, #000 40%, transparent 100%);
  }
`;

const Blob = styled.span`
  position: absolute;
  border-radius: 50%;
  filter: blur(90px);
  will-change: transform;
  animation: ${drift} ${(p) => p.$duration}s ease-in-out infinite;
  animation-delay: ${(p) => p.$delay}s;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

function V2Root() {
  useEffect(() => {
    document.documentElement.classList.add("v2");
    return () => document.documentElement.classList.remove("v2");
  }, []);

  return (
    <>
      <Backdrop aria-hidden="true">
        <Blob
          $duration={26}
          $delay={0}
          style={{ width: "48vw", height: "48vw", left: "-10vw", top: "-18vw", background: "var(--aurora-1)" }}
        />
        <Blob
          $duration={32}
          $delay={-8}
          style={{ width: "40vw", height: "40vw", right: "-12vw", top: "-6vw", background: "var(--aurora-2)" }}
        />
        <Blob
          $duration={38}
          $delay={-16}
          style={{ width: "36vw", height: "36vw", left: "35vw", bottom: "-22vw", background: "var(--aurora-3)" }}
        />
      </Backdrop>
      <Outlet />
    </>
  );
}

export default V2Root;
