export function calcXP(attempts, hintsUsed = 0, currentStreak = 0) {
  let base = 10;
  if (attempts === 2) base = 7;
  if (attempts >= 3) base = 5;
  if (hintsUsed > 0 && base > 5) {
    base = Math.max(5, base - hintsUsed * 2);
  }
  return base + (currentStreak >= 5 ? 5 : 0);
}

export function calcWorldStars(score) {
  if (score == null) return 0;
  if (score >= 9) return 3;
  if (score >= 7) return 2;
  if (score >= 6) return 1;
  return 0;
}

export function calcTotalStars(worldScores) {
  return worldScores.reduce((acc, s) => acc + (s == null ? 0 : calcWorldStars(s)), 0);
}

export function canUnlockWorld(prevScore) {
  return prevScore != null && prevScore >= 6;
}

export function getExplorerTitle(xp) {
  if (xp >= 900) return 'Grand Probability Master';
  if (xp >= 600) return 'Senior Chance Detective';
  if (xp >= 300) return 'Global Probability Explorer';
  if (xp >= 100) return 'Apprentice Statistician';
  return 'Chance Explorer';
}

