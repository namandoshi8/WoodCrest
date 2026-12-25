import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import styled, { css, keyframes } from "styled-components";
import { DEFAULT_BACKDROP } from "./useBasePath";

const drift = keyframes`
  0%   { transform: translate3d(0, 0, 0) scale(1); }
  33%  { transform: translate3d(6vw, 4vh, 0) scale(1.08); }
  66%  { transform: translate3d(-4vw, 7vh, 0) scale(0.95); }
  100% { transform: translate3d(0, 0, 0) scale(1); }
`;

const sway = keyframes`
  0%, 100% { transform: translate3d(0, 0, 0); }
  50%      { transform: translate3d(-3vw, 0, 0); }
`;

const breathe = keyframes`
  0%, 100% { opacity: 0.85; transform: scale(1); }
  50%      { opacity: 1;    transform: scale(1.06); }
`;

const reducedMotion = css`
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

// Fine film grain, so large soft gradients don't band.
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 1 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

// Fixed, behind everything. The glass panels blur whatever sits under them,
// so this is what gives them depth.
const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;

  ${(p) =>
    p.$grid &&
    css`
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
    `}
`;

const Grain = styled.div`
  position: absolute;
  inset: 0;
  background-image: ${GRAIN};
  opacity: var(--grain-opacity);
  mix-blend-mode: overlay;
`;

const Blob = styled.span`
  position: absolute;
  border-radius: 50%;
  filter: blur(${(p) => p.$blur ?? 90}px);
  will-change: transform;
  animation: ${drift} ${(p) => p.$duration}s ease-in-out infinite;
  animation-delay: ${(p) => p.$delay}s;
  ${reducedMotion}
`;

function Blobs({ blur, scale = 1 }) {
  const size = (vw) => `${vw * scale}vw`;
  return (
    <>
      <Blob
        $blur={blur}
        $duration={26}
        $delay={0}
        style={{ width: size(48), height: size(48), left: "-10vw", top: "-18vw", background: "var(--aurora-1)" }}
      />
      <Blob
        $blur={blur}
        $duration={32}
        $delay={-8}
        style={{ width: size(40), height: size(40), right: "-12vw", top: "-6vw", background: "var(--aurora-2)" }}
      />
      <Blob
        $blur={blur}
        $duration={38}
        $delay={-16}
        style={{ width: size(36), height: size(36), left: "35vw", bottom: "-22vw", background: "var(--aurora-3)" }}
      />
    </>
  );
}

/* ---------- Forest: a low sun behind layered ridgelines ---------- */

const Sun = styled.div`
  position: absolute;
  left: 58%;
  bottom: 18vh;
  width: 70vw;
  height: 70vw;
  transform-origin: center;
  translate: -50% 50%;
  border-radius: 50%;
  background: radial-gradient(circle, var(--sun-glow) 0%, transparent 60%);
  animation: ${breathe} 14s ease-in-out infinite;
  ${reducedMotion}
`;

const Ridges = styled.svg`
  position: absolute;
  left: -5vw;
  bottom: 0;
  width: 110vw;
  height: 62vh;

  & .far {
    animation: ${sway} 60s ease-in-out infinite;
  }
  & .mid {
    animation: ${sway} 45s ease-in-out infinite reverse;
  }
  & .far,
  & .mid {
    ${reducedMotion}
  }
`;

// Pine-tree tops along a ridge: a jagged path whose peaks follow `base`.
function treeline(width, base, seed) {
  let d = `M0 ${base(0)}`;
  let x = 0;
  let i = seed;
  while (x < width) {
    const w = 14 + ((i * 37) % 17);
    const h = 18 + ((i * 53) % 26);
    const y = base(x + w / 2);
    d += ` L${x + w / 2} ${y - h} L${x + w} ${base(x + w)}`;
    x += w;
    i += 1;
  }
  return `${d} L${width} 600 L0 600 Z`;
}

const W = 1600;
const FAR = `M0 260 C 180 200, 320 170, 480 210 S 760 140, 940 180 S 1260 120, 1420 170 S 1560 200, ${W} 190 L${W} 600 L0 600 Z`;
const MID = `M0 330 C 160 290, 300 300, 460 270 S 760 330, 920 290 S 1200 250, 1380 300 S 1540 310, ${W} 290 L${W} 600 L0 600 Z`;
const NEAR = treeline(W, (x) => 440 + 26 * Math.sin(x / 210) + 14 * Math.sin(x / 77), 3);

function Forest() {
  return (
    <>
      <Blobs blur={110} scale={0.8} />
      <Sun />
      <Ridges viewBox={`0 0 ${W} 600`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="v2-mist" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0.35" stopColor="var(--mist)" stopOpacity="0" />
            <stop offset="1" stopColor="var(--mist)" />
          </linearGradient>
        </defs>
        <path className="far" d={FAR} fill="var(--ridge-1)" />
        <path className="mid" d={MID} fill="var(--ridge-2)" />
        <rect y="200" width={W} height="400" fill="url(#v2-mist)" />
        <path d={NEAR} fill="var(--ridge-3)" />
      </Ridges>
      <Grain />
    </>
  );
}

/* ---------- Topo: contour lines, like a trail map ---------- */

// Closed, wobbly rings around a peak. Radius varies with angle through a few
// sine waves, so neighbouring rings stay roughly parallel like real contours.
function contourRings({ cx, cy, rings, step, seed }) {
  const paths = [];
  for (let r = 1; r <= rings; r++) {
    const radius = r * step;
    let d = "";
    const points = 96;
    for (let k = 0; k <= points; k++) {
      const a = (k / points) * Math.PI * 2;
      const wobble =
        1 +
        0.16 * Math.sin(3 * a + seed + r * 0.12) +
        0.09 * Math.sin(5 * a - seed * 1.7 + r * 0.2) +
        0.05 * Math.sin(9 * a + seed * 0.6);
      const x = cx + Math.cos(a) * radius * wobble * 1.25;
      const y = cy + Math.sin(a) * radius * wobble;
      d += `${k ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    paths.push({ d: `${d}Z`, index: r });
  }
  return paths;
}

const PEAKS = [
  { cx: 260, cy: 140, rings: 22, step: 34, seed: 0.4 },
  { cx: 1380, cy: 760, rings: 20, step: 38, seed: 2.1 },
  { cx: 980, cy: 120, rings: 8, step: 30, seed: 4.2 },
].flatMap((peak, p) =>
  contourRings(peak).map((ring) => ({ ...ring, key: `${p}-${ring.index}` }))
);

const TopoLines = styled.svg`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  mask-image: radial-gradient(ellipse 90% 85% at 50% 45%, #000 50%, transparent 100%);
`;

function Topo() {
  return (
    <>
      <Blobs blur={120} scale={0.9} />
      <TopoLines viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
        <g fill="none" strokeLinejoin="round">
          {PEAKS.map(({ d, key, index }) => (
            // Every fifth ring is an "index contour": a little heavier, warmer.
            <path
              key={key}
              d={d}
              stroke={index % 5 === 0 ? "var(--topo-line-strong)" : "var(--topo-line)"}
              strokeWidth={index % 5 === 0 ? 1.6 : 1}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </g>
      </TopoLines>
      <Grain />
    </>
  );
}

/* ---------- Aurora: the colour glow alone, larger and softer ---------- */

function Aurora() {
  return (
    <>
      <Blobs blur={120} scale={1.25} />
      <Grain />
    </>
  );
}

/* ---------- Grid: the original backdrop, colour glow plus a square grid ---------- */

function Grid() {
  return <Blobs />;
}

const VARIANTS = { aurora: Aurora, forest: Forest, topo: Topo, grid: Grid };

function V2Root({ backdrop = DEFAULT_BACKDROP }) {
  useEffect(() => {
    document.documentElement.classList.add("v2");
    return () => document.documentElement.classList.remove("v2");
  }, []);

  const Variant = VARIANTS[backdrop] ?? VARIANTS[DEFAULT_BACKDROP];

  return (
    <>
      <Backdrop aria-hidden="true" $grid={backdrop === "grid"}>
        <Variant />
      </Backdrop>
      <Outlet />
    </>
  );
}

export default V2Root;
