import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import App from '../App';
import { GameProvider, useGameContext } from '../contexts/GameContext';
import { cardById } from '../data/cards';
import { enemyById } from '../data/enemies';
import { ACTION_TYPES, GAME_STATE, gameReducer, initialState } from '../game/reducer';
import { reachableNodes } from '../game/map';
import { spawnEnemy } from '../game/enemyMoves';
import { createShop, REMOVE_BASE_PRICE, REMOVE_STEP, removalPrice } from '../game/shop';
import { createRng } from '../game/rng';

let ctx;
const Probe = () => { ctx = useGameContext(); return null; };
const mount = (state) => render(<GameProvider initialRun={state}><Probe /><App /></GameProvider>);

const mapped = (hero = 'hearthguard') => [
  { type: ACTION_TYPES.SELECT_CHARACTER, payload: hero },
  { type: ACTION_TYPES.START_GAME, payload: { seed: 11 } },
].reduce(gameReducer, initialState);

const fighting = (hero) => {
  const start = mapped(hero);
  return gameReducer(start, { type: ACTION_TYPES.ENTER_NODE, payload: reachableNodes(start.map, null)[0] });
};

const withEnemies = (state, ids, hand) => ({
  ...state,
  enemies: ids.map((id, i) => ({ ...spawnEnemy(enemyById(id), createRng(i + 1)), uid: `e${i + 1}`, block: 0 })),
  hand: hand.map((id, i) => ({ ...cardById(id), instanceId: `t${i}` })),
});

const shopping = (gold, extra = {}) => {
  const state = { ...fighting(), gold, ...extra };
  return { ...state, gameState: GAME_STATE.SHOP, shop: createShop(createRng(5), state.player) };
};

const hp = (uid) => Number(document.querySelector(`[data-uid="${uid}"] .health-text`).textContent.split(' / ')[0]);
const box = (uid) => document.querySelector(`[data-uid="${uid}"]`);
const cardEl = (name) => [...document.querySelectorAll('.hand .card')].find((c) => c.querySelector('.card-name').textContent === name);
const gold = () => Number(document.querySelector('.bar-gold').textContent);

/** jsdom 沒有版面，拖曳測試自行指定元素位置。 */
const placeAt = (el, left, top, width = 100, height = 100) => {
  el.getBoundingClientRect = () => ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top });
};
const pointer = (el, type, x, y) => {
  const event = new MouseEvent(type, { bubbles: true, clientX: x, clientY: y, button: 0 });
  Object.assign(event, { pointerId: 1 });
  Object.defineProperty(event, 'isPrimary', { value: true });
  fireEvent(el, event);
};
const drag = (el, x, y) => {
  pointer(el, 'pointerdown', 10, 500);
  pointer(el, 'pointermove', 60, 460);
  pointer(el, 'pointermove', x, y);
  pointer(el, 'pointerup', x, y);
};

describe('選目標', () => {
  const two = () => withEnemies(fighting(), ['cinder_grub', 'tar_blob'], ['ember_strike', 'ember_strike', 'ward', 'sweeping_haft']);

  test('STAGE-1 選了攻擊牌之後點哪隻怪物就打哪隻', () => {
    mount(two());
    const before = [hp('e1'), hp('e2')];
    fireEvent.click(cardEl('燼火斬'));
    fireEvent.click(box('e2'));
    expect(hp('e1')).toBe(before[0]);
    expect(hp('e2')).toBeLessThan(before[1]);
  });

  test('STAGE-2 攻擊牌拖到怪物身上才打出，放在空地會回到手牌', () => {
    mount(two());
    placeAt(box('e1'), 300, 100);
    placeAt(box('e2'), 500, 100);
    const before = [hp('e1'), hp('e2')];
    const slot = cardEl('燼火斬').closest('.card-container');
    drag(slot, 900, 420);
    expect([hp('e1'), hp('e2')]).toEqual(before);
    expect(ctx.hand).toHaveLength(4);
    drag(slot, 550, 150);
    expect(hp('e1')).toBe(before[0]);
    expect(hp('e2')).toBeLessThan(before[1]);
    expect(ctx.hand).toHaveLength(3);
  });

  test('STAGE-3 技能牌往上拖出手牌區就打出，不用對準怪物', () => {
    mount(two());
    placeAt(document.querySelector('.hand-container'), 0, 480, 800, 200);
    drag(cardEl('護壁').closest('.card-container'), 200, 300);
    expect(ctx.player.block).toBeGreaterThan(0);
  });

  test('STAGE-4 全體攻擊同時標示並打中每一隻怪物', () => {
    mount(two());
    const before = [hp('e1'), hp('e2')];
    fireEvent.click(cardEl('橫掃長柄'));
    expect(document.querySelectorAll('.enemy-stats.is-target')).toHaveLength(2);
    fireEvent.click(cardEl('橫掃長柄'));
    expect(hp('e1')).toBeLessThan(before[0]);
    expect(hp('e2')).toBeLessThan(before[1]);
  });

  test('STAGE-5 鍵盤左右鍵換目標，數字鍵出牌', () => {
    mount(two());
    const before = [hp('e1'), hp('e2')];
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    fireEvent.keyDown(window, { key: '1' });
    expect(hp('e1')).toBe(before[0]);
    expect(hp('e2')).toBeLessThan(before[1]);
  });

  test('STAGE-6 能量不足時點牌會說明原因，牌留在手上', () => {
    mount({ ...two(), energy: 0 });
    fireEvent.click(cardEl('燼火斬'));
    expect(screen.getByText('能量不足，需要 1 點')).toBeInTheDocument();
    expect(ctx.hand).toHaveLength(4);
  });

  test('STAGE-7 多隻怪物時，攻擊藥水要先點怪物', () => {
    mount({ ...two(), potions: ['fire_vial'] });
    const before = [hp('e1'), hp('e2')];
    fireEvent.click(screen.getByRole('button', { name: '烈焰瓶' }));
    fireEvent.click(screen.getByText('使用'));
    expect(ctx.potions).toHaveLength(1);
    fireEvent.click(box('e2'));
    expect(ctx.potions).toHaveLength(0);
    expect(hp('e1')).toBe(before[0]);
    expect(hp('e2')).toBe(before[1] - 18);
  });
});

describe('商店畫面', () => {
  test('SHOP-1 賣 5 張牌（1 張半價）、3 件遺物、2 瓶藥水，買下扣金幣並標示已售出', () => {
    mount(shopping(500));
    expect(document.querySelectorAll('.shop-slot.is-card')).toHaveLength(5);
    expect(document.querySelectorAll('.sale-ribbon')).toHaveLength(1);
    expect(document.querySelectorAll('.shop-slot.is-relic')).toHaveLength(3);
    expect(document.querySelectorAll('.shop-slot.is-potion')).toHaveLength(2);
    const slot = document.querySelector('.shop-slot.is-card');
    const deckSize = ctx.deck.length;
    const { price } = ctx.shop.items[0];
    fireEvent.click(within(slot).getByRole('button'));
    expect(gold()).toBe(500 - price);
    expect(ctx.deck).toHaveLength(deckSize + 1);
    expect(within(slot).getByRole('button')).toBeDisabled();
    expect(slot).toHaveTextContent('已售出');
  });

  test('SHOP-2 金幣不夠時不扣款，店主說明原因', () => {
    mount(shopping(3));
    fireEvent.click(within(document.querySelector('.shop-slot.is-relic')).getByRole('button'));
    expect(gold()).toBe(3);
    expect(screen.getByText('金幣不夠喔，再去打幾場。')).toBeInTheDocument();
  });

  test('SHOP-3 付費燒掉指定的牌，每家店一次，下次漲價', () => {
    mount(shopping(300));
    const target = ctx.deck[2];
    fireEvent.click(screen.getByRole('button', { name: `燒掉一張牌，${REMOVE_BASE_PRICE} 金幣` }));
    fireEvent.click(document.querySelectorAll('.deck-view .is-pickable')[2]);
    expect(gold()).toBe(300 - REMOVE_BASE_PRICE);
    expect(ctx.deck.some((card) => card.instanceId === target.instanceId)).toBe(false);
    expect(screen.getByRole('button', { name: '燒牌：已使用' })).toBeDisabled();
    expect(removalPrice(ctx.player, ctx.removals)).toBe(REMOVE_BASE_PRICE + REMOVE_STEP);
    fireEvent.click(screen.getByText('離開商店'));
    expect(ctx.gameState).toBe(GAME_STATE.MAP);
  });
});

describe('事件與鍛體', () => {
  test('EVENT-1 付不起的選項停用並寫原因，選完顯示結果再回地圖', () => {
    mount({ ...fighting(), gold: 0, gameState: GAME_STATE.EVENT, event: { id: 'lost_apprentice', outcome: null } });
    expect(screen.getByRole('button', { name: /替他付過路錢/ })).toBeDisabled();
    expect(screen.getByText(/金幣不足/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /分他一半乾糧/ }));
    fireEvent.click(screen.getByText('繼續往上'));
    expect(ctx.gameState).toBe(GAME_STATE.MAP);
  });

  test('REST-1 鍛體增加最大生命並回到地圖', () => {
    const state = fighting();
    mount({ ...state, gameState: GAME_STATE.REST });
    fireEvent.click(screen.getByText('鍛體'));
    expect(ctx.player.maxHealth).toBe(state.player.maxHealth + 6);
    expect(ctx.gameState).toBe(GAME_STATE.MAP);
  });
});

describe('出牌演出', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }));
    Element.prototype.animate = vi.fn(() => ({ pause: () => {}, play: () => {}, playState: 'running' }));
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    delete Element.prototype.animate;
  });

  test('FX-1 血條等卡牌飛到才扣，命中時跳出傷害數字，播完與實際狀態一致', () => {
    mount(withEnemies(fighting(), ['cinder_grub'], ['ember_strike', 'ward']));
    const before = hp('e1');
    fireEvent.keyDown(window, { key: '1' });
    expect(ctx.enemies[0].currentHealth).toBe(before - 12);
    expect(hp('e1')).toBe(before);
    act(() => { vi.advanceTimersByTime(300); });
    expect(hp('e1')).toBe(before - 12);
    expect(box('e1').querySelector('.fx-damage')).toHaveTextContent('-12');
    act(() => { vi.advanceTimersByTime(3000); });
    expect(document.querySelectorAll('.fx-float')).toHaveLength(0);
  });

  test('FX-2 連續出牌不用等前一張播完', () => {
    mount(withEnemies(fighting(), ['cinder_grub'], ['ember_strike', 'ember_strike']));
    fireEvent.keyDown(window, { key: '1' });
    fireEvent.keyDown(window, { key: '1' });
    expect(ctx.hand).toHaveLength(0);
    act(() => { vi.advanceTimersByTime(3000); });
    expect(hp('e1')).toBe(ctx.enemies[0].currentHealth);
  });
});
