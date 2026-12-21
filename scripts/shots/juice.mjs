// Captures frames of the hit-feel animations: card flight, hit flash, damage number.
// Usage: node scripts/shots/juice.mjs <baseUrl> <outDir>
import fs from 'node:fs';
import { chromium } from 'playwright';

const [base, outDir] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, locale: 'en-US' });
  await page.goto(`${base}/#local`);
  await page.locator('.character-card').first().click();
  await page.locator('.start-button').click();
  const attack = page.locator('.hand .card.attack:not(.disabled)').first();
  await attack.waitFor();
  await page.waitForTimeout(700);
  const sampler = page.evaluate(() => new Promise((resolve) => {
    const t0 = performance.now();
    const seen = { ghostMs: null, floatMs: null, floatText: null, enemyAnimMs: null };
    const tick = () => {
      const t = Math.round(performance.now() - t0);
      if (seen.ghostMs === null && document.querySelector('.card-ghost')) seen.ghostMs = t;
      const f = document.querySelector('.enemy-area .fx-float');
      if (seen.floatMs === null && f) { seen.floatMs = t; seen.floatText = f.textContent; }
      if (seen.enemyAnimMs === null && document.querySelector('.enemy-area').getAnimations().length) seen.enemyAnimMs = t;
      if (t < 1200) requestAnimationFrame(tick); else resolve(seen);
    };
    tick();
  }));
  await attack.dblclick();
  await page.waitForTimeout(220);
  await page.screenshot({ path: `${outDir}/juice-mid.png` });
  console.log(JSON.stringify(await sampler));
} finally {
  await browser.close();
}
