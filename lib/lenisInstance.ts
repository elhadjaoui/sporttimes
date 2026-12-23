import type Lenis from 'lenis';

// The page's Lenis instance, held apart from hooks/useLenis.ts so the
// pieces that only need to pause or scroll it (the menu, modals, the
// builder) don't pull gsap and lenis into their bundle: this is a type-only
// import of Lenis.
let lenisInstance: Lenis | null = null;

export function getLenis(): Lenis | null {
  return lenisInstance;
}

export function setLenis(lenis: Lenis | null): void {
  lenisInstance = lenis;
}
