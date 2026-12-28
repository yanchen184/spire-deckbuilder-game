import React from 'react';
import { tr } from '../../i18n';

/** 沒有牌可出時加上 is-ready 提示可以結束回合。 */
const EndTurnButton = ({ onClick, disabled, ready }) => (
  <button type="button" className={`end-turn-button${ready ? ' is-ready' : ''}`} onClick={onClick} disabled={disabled}>
    {tr('結束回合', 'End Turn')}
  </button>
);

export default EndTurnButton;
