import { hash32, makeRng } from './rng.js';
import { BLUEPRINTS } from './blueprints.js';
import { toSpeech } from './speech.js';
import { t01_single } from './templates/t01_single.js';
import { t02_scale } from './templates/t02_scale.js';
import { t03_convert } from './templates/t03_convert.js';
import { t04_count_space } from './templates/t04_count_space.js';
import { t05_spinner } from './templates/t05_spinner.js';
import { t06_multi } from './templates/t06_multi.js';
import { t07_complement } from './templates/t07_complement.js';
import { t08_independent } from './templates/t08_independent.js';
import { t09_no_replacement } from './templates/t09_no_replacement.js';
import { t10_or } from './templates/t10_or.js';
import { t11_expected } from './templates/t11_expected.js';
import { t12_fairness } from './templates/t12_fairness.js';
import { t13_unknown } from './templates/t13_unknown.js';

export const TEMPLATES = {
  T1: t01_single,
  T2: t02_scale,
  T3: t03_convert,
  T4: t04_count_space,
  T5: t05_spinner,
  T6: t06_multi,
  T7: t07_complement,
  T8: t08_independent,
  T9: t09_no_replacement,
  T10: t10_or,
  T11: t11_expected,
  T12: t12_fairness,
  T13: t13_unknown,
};

function pickWeighted(rng, pool) {
  const total = pool.reduce((s, item) => s + item.w, 0);
  let r = rng.next() * total;
  for (const item of pool) {
    r -= item.w;
    if (r <= 0) return item.type;
  }
  return pool[pool.length - 1].type;
}

function signature(type, params) {
  return `${type}|${JSON.stringify(params)}`;
}

export function generateWorld({ world, sessionSeed, runIndex = 0, avoid = new Set() }) {
  const blueprint = BLUEPRINTS[world] || BLUEPRINTS[0];
  const out = [];
  const used = new Set(avoid);
  const effectiveSeed = `${sessionSeed}#${runIndex}`;

  for (let i = 0; i < 10; i++) {
    let attempt = 0;
    let q;
    while (true) {
      const seed = hash32(`${effectiveSeed}:${world}:${i}:${attempt}`);
      const rng = makeRng(seed);
      const type = pickWeighted(rng, blueprint.pool);
      q = TEMPLATES[type](rng, { level: blueprint.levels[i], world });
      q.type = type;
      q.seed = seed;
      q.world = world;
      q.index = i;
      q.id = `${world}-${i}-${seed}`;
      q.difficulty = blueprint.levels[i];
      q.speech = toSpeech(q.stem);
      const sig = signature(type, q.params);
      attempt++;
      if (!used.has(sig) || attempt >= 40) {
        q.sig = sig;
        used.add(sig);
        break;
      }
    }
    out.push(q);
  }
  return out;
}

export function generateExitQuiz(sessionSeed) {
  const worldsToSample = [0, 2, 5, 7, 9];
  return worldsToSample.map((w, idx) => {
    const qs = generateWorld({ world: w, sessionSeed: `${sessionSeed}-exit`, runIndex: idx });
    return qs[idx % qs.length];
  });
}

