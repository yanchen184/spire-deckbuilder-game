import { ACTION_TYPES, GAME_STATE, gameReducer, initialState } from '../../game/reducer';
import { reachableNodes } from '../../game/map';
import {
  applyTransition, awardAchievements, dailyHero, dailySeed, defaultProgress, isHeroUnlocked,
  isSavable, parseProgress, parseRun, startRunState,
} from '../progress';
import { createAdClock, MIDGAME_INTERVAL_MS, REWARDED_GAP_MS } from '../adPolicy';

/** 開局後踏上第一個節點，進入第一場戰鬥。 */
const firstFight = (hero, seed) => {
  const start = startRunState(hero, seed);
  return gameReducer(start, { type: ACTION_TYPES.ENTER_NODE, payload: reachableNodes(start.map, null)[0] });
};

describe('progress', () => {
  test('a new run counts once and remembers the hero', () => {
    const start = startRunState('ashwalker', 7);
    const p = applyTransition(defaultProgress(), initialState, start);
    expect(p.runs).toBe(1);
    expect(p.lastHero).toBe('ashwalker');
    expect(p.bestFloor).toBe(0);
    expect(applyTransition(p, start, firstFight('ashwalker', 7)).bestFloor).toBe(1);
    expect(p.cardsSeen.length).toBeGreaterThan(0);
    expect(applyTransition(p, start, start).runs).toBe(1);
  });

  test('winning a fight, dying and reviving update the stats', () => {
    const fight = firstFight('hearthguard', 3);
    const won = { ...fight, gameState: GAME_STATE.VICTORY };
    let p = applyTransition(defaultProgress(), fight, won);
    expect(p.enemiesDefeated).toBe(fight.enemies.length);
    expect(p.elitesDefeated).toBe(0);
    expect(applyTransition(p, fight, { ...won, encounter: 'elite' }).elitesDefeated).toBe(1);
    const dead = { ...fight, gameState: GAME_STATE.GAME_OVER };
    p = applyTransition(p, fight, dead);
    expect(p.deaths).toBe(1);
    const revived = gameReducer(dead, { type: ACTION_TYPES.REVIVE });
    p = applyTransition(p, dead, revived);
    expect(p.revives).toBe(1);
    const { progress, unlocked } = awardAchievements(p);
    expect(unlocked.map((a) => a.id)).toEqual(expect.arrayContaining(['first_blood', 'second_wind']));
    expect(awardAchievements(progress).unlocked).toEqual([]);
  });

  test('daily runs track the streak across consecutive days', () => {
    const start = startRunState('steamwright', dailySeed('2026-12-20'));
    const fight = firstFight('steamwright', dailySeed('2026-12-20'));
    let p = applyTransition(defaultProgress(), initialState, start, { mode: 'daily', date: '2026-12-20' });
    p = applyTransition(p, start, fight, { mode: 'daily', date: '2026-12-20' });
    expect(p.daily).toMatchObject({ streak: 1, played: 1, bestDate: '2026-12-20', bestFloor: 1 });
    p = applyTransition(p, initialState, { ...start, seed: 99 }, { mode: 'daily', date: '2026-12-21' });
    expect(p.daily.streak).toBe(2);
    p = applyTransition(p, initialState, { ...start, seed: 98 }, { mode: 'daily', date: '2026-12-23' });
    expect(p.daily.streak).toBe(1);
  });

  test('daily seed and hero are stable for a date', () => {
    expect(dailySeed('2026-12-22')).toBe(dailySeed('2026-12-22'));
    expect(dailySeed('2026-12-22')).not.toBe(dailySeed('2026-12-23'));
    expect(new Set(['2026-12-22', '2026-12-23', '2026-12-24'].map(dailyHero)).size).toBe(3);
  });

  test('heroes unlock by best floor', () => {
    expect(isHeroUnlocked(defaultProgress(), 'hearthguard')).toBe(true);
    expect(isHeroUnlocked(defaultProgress(), 'ashwalker')).toBe(false);
    expect(isHeroUnlocked({ ...defaultProgress(), bestFloor: 5 }, 'ashwalker')).toBe(true);
  });

  test('corrupt saves fall back to defaults', () => {
    expect(parseProgress('{oops')).toEqual(defaultProgress());
    expect(parseProgress(JSON.stringify({ runs: 4 })).runs).toBe(4);
    expect(parseRun('nope')).toBeNull();
    expect(isSavable(startRunState('hearthguard', 1))).toBe(true);
    const state = firstFight('hearthguard', 1);
    expect(parseRun(JSON.stringify({ mode: 'normal', state }))?.state.floor).toBe(1);
    expect(isSavable({ ...state, isPlayerTurn: false })).toBe(false);
  });
});

describe('ad clock', () => {
  test('midgame waits three minutes after any ad, rewarded waits one minute', () => {
    let t = 0;
    const clock = createAdClock(() => t);
    expect(clock.canMidgame()).toBe(true);
    clock.markAdEnd();
    t = REWARDED_GAP_MS - 1;
    expect(clock.canOfferRewarded()).toBe(false);
    t = REWARDED_GAP_MS;
    expect(clock.canOfferRewarded()).toBe(true);
    expect(clock.canMidgame()).toBe(false);
    t = MIDGAME_INTERVAL_MS;
    expect(clock.canMidgame()).toBe(true);
  });
});
