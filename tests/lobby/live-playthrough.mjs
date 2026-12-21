/**
 * 正式站逐引擎實玩：從 game.yanchen.app 大廳卡片進入，大廳帳號模式打到「遊戲結束」，
 * 再切本機遊玩模式一路打到通關或遊戲結束；最後回大廳、登出。
 * 用法：LIVE_ACCOUNTS_FILE=<帳號檔> node tests/lobby/live-playthrough.mjs <輸出目錄> <chromium|firefox|webkit> <desktop|mobile> [a|b]
 * 帳號檔格式 { a: {name,email,password}, b: {...} }，放 repo 外；不註冊新帳號。
 * 截圖遮蓋帳號欄位；result.json 不記名稱與 email，只記「與帳號一致」的布林值。
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { chromium, firefox, webkit, expect } from '@playwright/test';

const LOBBY = 'https://game.yanchen.app';
const GAME = 'https://spire.yanchen.app';
const [OUT, ENGINE, PROFILE, KEY = 'a'] = process.argv.slice(2);
const ENGINES = { chromium, firefox, webkit };
if (!OUT || !ENGINES[ENGINE] || !['desktop', 'mobile'].includes(PROFILE)) {
  console.error('用法：node tests/lobby/live-playthrough.mjs <輸出目錄> <chromium|firefox|webkit> <desktop|mobile> [a|b]');
  process.exit(2);
}
if (!process.env.LIVE_ACCOUNTS_FILE) { console.error('需要 LIVE_ACCOUNTS_FILE'); process.exit(2); }
const account = JSON.parse(readFileSync(process.env.LIVE_ACCOUNTS_FILE, 'utf8'))[KEY];
if (!account) { console.error(`帳號檔沒有 ${KEY}`); process.exit(2); }

const VIEW = PROFILE === 'mobile'
  ? { viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2, ...(ENGINE === 'firefox' ? {} : { isMobile: true }) }
  : { viewport: { width: 1440, height: 900 } };
const dir = `${OUT}/${ENGINE}-${PROFILE}`;
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });
const ev = { engine: ENGINE, profile: PROFILE, account: KEY, steps: {}, consoleErrors: [], pageErrors: [], failedRequests: [] };
const MASK_SELECTORS = ['[data-testid=lobby-player-name]', '#account-name', '#account-email', '.account-name', '.account-menu'];
let n = 0;
async function shot(page, name) {
  await page.waitForTimeout(400);
  n += 1;
  const mask = MASK_SELECTORS.map((s) => page.locator(s));
  await page.screenshot({ path: `${dir}/${String(n).padStart(2, '0')}-${name}.png`, fullPage: true, mask, maskColor: '#444' });
}
function watch(page) {
  page.on('console', (m) => { if (m.type() === 'error') ev.consoleErrors.push(m.text().slice(0, 300)); });
  page.on('pageerror', (e) => ev.pageErrors.push(String(e).slice(0, 300)));
  page.on('requestfailed', (r) => ev.failedRequests.push(`${r.failure()?.errorText} ${r.url()}`));
  page.on('response', (r) => { if (r.status() >= 400) ev.failedRequests.push(`${r.status()} ${r.url()}`); });
}
async function notBlank(page) {
  return page.evaluate(() => (document.querySelector('#root')?.children.length ?? 0) > 0 && document.body.innerText.trim().length > 20);
}
async function idle(page) {
  await expect(page.getByText('同步中…')).toHaveCount(0, { timeout: 20000 });
}

/** 依畫面狀態一路打：combat 出牌或結束回合、勝利選第一張獎勵、歇腳處休息；loseAfterFloor 之後只按結束回合 */
async function playRun(page, { loseAfterFloor = Infinity, maxSteps = 3000 } = {}) {
  const t = { plays: 0, turns: 0, floorsCleared: 0, rests: 0 };
  let skipCards = false;
  for (let i = 0; i < maxSteps; i += 1) {
    await idle(page);
    if (await page.locator('.result-screen.cleared').isVisible()) return { end: 'cleared', ...t };
    if (await page.locator('.result-screen.game-over').isVisible()) return { end: 'game_over', ...t };
    if (await page.locator('.result-screen.rest').isVisible()) {
      await page.locator('.result-screen.rest .continue-button').click(); t.rests += 1; continue;
    }
    if (await page.getByText('勝利！').isVisible()) {
      t.floorsCleared += 1;
      if (t.floorsCleared === 1) await shot(page, 'victory');
      const reward = page.locator('.reward-card').first();
      if (await reward.isVisible()) await reward.click();
      await idle(page);
      await page.locator('.continue-button').click();
      continue;
    }
    const losing = t.floorsCleared >= loseAfterFloor;
    const attack = page.locator('.hand .card.attack:not(.disabled)');
    const any = page.locator('.hand .card:not(.disabled)');
    if (!losing && !skipCards && (await any.count()) > 0) {
      const card = (await attack.count()) > 0 ? attack.first() : any.first();
      const before = await page.locator('.hand .card').count();
      await card.dblclick();
      await idle(page);
      const after = await page.locator('.hand .card').count();
      if (after < before) t.plays += 1; else skipCards = true;
      continue;
    }
    const end = page.getByRole('button', { name: '結束回合' });
    if (await end.isVisible() && await end.isEnabled()) {
      const clicked = await end.click({ timeout: 5000 }).then(() => true, () => false);
      if (clicked) { t.turns += 1; skipCards = false; }
      continue;
    }
    await page.waitForTimeout(200);
  }
  return { end: 'step_limit', ...t };
}

async function pickCharacterAndStart(page) {
  await expect(page.getByText('選擇你的角色')).toBeVisible({ timeout: 20000 });
  await idle(page);
  await page.getByText('爐心騎士').click();
  await idle(page);
  await page.getByText('開始冒險').click();
  await expect(page.getByText('當前回合:')).toBeVisible({ timeout: 20000 });
}

const browser = await ENGINES[ENGINE].launch();
const ctx = await browser.newContext({ ...VIEW, locale: 'zh-TW' });
let page = await ctx.newPage();
watch(page);
try {
  // 1. 大廳登入（既有驗收帳號）→ 大廳首頁
  await page.goto(`${LOBBY}/sdk/yc-game-auth.js`);
  const loginStatus = await page.evaluate(async (b) => {
    const res = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
    await res.text();
    return res.status;
  }, { email: account.email, password: account.password });
  if (loginStatus !== 200) throw new Error(`大廳登入 ${loginStatus}`);
  await page.goto(LOBBY);
  await page.waitForLoadState('networkidle');
  ev.steps.lobbyNotBlank = await notBlank(page);
  await shot(page, 'lobby-signed-in');

  // 2. 大廳卡片 → 遊戲
  const card = page.locator('.card[data-id="spire"]');
  await card.scrollIntoViewIfNeeded();
  await shot(page, 'lobby-spire-card');
  const [popup] = await Promise.all([ctx.waitForEvent('page'), card.locator('a.btn-play').click()]);
  page = popup; watch(page);
  await page.waitForURL(/spire\.yanchen\.app/, { timeout: 20000 });
  ev.steps.cardLandedUrl = page.url();
  await expect(page.getByTestId('lobby-account')).toHaveAttribute('data-status', 'signed-in', { timeout: 20000 });
  ev.steps.gameNotBlank = await notBlank(page);
  ev.steps.nameMatchesAccount = (await page.getByTestId('lobby-player-name').inputValue()) === account.name;
  ev.steps.statsBefore = await page.getByTestId('lobby-stats').innerText();
  ev.steps.assets = await page.evaluate(() => [...document.querySelectorAll('script[src],link[rel=stylesheet]')].map((e) => (e.src || e.href).replace(location.origin, '')));
  await shot(page, 'spire-signed-in');

  // 3. 大廳帳號模式一局：第 1 層打贏、之後只結束回合直到遊戲結束
  if (await page.locator('.restart-button').isVisible()) {
    await page.locator('.restart-button').click();
    ev.steps.restartedPreviousRun = true;
  }
  await pickCharacterAndStart(page);
  await shot(page, 'lobby-combat');
  ev.steps.lobbyRun = await playRun(page, { loseAfterFloor: 1 });
  if (ev.steps.lobbyRun.end !== 'game_over') throw new Error(`大廳模式未到結算：${ev.steps.lobbyRun.end}`);
  await expect(page.getByText('遊戲結束')).toBeVisible();
  ev.steps.statsAfter = await page.getByTestId('lobby-stats').innerText();
  await shot(page, 'lobby-game-over');
  await page.reload();
  await expect(page.getByTestId('lobby-account')).toHaveAttribute('data-status', 'signed-in', { timeout: 20000 });
  ev.steps.statsAfterReload = await page.getByTestId('lobby-stats').innerText();
  if (ev.steps.statsAfterReload !== ev.steps.statsAfter) throw new Error('重新整理後戰績不同');
  await page.locator('.restart-button').click();
  await expect(page.getByText('選擇你的角色')).toBeVisible({ timeout: 20000 });

  // 4. 本機遊玩模式一局：盡量往上打，到通關或遊戲結束
  await page.getByTestId('mode-local').click();
  await expect(page.getByTestId('mode-local')).toHaveAttribute('aria-current', 'page');
  await pickCharacterAndStart(page);
  await shot(page, 'local-combat');
  ev.steps.localRun = await playRun(page);
  if (!['cleared', 'game_over'].includes(ev.steps.localRun.end)) throw new Error(`本機模式未到結算：${ev.steps.localRun.end}`);
  await shot(page, `local-${ev.steps.localRun.end}`);

  // 5. 回大廳、登出
  await page.getByTestId('mode-lobby').click();
  await expect(page.getByTestId('lobby-account')).toHaveAttribute('data-status', 'signed-in', { timeout: 20000 });
  await page.getByTestId('back-to-lobby').click();
  await page.waitForURL((u) => u.origin === LOBBY, { timeout: 20000 });
  ev.steps.backToLobby = true;
  await page.goto(GAME);
  await expect(page.getByTestId('lobby-account')).toHaveAttribute('data-status', 'signed-in', { timeout: 20000 });
  await page.getByTestId('lobby-logout-button').click();
  await page.waitForTimeout(1500);
  await page.goto(GAME);
  await expect(page.getByTestId('lobby-account')).toHaveAttribute('data-status', 'signed-out', { timeout: 20000 });
  await shot(page, 'logged-out');
  ev.steps.hScroll = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  ev.ok = true;
} catch (e) {
  ev.ok = false;
  ev.error = String(e?.message || e).slice(0, 800);
  await shot(page, 'FAILED').catch(() => {});
} finally {
  writeFileSync(`${dir}/result.json`, JSON.stringify(ev, null, 2));
  console.log(JSON.stringify({ engine: ENGINE, profile: PROFILE, ok: ev.ok, error: ev.error, lobbyRun: ev.steps.lobbyRun, localRun: ev.steps.localRun, console: ev.consoleErrors.length, pageErrors: ev.pageErrors.length, failed: ev.failedRequests.length }));
  await browser.close();
}
if (!ev.ok) process.exitCode = 1;
