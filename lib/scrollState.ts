// Shared scroll state — updated by ScrollTrigger in section components and
// read outside React's render cycle (in animation frames), so a plain
// mutable object is the right shape here.

export const scrollState = {
  /** 0 → 1 for the whole page. */
  pageProgress: 0,
};
