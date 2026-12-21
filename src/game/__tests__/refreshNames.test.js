import { refreshNames } from '../refreshNames.js';
import { MOVES } from '../enemyMoves.js';

const oldCard = (id, name) => ({ id, name, description: '舊說明', damage: 6, instanceId: `c-${id}` });

describe('refreshNames', () => {
  test('依 id 換掉卡牌、角色、敵人與意圖的文字，數值與 instanceId 不動', () => {
    const state = {
      player: { id: 'ironclad', name: '舊角色', description: '舊', currentHealth: 55 },
      deck: [oldCard('strike', '打擊')],
      hand: [oldCard('defend', '防禦')],
      drawPile: [],
      discardPile: [oldCard('bash', '重擊')],
      exhaustPile: [],
      currentEnemy: { id: 'jaw_worm', name: '舊敵人', currentHealth: 30, intent: { id: 'chomp', name: '舊招式', damage: 11 } },
      combatLog: [{ id: 1, text: '舊紀錄' }]
    };
    const next = refreshNames(state);
    expect(next.player).toMatchObject({ name: '爐心騎士', currentHealth: 55 });
    expect(next.deck[0]).toMatchObject({ name: '斬擊', damage: 6, instanceId: 'c-strike' });
    expect(next.hand[0].name).toBe('架盾');
    expect(next.discardPile[0].name).toBe('震盪錘');
    expect(next.currentEnemy).toMatchObject({ name: '碎石蠕蟲', currentHealth: 30 });
    expect(next.currentEnemy.intent).toEqual({ id: 'chomp', name: MOVES.jaw_worm.chomp.name, damage: 11 });
    expect(next.combatLog).toBe(state.combatLog);
    expect(state.player.name).toBe('舊角色');
  });

  test('開局前的空狀態與未知 id 原樣保留', () => {
    const empty = { player: null, deck: [], hand: [], currentEnemy: null };
    expect(refreshNames(empty)).toEqual(empty);
    const unknown = { player: null, hand: [{ id: 'nope', name: 'X' }], currentEnemy: null };
    expect(refreshNames(unknown).hand[0].name).toBe('X');
  });
});
