import React from 'react';
import { tr } from '../../i18n';

const EnergyDisplay = ({ energy, maxEnergy }) => (
  <div className={`energy-display${energy === 0 ? ' is-empty' : ''}`} title={tr('能量：打出卡牌要付的費用，每回合補滿', 'Energy: pays for cards, refills every turn')}>
    <span className="energy-text">{energy} / {maxEnergy}</span>
    <span className="energy-label">{tr('能量', 'Energy')}</span>
  </div>
);

export default EnergyDisplay;
