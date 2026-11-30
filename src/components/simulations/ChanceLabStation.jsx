import React, { useState } from 'react';
import { Play, RotateCcw, CheckCircle2, Sparkles } from 'lucide-react';
import FrequencyChart from '../shared/FrequencyChart.jsx';
import { createDie, createAngleSpinner, createMarbleBag, createDicePair } from '../../sim/randomizers.js';
import { runTrials } from '../../sim/runTrials.js';
import { tvd } from '../../sim/metrics.js';
import { playClick, playChime, playBuzz } from '../../utils/audio.js';

const ROUNDS = [
  {
    id: 'die',
    title: 'Round 1: Fair 6-Sided Die',
    prompt: 'Each face (1–6) has an equal 1/6 (≈16.7%) chance. Run 100 or 1,000 trials and watch the Gap Meter shrink!',
    makeRand: () => createDie(6),
    minTrials: 100,
    question: 'After many rolls, what happens to the experimental bars compared to the dashed 1/6 theory line?',
    options: [
      'They get closer to 1/6, though not always exact',
      'They stay completely random and never settle',
      'Every face lands on the exact same count',
    ],
    correctIdx: 0,
  },
  {
    id: 'spinner',
    title: 'Round 2: Angle Spinner (180° / 120° / 60°)',
    prompt: 'This spinner has unequal angles! Gold = 180° (1/2), Cyan = 120° (1/3), Coral = 60° (1/6). Test if theory matches!',
    makeRand: () =>
      createAngleSpinner([
        { label: 'Gold', angle: 180, color: '#ffd54f' },
        { label: 'Cyan', angle: 120, color: '#00e5ff' },
        { label: 'Coral', angle: 60, color: '#ff7043' },
      ]),
    minTrials: 100,
    question: 'Why does Gold appear about 3 times as often as Coral?',
    options: [
      '180° is 3 times 60°, so P(Gold) = 1/2 vs P(Coral) = 1/6',
      'Gold is brighter so the spinner prefers it',
      'They actually have the same probability (1/3 each)',
    ],
    correctIdx: 0,
  },
  {
    id: 'bag',
    title: 'Round 3: Mystery Marble Bag',
    prompt: 'A bag has 10 marbles (Red, Blue, Green) with hidden counts. Run trials with replacement, then reveal the bag!',
    makeRand: () =>
      createMarbleBag([
        { label: 'Red', count: 5, color: '#ef5350' },
        { label: 'Blue', count: 3, color: '#3b82f6' },
        { label: 'Green', count: 2, color: '#22c55e' },
      ]),
    minTrials: 100,
    hiddenTheoryUntil: 100,
    question: 'Based on your experiment and reveal, what is P(Red) in this bag?',
    options: [
      '5/10 = 1/2 (50%)',
      '1/3 (33.3%)',
      '3/10 (30%)',
    ],
    correctIdx: 0,
  },
  {
    id: 'fairness',
    title: 'Round 4: Is This Game Fair?',
    prompt: 'Player 1 wins on a two-dice sum of 7. Player 2 wins on a sum of 11. Run 200+ games and judge!',
    makeRand: () => createDicePair(),
    minTrials: 200,
    question: 'Is this two-player game fair?',
    options: [
      'No — sum of 7 has P = 6/36 (1/6), while sum of 11 has P = 2/36 (1/18)',
      'Yes — every sum from 2 to 12 is equally likely',
      'Yes — Player 2 wins more because 11 is a bigger number',
    ],
    correctIdx: 0,
  },
];

export default function ChanceLabStation({ onComplete, onTrialsRun }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [randomizer, setRandomizer] = useState(() => ROUNDS[0].makeRand());
  const [counts, setCounts] = useState(() => Array(ROUNDS[0].makeRand().outcomes.length).fill(0));
  const [n, setN] = useState(0);
  const [theoryRevealed, setTheoryRevealed] = useState(true);
  const [selectedAns, setSelectedAns] = useState(null);
  const [roundMsg, setRoundMsg] = useState('');

  const round = ROUNDS[roundIdx];

  const loadRound = (idx) => {
    const r = ROUNDS[idx];
    const rand = r.makeRand();
    setRoundIdx(idx);
    setRandomizer(rand);
    setCounts(Array(rand.outcomes.length).fill(0));
    setN(0);
    setTheoryRevealed(!r.hiddenTheoryUntil);
    setSelectedAns(null);
    setRoundMsg('');
  };

  const handleRun = (batch) => {
    playClick();
    const res = runTrials(randomizer, batch, counts);
    const nextN = n + batch;
    setCounts(res.counts);
    setN(nextN);
    if (onTrialsRun) onTrialsRun(nextN);
    if (round.hiddenTheoryUntil && nextN >= round.hiddenTheoryUntil) {
      setTheoryRevealed(true);
    }
  };

  const handleReset = () => {
    playClick();
    setCounts(Array(randomizer.outcomes.length).fill(0));
    setN(0);
    setTheoryRevealed(!round.hiddenTheoryUntil);
    setSelectedAns(null);
    setRoundMsg('');
  };

  const handleAnswer = (idx) => {
    setSelectedAns(idx);
    if (idx === round.correctIdx) {
      playChime();
      setRoundMsg('Spot on! Theory explains what we saw in the trials.');
      if (roundIdx < ROUNDS.length - 1) {
        setTimeout(() => loadRound(roundIdx + 1), 900);
      } else {
        setTimeout(() => onComplete && onComplete(), 900);
      }
    } else {
      playBuzz();
      setRoundMsg('Not quite — look at the dashed gold theory line and try again!');
    }
  };

  const probs = randomizer.outcomes.map((o) => o.p.value);
  const currentGap = n > 0 ? tvd(counts, n, probs) : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <span className="phase-tag">{round.title}</span>
          <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>{round.prompt}</p>
        </div>
        <span style={{ color: '#ffd54f', fontWeight: 800, fontSize: '0.9rem' }}>
          Round {roundIdx + 1} of {ROUNDS.length}
        </span>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        {[1, 10, 100, 1000].map((batch) => (
          <button key={batch} className="btn btn-primary" onClick={() => handleRun(batch)} style={{ padding: '10px 16px' }}>
            <Play size={15} />
            <span>Run ×{batch}</span>
          </button>
        ))}
        <button className="btn btn-secondary" onClick={handleReset} style={{ padding: '10px 14px' }}>
          <RotateCcw size={15} />
          <span>Reset</span>
        </button>
        {round.hiddenTheoryUntil && !theoryRevealed && (
          <span style={{ color: '#ffd54f', fontSize: '0.85rem', fontWeight: 700 }}>
            Run at least {round.hiddenTheoryUntil} trials to reveal the hidden bag!
          </span>
        )}
      </div>

      {/* Chart */}
      <FrequencyChart outcomes={randomizer.outcomes} counts={counts} n={n} showTheory={theoryRevealed} />

      {/* Name it step */}
      {n >= round.minTrials && (
        <div className="glass-card" style={{ padding: 18, borderColor: 'rgba(0,229,255,0.4)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, color: '#00e5ff', fontWeight: 800 }}>
            <Sparkles size={18} />
            <span>Name It! ({n} trials{currentGap !== null ? ` · Gap ${(currentGap * 100).toFixed(1)}%` : ''})</span>
          </div>
          <p style={{ fontWeight: 700, marginBottom: 12 }}>{round.question}</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {round.options.map((opt, idx) => (
              <button
                key={idx}
                className={`mcq-option-btn ${selectedAns === idx ? 'selected' : ''}`}
                onClick={() => handleAnswer(idx)}
                style={{ justifyContent: 'flex-start', textAlign: 'left' }}
              >
                <span className="option-letter">{String.fromCharCode(65 + idx)}.</span>
                <span className="option-text">{opt}</span>
              </button>
            ))}
          </div>
          {roundMsg && (
            <p style={{ marginTop: 10, fontWeight: 700, color: selectedAns === round.correctIdx ? '#81c784' : '#ff8a65' }}>
              {roundMsg}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

