export const CHORDS = {
  C: { notes: ['C3', 'E3', 'G3', 'C4', 'E4'], bass: 'C2' },
  F: { notes: ['F3', 'A3', 'C4', 'F4', 'A4'], bass: 'F2' },
  G: { notes: ['G3', 'B3', 'D4', 'G4', 'B4'], bass: 'G2' },
  G7: { notes: ['G3', 'B3', 'D4', 'F4', 'G4'], bass: 'G2' },
  Am: { notes: ['A3', 'C4', 'E4', 'A4', 'C5'], bass: 'A2' },
  Dm: { notes: ['D3', 'F3', 'A3', 'D4', 'F4'], bass: 'D2' },
  E7: { notes: ['E3', 'G#3', 'B3', 'D4', 'E4'], bass: 'E2' },
  A7: { notes: ['A3', 'C#4', 'E4', 'G4', 'A4'], bass: 'A2' },
} as const;

export type ChordName = keyof typeof CHORDS;

const SEMITONES: Record<string, number> = {
  C: 0,
  'C#': 1,
  Db: 1,
  D: 2,
  'D#': 3,
  Eb: 3,
  E: 4,
  F: 5,
  'F#': 6,
  Gb: 6,
  G: 7,
  'G#': 8,
  Ab: 8,
  A: 9,
  'A#': 10,
  Bb: 10,
  B: 11,
};

export function noteToMidi(note: string): number {
  const match = /^([A-G][#b]?)(-?\d)$/.exec(note.trim());
  if (!match) {
    throw new Error(`Unknown note: ${note}`);
  }
  const semitone = SEMITONES[match[1]];
  if (semitone === undefined) {
    throw new Error(`Unknown note: ${note}`);
  }
  const octave = Number(match[2]);
  return 12 * (octave + 1) + semitone;
}

export function midiToFreq(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}

export function noteToFreq(note: string): number {
  return midiToFreq(noteToMidi(note));
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function isChordName(value: string): value is ChordName {
  return Object.prototype.hasOwnProperty.call(CHORDS, value);
}
