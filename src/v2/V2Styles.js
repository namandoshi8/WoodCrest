import { createGlobalStyle } from "styled-components";

// The v2 theme. Every rule is scoped to :root.v2, which V2Root adds to <html>
// only on /v2 routes, so the classic UI is untouched. The existing components
// read these CSS variables, so overriding them restyles the whole app.
const V2Styles = createGlobalStyle`
:root.v2 {
  --color-brand-50: #f4f2ff;
  --color-brand-100: #e6e1ff;
  --color-brand-200: #cfc5ff;
  --color-brand-500: #8b7bff;
  --color-brand-600: #7c5cff;
  --color-brand-700: #6a48f0;
  --color-brand-800: #5a3bd6;
  --color-brand-900: #3f2a99;

  --color-accent: #22d3ee;
  --gradient-brand: linear-gradient(135deg, #7c5cff 0%, #4f7bff 55%, #22d3ee 100%);
  --button-hover-filter: brightness(1.12);

  --border-radius-tiny: 6px;
  --border-radius-sm: 10px;
  --border-radius-md: 14px;
  --border-radius-lg: 20px;

  --font-display: "Space Grotesk", "Inter", sans-serif;
  --glass-blur: blur(22px) saturate(160%);
}

:root.v2.light-mode {
  --color-grey-0: rgba(255, 255, 255, 0.58);
  --color-grey-50: rgba(255, 255, 255, 0.42);
  --color-grey-100: rgba(30, 41, 90, 0.07);
  --color-grey-200: rgba(30, 41, 90, 0.11);
  --color-grey-300: rgba(30, 41, 90, 0.18);
  --color-grey-400: #94a0b8;
  --color-grey-500: #66738f;
  --color-grey-600: #475470;
  --color-grey-700: #27324d;
  --color-grey-800: #161f38;
  --color-grey-900: #0b1226;

  --color-blue-100: #e0f2fe;
  --color-blue-700: #0369a1;
  --color-green-100: #d1fae5;
  --color-green-700: #047857;
  --color-yellow-100: #fef3c7;
  --color-yellow-700: #a16207;
  --color-silver-100: #e5e9f0;
  --color-silver-700: #374151;
  --color-indigo-100: #ebe7ff;
  --color-indigo-700: #5b3fe0;

  --page-bg: #eef1f9;
  --surface-glass: rgba(255, 255, 255, 0.55);
  --surface-border: rgba(255, 255, 255, 0.7);
  --glass-border: rgba(255, 255, 255, 0.7);
  --glass-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9),
    0 10px 40px rgba(60, 50, 160, 0.08);
  --aurora-1: rgba(124, 92, 255, 0.35);
  --aurora-2: rgba(34, 211, 238, 0.3);
  --aurora-3: rgba(236, 72, 153, 0.16);
  --grid-line: rgba(30, 41, 90, 0.05);
  --option-bg: #ffffff;
  --uploader-bg: rgba(124, 92, 255, 0.08);
  --hero-bg: rgba(255, 255, 255, 0.5);
  --hero-glow-1: rgba(124, 92, 255, 0.28);
  --hero-glow-2: rgba(34, 211, 238, 0.24);

  --backdrop-color: rgba(15, 23, 42, 0.18);
  --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.05);
  --shadow-md: 0 8px 30px rgba(15, 23, 42, 0.06);
  --shadow-lg: 0 24px 60px rgba(15, 23, 42, 0.14);
}

:root.v2.dark-mode {
  --color-grey-0: rgba(17, 25, 48, 0.55);
  --color-grey-50: rgba(10, 15, 32, 0.45);
  --color-grey-100: rgba(148, 163, 255, 0.09);
  --color-grey-200: rgba(148, 163, 255, 0.14);
  --color-grey-300: rgba(148, 163, 255, 0.24);
  --color-grey-400: #5b6b93;
  --color-grey-500: #8b98bb;
  --color-grey-600: #b6c1dc;
  --color-grey-700: #dbe2f3;
  --color-grey-800: #eef2fb;
  --color-grey-900: #f8faff;

  --color-blue-100: rgba(56, 189, 248, 0.14);
  --color-blue-700: #7dd3fc;
  --color-green-100: rgba(52, 211, 153, 0.14);
  --color-green-700: #6ee7b7;
  --color-yellow-100: rgba(250, 204, 21, 0.14);
  --color-yellow-700: #fde68a;
  --color-silver-100: rgba(148, 163, 184, 0.14);
  --color-silver-700: #cbd5e1;
  --color-indigo-100: rgba(139, 123, 255, 0.18);
  --color-indigo-700: #c4b8ff;

  --color-red-100: #ffe4e6;
  --color-red-700: #e5484d;
  --color-red-800: #c93b40;

  --page-bg: #050814;
  --surface-glass: rgba(17, 25, 48, 0.5);
  --surface-border: rgba(148, 163, 255, 0.12);
  --glass-border: rgba(148, 163, 255, 0.14);
  --glass-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06),
    0 12px 40px rgba(0, 0, 0, 0.4);
  --aurora-1: rgba(124, 92, 255, 0.4);
  --aurora-2: rgba(34, 211, 238, 0.25);
  --aurora-3: rgba(236, 72, 153, 0.18);
  --grid-line: rgba(148, 163, 255, 0.05);
  --option-bg: #111930;
  --uploader-bg: rgba(124, 92, 255, 0.1);
  --hero-bg: rgba(7, 11, 23, 0.9);
  --hero-glow-1: rgba(124, 92, 255, 0.5);
  --hero-glow-2: rgba(34, 211, 238, 0.35);

  --backdrop-color: rgba(3, 6, 15, 0.55);
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.4);
  --shadow-md: 0 10px 34px rgba(0, 0, 0, 0.35);
  --shadow-lg: 0 30px 70px rgba(0, 0, 0, 0.55);

  --image-grayscale: 0%;
  --image-opacity: 95%;
}

:root.v2 body {
  font-family: "Inter", "Poppins", sans-serif;
  letter-spacing: -0.005em;
  background: var(--page-bg);
}

/* Page titles get a neon gradient */
:root.v2 main h1 {
  background: linear-gradient(90deg, var(--color-grey-900) 0%, var(--color-brand-500) 55%, var(--color-accent) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

/* Disabled form buttons look disabled (not filter tabs: the active tab is
   disabled on purpose and must stay bright) */
:root.v2 form button:disabled {
  opacity: 0.5;
  filter: none;
}

:root.v2 option {
  background: var(--option-bg);
}

/* Tables: soft highlight on the row under the pointer */
:root.v2 [role="table"] [role="row"]:not(header):hover {
  background: linear-gradient(90deg, rgba(124, 92, 255, 0.08), rgba(34, 211, 238, 0.04));
}

:root.v2 h1,
:root.v2 h2,
:root.v2 h3,
:root.v2 h4 {
  font-family: var(--font-display);
  letter-spacing: -0.02em;
}

:root.v2 ::selection {
  background: rgba(124, 92, 255, 0.35);
}

:root.v2 input:focus,
:root.v2 button:focus,
:root.v2 textarea:focus,
:root.v2 select:focus {
  outline: 2px solid var(--color-brand-500);
  outline-offset: 1px;
}

:root.v2 * {
  scrollbar-width: thin;
  scrollbar-color: var(--color-grey-300) transparent;
}
`;

export default V2Styles;
