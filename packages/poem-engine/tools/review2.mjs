// Checks of the second drawing of the drum machine, written by its reviewer: what the design's own checks do not look at. docs/drum-review2.md.   node tools/review2.mjs mode ...
//   pawl      can the axle turn back while the pawl hangs in its ratchet? By touching solids; and how many words need it to turn back
//   speed     reading as a movement: at which speed of the right handle does a disc slip because the axle is heavy (about five minutes)
//   weight    does the free axle fall to its heavy side? Torque of the weights against drag, and where hand spins then end
//   light     parts that must move by their own weight: moment against friction, force where they touch
//   sag       how much lower the carriage stands because the shaft of the lift cam hangs free
//   strength  thin web of a cam follower, twisting of the programme shaft
//   fit       which parts go on in more than one way; the gears one tooth off
//   read      poems from pegs, bumps and staves read off the solids, against the model
import * as M from '../src/gen/drum2.js'
import * as B from '../src/gen/drum2-parts.js'
import * as D from '../src/gen/drum.js'
import * as V from '../src/gen/drum2-drive.js'
import { DrumPoet } from '../src/drumpoet.js'
import { rngOf } from '../src/poet.js'
import { stand, machineOf, load, fit } from './make-drum2.mjs'
const modes = process.argv.slice(2), rad = Math.PI / 180
/** weight, centre and (for parts drawn round their own axle) turning inertia of a solid */
const cg = s => { const p = s.getMesh(), v = p.vertProperties, n = p.numProp, c = [0, 0, 0]; let V = 0, I = 0; for (let i = 0; i < p.triVerts.length; i += 3) { const [a, b, d] = [0, 1, 2].map(k => { const j = p.triVerts[i + k] * n; return [v[j], v[j + 1], v[j + 2]] }), x = (a[0] * (b[1] * d[2] - b[2] * d[1]) - a[1] * (b[0] * d[2] - b[2] * d[0]) + a[2] * (b[0] * d[1] - b[1] * d[0])) / 6; V += x; for (let k = 0; k < 3; k++) c[k] += x * (a[k] + b[k] + d[k]) / 4; for (const k of [1, 2]) I += x * (a[k] ** 2 + b[k] ** 2 + d[k] ** 2 + a[k] * b[k] + a[k] * d[k] + b[k] * d[k]) / 10 } return { V, c: c.map(x => x / V), I } }
const run = {}
run.pawl = async () => {
const st=await stand(), {q,m,L,T,parts}=st, get=n=>parts.find(p=>p.name===n), rad=Math.PI/180
const mo=new B.Motion(q,L,m); mo.begin(0); const o=mo.state(1.0)
const pawl=get('pawl').s, rat=get('ratchet with the ring of words').s
for(const f of [0,.03,.06]){ const h=M.hookAt(q,f), pin=B.add2(L.O,h.pin)
 // for each axle angle: the smallest swing (toward the drum = negative) where pawl does not cut the ratchet
 const w=q.step*rad, hit=(ax,sw)=>{const a=rat.rotate([ax/rad,0,0]).translate([0,...L.O]),b=pawl.rotate([sw/rad,0,0]).translate([0,...pin]),x=a.intersect(b),v=x.volume();[a,b,x].forEach(z=>z.delete());return v}
 // rest contact: from outside move in until touch
 const rest=ax=>{let s=.5;while(s>-.6&&hit(ax,s)<.05)s-=.005;return s+.005}
 // turning back: start at each phase, turn in steps; pawl may swing out only as pushed: test if with the swing of the previous step +-.006 there is a free place
 const go=(dir)=>{const out=[];for(let ph=0;ph<4;ph++){let ax=o.ax+ph*w/4,s=rest(ax),moved=0;for(let i=0;i<900;i++){const ax2=ax+dir*w/450;let ok=null;for(const ds of [-.003,-.0015,0,.0015,.003]){if(hit(ax2,s+ds)<.08){ok=s+ds;break}}if(ok==null)break;ax=ax2;s=ok;moved++}out.push((moved/450).toFixed(2))}return out}
 console.log('f',f,'axle forward, rows free:',go(1).join(' '),' back:',go(-1).join(' '))}
// which way does the axle turn in the three reads? counts over many words, by the designer's own pose
for(const f of ['drum-tales-refrain','drum-tales-small','drum-rhymes-small']){const m=fit(load(f)),q=machineOf(m),X=new M.DrumMachine(q,m),rng=rngOf(5);let words=0,wb=0,c={v:[0,0,0],b:[0,0,0],w:[0,0,0]};X.reset()
 for(let i=0;i<5000;i++){const mark=structuredClone(X.mark),p=X.plan(Math.floor(rng()*q.starts));let any=false
  const at=g=>M.pose2(q,p,M.tOf(q,g),mark).axle
  // follow the axle through the reads
  let prev=at(40),back={v:0,b:0,w:0},fw={v:0,b:0,w:0};for(let g=40;g<=236;g+=1){const a=at(g);let d=a-prev;d-=q.n*Math.round(d/q.n);const k=g<115?'v':g<180?'b':'w';if(d<0)back[k]-=d;else fw[k]+=d;prev=a}
  for(const k of 'vbw'){if(back[k]>.6){c[k][0]++;any=true}else if(fw[k]>.6)c[k][1]++;else c[k][2]++}
  words++;if(any)wb++;X.word(p.j);if(X.done)X.reset()}
 console.log(f,words,'words;',wb,'need the axle to turn back at least once; per read [back,forward,still]',JSON.stringify(c))}
}
run.speed = async () => {
const hillsX=(g,h)=>M.hills(g,[h])
const q=machineOf(fit(load('drum-tales-refrain'))),w=q.step*Math.PI/180,P=M.PLAN2
const lever=(g,h)=>q.store+(q.in-q.store)*hillsX(g,h) , band=th=>[M.pressed(q,-Math.PI*.98,th),M.pressed(q,Math.PI*.98,th)]
const reads={ask:[P.ask,null],B:[P.B[0],null],A:[P.A[1],null]}
const table=h=>({g0:h[0],g1:h[2],th:g=>g>=h[1]?q.in:lever(g,h)})
function read(tab,rows,v,Tc,drag,I,ease=1){let th=rows*w,om=0,k=0;const dt=Math.min(1e-3,.02/(72*v));let g=tab.g0;const dg=72*v*dt;let peak=0;for(;g<tab.g1;g+=dg){let rest=th-k*w /* disc mark with the axle */,d=M.pressed(q,rest,tab.th(g)),off=rest-d;if(Math.abs(off)>w/2){k+=Math.sign(off);off-=Math.sign(off)*w}
 const T=-Tc*off/(w/2);let a;const fr=om?-Math.sign(om)*drag:-Math.sign(T)*Math.min(Math.abs(T),drag);a=(T+fr)/I;const o2=om+a*dt;om=(om&&Math.sign(o2)!==Math.sign(om)&&Math.abs(T)<drag)?0:o2;;th+=om*dt;peak=Math.max(peak,Math.abs(om))}return{k:Math.round(th/w),off:(th-k*w)/w,peak}}
{
for(const I of [3.8,1.9])for(const [n,Tc,drag] of [['friction .15, soft',64,9],['friction .3, soft',85,20],['friction .3, stiff',196,20],['friction .6, soft',150,46],['friction .6, stiff',347,46]]){const lim={};for(const r in reads){const t=table(reads[r][0]);let best=0;for(let v=.02;v<3;v*=1.1){let ok=true;for(let rows=-13;rows<=13&&ok;rows+=1)if(read(t,rows,v,Tc,drag,I).k)ok=false;if(!ok)break;best=v}lim[r]=best.toFixed(2)}
 const t=table(reads.A[0]),share=[.25,.5,1].map(v=>{let c=0;for(let r=1;r<=14;r++)if(read(t,r,v,Tc,drag,I).k)c++;return `${v}/s: ${c} of 14`});console.log(`I ${I.toFixed(1)} g m2; ${n}: no slip up to (turns of the right handle a second)`,JSON.stringify(lim),'| start distances that slip, read A',share.join(', '))}}
}
run.weight = async () => {
const st=await stand(), {q,m,L,T,parts}=st, rad=Math.PI/180
const FILL=.45,rho=1.24e-3*FILL,g=9.81e-3
const ax=parts.filter(p=>/^(hub|ring \d+|sleeve|code \d+|axle|stub axle|ratchet.*|cap, ratchet)$/.test(p.name)),discs=parts.filter(p=>/^disc /.test(p.name)),lk=parts.filter(p=>/of the look-up drum$/.test(p.name)&&!/^tie|^wedge/.test(p.name))
const sum=ps=>{let W=0,y=0,z=0,I=0;for(const p of ps){const c=cg(p.s),w=c.V*rho*g;W+=w;y+=w*c.c[1];z+=w*c.c[2];I+=c.I*rho}return{W,y,z,I}} // parts are drawn round their own axle
const A=sum(ax),K=sum(lk),Ds=discs.map(p=>[p.name,sum([p])]);console.log('axle parts',A,'\nlook-up',K);for(const [n,d] of Ds)console.log(n,'unbalance Nmm',Math.hypot(d.y,d.z).toFixed(2),'W',d.W.toFixed(2))
for(const [n,re] of [['rings',/^ring/],['code',/^code/],['sleeve+hub',/^(hub|sleeve)$/]]){const s=sum(parts.filter(p=>re.test(p.name)));console.log(n,Math.hypot(s.y,s.z).toFixed(2))}
const rot=(v,a)=>v.y*Math.cos(a)-v.z*Math.sin(a), I=A.I+K.I+Ds.reduce((s,[,d])=>s+d.I,0)
console.log('inertia, g mm2',I.toExponential(2))
const X=new M.DrumMachine(q,m),rng=rngOf(9);const amp=[];const tq=[];let worst=0
const states=[];X.reset();for(let i=0;i<400;i++){const p=X.word(Math.floor(rng()*q.starts));states.push({w:p.w,mark:structuredClone(X.mark)});if(X.done)X.reset()}
const w=q.step*rad;const T_=(s,at)=>-(rot(A,at*w)+rot(K,at*w)+[s.mark.A,s.mark.B,...s.mark.disc].reduce((t,mk,i)=>t+rot(Ds[i][1],(at-mk)*w),0))
for(const s of states){let a=0;for(let r=0;r<q.n;r++)a=Math.max(a,Math.abs(T_(s,r)));amp.push(a)}amp.sort((a,b)=>a-b);console.log('largest weight torque of the free axle, Nmm: median',amp[200].toFixed(1),'5%',amp[20].toFixed(1),'95%',amp[380].toFixed(1))
const wr=[];for(const drag of [9,18,36]){for(const [spin,sd] of [[1,.3],[2,.6],[3,.9]]){ // turns the hand would give without weights, normal spread
  const c=new Array(q.n).fill(0);let N=0;const I_=I*1e-9*1e3; // N mm s2: g mm2 -> kg m2 *1e-9; Nm ->*1e3
  for(const s of states.slice(0,60))for(let k=0;k<40;k++){let u=0;for(let i=0;i<12;i++)u+=rng();const turns=Math.max(.15,spin+sd*(u-6));let om=Math.sqrt(2*drag*turns*2*Math.PI/I_),at=s.w,dt=.002;for(let t=0;t<30;t+=dt){const tor=T_(s,at)-drag;om+=tor/I_*dt;if(om<=0){ if(Math.abs(T_(s,at))<=drag)break; if(T_(s,at)>drag){om=0}else break /* the pawl holds it back */}at+=om*dt/w}c[((Math.round(at)%q.n)+q.n)%q.n]++;N++}
  const p=c.map(x=>x/N*q.n);console.log(`drag ${drag} Nmm, spin ${spin}+-${sd} turns: most likely row ${Math.max(...p).toFixed(2)} x even, least ${Math.min(...p).toFixed(2)} x  (${N} spins, noise about ${(1/Math.sqrt(N/q.n)).toFixed(2)})`)}}
}
run.light = async () => {
const st=await stand(), {q,m,L,T,parts}=st, rad=Math.PI/180
const mo=new B.Motion(q,L,m);mo.begin(3)
const FILL=.5,g=9.81e-3*1.24e-3*FILL
const group=(re)=>parts.filter(p=>re.test(p.name))
const L2=[['lever A',/^(lever A|roller, lever A|cap, lever A|roller, cam A|cap, cam A)$/,L.Q,9,B.rollAt(q,L,q.ask)],
['lever B',/^(lever B|roller, lever B|cap, lever B|roller, cam B|cap, cam B)$/,L.Q,9,B.rollAt(q,L,q.ask)],
['lever 1 with latch',/^(lever 1|roller, lever 1|cap, lever 1|latch 1)$/,L.Q,9,B.rollAt(q,L,q.ask)],
['bar M and arms',/^(bar M.*|roller, cam M.*|cap, cam M.*)$/,L.Q,9,L.F],
['bar R and arms',/^(bar R.*|roller, cam R|cap, cam R)$/,L.Q,9,L.F],
['lock lever',/^(lock lever|roller, lock|cap, lock)$/,L.K,6,null],
['lift lever',/^(lift lever|left arm of the lift lever|roller, lift lever|cap, lift lever)$/,L.K,6,null],
['reset bar',/reset bar|bar that resets/,L.K,6,null],
['catch',/^catch of the right/,L.K,6,null]]
for(const [n,re,P,r] of L2){const ps=group(re);let lo=[1e9],hi=[-1e9];let mass=0
 for(let t=0;t<mo.T;t+=.02){const o=mo.state(t);let mom=0,w=0;for(const p of ps){const s=B.placed(p,o),c=cg(s);s.delete();mom+=-c.V*g*(c.c[1]-P[0]);w+=c.V*g} mass=w;if(mom<lo[0])lo=[mom,t];if(mom>hi[0])hi=[mom,t]}
 console.log(n.padEnd(22),`weight ${mass.toFixed(3)} N; moment ${lo[0].toFixed(1)} (turn ${lo[1]?.toFixed(2)}) to ${hi[0].toFixed(1)} Nmm (turn ${hi[1]?.toFixed(2)}); friction on its rod .3: ${(.3*mass*r).toFixed(1)}, .6: ${(.6*mass*r).toFixed(1)} Nmm`)}
const loc=B.local(q,L),piv=loc(B.LATCH.s,B.LATCH.h);{const p=parts.find(p=>p.name==='latch 1'),c=cg(p.s),tail=loc(0,0);const lever=[q.store,q.ask,q.off,q.in];for(const t of lever){const a=t-q.ask,rot=v=>B.spin2(v,L.Q,a),C=rot([c.c[1],c.c[2]]),PP=rot(piv),Tt=rot(tail);const w=c.V*g;console.log('latch: weight',(w*1000).toFixed(1),'mN, arm of weight',(C[0]-PP[0]).toFixed(1),'mm; force at the tail',(w*Math.abs(C[0]-PP[0])/Math.hypot(Tt[0]-PP[0],Tt[1]-PP[1])*1000).toFixed(1),'mN; tail is',[(Tt[0]-PP[0]).toFixed(0),(Tt[1]-PP[1]).toFixed(0)],'from the pin; toward drum:',[(L.O[0]-Tt[0]).toFixed(0),(L.O[1]-Tt[1]).toFixed(0)],'friction on pin .3 leaves',((1-.3*2.15/Math.abs(C[0]-PP[0]))*100).toFixed(0)+'%')}}
{const p=parts.find(p=>p.name==='feeler 1'),c=cg(p.s);console.log('feeler: weight',(c.V*g*1000).toFixed(1),'mN, centre of weight from its edge',c.c.slice(1).map(v=>v.toFixed(2)),'lean',(q.d.th/rad).toFixed(1),'deg; stop',(q.d.stop/rad).toFixed(1),'tail',q.d.tail)
 for(const a of [2,5,q.d.th/rad,q.d.th/rad+q.d.reset]){const mm=c.V*g*(c.c[2]*Math.sin(a*rad));console.log('  leaning',a.toFixed(1),'deg: moment',mm.toFixed(3),'Nmm (over 0: falls further), force at the tip',(mm/q.d.tail*1000).toFixed(2),'mN, at the blade',(mm/q.d.zb*1000).toFixed(2),'mN')}}
{const p=parts.find(p=>p.name==='pawl'),c=cg(p.s);console.log('pawl weight',(c.V*g*1000).toFixed(0),'mN; arm',c.c[1].toFixed(1),'force on ratchet',(c.V*g*c.c[1]/q.hook.L*1000).toFixed(1),'mN')}
{const c0=group(/^(carriage|knife edge)$/).map(p=>cg(p.s));const f=cg(parts.find(p=>p.name==='feeler 1').s);let W=0,Mo=0;for(const c of c0){W+=c.V*g;Mo+=c.V*g*(c.c[1]-L.H1[0])}W+=8*f.V*g;Mo+=8*f.V*g*(0-L.H1[0]);console.log('carriage with feelers: weight',W.toFixed(2),'N, moment about its hinge',Mo.toFixed(0),'Nmm; at the feelers (y=0)',(Mo/136).toFixed(2),'N; at the lug y=95:',(Mo/(95+136)).toFixed(2),'N, friction in hinge r6 .6:',(.6*6*W).toFixed(1),'Nmm')}
}
run.sag = async () => {
const st=await stand(),{q,L,parts}=st,d=q.d,b=n=>parts.find(p=>p.name===n).s.boundingBox(),ps=b('programme shaft'),cam=(L.liftCam[0]+L.liftCam[1])/2,x1=(L.right[0]+L.right[1])/2,x2=(L.end[0]+L.end[1])/2
console.log('shaft from',ps.min[0].toFixed(0),'to',ps.max[0].toFixed(0),'; bearings at',x1.toFixed(0),x2.toFixed(0),'; lift cam at',cam.toFixed(0))
const holds=parts.filter(p=>/^sheet/.test(p.name)).map(p=>[p.name,p.s.boundingBox()]).filter(([n,c])=>c.min[1]<L.G[1]-9&&c.max[1]>L.G[1]+9&&/x/.test('x')&&c.min[2]<0&&c.max[2]>0).map(([n,c])=>`${n} ${c.min[0].toFixed(0)}..${c.max[0].toFixed(0)} y to ${c.max[1].toFixed(0)}`);console.log('sheets that reach the shaft (y '+L.G[0].toFixed(0)+'):',holds.filter(s=>+s.split('y to ')[1]>L.G[0]).join('; '))
const a=x1-cam,sp=x2-x1,S=B.S,nose=B.add2(L.K,V.LIFT.nose),nn=B.add2(nose,L.G,-1),nl=Math.hypot(...nn),n=nn.map(v=>v/nl),arm=V.LIFT.nose,per=Math.abs(-arm[1]*n[0]+arm[0]*n[1]) // way of the nose along the push for one radian
const W=2.0,mom=W*136,tipArm=L.K[0]-60,Fl=(mom/(60+136)),torque=Fl*tipArm,F=torque/per
const I=14**4/12*.9
for(const [n,play,E] of [['drawn play only',.15,2400],['with walls .05 each',.25,1900]]){const bend=F*a*a*(a+sp)/3/E/I,s=play+2*play*a/sp+bend,rot=s/per,low=rot*tipArm,at0=low*136/196;console.log(`${n}: push of the cam ${F.toFixed(1)} N, bends ${bend.toFixed(2)}, cam gives way ${s.toFixed(2)} mm, lever tip ${low.toFixed(2)} mm, carriage at the feelers ${at0.toFixed(2)} mm lower`)}
const R=M.margins2(q).filter(r=>/pushed|reset|tripped|clears the input|left alone/.test(r.name));for(const r of R)console.log(r.name,'room',r.room.toFixed(2),'sum',r.need.toFixed(2),r.stack?.map(s=>s[0]+' '+s[1].toFixed(2)).join('; ').slice(0,300))
const e=d.stacks.unlock.reduce((s,x)=>s+x[1],0);console.log('blade out of the slots: uu',d.uu,'tooth',d.toothH.toFixed(2),'enter',d.enter,'room',(d.uu-d.toothH-d.enter).toFixed(2),'or to the tooth itself',(d.uu-d.toothH).toFixed(2),'sum',e.toFixed(2),d.stacks.unlock.map(s=>s[0]+' '+s[1].toFixed(2)).join('; '),'uc',d.uc,'uf',d.uf)
}
run.strength = async () => {
const st=await stand(),{q,L,T,parts}=st,get=n=>parts.find(p=>p.name===n).s
const cut=(s,x)=>s.rotate([0,-90,0]).slice(x) // plane (z,-?) : coordinates [z?]
const J=(cs,h=.25)=>{const b=cs.bounds(),nx=Math.ceil((b.max[0]-b.min[0])/h)+3,ny=Math.ceil((b.max[1]-b.min[1])/h)+3,polys=cs.toPolygons(),inn=(x,y)=>polys.reduce((n,p)=>n+(p.reduce((c,a,i)=>{const d=p[(i+1)%p.length];return(a[1]>y)!==(d[1]>y)&&x<(d[0]-a[0])*(y-a[1])/(d[1]-a[1])+a[0]?!c:c},false)?1:0),0)%2;const I=new Uint8Array(nx*ny),F=new Float64Array(nx*ny);for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)I[i*ny+j]=inn(b.min[0]+(i-1)*h,b.min[1]+(j-1)*h);for(let k=0;k<6000;k++)for(let i=1;i<nx-1;i++)for(let j=1;j<ny-1;j++){const c=i*ny+j;if(I[c]){const v=(F[c-1]+F[c+1]+F[c-ny]+F[c+ny]+2*h*h)/4;F[c]+=1.8*(v-F[c])}}let s=0,g=0;for(let i=1;i<nx-1;i++)for(let j=1;j<ny-1;j++){const c=i*ny+j;if(I[c]){s+=F[c]*2*h*h;g=Math.max(g,Math.hypot(F[c+1]-F[c-1],F[c+ny]-F[c-ny])/2/h)}}return{J:s,Wt:s/g}}
const ps=cut(get('programme shaft'),230),full=J(ps),hollow=ps.subtract(ps.offset(-.9,'Miter',2)),A=ps.offset(-.45,'Miter',2).area(),per=(p=>p.toPolygons().reduce((s,l)=>s+l.reduce((t,a,i)=>{const b=l[(i+1)%l.length];return t+Math.hypot(a[0]-b[0],a[1]-b[1])},0),0))(ps.offset(-.45,'Miter',2)),Jh=4*A*A*.9/per
console.log('programme shaft solid J',full.J.toFixed(0),'W',full.Wt.toFixed(0),'; skin of 0.9 mm: J',Jh.toFixed(0),'W',(2*A*.9).toFixed(0))
for(const [n,t] of [['.3 soft',3.8],['.3 stiff',6.0],['.6 soft',13.7],['.6 stiff',21.6]])console.log(' ',n,t,'Nm: shear solid',(t*1e3/full.Wt).toFixed(0),'skin',(t*1e3/2/A/.9).toFixed(0),'N/mm2; winds up between wheel and cam A (60 mm), G',n.includes('soft')?700:1100,':',(t*1e3*60/(n.includes('soft')?700:1100)/full.J/rad).toFixed(1),'deg solid',(t*1e3*60/(n.includes('soft')?700:1100)/Jh/rad).toFixed(1),'deg skin')
for(const [n,x,rest] of [['lever A',L.A,q.store],['lever B',L.B,q.store],['bar M, left arm',L.ML,q.barOff]]){const f=B.spin2(L.F,L.Q,q.ask-rest),s=get(n);const at=xx=>{const c=s.rotate([0,-90,0]).slice(xx);return c.toPolygons().map(l=>l.map(v=>[v[1],-v[0]]))}
 // area of the section in a disc round the pin, slice by slice across the thickness
 const ar=xx=>{const c=s.rotate([0,-90,0]).slice(xx);const C=new T.C([Array.from({length:60},(_,i)=>{const a=2*Math.PI*i/60;return[-(f[1]+8.4*Math.sin(a)),f[0]+8.4*Math.cos(a)]})]);return c.intersect(C).area()};console.log(n,'lane',x.map(v=>v.toFixed(2)),'area within 8.4 mm of the pin, by depth:',[.2,.7,1.2,1.35,1.6,2.5,3.5,4.2].map(d=>d+':'+ar(x[0]+d).toFixed(0)).join(' '))
 // least width of the web on a circle of 8.3 mm round the pin
 const p=at(x[0]+.6);const ins=(y,z)=>p.reduce((n,l)=>n+(l.reduce((c,a,i)=>{const b=l[(i+1)%l.length];return(a[1]>z)!==(b[1]>z)&&y<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]?!c:c},false)?1:0),0)%2;let k=0,a0=0,ya=0,za=0;for(let i=0;i<3600;i++){const a=i/3600*2*Math.PI;if(ins(f[0]+8.3*Math.cos(a),f[1]+8.3*Math.sin(a))){k++;ya+=Math.cos(a);za+=Math.sin(a)}}const w=k/3600*2*Math.PI*8.3,dir=Math.atan2(za,ya),load=Math.atan2(f[1]-L.G[1],f[0]-L.G[0]);console.log('   web',w.toFixed(1),'mm wide,1.3 thick, runs at',(dir/rad).toFixed(0),'deg from the pin; the cam (at rest) pushes along',(load/rad).toFixed(0),'deg')
 const roll=parts.find(p=>p.name===`roller, cam ${n.includes('M')?'M, left':n.slice(-1)}`).s.boundingBox();const off=(roll.min[0]+roll.max[0])/2-(x[0]+.65);console.log('   roller',(roll.max[0]-roll.min[0]).toFixed(2),'wide, its middle',off.toFixed(2),'mm beside the middle of the web')
 for(const [mu,F] of n.includes('M')?[['.3 soft',36],['.3 stiff',56],['.6 soft',122],['.6 stiff',192]]:[['.3 soft',63],['.3 stiff',100],['.6 soft',205],['.6 stiff',323]])console.log('   friction',mu,F,'N: bending',(F*off*6/w/1.3**2+F/w/1.3).toFixed(0),'N/mm2 if pushed along the web;  leans',(F*off*5.3/((mu.includes('soft')?1900:3000)*w*1.3**3/12)/rad).toFixed(1),'deg')}
}
run.fit = async () => {
const st=await stand(),{q,m,L,T,parts}=st,get=n=>parts.find(p=>p.name===n).s,hit=(a,b)=>{const x=a.intersect(b),v=x.volume();x.delete();return v}
for(const k of [0,1,2]){const ok=[];for(let r=0;r<q.n;r++)if(hit(get(`code ${k}`).rotate([r*q.step,0,0]),get('sleeve'))<.5)ok.push(r);console.log(`code plate ${k} goes on the sleeve turned by`,ok.join(', '),'rows')}
const S=[1,2,3,4,5,6,7].map(j=>get(`stave ${j} of the look-up drum`)),hub=get('hub of the look-up drum');{const base=S[0];let n=0;for(let j=0;j<7;j++)if(hit(base.rotate([j*360/7,0,0]),hub)<1)n++;for(let j=0;j<7;j++)if(hit(base.rotate([-j*360/7,0,0]),hub)<1)n+=0;console.log('stave 1 fits',n,'of 7 places on the hub')}
{const r=get('ring 3'),hub=get('hub'),x=r.boundingBox();let n=[];for(let j=0;j<8;j++)if(hit(r.translate([(j-2)*q.d.pitch,0,0]),hub)<.5)n.push(j+1);const mir=r.translate([-(x.min[0]+x.max[0])/2,0,0]).rotate([0,180,0]).translate([(x.min[0]+x.max[0])/2,0,0]);let f=[];for(let a=0;a<360;a+=1)if(hit(mir.rotate([a,0,0]),hub)<.5)f.push(a);console.log('ring 3 fits places',n.join(' '),'; turned back to front it goes on at',f.join(' ')||'no angle')}
{const a=360/q.teethD,sh=a*rad*q.R1;console.log(`gears 80:32:80, a row is ${(80/q.n).toFixed(2)} teeth. One tooth off turns the look-up drum by ${a} deg = ${sh.toFixed(2)} mm at its pegs; a peg may be ${((q.d.pegZ+q.pegW)/2-q.d.land-q.nubSwing).toFixed(2)} mm beside its nub, the next row begins after ${(M.lookRoom(q)-q.nubSwing).toFixed(2)} mm`)}
for(const [n,x] of [['cam A',L.A],['cam B',L.B],['cam M, left',L.ML],['cam R',L.RL],['cam M, right',L.MR],['cam, lift',null],['cam, reset',null],['barrel of the slide',null]]){const s=get(n),shaft=get('programme shaft'),b=s.boundingBox(),c=(b.min[0]+b.max[0])/2;let f=[];for(let a=0;a<360;a+=5){const t=s.translate([-c,0,0]).rotate([0,180,0]).rotate([a,0,0]).translate([c,0,0]);if(hit(t,shaft)<1)f.push(a)}const g=[];for(let a=0;a<360;a+=90)if(hit(s.rotate([a,0,0]),shaft)<1)g.push(a);console.log(n,'fits its shaft turned by',g.join(' '),'; back to front at',f.join(' ')||'none')}
{const d=get('hub'),s=get('sleeve');const f=[];for(let a=0;a<360;a+=60)if(hit(d.rotate([a,0,0]),s)<.5&&true)f.push(a);console.log('hub and sleeve by their dogs alone:',f.join(' '))}
{const g=n=>get(n);let f=[];for(let a=0;a<360;a+=1)if(hit(g('ratchet with the ring of words').rotate([a,0,0]),g('stub axle'))<.3)f.push(a);console.log('ring of words on its axle at',f.join(' '))}
}
run.read = async () => {
for(const file of ['drum-tales-refrain','drum-tales-small','drum-rhymes-small']){
const st=await stand(file),{q,L,T,parts}=st,m0=load(file),get=n=>parts.find(p=>p.name===n).s,n=q.n,w=2*Math.PI/n
const inn=(ps,y,z)=>ps.reduce((k,p)=>k+(p.reduce((c,a,i)=>{const b=p[(i+1)%p.length];return(a[1]>z)!==(b[1]>z)&&y<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]?!c:c},false)?1:0),0)%2===1
const cut=(s,x)=>s.rotate([0,-90,0]).slice(x).toPolygons().map(l=>Array.from(l,v=>[v[1],-v[0]]))
const arcs=(ps,r)=>{const N=7200,on=[];for(let i=0;i<N;i++){const a=i/N*2*Math.PI;on.push(inn(ps,r*Math.cos(a),r*Math.sin(a)))}const out=[];let i0=on.indexOf(false);if(i0<0)return[];for(let k=1,s=null;k<=N;k++){const i=(i0+k)%N;if(on[i]&&s==null)s=i0+k;if(!on[i]&&s!=null){out.push(((s+i0+k-1)/2/N*2*Math.PI)%(2*Math.PI));s=null}}return out}
const R=n-0,pegs=Array.from({length:n},()=>[]),half=[];const tip=Math.asin(q.d.s/2/q.d.Rp)
for(let h=0;h<q.H;h++){const c=cut(get(`ring ${h+1}`),(h+.5)*q.d.pitch);const hi=arcs(c,q.d.Rp-1),lo=arcs(c,q.d.Rp-q.step2-1);for(let r=0;r<n;r++)pegs[r][h]=[0,0];const put=(as,v)=>{for(const a of as){let x=(Math.PI/2-a)/w;const r=Math.round(x),side=x-r;/* the peg stands to the right (side>0) or left */pegs[((r%n)+n)%n][h][side>0?0:1]=v}};put(lo,1);put(hi,2)}
const rightIsDead=D.tipAt(q.d,true)>0 // tip of a feeler whose left nub was pressed
const blocked=(r,y)=>pegs[r].some((p,h)=>p[(y[h]?!rightIsDead:rightIsDead)?0:1]===2)
const fullrow=r=>pegs[r].every(p=>p[0]>=1&&p[1]>=1)
const sets=[0,1,2].map(()=>Array.from({length:n},()=>Array(q.H).fill(0))),st7=parts.filter(p=>/^stave/.test(p.name)).map(p=>p.s),a0=V.lookTurn(q)
for(let k=0;k<3;k++)for(let h=0;h<q.H;h++){const x=(h+.5)*q.d.pitch+(k-1)*q.d.sub;for(const s of st7)for(const a of arcs(cut(s,x),q.R1-1.5)){let r=(-Math.PI/2+q.side*Math.PI/180-a)/w;/* row 0 stands over the feelers at side q.side from straight down */const ri=Math.round(r);if(Math.abs(r-ri)>.25)console.log('odd angle',r);sets[k][((ri%n)+n)%n][h]=1}}
const ask=[],store=[];for(let k=0;k<=q.discs;k++){const c=cut(get(`code ${k}`),(L.codes[k][0]+L.codes[k][1])/2);for(const a of arcs(c,q.codeR+q.bump-.7)){const x=(Math.PI/2-L.aQ-a)/w,r=Math.round(x),d=(r-x)*w*q.codeR;const ri=((r%n)+n)%n;if(Math.abs(d)<1.5)(ask[ri]||=[]).push(k);else{/* store bumps stand q.apart further on */const y=(Math.PI/2-L.aQ-a+q.apart/q.codeR)/w,r2=((Math.round(y)%n)+n)%n;store[r2]=k}}}
const m=m0,p=new DrumPoet(m),rng=rngOf(77);let words=0,bad=0,stops=0,never=0
for(let poem=0;poem<1200;poem++){const ctx=[p.V];let A=m.drumRows.length,Bb=A,disc=Array(q.discs+1).fill(A),row=A;for(let i=0;i<32;i++){const j=Math.floor(rng()*n);const a=(ask[row]||[0])[0],v=disc[a];const y=Array.from({length:q.H},(_,h)=>+!(sets[0][v][h]||sets[1][Bb][h]||sets[2][row][h]));Bb=row;if(store[row])disc[store[row]]=row
 let got=-1;for(let k=0;k<n;k++){const r=(m.drumRows.length+1+j+k)%n;if(!blocked(r,y)){got=r;break}}
 const t=p.step(ctx,{row:p.R,rng:()=>(j+.5)/n});words++;if(got!==t.row||y.slice(0,m.H).join()!==t.y.join())bad++;if(got<0)never++;if(got<0||m.drumRows[got]===p.stop){if(got>=0&&!fullrow(got))stops++;break}ctx.push(t.word);row=got;if(t.row!==got)break}}
console.log(`${file}: ${words} words written from pegs, bumps and staves read off the solids: ${bad} differ from the model; full stop rows without low pegs met ${stops}; no row allowed at all, the left handle never stops: ${never} times (${(never/1200*100).toFixed(1)} % of poems)`)}
}
for (const n of modes.length ? modes : Object.keys(run)) { if (!run[n]) throw Error('no mode ' + n); console.log('\n' + n); await run[n]() }
