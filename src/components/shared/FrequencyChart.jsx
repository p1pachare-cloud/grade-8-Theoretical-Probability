import React from 'react';
import { formatProb } from '../../engine/fraction.js';
import { tvd } from '../../sim/metrics.js';

export default function FrequencyChart({
  outcomes,
  counts,
  n,
  showTheory = true,
  probFormat = 'fraction',
  prediction = null,
}) {
  const w = 480;
  const h = 210;
  const padL = 42;
  const padR = 16;
  const padT = 18;
  const padB = 34;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;

  const probs = outcomes.map((o) => o.p.value);
  const freqs = outcomes.map((_, i) => (n > 0 ? counts[i] / n : 0));
  const maxVal = Math.max(0.35, ...probs, ...freqs, ...(prediction || [0])) * 1.15;
  const barW = Math.min(44, (innerW / outcomes.length) * 0.65);
  const step = innerW / outcomes.length;
  const gap = n > 0 ? tvd(counts, n, probs) : null;

  return (
    <div style={{ width: '100%' }}>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        width="100%"
        role="img"
        aria-label={`Frequency chart after ${n} trials`}
        style={{ background: 'rgba(10, 10, 46, 0.55)', borderRadius: 14, border: '1px solid rgba(255,255,255,0.12)' }}
      >
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
          const yVal = frac * maxVal;
          const y = padT + innerH - (yVal / maxVal) * innerH;
          return (
            <g key={frac}>
              <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="rgba(255,255,255,0.08)" strokeDasharray="3,3" />
              <text x={padL - 6} y={y + 4} fill="rgba(255,255,255,0.55)" fontSize="10" textAnchor="end">
                {Math.round(yVal * 100)}%
              </text>
            </g>
          );
        })}

        {outcomes.map((o, i) => {
          const cx = padL + step * i + step / 2;
          const freq = freqs[i];
          const barH = (freq / maxVal) * innerH;
          const y = padT + innerH - barH;
          const theoryY = padT + innerH - (o.p.value / maxVal) * innerH;

          return (
            <g key={o.id}>
              {/* Experimental bar */}
              <rect
                x={cx - barW / 2}
                y={y}
                width={barW}
                height={Math.max(0, barH)}
                rx="5"
                fill={o.color || '#00e5ff'}
                opacity="0.88"
              />

              {/* Prediction marker */}
              {prediction && prediction[i] != null && (
                <circle
                  cx={cx}
                  cy={padT + innerH - (prediction[i] / maxVal) * innerH}
                  r="4"
                  fill="#ff4081"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
              )}

              {/* Dashed theoretical line */}
              {showTheory && (
                <line
                  x1={cx - barW * 0.65}
                  y1={theoryY}
                  x2={cx + barW * 0.65}
                  y2={theoryY}
                  stroke="#ffd54f"
                  strokeWidth="2.5"
                  strokeDasharray="4,3"
                />
              )}

              {/* Value label */}
              {n > 0 && (
                <text x={cx} y={Math.max(12, y - 5)} fill="#ffffff" fontSize="9.5" fontWeight="700" textAnchor="middle">
                  {Math.round(freq * 100)}%
                </text>
              )}

              {/* Outcome label */}
              <text x={cx} y={h - 12} fill="rgba(255,255,255,0.85)" fontSize="11" fontWeight="700" textAnchor="middle">
                {o.shortLabel || o.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, fontSize: '0.85rem', color: 'var(--text-muted)', flexWrap: 'wrap', gap: 8 }}>
        <span>Trials: <strong style={{ color: '#00e5ff' }}>{n}</strong></span>
        {showTheory && (
          <span>Dashed gold line = Theory ({outcomes.length <= 4 ? outcomes.map((o) => `${o.shortLabel || o.label}: ${formatProb(o.p, probFormat)}`).join(' · ') : 'exact P'})</span>
        )}
        {gap !== null && showTheory && (
          <span>
            Gap Meter:{' '}
            <strong style={{ color: gap < 0.05 ? '#00e676' : gap < 0.12 ? '#ffd54f' : '#ff7043' }}>
              {(gap * 100).toFixed(1)}%
            </strong>
          </span>
        )}
      </div>
    </div>
  );
}

