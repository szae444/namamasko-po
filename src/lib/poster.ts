import * as QRCode from 'qrcode';
import {
  buildQrPayload,
  resolveQrImage,
  type WalletAccent,
  type WalletConfig,
} from '../data/wallets';
import { maskAccount } from './format';

const W = 1240;
const H = 1754;

const INK = '#1a1916';
const PAPER = '#f5f0e1';
const OFFWHITE = '#fbf8f1';
const SOFT = '#4a473f';
const MOSS = '#6e7f34';
const CRIMSON = '#d93025';
const MUSTARD = '#e5a93b';
const MUSTARD_LIGHT = '#f7d289';

const ACCENT_HEX: Record<WalletAccent, string> = {
  pine: '#257f5c',
  tangerine: '#eb7a34',
  cobalt: '#2b4ee0',
  crimson: '#d93025',
  rose: '#e28aa5',
  sky: '#8fb2d1',
};

const ACCENT_DARK_TEXT: ReadonlySet<WalletAccent> = new Set(['rose', 'sky', 'tangerine']);

type LetterSpacedContext = CanvasRenderingContext2D & { letterSpacing?: string };

function setTracking(ctx: CanvasRenderingContext2D, value: string): void {
  (ctx as LetterSpacedContext).letterSpacing = value;
}

function trackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  align: CanvasTextAlign,
  tracking: string,
): void {
  ctx.textAlign = align;
  setTracking(ctx, tracking);
  ctx.fillText(text, x, y);
  setTracking(ctx, '0px');
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('The QR image could not be loaded for the poster.'));
    img.src = src;
  });
}

function drawStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, fill: string): void {
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const angle = ((i * 45 - 90) * Math.PI) / 180;
    const radius = i % 2 === 0 ? r : r * 0.22;
    const px = cx + Math.cos(angle) * radius;
    const py = cy + Math.sin(angle) * radius;
    if (i === 0) {
      ctx.moveTo(px, py);
    } else {
      ctx.lineTo(px, py);
    }
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function fitFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  startSize: number,
  minSize: number,
  apply: (size: number) => void,
): void {
  let size = startSize;
  apply(size);
  while (size > minSize && ctx.measureText(text).width > maxWidth) {
    size -= 2;
    apply(size);
  }
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (current && ctx.measureText(candidate).width > maxWidth) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) {
    lines.push(current);
  }
  return lines;
}

function sprinkleGrain(ctx: CanvasRenderingContext2D): void {
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < 4200; i += 1) {
    const x = rand() * W;
    const y = rand() * H;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(26,25,22,0.05)' : 'rgba(255,250,235,0.06)';
    ctx.fillRect(x, y, 1.6, 1.6);
  }
}

async function ensurePosterFonts(): Promise<void> {
  const specs = [
    '108px "Pinyon Script"',
    '800 76px "Fraunces Variable"',
    '600 44px "Fraunces Variable"',
    'italic 600 44px "Fraunces Variable"',
    '800 26px "Archivo Variable"',
    '700 24px "Archivo Variable"',
    '600 23px "Archivo Variable"',
    '40px "Caveat Variable"',
    '700 40px "Courier Prime"',
    '26px "Courier Prime"',
  ];
  try {
    await Promise.allSettled(specs.map((spec) => document.fonts.load(spec)));
    await document.fonts.ready;
  } catch {
    return;
  }
}

export async function generateWalletPoster(wallet: WalletConfig): Promise<{ blob: Blob; isSample: boolean }> {
  const resolved = resolveQrImage(wallet.qrImage);
  const isSample = resolved === null;
  const qrSrc =
    resolved ??
    (await QRCode.toDataURL(buildQrPayload(wallet), {
      errorCorrectionLevel: 'M',
      margin: 2,
      width: 1024,
      type: 'image/png',
      color: { dark: '#1a1916', light: '#ffffff' },
    }));

  const [qrImage] = await Promise.all([loadImage(qrSrc), ensurePosterFonts()]);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas is not available in this browser.');
  }

  const accent = ACCENT_HEX[wallet.accent];
  const accentText = ACCENT_DARK_TEXT.has(wallet.accent) ? INK : OFFWHITE;
  const numberLabel = wallet.id === 'gcash' ? 'GCASH NUMBER' : 'ACCOUNT NUMBER';
  const serial = wallet.id === 'gcash' ? 'QR 01' : 'QR 02';
  const hasSecondary = wallet.secondaryNumber.trim().length > 0;
  const siteDisplay = `${window.location.host}${import.meta.env.BASE_URL}`;

  ctx.fillStyle = MOSS;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = PAPER;
  ctx.fillRect(44, 44, W - 88, H - 88);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.strokeRect(44, 44, W - 88, H - 88);
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.25;
  ctx.strokeRect(62, 62, W - 124, H - 124);
  ctx.globalAlpha = 1;

  ctx.fillStyle = INK;
  ctx.font = '600 23px "Archivo Variable", sans-serif';
  trackedText(ctx, 'A FILIPINO CHRISTMAS SCRAPBOOK', 96, 122, 'left', '4px');
  trackedText(ctx, 'PASKO 2026', W - 96, 122, 'right', '4px');
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(96, 146);
  ctx.lineTo(W - 96, 146);
  ctx.stroke();

  drawStar(ctx, 176, 214, 15, CRIMSON);
  drawStar(ctx, W - 176, 214, 15, MUSTARD);
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.font = '108px "Pinyon Script", cursive';
  ctx.fillText('Namamasko Po!', W / 2, 252);

  ctx.fillStyle = CRIMSON;
  ctx.font = '44px "Caveat Variable", cursive';
  ctx.fillText('Maligayang Pasko!', W / 2, 308);

  const cardX = 124;
  const cardY = 342;
  const cardW = W - 248;
  const cardH = 1064;

  ctx.fillStyle = INK;
  ctx.fillRect(cardX + 10, cardY + 10, cardW, cardH);
  ctx.fillStyle = OFFWHITE;
  ctx.fillRect(cardX, cardY, cardW, cardH);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.strokeRect(cardX, cardY, cardW, cardH);

  ctx.fillStyle = accent;
  ctx.fillRect(cardX, cardY, cardW, 124);
  ctx.fillStyle = accentText;
  ctx.font = '700 24px "Archivo Variable", sans-serif';
  trackedText(ctx, 'E-AGUINALDO', cardX + 40, cardY + 46, 'left', '5px');
  ctx.textAlign = 'right';
  ctx.font = '26px "Courier Prime", monospace';
  ctx.fillText(serial, cardX + cardW - 40, cardY + 48);
  ctx.textAlign = 'left';
  fitFont(ctx, wallet.name || 'Wallet', cardW - 220, 68, 34, (size) => {
    ctx.font = `800 ${size}px "Fraunces Variable", serif`;
  });
  ctx.fillText(wallet.name || 'Wallet', cardX + 40, cardY + 108);

  ctx.textAlign = 'center';
  ctx.font = '800 26px "Archivo Variable", sans-serif';
  ctx.fillStyle = isSample ? CRIMSON : INK;
  trackedText(
    ctx,
    isSample ? 'SAMPLE QR — NOT A PAYMENT CODE' : 'OFFICIAL QR',
    W / 2,
    cardY + 182,
    'center',
    '3px',
  );

  const tile = 560;
  const tileX = (W - tile) / 2;
  const tileY = cardY + 206;
  ctx.fillStyle = INK;
  ctx.fillRect(tileX + 8, tileY + 8, tile, tile);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(tileX, tileY, tile, tile);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.strokeRect(tileX, tileY, tile, tile);
  const inner = tile - 36;
  const scale = Math.min(inner / qrImage.naturalWidth, inner / qrImage.naturalHeight);
  const dw = qrImage.naturalWidth * scale;
  const dh = qrImage.naturalHeight * scale;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(qrImage, tileX + (tile - dw) / 2, tileY + (tile - dh) / 2, dw, dh);
  ctx.imageSmoothingEnabled = true;

  const belowQr = tileY + tile;
  ctx.fillStyle = SOFT;
  ctx.font = '600 22px "Archivo Variable", sans-serif';
  trackedText(ctx, 'ACCOUNT NAME', W / 2, belowQr + 64, 'center', '4px');
  ctx.fillStyle = INK;
  fitFont(ctx, wallet.accountName || 'Account name', cardW - 160, 46, 26, (size) => {
    ctx.font = `600 ${size}px "Fraunces Variable", serif`;
  });
  ctx.fillText(wallet.accountName || 'Account name', W / 2, belowQr + 116);

  ctx.fillStyle = SOFT;
  ctx.font = '600 22px "Archivo Variable", sans-serif';
  trackedText(ctx, numberLabel, W / 2, belowQr + 172, 'center', '4px');
  ctx.fillStyle = INK;
  ctx.font = '700 42px "Courier Prime", monospace';
  ctx.fillText(maskAccount(wallet.accountNumber), W / 2, belowQr + 226);

  if (hasSecondary) {
    const label = wallet.secondaryLabel.trim() || 'Alternate account';
    ctx.font = '26px "Courier Prime", monospace';
    ctx.fillStyle = SOFT;
    ctx.fillText(`${label}: ${maskAccount(wallet.secondaryNumber)}`, W / 2, belowQr + 268);
  }

  const note = wallet.note.trim();
  if (note) {
    ctx.fillStyle = INK;
    ctx.font = '40px "Caveat Variable", cursive';
    const lines = wrapLines(ctx, note, cardW - 120).slice(0, 2);
    lines.forEach((line, index) => {
      ctx.fillText(line, W / 2, cardY + cardH + 62 + index * 48);
    });
  }

  const bandY = cardY + cardH + 150;
  ctx.fillStyle = INK;
  ctx.fillRect(96, bandY, W - 192, 118);
  ctx.fillStyle = OFFWHITE;
  ctx.font = '700 24px "Archivo Variable", sans-serif';
  trackedText(ctx, 'SCAN TO SEND AGUINALDO', W / 2, bandY + 50, 'center', '4px');
  ctx.fillStyle = MUSTARD;
  ctx.font = '25px "Courier Prime", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(siteDisplay, W / 2, bandY + 90);

  drawStar(ctx, 96, bandY - 34, 10, CRIMSON);
  drawStar(ctx, W - 96, bandY - 34, 10, MUSTARD_LIGHT);

  sprinkleGrain(ctx);

  let blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) {
    const dataUrl = canvas.toDataURL('image/png');
    blob = await (await fetch(dataUrl)).blob();
  }
  return { blob, isSample };
}

export type PreparedPoster = {
  file: File;
  url: string;
  isSample: boolean;
};

export async function prepareWalletPoster(wallet: WalletConfig): Promise<PreparedPoster> {
  const { blob, isSample } = await generateWalletPoster(wallet);
  const file = new File([blob], `namamasko-poster-${wallet.id}.png`, { type: 'image/png' });
  return { file, url: URL.createObjectURL(blob), isSample };
}

export function triggerPosterDownload(url: string, filename: string): void {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export function canSharePosterFile(file: File): boolean {
  return (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })
  );
}

export async function sharePosterFile(file: File): Promise<'shared' | 'cancelled' | 'unsupported'> {
  if (!canSharePosterFile(file)) {
    return 'unsupported';
  }
  try {
    await navigator.share({ files: [file], title: 'Namamasko Po! poster' });
    return 'shared';
  } catch (error) {
    return error instanceof DOMException && error.name === 'AbortError' ? 'cancelled' : 'unsupported';
  }
}
