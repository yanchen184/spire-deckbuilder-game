/**
 * Renders the Emberstair illustrations (SVG drawn in code) to PNG with Chromium.
 *
 * Usage (repo root): node scripts/art/paint.mjs [<name> ...]   (default: everything)
 * Output: art-src/raw/<kind>/<id>.png and crazygames/emberstair/covers/cover-*.png
 * Then:   python scripts/art/to_webp.py
 */
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { svg } from './kit.mjs';
import { BATTLE_POSES, BATTLE_SIZE, HEROES, HERO_SIZE } from './heroes.mjs';
import { ENEMIES, ENEMY_SIZE } from './enemies.mjs';
import { CARDS, CARD_SIZE } from './cards.mjs';
import { COVERS } from './covers.mjs';
import { ICONS, ICON_SIZE, POTIONS, RELICS } from './icons.mjs';
import { KEEPER_SIZE, SCENES, SCENE_SIZE, SHOP_SIZE, shopInterior, shopkeeper } from './scenes.mjs';
import { BACKDROPS, BACKDROP_SIZE } from './backdrops.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const RAW = join(ROOT, 'art-src', 'raw');
const COVER_DIR = join(ROOT, 'crazygames', 'emberstair', 'covers');

const jobs = [
  ...Object.entries(HEROES).map(([id, draw]) => ({ name: id, out: join(RAW, 'heroes', `${id}.png`), size: HERO_SIZE, body: draw, alpha: true })),
  ...Object.entries(BATTLE_POSES).map(([id, draw]) => ({ name: id, out: join(RAW, 'battle', `${id}.png`), size: BATTLE_SIZE, body: draw, alpha: true })),
  ...Object.entries(ENEMIES).map(([id, draw]) => ({ name: id, out: join(RAW, 'enemies', `${id}.png`), size: ENEMY_SIZE, body: draw, alpha: true })),
  ...Object.entries(CARDS).map(([id, draw]) => ({ name: `card-${id}`, out: join(RAW, 'cards', `${id}.png`), size: CARD_SIZE, body: draw, alpha: false })),
  ...Object.entries(BACKDROPS).map(([id, draw]) => ({ name: `backdrop-${id}`, out: join(RAW, 'backdrops', `${id}.png`), size: BACKDROP_SIZE, body: draw, alpha: false })),
  { name: 'backdrop-shop', out: join(RAW, 'backdrops', 'shop.png'), size: SHOP_SIZE, body: shopInterior, alpha: false },
  { name: 'shopkeeper', out: join(RAW, 'scenes', 'shopkeeper.png'), size: KEEPER_SIZE, body: shopkeeper, alpha: true },
  ...Object.entries(SCENES).map(([id, draw]) => ({ name: `scene-${id}`, out: join(RAW, 'scenes', `${id}.png`), size: SCENE_SIZE, body: draw, alpha: false })),
  ...[['relics', RELICS], ['potions', POTIONS], ['icons', ICONS]].flatMap(([kind, set]) =>
    Object.entries(set).map(([id, draw]) => ({ name: `${kind}-${id}`, out: join(RAW, kind, `${id}.png`), size: ICON_SIZE, body: draw, alpha: true }))),
  ...Object.entries(COVERS).map(([id, { w, h, draw }]) => ({ name: `cover-${id}`, out: join(COVER_DIR, `cover-${id}.png`), size: { w, h }, body: draw, alpha: false })),
];

const wanted = process.argv.slice(2);
const selected = wanted.length ? jobs.filter((j) => wanted.includes(j.name)) : jobs;
if (!selected.length) {
  console.error(`No job matches ${wanted.join(', ')}. Known: ${jobs.map((j) => j.name).join(', ')}`);
  process.exit(1);
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  for (const job of selected) {
    const { w, h } = job.size;
    await page.setViewportSize({ width: w, height: h });
    await page.setContent(`<html><body style="margin:0;background:transparent">${svg(w, h, job.body())}</body></html>`);
    mkdirSync(dirname(job.out), { recursive: true });
    await page.locator('svg').first().screenshot({ path: job.out, omitBackground: job.alpha });
    console.log(`painted ${job.name}`);
  }
} finally {
  await browser.close();
}
