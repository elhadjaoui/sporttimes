import { APP_NAME_DISPLAY } from '@/lib/constants';

// The ST badge and the wordmark, in the header and the phone menu. The
// lockup reads left to right in every language: the wordmark stays Latin.
export default function NavLogo() {
  return (
    <span className="nav-lockup" dir="ltr">
      {/* Drawn from the attribute, so the link's visible text is just the
          wordmark and its name ("SPORTTIMES — home") starts with it. */}
      <span className="nav-badge" aria-hidden="true" data-badge="ST" />
      <span className="nav-word">{APP_NAME_DISPLAY}</span>
    </span>
  );
}
