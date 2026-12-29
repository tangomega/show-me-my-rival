# The record of every move (R.Record, R.Replay, R.RecordWire)

Every fight feeds this record from the first build on, because the true ending replays what the player threw the first time in each room.

- `wire.js` listens on `R.Bus` (`run.start`, `exchange`, `fight.end`, `fire`, `run.end`, as in `v2/INTERFACES.md`) and hands each event to `R.Record`. Nobody has to call the recorder. `main.js` may call `R.RecordWire.boot(storage)`; without that it boots itself with `window.localStorage` at the first event.
- An event whose payload has `seat:'r'` (a person sits in the Rival's seat) is not recorded.
- The scene must send `turn` counted from 1 in each rise (`res.turn` of a new fight state does that). A reload that sends an exchange twice is told apart by it.
- Tests: `node v2/tools/test_record.js` (the recorder alone, 471 checks) and `node v2/tools/test_record_bus.js` (on the real rule and mind, over the bus).

The rest of this file is the recorder's own notes. Where they say "the core calls", `wire.js` now does.

## What is stored

Key `rival2.record.v1`, plain ASCII JSON, keys always in this order:

    { v:1,
      sum:   { runs, end:{kill, spare, betray}, blows:{S, G, F} },
      first: { nave:{ run, rules, m, by?, end? }, ... },
      runs:  [ { n, build, rules, seed, done, form, f:[ { f, room, st, rises:[ { m, ms, down?, by? } ], end? } ], fires:[...], won?, cr? } ],
      ...keys this build does not know, kept as found }

- `m`: two letters an exchange, the hood's blow in capitals, the Rival's in small letters. `ms`: one base-36 digit an exchange, `round(ms / 250)`, capped at `z` (8.75 s and over). Unknown or no time is `0`.
- `first[room]` is made at the first exchange ever thrown in that room and grows until that fight's ending is told, the run leaves the room, or another run starts. Its `m` is the whole stay: every rise, and in fight 7 every stage, joined. `by` and `end` are there only when that fight reached an ending.
- `sum.blows` counts the hood's blows. `sum.end` counts endings told by `onFightEnd`. Neither is pruned.
- `runs` keeps the last 12 whole. A fight 7 stage is its own entry in `f` (`st` 1 to 7).
- `fires`: `'h'` heal, `'m'` mend, `'h:<pageId>'` when a page was burned, `'-'` for a fire that was never told.

## Damage it survives (all tested)

- Storage full: memory keeps everything; storage gets a smaller record (sum, first, latest run), or sum and first alone, and the whole record again as soon as it fits (`Rec.wrote` says which: full, slim, bare, none).
- Null storage, storage that throws on read, storage that returns something that is not text.
- Text that does not parse: the longest sound head is kept (cut at every byte of a real record: once the cut is past `first`, `sum` and `first` come back whole; before that, every kept room is a true head of the original). The broken text is set aside once under `rival2.record.v1.bad`, and `Rec.damaged` is true.
- Hand edits: each run, fight and rise is repaired by itself; a bad `runs` entry is dropped and never costs `sum` or `first`. A broken number in `sum` is counted again from the kept runs (a lower bound once runs were pruned). A room missing from `first` is filled from the earliest kept run.
- A record with `v` above 1 is read as far as possible and never written over (`Rec.foreign`).
- The same exchange, fall, fire or run end told twice (a reload) is written once.
- Reload-exact: whatever was written, read back and written again is byte-identical, also after any repair.

## Sizes measured

Test model: random play under the shared rule, 30 v 30, you get up in fights 1 to 6, three stages in fight 7. Bytes equal characters.

| what | bytes |
|---|---|
| one run, 176 exchanges | 1,550 (8.8 an exchange) |
| whole record after one run (sum + first + run) | 2,429 |
| whole record with 12 runs, 2,102 exchanges | 19,710 (runs 1,377 to 1,793; `first` alone 767) |

A 200-exchange run is about 1.75 KB, under the 2 KB of the spec. A 20-minute fight 7 with seven stages will be longer than this model's; size grows by 3 bytes an exchange plus about 50 a fight entry. Hard caps: 2,000 exchanges a rise and in one `first`, 64 fights a run, 64 rises a fight.

## Where this departs from the spec, or had to guess

1. **Run numbers.** The recorder counts runs itself (`n`). If the save is erased the core starts again at run 1, and a second "run 1" would otherwise grow the `first` of the real one. The core's number is kept as `cr` only when it differs.
2. **`won`** is stored on the run (the spec hands it in but has no place for it).
3. **`first.m` has no rise or stage marks.** The spec shows one string. The replay only needs the order.
4. **`onFightEnd` is taken as "someone went down"**, once a rise, since the spec puts `down` and `by` on each rise. `end` is set only when `ending` is not null.
5. **Duplicates are told apart by `turn`** (from 1 in each rise, as the spec says). If the core counts turns another way, exchanges would be dropped silently. This is the one thing to check when wiring.
6. **The slot is not recorded** (the spec stores letters only). The replay throws the lowest slot still held. If torn blows make the slot matter, `m` needs a third letter or a side string.
7. **`view` is not defined by the spec.** The chooser looks for the hand in `view.left`, `view.hand`, `view.me.left`, `view[seat].left` (counts `[S,G,F]`, `{S,G,F}` or a list of letters) and for slots in `view.slots`. Pass `opts.hand` and `opts.slot` to say exactly.
8. **Rise numbering.** RECORD.md and this code count from 0 (rise 0 `first`, rise 1 latest, rise 2 and later the hook). BRIEF.md counts the same three from 1.
9. **Rules version.** An old `first` is never rewritten. `pickList` hands it over with `sameRules:false` and leaves the decision to the ending; `strict:true` passes it over instead.

## Not done

- Not wired into the core, never run in a browser or against real localStorage.
- The true ending itself must not be recorded as it stands: there the human sits in `r`, and the replayed hood would be counted into `sum.blows` and become "the latest run". The core must not call the handlers there, or the spec needs a flag.
- No guard against two tabs writing the same record (save.js has one; this has none).
- Rise 2 and later ("its best mix against your habits") is only the hook `opts.later(ctx)`; without it the rise 1 list is thrown again and `pick.fallback` says `no-later-chooser`.
- `pos`, `left`, `win`, `dmg`, `tie` and `hp` of an exchange are not stored. They can be worked out again from `m` only under the same rules version.
- `Rec.reset()` exists; whether "erase everything" should reach the record is the core's call.
- A beginner's short record (the brief's weak spot) is not solved here: a four-blow `first` simply starts again every four blows.
