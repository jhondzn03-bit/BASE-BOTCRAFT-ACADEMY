import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const dataDir = await mkdtemp(path.join(tmpdir(), 'botcraft-core-'));
process.env.DATA_DIR = dataDir;
process.env.SESSIONS_DIR = path.join(dataDir, 'sessions');
process.env.TEMP_DIR = path.join(dataDir, 'temp');

const utils = await import('../src/core/utils.js');
const { CommandRegistry } = await import('../src/core/registry.js');
const settings = await import('../src/core/settings.js');
const moderators = await import('../src/core/moderators.js');

test.after(async () => {
  await rm(dataDir, { recursive: true, force: true });
});

test('utilidades básicas', () => {
  assert.equal(utils.cleanNumber('+503 6963-5962'), '50369635962');
  assert.equal(utils.jidNumber('50375638328:12@s.whatsapp.net'), '50375638328');
  assert.equal(utils.toJid('503 7563 8328'), '50375638328@s.whatsapp.net');
  assert.equal(utils.formatBytes(1536), '1.5 KB');
  assert.equal(utils.formatDuration(3661000), '1h 1m 1s');
  assert.equal(utils.extractUrl('mira https://example.com/video?a=1 fin'), 'https://example.com/video?a=1');
  assert.equal(utils.isUrl('https://example.com'), true);
  assert.equal(utils.isUrl('no-es-url'), false);
  assert.equal(utils.escapeRegex('a.b*c'), 'a\\.b\\*c');
  const random = utils.randInt(1, 6);
  assert.ok(random >= 1 && random <= 6);
});

test('chunkText respeta el límite', () => {
  const parts = utils.chunkText('a\n'.repeat(3000), 1000);
  assert.ok(parts.length > 1);
  for (const part of parts) assert.ok(part.length <= 1000);
});

test('registro de comandos detecta duplicados', () => {
  const registry = new CommandRegistry();
  registry.register({ name: 'demo', aliases: ['d'], run: async () => {} });
  assert.equal(registry.get('DEMO')?.name, 'demo');
  assert.equal(registry.get('d')?.name, 'demo');
  assert.throws(
    () => registry.register({ name: 'demo', run: async () => {} }),
    /Comando duplicado/,
  );
  assert.throws(() => registry.register({ name: 'roto' }), /Plugin inválido/);
});

test('settings persiste por bot', async () => {
  const initial = await settings.getSettings('main');
  assert.equal(initial.botName, 'BOTCRAFT BASE');
  await settings.updateSettings('main', { prefix: '!' });
  const updated = await settings.getSettings('main');
  assert.equal(updated.prefix, '!');
  await settings.resetSettings('main');
  assert.equal((await settings.getSettings('main')).prefix, '.');
});

test('moderadores y premium persisten', async () => {
  await moderators.addMod('main', '503 1111 2222');
  await moderators.addPremium('main', '503 3333 4444');
  assert.equal(await moderators.isModNumber('main', '50311112222'), true);
  assert.equal(await moderators.isPremiumNumber('main', '50333334444'), true);
  await moderators.removeMod('main', '50311112222');
  await moderators.removePremium('main', '50333334444');
  assert.equal(await moderators.isModNumber('main', '50311112222'), false);
  assert.equal(await moderators.isPremiumNumber('main', '50333334444'), false);
});

const message = await import('../src/core/message.js');

function makeStatusReply({ text = '.ping', jid = '50399990000@s.whatsapp.net', author = '50369635962@s.whatsapp.net', quotedMessage = { conversation: 'Estado' } } = {}) {
  return {
    key: { remoteJid: jid, fromMe: false, id: 'STATUS-REPLY-1' },
    message: {
      extendedTextMessage: {
        text,
        contextInfo: {
          remoteJid: 'status@broadcast',
          stanzaId: 'STATUS-1',
          participant: author,
          quotedMessage,
        },
      },
    },
  };
}

test('detecta respuestas a estados y conserva autor y destinatario', () => {
  const reply = makeStatusReply();
  const status = message.getStatusReplyContext(reply);
  assert.ok(status);
  assert.equal(status.isStatusReply, true);
  assert.equal(status.authorJid, '50369635962@s.whatsapp.net');
  assert.equal(status.responseJid, '50399990000@s.whatsapp.net');
  assert.equal(status.statusKey.remoteJid, 'status@broadcast');
  assert.equal(status.statusKey.id, 'STATUS-1');
});

test('usa el medio del estado citado para comandos multimedia', () => {
  const reply = makeStatusReply({
    quotedMessage: { imageMessage: { url: 'https://example.com/estado.jpg', mimetype: 'image/jpeg' } },
  });
  const media = message.getMediaTarget(reply);
  assert.equal(media.type, 'image');
  assert.equal(media.quoted, true);
  assert.equal(media.target.key.remoteJid, 'status@broadcast');
  assert.equal(media.content.url, 'https://example.com/estado.jpg');
});

test('extrae medios envueltos en estados de grupo', () => {
  const reply = makeStatusReply({
    quotedMessage: {
      groupStatusMessageV2: {
        message: { videoMessage: { url: 'https://example.com/estado.mp4', mimetype: 'video/mp4' } },
      },
    },
  });
  const media = message.getMediaTarget(reply);
  assert.equal(media.type, 'video');
  assert.equal(media.content.url, 'https://example.com/estado.mp4');
});

test('ignora estados normales que no son respuestas', () => {
  const update = {
    key: {
      remoteJid: 'status@broadcast',
      fromMe: false,
      id: 'STATUS-2',
      participant: '50399990000@s.whatsapp.net',
    },
    message: { imageMessage: { url: 'https://example.com/estado.jpg' } },
  };
  assert.equal(message.getStatusReplyContext(update), null);
});
