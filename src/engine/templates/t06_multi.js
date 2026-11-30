import { Frac } from '../fraction.js';
import { deck52, probByEnumeration } from '../combinatorics.js';
import { buildOptions } from '../distractors.js';

const DIE_EVENTS = [
  { label: 'an even number', pred: (x) => x % 2 === 0, fav: 3 },
  { label: 'a prime number', pred: (x) => [2, 3, 5].includes(x), fav: 3 },
  { label: 'a number greater than 4', pred: (x) => x > 4, fav: 2 },
  { label: 'a number less than 3', pred: (x) => x < 3, fav: 2 },
  { label: 'a multiple of 3', pred: (x) => x % 3 === 0, fav: 2 },
];

const DECK_EVENTS = [
  { label: 'a red face card', pred: (c) => c.color === 'red' && c.isFace },
  { label: 'a heart', pred: (c) => c.suit === 'hearts' },
  { label: 'a face card (J, Q, or K)', pred: (c) => c.isFace },
  { label: 'an Ace', pred: (c) => c.rank === 'A' },
  { label: 'a black number card (2–10)', pred: (c) => c.color === 'black' && !c.isFace && c.rank !== 'A' },
  { label: 'a red Ace or King', pred: (c) => c.color === 'red' && (c.rank === 'A' || c.rank === 'K') },
];

export function t06_multi(rng, { level }) {
  if (level === 1) {
    const ev = rng.pick(DIE_EVENTS);
    const correct = new Frac(ev.fav, 6);
    const { options, misconceptionByOption } = buildOptions(rng, correct, [
      { frac: new Frac(6 - ev.fav, 6), msg: 'That is the probability of the opposite event.' },
      { frac: new Frac(1, 6), msg: 'Count ALL outcomes that satisfy the condition, not just one.' },
      { frac: new Frac(ev.fav, 5) },
    ]);
    return {
      params: ['die', ev.label],
      stem: `A fair 6-sided die is rolled. What is P(${ev.label})?`,
      visual: { kind: 'dice', data: { count: 1 } },
      answerMode: 'mcq',
      correct,
      options,
      misconceptionByOption,
      hints: [
        `List the numbers from 1 to 6 that are ${ev.label}.`,
        `There are ${ev.fav} favourable outcomes out of 6.`,
      ],
      explanation: `Out of 6 faces, ${ev.fav} match "${ev.label}", so P = ${ev.fav}/6 = ${correct}.`,
      tags: ['multi_favourable', 'die'],
    };
  }

  const deck = deck52();
  const ev = rng.pick(DECK_EVENTS);
  const correct = probByEnumeration(deck, ev.pred);
  const favCount = deck.filter(ev.pred).length;

  const { options, misconceptionByOption } = buildOptions(rng, correct, [
    { frac: new Frac(52 - favCount, 52), msg: 'That is the complement — the cards that do NOT match.' },
    { frac: new Frac(favCount, 13) },
    { frac: new Frac(1, 52) },
  ]);

  return {
    params: ['deck', ev.label],
    stem: `One card is drawn at random from a standard 52-card deck. What is P(${ev.label})?`,
    visual: { kind: 'cards', data: { label: ev.label } },
    answerMode: level === 3 ? 'fraction' : 'mcq',
    correct,
    options,
    misconceptionByOption,
    hints: [
      'A standard deck has 52 cards: 4 suits × 13 ranks (26 red, 26 black; 12 face cards).',
      `Count how many of the 52 cards are ${ev.label}: ${favCount}.`,
    ],
    explanation: `There are ${favCount} matching cards in a 52-card deck, so P = ${favCount}/52 = ${correct}.`,
    tags: ['multi_favourable', 'cards'],
  };
}

