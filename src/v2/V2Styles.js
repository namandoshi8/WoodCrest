import { createGlobalStyle } from "styled-components";

// The v2 theme. Every rule is scoped to :root.v2, which V2Root adds to <html>
// only on the new-UI routes (not /v1), so the classic UI is untouched. The existing components
// read these CSS variables, so overriding them restyles the whole app.
const V2Styles = createGlobalStyle`
/*
 * Palette taken from the WoodCrest logo:
 *   forest green (pine trees)  -> brand
 *   warm amber (the lettering) -> accent
 *   terracotta (the roof)      -> third colour
 *   warm stone / deep forest   -> neutrals (light / dark)
 * --brand-rgb / --accent-rgb / --clay-rgb let components build glows and
 * tints with rgba(var(--brand-rgb), 0.2) instead of hard-coding colours.
 */
:root.v2 {
  --color-brand-50: #eef8f1;
  --color-brand-100: #d5eedd;
  --color-brand-200: #abdcbc;
  --color-brand-500: #3f9b6b;
  --color-brand-600: #2f7d55;
  --color-brand-700: #256645;
  --color-brand-800: #1d5138;
  --color-brand-900: #143a28;

  --brand-rgb: 63, 155, 107;
  --accent-rgb: 240, 160, 75;
  --clay-rgb: 196, 98, 52;

  --color-accent: #f0a04b;
  --gradient-brand: linear-gradient(135deg, #256645 0%, #2f7d55 45%, #5fa860 100%);
  --button-hover-filter: brightness(1.1);

  --border-radius-tiny: 6px;
  --border-radius-sm: 10px;
  --border-radius-md: 14px;
  --border-radius-lg: 20px;

  --font-display: "Space Grotesk", "Inter", sans-serif;
  --glass-blur: blur(22px) saturate(150%);
}

:root.v2.light-mode {
  --color-grey-0: rgba(255, 253, 248, 0.62);
  --color-grey-50: rgba(255, 252, 245, 0.45);
  --color-grey-100: rgba(70, 52, 30, 0.07);
  --color-grey-200: rgba(70, 52, 30, 0.11);
  --color-grey-300: rgba(70, 52, 30, 0.18);
  --color-grey-400: #a39d90;
  --color-grey-500: #776f62;
  --color-grey-600: #564f45;
  --color-grey-700: #37322b;
  --color-grey-800: #231f1a;
  --color-grey-900: #15120e;

  --color-blue-100: #e0f0fa;
  --color-blue-700: #1d6390;
  --color-green-100: #dcf1e2;
  --color-green-700: #23683f;
  --color-yellow-100: #fcefd6;
  --color-yellow-700: #9a5a12;
  --color-silver-100: #ece8e1;
  --color-silver-700: #4a4339;
  --color-indigo-100: #f8e3d8;
  --color-indigo-700: #a54a24;

  --page-bg: #f5f0e6;
  --surface-glass: rgba(255, 253, 248, 0.58);
  --surface-border: rgba(255, 255, 255, 0.75);
  --glass-border: rgba(255, 255, 255, 0.75);
  --glass-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9),
    0 10px 40px rgba(70, 52, 30, 0.08);
  --aurora-1: rgba(var(--brand-rgb), 0.3);
  --aurora-2: rgba(var(--accent-rgb), 0.3);
  --aurora-3: rgba(var(--clay-rgb), 0.14);
  --grid-line: rgba(70, 52, 30, 0.05);
  /* Background variants (/aurora, /forest, /topo) */
  --grain-opacity: 0.05;
  --sun-glow: rgba(var(--accent-rgb), 0.32);
  --ridge-1: rgba(var(--brand-rgb), 0.1);
  --ridge-2: rgba(var(--brand-rgb), 0.16);
  --ridge-3: rgba(47, 125, 85, 0.24);
  --mist: rgba(245, 240, 230, 0.7);
  --topo-line: rgba(var(--brand-rgb), 0.16);
  --topo-line-strong: rgba(var(--clay-rgb), 0.18);
  --option-bg: #fffdf8;
  --uploader-bg: rgba(var(--brand-rgb), 0.08);
  --hero-bg: rgba(255, 253, 248, 0.55);
  --hero-glow-1: rgba(var(--brand-rgb), 0.26);
  --hero-glow-2: rgba(var(--accent-rgb), 0.26);

  --backdrop-color: rgba(35, 28, 18, 0.2);
  --shadow-sm: 0 1px 2px rgba(35, 28, 18, 0.05);
  --shadow-md: 0 8px 30px rgba(35, 28, 18, 0.07);
  --shadow-lg: 0 24px 60px rgba(35, 28, 18, 0.15);
}

:root.v2.dark-mode {
  /* Brighter greens so they read on the dark background */
  --color-brand-500: #6cc794;
  --color-brand-600: #43a370;
  --color-brand-700: #2f7d55;

  --color-grey-0: rgba(20, 31, 25, 0.58);
  --color-grey-50: rgba(12, 19, 15, 0.48);
  --color-grey-100: rgba(190, 225, 200, 0.08);
  --color-grey-200: rgba(190, 225, 200, 0.13);
  --color-grey-300: rgba(190, 225, 200, 0.22);
  --color-grey-400: #6f7d73;
  --color-grey-500: #98a69b;
  --color-grey-600: #c1ccc3;
  --color-grey-700: #dfe7e0;
  --color-grey-800: #eff4f0;
  --color-grey-900: #f9fbf8;

  --color-blue-100: rgba(96, 170, 220, 0.15);
  --color-blue-700: #9fd0ef;
  --color-green-100: rgba(var(--brand-rgb), 0.18);
  --color-green-700: #93dbb0;
  --color-yellow-100: rgba(var(--accent-rgb), 0.16);
  --color-yellow-700: #f6c98f;
  --color-silver-100: rgba(190, 200, 190, 0.13);
  --color-silver-700: #d3dbd4;
  --color-indigo-100: rgba(var(--clay-rgb), 0.2);
  --color-indigo-700: #f0b28f;

  --color-red-100: #ffe4e1;
  --color-red-700: #d9483b;
  --color-red-800: #b93a2f;

  --page-bg: #070c09;
  --surface-glass: rgba(20, 31, 25, 0.52);
  --surface-border: rgba(190, 225, 200, 0.11);
  --glass-border: rgba(190, 225, 200, 0.13);
  --glass-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05),
    0 12px 40px rgba(0, 0, 0, 0.45);
  --aurora-1: rgba(var(--brand-rgb), 0.38);
  --aurora-2: rgba(var(--accent-rgb), 0.22);
  --aurora-3: rgba(var(--clay-rgb), 0.18);
  --grid-line: rgba(190, 225, 200, 0.045);
  --grain-opacity: 0.07;
  --sun-glow: rgba(var(--accent-rgb), 0.18);
  --ridge-1: rgba(var(--brand-rgb), 0.1);
  --ridge-2: rgba(var(--brand-rgb), 0.15);
  --ridge-3: rgba(14, 36, 24, 0.92);
  --mist: rgba(7, 12, 9, 0.6);
  --topo-line: rgba(var(--brand-rgb), 0.17);
  --topo-line-strong: rgba(var(--accent-rgb), 0.14);
  --option-bg: #121c16;
  --uploader-bg: rgba(var(--brand-rgb), 0.1);
  --hero-bg: rgba(8, 14, 10, 0.9);
  --hero-glow-1: rgba(var(--brand-rgb), 0.45);
  --hero-glow-2: rgba(var(--accent-rgb), 0.3);

  --backdrop-color: rgba(3, 6, 4, 0.55);
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.4);
  --shadow-md: 0 10px 34px rgba(0, 0, 0, 0.38);
  --shadow-lg: 0 30px 70px rgba(0, 0, 0, 0.55);

  --image-grayscale: 0%;
  --image-opacity: 95%;
}

:root.v2 body {
  font-family: "Inter", "Poppins", sans-serif;
  letter-spacing: -0.005em;
  background: var(--page-bg);
}

/* Page titles fade from ink to forest green to amber */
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
  background: linear-gradient(90deg, rgba(var(--brand-rgb), 0.08), rgba(var(--accent-rgb), 0.05));
}

:root.v2 h1,
:root.v2 h2,
:root.v2 h3,
:root.v2 h4 {
  font-family: var(--font-display);
  letter-spacing: -0.02em;
  /* No "central-ized" splits; long IDs still wrap via overflow-wrap */
  hyphens: manual;
  text-wrap: balance;
}

:root.v2 ::selection {
  background: rgba(var(--accent-rgb), 0.35);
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
