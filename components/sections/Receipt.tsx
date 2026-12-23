'use client';

import { useEffect, useState } from 'react';

type Row = { readonly label: string; readonly value: string };

export type ReceiptText = {
  // Read out by screen readers in place of the paper.
  readonly label: string;
  readonly title: string;
  readonly meta: string;
  readonly rows: readonly Row[];
  readonly total: Row;
};

// A printed receipt: Anton title, mono rows with dashed rules, an Anton
// total in a rotated stamp box, and a torn bottom edge (CSS only). Rows
// are real text. JetBrains Mono is used here and nowhere else.
//   count  when it turns true (the receipt printing in), the first row's
//          number counts up from 0
export default function Receipt({
  text,
  tone,
  count = false,
}: {
  text: ReceiptText;
  tone: 'paper' | 'lime';
  count?: boolean;
}) {
  return (
    <figure className={`receipt receipt-${tone}`} aria-label={text.label}>
      <h3 className="receipt-title">{text.title}</h3>
      <p className="receipt-meta">{text.meta}</p>
      <dl className="receipt-rows">
        {text.rows.map((row, i) => (
          <div key={row.label} className="receipt-row">
            <dt>{row.label}</dt>
            <dd>{i === 0 ? <CountUp value={row.value} play={count} /> : row.value}</dd>
          </div>
        ))}
      </dl>
      <div className="receipt-total">
        <span>{text.total.label}</span>
        <strong>{text.total.value}</strong>
      </div>
      <style jsx>{`
        .receipt {
          --paper: #ffffff;
          position: relative;
          width: 100%;
          max-width: 320px;
          margin: 0;
          padding: 22px 20px 26px;
          box-sizing: border-box;
          background: var(--paper);
          color: #16140f;
          font-family: var(--font-mono), 'JetBrains Mono', monospace;
          font-weight: 500;
          font-size: 13px;
          line-height: 1.4;
        }
        .receipt-lime {
          --paper: #d4ff3a;
        }
        .receipt::after {
          content: '';
          position: absolute;
          inset-inline: 0;
          bottom: -10px;
          height: 10px;
          background:
            linear-gradient(-45deg, transparent 7px, var(--paper) 0) 0 0 / 14px 10px,
            linear-gradient(45deg, transparent 7px, var(--paper) 0) 0 0 / 14px 10px;
        }
        .receipt-title {
          margin: 0 0 4px;
          font-family: var(--font-display), Inter, sans-serif;
          font-weight: var(--display-weight);
          font-size: 24px;
          line-height: 1.05;
          letter-spacing: 0.005em;
          text-transform: uppercase;
        }
        .receipt-meta {
          margin: 0 0 12px;
          font-size: 11px;
          opacity: 0.6;
          text-transform: uppercase;
        }
        .receipt-rows {
          margin: 0;
        }
        .receipt-row {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 10px;
          padding: 6px 0;
          border-bottom: 1px dashed rgba(22, 20, 15, 0.2);
        }
        .receipt-row dt,
        .receipt-row dd {
          margin: 0;
          min-width: 0;
        }
        .receipt-row dt {
          flex: 1 1 0;
        }
        .receipt-row dd {
          flex: 0 0 auto;
          max-width: 48%;
          text-align: end;
          overflow-wrap: break-word;
        }
        .receipt-total {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin-top: 14px;
          text-transform: uppercase;
        }
        .receipt-total strong {
          padding: 2px 8px;
          border: 2px solid #16140f;
          transform: rotate(-3deg);
          font-family: var(--font-display), Inter, sans-serif;
          font-weight: var(--display-weight);
          font-size: 20px;
          line-height: 1.1;
          letter-spacing: 0.005em;
          text-align: center;
        }
      `}</style>
    </figure>
  );
}

const COUNT_MS = 900;

// A whole number that counts up from 0 to `value` once `play` turns true
// (ease-out, one requestAnimationFrame per frame). It renders `value`
// itself before and after, so the server's HTML, a page without
// JavaScript and reduced motion all show the final number; its width is
// kept from the start, so the row never reflows while it counts.
function CountUp({ value, play }: { value: string; play: boolean }) {
  const [shown, setShown] = useState<number | null>(null);
  useEffect(() => {
    if (!play || !/^\d+$/.test(value)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const to = Number(value);
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / COUNT_MS);
      if (p >= 1) {
        setShown(null);
        return;
      }
      setShown(Math.round(to * (1 - Math.pow(1 - p, 3))));
      raf = requestAnimationFrame(step);
    };
    setShown(0);
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      setShown(null);
    };
  }, [play, value]);
  if (!/^\d+$/.test(value)) return <>{value}</>;
  return (
    <span style={{ display: 'inline-block', minWidth: `${value.length}ch` }}>
      {shown ?? value}
    </span>
  );
}
