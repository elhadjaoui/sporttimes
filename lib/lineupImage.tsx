import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { CSSProperties, ReactElement, ReactNode } from 'react';
import { ImageResponse } from 'next/og';
import { drawnArabicWords } from '@/lib/arabicShaping';
import { fontMetrics, textWidth, type FontMetrics } from '@/lib/fontMetrics';
import { getDictionary, type Locale } from '@/lib/i18n';
import { FORMATIONS, spots, type Lineup } from '@/lib/lineup';
import {
  benchNames,
  crestTextColor,
  fitScale,
  formationFor,
  GRAPHIC_FITS,
  GRAPHIC_SIZES,
  hasArabic,
  headline,
  headlineLines,
  headlineScale,
  initials,
  kitNeedsEdge,
  KITS,
  LIST_CAPACITY,
  listScales,
  nameScale,
  resolveTeamName,
  splitWhen,
  tagScale,
  visiblePlayers,
  type GraphicFormat,
  type GraphicLayout,
  type GraphicStyle,
  type MatchdayGraphicData,
  type MatchdayTeam,
} from '@/lib/matchday';

// The share graphic as a PNG: the same design as the HTML graphic
// (components/lineup/MatchdayGraphic.tsx and its CSS module), drawn by
// the renderer in next/og (satori). Story 1080×1920 and Post 1080×1350
// are the HTML graphic at --u = 4 px (1080 / 270), the link preview
// 1200×630 at --u = 2.5 px (1200 / 480), so every size below is the
// module's value times u. Flat colours, no photo. Flexbox only: no grid,
// no clip-path (the crest is an SVG shield), no `direction` (Arabic is
// laid out mirrored by hand). The renderer measures and places text its
// own way, so text boxes are sized and moved here to land where the
// browser puts them (text(), lineBox()); /graphic-preview in dev shows
// the HTML to compare with.

// The fonts, all TTF (the renderer can't read WOFF2): Anton for the
// display text, Inter for the small text (a static 700 instance of
// app/fonts/inter-latin.woff2, made with fontTools' instancer: the
// renderer draws a variable font at its default weight), and Cairo Black
// for Arabic. Anton and Inter have no Arabic letters, so every Arabic text
// is set in Cairo, the one Arabic font the renderer both reads and joins
// correctly. Each path is written out in full so the deployment's file
// tracing finds it.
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

// Each font's widths, read from the file once (lib/fontMetrics.ts).
const metricsOf = new WeakMap<Buffer, FontMetrics>();
function metrics(data: Buffer): FontMetrics {
  let m = metricsOf.get(data);
  if (!m) {
    m = fontMetrics(data);
    metricsOf.set(data, m);
  }
  return m;
}

type Metrics = { anton: FontMetrics; inter: FontMetrics; cairo: FontMetrics | null };

async function loadFonts(arabic: boolean) {
  const [anton, inter, cairo] = await Promise.all([
    cached(join(process.cwd(), 'app/fonts/anton-regular.ttf')),
    cached(join(process.cwd(), 'app/fonts/inter-bold.ttf')),
    arabic ? cached(join(process.cwd(), 'app/fonts/cairo-black.ttf')) : null,
  ]);
  const font = (name: string, data: Buffer, weight: 400 | 700 | 900) => ({
    name,
    data,
    weight,
    style: 'normal' as const,
  });
  return {
    fonts: [
      font('Anton', anton, 400),
      font('Inter', inter, 700),
      ...(cairo ? [font('Cairo', cairo, 900)] : []),
    ],
    metrics: {
      anton: metrics(anton),
      inter: metrics(inter),
      cairo: cairo ? metrics(cairo) : null,
    } satisfies Metrics,
  };
}

// ---- Colours ----

const INK = '#0B0B0B';
const LIGHT = '#F5F5F0';
const LIME = '#D4FF3A';

type Palette = {
  bg: string;
  fg: string;
  // MATCHDAY, the time and the site: lime on Night, the text colour else.
  accent: string;
  // The footer's rule, as [width in u, colour], at least 1 px.
  rule: [number, string];
  // The pitch's lines.
  line: string;
  // The outline of a kit the colour of the background.
  edge: string;
};

const PALETTES: Record<GraphicStyle, Palette> = {
  night: {
    bg: INK,
    fg: LIGHT,
    accent: LIME,
    rule: [1, 'rgba(245,245,240,0.2)'],
    line: 'rgba(245,245,240,0.25)',
    edge: 'rgba(245,245,240,0.6)',
  },
  paper: {
    bg: '#F3F1EA',
    fg: INK,
    accent: INK,
    rule: [1.5, INK],
    line: 'rgba(11,11,11,0.25)',
    edge: INK,
  },
  lime: {
    bg: LIME,
    fg: INK,
    accent: INK,
    rule: [1.5, INK],
    line: 'rgba(11,11,11,0.3)',
    edge: INK,
  },
};

// Paper's time sits on a lime highlighter stroke over its lower 45%.
const HIGHLIGHTER = `linear-gradient(180deg, rgba(212,255,58,0) 55%, ${LIME} 55%)`;

// ---- Text ----

type Ctx = {
  u: number;
  rtl: boolean;
  style: GraphicStyle;
  palette: Palette;
  metrics: Metrics;
};

type Family = 'display' | 'body';
const LATIN: Record<Family, { font: string; weight: 400 | 700; metrics: 'anton' | 'inter' }> = {
  display: { font: 'Anton', weight: 400, metrics: 'anton' },
  body: { font: 'Inter', weight: 700, metrics: 'inter' },
};

type TextOptions = {
  family: Family;
  // Font size, px.
  size: number;
  // Letter-spacing in em, for Latin text (Arabic letters must not come
  // apart, so Arabic text has none).
  tracking?: number;
  uppercase?: boolean;
  lineHeight: number;
  // Arabic text's line height, where it differs (Cairo is taller).
  arabicLineHeight?: number;
  // The room the text has, px: longer text is cut and ends in "…".
  maxWidth?: number;
  style?: CSSProperties;
};

function wordGap(ctx: Ctx, size: number) {
  return ctx.metrics.cairo ? textWidth(ctx.metrics.cairo, ' ', size) : size * 0.22;
}

// Letter-spacing in px. None at all on an Arabic graphic: the HTML
// graphic is lang="ar" there, and the site's :lang(ar) rule takes the
// tracking off everything in it, SPORTTIMES and the site included.
function trackingOf(ctx: Ctx, o: Pick<TextOptions, 'size' | 'tracking'>) {
  return ctx.rtl ? 0 : (o.tracking ?? 0) * o.size;
}

const EMOJI = /\p{Extended_Pictographic}/u;
const INVISIBLE = /[\p{M}\p{Cf}]/u;
const graphemes = new Intl.Segmenter('en', { granularity: 'grapheme' });

// A run's width in px in the `primary` font, with `letterSpacing` after
// each character, as the renderer measures it (unkerned) or draws it
// (kerned, as a browser does). A character the font lacks comes from the
// next loaded font that has it, as the renderer falls back; an emoji is a
// square image the size of the text; anything else the fonts lack (the
// renderer fetches a font for it) counts as 1em.
function runWidth(
  ctx: Ctx,
  text: string,
  primary: FontMetrics,
  size: number,
  letterSpacing: number,
  kerning: boolean,
) {
  const { anton, inter, cairo } = ctx.metrics;
  const fonts = [primary, anton, inter, ...(cairo ? [cairo] : [])];
  let width = 0;
  let previous: number | undefined;
  for (const { segment } of graphemes.segment(text)) {
    width += letterSpacing;
    if (EMOJI.test(segment)) {
      width += size;
      previous = undefined;
      continue;
    }
    for (const char of segment) {
      const code = char.codePointAt(0)!;
      const font = fonts.find((f) => f.has(code));
      if (!font) {
        if (!INVISIBLE.test(char)) width += size;
        previous = undefined;
        continue;
      }
      if (kerning && font === primary && previous !== undefined) {
        width += (primary.kerning(previous, code) * size) / primary.unitsPerEm;
      }
      width += (font.advance(code) * size) / font.unitsPerEm;
      previous = font === primary ? code : undefined;
    }
  }
  return width;
}

// How wide a text's box is, px: Latin kerned, with its tracking (and in
// capitals when it is uppercased); Arabic as its row of joined words, each
// node as the renderer measures it.
function measure(ctx: Ctx, text: string, o: Pick<TextOptions, 'family' | 'size' | 'tracking' | 'uppercase'>) {
  const latin = ctx.metrics[LATIN[o.family].metrics];
  const cased = (value: string) => (o.uppercase ? value.toUpperCase() : value);
  if (!hasArabic(text)) return runWidth(ctx, cased(text), latin, o.size, trackingOf(ctx, o), true);
  const words = drawnArabicWords(text);
  let width = Math.max(0, words.length - 1) * wordGap(ctx, o.size);
  for (const word of words) {
    for (const node of word) {
      width += hasArabic(node)
        ? runWidth(ctx, node, ctx.metrics.cairo!, o.size, 0, false)
        : runWidth(ctx, cased(node), latin, o.size, 0, false);
    }
  }
  return width;
}

// Text cut until it and its "…" fit `maxWidth`. Latin is cut by
// characters, as a browser's text-overflow: ellipsis cuts it (a space
// before the "…" stays, as there). Arabic is cut after its last whole word
// that fits, since a word cut short changes its last letter's shape and can
// read as another word; by characters only when not even the first word
// fits. The renderer has an ellipsis of its own, but it measures unkerned,
// so it cuts earlier than a browser, it clips accents and Cairo's dots with
// its box, it can't cut a row of joined Arabic words, and it is slow.
// Arabic is cut before it is joined.
function fitText(ctx: Ctx, text: string, o: TextOptions) {
  if (o.maxWidth === undefined || measure(ctx, text, o) <= o.maxWidth) return text;
  const chars = Array.from(text);
  if (hasArabic(text)) {
    const words = text.split(' ').filter(Boolean);
    for (let n = words.length - 1; n > 0; n--) {
      const cut = words.slice(0, n).join(' ') + '…';
      if (measure(ctx, cut, o) <= o.maxWidth) return cut;
    }
    for (let n = chars.length - 1; n > 0; n--) {
      const cut = chars.slice(0, n).join('').trimEnd() + '…';
      if (measure(ctx, cut, o) <= o.maxWidth) return cut;
    }
    return '…';
  }
  // The browser draws the "…" as a run of its own: no tracking after it,
  // no kerning before it.
  const ellipsis = measure(ctx, '…', o) - trackingOf(ctx, o);
  for (let n = chars.length - 1; n > 0; n--) {
    const kept = chars.slice(0, n).join('');
    if (measure(ctx, kept, o) + ellipsis <= o.maxWidth) return kept + '…';
  }
  return '…';
}

// The renderer's line box is not the browser's. Its height is the font's
// ascent plus descent times lineHeight / 1.2 (a browser's is the font size
// times line-height), and it places the baseline from the font's bounding
// box. So each text gets the lineHeight that makes its box the CSS height,
// and moves (position: relative) to put its baseline where the browser
// puts it: on the baseline of the family's Latin font, which is the first
// in the HTML's font list and so the line's strut.
function lineBox(m: FontMetrics, size: number, lineHeight: number) {
  const em = size / m.unitsPerEm;
  const content = (m.ascender - m.descender) * em;
  const typo = (m.typoAscender - m.typoDescender) * em;
  const height = lineHeight * size;
  return {
    lineHeight: (height / content) * 1.2,
    baseline: (height - content) / 2 + m.ascender * em,
    drawnBaseline: (content + height) / 2 + (m.yMax / (m.yMax - m.yMin) - 1) * typo,
  };
}

// A text node's style in `font`, as tall as `lineHeight` (CSS) and on the
// baseline `baseline` (px from its top; the font's own CSS baseline when
// left out).
function placed(m: FontMetrics, size: number, lineHeight: number, baseline?: number): CSSProperties {
  const box = lineBox(m, size, lineHeight);
  return {
    lineHeight: box.lineHeight,
    position: 'relative',
    top: (baseline ?? box.baseline) - box.drawnBaseline,
  };
}

// One line of text, cut to its maxWidth. Latin is one text box; Arabic is
// a right-to-left row of words, each one a box of text nodes already
// joined and in drawing order (lib/arabicShaping.ts says why). A node of
// an Arabic text with no Arabic in it (SPORTTIMES, 19:00) is set in the
// Latin font, as the browser's fallback would.
function text(ctx: Ctx, raw: string, o: TextOptions): ReactElement {
  const latin = LATIN[o.family];
  const latinMetrics = ctx.metrics[latin.metrics];
  // Runs of spaces collapse, as in the browser (no-break spaces stay).
  const value = raw.replace(/[ \t\r\n\f]+/g, ' ');
  const fitted = fitText(ctx, value, o);
  // A cut Latin text's box takes all its room, as a browser's ellipsis box
  // does (its last letters fill it). Arabic, cut after a whole word, keeps
  // the width of what is left, so a name tag doesn't end in a gap.
  const cut = fitted !== value;
  if (!hasArabic(fitted)) {
    // The renderer lays text out unkerned but draws it kerned, so a box of
    // its own size would end after the text by the kerning (MATCHDAY on
    // the end side would stop short of the edge). The box gets the kerned
    // width, a browser's.
    return (
      <div
        style={{
          display: 'block',
          flexShrink: 0,
          width: cut ? o.maxWidth : measure(ctx, fitted, o),
          fontFamily: latin.font,
          fontWeight: latin.weight,
          fontSize: o.size,
          letterSpacing: trackingOf(ctx, o),
          whiteSpace: 'pre',
          ...placed(latinMetrics, o.size, o.lineHeight),
          ...(o.uppercase && { textTransform: 'uppercase' }),
          ...o.style,
        }}
      >
        {fitted}
      </div>
    );
  }
  const lineHeight = o.arabicLineHeight ?? o.lineHeight;
  const baseline = lineBox(latinMetrics, o.size, lineHeight).baseline;
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'row-reverse',
        // Its words from the start side of the graphic.
        justifyContent: ctx.rtl ? 'flex-start' : 'flex-end',
        flexShrink: 0,
        columnGap: wordGap(ctx, o.size),
        fontSize: o.size,
        letterSpacing: 0,
        ...(o.uppercase && { textTransform: 'uppercase' }),
        ...o.style,
      }}
    >
      {drawnArabicWords(fitted).map((nodes, i) => (
        <div key={i} style={{ display: 'flex' }}>
          {nodes.map((node, j) => {
            const arabic = hasArabic(node);
            const m = arabic ? ctx.metrics.cairo! : latinMetrics;
            return (
              <span
                key={j}
                style={{
                  fontFamily: arabic ? 'Cairo' : latin.font,
                  fontWeight: arabic ? 900 : latin.weight,
                  whiteSpace: 'pre',
                  ...placed(m, o.size, lineHeight, baseline),
                }}
              >
                {node}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

// A row that reads from the start side: left to right, or right to left
// in Arabic.
const row = (ctx: Ctx) => (ctx.rtl ? ('row-reverse' as const) : ('row' as const));
const start = (ctx: Ctx) => (ctx.rtl ? ('flex-end' as const) : ('flex-start' as const));
// Margin on the end side of a row item.
const marginEnd = (ctx: Ctx, value: number): CSSProperties =>
  ctx.rtl ? { marginLeft: value } : { marginRight: value };

// ---- Parts ----

// The crest: a shield in the kit colour with the team's initials. A kit
// the colour of the background draws the shield on an outline.
function shield(x: number, y: number, w: number, h: number) {
  return `M${x} ${y}H${x + w}V${y + h * 0.62}L${x + w / 2} ${y + h}L${x} ${y + h * 0.62}Z`;
}

function crest(ctx: Ctx, team: MatchdayTeam, w: number, h: number, size: number) {
  const { u, palette } = ctx;
  const edged = kitNeedsEdge(team.kit, ctx.style);
  const edge = edged ? Math.max(1, 1.4 * u) : 0;
  const letters = initials(team.name);
  const arabic = hasArabic(letters);
  // The initials sit in the shield's box above 12% of its width (the
  // HTML's padding-bottom: 12%), centred.
  const inner = w - 2 * edge;
  const letterSize = (arabic ? 8 / 7 : 1) * size;
  const baseline = lineBox(ctx.metrics.inter, letterSize, 1).baseline;
  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        flexShrink: 0,
        width: w,
        height: h,
        padding: edge,
      }}
    >
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={shield(0, 0, w, h)} fill={edged ? palette.edge : KITS[team.kit]} />
        {edged && <path d={shield(edge, edge, inner, h - 2 * edge)} fill={KITS[team.kit]} />}
      </svg>
      <div
        style={{
          display: 'flex',
          flexDirection: arabic ? 'row-reverse' : 'row',
          alignItems: 'center',
          justifyContent: 'center',
          width: inner,
          height: h - 2 * edge,
          paddingBottom: inner * 0.12,
          color: crestTextColor(team.kit),
          fontSize: letterSize,
          letterSpacing: arabic ? 0 : 0.02 * letterSize,
        }}
      >
        {/* Two Arabic initials are two lone letters, kept apart: each is
            its own text node (Cairo has no zero-width non-joiner). */}
        {Array.from(letters)
          .filter((c) => c !== '\u200C')
          .map((c, i) => {
            const letterArabic = hasArabic(c);
            return (
              <span
                key={i}
                style={{
                  fontFamily: letterArabic ? 'Cairo' : 'Inter',
                  fontWeight: letterArabic ? 900 : 700,
                  ...placed(letterArabic ? ctx.metrics.cairo! : ctx.metrics.inter, letterSize, 1, baseline),
                }}
              >
                {c}
              </span>
            );
          })}
      </div>
    </div>
  );
}

type HeadlineOptions = {
  head: ReturnType<typeof headline>;
  matchday: string;
  oneLine: boolean;
  // Players per team, so longer lists take some of the headline's room
  // (0 for layouts without a list under it).
  count: number;
  fits: number;
  // Full size, px, and the room across, px.
  size: number;
  width: number;
  lineHeight: number;
  // The size, as a multiple of the full size, when the caller has worked
  // it out (listScales); else headlineScale's.
  scale?: number;
  style?: CSSProperties;
};

// The day and time in huge Anton (Cairo Black for Arabic), the time in
// the accent: lime on Night, on a highlighter on Paper, plain on Lime.
function headlineBlock(ctx: Ctx, o: HeadlineOptions) {
  const { head } = o;
  const lines = headlineLines(head, o.matchday, o.oneLine);
  // The HTML graphic's estimate (so both shrink alike), and smaller still
  // if the line measured in the font would not fit.
  let scale = o.scale ?? headlineScale(lines, o.count, o.fits);
  for (const line of lines) {
    const width = measure(ctx, line, { family: 'display', size: o.size * scale, uppercase: true });
    if (width > o.width) scale = Math.max(0.3, (scale * o.width) / width);
  }
  const size = o.size * scale;
  const textOptions = (lineHeight = o.lineHeight): TextOptions => ({
    family: 'display',
    size,
    lineHeight,
    arabicLineHeight: 1.25,
    uppercase: true,
    maxWidth: o.width,
  });
  const accent = (value: string, lineHeight: number) => {
    const t = text(ctx, value, {
      ...textOptions(lineHeight),
      style: ctx.style === 'night' ? { color: ctx.palette.accent } : undefined,
    });
    if (ctx.style !== 'paper') return t;
    return (
      <div style={{ display: 'flex', flexShrink: 0, backgroundImage: HIGHLIGHTER }}>{t}</div>
    );
  };
  const lineHeightOf = (value: string) => (hasArabic(value) ? 1.25 : o.lineHeight);

  let content: ReactNode;
  if (!head) {
    content = <div style={{ display: 'flex' }}>{accent(o.matchday, lineHeightOf(o.matchday))}</div>;
  } else if (o.oneLine) {
    const lh = lineHeightOf(head.day ?? '');
    content = (
      <div
        style={{
          display: 'flex',
          flexDirection: row(ctx),
          alignItems: 'flex-end',
          columnGap: head.day && head.time ? textWidth(ctx.metrics.anton, ' ', size) : 0,
          lineHeight: lh,
        }}
      >
        {head.day && text(ctx, head.day, textOptions(lh))}
        {head.time && accent(head.time, lh)}
      </div>
    );
  } else {
    content = [
      head.day && (
        <div key="day" style={{ display: 'flex' }}>
          {text(ctx, head.day, textOptions(lineHeightOf(head.day)))}
        </div>
      ),
      head.time && (
        <div key="time" style={{ display: 'flex' }}>
          {accent(head.time, o.lineHeight)}
        </div>
      ),
    ];
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: start(ctx), ...o.style }}>
      {content}
    </div>
  );
}

// "East Field · 5-a-side": a long place ends in an ellipsis, the format
// always shows.
function whereLine(
  ctx: Ctx,
  where: string | undefined,
  formatLabel: string,
  o: { size: number; lineHeight: number; width: number; tracking?: number; style?: CSSProperties },
) {
  const place = where?.trim() ?? '';
  const fmt = formatLabel.trim();
  if (!place && !fmt) return null;
  const options: TextOptions = {
    family: 'body',
    size: o.size,
    tracking: o.tracking ?? 0.16,
    uppercase: true,
    lineHeight: o.lineHeight,
  };
  const sep = place && fmt ? '\u00A0·\u00A0' : '';
  const fixed = (sep ? measure(ctx, sep, options) : 0) + (fmt ? measure(ctx, fmt, options) : 0);
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: row(ctx),
        alignItems: 'center',
        width: o.width,
        ...o.style,
      }}
    >
      {place && text(ctx, place, { ...options, maxWidth: Math.max(0, o.width - fixed) })}
      {sep && text(ctx, sep, { ...options, style: { flexShrink: 0 } })}
      {fmt && text(ctx, fmt, { ...options, style: { flexShrink: 0 } })}
    </div>
  );
}

type ListSizes = {
  // The column's width, px.
  width: number;
  bar: number;
  nameTop: number;
  nameBottom: number;
  nameSize: number;
  nameGap: number;
  crest: [number, number, number];
  playerSize: number;
  lead: number;
  numbered: boolean;
};

// One team: the kit bar, the crest and name, then the players, numbered
// 01, 02… in the Story and Post. Beyond 11, the last row is "+N".
function teamColumn(ctx: Ctx, team: MatchdayTeam, s: ListSizes, fits: number) {
  const { u, palette } = ctx;
  const kit = KITS[team.kit];
  const edged = kitNeedsEdge(team.kit, ctx.style);
  const nameSize = s.nameSize * fitScale([team.name], fits, 0.6);
  const { shown, extra } = visiblePlayers(team.players, LIST_CAPACITY, true);
  const plOptions: TextOptions = {
    family: 'display',
    size: s.playerSize,
    tracking: 0.02,
    uppercase: true,
    lineHeight: s.lead,
  };
  const numberGap = 0.26 * s.playerSize;
  const number = (i: number) => String(i + 1).padStart(2, '0');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1, flexBasis: 0, minWidth: 0 }}>
      <div
        style={{
          display: 'flex',
          height: s.bar,
          background: kit,
          ...(edged && { border: `${Math.max(1, 1.2 * u)}px solid ${palette.edge}` }),
        }}
      />
      <div
        style={{
          display: 'flex',
          flexDirection: row(ctx),
          alignItems: 'center',
          columnGap: s.nameGap,
          marginTop: s.nameTop,
          marginBottom: s.nameBottom,
        }}
      >
        {crest(ctx, team, ...s.crest)}
        {text(ctx, team.name, {
          family: 'display',
          size: nameSize,
          uppercase: true,
          lineHeight: 1.1,
          maxWidth: s.width - s.crest[0] - s.nameGap,
        })}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {shown.map((name, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: row(ctx), alignItems: 'center' }}>
            {s.numbered &&
              text(ctx, number(i), {
                ...plOptions,
                style: { opacity: 0.4, ...marginEnd(ctx, numberGap) },
              })}
            {name.trim()
              ? text(ctx, name.trim(), {
                  ...plOptions,
                  maxWidth: s.width - (s.numbered ? measure(ctx, number(i), plOptions) + numberGap : 0),
                })
              : text(ctx, '—', { ...plOptions, style: { opacity: 0.35 } })}
          </div>
        ))}
        {extra > 0 && (
          <div
            style={{
              display: 'flex',
              flexDirection: row(ctx),
              ...(ctx.rtl ? { paddingRight: 2 * u } : { paddingLeft: 2 * u }),
            }}
          >
            {text(ctx, `+${extra}`, {
              ...plOptions,
              style: ctx.style === 'night' ? { color: kit } : { opacity: 0.6 },
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function lists(
  ctx: Ctx,
  teams: [MatchdayTeam, MatchdayTeam],
  o: Omit<ListSizes, 'width' | 'lead' | 'playerSize'> & {
    // The two columns' room, px, and the gap between them.
    width: number;
    gap: number;
    playerSize: number;
    leadOffset: number;
    fits: number;
    // The type, when the caller has worked it out (listScales).
    names?: { size: number; leading: number };
    style?: CSSProperties;
  },
) {
  const count = Math.max(teams[0].players.length, teams[1].players.length);
  const scale = o.names ?? nameScale(count, listsHaveArabic(teams));
  const sizes: ListSizes = {
    ...o,
    width: (o.width - o.gap) / 2,
    playerSize: o.playerSize * scale.size,
    lead: scale.leading + o.leadOffset,
  };
  return (
    <div style={{ display: 'flex', flexDirection: row(ctx), columnGap: o.gap, ...o.style }}>
      {teamColumn(ctx, teams[0], sizes, o.fits)}
      {teamColumn(ctx, teams[1], sizes, o.fits)}
    </div>
  );
}

// Whether any name in the two lists is Arabic: the lists then get Cairo's
// taller leading and the pitch its smaller tags (nameScale, tagScale).
function listsHaveArabic(teams: [MatchdayTeam, MatchdayTeam]) {
  return teams.some((team) => team.players.some(hasArabic));
}

// The bench, on one line: its label ("Subs"), then the names with " · "
// between them. Where they run past the line, the name there is cut with
// an ellipsis (fitText) and the rest are left out, as the HTML graphic
// cuts the line. Null when nobody is on the bench.
function benchLine(
  ctx: Ctx,
  g: MatchdayGraphicData,
  o: { size: number; width: number; style?: CSSProperties },
) {
  const names = benchNames(g.substitutes);
  if (!names.length) return null;
  const { u } = ctx;
  const label = g.labels.substitutes?.trim() ?? '';
  const base: TextOptions = { family: 'body', size: o.size, uppercase: true, lineHeight: 1.25 };
  const labelOptions: TextOptions = { ...base, tracking: 0.16, style: { opacity: 0.6, flexShrink: 0 } };
  const nameOptions: TextOptions = { ...base, tracking: 0.06 };
  const sep = '\u00A0·\u00A0';
  const sepOptions: TextOptions = { ...nameOptions, style: { opacity: 0.6, flexShrink: 0 } };
  const labelGap = 6 * u;
  let room = o.width - (label ? measure(ctx, label, labelOptions) + labelGap : 0);
  const parts: ReactElement[] = [];
  for (const [i, name] of names.entries()) {
    const sepWidth = i > 0 ? measure(ctx, sep, sepOptions) : 0;
    if (sepWidth >= room) break;
    if (i > 0) parts.push(<div key={`s${i}`} style={{ display: 'flex' }}>{text(ctx, sep, sepOptions)}</div>);
    room -= sepWidth;
    const width = measure(ctx, name, nameOptions);
    parts.push(
      <div key={i} style={{ display: 'flex' }}>
        {text(ctx, name, { ...nameOptions, maxWidth: Math.min(width, room) })}
      </div>,
    );
    room -= width;
    if (room <= 0) break;
  }
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: row(ctx),
        alignItems: 'center',
        width: o.width,
        ...o.style,
      }}
    >
      {label && text(ctx, label, { ...labelOptions, style: { ...labelOptions.style, ...marginEnd(ctx, labelGap) } })}
      {parts}
    </div>
  );
}

// "Organised on SPORTTIMES" (or the place and format) and the site, over
// the rule.
function footer(ctx: Ctx, first: ReactNode, o: { size: number; style?: CSSProperties }) {
  const { u, palette } = ctx;
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: row(ctx),
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        columnGap: 10 * u,
        paddingTop: 10 * u,
        borderTop: `${Math.max(1, palette.rule[0] * u)}px solid ${palette.rule[1]}`,
        ...o.style,
      }}
    >
      {first}
      {text(ctx, 'sporttimes.app', {
        family: 'body',
        size: o.size,
        tracking: 0.14,
        uppercase: true,
        lineHeight: 1.2,
        style: { color: palette.accent, flexShrink: 0 },
      })}
    </div>
  );
}

// An Arabic tag's line, in em, with no padding above or below (the
// module's .tag[data-ar]): Cairo's letters from the top of أ to the dots
// of ي take 1.5em.
const TAG_ARABIC_LINE_HEIGHT = 1.6;

// Team A (the first) defends the bottom goal, team B the top one, as on
// the app's pitch. spots() gives each spot's depth from team A's goal
// line and its place across; Arabic mirrors across.
function pitch(ctx: Ctx, teams: [MatchdayTeam, MatchdayTeam], width: number) {
  const { u, palette } = ctx;
  const lw = Math.max(1, u);
  const format = formationFor(Math.max(teams[0].players.length, teams[1].players.length));
  const ts = tagScale(format, listsHaveArabic(teams));
  const inner = width - 2 * lw;
  // How many share each spot's line: a line of four puts its tags a fifth
  // of the pitch apart, so each may take 82% of that.
  const lineSizes = FORMATIONS[format].flatMap((n) => Array<number>(n).fill(n));
  const tagSize = 12 * u * ts;
  const padX = 6 * u * ts;
  const padY = 4 * u * ts;
  const tag = (team: MatchdayTeam, value: string, maxWidth: number, style?: CSSProperties) => {
    const arabic = hasArabic(value);
    const edged = kitNeedsEdge(team.kit, ctx.style);
    return (
      <div
        style={{
          display: 'flex',
          flexShrink: 0,
          padding: arabic ? `0 ${padX}px` : `${padY}px ${padX}px`,
          borderRadius: 3 * u,
          background: KITS[team.kit],
          color: crestTextColor(team.kit),
          // The HTML's outline is a box-shadow ring outside the tag; a
          // border as wide, on a tag grown by it, draws the same (and the
          // renderer draws shadows slowly).
          ...(edged && { border: `${lw}px solid ${palette.edge}`, margin: -lw }),
          ...style,
        }}
      >
        {text(ctx, value, {
          family: 'display',
          size: tagSize,
          tracking: 0.02,
          uppercase: true,
          lineHeight: 1.05,
          arabicLineHeight: TAG_ARABIC_LINE_HEIGHT,
          maxWidth: maxWidth - 2 * padX,
        })}
      </div>
    );
  };
  // A tag's height, to centre it on its spot.
  const tagHeight = (value: string) =>
    hasArabic(value) ? TAG_ARABIC_LINE_HEIGHT * tagSize : 1.05 * tagSize + 2 * padY;

  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        flexGrow: 1,
        flexBasis: 0,
        minHeight: 0,
        marginTop: 12 * u,
        border: `${lw}px solid ${palette.line}`,
        borderRadius: 6 * u,
      }}
    >
      <div style={{ position: 'absolute', left: 0, top: '50%', width: '100%', height: lw, background: palette.line }} />
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: 44 * u,
          height: 44 * u,
          marginLeft: -22 * u,
          marginTop: -22 * u,
          border: `${lw}px solid ${palette.line}`,
          borderRadius: 999,
        }}
      />
      {teams.flatMap((team, t) => {
        const teamSpots = spots(format, t as 0 | 1);
        const { extra } = visiblePlayers(team.players, teamSpots.length);
        const marks = teamSpots.map((spot, i) => {
          const name = team.players[i]?.trim() ?? '';
          const across = ctx.rtl ? 1 - spot.across : spot.across;
          const left = `${across * 100}%`;
          const top = `${(1 - spot.depth) * 100}%`;
          if (!name) {
            const dot = 7 * u;
            return (
              <div
                key={`${t}-${i}`}
                style={{
                  position: 'absolute',
                  left,
                  top,
                  width: dot,
                  height: dot,
                  marginLeft: -dot / 2,
                  marginTop: -dot / 2,
                  borderRadius: 999,
                  background: KITS[team.kit],
                  opacity: 0.5,
                  ...(kitNeedsEdge(team.kit, ctx.style) && {
                    border: `${lw}px solid ${palette.edge}`,
                    width: dot + 2 * lw,
                    height: dot + 2 * lw,
                    marginLeft: -dot / 2 - lw,
                    marginTop: -dot / 2 - lw,
                  }),
                }}
              />
            );
          }
          const maxWidth = (inner * Math.min(40, 82 / (lineSizes[i] + 1))) / 100;
          const height = tagHeight(name);
          return (
            <div
              key={`${t}-${i}`}
              style={{
                position: 'absolute',
                left,
                top,
                width: maxWidth,
                height,
                marginLeft: -maxWidth / 2,
                marginTop: -height / 2,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              {tag(team, name, maxWidth)}
            </div>
          );
        });
        if (extra > 0) {
          // Players the pitch has no spot for: "+3" in the team's own
          // corner, the first team's at the bottom, the second's at the top.
          marks.push(
            <div
              key={`${t}-more`}
              style={{
                position: 'absolute',
                display: 'flex',
                ...(ctx.rtl ? { left: 6 * u } : { right: 6 * u }),
                ...(t === 0 ? { bottom: 6 * u } : { top: 6 * u }),
              }}
            >
              {tag(team, `+${extra}`, inner)}
            </div>,
          );
        }
        return marks;
      })}
    </div>
  );
}

// ---- The graphic ----

const PADDING: Record<GraphicFormat, [number, number, number]> = {
  // Top, sides, bottom, in u.
  story: [22, 20, 18],
  post: [20, 18, 16],
  og: [20, 22, 20],
};

// The Story's and Post's column, filling the graphic inside its padding.
const column: CSSProperties = { display: 'flex', flexDirection: 'column', flexGrow: 1, minHeight: 0 };

function storyOrPost(ctx: Ctx, g: MatchdayGraphicData, layout: GraphicLayout, width: number) {
  const { u, palette } = ctx;
  const post = g.format === 'post';
  const head = headline(g.when);
  const count = Math.max(g.teams[0].players.length, g.teams[1].players.length);
  const fits = GRAPHIC_FITS[g.format];
  const small = (size: number, tracking: number): TextOptions => ({
    family: 'body',
    size: size * u,
    tracking,
    uppercase: true,
    lineHeight: 1.2,
  });

  const top = (
    <div
      style={{
        display: 'flex',
        flexDirection: row(ctx),
        justifyContent: 'space-between',
        columnGap: 10 * u,
      }}
    >
      {text(ctx, 'SPORTTIMES', small(8, 0.2))}
      {/* With no day or time the headline is the MATCHDAY word itself. */}
      {head && text(ctx, g.labels.matchday, { ...small(8, 0.2), style: { color: palette.accent } })}
    </div>
  );

  const formation = layout === 'formation';
  // The lists, the headline above them and the bench share the height.
  const scales = formation
    ? null
    : listScales({
        format: post ? 'post' : 'story',
        lines: headlineLines(head, g.labels.matchday, post),
        count,
        arabic: listsHaveArabic(g.teams),
        bench: benchNames(g.substitutes).length > 0,
        fits: fits.list,
      });
  const when = headlineBlock(ctx, {
    head,
    matchday: g.labels.matchday,
    oneLine: formation || post,
    count: formation ? 0 : count,
    fits: fits[layout],
    size: (formation ? (post ? 38 : 44) : post ? 50 : 70) * u,
    width,
    lineHeight: 0.84,
    scale: scales?.headline,
    style: { marginTop: (formation ? (post ? 10 : 14) : post ? 12 : 16) * u },
  });

  if (!formation) {
    const organised = text(ctx, g.labels.organisedOn, {
      ...small(7.5, 0.14),
      maxWidth: width - measure(ctx, 'sporttimes.app', { ...small(7.5, 0.14) }) - 10 * u,
      style: { opacity: 0.6 },
    });
    return (
      <div style={column}>
        {top}
        {when}
        {whereLine(ctx, g.where, g.formatLabel, {
          size: 9 * u,
          lineHeight: 1.25,
          width,
          style: { marginTop: (post ? 7 : 8) * u },
        })}
        {lists(ctx, g.teams, {
          width,
          gap: 14 * u,
          bar: (post ? 4 : 5) * u,
          nameTop: (post ? 8 : 10) * u,
          nameBottom: (post ? 9 : 12) * u,
          nameSize: (post ? 15 : 16) * u,
          nameGap: 6 * u,
          crest: [20 * u, 23 * u, 7 * u],
          playerSize: (post ? 15 : 19) * u,
          leadOffset: 0,
          numbered: true,
          fits: fits.team,
          names: scales?.names,
          style: { marginTop: (post ? 16 : 26) * u },
        })}
        {benchLine(ctx, g, { size: 7.5 * u, width, style: { marginTop: (post ? 10 : 14) * u } })}
        {footer(ctx, organised, {
          size: 7.5 * u,
          style: { marginTop: 'auto', ...(post && { paddingTop: 8 * u }) },
        })}
      </div>
    );
  }

  const sideWidth = (width - 12 * u) / 2;
  const sides = (
    <div style={{ display: 'flex', flexDirection: row(ctx), columnGap: 12 * u, marginTop: 10 * u }}>
      {g.teams.map((team, i) => {
        const size = 13 * u * fitScale([team.name], fits.side, 0.6);
        // The first team reads from the start side, the second from the
        // end: name, then crest.
        const reversed = (i === 1) !== ctx.rtl;
        return (
          <div
            key={i}
            style={{
              display: 'flex',
              flexDirection: reversed ? 'row-reverse' : 'row',
              alignItems: 'center',
              columnGap: 5 * u,
              flexGrow: 1,
              flexBasis: 0,
              minWidth: 0,
            }}
          >
            {crest(ctx, team, 14 * u, 16 * u, 5 * u)}
            {text(ctx, team.name, {
              family: 'display',
              size,
              uppercase: true,
              lineHeight: 1.1,
              maxWidth: sideWidth - 19 * u,
            })}
          </div>
        );
      })}
    </div>
  );

  const siteWidth = measure(ctx, 'sporttimes.app', small(7.5, 0.14));
  return (
    <div style={column}>
      {top}
      {when}
      {sides}
      {pitch(ctx, g.teams, width)}
      {benchLine(ctx, g, { size: 7.5 * u, width, style: { marginTop: 10 * u } })}
      {footer(
        ctx,
        <div style={{ display: 'flex', opacity: 0.6, minWidth: 0 }}>
          {whereLine(ctx, g.where, g.formatLabel, {
            size: 7.5 * u,
            lineHeight: 1.2,
            tracking: 0.14,
            width: width - siteWidth - 10 * u,
          })}
        </div>,
        { size: 7.5 * u, style: { marginTop: 12 * u, ...(post && { paddingTop: 8 * u }) } },
      )}
    </div>
  );
}

// The link preview, 1200×630: the headline on the start side, both lists
// on the end side, as WhatsApp shows it under a link.
function og(ctx: Ctx, g: MatchdayGraphicData, width: number) {
  const { u, palette } = ctx;
  const head = headline(g.when);
  // The HTML's columns: 1fr and 1.25fr with a 16u gap.
  const gap = 16 * u;
  const infoWidth = (width - gap) / 2.25;
  const listsWidth = width - gap - infoWidth;
  const label: TextOptions = {
    family: 'body',
    size: 8 * u,
    tracking: 0.2,
    uppercase: true,
    lineHeight: 1.2,
    style: { color: palette.accent },
  };
  return (
    <div style={{ display: 'flex', flexDirection: row(ctx), columnGap: gap, width: '100%', height: '100%' }}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: start(ctx),
          width: infoWidth,
          flexShrink: 0,
        }}
      >
        {text(ctx, head ? g.labels.matchday : 'SPORTTIMES', label)}
        {headlineBlock(ctx, {
          head,
          matchday: g.labels.matchday,
          oneLine: false,
          count: 0,
          fits: GRAPHIC_FITS.og.list,
          size: 58 * u,
          width: infoWidth,
          lineHeight: 0.86,
          style: { marginTop: 10 * u },
        })}
        {whereLine(ctx, g.where, g.formatLabel, {
          size: 9 * u,
          lineHeight: 1.3,
          width: infoWidth,
          style: { marginTop: 8 * u, opacity: 0.7 },
        })}
        {/* No line height of its own in the HTML: the page's 1.5. */}
        {text(ctx, 'sporttimes.app', {
          ...label,
          tracking: 0.16,
          lineHeight: 1.5,
          style: { ...label.style, marginTop: 'auto' },
        })}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', width: listsWidth, flexShrink: 0 }}>
        {lists(ctx, g.teams, {
          width: listsWidth,
          gap: 12 * u,
          bar: 4 * u,
          nameTop: 8 * u,
          nameBottom: 8 * u,
          nameSize: 14 * u,
          nameGap: 5 * u,
          crest: [14 * u, 16 * u, 5 * u],
          playerSize: 13 * u,
          leadOffset: -0.2,
          numbered: false,
          fits: GRAPHIC_FITS.og.team,
          style: { width: listsWidth, alignItems: 'flex-start' },
        })}
        {benchLine(ctx, g, { size: 7.5 * u, width: listsWidth, style: { marginTop: 8 * u } })}
      </div>
    </div>
  );
}

function graphicTexts(g: MatchdayGraphicData) {
  return [
    g.where ?? '',
    g.formatLabel,
    g.when?.day ?? '',
    g.when?.time ?? '',
    g.labels.matchday,
    g.labels.organisedOn,
    g.labels.substitutes ?? '',
    ...g.teams.flatMap((team) => [team.name, ...team.players]),
    ...(g.substitutes ?? []),
  ];
}

// The graphic as the renderer's element tree, and the fonts it is set in.
async function prepare(graphic: MatchdayGraphicData) {
  const { width, height } = GRAPHIC_SIZES[graphic.format];
  const u = graphic.format === 'og' ? width / 480 : width / 270;
  const { fonts, metrics } = await loadFonts(graphicTexts(graphic).some(hasArabic));
  const palette = PALETTES[graphic.style];
  const ctx: Ctx = { u, rtl: graphic.dir === 'rtl', style: graphic.style, palette, metrics };
  const [padTop, padSide, padBottom] = PADDING[graphic.format].map((value) => value * u);
  const contentWidth = width - 2 * padSide;
  const layout = graphic.format === 'og' ? 'list' : graphic.layout;
  const element = (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'stretch',
        padding: `${padTop}px ${padSide}px ${padBottom}px`,
        background: palette.bg,
        color: palette.fg,
        fontFamily: 'Inter',
        fontWeight: 700,
      }}
    >
      {graphic.format === 'og'
        ? og(ctx, graphic, contentWidth)
        : storyOrPost(ctx, graphic, layout, contentWidth)}
    </div>
  );
  return { element, fonts, metrics, width, height };
}

// A share graphic as a PNG, in the format's size: the image people post
// to a Story or a feed, and the link preview of a shared builder link.
// Takes the HTML graphic's props, so the builder can hand both the same
// object.
export async function lineupImage(graphic: MatchdayGraphicData) {
  const { element, fonts, width, height } = await prepare(graphic);
  return new ImageResponse(element, { width, height, fonts });
}

// ---- What the bundled fonts can't draw ----

// Each text the renderer is handed, with the font family and case it is
// drawn in (inherited from the nearest box that sets them, as there).
function eachText(
  node: ReactNode,
  visit: (value: string, family: string, uppercase: boolean) => void,
  family = 'Inter',
  uppercase = false,
) {
  if (typeof node === 'string' || typeof node === 'number') {
    visit(String(node), family, uppercase);
  } else if (Array.isArray(node)) {
    for (const child of node) eachText(child, visit, family, uppercase);
  } else if (node && typeof node === 'object' && 'props' in node) {
    const props = node.props as { style?: CSSProperties; children?: ReactNode };
    const style = props.style ?? {};
    eachText(
      props.children,
      visit,
      typeof style.fontFamily === 'string' ? style.fontFamily : family,
      style.textTransform ? style.textTransform === 'uppercase' : uppercase,
    );
  }
}

// The texts a graphic is drawn with, as the renderer gets them: cut to
// their room, Arabic joined and in drawing order.
export async function drawnTexts(graphic: MatchdayGraphicData): Promise<string[]> {
  const texts: string[] = [];
  eachText((await prepare(graphic)).element, (value) => texts.push(value));
  return texts;
}

const EMOJI_PART = /[\p{Extended_Pictographic}\p{Regional_Indicator}\u20E3\uFE0F]/u;

// What the renderer would fetch to draw a graphic: `text` when a
// character is in none of the bundled fonts (Chinese, Korean, Devanagari,
// ڭ…), for which it fetches a font from Google Fonts, and `emoji` when
// there is an emoji, which it fetches as an image (twemoji). Either fetch
// can fail or hang; a failed font fetch draws boxes where the letters
// should be instead of failing. The route (app/lineup-image/route.tsx)
// times such renders out and doesn't cache them for long.
//
// As the renderer decides it: a character (grapheme) is drawn from the
// first font that has its first code point, the text's own family first,
// then the others in the order they were loaded, and that font must have
// all its code points; text set in capitals is checked in capitals.
export async function fetchedGlyphs(graphic: MatchdayGraphicData) {
  const { element, metrics } = await prepare(graphic);
  const loaded: [string, FontMetrics][] = [
    ['Anton', metrics.anton],
    ['Inter', metrics.inter],
    ...(metrics.cairo ? [['Cairo', metrics.cairo] as [string, FontMetrics]] : []),
  ];
  const found = { text: false, emoji: false };
  eachText(element, (value, family, uppercase) => {
    const order = [
      ...loaded.filter(([name]) => name === family),
      ...loaded.filter(([name]) => name !== family),
    ].map(([, m]) => m);
    for (const { segment } of graphemes.segment(uppercase ? value.toUpperCase() : value)) {
      if (segment === '\t' || segment === '\n') continue;
      const codes = Array.from(segment, (c) => c.codePointAt(0)!);
      const font = order.find((m) => m.has(codes[0]));
      if (font && codes.every((code) => font.has(code))) continue;
      if (EMOJI_PART.test(segment)) found.emoji = true;
      else found.text = true;
    }
  });
  return found;
}

// A function that takes out of a text each character (grapheme) that no
// bundled font draws whole, in its own case and in capitals, emoji
// included: what is left draws without fetching anything. For the
// route's fallback.
export async function withoutFetchedGlyphs(): Promise<(text: string) => string> {
  const { metrics } = await loadFonts(true);
  const fonts = [metrics.anton, metrics.inter, metrics.cairo!];
  const drawn = (value: string) =>
    fonts.some((m) => Array.from(value).every((c) => /\s/u.test(c) || m.has(c.codePointAt(0)!)));
  return (value) =>
    Array.from(graphemes.segment(value), ({ segment }) => segment)
      .filter((segment) => drawn(segment) && drawn(segment.toUpperCase()))
      .join('');
}

// A builder lineup (lib/lineupCodec.ts) as the graphic's data, in the
// page's language: the place, the one "when" text split into its day and
// time, the format's label, the bench, and the lineup's kits, style and layout (a
// version 1 link decodes to lime and white, Night, the list). A `style` or
// `layout` given here (the image URL's ?s= and ?y=) wins over the
// lineup's. Team names left empty take their kit's name ("Team Lime").
export function lineupGraphic(
  lineup: Lineup,
  {
    locale,
    format,
    style = lineup.style,
    layout = lineup.layout,
  }: { locale: Locale; format: GraphicFormat; style?: GraphicStyle; layout?: GraphicLayout },
): MatchdayGraphicData {
  const t = getDictionary(locale).builder.graphic;
  const kits = lineup.kits;
  return {
    format,
    style,
    layout,
    when: splitWhen(lineup.time),
    where: lineup.place,
    formatLabel: t.formatLabel.replace(/\{n\}/g, String(lineup.format)),
    teams: [
      { name: resolveTeamName(lineup.teams[0], kits[0], locale), kit: kits[0], players: lineup.players[0] },
      { name: resolveTeamName(lineup.teams[1], kits[1], locale), kit: kits[1], players: lineup.players[1] },
    ],
    substitutes: lineup.substitutes,
    labels: { matchday: t.matchday, organisedOn: t.organisedOn, substitutes: t.substitutes },
    dir: locale === 'ar' ? 'rtl' : 'ltr',
  };
}
