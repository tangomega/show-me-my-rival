# The Cruel as a storm: a moving test of its body

**A test only.** It is no fight, it is in no build, and Frank has not approved the idea behind it.
The code is `v2/src/cruel/cw_storm.js`. The film is `/mnt/project-files/cruel-rival/storm/storm-body-test.mp4` (46 seconds, silent).

The question: can a man's body hang on the Lorenz system, be uncanny, never look like the well-known butterfly, and show its next blow?

## Answer

- **Uncanny: yes.** Calm, it is one crooked body. In the storm it is a black shape with too many arms, and one of them is white.
- **A butterfly: never seen**, at any strength.
- **Readable: in still pictures, by one reader who also drew it.** Nobody has read it at real speed.
- **Good enough as a rule: not yet.** The order of its blows gives too much away (see below).

## What was measured

System: x' = 10(y - x), y' = x(rho - z) - y, z' = xy - 8/3 z. Rho is the strength of the storm.

**How high a loop rises tells what comes next.** Checked on more than 14,000 loops for each strength, with no overlap.

| rho | stays on its side (Guard) | over and back (Feint) | over for good (Strike) |
|---|---|---|---|
| 24 | up to 33.79 | 33.80 to 35.12 | above |
| 28 | up to 38.55 | 38.55 to 40.48 | above |
| 32 | up to 43.29 | to 45.76 | above |
| 45 | up to 58.58 | to 62.62 | above |
| 60 | up to 76.09 | to 81.75 | above |

The limits move with rho. At rho 20 and below, only the first answer ever happens.

**It comes to rest when calm.** Median time in the system's own units (the film runs at 0.42 units a second): rho 14: 4.2, rho 18: 6.6, rho 21: 13.6, rho 23: 55.

**Why it comes apart.** Each limb has its own orbit and is tied to the body by a thread. It lets go when neighbouring orbits part faster than the thread pulls them together. That speed (the Lyapunov exponent) is below zero at rho 20, 0.90 at 28, 1.21 at 45 and 1.40 at 60. So each arm has its own strength of storm at which it lets go. In the film a blow also throws the limbs about, so not all of the coming apart is the system alone.

**Can the next blow be seen?** Fifteen shuffled stills for each strength, taken at the top of a loop:

| | rho 28 | rho 50 |
|---|---|---|
| The body follows the orbit freely | 12 of 15 | 12 of 15 |
| It holds still for 0.3 s at the top, in the middle of its band | 15 of 15 | 15 of 15 |

All six misses were between neighbouring heights. The hold puts the body into one of three fixed heights, which is most of why it helps. The reader was the Claude that drew it, both times.

**Time between two blows:** about 1.7 s at rho 28 and 1.2 s at rho 50 (medians).

## What is wrong with it as a rule

1. **The order gives it away.** After a Strike, a Guard follows every time. After a Feint, a Guard never follows. Someone who never looks at the body and only remembers the last blow is right 68 times in 100 at rho 28.
2. **Too many Guards:** 58 in 100, with 20 Feints and 22 Strikes. Runs of up to 16 Guards came up. Frank has already said that the Rival guarded far too much.
3. **The calm end is one button.** Below about rho 21 it only guards, just when the fight should end.
4. **The old law is only partly kept.** All night, away is Strike, down is Guard and towards you is Feint. Here the body is read by height: low, level, high. Only Guard is the same.

## A repair that holds in the numbers

Cut the heights into three equal shares, and let it strike only on every second loop. Then the blows are equally frequent, and guessing from the last one is right 40 times in 100 instead of 68 (33 would be blind chance). Every third loop gives 36.

The price: the three answers are then no longer exactly "stays, over and back, over for good". Height still decides the blow, but that clean sentence is lost. The time between blows also doubles to about 3.5 s at rho 28, unless the orbit runs faster. This repair is not drawn or played.

## Not tested

Real speed, a phone, sound, a person, and whether a player understands that hitting it makes it worse.
