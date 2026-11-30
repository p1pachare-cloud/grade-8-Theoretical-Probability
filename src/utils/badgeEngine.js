export const BADGES = [
  { id: 'chance_traveler', label: '🎲 Chance Traveler', description: 'Complete Wonder and Story phases' },
  { id: 'lab_scientist', label: '🧪 Lab Scientist', description: 'Complete all 3 Simulation stations' },
  { id: 'probability_champion', label: '🥇 Probability Champion', description: '80+ correct answers across all worlds' },
  { id: 'perfect_odds', label: '💎 Perfect Odds', description: 'Score 10/10 in any world' },
  { id: 'streak_star', label: '🔥 Streak Star', description: 'Reach a streak of 10 correct answers' },
  { id: 'global_explorer', label: '🌍 Global Explorer', description: 'Complete all 6 phases of ChanceExplorers' },
  { id: 'sharp_eye', label: '🎯 Sharp Eye', description: 'Complete a Station B round with zero wrong taps' },
  { id: 'large_numbers', label: '📈 Law of Large Numbers', description: 'Run 1,000+ trials in Chance Lab & answer 5 theory questions correctly' },
];

export function checkBadges(state) {
  const existing = new Set(state.badges || []);
  const unlocked = [];

  const addIf = (id, cond) => {
    if (!existing.has(id) && cond) {
      unlocked.push(id);
    }
  };

  const pc = state.phaseComplete || {};
  const totalCorrect = (state.worldScores || []).reduce((s, v) => s + (v || 0), 0);

  addIf('chance_traveler', Boolean(pc.wonder && pc.story));
  addIf('lab_scientist', Boolean(state.simStationsComplete?.every(Boolean)));
  addIf('probability_champion', totalCorrect >= 80);
  addIf('perfect_odds', (state.worldScores || []).some((s) => s === 10));
  addIf('streak_star', (state.maxStreak || 0) >= 10);
  addIf('global_explorer', Boolean(pc.wonder && pc.story && pc.simulate && pc.play && pc.reflect));
  addIf('sharp_eye', Boolean(state.stationBPerfect));
  addIf('large_numbers', (state.maxLabTrials || 0) >= 1000 && (state.theoryQCorrect || 0) >= 5);

  return unlocked;
}

