// SHOW ME MY RIVAL 2.0 - fight 7 in a row, for testing (R.SevenRun): ?seven=SSSSSS in the address plays the stages of
// R.Seven.of(those six endings) in order. A stage won: R.Seven.rest, a two-second title, the next stage. A fall:
// R.Seven.again, and the same stage begins again. Nothing is saved: a reload starts at stage 1. No run is open
// (R.Game.run stays null), so the book, karma and the recorder see fights without a run.
(function (R) {
  'use strict';
  var WORDS = ['', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN'], FORM = { hunt: 'THE HUNT', duel: 'THE DUEL', liar: 'THE LIAR', cruel: 'THE CRUEL' };
  var S = R.SevenRun = { plan: null, n: 0, carry: null, entry: null, falls: 0, stage: null,
    // from: { n, carry, form, fallen } as keep() was given it, to go on at that stage
    start: function (endings, from) {
      var plan = R.Seven.of(String(endings).toUpperCase().split(''));
      if (!plan) return false;
      S.plan = plan; S.n = 1; S.carry = null; S.falls = 0; S.fallen = 0; R.Game.run = null;
      S.form = R.Seven.begin ? R.Seven.begin(plan, R.Game.rng) : null;                 // the form's own state for the whole fight (the core's hook: the liar's one lie)
      if (R.HuntStages && R.HuntStages.reset) R.HuntStages.reset();
      if (from && from.n > 1 && from.n <= plan.stages.length) { S.n = from.n; S.carry = from.carry; S.form = from.form || S.form; S.fallen = from.fallen || 0; }
      S.title(); return true;
    },
    title: function (again) {
      if (S.keep) S.keep({ n: S.n, carry: S.carry, form: S.form, fallen: S.fallen });
      var E = R.Engine, st = R.Seven.stage(S.plan, S.n, S.carry, S.form), src = (S.plan.form === 'hunt' && S.n === 1 && R.HuntStages && R.HuntStages.first) || (st.fight && R.Fights.get(st.fight)) || { id: 'seven.' + S.n, name: 'FIGHT 7', look: 'paper' }, def = {}, k;      // the hunt's first stage is the factory's, like the other six
      for (k in src) def[k] = src[k];
      def.form = S.plan.form; def.stage = S.n; def.sloppy = st.sloppy; def.depth = st.depth; def.ends = false; def.done = S.done; def.again = !!again;
      if (R.Seven.choose) { def.choose = function (F, rng, opts) { return R.Seven.choose(S.plan, F, rng, opts); }; def.view = function (F) { return R.Seven.view(S.plan, F); }; }      // his choice and what you may see go through the form, as in fights/seven.js
      R.Fights.all['seven.live'] = def;                                        // the same fight, with the chain's own ending
      S.stage = st; S.entry = S.entry && again ? S.entry : { hp: st.opts.p.hp, max: st.opts.p.max, marks: st.opts.p.marks, tears: st.opts.p.tears };
      var kind = st.stage.kind === 'slip' ? 'A SLIP: ' + String(st.stage.room).toUpperCase() : R.HuntStages && S.plan.form === 'hunt' ? R.HuntStages.title(def) : (def.name || '');
      E.go('seven.title', { lines: [FORM[S.plan.form] || 'FIGHT 7', 'STAGE ' + (WORDS[S.n] || S.n), kind, again ? 'HE HAS YOU. AGAIN' : ''], next: function () { E.go('fight', { fight: 'seven.live', F: R.Rule.newFight(st.opts) }); } });
    },
    done: function (over, ending, F) {
      if (R.Seven.after) R.Seven.after(S.plan, S.form, F);
      if (over.winner !== 'p') { S.falls++; S.fallen = (S.fallen || 0) + 1; S.carry = R.Seven.again(S.entry, S.falls).carry; S.title(true); return; }
      S.carry = R.Seven.rest(F); S.entry = null; S.falls = 0; S.n++;
      if (S.n > S.plan.stages.length && S.finish) { var f = S.finish; S.finish = null; f(S); return; }      // the page that called for this fight goes on by itself
      if (S.n > S.plan.stages.length) { R.Engine.go('card', { head: 'HE IS DOWN', lines: [(FORM[S.plan.form] || 'FIGHT 7') + ' IS OVER: ALL ' + S.plan.stages.length + ' STAGES WON.', S.plan.form === 'hunt' && R.HuntStages && R.HuntStages.tally ? R.HuntStages.tally(S.fallen) : S.fallen ? 'YOU FELL ' + S.fallen + (S.fallen === 1 ? ' TIME.' : ' TIMES.') : 'YOU DID NOT FALL.'], button: 'TO THE TITLE', next: function () { R.Engine.go('title'); }, music: null }); return; }
      S.title();
    }
  };
  var T = { a: null, t: 0 };
  R.Scenes = R.Scenes || {};
  R.Scenes['seven.title'] = {
    enter: function (a) { T.a = a || {}; T.t = 0; try { R.Audio.music(null, 0.4); } catch (e) { /* silent */ } },
    update: function (dt) { if (!T.a) return; T.t += dt; if (T.t >= 2) { var n = T.a.next; T.a = null; if (n) n(); } },
    draw: function (g) {
      var E = R.Engine, D = R.D, l = (T.a && T.a.lines) || [], y = (E.H >> 1) - 40;
      D.rect(g, 0, 0, E.W, E.H, 1);
      if (R.Soot && S.finish) {                                              // in the fortress: brush letters on soot, as everything around it
        var o = R.Soot; o.stroke(g, -4, y - 12, 190, 40, 1, 4, 41, true, true); o.big(g, l[0] || '', 90, y - 2, o.fit(l[0] || '', 22, 160), o.WHITE, { align: 'center' }); R.Font.draw(g, l[1] || '', 90, y + 38, o.BONE, { align: 'center' }); if ((l[2] || '') !== l[0]) R.Font.draw(g, l[2] || '', 90, y + 52, o.GREY, { align: 'center' }); if (l[3]) R.Font.draw(g, l[3], 90, y + 70, o.BONE, { align: 'center' }); return;
      }
      R.Font.draw(g, l[0] || '', 90, y, 18, { align: 'center', scale: 2 });
      R.Font.draw(g, l[1] || '', 90, y + 28, 10, { align: 'center' });
      D.rect(g, 60, y + 42, 60, 1, 10);
      R.Font.draw(g, l[2] || '', 90, y + 50, 23, { align: 'center' });
      if (l[3]) R.Font.draw(g, l[3], 90, y + 74, 19, { align: 'center' });
    }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
