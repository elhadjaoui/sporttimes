import { useEffect, useState } from 'react';

// The screens that get the 3D scenes. Phones skip them: loading Three.js
// and running a WebGL render loop there costs seconds of blocked main
// thread for a background the hero text sits on top of anyway.
export const SHOWS_3D = '(min-width: 768px)';

// Whether a media query matches, kept up to date as the window changes.
// False on the server and until mount, so anything it gates never renders
// (and, behind next/dynamic, never downloads) where it doesn't match.
export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);

  return matches;
}
