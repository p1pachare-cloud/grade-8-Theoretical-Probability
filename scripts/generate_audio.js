import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { toSpeech } from '../src/engine/speech.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const AUDIO_DIR = path.join(ROOT, 'public', 'assets', 'audio');
const MAP_FILE = path.join(ROOT, 'src', 'utils', 'audioMap.js');

const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2';
const MODEL_ID = 'eleven_multilingual_v2';

const VOICE_SETTINGS = {
  celebration: { stability: 0.12, similarity_boost: 0.45, style: 0.75, use_speaker_boost: true },
  encouragement: { stability: 0.16, similarity_boost: 0.5, style: 0.65, use_speaker_boost: true },
  question: { stability: 0.2, similarity_boost: 0.55, style: 0.55, use_speaker_boost: true },
  emphasis: { stability: 0.16, similarity_boost: 0.5, style: 0.6, use_speaker_boost: true },
  thinking: { stability: 0.24, similarity_boost: 0.6, style: 0.35, use_speaker_boost: true },
  statement: { stability: 0.2, similarity_boost: 0.55, style: 0.5, use_speaker_boost: true },
  instruction: { stability: 0.2, similarity_boost: 0.55, style: 0.5, use_speaker_boost: true },
};

export const PHRASES = [
  { text: toSpeech('Sarah in London rolls two fair dice.'), style: 'statement' },
  { text: toSpeech('Mike in New York bets that the total will be 7. Sarah bets that it will be 12. Who has the better chance?'), style: 'question' },
  { text: toSpeech("Let's discover why — with theoretical probability!"), style: 'statement' },
  { text: toSpeech('John, Mike, Sarah, Emma, Liam, Sofia, Noah, Aisha, Carlos, and Yuki form the Global Chance Explorers Club — friends from different countries who visit the World Game Fair online. Their mission: find out which game booths are fair, using math instead of luck.'), style: 'statement' },
  { text: toSpeech('Mike in New York finds a marble booth. The bag holds 5 red, 3 blue, and 2 green marbles. That is 10 marbles in all, and each one is equally likely to be picked. Mike wants red. Five out of ten, or one half, of the marbles are red. So the probability of red is one half.'), style: 'statement' },
  { text: toSpeech('Dotty draws a line from 0 to 1. Zero means impossible. One means certain. Every probability lives somewhere on this line. And with two dice there are 36 outcomes, six of them add up to 7. So the probability of a 7 is six out of thirty-six, or one sixth.'), style: 'statement' },
  { text: toSpeech('Yuki in Tokyo spins a prize wheel with 8 equal sections. Three are gold. The probability of gold is three eighths. The probability of not gold is five eighths, because the two add up to one.'), style: 'statement' },
  { text: toSpeech('Aisha in Cairo flips a coin and then spins a spinner with three equal colours. A tree diagram shows 6 outcomes. To get heads and red, she multiplies: one half times one third is one sixth.'), style: 'statement' },
  { text: toSpeech('Carlos says his lucky die rolls sixes too often. Sarah says: with a fair die we should expect one sixth of the rolls to be sixes. After 600 rolls, that is about 100. They roll it 600 times and get 103. Close to theory, not exactly equal. More trials get us closer. That is the power of probability!'), style: 'statement' },
  { text: toSpeech('Pick your prediction, then run the experiment. Watch the bars get closer to the chance line!'), style: 'instruction' },
  { text: toSpeech('Tap every outcome that matches the event. Then count the favourable outcomes and the total outcomes.'), style: 'instruction' },
  { text: toSpeech('Fill in the blank. Divide the favourable outcomes by the total outcomes.'), style: 'instruction' },
  { text: toSpeech('Amazing! You calculated the probability perfectly!'), style: 'celebration' },
  { text: toSpeech("Not quite! Let's count the outcomes again."), style: 'encouragement' },
  { text: toSpeech('Almost! Check the favourable outcomes and the total.'), style: 'encouragement' },
  { text: toSpeech('Here is how we solve this step by step!'), style: 'statement' },
  { text: toSpeech('What an adventure! Can you tell me one thing you learned about chance today?'), style: 'thinking' },
];

function slugify(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 48);
}

async function main() {
  const apiKey = process.env.VITE_ELEVENLABS_API_KEY;
  if (!apiKey) {
    console.error('Missing VITE_ELEVENLABS_API_KEY in environment.');
    process.exit(1);
  }
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  const map = {};

  for (let i = 0; i < PHRASES.length; i++) {
    const { text, style } = PHRASES[i];
    const file = `audio_${slugify(text)}_${i}.mp3`;
    const outPath = path.join(AUDIO_DIR, file);
    if (!fs.existsSync(outPath)) {
      const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
        method: 'POST',
        headers: { 'xi-api-key': apiKey, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
        body: JSON.stringify({
          text,
          model_id: MODEL_ID,
          voice_settings: VOICE_SETTINGS[style] || VOICE_SETTINGS.statement,
        }),
      });
      if (!res.ok) throw new Error(`ElevenLabs ${res.status} for: ${text}`);
      fs.writeFileSync(outPath, Buffer.from(await res.arrayBuffer()));
      await new Promise((r) => setTimeout(r, 500));
    }
    map[text] = `/assets/audio/${file}`;
  }

  fs.writeFileSync(
    MAP_FILE,
    `// Auto-generated by scripts/generate_audio.js\nexport const audioMap = ${JSON.stringify(map, null, 2)};\nexport default audioMap;\n`
  );
  console.log(`Generated ${Object.keys(map).length} audio entries.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

