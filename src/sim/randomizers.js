import { Frac } from '../engine/fraction.js';

function drawByWeights(weights) {
  const r = Math.random();
  let acc = 0;
  for (let i = 0; i < weights.length; i++) {
    acc += weights[i];
    if (r < acc) return i;
  }
  return weights.length - 1;
}

export function createDie(sides = 6) {
  const outcomes = Array.from({ length: sides }, (_, i) => ({
    id: String(i + 1),
    label: String(i + 1),
    p: new Frac(1, sides),
    color: '#00e5ff',
  }));
  return {
    id: `die${sides}`,
    kind: 'die',
    label: `Fair ${sides}-Sided Die`,
    describe: `A fair ${sides}-sided die with faces 1 to ${sides}.`,
    outcomes,
    draw: () => Math.floor(Math.random() * sides),
  };
}

export function createDicePair() {
  const ways = [0, 0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1];
  const outcomes = [];
  for (let sum = 2; sum <= 12; sum++) {
    outcomes.push({
      id: String(sum),
      label: String(sum),
      p: new Frac(ways[sum], 36),
      color: sum === 7 ? '#ffd54f' : '#00e5ff',
    });
  }
  return {
    id: 'dicePair',
    kind: 'dicePair',
    label: 'Two Fair Dice (Sum)',
    describe: 'Sum of two fair 6-sided dice (2 to 12).',
    outcomes,
    draw: () => {
      const a = 1 + Math.floor(Math.random() * 6);
      const b = 1 + Math.floor(Math.random() * 6);
      return a + b - 2;
    },
  };
}

export function createCoin() {
  const outcomes = [
    { id: 'H', label: 'Heads', p: new Frac(1, 2), color: '#ffd54f' },
    { id: 'T', label: 'Tails', p: new Frac(1, 2), color: '#00e5ff' },
  ];
  return {
    id: 'coin',
    kind: 'coin',
    label: 'Fair Coin',
    describe: 'A fair coin with Heads and Tails.',
    outcomes,
    draw: () => (Math.random() < 0.5 ? 0 : 1),
  };
}

export function createAngleSpinner(sectors) {
  // sectors: [{ label, angle, color }] summing to 360
  const outcomes = sectors.map((s) => ({
    id: s.label,
    label: `${s.label} (${s.angle}°)`,
    shortLabel: s.label,
    angle: s.angle,
    p: new Frac(s.angle, 360),
    color: s.color,
  }));
  const weights = outcomes.map((o) => o.p.value);
  return {
    id: 'spinnerAngles',
    kind: 'spinner',
    label: 'Angle Spinner',
    describe: 'Spinner with unequal sectors measured in degrees.',
    outcomes,
    draw: () => drawByWeights(weights),
  };
}

export function createMarbleBag(items) {
  // items: [{ label, count, color }]
  const total = items.reduce((s, x) => s + x.count, 0);
  const outcomes = items.map((x) => ({
    id: x.label,
    label: x.label,
    count: x.count,
    p: new Frac(x.count, total),
    color: x.color,
  }));
  const weights = outcomes.map((o) => o.p.value);
  return {
    id: 'marbleBag',
    kind: 'bag',
    label: 'Mystery Marble Bag',
    describe: `A bag with ${total} marbles drawn with replacement.`,
    total,
    outcomes,
    draw: () => drawByWeights(weights),
  };
}

