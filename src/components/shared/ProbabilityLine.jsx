import React from 'react';

const TICKS = [
  { v: 0, label: '0 (Impossible)' },
  { v: 0.25, label: '1/4' },
  { v: 0.5, label: '1/2 (Even)' },
  { v: 0.75, label: '3/4' },
  { v: 1, label: '1 (Certain)' },
];

export default function ProbabilityLine({ highlight = null, showLabel = true, markers = [] }) {
  const w = 440;
  const pad = 40;
  const span = w - pad * 2;
  const toX = (v) => pad + Math.max(0, Math.min(1, v)) * span;

  return (
    <svg
      viewBox={`0 0 ${w} 90`}
      width="100%"
      style={{ maxWidth: 460 }}
      role="img"
      aria-label="Probability number line from 0 to 1"
    >
      <defs>
        <linearGradient id="probScaleGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ef5350" />
          <stop offset="50%" stopColor="#ffd54f" />
          <stop offset="100%" stopColor="#00e676" />
        </linearGradient>
      </defs>

      <line x1={pad} y1="42" x2={w - pad} y2="42" stroke="url(#probScaleGrad)" strokeWidth="6" strokeLinecap="round" />

      {TICKS.map((t) => {
        const x = toX(t.v);
        return (
          <g key={t.v}>
            <line x1={x} y1="34" x2={x} y2="50" stroke="#ffffff" strokeWidth="2" />
            <text x={x} y="70" fill="rgba(255,255,255,0.8)" fontSize="11" fontWeight="700" textAnchor="middle">
              {t.label}
            </text>
          </g>
        );
      })}

      {highlight !== null && (
        <g>
          <circle cx={toX(highlight)} cy="42" r="9" fill="#00e5ff" stroke="#ffffff" strokeWidth="2.5" />
          {showLabel && (
            <text x={toX(highlight)} y="22" fill="#00e5ff" fontSize="12" fontWeight="800" textAnchor="middle">
              {Math.round(highlight * 100) / 100}
            </text>
          )}
        </g>
      )}

      {markers.map((m, idx) => (
        <g key={idx}>
          <circle cx={toX(m.value)} cy="42" r="7" fill={m.color || '#ffd54f'} stroke="#0a0a2e" strokeWidth="2" />
          <text x={toX(m.value)} y="22" fill={m.color || '#ffd54f'} fontSize="11" fontWeight="800" textAnchor="middle">
            {m.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

