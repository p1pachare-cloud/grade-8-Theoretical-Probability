import { say, ask, celebrate, instruct, think, encourage } from './audio.js';
import { STORY_PANELS } from '../data/storyContent.js';
import { STATIONS } from '../data/stationContent.js';
import { splitSentences } from '../engine/speech.js';

export function wonderNarration() {
  return [
    say('Sarah in London rolls two fair dice.'),
    ask('Mike in New York bets that the total will be 7. Sarah bets that it will be 12. Who has the better chance?'),
    say("Let's discover why — with theoretical probability!"),
  ];
}

export function getStoryNarration(panelIndex) {
  const panel = STORY_PANELS[panelIndex];
  if (!panel) return [];
  return [say(panel.text)];
}

export function stationLearnNarration(stationIdx) {
  const st = STATIONS[stationIdx];
  if (!st) return [];
  return [instruct(st.narration)];
}

export function questionNarration(question) {
  if (!question?.stem) return [];
  return splitSentences(question.stem).map((sentence) => ask(sentence));
}

export function correctNarration() {
  return [celebrate('Amazing! You calculated the probability perfectly!')];
}

export function incorrectNarration(attempt = 1) {
  if (attempt === 1) return [encourage("Not quite! Let's count the outcomes again.")];
  if (attempt === 2) return [encourage('Almost! Check the favourable outcomes and the total.')];
  return [say('Here is how we solve this step by step!')];
}

export function reflectNarration() {
  return [think('What an adventure! Can you tell me one thing you learned about chance today?')];
}

