'use client';

import LineupPitch from '@/components/lineup/LineupPitch';
import type { Dictionary } from '@/lib/i18n';
import { fill } from '@/lib/i18n/fill';
import { sampleLineup } from '@/lib/lineup';

// The app's match screen, coded: venue, time, community and format cards
// over the lineup. The first `filled` sample names are in; with `fresh`,
// the last of them pops in. Fills a PhoneMockup screen.
export default function LineupScreen({
  t,
  filled,
  fresh = false,
}: {
  t: Dictionary['screens'];
  filled: number;
  fresh?: boolean;
}) {
  const lineup = sampleLineup(t.names, filled);
  const last = filled - 1;
  const cards = [
    [t.labels.place, t.place],
    [t.labels.time, t.time],
    [t.labels.community, t.community],
    [t.labels.format, t.format],
  ] as const;

  return (
    <div className="ls">
      <div className="ls-cards">
        {cards.map(([label, value]) => (
          <div key={label} className="ls-card">
            <span className="ls-label">{label}</span>
            <span className="ls-value">{value}</span>
          </div>
        ))}
      </div>
      <div className="ls-count">{fill(t.count, { count: filled })}</div>
      <LineupPitch
        lineup={lineup}
        openLabel={t.open}
        fresh={fresh ? { team: (last % 2) as 0 | 1, index: Math.floor(last / 2) } : undefined}
      />
      <style jsx>{`
        .ls {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          gap: 3cqw;
          padding: 3cqw 5cqw 8cqw;
          background: #000;
        }
        .ls-cards {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2.4cqw;
        }
        .ls-card {
          display: flex;
          flex-direction: column;
          gap: 0.8cqw;
          min-width: 0;
          padding: 2.6cqw 3cqw;
          border-radius: 3cqw;
          background: #141414;
        }
        .ls-label {
          font: 500 2.8cqw var(--font-body), Inter, sans-serif;
          color: rgba(245, 245, 240, 0.5);
        }
        .ls-value {
          font: 600 3.4cqw var(--font-body), Inter, sans-serif;
          color: #f5f5f0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .ls-count {
          font: 900 4.6cqw var(--font-display), Inter, sans-serif;
          color: #f5f5f0;
        }
      `}</style>
    </div>
  );
}
