# Technical Requirements Document (TRD)
## Theoretical Probability — Chance, Outcomes & Fair Games | Grade 8 Math
### Intellia | Global Grade 8 Mathematics Curriculum

---

## 1. Technical Overview

This document specifies the architecture, data models, question-generation engine, simulation engine, gamification logic, audio pipeline, deployment and quality standards for **"Global Chance Explorers — Theoretical Probability"**.

The module is a **React 18 + Vite + Tailwind CSS** single-page app. It is built **on the structure of the reference repository** `https://github.com/p1pachare-cloud/Grade5-Time-Intervals` (live: `https://grade5-time-intervals.vercel.app/`) and reuses its shell, tokens and conventions. Where this module differs, the difference is called out.

### 1.1 What is reused, adapted and new

| Area | Reference (Grade 5) | This module |
|---|---|---|
| App shell, `useReducer` store, `useLocalStorage` | `App.jsx`, `hooks/` | **Reuse**, extend state (§5) |
| `ProgressMap` (top bar), `BottomNavBar`, `IntroScreen`, `FloatingNumbersBackground` | exists | **Reuse**, change copy/icons; bottom-bar toggle becomes Fraction/Decimal/Percent |
| `WorldMap`, `StarRating`, `BadgePanel`, `FeedbackOverlay`, `HintOverlay`, `Mascot` | exists | **Reuse**; new mascot art "Dotty" |
| Phase components `Wonder/Story/Simulate/Play/Reflect` | exists | **Adapt** |
| Tailwind tokens, `index.css` (glass panels, `btn-journey`, shimmer) | exists | **Reuse unchanged** |
| `questionBank.js` (static 100 questions) | static data | **Replace** with a generator engine (§7) |
| `timeMath.js`, `ClockFace`, `TimelineBar`, `TimePad` | time domain | **Replace** with `probMath`, dice/spinner/bag/grid/tree components, `FractionPad` |
| `utils/audio.js` | pre-generated MP3 lookup only | **Extend** with on-demand narration path (§10) |
| Audio scripts (`generate_audio.js`, `clean_audio.js`, `audioMap.js`) | exists | **Reuse + extend** with a corpus pass |
| Simulation engine, convergence chart | — | **New** (§8) |

### 1.2 Reference behaviours that must NOT be copied

Found while reading the reference source; each causes a real defect in a randomised, replayable module.

1. **World score accumulates across replays.** `ANSWER_QUESTION` does `worldScores[w] = current + 1`, so replaying a world can push a score above 10 and distort stars. → Reset a world's score when a world run starts, and store per-question results (§5).
2. **Phase "complete" is set on entry.** `SET_PHASE` marks the destination phase complete the moment it is opened, so clicking all pills unlocks *Global Explorer*. → Mark completion only on explicit completion events.
3. **Question progress lives in component state.** `PlayPhase` keeps `qIndex` locally, so a refresh loses it — and with random questions a remount would regenerate different questions. → Persist seeds and progress; regenerate deterministically (§5, §7.7).
4. **No dynamic audio.** `audio.js` plays only text found in `audioMap` and otherwise logs a warning, although `audio_generation_pipeline.md` describes a dynamic fallback. → Implement it (§10).
5. **Whole reducer state is persisted**, including transient fields (`unlockedBadgeToast`). → Persist an allow-list.

---

## 2. Technology Stack

Versions match the reference `package.json`.

| Layer | Technology | Notes |
|---|---|---|
| UI | React 18.2 (JSX) | no router (phase state machine) |
| Build | Vite 5 + `@vitejs/plugin-react` | |
| Styling | Tailwind CSS 3.4 + PostCSS/Autoprefixer | tokens in §3 |
| Icons | `lucide-react` 0.344 | |
| Fonts | Fredoka, Nunito (Google Fonts) with system fallbacks | |
| State | `useReducer` + `useState` | single module, no external store |
| Persistence | `localStorage` (try/catch wrapped) | + IndexedDB for audio cache |
| Diagrams & charts | Inline SVG in React | **no chart library**; keeps bundle small |
| Randomness (questions) | Seeded PRNG (mulberry32) | reproducible |
| Randomness (simulations) | `Math.random()` | experiments should feel genuinely random |
| Exact arithmetic | `Frac` class (integer rationals) | no floating-point in answers |
| Audio | ElevenLabs (Alice) + HTML5 `Audio` | |
| Serverless | Vercel function `api/tts.js` | key stays server-side |
| Tests | Vitest (unit/property), Playwright (smoke + a11y, optional) | dev-only additions |
| Hosting | Vercel (same as reference) | |

**Added dependencies:** none at runtime. Dev: `vitest`. (Playwright/axe optional.)

---

## 3. Design Tokens (copied from the reference)

```js
// tailwind.config.js  (unchanged from reference)
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: { extend: {
    fontFamily: { nunito: ['Nunito','sans-serif'], fredoka: ['Fredoka','sans-serif'] },
    colors: { brand: { 50:'#f0fdfa',100:'#ccfbf1',400:'#2dd4bf',500:'#14b8a6',600:'#0d9488',900:'#134e4a' } },
    animation: { 'bounce-short':'bounce 0.5s ease-in-out 1', 'pulse-glow':'pulseGlow 2s infinite', 'float':'float 3s ease-in-out infinite' },
    keyframes: {
      pulseGlow: { '0%,100%': { boxShadow:'0 0 15px rgba(45,212,191,0.4)' }, '50%': { boxShadow:'0 0 30px rgba(45,212,191,0.8)' } },
      float: { '0%,100%': { transform:'translateY(0px)' }, '50%': { transform:'translateY(-6px)' } },
    },
  }},
  plugins: [],
}
```

| Token | Value |
|---|---|
| Body background | `#0c0e28` + radial gradients `rgba(30,35,90,.4)` / `rgba(15,17,45,.8)` |
| Card/pill | `#191c4d`, border `#2e337d`, hover `#232766` |
| Bar border | `#1e2259`, bar bg `#0c0e28/95` + `backdrop-blur-md` |
| Phase pill (active) | `bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 ring-2 ring-amber-300 font-fredoka` |
| Phase pill (done / idle) | `#191c4d` + amber-300 text / `#13153b` + slate-400 text |
| CTA | `.btn-journey` — `linear-gradient(135deg,#fbbf24,#f59e0b,#f97316)` |
| Confirm / station tab | `from-teal-500 to-cyan-500`, `text-slate-950`, `font-fredoka` |
| `.glass-panel` | `rgba(25,28,77,.85)` + `blur(16px)` + `1px rgba(255,255,255,.1)` |

`src/index.css` is copied verbatim from the reference (scrollbar, `.glass-panel`, `.glass-card`, `.glow-*`, `.btn-journey`, `shimmer`, `floatUp`, `sway`). Additions for this module:

```css
@media (prefers-reduced-motion: reduce) {
  .shimmer-effect::after, .floating-bg * { animation: none !important; }
}
@keyframes dieTumble { 0% { transform: rotate(0) scale(1); } 50% { transform: rotate(180deg) scale(1.15); } 100% { transform: rotate(360deg) scale(1); } }
@keyframes barGrow   { from { transform: scaleY(0); } to { transform: scaleY(1); } }
```

---

## 4. Project Structure

```
grade8-theoretical-probability/
├── api/
│   └── tts.js                          # ElevenLabs proxy (server-side key, CDN-cacheable GET)
├── public/
│   └── assets/
│       ├── audio/                      # pre-generated .mp3 (fixed scripts + corpus sentences)
│       └── images/story/panel1..6.png  # story illustrations (same slot as reference)
├── scripts/
│   ├── generate_audio.js               # fixed phrases + --corpus pass
│   ├── clean_audio.js
│   └── check_audio_parity.js           # CI: narrated strings vs audioMap
├── src/
│   ├── main.jsx
│   ├── App.jsx                         # reducer + shell (adapted)
│   ├── index.css
│   ├── components/
│   │   ├── ProgressMap.jsx             # top bar (reuse)
│   │   ├── BottomNavBar.jsx            # bottom bar (reuse; F/D/% toggle)
│   │   ├── IntroScreen.jsx
│   │   ├── gamification/               # BadgePanel, StarRating, WorldMap (reuse)
│   │   ├── phases/
│   │   │   ├── WonderPhase.jsx         # hook + two-dice mini-sim
│   │   │   ├── StoryPhase.jsx          # 6 panels
│   │   │   ├── SimulatePhase.jsx       # 3 station tabs
│   │   │   ├── PlayPhase.jsx           # map view ↔ quiz view
│   │   │   └── ReflectPhase.jsx        # cheat sheet + exit quiz + summary
│   │   ├── simulations/
│   │   │   ├── ChanceLabStation.jsx        # Station A
│   │   │   ├── SampleSpaceStation.jsx      # Station B (grid / tree / Venn modes)
│   │   │   └── EquationBuilderStation.jsx  # Station C
│   │   ├── quiz/
│   │   │   ├── QuestionRenderer.jsx    # dispatch on answerMode + visual.kind
│   │   │   ├── McqOptions.jsx
│   │   │   ├── FractionPadAnswer.jsx
│   │   │   ├── TapCellsAnswer.jsx
│   │   │   ├── TrueFalseAnswer.jsx
│   │   │   └── HintOverlay.jsx
│   │   └── shared/
│   │       ├── Mascot.jsx              # "Dotty"
│   │       ├── FeedbackOverlay.jsx
│   │       ├── FloatingNumbersBackground.jsx   # dice, ½, %, coins
│   │       ├── FractionPad.jsx
│   │       ├── ProbabilityLine.jsx     # 0→1 number line
│   │       ├── FrequencyChart.jsx      # live bars + theory line + gap meter
│   │       ├── SampleSpaceGrid.jsx
│   │       ├── TreeDiagram.jsx
│   │       ├── VennDiagram.jsx
│   │       └── randomizers/            # Die, Coin, Spinner, MarbleBag, CardDeck (SVG)
│   ├── engine/
│   │   ├── rng.js                      # mulberry32 + helpers
│   │   ├── fraction.js                 # Frac, complement, formatProb, parseProb
│   │   ├── combinatorics.js            # enumerate sample spaces, probByEnumeration
│   │   ├── distractors.js              # buildOptions()
│   │   ├── blueprints.js               # 10 world blueprints
│   │   ├── generateWorld.js            # world generator + dedup
│   │   ├── contexts.js                 # names, cities, objects
│   │   ├── speech.js                   # toSpeech()
│   │   └── templates/                  # t01_single.js … t13_unknown.js
│   ├── sim/
│   │   ├── randomizers.js              # Randomizer factories (die, spinner, bag…)
│   │   ├── runTrials.js
│   │   └── metrics.js                  # tvd(), relFreq()
│   ├── hooks/ useAudio.js, useLocalStorage.js
│   └── utils/
│       ├── audio.js, audioMap.js (auto-generated), narration.js
│       ├── scoring.js, badgeEngine.js
├── tests/                              # vitest
├── index.html  package.json  vite.config.js  tailwind.config.js  postcss.config.js
└── .env.local                          # VITE_ELEVENLABS_API_KEY (offline script only)
```

---

## 5. Application State

### 5.1 Shape (extends the reference `initialState`)

```js
const initialState = {
  // navigation (as reference)
  phase: 'intro',                    // 'intro'|'wonder'|'story'|'simulate'|'play'|'reflect'
  phaseComplete: { intro:true, wonder:false, story:false, simulate:false, play:false, reflect:false },

  // simulation
  simStationsComplete: [false,false,false],
  stationBPerfect: false,            // Sharp Eye
  maxLabTrials: 0,                   // Law of Large Numbers badge (needs >= 1000)

  // practice — NEW: seeds + per-world progress instead of questions
  sessionSeed: newSeed(),            // string, regenerated on "new session"
  worldRun: Array(10).fill(0),       // replay counter → part of the world seed
  worldProgress: Array(10).fill(null), // { qIndex, results:[{correct, attempts}], done:boolean } | null
  worldScores: Array(10).fill(null), // = results.filter(correct).length ; reset at run start
  currentWorld: 0,

  // gamification (as reference)
  xp: 0, totalStars: 0, streak: 0, maxStreak: 0, badges: [],
  theoryQCorrect: 0,                 // T11 + theory-vs-experiment correct answers (Law of Large Numbers badge)

  // settings
  audioEnabled: true,
  probFormat: 'fraction',            // 'fraction' | 'decimal' | 'percent'  (replaces clockFormat)
};
```

Not persisted: `unlockedBadgeToast`, anything transient. `seenSignatures` (last 200) is kept under a **separate** localStorage key so it can be cleared independently and does not bloat the main state.

### 5.2 Actions

`SET_PHASE` (navigation only) · `COMPLETE_PHASE` (explicit) · `UPDATE_SIM_STATIONS` · `SET_STATION_B_PERFECT` · `LAB_TRIALS_RUN {n}` · `START_WORLD {world}` (increments `worldRun`, resets `worldProgress` and `worldScores[world]`) · `ANSWER_QUESTION {question, isCorrect, attempt}` · `FINISH_WORLD` · `NEW_SESSION` · `TOGGLE_AUDIO` · `SET_PROB_FORMAT` · `CLEAR_BADGE_TOAST` · `LOAD_SAVED_STATE`.

### 5.3 Why persisted seeds, not questions
A world's questions are a pure function of `(sessionSeed, world, worldRun)`. On refresh the app regenerates the *same* 10 questions and resumes at `qIndex`. This keeps storage tiny, makes bug reports reproducible, and prevents the "remount re-rolls my question" bug.

---

## 6. Probability Math Engine

All answers are computed with **exact integer fractions** — never floats — so equivalence checks (`2/4` = `1/2` = `0.5` = `50%`) are exact.

> **Which code in this document was actually run:** `rng`, `Frac`, `formatProb`, `parseProb`, `buildOptions`, the two-dice / coin×spinner / no-replacement templates (core maths and options), `generateWorld`, `toSpeech` and `tvd` were executed in a Node test harness (results are quoted where they appear). Stems, hints, UI components, the proxy and the audio resolver are **specifications, not yet executed**; helpers such as `pickName`, `listCounts`, `b64url` and `fetchWithTimeout` are assumed to exist.

### 6.1 `engine/rng.js`

```js
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function makeRng(seed) {
  const next = mulberry32(seed);
  const int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));      // inclusive
  const pick = (arr) => arr[Math.floor(next() * arr.length)];
  const shuffle = (arr) => { const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a; };
  const sample = (arr, n) => shuffle(arr).slice(0, n);
  return { next, int, pick, shuffle, sample };
}
export function hash32(str) {             // FNV-1a → per-question seeds
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}
```

### 6.2 `engine/fraction.js`

```js
const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
export class Frac {
  constructor(n, d = 1) {
    if (!Number.isInteger(n) || !Number.isInteger(d) || d === 0) throw new Error('bad fraction');
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d) || 1;
    this.n = n / g; this.d = d / g;                       // always stored in lowest terms
  }
  add(o) { return new Frac(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { return new Frac(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { return new Frac(this.n * o.n, this.d * o.d); }
  eq(o)  { return this.n === o.n && this.d === o.d; }
  get value() { return this.n / this.d; }                 // display / charts only
  key()  { return `${this.n}/${this.d}`; }
  toString() { return this.d === 1 ? `${this.n}` : `${this.n}/${this.d}`; }
}
export const complement = (p) => new Frac(1, 1).sub(p);
```

**`formatProb(p, mode)`** powers the bottom-bar toggle. Fraction mode is always exact. Decimal/percent are shown exactly when they terminate within 3 d.p. (decimal) or 1 d.p. (percent); otherwise they are prefixed `≈` so students never see `0.333` presented as exactly 1/3. Verified: `1/4 → 0.25 / 25%`, `3/8 → 37.5%`, `1/3 → ≈ 0.333 / ≈ 33.3%`.

```js
export function formatProb(p, mode = 'fraction') {
  if (mode === 'fraction') return p.toString();
  const scale = mode === 'percent' ? 100 : 1;
  const x = p.value * scale;
  const exact = Math.abs(x * 1000 - Math.round(x * 1000)) < 1e-9;
  const dp = mode === 'percent' ? 1 : 3;
  const rounded = Math.round(x * 10 ** dp) / 10 ** dp;
  const s = mode === 'percent' ? `${rounded}%` : `${rounded}`;
  return exact && Math.abs(x - rounded) < 1e-9 ? s : `≈ ${s}`;
}
```

**`parseProb(raw)`** converts student input to an exact `Frac`. Accepts `3/8`, `6/16`, `0.375`, `.375`, `37.5%`, spaces; rejects `3/0`, negatives, words, `0.37` for `3/8`. A decimal like `0.33` is **not** accepted for `1/3` unless the question states a rounding rule (§7.6).

```js
export function parseProb(raw) {
  const s = String(raw).trim().replace(/\s+/g, '');
  let m;
  if ((m = s.match(/^(\d{1,6})\/(\d{1,6})$/))) return +m[2] === 0 ? null : new Frac(+m[1], +m[2]);
  if ((m = s.match(/^(\d*\.?\d+)(%?)$/)) && m[1].replace('.', '').length <= 9) {
    const [i, f = ''] = m[1].split('.');
    const scale = 10 ** f.length;
    let fr = new Frac(parseInt(i || '0', 10) * scale + (f ? parseInt(f, 10) : 0), scale);
    if (m[2] === '%') fr = fr.mul(new Frac(1, 100));
    return fr;
  }
  return null;
}
export const isCorrectAnswer = (raw, correct) => { const p = parseProb(raw); return !!p && p.eq(correct); };
```

### 6.3 `engine/combinatorics.js` — the verification oracle
Every template's closed-form answer is re-derived by enumerating the sample space and counting. The same helpers feed the Station B grid/tree components, so **what students see is what was verified**.

```js
export const sampleSpace2Dice = () => { const o = [];
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) o.push([a, b]); return o; };
export const probByEnumeration = (space, pred) => new Frac(space.filter(pred).length, space.length);
```
Other enumerators: `coinFlips(n)`, `coinThenSpinner(k)`, `orderedDrawsWithoutReplacement(bag, 2)`, `deck52()`, `numbers(1..N)`.

---

## 7. Question Generation Engine

### 7.1 Question schema

```ts
interface Question {
  id: string;                   // `${world}-${index}`
  seed: number;                 // reproduces this exact question
  sig: string;                  // dedup signature: `${type}|${JSON(params)}`
  type: 'T1'|'T2'|...|'T13';
  world: number;                // 0–9
  index: number;                // 0–9 within world
  difficulty: 1|2|3;
  params: unknown;              // template parameters (used for sig + replay)
  stem: string;                 // on-screen question text (what is narrated, §10)
  speech: string;               // toSpeech(stem)  — derived, never hand-written
  visual: { kind: 'bag'|'spinner'|'dice'|'coins'|'cards'|'grid'|'tree'|'venn'|'line'|'none', data: any };
  answerMode: 'mcq'|'fraction'|'number'|'tapCells'|'trueFalse';
  options?: { id: string, label: string, value: Frac|number|boolean }[];   // mcq / trueFalse
  correct: Frac | number | boolean | number[];     // number[] = cell indexes for tapCells
  rounding?: { dp: number };    // present only when the stem asks for rounding
  hints: [string, string];
  explanation: string;
  misconceptionByOption?: Record<string, string>;  // optionId → kind message (§7.4)
  tags: string[];               // ['complement','compound',…] for badges/analytics
}
```

### 7.2 Template contract

```js
// templates/tXX_*.js
export function t01_single(rng, { level, world }) { ... return Question-minus-envelope; }
```
A template: (1) draws parameters inside the level's ranges, (2) builds stem/visual/options from `contexts.js`, (3) computes `correct` as a `Frac` in closed form, (4) returns `params` for dedup. The envelope fields (`seed, sig, world, index, id`) are added by `generateWorld`.

### 7.3 Template catalogue (parameter ranges)

| Type | Parameters (easy → hard) | Closed form | Oracle in tests |
|---|---|---|---|
| T1 single event | 2–4 categories, 1–9 items each, total ≥ 4 | `fav / total` | count in expanded bag |
| T2 scale / words | pick a probability or a word; options are values/words | rank on [0,1] | n/a (rule check) |
| T3 convert | fraction with denominators 2,4,5,8,10,20,25,50 (exact decimals) | `n/d` ↔ `%` | `parseProb` round-trip |
| T4 count outcomes | n coins 1–5; die+coin; 2 dice | `2ⁿ`, `6·2`, `36` | enumerate length |
| T5 spinner | equal sections 3–12; or sector angle (multiples of 5°–15°) | `k/n` or `θ/360` | sum of sectors = 360 |
| T6 multi-favourable | die: even/prime/>k; deck: red face card, heart, ace/king… | `fav/total` | enumerate deck/die |
| T7 complement | given P; or `n` flips "at least one head" (n 2–5) | `1−P`; `1−(1/2)ⁿ` | enumerate flips |
| T8 independent | coin × spinner(k≥3); die × coin; two spinners | `P(A)·P(B)` | enumerate product space |
| T9 no replacement | a,b ∈ 2–7 | `a/(a+b) · (a−1)/(a+b−1)` | enumerate ordered pairs |
| T10 "or" | 1–N multiples of a or b (overlap or not); two-way table | inclusion–exclusion | enumerate 1..N |
| T11 expected | `P` (nice) × n ∈ {60,120,300,600…} chosen so `P×n` is an integer | `P·n` | direct |
| T12 fairness | two events on 2 dice; compare `ways/36` | compare `Frac`s | enumerate |
| T13 unknown | `P=a/b`, k favourable with `b | k·…` integer total | `k·b/a` | substitute back |

**Guard rails baked into every template**
- Probabilities strictly between 0 and 1 unless the question is *about* impossible/certain
- Integer counts only; totals ≤ 60 (easy) / ≤ 52 (cards) / ≤ 36 (two-stage grids)
- T11: choose `n` so the expected value is an integer; if the template would give a non-integer, it picks another `n`
- T13: choose numbers so the total is a whole number
- Context sanity: marbles ≥ 1 per named colour; draws without replacement need ≥ 2 items

### 7.4 Distractors from misconceptions (`engine/distractors.js`)
`buildOptions(rng, correct, candidates)` takes an **ordered list of misconception candidates**, drops invalid (outside [0,1]) and duplicate values, keeps the first three, and tops up with near-miss neighbours if candidates collide. Result is always **4 distinct options including the correct one**, shuffled.

```js
export function buildOptions(rng, correct, candidates) {
  const seen = new Set([correct.key()]);
  const picked = [];
  for (const c of candidates) {
    if (!c || c.value < 0 || c.value > 1 || seen.has(c.key())) continue;
    seen.add(c.key()); picked.push(c);
    if (picked.length === 3) break;
  }
  let guard = 0;
  while (picked.length < 3 && guard++ < 50) {           // near-miss top-up
    const n = Math.min(correct.d, Math.max(0, correct.n + rng.pick([-2, -1, 1, 2])));
    const f = new Frac(n, correct.d);
    if (!seen.has(f.key())) { seen.add(f.key()); picked.push(f); }
  }
  return rng.shuffle([correct, ...picked]);
}
```

Each candidate carries a message, so a wrong pick produces the insight line from PRD §8.3:

| Template | Candidate | Message |
|---|---|---|
| T1 marbles | `fav / (total − fav)` | "That compares red to the *other* colours (odds). Probability compares red to **all** the marbles." |
| T1 | `(total − fav)/total` | "That's the chance of *not* red." |
| T1 | `1 / colours` | "Colours aren't equally likely here — count the marbles." |
| T8 | `P(A)+P(B)` | "We need *both* to happen, so multiply." |
| T9 | with-replacement product | "The bag has one fewer marble on the second draw." |
| T10 | `P(A)+P(B)` when overlapping | "Numbers in both lists were counted twice." |
| T11 | `P` instead of `P·n` | "That's the chance of one trial. Multiply by the number of trials." |

### 7.5 Worked template — marbles (T1)
*(The probability core and options below were tested; the stem/hint text is illustrative.)*

```js
export function t01_marbles(rng, { level }) {
  const COLOURS = ['red','blue','green','yellow','purple','orange'];
  const range = [[2,3,1,6],[2,3,1,9],[3,4,1,9]][level - 1];       // [minColours,maxColours,minCount,maxCount]
  const k = rng.int(range[0], range[1]);
  const names = rng.sample(COLOURS, k);
  let counts;
  do { counts = names.map(() => rng.int(range[2], range[3])); }
  while (counts.reduce((a, b) => a + b, 0) < 4);
  const total = counts.reduce((a, b) => a + b, 0);
  const ti = rng.int(0, k - 1), fav = counts[ti], target = names[ti];
  const correct = new Frac(fav, total), others = total - fav;
  const options = buildOptions(rng, correct, [
    new Frac(fav, others || 1), new Frac(others, total), new Frac(1, k), new Frac(fav, total + 1),
  ]);
  const who = pickName(rng), what = rng.pick(['bag', 'jar', 'box']);
  return {
    params: [names, counts, target],
    stem: `${who} has a ${what} with ${listCounts(names, counts)} marbles. One marble is picked at random. What is P(${target})?`,
    visual: { kind: 'bag', data: { names, counts } },
    answerMode: level === 1 ? 'mcq' : 'fraction',
    correct, options,
    hints: [`Count the ${target} marbles, then count all the marbles.`, `${fav} ${target} out of ${total} marbles in total.`],
    explanation: `There are ${fav} ${target} marbles out of ${total}, so P(${target}) = ${fav}/${total}${correct.d !== total ? ` = ${correct}` : ''}.`,
    tags: ['single', 'fraction'],
  };
}
```
*Test result:* 5,000 seeds → always 4 distinct options, correct option always present, total ≥ 4, `0 < P < 1`.

### 7.6 Answer checking
- **mcq / trueFalse:** compare option id.
- **fraction / number:** `isCorrectAnswer(input, correct)` — exact rational equality; equivalent forms all pass. If the input equals the answer but is not in lowest terms (`6/16`), accept it, award full XP and show Dotty's "Can you simplify it?" nudge.
- **rounded questions:** if `question.rounding` is present, compare `Math.round(student·10^dp)` with `Math.round(correct.value·10^dp)`; the stem always states the rounding.
- **tapCells:** set equality on selected cell indexes.

### 7.7 World generator (`engine/generateWorld.js`)

A world is `generateWorld({ world, sessionSeed, runIndex, blueprint, templates, avoid })`. Each question gets its own seed: a `hash32` of the string "sessionSeed : world : question index : attempt" (the code below shows the exact form). If the signature was already used in this session (or is in the avoid-set of recent signatures), it **re-rolls with `attempt+1`**, up to 40 tries, then accepts the duplicate rather than loop forever.

```js
export function generateWorld({ world, sessionSeed, blueprint, templates, avoid = new Set() }) {
  const out = [], used = new Set(avoid);
  for (let i = 0; i < 10; i++) {
    let attempt = 0, q;
    while (true) {
      const seed = hash32(`${sessionSeed}:${world}:${i}:${attempt}`);
      const rng = makeRng(seed);
      const type = pickWeighted(rng, blueprint.pool);
      q = templates[type](rng, { level: blueprint.levels[i], world });
      q.type = type; q.seed = seed; q.world = world; q.index = i;
      const sig = signature(type, q.params);
      attempt++;
      if (!used.has(sig) || attempt >= 40) { q.sig = sig; used.add(sig); break; }
    }
    out.push(q);
  }
  return out;
}
```
*Measured on the prototype templates (marbles, two-dice, coin+spinner, no-replacement):* 100,000 generated questions across 1,000 simulated sessions → **0 in-session duplicates**, deterministic for a given seed, different across sessions. (A marble-only run does collide ~1 in 100 without the re-roll, which is why the loop exists.)

`runIndex` is included in the world seed by folding it into `sessionSeed` (`${sessionSeed}#${worldRun[w]}`), so **Replay World** produces a fresh set.

### 7.8 World blueprints (`engine/blueprints.js`)

```js
export const BLUEPRINTS = [
  { world: 0, pool: [{type:'T1',w:5},{type:'T2',w:2},{type:'T6',w:3}],                      levels: [1,1,1,1,1,1,1,2,2,2] },
  { world: 1, pool: [{type:'T1',w:5},{type:'T3',w:4},{type:'T6',w:1}],                      levels: [1,1,1,1,1,1,1,2,2,2] },
  { world: 2, pool: [{type:'T5',w:6},{type:'T2',w:3},{type:'T3',w:1}],                      levels: [1,1,1,2,2,2,2,2,2,3] },
  { world: 3, pool: [{type:'T6',w:6},{type:'T3',w:2},{type:'T10',w:2}],                     levels: [1,1,1,2,2,2,2,2,2,3] },
  { world: 4, pool: [{type:'T4',w:5},{type:'T6',w:3},{type:'T8',w:2}],                      levels: [1,1,1,2,2,2,2,2,2,3] },
  { world: 5, pool: [{type:'T4',w:2},{type:'T6',w:4},{type:'T12',w:3},{type:'T7',w:1}],     levels: [1,2,2,2,2,2,3,3,3,3] },
  { world: 6, pool: [{type:'T7',w:6},{type:'T3',w:1},{type:'T12',w:3}],                     levels: [1,2,2,2,2,2,3,3,3,3] },
  { world: 7, pool: [{type:'T8',w:5},{type:'T9',w:4},{type:'T4',w:1}],                      levels: [1,2,2,2,2,2,3,3,3,3] },
  { world: 8, pool: [{type:'T10',w:7},{type:'T6',w:2},{type:'T12',w:1}],                    levels: [2,2,2,2,3,3,3,3,3,3] },
  { world: 9, pool: [{type:'T11',w:5},{type:'T12',w:2},{type:'T9',w:1},{type:'T13',w:1},{type:'T8',w:1}], levels: [2,2,2,2,3,3,3,3,3,3] },
];
```
Levels realise the PRD §7.6 mix (worlds 1–2: 7 easy / 3 medium, … worlds 9–10: 4 medium / 6 hard). A unit test asserts each blueprint's level histogram.

`levels` are sorted ascending so difficulty rises within a world.

### 7.9 Dedup memory across sessions
`seenSignatures` (last 200) is read at world start and passed as `avoid`. After each world, new signatures are appended and trimmed. Failure to read/write storage must not break generation.

---

## 8. Simulation Engine

### 8.1 Randomizer interface (`sim/randomizers.js`)

```js
// outcomes carry exact weights so the theoretical line is exact
{ id: 'die6', label: 'Fair die',
  outcomes: [{ id:'1', label:'1', p: Frac(1,6) }, … ],
  draw: () => outcomeIndex,                 // uses Math.random against cumulative weights
  describe: 'A fair six-sided die' }
```
Factories: `die(n)`, `dicePair()` (sum outcomes 2–12 with exact `ways/36`), `coin()`, `spinnerEqual(k)`, `spinnerAngles([θ…])` (weights `θ/360`), `marbleBag(counts)`, `deck52()`. The theory line is read from the weights, never recomputed from trials.

### 8.2 Running trials and metrics (`sim/runTrials.js`, `sim/metrics.js`)
- `runTrials(randomizer, n, counts)` is a tight loop; ×1000 takes well under a frame.
- Rendering is batched: animate trials ≤ 10 (dice tumble / spinner turn); for larger batches update counts once, then animate bars (`barGrow`, 400 ms; instant under reduced motion).
- **Gap meter** = total variation distance `½ Σ |relFreq_i − p_i|`. Prototype result for a fair die over 300 seeds: mean gap **0.203 at n=20** vs **0.028 at n=1000**, and the 1,000-trial run was never worse than the 20-trial run.
- Even so, random runs *can* occasionally go against the trend, so the "Name it" step never asserts something the student's data contradicts. If the 1,000-trial gap is not smaller than the earlier one, Dotty says "Unusual! Chance is wild in the short run — let's run again", and the question is asked after a re-run.

```js
export const tvd = (counts, n, probs) =>
  0.5 * probs.reduce((s, p, i) => s + Math.abs(counts[i] / n - p), 0);
```

### 8.3 Station A — Chance Lab (`ChanceLabStation.jsx`)
State: `{ round, randomizer, prediction[], counts[], n, theoryVisible, history[{n,gap}] }`.
1. Round setup picks a randomizer from the round's allowed set using a station-level seeded RNG (rounds shuffle on each visit).
2. **Predict** → student sets bars (sliders with step 1/100, must sum to ~1, or "Skip" for hidden-bag round).
3. **Run** buttons ×1/×10/×100/×1000. Every run appends `{n, gap}` to `history`; `LAB_TRIALS_RUN` dispatch updates `maxLabTrials`.
4. **Reveal** theory line + gap meter. Round 3 (hidden bag) reveals the bag after the student submits estimated counts.
5. **Name it** question (MCQ) built from the student's own `history` (e.g. "Your gap was 0.21 after 20 trials and 0.03 after 1,000. What does that suggest?").
6. Round 4 (fairness game) asks the student to decide fair/unfair with justification options after running 200 games.

### 8.4 Station B — Sample Space Builder (`SampleSpaceStation.jsx`)
Three modes, three rounds (shuffled per visit):
- **Grid:** `SampleSpaceGrid` receives `{ rows, cols, labels, event }` where `event` is a predicate (sum is prime / doubles / at least one 6 …). Student toggles cells; check compares to `space.filter(event)` indexes. Live counter = `Frac(selected, total)`.
- **Tree:** `TreeDiagram` receives a branching spec; student taps a path, branch probabilities multiply visibly (`Frac.mul`), then enters `P(path)` with `FractionPad`.
- **Venn:** numbers 1–20 as draggable tiles (tap-tap fallback) into regions for "multiple of a" / "multiple of b"; the overlap region is highlighted, and `P(A or B) = P(A) + P(B) − P(A and B)` is shown **after** the student places all tiles. Dotty frames it as "why can't we just add?" — the full formula is kept to the T10 questions.
- *Sharp Eye* badge condition: a round finished with zero wrong selections.

### 8.5 Station C — Equation Builder (`EquationBuilderStation.jsx`)
Round variants are chosen at random from: `findFavourable`, `complement`, `expectedFrequency`, `placeOnScale`. Uses `FractionPad`, `ProbabilityLine`, and a "Show me the diagram" hint that mounts the matching Station B component. `placeOnScale` deals 5 random events (with exact probabilities) onto the 0–1 line; tolerance is band-based (e.g. "unlikely" = (0, 0.25)), not pixel-exact.

### 8.6 Wonder mini-simulation
`WonderPhase` embeds a compact two-dice roller (20 trials). It must be **seed-free** (really random) and must never block progress; a "Skip" is always visible. The counts are shown as a tiny histogram so 7 is *usually* tallest; the copy says "Did 7 show up a lot? Let's find out why" rather than guaranteeing it.

---

## 9. Gamification Implementation

Unchanged from the reference where possible.

```js
// utils/scoring.js (reference logic, kept)
export function calcXP(attempts, hintsUsed, currentStreak) {
  let base = 10; if (attempts === 2) base = 7; if (attempts >= 3) base = 5;
  if (hintsUsed > 0 && base > 5) base = Math.max(5, base - hintsUsed * 2);
  return base + (currentStreak >= 5 ? 5 : 0);
}
export const calcWorldStars = (s) => (s >= 9 ? 3 : s >= 7 ? 2 : s >= 6 ? 1 : 0);
export const calcTotalStars = (scores) => scores.reduce((a, s) => a + (s == null ? 0 : calcWorldStars(s)), 0);
```
World unlock: `idx === 0 || (worldScores[idx-1] != null && worldScores[idx-1] >= 6)`.

**Fix to the reference reducer (§1.2 #1):** `START_WORLD` sets `worldScores[w] = 0` and `worldProgress[w] = { qIndex:0, results:[], done:false }`; `ANSWER_QUESTION` appends a result and recomputes the score from `results`, so a score can never exceed 10.

**Badges (`utils/badgeEngine.js`)**

| id | Label | Condition |
|---|---|---|
| `chance_traveler` | 🎲 Chance Traveler | `phaseComplete.wonder && phaseComplete.story` (set by explicit completion) |
| `lab_scientist` | 🧪 Lab Scientist | `simStationsComplete.every(Boolean)` |
| `probability_champion` | 🥇 Probability Champion | sum of `worldScores` ≥ 80 |
| `perfect_odds` | 💎 Perfect Odds | any world score = 10 |
| `streak_star` | 🔥 Streak Star | `maxStreak ≥ 10` |
| `global_explorer` | 🌍 Global Explorer | all six `phaseComplete` true |
| `sharp_eye` | 🎯 Sharp Eye | `stationBPerfect` |
| `large_numbers` | 📈 Law of Large Numbers | `maxLabTrials ≥ 1000 && theoryQCorrect ≥ 5` |

**Bottom bar:** `XP`, `Streak`, `{totalStars} / 30 Stars`, `Badges: n/8`, and the F/D/% toggle (`SET_PROB_FORMAT`, cycles `fraction → decimal → percent`).

---

## 10. Audio Pipeline (matches `audio_generation_pipeline.md`, extended for random questions)

### 10.1 Configuration (unchanged)
- Voice **Alice**, ID `Xb7hH8MSUJpSbSDYk0k2`, model `eleven_multilingual_v2`
- API key: `VITE_ELEVENLABS_API_KEY` in `.env.local` **for the offline script only**
- Per-style settings table exactly as in the pipeline file (`celebration` 0.12/0.45/0.75, `encouragement` 0.16/0.50/0.65, `question` 0.20/0.55/0.55, `emphasis` 0.16/0.50/0.60, `thinking` 0.24/0.60/0.35, `statement`/`instruction` 0.20/0.55/0.50; speaker boost on)
- Content policy: paragraphs and questions only — never titles, headings, world names, station names or answer options
- Rate limit 500 ms between API calls in the script

### 10.2 Three tiers of audio

| Tier | What | How | Latency |
|---|---|---|---|
| 1. Fixed scripts | Wonder, 6 story panels, station instructions, feedback lines, badge lines, Reflect | `generate_audio.js` `phrases` array → static MP3 + `audioMap.js` | 0 ms |
| 2. Corpus sentences | The recurring sentences of generated questions | `generate_audio.js --corpus`: each template exports `narrationSentences()` which enumerates its sentence variants over small parameter ranges; MP3s generated up to a character budget | 0 ms |
| 3. On-demand | Anything else (rare parameter combinations) | browser → `/api/tts` → ElevenLabs; cached | ~1–2 s first time |

### 10.3 Question narration = sentences
`narrate()` receives `splitSentences(question.speech)` as separate segments. The same sentence reused by many questions hits the cache. The **first** sentence of the **next** question is prefetched while the student answers the current one.

### 10.4 Spoken form — `engine/speech.js` (`toSpeech`)
`question.speech = toSpeech(question.stem)` — a deterministic function, so narrated text always tracks on-screen text. Verified behaviours:

| On screen | Spoken |
|---|---|
| `What is P(red)?` | What is the probability of red? |
| `The chance of gold is 3/8.` | The chance of gold is three eighths. |
| `It is 1/2.` | It is one half. |
| `Chance is 7/36.` | Chance is seven out of thirty-six. |
| `P(win) = 35%.` | The probability of win equals thirty-five percent. |
| `Roll a die 300 times.` | Roll a die three hundred times. |
| `The blue sector is 72°.` | The blue sector is seventy-two degrees. |
| `P = 0.35` | The probability equals zero point three five. |

Denominators 2–12 are read as ordinals ("eighths"); larger ones as "n out of d". `×` → "times", `÷` → "divided by", `−` → "minus".

```js
const ONES = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const TENS = ['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
export function numToWords(n) {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '');
  if (n < 1000) return ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + numToWords(n % 100) : '');
  if (n < 10000) return numToWords(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? ' ' + numToWords(n % 1000) : '');
  return String(n);
}
const DEN = { 2:['half','halves'],3:['third','thirds'],4:['quarter','quarters'],5:['fifth','fifths'],6:['sixth','sixths'],7:['seventh','sevenths'],8:['eighth','eighths'],9:['ninth','ninths'],10:['tenth','tenths'],12:['twelfth','twelfths'] };
const fracWords = (n, d) => (DEN[d] ? `${numToWords(n)} ${DEN[d][n === 1 ? 0 : 1]}` : `${numToWords(n)} out of ${numToWords(d)}`);
export function toSpeech(text) {
  return text
    .replace(/P\(([^)]+)\)/g, 'the probability of $1')
    .replace(/\bP\b/g, 'the probability')
    .replace(/(\d+)\s*\/\s*(\d+)/g, (_, a, b) => fracWords(+a, +b))
    .replace(/(\d+)\.(\d+)/g, (_, i, f) => `${numToWords(+i)} point ${[...f].map(c => ONES[+c]).join(' ')}`)
    .replace(/(\d+)\s*%/g, (_, n) => `${numToWords(+n)} percent`)
    .replace(/(\d+)\s*°/g, (_, n) => `${numToWords(+n)} degrees`)
    .replace(/=/g, ' equals ').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/[−–]/g, ' minus ')
    .replace(/\b(\d{1,4})\b/g, (_, n) => numToWords(+n))
    .replace(/\s+/g, ' ').replace(/\s+([.,?!])/g, '$1').trim()
    .replace(/^./, (c) => c.toUpperCase());
}
```
**Parity rule (adapted):** every narrated string must equal `toSpeech(onScreenString)`. `scripts/check_audio_parity.js` fails CI if any fixed phrase in `narration.js` is missing from `audioMap` or differs from its UI source after `toSpeech`.

### 10.5 `audio.js` — resolution order (extends the reference)

```js
async function resolveAudioUrl(text, style, signal) {
  const key = text.trim();
  if (audioMap[key]) return audioMap[key];                                  // 1. static (exact)
  const k = Object.keys(audioMap).find(x => x.trim().toLowerCase() === key.toLowerCase());
  if (k) return audioMap[k];                                                // 2. static (normalised) – as reference
  const hash = hash32(`${style}::${key}`).toString(36);
  if (memCache.has(hash)) return memCache.get(hash);                        // 3. memory
  const idb = await idbGet(hash); if (idb) return memCache.set(hash, URL.createObjectURL(idb)).get(hash); // 4. IndexedDB
  const res = await fetchWithTimeout(`/api/tts?s=${style}&h=${hash}&t=${b64url(key)}`, { signal }, 8000);  // 5. proxy
  if (!res.ok) return null;
  const blob = await res.blob(); idbPut(hash, blob).catch(() => {});
  const url = URL.createObjectURL(blob); memCache.set(hash, url); return url;
}
```
- `narrate()` keeps the reference's `queueSymbol` design; add an `AbortController` so `stopNarration()` also cancels in-flight fetches.
- `null` → the segment is skipped silently and a `narrationUnavailable` flag drives the small 🔇 hint. **Never block the UI, never fall back to the browser voice.**
- Prefetch: while segment *i* plays, call `resolveAudioUrl(i+1)`.
- IndexedDB cache capped (e.g. 150 entries, LRU) and fully optional (wrapped in try/catch).

### 10.6 Proxy `api/tts.js` (Vercel function)

```js
const VOICE = 'Xb7hH8MSUJpSbSDYk0k2';
const STYLES = { celebration:[.12,.45,.75], encouragement:[.16,.5,.65], question:[.2,.55,.55],
                 emphasis:[.16,.5,.6], thinking:[.24,.6,.35], statement:[.2,.55,.5], instruction:[.2,.55,.5] };
export default async function handler(req, res) {
  const { s, t } = req.query;
  const text = Buffer.from(String(t), 'base64url').toString('utf8');
  if (!STYLES[s] || text.length < 2 || text.length > 400) return res.status(400).end();
  if (!/^[\p{L}\p{N}\s.,?!'"’:;()\-–—%°×÷=/+]+$/u.test(text)) return res.status(400).end();
  const [stability, similarity_boost, style] = STYLES[s];
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE}`, {
    method: 'POST',
    headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
    body: JSON.stringify({ text, model_id: 'eleven_multilingual_v2',
      voice_settings: { stability, similarity_boost, style, use_speaker_boost: true } }),
  });
  if (!r.ok) return res.status(502).end();
  res.setHeader('Content-Type', 'audio/mpeg');
  res.setHeader('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable'); // GET → CDN-cacheable
  res.send(Buffer.from(await r.arrayBuffer()));
}
```
- **GET with the text in the URL** so Vercel's CDN caches each unique sentence once for everyone.
- **Abuse limits** (a public endpoint that spends money can be abused): length cap, character allow-list, origin check (`intelliasg.com` + own domain), per-IP rate limit and a daily global cap held in a small KV counter. These reduce but cannot fully eliminate abuse — see §17 risk 2.
- The key is `ELEVENLABS_API_KEY` in Vercel env (not `VITE_…`). The `VITE_` variable is used **only** by the offline Node script and must not be set in the Vercel build, otherwise Vite would embed it in the public bundle.

### 10.7 Offline scripts
`scripts/generate_audio.js` — as in the pipeline: reads `phrases`, applies style settings, saves slugified MP3s, rewrites `audioMap.js`, 500 ms between calls. **New:** `--corpus --max-chars=N` runs `narrationSentences()` from each template, de-duplicates against existing audio, and stops at the character budget. `scripts/clean_audio.js` is unchanged.

### 10.8 Workflow for adding narration (as pipeline §3, with the new step)
1. Add `{ text, style }` to `phrases` (paragraphs/questions only)
2. `node scripts/generate_audio.js` (add `--corpus` after changing template sentences)
3. Optionally `node scripts/clean_audio.js`
4. Use the identical string in `narration.js` with the matching helper (`say/ask/cheer/emphasize/think/celebrate/instruct`)
5. `narrate(segments, audioEnabled)` in a `useEffect`, with `stopNarration()` on cleanup
6. Run `node scripts/check_audio_parity.js`

### 10.9 Fixed narration scripts (exact text for `narration.js` / `phrases`)
Wonder, story panels 1–6, station instructions, feedback and Reflect lines are taken **verbatim** from PRD §11 (story) and §9.5 (examples). Station instruction lines (style `instruction`):
- A: "Pick your prediction, then run the experiment. Watch the bars get closer to the chance line!"
- B: "Tap every outcome that matches the event. Then count the favourable outcomes and the total outcomes."
- C: "Fill in the blank. Divide the favourable outcomes by the total outcomes."
Feedback: correct → `celebrate("Amazing! You calculated the probability perfectly!")`; attempt 1 → `say("Not quite! Let's count the outcomes again.")`; attempt 2 → `say("Almost! Check the favourable outcomes and the total.")`; attempt 3 → `say("Here is how we solve this step by step!")`.

---

## 11. Component Prop Contracts

| Component | Props | Notes |
|---|---|---|
| `Mascot` | `{ mood, message?, size }` | moods `idle/happy/thinking/celebrate/curious/encouraging`; Dotty SVG |
| `QuestionRenderer` | `{ question, onSelectAnswer, selectedOption, disabled, probFormat }` | dispatch on `answerMode` and `visual.kind` |
| `FractionPad` | `{ value, onChange, onSubmit, mode }` | numerator/denominator, decimal and percent entry; ≥44 px keys; keyboard input |
| `FrequencyChart` | `{ outcomes, counts, n, showTheory, probFormat }` | SVG bars, dashed theory line, gap meter, `role="img"` + text summary |
| `SampleSpaceGrid` | `{ rows, cols, rowLabels, colLabels, selected, onToggle, revealCorrect }` | each cell is a `<button>` with `aria-pressed` and a text label ("3 and 4, sum 7") |
| `TreeDiagram` | `{ stages, selectedPath, onSelectPath, showProbs }` | |
| `VennDiagram` | `{ tiles, regions, onPlace }` | tap-tap fallback |
| `ProbabilityLine` | `{ markers, onPlace?, bands? }` | 0→1 line with labelled bands |
| `WorldMap` / `StarRating` / `BadgePanel` / `FeedbackOverlay` / `HintOverlay` | as reference | `WorldMap` reads `WORLDS` from `engine/blueprints.js` |
| `BottomNavBar` | `{ xp, streak, totalStars, unlockedBadges, probFormat, onCycleProbFormat, onOpenBadges }` | |

`WORLDS` (data): London Dice Dock 🇬🇧, New York Marble Market 🇺🇸, Paris Spinner Café 🇫🇷, Tokyo Card Arcade 🇯🇵, Sydney Coin Harbour 🇦🇺, Cairo Sample-Space Pyramid 🇪🇬, Rio Complement Carnival 🇧🇷, Cape Town Tree-Diagram Safari 🇿🇦, Mumbai "Or" Express 🇮🇳, Reykjavik Expected-Frequency Aurora 🇮🇸 — each with `themeColor` and `landmark` as in the reference's `WORLDS`.

---

## 12. Persistence, Embedding & Deployment

### 12.1 Persistence
- Key `intellia_prob_g8_session`; allow-list of fields from §5.1; `try/catch` around every storage call; the app works with storage disabled (progress simply isn't kept).
- If the page is in a **cross-site iframe**, some browsers partition or block storage → the app must detect failure on first write and continue silently.

### 12.2 Embedding on `intelliasg.com`
- Responsive to any container: use `min-height: 100dvh`; no `window.top` access
- Response headers (via `vercel.json`): `Content-Security-Policy: frame-ancestors 'self' https://intelliasg.com https://*.intelliasg.com` — **do not** send `X-Frame-Options: DENY`
- Embedder should set `allow="autoplay"`; the app still waits for the first click before playing audio
- Optional `postMessage` events to the parent (`{ type:'lesson:complete', stars, xp }`) behind a `?embed=1` flag — off by default

### 12.3 Build & hosting
- `vite build` → Vercel; env: `ELEVENLABS_API_KEY` (server), no `VITE_` key in production
- Fonts: Google Fonts `<link>` with `font-display: swap`; system fallbacks
- Lesson URL configured in one constant (`src/config.js`: `LESSON_URL`), see PRD §14 item 1

---

## 13. Performance Requirements

| Metric | Target |
|---|---|
| Initial load (production, cached fonts) | < 2 s |
| Lighthouse Performance / Accessibility | ≥ 90 / ≥ 90 |
| Bundle (gzipped, excluding audio) | < 250 KB |
| `generateWorld` for 10 questions | < 20 ms |
| `runTrials ×1000` + render | < 50 ms |
| Frame rate during animations | 60 fps on a mid-range laptop |
| Static audio | 0 ms TTFB; dynamic < 2 s typical, 8 s hard timeout |
| Audio asset budget | measured after the corpus pass; target < 40 MB total |

The bundle has no chart or math libraries, and the engine is plain JS.

---

## 14. Accessibility Requirements

- WCAG AA contrast on the dark theme (check amber on `#0c0e28`, slate text on `#191c4d`)
- Every interactive element ≥ 44×44 px; focus ring visible; logical tab order
- Grid/tree/Venn operable by keyboard (arrow keys move, Space/Enter toggles); drag has tap-tap alternative
- Randomizer visuals use **colour + pattern + text label** (marbles show a letter/stripe pattern)
- `role="img"` with `aria-label` summaries for charts and bags ("Bag: 5 red, 3 blue, 2 green")
- Live region announces results ("Rolled 4. 12 trials so far.") with throttling for ×100/×1000 batches
- `prefers-reduced-motion` honoured (§3)
- No time limits

---

## 15. Browser & Device Support

| Environment | Support |
|---|---|
| Chrome / Edge 110+, Firefox 110+, Safari 15+ | Full |
| iOS Safari 15+, Android Chrome | Full (touch) |
| IE 11 | Not supported |

Primary test targets: desktop Chrome 1280 px+, tablet 768 px touch, phone 375 px.

---

## 16. Quality & Testing Standards

**Unit & property tests (Vitest)**
- `rng`: same seed → same sequence; different seeds differ
- `Frac`/`parseProb`: equivalence table — `3/8` accepts `6/16`, `0.375`, `37.5%`; rejects `3/0`, `0.37`, `38%`, `-3/8`; `1/3` rejects `0.33`
- `formatProb`: exact vs `≈` behaviour
- **Oracle test per template:** for ≥ 5,000 seeds, closed-form answer equals brute-force enumeration (already prototyped for two-dice sums, coin×spinner, no-replacement; extend to all 13 templates)
- **Option integrity:** 4 options, all distinct, exactly one correct, all within [0,1]
- **Generator integrity:** 1,000 sessions × 100 questions → 0 in-session duplicates; deterministic by seed; blueprint level histograms match PRD §7.6
- **Template distribution:** over 1,000 worlds, each template in a pool appears within ±25% of its weight share
- **No NaN/Infinity/negative counts** anywhere in generated params
- `toSpeech`: table in §10.4 as fixtures; idempotent on already-spoken text

**Audio**
- `check_audio_parity.js`: every fixed narrated string ↔ `audioMap` ↔ UI source
- Mocked proxy tests: timeout, 502, offline → UI continues, hint shown, no unhandled rejections
- Manual listening pass on all fixed scripts and a 50-sentence sample of corpus output for maths-notation errors

**UI / E2E (Playwright, optional but recommended)**
- Smoke: intro → all phases reachable → complete a world with scripted answers → star/unlock logic correct
- Refresh mid-world → same question, same `qIndex`
- Replay world → new questions, score resets to 0
- Axe scan on every phase; keyboard-only completion of one station

**Statistical sanity for simulations**
- Over many runs the empirical frequency of each randomizer outcome is within a chi-square bound of its weight (guards against a biased `draw`)

---

## 17. Risks & Open Technical Items

1. **Generated questions may be mathematically wrong or ambiguous.** Mitigation: oracle tests per template, exact arithmetic, option-integrity checks, seeds for replay. Add a hidden "report this question" that copies the seed.
2. **Runtime narration costs money and the endpoint can be abused.** Mitigation: corpus pre-generation, CDN caching, caps and rate limits (§10.6). A budget decision is needed (PRD §14 item 5). Fallback is silent narration, never a broken lesson.
3. **Text-to-speech may mispronounce notation.** Mitigation: `toSpeech`, listening pass, and a pronunciation fixture list.
4. **Randomness vs learning design.** Fully random difficulty can feel unfair. Mitigation: per-world blueprints with ascending `levels`.
5. **Third-party iframe storage blocking** can lose progress. Mitigation: silent fallback, optional postMessage hand-off.
6. **Hosting URL mismatch** (`grade-3-math`) — PRD §14 item 1; no technical dependency except `LESSON_URL` and the frame-ancestors header.
7. **Dependency on the reference repo's conventions.** If its UI changes after this document, re-sync tokens (§3).

---

**Document Version:** 1.0 | November 2026
**Product:** Intellia — Grade 8 Math, Theoretical Probability
**Reference UI:** https://grade5-time-intervals.vercel.app/
**Reference Repo:** https://github.com/p1pachare-cloud/Grade5-Time-Intervals
**Audio Pipeline:** ElevenLabs (Alice, `Xb7hH8MSUJpSbSDYk0k2`, `eleven_multilingual_v2`) — per `audio_generation_pipeline.md`
