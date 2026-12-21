# Emberstair — CrazyGames listing

照表格逐欄貼到 CrazyGames 開發者後台的上傳表單。文案是英文；遊戲依瀏覽器語系切換，繁中瀏覽器顯示繁中，其餘一律英文。

| 欄位 | 內容 |
|---|---|
| Game name | Emberstair |
| Upload | `crazygames/emberstair/emberstair-crazygames.zip`（HTML5，index.html 在根目錄；5 個檔、解壓 0.32 MB、zip 0.14 MB；第一次進入戰鬥前共 4 個請求 364 KB（含 SDK）） |
| Category | Card（備選 Strategy） |
| Tags | `card`, `deck-building`, `roguelike`, `turn-based`, `strategy`, `singleplayer`, `mobile` |
| Orientation | Landscape（直向手機也可玩） |
| Devices | Desktop + Mobile（滑鼠、鍵盤或觸控） |
| Languages | English, Chinese (Traditional) |
| Age rating | PEGI 12（卡通式奇幻戰鬥，無血腥） |
| Ads | rewarded（皆自願、任何廣告後 60 秒內不提供）：① 戰後選完卡「Watch ad: take one more card」② 營火「Watch ad: heal N HP instead」③ 倒下時「Watch ad: get back up (once per run)」。midgame：換樓層時，間隔至少 3 分鐘。happytime：擊敗精英與通關 |
| Covers | `covers/cover-1920x1080.png`、`covers/cover-800x1200.png`、`covers/cover-800x800.png` |
| Test report | `test/result.md`（SDK local 模式 62/62）、`test/playthrough/`（Chrome、Edge、390 手機完整一局） |

## Short description

Climb an 11-floor stair of turn-based card battles. Build your deck, beat the elite and the Furnace Heart at the top.

## Description

Emberstair is a single-player deck-building card battler. Pick a hero, fight your way up 11 floors of turn-based battles and shape your deck with every victory.

- Three heroes with their own decks: the Hearthforge Knight (Heat and Block), the Mistblade Wanderer (burn and card draw) and the Steamwright (Steam Pressure that turns into Block or vents in one big blast). Reach higher floors to unlock the next hero.
- Every enemy shows its next move, so each turn is a puzzle: attack, block, or set up a combo.
- Campfires to heal on floors 5 and 9, an elite on floor 4 and a boss at the top.
- Daily Challenge: everyone gets the same hero and the same stair each day. Beat your best floor and keep your streak going.
- 10 achievements and a persistent record of runs, clears and your best floor.
- Your run is saved automatically after every turn, so you can leave and continue later.
- A three-tip tutorial runs inside the first battle and can be skipped. A full run climbs 11 floors and ends with a boss.

## Controls

- Play a card: double-click or double-tap it, or press 1–9
- End turn: End Turn button or E
- Menu: the "Menu (auto-saved)" button returns to the home screen; Continue resumes the run

## 留存設計（給 CrazyGames 審核說明與內部紀錄）

**玩 10 分鐘以上的理由**

- 一局 11 層，每場戰後三選一加卡，牌組在一局內持續成形；第 4 層精英、第 5／9 層營火、第 11 層首領是中段目標。
- 倒下不是馬上結束：每局一次可看廣告復活回同一場戰鬥，玩家會想把這局打完。
- 為什麼：爬塔卡牌的核心樂趣是「這一局的牌組越來越強」，一局的長度本身就超過 10 分鐘，只要中途不因為挫折離開。

**明天回來的理由**

- 每日挑戰：每天（UTC 日期）同一個種子、同一位角色，主選單顯示今日最佳樓層與連續天數，成就「On a Streak」要求連續 3 天。
- 角色解鎖：第 5 層解鎖 Mistblade Wanderer、第 8 層解鎖 Steamwright，沒打到的玩家有明確的下一個目標。
- 10 個成就與統計（局數、通關數、最佳樓層）跨局保存。
- 中途存檔：每回合自動存，隔天打開主選單第一顆按鈕就是「Continue (Floor N)」。
- 為什麼：每日挑戰給「今天的新內容」，解鎖與成就給「長期目標」，中途存檔讓沒打完的那一局成為回來的理由。

**打擊感**：出牌時卡片飛向目標，受擊有停頓、閃白和依傷害量的震動，傷害、格擋、回血都會跳數字，擊倒敵人時溶解後才切到結算畫面。動畫全部以時間驅動，系統設定減少動態時關閉。
- 為什麼：回合制卡牌的每一下操作都要有回饋，玩家才感覺得到牌組變強；第一場戰鬥的手感決定玩家會不會打第二場。

**存檔方式**：全部用 CrazyGames SDK Data 模組（沒有 SDK 時退回 localStorage），沒有任何登入或外部帳號。
