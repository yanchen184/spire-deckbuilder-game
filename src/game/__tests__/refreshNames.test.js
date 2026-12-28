import { refreshNames } from '../refreshNames.js';
import { gameReducer, initialState } from '../reducer.js';
import { MOVES } from '../enemyMoves.js';
import { cardById } from '../../data/cards.js';

const oldCard = (id, name) => ({ id, name, description: '舊說明', damage: 6, instanceId: `c-${id}` });

describe('refreshNames', () => {
  test('目前的 id 只換文字，數值與 instanceId 不動', () => {
    const state = {
      player: { id: 'hearthguard', name: '舊角色', description: '舊', currentHealth: 55 },
      deck: [{ ...oldCard('ember_strike', '舊斬'), damage: 99 }],
      hand: [],
      enemies: [{ uid: 'e1', id: 'cinder_grub', name: '舊敵人', currentHealth: 30, intent: { id: 'gnaw', name: '舊招式', damage: 10 } }],
      combatLog: [{ id: 1, text: '舊紀錄' }]
    };
    const next = refreshNames(state);
    expect(next.player).toMatchObject({ name: '爐心騎士', currentHealth: 55 });
    expect(next.deck[0]).toMatchObject({ name: cardById('ember_strike').name, damage: 99, instanceId: 'c-ember_strike' });
    expect(next.enemies[0]).toMatchObject({ name: '燼石蛆', currentHealth: 30 });
    expect(next.enemies[0].intent).toEqual({ id: 'gnaw', name: MOVES.cinder_grub.gnaw.name, damage: 10 });
    expect(next.combatLog).toBe(state.combatLog);
    expect(state.player.name).toBe('舊角色');
  });

  test('舊版存檔的卡牌、角色、敵人、獎勵換成新內容，生命值與比例保留', () => {
    const state = {
      gameState: 'combat',
      floor: 10,
      seed: 3,
      rng: 3,
      selectedCharacterId: 'defect',
      player: { id: 'defect', name: '舊', maxHealth: 75, currentHealth: 40, relic: 'cracked_core', orbs: ['lightning'], orbSlots: 3, block: 0 },
      deck: [oldCard('strike', '打擊')],
      hand: [oldCard('defend', '防禦')],
      drawPile: [],
      discardPile: [oldCard('bash', '重擊')],
      exhaustPile: [],
      reward: { gold: 10, cardChoices: ['anger', 'bodyslam'], pickedCardId: 'anger' },
      currentEnemy: { id: 'jaw_worm', maxHealth: 40, currentHealth: 20, strength: 3, vulnerable: 1, weak: 0, poison: 4, intent: { id: 'chomp', damage: 11 } }
    };
    const next = refreshNames(state);
    expect(next.selectedCharacterId).toBe('steamwright');
    expect(next.player).toMatchObject({ id: 'steamwright', maxHealth: 75, currentHealth: 40, relics: ['brass_gauge'], pressure: 0 });
    expect(next.player).not.toHaveProperty('orbs');
    expect(next.deck[0]).toEqual({ ...cardById('ember_strike'), instanceId: 'c-strike' });
    expect(next.hand[0].id).toBe('ward');
    expect(next.discardPile[0].id).toBe('anvil_drop');
    expect(next.reward).toMatchObject({ cardChoices: ['follow_through', 'bulwark_charge'], pickedCardId: 'follow_through' });
    expect(next.enemies[0]).toMatchObject({ id: 'cinder_grub', strength: 3, vulnerable: 1, burn: 4 });
    expect(next.enemies[0].currentHealth).toBe(Math.round(next.enemies[0].maxHealth / 2));
    expect(MOVES.cinder_grub[next.enemies[0].intent.id]).toBeDefined();
  });

  test('開局前的空狀態與未知 id 原樣保留', () => {
    const empty = { player: null, deck: [], hand: [], currentEnemy: null };
    expect(refreshNames(empty)).toEqual(initialState);
    const unknown = { player: null, hand: [{ id: 'nope', name: 'X' }], currentEnemy: null };
    expect(refreshNames(unknown).hand[0].name).toBe('X');
  });

  test('線性 11 層的存檔接上長階地圖：打贏後回到地圖，走得到下一層；重複轉換結果相同', () => {
    const state = {
      gameState: 'combat', floor: 4, seed: 9, rng: 9, turn: 2, energy: 3, isPlayerTurn: true, gold: 20, combatLog: [], nextLogId: 5, nextCardId: 20,
      player: { id: 'hearthguard', maxHealth: 76, currentHealth: 40, relic: 'stoked_core', block: 0, strength: 0, dexterity: 0, vulnerable: 0, weak: 0, pressure: 0 },
      deck: [oldCard('ember_strike', '斬')], hand: [oldCard('ember_strike', '斬')], drawPile: [], discardPile: [], exhaustPile: [],
      currentEnemy: { id: 'slag_golem', difficulty: 'elite', maxHealth: 90, currentHealth: 3, block: 0, strength: 0, vulnerable: 0, weak: 0, burn: 0, intent: { id: 'fist', damage: 9 } }
    };
    const next = refreshNames(state);
    expect(refreshNames(next)).toEqual(next);
    expect(refreshNames(state)).toEqual(next);
    expect(next).toMatchObject({ floor: 4, encounter: 'elite', visited: [next.nodeId] });
    const won = gameReducer(next, { type: 'PLAY_CARD', payload: next.hand[0], targetId: 'e1' });
    expect(won.gameState).toBe('victory');
    const map = gameReducer(won, { type: 'CONTINUE_ADVENTURE' });
    expect(map.gameState).toBe('map');
    const entered = gameReducer(map, { type: 'ENTER_NODE', payload: map.map.rows[3].find((n) => n.id === map.nodeId).next[0] });
    expect(entered.floor).toBe(5);
  });
});
