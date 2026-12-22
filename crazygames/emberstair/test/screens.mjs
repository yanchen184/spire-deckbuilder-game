// Screenshots of combat, reward and deck screens at 1440x900, 800x450 and 390x844,
// with layout checks: card names fully visible, toasts not covering any button, no horizontal scroll.
// Run from the repo root after `npm run build:crazygames`:
//   node crazygames/emberstair/test/screens.mjs [dist-dir]   (default: dist-crazygames)
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { serve } from '../../tools/harness.mjs';

const OUT = path.resolve('crazygames', 'emberstair', 'test', 'screens');
fs.mkdirSync(OUT, { recursive: true });
const VIEWPORTS = {
  '1440': { viewport: { width: 1440, height: 900 } },
  '800x450': { viewport: { width: 800, height: 450 } },
  '390': { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
};

/** Runs in the page: every visible card / reward name and toast is checked against its box and every button. */
const audit = () => {
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
  };
  const overlaps = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
  const names = [...document.querySelectorAll('.card-name, .reward-card-name')].filter(visible);
  const truncated = names.filter((el) => {
    const style = getComputedStyle(el);
    return el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1
      || style.textOverflow === 'ellipsis' || el.textContent.includes('…');
  }).map((el) => el.textContent);
  const nameOutsideCard = names.filter((el) => {
    const card = el.closest('.card, .reward-card');
    const a = el.getBoundingClientRect();
    const b = card.getBoundingClientRect();
    return a.left < b.left - 0.5 || a.right > b.right + 0.5 || a.top < b.top - 0.5 || a.bottom > b.bottom + 0.5;
  }).map((el) => el.textContent);
  const tinyText = [...document.querySelectorAll('.card-name, .card-description, .card-type, .reward-card-name, .reward-card-description')]
    .filter(visible).filter((el) => parseFloat(getComputedStyle(el).fontSize) < 11).map((el) => el.textContent.slice(0, 20));
  const buttons = [...document.querySelectorAll('button, [role="button"], .card')].filter(visible);
  const toastHits = [...document.querySelectorAll('.cg-toast')].filter(visible).flatMap((toast) => {
    const t = toast.getBoundingClientRect();
    return buttons.filter((b) => overlaps(t, b.getBoundingClientRect())).map((b) => `${toast.textContent} × ${b.textContent.trim().slice(0, 24)}`);
  });
  return {
    names: names.length,
    truncated,
    nameOutsideCard,
    tinyText,
    toasts: document.querySelectorAll('.cg-toast').length,
    toastHits,
    horizontalScroll: document.documentElement.scrollWidth > innerWidth,
  };
};

const dist = path.resolve(process.argv[2] ?? 'dist-crazygames');
const server = await serve(dist);
const browser = await chromium.launch();
const report = {};
let failed = false;
try {
  for (const [label, contextOptions] of Object.entries(VIEWPORTS)) {
    const context = await browser.newContext(contextOptions);
    const page = await context.newPage();
    const touch = Boolean(contextOptions.hasTouch);
    const press = (loc) => (touch ? loc.tap() : loc.click());
    const play = async (loc) => (touch ? (await loc.tap(), loc.tap()) : loc.dblclick());
    const shot = (name) => page.screenshot({ path: path.join(OUT, `${label}-${name}.png`) });
    const results = {};
    const check = async (name) => {
      results[name] = await page.evaluate(audit);
      await shot(name);
    };

    await page.goto(server.url);
    await press(page.locator('.cg-primary'));
    await press(page.getByRole('button', { name: 'Skip' }));
    await page.locator('.hand .card').first().waitFor();
    await page.waitForTimeout(900);
    await check('combat');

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
  }
} finally {
  await browser.close();
  await server.close();
}

for (const [label, results] of Object.entries(report)) {
  for (const [name, r] of Object.entries(results)) {
    const bad = r.missing || r.truncated.length || r.nameOutsideCard.length || r.tinyText.length || r.toastHits.length || r.horizontalScroll;
    if (bad) failed = true;
    console.log(`${bad ? 'FAIL' : 'ok  '} ${label} ${name} ${JSON.stringify(r)}`);
  }
}
fs.writeFileSync(path.join(OUT, 'report.json'), `${JSON.stringify(report, null, 2)}\n`);
process.exit(failed ? 1 : 0);
