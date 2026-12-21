import { expect, test } from '@playwright/test';

const CHARACTERS = ['爐心騎士', '霧刃旅人', '發條占星師'];

for (const character of CHARACTERS) {
  test(`LAYOUT-1 ${character} 開局手牌牌名與說明完整顯示、不橫向捲動；手機版手牌互不重疊`, async ({ page }, testInfo) => {
    await page.goto('/#local');
    await page.getByText(character, { exact: true }).click();
    await page.getByText('開始冒險').click();
    await expect(page.getByText('當前回合:')).toBeVisible();

    const layout = await page.evaluate(() => {
      const cards = [...document.querySelectorAll('.hand .card')];
      const boxes = cards.map((card) => card.getBoundingClientRect());
      const overlapping = boxes.flatMap((a, i) => boxes.slice(i + 1)
        .filter((b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1)
        .map(() => cards[i].querySelector('.card-name').textContent));
      const clipped = cards.filter((card) => {
        const box = card.getBoundingClientRect();
        const description = card.querySelector('.card-description').getBoundingClientRect();
        const name = card.querySelector('.card-name');
        return description.bottom > box.bottom + 0.5 || name.scrollWidth > name.clientWidth + 1;
      }).map((card) => card.querySelector('.card-name').textContent);
      return { count: cards.length, overlapping, clipped, scrollWidth: document.documentElement.scrollWidth, width: innerWidth };
    });

    expect(layout.count).toBeGreaterThanOrEqual(5);
    // 桌機版手牌是扇形相疊排列
    if (testInfo.project.name === 'mobile') expect(layout.overlapping).toEqual([]);
    expect(layout.clipped).toEqual([]);
    expect(layout.scrollWidth).toBeLessThanOrEqual(layout.width);
  });
}
