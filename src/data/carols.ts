import { isChordName, type ChordName } from '../lib/music';

export type MelodyEvent = { beat: number; dur: number; note: string };
export type ChordEvent = { beat: number; dur: number; chord: ChordName };
export type SyncedLine = { text: string; start: number; end: number };
export type CarolArt = 'bell' | 'parol' | 'silent' | 'carolers';
export type CarolAccent = 'crimson' | 'pine' | 'cobalt' | 'tangerine';

type BellsConfig = {
  fromBeat: number;
  toBeat: number;
  every: number;
  offset?: number;
  gain?: number;
};

export type Carol = {
  id: string;
  title: string;
  kicker: string;
  blurb: string;
  art: CarolArt;
  accent: CarolAccent;
  bpm: number;
  spb: number;
  totalBeats: number;
  duration: number;
  lines: SyncedLine[];
  melody: MelodyEvent[];
  chords: ChordEvent[];
  bells?: BellsConfig;
  pad?: boolean;
  guitarGain: number;
};

type RawLine = [text: string, startBeat: number, endBeat: number];

type CarolInput = Omit<Carol, 'spb' | 'duration' | 'lines'> & {
  rawLines: RawLine[];
};

function melody(startBeat: number, pattern: string): MelodyEvent[] {
  let beat = startBeat;
  const events: MelodyEvent[] = [];
  for (const token of pattern.trim().split(/\s+/)) {
    const [name, durationToken] = token.split('/');
    const dur = durationToken ? Number(durationToken) : 1;
    if (!Number.isFinite(dur) || dur <= 0) {
      throw new Error(`Bad note duration in "${token}"`);
    }
    if (name.toLowerCase() !== 'r') {
      events.push({ beat, dur, note: name });
    }
    beat += dur;
  }
  return events;
}

function harmony(startBeat: number, pattern: string): ChordEvent[] {
  let beat = startBeat;
  const events: ChordEvent[] = [];
  for (const token of pattern.trim().split(/\s+/)) {
    const [name, durationToken] = token.split('/');
    const dur = durationToken ? Number(durationToken) : 1;
    if (!isChordName(name)) {
      throw new Error(`Unknown chord "${name}"`);
    }
    events.push({ beat, dur, chord: name });
    beat += dur;
  }
  return events;
}

function buildCarol(input: CarolInput): Carol {
  const spb = 60 / input.bpm;
  const { rawLines, ...rest } = input;
  return {
    ...rest,
    spb,
    duration: input.totalBeats * spb + 1.5,
    lines: rawLines.map(([text, startBeat, endBeat]) => ({
      text,
      start: startBeat * spb,
      end: endBeat * spb,
    })),
  };
}

const jingleBells = buildCarol({
  id: 'jingle-bells',
  title: 'Jingle Bells',
  kicker: 'Traditional · C major · 4/4 · 136 bpm',
  blurb:
    'A one-horse open sleigh, set to music-box chimes, a brisk strum, and a little sleigh-bell shimmy.',
  art: 'bell',
  accent: 'crimson',
  bpm: 136,
  totalBeats: 76,
  guitarGain: 1,
  bells: { fromBeat: 0, toBeat: 74, every: 1, offset: 0.5, gain: 0.62 },
  rawLines: [
    ['Dashing through the snow', 8, 16],
    ['In a one-horse open sleigh', 16, 24],
    ["O'er the fields we go", 24, 32],
    ['Laughing all the way, ha ha ha!', 32, 40],
    ['Jingle bells, jingle bells', 40, 44],
    ['Jingle all the way!', 44, 48],
    ['Oh, what fun it is to ride', 48, 52],
    ['In a one-horse open sleigh, hey!', 52, 56],
    ['Jingle bells, jingle bells', 56, 60],
    ['Jingle all the way!', 60, 64],
    ['Oh, what fun it is to ride', 64, 68],
    ['In a one-horse open sleigh!', 68, 72],
  ],
  melody: [
    ...melody(8, 'E4/1 E4/1 E4/2 E4/1 E4/1 E4/2'),
    ...melody(16, 'E4/1 G4/1 C4/1 D4/1 E4/4'),
    ...melody(24, 'F4/1 F4/1 F4/1 F4/1 F4/1 E4/1 E4/2'),
    ...melody(32, 'E4/1 D4/1 D4/1 E4/1 D4/2 G4/2'),
    ...melody(40, 'E4/0.5 E4/0.5 E4/1 E4/0.5 E4/0.5 E4/1'),
    ...melody(44, 'E4/0.5 G4/0.5 C4/0.5 D4/0.5 E4/2'),
    ...melody(48, 'F4/0.5 F4/0.5 F4/0.5 F4/0.5 F4/0.5 E4/0.5 E4/0.5 E4/0.5'),
    ...melody(52, 'E4/0.5 D4/0.5 D4/0.5 E4/0.5 D4/1 G4/1'),
    ...melody(56, 'E4/0.5 E4/0.5 E4/1 E4/0.5 E4/0.5 E4/1'),
    ...melody(60, 'E4/0.5 G4/0.5 C4/0.5 D4/0.5 E4/2'),
    ...melody(64, 'F4/0.5 F4/0.5 F4/0.5 F4/0.5 F4/0.5 E4/0.5 E4/0.5 E4/0.5'),
    ...melody(68, 'G4/0.5 G4/0.5 F4/0.5 D4/0.5 C4/2'),
  ],
  chords: [
    ...harmony(0, 'C/4 G/4'),
    ...harmony(8, 'C/4 C/4'),
    ...harmony(16, 'C/4 C/4'),
    ...harmony(24, 'F/4 C/4'),
    ...harmony(32, 'Dm/4 G/4'),
    ...harmony(40, 'C/4'),
    ...harmony(44, 'C/4'),
    ...harmony(48, 'F/2 C/2'),
    ...harmony(52, 'Dm/2 G/2'),
    ...harmony(56, 'C/4'),
    ...harmony(60, 'C/4'),
    ...harmony(64, 'F/2 C/2'),
    ...harmony(68, 'G/2 C/2'),
    ...harmony(72, 'C/4'),
  ],
});

const weWishYou = buildCarol({
  id: 'we-wish-you',
  title: 'We Wish You a Merry Christmas',
  kicker: 'Traditional English carol · C major · 3/4 · 120 bpm',
  blurb:
    'Three wishes, one happy New Year, and a warm little waltz with a soft string halo underneath.',
  art: 'parol',
  accent: 'pine',
  bpm: 120,
  totalBeats: 75,
  guitarGain: 0.82,
  pad: true,
  bells: { fromBeat: 6, toBeat: 69, every: 1, offset: 0.5, gain: 0.4 },
  rawLines: [
    ['We wish you a merry Christmas', 6, 12],
    ['We wish you a merry Christmas', 12, 18],
    ['We wish you a merry Christmas', 18, 24],
    ['And a happy New Year!', 24, 30],
    ['Good tidings we bring to you and your kin', 30, 36],
    ['Good tidings for Christmas', 36, 39],
    ['And a happy New Year!', 39, 45],
    ['We wish you a merry Christmas', 45, 51],
    ['We wish you a merry Christmas', 51, 57],
    ['We wish you a merry Christmas', 57, 63],
    ['And a happy New Year!', 63, 69],
  ],
  melody: [
    ...melody(6, 'G4/1 C5/0.5 C5/0.5 D5/0.5 C5/0.5 B4/0.5 A4/0.5 A4/2'),
    ...melody(12, 'A4/1 D5/0.5 D5/0.5 E5/0.5 D5/0.5 C5/0.5 B4/0.5 G4/2'),
    ...melody(18, 'G4/1 E5/0.5 E5/0.5 F5/0.5 E5/0.5 D5/0.5 C5/0.5 A4/2'),
    ...melody(24, 'G4/0.5 G4/0.5 A4/1 D5/1 B4/0.5 C5/2.5'),
    ...melody(30, 'G4/0.5 C5/0.5 C5/0.5 C5/0.5 B4/0.5 B4/0.5 C5/0.5 B4/0.5 A4/0.5 G4/1.5'),
    ...melody(36, 'D5/0.5 E5/0.5 D5/0.5 D5/0.5 C5/0.5 C5/0.5'),
    ...melody(39, 'G5/0.5 G4/0.5 G4/0.5 A4/0.5 D5/0.5 B4/0.5 C5/3'),
    ...melody(45, 'G4/1 C5/0.5 C5/0.5 D5/0.5 C5/0.5 B4/0.5 A4/0.5 A4/2'),
    ...melody(51, 'A4/1 D5/0.5 D5/0.5 E5/0.5 D5/0.5 C5/0.5 B4/0.5 G4/2'),
    ...melody(57, 'G4/1 E5/0.5 E5/0.5 F5/0.5 E5/0.5 D5/0.5 C5/0.5 A4/2'),
    ...melody(63, 'G4/0.5 G4/0.5 A4/1 D5/1 B4/0.5 C5/2.5'),
  ],
  chords: [
    ...harmony(0, 'G/3 C/3'),
    ...harmony(6, 'C/3 C/3'),
    ...harmony(12, 'F/3 G/3'),
    ...harmony(18, 'C/3 Am/3'),
    ...harmony(24, 'G/3 C/3'),
    ...harmony(30, 'C/3 G/3'),
    ...harmony(36, 'G/3'),
    ...harmony(39, 'C/3 C/3'),
    ...harmony(45, 'C/3 C/3'),
    ...harmony(51, 'F/3 G/3'),
    ...harmony(57, 'C/3 Am/3'),
    ...harmony(63, 'G/3 C/3'),
    ...harmony(69, 'C/3 C/3'),
  ],
});

const silentNight = buildCarol({
  id: 'silent-night',
  title: 'Silent Night',
  kicker: 'Gruber & Mohr · C major · 3/4 · 80 bpm',
  blurb:
    'A lullaby for the quiet part of the night: music box, brushed strings, and only a whisper of bells.',
  art: 'silent',
  accent: 'cobalt',
  bpm: 80,
  totalBeats: 84,
  guitarGain: 0.6,
  pad: true,
  bells: { fromBeat: 6, toBeat: 78, every: 3, offset: 1.5, gain: 0.16 },
  rawLines: [
    ['Silent night,', 6, 12],
    ['holy night!', 12, 18],
    ['All is calm,', 18, 24],
    ['all is bright', 24, 30],
    ['Round yon Virgin, Mother and Child,', 30, 42],
    ['Holy infant so tender and mild,', 42, 54],
    ['Sleep in heavenly peace,', 54, 66],
    ['Sleep in heavenly peace.', 66, 78],
  ],
  melody: [
    ...melody(6, 'G4/1 A4/1 G4/1 E4/3'),
    ...melody(12, 'G4/1 A4/1 G4/1 E4/3'),
    ...melody(18, 'D5/1 D5/1 B4/4'),
    ...melody(24, 'C5/1 C5/1 G4/4'),
    ...melody(30, 'A4/1 A4/1 C5/1 B4/1 A4/2 G4/1 A4/1 G4/1 E4/3'),
    ...melody(42, 'A4/1 A4/1 C5/1 B4/1 A4/2 G4/1 A4/1 G4/1 E4/3'),
    ...melody(54, 'D5/1 D5/1 F5/1 D5/1 B4/2 C5/3 E5/3'),
    ...melody(66, 'C5/1 G4/1 E4/1 G4/1 F4/1 D4/1 C4/6'),
  ],
  chords: [
    ...harmony(0, 'C/6'),
    ...harmony(6, 'C/6'),
    ...harmony(12, 'C/6'),
    ...harmony(18, 'G7/6'),
    ...harmony(24, 'C/3 G7/3'),
    ...harmony(30, 'F/6 C/6'),
    ...harmony(42, 'F/6 C/6'),
    ...harmony(54, 'G7/6 C/6'),
    ...harmony(66, 'C/3 G7/3 C/6'),
    ...harmony(78, 'C/6'),
  ],
});

const angPasko = buildCarol({
  id: 'ang-pasko',
  title: 'Ang Pasko Ay Sumapit',
  kicker: 'Levi Celerio / Vicente Rubi · A minor · 4/4 · 116 bpm',
  blurb:
    'The Filipino Christmas march — from Simbang Gabi to the New Year, with a major-key lift for “Bagong Taon.”',
  art: 'carolers',
  accent: 'tangerine',
  bpm: 116,
  totalBeats: 60,
  guitarGain: 0.9,
  bells: { fromBeat: 0, toBeat: 58, every: 1, offset: 0.5, gain: 0.55 },
  rawLines: [
    ['Ang Pasko ay sumapit', 4, 8],
    ['Tayo ay mangagsi-awit', 8, 12],
    ['Ng magagandang himig', 12, 16],
    ['Dahil sa Diyos ay pag-ibig', 16, 20],
    ['Bagong taon ay magbagong-buhay', 20, 24],
    ['Nang lumigaya ang ating bayan', 24, 28],
    ["Tayo'y magsikap upang makamtan", 28, 32],
    ['Natin ang kasaganaan', 32, 36],
    ['Ang Pasko ay sumapit', 36, 40],
    ['Tayo ay mangagsi-awit', 40, 44],
    ['Ng magandang umaga', 44, 48],
    ['Magandang umaga po!', 48, 52],
    ['Magandang umaga po!', 52, 56],
  ],
  melody: [
    ...melody(4, 'A4/0.5 C5/0.5 B4/0.5 A4/0.5 E4/0.5 A4/1.5'),
    ...melody(8, 'E4/0.5 G4/0.5 G4/0.5 F4/0.5 E4/0.5 A4/1.5'),
    ...melody(12, 'C5/0.5 C5/0.5 B4/0.5 A4/0.5 G4/0.5 A4/1.5'),
    ...melody(16, 'A4/0.5 G4/0.5 F4/0.5 E4/0.5 D4/0.5 E4/1.5'),
    ...melody(20, 'G4/0.5 G4/0.5 A4/0.5 B4/0.5 C5/0.5 B4/0.5 A4/0.5 G4/0.5'),
    ...melody(24, 'E4/0.5 G4/0.5 G4/0.5 A4/0.5 B4/0.5 A4/1.5'),
    ...melody(28, 'C5/0.5 C5/0.5 D5/0.5 C5/0.5 B4/0.5 A4/0.5 G4/0.5 A4/0.5'),
    ...melody(32, 'B4/0.5 B4/0.5 C5/0.5 B4/0.5 A4/0.5 E4/1.5'),
    ...melody(36, 'A4/0.5 C5/0.5 B4/0.5 A4/0.5 E4/0.5 A4/1.5'),
    ...melody(40, 'E4/0.5 G4/0.5 G4/0.5 F4/0.5 E4/0.5 A4/1.5'),
    ...melody(44, 'C5/0.5 C5/0.5 B4/0.5 A4/0.5 G4/0.5 A4/1.5'),
    ...melody(48, 'A4/0.5 C5/0.5 B4/0.5 A4/0.5 E4/0.5 A4/1.5'),
    ...melody(52, 'A4/0.5 C5/0.5 B4/0.5 A4/0.5 E4/0.5 A4/1.5'),
    ...melody(56, 'E5/0.5 D5/0.5 C5/0.5 G4/0.5 A4/0.5 B4/0.5 C5/1.5'),
  ],
  chords: [
    ...harmony(0, 'Am/4'),
    ...harmony(4, 'Am/4'),
    ...harmony(8, 'Am/4'),
    ...harmony(12, 'Dm/4'),
    ...harmony(16, 'Am/2 E7/2'),
    ...harmony(20, 'C/4'),
    ...harmony(24, 'C/2 G/2'),
    ...harmony(28, 'F/2 C/2'),
    ...harmony(32, 'Am/2 E7/2'),
    ...harmony(36, 'Am/4'),
    ...harmony(40, 'Am/4'),
    ...harmony(44, 'F/2 C/2'),
    ...harmony(48, 'Dm/2 Am/2'),
    ...harmony(52, 'Am/2 C/2'),
    ...harmony(56, 'C/4'),
  ],
});

export const CAROLS: Carol[] = [jingleBells, weWishYou, silentNight, angPasko];

export const CAROL_BY_ID: Record<string, Carol> = Object.fromEntries(
  CAROLS.map((carol) => [carol.id, carol]),
);
