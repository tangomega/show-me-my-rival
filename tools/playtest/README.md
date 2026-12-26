# Persona text client

`tools/playtest/play.js` lets a playtester play the real game one command at a time, as text. It exists for persona playtests: twelve play styles (`personas.md`) that play fresh or existing profiles and report back in one fixed shape.

Nothing of the game is copied into it. Every command opens the real game (all of `src/`, scenes included, in the page that `tools/test_flow.js` builds) from the profile's own storage, presses CONTINUE, does one thing with a finger, waits until the game waits for the player again, and prints what was written on the screen. So a change to the game needs no change here, unless a scene starts to wait for the player in a new way: then `waits()` has to learn it, and the self-test says so ("the game never waited for the player again").

## Running it

```
node tools/playtest/play.js help
node tools/playtest/play.js new demo
node tools/playtest/play.js move demo G
```

`help` lists the commands. Any folder works. Every command prints the screen and adds itself and its output to the profile's `transcript.md`.

Test options of `new`: `--seed N` (the profile's luck; the same seed and the same choices give the same run), `--start N` (begin at fight N: the earlier ones are won on paper, the first card is taken at each fire, health 22) and `--form 1234` (with `--start 7`, the four movements of the last fight). `--profiles <dir>` works everywhere.

Exit codes: 0 when the command worked; 1 for a user error (one line starting with `! `); 2 for an internal error.

## What it prints

- **what happened, in order**: every text that appeared since the last command, floats and the Rival's lines included. A text that only blinked is not repeated.
- **the screen now**: the texts that stand there, by line. `on STRIKE:` and so on is what is written on a button and right above it.
- **what the picture shows**: words by the client for what the game draws without words: health, wounds, tension, the public state of the room (`R.Trials.view`), the stance of the Rival's body and the moves that are open.

The client never reads the Rival's sealed move. The self-test looks at the client's source for it.

## Profiles

```
tools/playtest/profiles/<name>/
  save.json        the phone's storage and its clock
  transcript.md    every command and its output, appended by the client
  journal.md       written by the playtester, never by the client
  report.md        optional: the playtester's final report
```

- Names use letters, digits, `-` and `_` (up to 40). The folder is gitignored. Another one: `--profiles <dir>` or `RIVAL_PLAYTEST_PROFILES`.
- **Playtesters never open `save.json`.** It holds the Rival's sealed move.
- Profiles of the client before this one (`v: 1`) are refused.

## Running a persona playtest

1. Work from a dedicated worktree, or from a `git archive` export at a fixed commit. The client loads `src/` in place, so another session's edit would change the game halfway through a playtest.
2. Run `node tools/playtest/play.js selftest --quick` first.
3. For each persona, assemble the prompt: the "Shared rules" section of `personas.md`, then that persona's section, then `Your profile: <key>`.
4. Collect the reports and the journals. Compare the ratings table with the previous playtest.

## The self-test

```
node tools/playtest/play.js selftest            about half a minute or more
node tools/playtest/play.js selftest --quick    the gate, about 10 s
```

It plays whole runs through the same `exec()` the command line uses, with a bot that reads only what is printed, and checks: every screen offers a choice; no broken words; a look (`show`) changes nothing in the save and shows the same fight after the reload; a move that is not open is refused with the save unchanged; the dossier, the unlocks, the ledger, waiting and leaving a run work; the page reported no failure; the command line refuses a bad move. The full run also has to win once. The first line is `SELFTEST PASSED` or `SELFTEST FAILED (n problems)`.

What it does not check is the game's fairness: that is `blind`, `rngsites` and `coerce` in `tools/test_flow.js`.

## What it cannot tell

1. Timing, pacing in seconds, pictures, movement, sound and touch. A fight that lives by its choreography cannot be judged here: use a browser.
2. A player on a phone can skip a line by choosing quickly. Here every line is read to its end.
3. Every command is a reload, so the Rival's memory is the rounded one from storage, as after closing the game.
4. The client says in words what a picture shows, so the rooms are easier to read here than on the phone.

Developed by tangoSHELL · 2026
