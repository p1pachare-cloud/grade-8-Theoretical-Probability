import { coinFlips, coinThenSpinner, dieAndCoin, sampleSpace2Dice } from '../combinatorics.js';
import { pickName } from '../contexts.js';

export function t04_count_space(rng, { level }) {
  const who = pickName(rng);
  const variant = rng.pick(level === 1 ? ['coins', 'die_coin'] : ['coins', 'coin_spinner', 'two_dice']);

  let stem, total, visual, hint1, hint2, explanation;
  if (variant === 'coins') {
    const n = rng.int(level === 1 ? 2 : 3, level === 3 ? 5 : 4);
    total = coinFlips(n).length;
    stem = `${who} flips ${n} fair coins in a row. How many equally likely outcomes are in the sample space?`;
    visual = { kind: 'coins', data: { count: n } };
    hint1 = 'Each coin has 2 outcomes (Heads or Tails). Multiply the choices for each flip.';
    hint2 = `Calculate 2 × 2${n > 2 ? ' × ...' : ''} (${n} times).`;
    explanation = `With ${n} coins, there are 2^${n} = ${total} equally likely outcomes in the sample space.`;
  } else if (variant === 'coin_spinner') {
    const k = rng.int(3, 8);
    total = coinThenSpinner(k).length;
    stem = `${who} flips 1 fair coin and spins a ${k}-section spinner. How many outcomes are in the sample space?`;
    visual = { kind: 'spinner', data: { sections: k, highlightCount: 1 } };
    hint1 = 'Multiply the outcomes of the coin (2) by the outcomes of the spinner.';
    hint2 = `2 × ${k} = ?`;
    explanation = `2 coin outcomes × ${k} spinner outcomes = ${total} outcomes in total.`;
  } else if (variant === 'die_coin') {
    total = dieAndCoin().length;
    stem = `${who} rolls a fair 6-sided die and flips a fair coin. How many total outcomes are possible?`;
    visual = { kind: 'dice', data: { count: 1 } };
    hint1 = 'The die has 6 outcomes and the coin has 2 outcomes.';
    hint2 = 'Multiply 6 × 2.';
    explanation = `6 die faces × 2 coin sides = ${total} equally likely outcomes.`;
  } else {
    total = sampleSpace2Dice().length;
    stem = `${who} rolls two fair 6-sided dice (one red, one blue). How many ordered outcomes are in the sample space?`;
    visual = { kind: 'dice', data: { count: 2 } };
    hint1 = 'Each die has 6 equally likely faces.';
    hint2 = 'Multiply 6 × 6.';
    explanation = `There are 6 × 6 = ${total} ordered pairs in the two-dice sample space.`;
  }

  const wrongSet = new Set([total]);
  const candidates = [total + 2, total - 2, Math.max(2, Math.floor(total / 2)), total + 4, total * 2];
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
    params: [variant, total, level],
    stem,
    visual,
    answerMode: 'mcq',
    correct: total,
    options,
    misconceptionByOption: {},
    hints: [hint1, hint2],
    explanation,
    tags: ['sample_space', 'counting'],
  };
}

