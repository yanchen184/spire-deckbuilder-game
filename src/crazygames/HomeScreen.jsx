import React, { useState } from 'react';
import { charactersData } from '../data/characters';
import { tr } from '../i18n';
import { charDesc, charName } from '../i18n/text';
import { FLOOR_PLAN } from '../game/reducer';
import { ACHIEVEMENTS, HERO_UNLOCK_FLOOR, isHeroUnlocked } from './progress';
import Portrait from '../components/art/Portrait';

const pickText = ([zh, en]) => tr(zh, en);
const heroById = (id) => charactersData.find((c) => c.id === id);

const HeroPicker = ({ progress, heroId, onPick }) => (
  <div className="cg-heroes" role="radiogroup" aria-label={tr('角色', 'Hero')}>
    {charactersData.map((hero) => {
      const unlocked = isHeroUnlocked(progress, hero.id);
      return (
        <button
          type="button"
          key={hero.id}
          role="radio"
          aria-checked={heroId === hero.id}
          className={`cg-hero ${heroId === hero.id ? 'is-on' : ''}`}
          disabled={!unlocked}
          onClick={() => onPick(hero.id)}
          title={unlocked ? charDesc(hero) : undefined}
        >
          <span className={`cg-hero-badge ${unlocked ? '' : 'is-locked'}`} aria-hidden="true">
            <Portrait kind="heroes" id={hero.id} label={charName(hero)} color={hero.color} />
            {!unlocked && <span className="cg-hero-lock">🔒</span>}
          </span>
          <span className="cg-hero-name">{charName(hero)}</span>
          <span className="cg-hero-sub">
            {unlocked
              ? `${tr('生命', 'HP')} ${hero.maxHealth}`
              : tr(`抵達第 ${HERO_UNLOCK_FLOOR[hero.id]} 層解鎖`, `Reach floor ${HERO_UNLOCK_FLOOR[hero.id]}`)}
          </span>
        </button>
      );
    })}
  </div>
);

const DailyCard = ({ progress, date, hero, onPlay }) => {
  const today = progress.daily.bestDate === date ? progress.daily.bestFloor : 0;
  const streakAlive = progress.daily.lastDate === date;
  return (
    <section className="cg-panel cg-daily">
      <h2>{tr('每日挑戰', 'Daily Challenge')}</h2>
      <p>{tr(`今天 ${date}・所有人同一座長階`, `${date} · same stair for everyone today`)}</p>
      <p>
        {tr('角色：', 'Hero: ')}<strong>{charName(heroById(hero))}</strong>
        {' · '}{tr('今日最佳：', 'Best today: ')}<strong>{today ? tr(`第 ${today} 層`, `Floor ${today}`) : '—'}</strong>
        {' · '}{tr('連續：', 'Streak: ')}<strong>{progress.daily.streak}{streakAlive ? ' 🔥' : ''}</strong>
      </p>
      <button type="button" className="cg-secondary" onClick={onPlay}>
        {tr('挑戰今天的長階', 'Climb today’s stair')}
      </button>
    </section>
  );
};

const Achievements = ({ progress }) => (
  <section className="cg-panel cg-achievements">
    <h2>
      {tr('成就', 'Achievements')} {progress.achievements.length}/{ACHIEVEMENTS.length}
    </h2>
    <ul>
      {ACHIEVEMENTS.map((a) => {
        const done = progress.achievements.includes(a.id);
        return (
          <li key={a.id} className={done ? 'is-done' : ''} title={pickText(a.hint)}>
            <span aria-hidden="true">{done ? '★' : '☆'}</span> {pickText(a.label)}
            <small>{pickText(a.hint)}</small>
          </li>
        );
      })}
    </ul>
    <p className="cg-stats">
      {tr(
        `冒險 ${progress.runs} 局・登頂 ${progress.wins} 次・最高第 ${progress.bestFloor} 層`,
        `Runs ${progress.runs} · Clears ${progress.wins} · Best floor ${progress.bestFloor}/${FLOOR_PLAN.length}`,
      )}
    </p>
  </section>
);

/**
 * 主選單。最大的按鈕一點就進戰鬥：有中途存檔時是「繼續」，否則以上次的角色開新局。
 */
const HomeScreen = ({ progress, savedRun, date, dailyHeroId, onContinue, onPlay, onDaily }) => {
  const initialHero = isHeroUnlocked(progress, progress.lastHero) ? progress.lastHero : 'hearthguard';
  const [heroId, setHeroId] = useState(initialHero);
  const savedFloor = savedRun?.state.floor;

  return (
    <div className="cg-home">
      <header className="cg-home-head">
        <h1>{tr('燼光長階', 'Emberstair')}</h1>
        <p>{tr(`爬上 ${FLOOR_PLAN.length} 層長階，沿路收集卡牌，擊敗盡頭的守門者。`, `Climb ${FLOOR_PLAN.length} floors, build your deck, defeat the keeper at the top.`)}</p>
      </header>

      <div className="cg-home-grid">
        <section className="cg-panel cg-play">
          {savedRun ? (
            <>
              <button type="button" className="cg-primary" onClick={onContinue} autoFocus>
                {tr(`▶ 繼續（第 ${savedFloor} 層）`, `▶ Continue (Floor ${savedFloor})`)}
              </button>
              <button type="button" className="cg-secondary" onClick={() => onPlay(heroId)}>
                {tr('開新局（放棄存檔）', 'New run (drops the save)')}
              </button>
            </>
          ) : (
            <button type="button" className="cg-primary" onClick={() => onPlay(heroId)} autoFocus>
              {tr('▶ 開始冒險', '▶ Play')}
            </button>
          )}
          <HeroPicker progress={progress} heroId={heroId} onPick={setHeroId} />
        </section>

        <DailyCard progress={progress} date={date} hero={dailyHeroId} onPlay={onDaily} />
        <Achievements progress={progress} />
      </div>
    </div>
  );
};

export default HomeScreen;
