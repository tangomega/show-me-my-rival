// SHOW ME MY RIVAL 2.0 - the Nave's one sentence (pure):
// "A Strike does not hurt, it pushes: one step, two if it would hit for 4 or more. A landed Guard takes one step back.
// Three steps and he is out of the door."
// The goal THE DOORS of the rule thread (/mnt/project-files/2.0-rules/GOALS.md). Guard and Feint hurt as everywhere,
// and a fighter at 0 falls. F.room = { steps:{p,r} (steps left behind each), max:3, back:1 (0 switches the Guard's
// step off), full:null|'p'|'r' (who won by the door), hp:n }.
(function (R) {
  'use strict';
  function push(n) { return n >= 4 ? 2 : 1; }
  R.Rule.sentence('nave', {
    text: 'A STRIKE DOES NOT HURT, IT PUSHES. A LANDED GUARD TAKES ONE STEP BACK. NO STEP LEFT: OUT OF THE DOOR',
    push: push,
    // What a button says in place of its number (R.Hud.hand): a Strike shows the steps it pushes.
    face: function (F, o) { return o.k === 'S' ? { n: push(o.w), word: 'PUSH' } : null; },
    setup: function (F) { if (F.room.back === undefined) F.room.back = 1; var n = F.room.max || 3; F.room.max = n; F.room.steps = { p: n, r: n }; F.room.full = null; },
    hit: function (F, res) { if (res[res.won].k === 'S') { res.push = push(res.dmg); res.dmg = 0; } },
    after: function (F, res) {
      var w = res.won, l, st = F.room.steps;
      if (!w || F.room.full) return;
      l = R.Rule.other(w);
      if (res.push) {
        st[l] = Math.max(0, st[l] - res.push);
        res.ev.push({ t: 'room', what: 'step', side: l, n: res.push, left: st[l] });
        if (st[l] === 0) { F.room.full = w; F.room.hp = F[l].hp; R.Rule.hurt(F, l, F[l].hp, res.ev, 'goal'); res.ev.push({ t: 'room', what: 'door', side: l }); }
      } else if (F.room.back && res[w].k === 'G' && st[w] < F.room.max) { st[w]++; res.ev.push({ t: 'room', what: 'back', side: w, left: st[w] }); }
    },
    value: function (F, side) { var V = [1, 0.35, 0.12, 0, 0], st = F.room.steps; return V[st[R.Rule.other(side)]] - V[st[side]]; }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
