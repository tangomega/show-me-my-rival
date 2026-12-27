// Dev-only: films one whole fight of the Kiln at 60 frames a second, detailed or flat, with a list of its sound calls.
// [MS=seed of the staging] node v2/tools/beats/clip.js <page> <out> <seed of the rule> <picks SGF.. or ''> <detail|flat> <1: keep frames> <scale>
const pw=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright'),fs=require('fs');
const [page,out,seed,picks,mode,cap,scale]=process.argv.slice(2);
(async()=>{const b=await pw.chromium.launch(),p=await b.newPage({viewport:{width:360,height:660},deviceScaleFactor:+(scale||1)});let err='';
p.on('pageerror',e=>err+=e.stack+'\n');p.on('console',m=>{if(m.type()=='error')err+=m.text()+'\n'});
await p.addInitScript(s0=>{let s=s0;window.__now=1000;window.requestAnimationFrame=f=>{window.__raf=f;return 1};performance.now=()=>window.__now;Date.now=()=>1.7e12+window.__now;Math.random=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};try{localStorage.clear()}catch(e){}},+(process.env.MS||seed));
await p.goto('file://'+page+'?fight=kiln');
if(cap=='1')fs.mkdirSync(out,{recursive:true});
await p.evaluate(([mode,seed,picks])=>{const R=RIVAL,E=R.Engine;window.K={k:0,last:0,log:[],ex:[],name:'',picks:picks?picks.split(''):null,pi:0,over:0,done:false};
 let q=(+seed*7919)%2147483647||1;K.r=()=>{q=q*48271%2147483647;return q/2147483647};let g=(+seed*104729)%2147483647||1;R.Game.rng=R.RNG.create(+seed*104729);
 if(R.Save&&R.Save.data){R.Save.data.seen=new Proxy({},{get:()=>true,set:()=>true,has:()=>true})}
 if(mode=='flat')R.Classic.ON=false;E.go('fight',{fight:'kiln'});
 K.au=[];for(const f of ['sfx','music','place','sour','pummel','beat','heat','duck'])if(typeof R.Audio[f]=='function'){const o=R.Audio[f];R.Audio[f]=function(...a){K.au.push([K.k,f,...a.map(x=>x===undefined?null:x)]);return o.apply(this,a)}}
 R.Bus.on('exchange',e=>K.ex.push((K.k/60).toFixed(1)+' '+e.p.k+e.r.k+' '+(e.win||'-')+' '+(e.dmg||0)));
 window.step=n=>{const fr=[],sc=R.Scenes.fight,cv=document.getElementById('game');for(let i=0;i<n;i++){window.__now+=1000/60;const f=window.__raf;window.__raf=null;E.paused=false;if(f)f(window.__now);K.k++;
  if(sc.stage&&sc.stage.last&&sc.stage.last!==K.name){K.name=sc.stage.last;K.log.push(K.name)}
  if(sc.cardLines&&K.k%30==0)sc.key('x');
  if(sc.picking&&!sc.cardLines&&sc.choice===null&&K.k-K.last>(window.THINK||50)){K.last=K.k;let c=K.picks?K.picks[K.pi++]:null;if(!c||!R.Rule.can(sc.F,'p',c)){const ks=['S','G','F'].filter(q=>R.Rule.can(sc.F,'p',q));c=ks[Math.floor(K.r()*ks.length)]}K.pk=(K.pk||'')+c;sc.key({S:'s',G:'g',F:'f'}[c])}
  if(sc.F.over&&++K.over>60*5.2){K.done=true;}
  if(window.CAP)fr.push(cv.toDataURL('image/jpeg',.97));if(K.done)break}return fr}},[mode,seed,picks]);
let n=0;for(let i=0;i<400;i++){const fr=await p.evaluate(c=>{window.CAP=c;return step(30)},cap=='1');fr.forEach(u=>fs.writeFileSync(out+'/f'+String(n++).padStart(5,'0')+'.jpg',Buffer.from(u.split(',')[1],'base64')));if(await p.evaluate(()=>K.done))break}
if(cap!='1')fs.mkdirSync(out,{recursive:true});console.log(seed,JSON.stringify(await p.evaluate(()=>({t:(K.k/60).toFixed(1),picks:K.pk,ex:K.ex,log:K.log,cls:!!RIVAL.Scenes.fight.stage.classic,w:RIVAL.Scenes.fight.F.over&&RIVAL.Scenes.fight.F.over.winner,cv:document.getElementById('game').width}))),err||'ok');fs.writeFileSync(out+'.audio.json',JSON.stringify(await p.evaluate(()=>K.au)));await b.close()})();
