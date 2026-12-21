import React, { useState } from 'react';
import { artUrl } from './artUrl';
import './Portrait.css';

/**
 * 角色／敵人立繪；圖檔載入失敗時退回彩色首字。
 * @param {{ kind: 'heroes'|'enemies', id: string, label: string, color: string, className?: string }} props
 */
const Portrait = ({ kind, id, label, color, className = '' }) => {
  const src = artUrl(kind, id);
  const [failedSrc, setFailedSrc] = useState(null);
  const failed = !src || failedSrc === src;
  return (
    <div className={`portrait ${failed ? 'portrait-fallback' : ''} ${className}`} style={{ '--portrait-color': color }}>
      {failed ? (
        <span className="portrait-initial">{label.substring(0, 1)}</span>
      ) : (
        <img src={src} alt="" decoding="async" draggable="false" onError={() => setFailedSrc(src)} />
      )}
    </div>
  );
};

export default Portrait;
