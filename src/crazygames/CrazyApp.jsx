import React, { useCallback, useEffect, useRef, useState } from 'react';
import { randomSeed } from '../game/rng';
import { charactersData } from '../data/characters';
import { tr } from '../i18n';
import { charName } from '../i18n/text';
import { bridge } from './bridge';
import { createAdClock } from './adPolicy';
import HomeScreen from './HomeScreen';
import RunView from './RunView';
import {
  HERO_ORDER,
  PROGRESS_KEY,
  RUN_KEY,
  applyTransition,
  awardAchievements,
  dailyDate,
  dailyHero,
  dailySeed,
  isHeroUnlocked,
  parseProgress,
  parseRun,
  startRunState,
} from './progress';

const TOAST_MS = 3500;

const loadProgress = () => parseProgress(bridge().storage.getItem(PROGRESS_KEY));
const loadSavedRun = () => parseRun(bridge().storage.getItem(RUN_KEY));
const saveProgress = (progress) => bridge().storage.setItem(PROGRESS_KEY, JSON.stringify(progress));

let runCounter = 0;
const newRun = (mode, date, initial, baseline) => ({ id: ++runCounter, mode, date, initial, baseline });

const unlockToasts = (before, after) =>
  HERO_ORDER.filter((id) => !isHeroUnlocked(before, id) && isHeroUnlocked(after, id)).map((id) => {
    const hero = charactersData.find((c) => c.id === id);
    return tr(`新角色解鎖：${charName(hero)}`, `New hero unlocked: ${charName(hero)}`);
  });

const achievementToasts = (unlocked) =>
  unlocked.map((a) => tr(`成就達成：${a.label[0]}`, `Achievement: ${a.label[1]}`));

/** CrazyGames 版外層：主選單、一局冒險、進度存檔與提示訊息。 */
const CrazyApp = () => {
  const [progress, setProgress] = useState(loadProgress);
  const progressRef = useRef(progress);
  const [savedRun, setSavedRun] = useState(loadSavedRun);
  const [run, setRun] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [adClock] = useState(() => createAdClock());
  const today = dailyDate();

  const commitProgress = useCallback((next) => {
    progressRef.current = next;
    setProgress(next);
    saveProgress(next);
  }, []);

  const pushToasts = useCallback((messages) => {
    if (messages.length === 0) return;
    const stamped = messages.map((text) => ({ id: `${Date.now()}-${Math.random()}`, text }));
    setToasts((list) => [...list, ...stamped]);
    stamped.forEach(({ id }) => setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), TOAST_MS));
  }, []);

  const onTransition = useCallback((prev, next, currentRun) => {
    const before = progressRef.current;
    const counted = applyTransition(before, prev, next, currentRun);
    const { progress: after, unlocked } = awardAchievements(counted);
    if (after === before) return;
    commitProgress(after);
    pushToasts([...unlockToasts(before, after), ...achievementToasts(unlocked)]);
  }, [commitProgress, pushToasts]);

  const startRun = useCallback((mode, heroId, seed, date = null) => {
    const initial = startRunState(heroId, seed);
    bridge().storage.removeItem(RUN_KEY);
    setSavedRun(null);
    setRun(newRun(mode, date, initial, { ...initial, seed: null }));
  }, []);

  const playNormal = useCallback((heroId) => startRun('normal', heroId, randomSeed()), [startRun]);
  const playDaily = useCallback(() => startRun('daily', dailyHero(today), dailySeed(today), today), [startRun, today]);

  const continueRun = useCallback(() => {
    if (!savedRun) return;
    setRun(newRun(savedRun.mode, savedRun.date, savedRun.state, savedRun.state));
  }, [savedRun]);

  const onRestart = useCallback((currentRun, heroId) => {
    if (currentRun.mode === 'daily') startRun('daily', dailyHero(currentRun.date), dailySeed(currentRun.date), currentRun.date);
    else startRun('normal', heroId ?? progressRef.current.lastHero, randomSeed());
  }, [startRun]);

  const onExit = useCallback(() => {
    setRun(null);
    setSavedRun(loadSavedRun());
  }, []);

  const finishTutorial = useCallback(() => {
    commitProgress({ ...progressRef.current, tutorialDone: true });
  }, [commitProgress]);

  useEffect(() => {
    document.title = tr('燼光長階', 'Emberstair');
  }, []);

  return (
    <div className="cg-root">
      {run ? (
        <RunView
          key={run.id}
          run={run}
          adClock={adClock}
          tutorialDone={progress.tutorialDone}
          onFinishTutorial={finishTutorial}
          onTransition={onTransition}
          onExit={onExit}
          onRestart={onRestart}
        />
      ) : (
        <HomeScreen
          progress={progress}
          savedRun={savedRun}
          date={today}
          dailyHeroId={dailyHero(today)}
          onContinue={continueRun}
          onPlay={playNormal}
          onDaily={playDaily}
        />
      )}
      <div className="cg-toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="cg-toast">{t.text}</div>
        ))}
      </div>
    </div>
  );
};

export default CrazyApp;
