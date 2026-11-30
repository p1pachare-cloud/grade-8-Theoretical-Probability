import { Frac } from '../fraction.js';
import { pickName } from '../contexts.js';

const LIKELIHOOD_CASES = [
  { word: 'impossible', value: new Frac(0, 1), desc: 'an event that can never happen' },
  { word: 'unlikely', value: new Frac(1, 5), desc: 'rolling a 6 on a fair die' },
  { word: 'equally likely (even chance)', value: new Frac(1, 2), desc: 'flipping heads on a fair coin' },
  { word: 'likely', value: new Frac(4, 5), desc: 'drawing a non-spade from a deck' },
  { word: 'certain', value: new Frac(1, 1), desc: 'rolling less than 7 on a standard die' },
];

export function t02_scale(rng, { level }) {
  const mode = rng.pick(['word_to_val', 'val_to_word']);
  const who = pickName(rng);

  if (mode === 'word_to_val') {
    const picked = rng.pick(LIKELIHOOD_CASES);
    const distractors = LIKELIHOOD_CASES.filter((c) => c.word !== picked.word)
      .slice(0, 3)
      .map((c) => c.value);
    const all = rng.shuffle([picked.value, ...distractors]);
    const options = all.map((v, i) => ({ id: `opt_${i}`, label: v.toString(), value: v }));
    return {
      params: ['word_to_val', picked.word, level],
      stem: `${who} says an event is "${picked.word}". Which value on the 0 to 1 probability scale best matches this?`,
      visual: { kind: 'line', data: { highlight: picked.value.value, showLabel: false } },
      answerMode: 'mcq',
      correct: picked.value,
      options,
      misconceptionByOption: {},
      hints: [
        'On the probability scale, 0 means impossible, 1/2 means even chance, and 1 means certain.',
        `"${picked.word}" sits near ${picked.value} on the 0–1 line.`,
      ],
      explanation: `An event described as "${picked.word}" corresponds to ${picked.value} on the 0 to 1 probability scale.`,
      tags: ['scale', 'vocabulary'],
    };
  }

  const picked = rng.pick(LIKELIHOOD_CASES);
  const distractors = rng.sample(
    LIKELIHOOD_CASES.filter((c) => c.word !== picked.word),
    3
  );
  const all = rng.shuffle([picked, ...distractors]);
  const options = all.map((c, i) => ({ id: `opt_${i}`, label: c.word, value: c.word }));

  return {
    params: ['val_to_word', picked.word, level],
    stem: `An event has a probability of ${picked.value}. Which word best describes its likelihood?`,
    visual: { kind: 'line', data: { highlight: picked.value.value, showLabel: true } },
    answerMode: 'mcq',
    correct: picked.word,
    options,
    misconceptionByOption: {},
    hints: [
      'Compare the value to 0 (impossible), 1/2 (equally likely), and 1 (certain).',
      `${picked.value} is closest to "${picked.word}".`,
    ],
    explanation: `A probability of ${picked.value} is described as "${picked.word}" on the 0 to 1 scale.`,
    tags: ['scale', 'vocabulary'],
  };
}

