# 燼光長階 Emberstair
[![Deploy to Cloudflare](https://github.com/yanchen184/spire-deckbuilder-game/actions/workflows/deploy.yml/badge.svg)](https://github.com/yanchen184/spire-deckbuilder-game/actions/workflows/deploy.yml)

原創的爬塔牌組構築卡牌遊戲：選一位旅人，一層層登上燼光長階，用卡牌打倒擋路的敵人、在勝利後挑牌強化牌組。

![桌機 1440 戰鬥畫面](docs/images/combat-desktop.png)

## 版本信息

當前版本：**v0.3.0**

### 更新日誌

- **v0.3.0**：11 層爬塔（菁英、歇腳處、首領）、起始遺物、敵人被動與多段攻擊、bot 自我對戰平衡（強 bot 勝率 0.53–0.60）、戰鬥畫面桌機／手機重排、結算頁「回遊戲王大廳」；改名為燼光長階，角色、敵人、卡牌、遺物改為原創名稱與設定
- **v0.2.0**：添加卡牌雙擊功能，解決卡牌點擊反應問題
- **v0.1.0**：初始版本，基本遊戲功能

## 在線演示

🎮 [開始遊戲](https://spire.yanchen.app/)（預設用遊戲王大廳帳號；本機遊玩：https://spire.yanchen.app/#local）

## 影片

2026-12-21 用 Playwright 錄正式站真實畫面：從遊戲王大廳登入 → 開出燼光長階 → 選角 → 打完第 1 層 → 挑獎勵卡 → 繼續前進到第 2 層，原速無剪接，帳號欄位已遮蓋。下方 GIF 為 8 fps 預覽，點圖開 mp4 原檔；兩支也在 [播放頁](https://html.yanchen.app/spire-videos/)。

| 桌機 1440×900（40 秒） | 手機 390×844（43 秒） |
|---|---|
| [![桌機示範](docs/videos/demo-1440.gif)](https://spire.yanchen.app/media/spire-demo-1440.mp4) | [![手機示範](docs/videos/demo-390.gif)](https://spire.yanchen.app/media/spire-demo-390.mp4) |

重錄：`SPIRE_ACCOUNTS=<帳號檔> SPIRE_ACCOUNT=a SPIRE_VIEW=1440x900 SPIRE_STOP_FLOOR=2 node scripts/video/record-run.mjs <錄影目錄>` 錄一段（帳號必須沒有進行中的一局），`node scripts/video/demo.mjs <錄影目錄> <輸出檔名> [GIF 寬度]` 剪出 mp4 與 GIF。整局版的宣傳片與驗收片：不設 `SPIRE_STOP_FLOOR` 錄完整局，再跑 `node scripts/video/edit.mjs <錄影目錄> <成片目錄>`。

## 遊戲介紹

| 角色 | 生命 | 起始遺物 | 玩法 |
|------|------|----------|------|
| 爐心騎士 | 80 | 餘燼爐心：戰鬥勝利回復 6 點生命 | 力量與重擊 |
| 霧刃旅人 | 70 | 霧行斗篷：每場戰鬥第 1 回合多抽 2 張 | 中毒與閃避 |
| 發條占星師 | 75 | 裂紋星盤：每場戰鬥開始時凝聚 1 顆雷珠 | 雷珠：每回合結束放電，引爆時造成大傷害 |

- 11 層長階：第 5 層菁英、第 7、10 層歇腳處（回復 30% 生命）、第 11 層首領青銅門衛
- 敵人會預告意圖；部分敵人有被動（激怒、尖刺、蜷縮、沉睡）
- 卡牌分攻擊、技能、能力三類；勝利後從三張牌中挑一張加入牌組
- 遊戲王大廳帳號登入（戰績記在服務端）；`#local` 為本機遊玩

## 操作說明

- **選擇角色**：點擊角色卡片
- **使用卡牌**：雙擊卡牌（需要足夠的能量）
- **結束回合**：點擊「結束回合」按鈕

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
   | `npm run test:layout` | 390 與 1440 寬的手牌版面（Playwright，自動起 Vite） |
   | `npm run test:lobby` | 大廳帳號整合（需要本機 game-lobby repo） |

4. 部署到 Cloudflare（Worker `spire`，網域 spire.yanchen.app；需先 `npx wrangler login` 或設 `CLOUDFLARE_API_TOKEN`）：`npm run deploy`

push 到 `main` 時 GitHub Actions 會跑測試與建置；repo 有 `CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID` 兩個 secret 才會部署，沒有時只建置並留下警告。

## 項目結構

| 路徑 | 內容 |
|------|------|
| `src/components` | 畫面元件（`screens` 各畫面、`combat` 戰鬥） |
| `src/contexts` | 本機與大廳模式的狀態提供者 |
| `src/data` | 角色、卡牌、敵人資料 |
| `src/game` | 純 reducer、規則、遺物、敵人招式、種子亂數、bot 與指標 |
| `src/lobby` | 大廳帳號登入與服務端 API 呼叫 |
| `server` | Cloudflare Worker 服務端（帳號、對局、戰績） |
| `scripts/simulate.mjs` | bot 自我對戰統計：`node scripts/simulate.mjs [每角色局數]` |

## 許可證

MIT License
