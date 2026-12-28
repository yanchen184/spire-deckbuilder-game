import { expect, test } from '@playwright/test';

const CHARACTERS = ['爐心騎士', '霧刃旅人', '蒸汽匠師'];
const CONTROLS = ['.energy-display', '.enemy-intent', '.piles', '.end-turn-button'];

const measure = (controls) => {
  const overlaps = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
  const cards = [...document.querySelectorAll('.hand .card')];
  const cardBoxes = cards.map((card) => card.getBoundingClientRect());
  const names = cards.map((card) => card.querySelector('.card-name').textContent);
  const cardOverlaps = cardBoxes.flatMap((a, i) => cardBoxes.slice(i + 1).filter((b) => overlaps(a, b)).map(() => names[i]));
  const controlBoxes = controls.map((selector) => [selector, document.querySelector(selector)?.getBoundingClientRect()]);
  const missing = controlBoxes.filter(([, box]) => !box || box.width === 0 || box.height === 0).map(([selector]) => selector);
  const present = controlBoxes.filter(([, box]) => box && box.width > 0);
  const controlOverlaps = present.flatMap(([selector, box], i) => [
    ...present.slice(i + 1).filter(([, other]) => overlaps(box, other)).map(([other]) => `${selector}×${other}`),
    ...cardBoxes.filter((card) => overlaps(box, card)).map(() => `${selector}×card`),
  ]);
  const clipped = cards.filter((card) => {
    const box = card.getBoundingClientRect();
    const description = card.querySelector('.card-description').getBoundingClientRect();
    const name = card.querySelector('.card-name');
    return description.bottom > box.bottom + 0.5 || card.scrollHeight > card.clientHeight + 1 || name.scrollWidth > name.clientWidth + 1;
  }).map((card) => card.querySelector('.card-name').textContent);
  const verticalName = [...document.querySelectorAll('.player-name, .enemy-name')]
    .filter((el) => el.getBoundingClientRect().height > parseFloat(getComputedStyle(el).fontSize) * 2.6)
    .map((el) => el.textContent);
  const bottoms = [...cardBoxes, document.querySelector('.end-turn-button').getBoundingClientRect()].map((box) => box.bottom);
  return {
    count: cards.length, cardOverlaps, controlOverlaps, missing, clipped, verticalName,
    scrollWidth: document.documentElement.scrollWidth, width: innerWidth,
    scrollHeight: document.documentElement.scrollHeight, height: innerHeight, lowestBottom: Math.max(...bottoms),
  };
};

for (const character of CHARACTERS) {
  test(`LAYOUT-1 FLOW-15 ${character} 開局手牌、意圖、能量、結束回合鈕互不重疊、不橫向捲動`, async ({ page }, testInfo) => {
    await page.goto('/#local');
    await page.getByText(character, { exact: true }).click();
    await page.getByText('開始冒險').click();
    await page.locator('.map-node.is-open').first().click();
    await expect(page.locator('.hand .card').first()).toBeVisible();
    await page.mouse.move(1, 1);
    await page.waitForTimeout(600);

    const layout = await page.evaluate(measure, CONTROLS);

    expect(layout.count).toBeGreaterThanOrEqual(5);
    expect(layout.missing).toEqual([]);
    // 1440 桌機版手牌放不下一排時分前後兩排相疊
    if (testInfo.project.name !== 'desktop') expect(layout.cardOverlaps).toEqual([]);
    expect(layout.controlOverlaps).toEqual([]);
    expect(layout.clipped).toEqual([]);
    expect(layout.verticalName).toEqual([]);
    expect(layout.scrollWidth).toBeLessThanOrEqual(layout.width);
    // FLOW-15：寬 769px 以上、高 820px 以下不需捲動，手牌與結束回合都在視窗內
    if (layout.width >= 769 && layout.height <= 820) {
      expect(layout.scrollHeight).toBeLessThanOrEqual(layout.height);
      expect(layout.lowestBottom).toBeLessThanOrEqual(layout.height);
    }
  });
}
