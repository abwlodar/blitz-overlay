// Builds the static generator site into _site/.
// Bundles every vanilla 1.8.9 item model + the preset from resourcepack/ into one JSON file
// so the browser can assemble the overlay zip entirely client-side.
import { promises as fs } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, '_site');
const defaultsDir = join(root, '1.8.9 default/assets/minecraft/models/item');
const presetDir = join(root, 'resourcepack/assets/minecraft/models/item');

const jsonNames = async (dir) =>
  (await fs.readdir(dir)).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).sort();

async function main() {
  const models = {};
  for (const name of await jsonNames(defaultsDir)) {
    models[name] = JSON.parse(await fs.readFile(join(defaultsDir, `${name}.json`), 'utf8'));
  }

  const blitz = await jsonNames(presetDir);
  const missing = blitz.filter((n) => !models[n]);
  if (missing.length) throw new Error(`Preset items without a vanilla model: ${missing.join(', ')}`);

  await fs.rmdir(out, { recursive: true }).catch(() => {});
  await fs.mkdir(out, { recursive: true });
  for (const f of await fs.readdir(join(root, 'site'))) await fs.copyFile(join(root, 'site', f), join(out, f));
  await fs.copyFile(join(root, 'resourcepack/pack.png'), join(out, 'pack.png'));
  await fs.writeFile(join(out, 'models.json'), JSON.stringify({ models, presets: { blitz } }));

  console.log(`Built _site: ${Object.keys(models).length} models, blitz preset = ${blitz.length} items`);
}

main().catch((err) => { console.error(err); process.exit(1); });
