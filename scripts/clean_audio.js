import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import audioMap from '../src/utils/audioMap.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AUDIO_DIR = path.resolve(__dirname, '..', 'public', 'assets', 'audio');

if (!fs.existsSync(AUDIO_DIR)) {
  console.log('No audio directory to clean.');
  process.exit(0);
}

const validFiles = new Set(Object.values(audioMap).map((p) => path.basename(p)));
let removed = 0;

for (const file of fs.readdirSync(AUDIO_DIR)) {
  if (file.endsWith('.mp3') && !validFiles.has(file)) {
    fs.unlinkSync(path.join(AUDIO_DIR, file));
    removed++;
  }
}

console.log(`Cleaned ${removed} orphaned audio file(s).`);

