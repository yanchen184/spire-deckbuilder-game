import { useEffect, useState } from 'react';
import { GAME_STATE } from '../../../game/reducer';
import { motionEnabled } from './motion';
import { fxDuration } from './timeline';

export const FINALE_MS = 700;
const LONGEST_FINALE_MS = 4000;

const OUTCOME = {
  [GAME_STATE.VICTORY]: 'win',
  [GAME_STATE.CLEARED]: 'win',
  [GAME_STATE.GAME_OVER]: 'lose',
};

/** 戰鬥結束時戰鬥畫面多留一段時間，播完最後一擊與擊倒動畫，再切到結算畫面。 */
export default function useFinale(gameState, fx) {
  const [track, setTrack] = useState({ state: gameState, finale: null });

  if (track.state !== gameState) {
    const outcome = OUTCOME[gameState];
    const play = track.state === GAME_STATE.COMBAT && outcome && motionEnabled();
    setTrack({ state: gameState, finale: play ? outcome : null, ms: Math.min(LONGEST_FINALE_MS, fxDuration(fx) + FINALE_MS) });
  }

  useEffect(() => {
    if (!track.finale) return undefined;
    const t = setTimeout(() => setTrack((cur) => ({ ...cur, finale: null })), track.ms);
    return () => clearTimeout(t);
  }, [track]);

  return track.finale;
}
