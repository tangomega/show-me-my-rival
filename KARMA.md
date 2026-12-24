# Karma

How fights 1 to 6 are ended decides the seventh. Code: `src/game/karma.js` (pure; every number in `R.Karma.TUNE`), `src/game/altar.js` (the rules of the pure routes, `altar.soul`), `src/scenes/_karma.js` (the endings), `_soul7.js` (screens and finales), `_company.js` (the fires), `where.js` (the map), `src/text/karma.js` (every word).

## The three characters

| ending | character | next fight | cards at the fire |
|---|---|---|---|
| Strike | ruthless: don't stop | its Strikes +1 | EXE, BLD |
| Guard | merciful: let it live | your first 3 hits -1, but 3 won Guards make it yield | RIP, TEN |
| Feint | deceitful: fake mercy | it lies more | TRK, CHA, INF |

There is no neutral button: neutral is what mixing gives. The challenge of a room is its own way of being won (`ways[0]`); a Rival that yielded counts too. Met: +2 max HP, and the stage that ending calls is fiercer. Switched off for now (`R.SceneThings.ON` in `src/scenes/_things.js`): after the blow one short beat shows who takes the thing of the room into the seventh fight: you when it was won by `ways[0]`, else the Rival (`src/game/things7.js`).

## What each ending sets (`PIECE`)

| fight | piece of the seventh |
|---|---|
| 1 | stage 1: Strike the Six you killed, Guard the altar with a true first stance, Feint he waits in your body |
| 2 | stage 5: Strike the Toll, Guard the Wager, Feint the Late Mirror (`PLACES`) |
| 3 | stage 4, by the same table; and what he brings |
| 4 | stage 3, from the four places the others left; what you carry |
| 5 | stage 2, by the same table; and how the last stage begins (`replay`) |
| 6 | the rule his last stage brings back |

There are seven middle places, and a run meets four. Fight 2 chooses first, then 3, 5 and 4 (`MIDDLES`). `PLACES` lists for each character and each choice which place it calls, and what comes next when that one is taken. The lists were found by a search: the 81 ways to end fights 2 to 5 are 81 different fights. The three pure routes have their own places (`PURE`). What fight 5 chose is met first. A mixed run has six stages (`form`, 111 orders in all), a pure route five; a mixed save of five stages keeps them, with their causes (`OLD`), a save from before keeps its own. Read the last one as `form7[form7.length - 1]`.

81 orders under three openings; 729 combinations. `tools/test_karma.js` checks that no two make the same fight, so changing any one ending changes it.

**The replay.** A mixed run's last stage begins with your six endings, and you answer each. Fight 5 ended with a Strike: all six in order, and every one you miss makes the next cut deeper. Guard: only the last three. Feint: all six from the last to the first. In a fight of six stages every right answer also gives you that blade (SEVENTH.md, "The last stage of a mixed fight"). What most of the six were (`trait`) is a rule of what follows.

**The sign.** One small sign on his body means one thing in the whole seventh fight: this stance is a lie (`R.Forge.SLIP.LIE7`, 6 lies in 10 show it). A stance without it promises nothing, but after a lie without the sign the next lie has it (`altar.hid`). In 4 of 10 lies he moves so that the answer that cannot lose only ties (`R.Altar.TUNE.WARY`). In fights 2 to 6 the screen says before you choose how often a sign has come with a lie so far.

**No tie ends a stage** of the seventh fight: a tie breaks nobody's posture, it stays one below the limit until somebody wins an exchange.

**Fight 5 in every stage.** From the first turn at which the Rival has half its health or less, each stage of a mixed run obeys the ending of fight 5 (`altar.five`, `turnsNow`). Strike: every hit deals 2 more and a clash costs 1 (`FURY5`, `TIE5`). Guard: one won Guard ends the stage, every other hit is halved. Feint: it stands there twice and one stance is true; a clash costs 1, then 2, then 3 (`TWIN_C`). The first blow that would take it below a third of its health before that stops there (`gated`, once in a stage: SEVENTH.md, the brink), so the rule always gets its turn.

**What an ending pays.** Each of the nine rooms asks its own question and pays in its own coin (`R.Forge.PAY`: a card, health, a denied draft, a harder first hit, a wounded Rival, a softer first wound). A met challenge doubles it. The screen shows "?" until you have done that ending in that room once.

## How the last blow looks

The same blow is done differently by somebody with another past (`R.Karma.mood`: the character with the most endings before this one, the later one in a tie, and how many; `src/scenes/_karma_ways.js`, plain ways in `_karma.js`).

| past | Strike | Guard | Feint |
|---|---|---|---|
| none | hesitates, then steps back (`first`) | plain | plain |
| ruthless | plain at 1 and 2, `brutal` at 3 and 4, `last` at 5 | the blade stops at the throat (`throat`) | the lie is hardly told (`bored`) |
| merciful | one quick cut and a bow (`mercy`) | kneels with it (`hand`), from 3 on catches it (`kin`) | holds it until it is over (`regret`) |
| deceitful | from behind, as it goes home (`back`) | it does not believe you (`unsure`) | helps it up first (`charm`), from 3 on in its arms (`cradle`) |

If the challenge of the room was met, the room's own kill follows and only the beginning plays. In fight 7 he does your last blow to you the same way. A tap goes past it. `node tools/film_ends.js` films all of them as contact sheets.

## The pure routes (six of a kind)

No wheel, no habits, no rule of a place. Five stages each, a place and a body of their own (ART7.md, stages 8 to 10).

- **Ruthless.** Every hit in a row deals 1 more, his and yours. Every exchange you lose costs a breath, a win gives one back, a clash neither, and without breath it costs 2 HP. A second tie in a row costs both the same, up to 2 HP and never the last one (`TIE_S`). The blow that has just hit you mostly comes again (`AGAIN`): answering it is the skill of the fight. In stage 1 a line says so until it turns, after that you have to remember it. A hit that hangs costs no breath until it falls on you. In stage 3 he shows no stance for the first two turns, nor after a hit on you. There is no clock (DESIGN.md, ruling 20). **The row** (`src/game/red7.js`, at most twice in each of stages 2 and 3, on every hit once stage 2 has turned, and in stage 5 while it is the rule): the second hit in a row, yours or his, does not land. It hangs over the one it was meant for, every exchange adds to it, and a win makes it yours. After four exchanges it falls on whoever is under it; before that you can let yours fall, or give way under his and take half. State: `duel.altar.red` and `reds`; the scene is `scene7_red.js` (your move picks one of three ways through each exchange), the screen `_red7.js`.
- **Merciful.** You give your word before he moves, then keep it or not. A kept word earns trust, double if it cost health. A broken one costs half the trust and 2 HP, unless it spared him a hit; the first time in a stage that this would kill you, it leaves 1 HP. Your guard cannot break here, so every move stays open. From stage 2 on the same word twice in a row is worth 1 less, and he grows surer of the one word that was not among your last two (`ROTA`), so a fixed order of words is heard. Full trust ends the stage; the light in the sky counts all five. From the turn of stage 1 on his stance is always true. He does not bleed here. Once a stage, a kept word that would kill him stops at 1 health (`altar.back`); the next one kills. Killing him ends the route (`run.broke7`) and the game skips the last choice; nothing heals you on the way to what comes next, and that has 8 health more (`BETRAYED`). On the map the mark slides out of the corner. In stage 5, close to full trust, he is left with 1 health once and his next move is one your word beats (`altar.frail`): keeping it kills him, so everybody has to lie once and pays 2 trust (`SPARED`).
- **Deceitful.** Most of his stances are lies. One of the signs on his body never comes with a true one; a sign seen with the truth is crossed out. Two of his deaths are pretended: one in stages 1 to 3 and one in the last, drawn from the seed of the run (`feigns`, `fakeOf`). The signs change after three lies caught, not after a death. A clash costs 2, unless every sign that is not crossed out is lit: then he is proven to lie (`proved`), and it costs neither health nor posture. The first stance of a stage crosses out at most one sign. The first is sometimes your own death, the last is the end of the run.

**Stage 4 of each has a rule of its own.** Ruthless (`SHARED`): one life for two (yours is what you bring, his four fifths of that on top), what one loses the other gets at the end of the turn, never by posture, until one has all of it. Merciful (`BLEEDS`, `BIND`): the Rival loses 1 health a turn, a kept Guard gives it 2, and full trust has to come before it bleeds to death. Deceitful (`BLUFF`): you show the stance (`altar.word`) and he guesses the truth, the lie or the lie behind the lie; `altar.guess` is what he expects, it is on the screen, and he learns from what you did (`LEARN`).

**Every stage turns once** (`halfNow`, `halve` in altar.js; event `half`, `altar.half`, `karma.half`): at 60% of his health (`TURN`; 45% in the third ruthless stage, `TURN_3`), in the merciful fight at half of the trust, in the stage of one life when either has a third of it. Until then nothing ends a stage of S and F (`gate`). The turn gives you some health (`WIND`), and one line says what is new (`half_*` in text/karma.js):

| stage | ruthless | merciful | deceitful |
|---|---|---|---|
| 1 | he plays what beats your last move (`HUNT`), not the blow that hit you | his stance is always true | lies caught or believed hit 1 harder (`STAKES`) |
| 2 | every hit hangs as a row, twice | from here on one lie a stage heals you 8, once you have half your health or less and 4 trust to lose (`TEMPT`) | no signs: his stance is a lie after a turn you won and true after one you lost (`echoes`) |
| 3 | no stance any more; his habit (`WONT`) stays | he expects every word more (`FAITH`) | new signs, and one of them only comes with the truth (`liar.flip`) |
| 4 | every hit deals 1 more each turn, without a cap (`PULL`, `cap`) | he bleeds 2 a turn (`WOUND`) | he learns at once (`LEARN2`) |
| 5 | no stance any more | his hits deal 2 less (`SOFT`) | a sign now says a move he does not play |

**Something to learn within a stage.** *Ruthless, stage 3:* all through it he copies your last move, beats it, repeats his own or beats his own (`altar.wont`, from the seed); he follows it `WONT` of the time, the screen counts how often each of the four was right and shows before each the move it means now, and never says which it is. *Ruthless, stage 5:* every `PART` turns another earlier rule is back (`altar.part`, event `part`), and after the turn the next one comes with it (`has5`): he beats your last move, every hit hangs as a row, the same habit as in stage 3 with its count, every hit deals 2 and then 3 more. A full posture bar does not end stage 5, it takes 8 (`BREAK_5`). *Deceitful, stage 2:* until the turn his stance is always your last move. *Deceitful, stage 3:* until the turn exactly one of every three stances is true (`altar.cnt`). *Deceitful, stage 5:* three signs, one for each of his moves (`liar.code`), shown `CODE` of the time; what a sign means is written down once you have seen it. After the turn a sign only comes with a move he does not play, mostly so that the answer that cannot lose only ties (`TWIN`); a tie there always costs, 1 more each in a row. Nothing heals you at the turn of a fifth stage.

**The held blow is a choice.** Over him, another hit of yours doubles it, but adds 4 at most (`PRESS`), a lost one swings all of it over you. The good bot lets go at once in a quarter of the cases, after one more in half, after two more in three quarters. In stage 3 his hits are 2 lighter until it turns.

**What the screen says is so.** The ruthless one's stance is true `HONEST_S` of the time whatever made him choose the blow, and the line above the fight says that number. The move he hunts is named. In the stage of one life neither side has a limit (`cap`). Falling in stage 5 while he has 6 HP or less left has a scene of its own (`close` in _karma_ways.js).

**A broken guard is no formula.** Without his guard he plays Strike or Feint about as often (`OPEN_S`, `OPEN_F`).

On the deceitful route the first hit in a stage that would kill you leaves 1 health and crosses out a false sign (`toy`). `altar.true9` holds while no word was broken; dying with it has an ending of its own (`soul.kept`). `altar.deeds` counts what he has seen you do, and his first line of a stage answers it.

## What stays

The fires show whom you spared and whom you did not. `R.Forge.landing` puts every finished run on a map of 28 places between the three corners; corners stay dark until reached. A finished pure route is remembered in the next run (`run.after`), and after a ruthless one the last merciful stage wants more trust (`STAIN`).

## Balance

`node tools/sim_karma.js` (`--set` tries another number). Bots, not people: `good` weighs everything on the screen, `plain` does not read the signs, `first` ignores the rule of the route. 80 to 150 runs each, 30 HP on entry, one random card per fire:

| route | good | without it | exchanges in a win |
|---|---|---|---|
| ruthless | 37% | 7% | 47 and about 5 rows |
| merciful | 47% (without killing 36%; words in a fixed order: 13%) | 0% | 39 |
| deceitful | 45% | 0% | 55 |
| mixed (eight runs) | 32 to 57% | 0 to 16% | 45 to 48 |

Thirty-three Claude players in eight rounds (24 December): fight 7 scored 7 to 8.5 of 10, looks 9, clarity 4 to 5, wish to play again 6 to 7; in the last three rounds one of nine would pay $20. Three more played the first build with five stages: ruthless 7, merciful 6, deceitful 8, length right; four more after the turns came in: ruthless 6 and, after fixes, 7.5, merciful 7.5, deceitful 8. The numbers above are from after the fixes that followed. No person has tested them yet.

## The hunt (preview only)

An all-ruthless seventh fight built on being hunted, in five stages. `run.hunt7` switches it on; the normal game never sets it, and only the button in `tools/preview.js` does. Rules in `src/game/hunt7.js`, screen in `src/scenes/scene7_hunt.js`, the beatings in `src/scenes/scene7_beat.js`, tests in `tools/test_hunt7.js`.

- Who only ever struck is now the prey: only a won Strike hurts him, and a won Strike never gets you away. A won Guard gains two steps, a won Feint the whole road. He takes a step after every turn, and two from the far end of the whole road.
- He is the same at every try: no cards, no block, nothing counted before (`R.Hunt7.body`). You keep your cards, but a won Strike always takes 6, and 8 at your back.
- Far away a lost turn only brings him nearer, except a Strike that he Guards: then he is on you, with no step left. He shows a stance; the screen says how often it is true: 6 times in 10 at 2 steps, 5 at 3, 4 at 4, so waiting far away gets you nothing. At your back his shadow rules one move out for certain, and the screen names the likelier of the other two and how often it comes. Two buttons can always win there.
- Lose with him at your back, or tie with no step left, and it is a beating (four of them, 12 to 16 seconds, mixed anew for each fight, none twice before all have been). With one step left a tie is safe. One that was seen in full comes back as a cut of about five seconds (`R.Beat7.seen`). He then waits two steps from where you lie.
- Stage 1 turns: he always takes two steps. Stage 2 begins with the six Strikes that ended the six before him: the more he remembers, the more often he Guards at your back; each time you get away he forgets two. It turns: three steps of road are left.
- Stage 3, you break the road: every Strike that lands also breaks a step of road for good; two always remain. He goes on remembering your Strikes. It turns: a Strike that he Guards breaks a step, too.
- Stage 4, your hand wants it: he throws his sword away and ties your hand to his. After two turns without a Strike the third can only be a Strike (`R.Hunt7.forced`; `R.Combat.legal` then gives nothing else). He counts with you: at your back he Guards 6 times in 10, after one such turn 7, and on the forced turn, near or far, 8. It turns: one turn without a Strike is enough.
- The pin, stage 4 only: a beating there (4 or 5, with bare hands, in turns) takes 5 at once, but leaves 1 health at least. Then the ground counts, and 4 more are owed (`hunt.pin`). One press in time (`R.Pin7`) and the scene calls `R.Hunt7.kick(duel)`: nothing more is taken. Else the 4 are taken at three (`R.Hunt7.owed`), and can end the fight. `R.Combat.beginTurn` takes them, too, if they are still owed: a page closed during the count has not kicked out. The buttons show the worst, 9.
- Stage 5, you are the hunter: he flees, and your own figure follows you. A won Strike brings you two steps closer, and hurts him only from 0 or 1 steps; after that he is one step ahead. Nothing else moves him, no beating either. A won Guard pushes your figure back two steps, a won Feint one, and he cannot Guard on the next turn (Strike or Feint, 5 times in 10 each); three steps is the farthest. Every loss brings your figure one step nearer; when it reaches you, that is the beating, and it waits two steps off. A tie costs nothing. It turns: a tie brings it nearer, too. His stance is true 6 times in 10.
- His health by stage: 16, 14, 16, 24, 16. A beating costs 8, in stage 4 5 and 4. Nothing heals you between the stages.
- On the screen: the button's tag says how far away he is if that move wins (stage 5: AHEAD for the Strike, BEHIND for the other two), its foot what the win does and the most it can cost you. The strip above uses the same words, and you stand on it on the side where you stand in the picture.
- Bots at 32 health (500 runs): good 28%, plain 6%, first and striker 0; good needs 11 to 15 turns a stage, and most of its won fights had 2 to 5 beatings. The bots kick out 6 times in 10 (`--kick 0.6`).
- After stage 5 the last blow chooses the ending: `R.Hunt7.ending(run, 'S' | 'G' | 'F')` keeps it as `run.end7h`, without a move it returns it.
- `node tools/sim_karma.js --hunt --ends SSSSSS --hp 32` solves all five stages for the bot "good" and prints wins, turns, the best button by stage and the beatings of a won fight.
- The beating that would kill you is his finishing blow instead; if it is your own figure's, it is always the one of the Feint (`src/scenes/scene7_fall.js`, 27 seconds, a tap skips to its last picture).
- For filming: `R.Hunt7.demo = { beat: 0..5, short: false }` makes every beating that one until it is null; `tools/film_beat7.js` and `tools/film_fall7.js` play them alone.
