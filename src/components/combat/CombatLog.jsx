import React, { useState } from 'react';
import { tr } from '../../i18n';

/** 戰鬥紀錄：平常收起來，按鈕展開。 */
const CombatLog = ({ log }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="combat-log">
      <button type="button" className="bar-button log-button" aria-expanded={open} onClick={() => setOpen(!open)}>{tr('紀錄', 'Log')}</button>
      {open && (
        <ol className="log-panel">
          {log.map((entry) => (
            <li key={entry.id} className="log-entry">
              {entry.turn > 0 && <span className="log-time">{tr(`第 ${entry.turn} 回合`, `Turn ${entry.turn}`)}</span>}
              <span className="log-message">{entry.message}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
};

export default CombatLog;
