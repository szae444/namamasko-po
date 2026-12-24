const PREFIX = 'namamasko.v1';

export const STORAGE_KEYS = {
  wallets: `${PREFIX}.wallets`,
  notes: `${PREFIX}.notes`,
  snow: `${PREFIX}.snow`,
  volume: `${PREFIX}.volume`,
} as const;

export function readJson<T>(key: string, validate: (raw: unknown) => T | null): T | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    const stored = window.localStorage.getItem(key);
    if (!stored) {
      return null;
    }
    return validate(JSON.parse(stored) as unknown);
  } catch {
    return null;
  }
}

export function writeJson(key: string, value: unknown): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function readSnowPreference(): boolean | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    const stored = window.localStorage.getItem(STORAGE_KEYS.snow);
    if (stored === 'on') {
      return true;
    }
    if (stored === 'off') {
      return false;
    }
    return null;
  } catch {
    return null;
  }
}

export function writeSnowPreference(on: boolean): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEYS.snow, on ? 'on' : 'off');
  } catch {
    return;
  }
}

export function readVolumePreference(): number {
  if (typeof window === 'undefined') {
    return 0.72;
  }
  try {
    const stored = window.localStorage.getItem(STORAGE_KEYS.volume);
    const parsed = stored === null ? Number.NaN : Number(stored);
    return Number.isFinite(parsed) && parsed >= 0 && parsed <= 1 ? parsed : 0.72;
  } catch {
    return 0.72;
  }
}

export function writeVolumePreference(volume: number): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEYS.volume, String(Math.max(0, Math.min(1, volume))));
  } catch {
    return;
  }
}
