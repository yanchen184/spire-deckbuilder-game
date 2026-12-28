import { playRun } from '../bots';
import { GAME_STATE, TOTAL_FLOORS } from '../reducer';
import { PRESSURE_CAP } from '../rules';

const CHARACTERS = ['hearthguard', 'ashwalker', 'steamwright'];

const ids = (cards) => cards.map((c) => c.instanceId);

/** L1 不變量：任何合法 action 之後都必須成立。違反時回傳描述，成立回傳 null。 */
const violation = (s, previous) => {
  const { player } = s;
  if (player.currentHealth < 0 || player.currentHealth > player.maxHealth) return `玩家生命 ${player.currentHealth}/${player.maxHealth}`;
  if (s.energy < 0) return `能量 ${s.energy}`;
  if (s.gold < 0 || (previous && s.gold < previous.gold && !['shop', 'event'].includes(s.gameState))) return `金幣 ${previous?.gold} → ${s.gold}`;
  if (s.floor < 0 || s.floor > TOTAL_FLOORS) return `樓層 ${s.floor}`;
  if ((player.pressure ?? 0) < 0 || (player.pressure ?? 0) > PRESSURE_CAP) return `蒸汽壓 ${player.pressure} 超出 0–${PRESSURE_CAP}`;
  // 熱度與沉著可為負：熔渣巨像的熔渣噴濺會降低玩家熱度與沉著。
  if (['block', 'vulnerable', 'weak'].some((k) => (player[k] ?? 0) < 0)) return '玩家格擋或減益層數為負';
  if (s.gameState !== GAME_STATE.COMBAT) return null;
  const broken = s.enemies.find((e) => e.currentHealth < 0 || e.currentHealth > e.maxHealth || e.block < 0);
  if (broken) return `敵人 ${broken.name} ${broken.currentHealth}/${broken.maxHealth} 格擋 ${broken.block}`;
  const inPiles = [...ids(s.hand), ...ids(s.drawPile), ...ids(s.discardPile), ...ids(s.exhaustPile)];
  if (new Set(inPiles).size !== inPiles.length) return '同一張牌同時在兩個牌堆';
  const missing = ids(s.deck).filter((id) => !inPiles.includes(id));
  if (missing.length > 0) return `牌組的牌不在任何牌堆：${missing.join(',')}`;
  if (s.hand.length > 10) return `手牌 ${s.hand.length} 張`;
  return null;
};

describe('L1 不變量：強弱兩種 bot 各角色 50 局，每個 action 後檢查', () => {
  test.each(CHARACTERS)('%s', (characterId) => {
    const found = [];
    ['strong', 'weak'].forEach((bot) => {
      for (let seed = 1; seed <= 50; seed += 1) {
        let previous = null;
        const result = playRun({
          seed,
          characterId,
          bot,
          onStep: (s) => {
            const v = violation(s, previous);
            if (v && found.length < 5) found.push(`${bot} seed ${seed}：${v}`);
            previous = s;
          }
        });
        expect([GAME_STATE.CLEARED, GAME_STATE.GAME_OVER]).toContain(result.finalState.gameState);
      }
    });
    expect(found).toEqual([]);
  });
});
