import { cardById, cardsData } from '../data/cards.js';
import { charactersData } from '../data/characters.js';
import { enemiesData } from '../data/enemies.js';
import { MOVES, spawnEnemy } from './enemyMoves.js';
import { FLOORS_PER_ACT, actOfFloor, createAct } from './map.js';
import { createRng } from './rng.js';
import { GAME_STATE, initialState } from './state.js';

const CARD_PILES = ['deck', 'hand', 'drawPile', 'discardPile', 'exhaustPile'];

/** 改名前存檔用的舊 id → 目前的 id。 */
export const LEGACY_IDS = {
  cards: {
    strike: 'ember_strike', defend: 'ward', bash: 'anvil_drop', anger: 'follow_through', bodyslam: 'bulwark_charge',
    inflame: 'stoke_core', twinstrike: 'hammer_rhythm', ironwave: 'guard_swing', clothesline: 'smother_slam',
    shrugitoff: 'forge_wall', neutralize: 'ash_dart', survivor: 'smoke_veil', poisonedstab: 'cinder_prick',
    dodge: 'ash_step', suckerpunch: 'choking_jab', deadlypoison: 'kindle', footwork: 'poised_stance',
    slice: 'quick_ember', daggerthrow: 'flicker_knife', zap: 'stoke_boiler', dualcast: 'vent_blast',
    ballLightning: 'pressure_shot', beamcell: 'rivet_burst', leap: 'brass_plating', slimed: 'soot'
  },
  characters: { ironclad: 'hearthguard', silent: 'ashwalker', defect: 'steamwright' },
  relics: { burning_blood: 'stoked_core', ring_of_the_snake: 'cinder_rhythm', cracked_core: 'brass_gauge' },
  enemies: {
    jaw_worm: 'cinder_grub', cultist: 'ash_cantor', louse: 'shell_mite', acid_slime: 'tar_blob',
    gremlin_nob: 'bellows_warden', lagavulin: 'slag_golem', guardian: 'furnace_heart'
  }
};

const cardId = (id) => LEGACY_IDS.cards[id] ?? id;

const withTexts = (target, source) => (source
  ? { ...target, name: source.name, description: source.description }
  : target);

const refreshCard = (card) => {
  const legacy = LEGACY_IDS.cards[card.id];
  if (legacy) return { ...cardById(legacy), instanceId: card.instanceId };
  return withTexts(card, cardsData.find((c) => c.id === card.id));
};

const refreshPlayer = (player) => {
  const id = LEGACY_IDS.characters[player.id];
  if (!id) return withTexts(player, charactersData.find((c) => c.id === player.id));
  const { orbs, orbSlots, ...rest } = player;
  const character = charactersData.find((c) => c.id === id);
  return {
    ...rest,
    ...character,
    maxHealth: player.maxHealth,
    currentHealth: player.currentHealth,
    relic: LEGACY_IDS.relics[player.relic] ?? character.relic,
    pressure: 0,
    cardsThisTurn: 0,
    attacksThisTurn: 0
  };
};

/** 舊敵人換成對應的新敵人：血量依原本比例換算，狀態沿用，中毒改成灼燒。 */
const migrateEnemy = (enemy, seed) => {
  const data = enemiesData.find((e) => e.id === LEGACY_IDS.enemies[enemy.id]);
  const fresh = spawnEnemy(data, createRng(seed));
  const ratio = enemy.maxHealth > 0 ? enemy.currentHealth / enemy.maxHealth : 1;
  return {
    ...fresh,
    currentHealth: Math.max(1, Math.round(fresh.maxHealth * ratio)),
    strength: enemy.strength ?? 0,
    vulnerable: enemy.vulnerable ?? 0,
    weak: enemy.weak ?? 0,
    burn: enemy.poison ?? 0
  };
};

const refreshEnemy = (enemy, seed) => {
  if (LEGACY_IDS.enemies[enemy.id]) return migrateEnemy(enemy, seed);
  const named = withTexts(enemy, enemiesData.find((e) => e.id === enemy.id));
  const move = enemy.intent ? MOVES[enemy.id]?.[enemy.intent.id] : undefined;
  return move ? { ...named, intent: { ...enemy.intent, name: move.name } } : named;
};

const refreshReward = (reward) => ({
  ...reward,
  cardChoices: (reward.cardChoices ?? []).map(cardId),
  pickedCardId: reward.pickedCardId ? cardId(reward.pickedCardId) : reward.pickedCardId,
  ...(reward.bonusPick?.pickedCardId ? { bonusPick: { pickedCardId: cardId(reward.bonusPick.pickedCardId) } } : {})
});

/** 線性 11 層版本的樓層 → 長階地圖的樓層；5 與 9 是歇腳處、11 是首領。 */
const LINEAR_FLOORS = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 6, 6: 8, 7: 9, 8: 10, 9: 13, 10: 16, 11: 21 };

/** 單一敵人、線性樓層的存檔換成現在的形狀：敵人變陣列、遺物變陣列、補一張地圖並站在對應樓層。 */
const upgradeShape = (state) => {
  const { currentEnemy, lastEnemyId, player, ...rest } = state;
  const base = { ...initialState, ...rest };
  if (!player) return { ...base, player: player ?? null };
  const { relic, startingDeck, ...body } = player;
  const upgraded = { ...body, relics: relic ? [relic] : [], powers: {}, exhausted: 0, skillsThisTurn: 0, extraDraws: 0 };
  if (state.gameState === GAME_STATE.START || !state.floor) return { ...base, player: upgraded };
  const floor = LINEAR_FLOORS[state.floor] ?? 1;
  const map = createAct(createRng(state.seed ?? 1), actOfFloor(floor));
  const node = map.rows[(floor - 1) % FLOORS_PER_ACT][0];
  return {
    ...base,
    player: upgraded,
    floor,
    map,
    nodeId: node.id,
    visited: [node.id],
    enemies: currentEnemy ? [{ ...currentEnemy, uid: 'e1' }] : [],
    encounter: currentEnemy?.difficulty ?? 'easy'
  };
};

/**
 * 存檔裡的卡牌、角色、敵人與招式帶著建立當時的名稱與說明；依 id 換成目前資料的文字，數值不動。
 * 舊版 id 依 LEGACY_IDS 換成目前的內容。戰鬥紀錄是已發生的訊息，維持原樣。
 */
export const refreshNames = (state) => {
  if (!state) return state;
  const outdated = !Array.isArray(state.enemies);
  const renew = outdated ? (card) => {
    const data = cardById(cardId(card.id));
    return data ? { ...data, instanceId: card.instanceId } : card;
  } : refreshCard;
  const piles = Object.fromEntries(CARD_PILES
    .filter((key) => Array.isArray(state[key]))
    .map((key) => [key, state[key].map(renew)]));
  const { selectedCharacterId, reward } = state;
  const named = {
    ...state,
    ...piles,
    ...(selectedCharacterId ? { selectedCharacterId: LEGACY_IDS.characters[selectedCharacterId] ?? selectedCharacterId } : {}),
    ...(reward ? { reward: refreshReward(reward) } : {}),
    player: state.player ? refreshPlayer(state.player) : state.player
  };
  const seed = state.rng ?? state.seed ?? 1;
  if (!outdated) return { ...named, enemies: state.enemies.map((enemy) => refreshEnemy(enemy, seed)) };
  return upgradeShape({ ...named, currentEnemy: state.currentEnemy ? refreshEnemy(state.currentEnemy, seed) : null });
};
