import React from 'react';

export default function Mascot({ mood = 'idle', size = 'medium', className = '' }) {
  const sizePx = size === 'large' ? 120 : size === 'medium' ? 80 : 50;

  return (
    <div
      className={`mascot-robot mascot-mood-${mood} ${className}`}
      style={{ width: sizePx, height: sizePx, flexShrink: 0 }}
      title={`Dotty (${mood})`}
      role="img"
      aria-label={`Dotty the die-faced robot (${mood})`}
    >
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="dottyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00e5ff" />
            <stop offset="55%" stopColor="#3f51b5" />
            <stop offset="100%" stopColor="#7c5cbf" />
          </linearGradient>
          <filter id="dottyGlow">
            <feGaussianBlur stdDeviation="3.5" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Antenna */}
        <line x1="50" y1="16" x2="50" y2="5" stroke="#ffd54f" strokeWidth="3" strokeLinecap="round" />
        <circle cx="50" cy="5" r="4" fill="#ffd54f" filter="url(#dottyGlow)" />

        {/* Die-shaped Rounded Cube Body */}
        <rect
          x="14"
          y="16"
          width="72"
          height="72"
          rx="16"
          fill="url(#dottyGrad)"
          filter="url(#dottyGlow)"
          stroke="#ffffff"
          strokeWidth="2.5"
        />

        {/* Corner Die Pips */}
        <circle cx="24" cy="26" r="3" fill="rgba(255,255,255,0.55)" />
        <circle cx="76" cy="26" r="3" fill="rgba(255,255,255,0.55)" />
        <circle cx="24" cy="78" r="3" fill="rgba(255,255,255,0.55)" />
        <circle cx="76" cy="78" r="3" fill="rgba(255,255,255,0.55)" />

        {/* Visor Screen */}
        <rect x="26" y="34" width="48" height="32" rx="12" fill="#0b0826" stroke="#00e5ff" strokeWidth="1.5" />

        {/* Eyes based on mood */}
        {mood === 'happy' || mood === 'celebrating' || mood === 'celebrate' ? (
          <>
            <path d="M 36 47 Q 41 40 46 47" stroke="#00e5ff" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M 54 47 Q 59 40 64 47" stroke="#00e5ff" strokeWidth="3" fill="none" strokeLinecap="round" />
          </>
        ) : mood === 'thinking' || mood === 'curious' ? (
          <>
            <circle cx="40" cy="46" r="3.5" fill="#ffd54f" />
            <ellipse cx="60" cy="45" rx="4.5" ry="2.5" fill="#ffd54f" />
          </>
        ) : (
          <>
            <circle cx="40" cy="46" r="3.5" fill="#00e5ff" />
            <circle cx="60" cy="46" r="3.5" fill="#00e5ff" />
          </>
        )}

        {/* Mouth */}
        {mood === 'celebrating' || mood === 'celebrate' || mood === 'happy' ? (
          <path d="M 42 56 Q 50 63 58 56" stroke="#ff4081" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        ) : mood === 'thinking' || mood === 'encouraging' ? (
          <path d="M 43 57 Q 50 54 57 57" stroke="#ffd54f" strokeWidth="2" fill="none" strokeLinecap="round" />
        ) : (
          <path d="M 44 56 Q 50 60 56 56" stroke="#00e5ff" strokeWidth="2" fill="none" strokeLinecap="round" />
        )}
      </svg>
    </div>
  );
}

