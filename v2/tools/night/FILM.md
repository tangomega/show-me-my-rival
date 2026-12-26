# The Nave as a film: contract for everybody who works on it at the same time

The person who plays asked for: anime levels of presentation and choreography, every fight its own unique, incredibly dynamic and ambitious
choreography, a wide variety of animations, fluid but gritty, abstract but not minimal, pixel look kept, no horror clichés, the Rival is never an
actual human. The film is fight 1 from his entrance to the three endings. It is filmed in the real page, so everything here also plays.

THE LOOK (settled): the world is black soot and bone light without colour (src/art/grit7.js 'ash', src/art/place7_grit_nave.js). The only colours:
his red scarf, blood, candle flames. COLOUR IS WHAT YOU DO: break = red, letup = gold, betray = cold violet. R.Grit.stain.pour(deed, worldX, y, sec)
pours it over the picture from a point; R.Grit.stain.set(deed|'', k) sets it at once. R.Grit.stain.HUES[1..3] are its tones, dark to light.
You are the hooded one in worn cloth (P, from the left: altar). He is black with a white mask and a red scarf (V, from the right: his gate at x 360).

WHERE THINGS ARE: stage kit = v2/show/scenes/_stage7.js (st.kit, all calls), moves of the first game as examples = src/scenes/_moves_a.js M.nave,
the best examples of rich moves = v2/src/beats/kiln_his.js, kiln_yours.js. Church options o = S.o: broken[0..4] piers at x 30+72i (0 whole 1 bitten 2
broken through), torn[12] rips in the runner (pairs of x), passed 0..5 candle crowns lit, snuffed, doors/turn 0..1, smashD. Clips of a body: grep
"clip" in v2/show/art/poses7.js.

TOOLS: build your own page: `node v2/tools/build_night.js --out /tmp/<you>/night.html` (never write v2/night.html, others build at the same time).
Film moves: `node v2/tools/night/script.js '{...}'` (its header explains the job; "lab":true, "sheets":true gives a contact sheet for each blow; look at
the sheets with the Read tool, also at single frames). Use your own out directory. The machine has 4 cores for five of us: one filming at a time each,
short scripts.

RULES: change only your own files. If you need something elsewhere, tell it in your final report as an exact patch. Do not commit, do not push, no git
stash/checkout/reset. No new dependencies. Comments in plain simple English like the rest of the code. Every move must run at the bodies' full rate, end with
c.done true (blow(c,..) or c.fire()), leave no state behind (hidden, free, y, sink, camera), and work wherever on the floor it starts and in both final
states of the piers. x stays within about 0..345. No body may pop from one place to another without a reason that is seen.
