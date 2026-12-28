import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import App from '../App';
import { GameContext, GameProvider, useGameContext } from '../contexts/GameContext';
import { ACTION_TYPES, GAME_STATE, gameReducer, initialState, pileCounts } from '../game/reducer';
import { reachableNodes } from '../game/map';

const CHARACTER_ID = { 爐心騎士: 'hearthguard', 霧刃旅人: 'ashwalker', 蒸汽匠師: 'steamwright' };

/** 用 reducer 模擬開局，找出第一個符合條件的種子，讓 UI 測試能指定敵人與起手牌。 */
const opening = (characterId, seed) => {
  const mapped = [
    { type: ACTION_TYPES.SELECT_CHARACTER, payload: characterId },
    { type: ACTION_TYPES.START_GAME, payload: { seed } }
  ].reduce(gameReducer, initialState);
  return gameReducer(mapped, { type: ACTION_TYPES.ENTER_NODE, payload: reachableNodes(mapped.map, null)[0] });
};

const findSeed = (character, predicate) => {
  for (let seed = 1; seed < 20000; seed += 1) {
    if (predicate(opening(CHARACTER_ID[character], seed))) return seed;
  }
  throw new Error(`找不到符合條件的種子：${character}`);
};

const count = (state, id) => state.hand.filter((c) => c.id === id).length;
const vs = (enemyId, moveId) => (s) => s.enemies.length === 1 && s.enemies[0].id === enemyId && (!moveId || s.enemies[0].intent.id === moveId);

const wait = (ms) => act(() => { vi.advanceTimersByTime(ms); });
const cards = () => [...document.querySelectorAll('.hand-container .card')];
const cardNames = () => cards().map((c) => c.querySelector('.card-name').textContent);
const health = (who) => Number(document.querySelector(`.health-bar.${who} .health-text`).textContent.split(' / ')[0]);
const status = (who, key) => Number(document.querySelector(`.${who}-stats .status-effect.${key} .effect-value`)?.textContent ?? 0);
const energy = () => document.querySelector('.energy-text').textContent;
const turn = () => document.querySelector('.turn-value').textContent;
const intentText = () => document.querySelector('.enemy-intent .intent-text')?.textContent;
const pressure = () => Number(document.querySelector('.player-stats .pressure-value')?.textContent ?? 0);
const pile = (kind) => document.querySelector(`.pile.${kind}`)?.textContent;
const click = (text) => fireEvent.click(screen.getByText(text));

const cardNamed = (name) => cards().find((c) => c.querySelector('.card-name').textContent === name);
const enemyBox = (uid) => document.querySelector(`.enemy-stats[data-uid="${uid}"]`);

/** 點牌選取，再點一次打向目前的目標。 */
const play = (name) => {
  const card = cardNamed(name);
  fireEvent.click(card);
  fireEvent.click(card);
};

const enterFirstNode = () => fireEvent.click(document.querySelector('.map-node.is-open'));

const endTurn = () => {
  click('結束回合');
  wait(1500);
};

let ctx;
const Probe = () => { ctx = useGameContext(); return null; };

/** 以指定種子開局；回傳該種子，方便同一局再用 reducer 對照。 */
const start = (character, predicate = () => true) => {
  const seed = findSeed(character, predicate);
  render(<GameProvider createSeed={() => seed}><Probe /><App /></GameProvider>);
  click(character);
  click('開始冒險');
  enterFirstNode();
  return seed;
};

beforeEach(() => {
  vi.useFakeTimers();
  ctx = undefined;
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('戰鬥', () => {
  test.each([
    ['爐心騎士', 84, 5, '鼓風爐心'],
    ['霧刃旅人', 62, 5, '燼步節拍'],
    ['蒸汽匠師', 58, 5, '黃銅壓力錶']
  ])('COMBAT-1 %s 以 %i 血、3 能量、%i 張手牌開局，並顯示遺物', (name, hp, handSize, relic) => {
    start(name);
    expect(health('player')).toBe(hp);
    expect(energy()).toBe('3 / 3');
    expect(cards()).toHaveLength(handSize);
    expect(document.querySelector('.player-relic').title).toContain(relic);
    expect(pile('draw')).toContain(String(ctx.deck.length - handSize));
    expect(pile('discard')).toContain('0');
  });

  test('COMBAT-2 燼火斬扣 1 能量、造成 7＋鼓風爐心 5 點傷害、離開手牌並進棄牌堆', () => {
    start('爐心騎士', (s) => vs('cinder_grub')(s) && count(s, 'ember_strike') >= 1);
    const hp = health('enemy');
    play('燼火斬');
    expect(health('enemy')).toBe(hp - 12);
    expect(energy()).toBe('2 / 3');
    expect(cards()).toHaveLength(4);
    expect(pile('discard')).toContain('1');
  });

  test('COMBAT-3 能量不足時不能出牌', () => {
    start('爐心騎士', (s) => vs('cinder_grub')(s) && count(s, 'ember_strike') >= 4);
    const hp = health('enemy');
    play('燼火斬'); play('燼火斬'); play('燼火斬'); play('燼火斬');
    expect(health('enemy')).toBe(hp - 12 - 7 - 7);
    expect(cards()).toHaveLength(2);
    expect(energy()).toBe('0 / 3');
  });

  test('COMBAT-4 意圖顯示招式名與傷害；格擋先吸收敵人攻擊，下回合開始清除', () => {
    start('爐心騎士', (s) => vs('cinder_grub', 'gnaw')(s) && count(s, 'ward') >= 1);
    expect(document.querySelector('.enemy-intent .intent-name').textContent).toBe('啃咬');
    expect(intentText()).toBe('10');
    play('護壁');
    expect(status('player', 'block')).toBe(6);
    endTurn();
    expect(health('player')).toBe(84 - 4);
    expect(status('player', 'block')).toBe(0);
  });

  test('COMBAT-5 非攻擊意圖顯示類型：焦油團的焦油糊（施加減益）', () => {
    start('爐心騎士', vs('tar_blob', 'gum'));
    expect(document.querySelector('.enemy-intent').classList).toContain('debuff');
    expect(intentText()).toBe('悶熄 2');
  });

  test('COMBAT-6 結束回合後敵人行動，玩家補滿能量（保留 1 點剩餘能量）並抽 5 張', () => {
    start('爐心騎士', (s) => vs('cinder_grub')(s) && count(s, 'ember_strike') >= 1);
    play('燼火斬');
    click('結束回合');
    expect(turn()).toBe('敵人回合');
    expect(screen.getByText('結束回合')).toBeDisabled();
    expect(screen.getByText('沒有手牌')).toBeInTheDocument();
    wait(1500);
    expect(turn()).toBe('你的回合');
    expect(energy()).toBe('4 / 3');
    expect(cards()).toHaveLength(5);
    expect(ctx.turn).toBe(2);
  });

  test('COMBAT-7 抽牌堆用完後重用棄牌堆', () => {
    start('爐心騎士', vs('cinder_grub'));
    endTurn();
    endTurn();
    expect(cards()).toHaveLength(5);
    expect(Number(pile('draw').match(/\d+/)[0]) + Number(pile('discard').match(/\d+/)[0])).toBe(4);
  });

  test('COMBAT-8 鐵砧落造成 10＋5 點傷害並給予 1 層龜裂，龜裂期間攻擊 ×1.4、敵人回合結束時遞減', () => {
    start('爐心騎士', (s) => vs('cinder_grub')(s) && count(s, 'anvil_drop') === 1 && count(s, 'ember_strike') >= 1);
    const hp = health('enemy');
    play('鐵砧落');
    expect(health('enemy')).toBe(hp - 15);
    expect(status('enemy', 'vulnerable')).toBe(1);
    play('燼火斬');
    expect(health('enemy')).toBe(hp - 15 - 9);
    endTurn();
    expect(status('enemy', 'vulnerable')).toBe(0);
  });

  test('COMBAT-9 灰燼飛鏢給予 2 層灼燒，敵人回合開始時無視格擋扣血、層數減半', () => {
    start('霧刃旅人', (s) => vs('cinder_grub', 'gnaw')(s) && count(s, 'ash_dart') >= 1);
    const hp = health('enemy');
    play('灰燼飛鏢');
    expect(health('enemy')).toBe(hp - 3);
    expect(status('enemy', 'burn')).toBe(2);
    endTurn();
    expect(health('enemy')).toBe(hp - 3 - 2);
    expect(status('enemy', 'burn')).toBe(1);
  });

  test('COMBAT-12 黃銅壓力錶開局 3 點蒸汽壓；添煤加壓 +3；洩壓衝擊造成蒸汽壓 ×3 傷害並歸零', () => {
    start('蒸汽匠師', (s) => vs('cinder_grub')(s) && count(s, 'stoke_boiler') === 1 && count(s, 'vent_blast') === 1);
    expect(pressure()).toBe(3);
    play('添煤加壓');
    expect(pressure()).toBe(6);
    const hp = health('enemy');
    play('洩壓衝擊');
    expect(energy()).toBe('1 / 3');
    expect(health('enemy')).toBe(hp - 18);
    expect(pressure()).toBe(0);
  });

  test('COMBAT-13 回合結束時蒸汽壓化為等量格擋，蒸汽壓保留', () => {
    start('蒸汽匠師', vs('cinder_grub', 'gnaw'));
    endTurn();
    expect(health('player')).toBe(58 - (10 - 3));
    expect(pressure()).toBe(3);
  });

  test('COMBAT-14 玩家狀態以徽章顯示：敵人施加的悶熄出現在玩家面板', () => {
    start('爐心騎士', vs('tar_blob', 'gum'));
    endTurn();
    expect(status('player', 'weak')).toBe(2);
  });
});

describe('流程', () => {
  const win = () => {
    for (let i = 0; i < 30 && !screen.queryByText('勝利！'); i += 1) {
      while (cards().some((c) => c.matches('.attack:not(.disabled)'))) {
        play(cards().find((c) => c.matches('.attack:not(.disabled)')).querySelector('.card-name').textContent);
      }
      if (!screen.queryByText('勝利！')) endTurn();
    }
  };

  const lose = () => {
    for (let i = 0; i < 60 && !screen.queryByText('遊戲結束'); i += 1) {
      endTurn();
    }
  };

  test('FLOW-1 未選角色不能開始', () => {
    render(<GameProvider><App /></GameProvider>);
    expect(screen.getByText('開始冒險')).toBeDisabled();
  });

  test('FLOW-2 可以打到勝利', () => {
    start('爐心騎士', vs('cinder_grub'));
    win();
    expect(screen.getByText('你擊敗了 燼石蛆！')).toBeInTheDocument();
  });

  test('FLOW-3 血量歸零時失敗，可以重新開始', () => {
    start('爐心騎士', vs('cinder_grub'));
    lose();
    expect(screen.getByText('你被 燼石蛆 擊敗了！')).toBeInTheDocument();
    click('重新開始');
    expect(screen.getByText('選擇你的角色')).toBeInTheDocument();
    expect(screen.getByText('開始冒險')).toBeDisabled();
  });

  test('FLOW-4 點一下只選牌並顯示預估傷害，再點一次才打出；Esc 取消', () => {
    start('爐心騎士', (s) => vs('cinder_grub')(s) && count(s, 'ember_strike') >= 3);
    const hp = health('enemy');
    fireEvent.click(cardNamed('燼火斬'));
    expect(health('enemy')).toBe(hp);
    expect(document.querySelector('.target-forecast').textContent).toBe('-12');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(document.querySelector('.target-forecast')).toBeNull();
    fireEvent.click(cardNamed('燼火斬'));
    expect(health('enemy')).toBe(hp);
    fireEvent.click(cardNamed('燼火斬'));
    expect(health('enemy')).toBe(hp - 12);
  });

  test('FLOW-5 敵人行動後到玩家回合開始前，結束回合按鈕維持停用，下一輪剛好 5 張手牌', () => {
    start('爐心騎士', vs('cinder_grub'));
    click('結束回合');
    wait(700);
    expect(turn()).toBe('敵人回合');
    expect(screen.getByText('結束回合')).toBeDisabled();
    click('結束回合');
    wait(400);
    expect(turn()).toBe('你的回合');
    expect(cards()).toHaveLength(5);
    wait(1500);
    expect(cards()).toHaveLength(5);
  });

  test('FLOW-5 同一次事件內連呼叫兩次結束回合，敵人只行動一次', () => {
    start('爐心騎士', vs('cinder_grub', 'gnaw'));
    const { endTurn: end } = ctx;
    act(() => { end(); end(); });
    wait(1500);
    expect(health('player')).toBe(84 - 10);
    expect(turn()).toBe('你的回合');
    expect(cards()).toHaveLength(5);
  });

  test('FLOW-6 失敗後立刻重新開始不會白屏，再開新局一切正常', () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    start('爐心騎士', vs('cinder_grub'));
    lose();
    click('重新開始');
    wait(2000);
    expect(screen.getByText('選擇你的角色')).toBeInTheDocument();
    click('霧刃旅人');
    click('開始冒險');
    enterFirstNode();
    wait(2000);
    expect(health('player')).toBe(62);
    expect(turn()).toBe('你的回合');
    expect(cards()).toHaveLength(5);
    const crashes = errors.mock.calls.filter(([m]) => !String(m).includes('ReactDOMTestUtils.act'));
    expect(crashes).toEqual([]);
  });

  test('FLOW-8 第一層只會遇到普通敵人', () => {
    [1, 2, 3, 4, 5, 6, 7, 8].forEach((seed) => {
      expect(opening('hearthguard', seed).enemies[0].difficulty).toBe('easy');
    });
    start('爐心騎士');
    expect(screen.queryByText('首領')).not.toBeInTheDocument();
    expect(screen.queryByText('精英')).not.toBeInTheDocument();
  });

  test('FLOW-9 勝利發放金幣並可從本角色卡牌選 1 張加入牌組', () => {
    start('爐心騎士', vs('cinder_grub'));
    win();
    const { gold, reward } = ctx;
    expect(screen.getByText(`+${reward.gold} 金幣`)).toBeInTheDocument();
    expect(document.querySelector('.bar-gold').textContent).toBe(String(gold));
    const choices = screen.getAllByRole('button').filter((b) => b.classList.contains('reward-card'));
    expect(choices).toHaveLength(3);

    const name = choices[0].querySelector('.card-name').textContent;
    fireEvent.click(choices[0]);
    expect(screen.getByText(`已加入牌組：${name}`)).toBeInTheDocument();
    choices.forEach((b) => expect(b).toBeDisabled());
    expect(ctx.deck).toHaveLength(10);
  });

  test('FLOW-10 繼續冒險回到地圖，只有相連的節點能走，保留生命值與金幣', () => {
    start('爐心騎士', vs('cinder_grub'));
    win();
    const { gold } = ctx;
    const hp = ctx.player.currentHealth;
    click('繼續冒險');
    expect(screen.getByText('第 1 / 21 層')).toBeInTheDocument();
    expect(document.querySelector('.bar-gold').textContent).toBe(String(gold));
    expect(document.querySelector('.bar-health').textContent).toContain(`${hp} / 84`);
    const open = reachableNodes(ctx.map, ctx.nodeId);
    expect(document.querySelectorAll('.map-node.is-open')).toHaveLength(open.length);
    expect(document.querySelectorAll('.map-node:disabled')).toHaveLength(ctx.map.rows.flat().length - open.length);
    fireEvent.click(document.querySelector('.map-node.is-open'));
    expect(screen.getByText('第 2 / 21 層')).toBeInTheDocument();
  });

  test('FLOW-11 不選卡直接繼續冒險等於略過，牌組不變', () => {
    start('霧刃旅人', vs('cinder_grub'));
    win();
    const deckSize = ctx.deck.length;
    click('繼續冒險');
    expect(document.querySelector('.map-screen')).toBeInTheDocument();
    expect(ctx.deck).toHaveLength(deckSize);
  });
});

describe('歇腳處與通關畫面', () => {
  const renderWith = (state, actions) => {
    const value = { ...state, piles: pileCounts(state), ...actions, ACTION_TYPES, GAME_STATE };
    render(<GameContext.Provider value={value}><App /></GameContext.Provider>);
  };

  const base = () => opening('hearthguard', 1);

  test('FLOW-12 歇腳處顯示樓層與可回復量（最大生命 35%，不超過上限），按下呼叫休息', () => {
    const rest = vi.fn();
    const s = base();
    renderWith({ ...s, gameState: GAME_STATE.REST, floor: 6, player: { ...s.player, currentHealth: 40 } }, { rest });
    expect(screen.getByText(/第 6 \/ 21 層/)).toBeInTheDocument();
    click('回復 29 點生命（40 → 69）');
    expect(rest).toHaveBeenCalledTimes(1);
  });

  test('FLOW-12 生命接近上限時只回復到上限', () => {
    const s = base();
    renderWith({ ...s, gameState: GAME_STATE.REST, floor: 13, player: { ...s.player, currentHealth: 80 } }, { rest: vi.fn() });
    expect(screen.getByText('回復 4 點生命（80 → 84）')).toBeInTheDocument();
  });

  test('FLOW-13 擊敗首領顯示通關畫面，可以再玩一次', () => {
    const restartGame = vi.fn();
    const s = base();
    renderWith({
      ...s,
      gameState: GAME_STATE.CLEARED,
      floor: 21,
      gold: 300,
      reward: { gold: 80, cardChoices: [] },
      enemies: [{ ...s.enemies[0], name: '熔爐之心', currentHealth: 0 }]
    }, { restartGame });
    expect(screen.getByText('通關！')).toBeInTheDocument();
    expect(screen.getByText(/你擊敗了 熔爐之心/)).toBeInTheDocument();
    click('再玩一次');
    expect(restartGame).toHaveBeenCalledTimes(1);
  });
});
