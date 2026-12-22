'use client';

import type { Dictionary } from '@/lib/i18n';
import { fill } from '@/lib/i18n/fill';
import { initial } from '@/lib/lineup';

const MEMBERS = 23;
const NEXT_FILLED = 7;

// The app's community page, coded: name, members, the invite button, the
// next match and the first members. Fills a PhoneMockup screen.
export default function CommunityScreen({ t }: { t: Dictionary['screens'] }) {
  return (
    <div className="cs">
      <div className="cs-name">{t.community}</div>
      <div className="cs-meta">{fill(t.members, { count: MEMBERS })}</div>
      <div className="cs-invite">{t.invite}</div>
      <div className="cs-next">
        <span className="cs-next-label">{t.next}</span>
        <span className="cs-next-value">
          {t.time} · {fill(t.count, { count: NEXT_FILLED })}
        </span>
      </div>
      <ul className="cs-list">
        {t.names.slice(0, 6).map((name, i) => (
          <li key={name} className="cs-member">
            <span className={`cs-avatar${i % 2 ? ' cs-avatar-alt' : ''}`}>{initial(name)}</span>
            <span>{name}</span>
          </li>
        ))}
      </ul>
      <style jsx>{`
        .cs {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          padding: 6cqw 6cqw 8cqw;
          background: #000;
          color: #f5f5f0;
          font-family: var(--font-body), Inter, sans-serif;
        }
        .cs-name {
          font: 900 9cqw/1 var(--font-display), Inter, sans-serif;
          text-transform: uppercase;
          letter-spacing: -0.02em;
        }
        .cs-meta {
          margin-top: 2cqw;
          font-size: 3.6cqw;
          color: rgba(245, 245, 240, 0.55);
        }
        .cs-invite {
          margin-top: 5cqw;
          padding: 3.4cqw 0;
          border-radius: 999px;
          background: var(--lime);
          color: #050505;
          font-weight: 700;
          font-size: 4cqw;
          text-align: center;
        }
        .cs-next {
          margin-top: 5cqw;
          display: flex;
          flex-direction: column;
          gap: 1cqw;
          padding: 3.6cqw 4cqw;
          border-radius: 3.4cqw;
          background: #141414;
        }
        .cs-next-label {
          font-size: 3cqw;
          color: rgba(245, 245, 240, 0.5);
        }
        .cs-next-value {
          font-weight: 600;
          font-size: 3.8cqw;
        }
        .cs-list {
          list-style: none;
          margin: 5cqw 0 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 3.2cqw;
        }
        .cs-member {
          display: flex;
          align-items: center;
          gap: 3cqw;
          font-size: 4cqw;
          font-weight: 600;
        }
        .cs-avatar {
          width: 9cqw;
          height: 9cqw;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: var(--lime);
          color: #050505;
          font-weight: 700;
          font-size: 3.8cqw;
        }
        .cs-avatar-alt {
          background: #f5f5f0;
        }
      `}</style>
    </div>
  );
}
