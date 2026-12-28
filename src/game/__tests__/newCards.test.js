import { ACTION_TYPES, GAME_STATE, gameReducer, initialState } from '../reducer';
import { cardsData } from '../../data/cards';
import { HAND_LIMIT, PRESSURE_CAP } from '../rules';

const act = (type, payload, targetId) => ({ type, payload, targetId });
const END_ROUND = [ACTION_TYPES.END_TURN, ACTION_TYPES.ENEMY_ACTION, ACTION_TYPES.START_PLAYER_TURN].map((type) => act(type));
const reduce = (state, ...actions) => actions.reduce(gameReducer, state);
const foe = (uid, patch = {}) => ({
  uid, id: 'cinder_grub', name: uid, difficulty: 'easy', maxHealth: 60, currentHealth: 60, block: 0, strength: 0,
  vulnerable: 0, weak: 0, burn: 0, step: 0, moveHistory: ['gnaw'], intent: { id: 'gnaw', name: '啃', damage: 10 }, ...patch
});
const card = (id, n = 1) => ({ ...cardsData.find((c) => c.id === id), instanceId: `${id}-${n}` });

/** 兩隻敵人、沒有遺物的戰鬥；player 與 hand 可以指定。 */
const fight = ({ character = 'hearthguard', player = {}, enemies = [foe('e1'), foe('e2')], ...rest } = {}) => {
  const map = reduce(initialState, act(ACTION_TYPES.SELECT_CHARACTER, character), act(ACTION_TYPES.START_GAME, { seed: 1 }));
  const state = gameReducer(map, act(ACTION_TYPES.ENTER_NODE, map.map.rows[0][0].id));
  return { ...state, player: { ...state.player, relics: [], pressure: 0, ...player }, enemies, hand: [], energy: 5, ...rest };
};
const play = (state, c, targetId) => gameReducer({ ...state, hand: [c, ...state.hand] }, act(ACTION_TYPES.PLAY_CARD, c, targetId));
const hp = (state) => state.enemies.map((e) => e.currentHealth);
const burn = (state) => state.enemies.map((e) => e.burn);

describe('目標選擇', () => {
  test('單體牌只打選定的那一隻；沒指定就打第一隻活著的', () => {
    const state = fight();
    expect(hp(play(state, card('ember_strike'), 'e2'))).toEqual([60, 53]);
    expect(hp(play(state, card('ember_strike')))).toEqual([53, 60]);
    const oneDown = fight({ enemies: [foe('e1', { currentHealth: 0 }), foe('e2')] });
    expect(hp(play(oneDown, card('ember_strike')))).toEqual([0, 53]);
  });

  test('目標不存在或已倒下時不出牌、不扣能量', () => {
    const c = card('ember_strike');
    const state = { ...fight({ enemies: [foe('e1', { currentHealth: 0 }), foe('e2')] }), hand: [c] };
    expect(gameReducer(state, act(ACTION_TYPES.PLAY_CARD, c, 'e1'))).toBe(state);
    expect(gameReducer(state, act(ACTION_TYPES.PLAY_CARD, c, 'e9'))).toBe(state);
  });

  test('全體牌打到每一隻活著的，倒下的不算；全部倒下才勝利', () => {
    const state = fight({ enemies: [foe('e1', { currentHealth: 3 }), foe('e2'), foe('e3', { currentHealth: 0 })] });
    const swept = play(state, card('sweeping_haft'));
    expect(hp(swept)).toEqual([0, 53, 0]);
    expect(swept.gameState).toBe(GAME_STATE.COMBAT);
    const done = play({ ...swept, enemies: swept.enemies.map((e) => ({ ...e, currentHealth: Math.min(e.currentHealth, 5) })) }, card('sweeping_haft', 2));
    expect(done.gameState).toBe(GAME_STATE.VICTORY);
  });

  test('每隻活著的敵人依序行動，倒下的不動', () => {
    const state = fight({ enemies: [foe('e1'), foe('e2', { currentHealth: 0 }), foe('e3', { intent: { id: 'gnaw', name: '啃', damage: 4 } })] });
    const after = reduce(state, act(ACTION_TYPES.END_TURN), act(ACTION_TYPES.ENEMY_ACTION));
    expect(after.player.currentHealth).toBe(state.player.currentHealth - 14);
    expect(after.fx.events.filter((e) => e.type === 'act').map((e) => e.src)).toEqual(['e1', 'e3']);
  });

  test('替同伴加熱度與格擋的招式作用在全部活著的敵人', () => {
    const state = fight({ enemies: [foe('e1', { intent: { id: 'stoke', name: '添火', allyStrength: 1 } }), foe('e2', { intent: { id: 'shroud', name: '光幕', allyBlock: 5 } })] });
    const after = reduce(state, act(ACTION_TYPES.END_TURN), act(ACTION_TYPES.ENEMY_ACTION));
    expect(after.enemies.map((e) => e.strength)).toEqual([1, 1]);
    expect(after.enemies.map((e) => e.block)).toEqual([5, 5]);
  });
});

describe('爐心騎士新卡：格擋轉傷害與消耗觸發', () => {
  test('破壘一擊：失去全部格擋，造成 6 加兩倍格擋', () => {
    const next = play(fight({ player: { block: 9 } }), card('rampart_breaker'), 'e1');
    expect(hp(next)).toEqual([60 - 24, 60]);
    expect(next.player.block).toBe(0);
  });

  test('淬鍊重擊：有 8 點以上格擋才加傷', () => {
    expect(hp(play(fight({ player: { block: 7 } }), card('tempered_blow'), 'e1'))[0]).toBe(47);
    expect(hp(play(fight({ player: { block: 8 } }), card('tempered_blow'), 'e1'))[0]).toBe(40);
  });

  test('燼稅消耗最左邊另一張牌，灰鍊甲給格擋、焚誓傷害全體', () => {
    const state = fight({ player: { powers: { ashen_mail: 4, pyre_oath: 5 } }, hand: [card('soot'), card('ward')] });
    const next = play(state, card('ember_tithe'));
    expect(next.exhaustPile.map((c) => c.id)).toEqual(['soot']);
    expect(next.hand.map((c) => c.id)).toEqual(['ward']);
    expect(next.player).toMatchObject({ block: 6 + 4, exhausted: 1 });
    expect(hp(next)).toEqual([55, 55]);
  });

  test('爐膛怒吼依本場消耗張數加傷；能力牌不算消耗', () => {
    const powered = play(fight({ player: { exhausted: 2 } }), card('ashen_mail'));
    expect(powered.player).toMatchObject({ exhausted: 2, powers: { ashen_mail: 4 } });
    expect(hp(play(powered, card('furnace_roar')))).toEqual([44, 44]);
  });

  test('棘壁：每次被攻擊反刺 4 點；不熄之牆保留最多 12 點格擋', () => {
    const state = fight({ enemies: [foe('e1')], player: { block: 30, powers: { spikes: 4, banked_wall: 12 } } });
    const next = reduce(state, ...END_ROUND);
    expect(hp(next)).toEqual([56]);
    expect(next.player.block).toBe(12);
  });

  test('最後一塊煤給 2 點能量後消耗；敲砧讓全體龜裂', () => {
    const coal = play(fight(), card('last_coal'));
    expect(coal.energy).toBe(7);
    expect(coal.exhaustPile).toHaveLength(1);
    expect(play(fight(), card('ring_the_anvil')).enemies.map((e) => e.vulnerable)).toEqual([1, 1]);
  });
});

describe('霧刃旅人新卡：灼燒堆疊與抽牌連鎖', () => {
  const ash = (extra = {}) => fight({ character: 'ashwalker', ...extra });

  test('分刃與燼幕給全體灼燒', () => {
    expect(burn(play(ash(), card('split_knives')))).toEqual([2, 2]);
    expect(play(ash(), card('cinder_veil')).player.block).toBe(4);
  });

  test('煽焰先加 2 層再翻倍；野火把一半灼燒擴散給其他敵人', () => {
    expect(burn(play(ash({ enemies: [foe('e1', { burn: 5 }), foe('e2')] }), card('fan_the_flames'), 'e1'))).toEqual([14, 0]);
    expect(burn(play(ash(), card('wildfire'), 'e2'))).toEqual([4, 8]);
  });

  test('閃燃造成灼燒 ×3 的傷害並清掉灼燒', () => {
    const next = play(ash({ enemies: [foe('e1', { burn: 6 }), foe('e2')] }), card('flashover'), 'e1');
    expect(hp(next)).toEqual([42, 60]);
    expect(burn(next)).toEqual([0, 0]);
  });

  test('燼舞依本回合出牌數連擊，最多 5 段', () => {
    expect(hp(play(ash({ player: { cardsThisTurn: 2 } }), card('ember_dance'), 'e1'))[0]).toBe(48);
    expect(hp(play(ash({ player: { cardsThisTurn: 9 } }), card('ember_dance'), 'e1'))[0]).toBe(40);
  });

  test('煙蹤：抽到攻擊牌就繼續抽，最多 3 張，抽到別種就停', () => {
    const strikes = [1, 2, 3, 4].map((n) => card('ember_strike', n));
    expect(play(ash({ drawPile: strikes, discardPile: [] }), card('smoke_trail')).hand).toHaveLength(3);
    expect(play(ash({ drawPile: [card('ward', 1), ...strikes], discardPile: [] }), card('smoke_trail')).hand).toHaveLength(1);
  });

  test('虛步要先出過 2 張才抽牌；銳律只有每回合第一張技能抽牌', () => {
    const pile = [1, 2, 3, 4, 5].map((n) => card('ward', n));
    expect(play(ash({ drawPile: pile }), card('phantom_step')).hand).toHaveLength(0);
    expect(play(ash({ drawPile: pile, player: { cardsThisTurn: 2 } }), card('phantom_step')).hand).toHaveLength(1);
    const keen = ash({ drawPile: pile, player: { powers: { keen_rhythm: 2 } } });
    const first = play(keen, card('ward', 8));
    expect(first.hand).toHaveLength(2);
    expect(play({ ...first, hand: [] }, card('ward', 9)).hand).toHaveLength(0);
  });

  test('悶燒斗篷在回合結束給全體灼燒；燒盡之禮消耗一張抽兩張', () => {
    const next = gameReducer(ash({ player: { powers: { smolder: 2 } } }), act(ACTION_TYPES.END_TURN));
    expect(burn(next)).toEqual([2, 2]);
    const pile = [1, 2, 3].map((n) => card('ward', n));
    const gift = play(ash({ hand: [card('soot')], drawPile: pile }), card('burnt_offering'));
    expect(gift.exhaustPile.map((c) => c.id)).toEqual(['soot']);
    expect(gift.hand).toHaveLength(2);
  });
});

describe('蒸汽匠師新卡：蒸汽壓循環', () => {
  const steam = (pressure, extra = {}) => fight({ character: 'steamwright', ...extra, player: { pressure, ...extra.player } });

  test('燙霧噴灑、承壓胸甲與熱線圈依蒸汽壓加強，不消耗蒸汽壓', () => {
    const spray = play(steam(5), card('scald_spray'));
    expect(hp(spray)).toEqual([52, 52]);
    expect(spray.player.pressure).toBe(5);
    expect(play(steam(5), card('pressure_plate')).player.block).toBe(9);
    expect(burn(play(steam(5), card('heated_coil'), 'e2'))).toEqual([0, 5]);
  });

  test('鉚釘風暴每 3 點蒸汽壓多打一次', () => {
    expect(hp(play(steam(7), card('rivet_storm'), 'e1'))[0]).toBe(60 - 18);
  });

  test('急排汽要有 3 點蒸汽壓才能打，換 2 點能量', () => {
    const c = card('blowdown');
    const low = { ...steam(2), hand: [c] };
    expect(gameReducer(low, act(ACTION_TYPES.PLAY_CARD, c))).toBe(low);
    expect(play(steam(4), c)).toMatchObject({ energy: 7, player: { pressure: 1 } });
  });

  test('沸壺爆洩壓打全體，洩壓孔給格擋', () => {
    const next = play(steam(4, { player: { powers: { relief_port: 6 } } }), card('kettle_burst'));
    expect(hp(next)).toEqual([44, 44]);
    expect(next.player).toMatchObject({ pressure: 0, block: 6 });
  });

  test('鍋爐頌每回合開始加壓；黃銅哨衛回合結束打血最少的，能直接打贏', () => {
    const turned = reduce(steam(0, { player: { powers: { boiler: 2 } } }), ...END_ROUND);
    expect(turned.player.pressure).toBe(2);
    const guard = steam(0, { player: { powers: { sentry: 7 } }, enemies: [foe('e1'), foe('e2', { currentHealth: 20 })] });
    expect(hp(gameReducer(guard, act(ACTION_TYPES.END_TURN)))).toEqual([60, 13]);
    const last = { ...guard, enemies: [foe('e1', { currentHealth: 5 })] };
    expect(gameReducer(last, act(ACTION_TYPES.END_TURN)).gameState).toBe(GAME_STATE.VICTORY);
  });

  test('蒸汽壓不超過上限；餵料口消耗一張換 3 點', () => {
    const next = play(steam(9, { hand: [card('ward')] }), card('scrap_feed'));
    expect(next.player.pressure).toBe(PRESSURE_CAP);
    expect(next.exhaustPile.map((c) => c.id)).toEqual(['ward']);
  });
});

describe('藥水、遺物與上限', () => {
  test('烈焰瓶打選定目標，用掉就消失；沒有的格子不動作', () => {
    const state = fight({ potions: ['fire_vial', 'iron_brew'] });
    const used = gameReducer(state, act(ACTION_TYPES.USE_POTION, 0, 'e2'));
    expect(hp(used)).toEqual([60, 42]);
    expect(used.potions).toEqual(['iron_brew']);
    expect(gameReducer(used, act(ACTION_TYPES.USE_POTION, 0)).player.block).toBe(14);
    expect(gameReducer(state, act(ACTION_TYPES.USE_POTION, 5))).toBe(state);
  });

  test('聚燼鏡片多 1 層灼燒；帶刺環扣反刺；手牌不超過上限', () => {
    expect(burn(play(fight({ player: { relics: ['ember_lens'] } }), card('kindle'), 'e1'))[0]).toBe(5);
    const ringed = reduce(fight({ player: { relics: ['spiked_ring'] } }), act(ACTION_TYPES.END_TURN), act(ACTION_TYPES.ENEMY_ACTION));
    expect(hp(ringed)).toEqual([57, 57]);
    const pile = Array.from({ length: 20 }, (_, n) => card('ward', n));
    const stuffed = fight({ hand: pile.slice(0, 9), drawPile: pile.slice(9), potions: ['mist_tonic'] });
    expect(gameReducer(stuffed, act(ACTION_TYPES.USE_POTION, 0)).hand).toHaveLength(HAND_LIMIT);
  });

  test('一回合的額外抽牌合計最多 10 張', () => {
    const state = fight({ player: { extraDraws: 10 }, drawPile: [card('ward', 1)], hand: [card('soot')] });
    expect(play(state, card('burnt_offering')).hand).toHaveLength(0);
  });
});
