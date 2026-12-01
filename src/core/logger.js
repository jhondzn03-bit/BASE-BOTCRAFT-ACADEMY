import pino from 'pino';
import { config } from '../../config.js';

export const logger = pino({
  level: config.logLevel,
  base: { bot: config.botName },
  timestamp: pino.stdTimeFunctions.isoTime,
});
