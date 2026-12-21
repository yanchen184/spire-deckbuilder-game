import React from 'react';
import './CombatLog.css';
import { tr } from '../../i18n';

const CombatLog = ({ log }) => {
  if (!log || log.length === 0) {
    return <div className="empty-log">{tr('戰鬥尚未開始', 'Combat has not started')}</div>;
  }

  return (
    <div className="combat-log">
      {log.map((entry) => (
        <div key={entry.id} className="log-entry">
          <div className="log-message">{entry.message}</div>
          {entry.turn > 0 && <div className="log-time">{tr(`第 ${entry.turn} 回合`, `Turn ${entry.turn}`)}</div>}
        </div>
      ))}
    </div>
  );
};

export default CombatLog;
