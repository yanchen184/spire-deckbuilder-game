// Screenshots the combat screen of the local build at several widths.
// Usage: node scripts/shots/combat.mjs <baseUrl> <outDir> <width>x<height>...
import fs from 'node:fs';
import { chromium } from 'playwright';

const [base, outDir, ...sizes] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
try {
  for (const size of sizes) {
    const [width, height] = size.split('x').map(Number);
    const mobile = width < 700;
    const context = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, locale: 'en-US' });
    const page = await context.newPage();
    await page.goto(`${base}/#local`);
    await page.locator('.character-card').first().click();
    await page.locator('.start-button').click();
    await page.locator('.hand .card').first().waitFor();
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${outDir}/combat-${width}.png` });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    console.log(size, 'overflowX', overflow);
    await context.close();
  }
} finally {
  await browser.close();
}
