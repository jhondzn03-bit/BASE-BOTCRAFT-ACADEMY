import { config } from '../../config.js';

const dateFormatter = new Intl.DateTimeFormat('es-ES', {
  timeZone: config.timezone,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

const timeFormatter = new Intl.DateTimeFormat('es-ES', {
  timeZone: config.timezone,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

export const currentDate = () => dateFormatter.format(new Date());
export const currentTime = () => timeFormatter.format(new Date());

export function uptime(startedAt = Date.now() - process.uptime() * 1000) {
  const total = Math.max(0, Math.floor((Date.now() - startedAt) / 1000));
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const parts = [];
  if (days) parts.push(`${days}d`);
  if (hours) parts.push(`${hours}h`);
  if (minutes) parts.push(`${minutes}m`);
  parts.push(`${seconds}s`);
  return parts.join(' ');
}

export function messageLatency(message = {}) {
  const timestamp = Number(message.messageTimestamp || 0);
  if (!timestamp) return 0;
  const ms = timestamp * (timestamp > 1e12 ? 1 : 1000);
  return Math.max(0, Date.now() - ms);
}
