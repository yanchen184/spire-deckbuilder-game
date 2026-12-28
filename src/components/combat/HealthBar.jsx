import React from 'react';
import Icon from '../art/Icon';

const level = (ratio) => {
  if (ratio <= 0.25) return 'low';
  return ratio <= 0.5 ? 'medium' : 'high';
};

/** 血條；格擋大於 0 時左端掛盾牌數字。preview 是這次攻擊預計扣掉的生命。 */
const HealthBar = ({ currentHealth, maxHealth, entity, block = 0, preview = 0 }) => {
  const ratio = Math.max(0, Math.min(1, currentHealth / maxHealth));
  const loss = Math.min(currentHealth, preview) / maxHealth;
  return (
    <div className={`health-bar ${entity}${block > 0 ? ' has-block' : ''}`}>
      {block > 0 && (
        <span className="status-effect block">
          <Icon id="block" />
          <span className="effect-value">{block}</span>
        </span>
      )}
      <div className="health-bar-container">
        <div className={`health-bar-fill ${level(ratio)}`} style={{ transform: `scaleX(${ratio})` }} />
        {loss > 0 && <div className="health-bar-loss" style={{ left: `${(ratio - loss) * 100}%`, width: `${loss * 100}%` }} />}
        <span className="health-text">{currentHealth} / {maxHealth}</span>
      </div>
    </div>
  );
};

export default HealthBar;
