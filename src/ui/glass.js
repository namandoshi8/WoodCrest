import { css } from "styled-components";

// Frosted-glass hooks for surfaces. The variables are defined only by the v2
// theme (src/v2/V2Styles.js), so in the classic UI these fall back to none.
export const glassBlur = css`
  backdrop-filter: var(--glass-blur, none);
  -webkit-backdrop-filter: var(--glass-blur, none);
`;

export const glassCard = css`
  ${glassBlur}
  box-shadow: var(--glass-shadow, none);
`;
