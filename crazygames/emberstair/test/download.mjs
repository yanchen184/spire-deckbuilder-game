// Measures the initial download of the CrazyGames package: every response from page load
// until the SDK reports "gameplay start", then writes a table screenshot as evidence.
// Run from the repo root: node crazygames/emberstair/test/download.mjs
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { unzipToTemp, serve } from '../../tools/harness.mjs';

const SLUG = 'emberstair';
const OUT = path.resolve('crazygames', SLUG, 'test');
const LIMIT_BYTES = 20 * 1024 * 1024;

const zip = unzipToTemp(path.resolve('crazygames', SLUG, `${SLUG}-crazygames.zip`));
const server = await serve(zip.dir);
const browser = await chromium.launch({ channel: 'chrome' });
const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();

const rows = [];
let started = false;
page.on('console', (m) => { if (m.text().includes('gameplay start')) started = true; });
page.on('response', async (r) => {
  if (started || r.url().startsWith('data:')) return;
  const body = await r.body().catch(() => Buffer.alloc(0));
  rows.push({ url: r.url().replace(server.url, './'), status: r.status(), bytes: body.length });
});

await page.goto(server.url);
await page.locator('.cg-primary').click();
await page.waitForFunction(() => document.querySelector('.cg-root') !== null);
await page.waitForTimeout(1000);

const total = rows.reduce((sum, r) => sum + r.bytes, 0);
const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
const html = `<body style="font:16px system-ui;padding:24px;background:#fff">
<h2>Emberstair — initial download (page load → gameplay start)</h2>
<table border="1" cellpadding="6" style="border-collapse:collapse">
<tr><th>URL</th><th>Status</th><th>Size</th></tr>
${rows.map((r) => `<tr><td>${r.url}</td><td>${r.status}</td><td style="text-align:right">${kb(r.bytes)}</td></tr>`).join('')}
<tr><th>Total (${rows.length} requests)</th><th></th><th style="text-align:right">${kb(total)}</th></tr>
</table><p>Limit 20 MB → ${total <= LIMIT_BYTES ? 'PASS' : 'FAIL'}. Sizes are decoded response bodies measured in Chrome (${new Date().toISOString().slice(0, 10)}).</p></body>`;
await page.setContent(html);
await page.screenshot({ path: path.join(OUT, '13-initial-download.png'), fullPage: true });

await browser.close();
server.close();
console.log(JSON.stringify({ requests: rows.length, totalBytes: total, pass: total <= LIMIT_BYTES }));
process.exit(total <= LIMIT_BYTES ? 0 : 1);
