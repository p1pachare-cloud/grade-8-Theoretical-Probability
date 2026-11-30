import React, { useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { Frac } from '../../engine/fraction.js';
import { playClick, playChime, playBuzz } from '../../utils/audio.js';

export default function SampleSpaceStation({ onComplete, onPerfectRound }) {
  const [mode, setMode] = useState(0); // 0: Grid, 1: Tree, 2: Venn
  const [selectedCells, setSelectedCells] = useState(new Set());
  const [selectedPath, setSelectedPath] = useState(null);
  const [vennPlaced, setVennPlaced] = useState({}); // num -> 'A' | 'B' | 'BOTH' | 'OUT'
  const [activeTile, setActiveTile] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [hadWrong, setHadWrong] = useState(false);

  // Round 1: 6x6 Two-Dice Grid ("sum is 7")
  const toggleCell = (r, c) => {
    playClick();
    const key = `${r}-${c}`;
    setSelectedCells((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const checkGrid = () => {
    const targetKeys = new Set();
    for (let r = 1; r <= 6; r++) {
      for (let c = 1; c <= 6; c++) {
        if (r + c === 7) targetKeys.add(`${r}-${c}`);
      }
    }
    const exact =
      selectedCells.size === targetKeys.size &&
      [...targetKeys].every((k) => selectedCells.has(k));

    if (exact) {
      playChime();
      if (!hadWrong && onPerfectRound) onPerfectRound();
      setFeedback('Perfect! 6 out of 36 pairs sum to 7 (P = 6/36 = 1/6). Moving to Tree Diagram...');
      setTimeout(() => {
        setFeedback('');
        setHadWrong(false);
        setMode(1);
      }, 1100);
    } else {
      playBuzz();
      setHadWrong(true);
      setFeedback('Not quite! Tap every cell (Die 1, Die 2) where Die 1 + Die 2 = 7.');
    }
  };

  // Round 2: Tree Diagram (Coin x 3-Colour Spinner)
  const checkTree = (pathId) => {
    setSelectedPath(pathId);
    if (pathId === 'H-Red') {
      playChime();
      if (!hadWrong && onPerfectRound) onPerfectRound();
      setFeedback('Correct! Multiply along the branches: 1/2 × 1/3 = 1/6. Moving to Venn Overlap...');
      setTimeout(() => {
        setFeedback('');
        setHadWrong(false);
        setMode(2);
      }, 1100);
    } else {
      playBuzz();
      setHadWrong(true);
      setFeedback('Tap the branch for Heads (1/2) followed by Red (1/3).');
    }
  };

  // Round 3: Venn Overlap (Numbers 1..12: Multiple of 2 vs Multiple of 3)
  const nums = [2, 3, 4, 6, 8, 9, 10, 12];
  const placeTile = (region) => {
    if (!activeTile) return;
    playClick();
    setVennPlaced((prev) => ({ ...prev, [activeTile]: region }));
    setActiveTile(null);
  };

  const checkVenn = () => {
    const allPlaced = nums.every((n) => vennPlaced[n]);
    if (!allPlaced) {
      playBuzz();
      setFeedback('Place all 8 number tiles into a Venn region first (tap a number, then tap a region).');
      return;
    }
    const allRight = nums.every((n) => {
      const m2 = n % 2 === 0;
      const m3 = n % 3 === 0;
      const expected = m2 && m3 ? 'BOTH' : m2 ? 'A' : m3 ? 'B' : 'OUT';
      return vennPlaced[n] === expected;
    });
    if (allRight) {
      playChime();
      if (!hadWrong && onPerfectRound) onPerfectRound();
      setFeedback('Awesome! 6 and 12 are in BOTH circles — that is why P(A or B) = P(A) + P(B) − P(A and B)!');
      setTimeout(() => onComplete && onComplete(), 1200);
    } else {
      playBuzz();
      setHadWrong(true);
      setFeedback('Check your placement: 6 and 12 are multiples of BOTH 2 and 3!');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <span className="phase-tag">
          {mode === 0 ? 'Round 1: 6×6 Sample Space Grid' : mode === 1 ? 'Round 2: Tree Diagram' : 'Round 3: Venn Overlap'}
        </span>
        <div style={{ display: 'flex', gap: 8 }}>
          {['Grid', 'Tree', 'Venn'].map((lbl, idx) => (
            <button
              key={lbl}
              className={`story-toggle-btn ${mode === idx ? 'active' : ''}`}
              onClick={() => {
                setMode(idx);
                setFeedback('');
              }}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {mode === 0 && (
        <div>
          <p style={{ marginBottom: 12, color: 'var(--text-secondary)' }}>
            Tap every cell in the 6×6 two-dice grid where <strong>Die 1 + Die 2 = 7</strong>. Live fraction:{' '}
            <strong style={{ color: '#00e5ff' }}>
              {selectedCells.size}/36 ({new Frac(selectedCells.size, 36).toString()})
            </strong>
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(36px, 52px))', gap: 6, justifyContent: 'center' }}>
            <div />
            {[1, 2, 3, 4, 5, 6].map((c) => (
              <div key={c} style={{ textAlign: 'center', fontWeight: 800, color: '#ffd54f' }}>D2:{c}</div>
            ))}
            {[1, 2, 3, 4, 5, 6].map((r) => (
              <React.Fragment key={r}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: '#00e5ff' }}>
                  D1:{r}
                </div>
                {[1, 2, 3, 4, 5, 6].map((c) => {
                  const key = `${r}-${c}`;
                  const active = selectedCells.has(key);
                  return (
                    <button
                      key={key}
                      onClick={() => toggleCell(r, c)}
                      aria-pressed={active}
                      aria-label={`${r} and ${c}, sum ${r + c}`}
                      style={{
                        minHeight: 44,
                        borderRadius: 8,
                        border: active ? '2px solid #00e676' : '1px solid rgba(255,255,255,0.2)',
                        background: active ? 'rgba(0, 230, 118, 0.28)' : 'rgba(255,255,255,0.06)',
                        color: '#ffffff',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {r + c}
                    </button>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 14 }}>
            <button className="btn btn-primary" onClick={checkGrid}>
              <CheckCircle2 size={16} />
              <span>Check Sample Space</span>
            </button>
          </div>
        </div>
      )}

      {mode === 1 && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center' }}>
            Aisha flips a fair coin (Heads/Tails) and spins a 3-colour spinner (Red, Blue, Green). Tap the branch path for <strong>Heads and Red</strong>!
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10, width: '100%', maxWidth: 600 }}>
            {[
              { id: 'H-Red', label: 'Heads (1/2) → Red (1/3)' },
              { id: 'H-Blue', label: 'Heads (1/2) → Blue (1/3)' },
              { id: 'H-Green', label: 'Heads (1/2) → Green (1/3)' },
              { id: 'T-Red', label: 'Tails (1/2) → Red (1/3)' },
              { id: 'T-Blue', label: 'Tails (1/2) → Blue (1/3)' },
              { id: 'T-Green', label: 'Tails (1/2) → Green (1/3)' },
            ].map((p) => (
              <button
                key={p.id}
                className={`mcq-option-btn ${selectedPath === p.id ? 'selected' : ''}`}
                onClick={() => checkTree(p.id)}
                style={{ justifyContent: 'center' }}
              >
                <span>{p.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {mode === 2 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center' }}>
            Tap a number tile, then tap the region where it belongs: <strong>Multiple of 2</strong>, <strong>Both (2 &amp; 3)</strong>, or <strong>Multiple of 3</strong>.
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            {nums.map((num) => (
              <button
                key={num}
                onClick={() => {
                  playClick();
                  setActiveTile(num);
                }}
                style={{
                  minWidth: 44,
                  minHeight: 44,
                  borderRadius: 10,
                  border: activeTile === num ? '2px solid #ffd54f' : '1px solid rgba(255,255,255,0.25)',
                  background: vennPlaced[num] ? 'rgba(0,230,118,0.2)' : 'rgba(0,229,255,0.15)',
                  color: '#ffffff',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                {num}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(110px, 1fr))', gap: 10, width: '100%', maxWidth: 560 }}>
            {[
              { id: 'A', title: 'Multiple of 2 Only', color: '#00e5ff' },
              { id: 'BOTH', title: 'BOTH (2 & 3)', color: '#ffd54f' },
              { id: 'B', title: 'Multiple of 3 Only', color: '#ff4081' },
            ].map((reg) => (
              <button
                key={reg.id}
                onClick={() => placeTile(reg.id)}
                style={{
                  minHeight: 110,
                  borderRadius: 16,
                  border: `2px dashed ${reg.color}`,
                  background: 'rgba(10,10,46,0.6)',
                  color: '#ffffff',
                  padding: 10,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <span style={{ color: reg.color, fontWeight: 800, fontSize: '0.85rem' }}>{reg.title}</span>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
                  {nums.filter((n) => vennPlaced[n] === reg.id).map((n) => (
                    <span key={n} style={{ padding: '2px 8px', borderRadius: 8, background: 'rgba(255,255,255,0.15)', fontWeight: 800 }}>
                      {n}
                    </span>
                  ))}
                </div>
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-secondary" onClick={() => setVennPlaced({})}>
              <RotateCcw size={15} />
              <span>Clear</span>
            </button>
            <button className="btn btn-primary" onClick={checkVenn}>
              <CheckCircle2 size={16} />
              <span>Check Venn Diagram</span>
            </button>
          </div>
        </div>
      )}

      {feedback && (
        <p style={{ textAlign: 'center', fontWeight: 700, color: feedback.includes('Perfect') || feedback.includes('Correct') || feedback.includes('Awesome') ? '#81c784' : '#ffd54f' }}>
          {feedback}
        </p>
      )}
    </div>
  );
}

