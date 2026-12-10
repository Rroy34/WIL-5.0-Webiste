import { copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, realpathSync, rmSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = realpathSync(fileURLToPath(new URL('../', import.meta.url)));
const output = resolve(root, '.vercel-static');
if (dirname(output) !== root) throw new Error('Invalid static output path');
if (existsSync(output)) {
  if (lstatSync(output).isSymbolicLink() || realpathSync(output) !== output) {
    throw new Error('Static output must be a regular project directory');
  }
  rmSync(output, { recursive: true });
}

function copy(relativePath) {
  const destination = join(output, relativePath);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(join(root, relativePath), destination);
}

function copyImages(directory) {
  for (const entry of readdirSync(join(root, directory), { withFileTypes: true })) {
    const relativePath = join(directory, entry.name);
    if (entry.isDirectory()) {
      copyImages(relativePath);
      continue;
    }
    if (!entry.isFile() || !/\.(webp|jpe?g|jfif|png)$/i.test(entry.name)) continue;
    if (/^video-poster-\d{2}\.jpg$/i.test(entry.name)) continue;
    if (/^video-poster-(?:0[4-9]|1[0-3])\.webp$/i.test(entry.name)) continue;
    if (entry.name === 'BML Munjal University Logo_Jan_2026-01.png') continue;
    copy(relativePath);
  }
}

for (const file of ['index.html', 'style.css', 'script.js']) copy(file);
copyImages(join('assets', 'images'));
console.log(`Static site ready in ${output.slice(root.length + sep.length)}`);
