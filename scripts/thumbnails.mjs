// Writes a small WebP thumbnail of every project screenshot in public/projects to public/projects/thumbs.
// The archive and project rows show screenshots in tiles up to 96 by 60 px, so they load these (192 by 120,
// enough for 2x screens) instead of the full images. Run after adding or changing a screenshot: `pnpm thumbnails`.
import { mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SRC = 'public/projects';
const OUT = path.join(SRC, 'thumbs');
const [WIDTH, HEIGHT] = [192, 120];

await mkdir(OUT, { recursive: true });
const files = (await readdir(SRC, { withFileTypes: true })).filter((f) => f.isFile() && /\.(png|jpe?g|webp)$/i.test(f.name));
for (const { name } of files) {
  const out = path.join(OUT, `${path.parse(name).name}.webp`);
  const { size } = await sharp(path.join(SRC, name)).resize(WIDTH, HEIGHT, { fit: 'cover' }).webp({ quality: 75 }).toFile(out);
  console.log(`${out}: ${(size / 1024).toFixed(1)} KB`);
}
