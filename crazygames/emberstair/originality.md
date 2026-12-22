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
| Rest | Heal 30 % | Heal 35 %, rewarded option 70 % | Numbers |
| Gold | 10–20 / 25–35 / 95–105 | 12–18 / 28–36 / 80–90 | Numbers |
| Map | (genre standard: branching 15-floor acts) | One linear stair of 11 landings: 3 fights → elite → rest → 3 fights → rest → fight → boss | Linear, short run (about 12–18 minutes) |

## Characters and starting relics

| Before (id) | After (id) | Name (EN / 繁中) | HP | Relic after | Starting deck after |
|---|---|---|---|---|---|
| `ironclad`, heal 6 after combat | `hearthguard` | Hearthforge Knight / 爐心騎士 | 76 | **Stoked Core**: the first Attack each turn deals +3 damage | 4 Ember Strike, 4 Ward, Anvil Drop |
| `silent`, draw 2 on turn 1 | `ashwalker` | Mistblade Wanderer / 霧刃旅人 | 68 | **Cinder Rhythm**: every 3rd card you play in a turn draws 1 card | 4 Ember Strike, 4 Ward, Ash Dart, Smoke Veil |
| `defect`, channel 1 orb at start | `steamwright` | Steamwright / 蒸汽匠師 | 72 | **Brass Gauge**: start each combat with 3 Pressure | 4 Ember Strike, 4 Ward, Stoke Boiler, Vent Blast |

Starter deck before: 5 Strike (6) + 4–5 Defend (5) + specials. After: 4 Ember Strike (7) + 4 Ward (6) + 1–2 specials.

## Cards

| Before (id: name, numbers) | After (id) | Name (EN / 繁中) | Cost | Effect after |
|---|---|---|---|---|
| strike: 6 dmg | `ember_strike` | Ember Strike / 燼火斬 | 1 | Deal 7 |
| defend: 5 Block | `ward` | Ward / 護壁 | 1 | Gain 6 Block |
| bash: 8 dmg + 2 Vulnerable | `anvil_drop` | Anvil Drop / 鐵砧落 | 2 | Deal 10, apply 1 Cracked, gain 3 Block |
| anger: 0-cost 6 dmg, copy to discard | `follow_through` | Follow-Through / 順勢斬 | 0 | Deal 4; +4 if you already played 2 cards this turn |
| bodyslam: dmg = Block | `bulwark_charge` | Bulwark Charge / 堡壘衝撞 | 2 | Gain 6 Block, then deal damage equal to your Block |
| inflame: +2 Strength | `stoke_core` | Stoke the Core / 添火 | 2 | Power: gain 3 Heat |
| twinstrike: 5 ×2 | `hammer_rhythm` | Hammer Rhythm / 錘律 | 1 | Deal 3 ×3 |
| ironwave: 5 dmg + 5 Block | `guard_swing` | Guard Swing / 護身揮擊 | 1 | Deal 6, gain 4 Block |
| clothesline: 12 dmg + 2 Weak | `smother_slam` | Smother Slam / 悶燼摔 | 2 | Deal 13, apply 1 Smothered |
| shrugitoff: 8 Block | `forge_wall` | Forge Wall / 鍛壁 | 2 | Gain 14 Block |
| neutralize: 0-cost 3 dmg + 1 Weak | `ash_dart` | Ash Dart / 灰燼飛鏢 | 0 | Deal 3, apply 3 Burn |
| survivor: 8 Block | `smoke_veil` | Smoke Veil / 煙幕 | 1 | Gain 6 Block, draw 1 |
| poisonedstab: 6 dmg + 3 Poison | `cinder_prick` | Cinder Prick / 燼刺 | 1 | Deal 5, apply 4 Burn |
| dodge: 4 Block + 4 next turn | `ash_step` | Ash Step / 灰步 | 1 | Gain 5 Block, 3 Block next turn |
| suckerpunch: 7 dmg + 1 Weak | `choking_jab` | Choking Jab / 嗆煙擊 | 1 | Deal 6, apply 2 Smothered |
| deadlypoison: 5 Poison | `kindle` | Kindle / 點燃 | 1 | Apply 8 Burn |
| footwork: +2 Dexterity | `poised_stance` | Poised Stance / 沉著架式 | 1 | Power: gain 2 Poise |
| slice: 0-cost 6 dmg | `quick_ember` | Quick Ember / 速燼 | 0 | Deal 5 |
| daggerthrow: 9 dmg | `flicker_knife` | Flicker Knife / 閃刃 | 1 | Deal 7, draw 1 |
| zap: channel 1 orb | `stoke_boiler` | Stoke Boiler / 添煤加壓 | 1 | Gain 3 Pressure and 3 Block |
| dualcast: evoke orb twice | `vent_blast` | Vent Blast / 洩壓衝擊 | 1 | Deal 2× Pressure, lose all Pressure |
| ballLightning: 7 dmg + channel | `pressure_shot` | Pressure Shot / 壓射 | 1 | Deal 6, gain 2 Pressure |
| beamcell: 0-cost 3 dmg + 1 Vulnerable | `rivet_burst` | Rivet Burst / 鉚釘連射 | 0 | Deal 2 ×2 |
| leap: 9 Block | `brass_plating` | Brass Plating / 黃銅護板 | 1 | Gain 7 Block, gain 1 Pressure |
| (none) | `safety_valve` | Safety Valve / 安全閥 | 1 | Gain Block equal to 2× Pressure |
| (none) | `overpressure` | Overpressure / 超壓 | 1 | Gain 4 Pressure, Exhaust |
| slimed | `soot` | Soot / 煤灰 | – | Unplayable |

## Enemies

| Before (id, mechanic) | After (id) | Name (EN / 繁中) | HP | Moves and mechanic after |
|---|---|---|---|---|
| jaw_worm 40–44: 11 / 7+5 / +3 Str +6 Block, weighted roll | `cinder_grub` | Cinder Grub / 燼石蛆 | 36–41 | Gnaw 10; Ram 6 + 5 Block; Harden 6 Block + 2 Heat. Random, never the same move twice in a row |
| cultist 48–54: Ritual +3 Strength per turn | `ash_cantor` | Ash Cantor / 灰燼詠者 | 42–48 | Fixed three-beat song: Kindling Hymn (6 Block + 2 Heat) → Ash Staff 7 → Chorus 3×3, repeat |
| louse 20–30: Curl Up on first hit, bite 5–7 | `shell_mite` | Shell Mite / 殼蟎 | 22–28 | Pinch 5–7; Molt 4 Block + 2 Heat. **Hard Shell**: the first time it drops below half HP it gains 8 Block |
| acid_slime 38–46: spit 7 + Slimed, tackle 10, lick 1 Weak | `tar_blob` | Tar Blob / 焦油團 | 36–42 | Spit 6 + 1 Soot; Slam 11; Gum 2 Smothered |
| gremlin_nob 82–86: Enrage (+Str when you play a Skill), rush 14, skull bash 6 + 2 Vuln | `bellows_warden` | Bellows Warden / 風箱監工 | 76–82 | **Stoking**: +2 Heat after each of its turns; dealing 15+ damage to it in one of your turns **Douses** it (Heat → 0). Moves: Bellows Blast 12; Coal Toss 7 + 2 Cracked; Bank Coals 10 Block |
| lagavulin 109–111: sleeps 3 turns with Metallicize 8, wakes stunned, 18 dmg, −1 Str −1 Dex | `slag_golem` | Slag Golem / 熔渣石像 | 92–98 | Starts with 20 Block (**Slag Crust**), never sleeps. Fixed cycle: Molten Fist 16 → Cool Down 12 Block → Molten Fist 16 → Slag Spray 6 dmg, −1 Heat −1 Poise |
| guardian 240: Mode Shift after 30 damage, spikes, defensive cycle | `furnace_heart` | The Furnace Heart / 熔爐之心 | 210 | Phase 1 cycle: Clamp 14 → Bank Fire 12 Block + 2 Heat → Cinder Rain 4×3 + 1 Smothered. **Meltdown** once at ≤ 50 % HP: gains 15 Block and switches to Meltdown Slam 20 → Slag Wave 6×3 → Vent 2 Cracked + 10 Block |

## Art

All art is drawn for this game in code: each illustration is an SVG written in `scripts/art/` (dark outlines over flat colour blocks), rendered to PNG with Chromium and converted to WebP in `src/assets/art/` (`npm run art`). That covers portraits for the three heroes (Hearthforge Knight, Mistblade Wanderer, Steamwright), the seven enemies, one illustration per card type (attack, skill, power) shown behind the card text and tinted with the hero's colour, and the three store covers, which put the three heroes in front of an ember stair. No art, music, logo or text is taken from another game.
