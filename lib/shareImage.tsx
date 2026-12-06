import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 };

// The 1200x630 link preview: wordmark, a two-line tagline (the second in
// lime) and the lineup screenshot in a phone. Longer taglines, like article
// headings, take a smaller font size and a text width that leaves the
// phone room.

// The phone, in px: the same look as components/ui/PhoneMockup, which
// this renderer can't use (no container units). The 874 × 1600
// screenshot fits the screen's height below the status bar and loses
// a little off each side.
const PHONE = { width: 268, height: 581, bezel: 8, statusBar: 35 };
const SCREEN_WIDTH = PHONE.width - 2 * PHONE.bezel;
const CONTENT_HEIGHT = PHONE.height - 2 * PHONE.bezel - PHONE.statusBar;
const SHOT_WIDTH = Math.round((CONTENT_HEIGHT * 874) / 1600);
export async function shareImage(
  tagline: readonly [string, string],
  { fontSize = 76, textWidth }: { fontSize?: number; textWidth?: number } = {}
) {
  const screenshot = await readFile(
    join(process.cwd(), 'public/screens/lineup.jpeg')
  );
  const screenshotSrc = `data:image/jpeg;base64,${screenshot.toString('base64')}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          padding: '0 96px',
          background: '#050505',
          color: '#F5F5F0',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            height: '100%',
            ...(textWidth && { width: textWidth }),
          }}
        >
          <div style={{ fontSize: 26, letterSpacing: 8, color: '#D4FF3A' }}>
            SPORTTIMES
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              marginTop: 28,
              fontSize,
              lineHeight: 1.08,
              letterSpacing: -2,
            }}
          >
            <span>{tagline[0]}</span>
            <span style={{ color: '#D4FF3A' }}>{tagline[1]}</span>
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            alignSelf: 'center',
            width: PHONE.width,
            height: PHONE.height,
            padding: PHONE.bezel,
            borderRadius: 40,
            background: 'linear-gradient(160deg, #2a2b2c 0%, #121313 45%, #1c1d1e 100%)',
            boxShadow: '0 0 0 1px rgba(245, 245, 240, 0.12)',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              position: 'relative',
              width: SCREEN_WIDTH,
              height: PHONE.height - 2 * PHONE.bezel,
              borderRadius: 32,
              overflow: 'hidden',
              background: '#000',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                height: PHONE.statusBar,
                paddingLeft: 26,
                fontSize: 12,
                color: '#fff',
              }}
            >
              9:41
            </div>
            {/* Dynamic island */}
            <div
              style={{
                position: 'absolute',
                top: 8,
                left: (SCREEN_WIDTH - 76) / 2,
                width: 76,
                height: 22,
                borderRadius: 11,
                background: '#000',
                boxShadow: '0 0 0 1px rgba(255, 255, 255, 0.08)',
              }}
            />
            <div style={{ display: 'flex', height: CONTENT_HEIGHT, overflow: 'hidden' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={screenshotSrc}
                alt=""
                width={SHOT_WIDTH}
                height={CONTENT_HEIGHT}
                style={{ marginLeft: -(SHOT_WIDTH - SCREEN_WIDTH) / 2 }}
              />
            </div>
          </div>
        </div>
      </div>
    ),
    SHARE_IMAGE_SIZE
  );
}
