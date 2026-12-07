'use client';

type Row = { readonly label: string; readonly value: string };

export type ReceiptText = {
  // Read out by screen readers in place of the paper.
  readonly label: string;
  // The first line is the title; the rest are smaller.
  readonly header: readonly string[];
  readonly rows: readonly Row[];
  // A second group of rows, after a divider.
  readonly extra?: readonly Row[];
  readonly total: Row;
  readonly footnote?: string;
};

const EDGE_UP =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M0 8L6 0L12 8Z'/%3E%3C/svg%3E\")";
const EDGE_DOWN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M0 0L6 8L12 0Z'/%3E%3C/svg%3E\")";

// A printed receipt: torn edges, a header, rows of label and value, and a
// stamped total. components/sections/Problem.tsx animates the parts
// marked data-receipt-paper (the clip), data-receipt-line (each printed
// line) and data-receipt-stamp (the total).
export default function Receipt({
  text,
  tone,
}: {
  text: ReceiptText;
  tone: 'paper' | 'lime';
}) {
  const groups = text.extra ? [text.rows, text.extra] : [text.rows];
  return (
    <figure
      className={`receipt receipt-${tone}`}
      aria-label={text.label}
      data-receipt-paper
    >
      <div className="receipt-edge receipt-edge-top" aria-hidden />
      <div className="receipt-body">
        <div className="receipt-header">
          {tone === 'lime' && (
            // Inline rather than react-icons: this section ships in the
            // homepage's first load.
            <svg
              className="receipt-mark"
              viewBox="0 0 24 24"
              data-receipt-line
              aria-hidden
            >
              <circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M12 7.2l4.3 3.1-1.6 5h-5.4l-1.6-5z" fill="currentColor" />
            </svg>
          )}
          {text.header.map((line, i) => (
            <p
              key={line}
              className={i === 0 ? 'receipt-title' : 'receipt-meta'}
              data-receipt-line
            >
              {line}
            </p>
          ))}
        </div>
        {groups.map((rows, g) => (
          <dl key={g} className="receipt-rows">
            {rows.map((row) => (
              <div key={row.label} className="receipt-row" data-receipt-line>
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        ))}
        <div className="receipt-total" data-receipt-stamp>
          <div className="receipt-total-row">
            <span>{text.total.label}</span>
            <strong>{text.total.value}</strong>
          </div>
          {text.footnote && (
            <p className="receipt-footnote">{text.footnote}</p>
          )}
        </div>
      </div>
      <div className="receipt-edge receipt-edge-bottom" aria-hidden />
      <style jsx>{`
        .receipt {
          position: relative;
          width: 340px;
          max-width: 100%;
          margin: 0;
          transform: rotate(var(--tilt));
          color: var(--receipt-ink);
          font-family: var(--font-mono), 'JetBrains Mono', monospace;
        }
        .receipt-paper {
          --paper: #f5f5f0;
          --receipt-ink: #111210;
          --tilt: -2deg;
        }
        .receipt-lime {
          --paper: #d4ff3a;
          --receipt-ink: #0a0a0a;
          --tilt: 1.5deg;
        }
        .receipt-edge {
          height: 8px;
          background: var(--paper);
          -webkit-mask-repeat: repeat-x;
          mask-repeat: repeat-x;
          -webkit-mask-size: 12px 8px;
          mask-size: 12px 8px;
        }
        .receipt-edge-top {
          -webkit-mask-image: ${EDGE_UP};
          mask-image: ${EDGE_UP};
        }
        .receipt-edge-bottom {
          -webkit-mask-image: ${EDGE_DOWN};
          mask-image: ${EDGE_DOWN};
        }
        .receipt-body {
          background: var(--paper);
          padding: 18px 24px 22px;
        }
        .receipt-header {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          text-align: center;
          padding-bottom: 14px;
          border-bottom: 1px dashed rgba(17, 18, 16, 0.35);
        }
        .receipt-mark {
          width: 22px;
          height: 22px;
          margin-bottom: 4px;
        }
        .receipt-title {
          margin: 0;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
        }
        .receipt-meta {
          margin: 0;
          font-size: 11px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          opacity: 0.7;
        }
        .receipt-rows {
          margin: 0;
          padding: 12px 0;
          border-bottom: 1px dashed rgba(17, 18, 16, 0.35);
        }
        .receipt-row {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 16px;
          padding: 3px 0;
          font-size: 12.5px;
          line-height: 1.45;
        }
        .receipt-row dt,
        .receipt-row dd {
          margin: 0;
        }
        .receipt-row dd {
          font-weight: 700;
          white-space: nowrap;
          text-align: right;
        }
        .receipt-total {
          margin-top: -1px;
          padding-top: 14px;
          border-top: 3px double rgba(17, 18, 16, 0.6);
        }
        .receipt-total-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
        }
        .receipt-total-row span {
          font-size: 12px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
        }
        .receipt-total-row strong {
          padding: 4px 8px;
          border: 2px solid currentColor;
          border-radius: 6px;
          transform: rotate(-3deg);
          font-family: var(--font-display), Inter, sans-serif;
          font-weight: 900;
          font-size: 21px;
          line-height: 1.05;
          letter-spacing: -0.01em;
          text-transform: uppercase;
          text-align: right;
        }
        .receipt-footnote {
          margin: 10px 0 0;
          text-align: center;
          font-size: 11px;
          letter-spacing: 0.24em;
          text-transform: uppercase;
          opacity: 0.7;
        }
      `}</style>
    </figure>
  );
}
