import React from 'react';
import { COLOUR_HEX, COLOUR_PATTERN } from '../../engine/contexts.js';
import ProbabilityLine from './ProbabilityLine.jsx';

export function DieSvg({ value = 6, size = 58 }) {
  const pips = {
    1: [[50, 50]],
    2: [[28, 28], [72, 72]],
    3: [[28, 28], [50, 50], [72, 72]],
    4: [[28, 28], [72, 28], [28, 72], [72, 72]],
    5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
    6: [[28, 25], [72, 25], [28, 50], [72, 50], [28, 75], [72, 75]],
  };
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={`Die showing ${value}`}>
      <rect x="6" y="6" width="88" height="88" rx="18" fill="#1e2259" stroke="#00e5ff" strokeWidth="4" />
      {(pips[value] || pips[6]).map(([cx, cy], idx) => (
        <circle key={idx} cx={cx} cy={cy} r="8" fill="#ffd54f" />
      ))}
    </svg>
  );
}

export function MarbleBagVisual({ names = [], counts = [] }) {
  const items = [];
  names.forEach((name, idx) => {
    for (let i = 0; i < counts[idx]; i++) {
      items.push(name);
    }
  });
  return (
    <div
      role="img"
      aria-label={`Bag containing ${names.map((n, i) => `${counts[i]} ${n}`).join(', ')}`}
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', maxWidth: 280, padding: '12px 16px', borderRadius: 18, background: 'rgba(10,10,46,0.65)', border: '1.5px solid rgba(0,229,255,0.3)' }}>
        {items.map((col, idx) => (
          <span
            key={idx}
            title={col}
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: COLOUR_HEX[col] || '#00e5ff',
              border: '2px solid rgba(255,255,255,0.8)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.7rem',
              fontWeight: 900,
              color: '#0a0a2e',
            }}
          >
            {COLOUR_PATTERN[col] || col[0].toUpperCase()}
          </span>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', fontSize: '0.85rem' }}>
        {names.map((n, i) => (
          <span key={n} style={{ color: '#ffffff', fontWeight: 700 }}>
            <span style={{ color: COLOUR_HEX[n] }}>{COLOUR_PATTERN[n]}</span> {counts[i]} {n}
          </span>
        ))}
      </div>
    </div>
  );
}

export function SpinnerVisual({ sections = 6, highlightCount = 1, angle = null, colour = 'gold', size = 140 }) {
  const cx = 75;
  const cy = 75;
  const r = 62;
  const fillCol = COLOUR_HEX[colour] || '#ffd54f';

  if (angle !== null) {
    const rad = (angle * Math.PI) / 180;
    const x2 = cx + r * Math.sin(rad);
    const y2 = cy - r * Math.cos(rad);
    const largeArc = angle > 180 ? 1 : 0;
    return (
      <svg width={size} height={size} viewBox="0 0 150 150" role="img" aria-label={`Spinner with ${angle} degree ${colour} sector`}>
        <circle cx={cx} cy={cy} r={r} fill="#1e2259" stroke="#ffffff" strokeWidth="2.5" />
        <path d={`M ${cx} ${cy} L ${cx} ${cy - r} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`} fill={fillCol} opacity="0.9" stroke="#ffffff" strokeWidth="2" />
        <text x={cx} y={cy + 4} fill="#ffffff" fontSize="13" fontWeight="900" textAnchor="middle">{angle}°</text>
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 150 150" role="img" aria-label={`Spinner with ${sections} equal sections, ${highlightCount} ${colour}`}>
      {Array.from({ length: sections }).map((_, i) => {
        const a1 = (i * 2 * Math.PI) / sections - Math.PI / 2;
        const a2 = ((i + 1) * 2 * Math.PI) / sections - Math.PI / 2;
        const x1 = cx + r * Math.cos(a1);
        const y1 = cy + r * Math.sin(a1);
        const x2 = cx + r * Math.cos(a2);
        const y2 = cy + r * Math.sin(a2);
        const isFav = i < highlightCount;
        return (
          <path
            key={i}
            d={`M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`}
            fill={isFav ? fillCol : i % 2 === 0 ? '#283593' : '#1a237e'}
            stroke="#ffffff"
            strokeWidth="2"
          />
        );
      })}
      <circle cx={cx} cy={cy} r="7" fill="#ffffff" />
    </svg>
  );
}

export function DiagramFor({ visual }) {
  if (!visual || visual.kind === 'none') return null;

  if (visual.kind === 'bag') {
    return <MarbleBagVisual names={visual.data.names} counts={visual.data.counts} />;
  }
  if (visual.kind === 'spinner') {
    return <SpinnerVisual {...visual.data} />;
  }
  if (visual.kind === 'dice') {
    return (
      <div style={{ display: 'flex', gap: 14, justifyContent: 'center' }}>
        {Array.from({ length: visual.data.count || 1 }).map((_, i) => (
          <DieSvg key={i} value={(i * 3 + 5) % 6 + 1} />
        ))}
      </div>
    );
  }
  if (visual.kind === 'coins') {
    return (
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
        {Array.from({ length: visual.data.count || 2 }).map((_, i) => (
          <div
            key={i}
            style={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #ffd54f, #f59e0b)',
              color: '#0a0a2e',
              fontWeight: 900,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px solid #ffffff',
              fontFamily: 'var(--font-display)',
            }}
          >
            H/T
          </div>
        ))}
      </div>
    );
  }
  if (visual.kind === 'cards') {
    return (
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }} aria-label="Standard 52-card deck">
        {['♠', '♥', '♦', '♣'].map((suit, i) => (
          <div
            key={suit}
            style={{
              width: 48,
              height: 68,
              borderRadius: 10,
              background: '#ffffff',
              color: i === 1 || i === 2 ? '#e53935' : '#111827',
              fontSize: '1.6rem',
              fontWeight: 900,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
            }}
          >
            {suit}
          </div>
        ))}
      </div>
    );
  }
  if (visual.kind === 'line') {
    return <ProbabilityLine highlight={visual.data.highlight} showLabel={visual.data.showLabel} />;
  }
  if (visual.kind === 'tree') {
    return (
      <div style={{ textAlign: 'center', color: '#00e5ff', fontWeight: 700, fontSize: '0.95rem' }}>
        🌳 Stage 1: Coin (1/2) → Stage 2: Spinner ({visual.data.fav}/{visual.data.sections})
      </div>
    );
  }
  if (visual.kind === 'venn') {
    return (
      <div style={{ textAlign: 'center', color: '#ffd54f', fontWeight: 700, fontSize: '0.95rem' }}>
        ⭕ Numbers 1–{visual.data.N}: Multiples of {visual.data.a} ∪ Multiples of {visual.data.b}
      </div>
    );
  }
  return null;
}

