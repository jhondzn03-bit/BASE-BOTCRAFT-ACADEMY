import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const workDir = await mkdtemp(path.join(tmpdir(), 'botcraft-handler-'));
process.env.DATA_DIR = path.join(workDir, 'data');
process.env.SESSIONS_DIR = path.join(workDir, 'sessions');
process.env.TEMP_DIR = path.join(workDir, 'temp');

const { config } = await import('../config.js');
const { loadPlugins } = await import('../src/core/loader.js');
const { registry } = await import('../src/core/registry.js');
const { handleMessage } = await import('../src/handlers/message.js');
const settings = await import('../src/core/settings.js');

await loadPlugins(path.join(config.rootDir, 'plugins'), registry);

function createMockSock(participants = []) {
  const sent = [];
  const sock = {
    user: { id: '50375638328:1@s.whatsapp.net' },
    sent,
    async sendMessage(jid, content, options) {
      sent.push({ jid, content, options });
      return { key: { id: `MSG-${sent.length}` } };
    },
    async groupMetadata() {
      return { id: '120363000000000000@g.us', participants };
    },
    async groupParticipantsUpdate() {
      return [];
    },
    async groupSettingUpdate() {
      return {};
    },
    async updateProfileStatus() {
      return {};
    },
    async readMessages() {
      return {};
    },
    async sendPresenceUpdate() {
      return {};
    },
  };
  return sock;
}

function makeMessage(text, { jid = '50399990000@s.whatsapp.net', participant, fromMe = false } = {}) {
  return {
    key: {
      remoteJid: jid,
      fromMe,
      id: `TEST-${Math.random().toString(36).slice(2)}`,
      ...(participant ? { participant } : {}),
    },
    message: { conversation: text },
    pushName: 'Tester',
  };
}

const bot = { id: 'main', ownerNumber: config.ownerNumber };
const texts = (sock) => sock.sent.filter((item) => item.content?.text).map((item) => item.content.text);

test.after(async () => {
  await rm(workDir, { recursive: true, force: true });
});

test('el owner ejecuta ping', async () => {
  const sock = createMockSock();
  await handleMessage(sock, makeMessage('.ping', { jid: `${config.ownerNumber}@s.whatsapp.net` }), bot, { registry });
  assert.ok(texts(sock).some((text) => text.includes('PONG')));
});

test('un usuario normal no puede cambiar el prefijo', async () => {
  const sock = createMockSock();
  await handleMessage(sock, makeMessage('.setprefix !'), bot, { registry });
  assert.ok(texts(sock).some((text) => text.includes('exclusivo del OWNER')));
  assert.equal((await settings.getSettings('main')).prefix, '.');
});

test('el owner cambia el prefijo y se usa dinámicamente', async () => {
  const sock = createMockSock();
  await handleMessage(
    sock,
    makeMessage('.setprefix !', { jid: `${config.ownerNumber}@s.whatsapp.net` }),
    bot,
    { registry },
  );
  assert.equal((await settings.getSettings('main')).prefix, '!');
  const pingSock = createMockSock();
  await handleMessage(
    pingSock,
    makeMessage('!ping', { jid: `${config.ownerNumber}@s.whatsapp.net` }),
    bot,
    { registry },
  );
  assert.ok(texts(pingSock).some((text) => text.includes('PONG')));
  await settings.updateSettings('main', { prefix: '.' });
});

test('ppt valida opciones y responde', async () => {
  const sock = createMockSock();
  await handleMessage(sock, makeMessage('.ppt fuego'), bot, { registry });
  assert.ok(texts(sock).some((text) => text.includes('Elige')));
  const okSock = createMockSock();
  await handleMessage(okSock, makeMessage('.ppt piedra'), bot, { registry });
  assert.ok(texts(okSock).some((text) => /Ganaste|Perdiste|Empate/.test(text)));
});

test('ship calcula compatibilidad con dos números', async () => {
  const sock = createMockSock();
  await handleMessage(sock, makeMessage('.ship 50311112222 50333334444'), bot, { registry });
  assert.ok(texts(sock).some((text) => text.includes('Compatibilidad')));
});

test('kick se bloquea sin permisos de administrador', async () => {
  const groupJid = '120363000000000000@g.us';
  const sock = createMockSock([
    { id: '50375638328@s.whatsapp.net', admin: 'admin' },
  ]);
  await handleMessage(
    sock,
    makeMessage('.kick @50311112222', {
      jid: groupJid,
      participant: '50399990000@s.whatsapp.net',
    }),
    bot,
    { registry },
  );
  assert.ok(texts(sock).some((text) => text.includes('administrador')));
});

test('comando inexistente no responde', async () => {
  const sock = createMockSock();
  await handleMessage(sock, makeMessage('.noexiste'), bot, { registry });
  assert.equal(texts(sock).length, 0);
});

function makeStatusReply(text, { jid = '50399990000@s.whatsapp.net', author = '50369635962@s.whatsapp.net', quotedMessage = { conversation: 'Estado' }, statusChat = false } = {}) {
  const base = {
    key: {
      remoteJid: statusChat ? 'status@broadcast' : jid,
      fromMe: false,
      id: `STATUS-REPLY-${Math.random().toString(36).slice(2)}`,
      ...(statusChat ? { participant: jid } : {}),
    },
    message: {
      extendedTextMessage: {
        text,
        contextInfo: {
          ...(statusChat ? {} : { remoteJid: 'status@broadcast' }),
          stanzaId: 'STATUS-1',
          participant: author,
          quotedMessage,
        },
      },
    },
  };
  return base;
}

test('ejecuta comandos al responder a un estado', async () => {
  const sock = createMockSock();
  await handleMessage(sock, makeStatusReply('.ping'), bot, { registry });
  assert.ok(texts(sock).some((text) => text.includes('PONG')));
  assert.equal(sock.sent[0].jid, '50399990000@s.whatsapp.net');
});

test('responde al autor de la respuesta cuando el evento es status@broadcast', async () => {
  const sock = createMockSock();
  await handleMessage(sock, makeStatusReply('.ping', { statusChat: true }), bot, { registry });
  const text = sock.sent.find((item) => item.content?.text);
  assert.ok(text.content.text.includes('PONG'));
  assert.equal(text.jid, '50399990000@s.whatsapp.net');
});

test('mantiene permisos de owner en respuestas a estados', async () => {
  const sock = createMockSock();
  await handleMessage(sock, makeStatusReply('.setprefix !'), bot, { registry });
  assert.ok(texts(sock).some((text) => text.includes('exclusivo del OWNER')));
});

test('ignora actualizaciones de estado sin comando citado', async () => {
  const sock = createMockSock();
  await handleMessage(
    sock,
    {
      key: {
        remoteJid: 'status@broadcast',
        fromMe: false,
        id: 'STATUS-UPDATE',
        participant: '50399990000@s.whatsapp.net',
      },
      message: { imageMessage: { url: 'https://example.com/estado.jpg' } },
    },
    bot,
    { registry },
  );
  assert.equal(sock.sent.length, 0);
});
