import { Frac } from '../fraction.js';
import { buildOptions } from '../distractors.js';
import { COLOURS, pickName } from '../contexts.js';

export function t05_spinner(rng, { level }) {
  const who = pickName(rng);
  const colour = rng.pick(COLOURS);

  if (level === 1) {
    const sections = rng.int(4, 10);
    const fav = rng.int(1, Math.min(3, sections - 1));
    const correct = new Frac(fav, sections);
    const { options, misconceptionByOption } = buildOptions(rng, correct, [
      { frac: new Frac(sections - fav, sections), msg: `That's the probability of NOT landing on ${colour}.` },
      { frac: new Frac(fav, sections - fav || 1), msg: 'Compare to the total sections, not the remaining ones.' },
      { frac: new Frac(1, sections) },
    ]);
    return {
      params: ['equal', sections, fav, colour],
      stem: `${who} spins a fair spinner with ${sections} equal sections. ${fav} ${fav === 1 ? 'is' : 'are'} ${colour}. What is P(${colour})?`,
      visual: { kind: 'spinner', data: { sections, highlightCount: fav, colour } },
      answerMode: 'mcq',
      correct,
      options,
      misconceptionByOption,
      hints: [
        `Count the ${colour} sections and divide by all ${sections} equal sections.`,
        `P(${colour}) = ${fav}/${sections}.`,
      ],
      explanation: `There are ${fav} ${colour} sections out of ${sections} equal sections, so P(${colour}) = ${fav}/${sections}${correct.d !== sections ? ` = ${correct}` : ''}.`,
      tags: ['spinner', 'single'],
    };
  }

  // Angle-based spinner
  const angles = [30, 45, 60, 72, 90, 108, 120, 135, 144, 150, 180, 216, 240, 270];
  const angle = rng.pick(angles);
  const correct = new Frac(angle, 360);
  const { options, misconceptionByOption } = buildOptions(rng, correct, [
    { frac: new Frac(360 - angle, 360), msg: `That's the probability of NOT landing on ${colour}.` },
    { frac: new Frac(angle, 180) },
    { frac: new Frac(angle, 100) },
  ]);

  return {
    params: ['angle', angle, colour],
    stem: `A spinner has a ${angle}° ${colour} sector. What is P(${colour})?`,
    visual: { kind: 'spinner', data: { angle, colour } },
    answerMode: level === 3 ? 'fraction' : 'mcq',
    correct,
    options,
    misconceptionByOption,
    hints: [
      'A full circle has 360°. Divide the sector angle by 360°.',
      `Simplify ${angle}/360.`,
    ],
    explanation: `A full turn is 360°, so P(${colour}) = ${angle}/360 = ${correct}.`,
    tags: ['spinner', 'angle'],
  };
}

