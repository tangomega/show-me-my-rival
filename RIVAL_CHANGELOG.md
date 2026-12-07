# NEON HIGH v2 — THE PRISM CIRCUIT (`RIVAL_CHANGELOG.md`)

> *"Three buttons. One live wire. Every turn you either ride the surge, ground it in my face, or starve the coil."*

---

## 1. Design Manifesto

The original Neon High draft had a sharp seed—a rotating **Hot Move** that hits harder—but a flat bonus on one button does not yet bend every turn of a 7-duel mind game. If the Hot Move is simply "+1 damage," both players mostly fight the same rock-paper-scissors triangle with one corner slightly heavier.

**NEON HIGH v2: THE PRISM CIRCUIT** evolves that seed into a complete, two-sided energy economy: the **Shared 3-Pip Capacitor**.

- **Every turn has three genuinely distinct intentions**—none of them dominant:
  1. **Ride the Hot Move:** Deal `base + hotBonus` (`+1` or `+2`), seize **Polarity** (`YOU` or `IT`), and pump `+1 Charge` into the shared Capacitor. At `Charge 3`, winning with the Hot Move triggers **Overload Surge** (`+1` extra damage and drops Charge `3 -> 1`), turning a hot streak into a devastating spike.
  2. **Ground the Opponent's Hot Move:** Beat the Hot Move with its natural counter (`Strike <- Guard <- Feint <- Strike`) to trigger **Ground Discharge**, dealing **`+Charge` bonus damage** (up to `+3`), seizing Polarity, and resetting Charge back to the arena's `chargeFloor`. At `Charge 3`, a **Ground Slam** also grants `Fortify 1` (reducing the next incoming hit by 1). Grounding at `Charge 0` primes the Capacitor by `+1`.
  3. **Bleed the Coil (Cold Move):** Play the third move—neither Hot nor its counter—to sidestep the Ground trap, bleed `-1 Charge` out of the Capacitor, and starve an opponent who is hunting for a `+3` Ground Slam.
- **Clashes feed the tension:** Clashing on the Hot Move triggers **Arc Surge** (`+1 Charge`). In Boss Phase 2 (**Overclock**), *any* clash snaps the Capacitor straight to `Charge 3`, forcing instant high-stakes Ground vs. Overload chicken on the next exchange.
- **Zero Dominance & Honest AI:** Every bonus—Hot Move damage, Overload Surge, Ground Discharge, Ground Slam, and every Neon boon—is 100% deterministic from public state and priced faithfully inside `R.Combat.payoff()`. Neon seals before player input lights up, never peeks, never coerces an illegal move, and stays strictly within `(0, 1)` stance honesty. Because the payoff matrix prices both the Hot spike and the Ground Discharge threat, the Rival genuinely bluffs around Charge 3 rather than blindly mashing Hot.

---

## 2. Signature Boons, Relic & Counter-Drafting

Neon's pool now features **12 exclusive boons** (6 upgraded originals + 6 new build-defining additions) plus an upgraded signature relic (`relic_tuning_fork`), supporting four distinct archetypes:

### Upgraded Core Suite
- **`live_wire` (Live Wire — Uncommon, Both):** Win with the Hot Move: gain `Focus 1` and `+1 Charge`.
- **`ground_fault` (Ground Fault — Uncommon, Both):** Beat the Hot Move: `+1` damage and gain `Fortify 1`.
- **`feedback_loop` (Feedback Loop — Rare, Both):** Clash on the Hot Move: `2` Tension pips, `+1 Charge`, and heal `1` (max `2`/duel).
- **`prism_counter` (Prism Break — Uncommon, Player):** Beat foe Hot Move: seal that move for `1` turn and heal `1` (max `2`/duel).
- **`static_cloak` (Static Cloak — Common, Rival):** Takes `-1` damage from Cold wins, `+1` extra damage from Hot wins—compresses both sides onto the live wire.
- **`short_circuit` (Short Circuit — Rare, Rival):** Wins with the Hot Move apply `Bleed 2`.
- **`relic_tuning_fork` (Tuning Fork — Signature Relic, Player):** Start duels with **+1 Charge** (capped at `3`, claiming initial Polarity—so it scales onto `880V` and Boss Phase 1 as `Charge 2` instead of being wasted). First Hot Move win each duel: `+1` damage and heal `1`.

### Six New Build-Defining Boons
- **`arc_flash` (Arc Flash — Common, Both):** Win at `Charge 2` or higher: `+1` damage regardless of move.
- **`surge_breaker` (Surge Breaker — Uncommon, Player):** Take `3+` damage: gain `Fortify 1` and `+1 Charge`, turning heavy hits into counter-discharge fuel.
- **`phantom_signal` (Phantom Signal — Uncommon, Player):** **Polarity Hijack**—win while foe holds the wire (`duel.owner === foeSide`): `+1` damage and `+1 Charge` (100% public state, priced cleanly in `payoff()`).
- **`tesla_coil` (Tesla Coil — Rare, Both, Unlockable):** Ground a Hot Move at `Charge 2+`: apply `Bleed 2`.
- **`phase_shift` (Phase Shift — Rare, Player, Unlockable):** Win with the Cold move (neither player used Hot): `+1` damage and keep Charge (no `-1` Cold bleed).
- **`volt_siphon` (Volt Siphon — Uncommon, Rival):** Win at `Charge 2+`: heal `1` (max `2` per duel).

### Smart Counter-Drafting (`draftMult`)
At every bonfire, Neon weights Neon-suite boons (`×1.45` baseline) and adapts dynamically to the player's build, tags, HP, and run counters (`neonHot`, `neonGround`):
- Against **Hot-heavy players** (`live_wire`, `arc_flash`, `relic_tuning_fork`, or `3+` Hot wins), Neon heavily prioritizes `ground_fault` (`×2.4`), `tesla_coil` (`×2.1`), and `static_cloak` (`×1.6`).
- Against **Ground-punish players** (`ground_fault`, `prism_counter`, `surge_breaker`, or `3+` Grounds), Neon prioritizes `short_circuit` (`×2.0`), `volt_siphon` (`×1.9`), and `arc_flash` (`×1.7`).
- When the player is **low HP** (`ev.lowHp`), Neon leans into finishers (`arc_flash`, `short_circuit`, `×1.7`).
- Against **Tension/Clash builds** (`TEN >= 2` or `CHA >= 2`), Neon prioritizes `feedback_loop` and `volt_siphon` (`×1.8`).

---

## 3. Three-Phase Boss Fight: The Prism Altar (Duel 7)

Duel 7 escalates across three distinct phases, each altering the circuit rules, arena atmosphere, boss rule card, and procedural soundtrack:

| Phase | Name | HP / Heal | Hot Bonus | Circuit Rules | Music & Atmosphere |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Phase 1** | **The Showman** | `6` HP | `+1` | Starts at `Charge 1`; innate `live_wire`; classic Prism Nave lighting. | `neon_boss` — crisp synth-duel opener. |
| **Phase 2** | **Overclock** | `6` HP (`+3` heal) | `+2` | Tension floor `1`, starts at `Charge 2`; **Overclock Circuit** (`circuitMode: 'overclock'`): *any* clash snaps Charge straight to `3`; mask shatters into cyber-glare (`neon2`, `witch: true`). | `neon_boss2` — accelerated tempo, red/lime strobe accents. |
| **Phase 3** | **High Voltage** | `6` HP (`+3` heal) | `+2` | Tension floor `2`, `Charge Floor 1`, starts at `Charge 3`, Called Shots enabled; **Apex Circuit** (`circuitMode: 'apex'`): every Called Shot (hit or miss) adds `+1 Charge`; moves swap visual slots. | `neon_boss3` — custom 144 BPM D-Phrygian/minor procedural climax cue; crimson-gold Prism Equalizer at full intensity, crackling 1px lightning arcs across both Gothic arches. |

---

## 4. Handcrafted Pixel Art, Reactive Arena & HUD (`180×320`)

- **Custom Procedural Arena (`R.Art.registerArena('neon_nave', ...)`):**
  - Baked architectural canvas via `R.Pix`: vaulted cyber-gothic nave arches, central Prism Altar monolith, dual flanking plasma pylons, electric braziers, and a conductive floor bus.
  - Zero-allocation dynamic render pass reacting frame-by-frame to `charge` (`0..3`), `owner` (`p`/`r`/neutral), `tension`, `bossPhase`, and `gutter`:
    - **7-Bar Central Prism Equalizer:** Oscillates with Charge and shifts palette from deep violet/cyan (Phase 1) to hot lime/amber (Phase 2) to crimson-gold-cream overdrive (Phase 3).
    - **Floating Diamond Core & Laser Sightlines:** Emits converging prism beams framing the duelists.
    - **Flanking Pylon Plasma Gauges:** Fill vertically with live Charge pips.
    - **Directional Floor Voltage Conduit:** Pulses light packets toward the current Polarity holder (`YOU` or `IT`).
    - **Crackling 1px Pixel-Art Lightning Arcs:** Leap from the core across both arches at `Charge 2+` and peak during Overload/Phase 3.
- **Upgraded Custom Sprites:**
  - `title_mask_neon` (`64×64` procedural prism visor mask for the Title Carousel).
  - `mask_neon` (`12×14` combat/dossier icon) and `bonfire_neon` (`32×32` cloaked rival with glowing visor and live antenna at the bonfire).
- **Unified Capacitor Duel HUD (`drawArenaHud`) & Move Overlays (`drawButtonOverlay`):**
  - Dual-row top telemetry bar displaying `HOT: <MOVE> +N [MAX]` above `[OWNER] [PIP1] [PIP2] [PIP3] GND +N` with clean 1px padding and zero overlap with duel HP/Tension bars.
  - Tactical button overlays placed cleanly at the **top-left corner** of move buttons so built-in top-right beats-who icons stay 100% unobstructed:
    - Hot button: lime-green corner sparks and in-place `+N` (upgrades to high-contrast crimson/white & violet/lime `+3!` at Charge 3 Overload).
    - Counter button: compact cyan `+N` Ground Discharge preview badge (`12×9` at `x+4`, clearing the `20×20` move icon by 2px).
    - Cold button (with `phase_shift`): compact violet `+1` control badge (`12×9` at `x+4`, zero icon overlap).
- **Custom Particle FX & Hit Juice:**
  - Registered custom `prismArc` and `groundZap` particle kinds via `R.FX.registerKind` (fixing the SDK `ORDER` registration gap in `src/art/fx.js`).
  - `onPresent` triggers tailored screen flashes, shakes, directional bursts, custom SFX, and crisp callouts (`GROUND SLAM!`, `GROUND +N`, `OVERLOAD!`, `PRIMED +1`, `ARC +1!`, `ARC MAX!`), with Charge 3 Overload cleanly superseding the default `OVERCLOCK!` float/SFX so callouts never stack.

---

## 5. Procedural Web Audio

- Fixed the SDK `R.Audio.registerSfx` / `registerMusic` / `sfxNames` plumbing in `src/audio/audio.js` and exposed a clean `H_API` synth helper bag to registered cues (strictly compatible with `tools/test_audio.js` and Classic audio).
- **Custom SFX:**
  - `neon_ground`: High-voltage downward pitch sweep + crunchy harmonic discharge + crisp sub-thump.
  - `neon_overload`: Rising dual-detuned sawtooth surge + bright FM bell chime + filtered noise burst.
  - `neon_arc`: Snappy resonant electric crackle for Hot Clashes and Phase 2 Overclock spikes.
- **Custom Boss Phase 3 Climax Music (`neon_boss3`):**
  - 144 BPM D-Phrygian multi-layered synth cue (strictly diatonic in `{0, 1, 3, 5, 7, 8, 10}` with zero out-of-scale dissonance) featuring a driving 16th-note pulse bass, syncopated neon arp ostinato, cutting square/saw lead melody, FM cathedral bells, and crisp synthesized percussion—verified cleanly against the full strict `tools/test_audio.js` harness (including pitch-class scale assertions, odd-option fuzzing, suspend/resume, and 120s leak checks) with `364 passed, 0 failed`.

---

## 6. Reactive Personality & 4-Tier Voltage Ladder

- **Reactive Voice:** All ASCII-clean, sharp rival voice lines reacting specifically to:
  - Getting Grounded (`GROUND +N` / `GROUND SLAM!`), eating an Overload Surge, clashing into Arc Max, and playing Cold control.
  - Bonfire counter-draft picks tailored to the player's archetype.
  - Cross-run memory (`hotWins`, `grounds`, `overloads`, highest Voltage Tier cleared).
- **4 Escalating Voltage Tiers (`AMPS`):**
  1. **`100V` — Live Wire** *(open immediately)*: Standard 3-pip Capacitor rules, `hotBonus +1` (duels 1–6), `chargeFloor 0`.
  2. **`220V` — Overdrive** *(open immediately)*: `hotBonus +2`, Tension floor `1` from Duel 4+, `+1` Rival HP from Duel 5+.
  3. **`440V` — High Voltage** *(unlocks on 1st Neon victory)*: `hotBonus +2` & `Focus 1` on Hot wins, Rival starts armed at Duel 1 (`headStart`), Tension floor `1` from Duel 4+, `+1` Rival HP from Duel 5+, Called Shots from Duel 5+.
  4. **`880V` — Arc Reactor** *(prestige tier; unlocks by clearing `440V`)*: Starts every duel at `Charge 1`, `chargeFloor 1` from Duel 4+, `hotBonus +2` & `Focus 1`, Tension floor `1` from Duel 3+, Called Shots from Duel 4+, `+1` Rival HP from Duel 4+, `-1` bonfire heal, `headStart`.
- **5 Progression Unlocks:** `relic_tuning_fork`, `mask:neon`, `arena:neon_nave`, `boon:phase_shift` (beat `220V+`), and `boon:tesla_coil` (ground 10 Hot Moves across runs).

---

## 7. Balance Verification (`tools/sim.js`)

Command run across all four Voltage Tiers (`--seeds 4 --runs 80 --unlocks all --no-combos --set rival=neon --set tier=<1..4>` — 320 runs per bot per tier, **10,240 runs total**):

### Tier 1 — `100V` (Live Wire)
| Bot | Win % | Reach | Turns/Duel | Lock % | D7 W \| A |
| :--- | ---: | ---: | ---: | ---: | :--- |
| `guard` | `0.0%` | 1.94 | 10.59 | `0.00%` | `0/0` (n/a) |
| `cycle` | `0.0%` | 2.11 | 9.03 | `0.00%` | `0/0` (n/a) |
| `wsls` | `0.0%` | 3.10 | 8.48 | `0.00%` | `0/9` (`0.0%`) |
| `truster` | `0.0%` | 3.19 | 6.94 | `0.00%` | `0/0` (n/a) |
| `habit` | `4.1%` (`4.2%` @ 8s) | 5.65 | 7.17 | `0.00%` | `13/102` (`12.7%`) |
| `uniform` | `11.9%` (`12.8%` @ 8s) | 5.23 | 6.13 | `0.00%` | `38/97` (`39.2%`) |
| `mixer` | `27.5%` (`26.6%` @ 8s) | 6.08 | 6.11 | `0.00%` | `88/152` (`57.9%`) |
| `adaptive` | **`27.5%` (`30.2%` @ 8s)** | **6.61** | **5.79** | **`0.00%`** | **`88/173` (`50.9%`)** |

### Tier 2 — `220V` (Overdrive)
| Bot | Win % | Reach | Turns/Duel | Lock % | D7 W \| A |
| :--- | ---: | ---: | ---: | ---: | :--- |
| `guard` | `0.0%` | 1.83 | 9.85 | `0.00%` | `0/0` (n/a) |
| `cycle` | `0.0%` | 2.08 | 8.38 | `0.00%` | `0/0` (n/a) |
| `wsls` | `0.0%` | 2.99 | 7.75 | `0.00%` | `0/4` (`0.0%`) |
| `truster` | `0.0%` | 2.99 | 6.40 | `0.00%` | `0/0` (n/a) |
| `habit` | `1.9%` | 5.21 | 6.35 | `0.00%` | `6/57` (`10.5%`) |
| `uniform` | `8.8%` | 5.12 | 5.63 | `0.00%` | `28/88` (`31.8%`) |
| `mixer` | `23.1%` | 5.69 | 5.69 | `0.00%` | `74/134` (`55.2%`) |
| `adaptive` | **`25.3%`** | **6.40** | **5.19** | **`0.00%`** | **`81/160` (`50.6%`)** |

### Tier 3 — `440V` (High Voltage)
| Bot | Win % | Reach | Turns/Duel | Lock % | D7 W \| A |
| :--- | ---: | ---: | ---: | ---: | :--- |
| `guard` | `0.0%` | 1.69 | 9.39 | `0.00%` | `0/0` (n/a) |
| `cycle` | `0.0%` | 1.93 | 7.92 | `0.00%` | `0/0` (n/a) |
| `wsls` | `0.0%` | 2.66 | 7.46 | `0.12%` | `0/0` (n/a) |
| `truster` | `0.0%` | 2.82 | 6.13 | `0.00%` | `0/0` (n/a) |
| `habit` | `1.3%` | 4.97 | 6.29 | `0.00%` | `4/40` (`10.0%`) |
| `uniform` | `7.2%` | 4.77 | 5.59 | `0.06%` | `23/68` (`33.8%`) |
| `mixer` | `14.4%` | 5.19 | 5.71 | `0.00%` | `46/103` (`44.7%`) |
| `adaptive` | **`22.8%`** | **6.26** | **5.13** | **`0.00%`** | **`73/152` (`48.0%`)** |

### Tier 4 — `880V` (Arc Reactor)
| Bot | Win % | Reach | Turns/Duel | Lock % | D7 W \| A |
| :--- | ---: | ---: | ---: | ---: | :--- |
| `guard` | `0.0%` | 1.69 | 8.96 | `0.00%` | `0/0` (n/a) |
| `cycle` | `0.0%` | 1.93 | 7.42 | `0.00%` | `0/0` (n/a) |
| `wsls` | `0.0%` | 2.56 | 7.31 | `0.00%` | `0/1` (`0.0%`) |
| `truster` | `0.0%` | 2.87 | 5.70 | `0.00%` | `0/0` (n/a) |
| `habit` | `0.0%` | 4.64 | 5.97 | `0.00%` | `0/27` (`0.0%`) |
| `uniform` | `5.3%` | 4.59 | 5.17 | `0.00%` | `17/66` (`25.8%`) |
| `mixer` | `11.3%` | 5.02 | 5.12 | `0.00%` | `36/91` (`39.6%`) |
| `adaptive` | **`22.5%`** | **6.14** | **4.79** | **`0.05%`** | **`72/143` (`50.3%`)** |

**Key Balance Takeaways:**
- **0 Rival coercions** and **0 illegal moves** across all 10,240+ runs.
- Predictable/spammer bots (`guard`, `cycle`, `wsls`, `truster`) are crushed at **0.0%** across every single tier.
- Clear skill ladder on every tier: `habit < uniform < mixer < adaptive` (on Tier 1, 8-seed / 640-run verification confirms `4.2% < 12.8% < 26.6% < 30.2%`, reach `6.72`).
- Smooth, meaningful tier escalation: `adaptive` overall win rate steps down cleanly (`30.2% -> 25.3% -> 22.8% -> 22.5%`) while Duel 7 win-given-arrival stays tightly balanced inside **`48.0%–50.9%`** across all four tiers.
- Clash locks remain near zero (`0.00%–0.12%`).

---

## 8. Live Browser Playtest (`360×640` & `420×820` Portrait)

Served `index.html` locally via `node tools/serve.js` (`http://localhost:4173/index.html`) and inspected in headless Chromium at both exact `360×640` (`180×320` internal buffer) and `420×820` mobile portrait viewports across Title Carousel, Setup/Voltage Tier selection, Duel 1 HUD (`Charge 3` + Deathblow letterbox), Bonfire Counter-Draft, Duel 7 Phase 3 (`High Voltage`), Victory, and Neon Dossier:
- **0 console errors, 0 uncaught page errors.**
- **Visual polish issues caught and fixed during playtest:**
  1. Initial `MAX` and `+3` move button badges overlapped the built-in top-right beats-who icons and later clipped the `20×20` move icon / bled black text into the black badge border on blink -> compacted badges to `12×9` (`+N`) and `15×9` (`+3!`) at `x+4` with high-contrast crimson/white & violet/lime blink (zero icon overlap, zero border bleed).
  2. Deathblow 6px letterbox (`S.bars`) sliced the top border of `drawArenaHud` on `180×320` -> shifted `drawArenaHud` dynamically to `L.arenaY + Math.max(4, Math.ceil(S.bars || 0) + 1)`.
  3. On `180×320`, the floating diamond prism core was half-buried behind the Capacitor HUD rail -> clamped `coreBaseY` cleanly below the HUD (`Math.max(76, floorY - 108)`) and capped equalizer bars below the core.
  4. Unlocked `880V` tier detail panel still showed the lock hint -> updated `amp_880.line` to an unlocked meltdown taunt; fixed missing apostrophe in `neon_ground_10`.
- Rebuilt `index.html` and re-verified screenshots at both `360×640` and `420×820`; all scenes render crisply with zero clipping or overlap.

---

## 9. Files Touched

- `src/rivals/neon/rules.js` — Complete pure-logic rebuild: Shared 3-Pip Capacitor, Polarity, Ground Discharge/Slam, Overload Surge, 12 boons + upgraded `relic_tuning_fork`, `draftMult` counter-drafting, 3-phase Prism Altar boss, 4 Voltage Tiers (`100V`–`880V`), 5 unlocks, and `R.Text.registerRival` copy.
- `src/rivals/neon/present.js` — Complete presentation rebuild: reactive `neon_nave` procedural arena, custom sprites (`title_mask_neon`, `mask_neon`, `bonfire_neon`), unified Capacitor HUD & non-overlapping button overlays, custom `prismArc`/`groundZap` FX + `onPresent` juice, custom SFX (`neon_ground`, `neon_overload`, `neon_arc`) & Phase 3 music cue (`neon_boss3`), and reactive voice lines.
- `src/art/fx.js` — Fixed `R.FX.registerKind` to also push custom particle kinds onto `ORDER` so custom kinds update and render safely.
- `src/audio/audio.js` — Fixed `R.Audio.registerSfx` / `sfxNames` (`S`/`M` maps instead of undefined `SFX`) and passed a clean synth helper bag (`H_API`) to custom registered SFX/music callbacks.
- `src/game/run.js` — Added optional, rival-agnostic `rv.healOf(run, base)` and `rv.onRecord(run, meta, result, sealed)` hooks (zero effect on Classic).
- `src/scenes/duel.js` — Added optional, rival-agnostic presentation hooks (`pr.updateBgOpts`, `pr.onPresent`, `pr.customHotHud`) and 4-bar tier pips (zero effect on Classic; preserves all `test_rules.js` anchors).
- `tools/test_combat.js` — Added unit tests covering all 6 new Neon boons, Capacitor Ground Discharge / Overload Surge, `payoff()` pricing fidelity, and Tier 4 (`880V`) behavior.
- `tools/playtest/play.js` & `tools/playtest/mirror.json` — Mirrored Neon `onPresent` float text (`ARC +1!`, `ARC MAX!`, `GROUND +N`, `GROUND SLAM!`, `OVERLOAD!`) in `present()` and refreshed the `src/scenes/duel.js:present` mirror pin (`72/72`).
- `index.html` — Rebuilt self-contained offline bundle via `node tools/build.js` (`~701.4 KB`, well under the `2.5 MB` budget).
- `RIVAL_CHANGELOG.md` — This design manifesto, balance report, and changelog.
