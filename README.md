# 燼光長階 Emberstair
[![Deploy to Cloudflare](https://github.com/yanchen184/spire-deckbuilder-game/actions/workflows/deploy.yml/badge.svg)](https://github.com/yanchen184/spire-deckbuilder-game/actions/workflows/deploy.yml)

原創的爬塔牌組構築卡牌遊戲：選一位旅人，在分岔的長階上挑路線，用卡牌打倒敵人、用金幣在商店強化牌組，擊敗三段長階的首領。

![桌機 1440 戰鬥畫面](docs/images/combat-desktop.png)

## 版本信息

當前版本：**v0.4.0**

### 更新日誌

- **v0.4.0**：21 層分岔地圖、商店、途中事件、藥水與 10 件遺物；33 張新卡；一次最多三隻敵人；拖曳出牌、打擊演出與音效
- **v0.3.0**：11 層爬塔（菁英、歇腳處、首領）、起始遺物、敵人被動與多段攻擊、bot 自我對戰平衡（強 bot 勝率 0.53–0.60）、戰鬥畫面桌機／手機重排、結算頁「回遊戲王大廳」；改名為燼光長階，角色、敵人、卡牌、遺物改為原創名稱與設定
- **v0.2.0**：添加卡牌雙擊功能，解決卡牌點擊反應問題
- **v0.1.0**：初始版本，基本遊戲功能

## 在線演示

🎮 [開始遊戲](https://spire.yanchen.app/)（預設用遊戲王大廳帳號；本機遊玩：https://spire.yanchen.app/#local）

## 畫面

出牌互動（正式站實錄，[mp4](docs/images/shop-r3/card-play.mp4)）：

![拖曳出牌與敵人回合](docs/images/shop-r3/card-play.gif)

| 商店 | 地圖 | 手機 |
|---|---|---|
| ![商店](docs/images/shop-r3/1440-shop-sold.png) | ![地圖](docs/images/shop-r3/1440-map.png) | ![手機戰鬥](docs/images/shop-r3/390-combat.png) |

## 影片

v0.3.0 的畫面，2026-12-21 用 Playwright 錄正式站：從遊戲王大廳登入 → 開出燼光長階 → 選角 → 打完第 1 層 → 挑獎勵卡 → 繼續前進到第 2 層，原速無剪接，帳號欄位已遮蓋。下方 GIF 為 8 fps 預覽，點圖開 mp4 原檔；兩支也在 [播放頁](https://html.yanchen.app/spire-videos/)。

| 桌機 1440×900（40 秒） | 手機 390×844（43 秒） |
|---|---|
| [![桌機示範](docs/videos/demo-1440.gif)](https://spire.yanchen.app/media/spire-demo-1440.mp4) | [![手機示範](docs/videos/demo-390.gif)](https://spire.yanchen.app/media/spire-demo-390.mp4) |

重錄：`SPIRE_ACCOUNTS=<帳號檔> SPIRE_ACCOUNT=a SPIRE_VIEW=1440x900 SPIRE_STOP_FLOOR=2 node scripts/video/record-run.mjs <錄影目錄>` 錄一段（帳號必須沒有進行中的一局），`node scripts/video/demo.mjs <錄影目錄> <輸出檔名> [GIF 寬度]` 剪出 mp4 與 GIF。整局版的宣傳片與驗收片：不設 `SPIRE_STOP_FLOOR` 錄完整局，再跑 `node scripts/video/edit.mjs <錄影目錄> <成片目錄>`。

## 遊戲介紹

| 角色 | 生命 | 起始遺物 | 玩法 |
|------|------|----------|------|
| 爐心騎士 | 84 | 鼓風爐心：每回合第一張攻擊牌多 5 點傷害 | 熱度、消耗觸發、格擋轉傷害 |
| 霧刃旅人 | 62 | 燼步節拍：每回合每打出第 3 張牌抽 1 張 | 灼燒堆疊與引爆、連鎖抽牌 |
| 蒸汽匠師 | 58 | 黃銅壓力錶：每場戰鬥開始有 3 點蒸汽壓 | 蒸汽壓化為格擋，或一次洩壓重擊 |

| 節點 | 內容 |
|------|------|
| 戰鬥／精英 | 給金幣與三選一卡牌；精英另給遺物 |
| 商店 | 5 張卡（1 張半價）、3 件遺物、2 瓶藥水；刪卡 50 金幣起，每次加 25 |
| 事件 | 選一個選項，得失都寫在按鈕上 |
| 歇腳處 | 回復 35% 生命，或最大生命加 6 |
| 首領 | 每段 7 層的最後一層，共三段 21 層 |

遊戲王大廳帳號登入（戰績記在服務端）；`#local` 為本機遊玩。

## 操作說明

| 動作 | 滑鼠／觸控 | 鍵盤 |
|------|------|------|
| 攻擊牌 | 拖到怪物身上，或點牌再點怪物 | 左右鍵換目標，數字鍵出牌 |
| 其他牌 | 往上拖出手牌區，或點兩次 | 數字鍵 |
| 取消選牌 | 放回手牌區 | Esc |
| 結束回合 | 「結束回合」按鈕 | E |

## 平衡數據

機器人每角色 300 局（`node scripts/simulate.mjs 300 strong --cards`）：

| 角色 | 通關率 | 一回合最多出牌 |
|------|------|------|
| 爐心騎士 | 52% | 8 |
| 霧刃旅人 | 65% | 15 |
| 蒸汽匠師 | 62% | 8 |

每張新卡的選用率：[20 局報表](docs/images/shop-r3/bot-20-runs.txt)。

## 技術棧

- React（Vite 建置、Vitest 測試）
- Cloudflare Workers（前端靜態檔＋服務端 API，同一支 Worker `spire`）
- Playwright（版面與大廳整合測試）

## 開發指南

1. 取得原始碼並安裝：
   ```
   git clone https://github.com/yanchen184/spire-deckbuilder-game.git
   cd spire-deckbuilder-game
   npm install
   ```
2. 本地運行：`npm start`
3. 測試：

   | 指令 | 內容 |
   |------|------|
   | `npm test` | 規則、reducer、畫面（Vitest） |
   | `npm run test:server` | 服務端 API 與對局 |
   | `npm run test:layout` | 390 到 1440 寬與 800×450 的戰鬥版面（Playwright，自動起 Vite） |
   | `npm run test:lobby` | 大廳帳號整合（需要本機 game-lobby repo） |

4. 部署到 Cloudflare（Worker `spire`，網域 spire.yanchen.app；需先 `npx wrangler login` 或設 `CLOUDFLARE_API_TOKEN`）：`npm run deploy`

push 到 `main` 時 GitHub Actions 會跑測試與建置；repo 有 `CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID` 兩個 secret 才會部署，沒有時只建置並留下警告。

## 項目結構

| 路徑 | 內容 |
|------|------|
| `src/components` | 畫面元件（`screens` 各畫面、`combat` 戰鬥、`run` 狀態列與牌組、`art` 圖像） |
| `src/contexts` | 本機與大廳模式的狀態提供者 |
| `src/data` | 角色、卡牌、敵人、藥水、事件資料 |
| `src/game` | 純 reducer、規則、地圖、商店、遺物、敵人招式、種子亂數、bot 與指標 |
| `src/lobby` | 大廳帳號登入與服務端 API 呼叫 |
| `server` | Cloudflare Worker 服務端（帳號、對局、戰績） |
| `scripts/simulate.mjs` | bot 自我對戰統計：`node scripts/simulate.mjs [每角色局數] [strong,weak,mixed] [--cards]` |

## 許可證

MIT License
