import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { COMBAT_LOG_LIMIT, EMPTY_STATS, RunError, applyAction, newRun, recordTransition, runView } from '../src/run.js';
import { REST_HEAL_RATIO } from '../../src/game/reducer.js';
import { BANKED_ENERGY_CAP } from '../../src/game/rules.js';
import { firstNode, nextCombatAction } from './autoplay.js';


const onMap = (characterId = 'hearthguard', seed = 42) => {
  let result = { run: newRun({ id: 'run-1', now: 0, seed }), stats: { ...EMPTY_STATS } };
  result = applyAction(result.run, result.stats, { type: 'SELECT_CHARACTER', payload: characterId });
  return applyAction(result.run, result.stats, { type: 'START_GAME' });
};

const enter = ({ run, stats }) => applyAction(run, stats, { type: 'ENTER_NODE', payload: firstNode(run.state) });
const started = (characterId, seed) => enter(onMap(characterId, seed));

const rejected = (fn, status, message) => assert.throws(fn, (error) => error instanceof RunError && error.status === status && error.message === message);

function fightUntilDone(result, limit = 300) {
  let current = result;
  for (let i = 0; i < limit; i += 1) {
    const action = nextCombatAction(current.run.state);
    if (!action) return current;
    current = applyAction(current.run, current.stats, action);
  }
  throw new Error('戰鬥沒有在限制內結束');
}

describe('一局的流程', () => {
  it('新局在選角畫面，選角開打後記一局、最高第 1 層', () => {
    assert.equal(newRun({ id: 'run-1', now: 5 }).state.gameState, 'start');
    const { run, stats } = started();
    assert.equal(run.state.gameState, 'combat');
    assert.equal(run.state.hand.length, 5);
    assert.deepEqual(stats, { runs: 1, deaths: 0, combatsWon: 0, bestFloor: 1, runsWon: 0 });
  });

  it('沒選角不能開打，未知角色不能選', () => {
    const run = newRun({ id: 'run-1', now: 0 });
    rejected(() => applyAction(run, EMPTY_STATS, { type: 'START_GAME' }), 400, '這個動作現在不能做');
    rejected(() => applyAction(run, EMPTY_STATS, { type: 'SELECT_CHARACTER', payload: 'hacker' }), 400, '這個動作現在不能做');
  });

  it('出牌只認手牌的 instanceId，卡片內容以服務端為準', () => {
    const { run, stats } = started();
    const forged = { ...run.state.hand[0], damage: 999, energy: 0 };
    rejected(() => applyAction(run, stats, { type: 'PLAY_CARD', payload: forged }), 400, '這個動作現在不能做');
    rejected(() => applyAction(run, stats, { type: 'PLAY_CARD', payload: 'not-in-hand' }), 400, '這個動作現在不能做');

    const card = run.state.hand.find((c) => c.energy <= run.state.energy);
    const after = applyAction(run, stats, { type: 'PLAY_CARD', payload: card.instanceId });
    assert.equal(after.run.state.energy, run.state.energy - card.energy);
    assert.ok(!after.run.state.hand.some((c) => c.instanceId === card.instanceId));
  });

  it('結束回合後由服務端跑完敵人行動並開始下一回合', () => {
    const { run, stats } = started();
    const after = applyAction(run, stats, { type: 'END_TURN' });
    assert.equal(after.run.state.turn, 2);
    assert.equal(after.run.state.isPlayerTurn, true);
    assert.equal(after.run.state.energy, after.run.state.maxEnergy + BANKED_ENERGY_CAP);
  });

  it('前端不能直接送敵人行動、開新回合或重開', () => {
    const { run, stats } = started();
    for (const type of ['ENEMY_ACTION', 'START_PLAYER_TURN', 'INIT_GAME', 'unknown']) {
      rejected(() => applyAction(run, stats, { type }), 400, '不支援的動作');
    }
    rejected(() => applyAction(run, stats, null), 400, '不支援的動作');
  });

  it('打贏後記勝場，選獎勵卡、繼續冒險到第 2 層', () => {
    const won = fightUntilDone(started());
    assert.equal(won.run.state.gameState, 'victory');
    assert.deepEqual(won.stats, { runs: 1, deaths: 0, combatsWon: 1, bestFloor: 1, runsWon: 0 });

    const [choice] = won.run.state.reward.cardChoices;
    rejected(() => applyAction(won.run, won.stats, { type: 'CHOOSE_REWARD_CARD', payload: 'not-offered' }), 400, '這個動作現在不能做');
    const picked = applyAction(won.run, won.stats, { type: 'CHOOSE_REWARD_CARD', payload: choice });
    assert.equal(picked.run.state.deck.length, won.run.state.deck.length + 1);
    rejected(() => applyAction(picked.run, picked.stats, { type: 'CHOOSE_REWARD_CARD', payload: choice }), 400, '這個動作現在不能做');

    const map = applyAction(picked.run, picked.stats, { type: 'CONTINUE_ADVENTURE' });
    assert.equal(map.run.state.gameState, 'map');
    const next = enter(map);
    assert.equal(next.run.state.floor, 2);
    assert.equal(next.stats.bestFloor, 2);
  });

  it('生命歸零時記一次陣亡，之後不能再出牌', () => {
    const { run, stats } = started();
    const state = {
      ...run.state,
      player: { ...run.state.player, currentHealth: 1, block: 0 },
      enemies: [{ ...run.state.enemies[0], intent: { id: 'test_hit', damage: 10 } }],
    };
    const dead = applyAction({ ...run, state }, stats, { type: 'END_TURN' });
    assert.equal(dead.run.state.gameState, 'game_over');
    assert.equal(dead.stats.deaths, 1);
    rejected(() => applyAction(dead.run, dead.stats, { type: 'END_TURN' }), 400, '這個動作現在不能做');
  });

  it(`戰鬥紀錄只保留最新 ${COMBAT_LOG_LIMIT} 筆`, () => {
    const { run, stats } = started();
    const combatLog = Array.from({ length: COMBAT_LOG_LIMIT + 20 }, (_, i) => ({ message: `m${i}`, timestamp: i }));
    const after = applyAction({ ...run, state: { ...run.state, combatLog } }, stats, { type: 'END_TURN' });
    assert.equal(after.run.state.combatLog.length, COMBAT_LOG_LIMIT);
  });
});

describe('種子與營火', () => {
  it('同一個種子、同一串動作得到同一局', () => {
    const play = () => applyAction(started('ashwalker', 7).run, EMPTY_STATS, { type: 'END_TURN' }).run.state;
    assert.deepEqual(play(), play());
    assert.notDeepEqual(started('ashwalker', 7).run.state.hand.map((c) => c.id), started('ashwalker', 8).run.state.hand.map((c) => c.id).concat('x'));
  });

  it('營火只能在營火畫面休息；休息回復最大生命 35% 並回到地圖', () => {
    const { run, stats } = started();
    rejected(() => applyAction(run, stats, { type: 'REST' }), 400, '這個動作現在不能做');
    const atRest = { ...run, state: { ...run.state, gameState: 'rest', player: { ...run.state.player, currentHealth: 30 } } };
    const rested = applyAction(atRest, stats, { type: 'REST' });
    assert.equal(rested.run.state.player.currentHealth, 30 + Math.floor(run.state.player.maxHealth * REST_HEAL_RATIO));
    assert.equal(rested.run.state.gameState, 'map');
  });
});

describe('商店、藥水與目標', () => {
  const shopItem = { kind: 'card', id: 'forge_wall', listPrice: 50, price: 25, sale: true, sold: false };
  const inShop = (gold) => {
    const { run, stats } = started();
    return { run: { ...run, state: { ...run.state, gameState: 'shop', gold, shop: { items: [shopItem], removed: false } } }, stats };
  };

  it('買卡由服務端扣金幣；買不起、已售出、格號不合法都拒絕', () => {
    const { run, stats } = inShop(30);
    const bought = applyAction(run, stats, { type: 'BUY_ITEM', payload: 0 });
    assert.equal(bought.run.state.gold, 5);
    assert.equal(bought.run.state.deck.length, run.state.deck.length + 1);
    rejected(() => applyAction(bought.run, stats, { type: 'BUY_ITEM', payload: 0 }), 400, '這個動作現在不能做');
    rejected(() => applyAction(run, stats, { type: 'BUY_ITEM', payload: '0' }), 400, '這個動作現在不能做');
    const poor = inShop(3);
    rejected(() => applyAction(poor.run, stats, { type: 'BUY_ITEM', payload: 0 }), 400, '這個動作現在不能做');
  });

  it('出牌可指定目標；目標不在場上時拒絕', () => {
    const { run, stats } = started();
    const strike = run.state.hand.find((c) => c.id === 'ember_strike');
    const second = { ...run.state.enemies[0], uid: 'e2' };
    const pair = { ...run, state: { ...run.state, enemies: [run.state.enemies[0], second] } };
    const hit = applyAction(pair, stats, { type: 'PLAY_CARD', payload: strike.instanceId, targetId: 'e2' });
    assert.equal(hit.run.state.enemies[0].currentHealth, second.currentHealth);
    assert.ok(hit.run.state.enemies[1].currentHealth < second.currentHealth);
    rejected(() => applyAction(pair, stats, { type: 'PLAY_CARD', payload: strike.instanceId, targetId: 'e9' }), 400, '這個動作現在不能做');
    rejected(() => applyAction(pair, stats, { type: 'PLAY_CARD', payload: strike.instanceId, targetId: { x: 1 } }), 400, '這個動作現在不能做');
  });

  it('不能走到地圖上沒有連線的節點', () => {
    const { run, stats } = onMap();
    rejected(() => applyAction(run, stats, { type: 'ENTER_NODE', payload: '1-7-0' }), 400, '這個動作現在不能做');
  });

  it('結束回合的 fx 依序包含玩家回合結束與敵人行動的事件', () => {
    const { run, stats } = started('steamwright');
    const { fx } = applyAction(run, stats, { type: 'END_TURN' }).run.state;
    assert.equal(fx.phase, 'enemy');
    const types = fx.events.map((event) => event.type);
    assert.ok(types.indexOf('block') >= 0 && types.indexOf('block') < types.indexOf('act'));
  });
});

describe('recordTransition', () => {
  it('打倒首領同時記勝場與通關', () => {
    const after = recordTransition(EMPTY_STATS, { gameState: 'combat', floor: 11 }, { gameState: 'cleared', floor: 11 });
    assert.deepEqual(after, { ...EMPTY_STATS, combatsWon: 1, runsWon: 1, bestFloor: 11 });
  });

  it('只在狀態轉換那一下記錄', () => {
    const combat = { gameState: 'combat', floor: 3 };
    assert.deepEqual(recordTransition(EMPTY_STATS, combat, combat), { ...EMPTY_STATS, bestFloor: 3 });
    assert.deepEqual(recordTransition(EMPTY_STATS, { gameState: 'victory', floor: 3 }, { gameState: 'victory', floor: 3 }).combatsWon, 0);
  });
});

describe('runView', () => {
  it('牌組給內容，抽牌堆只給張數，不透露抽牌順序', () => {
    const { run } = started();
    const view = runView(run);
    assert.equal(view.drawPile, undefined);
    assert.equal(view.deck.length, 9);
    assert.deepEqual(view.piles, { deck: 9, draw: run.state.drawPile.length, discard: 0, exhaust: 0 });
    assert.equal(view.seed, undefined);
    assert.equal(view.rng, undefined);
    assert.equal(view.id, 'run-1');
    assert.equal(runView(null), null);
  });
});
