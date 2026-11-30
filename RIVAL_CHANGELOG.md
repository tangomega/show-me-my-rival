# RIVAL CHANGELOG — NEON HIGH

**NEON HIGH** is a new, selectable rival added alongside the **Original** rival in *Show Me My Rival*. Both rivals live side-by-side on the title screen, share the core Strike / Guard / Feint sealed-commit combat loop and 7-duel bonfire draft structure, and keep completely separate persistent AI brains (`brain` vs `neonBrain`) and progression records.

---

## 1. Design Vision & Core Experience

Where the Original rival is a cold, gothic porcelain inquisitor that punishes habits in dim candlelight, **NEON HIGH** is an electric cathedral showman: faster, louder, higher-variance, and obsessed with risk-reward mind games.

Every addition was designed around three goals:
1. **Preserve the core loop and fairness invariants.** Simultaneous sealed moves before player input lights up, non-fixed stance honesty (`0 < h < 1`), tension/clash/Deathblow, Guard Break, and the 7-duel counter-draft all remain intact. Classic runs stay bit-for-bit identical to baseline.
2. **Create a distinct strategic tension every single turn.** The **Overclock / Hot Move** system creates a moving focal point that both fighters can exploit—or bait.
3. **Maximize replayability from run 1.** Players can immediately toggle **ORIGINAL** vs **NEON HIGH** on the title screen, choose between **100V Live Wire** and **220V Overdrive** before Duel 1, and unlock **440V High Voltage** plus an exclusive relic, mask, and arena on their first Neon High victory.

---

## 2. Mechanics & Counterplay

### The Overclock / Hot Move System (`src/game/combat.js`, `src/game/run.js`)
- On every Neon High turn, one of the three moves (`Strike`, `Guard`, or `Feint`) is designated the **Hot Move**, displayed in the top-center `HOT: <MOVE> +1/+2` banner and echoed with a glowing `+1`/`+2` badge directly on the matching move button.
- **Reward:** Winning an exchange using the Hot Move deals bonus damage (`+hotBonus`: `+1` at 100V, `+2` at 220V/440V or Prism Phase 2+) and emits an `OVERCLOCK!` surge (`+1 Focus` on top at 440V).
- **Dynamic Rebound & Rotation:**
  - After a **decisive exchange**, the Hot Move rebounds to the **losing move** (`res.hotAfter = loserMove`), constantly shifting the spotlight so neither fighter can camp one option.
  - After a **clash**, the Hot Move rotates clockwise to `BEATS[move]`, preventing stale mirror loops.
- **Why this works:** Because `R.Combat.payoff(duel)` automatically prices `duel.hot` and `duel.hotBonus` without mutating state, Neon High's brain naturally weighs Hot Move greed against Nash equilibrium counterplay. Players face a constant three-way read: *ride the Hot Move for burst*, *bait Neon High onto the Hot Move and counter it*, or *clash it to shift the board*.

### Neon-Exclusive Boons & Unlockable Relic (`src/game/boons.js`)
Six new boons appear exclusively in Neon High runs (filtered out of Classic pools via `boon.rival === 'neon'`), plus one unlockable Neon relic:

| ID | Name | Rarity | Side | Effect & Design Rationale |
|---|---|---|---|---|
| `live_wire` | Live Wire | Common | Both | **Win with the Hot Move: gain Focus 1.** Snowballs aggressive Hot Move reads into follow-up burst. |
| `ground_fault` | Ground Fault | Uncommon | Both | **Beat the Hot Move: +1 damage and gain Fortify 1.** Direct counter-play tool that rewards baiting and punishing Hot Move greed. |
| `feedback_loop` | Feedback Loop | Rare | Both | **Clash on the Hot Move: 2 Tension pips and heal 1 (2/duel).** Turns high-risk Hot Move mirrors into momentum spikes. |
| `prism_counter` | Prism Break | Uncommon | Player | **Beat foe Hot Move: seal that move 1 turn, heal 1 (2/duel).** High-skill counter-draft option against an aggressive Neon High build. |
| `static_cloak` | Static Cloak | Common | Rival | **Takes -1 from non-Hot wins, +1 from Hot wins.** Forces the player to engage with the Hot Move spotlight rather than ignoring it. |
| `short_circuit` | Short Circuit | Rare | Rival | **Wins with the Hot Move apply Bleed 2.** Escalates the threat of leaving Neon High's Hot Move uncontested. |
| `relic_tuning_fork` | Tuning Fork | Rare (Relic) | Player | **First Hot Move win each duel: +1 dmg and heal 1.** Unlocked on first Neon High win (`neon_first_win`); gives replay runs a distinct opener. |

---

## 3. Rival AI, Escalation & 3-Phase Boss Fight

### Separate Persistent Brain & Counter-Drafting (`src/main.js`, `src/game/run.js`)
- Neon High maintains its own persistent `R.Brain` instance (`neonBrain` in save data) and its own **NEON DOSSIER** view, so habits you form against the Original rival do not bleed into Neon High—and vice versa.
- At bonfires, Neon High counter-drafts with bias toward `static_cloak`, `short_circuit`, `live_wire`, `ground_fault`, and `feedback_loop` so its build directly interacts with the Overclock economy.
- Neon High's duel curve is brisker and punchier (HP `6, 7, 7, 8, 8, 9`, exploit scaling `0.34 -> 1.0`, honesty `0.94 -> 0.42`, never fixed at `0` or `1`).

### Duel 7: The Prism Altar (`NEON_BOSS`, 3 Phases)
1. **Phase 1 — The Showman (HP 6):** Standard Neon High form (`neon` sprite), Hot Move `+1`, innate `live_wire`, rule card `neon_showman`.
2. **Phase 2 — Overclock (HP 5, +3 player heal):** Visor shatters into afterimage form (`neon2` sprite, cyan/witchfire trail), `neon_boss2` music, Hot Move upgrades to **`+2`**, **Tension floor 1** (Embers stay lit), rule card `neon_overclock`.
3. **Phase 3 — High Voltage (HP 5, +3 player heal):** Full overdrive: **Tension floor 2**, **Called Shot** active every 3rd turn (`turn % 3 === 2`), Hot Move `+2` + `+1 Focus` on Hot wins, rule card `neon_voltage`.

---

## 4. Replayability: The Circuit (Voltage Tiers) & Unlocks

Before starting any Neon High run (`src/scenes/relic.js`), players dial in **THE CIRCUIT**:
- **100V · Live Wire** *(unlocked immediately)*: Hot Move `+1` damage. Accessible, fast-paced introduction to the Overclock loop.
- **220V · Overdrive** *(unlocked immediately)*: Hot Move **`+2` damage**, **Tension floor 1** from Duel 4 onward, and `+1` Rival HP in late duels. Gives experienced players immediate escalation on day one.
- **440V · High Voltage** *(unlocked upon first Neon High victory)*: Hot Move **`+2` damage and `+1 Focus`**, **Called Shot** live from Duel 1, and `+1` Rival HP across Duels 2–6.

### First-Win Unlock Bundle (`neon_first_win`)
Defeating The Prism Altar at any Voltage unlocks:
1. **440V High Voltage** tier on the Circuit selector.
2. **Tuning Fork** (`relic_tuning_fork`) starting relic for Neon runs.
3. **Neon Visor** (`neon`) mask usable in Settings.
4. **Neon Nave** (`neon_nave`) arena usable in Settings.

---

## 5. Visuals, Audio & Personality

- **Pixel Art & Palette (`src/art/sprites.js`, `src/art/icons.js`, `src/art/backgrounds.js`, `src/art/fx.js`):**
  - Reuses the existing 31-color palette without adding external assets or exceeding the single-file size budget (`646,424` bytes, under the 650 KB warning threshold).
  - Authoring includes `FACE.neon` visor mask, `NEON_MAP` ultraviolet/cyan/witchfire fighter remap, `neon` & `neon2` (2-px cyan/witchfire afterimage) sprite sets, `title_mask_neon` (64×64), `bonfire_neon` (32×32), `mask_neon` (12×14), `'neon_nave'` arena (ultraviolet stained glass, purple floor shaft, electric green-cyan candles), neon title styling, and `'volt'` electric spark particles.
- **Procedural Audio (`src/audio/audio.js`):**
  - Added electric **`volt`** SFX for selector toggles, Voltage clicks, and Overclock surges.
  - Added three synth-cathedral procedural music cues: **`neon_drone`** (duels 1–6), **`neon_boss`** (Prism Phase 1), and **`neon_boss2`** (Prism Phases 2–3), all verified against the strict Web Audio mock (`335/335` checks passing).
- **Voice & Taunts (`src/text/taunts.js`, `src/text/dossier.js`):**
  - Over 65 original Neon High taunt lines (`neon_*` and `boss_neon_prism_*`) reacting to Voltage tiers, Hot Move hits, Hot Move counters, Called Shots, guard breaks, bonfires, victories, and defeats—giving Neon High an upbeat, theatrical challenger voice distinct from the Original rival's dry menace.
- **UI & Scene Flow (`src/scenes/title.js`, `src/scenes/relic.js`, `src/scenes/duel.js`, `src/scenes/bonfire.js`, `src/scenes/death.js`, `src/scenes/victory.js`, `src/scenes/dossier.js`, `src/scenes/_common.js`):**
  - Live **ORIGINAL | NEON HIGH** selector directly on the Title screen (instantly switches mask, backdrop, sparks, and tagline).
  - Circuit Voltage picker on the pre-run screen; `HOT: <MOVE>` banner, glowing button badge, Voltage pips, and Circuit ledger page in duels; Neon Nave / Neon Visor / Neon Dossier continuity across bonfire, death, victory, and dossier screens.

---

## 6. Headless Balance & Verification Results

Headless simulations (`tools/sim.js`, 4 seeds × 80 sequential runs = 2,560 runs per Voltage tier, all unlocks enabled, zero Rival coercions):

| Bot Profile | 100V Live Wire | 220V Overdrive | 440V High Voltage |
|---|---|---|---|
| `guard` (spammer) | 0.0% | 0.0% | 0.0% |
| `cycle` (predictable) | 0.0% | 0.0% | 0.0% |
| `wsls` (reactive) | 0.0% | 0.0% | 0.0% |
| `truster` (always trusts stance) | 0.0% | 0.0% | 0.0% |
| `habit` (biased habits) | 3.8% | 2.5% | 0.9% |
| `uniform` (random) | 14.4% | 8.1% | 7.5% |
| `mixer` (Nash equilibrium) | 26.6% | 20.0% | 17.5% |
| `adaptive` (reads stance + Hot Move) | **35.3%** | **29.7%** | **26.3%** |
| `adaptive` Duel 7 win \| arrival | 57.7% | 58.3% | 55.6% |
| `adaptive` mean turns / duel | 6.04 | 5.30 | 5.36 |
| `adaptive` clash-lock rate | 0.00% | 0.00% | 0.00% |

All Classic baseline digests (`unmasked`, `three_faced`, `hours`, `reflection` at stakes 0 and 7) and `sealtrace` remain 100% bit-for-bit identical to `tools/baseline.json`.

---

## 7. Files Touched

- **Game Rules & AI Integration:** `src/game/boons.js`, `src/game/combat.js`, `src/game/run.js`, `src/main.js`
- **Art, Particles & Audio:** `src/art/backgrounds.js`, `src/art/fx.js`, `src/art/icons.js`, `src/art/sprites.js`, `src/audio/audio.js`
- **Text & Personality:** `src/text/taunts.js`, `src/text/dossier.js`
- **Scenes & UI:** `src/scenes/_common.js`, `src/scenes/title.js`, `src/scenes/relic.js`, `src/scenes/duel.js`, `src/scenes/bonfire.js`, `src/scenes/death.js`, `src/scenes/victory.js`, `src/scenes/dossier.js`
- **Compiled Single-File Build:** `index.html`
- **Contracts, Tooling & Tests:** `INTERFACES.md`, `tools/check_text.js`, `tools/sim.js`, `tools/test_audio.js`, `tools/test_combat.js`, `tools/test_rules.js`, `tools/test_scenes.js`, `tools/playtest/play.js`, `tools/playtest/mirror.json`, `RIVAL_CHANGELOG.md`
