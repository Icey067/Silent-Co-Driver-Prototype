// Stress palette anchors: calm (0) → nominal (5) → critical (10)
const ANCHORS: Array<{ at: number; hex: [number, number, number] }> = [
  { at: 0, hex: [0x22, 0xc5, 0x5e] }, // green-500
  { at: 3, hex: [0xa3, 0xe6, 0x35] }, // lime-400
  { at: 5, hex: [0xfa, 0xcc, 0x15] }, // yellow-400
  { at: 7, hex: [0xf9, 0x73, 0x16] }, // orange-500
  { at: 10, hex: [0xef, 0x44, 0x44] }, // red-500
];

const lerp = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);

const toHex = (rgb: [number, number, number]) =>
  '#' + rgb.map((c) => c.toString(16).padStart(2, '0')).join('');

/**
 * Maps a 1–10 stress score onto a continuous green→red scale.
 * Replaces the old three-band lookup so the gauge reads smoothly.
 */
export const getStressColor = (score: number = 0): string => {
  const s = Math.max(0, Math.min(10, Number(score) || 0));

  for (let i = 0; i < ANCHORS.length - 1; i++) {
    const a = ANCHORS[i];
    const b = ANCHORS[i + 1];
    if (s >= a.at && s <= b.at) {
      const t = (s - a.at) / (b.at - a.at);
      return toHex([
        lerp(a.hex[0], b.hex[0], t),
        lerp(a.hex[1], b.hex[1], t),
        lerp(a.hex[2], b.hex[2], t),
      ]);
    }
  }
  return '#ef4444';
};

export type StressLevel = 'CALM' | 'NOMINAL' | 'ELEVATED' | 'CRITICAL';

/** Coarse label for pills/badges derived from the raw score. */
export const getStressLevel = (score: number = 0): StressLevel => {
  const s = Number(score) || 0;
  if (s >= 7) return 'CRITICAL';
  if (s >= 4) return 'ELEVATED';
  if (s >= 2) return 'NOMINAL';
  return 'CALM';
};
