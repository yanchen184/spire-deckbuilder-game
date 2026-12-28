import React from 'react';
import HealthBar from './HealthBar';
import StatusChips from './StatusChips';
import FloatingNumbers from './fx/FloatingNumbers';
import { artUrl } from '../art/artUrl';
import { PRESSURE_CAP } from '../../game/rules';
import { tr } from '../../i18n';
import { charName } from '../../i18n/text';

const POSES = ['idle', 'attack', 'cast'];

const PressureGauge = ({ pressure, onInfo }) => {
  const text = tr('蒸汽壓：回合結束時每點化為 1 點格擋', 'Pressure: at end of turn, each point becomes 1 Block');
  return (
    <button type="button" className="pressure-gauge" title={text} aria-label={`${text} ${pressure}/${PRESSURE_CAP}`} onClick={() => onInfo(text)}>
      <span className="pressure-label">{tr('蒸汽壓', 'Pressure')}</span>
      <span className="pressure-cells">
        {Array.from({ length: PRESSURE_CAP }, (_, index) => <span key={index} className={`pressure-cell${index < pressure ? ' filled' : ''}`} />)}
      </span>
      <span className="pressure-value">{pressure}</span>
    </button>
  );
};

/** 左側的我方角色。三個姿勢的圖都先掛上，切換時不會閃。 */
const PlayerStats = ({ player, nodeRef, floats, pose, onInfo }) => {
  const showPressure = player.id === 'steamwright' || (player.pressure ?? 0) > 0;
  return (
    <div className={`player-stats${player.currentHealth <= 0 ? ' is-dead' : ''}`} style={{ '--hero-color': player.color }}>
      <div className="unit-figure">
        <div className="unit-sprite" ref={nodeRef}>
          {POSES.map((id) => (
            <img key={id} className={`hero-pose${id === pose ? ' is-on' : ''}`} src={artUrl('battle', `${player.id}-${id}`)} alt="" draggable="false" />
          ))}
        </div>
        <FloatingNumbers floats={floats} unit="player" />
      </div>
      <div className="unit-plate">
        <h3 className="player-name">{charName(player)}</h3>
        <HealthBar currentHealth={player.currentHealth} maxHealth={player.maxHealth} block={player.block} entity="player" />
        {showPressure && <PressureGauge pressure={player.pressure ?? 0} onInfo={onInfo} />}
        <StatusChips unit={player} onInfo={onInfo} />
      </div>
    </div>
  );
};

export default PlayerStats;
