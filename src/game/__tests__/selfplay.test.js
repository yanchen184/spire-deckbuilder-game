import { playRun } from '../bots';
import { summarize } from '../metrics';

const CHARACTERS = ['hearthguard', 'ashwalker', 'steamwright'];
const RUNS = 200;

describe(`自我對戰指標（每角色每種 bot ${RUNS} 局，種子 1..${RUNS}）`, () => {
  const results = ['strong', 'weak'].flatMap((bot) => CHARACTERS.flatMap((characterId) =>
    Array.from({ length: RUNS }, (_, i) => ({ bot, characterId, ...playRun({ seed: i + 1, characterId, bot }) }))));
  const summary = summarize(results);

  test('強 bot 各角色勝率在 35%–65%：會玩的人有機會通關，但不是必勝', () => {
    CHARACTERS.forEach((c) => {
      expect(summary.byCharacter.strong[c].winRate).toBeGreaterThanOrEqual(0.35);
      expect(summary.byCharacter.strong[c].winRate).toBeLessThanOrEqual(0.65);
    });
  });

  test('弱 bot（隨機出牌）勝率 ≤ 10%：決策有影響', () => {
    expect(summary.byBot.weak.winRate).toBeLessThanOrEqual(0.1);
  });

  test('角色公平：強 bot 三角色勝率差 ≤ 0.25', () => {
    expect(summary.characterWinRateSpread).toBeLessThanOrEqual(0.25);
  });

  test('節奏：強 bot 每場戰鬥回合數 p90 ≤ 20，平均 3–10', () => {
    const { turnsPerCombat } = summary.byBot.strong;
    expect(turnsPerCombat.p90).toBeLessThanOrEqual(20);
    expect(turnsPerCombat.mean).toBeGreaterThanOrEqual(3);
    expect(turnsPerCombat.mean).toBeLessThanOrEqual(10);
  });

  test('沒有無限連鎖：兩種 bot 一回合最多出 20 張牌', () => {
    expect(summary.byBot.strong.maxCardsPerTurn).toBeLessThanOrEqual(20);
    expect(summary.byBot.weak.maxCardsPerTurn).toBeLessThanOrEqual(20);
  });

  test('商店走得到：強 bot 平均每局逛 2 次以上', () => {
    expect(summary.byBot.strong.shopsPerRun).toBeGreaterThanOrEqual(2);
  });

  test('決策多樣性：強 bot 出牌分布正規化熵 ≥ 0.5', () => {
    expect(summary.byBot.strong.cardEntropy).toBeGreaterThanOrEqual(0.5);
  });
});
