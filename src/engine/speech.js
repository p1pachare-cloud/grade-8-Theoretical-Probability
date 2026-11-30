const ONES = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen',
  'seventeen', 'eighteen', 'nineteen',
];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

export function numToWords(n) {
  if (!Number.isFinite(n) || n < 0) return String(n);
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '');
  if (n < 1000) return ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + numToWords(n % 100) : '');
  if (n < 10000) return numToWords(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? ' ' + numToWords(n % 1000) : '');
  return String(n);
}

const DEN = {
  2: ['half', 'halves'],
  3: ['third', 'thirds'],
  4: ['quarter', 'quarters'],
  5: ['fifth', 'fifths'],
  6: ['sixth', 'sixths'],
  7: ['seventh', 'sevenths'],
  8: ['eighth', 'eighths'],
  9: ['ninth', 'ninths'],
  10: ['tenth', 'tenths'],
  12: ['twelfth', 'twelfths'],
};

export function fracWords(n, d) {
  return DEN[d]
    ? `${numToWords(n)} ${DEN[d][n === 1 ? 0 : 1]}`
    : `${numToWords(n)} out of ${numToWords(d)}`;
}

export function toSpeech(text) {
  if (!text) return '';
  return String(text)
    .replace(/P\(([^)]+)\)/g, 'the probability of $1')
    .replace(/\bP\b/g, 'the probability')
    .replace(/(\d+)\s*\/\s*(\d+)/g, (_, a, b) => fracWords(+a, +b))
    .replace(/(\d+)\.(\d+)/g, (_, i, f) => `${numToWords(+i)} point ${[...f].map((c) => ONES[+c]).join(' ')}`)
    .replace(/(\d+)\s*%/g, (_, n) => `${numToWords(+n)} percent`)
    .replace(/(\d+)\s*°/g, (_, n) => `${numToWords(+n)} degrees`)
    .replace(/=/g, ' equals ')
    .replace(/×/g, ' times ')
    .replace(/÷/g, ' divided by ')
    .replace(/[−–]/g, ' minus ')
    .replace(/\b(\d{1,4})\b/g, (_, n) => numToWords(+n))
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,?!])/g, '$1')
    .trim()
    .replace(/^./, (c) => c.toUpperCase());
}

export function splitSentences(text) {
  if (!text) return [];
  return text
    .split(/(?<=[.?!])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

