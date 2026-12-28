import React, { createContext, useCallback, useContext, useEffect, useReducer, useRef } from 'react';
import { ACTION_TYPES, GAME_STATE, gameReducer, initialState, pileCounts } from '../game/reducer';
import { randomSeed } from '../game/rng';

export const ENEMY_ACTION_DELAY = 600;
export const PLAYER_TURN_DELAY = 400;

export const GameContext = createContext();

/**
 * createSeed 決定每局的種子；測試可注入固定種子重現同一局。
 * initialRun 是先前存下的狀態（續玩用），onStateChange 在每次狀態改變後收到新狀態，
 * onRestart 有傳入時取代 restartGame 的預設行為（回到選角畫面）。
 */
export const GameProvider = ({ children, createSeed = randomSeed, initialRun = null, onStateChange = null, onRestart = null }) => {
  const [state, dispatch] = useReducer(gameReducer, initialRun ?? initialState);
  const timers = useRef([]);

  useEffect(() => {
    onStateChange?.(state);
  }, [state, onStateChange]);

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  const schedule = useCallback((callback, delay) => {
    const id = setTimeout(() => {
      timers.current = timers.current.filter((t) => t !== id);
      callback();
    }, delay);
    timers.current = [...timers.current, id];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const initGame = useCallback(() => {
    clearTimers();
    dispatch({ type: ACTION_TYPES.INIT_GAME });
  }, [clearTimers]);

  const selectCharacter = useCallback((characterId) => {
    dispatch({ type: ACTION_TYPES.SELECT_CHARACTER, payload: characterId });
  }, []);

  const startGame = useCallback(() => {
    clearTimers();
    dispatch({ type: ACTION_TYPES.START_GAME, payload: { seed: createSeed() } });
  }, [clearTimers, createSeed]);

  const enterNode = useCallback((nodeId) => {
    clearTimers();
    dispatch({ type: ACTION_TYPES.ENTER_NODE, payload: nodeId });
  }, [clearTimers]);

  /** targetId 是敵人的 uid，只有要選目標的牌需要。 */
  const playCard = useCallback((card, targetId) => {
    dispatch({ type: ACTION_TYPES.PLAY_CARD, payload: card, targetId });
  }, []);

  const usePotion = useCallback((index, targetId) => dispatch({ type: ACTION_TYPES.USE_POTION, payload: index, targetId }), []);
  const temper = useCallback(() => dispatch({ type: ACTION_TYPES.TEMPER }), []);
  const buyItem = useCallback((index) => dispatch({ type: ACTION_TYPES.BUY_ITEM, payload: index }), []);
  const removeCard = useCallback((instanceId) => dispatch({ type: ACTION_TYPES.REMOVE_CARD, payload: instanceId }), []);
  const chooseEvent = useCallback((choiceId) => dispatch({ type: ACTION_TYPES.EVENT_CHOICE, payload: choiceId }), []);

  const chooseRewardCard = useCallback((cardId) => {
    dispatch({ type: ACTION_TYPES.CHOOSE_REWARD_CARD, payload: cardId });
  }, []);

  const continueAdventure = useCallback(() => {
    clearTimers();
    dispatch({ type: ACTION_TYPES.CONTINUE_ADVENTURE });
  }, [clearTimers]);

  const rest = useCallback(() => {
    dispatch({ type: ACTION_TYPES.REST });
  }, []);

  /** 跳過選角畫面，直接用指定角色開新的一局；seed 省略時用 createSeed。 */
  const quickStart = useCallback((characterId, seed) => {
    clearTimers();
    dispatch({ type: ACTION_TYPES.INIT_GAME });
    dispatch({ type: ACTION_TYPES.SELECT_CHARACTER, payload: characterId });
    dispatch({ type: ACTION_TYPES.START_GAME, payload: { seed: Number.isInteger(seed) ? seed : createSeed() } });
  }, [clearTimers, createSeed]);

  const grantBonusPick = useCallback(() => dispatch({ type: ACTION_TYPES.GRANT_BONUS_PICK }), []);
  const chooseBonusCard = useCallback((cardId) => dispatch({ type: ACTION_TYPES.CHOOSE_BONUS_CARD, payload: cardId }), []);
  const restBonus = useCallback(() => dispatch({ type: ACTION_TYPES.REST_BONUS }), []);
  const revive = useCallback(() => {
    clearTimers();
    dispatch({ type: ACTION_TYPES.REVIVE });
  }, [clearTimers]);

  const endTurn = useCallback(() => {
    if (!state.isPlayerTurn || state.gameState !== GAME_STATE.COMBAT || timers.current.length > 0) return;
    dispatch({ type: ACTION_TYPES.END_TURN });
    schedule(() => {
      dispatch({ type: ACTION_TYPES.ENEMY_ACTION });
      schedule(() => dispatch({ type: ACTION_TYPES.START_PLAYER_TURN }), PLAYER_TURN_DELAY);
    }, ENEMY_ACTION_DELAY);
  }, [state.isPlayerTurn, state.gameState, schedule]);

  return (
    <GameContext.Provider
      value={{
        ...state,
        piles: pileCounts(state),
        initGame,
        selectCharacter,
        startGame,
        enterNode,
        playCard,
        usePotion,
        temper,
        buyItem,
        removeCard,
        chooseEvent,
        endTurn,
        chooseRewardCard,
        continueAdventure,
        rest,
        restartGame: onRestart ?? initGame,
        quickStart,
        grantBonusPick,
        chooseBonusCard,
        restBonus,
        revive,
        ACTION_TYPES,
        GAME_STATE
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export const useGameContext = () => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGameContext must be used within a GameProvider');
  }
  return context;
};
