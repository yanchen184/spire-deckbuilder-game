/** 操作本機遊玩模式的共用步驟：開局、看狀態出牌、走地圖。 */
export const HEROES = { hearthguard: '爐心騎士', ashwalker: '霧刃旅人', steamwright: '蒸汽匠師' };

export const VIEWPORTS = {
  desktop: { viewport: { width: 1440, height: 900 } },
  mobile: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  cg800: { viewport: { width: 800, height: 450 } },
};

export const startRun = async (page, base, hero = 'hearthguard') => {
  await page.goto(`${base}/#local`);
  await page.getByRole('button', { name: new RegExp(HEROES[hero]) }).click();
  await page.getByRole('button', { name: '開始冒險' }).click();
  await page.locator('.map-screen').waitFor();
};

export const screenOf = (page) => page.evaluate(() => {
  const names = { map: '.map-screen', combat: '.combat-screen', victory: '.result-screen.victory', rest: '.result-screen.rest', shop: '.shop-screen', event: '.event-screen', over: '.result-screen.game-over', cleared: '.result-screen.cleared' };
  return Object.keys(names).find((key) => document.querySelector(names[key])) ?? 'start';
});

const center = async (locator) => {
  const box = await locator.boundingBox();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

/** 把一張牌拖到指定元素上。 */
export const dragTo = async (page, card, target, { steps = 10, hold = 0 } = {}) => {
  const from = await center(card);
  const to = await center(target);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps });
  if (hold) await page.waitForTimeout(hold);
  await page.mouse.up();
};

/** 每回合的出牌順序：敵人要攻擊時先疊格擋，其餘先打攻擊牌。 */
const pickCard = (page) => page.evaluate(() => {
  const cards = [...document.querySelectorAll('.hand .card-container')];
  const open = cards.map((el, i) => ({ i, card: el.querySelector('.card') })).filter(({ card }) => !card.classList.contains('disabled'));
  if (open.length === 0) return null;
  const threat = [...document.querySelectorAll('.enemy-stats:not(.is-dead) .intent-part.attack')].reduce((sum, el) => {
    const [damage, hits = 1] = el.textContent.split('×').map(Number);
    return sum + damage * hits;
  }, 0);
  const block = Number(document.querySelector('.player-stats .status-effect.block .effect-value')?.textContent ?? 0);
  const wanted = threat > block ? ['power', 'skill', 'attack'] : ['power', 'attack', 'skill'];
  return wanted.map((type) => open.find(({ card }) => card.classList.contains(type))).find(Boolean)?.i ?? null;
});

export const fight = async (page, { maxMs = 120000 } = {}) => {
  const until = Date.now() + maxMs;
  while (Date.now() < until && (await screenOf(page)) === 'combat') {
    const index = await pickCard(page);
    if (index === null) {
      const end = page.locator('.end-turn-button:not([disabled])');
      if (await end.count()) await end.click({ timeout: 2000 }).catch(() => {});
      await page.waitForTimeout(250);
    } else {
      await page.keyboard.press(String((index + 1) % 10));
      await page.waitForTimeout(140);
    }
  }
  return screenOf(page);
};

/** 走到想要的節點類型；prefer 依序嘗試。 */
export const step = async (page, prefer) => {
  const open = page.locator('.map-node.is-open');
  for (const type of prefer) {
    const node = page.locator(`.map-node.is-open.type-${type}`).first();
    if (await node.count()) {
      await node.click({ force: true });
      return type;
    }
  }
  await open.first().click({ force: true });
  return 'any';
};
