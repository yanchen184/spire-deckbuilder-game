import { createContext, useContext } from 'react';

/**
 * RunView 提供給各插槽元件的平台功能：
 * adBusy、canOfferRewarded()、playRewarded() → Promise<boolean>、tutorialDone、finishTutorial()。
 */
export const CrazyContext = createContext(null);
export const useCrazy = () => useContext(CrazyContext);
