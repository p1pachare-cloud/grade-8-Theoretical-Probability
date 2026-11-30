export function runTrials(randomizer, n, currentCounts) {
  const counts = currentCounts ? [...currentCounts] : Array(randomizer.outcomes.length).fill(0);
  let lastIdx = 0;
  for (let i = 0; i < n; i++) {
    lastIdx = randomizer.draw();
    counts[lastIdx] += 1;
  }
  return { counts, lastIdx };
}

