import * as QRCode from 'qrcode';
import {
  buildQrPayload,
  resolveQrImage,
  type WalletAccent,
  type WalletConfig,
} from '../data/wallets';
import { assetUrl } from './assets';
import { maskAccount } from './format';

const W = 1680;
const H = 2376;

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
  for (let i = 0; i < 7000; i += 1) {
    const x = rand() * W;
    const y = rand() * H;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(26,25,22,0.05)' : 'rgba(255,250,235,0.06)';
    ctx.fillRect(x, y, 2, 2);
  }
}

async function ensurePosterFonts(): Promise<void> {
  const specs = [
    '136px "Pinyon Script"',
    '800 120px "Fraunces Variable"',
    '600 88px "Fraunces Variable"',
    'italic 600 88px "Fraunces Variable"',
    '800 54px "Fraunces Variable"',
    '600 40px "Fraunces Variable"',
    '800 25px "Archivo Variable"',
    '700 26px "Archivo Variable"',
    '600 26px "Archivo Variable"',
    '500 23px "Archivo Variable"',
    '46px "Caveat Variable"',
    '36px "Caveat Variable"',
    '700 33px "Courier Prime"',
    '24px "Courier Prime"',
    '25px "Courier Prime"',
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
  ctx.fillRect(52, 52, W - 104, H - 104);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.strokeRect(52, 52, W - 104, H - 104);
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.25;
  ctx.strokeRect(76, 76, W - 152, H - 152);
  ctx.globalAlpha = 1;

  ctx.save();
  ctx.beginPath();
  ctx.rect(52, 52, W - 104, H - 104);
  ctx.clip();
  const washWarm = ctx.createRadialGradient(252, 190, 0, 252, 190, 1900);
  washWarm.addColorStop(0, 'rgba(255,246,223,0.7)');
  washWarm.addColorStop(1, 'rgba(255,246,223,0)');
  ctx.fillStyle = washWarm;
  ctx.fillRect(52, 52, W - 104, H - 104);
  const washCool = ctx.createRadialGradient(1512, H, 0, 1512, H, 1900);
  washCool.addColorStop(0, 'rgba(143,178,209,0.16)');
  washCool.addColorStop(1, 'rgba(143,178,209,0)');
  ctx.fillStyle = washCool;
  ctx.fillRect(52, 52, W - 104, H - 104);
  ctx.restore();

  ctx.fillStyle = INK;
  ctx.font = '600 22px "Archivo Variable", sans-serif';
  trackedText(ctx, 'A FILIPINO CHRISTMAS SCRAPBOOK', 124, 176, 'left', '4px');
  trackedText(ctx, 'EST. EVERY DECEMBER', W - 124, 176, 'right', '4px');
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(124, 212);
  ctx.lineTo(W - 124, 212);
  ctx.stroke();

  drawStar(ctx, 392, 292, 22, CRIMSON);
  drawStar(ctx, 1264, 276, 22, MUSTARD);
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.font = '136px "Pinyon Script", cursive';
  ctx.fillText('Namamasko Po!', W / 2, 344);

  ctx.textAlign = 'left';
  ctx.font = '800 120px "Fraunces Variable", serif';
  ctx.fillText('Knock, knock.', 124, 504);
  ctx.fillText('A carol &', 124, 640);
  ctx.fillStyle = CRIMSON;
  ctx.font = 'italic 600 88px "Fraunces Variable", serif';
  ctx.fillText('a little', 132, 744);
  ctx.fillStyle = INK;
  ctx.font = '800 120px "Fraunces Variable", serif';
  ctx.fillText('aguinaldo', 124, 864);

  ctx.fillStyle = SOFT;
  ctx.font = 'italic 400 40px "Fraunces Variable", serif';
  ctx.fillText('Maligayang Pasko! Play the carols,', 124, 964);
  ctx.fillText('sing along, and send a little', 124, 1020);
  ctx.fillText('aguinaldo to my e-wallet —', 124, 1076);
  ctx.fillText('no envelope required.', 124, 1132);

  ctx.fillStyle = INK;
  ctx.font = '46px "Caveat Variable", cursive';
  ctx.fillText('kumanta nang mula sa puso!', 124, 1212);

  rotated(ctx, 1298, 696, -2, () => {
    ctx.fillStyle = INK;
    ctx.fillRect(1048, 372, 532, 680);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(1032, 356, 532, 680);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.strokeRect(1032, 356, 532, 680);
    ctx.drawImage(carolersImg, 1056, 380, 484, 604);
    ctx.save();
    ctx.translate(1400, 362);
    ctx.rotate((-10 * Math.PI) / 180);
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = MUSTARD;
    ctx.fillRect(-100, -26, 200, 52);
    ctx.restore();
    ctx.globalAlpha = 1;
  });

  rotated(ctx, 1046, 1066, -3, () => {
    ctx.fillStyle = INK;
    ctx.fillRect(916, 936, 284, 284);
    ctx.drawImage(silentImg, 904, 924, 284, 284);
  });

  rotated(ctx, 1254, 1034, 4, () => {
    ctx.fillStyle = INK;
    ctx.fillRect(1108, 888, 316, 316);
    ctx.drawImage(bellImg, 1096, 876, 316, 316);
    ctx.save();
    ctx.translate(1256, 868);
    ctx.rotate((-14 * Math.PI) / 180);
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = MUSTARD;
    ctx.fillRect(-72, -20, 144, 40);
    ctx.restore();
    ctx.globalAlpha = 1;
  });

  drawStar(ctx, 992, 400, 18, MUSTARD);

  ctx.fillStyle = INK;
  ctx.font = '600 26px "Archivo Variable", sans-serif';
  trackedText(ctx, 'E-AGUINALDO · SCAN, SEND, SALAMAT', 124, 1296, 'left', '6px');
  trackedText(ctx, 'PASKO 2026', W - 124, 1296, 'right', '6px');

  function drawTicket(wallet: WalletConfig, index: number, x: number, y: number): void {
    const w = 704;
    const h = 624;
    const accent = ACCENT_HEX[wallet.accent];
    const accentText = ACCENT_DARK_TEXT.has(wallet.accent) ? INK : OFFWHITE;
    const qrEntry = qrByIndex.get(index);
    const isSample = qrEntry ? qrEntry.isSample : true;
    const numberLabel = wallet.id === 'gcash' ? 'GCASH NUMBER' : 'ACCOUNT NUMBER';

    ctx.fillStyle = INK;
    ctx.fillRect(x + 12, y + 12, w, h);
    ctx.fillStyle = OFFWHITE;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, w, h);

    ctx.fillStyle = accent;
    ctx.fillRect(x, y, w, 112);
    ctx.fillStyle = accentText;
    ctx.font = '700 20px "Archivo Variable", sans-serif';
    trackedText(ctx, 'E-AGUINALDO', x + 32, y + 44, 'left', '5px');
    ctx.textAlign = 'right';
    ctx.font = '24px "Courier Prime", monospace';
    ctx.fillText(`QR 0${index + 1}`, x + w - 32, y + 48);
    ctx.textAlign = 'left';
    fitFont(ctx, wallet.name || 'Wallet', w - 190, 54, 28, (size) => {
      ctx.font = `800 ${size}px "Fraunces Variable", serif`;
    });
    ctx.fillText(wallet.name || 'Wallet', x + 32, y + 96);

    const rx = x + 400;
    const rw = w - 432;
    ctx.font = '800 25px "Archivo Variable", sans-serif';
    ctx.fillStyle = isSample ? CRIMSON : INK;
    trackedText(ctx, isSample ? 'SAMPLE QR' : 'OFFICIAL QR', rx, y + 184, 'left', '3px');

    const tile = 336;
    const tileX = x + 32;
    const tileY = y + 144;
    ctx.fillStyle = INK;
    ctx.fillRect(tileX + 8, tileY + 8, tile, tile);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(tileX, tileY, tile, tile);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.strokeRect(tileX, tileY, tile, tile);
    if (qrEntry) {
      ctx.imageSmoothingEnabled = false;
      drawImageContain(ctx, qrEntry.img, tileX + 12, tileY + 12, tile - 24, tile - 24);
      ctx.imageSmoothingEnabled = true;
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = SOFT;
    ctx.font = '500 23px "Archivo Variable", sans-serif';
    const fileLabel = wallet.qrFileName.trim();
    const caption =
      fileLabel && !/\.(png|jpe?g|webp)$/i.test(fileLabel) ? fileLabel : `${wallet.name} QR`;
    takeLines(ctx, caption, rw, 2).forEach((line, lineIndex) => {
      ctx.fillText(line, rx, y + 216 + lineIndex * 36);
    });

    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(rx, y + 296);
    ctx.lineTo(rx + rw, y + 296);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = SOFT;
    ctx.font = '600 19px "Archivo Variable", sans-serif';
    trackedText(ctx, 'ACCOUNT NAME', rx, y + 330, 'left', '4px');
    ctx.fillStyle = INK;
    fitFont(ctx, wallet.accountName || 'Account name', rw, 31, 20, (size) => {
      ctx.font = `600 ${size}px "Fraunces Variable", serif`;
    });
    ctx.fillText(wallet.accountName || 'Account name', rx, y + 374);

    ctx.fillStyle = SOFT;
    ctx.font = '600 19px "Archivo Variable", sans-serif';
    trackedText(ctx, numberLabel, rx, y + 420, 'left', '4px');
    ctx.fillStyle = INK;
    const masked = maskAccount(wallet.accountNumber);
    fitFont(ctx, masked, rw, 33, 17, (size) => {
      ctx.font = `700 ${size}px "Courier Prime", monospace`;
    });
    ctx.fillText(masked, rx, y + 462);

    const note = wallet.note.trim();
    if (note) {
      ctx.fillStyle = INK;
      let noteSize = 36;
      let noteLines: string[] = [];
      for (const size of [36, 32, 28]) {
        noteSize = size;
        ctx.font = `${size}px "Caveat Variable", cursive`;
        noteLines = wrapLines(ctx, note, w - 64);
        if (noteLines.length <= 2) {
          break;
        }
      }
      if (noteLines.length > 2) {
        noteLines = takeLines(ctx, note, w - 64, 2);
      }
      noteLines.forEach((line, lineIndex) => {
        ctx.fillText(line, x + 32, y + 524 + lineIndex * (noteSize + 8));
      });
    }

    ctx.fillStyle = SOFT;
    ctx.font = '500 21px "Archivo Variable", sans-serif';
    ctx.fillText(
      isSample
        ? 'Sample code — replace it with your real QR.'
        : 'Official payment QR — double-check the account name.',
      x + 32,
      y + 600,
    );
  }

  const ticketY = 1356;
  wallets.forEach((wallet, index) => {
    const x = index === 0 ? 124 : W - 124 - 704;
    drawTicket(wallet, index, x, ticketY);
  });

  const bandY = 2024;
  ctx.fillStyle = INK;
  ctx.fillRect(124, bandY, W - 248, 224);
  ctx.fillStyle = OFFWHITE;
  ctx.textAlign = 'left';
  ctx.font = '68px "Pinyon Script", cursive';
  ctx.fillText('Maligayang Pasko!', 168, bandY + 96);
  ctx.fillStyle = MUSTARD_LIGHT;
  ctx.font = '700 21px "Archivo Variable", sans-serif';
  trackedText(ctx, 'AT MANIGONG BAGONG TAON', 168, bandY + 152, 'left', '5px');

  ctx.fillStyle = OFFWHITE;
  ctx.font = '700 22px "Archivo Variable", sans-serif';
  trackedText(ctx, '4 CAROLS · WORKS OFFLINE', 1044, bandY + 60, 'center', '3px');
  trackedText(ctx, 'QR READY · NO ENVELOPE REQUIRED', 1044, bandY + 112, 'center', '3px');
  ctx.fillStyle = MUSTARD;
  ctx.font = '25px "Courier Prime", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(siteDisplay, 1044, bandY + 164);

  ctx.fillStyle = MUSTARD_LIGHT;
  ctx.font = '700 20px "Archivo Variable", sans-serif';
  trackedText(ctx, 'SCAN TO OPEN', 1424, bandY + 40, 'center', '4px');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(1348, bandY + 60, 152, 152);
  ctx.imageSmoothingEnabled = false;
  drawImageContain(ctx, siteQrImg, 1362, bandY + 74, 124, 124);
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
