import React from 'react';
import HealthBar from './HealthBar';
import { relicOf } from '../../game/relics';
import { PRESSURE_CAP } from '../../game/rules';
import { tr } from '../../i18n';
import { charName, relicDesc, relicName } from '../../i18n/text';
import Portrait from '../art/Portrait';
import './PlayerStats.css';

const PressureGauge = ({ pressure }) => (
  <div className="pressure-gauge" aria-label={`${tr('蒸汽壓', 'Steam Pressure')} ${pressure}/${PRESSURE_CAP}`}
    title={tr('回合結束時，每點蒸汽壓化為 1 點格擋', 'At end of turn, each Steam Pressure becomes 1 Block')}>
    <span className="pressure-label">{tr('蒸汽壓', 'Pressure')}</span>
    <div className="pressure-cells">
      {Array.from({ length: PRESSURE_CAP }, (_, index) => (
        <div key={index} className={`pressure-cell${index < pressure ? ' filled' : ''}`} />
      ))}
    </div>
    <span className="pressure-value">{pressure}</span>
  </div>
);

const STATUSES = [
  { key: 'strength', icon: '🔥', label: ['熱度', 'Heat'], unit: ['', ''] },
  { key: 'dexterity', icon: '🧘', label: ['沉著', 'Poise'], unit: ['', ''] },
  { key: 'blockNextTurn', icon: '⏳', label: ['下回合格擋', 'Next-turn Block'], unit: ['', ''] },
  { key: 'vulnerable', icon: '💔', label: ['龜裂', 'Cracked'], unit: [' 回合', ' turns'] },
  { key: 'weak', icon: '🌫️', label: ['悶熄', 'Smothered'], unit: [' 回合', ' turns'] }
];

const PlayerStats = ({ player }) => {
  if (!player) return null;
  const relic = relicOf(player);
  const showPressure = player.id === 'steamwright' || (player.pressure ?? 0) > 0;

  return (
    <div className="player-stats">
      <div className="player-info">
        <div className="player-avatar">
          <Portrait kind="heroes" id={player.id} label={charName(player)} color={player.color ?? '#7f8c8d'} className="avatar-placeholder" />
        </div>
        
        <div className="player-details">
          <h3 className="player-name">{charName(player)}</h3>
          <HealthBar 
            currentHealth={player.currentHealth} 
            maxHealth={player.maxHealth} 
            entity="player"
          />
        </div>
      </div>
      
      <div className="player-status-effects">
        {player.block > 0 && (
          <div className="status-effect block" title={`${tr('格擋', 'Block')} ${player.block}`}>
            <div className="effect-icon">🛡️</div>
            <span className="effect-value">{player.block}</span>
          </div>
        )}
        {STATUSES.filter(({ key }) => (player[key] ?? 0) !== 0).map(({ key, icon, label, unit }) => (
          <div key={key} className={`status-effect ${key}`} title={`${tr(...label)} ${player[key]}${tr(...unit)}`}>
            <div className="effect-icon">{icon}</div>
            <span className="effect-label">{tr(...label)}</span>
            <span className="effect-value">{player[key]}</span>
          </div>
        ))}
      </div>

      {relic && (
        <div className="player-relic" title={relicDesc(relic)}>
          <span className="relic-name">{relicName(relic)}</span>
          <span className="relic-description">{relicDesc(relic)}</span>
        </div>
      )}

      {showPressure && <PressureGauge pressure={player.pressure ?? 0} />}
    </div>
  );
};

export default PlayerStats;
