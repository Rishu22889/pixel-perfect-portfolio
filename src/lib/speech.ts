/** A sample sentence and a synthetic voice. Illustration only, not output from SarvaVaani. */

export interface Chunk {
  text: string;
  start: number;
  end: number;
}

export const DURATION = 7;
export const SPEECH_END = 4;

export const hindi: (Chunk & { syllables: number })[] = [
  { text: "मैं", start: 0.15, end: 0.42, syllables: 1 },
  { text: "कल", start: 0.6, end: 0.95, syllables: 1 },
  { text: "meeting के लिए", start: 1.15, end: 2.15, syllables: 5 },
  { text: "दिल्ली", start: 2.35, end: 2.85, syllables: 2 },
  { text: "जा रहा हूँ", start: 3.0, end: 3.8, syllables: 4 },
];

export type Order = "natural" | "monotonic";

/** Each English chunk points at the Hindi chunk it depends on. */
const english: Record<Order, { text: string; from: number }[]> = {
  natural: [
    { text: "I", from: 0 },
    { text: "am going", from: 4 },
    { text: "to Delhi", from: 3 },
    { text: "for a meeting", from: 2 },
    { text: "tomorrow", from: 1 },
  ],
  monotonic: [
    { text: "Tomorrow", from: 1 },
    { text: "for a meeting", from: 2 },
    { text: "I'm going", from: 4 },
    { text: "to Delhi", from: 3 },
  ],
};

const REACTION = 0.1;

/** A chunk can be spoken only after its Hindi has been heard and the chunk before it is finished. */
export function schedule(order: Order) {
  let clock = 0;
  return english[order].map(({ text, from }) => {
    const heard = hindi[from].end;
    const start = Math.max(clock, heard + REACTION);
    clock = start + 0.14 + text.length * 0.055;
    return { text, from, start, end: clock, wait: start - heard };
  });
}

export const meanWait = (order: Order) => {
  const chunks = schedule(order);
  return chunks.reduce((sum, c) => sum + c.wait, 0) / chunks.length;
};

export const SAMPLE_RATE = 8000;

/** First three formants, in Hz, for a handful of vowels. */
const VOWELS = [
  [660, 1700, 2400],
  [570, 1000, 2400],
  [300, 2250, 3000],
  [480, 1900, 2500],
  [730, 1150, 2450],
  [310, 900, 2250],
];

export function synthesize() {
  const out = new Float32Array(SAMPLE_RATE * SPEECH_END);
  let phase = 0;
  let seed = 7;
  let vowel = 0;
  for (const { start, end, syllables } of hindi) {
    const length = (end - start) / syllables;
    for (let s = 0; s < syllables; s++, vowel++) {
      const formants = VOWELS[vowel % VOWELS.length];
      const from = Math.floor((start + s * length) * SAMPLE_RATE);
      const count = Math.floor(length * SAMPLE_RATE);
      for (let i = 0; i < count && from + i < out.length; i++) {
        const p = i / count;
        const pitch = 150 - 30 * ((start + s * length) / SPEECH_END) + 14 * Math.sin(p * Math.PI);
        phase += (2 * Math.PI * pitch) / SAMPLE_RATE;
        let voiced = 0;
        for (let h = 1; h * pitch < SAMPLE_RATE / 2; h++) {
          const f = h * pitch;
          let gain = 0;
          for (let k = 0; k < 3; k++) gain += Math.exp(-(((f - formants[k]) / (90 + 50 * k)) ** 2)) / (k + 1);
          voiced += gain * Math.sin(phase * h);
        }
        seed = (seed * 16807) % 2147483647;
        const noise = p < 0.18 ? (seed / 1073741823.5 - 1) * 0.5 * (1 - p / 0.18) : 0;
        out[from + i] = (voiced * Math.sin(Math.PI * p) ** 0.7 + noise) * 0.4;
      }
    }
  }
  return out;
}

/** In-place radix-2 FFT. Length must be a power of two. */
export function fft(re: Float32Array, im: Float32Array) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const step = (-2 * Math.PI) / len;
    for (let i = 0; i < n; i += len) {
      for (let k = 0; k < len / 2; k++) {
        const wr = Math.cos(step * k);
        const wi = Math.sin(step * k);
        const a = i + k;
        const b = a + len / 2;
        const xr = re[b] * wr - im[b] * wi;
        const xi = re[b] * wi + im[b] * wr;
        re[b] = re[a] - xr;
        im[b] = im[a] - xi;
        re[a] += xr;
        im[a] += xi;
      }
    }
  }
}

/** Short-time Fourier transform. Returns one row of 0..1 levels per frame, low frequency first. */
export function spectrogram(signal: Float32Array, size = 256, hop = 64) {
  const frames: Float32Array[] = [];
  for (let at = 0; at + size <= signal.length; at += hop) {
    const re = new Float32Array(size);
    const im = new Float32Array(size);
    for (let i = 0; i < size; i++) re[i] = signal[at + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (size - 1)));
    fft(re, im);
    const row = new Float32Array(size / 2);
    for (let i = 0; i < row.length; i++) {
      const db = 20 * Math.log10(Math.hypot(re[i], im[i]) + 1e-6);
      row[i] = Math.min(1, Math.max(0, (db + 22) / 52));
    }
    frames.push(row);
  }
  return frames;
}

const RAMP = [
  [7, 9, 20],
  [58, 36, 148],
  [64, 104, 255],
  [70, 214, 245],
  [240, 252, 255],
];

/** The site's one gradient: quiet to loud. */
export function heat(level: number): [number, number, number] {
  const x = Math.min(0.9999, Math.max(0, level)) * (RAMP.length - 1);
  const i = Math.floor(x);
  const f = x - i;
  return [0, 1, 2].map((c) => Math.round(RAMP[i][c] * (1 - f) + RAMP[i + 1][c] * f)) as [number, number, number];
}
