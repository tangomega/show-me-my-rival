// SHOW ME MY RIVAL - the text client: the real game, one command at a time, for playtesters who can only read.
//   node tools/playtest/play.js help
//
// Nothing of the game is copied here. Every command opens the real game (all of src/, in the page of tools/test_flow.js)
// from the profile's own storage, presses CONTINUE, does one thing with a finger, waits until the game waits for the
// player again, and prints what the screen said on the way and what it shows now. So each command is also a reload.
// The client never reads the sealed move (the self-test looks at this file for it).
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const F = require('../test_flow.js');
const HERE = __dirname, FILE = path.join(HERE, 'play.js'), VIEW = F.VIEWS[5], STEP = 33.4;
const NAME = { S: 'STRIKE', G: 'GUARD', F: 'FEINT', B: 'BREAK OFF' }, DAY = 86.4e6;
let ROOT = process.env.RIVAL_PLAYTEST_PROFILES || path.join(HERE, 'profiles'), OUT = [], page, store, P;

const say = s => OUT.push(s === undefined ? '' : String(s));
function no(msg) { const e = new Error(msg); e.user = true; throw e; }

// ---------------------------------------------------------------- the profile: the phone's storage and its clock
const dirOf = name => path.join(ROOT, name), saveOf = name => path.join(dirOf(name), 'save.json');
function load(name, make) {
  if (!/^[\w-]{1,40}$/.test(name || '')) no('A profile name uses letters, digits, - and _ (up to 40).');
  if (fs.existsSync(saveOf(name))) {
    P = JSON.parse(fs.readFileSync(saveOf(name), 'utf8'));
    if (P.v !== 2) no('This profile was made by the old text client. Start a new one.');
  } else if (make) P = { v: 2, clock: 1.7e12, seed: make.seed ? +make.seed : Math.floor(Math.random() * 1e9), n: 0, store: {} };
  else no('No profile "' + name + '". Start with: new ' + name);
  P.name = name;
}
function keep() {
  P.store = {}; store.map.forEach((v, k) => { P.store[k] = v; }); P.clock = F.clock.ms; P.n++;
  fs.mkdirSync(dirOf(P.name), { recursive: true });
  const tmp = saveOf(P.name) + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(P)); fs.renameSync(tmp, saveOf(P.name));
}

// ---------------------------------------------------------------- the page, and everything written on it
let now, was, log, events, last;
function openPage() {
  F.clock.ms = P.clock;
  store = F.makeStore(); for (const k in P.store) store.map.set(k, P.store[k]);
  now = []; was = new Set(); log = []; events = false; last = {};
  page = F.makePage(store, VIEW, {
    ts: 1000, layoutChecks: false, randomTrap: F.mulberry(P.seed + P.n * 7919),
    beforeBoot(p) {
      const draw = p.H.text, K = p.R.SceneKit, card = K && K.card;
      p.H.text = function (t, x, y, pal, o) { if (typeof t === 'string' && t.trim()) now.push({ t, x: Math.round(x), y: Math.round(y) }); return draw.apply(this, arguments); };
      p.cards = [];
      if (card) K.card = function (g, x, y, w, h, info) { if (info && info.id) p.cards.push({ id: info.id, name: info.name, x, y, w, h }); return card.apply(this, arguments); };
    }
  });
  if (!page.alive) throw new Error('the game did not open');
  F.waitScene(page, 'title', 400); frames(20);
}
// One frame. A text that was not there the frame before is news; one that grows in its place is being typed.
function frame() {
  const prev = now; now = []; page.cards.length = 0;
  if (!page.frame(STEP)) throw new Error('the game stopped');
  let news = false;
  was = new Set(prev.map(e => e.t));
  for (const e of now) {
    if (was.has(e.t) || /^\d+\/\d+$/.test(e.t)) { last[e.t] = page.frameNo; continue; }
    if (page.frameNo - last[e.t] < 15) { last[e.t] = page.frameNo; continue; }      // it only blinked
    last[e.t] = page.frameNo;
    news = true;
    if (!events) continue;
    let old = null;
    for (let i = log.length - 1; i >= 0 && i > log.length - 12; i--) if (log[i].x === e.x && log[i].y === e.y && e.t.indexOf(log[i].t) === 0) { old = log[i]; break; }
    if (old) old.t = e.t; else if (!log.length || log[log.length - 1].t !== e.t) log.push({ t: e.t, x: e.x, y: e.y });
  }
  return news;
}
function frames(n) { for (let i = 0; i < n; i++) frame(); }
const scene = () => page.E.sceneName, peek = () => scene() === 'duel' ? page.R.Scenes.duel.peek() : null;
const button = l => F.findBtn(page, l);
function tap(x, y) { page.down(x, y); frame(); page.up(x, y); frame(); }
function press(l) { const b = button(l); if (!b || b.disabled) return false; tap(b.x + (b.w >> 1), b.y + (b.h >> 1)); return true; }

// The game waits for the player: a choice in a fight, a card, a door, a menu.
function waits() {
  const k = peek(), sc = scene();
  if (sc === 'duel') return !!k && !!(k.input || k.finish);
  if (sc === 'bonfire') { const d = button('DOSSIER'); return !!button('ENTER') || !!button('BURN IT') || !!(button('CONFIRM') && d && !d.disabled); }
  return sc === 'title' ? !!button(/BEGIN|CONTINUE/) : sc === 'relic' ? !!button('CONFIRM') : false;
}
// Plays on until it waits, and until the Rival has finished its sentence. The end screens are read.
function settle() {
  let quiet = 0, held = 0, last = '', i;
  for (i = 0; i < 40000; i++) {
    const news = frame();
    quiet = news ? 0 : quiet + 1;
    held = scene() === last ? held + 1 : 0; last = scene();
    if (waits()) { if (quiet > 24) return; }
    else if (last !== 'duel' && (quiet > 150 || held > 900)) {       // read to its end
      if (last === 'death') return;                                 // a tap here starts the next run at once: that is the player's to do
      if (!press('TITLE')) tap(90, page.E.safe.top + 90);
      quiet = held = 0;
    }
  }
  throw new Error('the game never waited for the player again @' + scene());
}
// From the title back into the run.
function back() {
  if (!page.G.hasRun()) no('No run. Start one with: new ' + P.name);
  press(/CONTINUE/); settle();
}

// ---------------------------------------------------------------- printing
function footY() { const b = button('STRIKE'); return b ? b.y - 9 : 1e9; }
function rows(list) {                                               // what stands on one line of the screen goes on one line
  const seen = new Set(), rs = [];
  for (const e of list.slice().sort((a, b) => a.y - b.y || a.x - b.x)) {
    const k = e.t + '|' + e.x + '|' + e.y; if (seen.has(k)) continue; seen.add(k);
    const r = rs[rs.length - 1];
    if (r && e.y - r.y <= 3) r.e.push(e); else rs.push({ y: e.y, e: [e] });
  }
  return rs.map(r => '  ' + r.e.sort((a, b) => a.x - b.x).map(e => e.t).join('   '));
}
function story() {
  if (!log.length) return;
  say('--- what happened, in order');
  const out = [], top = footY();
  for (const e of log) {
    if (e.y >= top) continue;                                       // the buttons are read below                                            // the lines of one bubble belong together
    const l = out[out.length - 1];
    if (l && l.x === e.x && e.y > l.y && e.y - l.y < 14 && l.t.length > 14) { l.t += ' ' + e.t; l.y = e.y; } else out.push({ t: e.t, x: e.x, y: e.y });
  }
  out.forEach(e => say('  ' + e.t)); log = [];
}
const empty = v => !v || (typeof v === 'object' && !Array.isArray(v) && Object.keys(v).every(k => empty(v[k]))) || typeof v === 'function';
const plain = o => Object.keys(o).filter(k => !empty(o[k])).map(k => k + ' ' + (typeof o[k] === 'object' ? JSON.stringify(o[k]).replace(/"/g, '') : o[k])).join(', ');
function screen() {
  const R = page.R, run = page.G.run, d = run && run.duel, k = peek(), sc = scene();
  say('--- the screen now (' + sc + (sc === 'duel' ? ', fight ' + d.n + ' of 7' + (d.n === 7 ? ', movement ' + d.phase : '') + ', turn ' + d.turn : '') + ')');
  const top = footY();
  rows(now.filter(e => e.y < top)).forEach(say);
  for (const m of ['S', 'G', 'F']) {                                // what is written on a button and right above it
    const b = button(NAME[m]); if (!b) continue;
    const l = now.filter(e => e.y >= top && e.x >= b.x && e.x <= b.x + b.w).sort((p, q) => p.y - q.y || p.x - q.x).map(e => e.t);
    if (l.length) say('  on ' + NAME[m] + ': ' + l.filter((t, i) => l.indexOf(t) === i).join(', '));
  }
  if (sc === 'duel' && d) {
    const side = f => f.hp + '/' + f.maxHp + ' health' + (f.status && plain(f.status) ? ', ' + plain(f.status) : '');
    say('--- what the picture shows (words by the client)');
    say('  you: ' + side(d.p)); say('  it:  ' + side(d.r)); say('  tension: ' + d.tension + ' of 3');
    const v = R.Trials && d.trial ? R.Trials.view(d) : null;
    if (v) say('  the room: ' + plain(v));
    if (k.tell) say('  its body shows: ' + NAME[k.tell]);
    if (k.finish || k.choosing) say('  IT IS BEATEN. Choose how the last blow falls.');
    const can = ['S', 'G', 'F'].filter(m => k.finish ? k.finish.indexOf(m) >= 0 : k.only ? m === k.only : k.legal[m]);
    say('  you can play: ' + can.map(m => m + ' ' + NAME[m]).join(', ') + (k.legal.B && !k.finish ? ', B BREAK OFF' : '') + (k.order ? '. Three at once, in order: move ' + P.name + ' SGF' : ''));
    actives().forEach((a, i) => say('  use ' + P.name + ' ' + (i + 1) + ': ' + a.name + ' (' + a.left + ' left)'));
  } else if (sc === 'bonfire') {
    if (button('BURN IT')) pagesOf().forEach((c, i) => say('  burn ' + P.name + ' ' + (i + 1) + ': ' + c));
    else if (button('ENTER')) say('  choose the next room: door ' + P.name + ' left | door ' + P.name + ' right');
    else offers().forEach((c, i) => say('  draft ' + P.name + ' ' + (i + 1) + ': ' + c));
  } else if (sc === 'relic') relics().forEach((c, i) => say('  relic ' + P.name + ' ' + (i + 1) + ': ' + c.name));
  else if (sc === 'death') say('  the run is over. new ' + P.name + ' starts the next one');
  else if (sc === 'title') say('  ' + (page.G.hasRun() ? 'show ' + P.name + ' goes on with the run' : 'new ' + P.name + ' starts a run') + '. Also: dossier, unlocks.');
}
// The pages on the table: what it wrote, and what it plays with it if it is not burnt.
function pagesOf() {
  const T = page.R.Text.pages;
  return page.G.run.offer.pages.map(p => T.when[p.t] + ', YOU ' + NAME[p.m] + '. ink ' + p.ink + ' of 3. ' + T.kept(NAME[page.R.LOSES_TO[p.m]], p.ink));
}
function actives() {
  const p = page.G.run.duel.p, R = page.R, l = [];
  p.boons.forEach(id => { const b = R.Boons.byId[id]; if (b && b.active && l.length < 3) l.push({ id, name: R.SceneKit.boonInfo(id).name, left: (p.charges && p.charges[id]) || 0 }); });
  return l;
}
function relics() { return page.R.Scenes.relic.peek().items.map(it => ({ x: it.x, y: it.y, name: it.info ? it.info.name : 'none' })); }
function offers() { const o = page.G.run.offer; return ((o && o.choices) || []).map(id => { const c = page.R.SceneKit.boonInfo(id); return c.name + (c.desc || c.text ? ': ' + (c.desc || c.text) : ''); }); }

// ---------------------------------------------------------------- the commands
const parseMoves = s => { const w = { '1': 'S', '2': 'G', '3': 'F', B: 'B', STRIKE: 'S', GUARD: 'G', FEINT: 'F' }, u = String(s || '').toUpperCase(), l = w[u] ? [w[u]] : u.split(''); return l.length && l.every(m => NAME[m]) ? l : no('Move is S, G or F.'); };
function reader(label, times) {                                      // a page that scrolls: read it to its end
  if (!press(label)) no('That page is not open yet.');
  const lines = []; frames(60);
  for (let i = 0; i < times; i++) {
    rows(now).forEach(r => { if (lines.indexOf(r) < 0) lines.push(r); });
    page.down(90, 260); for (let y = 250; y >= 180; y -= 10) { page.move(90, y); frame(); } page.up(90, 180); frames(12);
  }
  lines.forEach(say);
}
const CMD = {
  new(a, o) {
    if (page.G.hasRun()) no('A run is open. Use show to go on, or abandon to walk away from it.');
    if (o.start) jump(+o.start, o.form); else {
      press(/BEGIN/); settle();
    }
    story(); screen();
  },
  relic(a) {
    if (page.G.hasRun()) no('The run has begun.');
    events = false; press(/BEGIN/); settle();
    if (scene() !== 'relic') no('You own no relic yet. Use new ' + P.name + '.');
    const c = relics()[+a - 1]; if (!c) no('Choose a relic by its number.');
    events = true; tap(c.x + 4, c.y + 4); frames(4); press('CONFIRM'); settle(); story(); screen();
  },
  show() { events = false; if (page.G.hasRun()) back(); screen(); },
  move(a) {
    const ms = parseMoves(a); events = false; back();
    const k = peek(); if (!k) no('There is no fight now. Use show.');
    if (k.order && ms.length !== 3) no('The bell asks for all three moves at once, in order: move ' + P.name + ' SGF.');
    if (!k.order && ms.length !== 1) no('One move at a time.');
    for (const m of ms) {
      if (k.finish ? k.finish.indexOf(m) < 0 : !k.legal[m]) no(m === 'B' ? 'There is no blow held now.' : NAME[m] + ' is locked this turn.');
      if (k.only && m !== k.only) no('The game asks for ' + NAME[k.only] + ' this turn.');
    }
    events = true;
    for (const m of ms) { if (m === 'B') { const e = now.filter(q => /^(BREAK OFF|TURN YOUR BACK)/.test(q.t))[0]; tap(e.x + 4, e.y + 4); } else if (k.finish) { const b = button(NAME[m]); page.down(b.x + 9, b.y + 9); for (let i = 0; i < 300 && peek() && peek().finish; i++) frame(); page.up(b.x + 9, b.y + 9); } else press(NAME[m]); frames(2); }
    settle(); story(); screen();
  },
  use(a) {
    events = false; back();
    const b = page.buttons.filter(q => q.label === '' && q.w === 22)[+a - 1];
    if (!b || b.disabled) no('Nothing to use there.');
    events = true; tap(b.x + 11, b.y + 11); settle(); story(); screen();
  },
  draft(a) {
    events = false; back();
    const id = page.G.run.offer && page.G.run.offer.choices[+a - 1], c = id && page.cards.filter(q => q.id === id)[0];
    if (scene() !== 'bonfire' || button('ENTER') || button('BURN IT')) no('There is no card to take now.');
    if (!c) no('Choose a card by its number.');
    events = true; tap(c.x + (c.w >> 1), c.y + (c.h >> 1)); frames(4);
    if (!press('CONFIRM')) throw new Error('the card could not be taken');
    settle(); story(); screen();
  },
  burn(a) {
    events = false; back();
    if (!button('BURN IT')) no('There is no page to burn now.');
    const l = page.R.Scenes.bonfire.peek().pages.list, c = l[+a - 1];
    if (!c) no('Choose a page by its number.');
    events = true; tap(c.x + (c.w >> 1), c.y + (c.h >> 1)); frames(4);
    if (!press('BURN IT')) throw new Error('the page did not burn');
    settle(); story(); screen();
  },
  door(a) {
    events = false; back();
    if (!button('ENTER')) no('There is no door now.');
    if (!/^(left|right)$/i.test(a || '')) no('The door is left or right.');
    events = true; tap(/left/i.test(a) ? 45 : 135, page.E.H - page.E.safe.bottom - 140); frames(4);
    if (!press('ENTER')) throw new Error('the door did not open');
    settle(); story(); screen();
  },
  ledger() { events = false; back(); if (scene() !== 'duel') no('The ledger opens in a fight.'); tap(90, page.E.safe.top + 26); frames(40); rows(now).forEach(say); },
  dossier() { reader('DOSSIER', 14); },
  unlocks() { reader('UNLOCKS', 20); },
  wait(a) { const n = +a; if (!(n >= 0 && n <= 3650)) no('Days: 0 to 3650.'); F.clock.ms += n * DAY; say(n + ' days pass.'); },
  abandon() { if (!page.G.hasRun()) no('There is no run to leave.'); press('NEW RUN'); frames(4); page.G.abandon(); settle(); screen(); }
};
CMD.play = CMD.move; CMD.active = CMD.use;
const READS = { show: 1, ledger: 1, dossier: 1, unlocks: 1 };
// Test option: the first fights are won on paper, the first card taken at each fire, the health set to what a run brings.
function jump(n, form, ends) {
  const G = page.G, R = page.R;
  if (!(n >= 2 && n <= 7)) no('--start is a fight from 2 to 7.');
  G.meta.seenTutorial = true; G.newRun(null); const r = G.run;
  for (let i = 1; i < n; i++) { r.duelN = i; r.stage = 'duel'; r.duel = null; const of = R.Run.endDuel(r, G.meta, 'p', G.brain.dossier()); R.Run.pick(r, of.choices[0], G.meta); }
  if (ends) {                                                       // SGFB, a small letter: with its challenge met
    if (!/^[sgfb]{1,6}$/i.test(ends)) no('--ends is one letter per fight, such as SGfSBs.');
    r.scars = r.scars.map((c, i) => { const w = R.Trials.byId[c.room].ways, e = ends[i % ends.length]; return Object.assign(c, { blow: e.toUpperCase(), way: e === e.toLowerCase() ? w[0] : w[1] }); });
    r.kills = r.scars.map(c => c.blow);
  }
  if (form) { if (!/^[1-7]{4}$/.test(form)) no('--form is four movements, such as 1234.'); r.form7 = form.split('').map(Number); }
  r.duel = null; r.pending = null; r.pHp = Math.min(r.pMaxHp, 22); G.save();
  store.map.forEach((v, k) => { P.store[k] = v; }); P.clock = F.clock.ms; openPage(); events = true; press(/CONTINUE/); settle();
}
const HELP = `The text client of Show Me My Rival. One command, one decision.
  new <profile>              start a run (the first time, the profile is made)
      --seed N               the profile's luck, for a repeatable test
      --start N              test: begin at fight N (2 to 7)
      --ends SGfSBs          test: with --start, how each fight was ended; a small letter: challenge met
      --form 1234            test: with --start 7, the four movements of the last fight
  show <profile>             the screen again
  move <profile> S|G|F       Strike, Guard or Feint (three letters where the bell asks for three)
  move <profile> B           break off, when a blow is held (the storm)
  use <profile> <n>          use what you carry
  relic <profile> <n>        begin with a relic, once you own one
  draft <profile> <n>        take a card at the fire
  burn <profile> 1|2|3       at the fire: which page of what it wrote goes into the fire
  door <profile> left|right  choose the next room
  ledger | dossier | unlocks <profile>
  wait <profile> <days>      put the phone away
  abandon <profile>          leave the run
  selftest [--quick]         check this client
Options for all: --profiles <folder>.`;

function exec(argv) {
  OUT = [];
  const o = {}, a = [];
  for (let i = 0; i < argv.length; i++) if (/^--/.test(argv[i])) { const k = argv[i].slice(2); o[k] = k === 'quick' ? true : argv[++i]; } else a.push(argv[i]);
  if (o.profiles) ROOT = path.resolve(o.profiles);
  const c = a[0];
  try {
    if (!c || c === 'help') { say(HELP); return { code: 0, out: OUT.join('\n') }; }
    if (!Object.prototype.hasOwnProperty.call(CMD, c)) no('No command "' + c + '". See help.');
    load(a[1], c === 'new' ? o : null); openPage(); events = true; log = [];
    CMD[c](a[2], o);
    if (!READS[c]) keep();
    fs.appendFileSync(path.join(dirOf(P.name), 'transcript.md'), '\n> ' + argv.join(' ') + '\n\n' + OUT.join('\n') + '\n');
    return { code: 0, out: OUT.join('\n') };
  } catch (e) {
    return { code: e.user ? 1 : 2, out: e.user ? '! ' + e.message : 'INTERNAL ERROR: ' + e.stack };
  }
}

// ---------------------------------------------------------------- the self-test: whole runs through exec()
function selftest(o) {
  const t0 = Date.now(), temp = o.profiles ? null : fs.mkdtempSync(path.join(os.tmpdir(), 'rival-play-')), bad = [];
  ROOT = path.resolve(o.profiles || temp);
  const rng = F.mulberry(+o.seed || 1), ok = (c, m) => { if (!c && bad.length < 25 && bad.indexOf(m) < 0) bad.push(m); return c; };
  const src = fs.readFileSync(FILE, 'utf8'), seen = { turns: 0, rooms: {}, won: 0, lost: 0, drafts: 0, doors: 0, relics: 0, last: 0 };
  ok(!new RegExp('\\.sea' + 'led').test(src), 'the client reads the sealed move');
  const play = (name, first, limit) => {
    let r = exec(first), n = 0;
    while (ok(r.code === 0, name + ': ' + r.out.slice(0, 300)) && n++ < limit) {
      if (/the screen now \((title|death)\)/.test(r.out)) { if (/now \(death\)/.test(r.out)) seen.lost++; else seen.won++; break; }
      const duel = /\(duel, fight (\d)/.exec(r.out), can = /you can play: (.*)/.exec(r.out), body = /its body shows: (\w)/.exec(r.out), room = /the room: id (\w+)/.exec(r.out);
      ok(!/undefined|NaN|\[object/.test(r.out), name + ': a broken word on the screen: ' + (/.*(undefined|NaN|\[object).*/.exec(r.out) || [''])[0]);
      if (duel) {
        if (room) seen.rooms[room[1]] = 1; if (+duel[1] === 7) seen.last++;
        seen.turns++;
        const legal = can[1].split('. ')[0].split(', ').map(s => s[0]), beats = { S: 'G', G: 'F', F: 'S' };
        if (n % 9 === 1) {                                           // a look changes nothing, and neither does a move that is not allowed
          const f = fs.readFileSync(saveOf(name), 'utf8'), again = exec(['show', name]);
          ok(again.code === 0 && fs.readFileSync(saveOf(name), 'utf8') === f, name + ': show changed the save');
          const pic = s => s.slice(s.indexOf('--- what the picture shows'));
          ok(pic(again.out) === pic(r.out), name + ': the fight looks different after a reload');
          const shut = ['S', 'G', 'F'].filter(m => legal.indexOf(m) < 0)[0] || 'X', no1 = exec(['move', name, shut]);
          ok(no1.code === 1 && fs.readFileSync(saveOf(name), 'utf8') === f, name + ': a move that is not allowed was played');
        }
        let m = body && rng.chance(0.75) ? beats[body[1]] : rng.pick(legal); if (legal.indexOf(m) < 0) m = legal[0];
        r = exec(['move', name, /Three at once/.test(r.out) ? m + 'SGF'.replace(m, '') : m]);
      } else if (/^ *burn /m.test(r.out)) { seen.burns = (seen.burns | 0) + 1; r = exec(['burn', name, String(1 + rng.int(2))]); }
      else if (/choose the next room/.test(r.out)) { seen.doors++; r = exec(['door', name, rng.chance(0.5) ? 'left' : 'right']); }
      else if (/\(relic\)/.test(r.out)) { seen.relics++; r = exec(['relic', name, '1']); }
      else if (/\(bonfire\)/.test(r.out)) { seen.drafts++; r = exec(['draft', name, String(1 + rng.int(3))]); }
      else { ok(false, name + ': a screen without a choice: ' + r.out.slice(-300)); break; }
    }
    ok(n < limit, name + ': the run never ended');
  };
  const begin = n => /\(relic\)/.test(exec(['new', n]).out) ? exec(['relic', n, '1']).code === 0 : exec(['show', n]).code === 0;
  const runs = o.quick ? 3 : 12;
  for (let i = 0; i < runs; i++) play('t' + (i >> 1), ['new', 't' + (i >> 1), '--seed', String(1 + i + (+o.seed || 0))], 400);
  ['1234', '1567', '1372'].slice(0, o.quick ? 1 : 3).forEach((f, i) => play('last' + i, ['new', 'last' + i, '--seed', String(9 + i), '--start', '7', '--form', f], 200));
  for (let i = 0; !o.quick && !seen.won && i < 12; i++) play('win' + i, ['new', 'win' + i, '--seed', String(40 + i), '--start', '7', '--form', '1234'], 200);
  ok(o.quick || seen.won > 0, 'no run was won, so the end was not read');
  ok(exec(['dossier', 't0']).code === 0 && exec(['unlocks', 't0']).code === 0, 'the dossier and the unlocks open');
  ok(exec(['wait', 't0', '9']).code === 0 && begin('t0') && exec(['ledger', 't0']).code === 0 && exec(['abandon', 't0']).code === 0, 'waiting, a new run, the ledger and leaving it');
  const cli = cp.spawnSync(process.execPath, [FILE, 'move', 't0', 'Q', '--profiles', ROOT], { cwd: os.tmpdir(), encoding: 'utf8' });
  ok(cli.status === 1 && /^! Move is S, G or F\./.test(cli.stdout), 'the command line refuses a bad move: ' + cli.stdout.slice(0, 200));
  ok(seen.turns > 20 && seen.drafts > 2 && seen.last > 3 && Object.keys(seen.rooms).length > 2, 'too little was played: ' + JSON.stringify(seen));
  ok(F.stats().fails === 0, 'the game page reported ' + F.stats().fails + ' failures (above)');
  if (temp) fs.rmSync(temp, { recursive: true, force: true });
  return { ok: !bad.length, out: (bad.length ? 'SELFTEST FAILED (' + bad.length + ' problems)\n' + bad.map(b => 'FAIL: ' + b).join('\n') : 'SELFTEST PASSED') + '\n' + JSON.stringify(seen) + ', ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s' };
}

if (require.main === module) {
  const argv = process.argv.slice(2);
  if (argv[0] === 'selftest') {
    const o = {}; for (let i = 1; i < argv.length; i++) { const k = argv[i].replace(/^--/, ''); o[k] = k === 'quick' ? true : argv[++i]; }
    const r = selftest(o); console.log(r.out); process.exitCode = r.ok ? 0 : 1;
  } else { const r = exec(argv); console.log(r.out); process.exitCode = r.code; }
} else module.exports = { exec, selftest };
