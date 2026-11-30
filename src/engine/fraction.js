export const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));

export class Frac {
  constructor(n, d = 1) {
    if (!Number.isInteger(n) || !Number.isInteger(d) || d === 0) {
      throw new Error(`Invalid fraction: ${n}/${d}`);
    }
    if (d < 0) {
      n = -n;
      d = -d;
    }
    const g = gcd(n, d) || 1;
    this.n = n / g;
    this.d = d / g;
  }

  add(o) {
    return new Frac(this.n * o.d + o.n * this.d, this.d * o.d);
  }

  sub(o) {
    return new Frac(this.n * o.d - o.n * this.d, this.d * o.d);
  }

  mul(o) {
    return new Frac(this.n * o.n, this.d * o.d);
  }

  eq(o) {
    return o instanceof Frac && this.n === o.n && this.d === o.d;
  }

  get value() {
    return this.n / this.d;
  }

  key() {
    return `${this.n}/${this.d}`;
  }

  toString() {
    return this.d === 1 ? `${this.n}` : `${this.n}/${this.d}`;
  }
}

export const complement = (p) => new Frac(1, 1).sub(p);

export function formatProb(p, mode = 'fraction') {
  if (!(p instanceof Frac)) return String(p);
  if (mode === 'fraction') return p.toString();
  const scale = mode === 'percent' ? 100 : 1;
  const x = p.value * scale;
  const exact = Math.abs(x * 1000 - Math.round(x * 1000)) < 1e-9;
  const dp = mode === 'percent' ? 1 : 3;
  const rounded = Math.round(x * 10 ** dp) / 10 ** dp;
  const s = mode === 'percent' ? `${rounded}%` : `${rounded}`;
  return exact && Math.abs(x - rounded) < 1e-9 ? s : `≈ ${s}`;
}

export function parseProb(raw) {
  const s = String(raw).trim().replace(/\s+/g, '');
  if (!s) return null;
  let m;
  if ((m = s.match(/^(\d{1,6})\/(\d{1,6})$/))) {
    const num = +m[1];
    const den = +m[2];
    if (den === 0) return null;
    return new Frac(num, den);
  }
  if ((m = s.match(/^(\d*\.?\d+)(%?)$/)) && m[1].replace('.', '').length <= 9) {
    const [i, f = ''] = m[1].split('.');
    const scale = 10 ** f.length;
    let fr = new Frac(parseInt(i || '0', 10) * scale + (f ? parseInt(f, 10) : 0), scale);
    if (m[2] === '%') {
      fr = fr.mul(new Frac(1, 100));
    }
    return fr;
  }
  return null;
}

export function isCorrectAnswer(raw, correct, rounding = null) {
  const p = parseProb(raw);
  if (!p) return false;
  if (rounding && typeof rounding.dp === 'number') {
    const factor = 10 ** rounding.dp;
    return Math.round(p.value * factor) === Math.round(correct.value * factor);
  }
  return p.eq(correct);
}

export function isLowestTerms(raw) {
  const s = String(raw).trim().replace(/\s+/g, '');
  const m = s.match(/^(\d{1,6})\/(\d{1,6})$/);
  if (!m) return true;
  const num = +m[1];
  const den = +m[2];
  return den !== 0 && gcd(num, den) === 1;
}

