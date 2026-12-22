import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import App from '../App';
import { GameProvider } from '../contexts/GameContext';
import { ExtrasProvider } from '../contexts/ExtrasContext';
import { FLOOR_PLAN, GAME_STATE } from '../game/reducer';
import { tr } from '../i18n';
import { bridge } from './bridge';
import { CrazyContext } from './CrazyContext';
import { BonusPickOffer, RestBonusOffer, ReviveOffer } from './Offers';
import { CombatHelper } from './CombatHelper';
import DeckView from './DeckView';
import { isSavable, RUN_KEY } from './progress';

const EXTRAS = { victory: BonusPickOffer, rest: RestBonusOffer, gameOver: ReviveOffer, combat: CombatHelper };

const syncGameplay = (state) => {
  const b = bridge();
  if (b.adActive) return;
  if (state.gameState === GAME_STATE.COMBAT) b.gameplayStart();
  else b.gameplayStop();
};

const persistRun = (run, state) => {
  const { storage } = bridge();
  if (state.gameState === GAME_STATE.GAME_OVER || state.gameState === GAME_STATE.CLEARED) storage.removeItem(RUN_KEY);
  else if (isSavable(state)) storage.setItem(RUN_KEY, JSON.stringify({ mode: run.mode, date: run.date, state }));
};

const earnedHappyMoment = (prev, next) =>
  next.gameState === GAME_STATE.CLEARED ||
  (prev.gameState === GAME_STATE.COMBAT && next.gameState === GAME_STATE.VICTORY && FLOOR_PLAN[next.floor - 1] === 'elite');

/**
 * 一局冒險：run.initial 是開場狀態，run.baseline 是用來比對統計的前一個狀態。
 * 換樓層時在廣告允許的間隔內播 midgame；結束或倒下時移除中途存檔。
 */
const RunView = ({ run, adClock, tutorialDone, onFinishTutorial, onTransition, onExit, onRestart }) => {
  const prevRef = useRef(run.baseline);
  const stateRef = useRef(run.initial);
  const [adBusy, setAdBusy] = useState(false);

  const playAd = useCallback(async (type) => {
    const b = bridge();
    if (!b.available) return false;
    setAdBusy(true);
    b.gameplayStop();
    const ok = await b[type]();
    if (ok) adClock.markAdEnd();
    setAdBusy(false);
    syncGameplay(stateRef.current);
    return ok;
  }, [adClock]);

  const handleState = useCallback((state) => {
    const prev = prevRef.current;
    if (prev === state) return;
    prevRef.current = state;
    stateRef.current = state;
    onTransition(prev, state, run);
    persistRun(run, state);
    if (earnedHappyMoment(prev, state)) bridge().happytime();
    const newFloor = prev.floor > 0 && state.floor > prev.floor;
    if (newFloor && adClock.canMidgame()) playAd('midgame');
    else syncGameplay(state);
  }, [run, onTransition, adClock, playAd]);

  const handleRestart = useCallback(async () => {
    if (adClock.canMidgame()) await playAd('midgame');
    onRestart(run, stateRef.current.selectedCharacterId);
  }, [adClock, playAd, onRestart, run]);

  useEffect(() => {
    syncGameplay(stateRef.current);
    return () => bridge().gameplayStop();
  }, []);

  const crazy = useMemo(() => ({
    available: bridge().available,
    adBusy,
    canOfferRewarded: () => adClock.canOfferRewarded(),
    playRewarded: () => playAd('rewarded'),
    tutorialDone,
    finishTutorial: onFinishTutorial,
  }), [adBusy, adClock, playAd, tutorialDone, onFinishTutorial]);

  const toolbar = (
    <div className="cg-toolbar">
      <button type="button" className="cg-ghost" onClick={onExit} disabled={adBusy}>
        {tr('☰ 選單（自動存檔）', '☰ Menu (auto-saved)')}
      </button>
      <DeckView />
      {run.mode === 'daily' && <span className="cg-tag">{tr(`每日挑戰 ${run.date}`, `Daily challenge ${run.date}`)}</span>}
    </div>
  );

  return (
    <CrazyContext.Provider value={crazy}>
      <GameProvider initialRun={run.initial} onStateChange={handleState} onRestart={handleRestart}>
        <ExtrasProvider value={EXTRAS}>
          <App toolbar={toolbar} showSourceLink={false} />
        </ExtrasProvider>
      </GameProvider>
    </CrazyContext.Provider>
  );
};

export default RunView;
