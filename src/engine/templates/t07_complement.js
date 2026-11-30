import { Frac, complement } from '../fraction.js';
import { coinFlips, probByEnumeration } from '../combinatorics.js';
import { buildOptions } from '../distractors.js';
import { pickName } from '../contexts.js';

export function t07_complement(rng, { level }) {
  const who = pickName(rng);
  if (level <= 2) {
    const den = rng.pick([4, 5, 8, 10, 20]);
    const num = rng.int(1, den - 1);
    const p = new Frac(num, den);
    const correct = complement(p);
    const scenarios = [
      ['it rains tomorrow', 'it does not rain tomorrow'],
      [`${who} wins a raffle`, `${who} does not win`],
      ['a bus arrives on time', 'the bus is late'],
      ['a spinner lands on gold', 'the spinner does not land on gold'],
    ];
    const [eventA, notA] = rng.pick(scenarios);

    const { options, misconceptionByOption } = buildOptions(rng, correct, [
      { frac: p, msg: `Careful! ${p} is the probability that ${eventA}, not its complement.` },
      { frac: new Frac(1, den) },
      { frac: new Frac(Math.max(1, num - 1), den) },
    ]);

    return {
      params: ['simple_comp', num, den, eventA],
      stem: `The probability that ${eventA} is ${p}. What is the probability that ${notA}?`,
      visual: { kind: 'line', data: { highlight: correct.value, showLabel: false } },
      answerMode: level === 2 ? 'fraction' : 'mcq',
      correct,
      options,
      misconceptionByOption,
      hints: [
        'Use the complement rule: P(not A) = 1 − P(A).',
        `Calculate 1 − ${p}.`,
      ],
      explanation: `P(not A) = 1 − ${p} = ${correct}.`,
      tags: ['complement'],
    };
  }

  // "at least one head" in n coin flips
  const n = rng.int(2, 4);
  const space = coinFlips(n);
  const correct = probByEnumeration(space, (flips) => flips.includes('H'));
  const allTails = new Frac(1, 1 << n);

  const { options, misconceptionByOption } = buildOptions(rng, correct, [
    { frac: allTails, msg: 'That is the probability of getting NO heads (all tails). Subtract it from 1!' },
    { frac: new Frac(1, 2), msg: 'With multiple flips, "at least one head" is much more likely than 1/2.' },
    { frac: new Frac(n, 1 << n) },
  ]);

  return {
    params: ['at_least_one', n],
    stem: `${who} flips ${n} fair coins. What is P(at least one head)?`,
    visual: { kind: 'coins', data: { count: n } },
    answerMode: 'mcq',
    correct,
    options,
    misconceptionByOption,
    hints: [
      'It is easier to find P(no heads = all tails) and subtract from 1.',
      `P(all tails) = (1/2)^${n} = ${allTails}. Now do 1 − ${allTails}.`,
    ],
    explanation: `Only 1 outcome out of ${1 << n} has no heads (all tails), so P(at least one head) = 1 − ${allTails} = ${correct}.`,
    tags: ['complement', 'at_least_one'],
  };
}

