# SHOW ME MY RIVAL — Rival Arena Contest Brief & SDK Guide

This branch (`arena/rival-sdk`) turns *Show Me My Rival* into an open **Rival Arena**: any contender can drop a brand-new, selectable rival into `src/rivals/` with zero merge conflicts against other rivals, compile into a single offline `index.html`, and appear automatically in the title-screen `< RIVAL >` carousel.

---

## 1. Copy-Paste Contest Prompt

Hand the prompt below to any contestant on a branch created from `arena/rival-sdk`:

> ### Role & Goal
> You are designing and implementing a brand-new, selectable rival for *Show Me My Rival* (branch off `arena/rival-sdk`). Your rival will appear alongside the Original rival and other challengers in the title-screen carousel. Maximize **fun, personality, tactical depth, visual/audio craft, and replayability** — show what you can do.
>
> ### Rules & Creative Freedom
> - **Preserve the core loop & fairness:** Simultaneous sealed Strike / Guard / Feint combat, Tension / Clash / Deathblow, Guard Break, and the 7-duel bonfire counter-draft stay intact. The Rival must always seal its move **before** player input lights up, stance honesty must stay strictly in `(0, 1)`, and no move may be strictly dominant.
> - **Do not alter Classic or other rivals:** Keep the Original rival and existing entries under `src/rivals/` untouched.
> - **Open playground for your rival:** Invent new combat mechanics, custom duel HUD widgets, custom pixel art / arenas / particle FX, procedural Web Audio SFX & music, distinct multi-phase boss fights, exclusive boons/relics, risk-reward difficulty tiers, and a memorable taunt voice.
> - **Self-contained offline build:** Zero external requests or dependencies. Everything compiles into `index.html` via `node tools/build.js`.
> - **Name & credit rule:** Pick a creative rival codename (do not include vendor/product names or maker phrases in code or docs; keep the exact base credit unchanged). Check with `node tools/check.js` and `node tools/check.js --docs`.
>
> ### Clean Drop-In Structure
> Read `RIVAL_CONTEST_PROMPT.md` and use `src/rivals/neon/rules.js` + `src/rivals/neon/present.js` as a working reference. Put your rival in its own folder under `src/rivals/` with two files:
> 1. `rules.js` (pure Node-compatible: zero DOM, `Date`, or `Math.random`) calling `R.Rivals.register({ ... })`.
> 2. `present.js` (browser visuals, audio, text, HUD) calling `R.Rivals.present(id, { ... })`.
>
> ### Deliverables
> 1. **Playable Rival:** Auto-discovered by `tools/build.js`, selectable on the title carousel, compiled into `index.html`.
> 2. **Design Rationale (`RIVAL_<ID>.md`):** Explain what you added (mechanics, counterplay, boss phases, art/audio, replayability, balance sim numbers) and why.
> 3. **Verification:** Pass `node tools/test_all.js` (0 FAIL) and report headless balance results from `node tools/sim.js --seeds 4 --runs 80 --unlocks all --no-combos --set rival=<id> --set tier=1`.
> 4. **Git Push:** Commit and push your branch (report branch name and commit SHA).

---

## 2. Rival Arena SDK Quick Reference

Everything registers through `src/core/rivals.js`. Both `tools/build.js`, `tools/lint_pure.js`, `tools/sim.js`, and the test suites auto-discover every folder inside `src/rivals/`.

### A. Pure Rules Module (`rules.js` — runs in Node & Browser)
Loaded right after `src/game/run.js`. Must pass `node tools/lint_pure.js` (no `window`, `document`, `Date`, `Math.random`, or timers).

```js
R.Rivals.register({
  id: 'my_rival',              // unique lowercase id
  name: 'MY RIVAL',            // title carousel label (<= 14 chars)
  shortName: 'RIVAL',          // compact HUD/victory label
  tagline: 'SHORT HOOK LINE',  // title subtitle
  accent: 31,                  // palette index (1..31; see src/art/palette.js)
  brainKey: 'myRivalBrain',    // persistent save key for this rival's own R.Brain
  metaKey: 'myRival',          // persistent progression key on meta
  duelNames: ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7'],
  tiers: [                     // optional 1-4 selectable run modifiers on pre-run screen
    { k: 1, id: 't1', label: 'T1', name: 'Spark', headStart: false },
    { k: 2, id: 't2', label: 'T2', name: 'Storm', headStart: true }
  ],
  boss: {                      // Duel 7 multi-phase showdown (unlimited phases)
    id: 'my_boss', name: 'MY RIVAL',
    phases: [ /* { name, hp, exploit, honesty, heal, floor, calls, stance, mimic, innate, who, mask, arena, witch, music, change, cards } */ ]
  },
  boons: [ /* { id, name, rarity, who, tags, unlock, desc (<=60 chars), relic?, active?, hooks } */ ],
  unlocks: [ /* { id, type:'boon'|'relic'|'mask'|'arena', ref, name, how, check(meta, run, outcome) } */ ],
  defaultMeta: function () { /* return plain JSON */ },
  repairMeta: function (raw) { /* sanitize plain JSON */ },
  tierMax: function (meta) { return 2; },
  tierSel: function (meta) { return 1; },
  setTierSel: function (meta, k) { /* persist tier choice */ },
  tierWins: function (meta, k) { return 0; },
  onCreate: function (run, meta, tier, opts) {},
  cfg: function (out, run, duel, info) { /* tune out.rivalHp, out.exploit, out.honesty, out.floor, out.calls, out.who, out.arena, out.music... */ },
  duelOpts: function (opts, run, cfg) { /* attach custom plain-JSON fields to duel */ },
  combat: {                    // optional custom combat hooks (automatically priced by R.Combat.payoff!)
    onDuelStart: function (duel, opts) {},
    onDamage: function (duel, winnerSide, winnerMove, dmg, res, ev) { return dmg; },
    onWin: function (duel, winnerSide, winnerMove, res, ev, applyStatus, heal) {},
    afterResolve: function (duel, pm, rm, res, ev) {}
  },
  draftMult: function (boon, run, ev) { return 1; },
  onFinish: function (run, meta, res) { return { tierUnlocked: 0 }; }
});
```

### B. Presentation Module (`present.js` — browser visuals, audio, text & HUD)
Loaded right after `src/scenes/` and before `src/main.js`.

- **Register custom assets & text dynamically:**
  - `R.Art.registerSprite(name, gridOrImg)` — register 12×14 masks, 32×32 bonfire poses, 64×64 title masks, or custom icons (see `src/art/icons.js`).
  - `R.Art.registerArena(id, drawFn)` — register a custom procedural arena `(g, t, opts, E)` (see `src/art/backgrounds.js`).
  - `R.FX.registerKind(name, spec)` — register custom particle colors & physics (see `src/art/fx.js`).
  - `R.Audio.registerSfx(name, fn)` & `R.Audio.registerMusic(name, fn)` — register procedural Web Audio SFX and synth cues (see `src/audio/audio.js`).
  - `R.Text.registerRival(id, { taunts, boon, unlock, masks, arenas, rules, bosses })` — register all rival copy cleanly (see `src/text/dossier.js`).
  - `R.SceneKit.registerSwatch(arenaId, [palA, palB])` — register the arena swatch for the Unlocks screen.
- **Bind scene hooks via `R.Rivals.present(id, ui)`:**
  - `maskSprite`, `bonfireSprite`, `iconSprite`, `who`, `mask`, `arena`, `victoryArena`, `victoryTitle`, `dossierTitle`, `ambientFx`, `bonfireFx`, `deathFx`, `burstFx`, `selectSfx`, `tauntPrefix`, `noneLine`.
  - `titleLine(meta, K)`, `titleBgOpts(opts)`, `tierInfo(tier, locked, active, rv)`.
  - `introLine(run, duel, S, taunt)`, `reactionLine(res, sealed, pm, v, roll, taunt, S)`.
  - `drawArenaHud(g, duel, S, L)`, `drawButtonOverlay(g, move, x, y, w, h, duel, S)`.
  - `ledgerTitle(tierDef)`, `ledgerPage(duel, run, S)`, `deathSub(last, tierDef, duel, score)`, `dossierSection(meta, rv)`.

---

## 3. Working Reference & Verification Commands

- **Reference implementation:** `src/rivals/neon/rules.js` and `src/rivals/neon/present.js` (**NEON HIGH**).
- **Build single-file game:** `node tools/build.js`
- **Balance simulate your rival:** `node tools/sim.js --seeds 4 --runs 80 --unlocks all --no-combos --set rival=neon --set tier=1`
- **Full release gate (must exit 0):** `node tools/test_all.js`
- **Preview on desktop or phone over Wi-Fi:** `node tools/serve.js` (serves on port `4173`).
