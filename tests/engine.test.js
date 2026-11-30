import { describe, it, expect } from 'vitest';
import { Frac, complement, formatProb, parseProb, isCorrectAnswer } from '../src/engine/fraction.js';
import { makeRng, hash32 } from '../src/engine/rng.js';
import { toSpeech } from '../src/engine/speech.js';
import { generateWorld } from '../src/engine/generateWorld.js';
import { BLUEPRINTS } from '../src/engine/blueprints.js';
import { tvd } from '../src/sim/metrics.js';
import { createDie } from '../src/sim/randomizers.js';
import { runTrials } from '../src/sim/runTrials.js';

describe('Fraction & Probability Math', () => {
  it('reduces fractions to lowest terms and performs exact arithmetic', () => {
    expect(new Frac(6, 16).toString()).toBe('3/8');
    expect(new Frac(1, 2).mul(new Frac(1, 3)).toString()).toBe('1/6');
    expect(complement(new Frac(3, 8)).toString()).toBe('5/8');
  });

  it('parses fractions, decimals, and percents accurately', () => {
    const target = new Frac(3, 8);
    expect(isCorrectAnswer('3/8', target)).toBe(true);
    expect(isCorrectAnswer('6/16', target)).toBe(true);
    expect(isCorrectAnswer('0.375', target)).toBe(true);
    expect(isCorrectAnswer('37.5%', target)).toBe(true);
    expect(isCorrectAnswer('0.37', target)).toBe(false);
    expect(parseProb('3/0')).toBeNull();
    expect(isCorrectAnswer('0.33', new Frac(1, 3))).toBe(false);
  });

  it('formats exact vs repeating decimals/percents with ≈', () => {
    expect(formatProb(new Frac(1, 4), 'decimal')).toBe('0.25');
    expect(formatProb(new Frac(3, 8), 'percent')).toBe('37.5%');
    expect(formatProb(new Frac(1, 3), 'decimal')).toBe('≈ 0.333');
    expect(formatProb(new Frac(1, 3), 'percent')).toBe('≈ 33.3%');
  });
});

describe('Seeded RNG & Speech', () => {
  it('produces deterministic sequences per seed', () => {
    const r1 = makeRng(hash32('test-seed'));
    const r2 = makeRng(hash32('test-seed'));
    expect([r1.int(1, 100), r1.int(1, 100)]).toEqual([r2.int(1, 100), r2.int(1, 100)]);
  });

  it('converts math notation to natural speech', () => {
    expect(toSpeech('What is P(red)?')).toBe('What is the probability of red?');
    expect(toSpeech('The chance of gold is 3/8.')).toBe('The chance of gold is three eighths.');
    expect(toSpeech('P(win) = 35%.')).toBe('The probability of win equals thirty-five percent.');
    expect(toSpeech('The blue sector is 72°.')).toBe('The blue sector is seventy-two degrees.');
  });
});

describe('Question Generator Integrity (100 questions × 50 sessions)', () => {
  it('generates 100 unique questions per session with valid options and answers', () => {
    for (let s = 0; s < 50; s++) {
      const sessionSeed = `session-${s}`;
      const sigs = new Set();
      for (let w = 0; w < 10; w++) {
        const qs = generateWorld({ world: w, sessionSeed, runIndex: 0, avoid: sigs });
        expect(qs).toHaveLength(10);
        for (const q of qs) {
          expect(sigs.has(q.sig)).toBe(false);
          sigs.add(q.sig);
          expect(q.stem.length).toBeGreaterThan(10);
          expect(q.speech.length).toBeGreaterThan(10);
          if (q.answerMode === 'mcq') {
            expect(q.options).toHaveLength(4);
            const labels = new Set(q.options.map((o) => o.label));
            expect(labels.size).toBe(4);
          }
        }
      }
      expect(sigs.size).toBe(100);
    }
  });

  it('has ascending difficulty levels in every blueprint', () => {
    for (const bp of BLUEPRINTS) {
      expect(bp.levels).toHaveLength(10);
      for (let i = 1; i < bp.levels.length; i++) {
        expect(bp.levels[i]).toBeGreaterThanOrEqual(bp.levels[i - 1]);
      }
    }
  });
});

describe('Simulation Engine Convergence', () => {
  it('shows small TVD gap after 1000 trials on a fair die', () => {
    const die = createDie(6);
    const { counts } = runTrials(die, 1000);
    const gap = tvd(counts, 1000, die.outcomes.map((o) => o.p.value));
    expect(gap).toBeLessThan(0.12);
  });
});

