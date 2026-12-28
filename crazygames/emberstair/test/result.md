# emberstair verification

Run at: 2026-12-28T02:27:11.445Z
Result: 70/70 passed

- PASS zip has index.html at its root
- PASS zip within CrazyGames limits (<=1500 files, <=250 MB) — 100 files, 1.69 MB
- PASS SDK runs in local mode
- PASS home screen in English — Emberstair /  / Climb 21 floors, build your deck, defeat the keeper at the top.
- PASS home: no external links
- PASS one click from home starts play (gameplay start)
- PASS initial download <= 20 MB — game 580 KB + SDK 29 KB in 6 requests
- PASS map screen shows the climb with open steps
- PASS map screen in English — Emberstair / ☰ Menu (auto-saved)
- PASS in-combat tutorial shows on the first run
- PASS tutorial can be skipped
- PASS combat screen in English — Emberstair / ☰ Menu (auto-saved)
- PASS mid-run save written during combat
- PASS floor 1 won with keyboard only (1-9 / E)
- PASS gameplay stop on the victory screen
- PASS mid-run save written on the victory screen
- PASS rewarded offer appears after taking a card
- PASS rewarded: SDK reported adStarted
- PASS rewarded: UI blocked during ad
- PASS rewarded: game paused during ad
- PASS rewarded: audio silent during ad — {"contexts":["suspended"],"media":[]}
- PASS rewarded: UI unblocked after ad
- PASS rewarded: bonus card choice granted
- PASS rewarded: bonus card added to the deck
- PASS rewarded offer not repeated right after an ad
- PASS back on the map gameplay starts again
- PASS no midgame within 3 minutes of the rewarded ad
- PASS SDK event order: loading start < loading stop < gameplay start < gameplay stop — 0,1,2,3
- PASS Continue restores the saved run
- PASS midgame: SDK reported adStarted
- PASS midgame: UI blocked during ad
- PASS midgame: game paused during ad
- PASS midgame: audio silent during ad — {"contexts":["suspended"],"media":[]}
- PASS midgame: UI unblocked after ad
- PASS gameplay start after the midgame ad
- PASS campfire offers a rewarded bigger heal
- PASS rewarded: SDK reported adStarted
- PASS rewarded: UI blocked during ad
- PASS rewarded: game paused during ad
- PASS rewarded: audio silent during ad — {"contexts":[],"media":[]}
- PASS rewarded: UI unblocked after ad
- PASS rewarded heal applied (70% of max HP) and back on the map — HP 68/84, floor 6
- PASS player falls with 1 HP
- PASS game over offers a rewarded revive
- PASS mid-run save removed on game over
- PASS rewarded: SDK reported adStarted
- PASS rewarded: UI blocked during ad
- PASS rewarded: game paused during ad
- PASS rewarded: audio silent during ad — {"contexts":["suspended"],"media":[]}
- PASS rewarded: UI unblocked after ad
- PASS revive returns to the same fight
- PASS revive restores half HP and is marked once per run — HP 42
- PASS elite floor won
- PASS happytime after beating an elite
- PASS muteAudio=true: bridge reports muted
- PASS muteAudio=true: no audio playing
- PASS 800x450 home: all text >= 11px
- PASS 800x450 home: buttons inside the frame
- PASS 800x450 map: all text >= 11px
- PASS 800x450 map: every step inside the frame
- PASS 800x450 combat: all text >= 11px
- PASS 800x450 combat: buttons inside the frame
- PASS 800x450 combat: no page scroll
- PASS combat: no external links
- PASS shop in English — ☰ Menu (auto-saved) / Floor 1 / 21 / ♥ 84 / 84
- PASS 800x450 shop: all text >= 11px
- PASS 800x450 shop: buttons inside the frame
- PASS shop: buying a card takes the gold and marks it sold
- PASS no page errors
- PASS no failed requests (4xx/5xx)

Blocked external requests: 0
Page errors: 0
Console errors: 0
Initial download (until gameplay start): game 580 KB + SDK 29 KB

SDK events (run 1):
  - 0.5s game loading start
  - 0.5s game loading stop
  - 1.4s gameplay start
  - 19.2s gameplay stop
  - 22.5s rewarded ad
  - 27.6s gameplay start
