export const WORLDS = [
  { id: 0, name: 'London Dice Dock', landmark: 'Big Ben & Tower Bridge', city: 'London', country: 'UK', flag: '🇬🇧', focus: 'One die, equally likely outcomes, P as a fraction', themeColor: '#00e5ff' },
  { id: 1, name: 'New York Marble Market', landmark: 'Grand Central Market', city: 'New York', country: 'USA', flag: '🇺🇸', focus: 'Coloured marbles, simplifying fractions, decimals & percents', themeColor: '#ffd54f' },
  { id: 2, name: 'Paris Spinner Café', landmark: 'Eiffel Tower', city: 'Paris', country: 'France', flag: '🇫🇷', focus: 'Spinners (equal sections & angles), 0–1 scale', themeColor: '#ff4081' },
  { id: 3, name: 'Tokyo Card Arcade', landmark: 'Shibuya Crossing', city: 'Tokyo', country: 'Japan', flag: '🇯🇵', focus: '52-card deck: suits, colours, face cards', themeColor: '#00e676' },
  { id: 4, name: 'Sydney Coin Harbour', landmark: 'Opera House', city: 'Sydney', country: 'Australia', flag: '🇦🇺', focus: 'Coin sample spaces: lists, tables, counting outcomes', themeColor: '#38bdf8' },
  { id: 5, name: 'Cairo Sample-Space Pyramid', landmark: 'Pyramids of Giza', city: 'Cairo', country: 'Egypt', flag: '🇪🇬', focus: 'Two dice: sums, fairness, grids', themeColor: '#f59e0b' },
  { id: 6, name: 'Rio Complement Carnival', landmark: 'Christ the Redeemer', city: 'Rio de Janeiro', country: 'Brazil', flag: '🇧🇷', focus: 'Complement rule, "not", "at least one"', themeColor: '#10b981' },
  { id: 7, name: 'Cape Town Tree-Diagram Safari', landmark: 'Table Mountain', city: 'Cape Town', country: 'South Africa', flag: '🇿🇦', focus: 'Independent events & draws without replacement', themeColor: '#a855f7' },
  { id: 8, name: 'Mumbai "Or" Express', landmark: 'Gateway of India', city: 'Mumbai', country: 'India', flag: '🇮🇳', focus: 'Mutually exclusive vs overlapping events, Venn', themeColor: '#fb7185' },
  { id: 9, name: 'Reykjavik Expected-Frequency Aurora', landmark: 'Harpa Concert Hall', city: 'Reykjavik', country: 'Iceland', flag: '🇮🇸', focus: 'Expected frequency, fairness, mixed multi-step', themeColor: '#2dd4bf' },
];

export const BLUEPRINTS = [
  { world: 0, pool: [{ type: 'T1', w: 5 }, { type: 'T2', w: 2 }, { type: 'T6', w: 3 }], levels: [1, 1, 1, 1, 1, 1, 1, 2, 2, 2] },
  { world: 1, pool: [{ type: 'T1', w: 5 }, { type: 'T3', w: 4 }, { type: 'T6', w: 1 }], levels: [1, 1, 1, 1, 1, 1, 1, 2, 2, 2] },
  { world: 2, pool: [{ type: 'T5', w: 6 }, { type: 'T2', w: 3 }, { type: 'T3', w: 1 }], levels: [1, 1, 1, 2, 2, 2, 2, 2, 2, 3] },
  { world: 3, pool: [{ type: 'T6', w: 6 }, { type: 'T3', w: 2 }, { type: 'T10', w: 2 }], levels: [1, 1, 1, 2, 2, 2, 2, 2, 2, 3] },
  { world: 4, pool: [{ type: 'T4', w: 5 }, { type: 'T6', w: 3 }, { type: 'T8', w: 2 }], levels: [1, 1, 1, 2, 2, 2, 2, 2, 2, 3] },
  { world: 5, pool: [{ type: 'T4', w: 2 }, { type: 'T6', w: 4 }, { type: 'T12', w: 3 }, { type: 'T7', w: 1 }], levels: [1, 2, 2, 2, 2, 2, 3, 3, 3, 3] },
  { world: 6, pool: [{ type: 'T7', w: 6 }, { type: 'T3', w: 1 }, { type: 'T12', w: 3 }], levels: [1, 2, 2, 2, 2, 2, 3, 3, 3, 3] },
  { world: 7, pool: [{ type: 'T8', w: 5 }, { type: 'T9', w: 4 }, { type: 'T4', w: 1 }], levels: [1, 2, 2, 2, 2, 2, 3, 3, 3, 3] },
  { world: 8, pool: [{ type: 'T10', w: 7 }, { type: 'T6', w: 2 }, { type: 'T12', w: 1 }], levels: [2, 2, 2, 2, 3, 3, 3, 3, 3, 3] },
  { world: 9, pool: [{ type: 'T11', w: 5 }, { type: 'T12', w: 2 }, { type: 'T9', w: 1 }, { type: 'T13', w: 1 }, { type: 'T8', w: 1 }], levels: [2, 2, 2, 2, 3, 3, 3, 3, 3, 3] },
];

