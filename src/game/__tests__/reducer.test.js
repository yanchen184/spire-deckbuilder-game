import { ACTION_TYPES, FLOOR_PLAN, GAME_STATE, REST_HEAL_RATIO, gameReducer, initialState } from '../reducer';
import { cardRewardPool, GOLD_RANGE } from '../rewards';
import { cardsData } from '../../data/cards';
import { BELLOWS_DOUSE_DAMAGE, FURNACE_MELTDOWN_BLOCK, SHELL_MITE_HARD_SHELL } from '../enemyMoves';

const reduce = (state, ...actions) => actions.reduce(gameReducer, state);
const act = (type, payload) => ({ type, payload });
const END_ROUND = [act(ACTION_TYPES.END_TURN), act(ACTION_TYPES.ENEMY_ACTION), act(ACTION_TYPES.START_PLAYER_TURN)];

const start = (character = 'hearthguard', seed = 1) => reduce(
  initialState,
  act(ACTION_TYPES.SELECT_CHARACTER, character),
  act(ACTION_TYPES.START_GAME, { seed })
);

/** 沒有被動的對手，讓數值測試不受硬殼、熔毀、鼓風影響。 */
const PLAIN_ENEMY = {
  id: 'cinder_grub', name: '燼蛆', difficulty: 'easy', maxHealth: 40, currentHealth: 40, block: 0,
  strength: 0, vulnerable: 0, weak: 0, burn: 0, step: 0, moveHistory: ['gnaw'],
  intent: { id: 'gnaw', name: '啃咬', damage: 10 }
};

/** relic: false 拿掉起始遺物，讓卡牌數值不受遺物加成影響。 */
const combat = (character = 'hearthguard', enemy = {}, { relic = true, seed = 1 } = {}) => {
  const state = start(character, seed);
  const player = relic ? state.player : { ...state.player, relic: null, pressure: 0 };
  return { ...state, player, currentEnemy: { ...PLAIN_ENEMY, ...enemy } };
};

const card = (id, n = 1) => ({ ...cardsData.find((c) => c.id === id), instanceId: `${id}-${n}` });
const playOnly = (state, c) => gameReducer({ ...state, hand: [c], energy: 3 }, act(ACTION_TYPES.PLAY_CARD, c));
const enemyTurn = (state, intent) => reduce(
  { ...state, currentEnemy: { ...state.currentEnemy, intent } },
  act(ACTION_TYPES.END_TURN), act(ACTION_TYPES.ENEMY_ACTION)
);

describe('在戰鬥以外收到戰鬥 action 時維持原狀態', () => {
  test.each([
    ACTION_TYPES.END_TURN,
    ACTION_TYPES.ENEMY_ACTION,
    ACTION_TYPES.START_PLAYER_TURN,
    ACTION_TYPES.PLAY_CARD,
    ACTION_TYPES.REST,
    ACTION_TYPES.CONTINUE_ADVENTURE
  ])('%s 在初始狀態不拋錯', (type) => {
    expect(gameReducer(initialState, { type, payload: undefined })).toBe(initialState);
  });

  test('START_GAME 未選角色時不開始', () => {
    expect(gameReducer(initialState, act(ACTION_TYPES.START_GAME))).toBe(initialState);
  });
});

describe('種子', () => {
  test('同一個種子、同一串動作得到完全相同的狀態', () => {
    const play = () => reduce(start('steamwright', 99), ...END_ROUND, ...END_ROUND);
    expect(play()).toEqual(play());
  });

  test('不同種子會產生不同的開局', () => {
    const openings = new Set([1, 2, 3, 4, 5, 6, 7, 8].map((seed) => {
      const s = start('hearthguard', seed);
      return `${s.currentEnemy.id}:${s.currentEnemy.maxHealth}:${s.hand.map((c) => c.id).join()}`;
    }));
    expect(openings.size).toBeGreaterThan(1);
  });

  test.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])('種子 %i 第一層是熱度 0 的普通敵人，生命值在 22–48 之間', (seed) => {
    const { currentEnemy } = start('hearthguard', seed);
    expect(currentEnemy).toMatchObject({ difficulty: 'easy', strength: 0, burn: 0 });
    expect(currentEnemy.currentHealth).toBe(currentEnemy.maxHealth);
    expect(currentEnemy.maxHealth).toBeGreaterThanOrEqual(22);
    expect(currentEnemy.maxHealth).toBeLessThanOrEqual(48);
  });
});

describe('回合流程', () => {
  test('ENEMY_ACTION 後仍是敵人回合；START_PLAYER_TURN 才補能量、抽 5 張、進下一回合', () => {
    const state = combat();
    const afterEnemy = reduce({ ...state, energy: 0 }, act(ACTION_TYPES.END_TURN), act(ACTION_TYPES.ENEMY_ACTION));
    expect(afterEnemy.isPlayerTurn).toBe(false);
    expect(afterEnemy.hand).toHaveLength(0);
    expect(afterEnemy.turn).toBe(1);

    const next = gameReducer(afterEnemy, act(ACTION_TYPES.START_PLAYER_TURN));
    expect(next).toMatchObject({ isPlayerTurn: true, energy: 3, turn: 2 });
    expect(next.hand).toHaveLength(5);
  });

  test('未用完的能量最多保留 1 點到下回合', () => {
    const next = reduce({ ...combat(), energy: 3 }, ...END_ROUND);
    expect(next.energy).toBe(4);
    expect(next.bankedEnergy).toBe(0);
    expect(reduce(next, ...END_ROUND).energy).toBe(4);
    expect(reduce({ ...next, energy: 0 }, ...END_ROUND).energy).toBe(3);
  });

  test('玩家回合中重複的 START_PLAYER_TURN 與 ENEMY_ACTION 被忽略', () => {
    const state = combat();
    expect(gameReducer(state, act(ACTION_TYPES.START_PLAYER_TURN))).toBe(state);
    expect(gameReducer(state, act(ACTION_TYPES.ENEMY_ACTION))).toBe(state);
  });

  test('敵人回合中 END_TURN 與 PLAY_CARD 被忽略', () => {
    const state = combat();
    const waiting = gameReducer(state, act(ACTION_TYPES.END_TURN));
    expect(gameReducer(waiting, act(ACTION_TYPES.END_TURN))).toBe(waiting);
    expect(gameReducer(waiting, act(ACTION_TYPES.PLAY_CARD, state.hand[0]))).toBe(waiting);
  });

  test('不在手牌裡的卡、能量不足的卡與煤灰不能打出', () => {
    const state = { ...combat(), hand: [card('anvil_drop'), card('soot')] };
    expect(gameReducer(state, act(ACTION_TYPES.PLAY_CARD, { ...card('anvil_drop'), instanceId: 'x' }))).toBe(state);
    const broke = { ...state, energy: 1 };
    expect(gameReducer(broke, act(ACTION_TYPES.PLAY_CARD, card('anvil_drop')))).toBe(broke);
    expect(gameReducer(state, act(ACTION_TYPES.PLAY_CARD, card('soot')))).toBe(state);
  });

  test('擊殺敵人時進入勝利並記錄', () => {
    const won = playOnly(combat('hearthguard', { currentHealth: 5 }), card('ember_strike'));
    expect(won.gameState).toBe(GAME_STATE.VICTORY);
    expect(won.combatLog.map((e) => e.message)).toContain('戰鬥勝利！擊敗了 燼蛆');
  });

  test('玩家血量歸零後進入失敗，之後的 START_PLAYER_TURN 被忽略', () => {
    const state = combat();
    const dying = { ...state, player: { ...state.player, currentHealth: 1 } };
    const lost = enemyTurn(dying, { id: 'hit', name: '打', damage: 5 });
    expect(lost.gameState).toBe(GAME_STATE.GAME_OVER);
    expect(gameReducer(lost, act(ACTION_TYPES.START_PLAYER_TURN))).toBe(lost);
  });

  test('START_PLAYER_TURN 清除玩家格擋；ENEMY_ACTION 先清除敵人格擋再行動', () => {
    const state = combat('hearthguard', { block: 6 });
    const blocked = { ...state, player: { ...state.player, block: 9 } };
    const afterEnemy = enemyTurn(blocked, { id: 'guard', name: '防禦', block: 5 });
    expect(afterEnemy.currentEnemy.block).toBe(5);
    expect(afterEnemy.player.block).toBe(9);
    expect(gameReducer(afterEnemy, act(ACTION_TYPES.START_PLAYER_TURN)).player.block).toBe(0);
  });

  test('紀錄每筆都有唯一 id，最新的在最前面', () => {
    const state = reduce(combat(), ...END_ROUND, ...END_ROUND);
    const ids = state.combatLog.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual([...ids].sort((a, b) => b - a));
  });
});

describe('敵人意圖結算', () => {
  test('熱度增益累加，之後攻擊傷害隨之提高', () => {
    const buffed = enemyTurn(combat('hearthguard', { strength: 2 }), { id: 'buff', name: '增益', strength: 2 });
    expect(buffed.currentEnemy.strength).toBe(4);
    expect(buffed.combatLog.map((e) => e.message)).toContain('燼蛆 獲得 2 點熱度');

    const hit = reduce(buffed, act(ACTION_TYPES.START_PLAYER_TURN));
    const after = enemyTurn(hit, { id: 'hit', name: '打', damage: 8 });
    expect(after.player.currentHealth).toBe(buffed.player.currentHealth - 12);
  });

  test('多段攻擊每段分別被格擋吸收（5×4 對 12 格擋 → 扣 8）', () => {
    const state = combat();
    const guarded = { ...state, player: { ...state.player, block: 12 } };
    const after = enemyTurn(guarded, { id: 'rain', name: '燼雨', damage: 5, hits: 4 });
    expect(after.player.currentHealth).toBe(state.player.currentHealth - 8);
    expect(after.combatLog.map((e) => e.message)).toContain('燼蛆 使用燼雨，造成 5×4 點傷害（12 點被格擋）');
  });

  test('龜裂讓玩家多受 40% 傷害；敵人這回合施加的悶熄不會在同一回合結束時減少', () => {
    const cracked = combat();
    const hit = enemyTurn({ ...cracked, player: { ...cracked.player, vulnerable: 1 } }, { id: 'hit', name: '打', damage: 10 });
    expect(hit.player.currentHealth).toBe(cracked.player.currentHealth - 14);

    const gummed = enemyTurn(combat(), { id: 'gum', name: '焦油糊', weak: 1 });
    expect(gummed.player.weak).toBe(1);
    const next = enemyTurn(reduce(gummed, act(ACTION_TYPES.START_PLAYER_TURN)), { id: 'guard', name: '防禦', block: 1 });
    expect(next.player.weak).toBe(0);
  });

  test('吐煤灰把一張煤灰塞進棄牌堆；煤灰無法打出', () => {
    const spat = enemyTurn(combat(), { id: 'spit', name: '吐煤灰', damage: 6, soot: 1 });
    const soot = spat.discardPile.filter((c) => c.id === 'soot');
    expect(soot).toHaveLength(1);
    expect(soot[0]).toMatchObject({ unplayable: true });
    const ready = { ...reduce(spat, act(ACTION_TYPES.START_PLAYER_TURN)), hand: [soot[0]] };
    expect(gameReducer(ready, act(ACTION_TYPES.PLAY_CARD, soot[0]))).toBe(ready);
  });

  test('熔渣噴濺讓玩家失去 1 點熱度與沉著', () => {
    const after = enemyTurn(combat(), { id: 'spray', name: '熔渣噴濺', damage: 6, playerStrength: -1, playerDexterity: -1 });
    expect(after.player).toMatchObject({ strength: -1, dexterity: -1 });
  });
});

describe('敵人被動', () => {
  test('殼蟎血量第一次低於一半時硬化外殼，只觸發一次', () => {
    const state = combat('hearthguard', { id: 'shell_mite', name: '殼蟎', maxHealth: 26, currentHealth: 26, hardShell: true, pinchDamage: 6 }, { relic: false });
    const hit = playOnly(state, card('anvil_drop'));
    expect(hit.currentEnemy).toMatchObject({ currentHealth: 16, hardShell: true });
    const shelled = playOnly(hit, card('ember_strike'));
    expect(shelled.currentEnemy).toMatchObject({ currentHealth: 26 - 10 - 9, block: SHELL_MITE_HARD_SHELL, hardShell: false });
    const again = playOnly(shelled, card('ember_strike'));
    expect(again.currentEnemy).toMatchObject({ block: 0, currentHealth: 6, hardShell: false });
  });

  test('風箱監工每回合鼓風加 2 熱度；一回合內受到 15 點以上傷害就被澆熄', () => {
    const warden = { id: 'bellows_warden', name: '風箱監工', difficulty: 'elite', maxHealth: 80, currentHealth: 80, turnDamage: 0, strength: 0 };
    const stoked = enemyTurn(combat('hearthguard', warden), { id: 'blast', name: '風箱噴焰', damage: 12 });
    expect(stoked.currentEnemy).toMatchObject({ strength: 2, turnDamage: 0 });

    const ready = { ...reduce(stoked, act(ACTION_TYPES.START_PLAYER_TURN)), player: { ...reduce(stoked, act(ACTION_TYPES.START_PLAYER_TURN)).player, relic: null } };
    const once = playOnly(ready, card('smother_slam'));
    expect(once.currentEnemy).toMatchObject({ strength: 2, turnDamage: 13 });
    const doused = playOnly(once, card('ember_strike'));
    expect(doused.currentEnemy.turnDamage).toBeGreaterThanOrEqual(BELLOWS_DOUSE_DAMAGE);
    expect(doused.currentEnemy.strength).toBe(0);
  });

  test('爐心巨像血量降到一半時熔毀，獲得格擋並換成熔毀循環', () => {
    const heart = { id: 'furnace_heart', name: '爐心巨像', difficulty: 'boss', maxHealth: 170, currentHealth: 90, meltdown: false, step: 2 };
    const hit = playOnly(combat('hearthguard', heart, { relic: false }), card('anvil_drop'));
    expect(hit.currentEnemy).toMatchObject({ meltdown: true, step: 0, currentHealth: 80, block: FURNACE_MELTDOWN_BLOCK });
    expect(hit.currentEnemy.intent.id).toBe('meltdown_slam');
  });
});

describe('遺物', () => {
  test('鼓風爐心：每回合第一張攻擊牌多 5 點傷害', () => {
    const first = playOnly(combat('hearthguard'), card('ember_strike'));
    expect(first.currentEnemy.currentHealth).toBe(40 - 12);
    expect(playOnly(first, card('ember_strike', 2)).currentEnemy.currentHealth).toBe(28 - 7);
  });

  test('燼步節拍：本回合每打出第 3 張牌多抽 1 張', () => {
    const state = combat('ashwalker');
    const hand = [card('ash_dart', 1), card('ash_dart', 2), card('ash_dart', 3)];
    const play = (s, c) => gameReducer(s, act(ACTION_TYPES.PLAY_CARD, c));
    const two = reduce({ ...state, hand, energy: 3 }, act(ACTION_TYPES.PLAY_CARD, hand[0]), act(ACTION_TYPES.PLAY_CARD, hand[1]));
    expect(two.hand).toHaveLength(1);
    expect(play(two, hand[2]).hand).toHaveLength(1);
  });

  test('黃銅壓力錶：開戰就有 3 點蒸汽壓，回合結束化為 3 點格擋', () => {
    const state = start('steamwright');
    expect(state.player.pressure).toBe(3);
    expect(gameReducer(state, act(ACTION_TYPES.END_TURN)).player.block).toBe(3);
  });
});

describe('卡牌效果', () => {
  test.each([
    ['ember_strike', 'hearthguard', 7, {}],
    ['anvil_drop', 'hearthguard', 10, { vulnerable: 1 }],
    ['hammer_rhythm', 'hearthguard', 9, {}],
    ['smother_slam', 'hearthguard', 13, { weak: 1 }],
    ['ash_dart', 'ashwalker', 3, { burn: 2 }],
    ['cinder_prick', 'ashwalker', 5, { burn: 3 }],
    ['choking_jab', 'ashwalker', 6, { weak: 2 }],
    ['kindle', 'ashwalker', 0, { burn: 4 }],
    ['quick_ember', 'ashwalker', 5, {}],
    ['pressure_shot', 'steamwright', 8, {}],
    ['rivet_burst', 'steamwright', 6, {}]
  ])('%s（%s）造成 %i 點傷害並施加 %j', (id, character, damage, statuses) => {
    const next = playOnly(combat(character, {}, { relic: false }), card(id));
    expect(next.currentEnemy.currentHealth).toBe(40 - damage);
    expect(next.currentEnemy).toMatchObject(statuses);
  });

  test.each([
    ['ward', 'hearthguard', 6],
    ['anvil_drop', 'hearthguard', 3],
    ['guard_swing', 'hearthguard', 4],
    ['forge_wall', 'hearthguard', 14],
    ['smoke_veil', 'ashwalker', 6],
    ['ash_step', 'ashwalker', 5],
    ['brass_plating', 'steamwright', 7],
    ['stoke_boiler', 'steamwright', 3]
  ])('%s（%s）獲得 %i 點格擋', (id, character, block) => {
    expect(playOnly(combat(character, {}, { relic: false }), card(id)).player.block).toBe(block);
  });

  test('多段攻擊每段各自套用龜裂並被格擋吸收', () => {
    const next = playOnly(combat('hearthguard', { vulnerable: 1, block: 4 }, { relic: false }), card('hammer_rhythm'));
    expect(next.currentEnemy).toMatchObject({ block: 0, currentHealth: 40 - (4 * 3 - 4) });
  });

  test('連打：本回合已出 2 張牌後多 4 點傷害', () => {
    const state = combat('hearthguard', {}, { relic: false });
    expect(playOnly(state, card('follow_through')).currentEnemy.currentHealth).toBe(36);
    const warmed = { ...state, player: { ...state.player, cardsThisTurn: 2 } };
    expect(playOnly(warmed, card('follow_through')).currentEnemy.currentHealth).toBe(32);
  });

  test('壁壘衝鋒：先得 6 格擋，再造成等同目前格擋的傷害', () => {
    const state = combat('hearthguard', {}, { relic: false });
    const next = playOnly({ ...state, player: { ...state.player, block: 5 } }, card('bulwark_charge'));
    expect(next.player.block).toBe(11);
    expect(next.currentEnemy.currentHealth).toBe(29);
  });

  test('爐心鼓動給 3 點熱度、進消耗區不進棄牌堆，之後攻擊加上熱度', () => {
    const powered = playOnly(combat('hearthguard', {}, { relic: false }), card('stoke_core'));
    expect(powered.player.strength).toBe(3);
    expect(powered.discardPile).toHaveLength(0);
    expect(powered.exhaustPile.map((c) => c.id)).toEqual(['stoke_core']);
    expect(playOnly(powered, card('ember_strike')).currentEnemy.currentHealth).toBe(30);
  });

  test('沉著架勢給 2 點沉著，之後護衛多 2 點格擋', () => {
    const poised = playOnly(combat('ashwalker', {}, { relic: false }), card('poised_stance'));
    expect(poised.player.dexterity).toBe(2);
    expect(playOnly(poised, card('ward')).player.block).toBe(8);
  });

  test('灰步本回合 5 格擋，下回合開始再得 3 格擋', () => {
    const stepped = playOnly(combat('ashwalker', {}, { relic: false }), card('ash_step'));
    expect(stepped.player).toMatchObject({ block: 5, blockNextTurn: 3 });
    const next = reduce(stepped, ...END_ROUND);
    expect(next.player).toMatchObject({ block: 3, blockNextTurn: 0 });
  });

  test('灼燒在敵人回合開始時造成傷害（無視格擋），層數減半', () => {
    const burned = playOnly(combat('ashwalker', {}, { relic: false }), card('kindle'));
    const after = enemyTurn({ ...burned, currentEnemy: { ...burned.currentEnemy, block: 20 } }, { id: 'guard', name: '防禦', block: 5 });
    expect(after.currentEnemy).toMatchObject({ currentHealth: 40 - 4, burn: 2 });
  });

  test('灼燒擊殺敵人時直接勝利，敵人不行動', () => {
    const state = combat('ashwalker', { currentHealth: 2, burn: 3 });
    const won = enemyTurn(state, { id: 'hit', name: '打', damage: 50 });
    expect(won.gameState).toBe(GAME_STATE.VICTORY);
    expect(won.player.currentHealth).toBe(state.player.currentHealth);
  });

  test('蒸汽壓上限 10；洩壓衝擊依蒸汽壓 ×3 造成傷害並歸零；安全閥依蒸汽壓 ×2 造成傷害且保留蒸汽壓', () => {
    const state = combat('steamwright', {}, { relic: false });
    const full = playOnly({ ...state, player: { ...state.player, pressure: 8 } }, card('overpressure'));
    expect(full.player.pressure).toBe(10);
    expect(full.exhaustPile.map((c) => c.id)).toEqual(['overpressure']);

    const charged = { ...state, player: { ...state.player, pressure: 5 } };
    const vented = playOnly(charged, card('vent_blast'));
    expect(vented.currentEnemy.currentHealth).toBe(25);
    expect(vented.player.pressure).toBe(0);
    const valved = playOnly(charged, card('safety_valve'));
    expect(valved.currentEnemy.currentHealth).toBe(30);
    expect(valved.player.pressure).toBe(5);
  });
});

describe('獎勵、樓層與歇腳處', () => {
  const victory = (character = 'hearthguard', seed = 1) => playOnly(combat(character, { currentHealth: 1 }, { seed }), card('ember_strike'));

  test.each(['hearthguard', 'ashwalker', 'steamwright'])('%s 普通戰勝利得 12–18 金幣，3 張不重複的本角色非基本牌', (character) => {
    const won = victory(character);
    expect(won.gold).toBeGreaterThanOrEqual(GOLD_RANGE.easy[0]);
    expect(won.gold).toBeLessThanOrEqual(GOLD_RANGE.easy[1]);
    const pool = cardRewardPool(character);
    expect(won.reward.cardChoices).toHaveLength(Math.min(3, pool.length));
    expect(new Set(won.reward.cardChoices).size).toBe(won.reward.cardChoices.length);
    won.reward.cardChoices.forEach((id) => expect(pool).toContain(id));
  });

  test('只能選一次，不在選項內或不在勝利畫面時忽略', () => {
    const won = victory();
    const choose = (state, id) => gameReducer(state, act(ACTION_TYPES.CHOOSE_REWARD_CARD, id));
    const [first, second] = won.reward.cardChoices;
    expect(choose(won, 'ember_strike')).toBe(won);
    const picked = choose(won, first);
    expect(picked.deck).toHaveLength(won.deck.length + 1);
    expect(picked.reward.pickedCardId).toBe(first);
    expect(choose(picked, second)).toBe(picked);
    const fighting = combat();
    expect(choose(fighting, first)).toBe(fighting);
    expect(gameReducer(fighting, act(ACTION_TYPES.CONTINUE_ADVENTURE))).toBe(fighting);
  });

  test('繼續冒險：樓層 +1、保留生命值與金幣，重設格擋、熱度、狀態與蒸汽壓，牌組全部洗回抽牌堆', () => {
    const won = victory('hearthguard');
    const hurt = { ...won, player: { ...won.player, currentHealth: 40, block: 7, strength: 2, dexterity: 1, weak: 1, vulnerable: 1, blockNextTurn: 3, pressure: 4 } };
    const next = gameReducer(hurt, act(ACTION_TYPES.CONTINUE_ADVENTURE));
    expect(next).toMatchObject({ gameState: GAME_STATE.COMBAT, floor: 2, gold: won.gold, reward: null, turn: 1, energy: 3, isPlayerTurn: true });
    expect(next.player).toMatchObject({ currentHealth: 40, block: 0, strength: 0, dexterity: 0, weak: 0, vulnerable: 0, blockNextTurn: 0, pressure: 0 });
    expect(next.currentEnemy).toMatchObject({ difficulty: 'easy', burn: 0, strength: 0 });
    expect(next.hand.length + next.drawPile.length).toBe(won.deck.length);
    expect(next.discardPile).toHaveLength(0);
  });

  test('樓層表：第 4 層精英、第 5 與 9 層歇腳處、第 11 層首領', () => {
    expect(FLOOR_PLAN).toHaveLength(11);
    expect(FLOOR_PLAN[3]).toBe('elite');
    expect(FLOOR_PLAN[4]).toBe('rest');
    expect(FLOOR_PLAN[8]).toBe('rest');
    expect(FLOOR_PLAN[10]).toBe('boss');
    const atThree = { ...victory(), floor: 3 };
    expect(gameReducer(atThree, act(ACTION_TYPES.CONTINUE_ADVENTURE)).currentEnemy.difficulty).toBe('elite');
  });

  test('歇腳處回復最大生命 35%（不超過上限）並進入下一層；只在歇腳處畫面有效', () => {
    const won = { ...victory(), floor: 4 };
    const camp = gameReducer({ ...won, player: { ...won.player, currentHealth: 30 } }, act(ACTION_TYPES.CONTINUE_ADVENTURE));
    expect(camp).toMatchObject({ gameState: GAME_STATE.REST, floor: 5, currentEnemy: null });
    expect(gameReducer(camp, act(ACTION_TYPES.PLAY_CARD, card('ember_strike')))).toBe(camp);
    const rested = gameReducer(camp, act(ACTION_TYPES.REST));
    expect(rested).toMatchObject({ gameState: GAME_STATE.COMBAT, floor: 6 });
    expect(rested.player.currentHealth).toBe(30 + Math.floor(76 * REST_HEAL_RATIO));
    const full = gameReducer({ ...camp, player: { ...camp.player, currentHealth: 70 } }, act(ACTION_TYPES.REST));
    expect(full.player.currentHealth).toBe(76);
  });

  test('第 10 層之後是首領；擊敗首領進入通關，沒有選卡，之後不能繼續', () => {
    const won = { ...victory(), floor: 10 };
    const boss = gameReducer(won, act(ACTION_TYPES.CONTINUE_ADVENTURE));
    expect(boss.floor).toBe(11);
    expect(boss.currentEnemy).toMatchObject({ id: 'furnace_heart', difficulty: 'boss' });
    const dying = { ...boss, currentEnemy: { ...boss.currentEnemy, currentHealth: 1, block: 0 } };
    const cleared = playOnly(dying, card('ember_strike'));
    expect(cleared.gameState).toBe(GAME_STATE.CLEARED);
    expect(cleared.reward.cardChoices).toEqual([]);
    expect(cleared.gold).toBeGreaterThanOrEqual(won.gold + GOLD_RANGE.boss[0]);
    expect(gameReducer(cleared, act(ACTION_TYPES.CONTINUE_ADVENTURE))).toBe(cleared);
  });

  test('開新局時樓層回到 1、金幣歸零', () => {
    const restarted = reduce(
      victory(),
      act(ACTION_TYPES.INIT_GAME),
      act(ACTION_TYPES.SELECT_CHARACTER, 'ashwalker'),
      act(ACTION_TYPES.START_GAME, { seed: 5 })
    );
    expect(restarted).toMatchObject({ floor: 1, gold: 0, reward: null, seed: 5 });
  });
});
