// Rasterises src/app/icon.svg (written by the logo tests) into src/app/favicon.ico at 16, 32 and 48 px.
// Run after changing the logo: `pnpm vitest run -u && pnpm favicon`.
import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const SIZES = [16, 32, 48];
const svg = await readFile('src/app/icon.svg');
const pngs = await Promise.all(SIZES.map((size) => sharp(svg, { density: 72 * (size / 64) * 4 }).resize(size, size).png().toBuffer()));

// ICO container: a 6-byte header, a 16-byte entry per image, then the PNG data.
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(pngs.length, 4);
let offset = 6 + 16 * pngs.length;
const entries = pngs.map((png, i) => {
  const entry = Buffer.alloc(16);
  entry.writeUInt8(SIZES[i] % 256, 0); // width (0 means 256)
  entry.writeUInt8(SIZES[i] % 256, 1); // height
  entry.writeUInt16LE(1, 4); // colour planes
  entry.writeUInt16LE(32, 6); // bits per pixel
  entry.writeUInt32LE(png.length, 8);
  entry.writeUInt32LE(offset, 12);
  offset += png.length;
  return entry;
});
await writeFile('src/app/favicon.ico', Buffer.concat([header, ...entries, ...pngs]));
console.log(`favicon.ico: ${SIZES.join(', ')} px`);
