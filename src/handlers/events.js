import { jidNumber, sleep } from '../core/utils.js';
import {
  getGroupMetadata,
  getGroupSettings,
  invalidateGroup,
} from '../services/groups.js';

function fillTemplate(template, { user, group, count, desc }) {
  return String(template)
    .replace(/\{user\}/g, user)
    .replace(/\{group\}/g, group)
    .replace(/\{count\}/g, String(count))
    .replace(/\{desc\}/g, desc || 'Sin descripción');
}

export async function handleGroupParticipants(sock, update) {
  const { id, participants = [], action } = update || {};
  if (!id || !['add', 'remove'].includes(action)) return;
  const settings = await getGroupSettings(id);
  const configForAction = action === 'add' ? settings.welcome : settings.goodbye;
  if (!configForAction?.enabled) {
    invalidateGroup(id);
    return;
  }

  let metadata;
  try {
    metadata = await getGroupMetadata(sock, id, true);
  } catch {
    return;
  }

  for (const participant of participants) {
    const raw = typeof participant === 'string' ? participant : participant?.id;
    if (!raw) continue;
    const number = jidNumber(raw);
    const text = fillTemplate(configForAction.text, {
      user: `@${number}`,
      group: metadata.subject || 'el grupo',
      count: metadata.participants?.length || 0,
      desc: metadata.desc || '',
    });
    await sleep(1200);
    await sock
      .sendMessage(id, {
        text,
        mentions: [raw],
      })
      .catch(() => {});
  }
  invalidateGroup(id);
}
