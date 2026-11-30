import { Frac } from '../fraction.js';
import { numbers1ToN, probByEnumeration } from '../combinatorics.js';
import { buildOptions } from '../distractors.js';

export function t10_or(rng, { level }) {
  const N = rng.pick(level === 1 ? [10, 12] : [12, 15, 20, 24, 30]);
  const [a, b] = rng.pick([
    [2, 3],
    [3, 5],
    [2, 5],
    [3, 4],
    [4, 5],
  ]);

  const space = numbers1ToN(N);
  const countA = space.filter((x) => x % a === 0).length;
  const countB = space.filter((x) => x % b === 0).length;
  const countBoth = space.filter((x) => x % a === 0 && x % b === 0).length;
  const correct = probByEnumeration(space, (x) => x % a === 0 || x % b === 0);

  const doubleCount = new Frac(Math.min(N, countA + countB), N);
  const onlyBoth = new Frac(Math.max(1, countBoth), N);

  const { options, misconceptionByOption } = buildOptions(rng, correct, [
    ...(countBoth > 0
      ? [
          {
            frac: doubleCount,
            msg: 'Numbers that are multiples of BOTH were counted twice! Subtract P(A and B).',
          },
        ]
      : []),
    { frac: onlyBoth, msg: 'That counts only numbers in BOTH lists, not "or".' },
    { frac: new Frac(countA, N) },
  ]);

  return {
    params: [N, a, b],
    stem: `A whole number from 1 to ${N} is picked at random. What is P(multiple of ${a} or multiple of ${b})?`,
    visual: { kind: 'venn', data: { N, a, b } },
    answerMode: level === 3 ? 'fraction' : 'mcq',
    correct,
    options,
    misconceptionByOption,
    hints: [
      `List multiples of ${a} and multiples of ${b} up to ${N}. Watch out for numbers in both lists!`,
      `Count(A) = ${countA}, Count(B) = ${countB}, Overlap = ${countBoth}. Total favourable = ${countA + countB - countBoth}.`,
    ],
    explanation: `There are ${countA} multiples of ${a}, ${countB} multiples of ${b}, and ${countBoth} in both. So favourable = ${countA} + ${countB} − ${countBoth} = ${countA + countB - countBoth} out of ${N}, giving ${correct}.`,
    tags: ['or_rule', 'venn'],
  };
}

