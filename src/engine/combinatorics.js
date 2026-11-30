import { Frac } from './fraction.js';

export function sampleSpace2Dice() {
  const out = [];
  for (let a = 1; a <= 6; a++) {
    for (let b = 1; b <= 6; b++) {
      out.push([a, b]);
    }
  }
  return out;
}

export function coinFlips(n) {
  const out = [];
  const total = 1 << n;
  for (let mask = 0; mask < total; mask++) {
    const row = [];
    for (let i = 0; i < n; i++) {
      row.push((mask >> i) & 1 ? 'H' : 'T');
    }
    out.push(row);
  }
  return out;
}

export function coinThenSpinner(k) {
  const out = [];
  for (const c of ['H', 'T']) {
    for (let s = 1; s <= k; s++) {
      out.push([c, s]);
    }
  }
  return out;
}

export function dieAndCoin() {
  const out = [];
  for (let d = 1; d <= 6; d++) {
    for (const c of ['H', 'T']) {
      out.push([d, c]);
    }
  }
  return out;
}

export function twoSpinners(k1, k2) {
  const out = [];
  for (let a = 1; a <= k1; a++) {
    for (let b = 1; b <= k2; b++) {
      out.push([a, b]);
    }
  }
  return out;
}

export function orderedDrawsWithoutReplacement(items) {
  const out = [];
  for (let i = 0; i < items.length; i++) {
    for (let j = 0; j < items.length; j++) {
      if (i !== j) out.push([items[i], items[j]]);
    }
  }
  return out;
}

export function deck52() {
  const suits = ['hearts', 'diamonds', 'clubs', 'spades'];
  const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const out = [];
  for (const suit of suits) {
    const color = suit === 'hearts' || suit === 'diamonds' ? 'red' : 'black';
    for (const rank of ranks) {
      const isFace = rank === 'J' || rank === 'Q' || rank === 'K';
      out.push({ suit, rank, color, isFace });
    }
  }
  return out;
}

export function numbers1ToN(n) {
  const out = [];
  for (let i = 1; i <= n; i++) out.push(i);
  return out;
}

export function probByEnumeration(space, pred) {
  return new Frac(space.filter(pred).length, space.length);
}

