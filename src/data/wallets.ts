import { assetUrl } from '../lib/assets';

export const WALLET_IDS = ['gcash', 'bank'] as const;
export type WalletId = (typeof WALLET_IDS)[number];

export const WALLET_ACCENTS = ['pine', 'tangerine', 'cobalt', 'crimson', 'rose', 'sky'] as const;
export type WalletAccent = (typeof WALLET_ACCENTS)[number];

export type WalletConfig = {
  id: WalletId;
  name: string;
  accountName: string;
  accountNumber: string;
  secondaryLabel: string;
  secondaryNumber: string;
  note: string;
  accent: WalletAccent;
  qrImage: string | null;
  qrFileName: string;
};

export type WalletSettings = {
  version: 2;
  wallets: WalletConfig[];
};

const DEFAULT_WALLETS: WalletConfig[] = [
  {
    id: 'gcash',
    name: 'GCash',
    accountName: 'Sebastian Lazarte',
    accountNumber: '0908 101 ••••',
    secondaryLabel: '',
    secondaryNumber: '',
    note: 'Scan the GCash QR to send aguinaldo. It comes with a ₱100 preset amount. Salamat po!',
    accent: 'pine',
    qrImage: '/art/qr-gcash-clean.png',
    qrFileName: 'GCash QR · ₱100 preset',
  },
  {
    id: 'bank',
    name: 'GoTyme Bank',
    accountName: 'Sebastian Lazarte',
    accountNumber: '•••••••• 3926',
    secondaryLabel: '',
    secondaryNumber: '',
    note: 'GoTyme Bank via InstaPay — from most Philippine bank apps. Transfer fees may apply.',
    accent: 'cobalt',
    qrImage: '/art/qr-gotyme-clean.png',
    qrFileName: 'GoTyme Bank QR',
  },
];

const BUNDLED_QR_IMAGES: Record<string, string> = {
  '/art/qr-gcash.png': '/art/qr-gcash-clean.png',
  '/art/qr-gcash-clean.png': '/art/qr-gcash-clean.png',
  '/art/qr-gotyme.png': '/art/qr-gotyme-clean.png',
  '/art/qr-gotyme-clean.png': '/art/qr-gotyme-clean.png',
};

export function resolveQrImage(value: string | null): string | null {
  if (!value) {
    return null;
  }
  if (value.startsWith('data:')) {
    return value;
  }
  const bundled = BUNDLED_QR_IMAGES[value];
  return bundled ? assetUrl(bundled) : null;
}

export function getDefaultSettings(): WalletSettings {
  return { version: 2, wallets: DEFAULT_WALLETS.map((wallet) => ({ ...wallet })) };
}

export function cloneSettings(settings: WalletSettings): WalletSettings {
  return { version: 2, wallets: settings.wallets.map((wallet) => ({ ...wallet })) };
}

function cleanText(value: unknown, fallback: string, maxLength: number): string {
  if (typeof value !== 'string') {
    return fallback;
  }
  const trimmed = value.trim().slice(0, maxLength);
  return trimmed.length > 0 ? trimmed : fallback;
}

function optionalText(value: unknown, maxLength: number): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

function cleanAccent(value: unknown, fallback: WalletAccent): WalletAccent {
  return typeof value === 'string' && (WALLET_ACCENTS as readonly string[]).includes(value)
    ? (value as WalletAccent)
    : fallback;
}

function cleanQrImage(value: unknown): string | null {
  if (typeof value === 'string' && BUNDLED_QR_IMAGES[value]) {
    return BUNDLED_QR_IMAGES[value];
  }
  if (
    typeof value === 'string' &&
    /^data:image\/(png|jpeg|webp);base64,/.test(value) &&
    value.length < 2_600_000
  ) {
    return value;
  }
  return null;
}

export function sanitizeWalletSettings(raw: unknown): WalletSettings | null {
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }
  const record = raw as { version?: unknown; wallets?: unknown };
  if (!Array.isArray(record.wallets)) {
    return null;
  }
  const legacy = record.version !== 2;
  const incoming = record.wallets.filter(
    (item): item is Record<string, unknown> =>
      typeof item === 'object' && item !== null && typeof (item as { id?: unknown }).id === 'string',
  );
  if (incoming.length === 0) {
    return null;
  }

  const defaults = DEFAULT_WALLETS;
  const wallets = defaults.map((fallback) => {
    const match = incoming.find((item) => item.id === fallback.id);
    if (!match) {
      return { ...fallback };
    }
    return {
      id: fallback.id,
      name: cleanText(match.name, fallback.name, 28),
      accountName: cleanText(match.accountName, fallback.accountName, 60),
      accountNumber: cleanText(match.accountNumber, fallback.accountNumber, 40),
      secondaryLabel: optionalText(match.secondaryLabel, 28),
      secondaryNumber: optionalText(match.secondaryNumber, 40),
      note: typeof match.note === 'string' ? optionalText(match.note, 160) : fallback.note,
      accent: cleanAccent(match.accent, fallback.accent),
      qrImage:
        cleanQrImage(match.qrImage) ??
        (legacy ? cleanQrImage(fallback.qrImage) : null),
      qrFileName: optionalText(match.qrFileName, 80),
    };
  });

  return { version: 2, wallets };
}

export function parseImportedSettings(text: string): WalletSettings {
  let raw: unknown;
  try {
    raw = JSON.parse(text) as unknown;
  } catch {
    throw new Error('That file is not valid JSON. Export a fresh copy from this drawer and try again.');
  }
  const settings = sanitizeWalletSettings(raw);
  if (!settings) {
    throw new Error('No wallet settings were found. The file should contain a "wallets" list.');
  }
  return settings;
}

export function buildQrPayload(wallet: WalletConfig): string {
  const lines = [
    `${wallet.name.toUpperCase()} · SAMPLE QR`,
    `Account name: ${wallet.accountName}`,
    `Account number: ${wallet.accountNumber}`,
  ];
  if (wallet.secondaryNumber) {
    lines.push(`${wallet.secondaryLabel || 'Alternate'}: ${wallet.secondaryNumber}`);
  }
  lines.push('', 'Sample code only. Replace it with your official wallet QR in Customize.');
  return lines.join('\n');
}
