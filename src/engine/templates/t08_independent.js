import { Frac } from '../fraction.js';
import { coinThenSpinner, probByEnumeration } from '../combinatorics.js';
import { buildOptions } from '../distractors.js';
import { COLOURS, pickName } from '../contexts.js';

export function t08_independent(rng, { level }) {
  const who = pickName(rng);
  const k = rng.int(3, level === 3 ? 8 : 6);
  const fav = rng.int(1, Math.min(3, k - 1));
  const colour = rng.pick(COLOURS);
  const coinSide = rng.pick(['heads', 'tails']);
  const targetCoin = coinSide === 'heads' ? 'H' : 'T';

  const space = coinThenSpinner(k);
  const correct = probByEnumeration(space, ([c, s]) => c === targetCoin && s <= fav);
  const pA = new Frac(1, 2);
  const pB = new Frac(fav, k);

  const { options, misconceptionByOption } = buildOptions(rng, correct, [
    {
      frac: pA.value + pB.value <= 1 ? pA.add(pB) : new Frac(1, 1),
      msg: 'We need BOTH events to happen together — multiply the probabilities instead of adding!',
    },
    { frac: pB, msg: 'Remember to also include the coin flip probability (1/2).' },
    { frac: new Frac(fav, 2 + k) },
  ]);

  return {
    params: ['coin_spinner', k, fav, colour, coinSide],
    stem: `${who} flips a fair coin and spins a ${k}-section spinner with ${fav} ${colour} ${fav === 1 ? 'section' : 'sections'}. What is P(${coinSide} and ${colour})?`,
    visual: { kind: 'tree', data: { coinSide, sections: k, fav, colour } },
    answerMode: level === 3 ? 'fraction' : 'mcq',
    correct,
    options,
    misconceptionByOption,
    hints: [
      `These events are independent. Multiply P(${coinSide}) × P(${colour}).`,
      `1/2 × ${fav}/${k} = ?`,
    ],
    explanation: `P(${coinSide}) = 1/2 and P(${colour}) = ${fav}/${k}. Multiplying gives 1/2 × ${fav}/${k} = ${correct}.`,
    tags: ['independent', 'compound', 'tree'],
  };
}

