// Shared scroll state — updated by ScrollTrigger in section components,
// read by R3F scenes inside useFrame (which runs outside React's render
// cycle so a plain mutable object is the right shape here).

export const scrollState = {
  /** 0 → 1 for the whole page. */
  pageProgress: 0,
};
