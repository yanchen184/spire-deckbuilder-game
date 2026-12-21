import React from 'react';
import HealthBar from './HealthBar';
import { ORBS } from '../../game/orbs';
import { relicOf } from '../../game/relics';
import { tr } from '../../i18n';
import { charName, orbName, relicDesc, relicName } from '../../i18n/text';
import './PlayerStats.css';

// 最右側是下一顆被引爆的雷珠（orbs[0]）。
const OrbSlots = ({ orbs, slots }) => {
  const empty = Array.from({ length: Math.max(slots - orbs.length, 0) }, () => null);
  const ordered = [...empty, ...[...orbs].reverse()];
  return (
    <div className="orb-slots" aria-label={`${tr('雷珠', 'Orbs')} ${orbs.length}/${slots}`}>
      {ordered.map((type, index) => (type ? (
        <div key={index} className={`orb ${type}`} title={tr(
          `${ORBS[type].name}珠：被動 ${ORBS[type].passive}、引爆 ${ORBS[type].evoke}`,
          `${orbName(type, ORBS[type])} orb: passive ${ORBS[type].passive}, evoke ${ORBS[type].evoke}`
        )}>
          {ORBS[type].icon}
        </div>
      ) : (
        <div key={index} className="orb empty" />
      )))}
    </div>
  );
};

const STATUSES = [
  { key: 'strength', icon: '💪', label: ['力量', 'Strength'], unit: ['', ''] },
  { key: 'dexterity', icon: '🤸', label: ['敏捷', 'Dexterity'], unit: ['', ''] },
  { key: 'blockNextTurn', icon: '⏳', label: ['下回合格擋', 'Next-turn Block'], unit: ['', ''] },
  { key: 'vulnerable', icon: '💔', label: ['易傷', 'Vulnerable'], unit: [' 回合', ' turns'] },
  { key: 'weak', icon: '🥀', label: ['虛弱', 'Weak'], unit: [' 回合', ' turns'] }
];

const PlayerStats = ({ player }) => {
  if (!player) return null;
  const relic = relicOf(player);

  return (
    <div className="player-stats">
      <div className="player-info">
        <div className="player-avatar">
          {/* 使用角色首字母作為頭像 */}
          <div 
            className="avatar-placeholder"
            style={{ 
              backgroundColor: 
                player.id === 'ironclad' ? '#e74c3c' :
                player.id === 'silent' ? '#2ecc71' : '#3498db'
            }}
          >
            {charName(player).substring(0, 1)}
          </div>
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

      {player.orbSlots > 0 && <OrbSlots orbs={player.orbs ?? []} slots={player.orbSlots} />}
    </div>
  );
};

export default PlayerStats;
