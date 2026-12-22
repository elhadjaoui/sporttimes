'use client';

import LineupPitch from '@/components/lineup/LineupPitch';
import type { Dictionary } from '@/lib/i18n';
import { fill } from '@/lib/i18n/fill';
import { sampleLineup } from '@/lib/lineup';

const MEMBERS = 23;

// A group chat with the full lineup shared in it and two players
// replying. Dark chat colours, no messaging app's logo. Fills a
// PhoneMockup screen.
export default function ChatScreen({ t }: { t: Dictionary['screens'] }) {
  return (
    <div className="ch">
      <div className="ch-head">
        <span className="ch-icon" aria-hidden>
          ⚽
        </span>
        <div>
          <div className="ch-group">{t.chat.group}</div>
          <div className="ch-sub">{fill(t.members, { count: MEMBERS })}</div>
        </div>
      </div>
      <div className="ch-body">
        <div className="ch-msg ch-out">
          <div className="ch-card">
            <span className="ch-card-title">
              SPORTTIMES · {fill(t.chat.caption, { count: 10 })}
            </span>
            <LineupPitch lineup={sampleLineup(t.names, 10)} openLabel={t.open} />
          </div>
          <p>{t.chat.shared}</p>
        </div>
        {t.chat.replies.map((text, i) => (
          <div key={text} className="ch-msg ch-in">
            <span className="ch-from">{t.names[i + 1]}</span>
            <p>{text}</p>
          </div>
        ))}
      </div>
      <style jsx>{`
        .ch {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          background: #0b141a;
          color: #e9edef;
          font-family: var(--font-body), Inter, sans-serif;
        }
        .ch-head {
          display: flex;
          align-items: center;
          gap: 3cqw;
          padding: 3cqw 5cqw;
          background: #1f2c33;
        }
        .ch-icon {
          width: 9cqw;
          height: 9cqw;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: #2a3942;
          font-size: 4.6cqw;
        }
        .ch-group {
          font-weight: 700;
          font-size: 4cqw;
        }
        .ch-sub {
          font-size: 3cqw;
          color: rgba(233, 237, 239, 0.6);
        }
        .ch-body {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 2.6cqw;
          padding: 4cqw 4cqw 8cqw;
        }
        .ch-msg {
          max-width: 78%;
          padding: 2cqw 2.6cqw;
          border-radius: 3cqw;
          font-size: 3.6cqw;
          line-height: 1.35;
        }
        .ch-msg p {
          margin: 0;
        }
        .ch-out {
          align-self: flex-end;
          background: #144d37;
        }
        .ch-in {
          align-self: flex-start;
          background: #1f2c33;
        }
        .ch-from {
          display: block;
          margin-bottom: 0.6cqw;
          font-weight: 700;
          font-size: 3.2cqw;
          color: var(--lime);
        }
        .ch-card {
          display: flex;
          flex-direction: column;
          gap: 1.6cqw;
          width: 52cqw;
          margin-bottom: 1.6cqw;
        }
        .ch-card-title {
          font-family: var(--font-mono), monospace;
          font-size: 2.6cqw;
          letter-spacing: 0.08em;
          color: rgba(233, 237, 239, 0.7);
        }
      `}</style>
    </div>
  );
}
