export const NOTE_STAMPS = ['parol', 'bell', 'holly', 'star'] as const;
export type NoteStamp = (typeof NOTE_STAMPS)[number];

export const NOTE_INKS = ['crimson', 'cobalt', 'pine', 'tangerine'] as const;
export type NoteInk = (typeof NOTE_INKS)[number];

export type GuestNote = {
  id: string;
  name: string;
  message: string;
  stamp: NoteStamp;
  ink: NoteInk;
  createdAt: string;
};

export const MAX_NOTES = 30;
export const MAX_NAME = 28;
export const MAX_MESSAGE = 120;

export const SEED_NOTES: GuestNote[] = [
  {
    id: 'seed-mimie',
    name: 'Mimie R.',
    message: 'Ang ganda ng mga parol! Maligayang Pasko sa inyong lahat.',
    stamp: 'parol',
    ink: 'crimson',
    createdAt: '2026-12-23T08:10:00+08:00',
  },
  {
    id: 'seed-neighbors',
    name: 'The Neighbors',
    message: 'Tok tok tok! Open up, we brought puto bumbong.',
    stamp: 'holly',
    ink: 'pine',
    createdAt: '2026-12-22T21:15:00+08:00',
  },
  {
    id: 'seed-joy',
    name: 'Ate Joy',
    message: 'Simbang Gabi, tapos na! See you at the next kanto.',
    stamp: 'star',
    ink: 'cobalt',
    createdAt: '2026-12-22T05:40:00+08:00',
  },
  {
    id: 'seed-migs',
    name: 'Kuya Migs',
    message: 'Jingle Bells please! Po-sibling on duty tonight.',
    stamp: 'bell',
    ink: 'tangerine',
    createdAt: '2026-12-21T20:05:00+08:00',
  },
  {
    id: 'seed-baby',
    name: 'Tita Baby',
    message: 'Narinig ko na ang mga boses sa kanto. Aguinaldo coming right up!',
    stamp: 'parol',
    ink: 'crimson',
    createdAt: '2026-12-20T19:20:00+08:00',
  },
];

export function getSeedNotes(): GuestNote[] {
  return SEED_NOTES.map((note) => ({ ...note }));
}

function isStamp(value: unknown): value is NoteStamp {
  return typeof value === 'string' && (NOTE_STAMPS as readonly string[]).includes(value);
}

function isInk(value: unknown): value is NoteInk {
  return typeof value === 'string' && (NOTE_INKS as readonly string[]).includes(value);
}

export function sanitizeNotes(raw: unknown): GuestNote[] | null {
  if (!Array.isArray(raw)) {
    return null;
  }
  const notes: GuestNote[] = [];
  for (const item of raw) {
    if (typeof item !== 'object' || item === null) {
      continue;
    }
    const record = item as Record<string, unknown>;
    const name = typeof record.name === 'string' ? record.name.trim().slice(0, MAX_NAME) : '';
    const message =
      typeof record.message === 'string' ? record.message.trim().slice(0, MAX_MESSAGE) : '';
    if (!name || !message) {
      continue;
    }
    const created = typeof record.createdAt === 'string' ? new Date(record.createdAt) : new Date();
    notes.push({
      id:
        typeof record.id === 'string' && record.id.length > 0 && record.id.length <= 80
          ? record.id
          : `note-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name,
      message,
      stamp: isStamp(record.stamp) ? record.stamp : 'parol',
      ink: isInk(record.ink) ? record.ink : 'crimson',
      createdAt: Number.isNaN(created.getTime()) ? new Date().toISOString() : created.toISOString(),
    });
    if (notes.length >= MAX_NOTES) {
      break;
    }
  }
  return notes;
}

export function makeNoteId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `note-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
