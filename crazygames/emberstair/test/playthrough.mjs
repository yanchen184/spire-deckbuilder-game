// Plays one whole run of the CrazyGames package (SDK local mode) in a real browser,
// from the home screen until the run is cleared or lost, using mouse or touch input.
// Run from the repo root: node crazygames/emberstair/test/playthrough.mjs <chrome|msedge|mobile>
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { unzipToTemp, serve } from '../../tools/harness.mjs';

const PROFILES = {
  chrome: { channel: 'chrome', context: { viewport: { width: 1440, height: 900 } }, touch: false },
  msedge: { channel: 'msedge', context: { viewport: { width: 1440, height: 900 } }, touch: false },
  mobile: { channel: undefined, context: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, touch: true },
};
const name = process.argv[2];
const profile = PROFILES[name];
if (!profile) throw new Error(`usage: playthrough.mjs <${Object.keys(PROFILES).join('|')}>`);

const SLUG = 'emberstair';
const OUT = path.resolve('crazygames', SLUG, 'test', 'playthrough');
fs.mkdirSync(OUT, { recursive: true });
const MAX_STEPS = 900;

const zip = unzipToTemp(path.resolve('crazygames', SLUG, `${SLUG}-crazygames.zip`));
const server = await serve(zip.dir);
const browser = await chromium.launch({ channel: profile.channel });
const page = await (await browser.newContext(profile.context)).newPage();
const sdkEvents = [];
const errors = [];
page.on('console', (m) => {
  const hit = m.text().match(/Requesting ([a-z ]+)/);
  if (hit) sdkEvents.push(hit[1].trim());
  if (m.type() === 'error') errors.push(m.text().slice(0, 200));
});
page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));

const press = async (locator) => (profile.touch ? locator.tap() : locator.click());
const playCard = async (locator) => {
  await press(locator);
  await press(locator);
};
const adShowing = () =>
  page.evaluate(() => {
    const b = document.getElementById('cg-ad-blocker');
    return !!b && getComputedStyle(b).display !== 'none';
  });
const shot = (file) => page.screenshot({ path: path.join(OUT, `${name}-${file}.png`) });
const has = async (selector) => (await page.locator(selector).count()) > 0;

await page.goto(server.url);
await page.locator('.cg-primary').waitFor({ timeout: 20000 });
await shot('01-home');
await press(page.locator('.cg-primary'));
await press(page.locator('.map-node.is-open').first());
await press(page.getByRole('button', { name: 'Skip' }));

const floors = new Set();
const screens = new Set();
let outcome = 'unfinished';
let shotCombat = false;
for (let step = 0; step < MAX_STEPS; step += 1) {
  await page.waitForTimeout(300);
  if (process.env.PT_DEBUG && step % 10 === 0) {
    const info = await page.evaluate(() => ({
      cls: document.querySelector('.combat-screen, .result-screen')?.className,
      cards: [...document.querySelectorAll('.hand .card')].map((c) => c.className.replace('card', '').trim()).join('|'),
      ad: getComputedStyle(document.getElementById('cg-ad-blocker') || document.body).display,
      txt: document.body.innerText.slice(0, 80).replace(/\s+/g, ' '),
    }));
    console.error(step, JSON.stringify(info));
  }
  if (await adShowing()) continue;
  if (await has('.result-screen.cleared')) { outcome = 'cleared'; break; }
  if (await has('.result-screen.game-over')) {
    const revive = page.getByRole('button', { name: /Watch ad: get back up/ });
    if (await revive.count()) { await press(revive); continue; }
    outcome = 'lost';
    break;
  }
  if (await has('.result-screen.victory')) {
    const pick = page.locator('.result-screen.victory .reward-cards .reward-card').first();
    if (await pick.count()) await press(pick);
    await press(page.locator('.continue-button'));
    continue;
  }
  if (await has('.result-screen.rest')) {
    await shot('03-campfire');
    await press(page.locator('.result-screen.rest .continue-button'));
    continue;
  }
  if (await has('.map-screen')) {
    const steps = ['shop', 'event', 'rest', 'combat', 'elite', 'boss'].map((type) => page.locator(`.map-node.is-open.type-${type}`).first());
    for (const step of steps) if (await step.count()) { await press(step); break; }
    continue;
  }
  if (await has('.shop-screen')) {
    screens.add('shop');
    const affordable = page.locator('.price-tag:not([disabled]):not([aria-disabled="true"])').first();
    if ((await affordable.count()) && !(await has('.deck-view'))) await press(affordable);
    await page.waitForTimeout(250);
    if (await has('.deck-view')) await press(page.locator('.is-pickable').first());
    await shot('05-shop');
    await press(page.locator('.leave-shop'));
    continue;
  }
  if (await has('.event-screen')) {
    screens.add('event');
    const choice = page.locator('.story-choice:not([disabled])').first();
    await press((await choice.count()) ? choice : page.locator('.continue-button'));
    continue;
  }
  const floor = await page.locator('.cg-root').innerText().then((t) => t.match(/Floor (\d+) \/ 21/)?.[1]).catch(() => null);
  if (floor) floors.add(Number(floor));
  if (!shotCombat && floor) { await shot('02-combat'); shotCombat = true; }
  const card = page.locator('.hand .card:not(.disabled)').last();
  if (await card.count()) {
    await playCard(card);
    continue;
  }
  const endTurn = page.locator('.end-turn-button:not([disabled])');
  if (await endTurn.count()) {
    await press(endTurn);
    await page.waitForTimeout(900);
  }
}
await shot('04-end');
const result = { browser: name, outcome, screens: [...screens], floorsSeen: [...floors].sort((a, b) => a - b), sdkEvents: [...new Set(sdkEvents)], errors };
fs.writeFileSync(path.join(OUT, `${name}.json`), `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify(result));
await browser.close();
await server.close();
process.exit(outcome === 'unfinished' || errors.length ? 1 : 0);
