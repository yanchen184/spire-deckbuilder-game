# game-flow Specification

## Purpose

定義玩家從選角、戰鬥到勝敗結算的流程與操作方式，並列出會讓流程出錯或無法繼續的操作，供修正前後對照。

## Requirements

### Requirement: 選角與開始
系統 SHALL 在玩家選擇角色後才允許開始冒險。

#### Scenario: 尚未選角（FLOW-1）
- **WHEN** 玩家還沒選擇角色
- **THEN** 「開始冒險」不能按

### Requirement: 勝敗
系統 SHALL 在敵人血量歸零時顯示勝利，在玩家血量歸零時顯示失敗。

#### Scenario: 勝利（FLOW-2）
- **WHEN** 玩家把敵人的血量打到 0
- **THEN** 顯示勝利畫面與敵人名稱

#### Scenario: 失敗後重新開始（FLOW-3）
- **WHEN** 玩家血量歸零，等待 500ms 後按「重新開始」
- **THEN** 回到選角畫面，需要重新選擇角色

### Requirement: 點選出牌
系統 SHALL 讓第一次點擊選牌並顯示預估傷害，第二次點擊才打出；Esc 取消選牌。

#### Scenario: 點選（FLOW-4）
- **WHEN** 玩家點一張手牌一次
- **THEN** 只選取這張牌並在目標上顯示預估傷害
- **AND** 再點一次才打出，按 Esc 則取消

### Requirement: 換回合
系統 SHALL 只在玩家回合接受結束回合；敵人行動後維持敵人回合，直到新意圖、補滿能量與抽 5 張牌一次完成才回到玩家回合。重新開始、開新局與卸載時 SHALL 取消尚未執行的換回合計時器。

#### Scenario: 敵人行動後馬上再按結束回合（FLOW-5）
- **WHEN** 敵人行動完、玩家回合開始前，玩家按「結束回合」
- **THEN** 按鈕維持停用，下一個玩家回合剛好 5 張手牌

#### Scenario: 失敗後立刻重新開始（FLOW-6）
- **WHEN** 玩家失敗後馬上按「重新開始」，再選角開新局
- **THEN** 畫面維持選角畫面，沒有錯誤
- **AND** 新局是玩家回合、5 張手牌、角色滿血

### Requirement: 勝利獎勵
系統 SHALL 在每場勝利時依難度發放金幣（普通 24–32、精英 48–60、首領 85–100，`src/game/rewards.js` 的 `GOLD_RANGE`），列出 3 張本角色的牌讓玩家選 1 張或略過；精英與首領另給 1 件遺物，每場有 35% 機率掉 1 瓶藥水。繼續後 SHALL 回到地圖，保留生命值、金幣、牌組、遺物與藥水。

#### Scenario: 勝利獎勵（FLOW-9）
- **WHEN** 玩家擊敗普通敵人
- **THEN** 金幣增加，列出本角色的卡牌選項，選一張後牌組多一張

#### Scenario: 回到地圖（FLOW-10）
- **WHEN** 玩家按「繼續冒險」
- **THEN** 回到地圖，只有相連的節點能走，金幣與生命值不變

#### Scenario: 略過選卡（FLOW-11）
- **WHEN** 玩家不選卡直接按「繼續冒險」
- **THEN** 回到地圖，牌組張數不變

### Requirement: 分岔地圖
系統 SHALL 產生三段、每段 7 層、共 21 層的分岔地圖（`src/game/map.js`）：第 1 層戰鬥，第 2–5 層混合戰鬥、事件、商店（第 3、5 層）與精英（第 4 層），第 6 層歇腳處，第 7 層首領。每個起點 SHALL 走得到商店，路線不交叉。

#### Scenario: 只能走相連的節點（MAP-1）
- **WHEN** 玩家在地圖上點沒有相連的節點
- **THEN** 狀態不變

#### Scenario: 換段（MAP-2）
- **WHEN** 玩家擊敗第一或第二段的首領
- **THEN** 回復最大生命 40%，換成下一段的地圖

### Requirement: 商店
系統 SHALL 在商店擺出 5 張本角色的牌（普通 44–54、稀有 66–80、罕見 125–145，其中 1 張半價）、最多 3 件沒有的遺物（115–150）與 2 瓶藥水（34–46），另可付費刪 1 張牌，價格 50 起、整局每刪一張加 25（`src/game/shop.js`）。

#### Scenario: 購買（SHOP-1）
- **WHEN** 玩家金幣足夠並買下一張牌
- **THEN** 扣除標價、牌進牌組、該格顯示「已售出」且不能再買

#### Scenario: 金幣不夠（SHOP-2）
- **WHEN** 玩家買付不起的商品
- **THEN** 不扣款，店主說明原因

#### Scenario: 刪卡（SHOP-3）
- **WHEN** 玩家付費燒掉一張牌
- **THEN** 扣金幣並從牌組移除那一張，這家店不能再刪，下一家店價格加 25

### Requirement: 途中事件
系統 SHALL 在事件節點顯示一段文字與數個選項，照寫明的效果結算；付不起的選項停用，事件不會讓玩家倒下。

#### Scenario: 事件（EVENT-1）
- **WHEN** 玩家選一個選項
- **THEN** 顯示結果，之後可以回到地圖

### Requirement: 歇腳處與通關
系統 SHALL 在歇腳處讓玩家二選一：回復最大生命 35%（不超過上限），或最大生命加 6。擊敗第 21 層首領 SHALL 進入通關，之後不能繼續冒險。

#### Scenario: 休息（FLOW-12）
- **WHEN** 玩家在歇腳處休息
- **THEN** 回復 floor(最大生命 × 0.35) 點生命，不超過上限

#### Scenario: 鍛體（REST-1）
- **WHEN** 玩家在歇腳處選「鍛體」
- **THEN** 最大生命加 6，回到地圖

#### Scenario: 通關（FLOW-13）
- **WHEN** 玩家擊敗第 21 層首領
- **THEN** 進入通關畫面

### Requirement: 起始遺物
系統 SHALL 依角色給起始遺物：爐心騎士鼓風爐心（每回合第一張攻擊牌多 5 點傷害）、霧刃旅人燼步節拍（每回合每打出第 3 張牌抽 1 張）、蒸汽匠師黃銅壓力錶（每場戰鬥開始有 3 點蒸汽壓）。

#### Scenario: 鼓風爐心（FLOW-14）
- **WHEN** 爐心騎士一回合打出兩張攻擊牌
- **THEN** 只有第一張多 5 點傷害

### Requirement: 第一場敵人
系統 SHALL 只從 `ENCOUNTERS[1].opening` 挑選第一場戰鬥的敵人，並且只有一隻。

#### Scenario: 第一場敵人（FLOW-8）
- **WHEN** 玩家進入第 1 層
- **THEN** 敵人是燼石蛆、灰燼詠者或焦油團其中一隻

### Requirement: 手機版面
系統 SHALL 在 320px 以上的寬度顯示戰鬥畫面而不需要橫向捲動；480px 以下手牌改為每列 3 張的網格，不旋轉、不重疊，牌名與說明不被截斷。

#### Scenario: 手機戰鬥（FLOW-7）
- **WHEN** 玩家以 375px 寬度進入戰鬥
- **THEN** 頁面寬度等於視窗寬度，所有手牌與「結束回合」都在畫面內

#### Scenario: 手機手牌（LAYOUT-1）
- **WHEN** 三個角色各以 390×844 進入第一場戰鬥
- **THEN** 手牌兩兩不重疊，每張牌名與說明的內容高度與寬度不超過顯示框

### Requirement: 桌機手牌
系統 SHALL 在 769px 以上的寬度，手牌放得下就排成一排不重疊；放不下時分成前後兩排錯位，前排只蓋住後排卡名條以下，仍放不下就等比縮小。每張牌的費用、牌名與類型行都完整顯示。

#### Scenario: 多張手牌（LAYOUT-2）
- **WHEN** 手牌有 6 到 10 張
- **THEN** 每張牌的卡名條都沒有被其他牌蓋住，手牌不超出手牌區寬度，牌堆數字可見

### Requirement: 桌機矮螢幕
系統 SHALL 在寬度 769px 以上、高度 820px 以下的視窗，不需捲動就顯示所有手牌與「結束回合」。

#### Scenario: 1280×720 戰鬥（FLOW-15）
- **WHEN** 玩家以 1280×720 或 1366×768 視窗進入戰鬥
- **THEN** 頁面高度等於視窗高度，所有手牌與「結束回合」的底邊都在視窗內

## Evidence and limits

| 條件 | 證據 | 狀態 |
|---|---|---|
| FLOW-1～6、8～13 | `src/__tests__/game.test.jsx` | ✅ 通過 |
| MAP-1～2、地圖連通、路線不交叉、商店規則、事件 | `src/game/__tests__/journey.test.js` | ✅ 通過 |
| SHOP-1～3、EVENT-1、REST-1 | `src/__tests__/journey.test.jsx` | ✅ 通過 |
| FLOW-14、回合守門 | `src/game/__tests__/reducer.test.js` | ✅ 通過 |
| 每一步的不變量（生命、金幣、牌數） | `src/game/__tests__/invariants.test.js` | ✅ 通過 |
| 舊的 11 層存檔接上新地圖 | `src/game/__tests__/refreshNames.test.js` | ✅ 通過 |
| LAYOUT-1、FLOW-7、FLOW-15 | `npm run test:layout`（27 項，含 390×844、800×450、1440×900、1280×720、1366×768） | ✅ 通過 |
| LAYOUT-2 | `src/components/combat/__tests__/handLayout.test.js`、`crazygames/emberstair/test/screens.mjs` | ✅ 通過 |
| 整局打完 | `node scripts/simulate.mjs 20 strong --cards`：每角色 20 局，共 60 局沒有當掉，結果 `docs/images/shop-r3/bot-20-runs.txt` | ✅ 通過 |
| 正式站戰鬥與商店購買 | 2026-12-28 Chrome 1440、390、800×450，截圖在 `docs/images/shop-r3/` | ✅ 通過 |

限制：

- 本機模式重新整理頁面會失去進度；大廳帳號模式由服務端保存對局。
- 本版的大廳帳號模式由 `server/test` 驗證，部署後沒有用真帳號在正式站走一次。
