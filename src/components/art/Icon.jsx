import React from 'react';
import { artUrl } from './artUrl';

/** src/assets/art/icons 裡的小圖示；label 有值時當替代文字，沒有就視為裝飾。 */
const Icon = ({ id, label = '', className = '', kind = 'icons' }) => {
  const src = artUrl(kind, id);
  return src ? <img className={`icon ${className}`} src={src} alt={label} draggable="false" decoding="async" /> : null;
};

export default Icon;
