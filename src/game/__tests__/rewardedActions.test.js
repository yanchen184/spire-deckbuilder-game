import { ACTION_TYPES, GAME_STATE, REST_BONUS_HEAL_RATIO, gameReducer, initialState } from '../reducer';
import { cardsData } from '../../data/cards';

const act = (type, payload) => ({ type, payload });
const reduce = (state, ...actions) => actions.reduce(gameReducer, state);

const onMap = () => reduce(
  initialState,
  act(ACTION_TYPES.SELECT_CHARACTER, 'hearthguard'),
  act(ACTION_TYPES.START_GAME, { seed: 1 })
);

const start = () => {
  const state = onMap();
  return gameReducer(state, act(ACTION_TYPES.ENTER_NODE, state.map.rows[0][0].id));
};

const strike = { ...cardsData.find((c) => c.id === 'ember_strike'), instanceId: 'strike-x' };

const victory = () => {
  const state = start();
  const weak = { ...state, hand: [strike], energy: 3, enemies: [{ ...state.enemies[0], currentHealth: 1, block: 0 }] };
  return gameReducer(weak, act(ACTION_TYPES.PLAY_CARD, strike));
};

const gameOver = () => {
  const state = start();
  const dying = {
    ...state,
    player: { ...state.player, currentHealth: 1, block: 0 },
    enemies: [{ ...state.enemies[0], intent: { id: 'hit', name: '打', damage: 50 } }]
  };
  return reduce(dying, act(ACTION_TYPES.END_TURN), act(ACTION_TYPES.ENEMY_ACTION));
};

describe('額外選卡', () => {
  test('先選一張後才能開放，第二張只能從剩下的選項拿，且只能拿一次', () => {
    const won = victory();
    expect(won.gameState).toBe(GAME_STATE.VICTORY);
    expect(gameReducer(won, act(ACTION_TYPES.GRANT_BONUS_PICK))).toBe(won);

    const [first, second] = won.reward.cardChoices;
    const picked = gameReducer(won, act(ACTION_TYPES.CHOOSE_REWARD_CARD, first));
    const granted = gameReducer(picked, act(ACTION_TYPES.GRANT_BONUS_PICK));
    expect(granted.reward.bonusPick).toEqual({ pickedCardId: null });
    expect(gameReducer(granted, act(ACTION_TYPES.GRANT_BONUS_PICK))).toBe(granted);
    expect(gameReducer(granted, act(ACTION_TYPES.CHOOSE_BONUS_CARD, first))).toBe(granted);

    const bonus = gameReducer(granted, act(ACTION_TYPES.CHOOSE_BONUS_CARD, second));
    expect(bonus.deck).toHaveLength(picked.deck.length + 1);
    expect(bonus.deck.at(-1).id).toBe(second);
    const third = won.reward.cardChoices[2];
    expect(gameReducer(bonus, act(ACTION_TYPES.CHOOSE_BONUS_CARD, third))).toBe(bonus);
  });

  test('沒有開放時 CHOOSE_BONUS_CARD 無效', () => {
    const won = victory();
    const picked = gameReducer(won, act(ACTION_TYPES.CHOOSE_REWARD_CARD, won.reward.cardChoices[0]));
    expect(gameReducer(picked, act(ACTION_TYPES.CHOOSE_BONUS_CARD, won.reward.cardChoices[1]))).toBe(picked);
  });
});

describe('營火加倍治療', () => {
  test('回復最大生命 70%（不超過上限），只在歇腳處有效', () => {
    const won = victory();
    const camp = { ...won, gameState: GAME_STATE.REST, player: { ...won.player, currentHealth: 20 } };
    const rested = gameReducer(camp, act(ACTION_TYPES.REST_BONUS));
    expect(rested).toMatchObject({ gameState: GAME_STATE.MAP });
    expect(rested.player.currentHealth).toBe(20 + Math.floor(won.player.maxHealth * REST_BONUS_HEAL_RATIO));
    expect(gameReducer(won, act(ACTION_TYPES.REST_BONUS))).toBe(won);
  });
});

describe('復活', () => {
  test('倒下後復活：一半生命、回到玩家回合、手牌重抽；每局只能一次', () => {
    const lost = gameOver();
    expect(lost.gameState).toBe(GAME_STATE.GAME_OVER);
    const back = gameReducer(lost, act(ACTION_TYPES.REVIVE));
    expect(back).toMatchObject({ gameState: GAME_STATE.COMBAT, isPlayerTurn: true, revived: true });
    expect(back.player.currentHealth).toBe(Math.ceil(back.player.maxHealth / 2));
    expect(back.hand.length).toBeGreaterThan(0);
    expect(back.energy).toBe(back.maxEnergy);

    const again = reduce(
      { ...back, player: { ...back.player, currentHealth: 1, block: 0 }, enemies: [{ ...back.enemies[0], intent: { id: 'hit', name: '打', damage: 50 } }] },
      act(ACTION_TYPES.END_TURN),
      act(ACTION_TYPES.ENEMY_ACTION)
    );
    expect(again.gameState).toBe(GAME_STATE.GAME_OVER);
    expect(gameReducer(again, act(ACTION_TYPES.REVIVE))).toBe(again);
  });

  test('新的一局重置復活次數；不在失敗畫面時無效', () => {
    const fresh = start();
    expect(fresh.revived).toBe(false);
    expect(gameReducer(fresh, act(ACTION_TYPES.REVIVE))).toBe(fresh);
  });
});
