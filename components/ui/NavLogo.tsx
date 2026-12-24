import Image from 'next/image';
import { APP_NAME_DISPLAY } from '@/lib/constants';

// The ball mark and the wordmark, in the header and the phone menu. The
// lockup reads left to right in every language: the wordmark stays Latin.
// The mark is decorative (alt=""), so the link's visible text is just the
// wordmark and its name ("SPORTTIMES — home") starts with it. It is
// public/screens/logo.png cropped to the ball, at 128px.
export default function NavLogo() {
  return (
    <span className="nav-lockup" dir="ltr">
      <Image
        className="nav-mark"
        src="/images/logo-mark.png"
        alt=""
        width={28}
        height={28}
        loading="eager"
      />
      <span className="nav-word">{APP_NAME_DISPLAY}</span>
    </span>
  );
}
