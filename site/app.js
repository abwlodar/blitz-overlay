// MCdropzoom generator: everything runs client-side.
// Supports Minecraft 1.8.9 (legacy models/item) and the latest release (modern items/ + mcdropzoom namespace).

const SITE = 'abwlodar.github.io/mcdropzoom';
const DEFAULT_DESC = `&7generated on ${SITE}`;
const DEFAULT_SCALE = 2.5;
const defaultNameFor = (ver) => `&7${ver.label} items overlay`;

const LEGACY_TO_MODERN = { bottle_drinkable: 'potion', bottle_splash: 'splash_potion', web: 'cobweb', reeds: 'sugar_cane', skull_char: 'player_head' };
const MODERN_TO_LEGACY = Object.fromEntries(Object.entries(LEGACY_TO_MODERN).map(([a, b]) => [b, a]));

const MC_COLORS = {
  0: '#000000', 1: '#0000AA', 2: '#00AA00', 3: '#00AAAA', 4: '#AA0000', 5: '#AA00AA', 6: '#FFAA00', 7: '#AAAAAA',
  8: '#555555', 9: '#5555FF', a: '#55FF55', b: '#55FFFF', c: '#FF5555', d: '#FF55FF', e: '#FFFF55', f: '#FFFFFF',
};
const COLOR_NAMES = {
  0: 'Black', 1: 'Dark Blue', 2: 'Dark Green', 3: 'Dark Aqua', 4: 'Dark Red', 5: 'Dark Purple', 6: 'Gold', 7: 'Gray',
  8: 'Dark Gray', 9: 'Blue', a: 'Green', b: 'Aqua', c: 'Red', d: 'Light Purple', e: 'Yellow', f: 'White',
};
const FORMATS = [
  ['k', 'Obfuscated', '?'], ['l', 'Bold', 'B'], ['m', 'Strikethrough', 'S'],
  ['n', 'Underline', 'U'], ['o', 'Italic', 'I'], ['r', 'Reset', 'R'],
];

const CATEGORIES = [
  ['all', 'All'],
  ['selected', 'Selected'],
  ['combat', 'Combat & tools'],
  ['armor', 'Armor'],
  ['food', 'Food'],
  ['brewing', 'Potions & brewing'],
  ['valuables', 'Ores & valuables'],
  ['blocks', 'Blocks'],
  ['other', 'Other items'],
];

const LABELS = {
  bottle_drinkable: 'Potion', bottle_splash: 'Splash Potion', experience_bottle: 'Bottle o\' Enchanting',
  houstonia: 'Azure Bluet', paeonia: 'Peony', syringa: 'Lilac', double_rose: 'Rose Bush', reeds: 'Sugar Cane',
  skull_char: 'Player Head', web: 'Cobweb', netherbrick: 'Nether Brick (item)', nether_brick: 'Nether Bricks',
  speckled_melon: 'Glistering Melon', mob_spawner: 'Monster Spawner', noteblock: 'Note Block',
  lit_pumpkin: 'Jack o\'Lantern', fishing_rod_cast: 'Fishing Rod (cast)', waterlily: 'Lily Pad',
  bow_pulling_0: 'Bow (pulling 1)', bow_pulling_1: 'Bow (pulling 2)', bow_pulling_2: 'Bow (pulling 3)',
  cod: 'Raw Fish', cooked_cod: 'Cooked Fish', hardened_clay: 'Hardened Clay', ender_eye: 'Eye of Ender',
  reeds_item: 'Sugar Cane', slime: 'Slime Block', snow: 'Snow Block', snow_layer: 'Snow Layer',
};

const has = (list) => new Set(list.split(' '));
const COMBAT = has('bow bow_pulling_0 bow_pulling_1 bow_pulling_2 crossbow trident mace shield arrow spectral_arrow tipped_arrow fishing_rod fishing_rod_cast flint_and_steel shears ender_pearl snowball egg wind_charge fire_charge firework_rocket totem_of_undying lava_bucket water_bucket bucket compass recovery_compass carrot_on_a_stick warped_fungus_on_a_stick lead saddle tnt web cobweb');
const FOOD = has('apple golden_apple enchanted_golden_apple golden_carrot bread cookie cake carrot potato baked_potato poisonous_potato pumpkin_pie melon melon_slice glistering_melon_slice mushroom_stew rabbit_stew beetroot_soup suspicious_stew rotten_flesh spider_eye milk_bucket honey_bottle sweet_berries glow_berries chorus_fruit dried_kelp beetroot beef cooked_beef porkchop cooked_porkchop chicken cooked_chicken mutton cooked_mutton rabbit cooked_rabbit cod cooked_cod salmon cooked_salmon tropical_fish clownfish pufferfish');
const BREWING = has('bottle_drinkable bottle_splash potion splash_potion lingering_potion glass_bottle experience_bottle brewing_stand blaze_powder blaze_rod breeze_rod dragon_breath phantom_membrane magma_cream ghast_tear fermented_spider_eye speckled_melon nether_wart glowstone_dust gunpowder sugar cauldron rabbit_foot');
const VALUABLES = has('diamond emerald gold_ingot gold_nugget iron_ingot iron_nugget copper_ingot netherite_ingot netherite_scrap ancient_debris coal charcoal nether_star quartz redstone lapis_lazuli amethyst_shard echo_shard heavy_core heart_of_the_sea nautilus_shell shulker_shell trial_key ominous_trial_key enchanted_book diamond_block gold_block iron_block emerald_block netherite_block coal_block lapis_block redstone_block dragon_egg beacon enchanting_table anvil anvil_intact obsidian crying_obsidian end_portal_frame ender_chest shulker_box');

function isBlockEntry(entry, mode) {
  if (mode === 'legacy') return (entry.parent || '').startsWith('block/');
  return JSON.stringify(entry).includes('minecraft:block/');
}

function categoryOf(id, entry, mode) {
  if (/_(sword|axe|pickaxe|shovel|hoe|spear)$/.test(id) || COMBAT.has(id)) return 'combat';
  if (/_(helmet|chestplate|leggings|boots|horse_armor|nautilus_armor)$/.test(id) || id === 'elytra' || id === 'turtle_helmet' || id === 'wolf_armor') return 'armor';
  if (FOOD.has(id)) return 'food';
  if (BREWING.has(id)) return 'brewing';
  if (VALUABLES.has(id) || /_(ore|shulker_box)$/.test(id)) return 'valuables';
  if (isBlockEntry(entry, mode)) return 'blocks';
  return 'other';
}

function labelOf(id) {
  if (LABELS[id]) return LABELS[id];
  return id
    .replace(/^silver_/, 'light_gray_')
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

// ---------- DOM refs ----------
const $ = (id) => document.getElementById(id);
const el = {
  versions: $('versions'),
  grid: $('grid'), empty: $('empty'), count: $('count'), search: $('search'), cats: $('categories'),
  name: $('name'), desc: $('desc'), scale: $('scale'), scaleOut: $('scale-out'),
  icon: $('icon'), iconReset: $('icon-reset'), previewIcon: $('preview-icon'),
  previewName: $('preview-name'), previewDesc: $('preview-desc'),
  swatches: $('swatches'), formats: $('formats'), targetLabel: $('target-label'),
  download: $('download'), dlName: $('dl-name'), status: $('status'),
};

// ---------- State ----------
const state = {
  versions: [],
  version: null, // active entry from versions.json
  cache: {}, // key -> loaded payload
  entries: {}, // id -> legacy model OR modern item definition
  presets: {},
  items: [], // {id, label, cat, tile}
  selected: new Set(),
  category: 'all',
  query: '',
  target: el.name,
  customIcon: null, // Uint8Array (png)
  defaultIcon: null,
};

// ---------- Minecraft text rendering ----------
const toSection = (s) => s.replace(/&([0-9a-fk-or])/gi, (_, c) => '\xa7' + c.toLowerCase());
const stripCodes = (s) => toSection(s).replace(/\xa7[0-9a-fk-or]/g, '');

const shadowOf = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) >> 2, g = ((n >> 8) & 255) >> 2, b = (n & 255) >> 2;
  return `rgb(${r},${g},${b})`;
};

function renderMc(target, raw, defaultColor) {
  target.textContent = '';
  const text = toSection(raw);
  let fmt = { color: null, k: false, l: false, m: false, n: false, o: false };
  let buf = '';
  const flush = () => {
    if (!buf) return;
    const span = document.createElement('span');
    span.textContent = buf;
    if (fmt.color) {
      span.style.color = fmt.color;
      span.style.textShadow = `2px 2px 0 ${shadowOf(fmt.color)}`;
    }
    const cls = [fmt.l && 'b', fmt.o && 'i', fmt.n && 'u', fmt.m && 's'].filter(Boolean);
    if (cls.length) span.className = cls.join(' ');
    if (fmt.k) { span.dataset.obf = buf; span.classList.add('obf'); }
    target.appendChild(span);
    buf = '';
  };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '\xa7' && i + 1 < text.length) {
      const code = text[i + 1];
      flush();
      if (MC_COLORS[code]) fmt = { color: MC_COLORS[code], k: false, l: false, m: false, n: false, o: false };
      else if (code === 'r') fmt = { color: defaultColor, k: false, l: false, m: false, n: false, o: false };
      else if ('klmno'.includes(code)) fmt[code] = true;
      i++;
      continue;
    }
    buf += ch;
  }
  flush();
}

const OBF_CHARS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&?@';
setInterval(() => {
  for (const span of document.querySelectorAll('.obf')) {
    span.textContent = [...span.dataset.obf]
      .map((c) => (c === ' ' ? ' ' : OBF_CHARS[(Math.random() * OBF_CHARS.length) | 0]))
      .join('');
  }
}, 70);

// ---------- File naming ----------
function zipFileName() {
  let base = toSection(el.name.value)
    .replace(/[\u0000-\u001f<>:"/\\|?*]/g, '')
    .replace(/[. ]+$/, '')
    .trim();
  if (!stripCodes(base).trim()) base = 'overlay';
  return `${base}.zip`;
}

// ---------- Zip (store, no compression, files are tiny) ----------
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(data) {
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) c = CRC_TABLE[(c ^ data[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function buildZip(files) {
  const enc = new TextEncoder();
  const now = new Date();
  const dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
  const dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  const parts = [];
  const central = [];
  let offset = 0;

  for (const file of files) {
    const name = enc.encode(file.name);
    const data = file.data || new Uint8Array(0);
    const crc = crc32(data);
    const isDir = file.name.endsWith('/');

    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(6, 0x0800, true); // UTF-8 names
    local.setUint16(8, 0, true);
    local.setUint16(10, dosTime, true);
    local.setUint16(12, dosDate, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, data.length, true);
    local.setUint32(22, data.length, true);
    local.setUint16(26, name.length, true);
    local.setUint16(28, 0, true);
    parts.push(local, name, data);

    const cd = new DataView(new ArrayBuffer(46));
    cd.setUint32(0, 0x02014b50, true);
    cd.setUint16(4, 20, true);
    cd.setUint16(6, 20, true);
    cd.setUint16(8, 0x0800, true);
    cd.setUint16(10, 0, true);
    cd.setUint16(12, dosTime, true);
    cd.setUint16(14, dosDate, true);
    cd.setUint32(16, crc, true);
    cd.setUint32(20, data.length, true);
    cd.setUint32(24, data.length, true);
    cd.setUint16(28, name.length, true);
    cd.setUint32(38, isDir ? 0x10 : 0, true);
    cd.setUint32(42, offset, true);
    central.push(cd, name);

    offset += 30 + name.length + data.length;
  }

  const cdSize = central.reduce((n, p) => n + p.byteLength, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, cdSize, true);
  end.setUint32(16, offset, true);

  return new Blob([...parts, ...central, end], { type: 'application/zip' });
}

// JSON with non-ASCII escaped as \uXXXX so § survives any reader charset.
// Number arrays stay on one line, like in the vanilla model files.
const asciiJson = (obj, indent) =>
  JSON.stringify(obj, null, indent)
    .replace(/\[\s+([-\d.e,\s]+?)\s+\]/g, (_, inner) => `[ ${inner.split(/,\s*/).join(', ')} ]`)
    .replace(/[^\x00-\x7e]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));

function overlayLegacyModel(id, scale) {
  const model = structuredClone(state.entries[id]);
  model.display = {
    ...(model.display || {}),
    ground: { rotation: [0, 10, 0], translation: [0, 1, 0], scale: [scale, scale, scale] },
  };
  return model;
}

function stripMcNamespace(ref) {
  return ref.startsWith('minecraft:') ? ref.slice('minecraft:'.length) : ref;
}

function rewriteModernItemDef(def, referenced) {
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      for (const child of node) walk(child);
      return;
    }
    if ((node.type === 'minecraft:model' || node.type === 'model') && typeof node.model === 'string') {
      const ref = stripMcNamespace(node.model);
      if (!ref.includes(':')) {
        referenced.add(ref);
        node.model = `mcdropzoom:${ref}`;
      }
    } else if ((node.type === 'minecraft:special' || node.type === 'special') && typeof node.base === 'string') {
      const ref = stripMcNamespace(node.base);
      if (!ref.includes(':')) {
        referenced.add(ref);
        node.base = `mcdropzoom:${ref}`;
      }
    }
    for (const val of Object.values(node)) walk(val);
  };
  const cloned = structuredClone(def);
  walk(cloned);
  return cloned;
}

function withZipDirs(entries) {
  const dirs = new Set();
  const out = [];
  for (const entry of entries) {
    const parts = entry.name.split('/');
    let acc = '';
    for (let i = 0; i < parts.length - 1; i++) {
      acc += parts[i] + '/';
      if (!dirs.has(acc)) {
        dirs.add(acc);
        out.push({ name: acc });
      }
    }
    out.push(entry);
  }
  return out;
}

async function generate() {
  if (!state.selected.size) {
    setStatus('Pick at least one item first.', true);
    return;
  }
  const enc = new TextEncoder();
  const scale = Number(el.scale.value);
  const ver = state.version;
  const description = toSection(el.desc.value);

  const mcmeta =
    ver.mode === 'modern'
      ? { pack: { min_format: [ver.packFormat[0], 0], max_format: ver.packFormat, description } }
      : { pack: { pack_format: ver.packFormat, description } };

  const files = [
    { name: 'pack.mcmeta', data: enc.encode(asciiJson(mcmeta, 2) + '\n') },
    { name: 'pack.png', data: state.customIcon || state.defaultIcon },
  ];

  const ids = [...state.selected].sort();
  if (ver.mode === 'legacy') {
    for (const id of ids) {
      files.push({
        name: `assets/minecraft/models/item/${id}.json`,
        data: enc.encode(asciiJson(overlayLegacyModel(id, scale), 4) + '\n'),
      });
    }
  } else {
    const referenced = new Set();
    for (const id of ids) {
      const rewritten = rewriteModernItemDef(state.entries[id], referenced);
      files.push({
        name: `assets/minecraft/items/${id}.json`,
        data: enc.encode(asciiJson(rewritten, 2) + '\n'),
      });
    }
    for (const ref of [...referenced].sort()) {
      const model = {
        parent: `minecraft:${ref}`,
        display: {
          ground: { rotation: [0, 10, 0], translation: [0, 2, 0], scale: [scale, scale, scale] },
        },
      };
      files.push({
        name: `assets/mcdropzoom/models/${ref}.json`,
        data: enc.encode(asciiJson(model, 2) + '\n'),
      });
    }
  }

  const blob = buildZip(withZipDirs(files));
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = zipFileName();
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  setStatus(`Done (${ver.label}): ${state.selected.size} item${state.selected.size === 1 ? '' : 's'} enlarged ${scale}×.`);
}

function setStatus(msg, isError = false) {
  el.status.textContent = msg;
  el.status.classList.toggle('err', isError);
}

// ---------- Pack icon ----------
async function loadIcon(file) {
  const bmp = await createImageBitmap(file);
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = Math.min(bmp.width, bmp.height) > size; // keep pixel art crisp
  const side = Math.min(bmp.width, bmp.height);
  ctx.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, size, size);
  const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
  state.customIcon = new Uint8Array(await blob.arrayBuffer());
  el.previewIcon.src = URL.createObjectURL(blob);
  el.iconReset.hidden = false;
}

// ---------- UI ----------
function updatePreview() {
  renderMc(el.previewName, el.name.value, '#FFFFFF');
  renderMc(el.previewDesc, el.desc.value, '#808080');
  el.dlName.textContent = stripCodes(zipFileName());
  el.scaleOut.textContent = `${Number(el.scale.value)}×`;
}

function updateCounts() {
  const n = state.selected.size;
  el.count.textContent = `${n} selected`;
  el.download.disabled = n === 0;
  for (const chip of el.cats.children) {
    const cat = chip.dataset.cat;
    const total = cat === 'selected' ? n : cat === 'all' ? state.items.length : state.items.filter((it) => it.cat === cat).length;
    chip.querySelector('.n').textContent = total;
  }
}

function matches(item) {
  if (state.category === 'selected' && !state.selected.has(item.id)) return false;
  if (state.category !== 'all' && state.category !== 'selected' && item.cat !== state.category) return false;
  if (!state.query) return true;
  return state.query.split(/\s+/).every((q) => item.search.includes(q));
}

function applyFilter() {
  let shown = 0;
  for (const item of state.items) {
    const ok = matches(item);
    item.tile.hidden = !ok;
    if (ok) shown++;
  }
  el.empty.hidden = shown > 0;
  el.empty.textContent = state.category === 'selected' && !state.query ? 'Nothing selected yet.' : 'No items match your search.';
}

function setSelected(id, on) {
  if (on) state.selected.add(id);
  else state.selected.delete(id);
  const item = state.items.find((it) => it.id === id);
  if (item) item.tile.setAttribute('aria-pressed', String(on));
}

function refreshTiles() {
  for (const item of state.items) item.tile.setAttribute('aria-pressed', String(state.selected.has(item.id)));
}

function changed({ filter = false } = {}) {
  updateCounts();
  if (filter || state.category === 'selected') applyFilter();
  saveHash();
}

function renderItems() {
  el.grid.textContent = '';
  const frag = document.createDocumentFragment();
  const order = Object.fromEntries(CATEGORIES.map(([c], i) => [c, i]));
  const mode = state.version.mode;
  state.items = Object.keys(state.entries)
    .map((id) => {
      const label = labelOf(id);
      return { id, label, cat: categoryOf(id, state.entries[id], mode), search: `${id} ${label}`.toLowerCase().replace(/_/g, ' ') };
    })
    .sort((a, b) => order[a.cat] - order[b.cat] || a.label.localeCompare(b.label));

  for (const item of state.items) {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'tile';
    tile.dataset.id = item.id;
    tile.setAttribute('aria-pressed', 'false');
    tile.innerHTML = `<span class="box" aria-hidden="true"></span><span class="label"><b></b><small></small></span>`;
    tile.querySelector('b').textContent = item.label;
    tile.querySelector('small').textContent = item.id;
    tile.title = item.label;
    item.tile = tile;
    frag.appendChild(tile);
  }
  el.grid.appendChild(frag);
}

function buildUI() {
  // Version switcher
  for (const ver of state.versions) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ver-btn';
    b.dataset.ver = ver.key;
    b.textContent = ver.key === 'latest' ? `Latest (${ver.label})` : ver.label;
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => selectVersion(ver.key));
    el.versions.appendChild(b);
  }

  // Category chips
  for (const [cat, label] of CATEGORIES) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip';
    chip.dataset.cat = cat;
    chip.setAttribute('aria-pressed', String(cat === state.category));
    chip.innerHTML = `${label}<span class="n"></span>`;
    chip.addEventListener('click', () => {
      state.category = cat;
      for (const c of el.cats.children) c.setAttribute('aria-pressed', String(c === chip));
      applyFilter();
    });
    el.cats.appendChild(chip);
  }

  el.grid.addEventListener('click', (e) => {
    const tile = e.target.closest('.tile');
    if (!tile) return;
    setSelected(tile.dataset.id, !state.selected.has(tile.dataset.id));
    changed();
  });

  // Presets / bulk actions
  document.querySelector('.presets').addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.dataset.preset) {
      state.selected = new Set(state.presets[btn.dataset.preset]);
      refreshTiles();
    } else {
      const on = btn.dataset.action === 'select-visible';
      for (const item of state.items) if (!item.tile.hidden) setSelected(item.id, on);
    }
    changed({ filter: true });
  });

  el.search.addEventListener('input', () => {
    state.query = el.search.value.trim().toLowerCase().replace(/_/g, ' ');
    applyFilter();
  });

  // Formatting code buttons
  for (const [code, hex] of Object.entries(MC_COLORS)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sw';
    b.style.background = hex;
    b.textContent = code;
    b.title = `&${code} · ${COLOR_NAMES[code]}`;
    b.setAttribute('aria-label', `${COLOR_NAMES[code]} (&${code})`);
    b.dataset.code = code;
    el.swatches.appendChild(b);
  }
  for (const [code, name, glyph] of FORMATS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'fmt';
    b.title = `&${code} · ${name}`;
    b.setAttribute('aria-label', `${name} (&${code})`);
    b.dataset.code = code;
    b.innerHTML = { l: '<b>B</b>', o: '<i>I</i>', n: '<u>U</u>', m: '<s>S</s>' }[code] || glyph;
    el.formats.appendChild(b);
  }
  const insertCode = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const input = state.target;
    const code = `&${b.dataset.code}`;
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? input.value.length;
    input.setRangeText(code, start, end, 'end');
    input.focus();
    input.dispatchEvent(new Event('input'));
  };
  // Keep focus (and caret) in the text field when clicking a code button.
  for (const box of [el.swatches, el.formats]) {
    box.addEventListener('mousedown', (e) => e.preventDefault());
    box.addEventListener('click', insertCode);
  }
  for (const input of [el.name, el.desc]) {
    input.addEventListener('focus', () => {
      state.target = input;
      el.targetLabel.textContent = input === el.name ? 'name' : 'description';
    });
    input.addEventListener('input', () => { updatePreview(); saveHash(); });
  }
  el.scale.addEventListener('input', () => { updatePreview(); saveHash(); });

  el.icon.addEventListener('change', async () => {
    const file = el.icon.files[0];
    if (!file) return;
    try {
      await loadIcon(file);
      setStatus('');
    } catch {
      setStatus('Could not read that image.', true);
    }
    el.icon.value = '';
  });
  el.iconReset.addEventListener('click', () => {
    state.customIcon = null;
    el.previewIcon.src = 'pack.png';
    el.iconReset.hidden = true;
  });

  el.download.addEventListener('click', () => generate().catch((err) => setStatus(`Failed: ${err.message}`, true)));
}

// ---------- Shareable state in the URL hash ----------
let hashTimer;
function saveHash() {
  clearTimeout(hashTimer);
  hashTimer = setTimeout(() => {
    if (!state.version) return;
    const p = new URLSearchParams();
    if (state.version.key !== '1.8.9') p.set('v', state.version.key);
    p.set('items', [...state.selected].sort().join(','));
    if (Number(el.scale.value) !== DEFAULT_SCALE) p.set('scale', el.scale.value);
    if (el.name.value !== defaultNameFor(state.version)) p.set('name', el.name.value);
    if (el.desc.value !== DEFAULT_DESC) p.set('desc', el.desc.value);
    history.replaceState(null, '', `#${p}`);
  }, 250);
}

function loadHash(ver) {
  const p = new URLSearchParams(location.hash.slice(1));
  el.name.value = p.get('name') ?? defaultNameFor(ver);
  el.desc.value = p.get('desc') ?? DEFAULT_DESC;
  const scale = Number(p.get('scale'));
  el.scale.value = scale >= 1.5 && scale <= 4 ? scale : DEFAULT_SCALE;
  const items = p.has('items') ? p.get('items').split(',') : state.presets.blitz;
  state.selected = new Set(items.filter((id) => state.entries[id]));
}

async function selectVersion(key, { initial = false } = {}) {
  const ver = state.versions.find((v) => v.key === key) || state.versions[0];
  if (!ver || (!initial && state.version && state.version.key === ver.key)) return;

  const prev = state.version;
  for (const b of el.versions.children) b.setAttribute('aria-pressed', String(b.dataset.ver === ver.key));

  if (!state.cache[ver.key]) {
    setStatus(`Loading ${ver.label} items…`);
    try {
      const res = await fetch(ver.file);
      if (!res.ok) throw new Error(res.status);
      state.cache[ver.key] = await res.json();
      setStatus('');
    } catch (err) {
      setStatus(`Could not load ${ver.label} items (${err.message}).`, true);
      if (prev) for (const b of el.versions.children) b.setAttribute('aria-pressed', String(b.dataset.ver === prev.key));
      return;
    }
  }

  const data = state.cache[ver.key];
  state.version = ver;
  state.entries = ver.mode === 'legacy' ? data.models : data.items;
  state.presets = data.presets;

  if (initial) {
    loadHash(ver);
  } else {
    const remap = prev.mode === 'legacy' && ver.mode === 'modern' ? LEGACY_TO_MODERN : MODERN_TO_LEGACY;
    const next = new Set();
    for (const id of state.selected) {
      const mapped = state.entries[id] ? id : remap[id];
      if (mapped && state.entries[mapped]) next.add(mapped);
    }
    state.selected = next;
    if (el.name.value === defaultNameFor(prev)) el.name.value = defaultNameFor(ver);
    setStatus('');
  }

  renderItems();
  refreshTiles();
  updatePreview();
  updateCounts();
  applyFilter();
  if (!initial) saveHash();
}

// ---------- Boot ----------
(async function init() {
  try {
    const [manifest, icon] = await Promise.all([
      fetch('versions.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }),
      fetch('pack.png').then((r) => r.arrayBuffer()),
    ]);
    state.versions = manifest.versions;
    state.defaultIcon = new Uint8Array(icon);
  } catch (err) {
    setStatus(`Could not load version list (${err.message}). Try reloading.`, true);
    el.download.disabled = true;
    return;
  }
  buildUI();
  const hashVer = new URLSearchParams(location.hash.slice(1)).get('v');
  const startKey = state.versions.some((v) => v.key === hashVer) ? hashVer : '1.8.9';
  await selectVersion(startKey, { initial: true });
})();
