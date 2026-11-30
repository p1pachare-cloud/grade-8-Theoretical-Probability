import { Frac, formatProb } from './fraction.js';

export function buildOptions(rng, correct, candidates = [], displayMode = 'fraction') {
  const seen = new Set([correct.key()]);
  const picked = [];
  const misconceptionMap = {};

  for (const item of candidates) {
    const frac = item instanceof Frac ? item : item?.frac;
    const msg = item instanceof Frac ? null : item?.msg;
    if (!frac || frac.value < 0 || frac.value > 1 || seen.has(frac.key())) continue;
    seen.add(frac.key());
    picked.push({ frac, msg });
    if (picked.length === 3) break;
  }

  let guard = 0;
  while (picked.length < 3 && guard++ < 60) {
    const delta = rng.pick([-2, -1, 1, 2]);
    const n = Math.min(correct.d, Math.max(0, correct.n + delta));
    const f = new Frac(n, correct.d);
    if (!seen.has(f.key())) {
      seen.add(f.key());
      picked.push({ frac: f, msg: null });
    }
  }

  // Fallback if denominator is very small (e.g. 1/2)
  let extraDen = 3;
  while (picked.length < 3 && extraDen < 20) {
    const f = new Frac(1, extraDen++);
    if (!seen.has(f.key())) {
      seen.add(f.key());
      picked.push({ frac: f, msg: null });
    }
  }

  const all = rng.shuffle([{ frac: correct, msg: null, isCorrect: true }, ...picked]);
  const options = all.map((entry, idx) => {
    const id = `opt_${idx}`;
    if (entry.msg) misconceptionMap[id] = entry.msg;
    return {
      id,
      label: formatProb(entry.frac, displayMode),
      value: entry.frac,
    };
  });

  return { options, misconceptionByOption: misconceptionMap };
}

