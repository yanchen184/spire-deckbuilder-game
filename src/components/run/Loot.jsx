import React from 'react';
import Icon from '../art/Icon';

/** 得到的遺物或藥水：圖、名稱與效果。 */
const Loot = ({ kind, id, name, text }) => (
  <div className="loot">
    <Icon kind={kind} id={id} />
    <span><strong>{name}</strong><small>{text}</small></span>
  </div>
);

export default Loot;
