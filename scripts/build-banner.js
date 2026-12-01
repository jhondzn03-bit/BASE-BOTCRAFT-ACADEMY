import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { config } from '../config.js';

const input = path.join(config.paths.assets, 'banner.svg');
const output = path.join(config.paths.assets, 'banner.png');

const svg = await readFile(input);
const png = await sharp(svg).resize(1280, 640).png().toBuffer();
await writeFile(output, png);
console.log(`Banner generado: ${output}`);
