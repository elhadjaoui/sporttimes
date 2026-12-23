import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { drawnArabicWords } from '@/lib/arabicShaping';
import { initial, spots, type Lineup } from '@/lib/lineup';

export const LINEUP_IMAGE_SIZE = { width: 1200, height: 630 };

const ARABIC = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/;

// Text for the renderer: Arabic needs its words joined and ordered by
// hand (lib/arabicShaping.ts says why), Latin goes in as it is.
function glyphs(text: string) {
  if (!ARABIC.test(text)) return text;
  return (
    <div style={{ display: 'flex', flexDirection: 'row-reverse', columnGap: '0.22em' }}>
      {drawnArabicWords(text).map((nodes, i) => (
        <div key={i} style={{ display: 'flex' }}>
          {nodes.map((node, j) => (
            <span key={j}>{node}</span>
          ))}
        </div>
      ))}
    </div>
  );
}
// The pitch lies across the image: the first team on the left, the
// second on the right.
const PITCH = { left: 60, top: 118, width: 1080, height: 452 };
const LINE = 'rgba(245,245,240,0.18)';

// A builder lineup as a 1200 × 630 PNG: the link preview of a shared
// builder link and the builder's "Download image".
export async function lineupImage(
  lineup: Lineup,
  { teams }: { teams: [string, string] }
) {
  const texts = [...teams, lineup.place, lineup.time, ...lineup.players.flat()];
  // Cairo has Latin letters too, so one Arabic name switches every text to it.
  const fonts = texts.some((text) => ARABIC.test(text))
    ? [
        {
          name: 'Cairo',
          data: await readFile(join(process.cwd(), 'app/fonts/cairo-black.ttf')),
          weight: 900 as const,
          style: 'normal' as const,
        },
      ]
    : undefined;
  const size = lineup.format === 11 ? 50 : 66;
  const details = [lineup.place, lineup.time].filter(Boolean).join(' · ');

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          background: '#050505',
          color: '#F5F5F0',
          ...(fonts && { fontFamily: 'Cairo' }),
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: PITCH.left,
            top: 34,
            width: PITCH.width,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', fontSize: 24, letterSpacing: 8, color: '#D4FF3A' }}>
            SPORTTIMES
          </div>
          <div style={{ display: 'flex', fontSize: 24, color: 'rgba(245,245,240,0.75)' }}>
            {glyphs(details)}
          </div>
        </div>
        <div
          style={{
            position: 'absolute',
            left: PITCH.left,
            top: 70,
            width: PITCH.width,
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 26,
          }}
        >
          {([0, 1] as const).map((team) => (
            <div key={team} style={{ display: 'flex', alignItems: 'center' }}>
              <div
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 999,
                  marginRight: 10,
                  background: team === 0 ? '#D4FF3A' : '#F5F5F0',
                }}
              />
              {glyphs(teams[team])}
            </div>
          ))}
        </div>
        <div
          style={{
            position: 'absolute',
            left: PITCH.left,
            top: PITCH.top,
            width: PITCH.width,
            height: PITCH.height,
            display: 'flex',
            borderRadius: 18,
            border: `1.5px solid ${LINE}`,
            background: '#0b0b0b',
          }}
        >
          <div style={{ position: 'absolute', left: PITCH.width / 2, top: 0, width: 1.5, height: PITCH.height, background: LINE }} />
          <div
            style={{
              position: 'absolute',
              left: PITCH.width / 2 - 70,
              top: PITCH.height / 2 - 70,
              width: 140,
              height: 140,
              borderRadius: 999,
              border: `1.5px solid ${LINE}`,
            }}
          />
          <div style={{ position: 'absolute', left: 0, top: PITCH.height * 0.2, width: PITCH.width * 0.16, height: PITCH.height * 0.6, border: `1.5px solid ${LINE}`, borderLeft: 'none' }} />
          <div style={{ position: 'absolute', right: 0, top: PITCH.height * 0.2, width: PITCH.width * 0.16, height: PITCH.height * 0.6, border: `1.5px solid ${LINE}`, borderRight: 'none' }} />
        </div>
        {([0, 1] as const).flatMap((team) =>
          spots(lineup.format, team).map((spot, index) => {
            const name = lineup.players[team][index];
            return (
              <div
                key={`${team}-${index}`}
                style={{
                  position: 'absolute',
                  left: PITCH.left + spot.depth * PITCH.width - size,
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
                    fontSize: size * 0.45,
                    ...(name
                      ? { background: team === 0 ? '#D4FF3A' : '#F5F5F0', color: '#050505' }
                      : { border: '2px solid rgba(245,245,240,0.5)', color: 'rgba(245,245,240,0.75)' }),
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
                      marginTop: 4,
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
            right: PITCH.left,
            bottom: 18,
            display: 'flex',
            fontSize: 18,
            color: 'rgba(245,245,240,0.55)',
          }}
        >
          sporttimes.app
        </div>
      </div>
    ),
    {
      ...LINEUP_IMAGE_SIZE,
      ...(fonts && { fonts }),
    }
  );
}
