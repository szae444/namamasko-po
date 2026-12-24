import * as QRCode from 'qrcode';
import {
  buildQrPayload,
  resolveQrImage,
  type WalletAccent,
  type WalletConfig,
} from '../data/wallets';
import { assetUrl } from './assets';
import { maskAccount } from './format';

const W = 1080;
const H = 1350;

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
    img.onerror = () => reject(new Error('An image could not be loaded for the poster.'));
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

function takeLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const lines = wrapLines(ctx, text, maxWidth);
  if (lines.length <= maxLines) {
    return lines;
  }
  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1];
  while (last.length > 0 && ctx.measureText(`${last}…`).width > maxWidth) {
    last = last.slice(0, -1);
  }
  kept[maxLines - 1] = `${last.trimEnd()}…`;
  return kept;
}

function rotated(ctx: CanvasRenderingContext2D, cx: number, cy: number, degrees: number, draw: () => void): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((degrees * Math.PI) / 180);
  ctx.translate(-cx, -cy);
  draw();
  ctx.restore();
}

function drawImageContain(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

function sprinkleGrain(ctx: CanvasRenderingContext2D): void {
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < 5000; i += 1) {
    const x = rand() * W;
    const y = rand() * H;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(26,25,22,0.05)' : 'rgba(255,250,235,0.06)';
    ctx.fillRect(x, y, 1.5, 1.5);
  }
}

async function ensurePosterFonts(): Promise<void> {
  const specs = [
    '74px "Pinyon Script"',
    '800 62px "Fraunces Variable"',
    'italic 600 46px "Fraunces Variable"',
    'italic 400 20px "Fraunces Variable"',
    '800 34px "Fraunces Variable"',
    '600 20px "Fraunces Variable"',
    '800 15px "Archivo Variable"',
    '700 15px "Archivo Variable"',
    '600 15px "Archivo Variable"',
    '500 14px "Archivo Variable"',
    '26px "Caveat Variable"',
    '700 21px "Courier Prime"',
    '15px "Courier Prime"',
    '16px "Courier Prime"',
  ];
  try {
    await Promise.allSettled(specs.map((spec) => document.fonts.load(spec)));
    await document.fonts.ready;
  } catch {
    return;
  }
}

type TicketQr = { img: HTMLImageElement; isSample: boolean };

async function loadTicketQr(wallet: WalletConfig): Promise<TicketQr> {
  const resolved = resolveQrImage(wallet.qrImage);
  if (resolved) {
    return { img: await loadImage(resolved), isSample: false };
  }
  const dataUrl = await QRCode.toDataURL(buildQrPayload(wallet), {
    errorCorrectionLevel: 'M',
    margin: 2,
    width: 640,
    type: 'image/png',
    color: { dark: '#1a1916', light: '#ffffff' },
  });
  return { img: await loadImage(dataUrl), isSample: true };
}

export async function generatePoster(
  wallets: WalletConfig[],
): Promise<{ blob: Blob; isSample: boolean }> {
  const siteUrl = `${window.location.origin}${import.meta.env.BASE_URL}`;
  const siteDisplay = `${window.location.host}${import.meta.env.BASE_URL}`;

  const [carolersImg, bellImg, silentImg, siteQrImg, ...ticketQrs] = await Promise.all([
    loadImage(assetUrl('art/carolers-print.svg')),
    loadImage(assetUrl('art/bell-print.svg')),
    loadImage(assetUrl('art/silent-night-print.svg')),
    loadImage(
      await QRCode.toDataURL(siteUrl, {
        errorCorrectionLevel: 'M',
        margin: 1,
        width: 512,
        type: 'image/png',
        color: { dark: '#1a1916', light: '#ffffff' },
      }),
    ),
    ...wallets.map((wallet) => loadTicketQr(wallet)),
    ensurePosterFonts(),
  ]);
  const qrByIndex = new Map<number, TicketQr>();
  wallets.forEach((_wallet, index) => {
    const entry = ticketQrs[index] as TicketQr | undefined;
    if (entry) {
      qrByIndex.set(index, entry);
    }
  });
  const anySample = wallets.some((_wallet, index) => qrByIndex.get(index)?.isSample ?? true);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const maybeCtx = canvas.getContext('2d');
  if (!maybeCtx) {
    throw new Error('Canvas is not available in this browser.');
  }
  const ctx: CanvasRenderingContext2D = maybeCtx;

  ctx.fillStyle = MOSS;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = PAPER;
  ctx.fillRect(24, 24, W - 48, H - 48);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, W - 48, H - 48);
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.25;
  ctx.strokeRect(36, 36, W - 72, H - 72);
  ctx.globalAlpha = 1;

  ctx.save();
  ctx.beginPath();
  ctx.rect(24, 24, W - 48, H - 48);
  ctx.clip();
  const washWarm = ctx.createRadialGradient(162, 108, 0, 162, 108, 1150);
  washWarm.addColorStop(0, 'rgba(255,246,223,0.7)');
  washWarm.addColorStop(1, 'rgba(255,246,223,0)');
  ctx.fillStyle = washWarm;
  ctx.fillRect(24, 24, W - 48, H - 48);
  const washCool = ctx.createRadialGradient(W - 108, H, 0, W - 108, H, 1150);
  washCool.addColorStop(0, 'rgba(143,178,209,0.16)');
  washCool.addColorStop(1, 'rgba(143,178,209,0)');
  ctx.fillStyle = washCool;
  ctx.fillRect(24, 24, W - 48, H - 48);
  ctx.restore();

  ctx.fillStyle = INK;
  ctx.font = '600 13px "Archivo Variable", sans-serif';
  trackedText(ctx, 'A FILIPINO CHRISTMAS SCRAPBOOK', 44, 66, 'left', '2.5px');
  trackedText(ctx, 'EST. EVERY DECEMBER', W - 44, 66, 'right', '2.5px');
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(44, 84);
  ctx.lineTo(W - 44, 84);
  ctx.stroke();

  drawStar(ctx, 262, 120, 11, CRIMSON);
  drawStar(ctx, 822, 114, 11, MUSTARD);
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.font = '74px "Pinyon Script", cursive';
  ctx.fillText('Namamasko Po!', W / 2, 146);

  ctx.textAlign = 'left';
  ctx.font = '800 62px "Fraunces Variable", serif';
  ctx.fillText('Knock, knock.', 44, 222);
  ctx.fillText('A carol &', 44, 284);
  ctx.fillStyle = CRIMSON;
  ctx.font = 'italic 600 46px "Fraunces Variable", serif';
  ctx.fillText('a little', 48, 328);
  ctx.fillStyle = INK;
  ctx.font = '800 62px "Fraunces Variable", serif';
  ctx.fillText('aguinaldo', 44, 392);

  ctx.fillStyle = SOFT;
  ctx.font = 'italic 400 20px "Fraunces Variable", serif';
  ctx.fillText('Maligayang Pasko! Play the carols,', 44, 438);
  ctx.fillText('sing along, and send a little', 44, 466);
  ctx.fillText('aguinaldo to my e-wallet —', 44, 494);
  ctx.fillText('no envelope required.', 44, 522);

  ctx.fillStyle = INK;
  ctx.font = '26px "Caveat Variable", cursive';
  ctx.fillText('kumanta nang mula sa puso!', 44, 560);

  rotated(ctx, 828, 337, -2, () => {
    ctx.fillStyle = INK;
    ctx.fillRect(702, 178, 264, 330);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(696, 172, 264, 330);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.strokeRect(696, 172, 264, 330);
    ctx.drawImage(carolersImg, 708, 182, 240, 300);
    ctx.save();
    ctx.translate(876, 180);
    ctx.rotate((-10 * Math.PI) / 180);
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = MUSTARD;
    ctx.fillRect(-55, -13, 110, 26);
    ctx.restore();
    ctx.globalAlpha = 1;
  });

  rotated(ctx, 640, 424, -3, () => {
    ctx.fillStyle = INK;
    ctx.fillRect(584, 368, 124, 124);
    ctx.drawImage(silentImg, 578, 362, 124, 124);
  });

  rotated(ctx, 802, 438, 4, () => {
    ctx.fillStyle = INK;
    ctx.fillRect(738, 374, 140, 140);
    ctx.drawImage(bellImg, 732, 368, 140, 140);
    ctx.save();
    ctx.translate(802, 362);
    ctx.rotate((-14 * Math.PI) / 180);
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = MUSTARD;
    ctx.fillRect(-42, -11, 84, 22);
    ctx.restore();
    ctx.globalAlpha = 1;
  });

  drawStar(ctx, 612, 168, 9, MUSTARD);

  ctx.fillStyle = INK;
  ctx.font = '600 15px "Archivo Variable", sans-serif';
  trackedText(ctx, 'E-AGUINALDO · SCAN, SEND, SALAMAT', 44, 606, 'left', '3px');
  trackedText(ctx, 'PASKO 2026', W - 44, 606, 'right', '3px');

  function drawTicket(wallet: WalletConfig, index: number, x: number, y: number): void {
    const w = 488;
    const h = 448;
    const accent = ACCENT_HEX[wallet.accent];
    const accentText = ACCENT_DARK_TEXT.has(wallet.accent) ? INK : OFFWHITE;
    const qrEntry = qrByIndex.get(index);
    const isSample = qrEntry ? qrEntry.isSample : true;
    const numberLabel = wallet.id === 'gcash' ? 'GCASH NUMBER' : 'ACCOUNT NUMBER';

    ctx.fillStyle = INK;
    ctx.fillRect(x + 8, y + 8, w, h);
    ctx.fillStyle = OFFWHITE;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);

    ctx.fillStyle = accent;
    ctx.fillRect(x, y, w, 64);
    ctx.fillStyle = accentText;
    ctx.font = '700 12px "Archivo Variable", sans-serif';
    trackedText(ctx, 'E-AGUINALDO', x + 20, y + 26, 'left', '3px');
    ctx.textAlign = 'right';
    ctx.font = '15px "Courier Prime", monospace';
    ctx.fillText(`QR 0${index + 1}`, x + w - 20, y + 28);
    ctx.textAlign = 'left';
    fitFont(ctx, wallet.name || 'Wallet', w - 130, 34, 20, (size) => {
      ctx.font = `800 ${size}px "Fraunces Variable", serif`;
    });
    ctx.fillText(wallet.name || 'Wallet', x + 20, y + 56);

    const rx = x + 256;
    const rw = w - 276;
    ctx.font = '800 15px "Archivo Variable", sans-serif';
    ctx.fillStyle = isSample ? CRIMSON : INK;
    trackedText(ctx, isSample ? 'SAMPLE QR' : 'OFFICIAL QR', rx, y + 92, 'left', '2px');

    const tile = 168;
    const tileX = x + 20;
    const tileY = y + 80;
    ctx.fillStyle = INK;
    ctx.fillRect(tileX + 6, tileY + 6, tile, tile);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(tileX, tileY, tile, tile);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.strokeRect(tileX, tileY, tile, tile);
    if (qrEntry) {
      ctx.imageSmoothingEnabled = false;
      drawImageContain(ctx, qrEntry.img, tileX + 8, tileY + 8, tile - 16, tile - 16);
      ctx.imageSmoothingEnabled = true;
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = SOFT;
    ctx.font = '500 14px "Archivo Variable", sans-serif';
    const fileLabel = wallet.qrFileName.trim();
    const caption =
      fileLabel && !/\.(png|jpe?g|webp)$/i.test(fileLabel) ? fileLabel : `${wallet.name} QR`;
    takeLines(ctx, caption, rw, 2).forEach((line, lineIndex) => {
      ctx.fillText(line, rx, y + 116 + lineIndex * 20);
    });

    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(rx, y + 176);
    ctx.lineTo(rx + rw, y + 176);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = SOFT;
    ctx.font = '600 12px "Archivo Variable", sans-serif';
    trackedText(ctx, 'ACCOUNT NAME', rx, y + 200, 'left', '2px');
    ctx.fillStyle = INK;
    fitFont(ctx, wallet.accountName || 'Account name', rw, 20, 13, (size) => {
      ctx.font = `600 ${size}px "Fraunces Variable", serif`;
    });
    ctx.fillText(wallet.accountName || 'Account name', rx, y + 228);

    ctx.fillStyle = SOFT;
    ctx.font = '600 12px "Archivo Variable", sans-serif';
    trackedText(ctx, numberLabel, rx, y + 262, 'left', '2px');
    ctx.fillStyle = INK;
    const masked = maskAccount(wallet.accountNumber);
    fitFont(ctx, masked, rw, 21, 12, (size) => {
      ctx.font = `700 ${size}px "Courier Prime", monospace`;
    });
    ctx.fillText(masked, rx, y + 290);

    const note = wallet.note.trim();
    if (note) {
      ctx.fillStyle = INK;
      let noteSize = 26;
      let noteLines: string[] = [];
      for (const size of [26, 23, 20]) {
        noteSize = size;
        ctx.font = `${size}px "Caveat Variable", cursive`;
        noteLines = wrapLines(ctx, note, w - 40);
        if (noteLines.length <= 2) {
          break;
        }
      }
      if (noteLines.length > 2) {
        noteLines = takeLines(ctx, note, w - 40, 2);
      }
      noteLines.forEach((line, lineIndex) => {
        ctx.fillText(line, x + 20, y + 330 + lineIndex * (noteSize + 6));
      });
    }

    ctx.fillStyle = SOFT;
    ctx.font = '500 12.5px "Archivo Variable", sans-serif';
    ctx.fillText(
      isSample
        ? 'Sample code — replace it with your real QR.'
        : 'Official payment QR — double-check the account name.',
      x + 20,
      y + 424,
    );
  }

  const ticketY = 630;
  wallets.forEach((wallet, index) => {
    const x = index === 0 ? 44 : W - 44 - 488;
    drawTicket(wallet, index, x, ticketY);
  });

  const bandY = 1106;
  ctx.fillStyle = INK;
  ctx.fillRect(44, bandY, W - 88, 170);
  ctx.fillStyle = OFFWHITE;
  ctx.textAlign = 'left';
  ctx.font = '44px "Pinyon Script", cursive';
  ctx.fillText('Maligayang Pasko!', 64, bandY + 80);
  ctx.fillStyle = MUSTARD_LIGHT;
  ctx.font = '700 13px "Archivo Variable", sans-serif';
  trackedText(ctx, 'AT MANIGONG BAGONG TAON', 64, bandY + 118, 'left', '3px');

  ctx.fillStyle = OFFWHITE;
  ctx.font = '700 14px "Archivo Variable", sans-serif';
  trackedText(ctx, '4 CAROLS · WORKS OFFLINE', 590, bandY + 44, 'center', '2px');
  trackedText(ctx, 'QR READY · NO ENVELOPE REQUIRED', 590, bandY + 78, 'center', '2px');
  ctx.fillStyle = MUSTARD;
  ctx.font = '16px "Courier Prime", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(siteDisplay, 590, bandY + 116);

  ctx.fillStyle = MUSTARD_LIGHT;
  ctx.font = '700 13px "Archivo Variable", sans-serif';
  trackedText(ctx, 'SCAN TO OPEN', 930, bandY + 32, 'center', '3px');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(894, bandY + 44, 96, 96);
  ctx.imageSmoothingEnabled = false;
  drawImageContain(ctx, siteQrImg, 902, bandY + 52, 80, 80);
  ctx.imageSmoothingEnabled = true;

  sprinkleGrain(ctx);

  let blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) {
    const dataUrl = canvas.toDataURL('image/png');
    blob = await (await fetch(dataUrl)).blob();
  }
  return { blob, isSample: anySample };
}

export type PreparedPoster = {
  file: File;
  url: string;
  isSample: boolean;
};

export async function preparePoster(wallets: WalletConfig[]): Promise<PreparedPoster> {
  const { blob, isSample } = await generatePoster(wallets);
  const file = new File([blob], 'namamasko-poster.png', { type: 'image/png' });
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
