import { Frac } from '../fraction.js';
import { COLOURS, pickName } from '../contexts.js';

export function t13_unknown(rng) {
  const who = pickName(rng);
  const colour = rng.pick(COLOURS);
  const [a, b] = rng.pick([
    [1, 3], [2, 5], [3, 5], [1, 4], [3, 4], [3, 8], [2, 7],
  ]);
  const mult = rng.int(2, 5);
  const fav = a * mult;
  const total = b * mult;
  const p = new Frac(a, b);

  const wrongSet = new Set([total]);
  const candidates = [fav + b, a * b, total + mult, Math.max(fav + 1, total - mult)];
  const wrongs = [];
  for (const w of candidates) {
    if (w > fav && !wrongSet.has(w)) {
      wrongSet.add(w);
      wrongs.push(w);
      if (wrongs.length === 3) break;
    }
  }
  let extra = 1;
  while (wrongs.length < 3) {
    const w = total + extra++;
    if (!wrongSet.has(w)) {
      wrongSet.add(w);
      wrongs.push(w);
    }
  }

  const options = rng.shuffle([total, ...wrongs]).map((val, i) => ({
    id: `opt_${i}`,
    label: String(val),
    value: val,
  }));

  return {
    params: [a, b, mult, colour],
    stem: `A bag contains ${colour} and white marbles. P(${colour}) = ${p}, and there are ${fav} ${colour} marbles. How many marbles are in the bag in total?`,
    visual: { kind: 'none', data: {} },
    answerMode: 'mcq',
    correct: total,
    options,
    misconceptionByOption: {},
    hints: [
      `Set up ${p} = ${fav} / total.`,
      `Since ${a} × ${mult} = ${fav}, multiply the denominator ${b} by ${mult} as well!`,
    ],
    explanation: `P(${colour}) = ${a}/${b} = ${fav}/total. Scaling by ${mult} gives total = ${b} × ${mult} = ${total} marbles.`,
    tags: ['stretch', 'unknown'],
  };
}

