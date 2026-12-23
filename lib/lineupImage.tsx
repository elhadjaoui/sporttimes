import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { CSSProperties } from 'react';
import { ImageResponse } from 'next/og';
import { drawnArabicWords } from '@/lib/arabicShaping';
import { initial, spots, type Lineup } from '@/lib/lineup';

export const LINEUP_IMAGE_SIZE = { width: 1200, height: 630 };

const ARABIC = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/;
const INK = '#F5F5F0';
const LIME = '#D4FF3A';

// The fonts, all TTF (the renderer can't read WOFF2): Anton for the
// title, Inter for the rest, as on the builder page's poster (static
// 600 and 700 instances of app/fonts/inter-latin.woff2, made with
// fontTools' instancer: the renderer draws a variable font at its
// default weight), and Cairo for Arabic. Anton and Inter have no Arabic
// letters, so every Arabic text is set in Cairo, the one Arabic font
// the renderer both reads and joins correctly. Each path is written out
// in full so the deployment's file tracing finds it.
// Each file is read once per server process and kept; a failed read is
// forgotten so the next request tries again.
const files = new Map<string, Promise<Buffer>>();
function cached(path: string) {
  let file = files.get(path);
  if (!file) {
    file = readFile(path);
    file.catch(() => files.delete(path));
    files.set(path, file);
  }
  return file;
}

async function loadFonts(arabic: boolean) {
  const [anton, interSemiBold, interBold, cairo] = await Promise.all([
    cached(join(process.cwd(), 'app/fonts/anton-regular.ttf')),
    cached(join(process.cwd(), 'app/fonts/inter-semibold.ttf')),
    cached(join(process.cwd(), 'app/fonts/inter-bold.ttf')),
    arabic ? cached(join(process.cwd(), 'app/fonts/cairo-black.ttf')) : null,
  ]);
  const font = (name: string, data: Buffer, weight: 400 | 600 | 700 | 900) => ({
    name,
    data,
    weight,
    style: 'normal' as const,
  });
  return [
    font('Anton', anton, 400),
    font('Inter', interSemiBold, 600),
    font('Inter', interBold, 700),
    ...(cairo ? [font('Cairo', cairo, 900)] : []),
  ];
}

// The night-pitch photo behind the poster, as on the builder page: a
// JPEG copy of public/images/blog/header-night-pitch.webp, a format the
// renderer is sure to read.
let photoUrl: Promise<string> | undefined;
function photo() {
  if (!photoUrl) {
    photoUrl = cached(join(process.cwd(), 'public/images/lineup-poster-bg.jpg')).then(
      (data) => `data:image/jpeg;base64,${data.toString('base64')}`
    );
    photoUrl.catch(() => {
      photoUrl = undefined;
    });
  }
  return photoUrl;
}

// One Arabic text as the renderer should get it: its words, each one a
// box of text nodes already joined and in drawing order (lib/arabicShaping.ts
// says why), to set in a right-to-left row. In Cairo, with no tracking:
// spaced-out letters would come apart.
function arabicWords(text: string, color?: string) {
  return drawnArabicWords(text).map((nodes, i) => (
    <div key={i} style={{ display: 'flex', fontFamily: 'Cairo', letterSpacing: 0, ...(color && { color }) }}>
      {nodes.map((node, j) => (
        <span key={j}>{node}</span>
      ))}
    </div>
  ));
}

// Text for the renderer: Arabic as a right-to-left row of words, Latin
// as it is.
function glyphs(text: string) {
  if (!ARABIC.test(text)) return text;
  return (
    <div style={{ display: 'flex', flexDirection: 'row-reverse', columnGap: '0.22em' }}>
      {arabicWords(text)}
    </div>
  );
}

// The poster, in px. The pitch lies across the image, the first team on
// the start side (left, or right in Arabic), the second on the other.
const SIDE = 60;
const PITCH = { left: SIDE, top: 152, width: 1200 - 2 * SIDE, height: 392 };
const LINE = 'rgba(245,245,240,0.2)';

// A builder lineup as a 1200 × 630 PNG, drawn as the matchday poster of
// the builder page (components/lineup/LineupPoster.tsx): the title, the
// two teams, the pitch, the place and time, and the site. The link
// preview of a shared builder link and the builder's "Download image".
export async function lineupImage(
  lineup: Lineup,
  {
    teams,
    title,
    vs,
  }: {
    teams: [string, string];
    // The builder dictionary's posterTitle and vs.
    title: { before: string; accent: string };
    vs: string;
  }
) {
  const details = [lineup.place, lineup.time].filter(Boolean).join(' · ');
  const texts = [title.before, title.accent, vs, ...teams, details, ...lineup.players.flat()];
  const rtl = ARABIC.test(title.before + title.accent);
  const [fonts, background] = await Promise.all([
    loadFonts(texts.some((text) => ARABIC.test(text))),
    photo(),
  ]);
  const row = rtl ? ('row-reverse' as const) : ('row' as const);
  const size = lineup.format === 11 ? 48 : 64;
  // A spot's place across the image: mirrored in Arabic.
  const x = (depth: number) => PITCH.left + (rtl ? 1 - depth : depth) * PITCH.width;
  const titlePart = (text: string, color: string) =>
    ARABIC.test(text) ? arabicWords(text, color) : [<div key={text} style={{ color }}>{text.trim()}</div>];
  const box = (style: CSSProperties) => (
    <div style={{ position: 'absolute', border: `1.5px solid ${LINE}`, ...style }} />
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          background: '#050505',
          color: INK,
          fontFamily: 'Inter',
          fontWeight: 600,
        }}
      >
        {/* The photo, darkened: the stands at the top, the floodlit grass
            under the pitch, kept dark enough for the names. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={background}
          alt=""
          width={1200}
          height={676}
          style={{ position: 'absolute', left: 0, top: -30, opacity: 0.65 }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: '100%',
            height: '100%',
            display: 'flex',
            backgroundImage:
              'linear-gradient(180deg, rgba(5,5,5,0.9) 0%, rgba(5,5,5,0.3) 40%, rgba(5,5,5,0.4) 72%, rgba(5,5,5,0.92) 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: '100%',
            height: '100%',
            display: 'flex',
            backgroundImage:
              'radial-gradient(70% 80% at 50% 58%, rgba(5,5,5,0) 0%, rgba(5,5,5,0.5) 100%)',
          }}
        />

        <div
          style={{
            position: 'absolute',
            left: SIDE,
            top: 24,
            width: PITCH.width,
            display: 'flex',
            flexDirection: row,
            columnGap: rtl ? '0.22em' : '0.24em',
            fontFamily: 'Anton',
            fontWeight: 400,
            fontSize: rtl ? 58 : 76,
            lineHeight: rtl ? 1.05 : 0.92,
            letterSpacing: '0.005em',
            textTransform: 'uppercase',
          }}
        >
          {titlePart(title.before, INK)}
          {titlePart(title.accent, LIME)}
        </div>

        <div
          style={{
            position: 'absolute',
            left: SIDE,
            top: 110,
            width: PITCH.width,
            display: 'flex',
            flexDirection: row,
            alignItems: 'center',
            columnGap: 16,
            fontWeight: 700,
            fontSize: 22,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}
        >
          <div style={{ display: 'flex' }}>{glyphs(teams[0])}</div>
          <div style={{ display: 'flex', color: LIME, fontWeight: 600 }}>{glyphs(vs)}</div>
          <div style={{ display: 'flex' }}>{glyphs(teams[1])}</div>
        </div>

        <div
          style={{
            position: 'absolute',
            left: PITCH.left,
            top: PITCH.top,
            width: PITCH.width,
            height: PITCH.height,
            display: 'flex',
            borderRadius: 10,
            border: `1.5px solid ${LINE}`,
          }}
        >
          <div style={{ position: 'absolute', left: PITCH.width / 2, top: 0, width: 1.5, height: PITCH.height, background: LINE }} />
          {box({
            left: PITCH.width / 2 - 64,
            top: PITCH.height / 2 - 64,
            width: 128,
            height: 128,
            borderRadius: 999,
          })}
          {box({ left: -1.5, top: PITCH.height * 0.2, width: PITCH.width * 0.16, height: PITCH.height * 0.6 })}
          {box({ right: -1.5, top: PITCH.height * 0.2, width: PITCH.width * 0.16, height: PITCH.height * 0.6 })}
          {box({ left: -1.5, top: PITCH.height * 0.37, width: PITCH.width * 0.055, height: PITCH.height * 0.26 })}
          {box({ right: -1.5, top: PITCH.height * 0.37, width: PITCH.width * 0.055, height: PITCH.height * 0.26 })}
        </div>
        {([0, 1] as const).flatMap((team) =>
          spots(lineup.format, team).map((spot, index) => {
            const name = lineup.players[team][index];
            return (
              <div
                key={`${team}-${index}`}
                style={{
                  position: 'absolute',
                  left: x(spot.depth) - size,
                  top: PITCH.top + spot.across * PITCH.height - size / 2,
                  width: size * 2,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: size,
                    height: size,
                    borderRadius: 999,
                    fontSize: size * 0.42,
                    fontWeight: 700,
                    ...(name
                      ? { background: team === 0 ? LIME : INK, color: '#050505' }
                      : {
                          border: '2px solid rgba(245,245,240,0.5)',
                          background: 'rgba(5,5,5,0.35)',
                          color: 'rgba(245,245,240,0.75)',
                        }),
                  }}
                >
                  {name ? glyphs(initial(name)) : '+'}
                </div>
                {name ? (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'center',
                      width: size * 2,
                      marginTop: 5,
                    }}
                  >
                    <div
                      style={{
                        // Arabic is a tree of flex boxes, so its label stays flex.
                        ...(ARABIC.test(name) ? { display: 'flex', justifyContent: 'flex-end' } : { display: 'block' }),
                        maxWidth: size * 2,
                        overflow: 'hidden',
                        whiteSpace: 'nowrap',
                        textOverflow: 'ellipsis',
                        fontSize: size * 0.3,
                        textShadow: '0 1px 4px rgba(5,5,5,0.9)',
                      }}
                    >
                      {glyphs(name)}
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })
        )}

        <div
          style={{
            position: 'absolute',
            left: SIDE,
            bottom: 26,
            width: PITCH.width,
            display: 'flex',
            flexDirection: row,
            justifyContent: 'space-between',
            alignItems: 'center',
            columnGap: 40,
            borderTop: '1px solid rgba(245,245,240,0.18)',
            paddingTop: 16,
            fontSize: 18,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: 'rgba(245,245,240,0.7)',
          }}
        >
          <div
            style={{
              // The place and time can be long: they stop short of the site.
              ...(ARABIC.test(details) ? { display: 'flex', justifyContent: 'flex-end' } : { display: 'block' }),
              maxWidth: 780,
              overflow: 'hidden',
              whiteSpace: 'nowrap',
              textOverflow: 'ellipsis',
            }}
          >
            {glyphs(details)}
          </div>
          <div style={{ display: 'flex', color: LIME }}>sporttimes.app</div>
        </div>
      </div>
    ),
    { ...LINEUP_IMAGE_SIZE, fonts }
  );
}
