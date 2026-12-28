// Plays the CrazyGames package of Emberstair with the SDK in local mode.
// Run 1: one-click Play, skip the in-combat tutorial, win floor 1 with the keyboard,
//        take the rewarded bonus card on the victory screen.
// Runs 2-4 start from a fresh browser (fresh ad clock) and continue a mid-run save:
//        midgame ad on the next floor, rewarded heal at the campfire, rewarded revive.
// Also checks SDK event order, English text, initial download size, the SDK mute
// setting and the 800x450 iframe layout (text >= 11px, buttons inside the frame).
// Run from the repo root: node crazygames/emberstair/test/verify.mjs
import fs from 'node:fs';
import path from 'node:path';
import { unzipToTemp, serve, makeChecker, writeResult } from '../../tools/harness.mjs';
import { REST_BONUS_HEAL_RATIO } from '../../../src/game/reducer.js';
import { createShop } from '../../../src/game/shop.js';
import { createRng } from '../../../src/game/rng.js';
import { openCrazy, initialDownload, checkAdCycle, waitEvent, silent, formatEvents } from '../../tools/cg-harness.mjs';

const SLUG = 'emberstair';
const OUT = path.resolve('crazygames', SLUG, 'test');
const RUN_KEY = 'emberstair.run.v1';
const CJK = /[\u4e00-\u9fff]/;
const MB = 1024 * 1024;
const MAX_TURNS = 40;
const { check, results } = makeChecker(SLUG);
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) });
const bodyText = (page) => page.evaluate(() => document.body.innerText);

const zip = unzipToTemp(path.resolve('crazygames', SLUG, `${SLUG}-crazygames.zip`));
check('zip has index.html at its root', zip.hasRootIndex);
check('zip within CrazyGames limits (<=1500 files, <=250 MB)', zip.fileCount <= 1500 && zip.bytes <= 250 * MB, `${zip.fileCount} files, ${(zip.bytes / MB).toFixed(2)} MB`);
const server = await serve(zip.dir);
const allLogs = { pageErrors: [], consoleErrors: [], notFound: [] };
const collect = (log) => Object.keys(allLogs).forEach((k) => allLogs[k].push(...log[k]));

/** Nothing on screen changes for a while: the game waits for the player. */
const isPaused = async (page) => {
  const a = await bodyText(page);
  await page.waitForTimeout(600);
  return a === (await bodyText(page));
};

/** Plays cards right-to-left with the 1-9 keys, then ends the turn with E. */
const playTurn = async (page) => {
  for (let round = 0; round < 3; round += 1) {
    for (const key of ['5', '4', '3', '2', '1']) {
      await page.keyboard.press(key);
      await page.waitForTimeout(120);
    }
  }
  await page.keyboard.press('e');
  await page.waitForTimeout(1400);
};

const fightUntil = async (page, selector) => {
  for (let turn = 0; turn < MAX_TURNS; turn += 1) {
    if (await page.locator(selector).count()) return true;
    if (await page.locator('.result-screen').count()) return false;
    await playTurn(page);
  }
  return page.locator(selector).count().then(Boolean);
};

const smallText = (page) =>
  page.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll('body *')) {
      const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      const r = el.getBoundingClientRect();
      if (!hasText || r.width === 0 || r.height === 0) continue;
      const size = parseFloat(getComputedStyle(el).fontSize);
      if (size < 11) out.push(`${el.className || el.tagName}:${size}px`);
    }
    return out;
  });

const buttonsOutside = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('button')]
      .filter((b) => b.getBoundingClientRect().width > 0)
      .filter((b) => {
        const r = b.getBoundingClientRect();
        return r.left < 0 || r.top < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1;
      })
      .map((b) => b.innerText.trim().slice(0, 30)),
  );

const externalLinks = (page) => page.evaluate(() => document.querySelectorAll('a[href^="http"], a[target="_blank"]').length);

/** Opens a fresh browser, writes a mid-run save and returns to the home screen with Continue. */
const openWithSave = async (save, opts) => {
  const s = await openCrazy(server.url, opts);
  await s.page.locator('.cg-primary').waitFor({ timeout: 20000 });
  await s.page.evaluate(([k, v]) => window.CGBridge.storage.setItem(k, v), [RUN_KEY, JSON.stringify(save)]);
  await s.page.reload();
  await s.page.getByRole('button', { name: /Continue/ }).waitFor({ timeout: 20000 });
  return s;
};

const readSave = (page) => page.evaluate((k) => JSON.parse(window.CGBridge.storage.getItem(k)), RUN_KEY);

// ---- Run 1: first session -------------------------------------------------
const run1 = await openCrazy(server.url, { viewport: { width: 1280, height: 800 } });
const { page, events, net, log } = run1;
await page.locator('.cg-primary').waitFor({ timeout: 20000 });
check('SDK runs in local mode', (await page.evaluate(() => window.CGBridge.environment)) === 'local');
await page.waitForTimeout(800);
const home = await bodyText(page);
check('home screen in English', home.includes('Emberstair') && home.includes('Play') && !CJK.test(home), home.split('\n').slice(0, 3).join(' / '));
check('home: no external links', (await externalLinks(page)) === 0);
await shot(page, '01-home.png');

const beforePlay = events.length;
await page.locator('.cg-primary').click();
check('one click from home starts play (gameplay start)', (await waitEvent(events, 'gameplay start', beforePlay)) >= 0);
const dl = initialDownload(events, net);
check('initial download <= 20 MB', dl && dl.gameBytes + dl.sdkBytes <= 20 * MB, dl ? `game ${(dl.gameBytes / 1024).toFixed(0)} KB + SDK ${(dl.sdkBytes / 1024).toFixed(0)} KB in ${dl.gameRequests} requests` : 'no gameplay start');

check('map screen shows the climb with open steps', (await page.locator('.map-node.is-open').count()) >= 2);
const mapText = await bodyText(page);
check('map screen in English', !CJK.test(mapText), mapText.split('\n').slice(0, 2).join(' / '));
await shot(page, '02-map.png');
await page.locator('.map-node.is-open').first().click();
await page.locator('.cg-coach').waitFor({ timeout: 5000 });
check('in-combat tutorial shows on the first run', true);
await shot(page, '03-tutorial.png');
await page.getByRole('button', { name: 'Skip' }).click();
check('tutorial can be skipped', (await page.locator('.cg-coach').count()) === 0);
const combat = await bodyText(page);
check('combat screen in English', !CJK.test(combat), combat.split('\n').slice(0, 2).join(' / '));
await shot(page, '03-combat.png');

const combatSave = await readSave(page);
check('mid-run save written during combat', combatSave?.state?.gameState === 'combat');

const beforeWin = events.length;
check('floor 1 won with keyboard only (1-9 / E)', await fightUntil(page, '.result-screen.victory'));
check('gameplay stop on the victory screen', (await waitEvent(events, 'gameplay stop', beforeWin)) >= 0);
const victorySave = await readSave(page);
check('mid-run save written on the victory screen', victorySave?.state?.gameState === 'victory');
await shot(page, '04-victory.png');

await page.locator('.result-screen.victory .reward-cards .reward-card').first().click();
await page.locator('.cg-rewarded').waitFor({ timeout: 5000 });
check('rewarded offer appears after taking a card', /Watch ad: take one more card/.test(await bodyText(page)));
let idx = log.bridge.length;
await page.locator('.cg-rewarded').click();
await checkAdCycle(page, log.bridge, { type: 'rewarded', isPaused, check, startIdx: idx, shotDuring: path.join(OUT, '05-rewarded-ad.png') });
await page.locator('.cg-bonus .reward-card').first().waitFor({ timeout: 5000 });
check('rewarded: bonus card choice granted', true);
await page.locator('.cg-bonus .reward-card').first().click();
check('rewarded: bonus card added to the deck', /Bonus card added/.test(await bodyText(page)));
check('rewarded offer not repeated right after an ad', (await page.locator('.cg-rewarded').count()) === 0);
await shot(page, '06-bonus-card.png');

const beforeNext = events.length;
await page.locator('.continue-button').click();
check('back on the map gameplay starts again', (await waitEvent(events, 'gameplay start', beforeNext)) >= 0);
await page.waitForTimeout(800);
check('no midgame within 3 minutes of the rewarded ad', !log.bridge.slice(idx).some((l) => l.includes('midgame ad started')));

const order = ['game loading start', 'game loading stop', 'gameplay start', 'gameplay stop'].map((n) => events.findIndex((e) => e.name === n));
check('SDK event order: loading start < loading stop < gameplay start < gameplay stop', order.every((v, i) => v >= 0 && (i === 0 || v > order[i - 1])), order.join(','));
const run1Events = formatEvents(events);
collect(log);
await run1.browser.close();

// ---- Run 2: midgame ad at a floor change ----------------------------------
const run2 = await openWithSave(victorySave, { viewport: { width: 1280, height: 800 } });
const before2 = run2.events.length;
await run2.page.getByRole('button', { name: /Continue/ }).click();
await run2.page.locator('.result-screen.victory').waitFor({ timeout: 5000 });
check('Continue restores the saved run', true);
idx = run2.log.bridge.length;
await run2.page.locator('.result-screen.victory .reward-cards .reward-card').first().click();
await run2.page.locator('.continue-button').click();
await checkAdCycle(run2.page, run2.log.bridge, { type: 'midgame', isPaused, check, startIdx: idx, shotDuring: path.join(OUT, '07-midgame-ad.png') });
check('gameplay start after the midgame ad', (await waitEvent(run2.events, 'gameplay start', before2)) >= 0);
collect(run2.log);
await run2.browser.close();

// ---- Run 3: rewarded heal at the campfire ---------------------------------
const restState = {
  ...victorySave.state,
  gameState: 'rest',
  floor: 6,
  enemies: [],
  reward: null,
  hand: [],
  player: { ...victorySave.state.player, currentHealth: 10 },
};
const run3 = await openWithSave({ ...victorySave, state: restState }, { viewport: { width: 1280, height: 800 } });
await run3.page.getByRole('button', { name: /Continue/ }).click();
await run3.page.locator('.result-screen.rest').waitFor({ timeout: 5000 });
const restText = await bodyText(run3.page);
check('campfire offers a rewarded bigger heal', /Watch ad: heal \d+ HP instead/.test(restText));
await shot(run3.page, '08-campfire.png');
idx = run3.log.bridge.length;
await run3.page.locator('.cg-rewarded').click();
await checkAdCycle(run3.page, run3.log.bridge, { type: 'rewarded', isPaused, check, startIdx: idx });
await run3.page.waitForTimeout(800);
const afterRest = await readSave(run3.page);
const maxHp = restState.player.maxHealth;
check(`rewarded heal applied (${REST_BONUS_HEAL_RATIO * 100}% of max HP) and back on the map`, afterRest?.state?.gameState === 'map' && afterRest.state.player.currentHealth === Math.min(maxHp, 10 + Math.floor(maxHp * REST_BONUS_HEAL_RATIO)), `HP ${afterRest?.state?.player?.currentHealth}/${maxHp}, floor ${afterRest?.state?.floor}`);
collect(run3.log);
await run3.browser.close();

// ---- Run 4: rewarded revive, once per run ---------------------------------
const dyingState = { ...combatSave.state, player: { ...combatSave.state.player, currentHealth: 1, block: 0 } };
const run4 = await openWithSave({ ...combatSave, state: dyingState }, { viewport: { width: 1280, height: 800 } });
await run4.page.getByRole('button', { name: /Continue/ }).click();
await run4.page.locator('.end-turn-button').waitFor({ timeout: 5000 });
for (let t = 0; t < 10 && !(await run4.page.locator('.result-screen.game-over').count()); t += 1) {
  await run4.page.keyboard.press('e');
  await run4.page.waitForTimeout(1400);
}
check('player falls with 1 HP', (await run4.page.locator('.result-screen.game-over').count()) === 1);
check('game over offers a rewarded revive', /Watch ad: get back up with \d+ HP \(once per run\)/.test(await bodyText(run4.page)));
check('mid-run save removed on game over', (await run4.page.evaluate((k) => window.CGBridge.storage.getItem(k), RUN_KEY)) === null);
await shot(run4.page, '09-game-over.png');
idx = run4.log.bridge.length;
const before4 = run4.events.length;
await run4.page.locator('.cg-rewarded').click();
await checkAdCycle(run4.page, run4.log.bridge, { type: 'rewarded', isPaused, check, startIdx: idx });
await run4.page.locator('.end-turn-button').waitFor({ timeout: 5000 });
check('revive returns to the same fight', (await waitEvent(run4.events, 'gameplay start', before4)) >= 0);
const revived = await readSave(run4.page);
check('revive restores half HP and is marked once per run', revived?.state?.revived === true && revived.state.player.currentHealth === Math.ceil(revived.state.player.maxHealth / 2), `HP ${revived?.state?.player?.currentHealth}`);
await shot(run4.page, '10-revived.png');
collect(run4.log);
await run4.browser.close();

// ---- Run 5: happytime after beating the elite floor -------------------------
const eliteState = { ...combatSave.state, encounter: 'elite', enemies: combatSave.state.enemies.map((enemy) => ({ ...enemy, currentHealth: 1, block: 0 })) };
const run5 = await openWithSave({ ...combatSave, state: eliteState }, { viewport: { width: 1280, height: 800 } });
await run5.page.getByRole('button', { name: /Continue/ }).click();
const before5 = run5.events.length;
check('elite floor won', await fightUntil(run5.page, '.result-screen.victory'));
check('happytime after beating an elite', (await waitEvent(run5.events, 'happytime', before5, 5000)) >= 0);
collect(run5.log);
await run5.browser.close();

// ---- SDK mute ---------------------------------------------------------------
const mute = await openCrazy(`${server.url}?muteAudio=true`, { viewport: { width: 1280, height: 800 } });
await mute.page.locator('.cg-primary').waitFor({ timeout: 20000 });
check('muteAudio=true: bridge reports muted', await mute.page.evaluate(() => window.CGBridge.isMuted));
await mute.page.locator('.cg-primary').click();
await mute.page.waitForTimeout(800);
check('muteAudio=true: no audio playing', await silent(mute.page));
collect(mute.log);
await mute.browser.close();

// ---- 800x450 iframe layout --------------------------------------------------
const small = await openCrazy(server.url, { viewport: { width: 800, height: 450 } });
await small.page.locator('.cg-primary').waitFor({ timeout: 20000 });
await small.page.waitForTimeout(600);
let tiny = await smallText(small.page);
check('800x450 home: all text >= 11px', tiny.length === 0, tiny.slice(0, 5).join(', '));
let outside = await buttonsOutside(small.page);
check('800x450 home: buttons inside the frame', outside.length === 0, outside.join(', '));
await shot(small.page, '11-home-800x450.png');
await small.page.locator('.cg-primary').click();
await small.page.waitForTimeout(400);
tiny = await smallText(small.page);
check('800x450 map: all text >= 11px', tiny.length === 0, tiny.slice(0, 5).join(', '));
outside = await buttonsOutside(small.page);
check('800x450 map: every step inside the frame', outside.length === 0, outside.join(', '));
await shot(small.page, '11-map-800x450.png');
await small.page.locator('.map-node.is-open').first().click();
await small.page.getByRole('button', { name: 'Skip' }).click();
await small.page.waitForTimeout(600);
tiny = await smallText(small.page);
check('800x450 combat: all text >= 11px', tiny.length === 0, tiny.slice(0, 5).join(', '));
outside = await buttonsOutside(small.page);
check('800x450 combat: buttons inside the frame', outside.length === 0, outside.join(', '));
check('800x450 combat: no page scroll', await small.page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1));
check('combat: no external links', (await externalLinks(small.page)) === 0);
await shot(small.page, '12-combat-800x450.png');
const shopRun = await readSave(small.page);
const shopState = { ...shopRun.state, gameState: 'shop', gold: 400, enemies: [], hand: [], shop: createShop(createRng(9), shopRun.state.player) };
await small.page.evaluate(([k, v]) => window.CGBridge.storage.setItem(k, v), [RUN_KEY, JSON.stringify({ ...shopRun, state: shopState })]);
await small.page.reload();
await small.page.getByRole('button', { name: /Continue/ }).click();
await small.page.locator('.shop-screen').waitFor({ timeout: 5000 });
await small.page.waitForTimeout(1000);
const shopText = await bodyText(small.page);
check('shop in English', !CJK.test(shopText), shopText.split('\n').slice(0, 3).join(' / '));
tiny = await smallText(small.page);
check('800x450 shop: all text >= 11px', tiny.length === 0, tiny.slice(0, 5).join(', '));
outside = await buttonsOutside(small.page);
check('800x450 shop: buttons inside the frame', outside.length === 0, outside.join(', '));
await small.page.locator('.shop-slot.is-card .price-tag').first().click();
check('shop: buying a card takes the gold and marks it sold', (await readSave(small.page)).state.gold === 400 - shopState.shop.items[0].price && /Sold/.test(await bodyText(small.page)));
await shot(small.page, '13-shop-800x450.png');
collect(small.log);
await small.browser.close();

check('no page errors', allLogs.pageErrors.length === 0, allLogs.pageErrors.slice(0, 3).join(' | '));
check('no failed requests (4xx/5xx)', allLogs.notFound.length === 0, allLogs.notFound.slice(0, 3).join(' | '));
await server.close();

const summary = {
  zipBytes: fs.statSync(path.resolve('crazygames', SLUG, `${SLUG}-crazygames.zip`)).size,
  unpackedBytes: zip.bytes,
  fileCount: zip.fileCount,
  initialDownload: dl,
  events: run1Events,
};
fs.writeFileSync(path.join(OUT, 'summary.json'), `${JSON.stringify(summary, null, 2)}\n`);
const { passed, total } = writeResult(OUT, SLUG, results, { blocked: [], ...allLogs });
fs.appendFileSync(
  path.join(OUT, 'result.md'),
  [
    dl ? `Initial download (until gameplay start): game ${(dl.gameBytes / 1024).toFixed(0)} KB + SDK ${(dl.sdkBytes / 1024).toFixed(0)} KB` : 'Initial download: not measured',
    '',
    'SDK events (run 1):',
    ...run1Events.map((e) => `  - ${e}`),
    '',
  ].join('\n'),
);
console.log(`\n${passed}/${total} passed`);
process.exit(passed === total ? 0 : 1);
