// The one picture of stage 9 (merciful): he lays the sword down before the sun that was his ring. opt '0': the same field at k 0, the two of them far apart in the dark; '.25' '.5' '.75': the hours between.
var k = opt === '' ? 1 : +opt, i;
function pose(a, clip, t) { a.clip = a.anim = clip; a.def = R.Art.anim(a.who, clip); a.t = t; a.f0 = 0; a.f1 = a.def.n - 1; a.seg = 0; a.next = ''; }
st.setAct(9, { k: k, souls: 40 }); st.setWheel(null);
st.p.x = st.p.px = k ? 36 : 27; st.r.x = st.r.px = k ? 131 : 153; st.r.flip = true; st.p.flip = false;
for (i = 0; i < 40; i++) tick(16);
if (k === 1) { pose(st.p, 'offer', 700); pose(st.r, 'laydown', 2500); }
for (i = 0; i < 50; i++) { if (k === 1) { st.p.t = 700; st.r.t = 2500 + i; } tick(16); }
