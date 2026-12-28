import React, { useCallback, useRef } from 'react';
import { useGameContext } from '../../contexts/GameContext';
import PlayerStats from '../combat/PlayerStats';
import EnemyStats from '../combat/EnemyStats';
import Hand from '../combat/Hand';
import CombatLog from '../combat/CombatLog';
import EndTurnButton from '../combat/EndTurnButton';
import EnergyDisplay from '../combat/EnergyDisplay';
import useCardPlay, { forecast } from '../combat/useCardPlay';
import useCombatKeys from '../combat/useCombatKeys';
import useCombatDirector from '../combat/fx/useCombatDirector';
import { flyCard } from '../combat/fx/motion';
import useHint from '../run/useHint';
import RunBar from '../run/RunBar';
import { potionById } from '../../data/potions';
import { cardName, potionName } from '../../i18n/text';
import { tr } from '../../i18n';
import { Extras } from '../../contexts/ExtrasContext';
import { artUrl } from '../art/artUrl';
import './CombatScreen.css';

const BACKDROP = artUrl('backdrops', 'stair');
const STAGE_STYLE = BACKDROP ? { '--stage-backdrop': `url("${BACKDROP}")` } : undefined;

/** 選了牌之後該做什麼的一句話；沒選牌時回傳 null。 */
const promptFor = ({ armed, potion, potions }) => {
  if (potion) return tr(`${potionById(potions[potion.index])?.name}：點一隻怪物`, `${potionName(potionById(potions[potion.index]))}: pick an enemy`);
  if (!armed) return null;
  if (armed.target === 'enemy') return tr(`${armed.name}：點怪物或拖到怪物身上`, `${cardName(armed)}: tap an enemy or drag onto it`);
  return tr(`${armed.name}：再點一次或拖到場上打出`, `${cardName(armed)}: tap again or drag to the stage`);
};

const Piles = ({ piles }) => (
  <div className="piles" aria-label={tr('牌堆', 'Piles')}>
    <span className="pile draw" title={tr('抽牌堆', 'Draw pile')}>{tr('抽牌', 'Draw')} {piles.draw}</span>
    <span className="pile discard" title={tr('棄牌堆', 'Discard pile')}>{tr('棄牌', 'Discard')} {piles.discard}</span>
    {piles.exhaust > 0 && <span className="pile exhaust" title={tr('消耗堆：這場戰鬥不會再抽到', 'Exhaust pile: gone for this combat')}>{tr('消耗', 'Exhaust')} {piles.exhaust}</span>}
  </div>
);

const Battle = ({ finale }) => {
  const { player, enemies, hand, energy, maxEnergy, isPlayerTurn, combatLog, piles, potions = [], fx, playCard, usePotion, endTurn } = useGameContext();
  const nodes = useRef({});
  const setNode = (id) => (el) => { nodes.current[id] = el; };
  const director = useCombatDirector(fx, nodes);
  const [hint, showHint] = useHint();

  const shown = (unit, id) => (director.vitals?.[id] ? { ...unit, ...director.vitals[id] } : unit);
  const shownPlayer = shown(player, 'player');
  const enemyTurn = !isPlayerTurn || director.enemyPhase;
  const locked = Boolean(finale) || enemyTurn;

  const onPlay = useCallback((card, uid, el) => {
    flyCard(el?.querySelector('.card') ?? el, nodes.current[uid ?? (card.target === 'all' ? 'enemies' : 'player')]);
    playCard(card, uid);
  }, [playCard]);

  const play = useCardPlay({ hand, energy, player, enemies, locked, onPlay, onUsePotion: usePotion, onInfo: showHint });

  const requestPotion = (index) => {
    if (locked) return;
    const alive = enemies.filter((enemy) => enemy.currentHealth > 0);
    if (potionById(potions[index])?.target === 'enemy' && alive.length > 1) play.aimPotion(index);
    else usePotion(index, alive[0]?.uid);
  };

  const finishTurn = useCallback(() => {
    if (locked) return;
    play.clear();
    endTurn();
  }, [locked, play, endTurn]);

  useCombatKeys({ hand, play: play.play, target: play.target, moveTarget: play.moveTarget, clear: play.clear, endTurn: finishTurn, enabled: !locked });

  const prompt = promptFor({ armed: play.armed, potion: play.potion, potions });
  const nothingToPlay = !hand.some((card) => !play.reasonFor(card));

  const dropOnStage = () => {
    if (play.armed && play.armed.target !== 'enemy' && play.selectedId) play.play(play.armed, play.target, document.querySelector('.card-container.is-selected'));
  };

  return (
    <div className={`combat-screen${finale ? ` finale finale-${finale}` : ''}${enemyTurn ? ' is-enemy-turn' : ''}`}>
      <RunBar showHealth={false} onUsePotion={locked ? null : requestPotion}>
        <span className="turn-value">{enemyTurn ? tr('敵人回合', 'Enemy turn') : tr('你的回合', 'Your turn')}</span>
        <CombatLog log={combatLog} />
      </RunBar>

      <div className={`battlefield${play.targeting ? ' is-targeting' : ''}${play.ready ? ' is-ready' : ''}`} style={STAGE_STYLE} onClick={dropOnStage}>
        <div className="stage-floor" ref={setNode('stage')}>
          <PlayerStats player={shownPlayer} nodeRef={setNode('player')} floats={director.floats} pose={director.pose} onInfo={showHint} />
          <div className={`enemies count-${enemies.length}`} ref={setNode('enemies')}>
            {enemies.map((enemy) => {
              const view = shown(enemy, enemy.uid);
              const targeted = play.isTarget(enemy.uid);
              return (
                <EnemyStats
                  key={enemy.uid}
                  enemy={view}
                  player={shownPlayer}
                  nodeRef={setNode(enemy.uid)}
                  floats={director.floats}
                  onInfo={showHint}
                  onPick={play.pickEnemy}
                  targeting={play.targeting}
                  targeted={targeted}
                  forecast={targeted ? forecast(play.armed, player, enemy) : null}
                  acting={director.acting?.uid === enemy.uid ? director.acting.move : null}
                  hideIntent={director.enemyPhase || Boolean(finale)}
                />
              );
            })}
          </div>
        </div>
        <p className={`stage-hint${hint ? ' is-info' : ''}`} role="status">{hint ?? prompt}</p>
      </div>

      <div className="combat-footer">
        <div className="footer-left">
          <EnergyDisplay energy={energy} maxEnergy={maxEnergy} />
          <Piles piles={piles} />
        </div>
        <div className="hand-container">
          <Hand cards={hand} player={player} selectedId={play.selectedId} sentId={play.sentId} drag={play.drag} onSelect={play.select} blockedReason={play.reasonFor} locked={locked} />
        </div>
        <div className="actions-container">
          <EndTurnButton onClick={finishTurn} disabled={locked} ready={!locked && nothingToPlay} />
        </div>
      </div>
      <Extras at="combat" />
    </div>
  );
};

const CombatScreen = ({ finale = null }) => {
  const { player, enemies } = useGameContext();
  if (!player || !enemies?.length) return <div className="loading">{tr('載入戰鬥中...', 'Loading combat...')}</div>;
  return <Battle finale={finale} />;
};

export default CombatScreen;
