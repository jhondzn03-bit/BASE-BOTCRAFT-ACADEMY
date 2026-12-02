import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import sharp from 'sharp';
import WebP from 'node-webpmux';
import { config } from '../../config.js';
import { defaultBannerPath } from '../core/settings.js';
import { escapeRegex } from '../core/utils.js';

const run = promisify(execFile);
const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg';
const WEBPMUX = process.env.WEBPMUX_PATH || 'webpmux';
const DWEBP = process.env.DWEBP_PATH || 'dwebp';

export async function ensureTempDir() {
  const dir = await mkdtemp(path.join(config.paths.temp, 'job-')).catch(async () => {
    const fallback = path.join(config.paths.sessions, 'tmp');
    await (await import('node:fs/promises')).mkdir(fallback, { recursive: true });
    return mkdtemp(path.join(fallback, 'job-'));
  });
  return dir;
}

export async function hasFfmpeg() {
  try {
    await run(FFMPEG, ['-version'], { timeout: 5000 });
    return true;
  } catch {
    return false;
  }
}

export async function imageToWebp(buffer) {
  return sharp(buffer, { failOn: 'none', limitInputPixels: false })
    .rotate()
    .resize(512, 512, {
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
      withoutEnlargement: false,
    })
    .webp({ quality: 82, effort: 4 })
    .toBuffer();
}

export async function videoToWebp(buffer, extension = 'mp4') {
  const dir = await ensureTempDir();
  try {
    const input = path.join(dir, `input.${extension}`);
    const output = path.join(dir, 'output.webp');
    await writeFile(input, buffer);
    await run(
      FFMPEG,
      [
        '-y',
        '-i',
        input,
        '-t',
        '10',
        '-vf',
        'fps=12,scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000',
        '-c:v',
        'libwebp',
        '-lossless',
        '0',
        '-q:v',
        '60',
        '-loop',
        '0',
        '-an',
        '-vsync',
        '0',
        output,
      ],
      { timeout: 90000, maxBuffer: 1024 * 1024 * 8 },
    );
    return await readFile(output);
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}

export async function webpToMp4(buffer, { animated = true, seconds = 8 } = {}) {
  const dir = await ensureTempDir();
  try {
    const output = path.join(dir, 'output.mp4');
    const isAnim = animated && (await isAnimated(buffer));
    const args = ['-y'];
    if (!isAnim) {
      const input = path.join(dir, 'input.png');
      const png = await sharp(buffer, { failOn: 'none' }).png().toBuffer();
      await writeFile(input, png);
      args.push('-loop', '1', '-t', String(seconds));
    } else {
      const source = path.join(dir, 'input.webp');
      await writeFile(source, buffer);
      const meta = await sharp(buffer, { animated: true, failOn: 'none' }).metadata();
      const pages = Math.max(1, meta.pages || 1);
      const delays = Array.isArray(meta.delay) ? meta.delay : [meta.delay || 100];
      const avgDelay = delays.reduce((sum, value) => sum + (value || 100), 0) / delays.length;
      const step = Math.max(1, Math.ceil(pages / 40));
      const fps = Math.min(30, Math.max(4, Math.round(1000 / Math.max(avgDelay, 20) / step)));
      let native = true;
      let index = 0;
      for (let page = 0; page < pages; page += step) {
        const frameWebp = path.join(dir, `frame-${String(index).padStart(3, '0')}.webp`);
        const framePng = path.join(dir, `frame-${String(index).padStart(3, '0')}.png`);
        try {
          await run(WEBPMUX, ['-get', 'frame', String(page), source, '-o', frameWebp], { timeout: 15000 });
          await run(DWEBP, [frameWebp, '-o', framePng, '-quiet'], { timeout: 15000 });
          await rm(frameWebp, { force: true });
        } catch {
          native = false;
          break;
        }
        index += 1;
      }
      if (!native) {
        index = 0;
        for (let page = 0; page < pages; page += step) {
          const png = await sharp(buffer, {
            animated: true,
            page,
            pages: 1,
            failOn: 'none',
          })
            .png()
            .toBuffer();
          await writeFile(path.join(dir, `frame-${String(index).padStart(3, '0')}.png`), png);
          index += 1;
        }
      }
      args.push('-framerate', String(fps), '-i', path.join(dir, 'frame-%03d.png'));
    }
    args.push(
      '-t',
      String(seconds),
      '-movflags',
      'faststart',
      '-pix_fmt',
      'yuv420p',
      '-vf',
      'scale=trunc(iw/2)*2:trunc(ih/2)*2',
      '-an',
      output,
    );
    await run(FFMPEG, args, { timeout: 90000, maxBuffer: 1024 * 1024 * 8 });
    return await readFile(output);
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}

export async function webpToImage(buffer, format = 'png') {
  const pipeline = sharp(buffer, { failOn: 'none', animated: false }).rotate();
  if (format === 'jpg' || format === 'jpeg') return pipeline.jpeg({ quality: 95 }).toBuffer();
  return pipeline.png().toBuffer();
}

export async function blurImage(buffer, sigma = 12) {
  return sharp(buffer, { failOn: 'none' }).rotate().blur(sigma).jpeg({ quality: 92 }).toBuffer();
}

export async function isAnimated(buffer) {
  try {
    const meta = await sharp(buffer, { animated: true, failOn: 'none' }).metadata();
    return (meta.pages || 1) > 1;
  } catch {
    return false;
  }
}

function exifBuffer(packName, author) {
  const json = {
    'sticker-pack-id': `botcraft-${Date.now()}`,
    'sticker-pack-name': packName,
    'sticker-pack-publisher': author,
    emojis: ['⚡', '💙'],
  };
  const header = Buffer.from([
    0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00, 0x01, 0x00, 0x41, 0x57, 0x07, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x16, 0x00, 0x00, 0x00,
  ]);
  const jsonBuffer = Buffer.from(JSON.stringify(json), 'utf8');
  const exif = Buffer.concat([header, jsonBuffer]);
  exif.writeUInt32LE(jsonBuffer.length, 14);
  return exif;
}

export async function addStickerMetadata(buffer, packName, author) {
  try {
    const image = new WebP.Image();
    await image.load(buffer);
    image.exif = exifBuffer(packName, author);
    return await image.save(null);
  } catch {
    return buffer;
  }
}

const xmlEscape = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

function wrapText(text, maxChars = 18, maxLines = 6) {
  const words = String(text).trim().split(/\s+/);
  const lines = [];
  let current = '';
  for (const word of words) {
    if ((current ? `${current} ${word}` : word).length <= maxChars) {
      current = current ? `${current} ${word}` : word;
    } else {
      if (current) lines.push(current);
      current = word;
    }
    if (lines.length >= maxLines) break;
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines.slice(0, maxLines);
}

function textSvg(text, { brat = false, width = 512, height = 512, scale = 1 } = {}) {
  const lines = wrapText(text, brat ? 16 : 14, 6);
  const fontSize = Math.min(70, Math.max(30, Math.floor(360 / Math.max(lines.length, 1))));
  const lineHeight = fontSize * 1.18;
  const startY = height / 2 - ((lines.length - 1) * lineHeight) / 2 + fontSize / 3;
  const tspans = lines
    .map(
      (line, index) =>
        `<tspan x="50%" y="${startY + index * lineHeight}">${xmlEscape(line)}</tspan>`,
    )
    .join('');
  if (brat) {
    return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="#ffffff"/>
      <text text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700"
        font-size="${fontSize}" fill="#111111" letter-spacing="-1">${tspans}</text>
    </svg>`;
  }
  return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#020617"/>
        <stop offset="55%" stop-color="#062a6b"/>
        <stop offset="100%" stop-color="#0ea5e9"/>
      </linearGradient>
      <filter id="glow"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs>
    <rect width="100%" height="100%" fill="url(#bg)"/>
    <circle cx="90" cy="80" r="120" fill="#38bdf8" opacity="0.18"/>
    <circle cx="450" cy="450" r="150" fill="#2563eb" opacity="0.22"/>
    <g transform="translate(256 256) scale(${scale}) translate(-256 -256)">
      <text text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="800"
        font-size="${fontSize}" fill="#e0f2fe" filter="url(#glow)" letter-spacing="0">${tspans}</text>
    </g>
    <text x="50%" y="92%" text-anchor="middle" font-family="Arial, Helvetica, sans-serif"
      font-size="16" fill="#7dd3fc" opacity="0.85">BOTCRAFT BASE</text>
  </svg>`;
}

export async function createTextSticker(text, { brat = false } = {}) {
  const svg = textSvg(text, { brat });
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  const webp = await imageToWebp(png);
  return addStickerMetadata(webp, brat ? 'BOTCRAFT · BRAT' : 'BOTCRAFT · ATTP', 'BOTCRAFT ACADEMY');
}

export async function createAnimatedTextSticker(text) {
  const dir = await ensureTempDir();
  try {
    const framePath = path.join(dir, 'frame.png');
    const png = await sharp(Buffer.from(textSvg(text))).png().toBuffer();
    await writeFile(framePath, png);
    const output = path.join(dir, 'attp.webp');
    await run(
      FFMPEG,
      [
        '-y',
        '-loop',
        '1',
        '-i',
        framePath,
        '-t',
        '1.5',
        '-vf',
        "fps=12,zoompan=z='1+0.05*sin(on/5)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=512x512:fps=12,format=rgba",
        '-c:v',
        'libwebp',
        '-lossless',
        '0',
        '-q:v',
        '65',
        '-loop',
        '0',
        '-an',
        '-vsync',
        '0',
        output,
      ],
      { timeout: 90000, maxBuffer: 1024 * 1024 * 8 },
    );
    return addStickerMetadata(await readFile(output), 'BOTCRAFT · ATTP', 'BOTCRAFT ACADEMY');
  } catch {
    return createTextSticker(text);
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}

function diceSvg(value) {
  const positions = {
    1: [[256, 256]],
    2: [[170, 170], [342, 342]],
    3: [[170, 170], [256, 256], [342, 342]],
    4: [[170, 170], [342, 170], [170, 342], [342, 342]],
    5: [[170, 170], [342, 170], [256, 256], [170, 342], [342, 342]],
    6: [[170, 160], [342, 160], [170, 256], [342, 256], [170, 352], [342, 352]],
  };
  const pips = (positions[value] || positions[1])
    .map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="30" fill="#e0f2fe"/>`)
    .join('');
  return `<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0ea5e9"/><stop offset="100%" stop-color="#1d4ed8"/>
    </linearGradient></defs>
    <rect width="512" height="512" fill="#020617"/>
    <rect x="70" y="70" width="372" height="372" rx="64" fill="url(#g)" stroke="#7dd3fc" stroke-width="8"/>
    ${pips}
    <text x="50%" y="486" text-anchor="middle" font-family="Arial" font-size="20" fill="#7dd3fc">BOTCRAFT · DADO</text>
  </svg>`;
}

export async function createDiceSticker(value) {
  const png = await sharp(Buffer.from(diceSvg(value))).png().toBuffer();
  const webp = await imageToWebp(png);
  return addStickerMetadata(webp, 'BOTCRAFT · DADO', 'BOTCRAFT ACADEMY');
}

function coinSvg(side) {
  const label = side === 'cara' ? 'CARA' : 'SELLO';
  const symbol = side === 'cara' ? '★' : '⚡';
  return `<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="c" cx="35%" cy="30%" r="75%">
      <stop offset="0%" stop-color="#fde68a"/><stop offset="55%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#b45309"/>
    </radialGradient></defs>
    <rect width="512" height="512" fill="#020617"/>
    <circle cx="256" cy="256" r="196" fill="url(#c)" stroke="#fef3c7" stroke-width="12"/>
    <circle cx="256" cy="256" r="160" fill="none" stroke="#92400e" stroke-width="6" opacity="0.5"/>
    <text x="50%" y="46%" text-anchor="middle" font-size="150" fill="#78350f">${symbol}</text>
    <text x="50%" y="70%" text-anchor="middle" font-family="Arial" font-weight="700" font-size="54" fill="#78350f">${label}</text>
    <text x="50%" y="90%" text-anchor="middle" font-family="Arial" font-size="20" fill="#7dd3fc">BOTCRAFT · MONEDA</text>
  </svg>`;
}

export async function createCoinSticker(side) {
  const png = await sharp(Buffer.from(coinSvg(side))).png().toBuffer();
  const webp = await imageToWebp(png);
  return addStickerMetadata(webp, 'BOTCRAFT · MONEDA', 'BOTCRAFT ACADEMY');
}

async function readDefaultBanner() {
  const pngPath = path.join(config.paths.assets, 'banner.png');
  if (existsSync(pngPath)) return { buffer: await readFile(pngPath) };
  const svg = await readFile(defaultBannerPath());
  const png = await sharp(svg).resize(1280, 640, { fit: 'cover' }).png().toBuffer();
  return { buffer: png };
}

export async function getBannerImage(settings) {
  const banner = settings?.banner || 'default';
  if (typeof banner === 'string' && /^https?:\/\//i.test(banner)) {
    return { url: banner };
  }
  if (banner === 'default') {
    return readDefaultBanner();
  }
  const filePath = path.isAbsolute(banner) ? banner : path.resolve(config.rootDir, banner);
  if (!existsSync(filePath)) {
    return readDefaultBanner();
  }
  if (filePath.endsWith('.svg')) {
    const pngPath = filePath.replace(/\.svg$/i, '.png');
    if (existsSync(pngPath)) return { buffer: await readFile(pngPath) };
    const png = await sharp(await readFile(filePath)).resize(1280, 640, { fit: 'cover' }).png().toBuffer();
    return { buffer: png };
  }
  return { buffer: await readFile(filePath) };
}

export async function saveCustomBanner(buffer, extension = 'jpg') {
  const safeExt = ['jpg', 'jpeg', 'png', 'webp'].includes(extension) ? extension : 'jpg';
  const sharpModule = sharp(buffer, { failOn: 'none' });
  const normalized =
    safeExt === 'png'
      ? await sharpModule.png().toBuffer()
      : await sharpModule.jpeg({ quality: 92 }).toBuffer();
  const dir = path.join(config.paths.database, 'banners');
  await (await import('node:fs/promises')).mkdir(dir, { recursive: true });
  const filePath = path.join(dir, `custom-${Date.now()}.${safeExt === 'jpeg' ? 'jpg' : safeExt}`);
  await writeFile(filePath, normalized);
  return filePath;
}

export { escapeRegex };
