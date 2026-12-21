import { refreshNames } from '../refreshNames.js';
import { MOVES } from '../enemyMoves.js';
import { cardById } from '../../data/cards.js';

const oldCard = (id, name) => ({ id, name, description: '舊說明', damage: 6, instanceId: `c-${id}` });

describe('refreshNames', () => {
  test('目前的 id 只換文字，數值與 instanceId 不動', () => {
    const state = {
      player: { id: 'hearthguard', name: '舊角色', description: '舊', currentHealth: 55 },
      deck: [{ ...oldCard('ember_strike', '舊斬'), damage: 99 }],
      hand: [],
      currentEnemy: { id: 'cinder_grub', name: '舊敵人', currentHealth: 30, intent: { id: 'gnaw', name: '舊招式', damage: 10 } },
      combatLog: [{ id: 1, text: '舊紀錄' }]
    };
    const next = refreshNames(state);
    expect(next.player).toMatchObject({ name: '爐心騎士', currentHealth: 55 });
    expect(next.deck[0]).toMatchObject({ name: cardById('ember_strike').name, damage: 99, instanceId: 'c-ember_strike' });
    expect(next.currentEnemy).toMatchObject({ name: '燼石蛆', currentHealth: 30 });
    expect(next.currentEnemy.intent).toEqual({ id: 'gnaw', name: MOVES.cinder_grub.gnaw.name, damage: 10 });
    expect(next.combatLog).toBe(state.combatLog);
    expect(state.player.name).toBe('舊角色');
  });

  test('舊版存檔的卡牌、角色、敵人、獎勵換成新內容，生命值與比例保留', () => {
    const state = {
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
    expect(next.player).toMatchObject({ id: 'steamwright', maxHealth: 75, currentHealth: 40, relic: 'brass_gauge', pressure: 0 });
    expect(next.player).not.toHaveProperty('orbs');
    expect(next.deck[0]).toEqual({ ...cardById('ember_strike'), instanceId: 'c-strike' });
    expect(next.hand[0].id).toBe('ward');
    expect(next.discardPile[0].id).toBe('anvil_drop');
    expect(next.reward).toMatchObject({ cardChoices: ['follow_through', 'bulwark_charge'], pickedCardId: 'follow_through' });
    expect(next.currentEnemy).toMatchObject({ id: 'cinder_grub', strength: 3, vulnerable: 1, burn: 4 });
    expect(next.currentEnemy.currentHealth).toBe(Math.round(next.currentEnemy.maxHealth / 2));
    expect(MOVES.cinder_grub[next.currentEnemy.intent.id]).toBeDefined();
  });

  test('開局前的空狀態與未知 id 原樣保留', () => {
    const empty = { player: null, deck: [], hand: [], currentEnemy: null };
    expect(refreshNames(empty)).toEqual(empty);
    const unknown = { player: null, hand: [{ id: 'nope', name: 'X' }], currentEnemy: null };
    expect(refreshNames(unknown).hand[0].name).toBe('X');
  });
});
