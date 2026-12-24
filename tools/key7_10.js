// The one picture of the deceitful: he bows; in the floor he does not. opt: how far it has gone, 0 .. 1 (0.7, 1 = changed places)
st.rise = -34; st.setWheel(null); st.opts.k = +opt || 0;
var p = st.p, r = st.r, i; p.x = p.px = 57; r.x = r.px = 123; p.flip = false; r.flip = true;
function set(a, clip, end) { var d = R.Art.anim(a.who, clip); a.anim = a.clip = clip; a.def = d; a.f0 = 0; a.f1 = d.n - 1; a.seg = 0; a.pre = 0; a.t = end ? d.total - 20 : 0; }
for (i = 0; i < 130; i++) { set(r, +opt >= 0.95 ? 'truth10' : 'host10', 1); if (+opt >= 0.95) set(p, 'away10', 0); p.x = 57; r.x = 123; tick(16); }
