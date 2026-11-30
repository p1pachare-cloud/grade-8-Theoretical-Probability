import React, { useState } from 'react';
import FractionPad from '../shared/FractionPad.jsx';
import ProbabilityLine from '../shared/ProbabilityLine.jsx';
import { Frac, isCorrectAnswer } from '../../engine/fraction.js';
import { playChime, playBuzz } from '../../utils/audio.js';

const TASKS = [
  {
    id: 'fav',
    title: 'Round 1: Find Favourable Outcomes',
    equation: 'P(E) = ___ ÷ 8 = 3/8',
    prompt: 'A bag has 8 marbles and P(gold) = 3/8. How many gold marbles are in the bag?',
    correct: new Frac(3, 1),
    lineVal: 3 / 8,
    hint: 'Since P(E) = favourable ÷ total and total = 8, favourable = 3.',
  },
  {
    id: 'comp',
    title: 'Round 2: Complement Rule',
    equation: 'P(not rain) = 1 − 0.35 = ___',
    prompt: 'If P(rain) = 0.35 (35%), what is P(no rain)? Enter as a decimal, fraction, or percent.',
    correct: new Frac(65, 100),
    lineVal: 0.65,
    hint: '1 − 0.35 = 0.65 (or 65% or 13/20).',
  },
  {
    id: 'expected',
    title: 'Round 3: Expected Frequency',
    equation: 'Expected = (1/6) × 300 = ___',
    prompt: 'A fair die is rolled 300 times. How many sixes do you expect?',
    correct: new Frac(50, 1),
    lineVal: 1 / 6,
    hint: 'Divide 300 by 6: 300 × 1/6 = 50.',
  },
];

export default function EquationBuilderStation({ onComplete }) {
  const [idx, setIdx] = useState(0);
  const [msg, setMsg] = useState('');
  const [isDone, setIsDone] = useState(false);

  const task = TASKS[idx];

  const handleSubmit = (raw) => {
    if (isCorrectAnswer(raw, task.correct)) {
      playChime();
      setMsg('Exact match! 🎉');
      if (idx < TASKS.length - 1) {
        setTimeout(() => {
          setIdx((prev) => prev + 1);
          setMsg('');
        }, 900);
      } else {
        setIsDone(true);
        setTimeout(() => onComplete && onComplete(), 1000);
      }
    } else {
      playBuzz();
      setMsg(`Not quite! Hint: ${task.hint}`);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
      <span className="phase-tag">{task.title}</span>

      <div
        className="glass-card"
        style={{
          padding: '16px 24px',
          fontFamily: 'var(--font-display)',
          fontSize: '1.5rem',
          color: '#00e5ff',
          textAlign: 'center',
        }}
      >
        {task.equation}
      </div>

      <ProbabilityLine highlight={task.lineVal} showLabel={true} />

      <p style={{ color: 'var(--text-secondary)', textAlign: 'center', maxWidth: 520, fontWeight: 700 }}>
        {task.prompt}
      </p>

      <FractionPad onSubmit={handleSubmit} disabled={isDone} />

      {msg && (
        <p style={{ fontWeight: 700, color: msg.includes('Exact') ? '#81c784' : '#ffd54f', textAlign: 'center' }}>
          {msg}
        </p>
      )}
    </div>
  );
}

