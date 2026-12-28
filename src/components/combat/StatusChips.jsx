import React, { useLayoutEffect, useRef } from 'react';
import Icon from '../art/Icon';
import { activeStatuses } from './statusInfo';
import { pop } from './fx/motion';

const Chip = ({ status, onInfo }) => {
  const ref = useRef(null);
  const { key, value, name, text } = status;
  useLayoutEffect(() => pop(ref.current), [value]);
  const summary = `${name}${value === null ? '' : ` ${value}`}：${text}`;
  return (
    <button
      ref={ref}
      type="button"
      className={`status-effect ${key}`}
      title={summary}
      aria-label={summary}
      onClick={(e) => { e.stopPropagation(); onInfo(summary); }}
    >
      <Icon id={key} />
      {value !== null && <span className="effect-value">{value}</span>}
    </button>
  );
};

/** 單位腳下的狀態圖示；點一下在畫面上顯示說明。 */
const StatusChips = ({ unit, onInfo }) => (
  <div className="status-chips">
    {activeStatuses(unit).map((status) => <Chip key={status.key} status={status} onInfo={onInfo} />)}
  </div>
);

export default StatusChips;
