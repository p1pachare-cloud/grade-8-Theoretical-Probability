import { Frac } from '../fraction.js';
import { orderedDrawsWithoutReplacement, probByEnumeration } from '../combinatorics.js';
import { buildOptions } from '../distractors.js';
import { COLOURS, pickName } from '../contexts.js';

export function t09_no_replacement(rng, { level }) {
  const who = pickName(rng);
  const [c1, c2] = rng.sample(COLOURS, 2);
  const a = rng.int(2, level === 3 ? 7 : 5);
  const b = rng.int(2, level === 3 ? 7 : 5);
  const total = a + b;

  const items = [
    ...Array.from({ length: a }, () => c1),
    ...Array.from({ length: b }, () => c2),
  ];
  const space = orderedDrawsWithoutReplacement(items);
  const correct = probByEnumeration(space, ([x, y]) => x === c1 && y === c1);

  const withRepl = new Frac(a, total).mul(new Frac(a, total));
  const forgetShrink = new Frac(a, total).mul(new Frac(a - 1, total));
  const addMistake = new Frac(a, total).add(new Frac(a - 1, total - 1));

  const { options, misconceptionByOption } = buildOptions(rng, correct, [
    {
      frac: withRepl,
      msg: 'The bag has one fewer marble on the second draw! Without replacement, both numerator and denominator decrease by 1.',
    },
    {
      frac: forgetShrink,
      msg: 'The total number of marbles also decreases by 1 on the second draw.',
    },
    ...(addMistake.value <= 1
      ? [{ frac: addMistake, msg: 'Multiply along the tree branches for two consecutive draws.' }]
      : []),
  ]);

  return {
    params: [c1, c2, a, b],
    stem: `${who} draws 2 marbles without replacement from a bag with ${a} ${c1} and ${b} ${c2} marbles. What is P(both ${c1})?`,
    visual: { kind: 'bag', data: { names: [c1, c2], counts: [a, b], target: c1 } },
    answerMode: level === 3 ? 'fraction' : 'mcq',
    correct,
    options,
    misconceptionByOption,
    hints: [
      `On the 1st draw, there are ${total} marbles. On the 2nd draw, only ${total - 1} marbles remain!`,
      `Multiply (${a}/${total}) × (${a - 1}/${total - 1}).`,
    ],
    explanation: `First draw: ${a}/${total}. Second draw without replacement: ${a - 1}/${total - 1}. Multiply: (${a}/${total}) × (${a - 1}/${total - 1}) = ${correct}.`,
    tags: ['dependent', 'no_replacement', 'compound'],
  };
}

