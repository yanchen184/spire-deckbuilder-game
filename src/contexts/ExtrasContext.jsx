import React, { createContext, useContext } from 'react';

/**
 * 平台加掛的畫面區塊。value 是 { [位置]: 元件 }，例如 { victory: RewardedPick }。
 * 正式站不提供 value，所以 <Extras at="..."> 不渲染任何東西。
 */
const ExtrasContext = createContext(null);

export const ExtrasProvider = ExtrasContext.Provider;

export const Extras = ({ at }) => {
  const Slot = useContext(ExtrasContext)?.[at];
  return Slot ? <Slot /> : null;
};
