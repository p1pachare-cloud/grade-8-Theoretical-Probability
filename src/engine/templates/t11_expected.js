import { Frac } from '../fraction.js';
import { pickName } from '../contexts.js';

const CASES = [
  { p: new Frac(1, 6), desc: 'rolling a 6 on a fair die', trials: [60, 120, 300, 600] },
  { p: new Frac(1, 2), desc: 'flipping heads on a fair coin', trials: [50, 100, 200, 500] },
  { p: new Frac(1, 4), desc: 'landing on red on a 4-section spinner', trials: [40, 80, 200, 400] },
  { p: new Frac(3, 10), desc: 'picking a blue marble (P = 3/10)', trials: [50, 100, 200, 500] },
  { p: new Frac(2, 5), desc: 'winning a token (P = 2/5)', trials: [50, 100, 250, 500] },
  { p: new Frac(3, 8), desc: 'landing on gold (P = 3/8)', trials: [80, 160, 400, 800] },
];

export function t11_expected(rng, { level }) {
  const who = pickName(rng);
  const c = rng.pick(CASES);
  const n = rng.pick(c.trials);
  const expected = (c.p.n * n) / c.p.d;

  const wrongSet = new Set([expected]);
  const candidates = [
    Math.max(1, Math.round(expected / 2)),
    expected + Math.max(5, Math.round(expected * 0.25)),
    Math.max(1, n - expected),
    expected + 10,
  ];
  const wrongs = [];
  for (const w of candidates) {
    if (w > 0 && !wrongSet.has(w)) {
      wrongSet.add(w);
      wrongs.push(w);
      if (wrongs.length === 3) break;
    }
  }
  let extra = 1;
  while (wrongs.length < 3) {
    const w = expected + extra++;
    if (!wrongSet.has(w)) {
      wrongSet.add(w);
      wrongs.push(w);
    }
  }

  const options = rng.shuffle([expected, ...wrongs]).map((val, i) => ({
    id: `opt_${i}`,
    label: String(val),
    value: val,
  }));

  return {
    params: [c.p.key(), n, c.desc],
    stem: `${who} runs an experiment of ${c.desc} ${n} times. How many times should ${who} expect this outcome?`,
    visual: { kind: 'line', data: { highlight: c.p.value, showLabel: true } },
    answerMode: level === 3 ? 'number' : 'mcq',
    correct: expected,
    options,
    misconceptionByOption: {},
    hints: [
      'Use the expected frequency formula: Expected = P(event) × number of trials.',
      `Multiply ${c.p} × ${n}.`,
    ],
    explanation: `Expected frequency = ${c.p} × ${n} = ${expected}.`,
    tags: ['expected_frequency', 'theory'],
  };
}

