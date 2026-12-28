import React from 'react';
import HealthBar from './HealthBar';
import Intent from './Intent';
import StatusChips from './StatusChips';
import FloatingNumbers from './fx/FloatingNumbers';
import Portrait from '../art/Portrait';
import { MOVES } from '../../game/enemyMoves';
import { tr } from '../../i18n';
import { enemyName, moveName } from '../../i18n/text';

const TAG = { elite: ['精英', 'ELITE'], boss: ['首領', 'BOSS'] };
const TINT = { easy: '#8a5a3c', elite: '#7a4f9a', boss: '#b8432f' };

const Forecast = ({ forecast }) => (
  <span className={`target-forecast${forecast.kills ? ' kills' : ''}`}>
    {forecast.kills ? tr('擊倒', 'KO') : `-${forecast.loss}`}
  </span>
);

/** 右側的一隻怪物。targeting 時整塊可以點；forecast 是選中的牌打上去的預估結果。 */
const EnemyStats = ({ enemy, player, nodeRef, floats, onInfo, onPick, targeting, targeted, forecast, acting, hideIntent }) => {
  const dead = enemy.currentHealth <= 0;
  const name = enemyName(enemy);
  const move = acting ? MOVES[enemy.id]?.[acting] : null;
  const classes = ['enemy-stats', `is-${enemy.difficulty}`, dead && 'is-dead', targeting && !dead && 'can-target', targeted && !dead && 'is-target'];
  return (
    <div
      className={classes.filter(Boolean).join(' ')}
      data-uid={enemy.uid}
      data-enemy={enemy.id}
      aria-hidden={dead || undefined}
      onClick={dead ? undefined : () => onPick(enemy.uid)}
    >
      <div className={`intent-slot${hideIntent || dead ? ' is-hidden' : ''}`}>
        <Intent enemy={enemy} player={player} />
      </div>
      {move && !dead && <span className="move-banner">{moveName(enemy, move)}</span>}
      <div className="unit-figure">
        <div className="unit-sprite" ref={nodeRef}>
          <Portrait kind="enemies" id={enemy.id} label={name} color={TINT[enemy.difficulty]} className="enemy-art" />
        </div>
        <FloatingNumbers floats={floats} unit={enemy.uid} />
        {targeted && !dead && forecast && <Forecast forecast={forecast} />}
      </div>
      <div className="unit-plate">
        <h3 className="enemy-name">
          {name}
          {TAG[enemy.difficulty] && <span className={`enemy-tag ${enemy.difficulty}`}>{tr(...TAG[enemy.difficulty])}</span>}
        </h3>
        <HealthBar currentHealth={enemy.currentHealth} maxHealth={enemy.maxHealth} block={enemy.block} entity="enemy" preview={targeted && forecast ? forecast.loss : 0} />
        <StatusChips unit={enemy} onInfo={onInfo} />
      </div>
    </div>
  );
};

export default EnemyStats;
