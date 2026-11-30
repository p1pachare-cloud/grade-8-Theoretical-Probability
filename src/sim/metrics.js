export function tvd(counts, n, probs) {
  if (!n) return 0;
  return 0.5 * probs.reduce((s, p, i) => s + Math.abs(counts[i] / n - p), 0);
}

export function relFreq(counts, n) {
  if (!n) return counts.map(() => 0);
  return counts.map((c) => c / n);
}

