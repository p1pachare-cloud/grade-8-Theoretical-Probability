import { Frac, formatProb } from '../fraction.js';
import { buildOptions } from '../distractors.js';
import { pickName } from '../contexts.js';

const NICE_FRACS = [
  [1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5],
  [1, 8], [3, 8], [5, 8], [7, 8], [1, 10], [3, 10], [7, 10], [9, 10],
  [3, 20], [7, 20], [9, 20], [4, 25], [12, 25], [17, 50],
];

export function t03_convert(rng, { level }) {
  const pool = level === 1 ? NICE_FRACS.slice(0, 7) : NICE_FRACS;
  const [n, d] = rng.pick(pool);
  const correct = new Frac(n, d);
  const targetMode = rng.pick(['percent', 'decimal']);
  const who = pickName(rng);

  const { options, misconceptionByOption } = buildOptions(
    rng,
    correct,
    [
      { frac: new Frac(d - n, d), msg: 'Careful — that is the complement (1 − P).' },
      { frac: new Frac(Math.min(d, n + 1), d) },
      { frac: new Frac(Math.max(1, n - 1), d) },
    ],
    targetMode
  );

  const targetLabel = targetMode === 'percent' ? 'a percent' : 'a decimal';

  return {
    params: [n, d, targetMode],
    stem: `${who} calculates P(win) = ${correct}. Write this probability as ${targetLabel}.`,
    visual: { kind: 'line', data: { highlight: correct.value, showLabel: false } },
    answerMode: level === 3 ? 'fraction' : 'mcq',
    displayMode: targetMode,
    correct,
    options,
    misconceptionByOption,
    hints: [
      `Divide ${n} by ${d} to get the decimal${targetMode === 'percent' ? ', then multiply by 100' : ''}.`,
      `${n} ÷ ${d} = ${formatProb(correct, 'decimal')}.`,
    ],
    explanation: `${correct} = ${n} ÷ ${d} = ${formatProb(correct, 'decimal')} = ${formatProb(correct, 'percent')}.`,
    tags: ['convert', targetMode],
  };
}

