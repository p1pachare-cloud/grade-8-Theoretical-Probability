import audioMap from './audioMap.js';
import { hash32 } from '../engine/rng.js';
import { toSpeech, splitSentences } from '../engine/speech.js';

export const say = (text) => ({ text: toSpeech(text), style: 'statement' });
export const ask = (text) => ({ text: toSpeech(text), style: 'question' });
export const cheer = (text) => ({ text: toSpeech(text), style: 'celebration' });
export const celebrate = (text) => ({ text: toSpeech(text), style: 'celebration' });
export const emphasize = (text) => ({ text: toSpeech(text), style: 'emphasis' });
export const think = (text) => ({ text: toSpeech(text), style: 'thinking' });
export const instruct = (text) => ({ text: toSpeech(text), style: 'instruction' });
export const encourage = (text) => ({ text: toSpeech(text), style: 'encouragement' });

let currentAudio = null;
let queueToken = null;
let activeAbort = null;
let audioCtx = null;
const memCache = new Map();

function b64url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function resolveAudioUrl(text, style, signal) {
  const key = text.trim();
  if (!key) return null;
  if (audioMap[key]) return audioMap[key];

  const normKey = Object.keys(audioMap).find((k) => k.trim().toLowerCase() === key.toLowerCase());
  if (normKey) return audioMap[normKey];

  const hash = hash32(`${style}::${key}`).toString(36);
  if (memCache.has(hash)) return memCache.get(hash);

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    if (signal) {
      signal.addEventListener('abort', () => controller.abort(), { once: true });
    }
    const res = await fetch(`/api/tts?s=${encodeURIComponent(style)}&h=${hash}&t=${b64url(key)}`, {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    memCache.set(hash, url);
    return url;
  } catch {
    return null;
  }
}

export function stopNarration() {
  queueToken = Symbol('stopped');
  if (activeAbort) {
    try {
      activeAbort.abort();
    } catch {}
    activeAbort = null;
  }
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch {}
    currentAudio = null;
  }
}

export async function narrate(segments, enabled = true, onUnavailable = null) {
  stopNarration();
  if (!enabled || !segments || segments.length === 0) return;

  const myToken = Symbol('queue');
  queueToken = myToken;
  activeAbort = new AbortController();
  const signal = activeAbort.signal;

  for (let i = 0; i < segments.length; i++) {
    if (queueToken !== myToken) return;
    const seg = segments[i];
    if (!seg?.text) continue;

    // Eagerly prefetch next segment
    if (i + 1 < segments.length && segments[i + 1]?.text) {
      resolveAudioUrl(segments[i + 1].text, segments[i + 1].style || 'statement', signal).catch(() => {});
    }

    const url = await resolveAudioUrl(seg.text, seg.style || 'statement', signal);
    if (queueToken !== myToken) return;
    if (!url) {
      if (onUnavailable) onUnavailable(true);
      continue;
    }
    if (onUnavailable) onUnavailable(false);

    await new Promise((resolve) => {
      if (queueToken !== myToken) return resolve();
      const audio = new Audio(url);
      currentAudio = audio;
      audio.onended = () => resolve();
      audio.onerror = () => resolve();
      audio.play().catch(() => resolve());
    });
  }
}

export function prefetchQuestionAudio(question) {
  if (!question?.speech) return;
  const first = splitSentences(question.speech)[0];
  if (first) {
    resolveAudioUrl(first, 'question').catch(() => {});
  }
}

function getAudioCtx() {
  if (!audioCtx && typeof window !== 'undefined') {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  return audioCtx;
}

export function playClick() {
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.setValueAtTime(520, ctx.currentTime);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.06);
  } catch {}
}

export function playChime() {
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.08);
      gain.gain.setValueAtTime(0.08, ctx.currentTime + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.08 + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.08);
      osc.stop(ctx.currentTime + i * 0.08 + 0.25);
    });
  } catch {}
}

export function playBuzz() {
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(140, ctx.currentTime + 0.2);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.22);
  } catch {}
}

