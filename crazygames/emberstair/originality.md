# Emberstair originality pass

This table lists every piece of content that matched a well-known deck-building climber (names, internal ids, number combinations, signature mechanics) before this pass, and what replaced it. Theme: a dying forge-mountain climbed one landing at a time; everything burns, smothers, cracks or builds steam.

Source of truth after the pass: `src/data/cards.js`, `src/data/characters.js`, `src/data/enemies.js`, `src/game/enemyMoves.js`, `src/game/rules.js`, `src/game/pressure.js`, `src/game/relics.js`, `src/game/reducer.js`. Old saves are migrated by `src/game/refreshNames.js` (`LEGACY_IDS`).

## Core rules

| Area | Before | After | Why it is different |
|---|---|---|---|
| Energy | 3 per turn, unspent energy lost | 3 per turn, **Banked Ember**: up to 1 unspent energy carries into the next turn | New planning decision every turn |
| Damage-taken debuff | "Vulnerable", ×1.5 | **Cracked**, ×1.4 | Name and multiplier |
| Damage-dealt debuff | "Weak", ×0.75 | **Smothered**, ×0.7 | Name and multiplier |
| Damage buff | "Strength" | **Heat** | Name |
| Block buff | "Dexterity" | **Poise** | Name |
| Damage over time | "Poison": stacks damage, then −1 per turn | **Burn**: stacks damage, then **halves** (rounded down) | Front-loaded curve, rewards re-applying |
| Third character resource | Orb slots, channel / evoke, passive damage | **Steam Pressure** (0–10): gain Block equal to Pressure at end of your turn; *Vent* cards spend all of it for 2× damage | Defensive passive, single gauge, no slots |
| Status card | "Slimed" (costs 1, exhaust) | **Soot**: unplayable, clogs your hand | Different counterplay |
| Rest | Heal 30 % | Heal 35 %, rewarded option 70 %, or skip healing and gain 6 max HP | Numbers and options |
| Gold | 10–20 / 25–35 / 95–105 | 24–32 / 48–60 / 85–100 | Numbers |
| Map | (genre standard: branching 15-floor acts) | Three flights of 7 landings on a 4-lane stair. Landing 4 can hold an elite, landings 3 and 5 can hold a shop, landing 6 is always a campfire, landing 7 is a keeper. Every starting step can reach a shop | Short flights, 21 floors in total |
| Shop | (genre standard: merchant with cards, relics, potions, card removal) | Lamp-lit cart: 5 cards by rarity (common 44–54, uncommon 66–80, rare 125–145), one of them at half price, 3 relics (115–150), 2 potions (34–46). Removing a card costs 50, +25 each time | Prices, stock and shopkeeper |

## Characters and starting relics

| Before (id) | After (id) | Name (EN / 繁中) | HP | Relic after | Starting deck after |
|---|---|---|---|---|---|
| `ironclad`, heal 6 after combat | `hearthguard` | Hearthforge Knight / 爐心騎士 | 84 | **Stoked Core**: the first Attack each turn deals +5 damage | 4 Ember Strike, 4 Ward, Anvil Drop |
| `silent`, draw 2 on turn 1 | `ashwalker` | Mistblade Wanderer / 霧刃旅人 | 62 | **Cinder Rhythm**: every 3rd card you play in a turn draws 1 card | 4 Ember Strike, 4 Ward, Ash Dart, Smoke Veil |
| `defect`, channel 1 orb at start | `steamwright` | Steamwright / 蒸汽匠師 | 58 | **Brass Gauge**: start each combat with 3 Pressure | 4 Ember Strike, 4 Ward, Stoke Boiler, Vent Blast |

Starter deck before: 5 Strike (6) + 4–5 Defend (5) + specials. After: 4 Ember Strike (7) + 4 Ward (6) + 1–2 specials.

## Cards

| Before (id: name, numbers) | After (id) | Name (EN / 繁中) | Cost | Effect after |
|---|---|---|---|---|
| strike: 6 dmg | `ember_strike` | Ember Strike / 燼火斬 | 1 | Deal 7 damage. |
| defend: 5 Block | `ward` | Ward / 護壁 | 1 | Gain 6 Block. |
| bash: 8 dmg + 2 Vulnerable | `anvil_drop` | Anvil Drop / 鐵砧落 | 2 | Deal 10 damage. Apply 1 Cracked. Gain 3 Block. |
| anger: 0-cost 6 dmg, copy to discard | `follow_through` | Follow-Through / 順勢斬 | 0 | Deal 4 damage. +4 if you already played 2 or more cards this turn. |
| bodyslam: dmg = Block | `bulwark_charge` | Bulwark Charge / 堡壘衝撞 | 2 | Gain 6 Block, then deal damage equal to your Block. |
| inflame: +2 Strength | `stoke_core` | Stoke the Core / 添火 | 2 | Gain 3 Heat. |
| twinstrike: 5 ×2 | `hammer_rhythm` | Hammer Rhythm / 錘律 | 1 | Deal 3 damage 3 times. |
| ironwave: 5 dmg + 5 Block | `guard_swing` | Guard Swing / 護身揮擊 | 1 | Deal 6 damage. Gain 4 Block. |
| clothesline: 12 dmg + 2 Weak | `smother_slam` | Smother Slam / 悶燼摔 | 2 | Deal 13 damage. Apply 1 Smothered. |
| shrugitoff: 8 Block | `forge_wall` | Forge Wall / 鍛壁 | 2 | Gain 14 Block. |
| neutralize: 0-cost 3 dmg + 1 Weak | `ash_dart` | Ash Dart / 灰燼飛鏢 | 0 | Deal 3 damage. Apply 2 Burn. |
| survivor: 8 Block | `smoke_veil` | Smoke Veil / 煙幕 | 1 | Gain 6 Block. Draw 1 card. |
| poisonedstab: 6 dmg + 3 Poison | `cinder_prick` | Cinder Prick / 燼刺 | 1 | Deal 5 damage. Apply 3 Burn. |
| dodge: 4 Block + 4 next turn | `ash_step` | Ash Step / 灰步 | 1 | Gain 5 Block. Next turn, gain 3 Block. |
| suckerpunch: 7 dmg + 1 Weak | `choking_jab` | Choking Jab / 嗆煙擊 | 1 | Deal 6 damage. Apply 2 Smothered. |
| deadlypoison: 5 Poison | `kindle` | Kindle / 點燃 | 1 | Apply 4 Burn. |
| footwork: +2 Dexterity | `poised_stance` | Poised Stance / 沉著架式 | 1 | Gain 2 Poise. |
| slice: 0-cost 6 dmg | `quick_ember` | Quick Ember / 速燼 | 0 | Deal 5 damage. |
| daggerthrow: 9 dmg | `flicker_knife` | Flicker Knife / 閃刃 | 1 | Deal 7 damage. Draw 1 card. |
| zap: channel 1 orb | `stoke_boiler` | Stoke Boiler / 添煤加壓 | 1 | Gain 3 Steam Pressure and 3 Block. |
| dualcast: evoke orb twice | `vent_blast` | Vent Blast / 洩壓衝擊 | 1 | Deal damage equal to Steam Pressure ×3, then reset Steam Pressure to 0. |
| ballLightning: 7 dmg + channel | `pressure_shot` | Pressure Shot / 壓射 | 1 | Deal 8 damage. Gain 2 Steam Pressure. |
| beamcell: 0-cost 3 dmg + 1 Vulnerable | `rivet_burst` | Rivet Burst / 鉚釘連射 | 0 | Deal 3 damage twice. |
| leap: 9 Block | `brass_plating` | Brass Plating / 黃銅護板 | 1 | Gain 6 Block and 1 Steam Pressure. |
| (none) | `safety_valve` | Safety Valve / 安全閥 | 1 | Deal damage equal to Steam Pressure ×2. Steam Pressure is kept. |
| (none) | `overpressure` | Overpressure / 超壓 | 1 | Gain 4 Steam Pressure. Exhaust. |
| slimed | `soot` | Soot / 煤灰 | – | Unplayable |

### Cards added in 0.4.0

33 cards with no counterpart to replace, 11 per hero, built around four mechanics: Exhaust triggers, Block turned into damage, Burn that is multiplied or cashed in, and draws that keep going while they hit the right card type. Extra draws are capped at 10 per turn (`EXTRA_DRAW_LIMIT`), so no chain is endless.

| id | Name (EN / 繁中) | Hero | Rarity | Cost | Effect |
|---|---|---|---|---|---|
| `sweeping_haft` | Sweeping Haft / 橫掃長柄 | Hearthforge Knight | common | 1 | Deal 7 damage to all enemies. |
| `rampart_breaker` | Rampart Breaker / 破壘一擊 | Hearthforge Knight | common | 1 | Lose all Block. Deal 6 damage plus twice the Block lost. |
| `ember_tithe` | Ember Tithe / 燼稅 | Hearthforge Knight | common | 0 | Exhaust your leftmost other card. Gain 6 Block. |
| `tempered_blow` | Tempered Blow / 淬鍊重擊 | Hearthforge Knight | common | 2 | Deal 13 damage. +7 if you have 8 or more Block. |
| `ring_the_anvil` | Ring the Anvil / 敲砧 | Hearthforge Knight | common | 1 | Gain 6 Block. Apply 1 Cracked to all enemies. |
| `pyre_oath` | Pyre Oath / 焚誓 | Hearthforge Knight | uncommon | 1 | When you Exhaust a card, deal 5 damage to all enemies. |
| `ashen_mail` | Ashen Mail / 灰鍊甲 | Hearthforge Knight | uncommon | 1 | When you Exhaust a card, gain 4 Block. |
| `spiked_bulwark` | Spiked Bulwark / 棘壁 | Hearthforge Knight | uncommon | 1 | Enemies that attack you take 4 damage. |
| `last_coal` | Last Coal / 最後一塊煤 | Hearthforge Knight | uncommon | 0 | Gain 2 Energy. Exhaust. |
| `banked_wall` | Undying Wall / 不熄之牆 | Hearthforge Knight | rare | 1 | Keep up to 12 Block at the start of your turn. |
| `furnace_roar` | Furnace Roar / 爐膛怒吼 | Hearthforge Knight | rare | 2 | Deal 10 damage to all, +3 per card Exhausted this combat. |
| `split_knives` | Split Knives / 分刃 | Mistblade Wanderer | common | 1 | Deal 5 damage and apply 2 Burn to all enemies. |
| `cinder_veil` | Cinder Veil / 燼幕 | Mistblade Wanderer | common | 1 | Gain 4 Block. Apply 3 Burn to all enemies. |
| `smoke_trail` | Smoke Trail / 煙蹤 | Mistblade Wanderer | common | 1 | Gain 4 Block. Draw 1. If it is an Attack, draw again (max 3). |
| `ember_dance` | Ember Dance / 燼舞 | Mistblade Wanderer | common | 1 | Deal 4 damage per card played this turn (max 5 hits). |
| `phantom_step` | Phantom Step / 虛步 | Mistblade Wanderer | common | 0 | Gain 3 Block. If you played 2+ cards this turn, draw 1. |
| `burnt_offering` | Burnt Offering / 燒盡之禮 | Mistblade Wanderer | common | 0 | Exhaust your leftmost other card. Draw 2 cards. |
| `fan_the_flames` | Fan the Flames / 煽焰 | Mistblade Wanderer | uncommon | 1 | Apply 2 Burn, then double the target's Burn. Exhaust. |
| `flashover` | Flashover / 閃燃 | Mistblade Wanderer | uncommon | 1 | Deal 3× the target's Burn as damage, then clear it. |
| `smolder_cloak` | Smolder Cloak / 悶燒斗篷 | Mistblade Wanderer | uncommon | 1 | At end of turn, apply 2 Burn to all enemies. |
| `keen_rhythm` | Keen Rhythm / 銳律 | Mistblade Wanderer | rare | 1 | The first Skill you play each turn draws 2 cards. |
| `wildfire` | Wildfire / 野火 | Mistblade Wanderer | rare | 2 | Apply 8 Burn. Other enemies gain half the target's Burn. |
| `scald_spray` | Scald Spray / 燙霧噴灑 | Steamwright | common | 1 | Deal 3 damage plus your Pressure to all enemies. |
| `pressure_plate` | Pressure Plate / 承壓胸甲 | Steamwright | common | 1 | Gain 4 Block plus your Pressure. |
| `cog_cascade` | Cog Cascade / 齒輪連鎖 | Steamwright | common | 1 | Gain 2 Pressure. Draw 1. If it is a Skill, draw again (max 3). |
| `scrap_feed` | Scrap Feed / 餵料口 | Steamwright | common | 0 | Exhaust your leftmost other card. Gain 3 Pressure. |
| `heated_coil` | Heated Coil / 熱線圈 | Steamwright | common | 1 | Apply 3 Burn plus half your Pressure. |
| `rivet_storm` | Rivet Storm / 鉚釘風暴 | Steamwright | uncommon | 2 | Deal 6 damage. Hits again for every 3 Pressure. |
| `boiler_hymn` | Boiler Hymn / 鍋爐頌 | Steamwright | uncommon | 1 | Gain 2 Pressure at the start of your turn. |
| `relief_port` | Relief Port / 洩壓孔 | Steamwright | uncommon | 1 | When a card vents your Pressure, gain 6 Block. |
| `blowdown` | Blowdown / 急排汽 | Steamwright | uncommon | 0 | Lose 3 Pressure. Gain 2 Energy. |
| `brass_sentry` | Brass Sentry / 黃銅哨衛 | Steamwright | rare | 2 | At end of turn, deal 7 damage to the weakest enemy. |
| `kettle_burst` | Kettle Burst / 沸壺爆 | Steamwright | rare | 2 | Deal 4× Pressure to all enemies, then vent it. |

## Enemies

| Before (id, mechanic) | After (id) | Name (EN / 繁中) | HP | Moves and mechanic after |
|---|---|---|---|---|
| jaw_worm 40–44: 11 / 7+5 / +3 Str +6 Block, weighted roll | `cinder_grub` | Cinder Grub / 燼石蛆 | 36–41 | Gnaw 10; Ram 6 + 5 Block; Harden 6 Block + 2 Heat. Random, never the same move twice in a row |
| cultist 48–54: Ritual +3 Strength per turn | `ash_cantor` | Ash Cantor / 灰燼詠者 | 42–48 | Fixed three-beat song: Kindling Hymn (6 Block + 2 Heat) → Ash Staff 7 → Chorus 3×3, repeat |
| louse 20–30: Curl Up on first hit, bite 5–7 | `shell_mite` | Shell Mite / 殼蟎 | 22–28 | Pinch 5–7; Molt 4 Block + 2 Heat. **Hard Shell**: the first time it drops below half HP it gains 8 Block |
| acid_slime 38–46: spit 7 + Slimed, tackle 10, lick 1 Weak | `tar_blob` | Tar Blob / 焦油團 | 36–42 | Spit 6 + 1 Soot; Slam 11; Gum 2 Smothered |
| gremlin_nob 82–86: Enrage (+Str when you play a Skill), rush 14, skull bash 6 + 2 Vuln | `bellows_warden` | Bellows Warden / 風箱監工 | 76–82 | **Stoking**: +2 Heat after each of its turns; dealing 15+ damage to it in one of your turns **Douses** it (Heat → 0). Moves: Bellows Blast 12; Coal Toss 7 + 2 Cracked; Bank Coals 10 Block |
| lagavulin 109–111: sleeps 3 turns with Metallicize 8, wakes stunned, 18 dmg, −1 Str −1 Dex | `slag_golem` | Slag Golem / 熔渣石像 | 92–98 | Starts with 20 Block (**Slag Crust**), never sleeps. Fixed cycle: Molten Fist 16 → Cool Down 12 Block → Molten Fist 16 → Slag Spray 6 dmg, −1 Heat −1 Poise |
| guardian 240: Mode Shift after 30 damage, spikes, defensive cycle | `furnace_heart` | The Furnace Heart / 熔爐之心 | 170 (×1.4 in the third flight) | Phase 1 cycle: Clamp 14 → Bank Fire 12 Block + 2 Heat → Cinder Rain 4×3 + 1 Smothered. **Meltdown** once at ≤ 50 % HP: gains 15 Block and switches to Meltdown Slam 16 → Slag Wave 6×3 → Vent 2 Cracked + 10 Block |
| (none) | `coal_bat` | Coal Bat / 煤翼蝠 | 14–18 | Swoop 5; Screech 1 Smothered; Wing Flurry 2×3. Comes in groups |
| (none) | `rust_hound` | Rust Hound / 鏽犬 | 30–35 | Rusty Bite 9; Rend Armour 5 + 1 Cracked; Double Lunge 4×2 |
| (none) | `lantern_wisp` | Lantern Wisp / 提燈幽焰 | 24–28 | Cycle: Stoke (all enemies +1 Heat) → Lamp Flare 6 → Light Shroud (all enemies 5 Block) |
| (none) | `kiln_knight` | Kiln Knight / 窯甲兵 | 48–54 | Cycle: Shield Bash 8 + 6 Block → Raise Shield 11 Block → Heavy Cleave 15 |
| (none) | `flue_keeper` | The Flue Keeper / 煙道守門人 | 112 | Boss of flight 1. Cycle: Smoke Press 10 + 1 Smothered → Twin Flues 6×2 → Deep Breath 12 Block + 2 Heat → Heavy Damper 17 |
| (none) | `bell_colossus` | The Bell Colossus / 鳴鐘巨像 | 140 | Boss of flight 2, flanked by two Coal Bats. Cycle: Toll 9 + 1 Cracked → Clapper Swing 7×2 → Hum (all enemies 9 Block, itself 2 Heat) → Peal 19 |

## Art

All art is drawn for this game in code: each illustration is an SVG written in `scripts/art/` (dark outlines over flat colour blocks), rendered to PNG with Chromium and converted to WebP in `src/assets/art/` (`npm run art`). That covers portraits for the three heroes (Hearthforge Knight, Mistblade Wanderer, Steamwright), the thirteen enemies, the shopkeeper and the event scenes, one illustration for every card, and the three store covers, which put the three heroes in front of an ember stair. No art, music, logo or text is taken from another game.
