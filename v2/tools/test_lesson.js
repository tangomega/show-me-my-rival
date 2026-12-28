// The lesson before the gate. First the rule alone: thousands of lessons by careful, careless and wrong hands; every sentence on the paper has to be true when it stands there.
// Then the built v2/night.html with a finger: GO IN, a wrong answer, a reload in the middle, the whole lesson, the deed, the two doors; a fall; the skip button; the entry in ANY FIGHT.
// Run with ?all: a new player's first night goes from the lesson straight into a room (first.rule.js), so the two doors can only be looked at here with everything open.
//   node v2/tools/test_lesson.js [rule|page]   VIEW=390x844   SHOTS=<directory: a picture of every order>
'use strict';
const path = require('path'), fs = require('fs'), what = process.argv[2] || 'all', src = path.join(__dirname, '../src');
let bad = 0; const no = s => { bad++; if (bad < 12) console.log('WRONG ' + s); };
function rule() {
  require(src + '/night/night.rule.js'); require(src + '/rooms/_mind.rule.js'); require(src + '/rooms/outer.rule.js');
  const R = globalThis.RIVAL, N = R.Night, D = R.NightRooms.defs.outer, KS = N.KS, rnd = Math.random, NAME = { STRIKE: 'S', GUARD: 'G', FEINT: 'F' };
  const bots = { careful: F => { const ks = N.kinds(F.p.hand), l = F.les; if (l < 5) return N.ANS[D.prompt(F)[2]]; if (l === 7) return N.ANS[NAME[D.prompt(F)[1].match(/OPENS WITH A (\w+)/)[1]]]; if (l === 5 || /GUARD IS SAFE/.test((D.prompt(F) || [])[1])) return 'G'; const v = ks.map(a => N.kinds(F.r.hand).reduce((s, b) => s + N.value(F, a, b), 0)); return ks[v.indexOf(Math.max(...v))]; }, random: F => { const ks = N.kinds(F.p.hand); return ks[Math.floor(rnd() * ks.length)]; } };
  for (const b in bots) {
    let won = 0, turns = 0, n = 4000, most = 0;
    for (let i = 0; i < n; i++) {
      let F = N.start(Object.assign({ room: 'outer', habits: N.draw(null, 3), hold: 0.75 }, D.fight)), t = 0;
      while (!F.over && t++ < 200) {
        F = N.clone(F); N.seal(F, null); const q = D.prompt(F), k = F.now.k, les = F.les;                      // clone: as after a reload
        if (!(F.r.hand[k] > 0)) no('he throws what he has not got, part ' + les); if (les < 5 && q[2] !== k) no('he shows ' + q[2] + ' and throws ' + k);
        if (les === 5 && F.r.hand.F) no('he has a Feint in part 5'); if (/THAT IS YOU|TIE IS YOURS/.test(q && q.join(' ')) && N.tie(F, 'G') !== 'p') no('the tie is not yours'); if (/THAT IS HIM|TIE IS HIS/.test(q && q.join(' ')) && N.tie(F, 'G') !== 'r') no('the tie is not his'); { const s = q ? q.join(' ') : '', d = F.p.hp - F.r.hp; if (/YOU HAVE LOST MORE/.test(s) && d >= 0 || /HE HAS LOST MORE/.test(s) && d <= 0 || /EVEN/.test(s) && d) no('who has lost more: ' + s); } if (/LESS HEALTH LANDS/.test(q && q[1]) && !(F.p.hp < F.r.hp)) no('you do not have less health');
        if (les === 7 && NAME[q[1].match(/OPENS WITH A (\w+)/)[1]] !== k) no('his habit is not what he does'); if (les === 7 && !(F.p.hand.S === 2 && F.p.hand.G === 2 && F.p.hand.F === 2 && F.t === 0)) no('the new hands are not new');
        const a = bots[b](F), hp = [F.p.hp, F.r.hp]; if (!(F.p.hand[a] > 0)) { no('the answer cannot be pressed, part ' + les + ' ' + a); break; } const r = N.resolve(F, a, false);
        if (les < 5 && (F.p.hp !== hp[0] || F.r.hp !== hp[1])) no('health in part ' + les); if (les < 3 && (r.won === 'p') !== (F.les === les + 1)) no('part ' + les + ' does not follow the answer'); if (F.les < les) no('back to an earlier part');
        if (b === 'careful' && les < 8 && r.won !== 'p') no('the advice of part ' + les + ' lost'); if (F.over && F.les < 6) no('over in part ' + F.les);
      }
      if (!F.over) no('never over'); if (F.over && F.over.winner === 'p') won++; else if (F.over) { const G = D.again(F); if (G.les !== (F.les < 7 ? 7 : 8) || !G.habits.length || G.over) no('up again'); } turns += F.turn; most = Math.max(most, F.turn);
    }
    console.log('  ' + b + ': wins ' + Math.round(won / n * 100) + ' of 100, ' + (turns / n).toFixed(1) + ' blows, at most ' + most);
  }
}
async function page() {
  const pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'), b = await pw.chromium.launch(), [vw, vh] = (process.env.VIEW || '390x844').split('x').map(Number), shots = process.env.SHOTS;
  if (shots) fs.mkdirSync(shots, { recursive: true });
  async function run(name, how) {
    const ctx = await b.newContext({ viewport: { width: vw, height: vh }, hasTouch: vw < vh }), p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 700)));
    await p.addInitScript(() => { let s = 11; window.__now = 1000; window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now; Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; });
    const load = async () => {
      await p.goto('file://' + path.resolve(__dirname, '../night.html') + '?seed=5&counted&all'); await p.waitForTimeout(200);
      await p.evaluate(() => {
        const R = RIVAL, E = R.Engine, cv = document.getElementById('game'), ev = (t, x, y) => { const r = cv.getBoundingClientRect(), k = r.width / E.W; window.dispatchEvent(new PointerEvent(t, { pointerId: 1, pointerType: 'touch', clientX: r.left + (x + 0.5) * k, clientY: r.top + (y + 0.5) * k, button: 0, cancelable: true })); };
        window.tick = n => { for (let i = 0; i < n; i++) { __now += 1000 / 30; const f = __raf; __raf = null; E.paused = false; if (f) f(__now); } }; window.tap = (x, y) => { ev('pointerdown', x, y); tick(2); ev('pointerup', x, y); tick(2); };
        window.press = id => { const sc = R.Scenes.nfight; for (let y = 4; y < E.H; y += 5) for (let x = 5; x < 178; x += 7) if (R.NightUI.hit(sc, x, y) === id) { tap(x + 4, y + 4); return true; } return false; };
        // until he waits for you, or the scene changes, at most sec seconds: what stands there then
        window.until = sec => { const n0 = E.sceneName, sc = R.Scenes.nfight; for (let i = 0; i < sec * 30; i++) { tick(1); if (E.trans || E.fading) continue; if (E.sceneName !== 'nfight') { if (i > 60) return E.sceneName; continue; } if (sc.cardLines) return 'CARD ' + sc.cardLines[0]; if (sc.choosing) return 'choosing'; if (sc.picking && sc.choice === null && i > 6) return 'pick'; } return 'NOTHING'; };
        window.at = b => tap(b.x + b.w / 2, b.y + b.h / 2);
      });
    };
    const e = (f, a) => p.evaluate(f, a), st = () => e(() => { const S = RIVAL.NightGame.state(), F = RIVAL.Scenes.nfight.F; return { step: S.step, les: F && F.les, now: F && F.now && F.now.k, ask: RIVAL.Scenes.nfight.ask, turn: F && F.turn, scene: RIVAL.Engine.sceneName, all: S.all, next: S.next, outer: !!RIVAL.Save.data.seen.outer }; });
    const title = id => e(id => { const sc = RIVAL.Scenes.title; tick(10); sc.t = 9; tick(3); const b = sc.bs.find(b => b.id === id); if (!b) return false; at(b); return true; }, id), seen = {}, fail = s => no(name + ': ' + s);
    // his blow is known here: answer it (or the wrong way round)
    async function play(want, stop) {
      for (let i = 0; i < 90; i++) {
        const w = await e(() => until(30)); if (w !== 'pick') return w; const s = await st(); if (stop && stop(s)) return 'stop';
        if (shots && how === 'whole' && !seen[s.les]) { seen[s.les] = 1; await p.screenshot({ path: shots + '/' + vw + '-part' + s.les + '.png' }); }
        if (!await e(want => { const R = RIVAL, N = R.Night, F = R.Scenes.nfight.F, ks = N.kinds(F.p.hand), k = ks.find(a => N.winner(F, a, F.now.k) === want) || ks[0]; return press(k); }, want)) return 'the button is not there';
      } return 'too many turns';
    }
    await load(); let w;
    if (how === 'list') {
      if (!await title('list')) fail('no list'); await e(() => { tick(30); const l = RIVAL.Scenes.nlist, b = l.b.find(q => q.id === 'outer'); at(b); }); w = await play('p'); if (w !== 'choosing') fail('from the list: ' + w);
      const s = await st(); await e(() => { press('letup'); }); w = await e(() => { for (let i = 0; i < 40 * 30 && RIVAL.Engine.sceneName !== 'nlist'; i++) tick(1); return RIVAL.Engine.sceneName; }); if (w !== 'nlist') fail('does not come back to the list: ' + w); if ((await st()).outer) fail('the list counts as learned');
    } else {
      if (!await title('go')) fail('no GO IN'); w = await e(() => until(30)); let s = await st(); if (w !== 'pick' || s.step !== 'outer' || s.les !== 0) fail('GO IN does not begin with the lesson: ' + w + ' ' + JSON.stringify(s));
      if (how === 'skip') { if (!await e(() => press('skip'))) fail('no skip button'); w = await e(() => { for (let i = 0; i < 40 * 30 && RIVAL.Engine.sceneName !== 'npath'; i++) tick(1); return RIVAL.Engine.sceneName; }); s = await st(); if (w !== 'npath' || !s.outer || s.step !== 'doors') fail('skip: ' + w + ' ' + JSON.stringify(s)); }
      else {
        await e(() => press('F')); w = await e(() => until(30)); s = await st(); if (s.les !== 0 || !/PRESS GUARD/.test(s.ask && s.ask[1])) fail('a wrong answer: ' + JSON.stringify(s)); if (shots && how === 'whole') await p.screenshot({ path: shots + '/' + vw + '-wrong.png' });
        w = await play('p', s => s.les === 4); if (w !== 'stop') fail('part 4 never came: ' + w); await e(() => { try { document.dispatchEvent(new Event('visibilitychange')); } catch (x) { /* none */ } }); await load(); await title('go') || await e(() => { const sc = RIVAL.Scenes.title; sc.t = 9; tick(3); at(sc.bs[0]); }); w = await e(() => until(30)); s = await st(); if (w !== 'pick' || s.les !== 4) fail('a reload lost the lesson: ' + w + ' ' + JSON.stringify(s));
        if (how === 'fall') { w = await play('p', s => s.les === 8); await e(() => { RIVAL.Scenes.nfight.F.p.hp = 1; }); const n = (await st()).turn; w = await play('r', s => s.turn < n); s = await st(); if (w !== 'stop' || s.les !== 8 || s.step !== 'outer') fail('after a fall: ' + w + ' ' + JSON.stringify(s)); }
        w = await play('p'); if (w !== 'choosing') fail('he does not kneel: ' + w); if (shots && how === 'whole') await p.screenshot({ path: shots + '/' + vw + '-kneel.png' });
        if (!await e(() => press('break'))) fail('no deed'); w = await e(() => { for (let i = 0; i < 40 * 30 && RIVAL.Engine.sceneName !== 'npath'; i++) tick(1); return RIVAL.Engine.sceneName; }); s = await st(); if (w !== 'npath' || !s.outer || s.all.break !== 1 || !s.next || s.next.deed !== 'break') fail('after the deed: ' + w + ' ' + JSON.stringify(s));
        // into the first room: the deed is felt there, and the three blows are not told again
        const c = await e(() => { const E = RIVAL.Engine, sc = RIVAL.Scenes.npath; tick(200); tap(90, 200); tick(20); for (let i = 0; i < 6 && !sc.gone; i++) { at(sc.b[0]); tick(20); } const l = []; for (let i = 0; i < 60 * 30; i++) { tick(1); const f = RIVAL.Scenes.nfight; if (E.sceneName !== 'nfight' || E.trans || E.fading) continue; if (f.cardLines) { if (l[l.length - 1] !== f.cardLines[0]) l.push(f.cardLines[0]); if (i % 15 === 0) tap(90, 100); } else if (f.picking) break; } return l; });
        if (c.includes('WHAT YOU DID') || c.includes('THREE BLOWS') || c.includes('NEW HANDS')) fail('cards of the first room: ' + c.join(', '));
        await load(); await e(() => { RIVAL.NightGame.fresh(); }); 
      }
    }
    if (errs.length) fail(errs.join('\n')); await ctx.close(); console.log('  ' + name + ' done');
  }
  await Promise.all([run('whole', 'whole'), run('fall', 'fall'), run('skip', 'skip'), run('list', 'list')].map(q => q.catch(x => no(x.message.slice(0, 500))))); await b.close();
}
(async () => { if (what !== 'page') rule(); if (what !== 'rule') await page(); console.log(bad ? bad + ' wrong' : 'ok'); process.exit(bad ? 1 : 0); })();
