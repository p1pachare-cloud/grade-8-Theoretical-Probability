# Product Requirements Document (PRD)
## Theoretical Probability — Chance, Outcomes & Fair Games | Grade 8 Math
### Intellia SG | Global Grade 8 Mathematics Curriculum

---

## 1. Executive Summary

This document defines the product requirements for **"Global Chance Explorers — Theoretical Probability"**, an interactive, gamified, simulation-based lesson module for **Grade 8 students (age 13–14)** in international classrooms. It teaches **theoretical probability**: sample spaces, calculating the probability of simple and compound events, complements, the "and"/"or" rules, and using probability to predict expected results and judge fairness.

The module is a standalone **React (Vite + JSX + Tailwind)** web app. It **strictly mirrors the UI structure, visual language and learner journey** of the reference product:

- Reference site: **https://grade5-time-intervals.vercel.app/** (Grade 5 *TimeExplorers*)
- Reference repository: **https://github.com/p1pachare-cloud/Grade5-Time-Intervals**

The module follows the same **6-phase learner journey**: INTRO → WONDER → STORY → SIMULATE → PRACTICE → REFLECT, with the same top phase tracker, bottom gamification bar, 10-world landmark map, mascot, badges and audio approach.

**Three things are new compared with the Grade 5 reference, and they drive most of this document:**

1. **Every question is randomly generated.** The reference uses a fixed bank of 100 questions. This module uses a *question generator*: each question is built from a template with random numbers, names, cities, objects and answer order, so no two students (and no two sessions) see the same set.
2. **Simulation is the core of learning, not a side activity.** Students run virtual dice, spinners, coins, marble bags and card decks hundreds of times, and watch experimental results converge on the theoretical value before they are asked to calculate anything formally.
3. **Narration must work for questions that did not exist when the audio was recorded.** See Section 9.

**Hosting target (as provided):** `https://intelliasg.com/courses/grade-3-math` — see Section 14, open item 1, because that URL names Grade 3 while this module is Grade 8.

Audio follows the supplied `audio_generation_pipeline.md` (ElevenLabs, voice **Alice**, ID `Xb7hH8MSUJpSbSDYk0k2`, model `eleven_multilingual_v2`, per-style voice settings, and the rule that **only paragraph text and questions are narrated — never titles**).

---

## 2. Product Vision & Goals

**Vision**
Make probability feel like detective work with dice instead of a list of formulas: students first *see* chance behave, then *name* what they saw, then *calculate* it — and leave able to say not just "what is the probability?" but "is this game fair, and what should I expect to happen?"

**Learning approach: Learn first, then practise.** Students never meet a graded question before they have (a) been hooked by a puzzle, (b) followed a story that models the ideas, and (c) manipulated all the ideas themselves in simulations.

**Goals**

| Goal | Metric |
|---|---|
| Learning completion | ≥85% of students complete all 6 phases |
| Simulation engagement | ≥95% complete all 3 simulation stations |
| Practice engagement | ≥90% attempt at least 10 practice questions |
| First-attempt accuracy | Average world score ≥6/10 on first attempt |
| Session duration | Average engagement 20–30 minutes (full lesson) |
| Curriculum alignment | 100% of learning objectives (Section 4) covered by at least one simulation and one question type |
| Randomization integrity | 0 repeated questions inside a session; <1% overlap with the student's previous session |
| Misconception repair | ≥70% of students who pick a "misconception distractor" answer correctly on the next question of the same type |

---

## 3. Target Users

**Primary: Grade 8 students (age 13–14)**
- Comfortable with fractions, decimals and percentages (**prerequisite** — the module reviews but does not teach them from scratch)
- Respond well to games, streaks, badges, a strong story and "prove it by experiment" challenges
- Mixed global classrooms: names, cities, currencies and objects must feel international and neutral

**Secondary: Parents & Teachers**
- Assign as classwork, homework or enrichment; expect alignment to recognised global standards (Section 4)
- Monitor completion via phase indicators, stars and badges (no teacher dashboard in v1.0)

---

## 4. Curriculum Alignment — Global Grade 8 Mathematics

**Topic:** Theoretical Probability
**Programme:** Intellia Grade 8 Math — Statistics & Probability

**Source frameworks (cross-referenced for scope — exact standard codes to be confirmed by the Intellia curriculum team before publication):**
- U.S. Common Core — Statistics & Probability, Grade 7 cluster 7.SP.C (probability of simple and compound events), commonly extended in Grade 8 courses
- UK National Curriculum — Key Stage 3: record, describe and analyse the frequency of outcomes; enumerate sets and combinations; probabilities of independent and mutually exclusive events
- Singapore MOE Lower Secondary Mathematics — Probability of single and combined events, sample space, possibility diagrams
- Cambridge Lower Secondary (Stage 8–9) — Probability: sample space, relative frequency, theoretical probability
- CBSE/NCERT, IB MYP and Australian Curriculum Year 8 — probability of events, complementary events and sample spaces

> The source frameworks place these ideas in slightly different years. The scope below is the common core of what is taught by Grade 8 in international curricula. Anything labelled *Stretch* is optional and appears only in the hardest world.

**Learning Objectives**

| LO | Description |
|---|---|
| LO1 | Use the vocabulary correctly: experiment, outcome, event, sample space, favourable outcome, equally likely, fair |
| LO2 | Place events on the 0–1 probability scale; connect impossible (0), certain (1) and likelihood words |
| LO3 | Calculate P(event) = favourable outcomes ÷ total equally likely outcomes, as a fraction, decimal and percent |
| LO4 | List or count a sample space for one- and two-stage experiments (coins, dice, spinners, cards, marbles) using lists, tables and tree diagrams |
| LO5 | Calculate the probability of an event described by several favourable outcomes (e.g. "an even number", "a face card", "a vowel") |
| LO6 | Use the complement rule: P(not A) = 1 − P(A), including "at least one" problems |
| LO7 | Calculate probabilities of independent compound events (multiply along tree branches) |
| LO8 | Calculate probabilities of simple dependent events — draws **without** replacement (two stages) |
| LO9 | Use the addition rule for mutually exclusive events; recognise when events overlap (Venn / two-way table) |
| LO10 | Calculate expected frequency = P × number of trials; compare theoretical and experimental results; explain why more trials give results closer to theory |
| LO11 | Judge whether a game is fair and justify with probabilities |
| *Stretch* | Find an unknown quantity from a given probability (e.g. "P(red) = 2/5 and there are 8 red marbles — how many marbles in total?") |

**Concrete → Pictorial → Abstract (CPA) progression** (mirrors the Grade 5 reference):
- **Concrete:** run virtual dice, spinners, coins and bags; watch counts accumulate
- **Pictorial:** sample-space grids, tree diagrams, Venn diagrams, probability bar and number line
- **Abstract:** the formulas `P(E) = favourable ÷ total`, `P(not E) = 1 − P(E)`, `P(A and B) = P(A) × P(B)`, `P(A or B) = P(A) + P(B)` (mutually exclusive), `Expected = P × n`

**Difficulty ranges**
- **Easy:** one-stage experiment, ≤12 equally likely outcomes, a single favourable outcome or an obvious group (even/odd, one colour), answer as a fraction
- **Medium:** multiple favourable outcomes, spinners by angle, two-stage sample spaces (≤36 outcomes), conversions between fraction/decimal/percent, complement
- **Hard:** compound events, without-replacement draws, mutually exclusive vs overlapping events, expected frequency, fairness arguments, multi-step word problems

**Vocabulary focus:**
"experiment", "outcome", "event", "sample space", "favourable", "equally likely", "fair", "random", "probability", "impossible", "certain", "complement", "independent", "mutually exclusive", "tree diagram", "with / without replacement", "expected frequency", "trial", "theoretical", "experimental"

**Common misconceptions the module deliberately targets** (each one is built into the wrong-answer options, see Section 7.4):
1. Treating probability as *odds* (3 red vs 5 blue → "3/5" instead of 3/8)
2. "Two outcomes, so 50/50" (ignoring equally-likely)
3. Adding probabilities of independent events instead of multiplying
4. Forgetting the total shrinks when drawing without replacement
5. "11 possible sums on two dice, so each sum has probability 1/11"
6. "I got 3 heads in a row, so tails is due" (gambler's fallacy)
7. Confusing P(A) with P(not A)
8. Expecting experimental results to *equal* theoretical results exactly

---

## 5. The 6-Phase Learner Journey (Intellia Model)

```
┌────────────────────────────────────────────────────────────────────────────┐
│ INTRO SCREEN → Top bar: 6-phase pill tracker + mute button                 │
│ "ChanceExplorers — Theoretical Probability — Grade 8 Math"                 │
│ Mascot Dotty speech bubble · 5 phase cards · 🚀 Begin Your Journey! button │
│ Feature chips: 100 Questions · Fractions, Decimals & Percents · Badges & XP│
└────────────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌────────────────────────────────────────────────────────────────────────────┐
│ PHASE 2 — WONDER (≈1–2 min)                                                │
│ Hook puzzle with a live, runnable mini-simulation (two dice)               │
│ "Sarah in London rolls two fair dice. Mike in New York bets the total will │
│  be 7. Sarah bets it will be 12. Who has the better chance?"               │
│ Student rolls the dice 20 times; 7 keeps appearing; Dotty is puzzled.      │
│ → "Let's discover WHY — with theoretical probability!"                     │
└────────────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌────────────────────────────────────────────────────────────────────────────┐
│ PHASE 3 — STORY (≈3 min) — "The World Game Fair" (6 illustrated panels)    │
│ The Global Chance Explorers Club visits game booths in 5 cities and uses   │
│ probability to decide which booths are fair. Each panel introduces one     │
│ core idea (Section 11 has the full script).                                │
└────────────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌────────────────────────────────────────────────────────────────────────────┐
│ PHASE 4 — SIMULATE (≈8–10 min) — three stations, all required              │
│  Station A  Chance Lab        (Concrete)  run experiments, see convergence │
│  Station B  Sample Space Builder (Pictorial) grids, trees, Venn            │
│  Station C  Probability Equation Builder (Abstract) formulas & scale       │
└────────────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌────────────────────────────────────────────────────────────────────────────┐
│ PHASE 5 — PRACTICE (≈10–15 min, IntelliPlay™)                              │
│ 10 landmark worlds × 10 randomly generated questions = 100 per session     │
│ World unlocks at ≥6/10 · stars · XP · streak · hints · 3 attempts          │
└────────────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌────────────────────────────────────────────────────────────────────────────┐
│ PHASE 6 — REFLECT (≈2–3 min)                                               │
│ Probability Cheat Sheet · 5-question random exit quiz · journal prompt     │
│ Summary of XP, stars, badges · lesson-complete badge                       │
└────────────────────────────────────────────────────────────────────────────┘
```

**Navigation rule (same as reference):** the top pill tracker is always clickable, so a teacher or student can jump to any phase. Progress is saved to the browser (Section 12 of the TRD).

---

## 6. Phase 4 — Simulation Design (Detailed)

Simulation-based learning is the centrepiece. Every station follows the same loop: **Predict → Run → Observe → Name it**. Rounds are randomised (Section 7.3 rules apply to simulations too).

### 6.1 Station A — "Chance Lab" (Concrete)

**Purpose:** build the intuition that chance is unpredictable in the short run and predictable in the long run (LO10, LO11).

**Visual:** a lab bench with one **randomizer** per round, chosen at random: fair die, two dice, coin, spinner (3–8 equal sections, or unequal sections by angle), marble bag (hidden counts), 52-card deck. Beside it, a live **bar chart** of results (relative frequency per outcome) with a dashed **theoretical-probability line** hidden until the student commits to a prediction.

**Interaction:**
1. **Predict:** student sets a slider/bar for what they think each outcome's chance is.
2. **Run:** buttons **Run ×1 · ×10 · ×100 · ×1000** (with animation for the first few trials, then instant for large batches). Results update live.
3. **Observe:** the dashed theory line appears. A **"gap meter"** shows how far the experiment is from theory; it visibly shrinks as trials grow.
4. **Name it:** Dotty asks a question (e.g. "After 20 rolls the bar for 4 is way off. After 1,000 it's close. Why?") answered by multiple choice.

**Rounds (4, randomised order and randomizers):**
- Round 1 — Fair die: predict P(each face); run to 600 trials
- Round 2 — Spinner with unequal sections by angle: work out P(section) = angle ÷ 360, then check by experiment
- Round 3 — Hidden marble bag: run draws with replacement, estimate the counts, then reveal the bag and compare with theory
- Round 4 — "Is it fair?" two-player game (e.g. "Player 1 wins on a sum of 7, Player 2 wins on a sum of 11"): run 200 games, then decide and justify

**Completion:** all 4 rounds, each with the Name-it question answered correctly (unlimited retries; no XP penalty).

**Feedback:** Dotty reacts — curious while running, celebrating when the student explains convergence correctly. Wrong answers get a gentle hint, never a penalty.

### 6.2 Station B — "Sample Space Builder" (Pictorial)

**Purpose:** make "total outcomes" and "favourable outcomes" visible (LO3, LO4, LO5, LO7, LO9).

**Visual & modes (rotated at random across 3 rounds):**
- **Grid mode:** a 6×6 two-dice grid (or coin × spinner grid). Student **taps every cell that satisfies an event** (e.g. "sum is prime", "both dice show the same number", "at least one 6"). A live counter shows `favourable / total` and the fraction simplifies automatically.
- **Tree mode:** student **builds a tree diagram** by tapping branches (coin then spinner; draw then draw). Branch probabilities appear and the student multiplies along a highlighted path.
- **Venn / overlap mode:** drag numbered tiles (1–20) into a two-circle Venn for "multiple of 2" and "multiple of 3". Student sees why P(A or B) ≠ P(A) + P(B) when events overlap.

**Feedback:** correct cells glow green; missed cells pulse amber; wrongly selected cells shake red. A "Sharp Eye" counter tracks a perfect round.

**Completion:** 3 rounds, each correct with the final fraction typed or selected.

### 6.3 Station C — "Probability Equation Builder" (Abstract)

**Purpose:** move to the formulas, with the scaffolds still visible (LO2, LO3, LO6, LO10).

**Layout:**
```
P(E)  =  favourable ÷ total  =  ___ ÷ ___  =  ___
```
One blank is highlighted per round; the others are given. A **probability number line (0 → 1)** sits above, with the answer marked. A **fraction ↔ decimal ↔ percent converter** is always one tap away.

**Variants (randomised across 3 rounds):**
- Find the favourable count: `P = 3/8, total = 8 → favourable = ?`
- Complement: `P(rain) = 0.35 → P(no rain) = ?`
- Expected frequency: `P = 1/6, trials = 300 → expected = ?`
- Place-on-the-scale: drag five random events onto the 0–1 line (impossible … certain)

**Input:** large tap-friendly **fraction pad** (numerator / denominator / decimal / percent), keyboard accessible.

**Hint:** "Show me the diagram" reveals the matching grid or tree from Station B.

**Station completion order:** A → B → C is recommended, but all three tabs are clickable (same as the reference).

---

## 7. Phase 5 — Practice: Randomly Generated Question Engine

### 7.1 Structure

- **10 worlds × 10 questions = 100 questions per session**, each world a real-world landmark (same map and unlock logic as the reference).
- **No fixed question bank.** Each question is generated from a *template* with random parameters (Section 7.3). A reference "question catalogue" in the TRD lists the templates, not the questions.
- Each world has a **blueprint**: a topic focus, a mix of question types, and a difficulty curve.
- A student who replays a world, or starts a new session, receives a brand-new set of 10.

### 7.2 World Map & Blueprints (IntelliPlay™)

| # | World | Landmark | Focus | Difficulty |
|---|---|---|---|---|
| 1 | London Dice Dock | Big Ben & Tower Bridge | Vocabulary, one die, equally likely outcomes, P as a fraction | Easy |
| 2 | New York Marble Market | Grand Central Market | Coloured marbles, simplifying fractions, decimals & percents | Easy–Medium |
| 3 | Paris Spinner Café | Eiffel Tower | Spinners (equal sections and by angle), the 0–1 scale, likelihood words | Medium |
| 4 | Tokyo Card Arcade | Shibuya Crossing | 52-card deck: suits, colours, face cards, "or" within one draw | Medium |
| 5 | Sydney Coin Harbour | Opera House | Coin sample spaces: lists, tables, counting outcomes | Medium |
| 6 | Cairo Sample-Space Pyramid | Pyramids of Giza | Two dice: sums, differences, grids, counting favourable cells | Medium–Hard |
| 7 | Rio Complement Carnival | Christ the Redeemer | Complement rule, "not", "at least one" | Hard |
| 8 | Cape Town Tree-Diagram Safari | Table Mountain | Independent events, tree diagrams, multiplying; draws without replacement | Hard |
| 9 | Mumbai "Or" Express | Gateway of India | Mutually exclusive vs overlapping events, two-way tables, Venn | Hard |
| 10 | Reykjavik Expected-Frequency Aurora | Harpa Concert Hall | Expected frequency, theory vs experiment, fairness, mixed multi-step | Hardest |

**Unlock gate (identical to reference):** ≥6/10 correct unlocks the next world. World 1 is always open. Worlds with ≥9/10 earn 3 stars.

### 7.3 Randomization Rules (what "every question is random" means)

For every generated question, the following are randomised independently:

1. **Template** — drawn from the world's blueprint pool (weighted)
2. **Numbers** — counts, sections, angles, trials, within the difficulty range (e.g. marbles 1–9 per colour)
3. **Context** — character name, city, object, scenario (marbles, raffle tickets, spinners, cards, music playlists, fruit baskets…)
4. **Representation** — fraction, decimal or percent for the answer, where the world allows it
5. **Answer order** — options are shuffled
6. **Wrong-answer choices** — built from random misconceptions (7.4), not from a fixed list

**Guarantees:**
- **No repeats in a session:** every question has a signature (template + parameters); a duplicate is regenerated.
- **Low overlap across sessions:** the last 200 question signatures are remembered in the browser and avoided where possible.
- **Always solvable and unambiguous:** every question has exactly one correct option, all options are distinct, probabilities are valid (0–1), and contexts are physically sensible (no "−2 marbles", no impossible draws).
- **Verified answers:** every correct answer is computed by the generator *and* cross-checked by brute-force enumeration in automated tests (TRD §16).
- **Stable within a question:** the three attempts on one question keep the same numbers and option order. Only a new question or a replayed world regenerates.
- **Reproducible for support:** every question has a seed, shown in a small "debug" panel (hidden by default), so a teacher's bug report can be replayed exactly.

### 7.4 Question Types (generator templates)

| Code | Type | Example (random values in **bold**) | LO |
|---|---|---|---|
| T1 | Single-event probability, equally likely | A bag has **5** red, **3** blue and **2** green marbles. What is P(red)? | LO3 |
| T2 | Probability scale & likelihood words | Which value could be the probability of an **impossible** event? / Place **0.85** on the scale. | LO2 |
| T3 | Convert fraction ↔ decimal ↔ percent | P(win) = **3/8**. Write it as a percent. | LO3 |
| T4 | Count the sample space | **John** flips **3** coins. How many outcomes are in the sample space? | LO4 |
| T5 | Spinner by angle / equal sections | A spinner has a **72°** blue sector. What is P(blue)? | LO3 |
| T6 | Event with several favourable outcomes | A card is drawn from a 52-card deck. What is P(a **red face card**)? | LO5 |
| T7 | Complement / "at least one" | P(rain) = **0.35**. What is P(no rain)? / **4** coin flips: P(at least one head)? | LO6 |
| T8 | Independent compound event | A coin is flipped and a **5**-section spinner (**2** green) is spun. P(heads and green)? | LO7 |
| T9 | Two draws without replacement | **Priya** draws **2** marbles without replacement from **4** red and **3** blue. P(both red)? | LO8 |
| T10 | "Or" — exclusive / overlapping | A number 1–**20** is picked. P(multiple of **3** or multiple of **5**)? | LO9 |
| T11 | Expected frequency | A fair die is rolled **300** times. How many sixes should you expect? | LO10 |
| T12 | Fair game / compare / true-false | **Mike** wins on a sum of **7**, **Sarah** on **11**. Is the game fair? | LO11 |
| T13 | Find the unknown (*Stretch*) | P(red) = **2/5** and there are **8** red marbles. How many marbles in total? | LO3 |

**Misconception-driven wrong answers (examples):**
- T1: odds instead of probability (`3/5` instead of `3/8`); complement (`5/8`); `1/number of colours`
- T8: *adding* instead of multiplying; ignoring one stage
- T9: using the same total on the second draw (with-replacement answer)
- T6/T10: counting an overlapping outcome twice
- T11: computing `P` instead of `P × n`; dividing instead of multiplying

### 7.5 Answer Formats

| Format | Used for | Notes |
|---|---|---|
| Multiple choice (4 options) | Most easy/medium questions | Same layout as the reference `QuestionRenderer` |
| Fraction pad entry | Medium–hard calculation questions | Accepts any *equivalent* value; if not simplified, the answer is accepted and Dotty nudges "Can you simplify it?" |
| Tap-the-cells / tap-the-branches | Sample-space questions | Reuses Station B components |
| True / False + justification pick | Fairness and misconception questions | |

**Percent/decimal rounding rule:** if a question asks for a rounded value, the rounding is stated in the question ("to 1 decimal place") and answers are compared with that tolerance. Otherwise answers must be exactly equal as rational numbers.

### 7.6 Difficulty Distribution per World (target)

Each world's 10 questions are generated with a difficulty mix that rises within the world:

| World range | Easy | Medium | Hard |
|---|---|---|---|
| Worlds 1–2 | 7 | 3 | 0 |
| Worlds 3–5 | 3 | 6 | 1 |
| Worlds 6–8 | 1 | 5 | 4 |
| Worlds 9–10 | 0 | 4 | 6 |

### 7.7 Global Context — Names, Places & Objects

**Names:** John, Mike, Sarah, Emma, Liam, Sofia, Noah, Aisha, Carlos, Yuki, Priya, Fatima, Diego, Chloe, Ravi, Amara, Hans, Mei
**Cities/landmarks:** London, New York, Paris, Tokyo, Sydney, Cairo, Rio de Janeiro, Cape Town, Mumbai, Reykjavik
**Objects:** marbles, spinners, dice, coins, playing cards, raffle tickets, fruit baskets, playlists, sticker packs, football-team draws (no gambling-money framing — prizes are badges, stickers, points)
**Content safety:** no real-money betting, alcohol or tobacco; "bets" in the story are friendly point wagers; names are rotated so no region is over-represented.

---

## 8. Gamification Design

Identical in mechanics to the reference so students and teachers see one consistent system.

### 8.1 Reward System
- **Stars (⭐):** 0–3 per world → **30 stars** total
  - ≥9/10 = 3 stars · ≥7 = 2 · ≥6 = 1 · <6 = 0
- **XP:** 10 XP correct on 1st attempt · 7 XP on 2nd · 5 XP on 3rd or with hints; **+5 XP streak bonus** while streak ≥5
- **Streak 🔥:** consecutive correct answers (resets on a wrong attempt)
- **No negative scoring.** Encouragement-first.

### 8.2 Badges (8, shown as `n/8` in the bottom bar)
- 🎲 **Chance Traveler** — complete Wonder and Story
- 🧪 **Lab Scientist** — complete all 3 simulation stations
- 🥇 **Probability Champion** — 80+ correct answers across all worlds
- 💎 **Perfect Odds** — 10/10 in any world
- 🔥 **Streak Star** — streak of 10
- 🌍 **Global Explorer** — complete all 6 phases
- 🎯 **Sharp Eye** — perfect Station B round with no wrong taps
- 📈 **Law of Large Numbers** — run 1,000+ trials in one Chance Lab experiment *and* answer 5 expected-frequency / theory-vs-experiment questions correctly

### 8.3 Feedback Mechanics (same three-attempt ladder)
- ✅ **Correct:** bounce animation, success chime, XP floats up, streak increments, Dotty happy
- ❌ **Attempt 1 wrong:** gentle shake, "Not quite!" + **Hint 1** (names the idea: "Count the favourable outcomes first.")
- ❌ **Attempt 2 wrong:** **Hint 2** (shows the diagram or the first step worked)
- ❌ **Attempt 3 wrong:** answer revealed with a short worked explanation (read aloud); the student continues with no penalty
- **Wrong-answer insight (new):** if the chosen option matches a known misconception, the explanation names it kindly ("That's the *odds* — we compare to the **total**, not to the other colour.")

### 8.4 Mascot — "Dotty" (Chance Explorer Companion)
- A friendly **die-faced robot** (same SVG-drawn approach and mood API as the reference mascot Chrono)
- Moods: `idle | curious | happy | thinking | celebrate | encouraging`
- Appears in: Intro bubble, Wonder, Story, Simulation feedback, Practice feedback, World complete, Reflect

### 8.5 Bottom Bar (same slots as reference)
XP · Streak · Stars (`n / 30`) · Badges (`n/8`) · **Display toggle: Fraction / Decimal / Percent** (replaces the reference's 12h/24h toggle). The toggle changes how probabilities are *displayed* in simulations and answer options; questions that are specifically about converting are not affected.

---

## 9. Audio & Narration Design

Fully aligned with the supplied `audio_generation_pipeline.md`.

### 9.1 Pipeline Summary
- **Voice provider:** ElevenLabs only (no browser Web Speech fallback)
- **Voice:** Alice — Voice ID `Xb7hH8MSUJpSbSDYk0k2` — model `eleven_multilingual_v2`
- **Pre-generation:** `scripts/generate_audio.js` → static `.mp3` in `public/assets/audio/`, mapped by `src/utils/audioMap.js`
- **Cleanup:** `scripts/clean_audio.js`
- **Engine:** `src/utils/audio.js` — `say / ask / cheer / emphasize / think / celebrate / instruct`, `narrate()` queue, `stopNarration()`, eager preload of the next segment
- **Narration scripts:** `src/utils/narration.js`

### 9.2 Content Policy — Paragraphs & Questions ONLY
> Audio is generated **only** for paragraph text and question text. Titles, headings, world names and section labels are **never** narrated. Answer options are not narrated.

### 9.3 Speech Styles (unchanged)

| Style | Stability | Similarity Boost | Style | Speaker Boost | Use |
|---|---|---|---|---|---|
| `celebration` | 0.12 | 0.45 | 0.75 | ✅ | Badge unlock, world complete, correct feedback |
| `encouragement` | 0.16 | 0.50 | 0.65 | ✅ | Gentle retry feedback |
| `question` | 0.20 | 0.55 | 0.55 | ✅ | Practice questions, Dotty questions |
| `emphasis` | 0.16 | 0.50 | 0.60 | ✅ | Key vocabulary |
| `thinking` | 0.24 | 0.60 | 0.35 | ✅ | Mascot thinking, reflect prompts |
| `statement` / `instruction` | 0.20 | 0.55 | 0.50 | ✅ | Story narration, instructions |

### 9.4 The Random-Question Audio Requirement (new)

The reference narrates only fixed text, so every line can be recorded in advance. **A generated question has never been recorded.** Requirements:

1. **All fixed scripts** (Wonder, Story, station instructions, feedback, badges, Reflect) are pre-generated exactly as in the pipeline.
2. **Practice questions are narrated too** (as in the reference). To keep this fast and affordable:
   - Question text is split into **short sentences**; each sentence is narrated and cached separately, so sentences that repeat across questions (e.g. "What is the probability of picking a red marble?") are reused.
   - Sentence templates over small parameter ranges are **pre-generated in bulk** by the audio script (an "audio corpus" pass), so the most common sentences are static files with zero latency.
   - Anything not pre-generated is requested **on demand through a server-side proxy**, cached in the browser (and at the CDN), and played as soon as it arrives. The next question's audio is **prefetched** while the student answers the current one.
3. **If audio is unavailable** (offline, quota exhausted, request fails), the lesson **never blocks**: the question simply shows without sound and a small "🔇 narration unavailable" hint appears. No browser-voice fallback (keeps the voice consistent, per the pipeline).
4. **Spoken form:** maths notation is converted to natural speech by a deterministic function (e.g. `3/8` → "three eighths", `P(red)` → "the probability of red", `×` → "times", `35%` → "thirty-five percent"). The narrated string is always derived from the on-screen string by this function, so the **1:1 parity rule is preserved** (any UI text change changes the narrated text automatically, and an automated test checks it). *This is an addition to the pipeline's literal "same string" rule — see Open Item 4.*
5. **Audio on/off** is the same mute button as in the reference top bar; default on, starts only after the first user tap (browser autoplay rules).

### 9.5 Narration Script Examples

**Wonder — style: question**
> "Sarah in London rolls two fair dice. Mike bets the total will be seven. Sarah bets it will be twelve. Who has the better chance?"

**Story panel 4 — style: statement**
> "Yuki in Tokyo spins a prize wheel with eight equal sections. Three of them are gold. The chance of gold is three out of eight."

**Station C — style: instruction**
> "Fill in the blank. Divide the favourable outcomes by the total outcomes."

**Practice (generated) — style: question**
> "Priya draws two marbles without replacement from a bag with four red and three blue marbles. What is the probability that both are red?"

**Correct feedback — style: celebration**
> "Amazing! You calculated the probability perfectly!"

**Reflect — style: thinking**
> "What an adventure! Can you tell me one thing you learned about chance today?"

---

## 10. UX & Visual Design Requirements — Strictly Matching the Reference

> The reference is a **dark "midnight indigo" interface with amber/gold and teal accents**, built with **React + Tailwind**, using **Fredoka** (headings/buttons) and **Nunito** (body). The Grade 8 module must reuse these tokens and layouts exactly; only content changes.

### 10.1 Visual Tokens (taken from the reference code)

| Token | Value | Use |
|---|---|---|
| Page background | `#0c0e28` with soft radial indigo gradients | `body` |
| Card / pill surface | `#191c4d` | cards, bottom-bar pills, phase cards |
| Card border | `#2e337d` | cards, pills |
| Header/footer border | `#1e2259` | top and bottom bars |
| Hover surface | `#232766` | pills on hover |
| Primary accent | amber/gold `amber-400 → yellow-400` | brand, active pill, CTA |
| CTA gradient | `#fbbf24 → #f59e0b → #f97316` | "Begin Your Journey!" |
| Secondary accent | teal/cyan `teal-500 → cyan-500` | Confirm, active station tab |
| Success / error | emerald / rose | feedback |
| Fonts | Fredoka (headings, buttons), Nunito (body), mono for numbers | — |
| Icons | Lucide React | — |
| Effects | glass panels (blur + 10% white border), shimmer, floating background, bounce/shake/glow | — |

### 10.2 Layout Structure (identical to reference)
- **Top bar (sticky):** logo tile (🎲) · Home button · **"ChanceExplorers"** + `Grade 8` chip · six phase pills (1 Intro, 2 Wonder, 3 Story, 4 Simulate, 5 Practice, 6 Reflect) · mute button
- **Main area:** centred, max-width 1400 px, smooth phase transitions, **floating background** (dice faces, fraction symbols, percent signs, coins drifting upward)
- **Bottom bar (fixed):** XP · Streak · Stars `n / 30` · Badges `n/8` · Fraction/Decimal/Percent toggle
- **Practice phase:** *World Map view* (10-card grid, locked/unlocked/completed states) → *Quiz view* (back button, world chip, question progress dots, question card, mascot message, options, hint overlay, Confirm button) → *World-complete card*

### 10.3 Intro Screen (copy)
- Category chip: **"Grade 8 Math"**
- Title: **ChanceExplorers**
- Subtitle: **"Theoretical Probability — Chance, Outcomes & Fair Games!"**
- Mascot bubble: "Let's master probability — predict, test and prove it! 🎲"
- Five cards: 🤔 Wonder — *A chance mystery!* · 📖 Story — *World Game Fair* · 🧪 Simulate — *3 chance labs* · 🎮 Practice — *100 random challenges* · 📓 Reflect — *Quiz & review*
- CTA: **🚀 Begin Your Journey!**
- Chips: **100 Questions** · **Fractions, Decimals & Percents** · **Badges & XP**

### 10.4 Probability Visual Components
- **Dice, coin, spinner, marble bag, card** SVG components — each with *colour plus pattern/label* so they work for colour-blind students
- **Sample-space grid** (tap cells), **tree diagram** (branches with probabilities), **Venn diagram**, **0–1 probability number line**, **live frequency bar chart** with dashed theory line and "gap meter"
- All visuals are inline SVG/React (no heavy chart library) and animate smoothly (reduced-motion respected)

### 10.5 Accessibility
- WCAG AA contrast on the dark theme
- Minimum 44×44 px tap targets; drag interactions have tap-tap fallbacks
- Full keyboard navigation (Tab/Enter/Space/arrow keys) including grid and tree interactions
- Colour never the only signal (patterns, labels, icons)
- `prefers-reduced-motion`: floating background off, simulations use instant updates
- No mandatory time pressure
- Every visual has a text equivalent (e.g. "Bag: 5 red, 3 blue, 2 green")

### 10.6 Responsive Design
- Primary: desktop (1024 px+) and tablet (768 px+) for classroom use
- Secondary: mobile (375 px+), stacked single-column; phase pills collapse to numbers only (as in reference)

### 10.7 Embedding in the Intellia Course Page
- Must work **full-page or inside an iframe** on `intelliasg.com` (responsive height, no reliance on parent page, graceful behaviour if third-party storage is blocked)
- No external CDN dependencies for core functionality beyond Google Fonts (with system-font fallback)

---

## 11. Content Requirements — Story & Script

### 11.1 Wonder Hook (exact narrated text)
1. "Sarah in London rolls two fair dice."
2. "Mike in New York bets that the total will be 7. Sarah bets that it will be 12. Who has the better chance?"
3. "Let's discover why — with theoretical probability!"

*(Student rolls the dice 20 times; sums of 7 appear most. Dotty: "Interesting… why does 7 keep winning?")*

### 11.2 Story — "The World Game Fair" (6 panels)

**Panel 1 — The Global Chance Explorers Club** · 🌍 Global Video Call
"John, Mike, Sarah, Emma, Liam, Sofia, Noah, Aisha, Carlos, and Yuki form the Global Chance Explorers Club — friends from different countries who visit the World Game Fair online. Their mission: find out which game booths are fair, using math instead of luck."

**Panel 2 — Mike's Marble Booth** · 🇺🇸 New York, USA
"Mike in New York finds a marble booth. The bag holds 5 red, 3 blue, and 2 green marbles. That is 10 marbles in all, and each one is equally likely to be picked. Mike wants red. Five out of ten, or one half, of the marbles are red. So the probability of red is one half."

**Panel 3 — Dotty's Chance Scale** · 🎲 Chance Lab
"Dotty draws a line from 0 to 1. Zero means impossible. One means certain. Every probability lives somewhere on this line. And with two dice there are 36 outcomes, six of them add up to 7. So the probability of a 7 is six out of thirty-six, or one sixth."

**Panel 4 — Yuki's Prize Wheel** · 🇯🇵 Tokyo, Japan
"Yuki in Tokyo spins a prize wheel with 8 equal sections. Three are gold. The probability of gold is three eighths. The probability of not gold is five eighths, because the two add up to one."

**Panel 5 — Aisha's Double Challenge** · 🇪🇬 Cairo, Egypt
"Aisha in Cairo flips a coin and then spins a spinner with three equal colours. A tree diagram shows 6 outcomes. To get heads and red, she multiplies: one half times one third is one sixth."

**Panel 6 — Carlos's Big Test** · 🇧🇷 Rio de Janeiro, Brazil
"Carlos says his lucky die rolls sixes too often. Sarah says: with a fair die we should expect one sixth of the rolls to be sixes. After 600 rolls, that is about 100. They roll it 600 times and get 103. Close to theory, not exactly equal. More trials get us closer. That is the power of probability!"

*(Math check for the team: 5+3+2 = 10 ✔ · 6/36 = 1/6 ✔ · 3/8 + 5/8 = 1 ✔ · 1/2 × 1/3 = 1/6 ✔ · 600 × 1/6 = 100 ✔)*

**Key vocabulary highlighted in panels:** sample space, equally likely, favourable, complement, independent, expected frequency

### 11.3 Reflect Content
- **Probability Cheat Sheet** (the five formulas with a tiny example each)
- **Exit quiz:** 5 freshly generated questions, one each from random worlds' templates
- **Journal prompt** (Dotty): "Think of a game you play. Is it fair? Which outcomes would you count to find out?"
- **Summary card:** XP, stars `n/30`, badges `n/8`, strongest world, world to replay
- **Lesson-complete celebration** and **Global Explorer** badge

---

## 12. Success Criteria (v1.0)

| Criterion | Target |
|---|---|
| All 6 phases navigable end-to-end | ✅ Required |
| All 3 simulation stations functional, randomised and complete-able | ✅ Required |
| 100 questions generated per session, none repeated, all verified | ✅ Required |
| Question types T1–T12 implemented (T13 stretch optional) | ✅ Required |
| Gamification (XP, streak, 30 stars, 8 badges, 3-attempt ladder) | ✅ Required |
| World map with 10 worlds and ≥6/10 unlock gate | ✅ Required |
| ElevenLabs narration for all fixed scripts | ✅ Required |
| Narration for generated questions (on-demand + cache + graceful silence) | ✅ Required |
| UI matches reference structure, tokens and layout | ✅ Required |
| Works full-page and inside an iframe on intelliasg.com | ✅ Required |
| Responsive (desktop / tablet / mobile) | ✅ Required |
| WCAG AA, keyboard-complete | ✅ Required |
| Load < 3 s on a mid-range laptop (production build) | ✅ Required |

---

## 13. Out of Scope (v1.0)

- Teacher dashboard, student accounts or cross-device sync
- Multiplayer / class competition
- Experimental probability as a full topic (it appears only as the "connect theory to experiment" bridge)
- Conditional probability formulas, permutations/combinations notation, Bayes' theorem
- Probability distributions, odds notation, betting with money
- Printable worksheets
- Languages other than English (the architecture should not block this later)

---

## 14. Assumptions & Open Items

1. **Hosting URL.** You gave `https://intelliasg.com/courses/grade-3-math` as the upload location. That path names Grade 3, but this module is Grade 8. I could not open that page from here, so I have not matched its layout. Please confirm whether the Grade 8 module has its own path, and whether pages there embed modules in an iframe or link out. The design supports both (Section 10.7).
2. **UI reference.** The live reference site is a client-rendered app, so the visual tokens in Section 10 were taken from its source repository (Tailwind classes and `index.css`), which is the more reliable source. If the live site differs from the repo's latest commit, tell me and I will reconcile.
3. **Curriculum codes.** Section 4 names the frameworks and the scope they have in common, but exact standard codes should be confirmed by the curriculum team, because frameworks place probability in different years.
4. **Audio parity rule.** The pipeline file says narrated text must match the on-screen text exactly. Maths notation (`3/8`, `P(A)`, `%`) can be read badly by a text-to-speech voice, so Section 9.4 proposes a deterministic "spoken form" derived from the on-screen text. If you want literal identical strings only, notation in narrated sentences must be written out in words on screen too.
5. **Audio cost and key safety.** Narrating generated questions means paid ElevenLabs calls at runtime. Decide the monthly budget and whether to cap on-demand narration per student. The API key must live on a server (proxy), never in the browser bundle.
6. **Mascot art.** "Dotty" is a new character (die-faced robot) replacing "Chrono"; Intellia should approve the design, or keep Chrono for brand continuity.

---

**Document Version:** 1.0 | November 2026
**Product:** Intellia — Grade 8 Math, Theoretical Probability
**Lesson Title:** Global Chance Explorers — Theoretical Probability
**Reference UI:** https://grade5-time-intervals.vercel.app/
**Reference Repo:** https://github.com/p1pachare-cloud/Grade5-Time-Intervals
**Audio Pipeline:** ElevenLabs (Alice, `Xb7hH8MSUJpSbSDYk0k2`, `eleven_multilingual_v2`) — per `audio_generation_pipeline.md`
**Hosting target (as provided):** https://intelliasg.com/courses/grade-3-math
