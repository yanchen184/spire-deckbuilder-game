// Takes high-density screenshots of a real battle in three frame shapes for the store covers.
// Run from the repo root: node crazygames/emberstair/covers/shoot.mjs <out-dir>
import path from 'node:path';
import { chromium } from 'playwright';
import { unzipToTemp, serve } from '../../tools/harness.mjs';

const out = path.resolve(process.argv[2]);
const FRAMES = {
  wide: { viewport: { width: 1280, height: 720 }, scale: 1.5 },
  tall: { viewport: { width: 400, height: 600 }, scale: 2 },
  square: { viewport: { width: 800, height: 800 }, scale: 1 },
};
const zip = unzipToTemp(path.resolve('crazygames/emberstair/emberstair-crazygames.zip'));
const server = await serve(zip.dir);
const browser = await chromium.launch();
for (const [name, { viewport, scale }] of Object.entries(FRAMES)) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: scale });
  await page.goto(server.url);
  await page.locator('.cg-primary').click();
  await page.getByRole('button', { name: 'Skip' }).click();
  await page.keyboard.press('1');
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(out, `${name}.png`) });
  await page.close();
}
await browser.close();
await server.close();
