import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const workDir = await mkdtemp(path.join(tmpdir(), 'botcraft-stickers-'));
process.env.DATA_DIR = path.join(workDir, 'data');
process.env.SESSIONS_DIR = path.join(workDir, 'sessions');
process.env.TEMP_DIR = path.join(workDir, 'temp');

const sticker = await import('../src/services/sticker.js');

function hasCommand(command, args = ['-version']) {
  try {
    execFileSync(command, args, { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

const ffmpegReady = await sticker.hasFfmpeg();
const webpToolsReady = hasCommand('webpmux', ['-version']) && hasCommand('dwebp', ['-version']);

test.after(async () => {
  await rm(workDir, { recursive: true, force: true });
});

test('crea stickers estáticos y los convierte a imagen', async () => {
  const dice = await sticker.createDiceSticker(6);
  assert.ok(dice.length > 1000);
  assert.equal(await sticker.isAnimated(dice), false);
  const png = await sticker.webpToImage(dice, 'png');
  assert.deepEqual([...png.subarray(0, 4)], [0x89, 0x50, 0x4e, 0x47]);
  const brat = await sticker.createTextSticker('HOLA BOTCRAFT', { brat: true });
  assert.ok(brat.length > 100);
});

test('aplica metadatos a un sticker', async () => {
  const coin = await sticker.createCoinSticker('cara');
  const withMeta = await sticker.addStickerMetadata(coin, 'TEST PACK', 'TEST AUTHOR');
  assert.ok(withMeta.length > 0);
});

test('convierte video a WebP animado y WebP a MP4', { timeout: 90000 }, async (t) => {
  if (!ffmpegReady) return t.skip('ffmpeg no disponible');
  const videoPath = path.join(workDir, 'test.mp4');
  execFileSync('ffmpeg', [
    '-y',
    '-hide_banner',
    '-v',
    'error',
    '-f',
    'lavfi',
    '-i',
    'testsrc=size=320x320:rate=12',
    '-t',
    '1',
    '-pix_fmt',
    'yuv420p',
    videoPath,
  ]);
  const video = await readFile(videoPath);
  const webp = await sticker.videoToWebp(video, 'mp4');
  assert.ok(webp.length > 1000);
  assert.equal(await sticker.isAnimated(webp), true);
  if (!webpToolsReady) return t.skip('webpmux/dwebp no disponibles');
  const mp4 = await sticker.webpToMp4(webp, { animated: true, seconds: 2 });
  assert.ok(mp4.length > 1000);
  assert.equal(mp4.subarray(4, 8).toString('ascii'), 'ftyp');
});

test('genera ATTp animado', { timeout: 90000 }, async (t) => {
  if (!ffmpegReady) return t.skip('ffmpeg no disponible');
  const attp = await sticker.createAnimatedTextSticker('BOTCRAFT BASE');
  assert.ok(attp.length > 1000);
  assert.equal(await sticker.isAnimated(attp), true);
});
