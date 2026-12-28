import { ACTION_TYPES, GAME_STATE, gameReducer, initialState } from '../game/reducer';
import { LEGACY_IDS, refreshNames } from '../game/refreshNames';

export const PROGRESS_KEY = 'emberstair.progress.v1';
export const RUN_KEY = 'emberstair.run.v1';

export const HERO_ORDER = ['hearthguard', 'ashwalker', 'steamwright'];
/** 角色解鎖門檻：歷來最高抵達樓層。 */
export const HERO_UNLOCK_FLOOR = { hearthguard: 0, ashwalker: 5, steamwright: 8 };
export const COLLECTOR_CARD_COUNT = 20;
export const VETERAN_RUNS = 5;
export const STREAK_GOAL = 3;

/** 成就清單；label / hint 以 [zh, en] 存放，畫面 render 時再用 tr 取字。 */
export const ACHIEVEMENTS = [
  { id: 'first_blood', label: ['初戰告捷', 'First Blood'], hint: ['擊敗第一個敵人', 'Defeat your first enemy'], test: (p) => p.enemiesDefeated >= 1 },
  { id: 'elite_slayer', label: ['精英剋星', 'Elite Slayer'], hint: ['擊敗一名精英', 'Defeat an elite'], test: (p) => p.elitesDefeated >= 1 },
  { id: 'halfway', label: ['半山腰', 'Halfway Up'], hint: ['抵達第 11 層', 'Reach floor 11'], test: (p) => p.bestFloor >= 11 },
  { id: 'summit', label: ['登頂', 'Summit'], hint: ['擊敗首領，走完長階', 'Defeat the boss and clear the stair'], test: (p) => p.wins >= 1 },
  { id: 'collector', label: ['收藏家', 'Collector'], hint: [`收集 ${COLLECTOR_CARD_COUNT} 種不同的卡牌`, `Collect ${COLLECTOR_CARD_COUNT} different cards`], test: (p) => p.cardsSeen.length >= COLLECTOR_CARD_COUNT },
  { id: 'veteran', label: ['老手', 'Veteran'], hint: [`開始 ${VETERAN_RUNS} 局冒險`, `Start ${VETERAN_RUNS} runs`], test: (p) => p.runs >= VETERAN_RUNS },
  { id: 'all_heroes', label: ['群英集結', 'Full Roster'], hint: ['解鎖全部角色', 'Unlock every hero'], test: (p) => HERO_ORDER.every((id) => isHeroUnlocked(p, id)) },
  { id: 'daily_first', label: ['每日挑戰者', 'Daily Climber'], hint: ['挑戰一次每日挑戰', 'Play a daily challenge'], test: (p) => p.daily.played >= 1 },
  { id: 'daily_streak', label: ['連續登階', 'On a Streak'], hint: [`每日挑戰連續 ${STREAK_GOAL} 天`, `Play the daily challenge ${STREAK_GOAL} days in a row`], test: (p) => p.daily.streak >= STREAK_GOAL },
  { id: 'second_wind', label: ['再起', 'Second Wind'], hint: ['在冒險中復活一次', 'Get back up once in a run'], test: (p) => p.revives >= 1 },
];

export const defaultProgress = () => ({
  runs: 0,
  wins: 0,
  deaths: 0,
  revives: 0,
  bestFloor: 0,
  enemiesDefeated: 0,
  elitesDefeated: 0,
  cardsSeen: [],
  achievements: [],
  lastHero: 'hearthguard',
  tutorialDone: false,
  daily: { lastDate: null, streak: 0, played: 0, bestDate: null, bestFloor: 0 },
});

const unique = (list) => [...new Set(list)];

export const isHeroUnlocked = (progress, heroId) => progress.bestFloor >= (HERO_UNLOCK_FLOOR[heroId] ?? Infinity);

/** 讀取存檔字串；格式錯誤時回到預設值，未知欄位以預設值補齊。 */
export const parseProgress = (raw) => {
  const base = defaultProgress();
  if (!raw) return base;
  try {
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object') return base;
    return {
      ...base,
      ...data,
      lastHero: LEGACY_IDS.characters[data.lastHero] ?? data.lastHero ?? base.lastHero,
      cardsSeen: Array.isArray(data.cardsSeen) ? unique(data.cardsSeen.map((id) => LEGACY_IDS.cards[id] ?? id)) : [],
      achievements: Array.isArray(data.achievements) ? data.achievements : [],
      daily: { ...base.daily, ...(data.daily || {}) },
    };
  } catch {
    return base;
  }
};

/** 依目前統計補上新達成的成就，回傳 { progress, unlocked }。 */
export const awardAchievements = (progress) => {
  const unlocked = ACHIEVEMENTS.filter((a) => !progress.achievements.includes(a.id) && a.test(progress));
  if (unlocked.length === 0) return { progress, unlocked };
  return { progress: { ...progress, achievements: [...progress.achievements, ...unlocked.map((a) => a.id)] }, unlocked };
};

/**
 * 比對一局遊戲狀態的前後兩個快照，更新統計。
 * run.mode 為 'daily' 時，局開始會更新連續天數。
 */
export const applyTransition = (progress, prev, next, run = {}) => {
  let p = progress;
  const started = next.seed !== null && next.floor === 0 && next.gameState === GAME_STATE.MAP && prev.seed !== next.seed;
  if (started) {
    p = { ...p, runs: p.runs + 1, lastHero: next.selectedCharacterId ?? p.lastHero };
    if (run.mode === 'daily') p = { ...p, daily: startDaily(p.daily, run.date) };
  }
  const leftCombat = prev.gameState === GAME_STATE.COMBAT && prev.floor === next.floor;
  if (leftCombat && (next.gameState === GAME_STATE.VICTORY || next.gameState === GAME_STATE.CLEARED)) {
    const elite = next.encounter === 'elite';
    p = { ...p, enemiesDefeated: p.enemiesDefeated + next.enemies.length, elitesDefeated: p.elitesDefeated + (elite ? 1 : 0) };
  }
  if (leftCombat && next.gameState === GAME_STATE.GAME_OVER) p = { ...p, deaths: p.deaths + 1 };
  if (prev.gameState !== GAME_STATE.CLEARED && next.gameState === GAME_STATE.CLEARED) p = { ...p, wins: p.wins + 1 };
  if (!prev.revived && next.revived) p = { ...p, revives: p.revives + 1 };
  if (next.floor > p.bestFloor) p = { ...p, bestFloor: next.floor };
  if (run.mode === 'daily' && next.floor > 0) p = { ...p, daily: recordDailyFloor(p.daily, run.date, next.floor) };
  if (next.deck?.length) {
    const seen = unique([...p.cardsSeen, ...next.deck.map((c) => c.id)]);
    if (seen.length !== p.cardsSeen.length) p = { ...p, cardsSeen: seen };
  }
  return p;
};

/** 以 UTC 日期為準的每日挑戰日期字串（YYYY-MM-DD）。 */
export const dailyDate = (now = new Date()) => now.toISOString().slice(0, 10);

const dayNumber = (date) => Math.floor(Date.parse(`${date}T00:00:00Z`) / 86400000);

/** 同一天的每個玩家拿到同一個種子。 */
export const dailySeed = (date) => {
  let h = 2166136261;
  for (const ch of `emberstair:${date}`) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % 2147483647 || 1;
};

/** 每日挑戰輪流使用三名角色，未解鎖的角色也能在每日挑戰中試玩。 */
export const dailyHero = (date) => HERO_ORDER[((dayNumber(date) % HERO_ORDER.length) + HERO_ORDER.length) % HERO_ORDER.length];

const startDaily = (daily, date) => {
  if (daily.lastDate === date) return { ...daily, played: daily.played + 1 };
  const consecutive = daily.lastDate !== null && dayNumber(date) - dayNumber(daily.lastDate) === 1;
  return { ...daily, lastDate: date, streak: consecutive ? daily.streak + 1 : 1, played: daily.played + 1 };
};

const recordDailyFloor = (daily, date, floor) => {
  if (daily.bestDate === date && daily.bestFloor >= floor) return daily;
  if (daily.bestDate !== date) return { ...daily, bestDate: date, bestFloor: floor };
  return { ...daily, bestFloor: floor };
};

/** 純函式算出一局的開場狀態，供 GameProvider 的 initialRun 使用。 */
export const startRunState = (heroId, seed) => [
  { type: ACTION_TYPES.INIT_GAME },
  { type: ACTION_TYPES.SELECT_CHARACTER, payload: heroId },
  { type: ACTION_TYPES.START_GAME, payload: { seed } },
].reduce(gameReducer, initialState);

const STABLE = [GAME_STATE.MAP, GAME_STATE.VICTORY, GAME_STATE.REST, GAME_STATE.SHOP, GAME_STATE.EVENT];

/** 只在畫面穩定、可直接續玩的時候存局：戰鬥中的玩家回合，以及途中的各個畫面。 */
export const isSavable = (state) =>
  (state.gameState === GAME_STATE.COMBAT && state.isPlayerTurn) ||
  STABLE.includes(state.gameState);

/** 讀取中途存檔；格式不符時回傳 null。 */
export const parseRun = (raw) => {
  if (!raw) return null;
  try {
    const run = JSON.parse(raw);
    if (!run?.state || !isSavable(run.state) || !run.state.player) return null;
    return { mode: run.mode === 'daily' ? 'daily' : 'normal', date: run.date ?? null, state: refreshNames(run.state) };
  } catch {
    return null;
  }
};
