import { sampleSpace2Dice, probByEnumeration } from '../combinatorics.js';
import { pickName } from '../contexts.js';

export function t12_fairness(rng, { level }) {
  const [p1, p2] = rng.sample(['Mike', 'Sarah', 'Emma', 'Liam', 'Sofia', 'Aisha', 'Yuki', 'Carlos'], 2);
  const space = sampleSpace2Dice();

  const rules = [
    { label: 'sum is 7', pred: ([a, b]) => a + b === 7 },
    { label: 'sum is 11', pred: ([a, b]) => a + b === 11 },
    { label: 'sum is 6', pred: ([a, b]) => a + b === 6 },
    { label: 'sum is 8', pred: ([a, b]) => a + b === 8 },
    { label: 'both dice show the same number', pred: ([a, b]) => a === b },
    { label: 'sum is even', pred: ([a, b]) => (a + b) % 2 === 0 },
    { label: 'sum is odd', pred: ([a, b]) => (a + b) % 2 === 1 },
  ];

  const [r1, r2] = rng.sample(rules, 2);
  const prob1 = probByEnumeration(space, r1.pred);
  const prob2 = probByEnumeration(space, r2.pred);
  const isFair = prob1.eq(prob2);

  const options = [
    { id: 'opt_true', label: 'Yes — Fair (equal chances)', value: true },
    { id: 'opt_false', label: 'No — Unfair (unequal chances)', value: false },
  ];

  return {
    params: [r1.label, r2.label, level],
    stem: `Two fair dice are rolled. ${p1} scores if the ${r1.label}. ${p2} scores if the ${r2.label}. Is this game fair?`,
    visual: { kind: 'dice', data: { count: 2 } },
    answerMode: 'trueFalse',
    correct: isFair,
    options,
    misconceptionByOption: {},
    hints: [
      'A game is fair only when both players have the exact same theoretical probability of scoring.',
      `Compare P(${r1.label}) = ${prob1} with P(${r2.label}) = ${prob2}.`,
    ],
    explanation: `${p1} has probability ${prob1} and ${p2} has probability ${prob2}. Since they are ${isFair ? 'equal, the game is fair' : 'not equal, the game is unfair'}.`,
    tags: ['fairness', 'theory'],
  };
}

