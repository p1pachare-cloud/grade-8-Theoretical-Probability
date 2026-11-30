export const NAMES = [
  'John', 'Mike', 'Sarah', 'Emma', 'Liam', 'Sofia',
  'Noah', 'Aisha', 'Carlos', 'Yuki', 'Priya', 'Fatima',
  'Diego', 'Chloe', 'Ravi', 'Amara', 'Hans', 'Mei',
];

export const CITIES = [
  'London', 'New York', 'Paris', 'Tokyo', 'Sydney',
  'Cairo', 'Rio de Janeiro', 'Cape Town', 'Mumbai', 'Reykjavik',
];

export const COLOURS = ['red', 'blue', 'green', 'yellow', 'purple', 'orange'];

export const COLOUR_HEX = {
  red: '#ef5350',
  blue: '#3b82f6',
  green: '#22c55e',
  yellow: '#facc15',
  purple: '#a855f7',
  orange: '#fb923c',
  gold: '#ffd54f',
  silver: '#cbd5e1',
};

export const COLOUR_PATTERN = {
  red: '●',
  blue: '■',
  green: '▲',
  yellow: '★',
  purple: '◆',
  orange: '✦',
};

export const CONTAINERS = ['bag', 'jar', 'box', 'pouch'];

export const pickName = (rng) => rng.pick(NAMES);
export const pickCity = (rng) => rng.pick(CITIES);

export function listCounts(names, counts, itemWord = '') {
  const parts = names.map((name, i) => `${counts[i]} ${name}${itemWord ? ' ' + itemWord : ''}`);
  if (parts.length === 1) return parts[0];
  if (parts.length === 2) return `${parts[0]} and ${parts[1]}`;
  return `${parts.slice(0, -1).join(', ')}, and ${parts[parts.length - 1]}`;
}

