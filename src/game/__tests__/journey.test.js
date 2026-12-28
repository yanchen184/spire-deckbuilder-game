import { ACTION_TYPES, GAME_STATE, TEMPER_HEALTH, gameReducer, initialState } from '../reducer';
import { ACTS, FLOORS_PER_ACT, TOTAL_FLOORS, createAct, findNode, reachableNodes } from '../map';
import { MIN_DECK_SIZE, REMOVE_BASE_PRICE, REMOVE_STEP, SALE_RATIO, createShop, removalPrice } from '../shop';
import { buyBlocker, canChoose, removeBlocker } from '../journey';
import { createRng } from '../rng';
import { cardById } from '../../data/cards';
import { eventsData } from '../../data/events';
import { POTION_SLOTS } from '../../data/potions';

const act = (type, payload) => ({ type, payload });
const run = (state, type, payload) => gameReducer(state, act(type, payload));
const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1);

const onMap = (character = 'hearthguard', seed = 1) =>
  run(run(initialState, ACTION_TYPES.SELECT_CHARACTER, character), ACTION_TYPES.START_GAME, { seed });

/** 直接站在第一段某一種節點的前一格，再踏進去。 */
const enterType = (type, patch = {}) => {
  for (const seed of SEEDS) {
    const state = onMap('hearthguard', seed);
    const from = state.map.rows.flat().find((node) => node.next.some((id) => findNode(state.map, id).type === type));
    if (from) {
      const target = from.next.find((id) => findNode(state.map, id).type === type);
      return run({ ...state, ...patch, nodeId: from.id, floor: from.floor }, ACTION_TYPES.ENTER_NODE, target);
    }
  }
  throw new Error(`找不到 ${type}`);
};

describe('長階地圖', () => {
  test.each([1, 2, 3])('第 %i 段：每個節點都連得上、每個起點都走得到商店、最後會合到首領', (actNumber) => {
    SEEDS.forEach((seed) => {
      const map = createAct(createRng(seed), actNumber);
      expect(map.rows).toHaveLength(FLOORS_PER_ACT);
      const linked = new Set(map.rows.flatMap((row) => row.flatMap((node) => node.next)));
      map.rows.forEach((row, i) => row.forEach((node) => {
        expect(node.floor).toBe((actNumber - 1) * FLOORS_PER_ACT + i + 1);
        if (i > 0) expect(linked.has(node.id)).toBe(true);
        node.next.forEach((id) => expect(findNode(map, id).floor).toBe(node.floor + 1));
      }));
      const reaches = (node) => node.type === 'shop' || node.next.some((id) => reaches(findNode(map, id)));
      expect(map.rows[0].length).toBeGreaterThanOrEqual(2);
      expect(map.rows[0].every(reaches)).toBe(true);
      expect(map.rows[FLOORS_PER_ACT - 1].map((n) => n.type)).toEqual(['boss']);
      expect(map.rows[FLOORS_PER_ACT - 2].every((n) => n.type === 'rest')).toBe(true);
      const types = new Set(map.rows.flat().map((n) => n.type));
      ['combat', 'elite', 'shop', 'rest', 'event', 'boss'].forEach((type) => expect(types).toContain(type));
    });
  });

  test('路線不交叉', () => {
    SEEDS.forEach((seed) => createAct(createRng(seed), 1).rows.slice(0, 5).forEach((row, i, rows) => {
      const lane = (id) => Number(id.split('-')[2]);
      row.forEach((a) => row.filter((b) => b.lane > a.lane).forEach((b) => {
        if (i < rows.length) expect(Math.max(...a.next.map(lane))).toBeLessThanOrEqual(Math.min(...b.next.map(lane)));
      }));
    }));
  });

  test('只能走到相連的節點；戰鬥中不能換節點', () => {
    const state = onMap();
    const [first] = reachableNodes(state.map, null);
    expect(run(state, ACTION_TYPES.ENTER_NODE, state.map.rows[1][0].id)).toBe(state);
    const fighting = run(state, ACTION_TYPES.ENTER_NODE, first);
    expect(fighting).toMatchObject({ gameState: GAME_STATE.COMBAT, floor: 1, nodeId: first, visited: [first] });
    expect(run(fighting, ACTION_TYPES.ENTER_NODE, findNode(state.map, first).next[0])).toBe(fighting);
  });
});

const strikeFor = (state) => ({ ...cardById('ember_strike'), instanceId: 'finish', damage: 999, cost: 0, ...state });
const winNow = (state) => state.enemies.reduce((s) => {
  if (s.gameState !== GAME_STATE.COMBAT) return s;
  const card = strikeFor();
  return run({ ...s, hand: [card], energy: 3, player: { ...s.player, currentHealth: s.player.maxHealth } }, ACTION_TYPES.PLAY_CARD, card);
}, state);

describe('整段流程', () => {
  test('打倒第一段首領：拿到遺物、換第二段地圖並回復生命；最後一段首領直接通關', () => {
    const boss = enterType('boss');
    expect(boss.encounter).toBe('boss');
    const won = winNow(boss);
    expect(won.gameState).toBe(GAME_STATE.VICTORY);
    expect(won.reward.relicId).toBeTruthy();
    expect(won.player.relics).toContain(won.reward.relicId);
    const hurt = { ...won, player: { ...won.player, currentHealth: 10 } };
    const next = run(hurt, ACTION_TYPES.CONTINUE_ADVENTURE);
    expect(next).toMatchObject({ gameState: GAME_STATE.MAP, nodeId: null, visited: [], enemies: [] });
    expect(next.map.act).toBe(2);
    expect(next.player.currentHealth).toBeGreaterThan(10);

    const top = { ...next, map: createAct(createRng(1), ACTS), floor: TOTAL_FLOORS - 1 };
    const summit = run({ ...top, nodeId: top.map.rows[FLOORS_PER_ACT - 2][0].id }, ACTION_TYPES.ENTER_NODE, `${ACTS}-${FLOORS_PER_ACT}-0`);
    expect(summit.enemies[0].id).toBe('furnace_heart');
    const cleared = winNow(summit);
    expect(cleared.gameState).toBe(GAME_STATE.CLEARED);
    expect(run(cleared, ACTION_TYPES.CONTINUE_ADVENTURE)).toBe(cleared);
  });

  test('打贏後回到地圖：保留金幣與生命，下一場重設格擋、狀態、能力與蒸汽壓', () => {
    const won = winNow(enterType('combat'));
    const map = run(won, ACTION_TYPES.CONTINUE_ADVENTURE);
    expect(map).toMatchObject({ gameState: GAME_STATE.MAP, gold: won.gold, reward: null, enemies: [] });
    const dirty = { ...map, player: { ...map.player, block: 7, strength: 2, weak: 1, pressure: 4, powers: { spikes: 4 }, exhausted: 3 }, nodeId: null };
    const next = run(dirty, ACTION_TYPES.ENTER_NODE, dirty.map.rows[0][0].id);
    expect(next.player).toMatchObject({ block: 0, strength: 0, weak: 0, pressure: 0, powers: {}, exhausted: 0 });
    expect(next.hand.length + next.drawPile.length).toBe(next.deck.length);
  });

  test('歇腳處二選一：休息回血，或鍛體增加最大生命', () => {
    const camp = enterType('rest');
    const hurt = { ...camp, player: { ...camp.player, currentHealth: 20 } };
    expect(run(hurt, ACTION_TYPES.REST)).toMatchObject({ gameState: GAME_STATE.MAP });
    const tempered = run(hurt, ACTION_TYPES.TEMPER);
    expect(tempered.player).toMatchObject({ maxHealth: hurt.player.maxHealth + TEMPER_HEALTH, currentHealth: 20 + TEMPER_HEALTH });
    expect(run(tempered, ACTION_TYPES.TEMPER)).toBe(tempered);
  });
});

describe('商店', () => {
  test('擺 5 張本角色的牌（一張半價）、3 件遺物、2 瓶藥水；稀有度越高越貴', () => {
    SEEDS.forEach((seed) => {
      const { items } = createShop(createRng(seed), onMap('ashwalker').player);
      const cards = items.filter((i) => i.kind === 'card');
      expect(cards).toHaveLength(5);
      expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
      expect(items.filter((i) => i.kind === 'relic')).toHaveLength(3);
      expect(items.filter((i) => i.kind === 'potion')).toHaveLength(2);
      const sale = cards.filter((i) => i.sale);
      expect(sale).toHaveLength(1);
      expect(sale[0].price).toBe(Math.round(sale[0].listPrice * SALE_RATIO));
      cards.forEach((i) => expect(cardById(i.id).character).toBe('ashwalker'));
      const top = (rarity) => Math.max(0, ...cards.filter((i) => cardById(i.id).rarity === rarity).map((i) => i.listPrice));
      if (top('rare') && top('common')) expect(top('rare')).toBeGreaterThan(top('common'));
    });
  });

  test('買卡扣金幣、牌進牌組、格子售出；同一格不能再買', () => {
    const shop = enterType('shop', { gold: 500 });
    const item = shop.shop.items[0];
    const bought = run(shop, ACTION_TYPES.BUY_ITEM, 0);
    expect(bought.gold).toBe(500 - item.price);
    expect(bought.deck).toHaveLength(shop.deck.length + 1);
    expect(bought.deck.at(-1).id).toBe(item.id);
    expect(bought.shop.items[0].sold).toBe(true);
    expect(run(bought, ACTION_TYPES.BUY_ITEM, 0)).toBe(bought);
  });

  test('買遺物與藥水各自入袋；藥水袋滿了不能再買', () => {
    const shop = enterType('shop', { gold: 900 });
    const at = (kind) => shop.shop.items.findIndex((i) => i.kind === kind);
    const relic = run(shop, ACTION_TYPES.BUY_ITEM, at('relic'));
    expect(relic.player.relics).toContain(shop.shop.items[at('relic')].id);
    const potion = run(relic, ACTION_TYPES.BUY_ITEM, at('potion'));
    expect(potion.potions).toEqual([shop.shop.items[at('potion')].id]);
    const full = { ...shop, potions: Array(POTION_SLOTS).fill('iron_brew') };
    expect(buyBlocker(full, full.shop.items[at('potion')])).toBe('full');
    expect(run(full, ACTION_TYPES.BUY_ITEM, at('potion'))).toBe(full);
  });

  test('金幣不夠或格號不存在時什麼都不變', () => {
    const shop = enterType('shop', { gold: 1 });
    expect(run(shop, ACTION_TYPES.BUY_ITEM, 0)).toBe(shop);
    expect(run(shop, ACTION_TYPES.BUY_ITEM, 99)).toBe(shop);
    expect(run(shop, ACTION_TYPES.BUY_ITEM, -1)).toBe(shop);
  });

  test('刪卡扣金幣並移除那一張，每家店一次，價格逐次上漲', () => {
    const shop = enterType('shop', { gold: 300 });
    const gone = shop.deck[0].instanceId;
    const removed = run(shop, ACTION_TYPES.REMOVE_CARD, gone);
    expect(removed.gold).toBe(300 - REMOVE_BASE_PRICE);
    expect(removed.deck).toHaveLength(shop.deck.length - 1);
    expect(removed.deck.some((c) => c.instanceId === gone)).toBe(false);
    expect(run(removed, ACTION_TYPES.REMOVE_CARD, removed.deck[0].instanceId)).toBe(removed);
    expect(removalPrice(removed.player, removed.removals)).toBe(REMOVE_BASE_PRICE + REMOVE_STEP);
    const secondShop = { ...removed, shop: { ...removed.shop, removed: false } };
    expect(run(secondShop, ACTION_TYPES.REMOVE_CARD, secondShop.deck[0].instanceId).gold).toBe(removed.gold - REMOVE_BASE_PRICE - REMOVE_STEP);
  });

  test('金幣不足、牌組太薄、不存在的牌都不能刪', () => {
    const shop = enterType('shop', { gold: 300 });
    expect(removeBlocker({ ...shop, gold: 10 })).toBe('gold');
    expect(removeBlocker({ ...shop, deck: shop.deck.slice(0, MIN_DECK_SIZE) })).toBe('deck');
    expect(run(shop, ACTION_TYPES.REMOVE_CARD, 'nope')).toBe(shop);
  });

  test('行會信物讓全部商品與刪卡便宜 20%', () => {
    const { player } = onMap();
    expect(removalPrice({ ...player, relics: ['guild_token'] }, 0)).toBe(40);
  });
});

describe('途中事件', () => {
  const at = (id, patch = {}) => ({ ...enterType('event'), event: { id, outcome: null }, ...patch });

  test.each(eventsData.flatMap((event) => event.choices.map((choice) => [event.id, choice.id, choice.effect])))('%s／%s 照寫明的效果結算，之後可以離開', (id, choiceId, effect) => {
    const before = at(id, { gold: 100 });
    const state = { ...before, player: { ...before.player, currentHealth: 40 } };
    const after = run(state, ACTION_TYPES.EVENT_CHOICE, choiceId);
    expect(after.gold).toBe(100 + (effect.gold ?? 0));
    expect(after.player.maxHealth).toBeGreaterThanOrEqual(state.player.maxHealth + (effect.maxHp ?? 0));
    expect(after.deck.length).toBe(state.deck.length + (effect.card ? 1 : 0) - (effect.removeStrike ? 1 : 0));
    expect(after.player.relics.length).toBe(state.player.relics.length + (effect.relic ? 1 : 0));
    expect(after.potions.length).toBe(effect.potion ? 1 : 0);
    expect(run(after, ACTION_TYPES.EVENT_CHOICE, choiceId)).toBe(after);
    expect(run(after, ACTION_TYPES.CONTINUE_ADVENTURE).gameState).toBe(GAME_STATE.MAP);
  });

  test('還沒選之前不能離開；付不起的選項不能選；事件不會讓人倒下', () => {
    const broke = at('lost_apprentice', { gold: 5 });
    expect(run(broke, ACTION_TYPES.CONTINUE_ADVENTURE)).toBe(broke);
    expect(canChoose(broke, eventsData.find((e) => e.id === 'lost_apprentice').choices[0])).toBe(false);
    expect(run(broke, ACTION_TYPES.EVENT_CHOICE, 'pay')).toBe(broke);
    const frail = at('silent_bell');
    const hurt = run({ ...frail, player: { ...frail.player, currentHealth: 3 } }, ACTION_TYPES.EVENT_CHOICE, 'unwrap');
    expect(hurt.player.currentHealth).toBe(1);
  });
});
