# HANDOVER：Emberstair 美術與原創化（task_fc49600e2d84）

分支 `yanchen184/feat-emberstair-crazygames-art`，接手點 commit `58384db`。

## 已完成（步驟 1：原創化）

- 角色、卡牌、敵人、遺物、意圖招式全部改名改數值，對照表在 `crazygames/emberstair/originality.md`。
- 機制：雷珠移除，改為蒸汽壓（`pressure`，0–10，回合結束化為格擋）、保留 1 點能量（`BANKED_ENERGY_CAP`）、灼燒取代中毒、龜裂 ×1.4／悶熄 ×0.7。
- 舊存檔以 `src/game/refreshNames.js` 對照表遷移（舊 id 只留在這裡與其測試）。
- 平衡：`node scripts/simulate.mjs 200` 的 spread 為 0.20。strong bot 勝率：爐心騎士 0.635、霧刃旅人 0.60、蒸汽匠師 0.435；weak bot 勝率 ≤0.015。
- 驗證（58384db）：`npx vitest run` 152/152、`npm run test:server` 52/52、`npm run build`、`npm run build:crazygames` 皆通過。

## 未做（步驟 2–7）

1. 美術：用 Codex 產圖，一次一張。從 `~/.codex/generated_images/<threadId>/*.png` 取最新一張，轉成 WebP 放 `public/art/`，懶載入。
   - 需要：主角立繪 3 張、敵人 7 張（cinder_grub、ash_cantor、shell_mite、tar_blob、bellows_warden、slag_golem、furnace_heart）、卡圖依類型共用（attack／skill／power）、背景、封面三種尺寸。
   - 首次下載 ≤20MB。Codex 額度用完時改用本機 ComfyUI。
2. 打擊感：出牌飛向目標、受擊閃白、傷害數字跳出、格擋破裂、死亡溶解。
3. 修 431–700 寬的版面重疊（`npm run test:layout`）。
4. 用瀏覽器打到 CLEARED，截 1440 與 390 的圖。
5. 送審包：listing、封面、cg-harness、Chrome／Edge／390 實測、量首次下載大小、留存說明。
6. 開 PR → 合併 → 部署 → 讀回 spire.yanchen.app → 確認 open PR 為 0。

## 工具備註

- playwright 與 mempalace 兩個 MCP 在這台連不上，瀏覽器測試用 repo 內的 @playwright/test。
- 長輸出會被截斷，vitest 失敗清單用 `--reporter=json --outputFile=<檔>` 再解析。
