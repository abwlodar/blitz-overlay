// Builds the static generator site into _site/.
// Bundles 1.8.9 vanilla item models (local) + latest Minecraft release item definitions
// (fetched from Mojang + misode/mcmeta) so the browser can assemble overlay zips client-side.
import { promises as fs } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, '_site');
const defaultsDir = join(root, '1.8.9 default/assets/minecraft/models/item');
const presetDir = join(root, 'resourcepack/assets/minecraft/models/item');

const LEGACY_TO_MODERN_ID = {
  bottle_drinkable: 'potion',
  bottle_splash: 'splash_potion',
};

const jsonNames = async (dir) =>
  (await fs.readdir(dir)).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).sort();

async function fetchJson(url) {
  const res = await fetch(url, { headers: { 'user-agent': 'mcdropzoom-build' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
  return res.json();
}

async function fetchLatestRelease() {
  const manifest = await fetchJson('https://piston-meta.mojang.com/mc/game/version_manifest_v2.json');
  const latestId = manifest.latest.release;

  const versions = await fetchJson('https://raw.githubusercontent.com/misode/mcmeta/summary/versions/data.min.json');
  const meta = versions.find((v) => v.id === latestId);
  if (!meta) throw new Error(`Version ${latestId} not found in misode/mcmeta summary`);

  const rawItems = await fetchJson(
    `https://raw.githubusercontent.com/misode/mcmeta/${encodeURIComponent(latestId)}-summary/assets/item_definition/data.min.json`,
  );

  // Drop non-renderable air item
  const items = {};
  for (const id of Object.keys(rawItems).sort()) {
    if (id === 'air') continue;
    items[id] = rawItems[id];
  }

  return {
    id: latestId,
    packFormat: [meta.resource_pack_version, meta.resource_pack_version_minor ?? 0],
    items,
  };
}

async function main() {
  // 1.8.9 models from repo
  const models189 = {};
  for (const name of await jsonNames(defaultsDir)) {
    models189[name] = JSON.parse(await fs.readFile(join(defaultsDir, `${name}.json`), 'utf8'));
  }

  const blitz189 = await jsonNames(presetDir);
  const missing = blitz189.filter((n) => !models189[n]);
  if (missing.length) throw new Error(`Preset items without a 1.8.9 vanilla model: ${missing.join(', ')}`);

  // Latest release item definitions
  const latest = await fetchLatestRelease();
  const blitzLatest = blitz189
    .map((id) => LEGACY_TO_MODERN_ID[id] || id)
    .filter((id) => latest.items[id]);

  await fs.rm(out, { recursive: true, force: true }).catch(() => {});
  await fs.mkdir(out, { recursive: true });
  for (const f of await fs.readdir(join(root, 'site'))) {
    await fs.copyFile(join(root, 'site', f), join(out, f));
  }
  await fs.copyFile(join(root, 'resourcepack/pack.png'), join(out, 'pack.png'));

  const versionsManifest = {
    default: '1.8.9',
    versions: [
      {
        key: '1.8.9',
        label: '1.8.9',
        mode: 'legacy',
        packFormat: 1,
        file: 'models-1.8.9.json',
      },
      {
        key: 'latest',
        label: latest.id,
        mode: 'modern',
        packFormat: latest.packFormat,
        file: 'models-latest.json',
      },
    ],
  };

  await fs.writeFile(join(out, 'versions.json'), JSON.stringify(versionsManifest));
  await fs.writeFile(join(out, 'models-1.8.9.json'), JSON.stringify({ models: models189, presets: { blitz: blitz189 } }));
  await fs.writeFile(join(out, 'models-latest.json'), JSON.stringify({ items: latest.items, presets: { blitz: blitzLatest } }));

  console.log(
    `Built _site: 1.8.9 (${Object.keys(models189).length} models, blitz=${blitz189.length}) + ` +
    `latest ${latest.id} [format ${latest.packFormat.join('.')}] (${Object.keys(latest.items).length} items, blitz=${blitzLatest.length})`,
  );
}

main().catch((err) => { console.error(err); process.exit(1); });
