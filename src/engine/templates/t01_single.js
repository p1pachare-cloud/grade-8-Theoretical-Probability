import { Frac } from '../fraction.js';
import { buildOptions } from '../distractors.js';
import { COLOURS, CONTAINERS, pickName, listCounts } from '../contexts.js';

export function t01_single(rng, { level }) {
  const ranges = [
    [2, 3, 1, 6],
    [2, 3, 1, 9],
    [3, 4, 1, 9],
  ];
  const [minK, maxK, minC, maxC] = ranges[level - 1];
  const k = rng.int(minK, maxK);
  const names = rng.sample(COLOURS, k);
  let counts;
  do {
    counts = names.map(() => rng.int(minC, maxC));
  } while (counts.reduce((a, b) => a + b, 0) < 4);

  const total = counts.reduce((a, b) => a + b, 0);
  const ti = rng.int(0, k - 1);
  const fav = counts[ti];
  const target = names[ti];
  const correct = new Frac(fav, total);
  const others = total - fav;

  const { options, misconceptionByOption } = buildOptions(rng, correct, [
    {
      frac: new Frac(fav, others || 1),
      msg: `That compares ${target} to the other colours (odds). Probability compares ${target} to all the marbles.`,
    },
    {
      frac: new Frac(others, total),
      msg: `That's the probability of NOT picking ${target}.`,
    },
    {
      frac: new Frac(1, k),
      msg: "Colours aren't equally likely here — count the individual marbles.",
    },
    { frac: new Frac(fav, total + 1) },
  ]);

  const who = pickName(rng);
  const container = rng.pick(CONTAINERS);
  const item = rng.pick(['marbles', 'tokens', 'counters']);

  return {
    params: [names, counts, target, container, item],
    stem: `${who} has a ${container} with ${listCounts(names, counts)} ${item}. One is picked at random. What is P(${target})?`,
    visual: { kind: 'bag', data: { names, counts, target } },
    answerMode: level === 1 ? 'mcq' : 'fraction',
    correct,
    options,
    misconceptionByOption,
    hints: [
      `Count the ${target} ${item} first, then count all the ${item} in total.`,
      `There are ${fav} ${target} out of ${total} total ${item}.`,
    ],
    explanation: `There are ${fav} ${target} ${item} out of ${total}, so P(${target}) = ${fav}/${total}${correct.d !== total ? ` = ${correct}` : ''}.`,
    tags: ['single', 'fraction'],
  };
}

