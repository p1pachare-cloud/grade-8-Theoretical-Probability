import { PHRASES } from './generate_audio.js';
import {
  wonderNarration,
  getStoryNarration,
  stationLearnNarration,
  correctNarration,
  incorrectNarration,
  reflectNarration,
} from '../src/utils/narration.js';

const phraseSet = new Set(PHRASES.map((p) => p.text));
const segments = [
  ...wonderNarration(),
  ...[0, 1, 2, 3, 4, 5].flatMap((i) => getStoryNarration(i)),
  ...[0, 1, 2].flatMap((i) => stationLearnNarration(i)),
  ...correctNarration(),
  ...incorrectNarration(1),
  ...incorrectNarration(2),
  ...incorrectNarration(3),
  ...reflectNarration(),
];

const missing = segments.filter((s) => !phraseSet.has(s.text));
if (missing.length > 0) {
  console.error('Parity check failed! Missing phrases in generate_audio.js:', missing);
  process.exit(1);
}
console.log(`Audio parity OK: all ${segments.length} fixed narration segments match PHRASES.`);

