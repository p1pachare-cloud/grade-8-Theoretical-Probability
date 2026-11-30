import React from 'react';
import { Lightbulb } from 'lucide-react';

export default function HintOverlay({ hints = [], attemptCount = 0, lastMisconception = null }) {
  if (attemptCount === 0 && !lastMisconception) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 14 }}>
      {lastMisconception && (
        <div
          style={{
            padding: '10px 14px',
            borderRadius: 12,
            background: 'rgba(255, 112, 67, 0.16)',
            border: '1px solid rgba(255, 112, 67, 0.45)',
            color: '#ffccbc',
            fontSize: '0.92rem',
            fontWeight: 700,
          }}
        >
          💡 {lastMisconception}
        </div>
      )}

      {attemptCount >= 1 && hints[0] && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 14px',
            borderRadius: 12,
            background: 'rgba(255, 213, 79, 0.12)',
            border: '1px solid rgba(255, 213, 79, 0.35)',
            color: '#ffd54f',
            fontSize: '0.92rem',
          }}
        >
          <Lightbulb size={16} />
          <span><strong>Hint 1:</strong> {hints[0]}</span>
        </div>
      )}

      {attemptCount >= 2 && hints[1] && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 14px',
            borderRadius: 12,
            background: 'rgba(0, 229, 255, 0.12)',
            border: '1px solid rgba(0, 229, 255, 0.35)',
            color: '#00e5ff',
            fontSize: '0.92rem',
          }}
        >
          <Lightbulb size={16} />
          <span><strong>Hint 2:</strong> {hints[1]}</span>
        </div>
      )}
    </div>
  );
}

