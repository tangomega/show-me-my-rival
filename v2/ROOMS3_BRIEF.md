# How the agents of one room build it (read all of it, then LOOK.md, then your room's row in ROOMS3.md and its rule file)

Repository /home/user/show-me-my-rival, branch already checked out. A pixel game, 180 wide. We make one fight in the look the person said "I REALLY rock with this film" about (film: /mnt/project-files/nave-film/fight-1-full.mp4, stills.png beside it).
The person asked for: anime levels of presentation and choreography; each fight its own unique, incredibly dynamic, ambitious choreography; fluid but gritty; abstract but not minimal; pixel look kept; wide variety of animations and sounds; no horror cliches, no gore; the Rival is never a human.

READ FIRST: v2/LOOK.md (all; hard rules, the bar for choreography, limits). v2/ROOMS3.md: your room's row is binding (page, big thing, outline, movement, camera), and the rule must be seen in the place. Then v2/src/rooms/_fort.js, v2/src/art/place7_grit_kit.js, your room's <id>.rule.js and, once it is there, <id>_place.js. Best examples of the level: v2/src/night/nave_his.js, nave_yours.js, nave_deeds.js; more: v2/src/beats/kiln_his.js, kiln_yours.js. The stage kit is v2/show/scenes/_stage7.js. Clips of the bodies: v2/show/art/poses7.js and the body files.

YOUR FILES ONLY (three people, one room, nothing overlaps):
- PLACE writes <id>_place.js (first a bare ground within your first ten minutes, with F.room, all options and the start/turn/hit hooks that copy the rule's state into S.o: the option names are the contract for the other two, never rename them afterwards; then the real place; also `top` for the upper row and <id>_door.js) and <id>_body.js (his body for this room: silhouette, weapon, clothes; register it and set who: in F.room).
- HIS writes <id>_his.js: his entrance (F.on enter, 6 to 10 s), his winning blows (at least 2 each for S, G, F, all different; flag h for a heavy one where good), how you lose (F.on lost, 8 to 12 s, the one that people remember).
- YOURS writes <id>_yours.js (your winning blows, at least 2 each for S, G, F; one for each tie SS, GG, FF with who 'x' that works for either winner; three last blows, flag z, who 'p', one per kind) and <id>_deeds.js (kneel, wait, break, letup, betray, each deed 7 to 10 s, in colour through R.Grit.stain.pour).
HIS and YOURS start at once (until the bare ground is there, read and plan); the place and the body arrive while you work. Moves must read the options (S.o) and use the room, not just happen in front of it. If the thing you need is not drawn yet, set the option and go on.

GENERAL: change no other file. If a shared file needs something, put the exact patch in your report. No commits, no push, no git stash/checkout/reset/restore (others work in the same tree). Another person's syntax error can break your page for a minute: wait and build again. No new dependencies. Comments short, plain simple English, like the rest. Whole room at most 180 KB of source; under 16 ms a picture.
Each move: at most about 3.2 s; ends with the blow fired (H.land / k.blow(c, ...), c.done true); leaves no state behind (hidden, free, y, sink, camera, options you bent); works in both directions of d where the cell allows either winner; no body pops from place to place without a seen reason. Bodies do not merge at the contact; the winner is on top. Each recovery is different. The camera takes part. Speed-line blackouts rare (at most one move in four). Sounds: H.sfx(name, pitch, volume), names in src/audio/*.js; make this room sound like itself.
Only colours: his red scarf, blood (little), fire (none here), your brown hood, and the deed's flood.

FILMING: v2/tools/night/film.sh <id>_<you> '<job>'  builds your page and films it (it queues, because the machine has 4 cores; keep scripts short, never run your own browser beside it). Job examples:
  {"room":"<id>","lab":true,"blows":["S>F my_move","G>S other_move"],"sheets":true,"after":1}     a contact sheet of 24 pictures for each blow
  {"room":"<id>","intro":true,"blows":[],"sheet":[0,12,8,3],"after":10}                          the entrance
  {"room":"<id>","lab":true,"hp":[20,1],"blows":["S>F last_id"],"deed":"break","after":10,"sheet":[2,20,8,4]}   last blow, kneeling, deed      hp [1,20] and "S>G" (he wins): how you lose
  "state":{...} sets fields of the rule before the first pick. The header of v2/tools/night/script.js has the rest. Output in /tmp/film/<id>_<you>/ ; LOOK at the sheets with Read, and at single frames (f00123.jpg). It prints page errors: none may remain.
Look at every move at least twice and fix it. A move that you have not seen in a sheet does not count as done.

BE HARSH: what would a person who loves Jujutsu Kaisen's fights say to this in one glance at phone size? Readable in silhouette, one clear idea per blow that can be said in a sentence and that could happen in no other room.

REPORT (short, this is all that comes back): table move id, cell, one sentence of idea; what you have seen running and what not; page errors; what is weak; patches wanted elsewhere.


# The harsh critic of one fight

You have built nothing here. The person who plays wants: "I want it to be very harsh and very critical. Where it's boring, I want it to be plainly known. I don't want anything to be sugar-coated." They love the look of /mnt/project-files/nave-film/fight-1-full.mp4 and want anime levels of choreography, fluid but gritty, abstract but not minimal, no horror cliches, a Rival who is never a human, pixel look kept, and no look that is "a tad ai generated".

Watch the fight as a film, not as code. Change no project file. Make films with v2/tools/night/film.sh (how: above; put your own name first, for example leak_critic), look at contact sheets AND at runs of single frames around each contact (f00123.jpg), at phone size. Must be seen: entrance; every move of the three move files (lab mode, ids in the F.add calls); one whole fight without lab; last blows by the room's own goal; all three deeds; the loss.

Judge: look, readability at one glance, variety, impact, camera, pacing, wow, and "could this happen in no other room". A mark of 1 to 10 each, with one line why. Then a list of faults, the worst first, at most 15: what you see, in which move, at which frame, and what exactly to do about it. Look for: bodies that merge or cannot be told apart, a weapon that floats or doubles, bodies that pop from one place to another, a pose that makes no sense for the moment (a victory or an attack pose in a tender scene), things cut off by the edge of the picture, long still stretches, text over what matters, colour that is not allowed, too many speed-line pictures, props that look like smooth clip art and not torn ink, moments that nobody will understand without the code. Name also the three best moments: they must not be touched.
Your report is the fixers' only source, so be exact. Say what you did not see.

Also ask, and say plainly: can you see from a still picture who is ahead by the room's own goal? Does it share its page, big thing, outline or movement with one of the nine rooms in ROOM_LOOKS.md or another row of ROOMS3.md?

# The fixer

You get the critic's report. Fix the worst first, film each fix and look at it, leave the three best moments alone. Fewer good moves beat many weak ones, but never under 12 different ones. Then film the whole fight once in each of the three endings and once lost, check for page errors, and run `node v2/tools/night/speed.js` alone on the machine.
