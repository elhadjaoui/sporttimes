import clsx from 'clsx';
import AppStoreButton from '@/components/ui/AppStoreButton';
import type { Dictionary } from '@/lib/i18n';
import { fill } from '@/lib/i18n/fill';
import styles from './Story.module.css';

type T = Dictionary['story'];

// Homepage section 5, on paper: why SPORTTIMES exists. Three chapters, each
// beside a piece of "evidence" drawn in HTML and CSS (a group chat, a
// tournament spreadsheet, a taped sign-up sheet) until there are real
// photos. The evidence is decoration, hidden from screen readers: the
// chapter text says the same thing. A dark band closes it with what the
// app does today and the App Store button. Nav anchor: #story.
export default function Story({ t }: { t: T }) {
  const evidence = [
    <Chat key="chat" t={t.chat} />,
    <Spreadsheet key="sheet" t={t.spreadsheet} />,
    <SignUp key="signup" t={t.signup} />,
  ];
  return (
    <section
      id="story"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="hero"
      className={clsx('sec-paper', styles.story)}
    >
      <div className={styles.inner}>
        <div className={styles.head} data-reveal>
          <div className="mono-eyebrow" data-reveal-child>
            {t.label}
          </div>
          <h2 className={clsx('headline-display', styles.headline)} data-reveal-child>
            {t.headline.before}
            <em>{t.headline.accent}</em>
            {t.headline.after}
          </h2>
          <p className={styles.intro} data-reveal-child>
            {t.intro}
          </p>
        </div>

        <div className={styles.chapters}>
          {t.chapters.map((chapter, i) => (
            <div key={chapter.key} className={styles.chapter} data-reveal>
              <div className={styles.text} data-reveal-child>
                <div className={styles.key}>{chapter.key}</div>
                <h3 className={clsx('headline-display', styles.title)}>{chapter.title}</h3>
                <p className={styles.body}>{chapter.body}</p>
              </div>
              <div className={styles.art} aria-hidden="true" data-reveal-child>
                {evidence[i]}
              </div>
            </div>
          ))}
        </div>

        <div className={styles.fix} data-reveal>
          <p className={clsx('headline-display', styles.fixHeadline)} data-reveal-child>
            {t.fix.headline.before}
            <em>{t.fix.headline.accent}</em>
          </p>
          <div data-reveal-child>
            <p className={styles.fixBody}>{t.fix.body}</p>
            <AppStoreButton
              location="story"
              label={t.fix.buttonLabel}
              text={t.fix.button}
              arrow
            />
          </div>
        </div>
      </div>
    </section>
  );
}

// Chapter 1: the campus group chat. An empty `from` is your own message.
function Chat({ t }: { t: T['chat'] }) {
  return (
    <div className={styles.chat}>
      <div className={styles.chatHead}>
        {t.name}
        <small>{t.members}</small>
      </div>
      {t.messages.map((message, i) => (
        <div key={i} className={clsx(styles.msg, !message.from && styles.mine)}>
          {message.from && <span className={styles.from}>{message.from}</span>}
          {message.text}
        </div>
      ))}
    </div>
  );
}

// Chapter 2: the tournament spreadsheet, a few versions too many. The
// file name and Excel's error codes stay left-to-right on the Arabic page.
function Spreadsheet({ t }: { t: T['spreadsheet'] }) {
  const [team, played, points, next] = t.columns;
  const [lions, eagles, falcons, knees] = t.teams;
  const versus = (name: string) => fill(t.versus, { team: name });
  return (
    <div className={styles.xl}>
      <div className={styles.xlBar}>
        <span dir="ltr">{t.file}</span>
        <span dir="ltr">— ☐ ✕</span>
      </div>
      <table>
        <tbody>
          <tr className={styles.cols}>
            <td />
            <td>A</td>
            <td>B</td>
            <td>C</td>
            <td>D</td>
          </tr>
          <tr>
            <td className={styles.n}>1</td>
            <td>{team}</td>
            <td>{played}</td>
            <td>{points}</td>
            <td>{next}</td>
          </tr>
          <tr>
            <td className={styles.n}>2</td>
            <td>{lions}</td>
            <td>3</td>
            <td className={styles.yl}>7</td>
            <td>{versus(falcons)}</td>
          </tr>
          <tr>
            <td className={styles.n}>3</td>
            <td className={styles.struck}>{eagles}</td>
            <td>2</td>
            <td className={styles.err} dir="ltr">
              #REF!
            </td>
            <td className={styles.yl}>{t.unknown}</td>
          </tr>
          <tr>
            <td className={styles.n}>4</td>
            <td>{falcons}</td>
            <td>3</td>
            <td>6</td>
            <td>{versus(lions)}</td>
          </tr>
          <tr>
            <td className={styles.n}>5</td>
            <td>{knees}</td>
            <td className={styles.yl}>{t.unsure}</td>
            <td>3</td>
            <td className={styles.err} dir="ltr">
              #N/A
            </td>
          </tr>
          <tr>
            <td className={styles.n}>6</td>
            <td colSpan={4} className={styles.note}>
              {t.note}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

// Chapter 3: a sign-up sheet taped to the clubhouse wall, with a coffee
// ring. Lines 2 and 5 are crossed out, line 4 is in red, the last is empty.
function SignUp({ t }: { t: T['signup'] }) {
  return (
    <div className={styles.sheet}>
      <div className={styles.sheetTitle}>{t.title}</div>
      {t.lines.map((line, i) => (
        <div
          key={i}
          className={clsx(
            styles.line,
            (i === 1 || i === 4) && styles.crossed,
            i === 3 && styles.query
          )}
        >
          {`${i + 1}.\u00A0${line}`}
        </div>
      ))}
      <div className={styles.line}>{`${t.lines.length + 1}.`}</div>
      <span className={styles.ring} />
    </div>
  );
}
