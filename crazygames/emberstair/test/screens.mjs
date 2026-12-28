// Screenshots of combat, reward and deck screens at 1440x900, 800x450 and 390x844,
// plus combat with 6–10 cards in hand (screenshot at 10), with layout checks: card names fully visible,
// card header strips and pile labels not covered, card type line on one line inside the card,
// toasts not covering any button or text, no horizontal scroll.
// Run from the repo root after `npm run build:crazygames`:
//   node crazygames/emberstair/test/screens.mjs [dist-dir]   (default: dist-crazygames)
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { cardsData } from '../../../src/data/cards.js';
import { cardDesc, cardName } from '../../../src/i18n/text.js';
import { setLang } from '../../../src/i18n/index.js';
import { serve } from '../../tools/harness.mjs';

setLang('en');
const EN_TEXT = (card) => cardName(card).length * 3 + cardDesc(card).length;
const RUN_KEY = 'emberstair.run.v1';
const OUT = path.resolve('crazygames', 'emberstair', 'test', 'screens');
fs.mkdirSync(OUT, { recursive: true });
const VIEWPORTS = {
  '1440': { viewport: { width: 1440, height: 900 } },
  '800x450': { viewport: { width: 800, height: 450 } },
  '390': { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
};

/** Runs in the page: every visible card / reward name and toast is checked against its box and every button. */
const audit = () => {
  const dialog = document.querySelector('[aria-modal="true"]');
  const visible = (el) => {
    // Anything behind an open dialog is not on screen for the player.
    if (dialog && !dialog.contains(el) && !el.closest('.cg-toasts')) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
  };
  const overlaps = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
  const names = [...document.querySelectorAll('.card-name, .shop-name')].filter(visible);
  const truncated = names.filter((el) => {
    const style = getComputedStyle(el);
    return el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1
      || style.textOverflow === 'ellipsis' || el.textContent.includes('…');
  }).map((el) => el.textContent);
  const nameOutsideCard = names.filter((el) => {
    const card = el.closest('.card, .shop-slot');
    const a = el.getBoundingClientRect();
    const b = card.getBoundingClientRect();
    return a.left < b.left - 0.5 || a.right > b.right + 0.5 || a.top < b.top - 0.5 || a.bottom > b.bottom + 0.5;
  }).map((el) => el.textContent);
  const tinyText = [...document.querySelectorAll('.card-name, .card-description, .card-type, .shop-name, .shop-desc')]
    .filter(visible).filter((el) => parseFloat(getComputedStyle(el).fontSize) < 11).map((el) => el.textContent.slice(0, 20));
  const buttons = [...document.querySelectorAll('button, [role="button"], .card')].filter(visible);
  const toastHits = [...document.querySelectorAll('.cg-toast')].filter(visible).flatMap((toast) => {
    const t = toast.getBoundingClientRect();
    return buttons.filter((b) => overlaps(t, b.getBoundingClientRect())).map((b) => `${toast.textContent} × ${b.textContent.trim().slice(0, 24)}`);
  });
  // Points across a box (inset 2px) that lie inside the viewport.
  const samples = (r) => [0.02, 0.25, 0.5, 0.75, 0.98].flatMap((fx) => [0.3, 0.7].map((fy) => [
    Math.min(Math.max(r.left + 2, r.left + r.width * fx), r.right - 2),
    Math.min(Math.max(r.top + 2, r.top + r.height * fy), r.bottom - 2),
  ])).filter(([x, y]) => x >= 0 && y >= 0 && x < innerWidth && y < innerHeight);
  const coveredBy = (el, owner) => samples(el.getBoundingClientRect()).map(([x, y]) => document.elementFromPoint(x, y))
    .filter((hit) => !owner.contains(hit)).map((hit) => hit?.className || hit?.tagName);
  // Card header strips (cost + name) and pile labels must be on top wherever they are on screen.
  const headerCovered = [...document.querySelectorAll('.card-header')].filter(visible).flatMap((header) => {
    const hits = coveredBy(header, header.closest('.card'));
    return hits.length ? [`${header.textContent} under ${hits[0]}`] : [];
  });
  const pileCovered = [...document.querySelectorAll('.pile')].filter(visible).flatMap((pile) => {
    const hits = coveredBy(pile, pile);
    return hits.length || !/\d/.test(pile.textContent) ? [`${pile.textContent} under ${hits[0] ?? '-'}`] : [];
  });
  const typeClipped = [...document.querySelectorAll('.card-type')].filter(visible).filter((el) => {
    const box = el.closest('.card').getBoundingClientRect();
    const last = [...el.children].filter(visible).at(-1)?.getBoundingClientRect();
    const lineHeight = parseFloat(getComputedStyle(el).fontSize) * 1.6;
    return el.scrollWidth > el.clientWidth + 1 || el.getBoundingClientRect().height > lineHeight
      || (last && last.right > box.right - 2);
  }).map((el) => el.textContent);
  // Text a toast sits on: hide the toast, then check the glyph boxes of every text node it overlaps.
  const toastCovers = [...document.querySelectorAll('.cg-toast')].filter(visible).flatMap((toast) => {
    const t = toast.getBoundingClientRect();
    toast.style.visibility = 'hidden';
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const covered = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const el = n.parentElement;
      if (!n.textContent.trim() || !el || toast.contains(el) || !visible(el)) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      const hit = [...range.getClientRects()].some((r) => {
        if (!overlaps(t, r)) return false;
        const x = (Math.max(t.left, r.left) + Math.min(t.right, r.right)) / 2;
        const y = (Math.max(t.top, r.top) + Math.min(t.bottom, r.bottom)) / 2;
        return el.contains(document.elementFromPoint(x, y));
      });
      if (hit) covered.push(`${toast.textContent} × ${n.textContent.trim().slice(0, 24)}`);
    }
    toast.style.visibility = '';
    return covered;
  });
  return {
    names: names.length,
    hand: document.querySelectorAll('.hand .card').length,
    truncated,
    nameOutsideCard,
    tinyText,
    headerCovered,
    pileCovered,
    typeClipped,
    descriptionClipped: [...document.querySelectorAll('.card')].filter(visible).filter((el) => el.scrollHeight > el.clientHeight + 1).map((el) => el.dataset.card),
    toasts: document.querySelectorAll('.cg-toast').length,
    toastHits,
    toastCovers,
    horizontalScroll: document.documentElement.scrollWidth > innerWidth,
    verticalOverflow: Math.max(0, document.documentElement.scrollHeight - innerHeight),
  };
};

const dist = path.resolve(process.argv[2] ?? 'dist-crazygames');
const server = await serve(dist);
const browser = await chromium.launch();
const report = {};
let failed = false;
try {
  await Promise.all(Object.entries(VIEWPORTS).map(async ([label, contextOptions]) => {
    const context = await browser.newContext(contextOptions);
    const page = await context.newPage();
    const touch = Boolean(contextOptions.hasTouch);
    const press = (loc) => (touch ? loc.tap() : loc.click());
    const play = async (loc) => { await press(loc); await press(loc); };
    const shot = (name) => page.screenshot({ path: path.join(OUT, `${label}-${name}.png`) });
    const results = {};
    const check = async (name) => {
      results[name] = await page.evaluate(audit);
      await shot(name);
    };

    await page.goto(server.url);
    await press(page.locator('.cg-primary'));
    await press(page.locator('.map-node.is-open').first());
    await press(page.getByRole('button', { name: 'Skip' }));
    await page.locator('.hand .card').first().waitFor();
    if (!touch) await page.mouse.move(1, 1);
    await page.waitForTimeout(900);
    await check('combat');

    // Hands of 6–10 cards: rewrite the auto-saved run, reload and continue it.
    const readRun = () => page.evaluate((key) => (window.CGBridge?.storage ?? window.localStorage).getItem(key), RUN_KEY);
    const writeRun = (value) => page.evaluate(([key, v]) => (window.CGBridge?.storage ?? window.localStorage).setItem(key, v), [RUN_KEY, value]);
    const resume = async () => {
      await page.reload();
      await press(page.locator('.cg-primary'));
      await page.locator('.hand .card').first().waitFor();
      if (!touch) await page.mouse.move(1, 1);
      await page.waitForTimeout(700);
    };
    const saved = await readRun();
    const run = JSON.parse(saved);
    // Longest names and texts first, so a full hand is also the worst case.
    const length = (card) => EN_TEXT(card);
    const pool = cardsData.filter((card) => card.type !== 'status').sort((a, b) => length(b) - length(a)).slice(0, 10);
    for (let size = 6; size <= 10; size += 1) {
      const hand = Array.from({ length: size }, (_, i) => ({ ...pool[i % pool.length], instanceId: `shot${i}` }));
      await writeRun(JSON.stringify({ ...run, state: { ...run.state, hand } }));
      await resume();
      results[`hand${size}`] = await page.evaluate(audit);
      if (size === 10) await shot('hand10');
    }
    await writeRun(saved);
    await resume();

    for (let step = 0; step < 120 && !(await page.locator('.result-screen.victory').count()); step += 1) {
      const card = page.locator('.hand .card:not(.disabled)').last();
      if (await card.count()) await play(card);
      else {
        const end = page.locator('.end-turn-button:not([disabled])');
        if (await end.count()) await press(end);
        await page.waitForTimeout(900);
      }
      await page.waitForTimeout(250);
    }
    await page.locator('.result-screen.victory').waitFor();
    await page.locator('.reward-card').first().evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await page.waitForTimeout(400);
    await check('reward');

    const deckButton = page.locator('.deck-view-button').first();
    if (await deckButton.count()) {
      await press(deckButton);
      await page.locator('.deck-view').waitFor();
      await page.waitForTimeout(300);
      await check('deck');
    } else {
      results.deck = { missing: true };
    }
    report[label] = results;
    await context.close();
  }));
} finally {
  await browser.close();
  await server.close();
}

for (const [label, results] of Object.entries(report)) {
  for (const [name, r] of Object.entries(results)) {
    const bad = r.missing || r.truncated.length || r.nameOutsideCard.length || r.tinyText.length || r.toastHits.length
      || r.headerCovered.length || r.pileCovered.length || r.typeClipped.length || r.descriptionClipped.length || r.toastCovers.length || r.horizontalScroll
      // Combat fits the frame on desktop sizes; the touch layout scrolls by design.
      || (!VIEWPORTS[label].hasTouch && /^(combat|hand)/.test(name) && r.verticalOverflow > 1);
    if (bad) failed = true;
    console.log(`${bad ? 'FAIL' : 'ok  '} ${label} ${name} ${JSON.stringify(r)}`);
  }
}
fs.writeFileSync(path.join(OUT, 'report.json'), `${JSON.stringify(report, null, 2)}\n`);
process.exit(failed ? 1 : 0);
