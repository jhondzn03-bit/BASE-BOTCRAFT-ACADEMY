import { execFile } from 'node:child_process';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { config } from '../../config.js';
import { fetchJson, fetchText, formatBytes } from '../core/utils.js';

const run = promisify(execFile);
const YTDLP = process.env.YTDLP_PATH || 'yt-dlp';

export async function hasYtDlp() {
  try {
    await run(YTDLP, ['--version'], { timeout: 8000 });
    return true;
  } catch {
    return false;
  }
}

async function tempDir() {
  const dir = await mkdtemp(path.join(config.paths.temp, 'dl-')).catch(async () => {
    const fallback = path.join(config.paths.sessions, 'tmp');
    await (await import('node:fs/promises')).mkdir(fallback, { recursive: true });
    return mkdtemp(path.join(fallback, 'dl-'));
  });
  return dir;
}

function decodeEscaped(value = '') {
  try {
    return JSON.parse(`"${String(value).replace(/"/g, '\\"')}"`);
  } catch {
    return String(value)
      .replace(/\\u0026/g, '&')
      .replace(/\\u003d/g, '=')
      .replace(/\\u003f/g, '?')
      .replace(/\\u0025/g, '%')
      .replace(/\\\//g, '/');
  }
}

function absoluteTikwm(url = '') {
  if (!url) return '';
  return url.startsWith('http') ? url : `https://www.tikwm.com${url.startsWith('/') ? '' : '/'}${url}`;
}

export async function searchYoutube(query, { audio = true } = {}) {
  if (!(await hasYtDlp())) {
    throw new Error('yt-dlp no está instalado. Ejecuta: pkg install yt-dlp (o pip install yt-dlp)');
  }
  const dir = await tempDir();
  try {
    const { stdout } = await run(
      YTDLP,
      ['--no-playlist', '--no-warnings', '-J', `ytsearch1:${query}`],
      { timeout: config.commands.downloadTimeoutMs, maxBuffer: 1024 * 1024 * 32 },
    );
    const info = JSON.parse(stdout);
    const video = info.entries?.[0] || info;
    if (!video?.webpage_url) throw new Error('No se encontró el video solicitado');

    const outputTemplate = path.join(dir, audio ? 'audio.%(ext)s' : 'video.%(ext)s');
    const common = ['--no-playlist', '--no-warnings', '--restrict-filenames', '-o', outputTemplate];
    const limit = audio ? config.commands.playLimitMb : config.commands.videoLimitMb;
    const args = audio
      ? [
          ...common,
          '-f',
          `bestaudio[filesize<${limit}M]/bestaudio`,
          '-x',
          '--audio-format',
          'mp3',
          '-x',
          video.webpage_url,
        ]
      : [
          ...common,
          '-f',
          `bv*[height<=720][filesize<${limit}M]+ba/b[height<=720][filesize<${limit}M]/b`,
          '--merge-output-format',
          'mp4',
          video.webpage_url,
        ];
    await run(YTDLP, args, {
      timeout: config.commands.downloadTimeoutMs,
      maxBuffer: 1024 * 1024 * 32,
    });
    const files = await readdir(dir);
    const file = files.find((name) => name.startsWith(audio ? 'audio.' : 'video.'));
    if (!file) throw new Error('La descarga terminó sin archivo de salida');
    const buffer = await readFile(path.join(dir, file));
    return {
      buffer,
      title: video.title || query,
      author: video.uploader || video.channel || '',
      duration: video.duration || 0,
      thumbnail: video.thumbnail || '',
      url: video.webpage_url,
      fileName: file,
      size: buffer.length,
      sizeLabel: formatBytes(buffer.length),
    };
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}

export async function downloadTikTok(url) {
  const endpoint = `${config.apis.tiktok.replace(/\/?$/, '/')}?url=${encodeURIComponent(url)}`;
  const data = await fetchJson(endpoint, { timeoutMs: 30000 });
  if (data.code && data.code !== 0) throw new Error(data.msg || 'No se pudo procesar el enlace de TikTok');
  const result = data.data || data;
  if (Array.isArray(result.images) && result.images.length) {
    return {
      type: 'images',
      title: result.title || 'TikTok',
      author: result.author?.unique_id || result.author?.nickname || '',
      cover: absoluteTikwm(result.cover),
      images: result.images.slice(0, 10).map(absoluteTikwm),
    };
  }
  const video = absoluteTikwm(result.play || result.hdplay || result.wmplay);
  if (!video) throw new Error('La API de TikTok no devolvió un video válido');
  return {
    type: 'video',
    title: result.title || 'TikTok',
    author: result.author?.unique_id || result.author?.nickname || '',
    cover: absoluteTikwm(result.cover),
    video,
    music: absoluteTikwm(result.music),
  };
}

export async function downloadInstagram(url) {
  if (config.apis.instagram) {
    const api = `${config.apis.instagram}${config.apis.instagram.includes('?') ? '&' : '?'}url=${encodeURIComponent(url)}`;
    const data = await fetchJson(api, { timeoutMs: 30000 });
    const media = data.video || data.url || data.media || data.data?.url || data.data?.video;
    if (media) return { type: 'video', url: media, title: data.title || 'Instagram' };
  }
  const shortcode = url.match(/\/(?:p|reel|reels|tv)\/([A-Za-z0-9_-]+)/)?.[1];
  if (!shortcode) throw new Error('Enlace de Instagram inválido');
  const html = await fetchText(`https://www.instagram.com/p/${shortcode}/embed/captioned/`, {
    timeoutMs: 30000,
    headers: { 'user-agent': 'Mozilla/5.0 (Linux; Android 13) Chrome/124 Mobile Safari/537.36' },
  });
  const video =
    html.match(/"video_url":"([^"]+)"/)?.[1] ||
    html.match(/<meta[^>]+property="og:video"[^>]+content="([^"]+)"/i)?.[1] ||
    html.match(/"contentUrl":"([^"]+)"/)?.[1];
  const image =
    html.match(/"display_url":"([^"]+)"/)?.[1] ||
    html.match(/<meta[^>]+property="og:image"[^>]+content="([^"]+)"/i)?.[1];
  const title =
    html.match(/<meta[^>]+property="og:title"[^>]+content="([^"]+)"/i)?.[1] || 'Instagram';
  if (video) return { type: 'video', url: decodeEscaped(video), title: decodeEscaped(title) };
  if (image) return { type: 'image', url: decodeEscaped(image), title: decodeEscaped(title) };
  throw new Error(
    'Instagram no devolvió multimedia pública. Configura INSTAGRAM_API en .env o prueba otro enlace.',
  );
}

export async function downloadFacebook(url) {
  if (config.apis.facebook) {
    const api = `${config.apis.facebook}${config.apis.facebook.includes('?') ? '&' : '?'}url=${encodeURIComponent(url)}`;
    const data = await fetchJson(api, { timeoutMs: 30000 });
    const media = data.video || data.url || data.hd || data.sd || data.data?.url;
    if (media) return { type: 'video', url: media, title: data.title || 'Facebook' };
  }
  const html = await fetchText(url, {
    timeoutMs: 30000,
    headers: {
      'user-agent':
        'Mozilla/5.0 (Linux; Android 13; SM-G991B) AppleWebKit/537.36 Chrome/124 Mobile Safari/537.36',
      'accept-language': 'es-ES,es;q=0.9,en;q=0.8',
    },
  });
  const patterns = [
    /"browser_native_hd_url":"([^"]+)"/,
    /"browser_native_sd_url":"([^"]+)"/,
    /"playable_url_quality_hd":"([^"]+)"/,
    /"playable_url":"([^"]+)"/,
    /<meta[^>]+property="og:video"[^>]+content="([^"]+)"/i,
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) {
      return {
        type: 'video',
        url: decodeEscaped(match[1]),
        title:
          html.match(/<meta[^>]+property="og:title"[^>]+content="([^"]+)"/i)?.[1] || 'Facebook',
      };
    }
  }
  throw new Error(
    'Facebook no devolvió el video (puede ser privado). Configura FACEBOOK_API en .env.',
  );
}

export async function downloadPinterest(input) {
  const isLink = /^https?:\/\//i.test(input);
  if (config.apis.pinterest) {
    const api = `${config.apis.pinterest}${config.apis.pinterest.includes('?') ? '&' : '?'}url=${encodeURIComponent(input)}`;
    const data = await fetchJson(api, { timeoutMs: 30000 });
    const media = data.video || data.url || data.image || data.data?.url;
    if (media) return { type: 'image', url: media, title: data.title || 'Pinterest' };
  }
  if (isLink) {
    const html = await fetchText(input, { timeoutMs: 30000 });
    const video =
      html.match(/<meta[^>]+property="og:video"[^>]+content="([^"]+)"/i)?.[1] ||
      html.match(/"video_url":"([^"]+)"/)?.[1];
    const image =
      html.match(/<meta[^>]+property="og:image"[^>]+content="([^"]+)"/i)?.[1] ||
      html.match(/"url":"(https:\/\/i\.pinimg\.com[^"]+)"/)?.[1];
    if (video) return { type: 'video', url: decodeEscaped(video), title: 'Pinterest' };
    if (image) return { type: 'image', url: decodeEscaped(image), title: 'Pinterest' };
    throw new Error('No se encontró multimedia en el enlace de Pinterest');
  }

  const searchUrl = `https://www.pinterest.com/search/pins/?q=${encodeURIComponent(input)}`;
  const html = await fetchText(searchUrl, { timeoutMs: 30000 });
  const found = [...html.matchAll(/https:\/\/i\.pinimg\.com\/[^"\\\s]+/g)]
    .map((match) => match[0])
    .filter((value) => /\/originals\/|\/736x\/|\/564x\//.test(value))
    .filter((value, index, list) => list.indexOf(value) === index)
    .slice(0, 6);
  if (!found.length) throw new Error('Pinterest no devolvió imágenes para esa búsqueda');
  return { type: 'images', images: found, title: `Pinterest: ${input}` };
}
