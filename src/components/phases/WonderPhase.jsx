import React, { useState, useEffect } from 'react';
import { ArrowRight, HelpCircle, Play, RotateCcw } from 'lucide-react';
import Mascot from '../Mascot';
import { DieSvg } from '../shared/RandomizerVisuals.jsx';
import { wonderNarration } from '../../utils/narration';
import { narrate, playClick, playChime } from '../../utils/audio';

export default function WonderPhase({ onNext, audioEnabled }) {
  const [dice, setDice] = useState([3, 4]);
  const [counts, setCounts] = useState(() => Array(11).fill(0)); // sums 2..12
  const [rolls, setRolls] = useState(0);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    narrate(wonderNarration(), audioEnabled);
  }, [audioEnabled]);

  const rollBatch = (batch) => {
    playClick();
    const nextCounts = [...counts];
    let last = [3, 4];
    for (let i = 0; i < batch; i++) {
      const a = 1 + Math.floor(Math.random() * 6);
      const b = 1 + Math.floor(Math.random() * 6);
      last = [a, b];
      nextCounts[a + b - 2] += 1;
    }
    setDice(last);
    setCounts(nextCounts);
    setRolls((r) => r + batch);
  };

  const resetSim = () => {
    playClick();
    setCounts(Array(11).fill(0));
    setRolls(0);
    setDice([3, 4]);
  };

  const handleReveal = () => {
    playChime();
    setRevealed(true);
  };

  const maxCount = Math.max(1, ...counts);

  return (
    <div className="phase-container wonder-phase">
      <div className="glass-card phase-card">
        <div className="phase-header">
          <div>
            <span className="phase-tag">PHASE 1 — WONDER</span>
            <h2>The Mystery of the Two-Dice Bet</h2>
          </div>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            London 🇬🇧 &amp; New York 🇺🇸
          </span>
        </div>

        <div className="wonder-content-grid">
          {/* Interactive Two-Dice Mini Simulation */}
          <div className="wonder-visual-panel">
            <span style={{ fontSize: '0.95rem', fontWeight: 800, color: '#ffd54f' }}>
              Live Two-Dice Experiment · Rolls: {rolls}
            </span>

            <div style={{ display: 'flex', gap: 16, alignItems: 'center', margin: '10px 0' }}>
              <DieSvg value={dice[0]} size={64} />
              <span style={{ fontSize: '1.5rem', fontWeight: 900, color: '#00e5ff' }}>+</span>
              <DieSvg value={dice[1]} size={64} />
              <span style={{ fontSize: '1.4rem', fontWeight: 900, color: '#ffd54f' }}>
                = {dice[0] + dice[1]}
              </span>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
              <button className="btn btn-primary" onClick={() => rollBatch(1)} style={{ padding: '8px 14px' }}>
                <Play size={15} />
                <span>Roll ×1</span>
              </button>
              <button className="btn btn-primary" onClick={() => rollBatch(20)} style={{ padding: '8px 14px' }}>
                <Play size={15} />
                <span>Roll ×20</span>
              </button>
              <button className="btn btn-secondary" onClick={resetSim} style={{ padding: '8px 12px' }}>
                <RotateCcw size={15} />
                <span>Reset</span>
              </button>
            </div>

            {/* Mini Histogram 2..12 */}
            <div style={{ width: '100%', padding: '12px 10px 6px', borderRadius: 14, background: 'rgba(10,10,46,0.55)', border: '1px solid rgba(255,255,255,0.12)' }}>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 5, height: 105 }}>
                {counts.map((c, idx) => {
                  const sum = idx + 2;
                  const pct = (c / maxCount) * 85;
                  const is7 = sum === 7;
                  const is12 = sum === 12;
                  return (
                    <div key={sum} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
                      <span style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.75)' }}>{c || ''}</span>
                      <div
                        style={{
                          width: '100%',
                          height: Math.max(4, pct),
                          borderRadius: 4,
                          background: is7 ? '#ffd54f' : is12 ? '#ff4081' : '#00e5ff',
                          transition: 'height 0.2s ease',
                        }}
                      />
                      <span style={{ fontSize: '0.75rem', fontWeight: 800, color: is7 ? '#ffd54f' : is12 ? '#ff4081' : '#ffffff' }}>
                        {sum}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginTop: 6, color: 'var(--text-muted)' }}>
                <span style={{ color: '#ffd54f' }}>■ Mike's bet: 7</span>
                <span style={{ color: '#ff4081' }}>■ Sarah's bet: 12</span>
              </div>
            </div>
          </div>

          {/* Wonder Hook & Reveal */}
          <div className="wonder-text-panel">
            <div className="wonder-speech-bubble">
              <p className="wonder-lead-text">
                "Sarah in London rolls two fair dice. Mike in New York bets the total will be <strong>7</strong>. Sarah bets it will be <strong>12</strong>."
              </p>
              <p className="wonder-question-text" style={{ color: '#ffd54f', fontSize: '1.15rem', marginTop: 10 }}>
                🤔 Who has the better chance? Roll the dice 20 times to see!
              </p>
            </div>

            <div className="mystery-angle-box glass-card" style={{ padding: 18, textAlign: 'center' }}>
              <span style={{ fontSize: '0.95rem', color: 'var(--text-muted)', display: 'block' }}>
                Theoretical Probability Comparison:
              </span>
              <div style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', fontWeight: 800, color: '#00e5ff', margin: '8px 0' }}>
                {revealed ? 'P(7) = 6/36 vs P(12) = 1/36' : 'P(7) = ? vs P(12) = ?'}
              </div>
              {!revealed ? (
                <button className="btn btn-secondary" onClick={handleReveal} style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
                  <HelpCircle size={16} />
                  <span>Peek at the Math Rule</span>
                </button>
              ) : (
                <p style={{ fontSize: '0.9rem', color: '#81c784', margin: 0 }}>
                  Six pairs add to 7: (1,6),(2,5),(3,4),(4,3),(5,2),(6,1) → <strong>6/36 = 1/6</strong>! Only (6,6) makes 12 → <strong>1/36</strong>!
                </p>
              )}
            </div>

            <div className="wonder-mascot-row" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <Mascot mood={revealed ? 'happy' : 'curious'} size="medium" />
              <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', fontStyle: 'italic', margin: 0 }}>
                "Did 7 show up a lot? Let's discover WHY — with theoretical probability!"
              </p>
            </div>

            <button className="btn btn-primary" onClick={onNext} style={{ alignSelf: 'flex-start', marginTop: 8 }}>
              <span>Enter The Story</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

