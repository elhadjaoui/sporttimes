import type { CSSProperties } from 'react';
import { FORMATIONS, spots } from '@/lib/lineup';
import {
  benchNames,
  crestTextColor,
  describeGraphic,
  fitScale,
  formationFor,
  GRAPHIC_FITS as FITS,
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
  tagScale,
  visiblePlayers,
  type GraphicStyle,
  type MatchdayGraphicData,
  type MatchdayTeam,
} from '@/lib/matchday';
import s from './MatchdayGraphic.module.css';

export type { MatchdayTeam };

// The graphic's data (lib/matchday.ts, shared with the PNG renderer in
// lib/lineupImage.tsx), plus a class for the caller's tilt and shadow.
export type MatchdayGraphicProps = MatchdayGraphicData & { className?: string };

// The share graphic as HTML: a club-style matchday post with the time as
// the headline, two kit-coloured teams with crests, and the players as a
// numbered list or on a vertical pitch. The same design as the PNGs from
// lib/lineupImage.tsx. It fills its container's width at the format's
// aspect ratio; every size is in container units (--u is 1/270 of the
// width, the mockup's Story; 1/480 for the link preview), so it scales as
// one picture. No state and no hooks: server and client components can
// both render it. Where container query units are missing (iOS < 16) --u
// falls back to a width set by --g-width on the caller's className,
// else the homepage's phone column (see the module).
//
// To assistive tech it is one image whose label reads the day, place and
// both lists (describeGraphic); the drawn text inside is hidden, since
// "01", "02" and the brand lines would only be noise.
export default function MatchdayGraphic(props: MatchdayGraphicProps) {
  const { format, style, when, where, formatLabel, teams, substitutes, labels, className } = props;
  const dir = props.dir ?? 'ltr';
  const layout = format === 'og' ? 'list' : props.layout;
  const rtl = dir === 'rtl';
  const head = headline(when);
  const count = Math.max(teams[0].players.length, teams[1].players.length);
  const fits = FITS[format];
  // The Story's and Post's lists, the headline above them and the bench
  // share the height (listScales).
  const scales =
    format !== 'og' && layout === 'list'
      ? listScales({
          format,
          lines: headlineLines(head, labels.matchday, format === 'post'),
          count,
          arabic: listsHaveArabic(teams),
          bench: benchNames(substitutes).length > 0,
          fits: fits.list,
        })
      : null;

  const body =
    format === 'og' ? (
      <OgBody {...props} head={head} count={count} />
    ) : (
      <>
        <div className={s.top}>
          <span dir="ltr">SPORTTIMES</span>
          {/* With no day or time the headline is the MATCHDAY word itself. */}
          {head && (
            <span className={s.acc} {...ar(labels.matchday)}>
              {labels.matchday}
            </span>
          )}
        </div>
        <Headline
          head={head}
          matchday={labels.matchday}
          oneLine={layout === 'formation' || format === 'post'}
          count={layout === 'list' ? count : 0}
          style={style}
          className={s.when}
          fits={fits[layout]}
          scale={scales?.headline}
        />
        {layout === 'list' ? (
          <>
            <WhereLine where={where} formatLabel={formatLabel} className={s.where} />
            <Lists
              teams={teams}
              count={count}
              style={style}
              fits={fits.team}
              numbered
              names={scales?.names}
            />
            <Bench names={substitutes} label={labels.substitutes} />
            <div className={s.bot}>
              <span className={s.dim} {...ar(labels.organisedOn)}>
                {labels.organisedOn}
              </span>
              <span className={s.acc} dir="ltr">
                sporttimes.app
              </span>
            </div>
          </>
        ) : (
          <>
            <div className={s.sides}>
              {teams.map((team, i) => (
                <span
                  key={i}
                  className={s.side}
                  style={vars({
                    '--fs': fitScale([team.name], fits.side, 0.6),
                  })}
                >
                  <Crest team={team} style={style} />
                  <span className={s.sideName} {...ar(team.name)}>
                    {team.name}
                  </span>
                </span>
              ))}
            </div>
            <Pitch teams={teams} style={style} rtl={rtl} />
            <Bench names={substitutes} label={labels.substitutes} />
            <div className={s.bot}>
              <WhereLine
                where={where}
                formatLabel={formatLabel}
                className={[s.botWhere, s.dim].join(' ')}
              />
              <span className={s.acc} dir="ltr">
                sporttimes.app
              </span>
            </div>
          </>
        )}
      </>
    );

  return (
    <div
      className={[s.frame, className].filter(Boolean).join(' ')}
      dir={dir}
      lang={rtl ? 'ar' : undefined}
      role="img"
      aria-label={describeGraphic(
        {
          when,
          where,
          formatLabel,
          teams,
          matchday: labels.matchday,
          substitutes,
          substitutesLabel: labels.substitutes,
        },
        dir,
      )}
    >
      <div className={[s.g, s[format], s[style], s[layout]].join(' ')} aria-hidden="true">
        {body}
      </div>
    </div>
  );
}

// Text with Arabic letters is marked Arabic: the site drops letter-spacing
// on :lang(ar), and the module gives it Cairo's taller line height.
function ar(text: string) {
  return hasArabic(text) ? { lang: 'ar', 'data-ar': '' } : {};
}

function vars(values: Record<string, string | number>): CSSProperties {
  return values as CSSProperties;
}

function Headline({
  head,
  matchday,
  oneLine,
  count,
  style,
  className,
  fits,
  scale = headlineScale(headlineLines(head, matchday, oneLine), count, fits),
}: {
  head: ReturnType<typeof headline>;
  matchday: string;
  oneLine: boolean;
  count: number;
  style: GraphicStyle;
  className: string;
  fits: number;
  // The size, as a multiple of the full size, when the caller has worked
  // it out (listScales).
  scale?: number;
}) {
  // Night writes the time in lime; Paper puts it on a lime highlighter
  // stroke; on Lime it stays black.
  const accent = style === 'night' ? s.acc : style === 'paper' ? s.hl : undefined;

  const timeSpan = (time: string) => (
    <span className={accent} dir="ltr">
      {time}
    </span>
  );

  let content;
  if (!head) {
    content = (
      <span className={s.line} {...ar(matchday)}>
        <span className={accent}>{matchday}</span>
      </span>
    );
  } else if (oneLine) {
    content = (
      <span className={s.line} {...ar(head.day ?? '')}>
        {head.day}
        {head.day && head.time && ' '}
        {head.time && timeSpan(head.time)}
      </span>
    );
  } else {
    content = (
      <>
        {head.day && (
          <span className={s.line} {...ar(head.day)}>
            {head.day}
          </span>
        )}
        {head.time && <span className={s.line}>{timeSpan(head.time)}</span>}
      </>
    );
  }

  return (
    <div className={className} style={vars({ '--hs': scale })}>
      {content}
    </div>
  );
}

// "East Field · 5-a-side": a long place ends in an ellipsis, the format
// always shows.
function WhereLine({
  where,
  formatLabel,
  className,
}: {
  where?: string;
  formatLabel: string;
  className: string;
}) {
  const place = where?.trim() ?? '';
  const fmt = formatLabel.trim();
  if (!place && !fmt) return null;
  return (
    <div className={className}>
      {place && (
        <span className={s.place} {...ar(place)}>
          {place}
        </span>
      )}
      {fmt && (
        <span className={s.fmt} {...ar(fmt)}>
          {place && '\u00A0·\u00A0'}
          {fmt}
        </span>
      )}
    </div>
  );
}

// The bench on one line: its label ("Subs"), then the names with " · "
// between them, ending in an ellipsis where they run past the line.
function Bench({ names, label }: { names?: string[]; label?: string }) {
  const bench = benchNames(names);
  if (!bench.length) return null;
  return (
    <div className={s.bench} {...(bench.some(hasArabic) ? { 'data-words': '' } : {})}>
      {label?.trim() && (
        <span className={s.benchLabel} {...ar(label)}>
          {label.trim()}
        </span>
      )}
      {bench.map((name, i) => (
        <span key={i}>
          {i > 0 && <span className={s.dim}>{'\u00A0·\u00A0'}</span>}
          <bdi {...ar(name)}>{name}</bdi>
        </span>
      ))}
    </div>
  );
}

// Whether any name in the two lists is Arabic: the lists then get Cairo's
// taller leading and the pitch its smaller tags (nameScale, tagScale).
function listsHaveArabic(teams: [MatchdayTeam, MatchdayTeam]) {
  return teams.some((team) => team.players.some(hasArabic));
}

function Crest({ team, style }: { team: MatchdayTeam; style: GraphicStyle }) {
  const letters = initials(team.name);
  return (
    <span
      className={[s.crest, kitNeedsEdge(team.kit, style) ? s.edged : ''].join(' ')}
      style={vars({
        '--kit': KITS[team.kit],
        '--kit-ink': crestTextColor(team.kit),
      })}
    >
      <span className={s.crestIn} {...ar(letters)}>
        {letters}
      </span>
    </span>
  );
}

function Lists({
  teams,
  count,
  style,
  fits,
  numbered,
  names,
}: {
  teams: [MatchdayTeam, MatchdayTeam];
  count: number;
  style: GraphicStyle;
  fits: number;
  numbered: boolean;
  // The type, when the caller has worked it out (listScales).
  names?: { size: number; leading: number };
}) {
  const scale = names ?? nameScale(count, listsHaveArabic(teams));
  return (
    <div className={s.teams} style={vars({ '--ns': scale.size, '--lead': scale.leading })}>
      {teams.map((team, t) => {
        const { shown, extra } = visiblePlayers(team.players, LIST_CAPACITY, true);
        return (
          <div
            key={t}
            className={s.tm}
            style={vars({
              '--kit': KITS[team.kit],
              '--kit-ink': crestTextColor(team.kit),
            })}
          >
            <div className={[s.bar, kitNeedsEdge(team.kit, style) ? s.edged : ''].join(' ')} />
            <div className={s.nm} style={vars({ '--fs': fitScale([team.name], fits, 0.6) })}>
              <Crest team={team} style={style} />
              <span className={s.tn} {...ar(team.name)}>
                {team.name}
              </span>
            </div>
            {/* data-roster, data-player and data-player-name are hooks for
                the homepage demo (BuilderDemo), which reveals the rows as
                names land on them: each team's list, each row with a
                player (not open spots, not "+N"), and the name itself. */}
            <ol className={s.pl} data-roster="">
              {shown.map((name, i) => (
                <li key={i} {...ar(name)} {...(name.trim() ? { 'data-player': '' } : {})}>
                  {numbered && <span className={s.no}>{String(i + 1).padStart(2, '0')}</span>}
                  {name.trim() ? (
                    <bdi data-player-name="">{name.trim()}</bdi>
                  ) : (
                    <span className={s.open}>—</span>
                  )}
                </li>
              ))}
              {extra > 0 && (
                <li className={s.more} dir="ltr">
                  +{extra}
                </li>
              )}
            </ol>
          </div>
        );
      })}
    </div>
  );
}

// Team A (the first) defends the bottom goal, team B the top one, as on
// the app's pitch. spots() gives each spot's depth from team A's goal
// line and its place across; Arabic mirrors across.
function Pitch({
  teams,
  style,
  rtl,
}: {
  teams: [MatchdayTeam, MatchdayTeam];
  style: GraphicStyle;
  rtl: boolean;
}) {
  const format = formationFor(Math.max(teams[0].players.length, teams[1].players.length));
  // How many share each spot's line: a line of four puts its tags a fifth
  // of the pitch apart, so each may take 82% of that.
  const lineSizes = FORMATIONS[format].flatMap((n) => Array<number>(n).fill(n));
  return (
    <div className={s.pitch} style={vars({ '--ts': tagScale(format, listsHaveArabic(teams)) })}>
      {teams.map((team, t) => {
        // Beyond the pitch's 11 spots, a "+N" tag in the team's corner.
        const { extra } = visiblePlayers(team.players, spots(format, t as 0 | 1).length);
        return [
          ...spots(format, t as 0 | 1).map((spot, i) => {
            const name = team.players[i]?.trim() ?? '';
            const across = rtl ? 1 - spot.across : spot.across;
            const place = vars({
              left: `${across * 100}%`,
              top: `${(1 - spot.depth) * 100}%`,
              maxWidth: `${Math.min(40, 82 / (lineSizes[i] + 1))}%`,
              '--kit': KITS[team.kit],
              '--kit-ink': crestTextColor(team.kit),
            });
            const edged = kitNeedsEdge(team.kit, style) ? s.edged : '';
            return name ? (
              <span
                key={`${t}-${i}`}
                className={[s.tag, edged].join(' ')}
                style={place}
                {...ar(name)}
              >
                {name}
              </span>
            ) : (
              <span key={`${t}-${i}`} className={[s.spot, edged].join(' ')} style={place} />
            );
          }),
          extra > 0 && (
            <span
              key={`${t}-more`}
              dir="ltr"
              className={[
                s.tag,
                s.moreTag,
                t === 0 ? s.moreA : s.moreB,
                kitNeedsEdge(team.kit, style) ? s.edged : '',
              ]
                .filter(Boolean)
                .join(' ')}
              style={vars({
                '--kit': KITS[team.kit],
                '--kit-ink': crestTextColor(team.kit),
              })}
            >
              +{extra}
            </span>
          ),
        ];
      })}
    </div>
  );
}

// The link preview, 1200×630: the headline on the start side, both lists
// on the end side, as WhatsApp shows it under a link.
function OgBody({
  teams,
  style,
  labels,
  head,
  count,
  where,
  formatLabel,
  substitutes,
}: MatchdayGraphicProps & {
  head: ReturnType<typeof headline>;
  count: number;
}) {
  return (
    <>
      <div className={s.ogInfo}>
        <div className={[s.ogLabel, s.acc].join(' ')} {...(head ? ar(labels.matchday) : {})}>
          {head ? labels.matchday : <span dir="ltr">SPORTTIMES</span>}
        </div>
        <Headline
          head={head}
          matchday={labels.matchday}
          oneLine={false}
          count={0}
          style={style}
          className={s.ogWhen}
          fits={FITS.og.list}
        />
        <WhereLine where={where} formatLabel={formatLabel} className={s.ogWhere} />
        <div className={[s.ogSite, s.acc].join(' ')}>
          <span dir="ltr">sporttimes.app</span>
        </div>
      </div>
      <div className={s.ogTeams}>
        <Lists teams={teams} count={count} style={style} fits={FITS.og.team} numbered={false} />
        <Bench names={substitutes} label={labels.substitutes} />
      </div>
    </>
  );
}
