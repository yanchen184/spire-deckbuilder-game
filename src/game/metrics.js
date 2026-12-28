import { cardsData } from '../data/cards.js';

/** 自我對戰結果的代理指標：勝率、到達樓層、每場戰鬥回合數、出牌多樣性。 */

const mean = (xs) => (xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length);
const round = (x, digits = 3) => Number(x.toFixed(digits));

const percentile = (xs, p) => {
  if (xs.length === 0) return 0;
  const sorted = [...xs].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];
};

/** 出牌分布的正規化熵（0 = 永遠出同一張，1 = 每種牌平均出）。 */
export const normalizedEntropy = (counts) => {
  const values = Object.values(counts).filter((v) => v > 0);
  const total = values.reduce((a, b) => a + b, 0);
  if (values.length <= 1 || total === 0) return 0;
  const h = values.reduce((acc, v) => acc - (v / total) * Math.log(v / total), 0);
  return h / Math.log(values.length);
};

const mergeCounts = (list) => list.reduce((acc, counts) => {
  Object.entries(counts).forEach(([k, v]) => { acc[k] = (acc[k] ?? 0) + v; });
  return acc;
}, {});

const group = (results) => {
  const combats = results.flatMap((r) => r.turnsPerCombat);
  return {
    runs: results.length,
    winRate: round(mean(results.map((r) => (r.won ? 1 : 0)))),
    meanFloor: round(mean(results.map((r) => r.floor)), 2),
    turnsPerRun: { p10: percentile(results.map((r) => r.turns), 0.1), p50: percentile(results.map((r) => r.turns), 0.5), p90: percentile(results.map((r) => r.turns), 0.9) },
    turnsPerCombat: { mean: round(mean(combats), 2), p90: percentile(combats, 0.9), max: Math.max(0, ...combats) },
    maxCardsPerTurn: Math.max(0, ...results.map((r) => r.maxCardsPerTurn)),
    shopsPerRun: round(mean(results.map((r) => r.shops)), 2),
    relicsPerRun: round(mean(results.map((r) => r.relics)), 2),
    deckSize: round(mean(results.map((r) => r.deckSize)), 1),
    cardEntropy: round(normalizedEntropy(mergeCounts(results.map((r) => r.cardsPlayed))))
  };
};

/** results: [{ bot, characterId, won, floor, turns, turnsPerCombat, cardsPlayed }] */
export const summarize = (results) => {
  const bots = [...new Set(results.map((r) => r.bot))];
  const characters = [...new Set(results.map((r) => r.characterId))];
  const byBot = Object.fromEntries(bots.map((bot) => [bot, group(results.filter((r) => r.bot === bot))]));
  const byCharacter = Object.fromEntries(bots.map((bot) => [bot, Object.fromEntries(
    characters.map((c) => [c, group(results.filter((r) => r.bot === bot && r.characterId === c))])
  )]));
  const strongRates = characters.map((c) => byCharacter.strong?.[c]?.winRate ?? 0);
  return {
    byBot,
    byCharacter,
    characterWinRateSpread: round(Math.max(...strongRates) - Math.min(...strongRates))
  };
};

const percent = (part, whole) => (whole > 0 ? Math.round((part / whole) * 100) : null);

/**
 * 每張可取得的牌：出現在獎勵的次數、選用率、買進次數、每局平均出牌次數，
 * 以及最後牌組有這張牌的局數與通關率（lift = 與同角色平均通關率的差）。
 * results 的每一筆要帶 deck（最後牌組的卡牌 id）。
 */
export const cardUsage = (results) => cardsData.filter((card) => card.character && card.rarity !== 'basic').map((card) => {
  const own = results.filter((r) => r.characterId === card.character);
  const total = (field) => own.reduce((sum, r) => sum + (r[field][card.id] ?? 0), 0);
  const holders = own.filter((r) => r.deck.includes(card.id));
  const winRate = (list) => percent(list.filter((r) => r.won).length, list.length);
  return {
    id: card.id,
    character: card.character,
    rarity: card.rarity,
    offered: total('offered'),
    pickRate: percent(total('picked'), total('offered')),
    bought: total('bought'),
    playsPerHolder: holders.length > 0 ? round(total('cardsPlayed') / holders.length, 1) : 0,
    holders: holders.length,
    winRate: winRate(holders),
    lift: holders.length > 0 ? winRate(holders) - winRate(own) : null
  };
});
