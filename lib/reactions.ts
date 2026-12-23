// Chat reactions (👍 ⚽ 🔥 👏 🙌) that float up out of an element and fade,
// like a group chat answering: the App Store buttons release 5 to 7 when
// hovered with a mouse or pressed (components/ui/AppStoreButton.tsx).
// Decoration only: they go on one fixed, click-through layer over the
// page (.reactions in app/globals.css, hidden from screen readers), so no
// section clips them and they never widen the page. At most one burst per
// element every 1.5 s; none under reduced motion.

const EMOJI = ['👍', '⚽', '🔥', '👏', '🙌'] as const;
const FLIGHT_MS = 1600;
const STAGGER_MS = 70;
const GAP_MS = 1500;

const lastBurst = new WeakMap<Element, number>();

function layer(): HTMLElement {
  let host = document.getElementById('reactions');
  if (!host) {
    host = document.createElement('div');
    host.id = 'reactions';
    host.className = 'reactions';
    host.setAttribute('aria-hidden', 'true');
    document.body.appendChild(host);
  }
  return host;
}

export function burst(from: Element) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const now = performance.now();
  const last = lastBurst.get(from);
  if (last !== undefined && now - last < GAP_MS) return;
  const box = from.getBoundingClientRect();
  if (!box.width || !box.height) return;
  lastBurst.set(from, now);

  const host = layer();
  const count = 5 + Math.floor(Math.random() * 3);
  const first = Math.floor(Math.random() * EMOJI.length);
  for (let k = 0; k < count; k++) {
    const r = document.createElement('span');
    r.className = 'reaction';
    r.textContent = EMOJI[(first + k) % EMOJI.length];
    r.style.left = `${box.left + box.width * (0.15 + Math.random() * 0.7)}px`;
    r.style.top = `${box.top + box.height * 0.35}px`;
    r.style.setProperty('--dx', `${Math.round(Math.random() * 120 - 60)}px`);
    r.style.animationDelay = `${k * STAGGER_MS}ms`;
    host.appendChild(r);
    window.setTimeout(() => r.remove(), FLIGHT_MS + k * STAGGER_MS + 100);
  }
}
