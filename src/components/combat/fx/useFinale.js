import { useEffect, useState } from 'react';
import { GAME_STATE } from '../../../game/reducer';
import { motionEnabled } from './motion';

export const FINALE_MS = 700;

const OUTCOME = {
  [GAME_STATE.VICTORY]: 'win',
  [GAME_STATE.CLEARED]: 'win',
  [GAME_STATE.GAME_OVER]: 'lose',
};

/** 戰鬥結束時讓戰鬥畫面多留 FINALE_MS 播擊倒動畫，再切到結算畫面。 */
export default function useFinale(gameState) {
  const [track, setTrack] = useState({ state: gameState, finale: null });

  if (track.state !== gameState) {
    const outcome = OUTCOME[gameState];
    const play = track.state === GAME_STATE.COMBAT && outcome && motionEnabled();
    setTrack({ state: gameState, finale: play ? outcome : null });
  }

  useEffect(() => {
    if (!track.finale) return undefined;
    const t = setTimeout(() => setTrack((cur) => ({ ...cur, finale: null })), FINALE_MS);
    return () => clearTimeout(t);
  }, [track]);

  return track.finale;
}
