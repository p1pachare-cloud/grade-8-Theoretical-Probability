import React, { useState } from 'react';
import { Delete, Check } from 'lucide-react';

export default function FractionPad({ onSubmit, placeholder = 'e.g. 3/8, 0.375, or 37.5%', disabled = false }) {
  const [val, setVal] = useState('');

  const append = (ch) => {
    if (disabled) return;
    setVal((prev) => (prev.length < 12 ? prev + ch : prev));
  };

  const backspace = () => {
    if (disabled) return;
    setVal((prev) => prev.slice(0, -1));
  };

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (!val.trim() || disabled) return;
    onSubmit(val.trim());
    setVal('');
  };

  const keys = ['1', '2', '3', '/', '4', '5', '6', '.', '7', '8', '9', '%', '0'];

  return (
    <form onSubmit={handleSubmit} className="fraction-pad-wrapper" style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 360, margin: '0 auto' }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          type="text"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          aria-label="Probability answer input"
          style={{
            flex: 1,
            padding: '12px 14px',
            borderRadius: 12,
            border: '1.5px solid rgba(0, 229, 255, 0.45)',
            background: 'rgba(10, 10, 46, 0.85)',
            color: '#ffffff',
            fontFamily: 'var(--font-display)',
            fontSize: '1.2rem',
            textAlign: 'center',
          }}
        />
        <button
          type="button"
          onClick={backspace}
          disabled={disabled}
          aria-label="Backspace"
          style={{
            minWidth: 48,
            minHeight: 48,
            borderRadius: 12,
            border: '1px solid rgba(255,255,255,0.2)',
            background: 'rgba(255,255,255,0.08)',
            color: '#ffffff',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Delete size={18} />
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
        {keys.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => append(k)}
            disabled={disabled}
            style={{
              minHeight: 44,
              borderRadius: 10,
              border: '1px solid rgba(255,255,255,0.18)',
              background: k === '/' || k === '.' || k === '%' ? 'rgba(0, 229, 255, 0.14)' : 'rgba(255,255,255,0.08)',
              color: k === '/' || k === '.' || k === '%' ? '#00e5ff' : '#ffffff',
              fontFamily: 'var(--font-display)',
              fontSize: '1.15rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {k}
          </button>
        ))}
        <button
          type="submit"
          disabled={!val.trim() || disabled}
          className="btn btn-primary"
          style={{ gridColumn: 'span 3', minHeight: 44, justifyContent: 'center' }}
        >
          <Check size={18} />
          <span>Submit Answer</span>
        </button>
      </div>
    </form>
  );
}

