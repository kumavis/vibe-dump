(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const o of r.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&i(o)}).observe(document,{childList:!0,subtree:!0});function e(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(s){if(s.ep)return;s.ep=!0;const r=e(s);fetch(s.href,r)}})();const Ih="modulepreload",Dh=function(n,t){return new URL(n,t).href},Uc={},jd=function(t,e,i){let s=Promise.resolve();if(e&&e.length>0){const o=document.getElementsByTagName("link"),a=document.querySelector("meta[property=csp-nonce]"),c=(a==null?void 0:a.nonce)||(a==null?void 0:a.getAttribute("nonce"));s=Promise.allSettled(e.map(l=>{if(l=Dh(l,i),l in Uc)return;Uc[l]=!0;const d=l.endsWith(".css"),h=d?'[rel="stylesheet"]':"";if(!!i)for(let g=o.length-1;g>=0;g--){const _=o[g];if(_.href===l&&(!d||_.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${l}"]${h}`))return;const p=document.createElement("link");if(p.rel=d?"stylesheet":Ih,d||(p.as="script"),p.crossOrigin="",p.href=l,c&&p.setAttribute("nonce",c),document.head.appendChild(p),d)return new Promise((g,_)=>{p.addEventListener("load",g),p.addEventListener("error",()=>_(new Error(`Unable to preload CSS for ${l}`)))})}))}function r(o){const a=new Event("vite:preloadError",{cancelable:!0});if(a.payload=o,window.dispatchEvent(a),!a.defaultPrevented)throw o}return s.then(o=>{for(const a of o||[])a.status==="rejected"&&r(a.reason);return t().catch(r)})},bn={halfX:24,halfZ:16},Kd=3,ft={baseIncome:3,incomeEvery:2,incomeCap:6,perWell:1,archiveDraw:1,handMax:7,openingHand:4,drawPerTurn:1,ap:2,commanderAp:3,apOverflow:2,moveAp:1,attackAp:1,abilityAp:1,engagedMoveAp:1,deploy:{unit:"line",emplacement:"line",artifact:"radius"},deployRange:8,meleeRange:1.5,guardRadius:3,captureRadius:2.5,summonRings:1,stackCap:200,logMax:300,defaultRadius:.8,defaultRange:1,eps:1e-6},Zd=[{x:-20,z:0},{x:20,z:0}],Jd=[{id:"w0",type:"archive",x:0,z:0,radius:2.5},{id:"w1",type:"mana",x:0,z:-11,radius:2.5},{id:"w2",type:"mana",x:0,z:11,radius:2.5}],Qd=[{id:"o0",prop:"siegeTower",x:0,z:-5.5,radius:2,rot:0},{id:"o1",prop:"barricade",x:-9,z:-4,radius:1.5,rot:.4},{id:"o2",prop:"barricade",x:9,z:-4,radius:1.5,rot:-.4},{id:"o3",prop:"ballista",x:-7,z:8,radius:1.3,rot:0},{id:"o4",prop:"ballista",x:7,z:8,radius:1.3,rot:Math.PI}];function Uh(n){if(typeof n=="number"&&Number.isFinite(n))return n>>>0;const t=String(n??"chalkfield");let e=2166136261;for(let i=0;i<t.length;i++)e=Math.imul(e^t.charCodeAt(i),16777619);return e>>>0}function Nh(n){let t=n.rngState=n.rngState+1831565813>>>0;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Oh(n,t){for(let e=t.length-1;e>0;e--){const i=Math.floor(Nh(n)*(e+1));[t[e],t[i]]=[t[i],t[e]]}return t}let Mo=null;function $o(n){if(!n||typeof n.getCard!="function"||!n.DECKS)throw new Error("chalkfield: registry must provide getCard(id) and DECKS");Mo=n}function Xo(){if(!Mo)throw new Error("chalkfield: no card registry - call setRegistry(registry) or pass opts.registry");return Mo}function ee(n){const t=Xo().getCard(n);if(!t)throw new Error("chalkfield: unknown card "+n);return t}const En=ft.eps,_t=(n,t)=>Math.hypot(n.x-t.x,n.z-t.z),Oe=(n,t)=>_t(n,t)-(n.radius||0)-(t.radius||0),Nc=(n,t,e,i)=>_t(n,e)<t+i-En;function Wr(n,t,e){const i=t.x-n.x,s=t.z-n.z,r=i*i+s*s;let o=r>0?((e.x-n.x)*i+(e.z-n.z)*s)/r:0;return o=Math.max(0,Math.min(1,o)),Math.hypot(n.x+i*o-e.x,n.z+s*o-e.z)}function nr(n,t,e=0){return Math.abs(n)<=bn.halfX-e+En&&Math.abs(t)<=bn.halfZ-e+En}function tu(n,t){const e=t.x-n.x,i=t.z-n.z;return e*e+i*i<En*En?0:Math.atan2(i,e)}const kh=n=>Math.atan2(Math.sin(n),Math.cos(n));function eu(n,t,e,i,s=0){if(n.shape==="circle")return _t(t,i)<=n.radius+s+En;const r=tu(t,e),o=Math.cos(r),a=Math.sin(r);if(n.shape==="line"){const c={x:t.x+o*n.length,z:t.z+a*n.length};return Wr(t,c,i)<=n.width/2+s+En}if(n.shape==="cone"){const c=_t(t,i);if(c>n.length+s+En)return!1;if(c<En)return!0;const l=n.angle*Math.PI/360;if(Math.abs(kh(Math.atan2(i.z-t.z,i.x-t.x)-r))<=l+En)return!0;for(const d of[-1,1]){const h=r+d*l,u={x:t.x+Math.cos(h)*n.length,z:t.z+Math.sin(h)*n.length};if(Wr(t,u,i)<=s+En)return!0}return!1}throw new Error("unknown area shape "+n.shape)}const hi=(n,t)=>t==null?null:n.entities[t]||n.dead[t]||null,zn=(n,t)=>n.born-t.born;function ca(n,t,e){return t==="ally"?n.owner===e:t==="enemy"?n.owner!==e:!0}function ne(n,t){const e=hi(n,t);if(!e)return null;const i=ee(e.defId),s=i.stats||{},r={atk:s.atk??0,armor:s.armor??0,move:s.move??0,range:s.range??ft.defaultRange,maxHp:s.hp??1,ap:s.ap??(e.kind==="commander"?ft.commanderAp:ft.ap),radius:e.radius,keywords:[...i.keywords||[]]},o=e.mods.map(a=>({...a}));if(n.entities[e.id])for(const a of Object.values(n.entities)){const c=ee(a.defId).auras;if(c){for(const l of c)if(!(a.id===e.id&&!l.self)&&ca(e,l.filter||"ally",a.owner)&&!(l.radius!=null&&_t(a,e)>l.radius+e.radius+ft.eps))for(const d of l.mods||[])o.push({...d,stamp:a.born})}}o.sort((a,c)=>a.stamp-c.stamp);for(const a of o){const c=a.stat==="hp"?"maxHp":a.stat;c==="keyword"||c==="keywords"?a.remove?r.keywords=r.keywords.filter(l=>l!==a.keyword):a.keyword&&!r.keywords.includes(a.keyword)&&r.keywords.push(a.keyword):a.set!=null?r[c]=a.set:r[c]=(r[c]??0)+(a.amount??0)}for(const a of["atk","armor","move","range","maxHp","ap"])r[a]=Math.max(0,r[a]);return(e.kind==="emplacement"||e.kind==="artifact")&&(r.move=0),e.kind==="artifact"&&(r.atk=0,r.ap=0,r.maxHp=null),r}const Fh=(n,t,e)=>{var i;return!!((i=ne(n,t))!=null&&i.keywords.includes(e))},zh=(n,t)=>!!(n!=null&&n.statuses.some(e=>e.type===t)),ir=n=>zh(n,"stun"),Si=n=>n.kind==="unit"||n.kind==="commander";function qo(n,t){return Si(t)?Object.values(n.entities).filter(e=>e.owner!==t.owner&&Si(e)&&Oe(t,e)<=ft.meleeRange+ft.eps&&ne(n,e.id).atk>0).sort(zn):[]}const As=(n,t)=>qo(n,t).length>0;function nu(){return{events:[],pending:[],seq:0,resolutions:0}}function pe(n,t,e){t.events.push(e),n.log.push(e),n.log.length>ft.logMax&&n.log.splice(0,n.log.length-ft.logMax)}function Zn(n,t,e,i={}){n.pending.push({on:t,seq:n.seq++,subjectId:(e==null?void 0:e.id)??null,owner:(e==null?void 0:e.owner)??null,kind:(e==null?void 0:e.kind)??null,x:e==null?void 0:e.x,z:e==null?void 0:e.z,radius:(e==null?void 0:e.radius)||0,targetId:(e==null?void 0:e.id)??null,sourceId:(e==null?void 0:e.id)??null,...i})}function Ei(n,t,e,i,s=null){if(!nr(t,e,i))return!1;const r={x:t,z:e};for(const o of n.obstacles)if(Nc(r,i,o,o.radius))return!1;for(const o of Object.values(n.entities))if(o.id!==s&&Nc(r,i,o,o.radius))return!1;return!0}function $r(n,t,e,i,s=null,r=8){if(Ei(n,t.x,t.z,e,s))return{x:t.x,z:t.z};const o=i||e*2+.3;for(let a=1;a<=r;a++){const c=6*a;for(let l=0;l<c;l++){const d=l/c*Math.PI*2,h={x:t.x+Math.cos(d)*o*a,z:t.z+Math.sin(d)*o*a};if(Ei(n,h.x,h.z,e,s))return h}}return null}function Xr(n,t,e,i,s,r={}){var h;const o=ee(e),a=n.nextId++,c=r.kind||(["emplacement","commander","artifact"].includes(o.kind)?o.kind:"unit"),l={id:"e"+a,owner:i,defId:e,kind:c,x:s.x,z:s.z,radius:((h=o.stats)==null?void 0:h.radius)??ft.defaultRadius,hp:0,maxHp:0,born:a,ap:0,usedAbilities:[],statuses:[],mods:[],cardUid:r.cardUid??null,cardOwner:i,lastHitBy:null};n.entities[l.id]=l;const d=ne(n,l.id);return c==="artifact"?l.hp=l.maxHp=null:l.hp=l.maxHp=d.maxHp,l.ap=c==="unit"&&!d.keywords.includes("rush")?0:d.ap,pe(n,t,{type:"entitySpawned",id:l.id,owner:i,defId:e,kind:c,x:l.x,z:l.z,entity:JSON.parse(JSON.stringify(l))}),Zn(t,"summoned",l),l}function Ms(n,t,e,i,s){const r=n.entities[e];if(!r||r.kind==="artifact"||!(i>0))return 0;let o=0;const a=r.statuses.find(c=>c.type==="shield");return a&&(o=Math.min(a.amount,i),a.amount-=o,i-=o,a.amount<=0&&r.statuses.splice(r.statuses.indexOf(a),1)),r.hp-=i,i>0&&(r.lastHitBy=s??null),pe(n,t,{type:"damageDealt",targetId:e,amount:i,absorbed:o,sourceId:s??null}),i>0&&Zn(t,"damaged",r,{sourceId:s??null}),i}function Yo(n,t,e,i){const s=n.players[e];for(let r=0;r<i;r++){if(!s.library.length){s.fatigue++,pe(n,t,{type:"fatigue",player:e,amount:s.fatigue}),Ms(n,t,s.commanderId,s.fatigue,null);continue}const o=s.library.shift(),a=s.hand.length>=ft.handMax;(a?s.discard:s.hand).push(o),pe(n,t,{type:"cardDrawn",player:e,uid:o.uid,defId:o.defId,burned:a})}}function Ys(n,t,e,i){const s=n.players[e];s.mana=i,pe(n,t,{type:"manaChanged",player:e,mana:i,income:s.income})}const iu=n=>n.kind==="unit"||n.kind==="commander";function su(n,t){for(const e of n.wells){const i=new Set;for(const r of Object.values(n.entities))iu(r)&&_t(r,e)<=e.radius+ft.eps&&i.add(r.owner);const s=i.size===1?[...i][0]:null;s!==e.owner&&(e.owner=s,pe(n,t,{type:"wellCaptured",wellId:e.id,owner:s}))}}function Bh(n,t,e){const i=Object.values(n.entities);for(const s of i.filter(r=>r.kind==="artifact"&&r.owner!==e).sort((r,o)=>r.born-o.born)){const r=ee(s.defId).captureRadius??ft.captureRadius,o=a=>i.some(c=>c.owner===a&&iu(c)&&_t(c,s)<=r+c.radius+ft.eps);o(e)&&!o(s.owner)&&(s.owner=e,pe(n,t,{type:"artifactCaptured",id:s.id,owner:e}))}}const ti=ft.eps,Oc=new WeakMap;function Hh(n){let t="";for(const e in n.entities){const i=n.entities[e];t+=`${e}:${i.x},${i.z},${i.owner},${i.mods.length}${i.mods.some(s=>s.keyword)?"k":""};`}return t}function jo(n){const t=Hh(n);let e=Oc.get(n);return(!e||e.sig!==t)&&(e={sig:t,blockers:null,kw:new Map,graphs:new Map,trees:new Map},Oc.set(n,e)),e}const la=(n,t,e)=>(t.kw.has(e.id)||t.kw.set(e.id,ne(n,e.id).keywords),t.kw.get(e.id));function Gh(n){const t=jo(n);return t.blockers||(t.blockers=[...n.obstacles,...Object.values(n.entities).filter(e=>la(n,t,e).includes("blocker"))]),t.blockers}function bi(n,t,e){for(const i of Gh(n))if(!(t.id&&i.id===t.id||e.id&&i.id===e.id)&&Wr(t,e,i)<i.radius-ti)return!1;return!0}function Vh(n,t,e){const i=n.obstacles.map(s=>({id:s.id,x:s.x,z:s.z,R:s.radius+e.radius}));for(const s of Object.values(n.entities))s.id!==e.id&&(s.owner!==e.owner||s.kind==="artifact"||la(n,t,s).includes("blocker"))&&i.push({id:s.id,x:s.x,z:s.z,R:s.radius+e.radius});return i}const qr=(n,t,e)=>{for(const i of e)if(Wr(n,t,i)<i.R-ti)return!1;return!0},Hr=Math.PI*2,Nn=n=>(n%Hr+Hr)%Hr,yo=n=>Math.max(-1,Math.min(1,n)),Vs=(n,t)=>({x:n.x+Math.cos(t)*n.R,z:n.z+Math.sin(t)*n.R});function Wh(n,t,e){const i=[];for(const s of t){if(s===n)continue;const r=_t(n,s);if(!(r>=n.R+s.R||r<=n.R-s.R)){if(r<=s.R-n.R)return[[0,Math.PI]];i.push([Math.atan2(s.z-n.z,s.x-n.x),Math.acos(yo((n.R*n.R+r*r-s.R*s.R)/(2*n.R*r)))])}}for(const[s,r,o]of[[1,0,bn.halfX-e],[-1,0,bn.halfX-e],[0,1,bn.halfZ-e],[0,-1,bn.halfZ-e]]){const a=(o-(s*n.x+r*n.z))/n.R;a<1&&i.push([Math.atan2(r,s),a<=-1?Math.PI:Math.acos(a)])}return i}function ys(n,t,e){for(const[i,s]of n){if(s>=Math.PI-1e-12)return!1;const r=Nn(i-s-t);if(r<e-1e-9||r+2*s>Hr+1e-9)return!1}return!0}function ru(n,t){const e=_t(n,t),i=Math.atan2(n.z-t.z,n.x-t.x);if(e<t.R-ti)return[];if(e<=t.R+1e-9)return[i];const s=Math.acos(t.R/e);return[i-s,i+s]}function $h(n,t){const e=_t(n,t),i=Math.atan2(t.z-n.z,t.x-n.x),s=[];if(e>Math.abs(n.R-t.R)){const r=Math.acos(yo((n.R-t.R)/e));s.push([i+r,i+r],[i-r,i-r])}if(e>n.R+t.R){const r=Math.acos(yo((n.R+t.R)/e));s.push([i+r,i+r+Math.PI],[i-r,i-r+Math.PI])}return s}function au(n,t,e){const i=Vh(n,t,e),s=i.filter(u=>_t(e,u)>=u.R-ti),r=`${e.owner}|${e.radius}|${e.kind==="unit"||e.kind==="commander"?"":e.id}|${i.length-s.length?s.map(u=>u.id).join(","):""}`;let o=t.graphs.get(r);if(o)return o;const a=s.map(u=>Wh(u,s,e.radius)),c=u=>nr(u.x,u.z,e.radius)&&!s.some(p=>_t(u,p)<p.R-ti),l=[],d=[],h=(u,p)=>{const g={...Vs(s[u],p),k:u,a:Nn(p)};return l.push(g),d.push([]),l.length-1};for(let u=0;u<s.length;u++)for(let p=u+1;p<s.length;p++)for(const[g,_]of $h(s[u],s[p])){const m=Vs(s[u],g),f=Vs(s[p],_);if(!c(m)||!c(f)||!qr(m,f,s))continue;const v=h(u,g),x=h(p,_),M=_t(m,f);d[v].push([x,M]),d[x].push([v,M])}return o={key:r,circles:s,blocked:a,okPoint:c,nodes:l,adj:d},t.graphs.set(r,o),o}function Xh(n,t){const e=n.circles.map(()=>[]);t.forEach((i,s)=>e[i.k].push(s));for(const i of e)i.sort((s,r)=>t[s].a-t[r].a||s-r);return e}function qh(n,t,e,i){const s=`${i.key}@${e.x},${e.z}`;let r=t.trees.get(s);if(r)return r;const o=i.nodes.slice(),a=[],c=[];for(let f=0;f<i.circles.length;f++)for(const v of ru(e,i.circles[f])){const x={...Vs(i.circles[f],v),k:f,a:Nn(v)};!i.okPoint(x)||!qr(e,x,i.circles)||(o.push(x),c.push([o.length-1,_t(e,x)]))}const l=Xh(i,o),d=[];for(const f of l)f.forEach((v,x)=>{d[v]=x});const h=o.length,u=new Array(h).fill(-1);for(let f=0;f<h;f++)a.push(1/0);const p=[],g=(f,v)=>{p.push([v,f]);for(let x=p.length-1;x>0;){const M=x-1>>1;if(p[M][0]<=p[x][0])break;[p[M],p[x]]=[p[x],p[M]],x=M}},_=()=>{const f=p[0],v=p.pop();if(p.length){p[0]=v;for(let x=0;;){const M=2*x+1,R=M+1;let S=x;if(M<p.length&&p[M][0]<p[S][0]&&(S=M),R<p.length&&p[R][0]<p[S][0]&&(S=R),S===x)break;[p[S],p[x]]=[p[x],p[S]],x=S}}return f},m=(f,v,x)=>{a[f]+x<a[v]-1e-12&&(a[v]=a[f]+x,u[v]=f,g(v,a[v]))};for(const[f,v]of c)v<a[f]&&(a[f]=v,g(f,v));for(;p.length;){const[f,v]=_();if(f>a[v])continue;for(const[O,V]of i.adj[v]||[])m(v,O,V);const x=o[v],M=l[x.k],R=i.circles[x.k],S=i.blocked[x.k];if(M.length<2)continue;const b=M[(d[v]+1)%M.length],P=M[(d[v]-1+M.length)%M.length],y=Nn(o[b].a-x.a),T=Nn(x.a-o[P].a);ys(S,x.a,y)&&m(v,b,R.R*y),ys(S,o[P].a,T)&&m(v,P,R.R*T)}return r={nodes:o,d:a,prev:u,rims:l},t.trees.set(s,r),r}function kc(n,t,e){const i=Math.ceil(Math.abs(e)/.2);if(!i)return[];const s=e/i,r=n.R/Math.cos(s/2),o=[];for(let a=0;a<i;a++){const c=t+s*(a+.5);o.push({x:n.x+Math.cos(c)*r,z:n.z+Math.sin(c)*r})}return o}const Yh=(n,t,e,i)=>{const s=Nn(e.a-t.a),r=Nn(t.a-e.a);return s<=r&&ys(i,t.a,s)?s:ys(i,e.a,r)?-r:s};function da(n,t,e){const i=n.entities[t];if(!i||!e||!Number.isFinite(e.x)||!Number.isFinite(e.z)||!nr(e.x,e.z,i.radius))return null;const s={x:i.x,z:i.z},r={x:e.x,z:e.z},o=jo(n);if(la(n,o,i).includes("flying"))return{path:[s,r],length:_t(s,r)};const a=au(n,o,i);if(a.circles.some(p=>_t(r,p)<p.R-ti))return null;if(qr(s,r,a.circles))return{path:[s,r],length:_t(s,r)};const c=qh(n,o,i,a);let l=null,d=1/0;for(let p=0;p<a.circles.length;p++){const g=a.circles[p],_=c.rims[p],m=a.blocked[p];if(_.length)for(const f of ru(r,g)){const v=Nn(f),x=Vs(g,v);if(!a.okPoint(x)||!qr(x,r,a.circles))continue;const M=_t(x,r);let R=0;for(;R<_.length&&c.nodes[_[R]].a<v;)R++;const S=_[R%_.length],b=_[(R-1+_.length)%_.length];for(const[P,y]of[[S,-Nn(c.nodes[S].a-v)],[b,Nn(v-c.nodes[b].a)]]){if(c.d[P]===1/0)continue;const T=y<0?ys(m,v,-y):ys(m,c.nodes[P].a,y),O=c.d[P]+g.R*Math.abs(y)+M;T&&O<d-1e-12&&(d=O,l={v:P,q:x,da:y,k:g})}}}if(!l)return null;const h=[];for(let p=l.v;p>=0;p=c.prev[p])h.push(p);h.reverse();const u=[s];return h.forEach((p,g)=>{const _=c.nodes[p];if(g>0){const m=c.nodes[h[g-1]];m.k===_.k&&u.push(...kc(a.circles[_.k],m.a,Yh(a.circles[_.k],m,_,a.blocked[_.k])))}u.push({x:_.x,z:_.z})}),u.push(...kc(l.k,c.nodes[l.v].a,l.da),{x:l.q.x,z:l.q.z},r),{path:u,length:d}}function jh(n,t){for(let e=1;e<n.length;e++){const i=_t(n[e-1],n[e]);if(t<=i||e===n.length-1){const s=i>0?Math.min(1,t/i):0;return{x:n[e-1].x+(n[e].x-n[e-1].x)*s,z:n[e-1].z+(n[e].z-n[e-1].z)*s}}t-=i}return{...n[0]}}function Kh(n,t,e){const i=n.entities[t],s=i.radius,r={x:Math.max(-bn.halfX+s,Math.min(bn.halfX-s,e.x)),z:Math.max(-bn.halfZ+s,Math.min(bn.halfZ-s,e.z))},o=jo(n);if(la(n,o,i).includes("flying"))return r;const a=au(n,o,i).circles;for(let c=0;c<3;c++)for(const l of a){const d=_t(r,l);if(d>=l.R-ti)continue;const h=d>ti?(r.x-l.x)/d:(i.x-l.x)/(_t(i,l)||1),u=d>ti?(r.z-l.z)/d:(i.z-l.z)/(_t(i,l)||1);r.x=l.x+h*(l.R+.02),r.z=l.z+u*(l.R+.02)}return r}const dr=n=>n?[n]:[],So=(n,t)=>!!(t!=null&&t.id)&&n.entities[t.id]===t&&(t.kind==="artifact"?!t.destroyed:t.hp>0),ou=(n,t)=>t?n.kind===t:n.kind!=="artifact";function ua(n,t,e,i){var s,r,o;if(e==null)return[];if(e==="self"||e==="source")return dr(hi(n,i.selfId));if(e==="eventTarget")return dr(hi(n,(s=i.event)==null?void 0:s.targetId));if(e==="eventSource")return dr(hi(n,(r=i.event)==null?void 0:r.sourceId));if(typeof e!="object")throw new Error("bad selector "+JSON.stringify(e));if("chosen"in e){const a=(o=i.targets)==null?void 0:o[e.chosen];return a?a.id!=null?dr(hi(n,a.id)):[{x:a.x,z:a.z}]:[]}if(e.all)return Object.values(n.entities).filter(a=>ca(a,e.all,i.controller)&&ou(a,e.kind)).filter(a=>!(e.excludeSelf&&a.id===i.selfId)).sort(zn);if(e.area){const a=e.area,c=ua(n,t,e.at??"self",i)[0];if(!c)return[];const l=hi(n,i.originId??i.selfId)||c,d=a.shape==="circle"?c:l,h=a.shape==="circle"?0:tu(d,c),u={type:"areaEffect",shape:a.shape,x:d.x,z:d.z,dir:h,tint:a.tint??null,owner:i.controller};a.shape==="circle"?u.radius=a.radius:a.shape==="cone"?Object.assign(u,{angle:a.angle,length:a.length}):Object.assign(u,{length:a.length,width:a.width});const p=JSON.stringify(u);return i.areaKeys.has(p)||(i.areaKeys.add(p),pe(n,t,u)),Eo(n,a,d,c,{filter:e.filter||"all",controller:i.controller,exclude:e.excludeSelf||a.shape!=="circle"?[i.selfId,l.id]:[],kind:e.kind})}throw new Error("bad selector "+JSON.stringify(e))}function Eo(n,t,e,i,{filter:s="all",controller:r=null,exclude:o=[],kind:a}={}){return Object.values(n.entities).filter(c=>ou(c,a)&&(r==null||ca(c,s,r))).filter(c=>!o.includes(c.id)&&eu(t,e,i,c,c.radius)).filter(c=>t.shape==="circle"||bi(n,e,c)).sort(zn)}const si=(n,t,e,i)=>ua(n,t,e,i).filter(s=>So(n,s)),Ia=(n,t,e,i)=>ua(n,t,e,i).map(s=>({x:s.x,z:s.z}));function Zh(n,t,e,i,s,r,o,a){if(!Si(e)||!(s>0))return;let c=e.x-i.x,l=e.z-i.z;const d=Math.hypot(c,l);if(d<ft.eps)return;c/=d,l/=d,r&&(c=-c,l=-l,s=Math.min(s,Math.max(0,d-e.radius-o)));const h={x:e.x,z:e.z},u=v=>({x:h.x+c*v,z:h.z+l*v}),p=v=>{const x=u(v);return Ei(n,x.x,x.z,e.radius,e.id)};let g=0,_=null;const m=Math.ceil(s/.1);for(let v=1;v<=m;v++){const x=s*v/m;if(!p(x)){_=x;break}g=x}if(_!=null)for(let v=0;v<12;v++){const x=(g+_)/2;p(x)?g=x:_=x}if(g>1e-4){const v=u(g);e.x=v.x,e.z=v.z,pe(n,t,{type:"entityMoved",id:e.id,from:h,to:{...v},path:[h,{...v}],forced:!0})}const f=Math.floor(s-g+.001);f>=1&&Ms(n,t,e.id,f,a??null)}function cu(n,t,e,i,s){var u;const r=((u=ee(t.unit).stats)==null?void 0:u.radius)??ft.defaultRadius,o=t.count??1;let a=s===0?1:-1,c=0;i&&_t(e,i)>ft.eps&&(a=(i.x-e.x)/_t(e,i),c=(i.z-e.z)/_t(e,i));const l=-c,d=a,h=t.spacing??2*r;return Array.from({length:o},(p,g)=>{const _=(g-(o-1)/2)*h,m={x:e.x+l*_+0,z:e.z+d*_+0};return{x:m.x,z:m.z,radius:r,valid:nr(m.x,m.z,r)&&Ei(n,m.x,m.z,r)}})}function Jh(n,t,e,i){const s=i.amount??0,r=i.turns??1,o=e.statuses.find(a=>a.type===i.type);o?(o.amount=i.type==="shield"?o.amount+s:Math.max(o.amount,s),o.turns=Math.max(o.turns,r),o.since=n.turn):e.statuses.push({type:i.type,amount:s,turns:r,since:n.turn}),i.type==="stun"&&(e.ap=0),pe(n,t,{type:"statusApplied",id:e.id,status:i.type,amount:s,turns:r})}const lu={damage(n,t,e,i){for(const s of si(n,t,e.to,i))So(n,s)&&Ms(n,t,s.id,e.amount,i.selfId)},heal(n,t,e,i){for(const s of si(n,t,e.to,i)){if(s.kind==="artifact")continue;const r=ne(n,s.id).maxHp,o=Math.max(0,Math.min(e.amount,r-s.hp));s.hp+=o,pe(n,t,{type:"healed",id:s.id,amount:o})}},summon(n,t,e,i){var o;const s=Ia(n,t,e.at??"self",i)[0];if(!s)return;if(e.formation==="line"){const a=e.toward!=null?Ia(n,t,e.toward,i)[0]:null;for(const c of cu(n,e,s,a,i.controller))Ei(n,c.x,c.z,c.radius)&&Xr(n,t,e.unit,i.controller,c);return}const r=((o=ee(e.unit).stats)==null?void 0:o.radius)??ft.defaultRadius;for(let a=0;a<(e.count??1);a++){const c=$r(n,s,r,e.spread,null,ft.summonRings);c&&Xr(n,t,e.unit,i.controller,c)}},buff(n,t,e,i){const s=n.nextId++;for(const r of si(n,t,e.to,i)){const o={stat:e.stat,amount:e.amount??0,duration:e.duration||"permanent",sourceId:i.selfId??null,stamp:s};e.set!=null&&(o.set=e.set),e.keyword&&(o.keyword=e.keyword),r.mods.push(o),pe(n,t,{type:"modApplied",id:r.id,stat:o.stat,amount:o.amount,keyword:e.keyword??null,duration:o.duration})}},status(n,t,e,i){for(const s of si(n,t,e.to,i))Jh(n,t,s,e)},push(n,t,e,i,s=!1){const r=ua(n,t,e.from??"source",i)[0];if(!r)return;const o={x:r.x,z:r.z};for(const a of si(n,t,e.to,i))So(n,a)&&a.id!==r.id&&Zh(n,t,a,o,e.distance,s,r.radius||0,i.selfId)},pull(n,t,e,i){lu.push(n,t,e,i,!0)},teleport(n,t,e,i){const s=si(n,t,e.to,i)[0],r=Ia(n,t,e.at,i)[0];if(!s||!r||!Si(s))return;const o=$r(n,r,s.radius,null,s.id);if(!o)return;const a={x:s.x,z:s.z};s.x=o.x,s.z=o.z,pe(n,t,{type:"entityMoved",id:s.id,from:a,to:{...o},forced:!0,teleport:!0})},draw(n,t,e,i){Yo(n,t,e.player==="enemy"?1-i.controller:i.controller,e.n??1)},mana(n,t,e,i){Ys(n,t,i.controller,n.players[i.controller].mana+(e.n??1))},destroy(n,t,e,i){for(const s of si(n,t,e.to,i))s.kind==="artifact"?s.destroyed=!0:s.hp=0,s.lastHitBy=i.selfId??null},ap(n,t,e,i){for(const s of si(n,t,e.to,i)){if(s.kind==="artifact")continue;const r=ne(n,s.id).ap+ft.apOverflow,o=Math.max(0,Math.min(r,s.ap+(e.amount??1)));o!==s.ap&&(s.ap=o,pe(n,t,{type:"apChanged",targetId:s.id,ap:o,amount:e.amount??1}))}}};function Da(n,t,e,i){for(const s of e||[]){if(n.winner!==null)return;const r=lu[s.op??s.type];if(!r)throw new Error("unknown effect op "+(s.op??s.type));r(n,t,s,i)}}function wo(n,t,e){e.sid="s"+n.nextId++,n.stack.push(e);const{sid:i,kind:s,controller:r,sourceId:o,defId:a,index:c=null,cardUid:l=null}=e;pe(n,t,{type:"stackPushed",item:{sid:i,kind:s,controller:r,sourceId:o,defId:a,index:c,cardUid:l}})}function Qh(n,t,e){if(e.on==="turnStart"||e.on==="turnEnd"){const s=t.who||"self";return s==="enemy"?n.owner!==e.player:s==="any"?!0:n.owner===e.player}const i=t.who||"self";return!(i==="self"&&e.subjectId!==n.id||i==="ally"&&(e.owner!==n.owner||e.subjectId===n.id)||i==="enemy"&&e.owner===n.owner||t.kind&&e.kind!==t.kind||t.within!=null&&e.x!=null&&_t(n,e)-e.radius>t.within+ft.eps)}function Fc(n,t){const e=t.pending.splice(0),i=[];for(const s of e){const r=Object.values(n.entities);if(s.on==="died")for(const o of s.batch??[s.subjectId])n.dead[o]&&r.push(n.dead[o]);for(const o of r)(ee(o.defId).triggers||[]).forEach((a,c)=>{a.on===s.on&&Qh(o,a,s)&&i.push({T:o,i:c,ev:s})})}i.sort((s,r)=>s.T.born-r.T.born||s.ev.seq-r.ev.seq||s.i-r.i);for(let s=i.length-1;s>=0;s--){const{T:r,i:o,ev:a}=i[s];wo(n,t,{kind:"trigger",controller:r.owner,sourceId:r.id,defId:r.defId,index:o,targets:[],event:{on:a.on,targetId:a.targetId,sourceId:a.sourceId}})}}function tf(n){for(const t of Object.values(n.entities)){if(t.kind==="artifact")continue;const e=ne(n,t.id).maxHp;e!==t.maxHp&&(t.hp+=e-t.maxHp,t.maxHp=e),t.hp>t.maxHp&&(t.hp=t.maxHp)}}const ef=n=>n.kind==="artifact"?!!n.destroyed:n.hp<=0;function zc(n,t){for(;;){tf(n);const e=Object.values(n.entities).filter(ef).sort(zn);if(!e.length)break;const i=e.map(s=>s.id);for(const s of e)delete n.entities[s.id],n.dead[s.id]=s,s.cardUid&&n.players[s.cardOwner??s.owner].discard.push({uid:s.cardUid,defId:s.defId}),n.players[s.owner].lostThisTurn++,pe(n,t,{type:"entityDied",id:s.id,owner:s.owner,defId:s.defId,kind:s.kind,x:s.x,z:s.z}),Zn(t,"died",s,{sourceId:s.lastHitBy,batch:i})}if(su(n,t),n.winner===null){const e=[0,1].filter(i=>!n.entities[n.players[i].commanderId]);e.length&&(n.winner=e.length===2?n.active:1-e[0],n.phase="over",n.stack.length=0,t.pending.length=0,pe(n,t,{type:"gameOver",winner:n.winner}))}}function nf(n,t,e){var s;const i={controller:e.controller,selfId:e.sourceId,originId:e.originId??e.sourceId,targets:e.targets||[],event:e.event||null,areaKeys:new Set};if(e.kind==="cast"){const r=ee(e.defId);if(r.kind!=="spell"){const o=e.targets[0],a=((s=r.stats)==null?void 0:s.radius)??ft.defaultRadius,c=$r(n,o,a,null,null,ft.summonRings);c?Xr(n,t,e.defId,e.controller,{x:c.x,z:c.z},{cardUid:e.cardUid}):n.players[e.controller].discard.push({uid:e.cardUid,defId:e.defId})}else Da(n,t,r.effects,i)}else if(e.kind==="ability"){const r=hi(n,e.sourceId);r&&n.entities[r.id]&&Da(n,t,ee(e.defId).abilities[e.index].effects,i)}else e.kind==="trigger"&&Da(n,t,ee(e.defId).triggers[e.index].effects,i)}function fi(n,t){for(zc(n,t),n.winner===null&&Fc(n,t);n.stack.length&&n.winner===null;){if(t.resolutions>=ft.stackCap){n.stack.length=0,t.pending.length=0,pe(n,t,{type:"stackCapped",cap:ft.stackCap});break}const e=n.stack.pop();t.resolutions++,nf(n,t,e),pe(n,t,{type:"stackResolved",sid:e.sid,kind:e.kind,sourceId:e.sourceId,defId:e.defId,index:e.index??null}),zc(n,t),n.winner===null&&Fc(n,t)}n.winner!==null&&(n.stack.length=0)}const js=(n,t,e)=>{n.phase=e,pe(n,t,{type:"phaseChanged",phase:e,player:n.active,turn:n.turn})},du=n=>Math.min(ft.baseIncome+Math.floor(n/ft.incomeEvery),ft.incomeCap);function uu(n,t,e){n.active=e,n.turn++,pe(n,t,{type:"turnStarted",turn:n.turn,player:e}),js(n,t,"draw");for(const c of n.players)c.lostThisTurn=0;for(const c of Object.values(n.entities))c.usedAbilities=[];Bh(n,t,e),su(n,t);const i=n.players[e],s=c=>n.wells.filter(l=>l.owner===e&&(l.type??"mana")===c).length,r=s("archive");i.income=du(i.turnsTaken++)+ft.perWell*s("mana"),Ys(n,t,e,i.income);const o=Object.values(n.entities).filter(c=>c.owner===e).sort(zn);for(const c of o)c.ap=ir(c)?0:ne(n,c.id).ap;for(const c of o){const l=c.statuses.find(d=>d.type==="burn");l&&n.entities[c.id]&&Ms(n,t,c.id,l.amount,null)}if(Zn(t,"turnStart",null,{player:e}),fi(n,t),n.winner!==null)return;const a=(n.turn===1?0:ft.drawPerTurn)+ft.archiveDraw*r;Yo(n,t,e,a),fi(n,t),n.winner===null&&js(n,t,"main1")}function hu(n,t){const e=n.active;if(js(n,t,"end"),Zn(t,"turnEnd",null,{player:e}),fi(n,t),n.winner===null){for(const i of Object.values(n.entities))if(i.mods=i.mods.filter(s=>s.duration!=="turn"),i.owner===e){for(const s of i.statuses)s.since!==n.turn&&s.turns--;i.statuses=i.statuses.filter(s=>s.turns>0)}fi(n,t),n.winner===null&&(Ys(n,t,e,0),uu(n,t,1-e))}}function sf(n,t){n.phase==="main1"?js(n,t,"combat"):n.phase==="combat"?js(n,t,"main2"):hu(n,t)}function fu(n={}){n.registry&&$o(n.registry);const t=Xo(),e=n.decks||["ashen","brass"],i={schema:Kd,seed:n.seed??1,turn:0,active:0,phase:"setup",winner:null,rngState:Uh(n.seed??1),nextId:1,controllers:n.controllers||["human","ai"],log:[],stack:[],players:[],entities:{},dead:{},wells:Jd.map(r=>({...r,owner:null})),obstacles:Qd.map(r=>({...r}))},s=nu();e.forEach(r=>{const o=t.DECKS[r];if(!o)throw new Error("chalkfield: unknown deck "+r);const a=Oh(i,o.cards.map(c=>({uid:"c"+i.nextId++,defId:c})));i.players.push({deckId:r,mana:0,income:0,hand:[],library:a,discard:[],commanderId:null,turnsTaken:0,fatigue:0,lostThisTurn:0})}),e.forEach((r,o)=>{const a=Xr(i,s,t.DECKS[r].commander,o,Zd[o],{kind:"commander"});i.players[o].commanderId=a.id}),s.pending.length=0;for(const r of[0,1])Yo(i,s,r,ft.openingHand);return uu(i,s,0),i}const pu=["main1","main2"],mu=["main1","combat","main2"],gt=(n,t)=>({code:n,text:t}),Ks=n=>n&&typeof n=="object"&&Number.isFinite(n.x)&&Number.isFinite(n.z),An=(n,t)=>typeof t=="string"&&Object.hasOwn(n.entities,t)?n.entities[t]:null,gu=(n,t)=>Number.isInteger(t)&&t>=0&&t<((n==null?void 0:n.length)??0),Ko=(n,t)=>Number.isFinite(n)&&n<=t+ft.eps,To=(n,t)=>`${n} ${t}${n===1?"":"s"}`,_u=n=>n.kind==="unit"||n.kind==="emplacement"||n.kind==="artifact",Zo=n=>n.deploy??ft.deploy[n.kind]??"radius",rf=n=>n===0?-1:1;function ha(n,t){var i;const e=n.entities[(i=n.players[t])==null?void 0:i.commanderId];return e?{x:e.x,back:rf(t)}:null}const xu=(n,t)=>!!n&&(t.x-n.x)*n.back>=-ft.eps,af="Deploy at or behind your commander's line";function of(n,t){if(typeof t!="string")return null;for(const e of[n.active,1-n.active]){const i=n.players[e].hand.find(s=>s.uid===t);if(i)return{card:i,player:e}}return null}function Rs(n,t){var r;if(typeof t=="string"){const o=of(n,t);if(!o)return null;const a=ee(o.card.defId),c=n.entities[n.players[o.player].commanderId],l=_u(a)?Zo(a):null,d=l?[{type:"point",placement:!0,deploy:l,range:l==="radius"?ft.deployRange:null,radius:((r=a.stats)==null?void 0:r.radius)??ft.defaultRadius}]:a.targets||[],h=u=>c?(u==null?void 0:u.origin)!=="conduit"||u.placement?[c]:[c,...Object.values(n.entities).filter(p=>p.owner===o.player&&p.id!==c.id&&ne(n,p.id).keywords.includes("conduit")).sort(zn)]:[];return{controller:o.player,origin:c,origins:h,specs:d,def:a,card:o.card,effects:a.effects}}const e=t&&An(n,t.unitId),i=e&&ee(e.defId).abilities;if(!e||!gu(i,t.index))return null;const s=i[t.index];return{controller:e.owner,origin:e,origins:()=>[e],specs:s.targets||[],ability:s,entity:e,effects:s.effects}}function Cs(n,t){var e;return((e=Rs(n,t))==null?void 0:e.specs)??[]}function Bc(n,t,e,i,s){const r=e.cond==null?[]:[].concat(e.cond);for(const o of r)if(o==="damaged"){if(!s||s.kind==="artifact"||s.hp>=ne(n,s.id).maxHp)return gt("cond","Pick a damaged unit")}else if(o==="engaged"){if(!s||!As(n,s))return gt("cond","Pick an engaged unit")}else if(o&&o.nearAllyKind){const a=s||{x:i.x,z:i.z,radius:0};if(!Object.values(n.entities).some(l=>l.owner===t.controller&&l.kind===o.nearAllyKind&&l.id!==a.id&&Ko(Oe(l,a),o.within??0)))return gt("cond",`Must be within ${o.within??0} spans of your ${o.nearAllyKind}`)}return null}function bo(n,t,e,i,s){const r=e.type==="unit",o=e.los??r,a={inRange:!1,ok:[]};for(const c of t.origins(e)){const l=r?Oe(c,s):_t(c,i)-c.radius;e.range!=null&&!Ko(l,e.range)||(a.inRange=!0,!(o&&c.id!==(s==null?void 0:s.id)&&!bi(n,c,r?s:i))&&a.ok.push({o:c,d:l}))}return a.ok.sort((c,l)=>c.d-l.d||c.o.born-l.o.born),a}function fa(n,t,e,i){const s=Rs(n,t);if(!s)return gt("source","Nothing to target with");const r=s.specs[e];if(!r)return gt("spec","No target needed here");if(!i||typeof i!="object")return gt("target","Pick a target");if(r.type==="unit"){if("x"in i||"z"in i)return gt("target","Pick a unit");const o=An(n,i.id);if(!o)return gt("target","Pick a unit");if(o.kind==="artifact"&&r.kind!=="artifact")return gt("kind","Artifacts cannot be targeted");if(!ca(o,r.filter||"any",s.controller))return gt("filter",r.filter==="enemy"?"Pick an enemy":"Pick an ally");if(r.kind&&o.kind!==r.kind)return gt("kind",`Pick a${/^[aeiou]/.test(r.kind)?"n":""} ${r.kind}`);const a=Bc(n,s,r,i,o);if(a)return a;const c=bo(n,s,r,i,o);return c.inRange?c.ok.length?null:gt("los","No line of sight"):gt("range","Out of range")}if(r.type==="point"){if("id"in i||!Ks(i)||!nr(i.x,i.z))return gt("target","Pick a point on the field");if(r.facing)return null;const o=Bc(n,s,r,i,null);if(o)return o;const a=bo(n,s,r,i,null);return a.inRange?a.ok.length?r.deploy==="line"&&!xu(ha(n,s.controller),i)?gt("line",af):r.placement&&!Ei(n,i.x,i.z,r.radius)?gt("blocked","That spot is occupied"):null:gt("los","No line of sight"):gt("range",r.placement?`Must be within ${r.range} spans of your commander`:"Out of range")}return gt("spec","Unknown target type")}const pa=(n,t,e,i)=>!fa(n,t,e,i);function Hc(n,t,e){const i=Cs(n,t);if(!Array.isArray(e)||e.length!==i.length)return gt("targets",`Expected ${To(i.length,"target")}`);for(let s=0;s<i.length;s++){const r=fa(n,t,s,e[s]);if(r)return r}return null}function vu(n,t,e=[]){var o;const i=Rs(n,t);if(!i)return null;const s=i.specs[0],r=e[0];if(s&&r&&!s.facing){const a=s.type==="unit"?An(n,r.id):null,c=bo(n,i,s,r,a).ok[0];if(c)return c.o.id}return((o=i.origin)==null?void 0:o.id)??null}function Mu(n,t,e){const i=n.players[t],s=n.entities[i.commanderId];for(const r of e||[])if(r.type==="commanderNotEngaged"){if(!s||As(n,s))return gt("engaged","Your commander is engaged")}else if(r.type==="allyDiedThisTurn"){if(!i.lostThisTurn)return gt("allyDied","Needs an ally to have died this turn")}else if(r.type==="controls"){if(Object.values(n.entities).filter(a=>a.owner===t&&(r.kind?a.kind===r.kind:a.kind==="unit")&&(!r.defId||a.defId===r.defId)).length<(r.min??1))return gt("controls",`Needs ${To(r.min??1,r.kind||"unit")} on the field`)}else if(r.type==="wellsHeld"){if(n.wells.filter(o=>o.owner===t).length<(r.min??1))return gt("wells",`Needs ${To(r.min??1,"well")} held`)}else if(r.type==="phase"&&n.phase!==r.phase)return gt("phase",`Only in ${r.phase}`);return null}function Jo(n,t){if(n.winner!==null)return gt("over","The game is over");const e=n.players[n.active],i=typeof t=="string"?e.hand.find(o=>o.uid===t):null;if(!i)return gt("hand","That card is not in your hand");if(!pu.includes(n.phase))return gt("phase","Cards are cast in a main phase");const s=ee(i.defId);if(s.cost>e.mana)return gt("mana",`Needs ${s.cost} mana`);const r=n.entities[e.commanderId];return s.apCost&&(!r||r.ap<s.apCost)?gt("ap",`Your commander needs ${s.apCost} AP`):Mu(n,n.active,s.requires)}const Qo=(n,t)=>!Jo(n,t),yu=(n,t)=>n.kind==="artifact"?0:t.ap??ft.abilityAp;function tc(n,t,e){if(n.winner!==null)return gt("over","The game is over");if(!mu.includes(n.phase))return gt("phase","Wrong phase");const i=An(n,t);if(!i||i.owner!==n.active)return gt("owner","Not your unit");const s=ee(i.defId).abilities;if(!gu(s,e))return gt("ability","No such ability");const r=s[e];if(r.oncePerTurn&&i.usedAbilities.includes(e))return gt("used","Already used this turn");if((r.cost??0)>n.players[n.active].mana)return gt("mana",`Needs ${r.cost} mana`);const o=yu(i,r);return i.ap<o?gt("ap",ir(i)?"Stunned":`Needs ${o} AP`):Mu(n,n.active,r.requires)}const ec=(n,t,e)=>!tc(n,t,e),nc=(n,t)=>ft.moveAp+(As(n,t)?ft.engagedMoveAp:0);function ic(n,t){if(n.winner!==null)return gt("over","The game is over");if(n.phase!=="combat")return gt("phase","Units move in combat");const e=An(n,t);if(!e||e.owner!==n.active)return gt("owner","Not your unit");if(!Si(e)||ne(n,t).move<=0)return gt("immobile","This cannot move");const i=nc(n,e);return e.ap<i?gt("ap",ir(e)?"Stunned":i>ft.moveAp?`Engaged: moving needs ${i} AP`:"No AP left"):null}function Su(n,t){const e=An(n,t),i=e?ne(n,t):null;return{canMove:!ic(n,t),maxDist:i?i.move:0,apCost:e?nc(n,e):0}}function Yr(n,t,e){const i=An(n,t);if(!i||!Ks(e)||!Si(i)||_t(i,e)<.001||!Ei(n,e.x,e.z,i.radius,i.id))return!1;const s=da(n,t,e);return!!s&&s.length<=ne(n,t).move+ft.eps}function sc(n,t,e){const i=An(n,t);if(!i||!Ks(e)||!Si(i))return null;const s=ne(n,t).move;if(s<=0)return null;if(Yr(n,t,e))return{x:e.x,z:e.z};const r=d=>_t(i,d)>=.001&&Ei(n,d.x,d.z,i.radius,i.id),o=da(n,t,Kh(n,t,e));if(o){for(let d=Math.min(s,o.length);d>.01;d-=.1){const h=jh(o.path,d);if(r(h))return h}return null}const a=_t(i,e);if(a<.001)return null;const c=(e.x-i.x)/a,l=(e.z-i.z)/a;for(let d=Math.min(a,s);d>.01;d-=.25){const h={x:i.x+c*d,z:i.z+l*d};if(Yr(n,t,h))return h}return null}function Eu(n,t){if(n.winner!==null)return gt("over","The game is over");if(n.phase!=="combat")return gt("phase","Units attack in combat");const e=An(n,t);return!e||e.owner!==n.active?gt("owner","Not your unit"):!Si(e)||ne(n,t).atk<=0?gt("noAttack","This cannot attack"):e.ap<ft.attackAp?gt("ap",ir(e)?"Stunned":"No AP left"):null}function Gc(n,t,e){if(!e||e.owner===t.owner)return gt("target","Pick an enemy");if(e.kind==="artifact")return gt("target","Artifacts cannot be attacked");const i=Oe(t,e);if(!Ko(i,Math.max(ne(n,t.id).range,ft.meleeRange)))return gt("range","Out of range — move closer");if(i>ft.meleeRange+ft.eps&&!bi(n,t,e))return gt("los","No line of sight");const s=qo(n,t);return s.length&&!s.includes(e)?gt("engaged","Engaged: can only attack adjacent fighters"):null}function rc(n,t,e){const i=Eu(n,t);if(i)return i;const s=An(n,t),r=An(n,e),o=Gc(n,s,r);return o||(!ne(n,r.id).keywords.includes("guard")&&Object.values(n.entities).some(c=>c.owner===r.owner&&c.id!==r.id&&Oe(c,r)<=ft.guardRadius+ft.eps&&ne(n,c.id).keywords.includes("guard")&&!Gc(n,s,c))?gt("guard","A guard must be attacked first"):null)}function ac(n,t){return Eu(n,t)?[]:Object.values(n.entities).sort(zn).filter(e=>!rc(n,t,e.id)).map(e=>e.id)}function cf(n,t){const e=JSON.stringify(t),i=s=>{if(!s||typeof s!="object")return null;if(s.area&&JSON.stringify(s.area)===e)return s;for(const r of Object.keys(s)){const o=i(s[r]);if(o)return o}return null};return i(n)}function lf(n,t,e,i,s=null){var l;const r=t.shape==="circle"?i:e,o=s!=null?Rs(n,s):null,a=o!=null&&o.effects?cf(o.effects,t):null;if(!a)return Eo(n,t,r,i).map(d=>d.id);const c=a.excludeSelf||t.shape!=="circle"?[e==null?void 0:e.id,(l=o.origin)==null?void 0:l.id]:[];return Eo(n,t,r,i,{filter:a.filter||"all",controller:o.controller,exclude:c,kind:a.kind}).map(d=>d.id)}function df(n,t,e=[]){var o;const i=Rs(n,t);if(!i)return[];if(i.def&&_u(i.def)){const a=e[0],c=i.specs[0].radius;return Ks(a)?[{x:a.x,z:a.z,radius:c,valid:!fa(n,t,0,a)}]:[]}const s=a=>a&&typeof a=="object"&&"chosen"in a&&Ks(e[a.chosen])?e[a.chosen]:null,r=[];for(const a of i.effects||[]){if((a.op??a.type)!=="summon")continue;const c=s(a.at);if(c)if(a.formation==="line")r.push(...cu(n,a,c,s(a.toward),i.controller));else{const l=((o=ee(a.unit).stats)==null?void 0:o.radius)??ft.defaultRadius;for(let d=0;d<(a.count??1);d++)r.push({x:c.x,z:c.z,radius:l,valid:!!$r(n,c,l,a.spread,null,ft.summonRings)})}}return r}function wu(n,t){if(!t||typeof t!="object")return gt("bad","Bad action");if(n.winner!==null)return gt("over","The game is over");switch(t.type){case"nextPhase":case"endTurn":return mu.includes(n.phase)?null:gt("phase","Wrong phase");case"cast":return Jo(n,t.cardUid)||Hc(n,t.cardUid,t.targets??[]);case"ability":{const e={unitId:t.unitId,index:t.index};return tc(n,t.unitId,t.index)||Hc(n,e,t.targets??[])}case"move":return ic(n,t.unitId)||(Yr(n,t.unitId,t.to)?null:gt("destination","Cannot reach that spot"));case"attack":return rc(n,t.unitId,t.targetId);default:return gt("bad","Unknown action type")}}const oc=(n,t)=>{var e;return((e=wu(n,t))==null?void 0:e.text)??null};function uf(n,t,e){const i=Cs(n,t)[e],s=Rs(n,t),r=a=>pa(n,t,e,a);if(i.type==="unit")return Object.values(n.entities).sort(zn).map(a=>({id:a.id})).filter(r);const o=[];if(i.placement&&i.deploy==="line"){const a=s.origin,c=ha(n,s.controller),l=[];for(const d of[0,2,5,9])for(let h=-14;h<=14;h+=2)l.push({x:c.x+c.back*d,z:h+a.z%2});o.push(...l.sort((d,h)=>_t(d,a)-_t(h,a)))}else if(i.placement){const a=s.origin;for(const c of[.35,.7,1])for(let l=0;l<12;l++){const d=l/12*Math.PI*2,h=a.radius+i.radius+(i.range-i.radius)*c;o.push({x:a.x+Math.cos(d)*h,z:a.z+Math.sin(d)*h})}}else if(i.facing){const a=n.entities[n.players[1-s.controller].commanderId];a&&o.push({x:a.x,z:a.z}),o.push({x:0,z:0},{x:0,z:15},{x:0,z:-15})}else{for(const a of Object.values(n.entities).sort(zn))o.push({x:a.x,z:a.z});for(const a of n.wells)o.push({x:a.x,z:a.z});for(let a=-22;a<=22;a+=4)for(let c=-14;c<=14;c+=4)o.push({x:a,z:c});for(const a of s.origins(i))for(let c=0;c<8;c++){const l=c/8*Math.PI*2,d=a.radius+Math.min(i.range??6,6)*.8;o.push({x:a.x+Math.cos(l)*d,z:a.z+Math.sin(l)*d})}}return o.filter(r).slice(0,i.facing?2:16)}function Vc(n,t){const e=Cs(n,t).length;let i=[[]];for(let s=0;s<e;s++){const r=uf(n,t,s);i=i.flatMap(o=>r.map(a=>[...o,a])).slice(0,24)}return i}function hf(n){if(n.winner!==null)return[];const t=[{type:"nextPhase"},{type:"endTurn"}],e=n.players[n.active];if(pu.includes(n.phase)){for(const s of e.hand)if(Qo(n,s.uid))for(const r of Vc(n,s.uid))t.push({type:"cast",cardUid:s.uid,targets:r})}const i=Object.values(n.entities).filter(s=>s.owner===n.active).sort(zn);for(const s of i){if((ee(s.defId).abilities||[]).forEach((l,d)=>{if(ec(n,s.id,d))for(const h of Vc(n,{unitId:s.id,index:d}))t.push({type:"ability",unitId:s.id,index:d,targets:h})}),n.phase!=="combat")continue;for(const l of ac(n,s.id))t.push({type:"attack",unitId:s.id,targetId:l});if(ic(n,s.id))continue;const r=ne(n,s.id).move,o=[...n.wells],a=Object.values(n.entities).filter(l=>l.owner!==s.owner);a.length&&o.push(a.reduce((l,d)=>_t(s,d)<_t(s,l)?d:l));for(let l=0;l<12;l++)for(const d of[1,.5]){const h=l/12*Math.PI*2;o.push({x:s.x+Math.cos(h)*r*d,z:s.z+Math.sin(h)*r*d})}const c=new Set;for(const l of o){const d=sc(n,s.id,{x:l.x,z:l.z});if(!d)continue;const h=`${d.x.toFixed(1)},${d.z.toFixed(1)}`;c.has(h)||(c.add(h),t.push({type:"move",unitId:s.id,to:d}))}}return t}const Wc=(n,t,e)=>{const i=Cs(n,t);return e.map((s,r)=>i[r].type==="unit"?{id:s.id}:{x:s.x,z:s.z})};function cc(n,t){const e=oc(n,t);if(e)return{ok:!1,error:e,events:[]};const i=nu(),s=n.active,r=n.players[s];switch(t.type){case"nextPhase":sf(n,i);break;case"endTurn":hu(n,i);break;case"cast":{const o=Wc(n,t.cardUid,t.targets??[]),a=vu(n,t.cardUid,o),c=r.hand.findIndex(u=>u.uid===t.cardUid),[l]=r.hand.splice(c,1),d=ee(l.defId);Ys(n,i,s,r.mana-d.cost),d.apCost&&(n.entities[r.commanderId].ap-=d.apCost),pe(n,i,{type:"cardPlayed",player:s,uid:l.uid,defId:l.defId,targets:o}),d.kind==="spell"&&r.discard.push(l),wo(n,i,{kind:"cast",controller:s,sourceId:r.commanderId,originId:a,defId:l.defId,cardUid:l.uid,targets:o});const h=n.entities[r.commanderId];Zn(i,"cast",h,{defId:l.defId}),fi(n,i);break}case"ability":{const o=n.entities[t.unitId],a=ee(o.defId).abilities[t.index];o.usedAbilities.push(t.index),o.ap-=yu(o,a),a.cost&&Ys(n,i,s,r.mana-a.cost);const c=Wc(n,{unitId:o.id,index:t.index},t.targets??[]);wo(n,i,{kind:"ability",controller:s,sourceId:o.id,defId:o.defId,index:t.index,targets:c}),fi(n,i);break}case"move":{const o=n.entities[t.unitId],a={x:o.x,z:o.z},{path:c}=da(n,o.id,t.to);o.ap-=nc(n,o),o.x=t.to.x,o.z=t.to.z,pe(n,i,{type:"entityMoved",id:o.id,from:a,to:{x:o.x,z:o.z},path:c}),Zn(i,"moved",o),fi(n,i);break}case"attack":{const o=n.entities[t.unitId],a=n.entities[t.targetId];o.ap-=ft.attackAp,pe(n,i,{type:"attackDeclared",attackerId:o.id,targetId:a.id}),Zn(i,"attacks",o,{targetId:a.id,sourceId:o.id}),Zn(i,"attacked",a,{targetId:a.id,sourceId:o.id});const c=ne(n,o.id),l=ne(n,a.id),d=Math.max(1,c.atk-l.armor),h=c.range<=ft.meleeRange&&l.atk>0&&(a.kind==="unit"||a.kind==="commander")?Math.max(1,l.atk-c.armor):0;Ms(n,i,a.id,d,o.id),h&&Ms(n,i,o.id,h,a.id),fi(n,i);break}}return{ok:!0,events:i.events}}const Tu=Object.freeze(Object.defineProperty({__proto__:null,COMMANDER_POS:Zd,FIELD:bn,OBSTACLES:Qd,RULES:ft,SCHEMA_VERSION:Kd,WELLS:Jd,abilityError:tc,actionError:wu,applyAction:cc,attackError:rc,baseIncome:du,behindLine:xu,canCast:Qo,canUseAbility:ec,castError:Jo,clampMove:sc,createGame:fu,deployLine:ha,deployMode:Zo,dist:_t,edgeDist:Oe,engagers:qo,getAttackTargets:ac,getCastOrigin:vu,getDef:ee,getEnt:hi,getMoveInfo:Su,getRegistry:Xo,getStats:ne,getTargetSpec:Cs,hasKeyword:Fh,hasLoS:bi,inArea:eu,isEngaged:As,isStunned:ir,isValidMove:Yr,isValidTarget:pa,listLegalActions:hf,pathTo:da,previewArea:lf,previewSummon:df,setRegistry:$o,targetError:fa,validateAction:oc},Symbol.toStringTag,{value:"Module"})),Le="ashen",Pn=(n,t,e,i,s,r,o=2)=>({hp:n,atk:t,armor:e,move:i,range:s,radius:r,ap:o}),lc=(n,t="plague")=>({shape:"circle",radius:n,tint:t}),Ci=(n,t,e="enemy")=>({area:n,at:t,filter:e}),Ua=lc(3),ff=lc(4),pf=lc(4,"shadow"),Na={shape:"cone",angle:90,length:7,tint:"shadow"},$c={shape:"line",length:12,width:1.4,tint:"shadow"},bu={id:"ash_morrow",name:"Morrow, Ash-Shepherd",kind:"commander",cost:0,theme:Le,model:"necromancer",stats:Pn(16,2,1,5,1,1,3),text:"Commander, 3 AP. Raise Thrall (1 mana, 1 AP): summon a 1/1 Thrall within 4 spans. Reap (0 mana, 1 AP): destroy one of your units within 6 spans, gain 1 mana and draw a card, once per turn.",abilities:[{name:"Raise Thrall",cost:1,ap:1,text:"Summon a 1/1 Thrall within 4 spans.",targets:[{type:"point",range:4}],effects:[{op:"summon",unit:"ash_thrall_token",at:{chosen:0}}]},{name:"Reap",cost:0,ap:1,oncePerTurn:!0,text:"Destroy one of your units within 6 spans, gain 1 mana and draw a card. Once per turn.",targets:[{type:"unit",range:6,filter:"ally",kind:"unit",los:!1}],effects:[{op:"destroy",to:{chosen:0}},{op:"mana",n:1},{op:"draw",n:1}]}]},mf=[{id:"ash_thrall_token",name:"Thrall",kind:"unit",cost:0,theme:Le,token:!0,model:"skeleton",stats:Pn(1,1,0,5,1,.5),text:"Token."},{id:"ash_bone_wall_token",name:"Bone Wall",kind:"emplacement",cost:0,theme:Le,token:!0,model:"bone_wall",stats:Pn(3,0,0,0,0,.6),keywords:["blocker"],text:"Token. Blocker: blocks movement and line of sight."},{id:"ash_bonewarden",name:"Bonewarden",kind:"unit",cost:1,theme:Le,model:"skeleton",stats:Pn(3,1,0,4,1,.6),keywords:["guard"],text:"Guard."},{id:"ash_carrion_hound",name:"Carrion Hound",kind:"unit",cost:2,theme:Le,model:"bonehound",stats:Pn(4,3,0,6,1,.6),keywords:["rush"],text:"Rush."},{id:"ash_acolyte",name:"Ash Acolyte",kind:"unit",cost:2,theme:Le,model:"conduit_acolyte",stats:Pn(4,1,0,5,1,.6),keywords:["conduit"],text:'Conduit: spells that say "from a conduit" can be cast from this.'},{id:"ash_lantern_wraith",name:"Lantern Wraith",kind:"unit",cost:3,theme:Le,model:"wraith",stats:Pn(4,2,0,6,4,.6),keywords:["flying"],text:"Flying. Range 4."},{id:"ash_bone_colossus",name:"Bone Colossus",kind:"unit",cost:5,theme:Le,model:"bone_colossus",stats:Pn(12,4,1,4,1,1.3),text:"Armor 1. Whenever another unit dies within 5 spans, heal 2 to this.",triggers:[{on:"died",who:"any",kind:"unit",within:5,effects:[{op:"heal",amount:2,to:"self"}]}]},{id:"ash_grave_totem",name:"Grave Totem",kind:"emplacement",cost:3,theme:Le,model:"grave_totem",stats:Pn(5,0,0,0,0,.7),text:"Whenever one of your units dies within 6 spans, summon a 1/1 Thrall where it fell.",triggers:[{on:"died",who:"ally",kind:"unit",within:6,effects:[{op:"summon",unit:"ash_thrall_token",at:"eventTarget"}]}]},{id:"ash_plague_cauldron",name:"Plague Cauldron",kind:"emplacement",cost:3,theme:Le,model:"plague_cauldron",stats:Pn(6,0,0,0,0,.9),text:"At the start of your turn, deal 1 damage to enemies within 4 spans. Your units within 4 spans get +1 atk.",auras:[{radius:4,filter:"ally",mods:[{stat:"atk",amount:1}]}],triggers:[{on:"turnStart",who:"self",effects:[{op:"damage",amount:1,to:Ci(ff,"self")}]}]},{id:"ash_bone_palisade",name:"Bone Palisade",kind:"spell",cost:1,theme:Le,text:"Raise a wall of 4 three-hp Bone Wall segments (blockers) at a point within 8 spans, facing a second point.",targets:[{type:"point",range:8},{type:"point",facing:!0}],effects:[{op:"summon",unit:"ash_bone_wall_token",at:{chosen:0},count:4,formation:"line",toward:{chosen:1}}]},{id:"ash_bone_reliquary",name:"Bone Reliquary",kind:"artifact",cost:3,theme:Le,model:"relic_obelisk",stats:{radius:.6},text:"Artifact. At the start of your turn, summon a 1/1 Thrall next to this. Changes hands at the start of a turn if only that side has a unit within 2.5 spans of it.",triggers:[{on:"turnStart",who:"self",effects:[{op:"summon",unit:"ash_thrall_token",at:"self"}]}]},{id:"ash_grave_censer",name:"Grave Censer",kind:"artifact",cost:2,theme:Le,model:"relic_censer",stats:{radius:.6},text:"Artifact. At the start of your opponent's turn, their units within 4 spans of this lose 1 AP. Changes hands at the start of a turn if only that side has a unit within 2.5 spans of it.",triggers:[{on:"turnStart",who:"enemy",effects:[{op:"ap",amount:-1,to:Ci(pf,"self")}]}]},{id:"ash_pestilent_cloud",name:"Pestilent Cloud",kind:"spell",cost:3,theme:Le,text:"From your commander or a conduit: deal 2 damage to enemies within 3 spans of a point within 10 spans, then burn them 1 for 2 turns.",targets:[{type:"point",range:10,origin:"conduit",area:Ua}],effects:[{op:"damage",amount:2,to:Ci(Ua,{chosen:0})},{op:"status",type:"burn",amount:1,turns:2,to:Ci(Ua,{chosen:0})}]},{id:"ash_grave_howl",name:"Grave Howl",kind:"spell",cost:2,theme:Le,requires:[{type:"allyDiedThisTurn"}],text:"Needs one of your units to have died this turn. From your commander or a conduit, a 90° cone 7 spans long: deal 2 damage to enemies in it and give your units in it +1 AP.",targets:[{type:"point",range:8,origin:"conduit",area:Na}],effects:[{op:"damage",amount:2,to:Ci(Na,{chosen:0})},{op:"ap",amount:1,to:Ci(Na,{chosen:0},"ally")}]},{id:"ash_wither",name:"Wither",kind:"spell",cost:2,theme:Le,text:"Deal 3 damage to a damaged enemy within 10 spans that your commander can see.",targets:[{type:"unit",range:10,filter:"enemy",cond:"damaged"}],effects:[{op:"damage",amount:3,to:{chosen:0}}]},{id:"ash_marrow_spear",name:"Marrow Spear",kind:"spell",cost:5,apCost:2,theme:Le,requires:[{type:"wellsHeld",min:2}],text:"Needs 2 wells held. Costs your commander 2 AP. Deal 4 damage to enemies in a line 12 spans long from your commander.",targets:[{type:"point",range:12,area:$c}],effects:[{op:"damage",amount:4,to:Ci($c,{chosen:0})}]}],Ze=(n,t)=>Array(t).fill(n),gf={id:"ashen",name:"Ashen Covenant",theme:Le,commander:bu.id,cards:[...Ze("ash_bonewarden",4),...Ze("ash_carrion_hound",2),...Ze("ash_acolyte",2),...Ze("ash_lantern_wraith",2),...Ze("ash_bone_colossus",1),...Ze("ash_grave_totem",1),...Ze("ash_plague_cauldron",2),...Ze("ash_bone_palisade",1),...Ze("ash_bone_reliquary",1),...Ze("ash_grave_censer",1),...Ze("ash_pestilent_cloud",2),...Ze("ash_grave_howl",2),...Ze("ash_wither",2),...Ze("ash_marrow_spear",1)]},Ne="brass",qn=(n,t,e,i,s,r,o=2)=>({hp:n,atk:t,armor:e,move:i,range:s,radius:r,ap:o}),di=(n,t,e="enemy")=>({area:n,at:t,filter:e}),Xc={shape:"line",length:10,width:1.2,tint:"brass"},qc={shape:"cone",angle:60,length:7,tint:"brass"},Oa={shape:"cone",angle:70,length:7,tint:"fire"},Yc={shape:"circle",radius:2.5,tint:"fire"},_f={shape:"circle",radius:3,tint:"frost"},ka={shape:"line",length:12,width:1.2,tint:"frost"},Au={id:"brass_odessa",name:"Forgewright Odessa",kind:"commander",cost:0,theme:Ne,model:"artificer",stats:qn(16,2,1,5,1,1,3),text:"Commander, 3 AP. Rivet Volley (2 mana, 1 AP): deal 1 damage to enemies in a line 10 spans long, once per turn. Wind-Up (1 mana, 1 AP): give one of your units within 6 spans +1 AP. Requisition (2 mana, 1 AP): draw a card, once per turn.",abilities:[{name:"Rivet Volley",cost:2,ap:1,oncePerTurn:!0,text:"Deal 1 damage to enemies in a line 10 spans long. Once per turn.",targets:[{type:"point",range:10,area:Xc}],effects:[{op:"damage",amount:1,to:di(Xc,{chosen:0})}]},{name:"Wind-Up",cost:1,ap:1,text:"Give one of your units within 6 spans +1 AP.",targets:[{type:"unit",range:6,filter:"ally",kind:"unit",los:!1}],effects:[{op:"ap",amount:1,to:{chosen:0}}]},{name:"Requisition",cost:2,ap:1,oncePerTurn:!0,text:"Draw a card. Once per turn.",targets:[],effects:[{op:"draw",n:1}]}]},xf=[{id:"brass_barricade_token",name:"Riveted Plate",kind:"emplacement",cost:0,theme:Ne,token:!0,model:"brass_barricade",stats:qn(6,0,1,0,0,.8),keywords:["blocker"],text:"Token. Armor 1. Blocker: blocks movement and line of sight."},{id:"brass_automaton",name:"Line Automaton",kind:"unit",cost:1,theme:Ne,model:"automaton",stats:qn(4,1,1,4,1,.65),keywords:["guard"],text:"Guard. Armor 1."},{id:"brass_rifleman",name:"Brass Rifleman",kind:"unit",cost:2,theme:Ne,model:"rifleman",stats:qn(3,2,0,5,6,.55),text:"Range 6."},{id:"brass_signal_drone",name:"Signal Drone",kind:"unit",cost:2,theme:Ne,model:"signal_drone",stats:qn(3,1,0,7,1,.5),keywords:["flying","conduit"],text:'Flying. Conduit: spells that say "from a conduit" can be cast from this.'},{id:"brass_gyrocopter",name:"Gyrocopter",kind:"unit",cost:3,theme:Ne,model:"gyrocopter",stats:qn(4,2,0,7,3,.7),keywords:["rush","flying"],text:"Rush. Flying. Range 3."},{id:"brass_steam_knight",name:"Steam Knight",kind:"unit",cost:4,theme:Ne,model:"steam_knight",stats:qn(7,3,1,4,1,1),keywords:["guard"],text:"Guard. Armor 1."},{id:"brass_tesla_coil",name:"Tesla Coil",kind:"emplacement",cost:3,theme:Ne,model:"tesla_coil",stats:qn(5,0,0,0,0,.7),text:"Arc (1 mana, 1 AP): deal 2 damage to an enemy within 5 spans that this can see, once per turn.",abilities:[{name:"Arc",cost:1,ap:1,oncePerTurn:!0,text:"Deal 2 damage to an enemy within 5 spans that this can see. Once per turn.",targets:[{type:"unit",range:5,filter:"enemy"}],effects:[{op:"damage",amount:2,to:{chosen:0}}]}]},{id:"brass_turret",name:"Gun Turret",kind:"emplacement",cost:3,theme:Ne,model:"turret",stats:qn(6,0,1,0,0,.8),text:"Armor 1. Sweep (0 mana, 1 AP): deal 1 damage to enemies in a 60° cone 7 spans long, once per turn.",abilities:[{name:"Sweep",cost:0,ap:1,oncePerTurn:!0,text:"Deal 1 damage to enemies in a 60° cone 7 spans long. Once per turn.",targets:[{type:"point",range:7,area:qc}],effects:[{op:"damage",amount:1,to:di(qc,{chosen:0})}]}]},{id:"brass_riveted_barricade",name:"Riveted Barricade",kind:"spell",cost:2,theme:Ne,text:"Raise a wall of 3 six-hp Riveted Plates (armor 1, blockers) at a point within 8 spans, facing a second point.",targets:[{type:"point",range:8},{type:"point",facing:!0}],effects:[{op:"summon",unit:"brass_barricade_token",at:{chosen:0},count:3,formation:"line",toward:{chosen:1}}]},{id:"brass_spark_dynamo",name:"Spark Dynamo",kind:"artifact",cost:2,theme:Ne,model:"relic_dynamo",stats:{radius:.6},text:"Artifact. At the start of your turn, your units within 3 spans of this gain +1 AP. Changes hands at the start of a turn if only that side has a unit within 2.5 spans of it.",triggers:[{on:"turnStart",who:"self",effects:[{op:"ap",amount:1,to:di(_f,"self","ally")}]}]},{id:"brass_range_lens",name:"Range Lens",kind:"artifact",cost:2,theme:Ne,model:"relic_lens",stats:{radius:.6},text:"Artifact. Sight (1 mana): deal 2 damage to an engaged enemy within 8 spans that this can see, once per turn. Changes hands at the start of a turn if only that side has a unit within 2.5 spans of it.",abilities:[{name:"Sight",cost:1,oncePerTurn:!0,text:"Deal 2 damage to an engaged enemy within 8 spans that this can see. Once per turn.",targets:[{type:"unit",range:8,filter:"enemy",cond:"engaged"}],effects:[{op:"damage",amount:2,to:{chosen:0}}]}]},{id:"brass_grapeshot",name:"Grapeshot",kind:"spell",cost:2,theme:Ne,text:"From your commander or a conduit, a 70° cone 7 spans long: deal 2 damage to enemies in it and push them 2 spans away from your commander.",targets:[{type:"point",range:8,origin:"conduit",area:Oa}],effects:[{op:"damage",amount:2,to:di(Oa,{chosen:0})},{op:"push",distance:2,from:"source",to:di(Oa,{chosen:0})}]},{id:"brass_shell_barrage",name:"Shell Barrage",kind:"spell",cost:4,apCost:1,theme:Ne,text:"Costs your commander 1 AP. Indirect fire, no line of sight needed: deal 3 damage to enemies within 2.5 spans of a point within 12 spans.",targets:[{type:"point",range:12,area:Yc}],effects:[{op:"damage",amount:3,to:di(Yc,{chosen:0})}]},{id:"brass_overclock",name:"Overclock",kind:"spell",cost:1,theme:Ne,requires:[{type:"controls",kind:"emplacement",min:1}],text:"Needs an emplacement of yours on the field. Give one of your units within 10 spans +2 AP.",targets:[{type:"unit",range:10,filter:"ally",kind:"unit",los:!1}],effects:[{op:"ap",amount:2,to:{chosen:0}}]},{id:"brass_rail_lance",name:"Rail Lance",kind:"spell",cost:5,apCost:2,theme:Ne,requires:[{type:"wellsHeld",min:2}],text:"Needs 2 wells held. Costs your commander 2 AP. Deal 3 damage to enemies in a line 12 spans long from your commander and stun them for 1 turn.",targets:[{type:"point",range:12,area:ka}],effects:[{op:"damage",amount:3,to:di(ka,{chosen:0})},{op:"status",type:"stun",turns:1,to:di(ka,{chosen:0})}]}],Je=(n,t)=>Array(t).fill(n),vf={id:"brass",name:"Brass Foundry",theme:Ne,commander:Au.id,cards:[...Je("brass_automaton",3),...Je("brass_rifleman",3),...Je("brass_signal_drone",2),...Je("brass_gyrocopter",2),...Je("brass_steam_knight",2),...Je("brass_tesla_coil",2),...Je("brass_turret",1),...Je("brass_riveted_barricade",1),...Je("brass_spark_dynamo",1),...Je("brass_range_lens",1),...Je("brass_grapeshot",2),...Je("brass_shell_barrage",2),...Je("brass_overclock",1),...Je("brass_rail_lance",1)]},Ru=Object.freeze(Object.fromEntries([bu,...mf,Au,...xf].map(n=>[n.id,n]))),sr=Object.freeze({ashen:gf,brass:vf});function Cu(n){return Ru[n]||null}const Mf={getCard:Cu,DECKS:sr},yf=Object.freeze(Object.defineProperty({__proto__:null,ALL_CARDS:Ru,DECKS:sr,getCard:Cu,registry:Mf},Symbol.toStringTag,{value:"Module"})),jc=.5,Sf=.4,Kc=.15,Ef=1.4,wf=.4,Tf=-6,ke=n=>Object.values(n.entities).sort((t,e)=>t.born-e.born),ma=n=>n===0?1:-1,Qe=n=>n.kind==="unit"||n.kind==="commander",dc=n=>(n||[]).map(t=>({...t,op:t.op??t.type})),bf=n=>dc(n.effects).some(t=>t.op==="summon"&&t.formation==="line"),Zc=n=>dc(n).some(t=>t.op==="mana"),rr=n=>n.keywords||[],Af=n=>n.kind==="unit"||n.kind==="emplacement"||n.kind==="artifact",jr=n=>Af(n)&&Zo(n)==="line";function uc(n){var i,s;if(n.winner!==null||n.phase==="over")return null;const t=n.active;let e=null;return n.phase==="main1"||n.phase==="main2"?e=(i=Ro(n,t,!0))==null?void 0:i.action:n.phase==="combat"&&(e=((s=Ro(n,t,!1))==null?void 0:s.action)||Gf(n,t)),e&&!oc(n,e)?e:{type:"nextPhase"}}function pi(n){if(n.kind==="commander")return 30;const t=ee(n.defId);return rr(t).includes("blocker")?.4:t.token?1.6:1+1.8*t.cost}function Jc(n,t){if(n.winner===t)return 1e6;if(n.winner===1-t)return-1e6;let e=0;for(const i of Object.values(n.entities)){const s=i.owner===t?1:-1;if(i.kind==="commander"){e+=s*(i.owner===t?2.5:3)*i.hp;continue}const r=pi(i),o=i.kind==="artifact"?1:i.maxHp>0?Math.max(0,i.hp)/i.maxHp:0;let a=r*(.45+.55*o);for(const c of i.statuses)c.type==="burn"?a-=.4*c.amount*c.turns:c.type==="shield"?a+=.4*c.amount:c.type==="stun"&&(a-=.25*r);a+=.02*(ma(i.owner)*i.x+24),e+=s>0?a:-1.25*a}for(const i of n.wells)i.owner!=null&&(e+=i.owner===t?3:-3);return e+=Ef*n.players[t].hand.length,e}function Rf(n,t){const e=structuredClone({...n,log:[],dead:{}});return cc(e,t).ok?e:null}function Pu(n,t,e,i){const s=Math.max(1,t.atk-i.armor),r=s>=e.hp;if(r&&e.kind==="commander")return 1e3;let o=e.kind==="commander"?3*s:r?pi(e)+1:.6*pi(e)*s/Math.max(1,e.maxHp);if(t.range<=ft.meleeRange&&Qe(e)&&i.atk>0){const a=Math.max(1,i.atk-t.armor);o-=n.kind==="commander"?2.5*a:a>=n.hp?pi(n):.6*pi(n)*a/Math.max(1,n.maxHp)}return o}function Cf(n,t){const e=ne(n,t.id);if(e.atk<=0)return .1;let i=.2;for(const s of Object.values(n.entities))s.owner===t.owner||s.kind==="artifact"||Oe(t,s)>e.range+e.move||(i=Math.max(i,.7*Pu(t,e,s,ne(n,s.id))));return i}function Pf(n,t,e){if(t.active!==e||n.phase==="main2")return 0;let i=0;for(const s of Object.values(t.entities)){const r=n.entities[s.id];s.owner!==e||!Qe(s)||!r||s.ap<=r.ap||(i+=Math.min(s.ap-r.ap,2)*Cf(t,s))}return i}function Qc(n,t,e){const i=_t(n,t);return i<=e||i<1e-6?{x:t.x,z:t.z}:{x:n.x+(t.x-n.x)/i*e,z:n.z+(t.z-n.z)/i*e}}function tl(n){const t=new Set;return n.filter(e=>{const i=`${e.x.toFixed(1)},${e.z.toFixed(1)}`;return t.has(i)?!1:(t.add(i),!0)})}function Lf(n,t,e,i,s){var d;const r=n.entities[n.players[1-t].commanderId],o=ke(n).filter(h=>h.owner!==t&&h.kind!=="artifact"),a=(i.range??40)+(e.radius||0)-.05,c=[],l=i.area&&i.area.shape!=="circle";for(const h of o)c.push({x:h.x,z:h.z}),l&&c.push(Qc(e,h,a));if(((d=i.area)==null?void 0:d.shape)==="circle")for(let h=0;h<o.length;h++)for(let u=h+1;u<o.length;u++)_t(o[h],o[u])<i.area.radius*2&&c.push({x:(o[h].x+o[u].x)/2,z:(o[h].z+o[u].z)/2});if(i.deploy==="line")return tl(If(n,t,i,s));if(!i.area){const h=i.radius||.6;for(const u of[...n.wells,r].filter(Boolean))for(const p of[1,.75,.45]){const g=Qc(e,u,(a-h)*p);c.push(g,{x:g.x,z:g.z+1.6},{x:g.x,z:g.z-1.6})}if((s==null?void 0:s.kind)==="artifact"||(s==null?void 0:s.kind)==="emplacement"){for(const u of ke(n).filter(p=>p.owner===t&&p.kind==="unit"))for(let p=0;p<4;p++){const g=p/4*Math.PI*2;c.push({x:u.x+Math.cos(g)*(u.radius+h+.3),z:u.z+Math.sin(g)*(u.radius+h+.3)})}for(let u=0;u<8;u++){const p=u/8*Math.PI*2;c.push({x:e.x+Math.cos(p)*(e.radius+h+1),z:e.z+Math.sin(p)*(e.radius+h+1)})}}}return tl(c)}function If(n,t,e,i){const s=ha(n,t),r=n.entities[n.players[t].commanderId];if(!s||!r)return[];const o=e.radius||.6,a=h=>s.back<0?Math.min(h,s.x):Math.max(h,s.x),c=[],l=[...n.wells,...ke(n).filter(h=>h.kind==="artifact")],d=n.entities[n.players[1-t].commanderId];d&&l.push(d);for(const h of l){const u=a(h.x);for(const p of[0,1.6,-1.6,3.2,-3.2])c.push({x:u,z:h.z+p});if(u===h.x)for(let p=0;p<6;p++){const g=p/6*Math.PI*2,_=(h.radius||.5)+o+.2;c.push({x:h.x+Math.cos(g)*_,z:h.z+Math.sin(g)*_})}}for(const h of[1,2])for(const u of[1,-1])c.push({x:s.x,z:r.z+u*(r.radius+(2*h-1)*o+.25*h)});c.push({x:s.x+s.back*(r.radius+o+.25),z:r.z});for(const h of ke(n).filter(u=>u.owner===t&&u.kind==="unit"))for(const u of[1,-1])c.push({x:a(h.x),z:h.z+u*(h.radius+o+.3)});if((i==null?void 0:i.kind)==="emplacement")for(let h=0;h<8;h++){const u=h/8*Math.PI*2;c.push({x:a(r.x+Math.cos(u)*(r.radius+o+1)),z:r.z+Math.sin(u)*(r.radius+o+1)})}return c}function Df(n,t,e,i){var l;const s=n.entities[n.players[t].commanderId],r=ke(n),o=[];for(const d of n.wells)d.owner!==t&&o.push(d);for(const d of r.filter(h=>h.kind==="artifact"&&h.owner!==t))o.push(d);const a=n.entities[n.players[1-t].commanderId];!o.length&&a&&o.push(a);let c=0;return e.kind==="unit"&&o.length&&(c-=.06*Math.min(...o.map(d=>_t(d,i)))),s&&rr(e).includes("guard")&&r.some(h=>h.owner!==t&&Qe(h)&&_t(h,s)<=14)&&_t(s,i)-s.radius-(((l=e.stats)==null?void 0:l.radius)??.6)<=ft.guardRadius&&(c+=.8),c}function Uf(n,t){if(n.phase!=="main1")return!1;const e=n.entities[n.players[t].commanderId];return!e||e.ap<1||As(n,e)||e.hp<6?!1:ma(t)*e.x<-6}function Nf(n,t){if(n.phase==="main2")return null;const e=n.players[t];let i=null;for(const s of e.hand){const r=ee(s.defId);jr(r)&&!rr(r).includes("rush")&&r.cost<=e.mana&&(i==null||r.cost<i)&&(i=r.cost)}return i}function Ao(n,t,e,i,s=null){const r=Cs(n,e);if(!r.length)return[[]];if(r.length>1)return[];const o=r[0],a=l=>o.filter==="enemy"?l.owner!==t:o.filter==="ally"?l.owner===t:!0;return(o.type==="unit"?ke(n).filter(a).sort((l,d)=>_t(l,i)-_t(d,i)).map(l=>({id:l.id})):Lf(n,t,i,o,s)).filter(l=>pa(n,e,0,l)).slice(0,16).map(l=>[l])}function Lu(n,t){const e=n.entities[n.players[t].commanderId];return e?ke(n).filter(i=>{if(i.owner===t||!Qe(i)||i.kind==="commander")return!1;const s=ne(n,i.id);return s.atk>0&&s.range>ft.meleeRange&&Oe(i,e)<=s.move+s.range+1.5&&bi(n,i,e)}):[]}function Of(n,t,e){const i=n.entities[n.players[t].commanderId],s=Lu(n,t);if(!i||!s.length)return[];const r={x:s.reduce((d,h)=>d+h.x,0)/s.length,z:s.reduce((d,h)=>d+h.z,0)/s.length},o=_t(i,r)||1,a=(r.x-i.x)/o,c=(r.z-i.z)/o,l=[];for(const d of[2,2.8,3.6,5])for(const h of[0,1.2,-1.2]){const u={x:i.x+a*(i.radius+d)-c*h,z:i.z+c*(i.radius+d)+a*h};pa(n,e,0,u)&&l.push([u,{x:r.x,z:r.z}])}return l}function kf(n,t,e){const i=t.entities[t.players[e].commanderId];let s=0;for(const r of Lu(n,e))t.entities[r.id]&&!bi(t,r,i)&&(s+=1.8*ne(n,r.id).atk);return s}function Ff(n,t,e,i){var d,h;let s=0;const r=(e.captureRadius??ft.captureRadius)+.6,o=(u,p)=>_t(u,i)<=p+u.radius,a=ke(n).filter(u=>u.owner===t&&Qe(u)),c=ke(n).filter(u=>u.owner!==t&&Qe(u));c.some(u=>o(u,r+ne(n,u.id).move))&&!a.some(u=>o(u,r))&&(s-=.6*(1+1.8*e.cost));for(const u of e.triggers||[])for(const p of dc(u.effects)){if(p.op!=="ap")continue;const g=((h=(d=p.to)==null?void 0:d.area)==null?void 0:h.radius)??3;p.amount>0?s+=.5*a.filter(_=>_.kind==="unit"&&o(_,g)).length:s+=.3*Math.min(3,c.filter(_=>o(_,g+4)).length)+.2*n.wells.filter(_=>_t(_,i)<=g+1).length}return s-=.04*_t(i,n.entities[n.players[t].commanderId]||i),s}function zf(n,t){var r,o;if(n.phase==="main2")return!1;const e=n.players[t],i=n.entities[e.commanderId];if(!i)return!1;const s=ne(n,i.id).move;for(const a of e.hand){const c=ee(a.defId),l=(r=c.targets)==null?void 0:r[0];if(c.kind!=="spell"||!l||l.facing||l.filter==="ally"||c.cost>e.mana)continue;const d=i.ap-(c.apCost??0);if(d<1||(c.requires||[]).some(u=>u.type!=="wellsHeld"&&u.type!=="phase")||n.phase==="main1"&&Ao(n,t,a.uid,i,c).length)continue;const h=l.range+(((o=l.area)==null?void 0:o.shape)==="circle"?l.area.radius:0)+s*Math.min(d,2);if(ke(n).some(u=>u.owner!==t&&Qe(u)&&Oe(i,u)<=h))return!0}return!1}function Ro(n,t,e,i=0){const s=Jc(n,t),r=n.players[t],o=n.entities[r.commanderId],a=n.phase==="main2"?.1:Sf;let c=null;const l=[],d=(u,p,g=()=>0,_=!1)=>{const m=Rf(n,u);if(!m)return;const f=Jc(m,t)-s-p+Pf(n,m,t)+g(m);_&&i===0?l.push({score:f,action:u,s:m}):f>Kc&&(!c||f>c.score)&&(c={score:f,action:u})};let h=n.phase==="combat";if(e&&o){const u=new Set,p=Uf(n,t);for(const g of r.hand){if(u.has(g.defId)||!Qo(n,g.uid))continue;u.add(g.defId);const _=ee(g.defId);if(p&&jr(_)&&!rr(_).includes("rush")){h=!0;continue}const m=jc*_.cost+a*(_.apCost??0);if(bf(_)){for(const f of Of(n,t,g.uid))d({type:"cast",cardUid:g.uid,targets:f},m,v=>kf(n,v,t));continue}for(const f of Ao(n,t,g.uid,o,_)){const v=_.kind==="artifact"?()=>Ff(n,t,_,f[0]):jr(_)?()=>Df(n,t,_,f[0]):()=>0;d({type:"cast",cardUid:g.uid,targets:f},m,v,Zc(_.effects))}}}if(!(e&&c)){const u=zf(n,t),p=h?Nf(n,t):null;for(const g of ke(n))if(g.owner===t&&((ee(g.defId).abilities||[]).forEach((_,m)=>{if(!ec(n,g.id,m)||u&&g.kind==="commander"&&(_.ap??ft.abilityAp)>0||p!=null&&(_.cost??0)>0&&r.mana-_.cost<p)return;const f={unitId:g.id,index:m},v=jc*(_.cost??0)+(g.kind==="commander"?a*(_.ap??ft.abilityAp):0);for(const x of Ao(n,t,f,g))d({type:"ability",unitId:g.id,index:m,targets:x},v,()=>0,Zc(_.effects))}),!e))for(const _ of ac(n,g.id))d({type:"attack",unitId:g.id,targetId:_},0)}for(const u of l){const p=Ro(u.s,t,e,i+1),g=u.score+Math.max(0,(p==null?void 0:p.score)??0);p&&g>Kc&&(!c||g>c.score+.3)&&(c={score:g,action:u.action})}return c}function Bf(n,t,e){const i=ma(t),s=ke(n),r=n.entities[n.players[1-t].commanderId];if(e.kind==="commander"){const h=s.filter(g=>g.owner!==t&&g.kind==="unit").length,u=s.filter(g=>g.owner===t&&g.kind==="unit");if(r&&e.hp>=r.hp&&e.hp>=6&&(h<=1&&u.length>=3||r.hp<=8||n.turn>16))return r;const p=r||{x:i*20,z:0};return{x:i*Math.max(-16,Math.min(-4,i*p.x-12)),z:p.z*.5}}const o=s.filter(h=>h.owner===t&&h.kind==="unit").length,a=s.filter(h=>h.owner!==t&&h.kind==="unit").length,c=n.turn>8||o>=a+2||r&&r.hp<=6,l=(h,u)=>s.some(p=>p.id!==e.id&&p.owner===t&&Qe(p)&&_t(p,h)<=u+p.radius),d=[];for(const h of n.wells)h.owner!==t&&!l(h,h.radius)&&d.push({p:h,d:_t(e,h)+(c?6:0)});for(const h of s.filter(u=>u.kind==="artifact")){const u=ft.captureRadius,p=s.some(g=>g.owner!==t&&Qe(g)&&_t(g,h)<=u+5);h.owner!==t&&!l(h,u)?d.push({p:h,d:_t(e,h)-2}):h.owner===t&&p&&!l(h,u)&&d.push({p:h,d:_t(e,h)-3})}return c&&r&&d.push({p:r,d:5}),d.length?d.reduce((h,u)=>u.d<h.d?u:h).p:r}function Hf(n,t,e,i){var c;const s=n.players[t],r=ke(n).filter(l=>l.owner!==t&&l.kind!=="artifact"&&!rr(ee(l.defId)).includes("blocker")),o=new Set;let a=0;for(const l of s.hand){const d=ee(l.defId);if(o.has(d.id)||d.kind!=="spell"||d.cost>s.mana||(d.apCost??0)>i)continue;o.add(d.id);const h=(c=d.targets)==null?void 0:c[0];if(!h||h.range==null||h.facing||h.filter==="ally")continue;const u=h.area,p=h.range+1+((u==null?void 0:u.shape)==="circle"?u.radius:0),g=u&&u.shape!=="circle"?u.length:p;r.some(_=>Oe(e,_)<=Math.min(p,g)&&(h.type!=="unit"||bi(n,e,_)))&&a++}return Math.min(a,2)}function el(n,t,e,i,s,r,o,a){var p,g;let c=-(e.kind==="commander"?.25:r.kind==="commander"?.5:.3)*_t(s,r);const l={x:s.x,z:s.z,radius:e.radius};if(a>=ft.attackAp&&i.atk>0){const _=o.filter(M=>Qe(M.e)&&M.stats.atk>0&&Oe(l,M.e)<=ft.meleeRange),m=M=>M.stats.keywords.includes("guard"),f=M=>Oe(l,M.e)<=i.range&&(Oe(l,M.e)<=ft.meleeRange||bi(n,l,M.e)),v=M=>!m(M)&&o.some(R=>R!==M&&m(R)&&Oe(R.e,M.e)<=ft.guardRadius&&f(R));let x=0;for(const M of _.length?_:o)M.e.kind==="artifact"||!f(M)||v(M)||(x=Math.max(x,Pu(e,i,M.e,M.stats)));c+=x*Math.min(a,2)*.75}const d=n.players[t],h=ke(n);for(const _ of n.wells){if(_t(s,_)>_.radius-.05)continue;let f=h.some(v=>v.id!==e.id&&v.owner===t&&Qe(v)&&_t(v,_)<=_.radius)?.3:_.owner===t?2.5:6;_.type==="archive"&&d.library.length<2?f*=.2:_.type!=="archive"&&!d.library.length&&d.hand.length<2&&(f*=.25),e.kind==="commander"&&(f*=.4),c+=f}if(e.kind==="unit")for(const _ of h.filter(m=>m.kind==="artifact")){const m=(ee(_.defId).captureRadius??ft.captureRadius)+e.radius;if(_t(s,_)>m-.05||h.some(x=>x.id!==e.id&&x.owner===t&&Qe(x)&&_t(x,_)<=m))continue;const v=o.some(x=>Qe(x.e)&&_t(x.e,_)<=m+x.stats.move+1);_.owner!==t?c+=.8*pi(_):v&&(c+=.6*pi(_))}let u=0;for(const _ of o){if(!Qe(_.e))continue;const m=_.stats.move+_.stats.range;if(_.stats.atk>0&&Oe(l,_.e)<=m&&(u+=Math.max(1,_.stats.atk-i.armor)),e.kind==="commander"&&e.hp<6){(_.e.kind==="commander"||_.stats.keywords.includes("conduit"))&&Oe(l,_.e)<=_.stats.move+11&&(u+=1.5);for(const f of ee(_.e.defId).abilities||[]){const v=(g=(p=f.targets)==null?void 0:p[0])==null?void 0:g.range;v!=null&&Oe(l,_.e)<=_.stats.move+v&&(u+=1)}}}if(e.kind==="commander"){if(c-=(e.hp<6?.9:.5)*u,c+=2.5*Hf(n,t,l,a),e.hp>=6){const _=d.hand.filter(m=>{const f=ee(m.defId);return jr(f)&&f.cost<=d.mana}).length;c+=wf*Math.min(_,2)*Math.min(ma(t)*s.x,Tf)}}else r.kind!=="commander"&&(c-=.12*u+(u>=e.hp?.15*pi(e):0));return c}function Gf(n,t){const e=ke(n).filter(r=>r.owner!==t).map(r=>({e:r,stats:ne(n,r.id)})),i=n.entities[n.players[t].commanderId];let s=null;for(const r of ke(n)){const o=Su(n,r.id);if(r.owner!==t||!o.canMove)continue;const a=ne(n,r.id),c=Bf(n,t,r),l=el(n,t,r,a,r,c,e,r.ap),d=r.ap-o.apCost,h=[...n.wells,c];for(const p of ke(n).filter(g=>g.kind==="artifact"))h.push(p);for(const p of e){const g=_t(r,p.e);if(g>a.move+a.range+r.radius+p.e.radius+1)continue;const _=p.e.radius+r.radius+Math.max(0,a.range-.15);h.push({x:p.e.x+(r.x-p.e.x)/g*_,z:p.e.z+(r.z-p.e.z)/g*_})}for(let p=0;p<12;p++){const g=p/12*Math.PI*2;h.push({x:r.x+Math.cos(g)*a.move,z:r.z+Math.sin(g)*a.move}),r.kind==="commander"&&h.push({x:r.x+Math.cos(g)*a.move*.5,z:r.z+Math.sin(g)*a.move*.5})}const u=.25+(As(n,r)?1.5:0)+(r===i?.4:0);for(const p of h){const g=sc(n,r.id,{x:p.x,z:p.z});if(!g)continue;const _=el(n,t,r,a,g,c,e,d)-l;_>u&&(!s||_>s.gain)&&(s={gain:_,action:{type:"move",unitId:r.id,to:g}})}}return(s==null?void 0:s.action)??null}/**
 * @license
 * Copyright 2010-2023 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const hc="160",Vf=0,nl=1,Wf=2,Iu=1,Du=2,Yn=3,wi=0,tn=1,jn=2,xi=0,gs=1,il=2,sl=3,rl=4,$f=5,Oi=100,Xf=101,qf=102,al=103,ol=104,Yf=200,jf=201,Kf=202,Zf=203,Co=204,Po=205,Jf=206,Qf=207,tp=208,ep=209,np=210,ip=211,sp=212,rp=213,ap=214,op=0,cp=1,lp=2,Kr=3,dp=4,up=5,hp=6,fp=7,Uu=0,pp=1,mp=2,vi=0,gp=1,_p=2,xp=3,Nu=4,vp=5,Mp=6,Ou=300,Ss=301,Es=302,Lo=303,Io=304,ga=306,Do=1e3,wn=1001,Uo=1002,je=1003,cl=1004,Fa=1005,hn=1006,yp=1007,Zs=1008,Mi=1009,Sp=1010,Ep=1011,fc=1012,ku=1013,mi=1014,gi=1015,Js=1016,Fu=1017,zu=1018,zi=1020,wp=1021,Tn=1023,Tp=1024,bp=1025,Bi=1026,ws=1027,Ap=1028,Bu=1029,Rp=1030,Hu=1031,Gu=1033,za=33776,Ba=33777,Ha=33778,Ga=33779,ll=35840,dl=35841,ul=35842,hl=35843,Vu=36196,fl=37492,pl=37496,ml=37808,gl=37809,_l=37810,xl=37811,vl=37812,Ml=37813,yl=37814,Sl=37815,El=37816,wl=37817,Tl=37818,bl=37819,Al=37820,Rl=37821,Va=36492,Cl=36494,Pl=36495,Cp=36283,Ll=36284,Il=36285,Dl=36286,Wu=3e3,Hi=3001,Pp=3200,Lp=3201,$u=0,Ip=1,mn="",ye="srgb",ii="srgb-linear",pc="display-p3",_a="display-p3-linear",Zr="linear",he="srgb",Jr="rec709",Qr="p3",qi=7680,Ul=519,Dp=512,Up=513,Np=514,Xu=515,Op=516,kp=517,Fp=518,zp=519,No=35044,Nl="300 es",Oo=1035,Jn=2e3,ta=2001;class Ps{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const i=this._listeners;return i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const s=this._listeners[t];if(s!==void 0){const r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const i=this._listeners[t.type];if(i!==void 0){t.target=this;const s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}}const ze=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Ol=1234567;const Ws=Math.PI/180,Qs=180/Math.PI;function ei(){const n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(ze[n&255]+ze[n>>8&255]+ze[n>>16&255]+ze[n>>24&255]+"-"+ze[t&255]+ze[t>>8&255]+"-"+ze[t>>16&15|64]+ze[t>>24&255]+"-"+ze[e&63|128]+ze[e>>8&255]+"-"+ze[e>>16&255]+ze[e>>24&255]+ze[i&255]+ze[i>>8&255]+ze[i>>16&255]+ze[i>>24&255]).toLowerCase()}function He(n,t,e){return Math.max(t,Math.min(e,n))}function mc(n,t){return(n%t+t)%t}function Bp(n,t,e,i,s){return i+(n-t)*(s-i)/(e-t)}function Hp(n,t,e){return n!==t?(e-n)/(t-n):0}function $s(n,t,e){return(1-e)*n+e*t}function Gp(n,t,e,i){return $s(n,t,1-Math.exp(-e*i))}function Vp(n,t=1){return t-Math.abs(mc(n,t*2)-t)}function Wp(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*(3-2*n))}function $p(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*n*(n*(n*6-15)+10))}function Xp(n,t){return n+Math.floor(Math.random()*(t-n+1))}function qp(n,t){return n+Math.random()*(t-n)}function Yp(n){return n*(.5-Math.random())}function jp(n){n!==void 0&&(Ol=n);let t=Ol+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Kp(n){return n*Ws}function Zp(n){return n*Qs}function ko(n){return(n&n-1)===0&&n!==0}function Jp(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function ea(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function Qp(n,t,e,i,s){const r=Math.cos,o=Math.sin,a=r(e/2),c=o(e/2),l=r((t+i)/2),d=o((t+i)/2),h=r((t-i)/2),u=o((t-i)/2),p=r((i-t)/2),g=o((i-t)/2);switch(s){case"XYX":n.set(a*d,c*h,c*u,a*l);break;case"YZY":n.set(c*u,a*d,c*h,a*l);break;case"ZXZ":n.set(c*h,c*u,a*d,a*l);break;case"XZX":n.set(a*d,c*g,c*p,a*l);break;case"YXY":n.set(c*p,a*d,c*g,a*l);break;case"ZYZ":n.set(c*g,c*p,a*d,a*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Dn(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function ae(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}const Yi={DEG2RAD:Ws,RAD2DEG:Qs,generateUUID:ei,clamp:He,euclideanModulo:mc,mapLinear:Bp,inverseLerp:Hp,lerp:$s,damp:Gp,pingpong:Vp,smoothstep:Wp,smootherstep:$p,randInt:Xp,randFloat:qp,randFloatSpread:Yp,seededRandom:jp,degToRad:Kp,radToDeg:Zp,isPowerOfTwo:ko,ceilPowerOfTwo:Jp,floorPowerOfTwo:ea,setQuaternionFromProperEuler:Qp,normalize:ae,denormalize:Dn};class St{constructor(t=0,e=0){St.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(He(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const i=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*i-o*s+t.x,this.y=r*s+o*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Zt{constructor(t,e,i,s,r,o,a,c,l){Zt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,c,l)}set(t,e,i,s,r,o,a,c,l){const d=this.elements;return d[0]=t,d[1]=s,d[2]=a,d[3]=e,d[4]=r,d[5]=c,d[6]=i,d[7]=o,d[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[3],c=i[6],l=i[1],d=i[4],h=i[7],u=i[2],p=i[5],g=i[8],_=s[0],m=s[3],f=s[6],v=s[1],x=s[4],M=s[7],R=s[2],S=s[5],b=s[8];return r[0]=o*_+a*v+c*R,r[3]=o*m+a*x+c*S,r[6]=o*f+a*M+c*b,r[1]=l*_+d*v+h*R,r[4]=l*m+d*x+h*S,r[7]=l*f+d*M+h*b,r[2]=u*_+p*v+g*R,r[5]=u*m+p*x+g*S,r[8]=u*f+p*M+g*b,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],d=t[8];return e*o*d-e*a*l-i*r*d+i*a*c+s*r*l-s*o*c}invert(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],d=t[8],h=d*o-a*l,u=a*c-d*r,p=l*r-o*c,g=e*h+i*u+s*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/g;return t[0]=h*_,t[1]=(s*l-d*i)*_,t[2]=(a*i-s*o)*_,t[3]=u*_,t[4]=(d*e-s*c)*_,t[5]=(s*r-a*e)*_,t[6]=p*_,t[7]=(i*c-l*e)*_,t[8]=(o*e-i*r)*_,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,r,o,a){const c=Math.cos(r),l=Math.sin(r);return this.set(i*c,i*l,-i*(c*o+l*a)+o+t,-s*l,s*c,-s*(-l*o+c*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(Wa.makeScale(t,e)),this}rotate(t){return this.premultiply(Wa.makeRotation(-t)),this}translate(t,e){return this.premultiply(Wa.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Wa=new Zt;function qu(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function na(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function tm(){const n=na("canvas");return n.style.display="block",n}const kl={};function Xs(n){n in kl||(kl[n]=!0,console.warn(n))}const Fl=new Zt().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),zl=new Zt().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),ur={[ii]:{transfer:Zr,primaries:Jr,toReference:n=>n,fromReference:n=>n},[ye]:{transfer:he,primaries:Jr,toReference:n=>n.convertSRGBToLinear(),fromReference:n=>n.convertLinearToSRGB()},[_a]:{transfer:Zr,primaries:Qr,toReference:n=>n.applyMatrix3(zl),fromReference:n=>n.applyMatrix3(Fl)},[pc]:{transfer:he,primaries:Qr,toReference:n=>n.convertSRGBToLinear().applyMatrix3(zl),fromReference:n=>n.applyMatrix3(Fl).convertLinearToSRGB()}},em=new Set([ii,_a]),oe={enabled:!0,_workingColorSpace:ii,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(n){if(!em.has(n))throw new Error(`Unsupported working color space, "${n}".`);this._workingColorSpace=n},convert:function(n,t,e){if(this.enabled===!1||t===e||!t||!e)return n;const i=ur[t].toReference,s=ur[e].fromReference;return s(i(n))},fromWorkingColorSpace:function(n,t){return this.convert(n,this._workingColorSpace,t)},toWorkingColorSpace:function(n,t){return this.convert(n,t,this._workingColorSpace)},getPrimaries:function(n){return ur[n].primaries},getTransfer:function(n){return n===mn?Zr:ur[n].transfer}};function _s(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function $a(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let ji;class Yu{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{ji===void 0&&(ji=na("canvas")),ji.width=t.width,ji.height=t.height;const i=ji.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),e=ji}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=na("canvas");e.width=t.width,e.height=t.height;const i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);const s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=_s(r[o]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(_s(e[i]/255)*255):e[i]=_s(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let nm=0;class ju{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:nm++}),this.uuid=ei(),this.data=t,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Xa(s[o].image)):r.push(Xa(s[o]))}else r=Xa(s);i.url=r}return e||(t.images[this.uuid]=i),i}}function Xa(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Yu.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let im=0;class en extends Ps{constructor(t=en.DEFAULT_IMAGE,e=en.DEFAULT_MAPPING,i=wn,s=wn,r=hn,o=Zs,a=Tn,c=Mi,l=en.DEFAULT_ANISOTROPY,d=mn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:im++}),this.uuid=ei(),this.name="",this.source=new ju(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new St(0,0),this.repeat=new St(1,1),this.center=new St(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Zt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof d=="string"?this.colorSpace=d:(Xs("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=d===Hi?ye:mn),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Ou)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Do:t.x=t.x-Math.floor(t.x);break;case wn:t.x=t.x<0?0:1;break;case Uo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Do:t.y=t.y-Math.floor(t.y);break;case wn:t.y=t.y<0?0:1;break;case Uo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return Xs("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace===ye?Hi:Wu}set encoding(t){Xs("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=t===Hi?ye:mn}}en.DEFAULT_IMAGE=null;en.DEFAULT_MAPPING=Ou;en.DEFAULT_ANISOTROPY=1;class De{constructor(t=0,e=0,i=0,s=1){De.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,i=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*i+o[11]*s+o[15]*r,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,s,r;const c=t.elements,l=c[0],d=c[4],h=c[8],u=c[1],p=c[5],g=c[9],_=c[2],m=c[6],f=c[10];if(Math.abs(d-u)<.01&&Math.abs(h-_)<.01&&Math.abs(g-m)<.01){if(Math.abs(d+u)<.1&&Math.abs(h+_)<.1&&Math.abs(g+m)<.1&&Math.abs(l+p+f-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const x=(l+1)/2,M=(p+1)/2,R=(f+1)/2,S=(d+u)/4,b=(h+_)/4,P=(g+m)/4;return x>M&&x>R?x<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(x),s=S/i,r=b/i):M>R?M<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),i=S/s,r=P/s):R<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(R),i=b/r,s=P/r),this.set(i,s,r,e),this}let v=Math.sqrt((m-g)*(m-g)+(h-_)*(h-_)+(u-d)*(u-d));return Math.abs(v)<.001&&(v=1),this.x=(m-g)/v,this.y=(h-_)/v,this.z=(u-d)/v,this.w=Math.acos((l+p+f-1)/2),this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class sm extends Ps{constructor(t=1,e=1,i={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new De(0,0,t,e),this.scissorTest=!1,this.viewport=new De(0,0,t,e);const s={width:t,height:e,depth:1};i.encoding!==void 0&&(Xs("THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace."),i.colorSpace=i.encoding===Hi?ye:mn),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:hn,depthBuffer:!0,stencilBuffer:!1,depthTexture:null,samples:0},i),this.texture=new en(s,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=i.generateMipmaps,this.texture.internalFormat=i.internalFormat,this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.depthTexture=i.depthTexture,this.samples=i.samples}setSize(t,e,i=1){(this.width!==t||this.height!==e||this.depth!==i)&&(this.width=t,this.height=e,this.depth=i,this.texture.image.width=t,this.texture.image.height=e,this.texture.image.depth=i,this.dispose()),this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.texture=t.texture.clone(),this.texture.isRenderTargetTexture=!0;const e=Object.assign({},t.texture.image);return this.texture.source=new ju(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Gi extends sm{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}}class Ku extends en{constructor(t=null,e=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=je,this.minFilter=je,this.wrapR=wn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class rm extends en{constructor(t=null,e=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=je,this.minFilter=je,this.wrapR=wn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class ar{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,r,o,a){let c=i[s+0],l=i[s+1],d=i[s+2],h=i[s+3];const u=r[o+0],p=r[o+1],g=r[o+2],_=r[o+3];if(a===0){t[e+0]=c,t[e+1]=l,t[e+2]=d,t[e+3]=h;return}if(a===1){t[e+0]=u,t[e+1]=p,t[e+2]=g,t[e+3]=_;return}if(h!==_||c!==u||l!==p||d!==g){let m=1-a;const f=c*u+l*p+d*g+h*_,v=f>=0?1:-1,x=1-f*f;if(x>Number.EPSILON){const R=Math.sqrt(x),S=Math.atan2(R,f*v);m=Math.sin(m*S)/R,a=Math.sin(a*S)/R}const M=a*v;if(c=c*m+u*M,l=l*m+p*M,d=d*m+g*M,h=h*m+_*M,m===1-a){const R=1/Math.sqrt(c*c+l*l+d*d+h*h);c*=R,l*=R,d*=R,h*=R}}t[e]=c,t[e+1]=l,t[e+2]=d,t[e+3]=h}static multiplyQuaternionsFlat(t,e,i,s,r,o){const a=i[s],c=i[s+1],l=i[s+2],d=i[s+3],h=r[o],u=r[o+1],p=r[o+2],g=r[o+3];return t[e]=a*g+d*h+c*p-l*u,t[e+1]=c*g+d*u+l*h-a*p,t[e+2]=l*g+d*p+a*u-c*h,t[e+3]=d*g-a*h-c*u-l*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const i=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,c=Math.sin,l=a(i/2),d=a(s/2),h=a(r/2),u=c(i/2),p=c(s/2),g=c(r/2);switch(o){case"XYZ":this._x=u*d*h+l*p*g,this._y=l*p*h-u*d*g,this._z=l*d*g+u*p*h,this._w=l*d*h-u*p*g;break;case"YXZ":this._x=u*d*h+l*p*g,this._y=l*p*h-u*d*g,this._z=l*d*g-u*p*h,this._w=l*d*h+u*p*g;break;case"ZXY":this._x=u*d*h-l*p*g,this._y=l*p*h+u*d*g,this._z=l*d*g+u*p*h,this._w=l*d*h-u*p*g;break;case"ZYX":this._x=u*d*h-l*p*g,this._y=l*p*h+u*d*g,this._z=l*d*g-u*p*h,this._w=l*d*h+u*p*g;break;case"YZX":this._x=u*d*h+l*p*g,this._y=l*p*h+u*d*g,this._z=l*d*g-u*p*h,this._w=l*d*h-u*p*g;break;case"XZY":this._x=u*d*h-l*p*g,this._y=l*p*h-u*d*g,this._z=l*d*g+u*p*h,this._w=l*d*h+u*p*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,i=e[0],s=e[4],r=e[8],o=e[1],a=e[5],c=e[9],l=e[2],d=e[6],h=e[10],u=i+a+h;if(u>0){const p=.5/Math.sqrt(u+1);this._w=.25/p,this._x=(d-c)*p,this._y=(r-l)*p,this._z=(o-s)*p}else if(i>a&&i>h){const p=2*Math.sqrt(1+i-a-h);this._w=(d-c)/p,this._x=.25*p,this._y=(s+o)/p,this._z=(r+l)/p}else if(a>h){const p=2*Math.sqrt(1+a-i-h);this._w=(r-l)/p,this._x=(s+o)/p,this._y=.25*p,this._z=(c+d)/p}else{const p=2*Math.sqrt(1+h-i-a);this._w=(o-s)/p,this._x=(r+l)/p,this._y=(c+d)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<Number.EPSILON?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(He(this.dot(t),-1,1)))}rotateTowards(t,e){const i=this.angleTo(t);if(i===0)return this;const s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const i=t._x,s=t._y,r=t._z,o=t._w,a=e._x,c=e._y,l=e._z,d=e._w;return this._x=i*d+o*a+s*l-r*c,this._y=s*d+o*c+r*a-i*l,this._z=r*d+o*l+i*c-s*a,this._w=o*d-i*a-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const i=this._x,s=this._y,r=this._z,o=this._w;let a=o*t._w+i*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=i,this._y=s,this._z=r,this;const c=1-a*a;if(c<=Number.EPSILON){const p=1-e;return this._w=p*o+e*this._w,this._x=p*i+e*this._x,this._y=p*s+e*this._y,this._z=p*r+e*this._z,this.normalize(),this}const l=Math.sqrt(c),d=Math.atan2(l,a),h=Math.sin((1-e)*d)/l,u=Math.sin(e*d)/l;return this._w=o*h+this._w*u,this._x=i*h+this._x*u,this._y=s*h+this._y*u,this._z=r*h+this._z*u,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){const t=Math.random(),e=Math.sqrt(1-t),i=Math.sqrt(t),s=2*Math.PI*Math.random(),r=2*Math.PI*Math.random();return this.set(e*Math.cos(s),i*Math.sin(r),i*Math.cos(r),e*Math.sin(s))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class D{constructor(t=0,e=0,i=0){D.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Bl.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Bl.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*s,this.y=r[1]*e+r[4]*i+r[7]*s,this.z=r[2]*e+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,i=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(t){const e=this.x,i=this.y,s=this.z,r=t.x,o=t.y,a=t.z,c=t.w,l=2*(o*s-a*i),d=2*(a*e-r*s),h=2*(r*i-o*e);return this.x=e+c*l+o*h-a*d,this.y=i+c*d+a*l-r*h,this.z=s+c*h+r*d-o*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s,this.y=r[1]*e+r[5]*i+r[9]*s,this.z=r[2]*e+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const i=t.x,s=t.y,r=t.z,o=e.x,a=e.y,c=e.z;return this.x=s*c-r*a,this.y=r*o-i*c,this.z=i*a-s*o,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return qa.copy(this).projectOnVector(t),this.sub(qa)}reflect(t){return this.sub(qa.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(He(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){const s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=(Math.random()-.5)*2,e=Math.random()*Math.PI*2,i=Math.sqrt(1-t**2);return this.x=i*Math.cos(e),this.y=i*Math.sin(e),this.z=t,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const qa=new D,Bl=new ar;class Wi{constructor(t=new D(1/0,1/0,1/0),e=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(xn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(xn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const i=xn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const i=t.geometry;if(i!==void 0){const r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,xn):xn.fromBufferAttribute(r,o),xn.applyMatrix4(t.matrixWorld),this.expandByPoint(xn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),hr.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),hr.copy(i.boundingBox)),hr.applyMatrix4(t.matrixWorld),this.union(hr)}const s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return!(t.x<this.min.x||t.x>this.max.x||t.y<this.min.y||t.y>this.max.y||t.z<this.min.z||t.z>this.max.z)}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return!(t.max.x<this.min.x||t.min.x>this.max.x||t.max.y<this.min.y||t.min.y>this.max.y||t.max.z<this.min.z||t.min.z>this.max.z)}intersectsSphere(t){return this.clampPoint(t.center,xn),xn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Us),fr.subVectors(this.max,Us),Ki.subVectors(t.a,Us),Zi.subVectors(t.b,Us),Ji.subVectors(t.c,Us),ri.subVectors(Zi,Ki),ai.subVectors(Ji,Zi),Pi.subVectors(Ki,Ji);let e=[0,-ri.z,ri.y,0,-ai.z,ai.y,0,-Pi.z,Pi.y,ri.z,0,-ri.x,ai.z,0,-ai.x,Pi.z,0,-Pi.x,-ri.y,ri.x,0,-ai.y,ai.x,0,-Pi.y,Pi.x,0];return!Ya(e,Ki,Zi,Ji,fr)||(e=[1,0,0,0,1,0,0,0,1],!Ya(e,Ki,Zi,Ji,fr))?!1:(pr.crossVectors(ri,ai),e=[pr.x,pr.y,pr.z],Ya(e,Ki,Zi,Ji,fr))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,xn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(xn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Hn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Hn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Hn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Hn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Hn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Hn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Hn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Hn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Hn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const Hn=[new D,new D,new D,new D,new D,new D,new D,new D],xn=new D,hr=new Wi,Ki=new D,Zi=new D,Ji=new D,ri=new D,ai=new D,Pi=new D,Us=new D,fr=new D,pr=new D,Li=new D;function Ya(n,t,e,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){Li.fromArray(n,r);const a=s.x*Math.abs(Li.x)+s.y*Math.abs(Li.y)+s.z*Math.abs(Li.z),c=t.dot(Li),l=e.dot(Li),d=i.dot(Li);if(Math.max(-Math.max(c,l,d),Math.min(c,l,d))>a)return!1}return!0}const am=new Wi,Ns=new D,ja=new D;class gc{constructor(t=new D,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const i=this.center;e!==void 0?i.copy(e):am.setFromPoints(t).getCenter(i);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Ns.subVectors(t,this.center);const e=Ns.lengthSq();if(e>this.radius*this.radius){const i=Math.sqrt(e),s=(i-this.radius)*.5;this.center.addScaledVector(Ns,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(ja.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Ns.copy(t.center).add(ja)),this.expandByPoint(Ns.copy(t.center).sub(ja))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const Gn=new D,Ka=new D,mr=new D,oi=new D,Za=new D,gr=new D,Ja=new D;class Zu{constructor(t=new D,e=new D(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Gn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Gn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Gn.copy(this.origin).addScaledVector(this.direction,e),Gn.distanceToSquared(t))}distanceSqToSegment(t,e,i,s){Ka.copy(t).add(e).multiplyScalar(.5),mr.copy(e).sub(t).normalize(),oi.copy(this.origin).sub(Ka);const r=t.distanceTo(e)*.5,o=-this.direction.dot(mr),a=oi.dot(this.direction),c=-oi.dot(mr),l=oi.lengthSq(),d=Math.abs(1-o*o);let h,u,p,g;if(d>0)if(h=o*c-a,u=o*a-c,g=r*d,h>=0)if(u>=-g)if(u<=g){const _=1/d;h*=_,u*=_,p=h*(h+o*u+2*a)+u*(o*h+u+2*c)+l}else u=r,h=Math.max(0,-(o*u+a)),p=-h*h+u*(u+2*c)+l;else u=-r,h=Math.max(0,-(o*u+a)),p=-h*h+u*(u+2*c)+l;else u<=-g?(h=Math.max(0,-(-o*r+a)),u=h>0?-r:Math.min(Math.max(-r,-c),r),p=-h*h+u*(u+2*c)+l):u<=g?(h=0,u=Math.min(Math.max(-r,-c),r),p=u*(u+2*c)+l):(h=Math.max(0,-(o*r+a)),u=h>0?r:Math.min(Math.max(-r,-c),r),p=-h*h+u*(u+2*c)+l);else u=o>0?-r:r,h=Math.max(0,-(o*u+a)),p=-h*h+u*(u+2*c)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Ka).addScaledVector(mr,u),p}intersectSphere(t,e){Gn.subVectors(t.center,this.origin);const i=Gn.dot(this.direction),s=Gn.dot(Gn)-i*i,r=t.radius*t.radius;if(s>r)return null;const o=Math.sqrt(r-s),a=i-o,c=i+o;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){const i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,s,r,o,a,c;const l=1/this.direction.x,d=1/this.direction.y,h=1/this.direction.z,u=this.origin;return l>=0?(i=(t.min.x-u.x)*l,s=(t.max.x-u.x)*l):(i=(t.max.x-u.x)*l,s=(t.min.x-u.x)*l),d>=0?(r=(t.min.y-u.y)*d,o=(t.max.y-u.y)*d):(r=(t.max.y-u.y)*d,o=(t.min.y-u.y)*d),i>o||r>s||((r>i||isNaN(i))&&(i=r),(o<s||isNaN(s))&&(s=o),h>=0?(a=(t.min.z-u.z)*h,c=(t.max.z-u.z)*h):(a=(t.max.z-u.z)*h,c=(t.min.z-u.z)*h),i>c||a>s)||((a>i||i!==i)&&(i=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(i>=0?i:s,e)}intersectsBox(t){return this.intersectBox(t,Gn)!==null}intersectTriangle(t,e,i,s,r){Za.subVectors(e,t),gr.subVectors(i,t),Ja.crossVectors(Za,gr);let o=this.direction.dot(Ja),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;oi.subVectors(this.origin,t);const c=a*this.direction.dot(gr.crossVectors(oi,gr));if(c<0)return null;const l=a*this.direction.dot(Za.cross(oi));if(l<0||c+l>o)return null;const d=-a*oi.dot(Ja);return d<0?null:this.at(d/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Te{constructor(t,e,i,s,r,o,a,c,l,d,h,u,p,g,_,m){Te.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,c,l,d,h,u,p,g,_,m)}set(t,e,i,s,r,o,a,c,l,d,h,u,p,g,_,m){const f=this.elements;return f[0]=t,f[4]=e,f[8]=i,f[12]=s,f[1]=r,f[5]=o,f[9]=a,f[13]=c,f[2]=l,f[6]=d,f[10]=h,f[14]=u,f[3]=p,f[7]=g,f[11]=_,f[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Te().fromArray(this.elements)}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){const e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,i=t.elements,s=1/Qi.setFromMatrixColumn(t,0).length(),r=1/Qi.setFromMatrixColumn(t,1).length(),o=1/Qi.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*o,e[9]=i[9]*o,e[10]=i[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,i=t.x,s=t.y,r=t.z,o=Math.cos(i),a=Math.sin(i),c=Math.cos(s),l=Math.sin(s),d=Math.cos(r),h=Math.sin(r);if(t.order==="XYZ"){const u=o*d,p=o*h,g=a*d,_=a*h;e[0]=c*d,e[4]=-c*h,e[8]=l,e[1]=p+g*l,e[5]=u-_*l,e[9]=-a*c,e[2]=_-u*l,e[6]=g+p*l,e[10]=o*c}else if(t.order==="YXZ"){const u=c*d,p=c*h,g=l*d,_=l*h;e[0]=u+_*a,e[4]=g*a-p,e[8]=o*l,e[1]=o*h,e[5]=o*d,e[9]=-a,e[2]=p*a-g,e[6]=_+u*a,e[10]=o*c}else if(t.order==="ZXY"){const u=c*d,p=c*h,g=l*d,_=l*h;e[0]=u-_*a,e[4]=-o*h,e[8]=g+p*a,e[1]=p+g*a,e[5]=o*d,e[9]=_-u*a,e[2]=-o*l,e[6]=a,e[10]=o*c}else if(t.order==="ZYX"){const u=o*d,p=o*h,g=a*d,_=a*h;e[0]=c*d,e[4]=g*l-p,e[8]=u*l+_,e[1]=c*h,e[5]=_*l+u,e[9]=p*l-g,e[2]=-l,e[6]=a*c,e[10]=o*c}else if(t.order==="YZX"){const u=o*c,p=o*l,g=a*c,_=a*l;e[0]=c*d,e[4]=_-u*h,e[8]=g*h+p,e[1]=h,e[5]=o*d,e[9]=-a*d,e[2]=-l*d,e[6]=p*h+g,e[10]=u-_*h}else if(t.order==="XZY"){const u=o*c,p=o*l,g=a*c,_=a*l;e[0]=c*d,e[4]=-h,e[8]=l*d,e[1]=u*h+_,e[5]=o*d,e[9]=p*h-g,e[2]=g*h-p,e[6]=a*d,e[10]=_*h+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(om,t,cm)}lookAt(t,e,i){const s=this.elements;return sn.subVectors(t,e),sn.lengthSq()===0&&(sn.z=1),sn.normalize(),ci.crossVectors(i,sn),ci.lengthSq()===0&&(Math.abs(i.z)===1?sn.x+=1e-4:sn.z+=1e-4,sn.normalize(),ci.crossVectors(i,sn)),ci.normalize(),_r.crossVectors(sn,ci),s[0]=ci.x,s[4]=_r.x,s[8]=sn.x,s[1]=ci.y,s[5]=_r.y,s[9]=sn.y,s[2]=ci.z,s[6]=_r.z,s[10]=sn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[4],c=i[8],l=i[12],d=i[1],h=i[5],u=i[9],p=i[13],g=i[2],_=i[6],m=i[10],f=i[14],v=i[3],x=i[7],M=i[11],R=i[15],S=s[0],b=s[4],P=s[8],y=s[12],T=s[1],O=s[5],V=s[9],nt=s[13],I=s[2],k=s[6],$=s[10],Y=s[14],q=s[3],X=s[7],J=s[11],et=s[15];return r[0]=o*S+a*T+c*I+l*q,r[4]=o*b+a*O+c*k+l*X,r[8]=o*P+a*V+c*$+l*J,r[12]=o*y+a*nt+c*Y+l*et,r[1]=d*S+h*T+u*I+p*q,r[5]=d*b+h*O+u*k+p*X,r[9]=d*P+h*V+u*$+p*J,r[13]=d*y+h*nt+u*Y+p*et,r[2]=g*S+_*T+m*I+f*q,r[6]=g*b+_*O+m*k+f*X,r[10]=g*P+_*V+m*$+f*J,r[14]=g*y+_*nt+m*Y+f*et,r[3]=v*S+x*T+M*I+R*q,r[7]=v*b+x*O+M*k+R*X,r[11]=v*P+x*V+M*$+R*J,r[15]=v*y+x*nt+M*Y+R*et,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[4],s=t[8],r=t[12],o=t[1],a=t[5],c=t[9],l=t[13],d=t[2],h=t[6],u=t[10],p=t[14],g=t[3],_=t[7],m=t[11],f=t[15];return g*(+r*c*h-s*l*h-r*a*u+i*l*u+s*a*p-i*c*p)+_*(+e*c*p-e*l*u+r*o*u-s*o*p+s*l*d-r*c*d)+m*(+e*l*h-e*a*p-r*o*h+i*o*p+r*a*d-i*l*d)+f*(-s*a*d-e*c*h+e*a*u+s*o*h-i*o*u+i*c*d)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],d=t[8],h=t[9],u=t[10],p=t[11],g=t[12],_=t[13],m=t[14],f=t[15],v=h*m*l-_*u*l+_*c*p-a*m*p-h*c*f+a*u*f,x=g*u*l-d*m*l-g*c*p+o*m*p+d*c*f-o*u*f,M=d*_*l-g*h*l+g*a*p-o*_*p-d*a*f+o*h*f,R=g*h*c-d*_*c-g*a*u+o*_*u+d*a*m-o*h*m,S=e*v+i*x+s*M+r*R;if(S===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const b=1/S;return t[0]=v*b,t[1]=(_*u*r-h*m*r-_*s*p+i*m*p+h*s*f-i*u*f)*b,t[2]=(a*m*r-_*c*r+_*s*l-i*m*l-a*s*f+i*c*f)*b,t[3]=(h*c*r-a*u*r-h*s*l+i*u*l+a*s*p-i*c*p)*b,t[4]=x*b,t[5]=(d*m*r-g*u*r+g*s*p-e*m*p-d*s*f+e*u*f)*b,t[6]=(g*c*r-o*m*r-g*s*l+e*m*l+o*s*f-e*c*f)*b,t[7]=(o*u*r-d*c*r+d*s*l-e*u*l-o*s*p+e*c*p)*b,t[8]=M*b,t[9]=(g*h*r-d*_*r-g*i*p+e*_*p+d*i*f-e*h*f)*b,t[10]=(o*_*r-g*a*r+g*i*l-e*_*l-o*i*f+e*a*f)*b,t[11]=(d*a*r-o*h*r-d*i*l+e*h*l+o*i*p-e*a*p)*b,t[12]=R*b,t[13]=(d*_*s-g*h*s+g*i*u-e*_*u-d*i*m+e*h*m)*b,t[14]=(g*a*s-o*_*s-g*i*c+e*_*c+o*i*m-e*a*m)*b,t[15]=(o*h*s-d*a*s+d*i*c-e*h*c-o*i*u+e*a*u)*b,this}scale(t){const e=this.elements,i=t.x,s=t.y,r=t.z;return e[0]*=i,e[4]*=s,e[8]*=r,e[1]*=i,e[5]*=s,e[9]*=r,e[2]*=i,e[6]*=s,e[10]*=r,e[3]*=i,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const i=Math.cos(e),s=Math.sin(e),r=1-i,o=t.x,a=t.y,c=t.z,l=r*o,d=r*a;return this.set(l*o+i,l*a-s*c,l*c+s*a,0,l*a+s*c,d*a+i,d*c-s*o,0,l*c-s*a,d*c+s*o,r*c*c+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,r,o){return this.set(1,i,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){const s=this.elements,r=e._x,o=e._y,a=e._z,c=e._w,l=r+r,d=o+o,h=a+a,u=r*l,p=r*d,g=r*h,_=o*d,m=o*h,f=a*h,v=c*l,x=c*d,M=c*h,R=i.x,S=i.y,b=i.z;return s[0]=(1-(_+f))*R,s[1]=(p+M)*R,s[2]=(g-x)*R,s[3]=0,s[4]=(p-M)*S,s[5]=(1-(u+f))*S,s[6]=(m+v)*S,s[7]=0,s[8]=(g+x)*b,s[9]=(m-v)*b,s[10]=(1-(u+_))*b,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){const s=this.elements;let r=Qi.set(s[0],s[1],s[2]).length();const o=Qi.set(s[4],s[5],s[6]).length(),a=Qi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],vn.copy(this);const l=1/r,d=1/o,h=1/a;return vn.elements[0]*=l,vn.elements[1]*=l,vn.elements[2]*=l,vn.elements[4]*=d,vn.elements[5]*=d,vn.elements[6]*=d,vn.elements[8]*=h,vn.elements[9]*=h,vn.elements[10]*=h,e.setFromRotationMatrix(vn),i.x=r,i.y=o,i.z=a,this}makePerspective(t,e,i,s,r,o,a=Jn){const c=this.elements,l=2*r/(e-t),d=2*r/(i-s),h=(e+t)/(e-t),u=(i+s)/(i-s);let p,g;if(a===Jn)p=-(o+r)/(o-r),g=-2*o*r/(o-r);else if(a===ta)p=-o/(o-r),g=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=d,c[9]=u,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,s,r,o,a=Jn){const c=this.elements,l=1/(e-t),d=1/(i-s),h=1/(o-r),u=(e+t)*l,p=(i+s)*d;let g,_;if(a===Jn)g=(o+r)*h,_=-2*h;else if(a===ta)g=r*h,_=-1*h;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-u,c[1]=0,c[5]=2*d,c[9]=0,c[13]=-p,c[2]=0,c[6]=0,c[10]=_,c[14]=-g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}}const Qi=new D,vn=new Te,om=new D(0,0,0),cm=new D(1,1,1),ci=new D,_r=new D,sn=new D,Hl=new Te,Gl=new ar;class xa{constructor(t=0,e=0,i=0,s=xa.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){const s=t.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],d=s[9],h=s[2],u=s[6],p=s[10];switch(e){case"XYZ":this._y=Math.asin(He(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-d,p),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-He(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(a,p),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(He(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-h,p),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-He(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(u,p),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(He(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-d,l),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(a,p));break;case"XZY":this._z=Math.asin(-He(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-d,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Hl.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Hl,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Gl.setFromEuler(this),this.setFromQuaternion(Gl,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}xa.DEFAULT_ORDER="XYZ";class _c{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let lm=0;const Vl=new D,ts=new ar,Vn=new Te,xr=new D,Os=new D,dm=new D,um=new ar,Wl=new D(1,0,0),$l=new D(0,1,0),Xl=new D(0,0,1),hm={type:"added"},fm={type:"removed"};class Ue extends Ps{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:lm++}),this.uuid=ei(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Ue.DEFAULT_UP.clone();const t=new D,e=new xa,i=new ar,s=new D(1,1,1);function r(){i.setFromEuler(e,!1)}function o(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Te},normalMatrix:{value:new Zt}}),this.matrix=new Te,this.matrixWorld=new Te,this.matrixAutoUpdate=Ue.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Ue.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new _c,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return ts.setFromAxisAngle(t,e),this.quaternion.multiply(ts),this}rotateOnWorldAxis(t,e){return ts.setFromAxisAngle(t,e),this.quaternion.premultiply(ts),this}rotateX(t){return this.rotateOnAxis(Wl,t)}rotateY(t){return this.rotateOnAxis($l,t)}rotateZ(t){return this.rotateOnAxis(Xl,t)}translateOnAxis(t,e){return Vl.copy(t).applyQuaternion(this.quaternion),this.position.add(Vl.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Wl,t)}translateY(t){return this.translateOnAxis($l,t)}translateZ(t){return this.translateOnAxis(Xl,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Vn.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?xr.copy(t):xr.set(t,e,i);const s=this.parent;this.updateWorldMatrix(!0,!1),Os.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Vn.lookAt(Os,xr,this.up):Vn.lookAt(xr,Os,this.up),this.quaternion.setFromRotationMatrix(Vn),s&&(Vn.extractRotation(s.matrixWorld),ts.setFromRotationMatrix(Vn),this.quaternion.premultiply(ts.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.parent!==null&&t.parent.remove(t),t.parent=this,this.children.push(t),t.dispatchEvent(hm)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(fm)),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Vn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Vn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Vn),this.add(t),t.updateWorldMatrix(!1,!0),this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){const o=this.children[i].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Os,t,dm),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Os,um,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let i=0,s=e.length;i<s;i++){const r=e[i];(r.matrixWorldAutoUpdate===!0||t===!0)&&r.updateMatrixWorld(t)}}updateWorldMatrix(t,e){const i=this.parent;if(t===!0&&i!==null&&i.matrixWorldAutoUpdate===!0&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),e===!0){const s=this.children;for(let r=0,o=s.length;r<o;r++){const a=s[r];a.matrixWorldAutoUpdate===!0&&a.updateWorldMatrix(!1,!0)}}}toJSON(t){const e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxGeometryCount=this._maxGeometryCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const c=a.shapes;if(Array.isArray(c))for(let l=0,d=c.length;l<d;l++){const h=c[l];r(t.shapes,h)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){const c=this.animations[a];s.animations.push(r(t.animations,c))}}if(e){const a=o(t.geometries),c=o(t.materials),l=o(t.textures),d=o(t.images),h=o(t.shapes),u=o(t.skeletons),p=o(t.animations),g=o(t.nodes);a.length>0&&(i.geometries=a),c.length>0&&(i.materials=c),l.length>0&&(i.textures=l),d.length>0&&(i.images=d),h.length>0&&(i.shapes=h),u.length>0&&(i.skeletons=u),p.length>0&&(i.animations=p),g.length>0&&(i.nodes=g)}return i.object=s,i;function o(a){const c=[];for(const l in a){const d=a[l];delete d.metadata,c.push(d)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){const s=t.children[i];this.add(s.clone())}return this}}Ue.DEFAULT_UP=new D(0,1,0);Ue.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ue.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Mn=new D,Wn=new D,Qa=new D,$n=new D,es=new D,ns=new D,ql=new D,to=new D,eo=new D,no=new D;let vr=!1;class fn{constructor(t=new D,e=new D,i=new D){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,s){s.subVectors(i,e),Mn.subVectors(t,e),s.cross(Mn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,i,s,r){Mn.subVectors(s,e),Wn.subVectors(i,e),Qa.subVectors(t,e);const o=Mn.dot(Mn),a=Mn.dot(Wn),c=Mn.dot(Qa),l=Wn.dot(Wn),d=Wn.dot(Qa),h=o*l-a*a;if(h===0)return r.set(0,0,0),null;const u=1/h,p=(l*c-a*d)*u,g=(o*d-a*c)*u;return r.set(1-p-g,g,p)}static containsPoint(t,e,i,s){return this.getBarycoord(t,e,i,s,$n)===null?!1:$n.x>=0&&$n.y>=0&&$n.x+$n.y<=1}static getUV(t,e,i,s,r,o,a,c){return vr===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),vr=!0),this.getInterpolation(t,e,i,s,r,o,a,c)}static getInterpolation(t,e,i,s,r,o,a,c){return this.getBarycoord(t,e,i,s,$n)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,$n.x),c.addScaledVector(o,$n.y),c.addScaledVector(a,$n.z),c)}static isFrontFacing(t,e,i,s){return Mn.subVectors(i,e),Wn.subVectors(t,e),Mn.cross(Wn).dot(s)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,s){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,i,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Mn.subVectors(this.c,this.b),Wn.subVectors(this.a,this.b),Mn.cross(Wn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return fn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return fn.getBarycoord(t,this.a,this.b,this.c,e)}getUV(t,e,i,s,r){return vr===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),vr=!0),fn.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}getInterpolation(t,e,i,s,r){return fn.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}containsPoint(t){return fn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return fn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const i=this.a,s=this.b,r=this.c;let o,a;es.subVectors(s,i),ns.subVectors(r,i),to.subVectors(t,i);const c=es.dot(to),l=ns.dot(to);if(c<=0&&l<=0)return e.copy(i);eo.subVectors(t,s);const d=es.dot(eo),h=ns.dot(eo);if(d>=0&&h<=d)return e.copy(s);const u=c*h-d*l;if(u<=0&&c>=0&&d<=0)return o=c/(c-d),e.copy(i).addScaledVector(es,o);no.subVectors(t,r);const p=es.dot(no),g=ns.dot(no);if(g>=0&&p<=g)return e.copy(r);const _=p*l-c*g;if(_<=0&&l>=0&&g<=0)return a=l/(l-g),e.copy(i).addScaledVector(ns,a);const m=d*g-p*h;if(m<=0&&h-d>=0&&p-g>=0)return ql.subVectors(r,s),a=(h-d)/(h-d+(p-g)),e.copy(s).addScaledVector(ql,a);const f=1/(m+_+u);return o=_*f,a=u*f,e.copy(i).addScaledVector(es,o).addScaledVector(ns,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const Ju={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},li={h:0,s:0,l:0},Mr={h:0,s:0,l:0};function io(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}class wt{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=ye){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,oe.toWorkingColorSpace(this,e),this}setRGB(t,e,i,s=oe.workingColorSpace){return this.r=t,this.g=e,this.b=i,oe.toWorkingColorSpace(this,s),this}setHSL(t,e,i,s=oe.workingColorSpace){if(t=mc(t,1),e=He(e,0,1),i=He(i,0,1),e===0)this.r=this.g=this.b=i;else{const r=i<=.5?i*(1+e):i+e-i*e,o=2*i-r;this.r=io(o,r,t+1/3),this.g=io(o,r,t),this.b=io(o,r,t-1/3)}return oe.toWorkingColorSpace(this,s),this}setStyle(t,e=ye){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=ye){const i=Ju[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=_s(t.r),this.g=_s(t.g),this.b=_s(t.b),this}copyLinearToSRGB(t){return this.r=$a(t.r),this.g=$a(t.g),this.b=$a(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=ye){return oe.fromWorkingColorSpace(Be.copy(this),t),Math.round(He(Be.r*255,0,255))*65536+Math.round(He(Be.g*255,0,255))*256+Math.round(He(Be.b*255,0,255))}getHexString(t=ye){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=oe.workingColorSpace){oe.fromWorkingColorSpace(Be.copy(this),e);const i=Be.r,s=Be.g,r=Be.b,o=Math.max(i,s,r),a=Math.min(i,s,r);let c,l;const d=(a+o)/2;if(a===o)c=0,l=0;else{const h=o-a;switch(l=d<=.5?h/(o+a):h/(2-o-a),o){case i:c=(s-r)/h+(s<r?6:0);break;case s:c=(r-i)/h+2;break;case r:c=(i-s)/h+4;break}c/=6}return t.h=c,t.s=l,t.l=d,t}getRGB(t,e=oe.workingColorSpace){return oe.fromWorkingColorSpace(Be.copy(this),e),t.r=Be.r,t.g=Be.g,t.b=Be.b,t}getStyle(t=ye){oe.fromWorkingColorSpace(Be.copy(this),t);const e=Be.r,i=Be.g,s=Be.b;return t!==ye?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,e,i){return this.getHSL(li),this.setHSL(li.h+t,li.s+e,li.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(li),t.getHSL(Mr);const i=$s(li.h,Mr.h,e),s=$s(li.s,Mr.s,e),r=$s(li.l,Mr.l,e);return this.setHSL(i,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,i=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*s,this.g=r[1]*e+r[4]*i+r[7]*s,this.b=r[2]*e+r[5]*i+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Be=new wt;wt.NAMES=Ju;let pm=0;class Ls extends Ps{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:pm++}),this.uuid=ei(),this.name="",this.type="Material",this.blending=gs,this.side=wi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Co,this.blendDst=Po,this.blendEquation=Oi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new wt(0,0,0),this.blendAlpha=0,this.depthFunc=Kr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ul,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=qi,this.stencilZFail=qi,this.stencilZPass=qi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==gs&&(i.blending=this.blending),this.side!==wi&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==Co&&(i.blendSrc=this.blendSrc),this.blendDst!==Po&&(i.blendDst=this.blendDst),this.blendEquation!==Oi&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Kr&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Ul&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==qi&&(i.stencilFail=this.stencilFail),this.stencilZFail!==qi&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==qi&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){const o=[];for(const a in r){const c=r[a];delete c.metadata,o.push(c)}return o}if(e){const r=s(t.textures),o=s(t.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let i=null;if(e!==null){const s=e.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class Ie extends Ls{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new wt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=Uu,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Ee=new D,yr=new St;class _n{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=No,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=gi,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}get updateRange(){return console.warn("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)yr.fromBufferAttribute(this,e),yr.applyMatrix3(t),this.setXY(e,yr.x,yr.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Ee.fromBufferAttribute(this,e),Ee.applyMatrix3(t),this.setXYZ(e,Ee.x,Ee.y,Ee.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Ee.fromBufferAttribute(this,e),Ee.applyMatrix4(t),this.setXYZ(e,Ee.x,Ee.y,Ee.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Ee.fromBufferAttribute(this,e),Ee.applyNormalMatrix(t),this.setXYZ(e,Ee.x,Ee.y,Ee.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Ee.fromBufferAttribute(this,e),Ee.transformDirection(t),this.setXYZ(e,Ee.x,Ee.y,Ee.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=Dn(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=ae(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Dn(e,this.array)),e}setX(t,e){return this.normalized&&(e=ae(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Dn(e,this.array)),e}setY(t,e){return this.normalized&&(e=ae(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Dn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=ae(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Dn(e,this.array)),e}setW(t,e){return this.normalized&&(e=ae(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=ae(e,this.array),i=ae(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=ae(e,this.array),i=ae(i,this.array),s=ae(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t*=this.itemSize,this.normalized&&(e=ae(e,this.array),i=ae(i,this.array),s=ae(s,this.array),r=ae(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==No&&(t.usage=this.usage),t}}class Qu extends _n{constructor(t,e,i){super(new Uint16Array(t),e,i)}}class th extends _n{constructor(t,e,i){super(new Uint32Array(t),e,i)}}class ce extends _n{constructor(t,e,i){super(new Float32Array(t),e,i)}}let mm=0;const dn=new Te,so=new Ue,is=new D,rn=new Wi,ks=new Wi,Pe=new D;class Ve extends Ps{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:mm++}),this.uuid=ei(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(qu(t)?th:Qu)(t,1):this.index=t,this}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const r=new Zt().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return dn.makeRotationFromQuaternion(t),this.applyMatrix4(dn),this}rotateX(t){return dn.makeRotationX(t),this.applyMatrix4(dn),this}rotateY(t){return dn.makeRotationY(t),this.applyMatrix4(dn),this}rotateZ(t){return dn.makeRotationZ(t),this.applyMatrix4(dn),this}translate(t,e,i){return dn.makeTranslation(t,e,i),this.applyMatrix4(dn),this}scale(t,e,i){return dn.makeScale(t,e,i),this.applyMatrix4(dn),this}lookAt(t){return so.lookAt(t),so.updateMatrix(),this.applyMatrix4(so.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(is).negate(),this.translate(is.x,is.y,is.z),this}setFromPoints(t){const e=[];for(let i=0,s=t.length;i<s;i++){const r=t[i];e.push(r.x,r.y,r.z||0)}return this.setAttribute("position",new ce(e,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Wi);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){const r=e[i];rn.setFromBufferAttribute(r),this.morphTargetsRelative?(Pe.addVectors(this.boundingBox.min,rn.min),this.boundingBox.expandByPoint(Pe),Pe.addVectors(this.boundingBox.max,rn.max),this.boundingBox.expandByPoint(Pe)):(this.boundingBox.expandByPoint(rn.min),this.boundingBox.expandByPoint(rn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new gc);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingSphere.set(new D,1/0);return}if(t){const i=this.boundingSphere.center;if(rn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){const a=e[r];ks.setFromBufferAttribute(a),this.morphTargetsRelative?(Pe.addVectors(rn.min,ks.min),rn.expandByPoint(Pe),Pe.addVectors(rn.max,ks.max),rn.expandByPoint(Pe)):(rn.expandByPoint(ks.min),rn.expandByPoint(ks.max))}rn.getCenter(i);let s=0;for(let r=0,o=t.count;r<o;r++)Pe.fromBufferAttribute(t,r),s=Math.max(s,i.distanceToSquared(Pe));if(e)for(let r=0,o=e.length;r<o;r++){const a=e[r],c=this.morphTargetsRelative;for(let l=0,d=a.count;l<d;l++)Pe.fromBufferAttribute(a,l),c&&(is.fromBufferAttribute(t,l),Pe.add(is)),s=Math.max(s,i.distanceToSquared(Pe))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=t.array,s=e.position.array,r=e.normal.array,o=e.uv.array,a=s.length/3;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new _n(new Float32Array(4*a),4));const c=this.getAttribute("tangent").array,l=[],d=[];for(let T=0;T<a;T++)l[T]=new D,d[T]=new D;const h=new D,u=new D,p=new D,g=new St,_=new St,m=new St,f=new D,v=new D;function x(T,O,V){h.fromArray(s,T*3),u.fromArray(s,O*3),p.fromArray(s,V*3),g.fromArray(o,T*2),_.fromArray(o,O*2),m.fromArray(o,V*2),u.sub(h),p.sub(h),_.sub(g),m.sub(g);const nt=1/(_.x*m.y-m.x*_.y);isFinite(nt)&&(f.copy(u).multiplyScalar(m.y).addScaledVector(p,-_.y).multiplyScalar(nt),v.copy(p).multiplyScalar(_.x).addScaledVector(u,-m.x).multiplyScalar(nt),l[T].add(f),l[O].add(f),l[V].add(f),d[T].add(v),d[O].add(v),d[V].add(v))}let M=this.groups;M.length===0&&(M=[{start:0,count:i.length}]);for(let T=0,O=M.length;T<O;++T){const V=M[T],nt=V.start,I=V.count;for(let k=nt,$=nt+I;k<$;k+=3)x(i[k+0],i[k+1],i[k+2])}const R=new D,S=new D,b=new D,P=new D;function y(T){b.fromArray(r,T*3),P.copy(b);const O=l[T];R.copy(O),R.sub(b.multiplyScalar(b.dot(O))).normalize(),S.crossVectors(P,O);const nt=S.dot(d[T])<0?-1:1;c[T*4]=R.x,c[T*4+1]=R.y,c[T*4+2]=R.z,c[T*4+3]=nt}for(let T=0,O=M.length;T<O;++T){const V=M[T],nt=V.start,I=V.count;for(let k=nt,$=nt+I;k<$;k+=3)y(i[k+0]),y(i[k+1]),y(i[k+2])}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new _n(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let u=0,p=i.count;u<p;u++)i.setXYZ(u,0,0,0);const s=new D,r=new D,o=new D,a=new D,c=new D,l=new D,d=new D,h=new D;if(t)for(let u=0,p=t.count;u<p;u+=3){const g=t.getX(u+0),_=t.getX(u+1),m=t.getX(u+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,_),o.fromBufferAttribute(e,m),d.subVectors(o,r),h.subVectors(s,r),d.cross(h),a.fromBufferAttribute(i,g),c.fromBufferAttribute(i,_),l.fromBufferAttribute(i,m),a.add(d),c.add(d),l.add(d),i.setXYZ(g,a.x,a.y,a.z),i.setXYZ(_,c.x,c.y,c.z),i.setXYZ(m,l.x,l.y,l.z)}else for(let u=0,p=e.count;u<p;u+=3)s.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),o.fromBufferAttribute(e,u+2),d.subVectors(o,r),h.subVectors(s,r),d.cross(h),i.setXYZ(u+0,d.x,d.y,d.z),i.setXYZ(u+1,d.x,d.y,d.z),i.setXYZ(u+2,d.x,d.y,d.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Pe.fromBufferAttribute(t,e),Pe.normalize(),t.setXYZ(e,Pe.x,Pe.y,Pe.z)}toNonIndexed(){function t(a,c){const l=a.array,d=a.itemSize,h=a.normalized,u=new l.constructor(c.length*d);let p=0,g=0;for(let _=0,m=c.length;_<m;_++){a.isInterleavedBufferAttribute?p=c[_]*a.data.stride+a.offset:p=c[_]*d;for(let f=0;f<d;f++)u[g++]=l[p++]}return new _n(u,d,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new Ve,i=this.index.array,s=this.attributes;for(const a in s){const c=s[a],l=t(c,i);e.setAttribute(a,l)}const r=this.morphAttributes;for(const a in r){const c=[],l=r[a];for(let d=0,h=l.length;d<h;d++){const u=l[d],p=t(u,i);c.push(p)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,c=o.length;a<c;a++){const l=o[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const i=this.attributes;for(const c in i){const l=i[c];t.data.attributes[c]=l.toJSON(t.data)}const s={};let r=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],d=[];for(let h=0,u=l.length;h<u;h++){const p=l[h];d.push(p.toJSON(t.data))}d.length>0&&(s[c]=d,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const i=t.index;i!==null&&this.setIndex(i.clone(e));const s=t.attributes;for(const l in s){const d=s[l];this.setAttribute(l,d.clone(e))}const r=t.morphAttributes;for(const l in r){const d=[],h=r[l];for(let u=0,p=h.length;u<p;u++)d.push(h[u].clone(e));this.morphAttributes[l]=d}this.morphTargetsRelative=t.morphTargetsRelative;const o=t.groups;for(let l=0,d=o.length;l<d;l++){const h=o[l];this.addGroup(h.start,h.count,h.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Yl=new Te,Ii=new Zu,Sr=new gc,jl=new D,ss=new D,rs=new D,as=new D,ro=new D,Er=new D,wr=new St,Tr=new St,br=new St,Kl=new D,Zl=new D,Jl=new D,Ar=new D,Rr=new D;class Gt extends Ue{constructor(t=new Ve,e=new Ie){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){const i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,o=i.morphTargetsRelative;e.fromBufferAttribute(s,t);const a=this.morphTargetInfluences;if(r&&a){Er.set(0,0,0);for(let c=0,l=r.length;c<l;c++){const d=a[c],h=r[c];d!==0&&(ro.fromBufferAttribute(h,t),o?Er.addScaledVector(ro,d):Er.addScaledVector(ro.sub(e),d))}e.add(Er)}return e}raycast(t,e){const i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Sr.copy(i.boundingSphere),Sr.applyMatrix4(r),Ii.copy(t.ray).recast(t.near),!(Sr.containsPoint(Ii.origin)===!1&&(Ii.intersectSphere(Sr,jl)===null||Ii.origin.distanceToSquared(jl)>(t.far-t.near)**2))&&(Yl.copy(r).invert(),Ii.copy(t.ray).applyMatrix4(Yl),!(i.boundingBox!==null&&Ii.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,Ii)))}_computeIntersections(t,e,i){let s;const r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,d=r.attributes.uv1,h=r.attributes.normal,u=r.groups,p=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,_=u.length;g<_;g++){const m=u[g],f=o[m.materialIndex],v=Math.max(m.start,p.start),x=Math.min(a.count,Math.min(m.start+m.count,p.start+p.count));for(let M=v,R=x;M<R;M+=3){const S=a.getX(M),b=a.getX(M+1),P=a.getX(M+2);s=Cr(this,f,t,i,l,d,h,S,b,P),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const g=Math.max(0,p.start),_=Math.min(a.count,p.start+p.count);for(let m=g,f=_;m<f;m+=3){const v=a.getX(m),x=a.getX(m+1),M=a.getX(m+2);s=Cr(this,o,t,i,l,d,h,v,x,M),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let g=0,_=u.length;g<_;g++){const m=u[g],f=o[m.materialIndex],v=Math.max(m.start,p.start),x=Math.min(c.count,Math.min(m.start+m.count,p.start+p.count));for(let M=v,R=x;M<R;M+=3){const S=M,b=M+1,P=M+2;s=Cr(this,f,t,i,l,d,h,S,b,P),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const g=Math.max(0,p.start),_=Math.min(c.count,p.start+p.count);for(let m=g,f=_;m<f;m+=3){const v=m,x=m+1,M=m+2;s=Cr(this,o,t,i,l,d,h,v,x,M),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}}function gm(n,t,e,i,s,r,o,a){let c;if(t.side===tn?c=i.intersectTriangle(o,r,s,!0,a):c=i.intersectTriangle(s,r,o,t.side===wi,a),c===null)return null;Rr.copy(a),Rr.applyMatrix4(n.matrixWorld);const l=e.ray.origin.distanceTo(Rr);return l<e.near||l>e.far?null:{distance:l,point:Rr.clone(),object:n}}function Cr(n,t,e,i,s,r,o,a,c,l){n.getVertexPosition(a,ss),n.getVertexPosition(c,rs),n.getVertexPosition(l,as);const d=gm(n,t,e,i,ss,rs,as,Ar);if(d){s&&(wr.fromBufferAttribute(s,a),Tr.fromBufferAttribute(s,c),br.fromBufferAttribute(s,l),d.uv=fn.getInterpolation(Ar,ss,rs,as,wr,Tr,br,new St)),r&&(wr.fromBufferAttribute(r,a),Tr.fromBufferAttribute(r,c),br.fromBufferAttribute(r,l),d.uv1=fn.getInterpolation(Ar,ss,rs,as,wr,Tr,br,new St),d.uv2=d.uv1),o&&(Kl.fromBufferAttribute(o,a),Zl.fromBufferAttribute(o,c),Jl.fromBufferAttribute(o,l),d.normal=fn.getInterpolation(Ar,ss,rs,as,Kl,Zl,Jl,new D),d.normal.dot(i.direction)>0&&d.normal.multiplyScalar(-1));const h={a,b:c,c:l,normal:new D,materialIndex:0};fn.getNormal(ss,rs,as,h.normal),d.face=h}return d}class _e extends Ve{constructor(t=1,e=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};const a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);const c=[],l=[],d=[],h=[];let u=0,p=0;g("z","y","x",-1,-1,i,e,t,o,r,0),g("z","y","x",1,-1,i,e,-t,o,r,1),g("x","z","y",1,1,t,i,e,s,o,2),g("x","z","y",1,-1,t,i,-e,s,o,3),g("x","y","z",1,-1,t,e,i,s,r,4),g("x","y","z",-1,-1,t,e,-i,s,r,5),this.setIndex(c),this.setAttribute("position",new ce(l,3)),this.setAttribute("normal",new ce(d,3)),this.setAttribute("uv",new ce(h,2));function g(_,m,f,v,x,M,R,S,b,P,y){const T=M/b,O=R/P,V=M/2,nt=R/2,I=S/2,k=b+1,$=P+1;let Y=0,q=0;const X=new D;for(let J=0;J<$;J++){const et=J*O-nt;for(let ht=0;ht<k;ht++){const W=ht*T-V;X[_]=W*v,X[m]=et*x,X[f]=I,l.push(X.x,X.y,X.z),X[_]=0,X[m]=0,X[f]=S>0?1:-1,d.push(X.x,X.y,X.z),h.push(ht/b),h.push(1-J/P),Y+=1}}for(let J=0;J<P;J++)for(let et=0;et<b;et++){const ht=u+et+k*J,W=u+et+k*(J+1),j=u+(et+1)+k*(J+1),dt=u+(et+1)+k*J;c.push(ht,W,dt),c.push(W,j,dt),q+=6}a.addGroup(p,q,y),p+=q,u+=Y}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new _e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function Ts(n){const t={};for(const e in n){t[e]={};for(const i in n[e]){const s=n[e][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone():Array.isArray(s)?t[e][i]=s.slice():t[e][i]=s}}return t}function Ye(n){const t={};for(let e=0;e<n.length;e++){const i=Ts(n[e]);for(const s in i)t[s]=i[s]}return t}function _m(n){const t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function eh(n){return n.getRenderTarget()===null?n.outputColorSpace:oe.workingColorSpace}const xm={clone:Ts,merge:Ye};var vm=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Mm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Vi extends Ls{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=vm,this.fragmentShader=Mm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1,clipCullDistance:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Ts(t.uniforms),this.uniformsGroups=_m(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const i={};for(const s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}}class nh extends Ue{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Te,this.projectionMatrix=new Te,this.projectionMatrixInverse=new Te,this.coordinateSystem=Jn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}class pn extends nh{constructor(t=50,e=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=Qs*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Ws*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Qs*2*Math.atan(Math.tan(Ws*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(t,e,i,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Ws*.5*this.fov)/this.zoom,i=2*e,s=this.aspect*i,r=-.5*s;const o=this.view;if(this.view!==null&&this.view.enabled){const c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,e-=o.offsetY*i/l,s*=o.width/c,i*=o.height/l}const a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-i,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const os=-90,cs=1;class ym extends Ue{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new pn(os,cs,t,e);s.layers=this.layers,this.add(s);const r=new pn(os,cs,t,e);r.layers=this.layers,this.add(r);const o=new pn(os,cs,t,e);o.layers=this.layers,this.add(o);const a=new pn(os,cs,t,e);a.layers=this.layers,this.add(a);const c=new pn(os,cs,t,e);c.layers=this.layers,this.add(c);const l=new pn(os,cs,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[i,s,r,o,a,c]=e;for(const l of e)this.remove(l);if(t===Jn)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===ta)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,o,a,c,l,d]=this.children,h=t.getRenderTarget(),u=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const _=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,s),t.render(e,r),t.setRenderTarget(i,1,s),t.render(e,o),t.setRenderTarget(i,2,s),t.render(e,a),t.setRenderTarget(i,3,s),t.render(e,c),t.setRenderTarget(i,4,s),t.render(e,l),i.texture.generateMipmaps=_,t.setRenderTarget(i,5,s),t.render(e,d),t.setRenderTarget(h,u,p),t.xr.enabled=g,i.texture.needsPMREMUpdate=!0}}class ih extends en{constructor(t,e,i,s,r,o,a,c,l,d){t=t!==void 0?t:[],e=e!==void 0?e:Ss,super(t,e,i,s,r,o,a,c,l,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Sm extends Gi{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const i={width:t,height:t,depth:1},s=[i,i,i,i,i,i];e.encoding!==void 0&&(Xs("THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace."),e.colorSpace=e.encoding===Hi?ye:mn),this.texture=new ih(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:hn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new _e(5,5,5),r=new Vi({name:"CubemapFromEquirect",uniforms:Ts(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:tn,blending:xi});r.uniforms.tEquirect.value=e;const o=new Gt(s,r),a=e.minFilter;return e.minFilter===Zs&&(e.minFilter=hn),new ym(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,i,s){const r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,i,s);t.setRenderTarget(r)}}const ao=new D,Em=new D,wm=new Zt;class ui{constructor(t=new D(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,s){return this.normal.set(t,e,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){const s=ao.subVectors(i,e).cross(Em.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const i=t.delta(ao),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(i,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const i=e||wm.getNormalMatrix(t),s=this.coplanarPoint(ao).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Di=new gc,Pr=new D;class xc{constructor(t=new ui,e=new ui,i=new ui,s=new ui,r=new ui,o=new ui){this.planes=[t,e,i,s,r,o]}set(t,e,i,s,r,o){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(i),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){const e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Jn){const i=this.planes,s=t.elements,r=s[0],o=s[1],a=s[2],c=s[3],l=s[4],d=s[5],h=s[6],u=s[7],p=s[8],g=s[9],_=s[10],m=s[11],f=s[12],v=s[13],x=s[14],M=s[15];if(i[0].setComponents(c-r,u-l,m-p,M-f).normalize(),i[1].setComponents(c+r,u+l,m+p,M+f).normalize(),i[2].setComponents(c+o,u+d,m+g,M+v).normalize(),i[3].setComponents(c-o,u-d,m-g,M-v).normalize(),i[4].setComponents(c-a,u-h,m-_,M-x).normalize(),e===Jn)i[5].setComponents(c+a,u+h,m+_,M+x).normalize();else if(e===ta)i[5].setComponents(a,h,_,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Di.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Di.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Di)}intersectsSprite(t){return Di.center.set(0,0,0),Di.radius=.7071067811865476,Di.applyMatrix4(t.matrixWorld),this.intersectsSphere(Di)}intersectsSphere(t){const e=this.planes,i=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let i=0;i<6;i++){const s=e[i];if(Pr.x=s.normal.x>0?t.max.x:t.min.x,Pr.y=s.normal.y>0?t.max.y:t.min.y,Pr.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Pr)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function sh(){let n=null,t=!1,e=null,i=null;function s(r,o){e(r,o),i=n.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(i=n.requestAnimationFrame(s),t=!0)},stop:function(){n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){n=r}}}function Tm(n,t){const e=t.isWebGL2,i=new WeakMap;function s(l,d){const h=l.array,u=l.usage,p=h.byteLength,g=n.createBuffer();n.bindBuffer(d,g),n.bufferData(d,h,u),l.onUploadCallback();let _;if(h instanceof Float32Array)_=n.FLOAT;else if(h instanceof Uint16Array)if(l.isFloat16BufferAttribute)if(e)_=n.HALF_FLOAT;else throw new Error("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.");else _=n.UNSIGNED_SHORT;else if(h instanceof Int16Array)_=n.SHORT;else if(h instanceof Uint32Array)_=n.UNSIGNED_INT;else if(h instanceof Int32Array)_=n.INT;else if(h instanceof Int8Array)_=n.BYTE;else if(h instanceof Uint8Array)_=n.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)_=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:g,type:_,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:p}}function r(l,d,h){const u=d.array,p=d._updateRange,g=d.updateRanges;if(n.bindBuffer(h,l),p.count===-1&&g.length===0&&n.bufferSubData(h,0,u),g.length!==0){for(let _=0,m=g.length;_<m;_++){const f=g[_];e?n.bufferSubData(h,f.start*u.BYTES_PER_ELEMENT,u,f.start,f.count):n.bufferSubData(h,f.start*u.BYTES_PER_ELEMENT,u.subarray(f.start,f.start+f.count))}d.clearUpdateRanges()}p.count!==-1&&(e?n.bufferSubData(h,p.offset*u.BYTES_PER_ELEMENT,u,p.offset,p.count):n.bufferSubData(h,p.offset*u.BYTES_PER_ELEMENT,u.subarray(p.offset,p.offset+p.count)),p.count=-1),d.onUploadCallback()}function o(l){return l.isInterleavedBufferAttribute&&(l=l.data),i.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);const d=i.get(l);d&&(n.deleteBuffer(d.buffer),i.delete(l))}function c(l,d){if(l.isGLBufferAttribute){const u=i.get(l);(!u||u.version<l.version)&&i.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}l.isInterleavedBufferAttribute&&(l=l.data);const h=i.get(l);if(h===void 0)i.set(l,s(l,d));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");r(h.buffer,l,d),h.version=l.version}}return{get:o,remove:a,update:c}}class On extends Ve{constructor(t=1,e=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:s};const r=t/2,o=e/2,a=Math.floor(i),c=Math.floor(s),l=a+1,d=c+1,h=t/a,u=e/c,p=[],g=[],_=[],m=[];for(let f=0;f<d;f++){const v=f*u-o;for(let x=0;x<l;x++){const M=x*h-r;g.push(M,-v,0),_.push(0,0,1),m.push(x/a),m.push(1-f/c)}}for(let f=0;f<c;f++)for(let v=0;v<a;v++){const x=v+l*f,M=v+l*(f+1),R=v+1+l*(f+1),S=v+1+l*f;p.push(x,M,S),p.push(M,R,S)}this.setIndex(p),this.setAttribute("position",new ce(g,3)),this.setAttribute("normal",new ce(_,3)),this.setAttribute("uv",new ce(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new On(t.width,t.height,t.widthSegments,t.heightSegments)}}var bm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Am=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Rm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Cm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Pm=`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,Lm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Im=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Dm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Um=`#ifdef USE_BATCHING
	attribute float batchId;
	uniform highp sampler2D batchingTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Nm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,Om=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,km=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Fm=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,zm=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Bm=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Hm=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#pragma unroll_loop_start
	for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
		plane = clippingPlanes[ i ];
		if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
	}
	#pragma unroll_loop_end
	#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
		bool clipped = true;
		#pragma unroll_loop_start
		for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
		}
		#pragma unroll_loop_end
		if ( clipped ) discard;
	#endif
#endif`,Gm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Vm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Wm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,$m=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Xm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,qm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,Ym=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,jm=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
float luminance( const in vec3 rgb ) {
	const vec3 weights = vec3( 0.2126729, 0.7151522, 0.0721750 );
	return dot( weights, rgb );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Km=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Zm=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Jm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Qm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,t0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,e0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,n0="gl_FragColor = linearToOutputTexel( gl_FragColor );",i0=`
const mat3 LINEAR_SRGB_TO_LINEAR_DISPLAY_P3 = mat3(
	vec3( 0.8224621, 0.177538, 0.0 ),
	vec3( 0.0331941, 0.9668058, 0.0 ),
	vec3( 0.0170827, 0.0723974, 0.9105199 )
);
const mat3 LINEAR_DISPLAY_P3_TO_LINEAR_SRGB = mat3(
	vec3( 1.2249401, - 0.2249404, 0.0 ),
	vec3( - 0.0420569, 1.0420571, 0.0 ),
	vec3( - 0.0196376, - 0.0786361, 1.0982735 )
);
vec4 LinearSRGBToLinearDisplayP3( in vec4 value ) {
	return vec4( value.rgb * LINEAR_SRGB_TO_LINEAR_DISPLAY_P3, value.a );
}
vec4 LinearDisplayP3ToLinearSRGB( in vec4 value ) {
	return vec4( value.rgb * LINEAR_DISPLAY_P3_TO_LINEAR_SRGB, value.a );
}
vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}
vec4 LinearToLinear( in vec4 value ) {
	return value;
}
vec4 LinearTosRGB( in vec4 value ) {
	return sRGBTransferOETF( value );
}`,s0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,r0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,a0=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,o0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,c0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,l0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,d0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,u0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,h0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,f0=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,p0=`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,m0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,g0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,_0=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,x0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	#if defined ( LEGACY_LIGHTS )
		if ( cutoffDistance > 0.0 && decayExponent > 0.0 ) {
			return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );
		}
		return 1.0;
	#else
		float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
		if ( cutoffDistance > 0.0 ) {
			distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
		}
		return distanceFalloff;
	#endif
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,v0=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,M0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,y0=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,S0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,E0=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,w0=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,T0=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,b0=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,A0=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,R0=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,C0=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,P0=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,L0=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,I0=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,D0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,U0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,N0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,O0=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,k0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,F0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,z0=`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,B0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		objectNormal += morphNormal0 * morphTargetInfluences[ 0 ];
		objectNormal += morphNormal1 * morphTargetInfluences[ 1 ];
		objectNormal += morphNormal2 * morphTargetInfluences[ 2 ];
		objectNormal += morphNormal3 * morphTargetInfluences[ 3 ];
	#endif
#endif`,H0=`#ifdef USE_MORPHTARGETS
	uniform float morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
		uniform sampler2DArray morphTargetsTexture;
		uniform ivec2 morphTargetsTextureSize;
		vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
			int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
			int y = texelIndex / morphTargetsTextureSize.x;
			int x = texelIndex - y * morphTargetsTextureSize.x;
			ivec3 morphUV = ivec3( x, y, morphTargetIndex );
			return texelFetch( morphTargetsTexture, morphUV, 0 );
		}
	#else
		#ifndef USE_MORPHNORMALS
			uniform float morphTargetInfluences[ 8 ];
		#else
			uniform float morphTargetInfluences[ 4 ];
		#endif
	#endif
#endif`,G0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		transformed += morphTarget0 * morphTargetInfluences[ 0 ];
		transformed += morphTarget1 * morphTargetInfluences[ 1 ];
		transformed += morphTarget2 * morphTargetInfluences[ 2 ];
		transformed += morphTarget3 * morphTargetInfluences[ 3 ];
		#ifndef USE_MORPHNORMALS
			transformed += morphTarget4 * morphTargetInfluences[ 4 ];
			transformed += morphTarget5 * morphTargetInfluences[ 5 ];
			transformed += morphTarget6 * morphTargetInfluences[ 6 ];
			transformed += morphTarget7 * morphTargetInfluences[ 7 ];
		#endif
	#endif
#endif`,V0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,W0=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,$0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,X0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,q0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Y0=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,j0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,K0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Z0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,J0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Q0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,tg=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;
const vec3 PackFactors = vec3( 256. * 256. * 256., 256. * 256., 256. );
const vec4 UnpackFactors = UnpackDownscale / vec4( PackFactors, 1. );
const float ShiftRight8 = 1. / 256.;
vec4 packDepthToRGBA( const in float v ) {
	vec4 r = vec4( fract( v * PackFactors ), v );
	r.yzw -= r.xyz * ShiftRight8;	return r * PackUpscale;
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors );
}
vec2 packDepthToRG( in highp float v ) {
	return packDepthToRGBA( v ).yx;
}
float unpackRGToDepth( const in highp vec2 v ) {
	return unpackRGBAToDepth( vec4( v.xy, 0.0, 0.0 ) );
}
vec4 pack2HalfToRGBA( vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,eg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,ng=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,ig=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,sg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,rg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,ag=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,og=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return shadow;
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
		vec3 lightToPosition = shadowCoord.xyz;
		float dp = ( length( lightToPosition ) - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );		dp += shadowBias;
		vec3 bd3D = normalize( lightToPosition );
		#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
			vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
			return (
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
			) * ( 1.0 / 9.0 );
		#else
			return texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
		#endif
	}
#endif`,cg=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,lg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,dg=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,ug=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,hg=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,fg=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,pg=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,mg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,gg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,_g=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,xg=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 OptimizedCineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color *= toneMappingExposure;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	return color;
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,vg=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Mg=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
		vec3 refractedRayExit = position + transmissionRay;
		vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
		vec2 refractionCoords = ndcPos.xy / ndcPos.w;
		refractionCoords += 1.0;
		refractionCoords /= 2.0;
		vec4 transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
		vec3 transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,yg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Sg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Eg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,wg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Tg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,bg=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ag=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Rg=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Cg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Pg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Lg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Ig=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#endif
}`,Dg=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Ug=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Ng=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Og=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,kg=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Fg=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,zg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Bg=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Hg=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Gg=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Vg=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Wg=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,$g=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Xg=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), opacity );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,qg=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Yg=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,jg=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Kg=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Zg=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Jg=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Qg=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,t_=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,e_=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,n_=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,i_=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
	vec2 scale;
	scale.x = length( vec3( modelMatrix[ 0 ].x, modelMatrix[ 0 ].y, modelMatrix[ 0 ].z ) );
	scale.y = length( vec3( modelMatrix[ 1 ].x, modelMatrix[ 1 ].y, modelMatrix[ 1 ].z ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,s_=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,$t={alphahash_fragment:bm,alphahash_pars_fragment:Am,alphamap_fragment:Rm,alphamap_pars_fragment:Cm,alphatest_fragment:Pm,alphatest_pars_fragment:Lm,aomap_fragment:Im,aomap_pars_fragment:Dm,batching_pars_vertex:Um,batching_vertex:Nm,begin_vertex:Om,beginnormal_vertex:km,bsdfs:Fm,iridescence_fragment:zm,bumpmap_pars_fragment:Bm,clipping_planes_fragment:Hm,clipping_planes_pars_fragment:Gm,clipping_planes_pars_vertex:Vm,clipping_planes_vertex:Wm,color_fragment:$m,color_pars_fragment:Xm,color_pars_vertex:qm,color_vertex:Ym,common:jm,cube_uv_reflection_fragment:Km,defaultnormal_vertex:Zm,displacementmap_pars_vertex:Jm,displacementmap_vertex:Qm,emissivemap_fragment:t0,emissivemap_pars_fragment:e0,colorspace_fragment:n0,colorspace_pars_fragment:i0,envmap_fragment:s0,envmap_common_pars_fragment:r0,envmap_pars_fragment:a0,envmap_pars_vertex:o0,envmap_physical_pars_fragment:v0,envmap_vertex:c0,fog_vertex:l0,fog_pars_vertex:d0,fog_fragment:u0,fog_pars_fragment:h0,gradientmap_pars_fragment:f0,lightmap_fragment:p0,lightmap_pars_fragment:m0,lights_lambert_fragment:g0,lights_lambert_pars_fragment:_0,lights_pars_begin:x0,lights_toon_fragment:M0,lights_toon_pars_fragment:y0,lights_phong_fragment:S0,lights_phong_pars_fragment:E0,lights_physical_fragment:w0,lights_physical_pars_fragment:T0,lights_fragment_begin:b0,lights_fragment_maps:A0,lights_fragment_end:R0,logdepthbuf_fragment:C0,logdepthbuf_pars_fragment:P0,logdepthbuf_pars_vertex:L0,logdepthbuf_vertex:I0,map_fragment:D0,map_pars_fragment:U0,map_particle_fragment:N0,map_particle_pars_fragment:O0,metalnessmap_fragment:k0,metalnessmap_pars_fragment:F0,morphcolor_vertex:z0,morphnormal_vertex:B0,morphtarget_pars_vertex:H0,morphtarget_vertex:G0,normal_fragment_begin:V0,normal_fragment_maps:W0,normal_pars_fragment:$0,normal_pars_vertex:X0,normal_vertex:q0,normalmap_pars_fragment:Y0,clearcoat_normal_fragment_begin:j0,clearcoat_normal_fragment_maps:K0,clearcoat_pars_fragment:Z0,iridescence_pars_fragment:J0,opaque_fragment:Q0,packing:tg,premultiplied_alpha_fragment:eg,project_vertex:ng,dithering_fragment:ig,dithering_pars_fragment:sg,roughnessmap_fragment:rg,roughnessmap_pars_fragment:ag,shadowmap_pars_fragment:og,shadowmap_pars_vertex:cg,shadowmap_vertex:lg,shadowmask_pars_fragment:dg,skinbase_vertex:ug,skinning_pars_vertex:hg,skinning_vertex:fg,skinnormal_vertex:pg,specularmap_fragment:mg,specularmap_pars_fragment:gg,tonemapping_fragment:_g,tonemapping_pars_fragment:xg,transmission_fragment:vg,transmission_pars_fragment:Mg,uv_pars_fragment:yg,uv_pars_vertex:Sg,uv_vertex:Eg,worldpos_vertex:wg,background_vert:Tg,background_frag:bg,backgroundCube_vert:Ag,backgroundCube_frag:Rg,cube_vert:Cg,cube_frag:Pg,depth_vert:Lg,depth_frag:Ig,distanceRGBA_vert:Dg,distanceRGBA_frag:Ug,equirect_vert:Ng,equirect_frag:Og,linedashed_vert:kg,linedashed_frag:Fg,meshbasic_vert:zg,meshbasic_frag:Bg,meshlambert_vert:Hg,meshlambert_frag:Gg,meshmatcap_vert:Vg,meshmatcap_frag:Wg,meshnormal_vert:$g,meshnormal_frag:Xg,meshphong_vert:qg,meshphong_frag:Yg,meshphysical_vert:jg,meshphysical_frag:Kg,meshtoon_vert:Zg,meshtoon_frag:Jg,points_vert:Qg,points_frag:t_,shadow_vert:e_,shadow_frag:n_,sprite_vert:i_,sprite_frag:s_},st={common:{diffuse:{value:new wt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Zt},alphaMap:{value:null},alphaMapTransform:{value:new Zt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Zt}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Zt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Zt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Zt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Zt},normalScale:{value:new St(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Zt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Zt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Zt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Zt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new wt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new wt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Zt},alphaTest:{value:0},uvTransform:{value:new Zt}},sprite:{diffuse:{value:new wt(16777215)},opacity:{value:1},center:{value:new St(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Zt},alphaMap:{value:null},alphaMapTransform:{value:new Zt},alphaTest:{value:0}}},In={basic:{uniforms:Ye([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.fog]),vertexShader:$t.meshbasic_vert,fragmentShader:$t.meshbasic_frag},lambert:{uniforms:Ye([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.fog,st.lights,{emissive:{value:new wt(0)}}]),vertexShader:$t.meshlambert_vert,fragmentShader:$t.meshlambert_frag},phong:{uniforms:Ye([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.fog,st.lights,{emissive:{value:new wt(0)},specular:{value:new wt(1118481)},shininess:{value:30}}]),vertexShader:$t.meshphong_vert,fragmentShader:$t.meshphong_frag},standard:{uniforms:Ye([st.common,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.roughnessmap,st.metalnessmap,st.fog,st.lights,{emissive:{value:new wt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:$t.meshphysical_vert,fragmentShader:$t.meshphysical_frag},toon:{uniforms:Ye([st.common,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.gradientmap,st.fog,st.lights,{emissive:{value:new wt(0)}}]),vertexShader:$t.meshtoon_vert,fragmentShader:$t.meshtoon_frag},matcap:{uniforms:Ye([st.common,st.bumpmap,st.normalmap,st.displacementmap,st.fog,{matcap:{value:null}}]),vertexShader:$t.meshmatcap_vert,fragmentShader:$t.meshmatcap_frag},points:{uniforms:Ye([st.points,st.fog]),vertexShader:$t.points_vert,fragmentShader:$t.points_frag},dashed:{uniforms:Ye([st.common,st.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:$t.linedashed_vert,fragmentShader:$t.linedashed_frag},depth:{uniforms:Ye([st.common,st.displacementmap]),vertexShader:$t.depth_vert,fragmentShader:$t.depth_frag},normal:{uniforms:Ye([st.common,st.bumpmap,st.normalmap,st.displacementmap,{opacity:{value:1}}]),vertexShader:$t.meshnormal_vert,fragmentShader:$t.meshnormal_frag},sprite:{uniforms:Ye([st.sprite,st.fog]),vertexShader:$t.sprite_vert,fragmentShader:$t.sprite_frag},background:{uniforms:{uvTransform:{value:new Zt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:$t.background_vert,fragmentShader:$t.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:$t.backgroundCube_vert,fragmentShader:$t.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:$t.cube_vert,fragmentShader:$t.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:$t.equirect_vert,fragmentShader:$t.equirect_frag},distanceRGBA:{uniforms:Ye([st.common,st.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:$t.distanceRGBA_vert,fragmentShader:$t.distanceRGBA_frag},shadow:{uniforms:Ye([st.lights,st.fog,{color:{value:new wt(0)},opacity:{value:1}}]),vertexShader:$t.shadow_vert,fragmentShader:$t.shadow_frag}};In.physical={uniforms:Ye([In.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Zt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Zt},clearcoatNormalScale:{value:new St(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Zt},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Zt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Zt},sheen:{value:0},sheenColor:{value:new wt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Zt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Zt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Zt},transmissionSamplerSize:{value:new St},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Zt},attenuationDistance:{value:0},attenuationColor:{value:new wt(0)},specularColor:{value:new wt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Zt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Zt},anisotropyVector:{value:new St},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Zt}}]),vertexShader:$t.meshphysical_vert,fragmentShader:$t.meshphysical_frag};const Lr={r:0,b:0,g:0};function r_(n,t,e,i,s,r,o){const a=new wt(0);let c=r===!0?0:1,l,d,h=null,u=0,p=null;function g(m,f){let v=!1,x=f.isScene===!0?f.background:null;x&&x.isTexture&&(x=(f.backgroundBlurriness>0?e:t).get(x)),x===null?_(a,c):x&&x.isColor&&(_(x,1),v=!0);const M=n.xr.getEnvironmentBlendMode();M==="additive"?i.buffers.color.setClear(0,0,0,1,o):M==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,o),(n.autoClear||v)&&n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil),x&&(x.isCubeTexture||x.mapping===ga)?(d===void 0&&(d=new Gt(new _e(1,1,1),new Vi({name:"BackgroundCubeMaterial",uniforms:Ts(In.backgroundCube.uniforms),vertexShader:In.backgroundCube.vertexShader,fragmentShader:In.backgroundCube.fragmentShader,side:tn,depthTest:!1,depthWrite:!1,fog:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(R,S,b){this.matrixWorld.copyPosition(b.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(d)),d.material.uniforms.envMap.value=x,d.material.uniforms.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=f.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=f.backgroundIntensity,d.material.toneMapped=oe.getTransfer(x.colorSpace)!==he,(h!==x||u!==x.version||p!==n.toneMapping)&&(d.material.needsUpdate=!0,h=x,u=x.version,p=n.toneMapping),d.layers.enableAll(),m.unshift(d,d.geometry,d.material,0,0,null)):x&&x.isTexture&&(l===void 0&&(l=new Gt(new On(2,2),new Vi({name:"BackgroundMaterial",uniforms:Ts(In.background.uniforms),vertexShader:In.background.vertexShader,fragmentShader:In.background.fragmentShader,side:wi,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=x,l.material.uniforms.backgroundIntensity.value=f.backgroundIntensity,l.material.toneMapped=oe.getTransfer(x.colorSpace)!==he,x.matrixAutoUpdate===!0&&x.updateMatrix(),l.material.uniforms.uvTransform.value.copy(x.matrix),(h!==x||u!==x.version||p!==n.toneMapping)&&(l.material.needsUpdate=!0,h=x,u=x.version,p=n.toneMapping),l.layers.enableAll(),m.unshift(l,l.geometry,l.material,0,0,null))}function _(m,f){m.getRGB(Lr,eh(n)),i.buffers.color.setClear(Lr.r,Lr.g,Lr.b,f,o)}return{getClearColor:function(){return a},setClearColor:function(m,f=1){a.set(m),c=f,_(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(m){c=m,_(a,c)},render:g}}function a_(n,t,e,i){const s=n.getParameter(n.MAX_VERTEX_ATTRIBS),r=i.isWebGL2?null:t.get("OES_vertex_array_object"),o=i.isWebGL2||r!==null,a={},c=m(null);let l=c,d=!1;function h(I,k,$,Y,q){let X=!1;if(o){const J=_(Y,$,k);l!==J&&(l=J,p(l.object)),X=f(I,Y,$,q),X&&v(I,Y,$,q)}else{const J=k.wireframe===!0;(l.geometry!==Y.id||l.program!==$.id||l.wireframe!==J)&&(l.geometry=Y.id,l.program=$.id,l.wireframe=J,X=!0)}q!==null&&e.update(q,n.ELEMENT_ARRAY_BUFFER),(X||d)&&(d=!1,P(I,k,$,Y),q!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(q).buffer))}function u(){return i.isWebGL2?n.createVertexArray():r.createVertexArrayOES()}function p(I){return i.isWebGL2?n.bindVertexArray(I):r.bindVertexArrayOES(I)}function g(I){return i.isWebGL2?n.deleteVertexArray(I):r.deleteVertexArrayOES(I)}function _(I,k,$){const Y=$.wireframe===!0;let q=a[I.id];q===void 0&&(q={},a[I.id]=q);let X=q[k.id];X===void 0&&(X={},q[k.id]=X);let J=X[Y];return J===void 0&&(J=m(u()),X[Y]=J),J}function m(I){const k=[],$=[],Y=[];for(let q=0;q<s;q++)k[q]=0,$[q]=0,Y[q]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:k,enabledAttributes:$,attributeDivisors:Y,object:I,attributes:{},index:null}}function f(I,k,$,Y){const q=l.attributes,X=k.attributes;let J=0;const et=$.getAttributes();for(const ht in et)if(et[ht].location>=0){const j=q[ht];let dt=X[ht];if(dt===void 0&&(ht==="instanceMatrix"&&I.instanceMatrix&&(dt=I.instanceMatrix),ht==="instanceColor"&&I.instanceColor&&(dt=I.instanceColor)),j===void 0||j.attribute!==dt||dt&&j.data!==dt.data)return!0;J++}return l.attributesNum!==J||l.index!==Y}function v(I,k,$,Y){const q={},X=k.attributes;let J=0;const et=$.getAttributes();for(const ht in et)if(et[ht].location>=0){let j=X[ht];j===void 0&&(ht==="instanceMatrix"&&I.instanceMatrix&&(j=I.instanceMatrix),ht==="instanceColor"&&I.instanceColor&&(j=I.instanceColor));const dt={};dt.attribute=j,j&&j.data&&(dt.data=j.data),q[ht]=dt,J++}l.attributes=q,l.attributesNum=J,l.index=Y}function x(){const I=l.newAttributes;for(let k=0,$=I.length;k<$;k++)I[k]=0}function M(I){R(I,0)}function R(I,k){const $=l.newAttributes,Y=l.enabledAttributes,q=l.attributeDivisors;$[I]=1,Y[I]===0&&(n.enableVertexAttribArray(I),Y[I]=1),q[I]!==k&&((i.isWebGL2?n:t.get("ANGLE_instanced_arrays"))[i.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](I,k),q[I]=k)}function S(){const I=l.newAttributes,k=l.enabledAttributes;for(let $=0,Y=k.length;$<Y;$++)k[$]!==I[$]&&(n.disableVertexAttribArray($),k[$]=0)}function b(I,k,$,Y,q,X,J){J===!0?n.vertexAttribIPointer(I,k,$,q,X):n.vertexAttribPointer(I,k,$,Y,q,X)}function P(I,k,$,Y){if(i.isWebGL2===!1&&(I.isInstancedMesh||Y.isInstancedBufferGeometry)&&t.get("ANGLE_instanced_arrays")===null)return;x();const q=Y.attributes,X=$.getAttributes(),J=k.defaultAttributeValues;for(const et in X){const ht=X[et];if(ht.location>=0){let W=q[et];if(W===void 0&&(et==="instanceMatrix"&&I.instanceMatrix&&(W=I.instanceMatrix),et==="instanceColor"&&I.instanceColor&&(W=I.instanceColor)),W!==void 0){const j=W.normalized,dt=W.itemSize,Et=e.get(W);if(Et===void 0)continue;const yt=Et.buffer,Bt=Et.type,Vt=Et.bytesPerElement,Lt=i.isWebGL2===!0&&(Bt===n.INT||Bt===n.UNSIGNED_INT||W.gpuType===ku);if(W.isInterleavedBufferAttribute){const te=W.data,F=te.stride,We=W.offset;if(te.isInstancedInterleavedBuffer){for(let At=0;At<ht.locationSize;At++)R(ht.location+At,te.meshPerAttribute);I.isInstancedMesh!==!0&&Y._maxInstanceCount===void 0&&(Y._maxInstanceCount=te.meshPerAttribute*te.count)}else for(let At=0;At<ht.locationSize;At++)M(ht.location+At);n.bindBuffer(n.ARRAY_BUFFER,yt);for(let At=0;At<ht.locationSize;At++)b(ht.location+At,dt/ht.locationSize,Bt,j,F*Vt,(We+dt/ht.locationSize*At)*Vt,Lt)}else{if(W.isInstancedBufferAttribute){for(let te=0;te<ht.locationSize;te++)R(ht.location+te,W.meshPerAttribute);I.isInstancedMesh!==!0&&Y._maxInstanceCount===void 0&&(Y._maxInstanceCount=W.meshPerAttribute*W.count)}else for(let te=0;te<ht.locationSize;te++)M(ht.location+te);n.bindBuffer(n.ARRAY_BUFFER,yt);for(let te=0;te<ht.locationSize;te++)b(ht.location+te,dt/ht.locationSize,Bt,j,dt*Vt,dt/ht.locationSize*te*Vt,Lt)}}else if(J!==void 0){const j=J[et];if(j!==void 0)switch(j.length){case 2:n.vertexAttrib2fv(ht.location,j);break;case 3:n.vertexAttrib3fv(ht.location,j);break;case 4:n.vertexAttrib4fv(ht.location,j);break;default:n.vertexAttrib1fv(ht.location,j)}}}}S()}function y(){V();for(const I in a){const k=a[I];for(const $ in k){const Y=k[$];for(const q in Y)g(Y[q].object),delete Y[q];delete k[$]}delete a[I]}}function T(I){if(a[I.id]===void 0)return;const k=a[I.id];for(const $ in k){const Y=k[$];for(const q in Y)g(Y[q].object),delete Y[q];delete k[$]}delete a[I.id]}function O(I){for(const k in a){const $=a[k];if($[I.id]===void 0)continue;const Y=$[I.id];for(const q in Y)g(Y[q].object),delete Y[q];delete $[I.id]}}function V(){nt(),d=!0,l!==c&&(l=c,p(l.object))}function nt(){c.geometry=null,c.program=null,c.wireframe=!1}return{setup:h,reset:V,resetDefaultState:nt,dispose:y,releaseStatesOfGeometry:T,releaseStatesOfProgram:O,initAttributes:x,enableAttribute:M,disableUnusedAttributes:S}}function o_(n,t,e,i){const s=i.isWebGL2;let r;function o(d){r=d}function a(d,h){n.drawArrays(r,d,h),e.update(h,r,1)}function c(d,h,u){if(u===0)return;let p,g;if(s)p=n,g="drawArraysInstanced";else if(p=t.get("ANGLE_instanced_arrays"),g="drawArraysInstancedANGLE",p===null){console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}p[g](r,d,h,u),e.update(h,r,u)}function l(d,h,u){if(u===0)return;const p=t.get("WEBGL_multi_draw");if(p===null)for(let g=0;g<u;g++)this.render(d[g],h[g]);else{p.multiDrawArraysWEBGL(r,d,0,h,0,u);let g=0;for(let _=0;_<u;_++)g+=h[_];e.update(g,r,1)}}this.setMode=o,this.render=a,this.renderInstances=c,this.renderMultiDraw=l}function c_(n,t,e){let i;function s(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){const b=t.get("EXT_texture_filter_anisotropic");i=n.getParameter(b.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function r(b){if(b==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";b="mediump"}return b==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}const o=typeof WebGL2RenderingContext<"u"&&n.constructor.name==="WebGL2RenderingContext";let a=e.precision!==void 0?e.precision:"highp";const c=r(a);c!==a&&(console.warn("THREE.WebGLRenderer:",a,"not supported, using",c,"instead."),a=c);const l=o||t.has("WEBGL_draw_buffers"),d=e.logarithmicDepthBuffer===!0,h=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),u=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),p=n.getParameter(n.MAX_TEXTURE_SIZE),g=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),_=n.getParameter(n.MAX_VERTEX_ATTRIBS),m=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),f=n.getParameter(n.MAX_VARYING_VECTORS),v=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),x=u>0,M=o||t.has("OES_texture_float"),R=x&&M,S=o?n.getParameter(n.MAX_SAMPLES):0;return{isWebGL2:o,drawBuffers:l,getMaxAnisotropy:s,getMaxPrecision:r,precision:a,logarithmicDepthBuffer:d,maxTextures:h,maxVertexTextures:u,maxTextureSize:p,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:m,maxVaryings:f,maxFragmentUniforms:v,vertexTextures:x,floatFragmentTextures:M,floatVertexTextures:R,maxSamples:S}}function l_(n){const t=this;let e=null,i=0,s=!1,r=!1;const o=new ui,a=new Zt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,u){const p=h.length!==0||u||i!==0||s;return s=u,i=h.length,p},this.beginShadows=function(){r=!0,d(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,u){e=d(h,u,0)},this.setState=function(h,u,p){const g=h.clippingPlanes,_=h.clipIntersection,m=h.clipShadows,f=n.get(h);if(!s||g===null||g.length===0||r&&!m)r?d(null):l();else{const v=r?0:i,x=v*4;let M=f.clippingState||null;c.value=M,M=d(g,u,x,p);for(let R=0;R!==x;++R)M[R]=e[R];f.clippingState=M,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=v}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function d(h,u,p,g){const _=h!==null?h.length:0;let m=null;if(_!==0){if(m=c.value,g!==!0||m===null){const f=p+_*4,v=u.matrixWorldInverse;a.getNormalMatrix(v),(m===null||m.length<f)&&(m=new Float32Array(f));for(let x=0,M=p;x!==_;++x,M+=4)o.copy(h[x]).applyMatrix4(v,a),o.normal.toArray(m,M),m[M+3]=o.constant}c.value=m,c.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,m}}function d_(n){let t=new WeakMap;function e(o,a){return a===Lo?o.mapping=Ss:a===Io&&(o.mapping=Es),o}function i(o){if(o&&o.isTexture){const a=o.mapping;if(a===Lo||a===Io)if(t.has(o)){const c=t.get(o).texture;return e(c,o.mapping)}else{const c=o.image;if(c&&c.height>0){const l=new Sm(c.height/2);return l.fromEquirectangularTexture(n,o),t.set(o,l),o.addEventListener("dispose",s),e(l.texture,o.mapping)}else return null}}return o}function s(o){const a=o.target;a.removeEventListener("dispose",s);const c=t.get(a);c!==void 0&&(t.delete(a),c.dispose())}function r(){t=new WeakMap}return{get:i,dispose:r}}class rh extends nh{constructor(t=-1,e=1,i=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=i-t,o=i+t,a=s+e,c=s-e;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=d*this.view.offsetY,c=a-d*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const ps=4,Ql=[.125,.215,.35,.446,.526,.582],ki=20,oo=new rh,td=new wt;let co=null,lo=0,uo=0;const Ni=(1+Math.sqrt(5))/2,ls=1/Ni,ed=[new D(1,1,1),new D(-1,1,1),new D(1,1,-1),new D(-1,1,-1),new D(0,Ni,ls),new D(0,Ni,-ls),new D(ls,0,Ni),new D(-ls,0,Ni),new D(Ni,ls,0),new D(-Ni,ls,0)];class nd{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,s=100){co=this._renderer.getRenderTarget(),lo=this._renderer.getActiveCubeFace(),uo=this._renderer.getActiveMipmapLevel(),this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,i,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=rd(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=sd(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(co,lo,uo),t.scissorTest=!1,Ir(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Ss||t.mapping===Es?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),co=this._renderer.getRenderTarget(),lo=this._renderer.getActiveCubeFace(),uo=this._renderer.getActiveMipmapLevel();const i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:hn,minFilter:hn,generateMipmaps:!1,type:Js,format:Tn,colorSpace:ii,depthBuffer:!1},s=id(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=id(t,e,i);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=u_(r)),this._blurMaterial=h_(r,t,e)}return s}_compileMaterial(t){const e=new Gt(this._lodPlanes[0],t);this._renderer.compile(e,oo)}_sceneToCubeUV(t,e,i,s){const a=new pn(90,1,e,i),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],d=this._renderer,h=d.autoClear,u=d.toneMapping;d.getClearColor(td),d.toneMapping=vi,d.autoClear=!1;const p=new Ie({name:"PMREM.Background",side:tn,depthWrite:!1,depthTest:!1}),g=new Gt(new _e,p);let _=!1;const m=t.background;m?m.isColor&&(p.color.copy(m),t.background=null,_=!0):(p.color.copy(td),_=!0);for(let f=0;f<6;f++){const v=f%3;v===0?(a.up.set(0,c[f],0),a.lookAt(l[f],0,0)):v===1?(a.up.set(0,0,c[f]),a.lookAt(0,l[f],0)):(a.up.set(0,c[f],0),a.lookAt(0,0,l[f]));const x=this._cubeSize;Ir(s,v*x,f>2?x:0,x,x),d.setRenderTarget(s),_&&d.render(g,a),d.render(t,a)}g.geometry.dispose(),g.material.dispose(),d.toneMapping=u,d.autoClear=h,t.background=m}_textureToCubeUV(t,e){const i=this._renderer,s=t.mapping===Ss||t.mapping===Es;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=rd()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=sd());const r=s?this._cubemapMaterial:this._equirectMaterial,o=new Gt(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;const c=this._cubeSize;Ir(e,0,0,3*c,2*c),i.setRenderTarget(e),i.render(o,oo)}_applyPMREM(t){const e=this._renderer,i=e.autoClear;e.autoClear=!1;for(let s=1;s<this._lodPlanes.length;s++){const r=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),o=ed[(s-1)%ed.length];this._blur(t,s-1,s,r,o)}e.autoClear=i}_blur(t,e,i,s,r){const o=this._pingPongRenderTarget;this._halfBlur(t,o,e,i,s,"latitudinal",r),this._halfBlur(o,t,i,i,s,"longitudinal",r)}_halfBlur(t,e,i,s,r,o,a){const c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const d=3,h=new Gt(this._lodPlanes[s],l),u=l.uniforms,p=this._sizeLods[i]-1,g=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*ki-1),_=r/g,m=isFinite(r)?1+Math.floor(d*_):ki;m>ki&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${ki}`);const f=[];let v=0;for(let b=0;b<ki;++b){const P=b/_,y=Math.exp(-P*P/2);f.push(y),b===0?v+=y:b<m&&(v+=2*y)}for(let b=0;b<f.length;b++)f[b]=f[b]/v;u.envMap.value=t.texture,u.samples.value=m,u.weights.value=f,u.latitudinal.value=o==="latitudinal",a&&(u.poleAxis.value=a);const{_lodMax:x}=this;u.dTheta.value=g,u.mipInt.value=x-i;const M=this._sizeLods[s],R=3*M*(s>x-ps?s-x+ps:0),S=4*(this._cubeSize-M);Ir(e,R,S,3*M,2*M),c.setRenderTarget(e),c.render(h,oo)}}function u_(n){const t=[],e=[],i=[];let s=n;const r=n-ps+1+Ql.length;for(let o=0;o<r;o++){const a=Math.pow(2,s);e.push(a);let c=1/a;o>n-ps?c=Ql[o-n+ps-1]:o===0&&(c=0),i.push(c);const l=1/(a-2),d=-l,h=1+l,u=[d,d,h,d,h,h,d,d,h,h,d,h],p=6,g=6,_=3,m=2,f=1,v=new Float32Array(_*g*p),x=new Float32Array(m*g*p),M=new Float32Array(f*g*p);for(let S=0;S<p;S++){const b=S%3*2/3-1,P=S>2?0:-1,y=[b,P,0,b+2/3,P,0,b+2/3,P+1,0,b,P,0,b+2/3,P+1,0,b,P+1,0];v.set(y,_*g*S),x.set(u,m*g*S);const T=[S,S,S,S,S,S];M.set(T,f*g*S)}const R=new Ve;R.setAttribute("position",new _n(v,_)),R.setAttribute("uv",new _n(x,m)),R.setAttribute("faceIndex",new _n(M,f)),t.push(R),s>ps&&s--}return{lodPlanes:t,sizeLods:e,sigmas:i}}function id(n,t,e){const i=new Gi(n,t,e);return i.texture.mapping=ga,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Ir(n,t,e,i,s){n.viewport.set(t,e,i,s),n.scissor.set(t,e,i,s)}function h_(n,t,e){const i=new Float32Array(ki),s=new D(0,1,0);return new Vi({name:"SphericalGaussianBlur",defines:{n:ki,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:vc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:xi,depthTest:!1,depthWrite:!1})}function sd(){return new Vi({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:vc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:xi,depthTest:!1,depthWrite:!1})}function rd(){return new Vi({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:vc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:xi,depthTest:!1,depthWrite:!1})}function vc(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function f_(n){let t=new WeakMap,e=null;function i(a){if(a&&a.isTexture){const c=a.mapping,l=c===Lo||c===Io,d=c===Ss||c===Es;if(l||d)if(a.isRenderTargetTexture&&a.needsPMREMUpdate===!0){a.needsPMREMUpdate=!1;let h=t.get(a);return e===null&&(e=new nd(n)),h=l?e.fromEquirectangular(a,h):e.fromCubemap(a,h),t.set(a,h),h.texture}else{if(t.has(a))return t.get(a).texture;{const h=a.image;if(l&&h&&h.height>0||d&&h&&s(h)){e===null&&(e=new nd(n));const u=l?e.fromEquirectangular(a):e.fromCubemap(a);return t.set(a,u),a.addEventListener("dispose",r),u.texture}else return null}}}return a}function s(a){let c=0;const l=6;for(let d=0;d<l;d++)a[d]!==void 0&&c++;return c===l}function r(a){const c=a.target;c.removeEventListener("dispose",r);const l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:i,dispose:o}}function p_(n){const t={};function e(i){if(t[i]!==void 0)return t[i];let s;switch(i){case"WEBGL_depth_texture":s=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=n.getExtension(i)}return t[i]=s,s}return{has:function(i){return e(i)!==null},init:function(i){i.isWebGL2?(e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance")):(e("WEBGL_depth_texture"),e("OES_texture_float"),e("OES_texture_half_float"),e("OES_texture_half_float_linear"),e("OES_standard_derivatives"),e("OES_element_index_uint"),e("OES_vertex_array_object"),e("ANGLE_instanced_arrays")),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture")},get:function(i){const s=e(i);return s===null&&console.warn("THREE.WebGLRenderer: "+i+" extension not supported."),s}}}function m_(n,t,e,i){const s={},r=new WeakMap;function o(h){const u=h.target;u.index!==null&&t.remove(u.index);for(const g in u.attributes)t.remove(u.attributes[g]);for(const g in u.morphAttributes){const _=u.morphAttributes[g];for(let m=0,f=_.length;m<f;m++)t.remove(_[m])}u.removeEventListener("dispose",o),delete s[u.id];const p=r.get(u);p&&(t.remove(p),r.delete(u)),i.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,e.memory.geometries--}function a(h,u){return s[u.id]===!0||(u.addEventListener("dispose",o),s[u.id]=!0,e.memory.geometries++),u}function c(h){const u=h.attributes;for(const g in u)t.update(u[g],n.ARRAY_BUFFER);const p=h.morphAttributes;for(const g in p){const _=p[g];for(let m=0,f=_.length;m<f;m++)t.update(_[m],n.ARRAY_BUFFER)}}function l(h){const u=[],p=h.index,g=h.attributes.position;let _=0;if(p!==null){const v=p.array;_=p.version;for(let x=0,M=v.length;x<M;x+=3){const R=v[x+0],S=v[x+1],b=v[x+2];u.push(R,S,S,b,b,R)}}else if(g!==void 0){const v=g.array;_=g.version;for(let x=0,M=v.length/3-1;x<M;x+=3){const R=x+0,S=x+1,b=x+2;u.push(R,S,S,b,b,R)}}else return;const m=new(qu(u)?th:Qu)(u,1);m.version=_;const f=r.get(h);f&&t.remove(f),r.set(h,m)}function d(h){const u=r.get(h);if(u){const p=h.index;p!==null&&u.version<p.version&&l(h)}else l(h);return r.get(h)}return{get:a,update:c,getWireframeAttribute:d}}function g_(n,t,e,i){const s=i.isWebGL2;let r;function o(p){r=p}let a,c;function l(p){a=p.type,c=p.bytesPerElement}function d(p,g){n.drawElements(r,g,a,p*c),e.update(g,r,1)}function h(p,g,_){if(_===0)return;let m,f;if(s)m=n,f="drawElementsInstanced";else if(m=t.get("ANGLE_instanced_arrays"),f="drawElementsInstancedANGLE",m===null){console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}m[f](r,g,a,p*c,_),e.update(g,r,_)}function u(p,g,_){if(_===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let f=0;f<_;f++)this.render(p[f]/c,g[f]);else{m.multiDrawElementsWEBGL(r,g,0,a,p,0,_);let f=0;for(let v=0;v<_;v++)f+=g[v];e.update(f,r,1)}}this.setMode=o,this.setIndex=l,this.render=d,this.renderInstances=h,this.renderMultiDraw=u}function __(n){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(e.calls++,o){case n.TRIANGLES:e.triangles+=a*(r/3);break;case n.LINES:e.lines+=a*(r/2);break;case n.LINE_STRIP:e.lines+=a*(r-1);break;case n.LINE_LOOP:e.lines+=a*r;break;case n.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:i}}function x_(n,t){return n[0]-t[0]}function v_(n,t){return Math.abs(t[1])-Math.abs(n[1])}function M_(n,t,e){const i={},s=new Float32Array(8),r=new WeakMap,o=new De,a=[];for(let l=0;l<8;l++)a[l]=[l,0];function c(l,d,h){const u=l.morphTargetInfluences;if(t.isWebGL2===!0){const p=d.morphAttributes.position||d.morphAttributes.normal||d.morphAttributes.color,g=p!==void 0?p.length:0;let _=r.get(d);if(_===void 0||_.count!==g){let I=function(){V.dispose(),r.delete(d),d.removeEventListener("dispose",I)};_!==void 0&&_.texture.dispose();const v=d.morphAttributes.position!==void 0,x=d.morphAttributes.normal!==void 0,M=d.morphAttributes.color!==void 0,R=d.morphAttributes.position||[],S=d.morphAttributes.normal||[],b=d.morphAttributes.color||[];let P=0;v===!0&&(P=1),x===!0&&(P=2),M===!0&&(P=3);let y=d.attributes.position.count*P,T=1;y>t.maxTextureSize&&(T=Math.ceil(y/t.maxTextureSize),y=t.maxTextureSize);const O=new Float32Array(y*T*4*g),V=new Ku(O,y,T,g);V.type=gi,V.needsUpdate=!0;const nt=P*4;for(let k=0;k<g;k++){const $=R[k],Y=S[k],q=b[k],X=y*T*4*k;for(let J=0;J<$.count;J++){const et=J*nt;v===!0&&(o.fromBufferAttribute($,J),O[X+et+0]=o.x,O[X+et+1]=o.y,O[X+et+2]=o.z,O[X+et+3]=0),x===!0&&(o.fromBufferAttribute(Y,J),O[X+et+4]=o.x,O[X+et+5]=o.y,O[X+et+6]=o.z,O[X+et+7]=0),M===!0&&(o.fromBufferAttribute(q,J),O[X+et+8]=o.x,O[X+et+9]=o.y,O[X+et+10]=o.z,O[X+et+11]=q.itemSize===4?o.w:1)}}_={count:g,texture:V,size:new St(y,T)},r.set(d,_),d.addEventListener("dispose",I)}let m=0;for(let v=0;v<u.length;v++)m+=u[v];const f=d.morphTargetsRelative?1:1-m;h.getUniforms().setValue(n,"morphTargetBaseInfluence",f),h.getUniforms().setValue(n,"morphTargetInfluences",u),h.getUniforms().setValue(n,"morphTargetsTexture",_.texture,e),h.getUniforms().setValue(n,"morphTargetsTextureSize",_.size)}else{const p=u===void 0?0:u.length;let g=i[d.id];if(g===void 0||g.length!==p){g=[];for(let x=0;x<p;x++)g[x]=[x,0];i[d.id]=g}for(let x=0;x<p;x++){const M=g[x];M[0]=x,M[1]=u[x]}g.sort(v_);for(let x=0;x<8;x++)x<p&&g[x][1]?(a[x][0]=g[x][0],a[x][1]=g[x][1]):(a[x][0]=Number.MAX_SAFE_INTEGER,a[x][1]=0);a.sort(x_);const _=d.morphAttributes.position,m=d.morphAttributes.normal;let f=0;for(let x=0;x<8;x++){const M=a[x],R=M[0],S=M[1];R!==Number.MAX_SAFE_INTEGER&&S?(_&&d.getAttribute("morphTarget"+x)!==_[R]&&d.setAttribute("morphTarget"+x,_[R]),m&&d.getAttribute("morphNormal"+x)!==m[R]&&d.setAttribute("morphNormal"+x,m[R]),s[x]=S,f+=S):(_&&d.hasAttribute("morphTarget"+x)===!0&&d.deleteAttribute("morphTarget"+x),m&&d.hasAttribute("morphNormal"+x)===!0&&d.deleteAttribute("morphNormal"+x),s[x]=0)}const v=d.morphTargetsRelative?1:1-f;h.getUniforms().setValue(n,"morphTargetBaseInfluence",v),h.getUniforms().setValue(n,"morphTargetInfluences",s)}}return{update:c}}function y_(n,t,e,i){let s=new WeakMap;function r(c){const l=i.render.frame,d=c.geometry,h=t.get(c,d);if(s.get(h)!==l&&(t.update(h),s.set(h,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(e.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,n.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){const u=c.skeleton;s.get(u)!==l&&(u.update(),s.set(u,l))}return h}function o(){s=new WeakMap}function a(c){const l=c.target;l.removeEventListener("dispose",a),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:r,dispose:o}}class ah extends en{constructor(t,e,i,s,r,o,a,c,l,d){if(d=d!==void 0?d:Bi,d!==Bi&&d!==ws)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&d===Bi&&(i=mi),i===void 0&&d===ws&&(i=zi),super(null,s,r,o,a,c,d,i,l),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:je,this.minFilter=c!==void 0?c:je,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}const oh=new en,ch=new ah(1,1);ch.compareFunction=Xu;const lh=new Ku,dh=new rm,uh=new ih,ad=[],od=[],cd=new Float32Array(16),ld=new Float32Array(9),dd=new Float32Array(4);function Is(n,t,e){const i=n[0];if(i<=0||i>0)return n;const s=t*e;let r=ad[s];if(r===void 0&&(r=new Float32Array(s),ad[s]=r),t!==0){i.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,n[o].toArray(r,a)}return r}function be(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function Ae(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function va(n,t){let e=od[t];e===void 0&&(e=new Int32Array(t),od[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function S_(n,t){const e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function E_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(be(e,t))return;n.uniform2fv(this.addr,t),Ae(e,t)}}function w_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(be(e,t))return;n.uniform3fv(this.addr,t),Ae(e,t)}}function T_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(be(e,t))return;n.uniform4fv(this.addr,t),Ae(e,t)}}function b_(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(be(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),Ae(e,t)}else{if(be(e,i))return;dd.set(i),n.uniformMatrix2fv(this.addr,!1,dd),Ae(e,i)}}function A_(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(be(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),Ae(e,t)}else{if(be(e,i))return;ld.set(i),n.uniformMatrix3fv(this.addr,!1,ld),Ae(e,i)}}function R_(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(be(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),Ae(e,t)}else{if(be(e,i))return;cd.set(i),n.uniformMatrix4fv(this.addr,!1,cd),Ae(e,i)}}function C_(n,t){const e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function P_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(be(e,t))return;n.uniform2iv(this.addr,t),Ae(e,t)}}function L_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(be(e,t))return;n.uniform3iv(this.addr,t),Ae(e,t)}}function I_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(be(e,t))return;n.uniform4iv(this.addr,t),Ae(e,t)}}function D_(n,t){const e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function U_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(be(e,t))return;n.uniform2uiv(this.addr,t),Ae(e,t)}}function N_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(be(e,t))return;n.uniform3uiv(this.addr,t),Ae(e,t)}}function O_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(be(e,t))return;n.uniform4uiv(this.addr,t),Ae(e,t)}}function k_(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);const r=this.type===n.SAMPLER_2D_SHADOW?ch:oh;e.setTexture2D(t||r,s)}function F_(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture3D(t||dh,s)}function z_(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTextureCube(t||uh,s)}function B_(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture2DArray(t||lh,s)}function H_(n){switch(n){case 5126:return S_;case 35664:return E_;case 35665:return w_;case 35666:return T_;case 35674:return b_;case 35675:return A_;case 35676:return R_;case 5124:case 35670:return C_;case 35667:case 35671:return P_;case 35668:case 35672:return L_;case 35669:case 35673:return I_;case 5125:return D_;case 36294:return U_;case 36295:return N_;case 36296:return O_;case 35678:case 36198:case 36298:case 36306:case 35682:return k_;case 35679:case 36299:case 36307:return F_;case 35680:case 36300:case 36308:case 36293:return z_;case 36289:case 36303:case 36311:case 36292:return B_}}function G_(n,t){n.uniform1fv(this.addr,t)}function V_(n,t){const e=Is(t,this.size,2);n.uniform2fv(this.addr,e)}function W_(n,t){const e=Is(t,this.size,3);n.uniform3fv(this.addr,e)}function $_(n,t){const e=Is(t,this.size,4);n.uniform4fv(this.addr,e)}function X_(n,t){const e=Is(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function q_(n,t){const e=Is(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function Y_(n,t){const e=Is(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function j_(n,t){n.uniform1iv(this.addr,t)}function K_(n,t){n.uniform2iv(this.addr,t)}function Z_(n,t){n.uniform3iv(this.addr,t)}function J_(n,t){n.uniform4iv(this.addr,t)}function Q_(n,t){n.uniform1uiv(this.addr,t)}function tx(n,t){n.uniform2uiv(this.addr,t)}function ex(n,t){n.uniform3uiv(this.addr,t)}function nx(n,t){n.uniform4uiv(this.addr,t)}function ix(n,t,e){const i=this.cache,s=t.length,r=va(e,s);be(i,r)||(n.uniform1iv(this.addr,r),Ae(i,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||oh,r[o])}function sx(n,t,e){const i=this.cache,s=t.length,r=va(e,s);be(i,r)||(n.uniform1iv(this.addr,r),Ae(i,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||dh,r[o])}function rx(n,t,e){const i=this.cache,s=t.length,r=va(e,s);be(i,r)||(n.uniform1iv(this.addr,r),Ae(i,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||uh,r[o])}function ax(n,t,e){const i=this.cache,s=t.length,r=va(e,s);be(i,r)||(n.uniform1iv(this.addr,r),Ae(i,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||lh,r[o])}function ox(n){switch(n){case 5126:return G_;case 35664:return V_;case 35665:return W_;case 35666:return $_;case 35674:return X_;case 35675:return q_;case 35676:return Y_;case 5124:case 35670:return j_;case 35667:case 35671:return K_;case 35668:case 35672:return Z_;case 35669:case 35673:return J_;case 5125:return Q_;case 36294:return tx;case 36295:return ex;case 36296:return nx;case 35678:case 36198:case 36298:case 36306:case 35682:return ix;case 35679:case 36299:case 36307:return sx;case 35680:case 36300:case 36308:case 36293:return rx;case 36289:case 36303:case 36311:case 36292:return ax}}class cx{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=H_(e.type)}}class lx{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=ox(e.type)}}class dx{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){const s=this.seq;for(let r=0,o=s.length;r!==o;++r){const a=s[r];a.setValue(t,e[a.id],i)}}}const ho=/(\w+)(\])?(\[|\.)?/g;function ud(n,t){n.seq.push(t),n.map[t.id]=t}function ux(n,t,e){const i=n.name,s=i.length;for(ho.lastIndex=0;;){const r=ho.exec(i),o=ho.lastIndex;let a=r[1];const c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){ud(e,l===void 0?new cx(a,n,t):new lx(a,n,t));break}else{let h=e.map[a];h===void 0&&(h=new dx(a),ud(e,h)),e=h}}}class Gr{constructor(t,e){this.seq=[],this.map={};const i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){const r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);ux(r,o,this)}}setValue(t,e,i,s){const r=this.map[e];r!==void 0&&r.setValue(t,i,s)}setOptional(t,e,i){const s=e[i];s!==void 0&&this.setValue(t,i,s)}static upload(t,e,i,s){for(let r=0,o=e.length;r!==o;++r){const a=e[r],c=i[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,s)}}static seqWithValue(t,e){const i=[];for(let s=0,r=t.length;s!==r;++s){const o=t[s];o.id in e&&i.push(o)}return i}}function hd(n,t,e){const i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}const hx=37297;let fx=0;function px(n,t){const e=n.split(`
`),i=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){const a=o+1;i.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return i.join(`
`)}function mx(n){const t=oe.getPrimaries(oe.workingColorSpace),e=oe.getPrimaries(n);let i;switch(t===e?i="":t===Qr&&e===Jr?i="LinearDisplayP3ToLinearSRGB":t===Jr&&e===Qr&&(i="LinearSRGBToLinearDisplayP3"),n){case ii:case _a:return[i,"LinearTransferOETF"];case ye:case pc:return[i,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",n),[i,"LinearTransferOETF"]}}function fd(n,t,e){const i=n.getShaderParameter(t,n.COMPILE_STATUS),s=n.getShaderInfoLog(t).trim();if(i&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const o=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+px(n.getShaderSource(t),o)}else return s}function gx(n,t){const e=mx(t);return`vec4 ${n}( vec4 value ) { return ${e[0]}( ${e[1]}( value ) ); }`}function _x(n,t){let e;switch(t){case gp:e="Linear";break;case _p:e="Reinhard";break;case xp:e="OptimizedCineon";break;case Nu:e="ACESFilmic";break;case Mp:e="AgX";break;case vp:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}function xx(n){return[n.extensionDerivatives||n.envMapCubeUVHeight||n.bumpMap||n.normalMapTangentSpace||n.clearcoatNormalMap||n.flatShading||n.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(n.extensionFragDepth||n.logarithmicDepthBuffer)&&n.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",n.extensionDrawBuffers&&n.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(n.extensionShaderTextureLOD||n.envMap||n.transmission)&&n.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter(ms).join(`
`)}function vx(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":""].filter(ms).join(`
`)}function Mx(n){const t=[];for(const e in n){const i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function yx(n,t){const e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){const r=n.getActiveAttrib(t,s),o=r.name;let a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:n.getAttribLocation(t,o),locationSize:a}}return e}function ms(n){return n!==""}function pd(n,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function md(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const Sx=/^[ \t]*#include +<([\w\d./]+)>/gm;function Fo(n){return n.replace(Sx,wx)}const Ex=new Map([["encodings_fragment","colorspace_fragment"],["encodings_pars_fragment","colorspace_pars_fragment"],["output_fragment","opaque_fragment"]]);function wx(n,t){let e=$t[t];if(e===void 0){const i=Ex.get(t);if(i!==void 0)e=$t[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return Fo(e)}const Tx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function gd(n){return n.replace(Tx,bx)}function bx(n,t,e,i){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function _d(n){let t="precision "+n.precision+` float;
precision `+n.precision+" int;";return n.precision==="highp"?t+=`
#define HIGH_PRECISION`:n.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function Ax(n){let t="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===Iu?t="SHADOWMAP_TYPE_PCF":n.shadowMapType===Du?t="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===Yn&&(t="SHADOWMAP_TYPE_VSM"),t}function Rx(n){let t="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case Ss:case Es:t="ENVMAP_TYPE_CUBE";break;case ga:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Cx(n){let t="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case Es:t="ENVMAP_MODE_REFRACTION";break}return t}function Px(n){let t="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case Uu:t="ENVMAP_BLENDING_MULTIPLY";break;case pp:t="ENVMAP_BLENDING_MIX";break;case mp:t="ENVMAP_BLENDING_ADD";break}return t}function Lx(n){const t=n.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),7*16)),texelHeight:i,maxMip:e}}function Ix(n,t,e,i){const s=n.getContext(),r=e.defines;let o=e.vertexShader,a=e.fragmentShader;const c=Ax(e),l=Rx(e),d=Cx(e),h=Px(e),u=Lx(e),p=e.isWebGL2?"":xx(e),g=vx(e),_=Mx(r),m=s.createProgram();let f,v,x=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(f=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_].filter(ms).join(`
`),f.length>0&&(f+=`
`),v=[p,"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_].filter(ms).join(`
`),v.length>0&&(v+=`
`)):(f=[_d(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+d:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors&&e.isWebGL2?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ms).join(`
`),v=[p,_d(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+d:"",e.envMap?"#define "+h:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==vi?"#define TONE_MAPPING":"",e.toneMapping!==vi?$t.tonemapping_pars_fragment:"",e.toneMapping!==vi?_x("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",$t.colorspace_pars_fragment,gx("linearToOutputTexel",e.outputColorSpace),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(ms).join(`
`)),o=Fo(o),o=pd(o,e),o=md(o,e),a=Fo(a),a=pd(a,e),a=md(a,e),o=gd(o),a=gd(a),e.isWebGL2&&e.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,f=[g,"precision mediump sampler2DArray;","#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+f,v=["precision mediump sampler2DArray;","#define varying in",e.glslVersion===Nl?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Nl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+v);const M=x+f+o,R=x+v+a,S=hd(s,s.VERTEX_SHADER,M),b=hd(s,s.FRAGMENT_SHADER,R);s.attachShader(m,S),s.attachShader(m,b),e.index0AttributeName!==void 0?s.bindAttribLocation(m,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(m,0,"position"),s.linkProgram(m);function P(V){if(n.debug.checkShaderErrors){const nt=s.getProgramInfoLog(m).trim(),I=s.getShaderInfoLog(S).trim(),k=s.getShaderInfoLog(b).trim();let $=!0,Y=!0;if(s.getProgramParameter(m,s.LINK_STATUS)===!1)if($=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,m,S,b);else{const q=fd(s,S,"vertex"),X=fd(s,b,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(m,s.VALIDATE_STATUS)+`

Program Info Log: `+nt+`
`+q+`
`+X)}else nt!==""?console.warn("THREE.WebGLProgram: Program Info Log:",nt):(I===""||k==="")&&(Y=!1);Y&&(V.diagnostics={runnable:$,programLog:nt,vertexShader:{log:I,prefix:f},fragmentShader:{log:k,prefix:v}})}s.deleteShader(S),s.deleteShader(b),y=new Gr(s,m),T=yx(s,m)}let y;this.getUniforms=function(){return y===void 0&&P(this),y};let T;this.getAttributes=function(){return T===void 0&&P(this),T};let O=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return O===!1&&(O=s.getProgramParameter(m,hx)),O},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(m),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=fx++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=S,this.fragmentShader=b,this}let Dx=0;class Ux{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,i=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(i),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){const e=this.shaderCache;let i=e.get(t);return i===void 0&&(i=new Nx(t),e.set(t,i)),i}}class Nx{constructor(t){this.id=Dx++,this.code=t,this.usedTimes=0}}function Ox(n,t,e,i,s,r,o){const a=new _c,c=new Ux,l=[],d=s.isWebGL2,h=s.logarithmicDepthBuffer,u=s.vertexTextures;let p=s.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(y){return y===0?"uv":`uv${y}`}function m(y,T,O,V,nt){const I=V.fog,k=nt.geometry,$=y.isMeshStandardMaterial?V.environment:null,Y=(y.isMeshStandardMaterial?e:t).get(y.envMap||$),q=Y&&Y.mapping===ga?Y.image.height:null,X=g[y.type];y.precision!==null&&(p=s.getMaxPrecision(y.precision),p!==y.precision&&console.warn("THREE.WebGLProgram.getParameters:",y.precision,"not supported, using",p,"instead."));const J=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,et=J!==void 0?J.length:0;let ht=0;k.morphAttributes.position!==void 0&&(ht=1),k.morphAttributes.normal!==void 0&&(ht=2),k.morphAttributes.color!==void 0&&(ht=3);let W,j,dt,Et;if(X){const $e=In[X];W=$e.vertexShader,j=$e.fragmentShader}else W=y.vertexShader,j=y.fragmentShader,c.update(y),dt=c.getVertexShaderID(y),Et=c.getFragmentShaderID(y);const yt=n.getRenderTarget(),Bt=nt.isInstancedMesh===!0,Vt=nt.isBatchedMesh===!0,Lt=!!y.map,te=!!y.matcap,F=!!Y,We=!!y.aoMap,At=!!y.lightMap,kt=!!y.bumpMap,xt=!!y.normalMap,me=!!y.displacementMap,Xt=!!y.emissiveMap,C=!!y.metalnessMap,E=!!y.roughnessMap,B=y.anisotropy>0,Q=y.clearcoat>0,Z=y.iridescence>0,tt=y.sheen>0,vt=y.transmission>0,ot=B&&!!y.anisotropyMap,pt=Q&&!!y.clearcoatMap,Pt=Q&&!!y.clearcoatNormalMap,qt=Q&&!!y.clearcoatRoughnessMap,K=Z&&!!y.iridescenceMap,re=Z&&!!y.iridescenceThicknessMap,Jt=tt&&!!y.sheenColorMap,Nt=tt&&!!y.sheenRoughnessMap,Tt=!!y.specularMap,mt=!!y.specularColorMap,Wt=!!y.specularIntensityMap,ie=vt&&!!y.transmissionMap,xe=vt&&!!y.thicknessMap,jt=!!y.gradientMap,it=!!y.alphaMap,L=y.alphaTest>0,rt=!!y.alphaHash,at=!!y.extensions,It=!!k.attributes.uv1,Rt=!!k.attributes.uv2,le=!!k.attributes.uv3;let de=vi;return y.toneMapped&&(yt===null||yt.isXRRenderTarget===!0)&&(de=n.toneMapping),{isWebGL2:d,shaderID:X,shaderType:y.type,shaderName:y.name,vertexShader:W,fragmentShader:j,defines:y.defines,customVertexShaderID:dt,customFragmentShaderID:Et,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:p,batching:Vt,instancing:Bt,instancingColor:Bt&&nt.instanceColor!==null,supportsVertexTextures:u,outputColorSpace:yt===null?n.outputColorSpace:yt.isXRRenderTarget===!0?yt.texture.colorSpace:ii,map:Lt,matcap:te,envMap:F,envMapMode:F&&Y.mapping,envMapCubeUVHeight:q,aoMap:We,lightMap:At,bumpMap:kt,normalMap:xt,displacementMap:u&&me,emissiveMap:Xt,normalMapObjectSpace:xt&&y.normalMapType===Ip,normalMapTangentSpace:xt&&y.normalMapType===$u,metalnessMap:C,roughnessMap:E,anisotropy:B,anisotropyMap:ot,clearcoat:Q,clearcoatMap:pt,clearcoatNormalMap:Pt,clearcoatRoughnessMap:qt,iridescence:Z,iridescenceMap:K,iridescenceThicknessMap:re,sheen:tt,sheenColorMap:Jt,sheenRoughnessMap:Nt,specularMap:Tt,specularColorMap:mt,specularIntensityMap:Wt,transmission:vt,transmissionMap:ie,thicknessMap:xe,gradientMap:jt,opaque:y.transparent===!1&&y.blending===gs,alphaMap:it,alphaTest:L,alphaHash:rt,combine:y.combine,mapUv:Lt&&_(y.map.channel),aoMapUv:We&&_(y.aoMap.channel),lightMapUv:At&&_(y.lightMap.channel),bumpMapUv:kt&&_(y.bumpMap.channel),normalMapUv:xt&&_(y.normalMap.channel),displacementMapUv:me&&_(y.displacementMap.channel),emissiveMapUv:Xt&&_(y.emissiveMap.channel),metalnessMapUv:C&&_(y.metalnessMap.channel),roughnessMapUv:E&&_(y.roughnessMap.channel),anisotropyMapUv:ot&&_(y.anisotropyMap.channel),clearcoatMapUv:pt&&_(y.clearcoatMap.channel),clearcoatNormalMapUv:Pt&&_(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:qt&&_(y.clearcoatRoughnessMap.channel),iridescenceMapUv:K&&_(y.iridescenceMap.channel),iridescenceThicknessMapUv:re&&_(y.iridescenceThicknessMap.channel),sheenColorMapUv:Jt&&_(y.sheenColorMap.channel),sheenRoughnessMapUv:Nt&&_(y.sheenRoughnessMap.channel),specularMapUv:Tt&&_(y.specularMap.channel),specularColorMapUv:mt&&_(y.specularColorMap.channel),specularIntensityMapUv:Wt&&_(y.specularIntensityMap.channel),transmissionMapUv:ie&&_(y.transmissionMap.channel),thicknessMapUv:xe&&_(y.thicknessMap.channel),alphaMapUv:it&&_(y.alphaMap.channel),vertexTangents:!!k.attributes.tangent&&(xt||B),vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,vertexUv1s:It,vertexUv2s:Rt,vertexUv3s:le,pointsUvs:nt.isPoints===!0&&!!k.attributes.uv&&(Lt||it),fog:!!I,useFog:y.fog===!0,fogExp2:I&&I.isFogExp2,flatShading:y.flatShading===!0,sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:h,skinning:nt.isSkinnedMesh===!0,morphTargets:k.morphAttributes.position!==void 0,morphNormals:k.morphAttributes.normal!==void 0,morphColors:k.morphAttributes.color!==void 0,morphTargetsCount:et,morphTextureStride:ht,numDirLights:T.directional.length,numPointLights:T.point.length,numSpotLights:T.spot.length,numSpotLightMaps:T.spotLightMap.length,numRectAreaLights:T.rectArea.length,numHemiLights:T.hemi.length,numDirLightShadows:T.directionalShadowMap.length,numPointLightShadows:T.pointShadowMap.length,numSpotLightShadows:T.spotShadowMap.length,numSpotLightShadowsWithMaps:T.numSpotLightShadowsWithMaps,numLightProbes:T.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:y.dithering,shadowMapEnabled:n.shadowMap.enabled&&O.length>0,shadowMapType:n.shadowMap.type,toneMapping:de,useLegacyLights:n._useLegacyLights,decodeVideoTexture:Lt&&y.map.isVideoTexture===!0&&oe.getTransfer(y.map.colorSpace)===he,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===jn,flipSided:y.side===tn,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionDerivatives:at&&y.extensions.derivatives===!0,extensionFragDepth:at&&y.extensions.fragDepth===!0,extensionDrawBuffers:at&&y.extensions.drawBuffers===!0,extensionShaderTextureLOD:at&&y.extensions.shaderTextureLOD===!0,extensionClipCullDistance:at&&y.extensions.clipCullDistance&&i.has("WEBGL_clip_cull_distance"),rendererExtensionFragDepth:d||i.has("EXT_frag_depth"),rendererExtensionDrawBuffers:d||i.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:d||i.has("EXT_shader_texture_lod"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()}}function f(y){const T=[];if(y.shaderID?T.push(y.shaderID):(T.push(y.customVertexShaderID),T.push(y.customFragmentShaderID)),y.defines!==void 0)for(const O in y.defines)T.push(O),T.push(y.defines[O]);return y.isRawShaderMaterial===!1&&(v(T,y),x(T,y),T.push(n.outputColorSpace)),T.push(y.customProgramCacheKey),T.join()}function v(y,T){y.push(T.precision),y.push(T.outputColorSpace),y.push(T.envMapMode),y.push(T.envMapCubeUVHeight),y.push(T.mapUv),y.push(T.alphaMapUv),y.push(T.lightMapUv),y.push(T.aoMapUv),y.push(T.bumpMapUv),y.push(T.normalMapUv),y.push(T.displacementMapUv),y.push(T.emissiveMapUv),y.push(T.metalnessMapUv),y.push(T.roughnessMapUv),y.push(T.anisotropyMapUv),y.push(T.clearcoatMapUv),y.push(T.clearcoatNormalMapUv),y.push(T.clearcoatRoughnessMapUv),y.push(T.iridescenceMapUv),y.push(T.iridescenceThicknessMapUv),y.push(T.sheenColorMapUv),y.push(T.sheenRoughnessMapUv),y.push(T.specularMapUv),y.push(T.specularColorMapUv),y.push(T.specularIntensityMapUv),y.push(T.transmissionMapUv),y.push(T.thicknessMapUv),y.push(T.combine),y.push(T.fogExp2),y.push(T.sizeAttenuation),y.push(T.morphTargetsCount),y.push(T.morphAttributeCount),y.push(T.numDirLights),y.push(T.numPointLights),y.push(T.numSpotLights),y.push(T.numSpotLightMaps),y.push(T.numHemiLights),y.push(T.numRectAreaLights),y.push(T.numDirLightShadows),y.push(T.numPointLightShadows),y.push(T.numSpotLightShadows),y.push(T.numSpotLightShadowsWithMaps),y.push(T.numLightProbes),y.push(T.shadowMapType),y.push(T.toneMapping),y.push(T.numClippingPlanes),y.push(T.numClipIntersection),y.push(T.depthPacking)}function x(y,T){a.disableAll(),T.isWebGL2&&a.enable(0),T.supportsVertexTextures&&a.enable(1),T.instancing&&a.enable(2),T.instancingColor&&a.enable(3),T.matcap&&a.enable(4),T.envMap&&a.enable(5),T.normalMapObjectSpace&&a.enable(6),T.normalMapTangentSpace&&a.enable(7),T.clearcoat&&a.enable(8),T.iridescence&&a.enable(9),T.alphaTest&&a.enable(10),T.vertexColors&&a.enable(11),T.vertexAlphas&&a.enable(12),T.vertexUv1s&&a.enable(13),T.vertexUv2s&&a.enable(14),T.vertexUv3s&&a.enable(15),T.vertexTangents&&a.enable(16),T.anisotropy&&a.enable(17),T.alphaHash&&a.enable(18),T.batching&&a.enable(19),y.push(a.mask),a.disableAll(),T.fog&&a.enable(0),T.useFog&&a.enable(1),T.flatShading&&a.enable(2),T.logarithmicDepthBuffer&&a.enable(3),T.skinning&&a.enable(4),T.morphTargets&&a.enable(5),T.morphNormals&&a.enable(6),T.morphColors&&a.enable(7),T.premultipliedAlpha&&a.enable(8),T.shadowMapEnabled&&a.enable(9),T.useLegacyLights&&a.enable(10),T.doubleSided&&a.enable(11),T.flipSided&&a.enable(12),T.useDepthPacking&&a.enable(13),T.dithering&&a.enable(14),T.transmission&&a.enable(15),T.sheen&&a.enable(16),T.opaque&&a.enable(17),T.pointsUvs&&a.enable(18),T.decodeVideoTexture&&a.enable(19),y.push(a.mask)}function M(y){const T=g[y.type];let O;if(T){const V=In[T];O=xm.clone(V.uniforms)}else O=y.uniforms;return O}function R(y,T){let O;for(let V=0,nt=l.length;V<nt;V++){const I=l[V];if(I.cacheKey===T){O=I,++O.usedTimes;break}}return O===void 0&&(O=new Ix(n,T,y,r),l.push(O)),O}function S(y){if(--y.usedTimes===0){const T=l.indexOf(y);l[T]=l[l.length-1],l.pop(),y.destroy()}}function b(y){c.remove(y)}function P(){c.dispose()}return{getParameters:m,getProgramCacheKey:f,getUniforms:M,acquireProgram:R,releaseProgram:S,releaseShaderCache:b,programs:l,dispose:P}}function kx(){let n=new WeakMap;function t(r){let o=n.get(r);return o===void 0&&(o={},n.set(r,o)),o}function e(r){n.delete(r)}function i(r,o,a){n.get(r)[o]=a}function s(){n=new WeakMap}return{get:t,remove:e,update:i,dispose:s}}function Fx(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.z!==t.z?n.z-t.z:n.id-t.id}function xd(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function vd(){const n=[];let t=0;const e=[],i=[],s=[];function r(){t=0,e.length=0,i.length=0,s.length=0}function o(h,u,p,g,_,m){let f=n[t];return f===void 0?(f={id:h.id,object:h,geometry:u,material:p,groupOrder:g,renderOrder:h.renderOrder,z:_,group:m},n[t]=f):(f.id=h.id,f.object=h,f.geometry=u,f.material=p,f.groupOrder=g,f.renderOrder=h.renderOrder,f.z=_,f.group=m),t++,f}function a(h,u,p,g,_,m){const f=o(h,u,p,g,_,m);p.transmission>0?i.push(f):p.transparent===!0?s.push(f):e.push(f)}function c(h,u,p,g,_,m){const f=o(h,u,p,g,_,m);p.transmission>0?i.unshift(f):p.transparent===!0?s.unshift(f):e.unshift(f)}function l(h,u){e.length>1&&e.sort(h||Fx),i.length>1&&i.sort(u||xd),s.length>1&&s.sort(u||xd)}function d(){for(let h=t,u=n.length;h<u;h++){const p=n[h];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:i,transparent:s,init:r,push:a,unshift:c,finish:d,sort:l}}function zx(){let n=new WeakMap;function t(i,s){const r=n.get(i);let o;return r===void 0?(o=new vd,n.set(i,[o])):s>=r.length?(o=new vd,r.push(o)):o=r[s],o}function e(){n=new WeakMap}return{get:t,dispose:e}}function Bx(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new D,color:new wt};break;case"SpotLight":e={position:new D,direction:new D,color:new wt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new D,color:new wt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new D,skyColor:new wt,groundColor:new wt};break;case"RectAreaLight":e={color:new wt,position:new D,halfWidth:new D,halfHeight:new D};break}return n[t.id]=e,e}}}function Hx(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new St};break;case"SpotLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new St};break;case"PointLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new St,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}let Gx=0;function Vx(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function Wx(n,t){const e=new Bx,i=Hx(),s={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let d=0;d<9;d++)s.probe.push(new D);const r=new D,o=new Te,a=new Te;function c(d,h){let u=0,p=0,g=0;for(let V=0;V<9;V++)s.probe[V].set(0,0,0);let _=0,m=0,f=0,v=0,x=0,M=0,R=0,S=0,b=0,P=0,y=0;d.sort(Vx);const T=h===!0?Math.PI:1;for(let V=0,nt=d.length;V<nt;V++){const I=d[V],k=I.color,$=I.intensity,Y=I.distance,q=I.shadow&&I.shadow.map?I.shadow.map.texture:null;if(I.isAmbientLight)u+=k.r*$*T,p+=k.g*$*T,g+=k.b*$*T;else if(I.isLightProbe){for(let X=0;X<9;X++)s.probe[X].addScaledVector(I.sh.coefficients[X],$);y++}else if(I.isDirectionalLight){const X=e.get(I);if(X.color.copy(I.color).multiplyScalar(I.intensity*T),I.castShadow){const J=I.shadow,et=i.get(I);et.shadowBias=J.bias,et.shadowNormalBias=J.normalBias,et.shadowRadius=J.radius,et.shadowMapSize=J.mapSize,s.directionalShadow[_]=et,s.directionalShadowMap[_]=q,s.directionalShadowMatrix[_]=I.shadow.matrix,M++}s.directional[_]=X,_++}else if(I.isSpotLight){const X=e.get(I);X.position.setFromMatrixPosition(I.matrixWorld),X.color.copy(k).multiplyScalar($*T),X.distance=Y,X.coneCos=Math.cos(I.angle),X.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),X.decay=I.decay,s.spot[f]=X;const J=I.shadow;if(I.map&&(s.spotLightMap[b]=I.map,b++,J.updateMatrices(I),I.castShadow&&P++),s.spotLightMatrix[f]=J.matrix,I.castShadow){const et=i.get(I);et.shadowBias=J.bias,et.shadowNormalBias=J.normalBias,et.shadowRadius=J.radius,et.shadowMapSize=J.mapSize,s.spotShadow[f]=et,s.spotShadowMap[f]=q,S++}f++}else if(I.isRectAreaLight){const X=e.get(I);X.color.copy(k).multiplyScalar($),X.halfWidth.set(I.width*.5,0,0),X.halfHeight.set(0,I.height*.5,0),s.rectArea[v]=X,v++}else if(I.isPointLight){const X=e.get(I);if(X.color.copy(I.color).multiplyScalar(I.intensity*T),X.distance=I.distance,X.decay=I.decay,I.castShadow){const J=I.shadow,et=i.get(I);et.shadowBias=J.bias,et.shadowNormalBias=J.normalBias,et.shadowRadius=J.radius,et.shadowMapSize=J.mapSize,et.shadowCameraNear=J.camera.near,et.shadowCameraFar=J.camera.far,s.pointShadow[m]=et,s.pointShadowMap[m]=q,s.pointShadowMatrix[m]=I.shadow.matrix,R++}s.point[m]=X,m++}else if(I.isHemisphereLight){const X=e.get(I);X.skyColor.copy(I.color).multiplyScalar($*T),X.groundColor.copy(I.groundColor).multiplyScalar($*T),s.hemi[x]=X,x++}}v>0&&(t.isWebGL2?n.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=st.LTC_FLOAT_1,s.rectAreaLTC2=st.LTC_FLOAT_2):(s.rectAreaLTC1=st.LTC_HALF_1,s.rectAreaLTC2=st.LTC_HALF_2):n.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=st.LTC_FLOAT_1,s.rectAreaLTC2=st.LTC_FLOAT_2):n.has("OES_texture_half_float_linear")===!0?(s.rectAreaLTC1=st.LTC_HALF_1,s.rectAreaLTC2=st.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),s.ambient[0]=u,s.ambient[1]=p,s.ambient[2]=g;const O=s.hash;(O.directionalLength!==_||O.pointLength!==m||O.spotLength!==f||O.rectAreaLength!==v||O.hemiLength!==x||O.numDirectionalShadows!==M||O.numPointShadows!==R||O.numSpotShadows!==S||O.numSpotMaps!==b||O.numLightProbes!==y)&&(s.directional.length=_,s.spot.length=f,s.rectArea.length=v,s.point.length=m,s.hemi.length=x,s.directionalShadow.length=M,s.directionalShadowMap.length=M,s.pointShadow.length=R,s.pointShadowMap.length=R,s.spotShadow.length=S,s.spotShadowMap.length=S,s.directionalShadowMatrix.length=M,s.pointShadowMatrix.length=R,s.spotLightMatrix.length=S+b-P,s.spotLightMap.length=b,s.numSpotLightShadowsWithMaps=P,s.numLightProbes=y,O.directionalLength=_,O.pointLength=m,O.spotLength=f,O.rectAreaLength=v,O.hemiLength=x,O.numDirectionalShadows=M,O.numPointShadows=R,O.numSpotShadows=S,O.numSpotMaps=b,O.numLightProbes=y,s.version=Gx++)}function l(d,h){let u=0,p=0,g=0,_=0,m=0;const f=h.matrixWorldInverse;for(let v=0,x=d.length;v<x;v++){const M=d[v];if(M.isDirectionalLight){const R=s.directional[u];R.direction.setFromMatrixPosition(M.matrixWorld),r.setFromMatrixPosition(M.target.matrixWorld),R.direction.sub(r),R.direction.transformDirection(f),u++}else if(M.isSpotLight){const R=s.spot[g];R.position.setFromMatrixPosition(M.matrixWorld),R.position.applyMatrix4(f),R.direction.setFromMatrixPosition(M.matrixWorld),r.setFromMatrixPosition(M.target.matrixWorld),R.direction.sub(r),R.direction.transformDirection(f),g++}else if(M.isRectAreaLight){const R=s.rectArea[_];R.position.setFromMatrixPosition(M.matrixWorld),R.position.applyMatrix4(f),a.identity(),o.copy(M.matrixWorld),o.premultiply(f),a.extractRotation(o),R.halfWidth.set(M.width*.5,0,0),R.halfHeight.set(0,M.height*.5,0),R.halfWidth.applyMatrix4(a),R.halfHeight.applyMatrix4(a),_++}else if(M.isPointLight){const R=s.point[p];R.position.setFromMatrixPosition(M.matrixWorld),R.position.applyMatrix4(f),p++}else if(M.isHemisphereLight){const R=s.hemi[m];R.direction.setFromMatrixPosition(M.matrixWorld),R.direction.transformDirection(f),m++}}}return{setup:c,setupView:l,state:s}}function Md(n,t){const e=new Wx(n,t),i=[],s=[];function r(){i.length=0,s.length=0}function o(h){i.push(h)}function a(h){s.push(h)}function c(h){e.setup(i,h)}function l(h){e.setupView(i,h)}return{init:r,state:{lightsArray:i,shadowsArray:s,lights:e},setupLights:c,setupLightsView:l,pushLight:o,pushShadow:a}}function $x(n,t){let e=new WeakMap;function i(r,o=0){const a=e.get(r);let c;return a===void 0?(c=new Md(n,t),e.set(r,[c])):o>=a.length?(c=new Md(n,t),a.push(c)):c=a[o],c}function s(){e=new WeakMap}return{get:i,dispose:s}}class Xx extends Ls{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Pp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class qx extends Ls{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const Yx=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,jx=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Kx(n,t,e){let i=new xc;const s=new St,r=new St,o=new De,a=new Xx({depthPacking:Lp}),c=new qx,l={},d=e.maxTextureSize,h={[wi]:tn,[tn]:wi,[jn]:jn},u=new Vi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new St},radius:{value:4}},vertexShader:Yx,fragmentShader:jx}),p=u.clone();p.defines.HORIZONTAL_PASS=1;const g=new Ve;g.setAttribute("position",new _n(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new Gt(g,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Iu;let f=this.type;this.render=function(S,b,P){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||S.length===0)return;const y=n.getRenderTarget(),T=n.getActiveCubeFace(),O=n.getActiveMipmapLevel(),V=n.state;V.setBlending(xi),V.buffers.color.setClear(1,1,1,1),V.buffers.depth.setTest(!0),V.setScissorTest(!1);const nt=f!==Yn&&this.type===Yn,I=f===Yn&&this.type!==Yn;for(let k=0,$=S.length;k<$;k++){const Y=S[k],q=Y.shadow;if(q===void 0){console.warn("THREE.WebGLShadowMap:",Y,"has no shadow.");continue}if(q.autoUpdate===!1&&q.needsUpdate===!1)continue;s.copy(q.mapSize);const X=q.getFrameExtents();if(s.multiply(X),r.copy(q.mapSize),(s.x>d||s.y>d)&&(s.x>d&&(r.x=Math.floor(d/X.x),s.x=r.x*X.x,q.mapSize.x=r.x),s.y>d&&(r.y=Math.floor(d/X.y),s.y=r.y*X.y,q.mapSize.y=r.y)),q.map===null||nt===!0||I===!0){const et=this.type!==Yn?{minFilter:je,magFilter:je}:{};q.map!==null&&q.map.dispose(),q.map=new Gi(s.x,s.y,et),q.map.texture.name=Y.name+".shadowMap",q.camera.updateProjectionMatrix()}n.setRenderTarget(q.map),n.clear();const J=q.getViewportCount();for(let et=0;et<J;et++){const ht=q.getViewport(et);o.set(r.x*ht.x,r.y*ht.y,r.x*ht.z,r.y*ht.w),V.viewport(o),q.updateMatrices(Y,et),i=q.getFrustum(),M(b,P,q.camera,Y,this.type)}q.isPointLightShadow!==!0&&this.type===Yn&&v(q,P),q.needsUpdate=!1}f=this.type,m.needsUpdate=!1,n.setRenderTarget(y,T,O)};function v(S,b){const P=t.update(_);u.defines.VSM_SAMPLES!==S.blurSamples&&(u.defines.VSM_SAMPLES=S.blurSamples,p.defines.VSM_SAMPLES=S.blurSamples,u.needsUpdate=!0,p.needsUpdate=!0),S.mapPass===null&&(S.mapPass=new Gi(s.x,s.y)),u.uniforms.shadow_pass.value=S.map.texture,u.uniforms.resolution.value=S.mapSize,u.uniforms.radius.value=S.radius,n.setRenderTarget(S.mapPass),n.clear(),n.renderBufferDirect(b,null,P,u,_,null),p.uniforms.shadow_pass.value=S.mapPass.texture,p.uniforms.resolution.value=S.mapSize,p.uniforms.radius.value=S.radius,n.setRenderTarget(S.map),n.clear(),n.renderBufferDirect(b,null,P,p,_,null)}function x(S,b,P,y){let T=null;const O=P.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(O!==void 0)T=O;else if(T=P.isPointLight===!0?c:a,n.localClippingEnabled&&b.clipShadows===!0&&Array.isArray(b.clippingPlanes)&&b.clippingPlanes.length!==0||b.displacementMap&&b.displacementScale!==0||b.alphaMap&&b.alphaTest>0||b.map&&b.alphaTest>0){const V=T.uuid,nt=b.uuid;let I=l[V];I===void 0&&(I={},l[V]=I);let k=I[nt];k===void 0&&(k=T.clone(),I[nt]=k,b.addEventListener("dispose",R)),T=k}if(T.visible=b.visible,T.wireframe=b.wireframe,y===Yn?T.side=b.shadowSide!==null?b.shadowSide:b.side:T.side=b.shadowSide!==null?b.shadowSide:h[b.side],T.alphaMap=b.alphaMap,T.alphaTest=b.alphaTest,T.map=b.map,T.clipShadows=b.clipShadows,T.clippingPlanes=b.clippingPlanes,T.clipIntersection=b.clipIntersection,T.displacementMap=b.displacementMap,T.displacementScale=b.displacementScale,T.displacementBias=b.displacementBias,T.wireframeLinewidth=b.wireframeLinewidth,T.linewidth=b.linewidth,P.isPointLight===!0&&T.isMeshDistanceMaterial===!0){const V=n.properties.get(T);V.light=P}return T}function M(S,b,P,y,T){if(S.visible===!1)return;if(S.layers.test(b.layers)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&T===Yn)&&(!S.frustumCulled||i.intersectsObject(S))){S.modelViewMatrix.multiplyMatrices(P.matrixWorldInverse,S.matrixWorld);const nt=t.update(S),I=S.material;if(Array.isArray(I)){const k=nt.groups;for(let $=0,Y=k.length;$<Y;$++){const q=k[$],X=I[q.materialIndex];if(X&&X.visible){const J=x(S,X,y,T);S.onBeforeShadow(n,S,b,P,nt,J,q),n.renderBufferDirect(P,null,nt,J,S,q),S.onAfterShadow(n,S,b,P,nt,J,q)}}}else if(I.visible){const k=x(S,I,y,T);S.onBeforeShadow(n,S,b,P,nt,k,null),n.renderBufferDirect(P,null,nt,k,S,null),S.onAfterShadow(n,S,b,P,nt,k,null)}}const V=S.children;for(let nt=0,I=V.length;nt<I;nt++)M(V[nt],b,P,y,T)}function R(S){S.target.removeEventListener("dispose",R);for(const P in l){const y=l[P],T=S.target.uuid;T in y&&(y[T].dispose(),delete y[T])}}}function Zx(n,t,e){const i=e.isWebGL2;function s(){let L=!1;const rt=new De;let at=null;const It=new De(0,0,0,0);return{setMask:function(Rt){at!==Rt&&!L&&(n.colorMask(Rt,Rt,Rt,Rt),at=Rt)},setLocked:function(Rt){L=Rt},setClear:function(Rt,le,de,Re,$e){$e===!0&&(Rt*=Re,le*=Re,de*=Re),rt.set(Rt,le,de,Re),It.equals(rt)===!1&&(n.clearColor(Rt,le,de,Re),It.copy(rt))},reset:function(){L=!1,at=null,It.set(-1,0,0,0)}}}function r(){let L=!1,rt=null,at=null,It=null;return{setTest:function(Rt){Rt?Vt(n.DEPTH_TEST):Lt(n.DEPTH_TEST)},setMask:function(Rt){rt!==Rt&&!L&&(n.depthMask(Rt),rt=Rt)},setFunc:function(Rt){if(at!==Rt){switch(Rt){case op:n.depthFunc(n.NEVER);break;case cp:n.depthFunc(n.ALWAYS);break;case lp:n.depthFunc(n.LESS);break;case Kr:n.depthFunc(n.LEQUAL);break;case dp:n.depthFunc(n.EQUAL);break;case up:n.depthFunc(n.GEQUAL);break;case hp:n.depthFunc(n.GREATER);break;case fp:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}at=Rt}},setLocked:function(Rt){L=Rt},setClear:function(Rt){It!==Rt&&(n.clearDepth(Rt),It=Rt)},reset:function(){L=!1,rt=null,at=null,It=null}}}function o(){let L=!1,rt=null,at=null,It=null,Rt=null,le=null,de=null,Re=null,$e=null;return{setTest:function(ue){L||(ue?Vt(n.STENCIL_TEST):Lt(n.STENCIL_TEST))},setMask:function(ue){rt!==ue&&!L&&(n.stencilMask(ue),rt=ue)},setFunc:function(ue,Xe,Rn){(at!==ue||It!==Xe||Rt!==Rn)&&(n.stencilFunc(ue,Xe,Rn),at=ue,It=Xe,Rt=Rn)},setOp:function(ue,Xe,Rn){(le!==ue||de!==Xe||Re!==Rn)&&(n.stencilOp(ue,Xe,Rn),le=ue,de=Xe,Re=Rn)},setLocked:function(ue){L=ue},setClear:function(ue){$e!==ue&&(n.clearStencil(ue),$e=ue)},reset:function(){L=!1,rt=null,at=null,It=null,Rt=null,le=null,de=null,Re=null,$e=null}}}const a=new s,c=new r,l=new o,d=new WeakMap,h=new WeakMap;let u={},p={},g=new WeakMap,_=[],m=null,f=!1,v=null,x=null,M=null,R=null,S=null,b=null,P=null,y=new wt(0,0,0),T=0,O=!1,V=null,nt=null,I=null,k=null,$=null;const Y=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let q=!1,X=0;const J=n.getParameter(n.VERSION);J.indexOf("WebGL")!==-1?(X=parseFloat(/^WebGL (\d)/.exec(J)[1]),q=X>=1):J.indexOf("OpenGL ES")!==-1&&(X=parseFloat(/^OpenGL ES (\d)/.exec(J)[1]),q=X>=2);let et=null,ht={};const W=n.getParameter(n.SCISSOR_BOX),j=n.getParameter(n.VIEWPORT),dt=new De().fromArray(W),Et=new De().fromArray(j);function yt(L,rt,at,It){const Rt=new Uint8Array(4),le=n.createTexture();n.bindTexture(L,le),n.texParameteri(L,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(L,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let de=0;de<at;de++)i&&(L===n.TEXTURE_3D||L===n.TEXTURE_2D_ARRAY)?n.texImage3D(rt,0,n.RGBA,1,1,It,0,n.RGBA,n.UNSIGNED_BYTE,Rt):n.texImage2D(rt+de,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,Rt);return le}const Bt={};Bt[n.TEXTURE_2D]=yt(n.TEXTURE_2D,n.TEXTURE_2D,1),Bt[n.TEXTURE_CUBE_MAP]=yt(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),i&&(Bt[n.TEXTURE_2D_ARRAY]=yt(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Bt[n.TEXTURE_3D]=yt(n.TEXTURE_3D,n.TEXTURE_3D,1,1)),a.setClear(0,0,0,1),c.setClear(1),l.setClear(0),Vt(n.DEPTH_TEST),c.setFunc(Kr),Xt(!1),C(nl),Vt(n.CULL_FACE),xt(xi);function Vt(L){u[L]!==!0&&(n.enable(L),u[L]=!0)}function Lt(L){u[L]!==!1&&(n.disable(L),u[L]=!1)}function te(L,rt){return p[L]!==rt?(n.bindFramebuffer(L,rt),p[L]=rt,i&&(L===n.DRAW_FRAMEBUFFER&&(p[n.FRAMEBUFFER]=rt),L===n.FRAMEBUFFER&&(p[n.DRAW_FRAMEBUFFER]=rt)),!0):!1}function F(L,rt){let at=_,It=!1;if(L)if(at=g.get(rt),at===void 0&&(at=[],g.set(rt,at)),L.isWebGLMultipleRenderTargets){const Rt=L.texture;if(at.length!==Rt.length||at[0]!==n.COLOR_ATTACHMENT0){for(let le=0,de=Rt.length;le<de;le++)at[le]=n.COLOR_ATTACHMENT0+le;at.length=Rt.length,It=!0}}else at[0]!==n.COLOR_ATTACHMENT0&&(at[0]=n.COLOR_ATTACHMENT0,It=!0);else at[0]!==n.BACK&&(at[0]=n.BACK,It=!0);It&&(e.isWebGL2?n.drawBuffers(at):t.get("WEBGL_draw_buffers").drawBuffersWEBGL(at))}function We(L){return m!==L?(n.useProgram(L),m=L,!0):!1}const At={[Oi]:n.FUNC_ADD,[Xf]:n.FUNC_SUBTRACT,[qf]:n.FUNC_REVERSE_SUBTRACT};if(i)At[al]=n.MIN,At[ol]=n.MAX;else{const L=t.get("EXT_blend_minmax");L!==null&&(At[al]=L.MIN_EXT,At[ol]=L.MAX_EXT)}const kt={[Yf]:n.ZERO,[jf]:n.ONE,[Kf]:n.SRC_COLOR,[Co]:n.SRC_ALPHA,[np]:n.SRC_ALPHA_SATURATE,[tp]:n.DST_COLOR,[Jf]:n.DST_ALPHA,[Zf]:n.ONE_MINUS_SRC_COLOR,[Po]:n.ONE_MINUS_SRC_ALPHA,[ep]:n.ONE_MINUS_DST_COLOR,[Qf]:n.ONE_MINUS_DST_ALPHA,[ip]:n.CONSTANT_COLOR,[sp]:n.ONE_MINUS_CONSTANT_COLOR,[rp]:n.CONSTANT_ALPHA,[ap]:n.ONE_MINUS_CONSTANT_ALPHA};function xt(L,rt,at,It,Rt,le,de,Re,$e,ue){if(L===xi){f===!0&&(Lt(n.BLEND),f=!1);return}if(f===!1&&(Vt(n.BLEND),f=!0),L!==$f){if(L!==v||ue!==O){if((x!==Oi||S!==Oi)&&(n.blendEquation(n.FUNC_ADD),x=Oi,S=Oi),ue)switch(L){case gs:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case il:n.blendFunc(n.ONE,n.ONE);break;case sl:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case rl:n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}else switch(L){case gs:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case il:n.blendFunc(n.SRC_ALPHA,n.ONE);break;case sl:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case rl:n.blendFunc(n.ZERO,n.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}M=null,R=null,b=null,P=null,y.set(0,0,0),T=0,v=L,O=ue}return}Rt=Rt||rt,le=le||at,de=de||It,(rt!==x||Rt!==S)&&(n.blendEquationSeparate(At[rt],At[Rt]),x=rt,S=Rt),(at!==M||It!==R||le!==b||de!==P)&&(n.blendFuncSeparate(kt[at],kt[It],kt[le],kt[de]),M=at,R=It,b=le,P=de),(Re.equals(y)===!1||$e!==T)&&(n.blendColor(Re.r,Re.g,Re.b,$e),y.copy(Re),T=$e),v=L,O=!1}function me(L,rt){L.side===jn?Lt(n.CULL_FACE):Vt(n.CULL_FACE);let at=L.side===tn;rt&&(at=!at),Xt(at),L.blending===gs&&L.transparent===!1?xt(xi):xt(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),c.setFunc(L.depthFunc),c.setTest(L.depthTest),c.setMask(L.depthWrite),a.setMask(L.colorWrite);const It=L.stencilWrite;l.setTest(It),It&&(l.setMask(L.stencilWriteMask),l.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),l.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),B(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?Vt(n.SAMPLE_ALPHA_TO_COVERAGE):Lt(n.SAMPLE_ALPHA_TO_COVERAGE)}function Xt(L){V!==L&&(L?n.frontFace(n.CW):n.frontFace(n.CCW),V=L)}function C(L){L!==Vf?(Vt(n.CULL_FACE),L!==nt&&(L===nl?n.cullFace(n.BACK):L===Wf?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Lt(n.CULL_FACE),nt=L}function E(L){L!==I&&(q&&n.lineWidth(L),I=L)}function B(L,rt,at){L?(Vt(n.POLYGON_OFFSET_FILL),(k!==rt||$!==at)&&(n.polygonOffset(rt,at),k=rt,$=at)):Lt(n.POLYGON_OFFSET_FILL)}function Q(L){L?Vt(n.SCISSOR_TEST):Lt(n.SCISSOR_TEST)}function Z(L){L===void 0&&(L=n.TEXTURE0+Y-1),et!==L&&(n.activeTexture(L),et=L)}function tt(L,rt,at){at===void 0&&(et===null?at=n.TEXTURE0+Y-1:at=et);let It=ht[at];It===void 0&&(It={type:void 0,texture:void 0},ht[at]=It),(It.type!==L||It.texture!==rt)&&(et!==at&&(n.activeTexture(at),et=at),n.bindTexture(L,rt||Bt[L]),It.type=L,It.texture=rt)}function vt(){const L=ht[et];L!==void 0&&L.type!==void 0&&(n.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function ot(){try{n.compressedTexImage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function pt(){try{n.compressedTexImage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Pt(){try{n.texSubImage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function qt(){try{n.texSubImage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function K(){try{n.compressedTexSubImage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function re(){try{n.compressedTexSubImage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Jt(){try{n.texStorage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Nt(){try{n.texStorage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Tt(){try{n.texImage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function mt(){try{n.texImage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Wt(L){dt.equals(L)===!1&&(n.scissor(L.x,L.y,L.z,L.w),dt.copy(L))}function ie(L){Et.equals(L)===!1&&(n.viewport(L.x,L.y,L.z,L.w),Et.copy(L))}function xe(L,rt){let at=h.get(rt);at===void 0&&(at=new WeakMap,h.set(rt,at));let It=at.get(L);It===void 0&&(It=n.getUniformBlockIndex(rt,L.name),at.set(L,It))}function jt(L,rt){const It=h.get(rt).get(L);d.get(rt)!==It&&(n.uniformBlockBinding(rt,It,L.__bindingPointIndex),d.set(rt,It))}function it(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),i===!0&&(n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null)),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),u={},et=null,ht={},p={},g=new WeakMap,_=[],m=null,f=!1,v=null,x=null,M=null,R=null,S=null,b=null,P=null,y=new wt(0,0,0),T=0,O=!1,V=null,nt=null,I=null,k=null,$=null,dt.set(0,0,n.canvas.width,n.canvas.height),Et.set(0,0,n.canvas.width,n.canvas.height),a.reset(),c.reset(),l.reset()}return{buffers:{color:a,depth:c,stencil:l},enable:Vt,disable:Lt,bindFramebuffer:te,drawBuffers:F,useProgram:We,setBlending:xt,setMaterial:me,setFlipSided:Xt,setCullFace:C,setLineWidth:E,setPolygonOffset:B,setScissorTest:Q,activeTexture:Z,bindTexture:tt,unbindTexture:vt,compressedTexImage2D:ot,compressedTexImage3D:pt,texImage2D:Tt,texImage3D:mt,updateUBOMapping:xe,uniformBlockBinding:jt,texStorage2D:Jt,texStorage3D:Nt,texSubImage2D:Pt,texSubImage3D:qt,compressedTexSubImage2D:K,compressedTexSubImage3D:re,scissor:Wt,viewport:ie,reset:it}}function Jx(n,t,e,i,s,r,o){const a=s.isWebGL2,c=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),d=new WeakMap;let h;const u=new WeakMap;let p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(C,E){return p?new OffscreenCanvas(C,E):na("canvas")}function _(C,E,B,Q){let Z=1;if((C.width>Q||C.height>Q)&&(Z=Q/Math.max(C.width,C.height)),Z<1||E===!0)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap){const tt=E?ea:Math.floor,vt=tt(Z*C.width),ot=tt(Z*C.height);h===void 0&&(h=g(vt,ot));const pt=B?g(vt,ot):h;return pt.width=vt,pt.height=ot,pt.getContext("2d").drawImage(C,0,0,vt,ot),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+C.width+"x"+C.height+") to ("+vt+"x"+ot+")."),pt}else return"data"in C&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+C.width+"x"+C.height+")."),C;return C}function m(C){return ko(C.width)&&ko(C.height)}function f(C){return a?!1:C.wrapS!==wn||C.wrapT!==wn||C.minFilter!==je&&C.minFilter!==hn}function v(C,E){return C.generateMipmaps&&E&&C.minFilter!==je&&C.minFilter!==hn}function x(C){n.generateMipmap(C)}function M(C,E,B,Q,Z=!1){if(a===!1)return E;if(C!==null){if(n[C]!==void 0)return n[C];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let tt=E;if(E===n.RED&&(B===n.FLOAT&&(tt=n.R32F),B===n.HALF_FLOAT&&(tt=n.R16F),B===n.UNSIGNED_BYTE&&(tt=n.R8)),E===n.RED_INTEGER&&(B===n.UNSIGNED_BYTE&&(tt=n.R8UI),B===n.UNSIGNED_SHORT&&(tt=n.R16UI),B===n.UNSIGNED_INT&&(tt=n.R32UI),B===n.BYTE&&(tt=n.R8I),B===n.SHORT&&(tt=n.R16I),B===n.INT&&(tt=n.R32I)),E===n.RG&&(B===n.FLOAT&&(tt=n.RG32F),B===n.HALF_FLOAT&&(tt=n.RG16F),B===n.UNSIGNED_BYTE&&(tt=n.RG8)),E===n.RGBA){const vt=Z?Zr:oe.getTransfer(Q);B===n.FLOAT&&(tt=n.RGBA32F),B===n.HALF_FLOAT&&(tt=n.RGBA16F),B===n.UNSIGNED_BYTE&&(tt=vt===he?n.SRGB8_ALPHA8:n.RGBA8),B===n.UNSIGNED_SHORT_4_4_4_4&&(tt=n.RGBA4),B===n.UNSIGNED_SHORT_5_5_5_1&&(tt=n.RGB5_A1)}return(tt===n.R16F||tt===n.R32F||tt===n.RG16F||tt===n.RG32F||tt===n.RGBA16F||tt===n.RGBA32F)&&t.get("EXT_color_buffer_float"),tt}function R(C,E,B){return v(C,B)===!0||C.isFramebufferTexture&&C.minFilter!==je&&C.minFilter!==hn?Math.log2(Math.max(E.width,E.height))+1:C.mipmaps!==void 0&&C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?E.mipmaps.length:1}function S(C){return C===je||C===cl||C===Fa?n.NEAREST:n.LINEAR}function b(C){const E=C.target;E.removeEventListener("dispose",b),y(E),E.isVideoTexture&&d.delete(E)}function P(C){const E=C.target;E.removeEventListener("dispose",P),O(E)}function y(C){const E=i.get(C);if(E.__webglInit===void 0)return;const B=C.source,Q=u.get(B);if(Q){const Z=Q[E.__cacheKey];Z.usedTimes--,Z.usedTimes===0&&T(C),Object.keys(Q).length===0&&u.delete(B)}i.remove(C)}function T(C){const E=i.get(C);n.deleteTexture(E.__webglTexture);const B=C.source,Q=u.get(B);delete Q[E.__cacheKey],o.memory.textures--}function O(C){const E=C.texture,B=i.get(C),Q=i.get(E);if(Q.__webglTexture!==void 0&&(n.deleteTexture(Q.__webglTexture),o.memory.textures--),C.depthTexture&&C.depthTexture.dispose(),C.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(B.__webglFramebuffer[Z]))for(let tt=0;tt<B.__webglFramebuffer[Z].length;tt++)n.deleteFramebuffer(B.__webglFramebuffer[Z][tt]);else n.deleteFramebuffer(B.__webglFramebuffer[Z]);B.__webglDepthbuffer&&n.deleteRenderbuffer(B.__webglDepthbuffer[Z])}else{if(Array.isArray(B.__webglFramebuffer))for(let Z=0;Z<B.__webglFramebuffer.length;Z++)n.deleteFramebuffer(B.__webglFramebuffer[Z]);else n.deleteFramebuffer(B.__webglFramebuffer);if(B.__webglDepthbuffer&&n.deleteRenderbuffer(B.__webglDepthbuffer),B.__webglMultisampledFramebuffer&&n.deleteFramebuffer(B.__webglMultisampledFramebuffer),B.__webglColorRenderbuffer)for(let Z=0;Z<B.__webglColorRenderbuffer.length;Z++)B.__webglColorRenderbuffer[Z]&&n.deleteRenderbuffer(B.__webglColorRenderbuffer[Z]);B.__webglDepthRenderbuffer&&n.deleteRenderbuffer(B.__webglDepthRenderbuffer)}if(C.isWebGLMultipleRenderTargets)for(let Z=0,tt=E.length;Z<tt;Z++){const vt=i.get(E[Z]);vt.__webglTexture&&(n.deleteTexture(vt.__webglTexture),o.memory.textures--),i.remove(E[Z])}i.remove(E),i.remove(C)}let V=0;function nt(){V=0}function I(){const C=V;return C>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+C+" texture units while this GPU supports only "+s.maxTextures),V+=1,C}function k(C){const E=[];return E.push(C.wrapS),E.push(C.wrapT),E.push(C.wrapR||0),E.push(C.magFilter),E.push(C.minFilter),E.push(C.anisotropy),E.push(C.internalFormat),E.push(C.format),E.push(C.type),E.push(C.generateMipmaps),E.push(C.premultiplyAlpha),E.push(C.flipY),E.push(C.unpackAlignment),E.push(C.colorSpace),E.join()}function $(C,E){const B=i.get(C);if(C.isVideoTexture&&me(C),C.isRenderTargetTexture===!1&&C.version>0&&B.__version!==C.version){const Q=C.image;if(Q===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Q.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{dt(B,C,E);return}}e.bindTexture(n.TEXTURE_2D,B.__webglTexture,n.TEXTURE0+E)}function Y(C,E){const B=i.get(C);if(C.version>0&&B.__version!==C.version){dt(B,C,E);return}e.bindTexture(n.TEXTURE_2D_ARRAY,B.__webglTexture,n.TEXTURE0+E)}function q(C,E){const B=i.get(C);if(C.version>0&&B.__version!==C.version){dt(B,C,E);return}e.bindTexture(n.TEXTURE_3D,B.__webglTexture,n.TEXTURE0+E)}function X(C,E){const B=i.get(C);if(C.version>0&&B.__version!==C.version){Et(B,C,E);return}e.bindTexture(n.TEXTURE_CUBE_MAP,B.__webglTexture,n.TEXTURE0+E)}const J={[Do]:n.REPEAT,[wn]:n.CLAMP_TO_EDGE,[Uo]:n.MIRRORED_REPEAT},et={[je]:n.NEAREST,[cl]:n.NEAREST_MIPMAP_NEAREST,[Fa]:n.NEAREST_MIPMAP_LINEAR,[hn]:n.LINEAR,[yp]:n.LINEAR_MIPMAP_NEAREST,[Zs]:n.LINEAR_MIPMAP_LINEAR},ht={[Dp]:n.NEVER,[zp]:n.ALWAYS,[Up]:n.LESS,[Xu]:n.LEQUAL,[Np]:n.EQUAL,[Fp]:n.GEQUAL,[Op]:n.GREATER,[kp]:n.NOTEQUAL};function W(C,E,B){if(B?(n.texParameteri(C,n.TEXTURE_WRAP_S,J[E.wrapS]),n.texParameteri(C,n.TEXTURE_WRAP_T,J[E.wrapT]),(C===n.TEXTURE_3D||C===n.TEXTURE_2D_ARRAY)&&n.texParameteri(C,n.TEXTURE_WRAP_R,J[E.wrapR]),n.texParameteri(C,n.TEXTURE_MAG_FILTER,et[E.magFilter]),n.texParameteri(C,n.TEXTURE_MIN_FILTER,et[E.minFilter])):(n.texParameteri(C,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(C,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE),(C===n.TEXTURE_3D||C===n.TEXTURE_2D_ARRAY)&&n.texParameteri(C,n.TEXTURE_WRAP_R,n.CLAMP_TO_EDGE),(E.wrapS!==wn||E.wrapT!==wn)&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),n.texParameteri(C,n.TEXTURE_MAG_FILTER,S(E.magFilter)),n.texParameteri(C,n.TEXTURE_MIN_FILTER,S(E.minFilter)),E.minFilter!==je&&E.minFilter!==hn&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),E.compareFunction&&(n.texParameteri(C,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(C,n.TEXTURE_COMPARE_FUNC,ht[E.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){const Q=t.get("EXT_texture_filter_anisotropic");if(E.magFilter===je||E.minFilter!==Fa&&E.minFilter!==Zs||E.type===gi&&t.has("OES_texture_float_linear")===!1||a===!1&&E.type===Js&&t.has("OES_texture_half_float_linear")===!1)return;(E.anisotropy>1||i.get(E).__currentAnisotropy)&&(n.texParameterf(C,Q.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,s.getMaxAnisotropy())),i.get(E).__currentAnisotropy=E.anisotropy)}}function j(C,E){let B=!1;C.__webglInit===void 0&&(C.__webglInit=!0,E.addEventListener("dispose",b));const Q=E.source;let Z=u.get(Q);Z===void 0&&(Z={},u.set(Q,Z));const tt=k(E);if(tt!==C.__cacheKey){Z[tt]===void 0&&(Z[tt]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,B=!0),Z[tt].usedTimes++;const vt=Z[C.__cacheKey];vt!==void 0&&(Z[C.__cacheKey].usedTimes--,vt.usedTimes===0&&T(E)),C.__cacheKey=tt,C.__webglTexture=Z[tt].texture}return B}function dt(C,E,B){let Q=n.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(Q=n.TEXTURE_2D_ARRAY),E.isData3DTexture&&(Q=n.TEXTURE_3D);const Z=j(C,E),tt=E.source;e.bindTexture(Q,C.__webglTexture,n.TEXTURE0+B);const vt=i.get(tt);if(tt.version!==vt.__version||Z===!0){e.activeTexture(n.TEXTURE0+B);const ot=oe.getPrimaries(oe.workingColorSpace),pt=E.colorSpace===mn?null:oe.getPrimaries(E.colorSpace),Pt=E.colorSpace===mn||ot===pt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,E.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,E.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Pt);const qt=f(E)&&m(E.image)===!1;let K=_(E.image,qt,!1,s.maxTextureSize);K=Xt(E,K);const re=m(K)||a,Jt=r.convert(E.format,E.colorSpace);let Nt=r.convert(E.type),Tt=M(E.internalFormat,Jt,Nt,E.colorSpace,E.isVideoTexture);W(Q,E,re);let mt;const Wt=E.mipmaps,ie=a&&E.isVideoTexture!==!0&&Tt!==Vu,xe=vt.__version===void 0||Z===!0,jt=R(E,K,re);if(E.isDepthTexture)Tt=n.DEPTH_COMPONENT,a?E.type===gi?Tt=n.DEPTH_COMPONENT32F:E.type===mi?Tt=n.DEPTH_COMPONENT24:E.type===zi?Tt=n.DEPTH24_STENCIL8:Tt=n.DEPTH_COMPONENT16:E.type===gi&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),E.format===Bi&&Tt===n.DEPTH_COMPONENT&&E.type!==fc&&E.type!==mi&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),E.type=mi,Nt=r.convert(E.type)),E.format===ws&&Tt===n.DEPTH_COMPONENT&&(Tt=n.DEPTH_STENCIL,E.type!==zi&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),E.type=zi,Nt=r.convert(E.type))),xe&&(ie?e.texStorage2D(n.TEXTURE_2D,1,Tt,K.width,K.height):e.texImage2D(n.TEXTURE_2D,0,Tt,K.width,K.height,0,Jt,Nt,null));else if(E.isDataTexture)if(Wt.length>0&&re){ie&&xe&&e.texStorage2D(n.TEXTURE_2D,jt,Tt,Wt[0].width,Wt[0].height);for(let it=0,L=Wt.length;it<L;it++)mt=Wt[it],ie?e.texSubImage2D(n.TEXTURE_2D,it,0,0,mt.width,mt.height,Jt,Nt,mt.data):e.texImage2D(n.TEXTURE_2D,it,Tt,mt.width,mt.height,0,Jt,Nt,mt.data);E.generateMipmaps=!1}else ie?(xe&&e.texStorage2D(n.TEXTURE_2D,jt,Tt,K.width,K.height),e.texSubImage2D(n.TEXTURE_2D,0,0,0,K.width,K.height,Jt,Nt,K.data)):e.texImage2D(n.TEXTURE_2D,0,Tt,K.width,K.height,0,Jt,Nt,K.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){ie&&xe&&e.texStorage3D(n.TEXTURE_2D_ARRAY,jt,Tt,Wt[0].width,Wt[0].height,K.depth);for(let it=0,L=Wt.length;it<L;it++)mt=Wt[it],E.format!==Tn?Jt!==null?ie?e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,it,0,0,0,mt.width,mt.height,K.depth,Jt,mt.data,0,0):e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,it,Tt,mt.width,mt.height,K.depth,0,mt.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ie?e.texSubImage3D(n.TEXTURE_2D_ARRAY,it,0,0,0,mt.width,mt.height,K.depth,Jt,Nt,mt.data):e.texImage3D(n.TEXTURE_2D_ARRAY,it,Tt,mt.width,mt.height,K.depth,0,Jt,Nt,mt.data)}else{ie&&xe&&e.texStorage2D(n.TEXTURE_2D,jt,Tt,Wt[0].width,Wt[0].height);for(let it=0,L=Wt.length;it<L;it++)mt=Wt[it],E.format!==Tn?Jt!==null?ie?e.compressedTexSubImage2D(n.TEXTURE_2D,it,0,0,mt.width,mt.height,Jt,mt.data):e.compressedTexImage2D(n.TEXTURE_2D,it,Tt,mt.width,mt.height,0,mt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ie?e.texSubImage2D(n.TEXTURE_2D,it,0,0,mt.width,mt.height,Jt,Nt,mt.data):e.texImage2D(n.TEXTURE_2D,it,Tt,mt.width,mt.height,0,Jt,Nt,mt.data)}else if(E.isDataArrayTexture)ie?(xe&&e.texStorage3D(n.TEXTURE_2D_ARRAY,jt,Tt,K.width,K.height,K.depth),e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,K.width,K.height,K.depth,Jt,Nt,K.data)):e.texImage3D(n.TEXTURE_2D_ARRAY,0,Tt,K.width,K.height,K.depth,0,Jt,Nt,K.data);else if(E.isData3DTexture)ie?(xe&&e.texStorage3D(n.TEXTURE_3D,jt,Tt,K.width,K.height,K.depth),e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,K.width,K.height,K.depth,Jt,Nt,K.data)):e.texImage3D(n.TEXTURE_3D,0,Tt,K.width,K.height,K.depth,0,Jt,Nt,K.data);else if(E.isFramebufferTexture){if(xe)if(ie)e.texStorage2D(n.TEXTURE_2D,jt,Tt,K.width,K.height);else{let it=K.width,L=K.height;for(let rt=0;rt<jt;rt++)e.texImage2D(n.TEXTURE_2D,rt,Tt,it,L,0,Jt,Nt,null),it>>=1,L>>=1}}else if(Wt.length>0&&re){ie&&xe&&e.texStorage2D(n.TEXTURE_2D,jt,Tt,Wt[0].width,Wt[0].height);for(let it=0,L=Wt.length;it<L;it++)mt=Wt[it],ie?e.texSubImage2D(n.TEXTURE_2D,it,0,0,Jt,Nt,mt):e.texImage2D(n.TEXTURE_2D,it,Tt,Jt,Nt,mt);E.generateMipmaps=!1}else ie?(xe&&e.texStorage2D(n.TEXTURE_2D,jt,Tt,K.width,K.height),e.texSubImage2D(n.TEXTURE_2D,0,0,0,Jt,Nt,K)):e.texImage2D(n.TEXTURE_2D,0,Tt,Jt,Nt,K);v(E,re)&&x(Q),vt.__version=tt.version,E.onUpdate&&E.onUpdate(E)}C.__version=E.version}function Et(C,E,B){if(E.image.length!==6)return;const Q=j(C,E),Z=E.source;e.bindTexture(n.TEXTURE_CUBE_MAP,C.__webglTexture,n.TEXTURE0+B);const tt=i.get(Z);if(Z.version!==tt.__version||Q===!0){e.activeTexture(n.TEXTURE0+B);const vt=oe.getPrimaries(oe.workingColorSpace),ot=E.colorSpace===mn?null:oe.getPrimaries(E.colorSpace),pt=E.colorSpace===mn||vt===ot?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,E.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,E.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,pt);const Pt=E.isCompressedTexture||E.image[0].isCompressedTexture,qt=E.image[0]&&E.image[0].isDataTexture,K=[];for(let it=0;it<6;it++)!Pt&&!qt?K[it]=_(E.image[it],!1,!0,s.maxCubemapSize):K[it]=qt?E.image[it].image:E.image[it],K[it]=Xt(E,K[it]);const re=K[0],Jt=m(re)||a,Nt=r.convert(E.format,E.colorSpace),Tt=r.convert(E.type),mt=M(E.internalFormat,Nt,Tt,E.colorSpace),Wt=a&&E.isVideoTexture!==!0,ie=tt.__version===void 0||Q===!0;let xe=R(E,re,Jt);W(n.TEXTURE_CUBE_MAP,E,Jt);let jt;if(Pt){Wt&&ie&&e.texStorage2D(n.TEXTURE_CUBE_MAP,xe,mt,re.width,re.height);for(let it=0;it<6;it++){jt=K[it].mipmaps;for(let L=0;L<jt.length;L++){const rt=jt[L];E.format!==Tn?Nt!==null?Wt?e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+it,L,0,0,rt.width,rt.height,Nt,rt.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+it,L,mt,rt.width,rt.height,0,rt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Wt?e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+it,L,0,0,rt.width,rt.height,Nt,Tt,rt.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+it,L,mt,rt.width,rt.height,0,Nt,Tt,rt.data)}}}else{jt=E.mipmaps,Wt&&ie&&(jt.length>0&&xe++,e.texStorage2D(n.TEXTURE_CUBE_MAP,xe,mt,K[0].width,K[0].height));for(let it=0;it<6;it++)if(qt){Wt?e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+it,0,0,0,K[it].width,K[it].height,Nt,Tt,K[it].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+it,0,mt,K[it].width,K[it].height,0,Nt,Tt,K[it].data);for(let L=0;L<jt.length;L++){const at=jt[L].image[it].image;Wt?e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+it,L+1,0,0,at.width,at.height,Nt,Tt,at.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+it,L+1,mt,at.width,at.height,0,Nt,Tt,at.data)}}else{Wt?e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+it,0,0,0,Nt,Tt,K[it]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+it,0,mt,Nt,Tt,K[it]);for(let L=0;L<jt.length;L++){const rt=jt[L];Wt?e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+it,L+1,0,0,Nt,Tt,rt.image[it]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+it,L+1,mt,Nt,Tt,rt.image[it])}}}v(E,Jt)&&x(n.TEXTURE_CUBE_MAP),tt.__version=Z.version,E.onUpdate&&E.onUpdate(E)}C.__version=E.version}function yt(C,E,B,Q,Z,tt){const vt=r.convert(B.format,B.colorSpace),ot=r.convert(B.type),pt=M(B.internalFormat,vt,ot,B.colorSpace);if(!i.get(E).__hasExternalTextures){const qt=Math.max(1,E.width>>tt),K=Math.max(1,E.height>>tt);Z===n.TEXTURE_3D||Z===n.TEXTURE_2D_ARRAY?e.texImage3D(Z,tt,pt,qt,K,E.depth,0,vt,ot,null):e.texImage2D(Z,tt,pt,qt,K,0,vt,ot,null)}e.bindFramebuffer(n.FRAMEBUFFER,C),xt(E)?c.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Q,Z,i.get(B).__webglTexture,0,kt(E)):(Z===n.TEXTURE_2D||Z>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&Z<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,Q,Z,i.get(B).__webglTexture,tt),e.bindFramebuffer(n.FRAMEBUFFER,null)}function Bt(C,E,B){if(n.bindRenderbuffer(n.RENDERBUFFER,C),E.depthBuffer&&!E.stencilBuffer){let Q=a===!0?n.DEPTH_COMPONENT24:n.DEPTH_COMPONENT16;if(B||xt(E)){const Z=E.depthTexture;Z&&Z.isDepthTexture&&(Z.type===gi?Q=n.DEPTH_COMPONENT32F:Z.type===mi&&(Q=n.DEPTH_COMPONENT24));const tt=kt(E);xt(E)?c.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,tt,Q,E.width,E.height):n.renderbufferStorageMultisample(n.RENDERBUFFER,tt,Q,E.width,E.height)}else n.renderbufferStorage(n.RENDERBUFFER,Q,E.width,E.height);n.framebufferRenderbuffer(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.RENDERBUFFER,C)}else if(E.depthBuffer&&E.stencilBuffer){const Q=kt(E);B&&xt(E)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Q,n.DEPTH24_STENCIL8,E.width,E.height):xt(E)?c.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Q,n.DEPTH24_STENCIL8,E.width,E.height):n.renderbufferStorage(n.RENDERBUFFER,n.DEPTH_STENCIL,E.width,E.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.RENDERBUFFER,C)}else{const Q=E.isWebGLMultipleRenderTargets===!0?E.texture:[E.texture];for(let Z=0;Z<Q.length;Z++){const tt=Q[Z],vt=r.convert(tt.format,tt.colorSpace),ot=r.convert(tt.type),pt=M(tt.internalFormat,vt,ot,tt.colorSpace),Pt=kt(E);B&&xt(E)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Pt,pt,E.width,E.height):xt(E)?c.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Pt,pt,E.width,E.height):n.renderbufferStorage(n.RENDERBUFFER,pt,E.width,E.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Vt(C,E){if(E&&E.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(n.FRAMEBUFFER,C),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!i.get(E.depthTexture).__webglTexture||E.depthTexture.image.width!==E.width||E.depthTexture.image.height!==E.height)&&(E.depthTexture.image.width=E.width,E.depthTexture.image.height=E.height,E.depthTexture.needsUpdate=!0),$(E.depthTexture,0);const Q=i.get(E.depthTexture).__webglTexture,Z=kt(E);if(E.depthTexture.format===Bi)xt(E)?c.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,Q,0,Z):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,Q,0);else if(E.depthTexture.format===ws)xt(E)?c.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,Q,0,Z):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,Q,0);else throw new Error("Unknown depthTexture format")}function Lt(C){const E=i.get(C),B=C.isWebGLCubeRenderTarget===!0;if(C.depthTexture&&!E.__autoAllocateDepthBuffer){if(B)throw new Error("target.depthTexture not supported in Cube render targets");Vt(E.__webglFramebuffer,C)}else if(B){E.__webglDepthbuffer=[];for(let Q=0;Q<6;Q++)e.bindFramebuffer(n.FRAMEBUFFER,E.__webglFramebuffer[Q]),E.__webglDepthbuffer[Q]=n.createRenderbuffer(),Bt(E.__webglDepthbuffer[Q],C,!1)}else e.bindFramebuffer(n.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer=n.createRenderbuffer(),Bt(E.__webglDepthbuffer,C,!1);e.bindFramebuffer(n.FRAMEBUFFER,null)}function te(C,E,B){const Q=i.get(C);E!==void 0&&yt(Q.__webglFramebuffer,C,C.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),B!==void 0&&Lt(C)}function F(C){const E=C.texture,B=i.get(C),Q=i.get(E);C.addEventListener("dispose",P),C.isWebGLMultipleRenderTargets!==!0&&(Q.__webglTexture===void 0&&(Q.__webglTexture=n.createTexture()),Q.__version=E.version,o.memory.textures++);const Z=C.isWebGLCubeRenderTarget===!0,tt=C.isWebGLMultipleRenderTargets===!0,vt=m(C)||a;if(Z){B.__webglFramebuffer=[];for(let ot=0;ot<6;ot++)if(a&&E.mipmaps&&E.mipmaps.length>0){B.__webglFramebuffer[ot]=[];for(let pt=0;pt<E.mipmaps.length;pt++)B.__webglFramebuffer[ot][pt]=n.createFramebuffer()}else B.__webglFramebuffer[ot]=n.createFramebuffer()}else{if(a&&E.mipmaps&&E.mipmaps.length>0){B.__webglFramebuffer=[];for(let ot=0;ot<E.mipmaps.length;ot++)B.__webglFramebuffer[ot]=n.createFramebuffer()}else B.__webglFramebuffer=n.createFramebuffer();if(tt)if(s.drawBuffers){const ot=C.texture;for(let pt=0,Pt=ot.length;pt<Pt;pt++){const qt=i.get(ot[pt]);qt.__webglTexture===void 0&&(qt.__webglTexture=n.createTexture(),o.memory.textures++)}}else console.warn("THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.");if(a&&C.samples>0&&xt(C)===!1){const ot=tt?E:[E];B.__webglMultisampledFramebuffer=n.createFramebuffer(),B.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,B.__webglMultisampledFramebuffer);for(let pt=0;pt<ot.length;pt++){const Pt=ot[pt];B.__webglColorRenderbuffer[pt]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,B.__webglColorRenderbuffer[pt]);const qt=r.convert(Pt.format,Pt.colorSpace),K=r.convert(Pt.type),re=M(Pt.internalFormat,qt,K,Pt.colorSpace,C.isXRRenderTarget===!0),Jt=kt(C);n.renderbufferStorageMultisample(n.RENDERBUFFER,Jt,re,C.width,C.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+pt,n.RENDERBUFFER,B.__webglColorRenderbuffer[pt])}n.bindRenderbuffer(n.RENDERBUFFER,null),C.depthBuffer&&(B.__webglDepthRenderbuffer=n.createRenderbuffer(),Bt(B.__webglDepthRenderbuffer,C,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(Z){e.bindTexture(n.TEXTURE_CUBE_MAP,Q.__webglTexture),W(n.TEXTURE_CUBE_MAP,E,vt);for(let ot=0;ot<6;ot++)if(a&&E.mipmaps&&E.mipmaps.length>0)for(let pt=0;pt<E.mipmaps.length;pt++)yt(B.__webglFramebuffer[ot][pt],C,E,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ot,pt);else yt(B.__webglFramebuffer[ot],C,E,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ot,0);v(E,vt)&&x(n.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(tt){const ot=C.texture;for(let pt=0,Pt=ot.length;pt<Pt;pt++){const qt=ot[pt],K=i.get(qt);e.bindTexture(n.TEXTURE_2D,K.__webglTexture),W(n.TEXTURE_2D,qt,vt),yt(B.__webglFramebuffer,C,qt,n.COLOR_ATTACHMENT0+pt,n.TEXTURE_2D,0),v(qt,vt)&&x(n.TEXTURE_2D)}e.unbindTexture()}else{let ot=n.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(a?ot=C.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY:console.error("THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.")),e.bindTexture(ot,Q.__webglTexture),W(ot,E,vt),a&&E.mipmaps&&E.mipmaps.length>0)for(let pt=0;pt<E.mipmaps.length;pt++)yt(B.__webglFramebuffer[pt],C,E,n.COLOR_ATTACHMENT0,ot,pt);else yt(B.__webglFramebuffer,C,E,n.COLOR_ATTACHMENT0,ot,0);v(E,vt)&&x(ot),e.unbindTexture()}C.depthBuffer&&Lt(C)}function We(C){const E=m(C)||a,B=C.isWebGLMultipleRenderTargets===!0?C.texture:[C.texture];for(let Q=0,Z=B.length;Q<Z;Q++){const tt=B[Q];if(v(tt,E)){const vt=C.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:n.TEXTURE_2D,ot=i.get(tt).__webglTexture;e.bindTexture(vt,ot),x(vt),e.unbindTexture()}}}function At(C){if(a&&C.samples>0&&xt(C)===!1){const E=C.isWebGLMultipleRenderTargets?C.texture:[C.texture],B=C.width,Q=C.height;let Z=n.COLOR_BUFFER_BIT;const tt=[],vt=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ot=i.get(C),pt=C.isWebGLMultipleRenderTargets===!0;if(pt)for(let Pt=0;Pt<E.length;Pt++)e.bindFramebuffer(n.FRAMEBUFFER,ot.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Pt,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,ot.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Pt,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,ot.__webglMultisampledFramebuffer),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,ot.__webglFramebuffer);for(let Pt=0;Pt<E.length;Pt++){tt.push(n.COLOR_ATTACHMENT0+Pt),C.depthBuffer&&tt.push(vt);const qt=ot.__ignoreDepthValues!==void 0?ot.__ignoreDepthValues:!1;if(qt===!1&&(C.depthBuffer&&(Z|=n.DEPTH_BUFFER_BIT),C.stencilBuffer&&(Z|=n.STENCIL_BUFFER_BIT)),pt&&n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,ot.__webglColorRenderbuffer[Pt]),qt===!0&&(n.invalidateFramebuffer(n.READ_FRAMEBUFFER,[vt]),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[vt])),pt){const K=i.get(E[Pt]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,K,0)}n.blitFramebuffer(0,0,B,Q,0,0,B,Q,Z,n.NEAREST),l&&n.invalidateFramebuffer(n.READ_FRAMEBUFFER,tt)}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),pt)for(let Pt=0;Pt<E.length;Pt++){e.bindFramebuffer(n.FRAMEBUFFER,ot.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Pt,n.RENDERBUFFER,ot.__webglColorRenderbuffer[Pt]);const qt=i.get(E[Pt]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,ot.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Pt,n.TEXTURE_2D,qt,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,ot.__webglMultisampledFramebuffer)}}function kt(C){return Math.min(s.maxSamples,C.samples)}function xt(C){const E=i.get(C);return a&&C.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function me(C){const E=o.render.frame;d.get(C)!==E&&(d.set(C,E),C.update())}function Xt(C,E){const B=C.colorSpace,Q=C.format,Z=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||C.format===Oo||B!==ii&&B!==mn&&(oe.getTransfer(B)===he?a===!1?t.has("EXT_sRGB")===!0&&Q===Tn?(C.format=Oo,C.minFilter=hn,C.generateMipmaps=!1):E=Yu.sRGBToLinear(E):(Q!==Tn||Z!==Mi)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",B)),E}this.allocateTextureUnit=I,this.resetTextureUnits=nt,this.setTexture2D=$,this.setTexture2DArray=Y,this.setTexture3D=q,this.setTextureCube=X,this.rebindTextures=te,this.setupRenderTarget=F,this.updateRenderTargetMipmap=We,this.updateMultisampleRenderTarget=At,this.setupDepthRenderbuffer=Lt,this.setupFrameBufferTexture=yt,this.useMultisampledRTT=xt}function Qx(n,t,e){const i=e.isWebGL2;function s(r,o=mn){let a;const c=oe.getTransfer(o);if(r===Mi)return n.UNSIGNED_BYTE;if(r===Fu)return n.UNSIGNED_SHORT_4_4_4_4;if(r===zu)return n.UNSIGNED_SHORT_5_5_5_1;if(r===Sp)return n.BYTE;if(r===Ep)return n.SHORT;if(r===fc)return n.UNSIGNED_SHORT;if(r===ku)return n.INT;if(r===mi)return n.UNSIGNED_INT;if(r===gi)return n.FLOAT;if(r===Js)return i?n.HALF_FLOAT:(a=t.get("OES_texture_half_float"),a!==null?a.HALF_FLOAT_OES:null);if(r===wp)return n.ALPHA;if(r===Tn)return n.RGBA;if(r===Tp)return n.LUMINANCE;if(r===bp)return n.LUMINANCE_ALPHA;if(r===Bi)return n.DEPTH_COMPONENT;if(r===ws)return n.DEPTH_STENCIL;if(r===Oo)return a=t.get("EXT_sRGB"),a!==null?a.SRGB_ALPHA_EXT:null;if(r===Ap)return n.RED;if(r===Bu)return n.RED_INTEGER;if(r===Rp)return n.RG;if(r===Hu)return n.RG_INTEGER;if(r===Gu)return n.RGBA_INTEGER;if(r===za||r===Ba||r===Ha||r===Ga)if(c===he)if(a=t.get("WEBGL_compressed_texture_s3tc_srgb"),a!==null){if(r===za)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(r===Ba)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(r===Ha)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(r===Ga)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(a=t.get("WEBGL_compressed_texture_s3tc"),a!==null){if(r===za)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(r===Ba)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(r===Ha)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(r===Ga)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(r===ll||r===dl||r===ul||r===hl)if(a=t.get("WEBGL_compressed_texture_pvrtc"),a!==null){if(r===ll)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(r===dl)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(r===ul)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(r===hl)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(r===Vu)return a=t.get("WEBGL_compressed_texture_etc1"),a!==null?a.COMPRESSED_RGB_ETC1_WEBGL:null;if(r===fl||r===pl)if(a=t.get("WEBGL_compressed_texture_etc"),a!==null){if(r===fl)return c===he?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(r===pl)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(r===ml||r===gl||r===_l||r===xl||r===vl||r===Ml||r===yl||r===Sl||r===El||r===wl||r===Tl||r===bl||r===Al||r===Rl)if(a=t.get("WEBGL_compressed_texture_astc"),a!==null){if(r===ml)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(r===gl)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(r===_l)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(r===xl)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(r===vl)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(r===Ml)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(r===yl)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(r===Sl)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(r===El)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(r===wl)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(r===Tl)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(r===bl)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(r===Al)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(r===Rl)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(r===Va||r===Cl||r===Pl)if(a=t.get("EXT_texture_compression_bptc"),a!==null){if(r===Va)return c===he?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(r===Cl)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(r===Pl)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(r===Cp||r===Ll||r===Il||r===Dl)if(a=t.get("EXT_texture_compression_rgtc"),a!==null){if(r===Va)return a.COMPRESSED_RED_RGTC1_EXT;if(r===Ll)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(r===Il)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(r===Dl)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return r===zi?i?n.UNSIGNED_INT_24_8:(a=t.get("WEBGL_depth_texture"),a!==null?a.UNSIGNED_INT_24_8_WEBGL:null):n[r]!==void 0?n[r]:null}return{convert:s}}class tv extends pn{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class se extends Ue{constructor(){super(),this.isGroup=!0,this.type="Group"}}const ev={type:"move"};class fo{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new se,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new se,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new se,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let s=null,r=null,o=null;const a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){o=!0;for(const _ of t.hand.values()){const m=e.getJointPose(_,i),f=this._getHandJoint(l,_);m!==null&&(f.matrix.fromArray(m.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=m.radius),f.visible=m!==null}const d=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],u=d.position.distanceTo(h.position),p=.02,g=.005;l.inputState.pinching&&u>p+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&u<=p-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(ev)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const i=new se;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}}class nv extends Ps{constructor(t,e){super();const i=this;let s=null,r=1,o=null,a="local-floor",c=1,l=null,d=null,h=null,u=null,p=null,g=null;const _=e.getContextAttributes();let m=null,f=null;const v=[],x=[],M=new St;let R=null;const S=new pn;S.layers.enable(1),S.viewport=new De;const b=new pn;b.layers.enable(2),b.viewport=new De;const P=[S,b],y=new tv;y.layers.enable(1),y.layers.enable(2);let T=null,O=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(W){let j=v[W];return j===void 0&&(j=new fo,v[W]=j),j.getTargetRaySpace()},this.getControllerGrip=function(W){let j=v[W];return j===void 0&&(j=new fo,v[W]=j),j.getGripSpace()},this.getHand=function(W){let j=v[W];return j===void 0&&(j=new fo,v[W]=j),j.getHandSpace()};function V(W){const j=x.indexOf(W.inputSource);if(j===-1)return;const dt=v[j];dt!==void 0&&(dt.update(W.inputSource,W.frame,l||o),dt.dispatchEvent({type:W.type,data:W.inputSource}))}function nt(){s.removeEventListener("select",V),s.removeEventListener("selectstart",V),s.removeEventListener("selectend",V),s.removeEventListener("squeeze",V),s.removeEventListener("squeezestart",V),s.removeEventListener("squeezeend",V),s.removeEventListener("end",nt),s.removeEventListener("inputsourceschange",I);for(let W=0;W<v.length;W++){const j=x[W];j!==null&&(x[W]=null,v[W].disconnect(j))}T=null,O=null,t.setRenderTarget(m),p=null,u=null,h=null,s=null,f=null,ht.stop(),i.isPresenting=!1,t.setPixelRatio(R),t.setSize(M.width,M.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(W){r=W,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(W){a=W,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(W){l=W},this.getBaseLayer=function(){return u!==null?u:p},this.getBinding=function(){return h},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(W){if(s=W,s!==null){if(m=t.getRenderTarget(),s.addEventListener("select",V),s.addEventListener("selectstart",V),s.addEventListener("selectend",V),s.addEventListener("squeeze",V),s.addEventListener("squeezestart",V),s.addEventListener("squeezeend",V),s.addEventListener("end",nt),s.addEventListener("inputsourceschange",I),_.xrCompatible!==!0&&await e.makeXRCompatible(),R=t.getPixelRatio(),t.getSize(M),s.renderState.layers===void 0||t.capabilities.isWebGL2===!1){const j={antialias:s.renderState.layers===void 0?_.antialias:!0,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,e,j),s.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),f=new Gi(p.framebufferWidth,p.framebufferHeight,{format:Tn,type:Mi,colorSpace:t.outputColorSpace,stencilBuffer:_.stencil})}else{let j=null,dt=null,Et=null;_.depth&&(Et=_.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,j=_.stencil?ws:Bi,dt=_.stencil?zi:mi);const yt={colorFormat:e.RGBA8,depthFormat:Et,scaleFactor:r};h=new XRWebGLBinding(s,e),u=h.createProjectionLayer(yt),s.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),f=new Gi(u.textureWidth,u.textureHeight,{format:Tn,type:Mi,depthTexture:new ah(u.textureWidth,u.textureHeight,dt,void 0,void 0,void 0,void 0,void 0,void 0,j),stencilBuffer:_.stencil,colorSpace:t.outputColorSpace,samples:_.antialias?4:0});const Bt=t.properties.get(f);Bt.__ignoreDepthValues=u.ignoreDepthValues}f.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),ht.setContext(s),ht.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode};function I(W){for(let j=0;j<W.removed.length;j++){const dt=W.removed[j],Et=x.indexOf(dt);Et>=0&&(x[Et]=null,v[Et].disconnect(dt))}for(let j=0;j<W.added.length;j++){const dt=W.added[j];let Et=x.indexOf(dt);if(Et===-1){for(let Bt=0;Bt<v.length;Bt++)if(Bt>=x.length){x.push(dt),Et=Bt;break}else if(x[Bt]===null){x[Bt]=dt,Et=Bt;break}if(Et===-1)break}const yt=v[Et];yt&&yt.connect(dt)}}const k=new D,$=new D;function Y(W,j,dt){k.setFromMatrixPosition(j.matrixWorld),$.setFromMatrixPosition(dt.matrixWorld);const Et=k.distanceTo($),yt=j.projectionMatrix.elements,Bt=dt.projectionMatrix.elements,Vt=yt[14]/(yt[10]-1),Lt=yt[14]/(yt[10]+1),te=(yt[9]+1)/yt[5],F=(yt[9]-1)/yt[5],We=(yt[8]-1)/yt[0],At=(Bt[8]+1)/Bt[0],kt=Vt*We,xt=Vt*At,me=Et/(-We+At),Xt=me*-We;j.matrixWorld.decompose(W.position,W.quaternion,W.scale),W.translateX(Xt),W.translateZ(me),W.matrixWorld.compose(W.position,W.quaternion,W.scale),W.matrixWorldInverse.copy(W.matrixWorld).invert();const C=Vt+me,E=Lt+me,B=kt-Xt,Q=xt+(Et-Xt),Z=te*Lt/E*C,tt=F*Lt/E*C;W.projectionMatrix.makePerspective(B,Q,Z,tt,C,E),W.projectionMatrixInverse.copy(W.projectionMatrix).invert()}function q(W,j){j===null?W.matrixWorld.copy(W.matrix):W.matrixWorld.multiplyMatrices(j.matrixWorld,W.matrix),W.matrixWorldInverse.copy(W.matrixWorld).invert()}this.updateCamera=function(W){if(s===null)return;y.near=b.near=S.near=W.near,y.far=b.far=S.far=W.far,(T!==y.near||O!==y.far)&&(s.updateRenderState({depthNear:y.near,depthFar:y.far}),T=y.near,O=y.far);const j=W.parent,dt=y.cameras;q(y,j);for(let Et=0;Et<dt.length;Et++)q(dt[Et],j);dt.length===2?Y(y,S,b):y.projectionMatrix.copy(S.projectionMatrix),X(W,y,j)};function X(W,j,dt){dt===null?W.matrix.copy(j.matrixWorld):(W.matrix.copy(dt.matrixWorld),W.matrix.invert(),W.matrix.multiply(j.matrixWorld)),W.matrix.decompose(W.position,W.quaternion,W.scale),W.updateMatrixWorld(!0),W.projectionMatrix.copy(j.projectionMatrix),W.projectionMatrixInverse.copy(j.projectionMatrixInverse),W.isPerspectiveCamera&&(W.fov=Qs*2*Math.atan(1/W.projectionMatrix.elements[5]),W.zoom=1)}this.getCamera=function(){return y},this.getFoveation=function(){if(!(u===null&&p===null))return c},this.setFoveation=function(W){c=W,u!==null&&(u.fixedFoveation=W),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=W)};let J=null;function et(W,j){if(d=j.getViewerPose(l||o),g=j,d!==null){const dt=d.views;p!==null&&(t.setRenderTargetFramebuffer(f,p.framebuffer),t.setRenderTarget(f));let Et=!1;dt.length!==y.cameras.length&&(y.cameras.length=0,Et=!0);for(let yt=0;yt<dt.length;yt++){const Bt=dt[yt];let Vt=null;if(p!==null)Vt=p.getViewport(Bt);else{const te=h.getViewSubImage(u,Bt);Vt=te.viewport,yt===0&&(t.setRenderTargetTextures(f,te.colorTexture,u.ignoreDepthValues?void 0:te.depthStencilTexture),t.setRenderTarget(f))}let Lt=P[yt];Lt===void 0&&(Lt=new pn,Lt.layers.enable(yt),Lt.viewport=new De,P[yt]=Lt),Lt.matrix.fromArray(Bt.transform.matrix),Lt.matrix.decompose(Lt.position,Lt.quaternion,Lt.scale),Lt.projectionMatrix.fromArray(Bt.projectionMatrix),Lt.projectionMatrixInverse.copy(Lt.projectionMatrix).invert(),Lt.viewport.set(Vt.x,Vt.y,Vt.width,Vt.height),yt===0&&(y.matrix.copy(Lt.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale)),Et===!0&&y.cameras.push(Lt)}}for(let dt=0;dt<v.length;dt++){const Et=x[dt],yt=v[dt];Et!==null&&yt!==void 0&&yt.update(Et,j,l||o)}J&&J(W,j),j.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:j}),g=null}const ht=new sh;ht.setAnimationLoop(et),this.setAnimationLoop=function(W){J=W},this.dispose=function(){}}}function iv(n,t){function e(m,f){m.matrixAutoUpdate===!0&&m.updateMatrix(),f.value.copy(m.matrix)}function i(m,f){f.color.getRGB(m.fogColor.value,eh(n)),f.isFog?(m.fogNear.value=f.near,m.fogFar.value=f.far):f.isFogExp2&&(m.fogDensity.value=f.density)}function s(m,f,v,x,M){f.isMeshBasicMaterial||f.isMeshLambertMaterial?r(m,f):f.isMeshToonMaterial?(r(m,f),h(m,f)):f.isMeshPhongMaterial?(r(m,f),d(m,f)):f.isMeshStandardMaterial?(r(m,f),u(m,f),f.isMeshPhysicalMaterial&&p(m,f,M)):f.isMeshMatcapMaterial?(r(m,f),g(m,f)):f.isMeshDepthMaterial?r(m,f):f.isMeshDistanceMaterial?(r(m,f),_(m,f)):f.isMeshNormalMaterial?r(m,f):f.isLineBasicMaterial?(o(m,f),f.isLineDashedMaterial&&a(m,f)):f.isPointsMaterial?c(m,f,v,x):f.isSpriteMaterial?l(m,f):f.isShadowMaterial?(m.color.value.copy(f.color),m.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(m,f){m.opacity.value=f.opacity,f.color&&m.diffuse.value.copy(f.color),f.emissive&&m.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(m.map.value=f.map,e(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.bumpMap&&(m.bumpMap.value=f.bumpMap,e(f.bumpMap,m.bumpMapTransform),m.bumpScale.value=f.bumpScale,f.side===tn&&(m.bumpScale.value*=-1)),f.normalMap&&(m.normalMap.value=f.normalMap,e(f.normalMap,m.normalMapTransform),m.normalScale.value.copy(f.normalScale),f.side===tn&&m.normalScale.value.negate()),f.displacementMap&&(m.displacementMap.value=f.displacementMap,e(f.displacementMap,m.displacementMapTransform),m.displacementScale.value=f.displacementScale,m.displacementBias.value=f.displacementBias),f.emissiveMap&&(m.emissiveMap.value=f.emissiveMap,e(f.emissiveMap,m.emissiveMapTransform)),f.specularMap&&(m.specularMap.value=f.specularMap,e(f.specularMap,m.specularMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest);const v=t.get(f).envMap;if(v&&(m.envMap.value=v,m.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=f.reflectivity,m.ior.value=f.ior,m.refractionRatio.value=f.refractionRatio),f.lightMap){m.lightMap.value=f.lightMap;const x=n._useLegacyLights===!0?Math.PI:1;m.lightMapIntensity.value=f.lightMapIntensity*x,e(f.lightMap,m.lightMapTransform)}f.aoMap&&(m.aoMap.value=f.aoMap,m.aoMapIntensity.value=f.aoMapIntensity,e(f.aoMap,m.aoMapTransform))}function o(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,f.map&&(m.map.value=f.map,e(f.map,m.mapTransform))}function a(m,f){m.dashSize.value=f.dashSize,m.totalSize.value=f.dashSize+f.gapSize,m.scale.value=f.scale}function c(m,f,v,x){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.size.value=f.size*v,m.scale.value=x*.5,f.map&&(m.map.value=f.map,e(f.map,m.uvTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function l(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.rotation.value=f.rotation,f.map&&(m.map.value=f.map,e(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function d(m,f){m.specular.value.copy(f.specular),m.shininess.value=Math.max(f.shininess,1e-4)}function h(m,f){f.gradientMap&&(m.gradientMap.value=f.gradientMap)}function u(m,f){m.metalness.value=f.metalness,f.metalnessMap&&(m.metalnessMap.value=f.metalnessMap,e(f.metalnessMap,m.metalnessMapTransform)),m.roughness.value=f.roughness,f.roughnessMap&&(m.roughnessMap.value=f.roughnessMap,e(f.roughnessMap,m.roughnessMapTransform)),t.get(f).envMap&&(m.envMapIntensity.value=f.envMapIntensity)}function p(m,f,v){m.ior.value=f.ior,f.sheen>0&&(m.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),m.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(m.sheenColorMap.value=f.sheenColorMap,e(f.sheenColorMap,m.sheenColorMapTransform)),f.sheenRoughnessMap&&(m.sheenRoughnessMap.value=f.sheenRoughnessMap,e(f.sheenRoughnessMap,m.sheenRoughnessMapTransform))),f.clearcoat>0&&(m.clearcoat.value=f.clearcoat,m.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(m.clearcoatMap.value=f.clearcoatMap,e(f.clearcoatMap,m.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,e(f.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(m.clearcoatNormalMap.value=f.clearcoatNormalMap,e(f.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===tn&&m.clearcoatNormalScale.value.negate())),f.iridescence>0&&(m.iridescence.value=f.iridescence,m.iridescenceIOR.value=f.iridescenceIOR,m.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(m.iridescenceMap.value=f.iridescenceMap,e(f.iridescenceMap,m.iridescenceMapTransform)),f.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=f.iridescenceThicknessMap,e(f.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),f.transmission>0&&(m.transmission.value=f.transmission,m.transmissionSamplerMap.value=v.texture,m.transmissionSamplerSize.value.set(v.width,v.height),f.transmissionMap&&(m.transmissionMap.value=f.transmissionMap,e(f.transmissionMap,m.transmissionMapTransform)),m.thickness.value=f.thickness,f.thicknessMap&&(m.thicknessMap.value=f.thicknessMap,e(f.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=f.attenuationDistance,m.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(m.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(m.anisotropyMap.value=f.anisotropyMap,e(f.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=f.specularIntensity,m.specularColor.value.copy(f.specularColor),f.specularColorMap&&(m.specularColorMap.value=f.specularColorMap,e(f.specularColorMap,m.specularColorMapTransform)),f.specularIntensityMap&&(m.specularIntensityMap.value=f.specularIntensityMap,e(f.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,f){f.matcap&&(m.matcap.value=f.matcap)}function _(m,f){const v=t.get(f).light;m.referencePosition.value.setFromMatrixPosition(v.matrixWorld),m.nearDistance.value=v.shadow.camera.near,m.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function sv(n,t,e,i){let s={},r={},o=[];const a=e.isWebGL2?n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS):0;function c(v,x){const M=x.program;i.uniformBlockBinding(v,M)}function l(v,x){let M=s[v.id];M===void 0&&(g(v),M=d(v),s[v.id]=M,v.addEventListener("dispose",m));const R=x.program;i.updateUBOMapping(v,R);const S=t.render.frame;r[v.id]!==S&&(u(v),r[v.id]=S)}function d(v){const x=h();v.__bindingPointIndex=x;const M=n.createBuffer(),R=v.__size,S=v.usage;return n.bindBuffer(n.UNIFORM_BUFFER,M),n.bufferData(n.UNIFORM_BUFFER,R,S),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,x,M),M}function h(){for(let v=0;v<a;v++)if(o.indexOf(v)===-1)return o.push(v),v;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(v){const x=s[v.id],M=v.uniforms,R=v.__cache;n.bindBuffer(n.UNIFORM_BUFFER,x);for(let S=0,b=M.length;S<b;S++){const P=Array.isArray(M[S])?M[S]:[M[S]];for(let y=0,T=P.length;y<T;y++){const O=P[y];if(p(O,S,y,R)===!0){const V=O.__offset,nt=Array.isArray(O.value)?O.value:[O.value];let I=0;for(let k=0;k<nt.length;k++){const $=nt[k],Y=_($);typeof $=="number"||typeof $=="boolean"?(O.__data[0]=$,n.bufferSubData(n.UNIFORM_BUFFER,V+I,O.__data)):$.isMatrix3?(O.__data[0]=$.elements[0],O.__data[1]=$.elements[1],O.__data[2]=$.elements[2],O.__data[3]=0,O.__data[4]=$.elements[3],O.__data[5]=$.elements[4],O.__data[6]=$.elements[5],O.__data[7]=0,O.__data[8]=$.elements[6],O.__data[9]=$.elements[7],O.__data[10]=$.elements[8],O.__data[11]=0):($.toArray(O.__data,I),I+=Y.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,V,O.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function p(v,x,M,R){const S=v.value,b=x+"_"+M;if(R[b]===void 0)return typeof S=="number"||typeof S=="boolean"?R[b]=S:R[b]=S.clone(),!0;{const P=R[b];if(typeof S=="number"||typeof S=="boolean"){if(P!==S)return R[b]=S,!0}else if(P.equals(S)===!1)return P.copy(S),!0}return!1}function g(v){const x=v.uniforms;let M=0;const R=16;for(let b=0,P=x.length;b<P;b++){const y=Array.isArray(x[b])?x[b]:[x[b]];for(let T=0,O=y.length;T<O;T++){const V=y[T],nt=Array.isArray(V.value)?V.value:[V.value];for(let I=0,k=nt.length;I<k;I++){const $=nt[I],Y=_($),q=M%R;q!==0&&R-q<Y.boundary&&(M+=R-q),V.__data=new Float32Array(Y.storage/Float32Array.BYTES_PER_ELEMENT),V.__offset=M,M+=Y.storage}}}const S=M%R;return S>0&&(M+=R-S),v.__size=M,v.__cache={},this}function _(v){const x={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(x.boundary=4,x.storage=4):v.isVector2?(x.boundary=8,x.storage=8):v.isVector3||v.isColor?(x.boundary=16,x.storage=12):v.isVector4?(x.boundary=16,x.storage=16):v.isMatrix3?(x.boundary=48,x.storage=48):v.isMatrix4?(x.boundary=64,x.storage=64):v.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",v),x}function m(v){const x=v.target;x.removeEventListener("dispose",m);const M=o.indexOf(x.__bindingPointIndex);o.splice(M,1),n.deleteBuffer(s[x.id]),delete s[x.id],delete r[x.id]}function f(){for(const v in s)n.deleteBuffer(s[v]);o=[],s={},r={}}return{bind:c,update:l,dispose:f}}class hh{constructor(t={}){const{canvas:e=tm(),context:i=null,depth:s=!0,stencil:r=!0,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:h=!1}=t;this.isWebGLRenderer=!0;let u;i!==null?u=i.getContextAttributes().alpha:u=o;const p=new Uint32Array(4),g=new Int32Array(4);let _=null,m=null;const f=[],v=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=ye,this._useLegacyLights=!1,this.toneMapping=vi,this.toneMappingExposure=1;const x=this;let M=!1,R=0,S=0,b=null,P=-1,y=null;const T=new De,O=new De;let V=null;const nt=new wt(0);let I=0,k=e.width,$=e.height,Y=1,q=null,X=null;const J=new De(0,0,k,$),et=new De(0,0,k,$);let ht=!1;const W=new xc;let j=!1,dt=!1,Et=null;const yt=new Te,Bt=new St,Vt=new D,Lt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function te(){return b===null?Y:1}let F=i;function We(A,N){for(let H=0;H<A.length;H++){const G=A[H],z=e.getContext(G,N);if(z!==null)return z}return null}try{const A={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:d,failIfMajorPerformanceCaveat:h};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${hc}`),e.addEventListener("webglcontextlost",it,!1),e.addEventListener("webglcontextrestored",L,!1),e.addEventListener("webglcontextcreationerror",rt,!1),F===null){const N=["webgl2","webgl","experimental-webgl"];if(x.isWebGL1Renderer===!0&&N.shift(),F=We(N,A),F===null)throw We(N)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}typeof WebGLRenderingContext<"u"&&F instanceof WebGLRenderingContext&&console.warn("THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163."),F.getShaderPrecisionFormat===void 0&&(F.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(A){throw console.error("THREE.WebGLRenderer: "+A.message),A}let At,kt,xt,me,Xt,C,E,B,Q,Z,tt,vt,ot,pt,Pt,qt,K,re,Jt,Nt,Tt,mt,Wt,ie;function xe(){At=new p_(F),kt=new c_(F,At,t),At.init(kt),mt=new Qx(F,At,kt),xt=new Zx(F,At,kt),me=new __(F),Xt=new kx,C=new Jx(F,At,xt,Xt,kt,mt,me),E=new d_(x),B=new f_(x),Q=new Tm(F,kt),Wt=new a_(F,At,Q,kt),Z=new m_(F,Q,me,Wt),tt=new y_(F,Z,Q,me),Jt=new M_(F,kt,C),qt=new l_(Xt),vt=new Ox(x,E,B,At,kt,Wt,qt),ot=new iv(x,Xt),pt=new zx,Pt=new $x(At,kt),re=new r_(x,E,B,xt,tt,u,c),K=new Kx(x,tt,kt),ie=new sv(F,me,kt,xt),Nt=new o_(F,At,me,kt),Tt=new g_(F,At,me,kt),me.programs=vt.programs,x.capabilities=kt,x.extensions=At,x.properties=Xt,x.renderLists=pt,x.shadowMap=K,x.state=xt,x.info=me}xe();const jt=new nv(x,F);this.xr=jt,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){const A=At.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){const A=At.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return Y},this.setPixelRatio=function(A){A!==void 0&&(Y=A,this.setSize(k,$,!1))},this.getSize=function(A){return A.set(k,$)},this.setSize=function(A,N,H=!0){if(jt.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}k=A,$=N,e.width=Math.floor(A*Y),e.height=Math.floor(N*Y),H===!0&&(e.style.width=A+"px",e.style.height=N+"px"),this.setViewport(0,0,A,N)},this.getDrawingBufferSize=function(A){return A.set(k*Y,$*Y).floor()},this.setDrawingBufferSize=function(A,N,H){k=A,$=N,Y=H,e.width=Math.floor(A*H),e.height=Math.floor(N*H),this.setViewport(0,0,A,N)},this.getCurrentViewport=function(A){return A.copy(T)},this.getViewport=function(A){return A.copy(J)},this.setViewport=function(A,N,H,G){A.isVector4?J.set(A.x,A.y,A.z,A.w):J.set(A,N,H,G),xt.viewport(T.copy(J).multiplyScalar(Y).floor())},this.getScissor=function(A){return A.copy(et)},this.setScissor=function(A,N,H,G){A.isVector4?et.set(A.x,A.y,A.z,A.w):et.set(A,N,H,G),xt.scissor(O.copy(et).multiplyScalar(Y).floor())},this.getScissorTest=function(){return ht},this.setScissorTest=function(A){xt.setScissorTest(ht=A)},this.setOpaqueSort=function(A){q=A},this.setTransparentSort=function(A){X=A},this.getClearColor=function(A){return A.copy(re.getClearColor())},this.setClearColor=function(){re.setClearColor.apply(re,arguments)},this.getClearAlpha=function(){return re.getClearAlpha()},this.setClearAlpha=function(){re.setClearAlpha.apply(re,arguments)},this.clear=function(A=!0,N=!0,H=!0){let G=0;if(A){let z=!1;if(b!==null){const ut=b.texture.format;z=ut===Gu||ut===Hu||ut===Bu}if(z){const ut=b.texture.type,Mt=ut===Mi||ut===mi||ut===fc||ut===zi||ut===Fu||ut===zu,Ct=re.getClearColor(),Ut=re.getClearAlpha(),Yt=Ct.r,Ft=Ct.g,Ht=Ct.b;Mt?(p[0]=Yt,p[1]=Ft,p[2]=Ht,p[3]=Ut,F.clearBufferuiv(F.COLOR,0,p)):(g[0]=Yt,g[1]=Ft,g[2]=Ht,g[3]=Ut,F.clearBufferiv(F.COLOR,0,g))}else G|=F.COLOR_BUFFER_BIT}N&&(G|=F.DEPTH_BUFFER_BIT),H&&(G|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),F.clear(G)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",it,!1),e.removeEventListener("webglcontextrestored",L,!1),e.removeEventListener("webglcontextcreationerror",rt,!1),pt.dispose(),Pt.dispose(),Xt.dispose(),E.dispose(),B.dispose(),tt.dispose(),Wt.dispose(),ie.dispose(),vt.dispose(),jt.dispose(),jt.removeEventListener("sessionstart",$e),jt.removeEventListener("sessionend",ue),Et&&(Et.dispose(),Et=null),Xe.stop()};function it(A){A.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),M=!0}function L(){console.log("THREE.WebGLRenderer: Context Restored."),M=!1;const A=me.autoReset,N=K.enabled,H=K.autoUpdate,G=K.needsUpdate,z=K.type;xe(),me.autoReset=A,K.enabled=N,K.autoUpdate=H,K.needsUpdate=G,K.type=z}function rt(A){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function at(A){const N=A.target;N.removeEventListener("dispose",at),It(N)}function It(A){Rt(A),Xt.remove(A)}function Rt(A){const N=Xt.get(A).programs;N!==void 0&&(N.forEach(function(H){vt.releaseProgram(H)}),A.isShaderMaterial&&vt.releaseShaderCache(A))}this.renderBufferDirect=function(A,N,H,G,z,ut){N===null&&(N=Lt);const Mt=z.isMesh&&z.matrixWorld.determinant()<0,Ct=Rh(A,N,H,G,z);xt.setMaterial(G,Mt);let Ut=H.index,Yt=1;if(G.wireframe===!0){if(Ut=Z.getWireframeAttribute(H),Ut===void 0)return;Yt=2}const Ft=H.drawRange,Ht=H.attributes.position;let Me=Ft.start*Yt,nn=(Ft.start+Ft.count)*Yt;ut!==null&&(Me=Math.max(Me,ut.start*Yt),nn=Math.min(nn,(ut.start+ut.count)*Yt)),Ut!==null?(Me=Math.max(Me,0),nn=Math.min(nn,Ut.count)):Ht!=null&&(Me=Math.max(Me,0),nn=Math.min(nn,Ht.count));const Ce=nn-Me;if(Ce<0||Ce===1/0)return;Wt.setup(z,G,Ct,H,Ut);let Bn,ge=Nt;if(Ut!==null&&(Bn=Q.get(Ut),ge=Tt,ge.setIndex(Bn)),z.isMesh)G.wireframe===!0?(xt.setLineWidth(G.wireframeLinewidth*te()),ge.setMode(F.LINES)):ge.setMode(F.TRIANGLES);else if(z.isLine){let Kt=G.linewidth;Kt===void 0&&(Kt=1),xt.setLineWidth(Kt*te()),z.isLineSegments?ge.setMode(F.LINES):z.isLineLoop?ge.setMode(F.LINE_LOOP):ge.setMode(F.LINE_STRIP)}else z.isPoints?ge.setMode(F.POINTS):z.isSprite&&ge.setMode(F.TRIANGLES);if(z.isBatchedMesh)ge.renderMultiDraw(z._multiDrawStarts,z._multiDrawCounts,z._multiDrawCount);else if(z.isInstancedMesh)ge.renderInstances(Me,Ce,z.count);else if(H.isInstancedBufferGeometry){const Kt=H._maxInstanceCount!==void 0?H._maxInstanceCount:1/0,Ra=Math.min(H.instanceCount,Kt);ge.renderInstances(Me,Ce,Ra)}else ge.render(Me,Ce)};function le(A,N,H){A.transparent===!0&&A.side===jn&&A.forceSinglePass===!1?(A.side=tn,A.needsUpdate=!0,lr(A,N,H),A.side=wi,A.needsUpdate=!0,lr(A,N,H),A.side=jn):lr(A,N,H)}this.compile=function(A,N,H=null){H===null&&(H=A),m=Pt.get(H),m.init(),v.push(m),H.traverseVisible(function(z){z.isLight&&z.layers.test(N.layers)&&(m.pushLight(z),z.castShadow&&m.pushShadow(z))}),A!==H&&A.traverseVisible(function(z){z.isLight&&z.layers.test(N.layers)&&(m.pushLight(z),z.castShadow&&m.pushShadow(z))}),m.setupLights(x._useLegacyLights);const G=new Set;return A.traverse(function(z){const ut=z.material;if(ut)if(Array.isArray(ut))for(let Mt=0;Mt<ut.length;Mt++){const Ct=ut[Mt];le(Ct,H,z),G.add(Ct)}else le(ut,H,z),G.add(ut)}),v.pop(),m=null,G},this.compileAsync=function(A,N,H=null){const G=this.compile(A,N,H);return new Promise(z=>{function ut(){if(G.forEach(function(Mt){Xt.get(Mt).currentProgram.isReady()&&G.delete(Mt)}),G.size===0){z(A);return}setTimeout(ut,10)}At.get("KHR_parallel_shader_compile")!==null?ut():setTimeout(ut,10)})};let de=null;function Re(A){de&&de(A)}function $e(){Xe.stop()}function ue(){Xe.start()}const Xe=new sh;Xe.setAnimationLoop(Re),typeof self<"u"&&Xe.setContext(self),this.setAnimationLoop=function(A){de=A,jt.setAnimationLoop(A),A===null?Xe.stop():Xe.start()},jt.addEventListener("sessionstart",$e),jt.addEventListener("sessionend",ue),this.render=function(A,N){if(N!==void 0&&N.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(M===!0)return;A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),N.parent===null&&N.matrixWorldAutoUpdate===!0&&N.updateMatrixWorld(),jt.enabled===!0&&jt.isPresenting===!0&&(jt.cameraAutoUpdate===!0&&jt.updateCamera(N),N=jt.getCamera()),A.isScene===!0&&A.onBeforeRender(x,A,N,b),m=Pt.get(A,v.length),m.init(),v.push(m),yt.multiplyMatrices(N.projectionMatrix,N.matrixWorldInverse),W.setFromProjectionMatrix(yt),dt=this.localClippingEnabled,j=qt.init(this.clippingPlanes,dt),_=pt.get(A,f.length),_.init(),f.push(_),Rn(A,N,0,x.sortObjects),_.finish(),x.sortObjects===!0&&_.sort(q,X),this.info.render.frame++,j===!0&&qt.beginShadows();const H=m.state.shadowsArray;if(K.render(H,A,N),j===!0&&qt.endShadows(),this.info.autoReset===!0&&this.info.reset(),re.render(_,A),m.setupLights(x._useLegacyLights),N.isArrayCamera){const G=N.cameras;for(let z=0,ut=G.length;z<ut;z++){const Mt=G[z];Rc(_,A,Mt,Mt.viewport)}}else Rc(_,A,N);b!==null&&(C.updateMultisampleRenderTarget(b),C.updateRenderTargetMipmap(b)),A.isScene===!0&&A.onAfterRender(x,A,N),Wt.resetDefaultState(),P=-1,y=null,v.pop(),v.length>0?m=v[v.length-1]:m=null,f.pop(),f.length>0?_=f[f.length-1]:_=null};function Rn(A,N,H,G){if(A.visible===!1)return;if(A.layers.test(N.layers)){if(A.isGroup)H=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(N);else if(A.isLight)m.pushLight(A),A.castShadow&&m.pushShadow(A);else if(A.isSprite){if(!A.frustumCulled||W.intersectsSprite(A)){G&&Vt.setFromMatrixPosition(A.matrixWorld).applyMatrix4(yt);const Mt=tt.update(A),Ct=A.material;Ct.visible&&_.push(A,Mt,Ct,H,Vt.z,null)}}else if((A.isMesh||A.isLine||A.isPoints)&&(!A.frustumCulled||W.intersectsObject(A))){const Mt=tt.update(A),Ct=A.material;if(G&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),Vt.copy(A.boundingSphere.center)):(Mt.boundingSphere===null&&Mt.computeBoundingSphere(),Vt.copy(Mt.boundingSphere.center)),Vt.applyMatrix4(A.matrixWorld).applyMatrix4(yt)),Array.isArray(Ct)){const Ut=Mt.groups;for(let Yt=0,Ft=Ut.length;Yt<Ft;Yt++){const Ht=Ut[Yt],Me=Ct[Ht.materialIndex];Me&&Me.visible&&_.push(A,Mt,Me,H,Vt.z,Ht)}}else Ct.visible&&_.push(A,Mt,Ct,H,Vt.z,null)}}const ut=A.children;for(let Mt=0,Ct=ut.length;Mt<Ct;Mt++)Rn(ut[Mt],N,H,G)}function Rc(A,N,H,G){const z=A.opaque,ut=A.transmissive,Mt=A.transparent;m.setupLightsView(H),j===!0&&qt.setGlobalState(x.clippingPlanes,H),ut.length>0&&Ah(z,ut,N,H),G&&xt.viewport(T.copy(G)),z.length>0&&cr(z,N,H),ut.length>0&&cr(ut,N,H),Mt.length>0&&cr(Mt,N,H),xt.buffers.depth.setTest(!0),xt.buffers.depth.setMask(!0),xt.buffers.color.setMask(!0),xt.setPolygonOffset(!1)}function Ah(A,N,H,G){if((H.isScene===!0?H.overrideMaterial:null)!==null)return;const ut=kt.isWebGL2;Et===null&&(Et=new Gi(1,1,{generateMipmaps:!0,type:At.has("EXT_color_buffer_half_float")?Js:Mi,minFilter:Zs,samples:ut?4:0})),x.getDrawingBufferSize(Bt),ut?Et.setSize(Bt.x,Bt.y):Et.setSize(ea(Bt.x),ea(Bt.y));const Mt=x.getRenderTarget();x.setRenderTarget(Et),x.getClearColor(nt),I=x.getClearAlpha(),I<1&&x.setClearColor(16777215,.5),x.clear();const Ct=x.toneMapping;x.toneMapping=vi,cr(A,H,G),C.updateMultisampleRenderTarget(Et),C.updateRenderTargetMipmap(Et);let Ut=!1;for(let Yt=0,Ft=N.length;Yt<Ft;Yt++){const Ht=N[Yt],Me=Ht.object,nn=Ht.geometry,Ce=Ht.material,Bn=Ht.group;if(Ce.side===jn&&Me.layers.test(G.layers)){const ge=Ce.side;Ce.side=tn,Ce.needsUpdate=!0,Cc(Me,H,G,nn,Ce,Bn),Ce.side=ge,Ce.needsUpdate=!0,Ut=!0}}Ut===!0&&(C.updateMultisampleRenderTarget(Et),C.updateRenderTargetMipmap(Et)),x.setRenderTarget(Mt),x.setClearColor(nt,I),x.toneMapping=Ct}function cr(A,N,H){const G=N.isScene===!0?N.overrideMaterial:null;for(let z=0,ut=A.length;z<ut;z++){const Mt=A[z],Ct=Mt.object,Ut=Mt.geometry,Yt=G===null?Mt.material:G,Ft=Mt.group;Ct.layers.test(H.layers)&&Cc(Ct,N,H,Ut,Yt,Ft)}}function Cc(A,N,H,G,z,ut){A.onBeforeRender(x,N,H,G,z,ut),A.modelViewMatrix.multiplyMatrices(H.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),z.onBeforeRender(x,N,H,G,A,ut),z.transparent===!0&&z.side===jn&&z.forceSinglePass===!1?(z.side=tn,z.needsUpdate=!0,x.renderBufferDirect(H,N,G,z,A,ut),z.side=wi,z.needsUpdate=!0,x.renderBufferDirect(H,N,G,z,A,ut),z.side=jn):x.renderBufferDirect(H,N,G,z,A,ut),A.onAfterRender(x,N,H,G,z,ut)}function lr(A,N,H){N.isScene!==!0&&(N=Lt);const G=Xt.get(A),z=m.state.lights,ut=m.state.shadowsArray,Mt=z.state.version,Ct=vt.getParameters(A,z.state,ut,N,H),Ut=vt.getProgramCacheKey(Ct);let Yt=G.programs;G.environment=A.isMeshStandardMaterial?N.environment:null,G.fog=N.fog,G.envMap=(A.isMeshStandardMaterial?B:E).get(A.envMap||G.environment),Yt===void 0&&(A.addEventListener("dispose",at),Yt=new Map,G.programs=Yt);let Ft=Yt.get(Ut);if(Ft!==void 0){if(G.currentProgram===Ft&&G.lightsStateVersion===Mt)return Lc(A,Ct),Ft}else Ct.uniforms=vt.getUniforms(A),A.onBuild(H,Ct,x),A.onBeforeCompile(Ct,x),Ft=vt.acquireProgram(Ct,Ut),Yt.set(Ut,Ft),G.uniforms=Ct.uniforms;const Ht=G.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(Ht.clippingPlanes=qt.uniform),Lc(A,Ct),G.needsLights=Ph(A),G.lightsStateVersion=Mt,G.needsLights&&(Ht.ambientLightColor.value=z.state.ambient,Ht.lightProbe.value=z.state.probe,Ht.directionalLights.value=z.state.directional,Ht.directionalLightShadows.value=z.state.directionalShadow,Ht.spotLights.value=z.state.spot,Ht.spotLightShadows.value=z.state.spotShadow,Ht.rectAreaLights.value=z.state.rectArea,Ht.ltc_1.value=z.state.rectAreaLTC1,Ht.ltc_2.value=z.state.rectAreaLTC2,Ht.pointLights.value=z.state.point,Ht.pointLightShadows.value=z.state.pointShadow,Ht.hemisphereLights.value=z.state.hemi,Ht.directionalShadowMap.value=z.state.directionalShadowMap,Ht.directionalShadowMatrix.value=z.state.directionalShadowMatrix,Ht.spotShadowMap.value=z.state.spotShadowMap,Ht.spotLightMatrix.value=z.state.spotLightMatrix,Ht.spotLightMap.value=z.state.spotLightMap,Ht.pointShadowMap.value=z.state.pointShadowMap,Ht.pointShadowMatrix.value=z.state.pointShadowMatrix),G.currentProgram=Ft,G.uniformsList=null,Ft}function Pc(A){if(A.uniformsList===null){const N=A.currentProgram.getUniforms();A.uniformsList=Gr.seqWithValue(N.seq,A.uniforms)}return A.uniformsList}function Lc(A,N){const H=Xt.get(A);H.outputColorSpace=N.outputColorSpace,H.batching=N.batching,H.instancing=N.instancing,H.instancingColor=N.instancingColor,H.skinning=N.skinning,H.morphTargets=N.morphTargets,H.morphNormals=N.morphNormals,H.morphColors=N.morphColors,H.morphTargetsCount=N.morphTargetsCount,H.numClippingPlanes=N.numClippingPlanes,H.numIntersection=N.numClipIntersection,H.vertexAlphas=N.vertexAlphas,H.vertexTangents=N.vertexTangents,H.toneMapping=N.toneMapping}function Rh(A,N,H,G,z){N.isScene!==!0&&(N=Lt),C.resetTextureUnits();const ut=N.fog,Mt=G.isMeshStandardMaterial?N.environment:null,Ct=b===null?x.outputColorSpace:b.isXRRenderTarget===!0?b.texture.colorSpace:ii,Ut=(G.isMeshStandardMaterial?B:E).get(G.envMap||Mt),Yt=G.vertexColors===!0&&!!H.attributes.color&&H.attributes.color.itemSize===4,Ft=!!H.attributes.tangent&&(!!G.normalMap||G.anisotropy>0),Ht=!!H.morphAttributes.position,Me=!!H.morphAttributes.normal,nn=!!H.morphAttributes.color;let Ce=vi;G.toneMapped&&(b===null||b.isXRRenderTarget===!0)&&(Ce=x.toneMapping);const Bn=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,ge=Bn!==void 0?Bn.length:0,Kt=Xt.get(G),Ra=m.state.lights;if(j===!0&&(dt===!0||A!==y)){const ln=A===y&&G.id===P;qt.setState(G,A,ln)}let ve=!1;G.version===Kt.__version?(Kt.needsLights&&Kt.lightsStateVersion!==Ra.state.version||Kt.outputColorSpace!==Ct||z.isBatchedMesh&&Kt.batching===!1||!z.isBatchedMesh&&Kt.batching===!0||z.isInstancedMesh&&Kt.instancing===!1||!z.isInstancedMesh&&Kt.instancing===!0||z.isSkinnedMesh&&Kt.skinning===!1||!z.isSkinnedMesh&&Kt.skinning===!0||z.isInstancedMesh&&Kt.instancingColor===!0&&z.instanceColor===null||z.isInstancedMesh&&Kt.instancingColor===!1&&z.instanceColor!==null||Kt.envMap!==Ut||G.fog===!0&&Kt.fog!==ut||Kt.numClippingPlanes!==void 0&&(Kt.numClippingPlanes!==qt.numPlanes||Kt.numIntersection!==qt.numIntersection)||Kt.vertexAlphas!==Yt||Kt.vertexTangents!==Ft||Kt.morphTargets!==Ht||Kt.morphNormals!==Me||Kt.morphColors!==nn||Kt.toneMapping!==Ce||kt.isWebGL2===!0&&Kt.morphTargetsCount!==ge)&&(ve=!0):(ve=!0,Kt.__version=G.version);let Ai=Kt.currentProgram;ve===!0&&(Ai=lr(G,N,z));let Ic=!1,Ds=!1,Ca=!1;const Fe=Ai.getUniforms(),Ri=Kt.uniforms;if(xt.useProgram(Ai.program)&&(Ic=!0,Ds=!0,Ca=!0),G.id!==P&&(P=G.id,Ds=!0),Ic||y!==A){Fe.setValue(F,"projectionMatrix",A.projectionMatrix),Fe.setValue(F,"viewMatrix",A.matrixWorldInverse);const ln=Fe.map.cameraPosition;ln!==void 0&&ln.setValue(F,Vt.setFromMatrixPosition(A.matrixWorld)),kt.logarithmicDepthBuffer&&Fe.setValue(F,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(G.isMeshPhongMaterial||G.isMeshToonMaterial||G.isMeshLambertMaterial||G.isMeshBasicMaterial||G.isMeshStandardMaterial||G.isShaderMaterial)&&Fe.setValue(F,"isOrthographic",A.isOrthographicCamera===!0),y!==A&&(y=A,Ds=!0,Ca=!0)}if(z.isSkinnedMesh){Fe.setOptional(F,z,"bindMatrix"),Fe.setOptional(F,z,"bindMatrixInverse");const ln=z.skeleton;ln&&(kt.floatVertexTextures?(ln.boneTexture===null&&ln.computeBoneTexture(),Fe.setValue(F,"boneTexture",ln.boneTexture,C)):console.warn("THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required."))}z.isBatchedMesh&&(Fe.setOptional(F,z,"batchingTexture"),Fe.setValue(F,"batchingTexture",z._matricesTexture,C));const Pa=H.morphAttributes;if((Pa.position!==void 0||Pa.normal!==void 0||Pa.color!==void 0&&kt.isWebGL2===!0)&&Jt.update(z,H,Ai),(Ds||Kt.receiveShadow!==z.receiveShadow)&&(Kt.receiveShadow=z.receiveShadow,Fe.setValue(F,"receiveShadow",z.receiveShadow)),G.isMeshGouraudMaterial&&G.envMap!==null&&(Ri.envMap.value=Ut,Ri.flipEnvMap.value=Ut.isCubeTexture&&Ut.isRenderTargetTexture===!1?-1:1),Ds&&(Fe.setValue(F,"toneMappingExposure",x.toneMappingExposure),Kt.needsLights&&Ch(Ri,Ca),ut&&G.fog===!0&&ot.refreshFogUniforms(Ri,ut),ot.refreshMaterialUniforms(Ri,G,Y,$,Et),Gr.upload(F,Pc(Kt),Ri,C)),G.isShaderMaterial&&G.uniformsNeedUpdate===!0&&(Gr.upload(F,Pc(Kt),Ri,C),G.uniformsNeedUpdate=!1),G.isSpriteMaterial&&Fe.setValue(F,"center",z.center),Fe.setValue(F,"modelViewMatrix",z.modelViewMatrix),Fe.setValue(F,"normalMatrix",z.normalMatrix),Fe.setValue(F,"modelMatrix",z.matrixWorld),G.isShaderMaterial||G.isRawShaderMaterial){const ln=G.uniformsGroups;for(let La=0,Lh=ln.length;La<Lh;La++)if(kt.isWebGL2){const Dc=ln[La];ie.update(Dc,Ai),ie.bind(Dc,Ai)}else console.warn("THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.")}return Ai}function Ch(A,N){A.ambientLightColor.needsUpdate=N,A.lightProbe.needsUpdate=N,A.directionalLights.needsUpdate=N,A.directionalLightShadows.needsUpdate=N,A.pointLights.needsUpdate=N,A.pointLightShadows.needsUpdate=N,A.spotLights.needsUpdate=N,A.spotLightShadows.needsUpdate=N,A.rectAreaLights.needsUpdate=N,A.hemisphereLights.needsUpdate=N}function Ph(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return R},this.getActiveMipmapLevel=function(){return S},this.getRenderTarget=function(){return b},this.setRenderTargetTextures=function(A,N,H){Xt.get(A.texture).__webglTexture=N,Xt.get(A.depthTexture).__webglTexture=H;const G=Xt.get(A);G.__hasExternalTextures=!0,G.__hasExternalTextures&&(G.__autoAllocateDepthBuffer=H===void 0,G.__autoAllocateDepthBuffer||At.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),G.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(A,N){const H=Xt.get(A);H.__webglFramebuffer=N,H.__useDefaultFramebuffer=N===void 0},this.setRenderTarget=function(A,N=0,H=0){b=A,R=N,S=H;let G=!0,z=null,ut=!1,Mt=!1;if(A){const Ut=Xt.get(A);Ut.__useDefaultFramebuffer!==void 0?(xt.bindFramebuffer(F.FRAMEBUFFER,null),G=!1):Ut.__webglFramebuffer===void 0?C.setupRenderTarget(A):Ut.__hasExternalTextures&&C.rebindTextures(A,Xt.get(A.texture).__webglTexture,Xt.get(A.depthTexture).__webglTexture);const Yt=A.texture;(Yt.isData3DTexture||Yt.isDataArrayTexture||Yt.isCompressedArrayTexture)&&(Mt=!0);const Ft=Xt.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Ft[N])?z=Ft[N][H]:z=Ft[N],ut=!0):kt.isWebGL2&&A.samples>0&&C.useMultisampledRTT(A)===!1?z=Xt.get(A).__webglMultisampledFramebuffer:Array.isArray(Ft)?z=Ft[H]:z=Ft,T.copy(A.viewport),O.copy(A.scissor),V=A.scissorTest}else T.copy(J).multiplyScalar(Y).floor(),O.copy(et).multiplyScalar(Y).floor(),V=ht;if(xt.bindFramebuffer(F.FRAMEBUFFER,z)&&kt.drawBuffers&&G&&xt.drawBuffers(A,z),xt.viewport(T),xt.scissor(O),xt.setScissorTest(V),ut){const Ut=Xt.get(A.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+N,Ut.__webglTexture,H)}else if(Mt){const Ut=Xt.get(A.texture),Yt=N||0;F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,Ut.__webglTexture,H||0,Yt)}P=-1},this.readRenderTargetPixels=function(A,N,H,G,z,ut,Mt){if(!(A&&A.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ct=Xt.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Mt!==void 0&&(Ct=Ct[Mt]),Ct){xt.bindFramebuffer(F.FRAMEBUFFER,Ct);try{const Ut=A.texture,Yt=Ut.format,Ft=Ut.type;if(Yt!==Tn&&mt.convert(Yt)!==F.getParameter(F.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}const Ht=Ft===Js&&(At.has("EXT_color_buffer_half_float")||kt.isWebGL2&&At.has("EXT_color_buffer_float"));if(Ft!==Mi&&mt.convert(Ft)!==F.getParameter(F.IMPLEMENTATION_COLOR_READ_TYPE)&&!(Ft===gi&&(kt.isWebGL2||At.has("OES_texture_float")||At.has("WEBGL_color_buffer_float")))&&!Ht){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}N>=0&&N<=A.width-G&&H>=0&&H<=A.height-z&&F.readPixels(N,H,G,z,mt.convert(Yt),mt.convert(Ft),ut)}finally{const Ut=b!==null?Xt.get(b).__webglFramebuffer:null;xt.bindFramebuffer(F.FRAMEBUFFER,Ut)}}},this.copyFramebufferToTexture=function(A,N,H=0){const G=Math.pow(2,-H),z=Math.floor(N.image.width*G),ut=Math.floor(N.image.height*G);C.setTexture2D(N,0),F.copyTexSubImage2D(F.TEXTURE_2D,H,0,0,A.x,A.y,z,ut),xt.unbindTexture()},this.copyTextureToTexture=function(A,N,H,G=0){const z=N.image.width,ut=N.image.height,Mt=mt.convert(H.format),Ct=mt.convert(H.type);C.setTexture2D(H,0),F.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,H.flipY),F.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,H.premultiplyAlpha),F.pixelStorei(F.UNPACK_ALIGNMENT,H.unpackAlignment),N.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,G,A.x,A.y,z,ut,Mt,Ct,N.image.data):N.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,G,A.x,A.y,N.mipmaps[0].width,N.mipmaps[0].height,Mt,N.mipmaps[0].data):F.texSubImage2D(F.TEXTURE_2D,G,A.x,A.y,Mt,Ct,N.image),G===0&&H.generateMipmaps&&F.generateMipmap(F.TEXTURE_2D),xt.unbindTexture()},this.copyTextureToTexture3D=function(A,N,H,G,z=0){if(x.isWebGL1Renderer){console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");return}const ut=A.max.x-A.min.x+1,Mt=A.max.y-A.min.y+1,Ct=A.max.z-A.min.z+1,Ut=mt.convert(G.format),Yt=mt.convert(G.type);let Ft;if(G.isData3DTexture)C.setTexture3D(G,0),Ft=F.TEXTURE_3D;else if(G.isDataArrayTexture||G.isCompressedArrayTexture)C.setTexture2DArray(G,0),Ft=F.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}F.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,G.flipY),F.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,G.premultiplyAlpha),F.pixelStorei(F.UNPACK_ALIGNMENT,G.unpackAlignment);const Ht=F.getParameter(F.UNPACK_ROW_LENGTH),Me=F.getParameter(F.UNPACK_IMAGE_HEIGHT),nn=F.getParameter(F.UNPACK_SKIP_PIXELS),Ce=F.getParameter(F.UNPACK_SKIP_ROWS),Bn=F.getParameter(F.UNPACK_SKIP_IMAGES),ge=H.isCompressedTexture?H.mipmaps[z]:H.image;F.pixelStorei(F.UNPACK_ROW_LENGTH,ge.width),F.pixelStorei(F.UNPACK_IMAGE_HEIGHT,ge.height),F.pixelStorei(F.UNPACK_SKIP_PIXELS,A.min.x),F.pixelStorei(F.UNPACK_SKIP_ROWS,A.min.y),F.pixelStorei(F.UNPACK_SKIP_IMAGES,A.min.z),H.isDataTexture||H.isData3DTexture?F.texSubImage3D(Ft,z,N.x,N.y,N.z,ut,Mt,Ct,Ut,Yt,ge.data):H.isCompressedArrayTexture?(console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture."),F.compressedTexSubImage3D(Ft,z,N.x,N.y,N.z,ut,Mt,Ct,Ut,ge.data)):F.texSubImage3D(Ft,z,N.x,N.y,N.z,ut,Mt,Ct,Ut,Yt,ge),F.pixelStorei(F.UNPACK_ROW_LENGTH,Ht),F.pixelStorei(F.UNPACK_IMAGE_HEIGHT,Me),F.pixelStorei(F.UNPACK_SKIP_PIXELS,nn),F.pixelStorei(F.UNPACK_SKIP_ROWS,Ce),F.pixelStorei(F.UNPACK_SKIP_IMAGES,Bn),z===0&&G.generateMipmaps&&F.generateMipmap(Ft),xt.unbindTexture()},this.initTexture=function(A){A.isCubeTexture?C.setTextureCube(A,0):A.isData3DTexture?C.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?C.setTexture2DArray(A,0):C.setTexture2D(A,0),xt.unbindTexture()},this.resetState=function(){R=0,S=0,b=null,xt.reset(),Wt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Jn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=t===pc?"display-p3":"srgb",e.unpackColorSpace=oe.workingColorSpace===_a?"display-p3":"srgb"}get outputEncoding(){return console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace===ye?Hi:Wu}set outputEncoding(t){console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace=t===Hi?ye:ii}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(t){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=t}}class rv extends hh{}rv.prototype.isWebGL1Renderer=!0;class Mc{constructor(t,e=1,i=1e3){this.isFog=!0,this.name="",this.color=new wt(t),this.near=e,this.far=i}clone(){return new Mc(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class av extends Ue{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e}}class ov{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=No,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.version=0,this.uuid=ei()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}get updateRange(){return console.warn("THREE.InterleavedBuffer: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,i){t*=this.stride,i*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[i+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ei()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),i=new this.constructor(e,this.stride);return i.setUsage(this.usage),i}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ei()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const qe=new D;class ia{constructor(t,e,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=i,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,i=this.data.count;e<i;e++)qe.fromBufferAttribute(this,e),qe.applyMatrix4(t),this.setXYZ(e,qe.x,qe.y,qe.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)qe.fromBufferAttribute(this,e),qe.applyNormalMatrix(t),this.setXYZ(e,qe.x,qe.y,qe.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)qe.fromBufferAttribute(this,e),qe.transformDirection(t),this.setXYZ(e,qe.x,qe.y,qe.z);return this}setX(t,e){return this.normalized&&(e=ae(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=ae(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=ae(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=ae(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=Dn(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=Dn(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=Dn(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=Dn(e,this.array)),e}setXY(t,e,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=ae(e,this.array),i=ae(i,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this}setXYZ(t,e,i,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=ae(e,this.array),i=ae(i,this.array),s=ae(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=ae(e,this.array),i=ae(i,this.array),s=ae(s,this.array),r=ae(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new _n(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new ia(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class yc extends Ls{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new wt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let ds;const Fs=new D,us=new D,hs=new D,fs=new St,zs=new St,fh=new Te,Dr=new D,Bs=new D,Ur=new D,yd=new St,po=new St,Sd=new St;class ph extends Ue{constructor(t=new yc){if(super(),this.isSprite=!0,this.type="Sprite",ds===void 0){ds=new Ve;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new ov(e,5);ds.setIndex([0,1,2,0,2,3]),ds.setAttribute("position",new ia(i,3,0,!1)),ds.setAttribute("uv",new ia(i,2,3,!1))}this.geometry=ds,this.material=t,this.center=new St(.5,.5)}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),us.setFromMatrixScale(this.matrixWorld),fh.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),hs.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&us.multiplyScalar(-hs.z);const i=this.material.rotation;let s,r;i!==0&&(r=Math.cos(i),s=Math.sin(i));const o=this.center;Nr(Dr.set(-.5,-.5,0),hs,o,us,s,r),Nr(Bs.set(.5,-.5,0),hs,o,us,s,r),Nr(Ur.set(.5,.5,0),hs,o,us,s,r),yd.set(0,0),po.set(1,0),Sd.set(1,1);let a=t.ray.intersectTriangle(Dr,Bs,Ur,!1,Fs);if(a===null&&(Nr(Bs.set(-.5,.5,0),hs,o,us,s,r),po.set(0,1),a=t.ray.intersectTriangle(Dr,Ur,Bs,!1,Fs),a===null))return;const c=t.ray.origin.distanceTo(Fs);c<t.near||c>t.far||e.push({distance:c,point:Fs.clone(),uv:fn.getInterpolation(Fs,Dr,Bs,Ur,yd,po,Sd,new St),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}}function Nr(n,t,e,i,s,r){fs.subVectors(n,e).addScalar(.5).multiply(i),s!==void 0?(zs.x=r*fs.x-s*fs.y,zs.y=s*fs.x+r*fs.y):zs.copy(fs),n.copy(t),n.x+=zs.x,n.y+=zs.y,n.applyMatrix4(fh)}class Sc extends en{constructor(t,e,i,s,r,o,a,c,l){super(t,e,i,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Ec extends Ve{constructor(t=[new St(0,-.5),new St(.5,0),new St(0,.5)],e=12,i=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:i,phiLength:s},e=Math.floor(e),s=He(s,0,Math.PI*2);const r=[],o=[],a=[],c=[],l=[],d=1/e,h=new D,u=new St,p=new D,g=new D,_=new D;let m=0,f=0;for(let v=0;v<=t.length-1;v++)switch(v){case 0:m=t[v+1].x-t[v].x,f=t[v+1].y-t[v].y,p.x=f*1,p.y=-m,p.z=f*0,_.copy(p),p.normalize(),c.push(p.x,p.y,p.z);break;case t.length-1:c.push(_.x,_.y,_.z);break;default:m=t[v+1].x-t[v].x,f=t[v+1].y-t[v].y,p.x=f*1,p.y=-m,p.z=f*0,g.copy(p),p.x+=_.x,p.y+=_.y,p.z+=_.z,p.normalize(),c.push(p.x,p.y,p.z),_.copy(g)}for(let v=0;v<=e;v++){const x=i+v*d*s,M=Math.sin(x),R=Math.cos(x);for(let S=0;S<=t.length-1;S++){h.x=t[S].x*M,h.y=t[S].y,h.z=t[S].x*R,o.push(h.x,h.y,h.z),u.x=v/e,u.y=S/(t.length-1),a.push(u.x,u.y);const b=c[3*S+0]*M,P=c[3*S+1],y=c[3*S+0]*R;l.push(b,P,y)}}for(let v=0;v<e;v++)for(let x=0;x<t.length-1;x++){const M=x+v*t.length,R=M,S=M+t.length,b=M+t.length+1,P=M+1;r.push(R,S,P),r.push(b,P,S)}this.setIndex(r),this.setAttribute("position",new ce(o,3)),this.setAttribute("uv",new ce(a,2)),this.setAttribute("normal",new ce(l,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ec(t.points,t.segments,t.phiStart,t.phiLength)}}class gn extends Ve{constructor(t=1,e=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:i,thetaLength:s},e=Math.max(3,e);const r=[],o=[],a=[],c=[],l=new D,d=new St;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let h=0,u=3;h<=e;h++,u+=3){const p=i+h/e*s;l.x=t*Math.cos(p),l.y=t*Math.sin(p),o.push(l.x,l.y,l.z),a.push(0,0,1),d.x=(o[u]/t+1)/2,d.y=(o[u+1]/t+1)/2,c.push(d.x,d.y)}for(let h=1;h<=e;h++)r.push(h,h+1,0);this.setIndex(r),this.setAttribute("position",new ce(o,3)),this.setAttribute("normal",new ce(a,3)),this.setAttribute("uv",new ce(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new gn(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class an extends Ve{constructor(t=1,e=1,i=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};const l=this;s=Math.floor(s),r=Math.floor(r);const d=[],h=[],u=[],p=[];let g=0;const _=[],m=i/2;let f=0;v(),o===!1&&(t>0&&x(!0),e>0&&x(!1)),this.setIndex(d),this.setAttribute("position",new ce(h,3)),this.setAttribute("normal",new ce(u,3)),this.setAttribute("uv",new ce(p,2));function v(){const M=new D,R=new D;let S=0;const b=(e-t)/i;for(let P=0;P<=r;P++){const y=[],T=P/r,O=T*(e-t)+t;for(let V=0;V<=s;V++){const nt=V/s,I=nt*c+a,k=Math.sin(I),$=Math.cos(I);R.x=O*k,R.y=-T*i+m,R.z=O*$,h.push(R.x,R.y,R.z),M.set(k,b,$).normalize(),u.push(M.x,M.y,M.z),p.push(nt,1-T),y.push(g++)}_.push(y)}for(let P=0;P<s;P++)for(let y=0;y<r;y++){const T=_[y][P],O=_[y+1][P],V=_[y+1][P+1],nt=_[y][P+1];d.push(T,O,nt),d.push(O,V,nt),S+=6}l.addGroup(f,S,0),f+=S}function x(M){const R=g,S=new St,b=new D;let P=0;const y=M===!0?t:e,T=M===!0?1:-1;for(let V=1;V<=s;V++)h.push(0,m*T,0),u.push(0,T,0),p.push(.5,.5),g++;const O=g;for(let V=0;V<=s;V++){const I=V/s*c+a,k=Math.cos(I),$=Math.sin(I);b.x=y*$,b.y=m*T,b.z=y*k,h.push(b.x,b.y,b.z),u.push(0,T,0),S.x=k*.5+.5,S.y=$*.5*T+.5,p.push(S.x,S.y),g++}for(let V=0;V<s;V++){const nt=R+V,I=O+V;M===!0?d.push(I,I+1,nt):d.push(I+1,I,nt),P+=3}l.addGroup(f,P,M===!0?1:2),f+=P}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new an(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class xs extends an{constructor(t=1,e=1,i=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,t,e,i,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(t){return new xs(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Ma extends Ve{constructor(t=[],e=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:i,detail:s};const r=[],o=[];a(s),l(i),d(),this.setAttribute("position",new ce(r,3)),this.setAttribute("normal",new ce(r.slice(),3)),this.setAttribute("uv",new ce(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(v){const x=new D,M=new D,R=new D;for(let S=0;S<e.length;S+=3)p(e[S+0],x),p(e[S+1],M),p(e[S+2],R),c(x,M,R,v)}function c(v,x,M,R){const S=R+1,b=[];for(let P=0;P<=S;P++){b[P]=[];const y=v.clone().lerp(M,P/S),T=x.clone().lerp(M,P/S),O=S-P;for(let V=0;V<=O;V++)V===0&&P===S?b[P][V]=y:b[P][V]=y.clone().lerp(T,V/O)}for(let P=0;P<S;P++)for(let y=0;y<2*(S-P)-1;y++){const T=Math.floor(y/2);y%2===0?(u(b[P][T+1]),u(b[P+1][T]),u(b[P][T])):(u(b[P][T+1]),u(b[P+1][T+1]),u(b[P+1][T]))}}function l(v){const x=new D;for(let M=0;M<r.length;M+=3)x.x=r[M+0],x.y=r[M+1],x.z=r[M+2],x.normalize().multiplyScalar(v),r[M+0]=x.x,r[M+1]=x.y,r[M+2]=x.z}function d(){const v=new D;for(let x=0;x<r.length;x+=3){v.x=r[x+0],v.y=r[x+1],v.z=r[x+2];const M=m(v)/2/Math.PI+.5,R=f(v)/Math.PI+.5;o.push(M,1-R)}g(),h()}function h(){for(let v=0;v<o.length;v+=6){const x=o[v+0],M=o[v+2],R=o[v+4],S=Math.max(x,M,R),b=Math.min(x,M,R);S>.9&&b<.1&&(x<.2&&(o[v+0]+=1),M<.2&&(o[v+2]+=1),R<.2&&(o[v+4]+=1))}}function u(v){r.push(v.x,v.y,v.z)}function p(v,x){const M=v*3;x.x=t[M+0],x.y=t[M+1],x.z=t[M+2]}function g(){const v=new D,x=new D,M=new D,R=new D,S=new St,b=new St,P=new St;for(let y=0,T=0;y<r.length;y+=9,T+=6){v.set(r[y+0],r[y+1],r[y+2]),x.set(r[y+3],r[y+4],r[y+5]),M.set(r[y+6],r[y+7],r[y+8]),S.set(o[T+0],o[T+1]),b.set(o[T+2],o[T+3]),P.set(o[T+4],o[T+5]),R.copy(v).add(x).add(M).divideScalar(3);const O=m(R);_(S,T+0,v,O),_(b,T+2,x,O),_(P,T+4,M,O)}}function _(v,x,M,R){R<0&&v.x===1&&(o[x]=v.x-1),M.x===0&&M.z===0&&(o[x]=R/2/Math.PI+.5)}function m(v){return Math.atan2(v.z,-v.x)}function f(v){return Math.atan2(-v.y,Math.sqrt(v.x*v.x+v.z*v.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ma(t.vertices,t.indices,t.radius,t.details)}}class ya extends Ma{constructor(t=1,e=0){const i=(1+Math.sqrt(5))/2,s=1/i,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-i,0,-s,i,0,s,-i,0,s,i,-s,-i,0,-s,i,0,s,-i,0,s,i,0,-i,0,-s,i,0,-s,-i,0,s,i,0,s],o=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,o,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new ya(t.radius,t.detail)}}class Sa extends Ma{constructor(t=1,e=0){const i=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(i,s,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new Sa(t.radius,t.detail)}}class Qn extends Ve{constructor(t=.5,e=1,i=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:o},i=Math.max(3,i),s=Math.max(1,s);const a=[],c=[],l=[],d=[];let h=t;const u=(e-t)/s,p=new D,g=new St;for(let _=0;_<=s;_++){for(let m=0;m<=i;m++){const f=r+m/i*o;p.x=h*Math.cos(f),p.y=h*Math.sin(f),c.push(p.x,p.y,p.z),l.push(0,0,1),g.x=(p.x/e+1)/2,g.y=(p.y/e+1)/2,d.push(g.x,g.y)}h+=u}for(let _=0;_<s;_++){const m=_*(i+1);for(let f=0;f<i;f++){const v=f+m,x=v,M=v+i+1,R=v+i+2,S=v+1;a.push(x,M,S),a.push(M,R,S)}}this.setIndex(a),this.setAttribute("position",new ce(c,3)),this.setAttribute("normal",new ce(l,3)),this.setAttribute("uv",new ce(d,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Qn(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class or extends Ve{constructor(t=1,e=32,i=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));const c=Math.min(o+a,Math.PI);let l=0;const d=[],h=new D,u=new D,p=[],g=[],_=[],m=[];for(let f=0;f<=i;f++){const v=[],x=f/i;let M=0;f===0&&o===0?M=.5/e:f===i&&c===Math.PI&&(M=-.5/e);for(let R=0;R<=e;R++){const S=R/e;h.x=-t*Math.cos(s+S*r)*Math.sin(o+x*a),h.y=t*Math.cos(o+x*a),h.z=t*Math.sin(s+S*r)*Math.sin(o+x*a),g.push(h.x,h.y,h.z),u.copy(h).normalize(),_.push(u.x,u.y,u.z),m.push(S+M,1-x),v.push(l++)}d.push(v)}for(let f=0;f<i;f++)for(let v=0;v<e;v++){const x=d[f][v+1],M=d[f][v],R=d[f+1][v],S=d[f+1][v+1];(f!==0||o>0)&&p.push(x,M,S),(f!==i-1||c<Math.PI)&&p.push(M,R,S)}this.setIndex(p),this.setAttribute("position",new ce(g,3)),this.setAttribute("normal",new ce(_,3)),this.setAttribute("uv",new ce(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new or(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class yi extends Ve{constructor(t=1,e=.4,i=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:s,arc:r},i=Math.floor(i),s=Math.floor(s);const o=[],a=[],c=[],l=[],d=new D,h=new D,u=new D;for(let p=0;p<=i;p++)for(let g=0;g<=s;g++){const _=g/s*r,m=p/i*Math.PI*2;h.x=(t+e*Math.cos(m))*Math.cos(_),h.y=(t+e*Math.cos(m))*Math.sin(_),h.z=e*Math.sin(m),a.push(h.x,h.y,h.z),d.x=t*Math.cos(_),d.y=t*Math.sin(_),u.subVectors(h,d).normalize(),c.push(u.x,u.y,u.z),l.push(g/s),l.push(p/i)}for(let p=1;p<=i;p++)for(let g=1;g<=s;g++){const _=(s+1)*p+g-1,m=(s+1)*(p-1)+g-1,f=(s+1)*(p-1)+g,v=(s+1)*p+g;o.push(_,m,v),o.push(m,f,v)}this.setIndex(o),this.setAttribute("position",new ce(a,3)),this.setAttribute("normal",new ce(c,3)),this.setAttribute("uv",new ce(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new yi(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class Kn extends Ls{constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new wt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new wt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=$u,this.normalScale=new St(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class mh extends Ue{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new wt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),e}}class cv extends mh{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ue.DEFAULT_UP),this.updateMatrix(),this.groundColor=new wt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const mo=new Te,Ed=new D,wd=new D;class lv{constructor(t){this.camera=t,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new St(512,512),this.map=null,this.mapPass=null,this.matrix=new Te,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new xc,this._frameExtents=new St(1,1),this._viewportCount=1,this._viewports=[new De(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,i=this.matrix;Ed.setFromMatrixPosition(t.matrixWorld),e.position.copy(Ed),wd.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(wd),e.updateMatrixWorld(),mo.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(mo),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(mo)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class dv extends lv{constructor(){super(new rh(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class uv extends mh{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ue.DEFAULT_UP),this.updateMatrix(),this.target=new Ue,this.shadow=new dv}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class hv{constructor(t=!0){this.autoStart=t,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=Td(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let t=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const e=Td();t=(e-this.oldTime)/1e3,this.oldTime=e,this.elapsedTime+=t}return t}}function Td(){return(typeof performance>"u"?Date:performance).now()}class fv{constructor(t,e,i=0,s=1/0){this.ray=new Zu(t,e),this.near=i,this.far=s,this.camera=null,this.layers=new _c,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}intersectObject(t,e=!0,i=[]){return zo(t,this,i,e),i.sort(bd),i}intersectObjects(t,e=!0,i=[]){for(let s=0,r=t.length;s<r;s++)zo(t[s],this,i,e);return i.sort(bd),i}}function bd(n,t){return n.distance-t.distance}function zo(n,t,e,i){if(n.layers.test(t.layers)&&n.raycast(t,e),i===!0){const s=n.children;for(let r=0,o=s.length;r<o;r++)zo(s[r],t,e,!0)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:hc}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=hc);const Bo=[14172970,1285519],pv=10197912,Ln=n=>n===0||n===1?Bo[n]:pv,U={bone:15392708,boneDark:13154705,cloth:3880003,clothDark:2762032,flesh:8885626,plague:9411672,leather:5980976,brass:13212222,copper:11888700,steel:9081755,iron:4868944,wood:8016434,skin:14726286,navy:4871779,stone:10327948,green:9240394,cyan:7333887,amber:16753978,red:16730682},Or=new Map,$i=(n,t)=>(Or.has(n)||Or.set(n,t()),Or.get(n)),ct=(n,t,e)=>$i(`b${n},${t},${e}`,()=>new _e(n,t,e)),bt=(n,t,e,i=8,s=!1)=>$i(`c${n},${t},${e},${i},${s}`,()=>new an(n,t,e,i,1,s)),Ot=(n,t=8,e=6)=>$i(`s${n},${t},${e}`,()=>new or(n,t,e)),we=(n,t,e=8)=>$i(`k${n},${t},${e}`,()=>new xs(n,t,e)),fe=(n,t,e=6,i=16)=>$i(`t${n},${t},${e},${i}`,()=>new yi(n,t,e,i)),Hs=n=>$i(`h${n}`,()=>new or(n,10,5,0,Math.PI*2,Math.PI/2,Math.PI/2)),mv=new D(0,1,0);class gv{constructor(t){this.g=new se,this.mats=new Map,this.team=Ln(t),this.spin=[]}m(t,e={}){const i=`${t}|${e.e??""}|${e.m??""}|${e.t??""}|${e.r??""}`;return this.mats.has(i)||this.mats.set(i,new Kn({color:t,roughness:e.r??.78,metalness:e.m??0,flatShading:!0,emissive:e.e!=null?e.e:0,emissiveIntensity:e.ei??(e.e!=null?1:0),transparent:e.t!=null,opacity:e.t??1,depthWrite:e.t==null})),this.mats.get(i)}add(t,e,i=[0,0,0],s=null,r=null,o=this.g){const a=new Gt(t,typeof e=="number"?this.m(e):e);return a.position.set(i[0],i[1],i[2]),s&&a.rotation.set(s[0],s[1],s[2]),r&&(typeof r=="number"?a.scale.setScalar(r):a.scale.set(r[0],r[1],r[2])),a.castShadow=!0,a.receiveShadow=!0,o.add(a),a}limb(t,e,i,s,r=this.g,o=i){const a=new D(...t),c=new D(...e),l=a.distanceTo(c),d=this.add(bt(o,i,1,6),s,[0,0,0],null,null,r);return d.scale.set(1,l,1),d.position.copy(a).add(c).multiplyScalar(.5),d.quaternion.setFromUnitVectors(mv,c.clone().sub(a).normalize()),d}joint(t,e,i,s,r,o){this.limb(t,e,s,r,o),this.limb(e,i,s*.9,r,o),this.add(Ot(s*1.15,6,4),r,e,null,null,o)}group(t=[0,0,0],e=this.g){const i=new se;return i.position.set(...t),e.add(i),i}eyes(t,e,i,s,r=.045,o){const a=this.m(s,{e:s,ei:1.6});this.add(Ot(r,6,4),a,[-i,t,e],null,null,o),this.add(Ot(r,6,4),a,[i,t,e],null,null,o)}stand(t){this.add(bt(.05,.05,t,6),this.m(15398655,{t:.35,r:.1}),[0,.2+t/2,0])}}function _v(n){n.add(bt(1,1.04,.16,28),3881528,[0,.08,0]),n.add(bt(.93,.95,.03,28),9406587,[0,.175,0]);const t=n.m(n.team,{e:n.team,ei:.35,r:.5});n.add(fe(.98,.075,6,36),t,[0,.17,0],[-Math.PI/2,0,0]),n.add(bt(1.07,1.09,.07,28),t,[0,.035,0])}const w=.19,Dt=Math.PI,Ad={pawn(n){n.add(bt(.22,.5,1.2,10),7301732,[0,w+.6,0]),n.add(Ot(.3,10,8),7301732,[0,w+1.45,0]),n.add(fe(.3,.06,6,12),n.team,[0,w+1.15,0],[-Dt/2,0,0])},necromancer(n){const t=U.cloth;n.add(bt(.26,.62,1.55,7),t,[0,w+.78,0]),n.add(bt(.44,.52,.24,7),n.team,[0,w+1.58,0]),n.add(we(.36,.78,7),U.clothDark,[0,w+2.08,-.05],[-.18,0,0]),n.add(Ot(.2,8,6),U.bone,[0,w+1.88,.1]),n.eyes(w+1.92,.27,.07,U.green),n.limb([.36,w+1.55,0],[.55,w+1.25,.25],.09,t),n.limb([-.36,w+1.55,0],[-.4,w+1.15,.3],.09,t),n.add(Ot(.08,6,4),U.bone,[-.4,w+1.1,.33]),n.limb([.6,w,.28],[.6,w+2.75,.28],.045,U.wood),n.add(Ot(.15,8,6),U.bone,[.6,w+2.8,.28]),n.add(we(.05,.3,5),U.bone,[.5,w+2.95,.28],[0,0,.7]),n.add(we(.05,.3,5),U.bone,[.7,w+2.95,.28],[0,0,-.7]),n.add(Ot(.11,8,6),n.m(U.green,{e:U.green,ei:1.4,t:.85}),[.6,w+3.12,.28]);for(let e=0;e<5;e++)n.add(we(.12,.28,4),t,[Math.cos(e*1.3)*.55,w+.08,Math.sin(e*1.3)*.55],[Dt,e,0])},skeleton(n){const t=U.bone;n.limb([.13,w+.95,0],[.15,w+.05,.05],.055,t),n.limb([-.13,w+.95,0],[-.17,w+.05,-.05],.055,t),n.add(ct(.36,.14,.2),t,[0,w+.97,0]),n.limb([0,w+.97,-.02],[0,w+1.6,0],.05,U.boneDark),n.add(bt(.24,.16,.42,6,!0),n.m(t,{r:.7}),[0,w+1.38,0]),n.add(Ot(.2,8,6),t,[0,w+1.82,.03]),n.add(ct(.2,.08,.16),t,[0,w+1.67,.08]),n.eyes(w+1.85,.2,.07,1710618,.05),n.add(ct(.6,.08,.14),t,[0,w+1.6,0]),n.joint([.3,w+1.58,0],[.38,w+1.25,.1],[.35,w+1.3,.42],.045,t),n.add(ct(.07,.95,.03),n.m(U.steel,{m:.5,r:.4}),[.35,w+1.78,.45],[.25,0,0]),n.add(ct(.26,.05,.06),U.iron,[.35,w+1.32,.42]),n.joint([-.3,w+1.58,0],[-.4,w+1.25,.05],[-.36,w+1.15,.3],.045,t),n.add(bt(.34,.34,.06,8),U.iron,[-.38,w+1.2,.36],[Dt/2,0,0]),n.add(bt(.2,.2,.07,8),n.team,[-.38,w+1.2,.37],[Dt/2,0,0])},ghoul(n){const t=U.flesh;for(const e of[1,-1]){n.joint([e*.2,w+.75,-.15],[e*.25,w+.42,.18],[e*.22,w+.03,-.05],.08,t),n.joint([e*.36,w+1.25,.25],[e*.55,w+.85,.5],[e*.45,w+.12,.78],.07,t);for(const i of[-1,0,1])n.add(we(.03,.18,4),U.boneDark,[e*.45+i*.06,w+.05,.88],[Dt/2,0,0])}n.add(Ot(.45,9,7),t,[0,w+1.05,.12],[.6,0,0],[1,.8,1.25]);for(let e=0;e<4;e++)n.add(we(.06,.16,4),U.boneDark,[0,w+1.32+e*.05,-.25+e*.16],[-.6,0,0]);n.add(Ot(.22,8,6),t,[0,w+1.2,.62],null,[1,.9,1.1]),n.add(ct(.26,.08,.24),U.boneDark,[0,w+1.05,.68],[.3,0,0]),n.eyes(w+1.27,.82,.08,16769126,.04),n.add(ct(.5,.3,.06),n.team,[0,w+.68,.33],[.2,0,0])},bonehound(n){const t=U.bone;n.add(bt(.27,.22,.95,7,!0),n.m(t),[0,w+.85,-.05],[Dt/2,0,0]),n.limb([0,w+1.05,-.6],[0,w+1.08,.45],.06,U.boneDark);for(const e of[1,-1])n.joint([e*.2,w+.75,.35],[e*.25,w+.38,.45],[e*.24,w+.02,.4],.06,t),n.joint([e*.2,w+.75,-.45],[e*.26,w+.4,-.7],[e*.24,w+.02,-.5],.06,t);n.add(ct(.34,.3,.5),t,[0,w+1.15,.78],[.2,0,0]),n.add(ct(.28,.1,.42),U.boneDark,[0,w+.92,.85],[.45,0,0]),n.add(we(.06,.25,4),t,[.13,w+1.4,.65],[-.4,0,0]),n.add(we(.06,.25,4),t,[-.13,w+1.4,.65],[-.4,0,0]),n.eyes(w+1.2,1.03,.09,U.red,.045),n.limb([0,w+1,-.6],[0,w+1.45,-.95],.04,t),n.add(fe(.22,.05,5,10),n.team,[0,w+1.05,.5],[.6,0,0])},wraith(n){const t=n.group([0,.55,0]);n.stand(.5);const e=n.m(9419202,{t:.88,e:2789280,ei:.3,r:.4});n.add(bt(.28,.66,1.5,7,!0),e,[0,w+.9,0],null,null,t);for(let i=0;i<7;i++){const s=i/7*Dt*2;n.add(we(.14,.5+i%3*.12,4),e,[Math.cos(s)*.55,w+0,Math.sin(s)*.55],[Dt,0,0],null,t)}n.add(we(.36,.75,7),e,[0,w+1.95,-.05],[-.25,0,0],null,t),n.add(Ot(.22,8,6),1581096,[0,w+1.78,.1],null,null,t),n.eyes(w+1.82,.29,.08,U.cyan,.05,t);for(const i of[1,-1]){n.joint([i*.3,w+1.5,0],[i*.5,w+1.35,.35],[i*.38,w+1.25,.75],.06,e,t);for(const s of[-1,0,1])n.add(we(.025,.22,4),U.boneDark,[i*.38+s*.05,w+1.25,.88],[Dt/2,0,0],null,t)}n.add(fe(.3,.05,5,12),n.team,[0,w+1.5,0],[-Dt/2,0,0],null,t),n.g.userData.bob=t},plague_bearer(n){for(const t of[1,-1])n.limb([t*.22,w+.6,0],[t*.25,w+.02,.05],.1,U.leather);n.add(Ot(.6,10,8),U.plague,[0,w+1,0],null,[1,.85,.95]),n.add(bt(.5,.66,.5,8,!0),n.m(U.cloth),[0,w+.65,0]),n.add(ct(.5,.55,.1),n.team,[0,w+.9,.52],[.1,0,0]),n.add(Ot(.23,8,6),U.leather,[0,w+1.65,.05]),n.add(we(.1,.45,6),U.leather,[0,w+1.58,.4],[Dt/2+.3,0,0]),n.eyes(w+1.72,.24,.09,14221178,.055),n.add(bt(.42,.42,.04,10),U.clothDark,[0,w+1.83,0]),n.add(bt(.18,.22,.3,8),U.clothDark,[0,w+1.98,0]),n.joint([.5,w+1.25,0],[.7,w+1.05,.2],[.72,w+1.15,.45],.08,U.plague),n.limb([.72,w+1.15,.45],[.72,w+.6,.5],.015,U.iron),n.add(Ot(.16,8,6),n.m(U.brass,{m:.4}),[.72,w+.5,.5]),n.add(Ot(.22,8,6),n.m(12124010,{t:.35,e:8191786,ei:.6}),[.72,w+.6,.5]),n.joint([-.5,w+1.25,0],[-.65,w+.9,.15],[-.5,w+.85,.45],.08,U.plague)},bone_colossus(n){const t=U.bone,e=U.boneDark;for(const i of[1,-1])n.joint([i*.32,w+1,0],[i*.42,w+.55,.15],[i*.45,w+.05,0],.12,t);n.add(ct(.8,.25,.45),e,[0,w+1.05,0]),n.limb([0,w+1.05,-.05],[0,w+2.2,-.05],.09,e),n.add(bt(.55,.32,.95,7,!0),n.m(t),[0,w+1.7,0]),n.add(Ot(.2,8,6),n.m(U.green,{e:U.green,ei:1.2}),[0,w+1.7,0]),n.add(ct(1.4,.18,.4),t,[0,w+2.2,0]);for(const i of[1,-1])n.add(Ot(.26,8,6),t,[i*.75,w+2.3,0]),n.add(we(.07,.35,5),e,[i*.75,w+2.6,-.05],[0,0,-i*.4]),n.joint([i*.75,w+2.15,.05],[i*.95,w+1.5,.25],[i*.88,w+.85,.5],.12,t),n.add(Ot(.22,7,5),e,[i*.88,w+.75,.52]);n.add(Ot(.22,8,6),t,[0,w+2.48,.2]),n.eyes(w+2.5,.39,.08,U.green,.05),n.add(we(.06,.3,4),e,[.15,w+2.72,.15],[0,0,-.5]),n.add(we(.06,.3,4),e,[-.15,w+2.72,.15],[0,0,.5]),n.add(ct(.9,.5,.06),n.team,[0,w+.85,.26])},grave_totem(n){n.add(ct(1.1,.35,1.1),U.stone,[0,w+.17,0],[0,.3,0]),n.add(ct(.75,.25,.75),8880501,[0,w+.45,0],[0,.7,0]),n.limb([0,w+.5,0],[0,w+2.9,0],.08,U.wood);for(let t=0;t<3;t++)n.add(Ot(.22,8,6),U.bone,[Math.sin(t*2)*.05,w+1.05+t*.45,.06]),n.eyes(w+1.08+t*.45,.25,.07,U.green,.04);n.add(ct(1.4,.1,.1),U.wood,[0,w+2.55,0],[0,0,.08]);for(const t of[1,-1])n.limb([t*.6,w+2.55,0],[t*.6,w+2.1,0],.012,U.iron),n.add(Ot(.12,7,5),U.bone,[t*.6,w+2,0]);n.add(fe(.3,.04,5,16),n.m(U.green,{e:U.green,ei:1.4}),[0,w+3.05,0]),n.add(ct(.5,.7,.04),n.team,[0,w+2.15,.07])},plague_cauldron(n){for(let t=0;t<3;t++){const e=t*2.09;n.limb([Math.cos(e)*.5,w+.55,Math.sin(e)*.5],[Math.cos(e)*.72,w,Math.sin(e)*.72],.05,U.iron)}n.add(ct(.8,.12,.14),U.wood,[0,w+.08,0],[0,.5,0]),n.add(ct(.8,.12,.14),U.wood,[0,w+.08,0],[0,-.6,0]),n.add(Ot(.2,6,4),n.m(U.amber,{e:U.amber,ei:1.2}),[0,w+.18,0]),n.add(Hs(.75),n.m(U.iron,{m:.4,r:.5}),[0,w+1.05,0],[0,0,0],[1,.85,1]),n.add(fe(.72,.07,6,20),U.iron,[0,w+1.05,0],[-Dt/2,0,0]),n.add(bt(.68,.68,.03,20),n.m(10288970,{e:7134240,ei:1}),[0,w+1,0]);for(let t=0;t<5;t++)n.add(Ot(.07+t%2*.05,6,4),n.m(12910474,{e:8191786,ei:.8}),[Math.cos(t*1.7)*.35,w+1.06,Math.sin(t*1.7)*.35]);n.limb([.3,w+.95,.1],[.55,w+1.85,-.2],.035,U.wood),n.add(ct(.5,.3,.05),n.team,[0,w+.72,.72],[-.3,0,0])},artificer(n){for(const e of[1,-1])n.limb([e*.15,w+.9,0],[e*.18,w+.08,.02],.08,U.navy),n.add(ct(.18,.14,.3),U.leather,[e*.18,w+.07,.06]);n.add(bt(.3,.48,1.1,8),U.leather,[0,w+1.1,0]),n.add(fe(.26,.08,6,12),n.team,[0,w+1.62,0],[-Dt/2,0,0]),n.add(Ot(.21,8,6),U.skin,[0,w+1.85,.03]),n.add(ct(.36,.08,.06),U.iron,[0,w+1.93,.18]);for(const e of[1,-1])n.add(bt(.07,.07,.07,8),n.m(10479871,{e:4897023,ei:.6}),[e*.09,w+1.93,.22],[Dt/2,0,0]);n.add(bt(.32,.32,.03,10),U.clothDark,[0,w+2.03,0]),n.add(bt(.19,.2,.38,10),U.clothDark,[0,w+2.22,0]),n.add(bt(.2,.2,.06,10),n.m(U.brass,{m:.6,r:.35}),[0,w+2.1,0]);const t=n.m(U.brass,{m:.6,r:.35});n.add(bt(.26,.26,.8,10),t,[0,w+1.3,-.45]),n.add(bt(.07,.09,.7,6),U.iron,[.15,w+1.95,-.5]),n.add(bt(.09,.07,.08,6),U.iron,[.15,w+2.32,-.5]),n.limb([-.25,w+1,-.4],[-.45,w+1.2,-.1],.04,n.m(U.copper,{m:.5})),n.joint([.35,w+1.5,0],[.5,w+1.2,.2],[.55,w+1.35,.45],.07,U.leather),n.limb([.55,w+.6,.5],[.55,w+2.1,.5],.04,U.steel),n.add(ct(.32,.2,.1),n.m(U.steel,{m:.6}),[.55,w+2.15,.5]),n.joint([-.35,w+1.5,0],[-.45,w+1.15,.1],[-.4,w+1,.3],.07,U.leather)},rifleman(n){for(const t of[1,-1])n.limb([t*.13,w+.85,0],[t*.17,w+.05,t*.08],.075,U.navy);n.add(bt(.24,.3,.75,8),U.navy,[0,w+1.2,0]),n.add(ct(.12,.8,.52),n.team,[0,w+1.25,0],[.7,0,.55]),n.add(ct(.36,.4,.2),U.leather,[0,w+1.25,-.3]),n.add(Ot(.18,8,6),U.skin,[0,w+1.72,.02]),n.add(Hs(.26),n.m(U.brass,{m:.6,r:.35}),[0,w+1.74,0],[Dt,0,0],[1,.55,1]),n.add(bt(.33,.33,.03,10),n.m(U.brass,{m:.6,r:.35}),[0,w+1.76,0]),n.add(we(.03,.12,5),n.m(U.brass,{m:.6}),[0,w+1.96,0]),n.limb([.18,w+1.38,-.25],[.18,w+1.5,1.05],.035,U.iron),n.add(ct(.07,.14,.45),U.wood,[.18,w+1.35,-.1]),n.joint([.28,w+1.5,0],[.32,w+1.25,.12],[.2,w+1.38,.1],.06,U.navy),n.joint([-.28,w+1.5,0],[-.12,w+1.3,.35],[.15,w+1.43,.6],.06,U.navy)},automaton(n){const t=n.m(U.steel,{m:.5,r:.45}),e=n.m(U.brass,{m:.6,r:.35});for(const i of[1,-1])n.add(ct(.22,.75,.25),t,[i*.2,w+.45,0]),n.add(ct(.28,.12,.4),U.iron,[i*.2,w+.06,.06]),n.add(ct(.2,.55,.22),t,[i*.62,w+1.15,.08]),n.add(Ot(.14,6,4),e,[i*.58,w+1.5,0]),n.add(ct(.24,.2,.24),U.iron,[i*.62,w+.78,.12]);n.add(bt(.5,.4,.85,8),e,[0,w+1.2,0]),n.add(fe(.46,.05,5,16),n.m(U.copper,{m:.5}),[0,w+1.05,0],[-Dt/2,0,0]),n.add(ct(.42,.3,.06),n.team,[0,w+1.3,.43]),n.add(ct(.38,.32,.34),t,[0,w+1.8,.02]),n.add(bt(.08,.08,.06,10),n.m(U.amber,{e:U.amber,ei:1.6}),[0,w+1.83,.2],[Dt/2,0,0]),n.add(bt(.08,.1,.55,6),U.iron,[0,w+1.85,-.35])},mortar(n){const t=n.m(U.brass,{m:.6,r:.35});n.add(bt(.75,.85,.16,8),U.iron,[0,w+.08,0]);for(const i of[1,-1])n.add(ct(.12,.6,.4),U.wood,[i*.4,w+.42,0]),n.add(fe(.3,.05,5,12),U.wood,[i*.55,w+.32,-.15],[0,Dt/2,0]);const e=n.group([0,w+.7,0]);e.rotation.x=.75,n.add(bt(.27,.32,1.25,12),t,[0,.35,0],null,null,e),n.add(fe(.28,.06,6,14),t,[0,.97,0],[Dt/2,0,0],null,e),n.add(bt(.2,.2,.05,10),1710618,[0,.98,0],null,null,e),n.add(fe(.32,.04,5,14),n.team,[0,.1,0],[Dt/2,0,0],null,e);for(let i=0;i<3;i++)n.add(Ot(.12,6,5),U.iron,[-.55+i*.12,w+.12,-.55+i%2*.1]);n.limb([.6,w+.1,-.6],[.6,w+1.7,-.6],.025,U.wood),n.add(ct(.03,.3,.45),n.team,[.6,w+1.55,-.38])},steam_knight(n){const t=n.m(U.steel,{m:.5,r:.45}),e=n.m(U.brass,{m:.6,r:.35});for(const i of[1,-1])n.joint([i*.25,w+1,0],[i*.32,w+.55,.12],[i*.3,w+.12,0],.13,t),n.add(ct(.3,.18,.45),U.iron,[i*.3,w+.09,.07]);n.add(ct(.8,.75,.6),t,[0,w+1.45,0],null,[1,1,1]),n.add(ct(.84,.12,.64),e,[0,w+1.1,0]),n.add(ct(.4,.35,.05),n.team,[0,w+1.5,.31]);for(const i of[1,-1])n.add(Hs(.3),n.team,[i*.52,w+1.72,0],[Dt,0,0],[1,.8,1]),n.add(bt(.11,.13,.85,8),U.iron,[i*.22,w+2.05,-.38]),n.add(Ot(.12,6,4),n.m(14540253,{t:.7}),[i*.22,w+2.55,-.38]);n.add(ct(.36,.38,.38),t,[0,w+2.05,.05]),n.add(ct(.28,.05,.05),n.m(U.amber,{e:U.amber,ei:1.5}),[0,w+2.08,.24]),n.add(we(.08,.2,4),e,[0,w+2.32,.05]),n.joint([.55,w+1.6,0],[.7,w+1.25,.2],[.65,w+1.3,.45],.1,t),n.limb([.65,w+.6,.5],[.65,w+2.3,.5],.045,U.wood),n.add(ct(.5,.3,.3),U.iron,[.65,w+2.3,.5]),n.joint([-.55,w+1.6,0],[-.68,w+1.2,.15],[-.6,w+.95,.35],.1,t)},gyrocopter(n){n.stand(.9);const t=n.group([0,.95,0]),e=n.m(U.brass,{m:.6,r:.35});n.add(Ot(.42,10,8),e,[0,w+.45,.05],null,[1,.85,1.5],t),n.add(Ot(.16,8,6),U.skin,[0,w+.85,.2],null,null,t),n.add(ct(.3,.06,.08),U.iron,[0,w+.88,.33],null,null,t),n.limb([0,w+.45,-.4],[0,w+.65,-1.1],.06,U.iron,t),n.add(ct(.04,.35,.25),n.team,[0,w+.75,-1.1],null,null,t);for(const s of[1,-1])n.limb([s*.3,w+0,.45],[s*.3,w+0,-.45],.03,U.iron,t);n.limb([0,w+.75,0],[0,w+1.1,0],.04,U.iron,t);const i=n.group([0,w+1.12,0],t);n.add(ct(2.1,.03,.14),U.wood,[0,0,0],null,null,i),n.add(ct(.14,.03,2.1),U.wood,[0,0,0],null,null,i),n.add(ct(.35,.18,.18),n.team,[0,w+.45,.5],null,null,t),n.spin.push({obj:i,speed:14}),n.g.userData.bob=t},tesla_coil(n){n.add(bt(.7,.85,.35,8),U.iron,[0,w+.17,0]),n.add(bt(.18,.28,2,8),n.m(U.steel,{m:.5}),[0,w+1.3,0]);const t=n.m(U.copper,{m:.6,r:.35});for(let e=0;e<6;e++)n.add(fe(.3-e*.02,.06,5,14),t,[0,w+.6+e*.25,0],[-Dt/2,0,0]);n.add(fe(.42,.11,8,18),n.m(U.steel,{m:.7,r:.25}),[0,w+2.35,0],[-Dt/2,0,0]),n.add(Ot(.24,10,8),n.m(12186367,{e:U.cyan,ei:1.8}),[0,w+2.55,0]),n.add(ct(.5,.18,.05),n.team,[0,w+.25,.78]);for(const e of[1,-1])n.add(ct(.05,.18,.5),n.team,[e*.78,w+.25,0])},turret(n){n.add(bt(.72,.85,.5,6),U.iron,[0,w+.25,0]),n.add(bt(.5,.6,.18,12),n.m(U.brass,{m:.6,r:.35}),[0,w+.6,0]);const t=n.group([0,w+.95,0]);n.add(ct(.75,.5,.7),n.m(U.steel,{m:.5}),[0,0,0],null,null,t),n.add(ct(.77,.15,.4),n.team,[0,.12,-.1],null,null,t);for(const e of[1,-1])n.limb([e*.15,0,.3],[e*.15,.04,1.15],.07,U.iron,t),n.add(bt(.1,.1,.12,8),U.iron,[e*.15,.04,1.12],[Dt/2,0,0],null,t);n.add(ct(.2,.2,.2),n.m(U.amber,{e:U.amber,ei:1.2}),[0,.3,.15],null,null,t)},shield_pylon(n){for(let e=0;e<3;e++){const i=e*2.09+.5;n.limb([Math.cos(i)*.75,w,Math.sin(i)*.75],[0,w+1.2,0],.06,n.m(U.brass,{m:.6}))}n.limb([0,w,0],[0,w+2,0],.08,U.steel),n.add($i("oct",()=>new Sa(.32)),n.m(11466734,{e:2808004,ei:1.3,t:.9}),[0,w+2.45,0],null,[1,1.5,1]);const t=n.group([0,w+2.45,0]);n.add(fe(.6,.04,5,20),n.team,[0,0,0],[-Dt/2+.3,0,0],null,t),n.add(fe(.75,.03,5,20),n.m(U.brass,{m:.6}),[0,0,0],[-Dt/2-.3,0,0],null,t),n.spin.push({obj:t,speed:1.5}),n.add(Hs(.95),n.m(10482687,{t:.12,e:2808004,ei:.4}),[0,w,0],[Dt,0,0]).castShadow=!1},drone(n){n.stand(.7);const t=n.group([0,.75,0]),e=n.m(U.brass,{m:.6,r:.35});n.add(Ot(.38,10,8),e,[0,w+.4,0],null,null,t),n.add(fe(.38,.05,5,16),n.team,[0,w+.4,0],[-Dt/2,0,0],null,t),n.add(bt(.12,.12,.08,10),n.m(U.red,{e:U.red,ei:1.5}),[0,w+.45,.36],[Dt/2,0,0],null,t);for(const i of[1,-1]){n.limb([i*.3,w+.5,0],[i*.75,w+.6,0],.03,U.iron,t);const s=n.group([i*.75,w+.65,0],t);n.add(ct(.7,.02,.08),U.iron,[0,0,0],null,null,s),n.spin.push({obj:s,speed:22*i})}n.g.userData.bob=t},signal_drone(n){n.stand(.9);const t=n.group([0,.95,0]),e=n.m(U.brass,{m:.6,r:.35}),i=n.m(U.steel,{m:.5,r:.4});n.add(ct(.62,.28,.72),e,[0,w+.35,0],null,null,t),n.add(ct(.66,.08,.5),n.team,[0,w+.52,-.05],null,null,t),n.add(bt(.1,.1,.1,8),n.m(U.red,{e:U.red,ei:1.6}),[0,w+.33,.38],[Dt/2,0,0],null,t),n.limb([0,w+.5,-.15],[0,w+.95,-.25],.03,U.iron,t),n.add(Hs(.3),i,[0,w+1,-.28],[-Dt/2-.5,0,0],[1,.45,1],t),n.add(Ot(.06,6,4),n.m(U.cyan,{e:U.cyan,ei:1.8}),[0,w+1.12,-.12],null,null,t);for(const s of[1,-1])for(const r of[1,-1]){n.limb([s*.3,w+.4,r*.3],[s*.62,w+.48,r*.55],.025,U.iron,t);const o=n.group([s*.62,w+.52,r*.55],t);n.add(ct(.5,.02,.07),U.iron,[0,0,0],null,null,o),n.spin.push({obj:o,speed:24*s*r})}n.g.userData.bob=t},conduit_acolyte(n){n.add(bt(.22,.55,1.45,8),5917294,[0,w+.73,0]),n.add(bt(.5,.56,.08,8),14141864,[0,w+.06,0]),n.add(fe(.24,.06,6,12),n.team,[0,w+1.2,0],[-Dt/2,0,0]),n.add(we(.3,.6,8),4602455,[0,w+1.78,-.04],[-.15,0,0]),n.add(Ot(.16,8,6),2761779,[0,w+1.62,.08]),n.eyes(w+1.64,.22,.06,U.cyan,.04),n.joint([.3,w+1.38,0],[.48,w+1.12,.2],[.45,w+1.3,.42],.07,5917294),n.joint([-.3,w+1.38,0],[-.42,w+1.05,.12],[-.3,w+.95,.3],.07,5917294),n.limb([.45,w,.45],[.45,w+2.3,.45],.035,U.wood),n.add(fe(.13,.03,5,12),n.m(U.brass,{m:.6}),[.45,w+2.38,.45],[-Dt/2,0,0]);const i=n.group([.45,w+2.62,.45]);n.add(Ot(.15,10,8),n.m(14087935,{e:U.cyan,ei:1.8}),[0,0,0],null,null,i),n.add(fe(.26,.018,4,20),n.m(U.cyan,{e:U.cyan,ei:1.2}),[0,0,0],[-Dt/2+.4,0,0],null,i),n.spin.push({obj:i,speed:2.2});const s=n.group([0,w+.02,0]);for(let r=0;r<6;r++){const o=r/6*Dt*2;n.add(ct(.16,.02,.06),n.m(U.cyan,{e:U.cyan,ei:1}),[Math.cos(o)*.82,0,Math.sin(o)*.82],[0,-o,0],null,s)}n.spin.push({obj:s,speed:-.6})},bone_wall(n){n.add(ct(2.12,.22,.95),7300956,[0,.11,0]),n.add(ct(2.12,.1,.18),n.m(n.team,{e:n.team,ei:.35}),[0,.2,.47]),n.add(ct(2.12,.1,.18),n.m(n.team,{e:n.team,ei:.35}),[0,.2,-.47]);const t=[2.1,2.5,2.25,2.6,2.15];for(let e=0;e<5;e++){const i=-.84+e*.42,s=t[e];n.limb([i,.2,0],[i+(e%2?.04:-.04),s,0],.1,e%2?U.bone:U.boneDark),n.add(we(.1,.3,5),U.bone,[i,s+.12,0])}for(const e of[.85,1.6])n.add(ct(2.1,.14,.16),U.boneDark,[0,e,.12],[0,0,(e-1.2)*.04]);for(const e of[-.42,.42])n.add(Ot(.2,8,6),U.bone,[e,1.25,.22]),n.eyes(1.28,.38,.07,U.green,.04);n.add(ct(.5,.5,.04),n.team,[0,.62,.22])},brass_barricade(n){const t=n.m(U.steel,{m:.55,r:.45}),e=n.m(U.brass,{m:.6,r:.35});n.add(ct(2.12,.2,1),U.iron,[0,.1,0]),n.add(ct(2.12,1.95,.22),t,[0,1.15,.12]),n.add(ct(2.12,.14,.3),e,[0,2.15,.12]),n.add(ct(2.12,.32,.05),n.m(n.team,{e:n.team,ei:.3}),[0,1.55,.25]);for(const i of[-.7,0,.7]){n.add(ct(.06,1.95,.06),e,[i,1.15,.25]),n.limb([i,.2,-.45],[i,1.7,.02],.05,U.iron);for(const s of[.55,1,1.95])n.add(Ot(.045,5,4),e,[i+.12,s,.25])}n.add(ct(.3,.08,.05),n.m(U.amber,{e:U.amber,ei:1.4}),[.35,1.9,.26])},relic_obelisk(n){const t=n.m(9407106,{r:.9});n.add(bt(.22,.36,2.4,4),t,[0,w+.5+1.2,0],[0,Dt/4,0]),n.add(we(.27,.42,4),n.m(n.team,{e:n.team,ei:.9}),[0,w+3.1,0],[0,Dt/4,0]);const e=n.m(12580095,{e:U.cyan,ei:1.6});for(let i=0;i<4;i++){const s=i/4*Dt*2;for(let r=0;r<3;r++)n.add(ct(.09,.16,.02),e,[Math.sin(s)*.3,w+1.1+r*.5,Math.cos(s)*.3],[0,s,0])}},relic_censer(n){const t=n.m(U.iron,{m:.5,r:.5});for(let i=0;i<3;i++){const s=i/3*Dt*2;n.limb([Math.cos(s)*.6,w+.5,Math.sin(s)*.6],[0,w+2.7,0],.045,t)}const e=n.group([0,w+2.7,0]);n.limb([0,0,0],[0,-.9,0],.015,t,e),n.add(Ot(.36,8,6),n.m(U.brass,{m:.6,r:.35}),[0,-1.15,0],null,[1,.8,1],e),n.add(fe(.33,.04,5,14),n.team,[0,-1.15,0],[-Dt/2,0,0],null,e),n.add(Ot(.2,8,6),n.m(14221210,{e:8191786,ei:1.5}),[0,-.92,0],null,null,e);for(let i=0;i<4;i++)n.add(Ot(.13+i*.04,6,4),n.m(13621440,{t:.4}),[Math.sin(i*1.9)*.12,-.6+i*.32,Math.cos(i*1.9)*.12],null,null,e);n.spin.push({obj:e,speed:.8})},relic_dynamo(n){const t=n.m(U.brass,{m:.6,r:.35}),e=n.m(U.copper,{m:.6,r:.35});n.add(bt(.42,.5,1.2,10),t,[0,w+1.1,0]),n.add(bt(.2,.2,.9,8),n.m(13170431,{e:U.cyan,ei:1.7,t:.9}),[0,w+2.1,0]);const i=n.group([0,w+2.1,0]);n.add(fe(.62,.07,6,22),e,[0,0,0],[-Dt/2,0,0],null,i);for(let s=0;s<4;s++)n.add(ct(1.24,.05,.06),e,[0,0,0],[0,s/4*Dt,0],null,i);n.spin.push({obj:i,speed:3}),n.add(bt(.46,.46,.14,10),n.team,[0,w+1.5,0]),n.add(Ot(.12,8,6),n.m(U.amber,{e:U.amber,ei:1.6}),[0,w+2.65,0])},relic_lens(n){const t=n.m(U.brass,{m:.6,r:.35});n.limb([0,w+.4,0],[0,w+1.5,0],.08,U.iron);const e=n.group([0,w+2.2,0]);n.add(fe(.68,.08,6,24),t,[0,0,0],null,null,e),n.add(bt(.64,.64,.05,24),n.m(14218495,{t:.45,e:7329023,ei:.5,r:.1}),[0,0,0],[Dt/2,0,0],null,e),n.add(fe(.78,.035,5,24),n.team,[0,0,0],null,null,e),n.limb([0,-.75,0],[0,-.68,0],.1,t,e),n.spin.push({obj:e,speed:.7})}},Ho=new Set(["bone_wall","brass_barricade"]),xv=new Set(["relic_obelisk","relic_censer","relic_dynamo","relic_lens"]),Rd=n=>Ho.has(n);function vv(n){const t=n.m(12170151,{r:.95});n.add(bt(1,1.08,.28,6),t,[0,.14,0]),n.add(bt(.78,.86,.22,6),10722705,[0,.38,0],[0,Dt/6,0]),n.add(fe(.95,.06,4,6),n.m(n.team,{e:n.team,ei:.5}),[0,.29,0],[-Dt/2,0,Dt/6])}function Mv(n){n.limb([-.75,w,-.6],[-.75,w+3.6,-.6],.035,U.wood),n.add(ct(.03,.7,.9),n.m(n.team,{e:n.team,ei:.25}),[-.75,w+3.15,-.15]),n.add(Ot(.08,6,4),n.m(U.brass,{m:.6}),[-.75,w+3.65,-.6])}function Cd(n,t,e=.6,i={}){const s=Ad[n]?n:"pawn",r=new gv(t),o=r.g;xv.has(s)?vv(r):Ho.has(s)||_v(r);const a=r.group();r.g=a,Ad[s](r),i.commander&&Mv(r);const c=i.figure??1,l=1+(c-1)*.5;a.scale.set(l,c,l),r.g=o,o.scale.setScalar(e),o.updateMatrixWorld(!0);const d=new Wi().setFromObject(o);return o.userData={key:s,spin:r.spin,bob:a.userData.bob,height:d.max.y,wall:Ho.has(s)},o}function Pd(n){n.traverse(t=>{var e;t.isMesh&&((e=t.material)!=null&&e.dispose)&&t.material.dispose()})}const zt={minX:-24,maxX:24,minZ:-16,maxZ:16},Go=16777215;function yv(n){const t=new hh({canvas:n,antialias:!0});return t.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),t.outputColorSpace=ye,t.toneMapping=Nu,t.toneMappingExposure=1,t.shadowMap.enabled=!0,t.shadowMap.type=Du,t.setClearColor(Go,1),t}function Sv(){const n=zt.maxX-zt.minX,t=zt.maxZ-zt.minZ,e=40,i=1,s=document.createElement("canvas");s.width=(n+i*2)*e,s.height=(t+i*2)*e;const r=s.getContext("2d"),o=g=>(g-zt.minX+i)*e,a=g=>(g-zt.minZ+i)*e;let c=7;const l=()=>(c=c*16807%2147483647)/2147483647,d=(g,_,m,f,v,x,M,R)=>{r.strokeStyle=x,r.lineCap="round";for(let S=0;S<3;S++){r.globalAlpha=M*(S===0?1:.4),r.lineWidth=v*(S===0?1:.6),r.setLineDash(R?R.map(P=>P*e):[]);const b=()=>(l()-.5)*v*.6;r.beginPath(),r.moveTo(o(g)+b(),a(_)+b()),r.lineTo(o(m)+b(),a(f)+b()),r.stroke()}r.globalAlpha=1},h="#7f8794";for(let g=zt.minX+4;g<zt.maxX;g+=4)d(g,zt.minZ,g,zt.maxZ,1.6,h,.12);for(let g=zt.minZ+4;g<zt.maxZ;g+=4)d(zt.minX,g,zt.maxX,g,1.6,h,.12);d(0,zt.minZ,0,zt.maxZ,3,h,.45,[.6,.5]);const u=[[zt.minX,zt.minZ],[zt.maxX,zt.minZ],[zt.maxX,zt.maxZ],[zt.minX,zt.maxZ]];for(let g=0;g<4;g++)d(...u[g],...u[(g+1)%4],5,"#5f6672",.6);for(let g=zt.minX+1;g<zt.maxX;g++){const _=g%4===0?.7:.35;d(g,zt.minZ,g,zt.minZ+_,1.5,"#5f6672",.4),d(g,zt.maxZ,g,zt.maxZ-_,1.5,"#5f6672",.4)}const p=new Sc(s);return p.colorSpace=ye,p.anisotropy=8,{tex:p,w:n+i*2,h:t+i*2}}function Ev(n){n.background=new wt(Go),n.fog=new Mc(Go,55,130);const t=new Gt(new gn(220,64),new Kn({color:16316403,roughness:1,metalness:0}));t.rotation.x=-Math.PI/2,t.receiveShadow=!0,t.name="ground",n.add(t);const{tex:e,w:i,h:s}=Sv(),r=new Gt(new On(i,s),new Kn({map:e,transparent:!0,roughness:1,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1}));r.rotation.x=-Math.PI/2,r.position.y=.005,r.receiveShadow=!0,r.renderOrder=1,n.add(r);const o=new cv(16777215,14275528,3.6);n.add(o);const a=new uv(16775920,4.2);a.position.set(-22,40,18),a.castShadow=!0,a.shadow.mapSize.set(4096,4096);const c=a.shadow.camera;return c.left=-34,c.right=34,c.top=26,c.bottom=-26,c.near=5,c.far=110,a.shadow.bias=-4e-4,a.shadow.normalBias=.03,n.add(a),n.add(a.target),{ground:t,keyLight:a,hemi:o}}function wv(n,t,e=64){return new Qn(n-t/2,n+t/2,e)}function Tv(n){const t=new se;t.position.set(n.x,0,n.z);const e=Math.min(1.5,Math.max(.8,n.radius*.45)),i=new Kn({color:12367530,roughness:.95,flatShading:!0}),s=new Gt(new yi(e,e*.2,6,n.type==="archive"?4:14),i);s.rotation.x=-Math.PI/2,s.position.y=e*.12,s.scale.z=.7,n.type==="archive"&&(s.rotation.z=Math.PI/4,i.color.set(11118260)),s.castShadow=s.receiveShadow=!0,t.add(s);for(let b=0;b<7;b++){const P=b/7*Math.PI*2+.3,y=new Gt(new ya(e*.22,0),i);y.position.set(Math.cos(P)*e*1.18,e*.1,Math.sin(P)*e*1.18),y.rotation.set(b,b*2,0),y.scale.y=.6,y.castShadow=y.receiveShadow=!0,t.add(y)}const r=new Gt(new gn(e*.95,24),new Kn({color:9275260,roughness:1}));r.rotation.x=-Math.PI/2,r.position.y=.02,t.add(r);const o=new Ie({color:11184810,transparent:!0,opacity:.9,toneMapped:!1}),a=new Gt(new gn(e*.85,24),o);a.rotation.x=-Math.PI/2,a.position.y=e*.14,t.add(a);const c=n.type==="archive",l=new Kn({color:16777215,emissive:11184810,emissiveIntensity:1,flatShading:!0,roughness:.3}),d=new se,h=new se;if(c){const b=new Kn({color:5913130,roughness:.8,flatShading:!0});for(const y of[1,-1]){const T=new se;T.rotation.z=y*.38,d.add(T);const O=new Gt(new _e(e*.55,e*.04,e*.75),b);O.position.x=y*e*.27,O.castShadow=!0,T.add(O);const V=new Gt(new _e(e*.5,e*.06,e*.68),l);V.position.set(y*e*.26,e*.045,0),T.add(V)}const P=new Kn({color:14275266,roughness:.7,flatShading:!0,emissive:0});for(let y=0;y<3;y++){const T=y/3*Math.PI*2,O=new Gt(new _e(e*.22,e*.3,e*.04),P);O.position.set(Math.cos(T)*e*.95,0,Math.sin(T)*e*.95),O.rotation.y=-T+Math.PI/2,O.castShadow=!0,h.add(O)}h.userData.tabMat=P}else{const b=new Gt(new Sa(e*.3),l);b.scale.y=1.7,b.castShadow=!0,d.add(b)}d.position.y=e*.9,c&&d.scale.setScalar(1.5),t.add(d,h);const u=new Ie({color:11184810,transparent:!0,opacity:.25,depthWrite:!1,toneMapped:!1}),p=new Gt(new gn(e*2.2,32),u);p.rotation.x=-Math.PI/2,p.position.y=.012,t.add(p);const g=new Ie({color:10066329,transparent:!0,opacity:.55,depthWrite:!1}),_=24,m=new se;for(let b=0;b<_;b++){const P=new Gt(new Qn(n.radius-.07,n.radius+.07,6,1,b/_*Math.PI*2,Math.PI*2/_*.6),g);m.add(P)}m.rotation.x=-Math.PI/2,m.position.y=.015,t.add(m);const f=new Ie({color:10066329,transparent:!0,opacity:.05,depthWrite:!1}),v=new Gt(new gn(n.radius,48),f);v.rotation.x=-Math.PI/2,v.position.y=.01,t.add(v);const x=new Ie({color:10066329,transparent:!0,opacity:0,depthWrite:!1}),M=new Gt(wv(1,.12),x);M.rotation.x=-Math.PI/2,M.position.y=.03,t.add(M);let R;const S={group:t,get owner(){return R},setOwner(b){var T;R=b;const P=new wt(Ln(b)),y=b==null?new wt(c?15984312:14211284):P.clone().lerp(new wt(c?16773832:16777215),c?.5:.25);o.color.copy(y),u.color.copy(b==null?new wt(12434872):P),u.opacity=b==null?.12:.2,l.emissive.copy(b==null?new wt(c?13215304:7829367):c?P.clone().lerp(new wt(16765562),.45):P),(T=h.userData.tabMat)==null||T.emissive.copy(b==null?new wt(0):P).multiplyScalar(.35),l.color.copy(y),g.color.copy(b==null?new wt(9079432):P),f.color.copy(g.color),f.opacity=b==null?.03:.07,x.color.copy(g.color)},pulse(b){M.scale.setScalar(e+(n.radius*1.3-e)*b),x.opacity=b>=1?0:.8*(1-b),d.scale.setScalar((c?1.5:1)*(1+.4*Math.sin(b*Math.PI)))},update(b){d.position.y=e*(.9+.12*Math.sin(b*1.6+n.x)),d.rotation.y=c?Math.sin(b*.5)*.5:b*.7,h.position.y=d.position.y,h.rotation.y=b*.5,m.rotation.z=b*.05}};return S.setOwner(n.owner??null),S}const Ld=[9136711,8215868,9794898,7230006],_i=5000272,gh=12104358,_h=10788498;function bv(n){let t=n>>>0||1;return()=>(t=t*1664525+1013904223>>>0)/4294967296}class Av{constructor(t){this.g=new se,this.r=bv(t),this.cache=new Map}m(t,e={}){const i=t+"|"+(e.m??0);return this.cache.has(i)||this.cache.set(i,new Kn({color:t,roughness:e.r??.9,metalness:e.m??0,flatShading:!0})),this.cache.get(i)}wood(){return this.m(Ld[Math.floor(this.r()*Ld.length)])}add(t,e,i,s,r=this.g){const o=new Gt(t,typeof e=="number"?this.m(e):e);return o.position.set(...i),s&&o.rotation.set(...s),o.castShadow=o.receiveShadow=!0,r.add(o),o}beam(t,e,i,s,r,o=this.g){const a=new D(...t),c=new D(...e),l=this.add(new _e(i,s,a.distanceTo(c)),r,[0,0,0],null,o);return l.position.copy(a).add(c).multiplyScalar(.5),l.quaternion.setFromUnitVectors(new D(0,0,1),c.clone().sub(a).normalize()),l}group(t=[0,0,0],e=[0,0,0],i=this.g){const s=new se;return s.position.set(...t),s.rotation.set(...e),i.add(s),s}crate(t,e,i,s){const r=this.group(e,[0,i,0],s);this.add(new _e(t*.94,t*.94,t*.94),this.wood(),[0,t/2,0],null,r);const o=this.m(6046512),a=t*.09,c=t/2;for(const l of[-1,1])for(const d of[-1,1])this.add(new _e(a,t,a),o,[l*(c-a/2),c,d*(c-a/2)],null,r);for(const l of[a/2,t-a/2]){for(const d of[-1,1])this.add(new _e(t,a,a),o,[0,l,d*(c-a/2)],null,r);for(const d of[-1,1])this.add(new _e(a,a,t),o,[d*(c-a/2),l,0],null,r)}return this.add(new _e(t*1,a*.7,a*.7),this.m(_i,{m:.4}),[0,c,c+.01],[0,0,.78],r),r}barrel(t,e,i,s,r){const o=[];for(let c=0;c<=8;c++){const l=c/8;o.push(new St(t*(.82+.18*Math.sin(l*Math.PI)),l*e))}const a=this.group(i,s,r);this.add(new Ec(o,12),this.wood(),[0,0,0],null,a),this.add(new gn(t*.82,12),this.m(6046512),[0,e-.005,0],[-Math.PI/2,0,0],a);for(const c of[.15,.5,.85]){const l=t*(.82+.18*Math.sin(c*Math.PI))+.012;this.add(new yi(l,t*.05,4,16),this.m(_i,{m:.4}),[0,c*e,0],[Math.PI/2,0,0],a)}return a}wheel(t,e,i,s,r=8,o=0){const a=this.group(e,i,s),c=this.m(7230006);this.add(new yi(t,t*.09,5,20,Math.PI*2-o),c,[0,0,0],null,a),this.add(new yi(t*1.02,t*.04,4,20,Math.PI*2-o),this.m(_i,{m:.4}),[0,0,0],null,a),this.add(new an(t*.16,t*.16,t*.3,8),this.m(_i,{m:.4}),[0,0,0],[Math.PI/2,0,0],a);for(let l=0;l<r;l++){const d=l/r*Math.PI*2;o&&d>Math.PI*2-o-.2||this.beam([0,0,0],[Math.cos(d)*t,Math.sin(d)*t,0],t*.08,t*.08,c,a)}return a}rock(t,e){const i=this.add(new ya(t,0),this.r()>.5?gh:_h,e,[this.r()*3,this.r()*3,this.r()*3]);return i.scale.set(1,.6+this.r()*.3,1),i}}const Id={crate(n){n.crate(.9,[-.3,0,-.2],.25),n.crate(.75,[.48,0,.3],-.4),n.crate(.65,[-.3,.9,-.15],.6),n.add(new _e(.9,.05,.2),n.wood(),[.35,.03,-.55],[0,.9,0])},barrels(n){n.barrel(.32,.95,[-.35,0,-.25],[0,0,0]),n.barrel(.3,.9,[.3,0,-.35],[0,1,0]),n.barrel(.32,.95,[-.05,0,.3],[0,.4,0]),n.barrel(.28,.85,[.35,.28,.45],[Math.PI/2,0,1.2])},ballista(n){const t=n.m(8215868),e=n.m(6046512),i=n.m(_i,{m:.4});n.beam([-.7,.1,-.4],[.7,.1,-.4],.14,.14,t),n.beam([-.7,.1,.4],[.6,.1,.4],.14,.14,t),n.beam([-.6,.1,-.5],[-.6,.1,.5],.14,.14,e),n.beam([.55,.1,-.5],[.55,.1,.5],.14,.14,e),n.beam([0,.1,-.4],[.05,.75,0],.1,.1,e),n.beam([0,.1,.4],[.05,.75,0],.1,.1,e),n.beam([-.85,.25,.05],[.7,.9,-.05],.16,.12,t),n.add(new _e(.22,.28,.4),i,[.55,.85,-.05],[0,0,.4]),n.beam([.6,.9,-.05],[.4,1,-.85],.08,.1,e),n.beam([.62,.88,.05],[.58,.85,.35],.08,.1,e),n.beam([.2,.05,.55],[.75,.05,.85],.08,.1,e),n.beam([.4,1,-.85],[-.3,.55,-.05],.015,.015,n.m(14274488)),n.wheel(.32,[-.7,.32,-.62],[0,0,.1],n.g,6),n.wheel(.32,[-.25,.05,.72],[Math.PI/2,0,.3],n.g,6,1.2),n.beam([-.4,.04,-.85],[.35,.04,-.72],.04,.04,t),n.add(new xs(.06,.16,4),i,[.42,.04,-.71],[0,0,-Math.PI/2])},wheel(n){const t=n.m(8215868),e=n.m(6046512),i=n.group([0,0,0],[0,0,.32]);for(let s=0;s<4;s++)n.add(new _e(1.25,.06,.24),s%2?t:n.wood(),[.05,.25,-.38+s*.25],null,i);n.beam([-.55,.18,-.5],[.65,.18,-.5],.08,.1,e,i),n.beam([-.55,.18,.5],[.65,.18,.5],.08,.1,e,i);for(const s of[-.55,.65])n.beam([s,.25,-.5],[s,.6,-.5],.07,.07,e,i);n.wheel(.48,[.42,.48,-.62],[0,0,.2],n.g,8),n.wheel(.42,[-.25,.07,.6],[Math.PI/2,0,.5],n.g,8),n.beam([.4,.06,.05],[.9,.06,.4],.1,.1,e)},pillar(n){const t=n.m(gh),e=n.m(_h);n.add(new _e(1,.2,1),e,[-.15,.1,-.1],[0,.3,0]),n.add(new an(.36,.4,.9,10),t,[-.15,.65,-.1]),n.add(new an(.33,.36,.8,10),e,[-.15,1.5,-.1],[.05,0,.06]),n.add(new an(.18,.33,.35,7),t,[-.12,2.05,-.1],[.2,0,-.15]),n.add(new an(.33,.36,.8,10),t,[.5,.33,.45],[Math.PI/2,0,.9]);for(let i=0;i<6;i++)n.rock(.08+n.r()*.12,[-.7+n.r()*1.4,.05,-.7+n.r()*1.4])},palisade(n){const t=n.m(_i,{m:.4});for(let e=0;e<7;e++){const i=-.8+e*.27,s=1.1+n.r()*.6,r=(n.r()-.5)*.25;if(e===4){n.beam([i,.1,.2],[i+.7,.12,.6],.16,.16,n.wood());continue}n.add(new an(.1,.12,s,6),n.wood(),[i,s/2,0],[r,0,r*.5]),n.add(new xs(.1,.25,6),n.wood(),[i,s+.12,0],[r,0,r*.5])}n.beam([-.85,.65,.12],[.85,.7,.12],.08,.1,n.m(6046512)),n.beam([-.85,.3,.12],[.85,.28,.12],.04,.04,t)},siegeTower(n){const t=n.m(8215868),e=n.m(6046512),i=n.m(_i,{m:.4}),s=n.group([0,0,0],[0,0,.06]);for(const r of[-.45,.45])for(const o of[-.45,.45])n.beam([r,.25,o],[r*.8,2.6,o*.8],.12,.12,e,s);for(const r of[.3,1.1,1.9]){const o=1-r*.08;for(const a of[-.45,.45])n.beam([-.5*o,r,a*o],[.5*o,r,a*o],.09,.09,t,s);for(const a of[-.45,.45])n.beam([a*o,r,-.5*o],[a*o,r,.5*o],.09,.09,t,s)}for(let r=0;r<5;r++)n.add(new _e(.16,1.5,.04),n.wood(),[-.3+r*.15,1.05+r%2*.1,.42],[0,0,(r-2)*.04],s);n.beam([-.4,1.9,-.4],[.4,2.6,.38],.07,.07,e,s),n.add(new _e(.9,.06,.6),t,[.05,2.62,-.05],[.25,0,.1],s),n.add(new _e(.85,.06,.08),i,[0,1.12,.47],null,s);for(const r of[-.5,.5])for(const o of[-.55,.55])r>0&&o>0||n.wheel(.26,[r,.26,o],[0,0,0],n.g,6);n.wheel(.26,[.75,.04,.7],[Math.PI/2,0,.4],n.g,6,1.4);for(let r=0;r<3;r++)n.add(new _e(.7,.05,.14),n.wood(),[-.55+r*.3,.03,.8-r*.1],[0,.7*r,0])},barricade(n){const t=n.m(6046512),e=n.m(_i,{m:.4});n.add(new an(.13,.13,1.8,8),n.wood(),[0,.55,0],[0,0,Math.PI/2]);for(let i=0;i<5;i++){const s=-.75+i*.375;for(const r of[1,-1]){const o=r*.75+(i%2?.1:-.1);n.beam([s,.55-Math.cos(o)*.65,-Math.sin(o)*.65],[s,.55+Math.cos(o)*.6,Math.sin(o)*.6],.08,.08,i===2&&r>0?t:n.wood()),n.add(new xs(.06,.2,4),e,[s,.55+Math.cos(o)*.68,Math.sin(o)*.68],[o,0,0])}}for(const i of[-.85,.85])n.add(new yi(.14,.03,4,10),e,[i,.55,0],[0,Math.PI/2,0])},rocks(n){n.rock(.55,[-.2,.2,-.1]),n.rock(.4,[.45,.15,.3]),n.rock(.3,[.3,.1,-.5]),n.rock(.25,[-.55,.08,.5])}},Rv={tower:"siegeTower",siege_tower:"siegeTower",chevaldefrise:"barricade",crates:"crate",barrel:"barrels",cart:"wheel",siege:"ballista",column:"pillar",stakes:"palisade",rock:"rocks"};function Cv(n,t=1.5,e=1,i=null){const s=Id[n]?n:Rv[n]||"rocks",r=new Av(e*7919+s.length);Id[s](r);const o=new Wi().setFromObject(r.g);let a=0;for(const l of[o.min.x,o.max.x])for(const d of[o.min.z,o.max.z])a=Math.max(a,Math.hypot(l,d));const c=t*Math.min(1,.95/a);return r.g.scale.setScalar(c),r.g.rotation.y=i??e*2.399%(Math.PI*2),r.g.userData.prop=s,r.g}const un={out:n=>1-(1-n)**3,inOut:n=>n<.5?4*n*n*n:1-(-2*n+2)**3/2,lin:n=>n,back:n=>1+2.2*(n-1)**3+1.2*(n-1)**2},go=1.5,Dd=2.5,Ud={unit:1.6,commander:1.6,emplacement:1.3,artifact:1},_o=256,xo=150,kr=(n,t)=>n._tween(t,()=>{}),Fr=n=>n.kind==="unit"||n.kind==="commander",Pv={range:9080729,los:14168112,guard:8081366,engaged:14707216};function Nd(n,t="#222",e=64,i="#fff"){const s=document.createElement("canvas"),r=s.getContext("2d"),o=`800 ${e}px system-ui, -apple-system, Segoe UI, sans-serif`;r.font=o,s.width=Math.ceil(r.measureText(n).width+e*.6),s.height=Math.ceil(e*1.4),r.font=o,r.textAlign="center",r.textBaseline="middle",r.lineWidth=e*.18,r.strokeStyle=i,r.lineJoin="round",r.strokeText(n,s.width/2,s.height/2),r.fillStyle=t,r.fillText(n,s.width/2,s.height/2);const a=new Sc(s);a.colorSpace=ye;const c=new ph(new yc({map:a,depthTest:!1,transparent:!0,toneMapped:!1}));return c.scale.set(s.width/s.height,1,1),c.renderOrder=20,c}function Od(n,t=16742960){if(n==null)return new wt(t);const e={ashen:8176186,plague:8176186,brass:15769648,fire:16738848,frost:7000319,shadow:6966428,holy:16767072};if(typeof n=="string"&&e[n])return new wt(e[n]);try{return new wt(n)}catch{return new wt(t)}}const xh=n=>n>Math.PI*2?n*Math.PI/180:n,Lv=n=>typeof n=="number"?n:n?Math.atan2(n.z,n.x):0;function kd(n,t,e){let i;if(n==="circle")i=new gn(t.radius,48);else if(n==="cone"){const o=xh(t.angle);i=new gn(t.length,32,-o/2,o)}else i=new On(t.length,t.width),i.translate(t.length/2,0,0);const s=new Gt(i,e);s.rotation.x=-Math.PI/2;const r=new se;return r.add(s),r.rotation.y=-(t.dir??0),r.position.set(t.x,.04,t.z),r}function Fd(n,t,e,i=.12){let s;if(n==="circle")s=new Qn(t.radius-i/2,t.radius+i/2,64);else if(n==="cone"){const a=xh(t.angle),c=[new St(0,0)];for(let l=0;l<=24;l++){const d=-a/2+a*l/24;c.push(new St(Math.cos(d)*t.length,Math.sin(d)*t.length))}return c.push(new St(0,0)),zd(c,t,e)}else{const a=t.length,c=t.width/2;return zd([[0,-c],[a,-c],[a,c],[0,c],[0,-c]].map(([l,d])=>new St(l,d)),t,e)}const r=new Gt(s,e);r.rotation.x=-Math.PI/2;const o=new se;return o.add(r),o.position.set(t.x,.05,t.z),o}function zd(n,t,e,i=.1){const s=new se;for(let r=0;r<n.length-1;r++){const o=n[r],a=n[r+1],c=o.distanceTo(a);if(c<1e-4)continue;const l=new Gt(new On(c+i,i),e);l.rotation.x=-Math.PI/2;const d=new se;d.add(l),d.position.set((o.x+a.x)/2,0,-(o.y+a.y)/2),d.rotation.y=Math.atan2(a.y-o.y,a.x-o.x),s.add(d)}return s.rotation.y=-(t.dir??0),s.position.set(t.x,.05,t.z),s}function Ui(n,t,e,i=.07,s=null){const r=new se,o=(a,c)=>{const l=Math.hypot(c.x-a.x,c.z-a.z);if(l<1e-4)return;const d=new Gt(new On(l,t),e);d.rotation.x=-Math.PI/2;const h=new se;h.add(d),h.position.set((a.x+c.x)/2,i,(a.z+c.z)/2),h.rotation.y=-Math.atan2(c.z-a.z,c.x-a.x),r.add(h)};for(let a=0;a<n.length-1;a++){const c=n[a],l=n[a+1];if(!s){o(c,l);continue}const d=Math.hypot(l.x-c.x,l.z-c.z),h=(l.x-c.x)/(d||1),u=(l.z-c.z)/(d||1);for(let p=0;p<d;p+=s[0]+s[1]){const g=Math.min(d,p+s[0]);o({x:c.x+h*p,z:c.z+u*p},{x:c.x+h*g,z:c.z+u*g})}}return r}function Xn(n){n.traverse(t=>{var e,i,s,r,o,a;t.geometry&&!((e=t.geometry.userData)!=null&&e.shared)&&((s=(i=t.geometry).dispose)==null||s.call(i)),t.material&&((r=t.material.map)==null||r.dispose(),(a=(o=t.material).dispose)==null||a.call(o))})}class Iv{constructor(t,e={}){this.canvas=t,this.getDef=e.getDef||(()=>null),this.getStatsFn=e.getStats||null,this.renderer=yv(t),this.scene=new av,this.camera=new pn(38,1,.5,400),this.stage=Ev(this.scene),this.root=new se,this.scene.add(this.root),this.hl=new se,this.scene.add(this.hl),this.fx=new se,this.scene.add(this.fx),this.ents=new Map,this.wells=new Map,this.props=new Map,this.state=null,this.highlights={},this._tweens=[],this.timeScale=1,this._playSeq=0,this._ffSeq=0,this._curSeq=0,this._queue=Promise.resolve(),this._raycaster=new fv,this._ghosts=[],this.links=new se,this.scene.add(this.links),this.deployLines=[0,1].map(s=>{const r=new Ie({color:Ln(s),transparent:!0,opacity:.38,depthWrite:!1,toneMapped:!1}),o=Ui([{x:0,z:zt.minZ+.25},{x:0,z:zt.maxZ-.25}],.12,r,.028,[.7,.45]);return o.visible=!1,o.name=`deployLine${s}`,this.scene.add(o),o}),this.dragMoved=!1,this._initCamera(),this._resize=()=>this.resize(),window.addEventListener("resize",this._resize),window.ResizeObserver&&(this._ro=new ResizeObserver(this._resize),this._ro.observe(t)),this.resize(),this._clock=new hv;const i=()=>{this._raf=requestAnimationFrame(i),this.render()};i()}_initCamera(){this.cam={target:new D,yaw:Math.PI,pitch:.9,dist:50},this.resetCamera();const t=this.canvas;let e=null;this._on=[];const i=(r,o,a,c)=>{r.addEventListener(o,a,c),this._on.push([r,o,a,c])};i(t,"contextmenu",r=>r.preventDefault()),i(t,"mousedown",r=>{r.button===2&&(e={x:r.clientX,y:r.clientY,d:0},this.dragMoved=!1)}),i(window,"mousemove",r=>{if(!e)return;const o=r.clientX-e.x,a=r.clientY-e.y;e.x=r.clientX,e.y=r.clientY,e.d+=Math.abs(o)+Math.abs(a),e.d>5&&(this.dragMoved=!0),this.cam.yaw+=o*.006,this.cam.pitch=Yi.clamp(this.cam.pitch+a*.005,.3,1.45)}),i(window,"mouseup",r=>{r.button===2&&(e=null)}),i(t,"wheel",r=>{r.preventDefault(),this.cam.dist=Yi.clamp(this.cam.dist*Math.exp(r.deltaY*.0012),12,90)},{passive:!1}),this._keys=new Set;const s=r=>{var o;return/INPUT|TEXTAREA|SELECT/.test(((o=r.target)==null?void 0:o.tagName)||"")};i(window,"keydown",r=>{!s(r)&&!r.ctrlKey&&!r.metaKey&&this._keys.add(r.key.toLowerCase())}),i(window,"keyup",r=>this._keys.delete(r.key.toLowerCase())),i(window,"blur",()=>this._keys.clear())}resetCamera(t=this.side||0){this.side=t;const e=this.camera.aspect||1.6;Object.assign(this.cam,{yaw:t?0:Math.PI,pitch:.9,dist:64*Math.max(1,1.6/e)}),this.cam.target.set(t?5:-5,0,0)}_updateCamera(t){const e=this._keys,i=this.cam;let s=0,r=0;if(e.has("w")&&(s+=1),e.has("s")&&(s-=1),e.has("d")&&(r+=1),e.has("a")&&(r-=1),s||r){const a=-Math.cos(i.yaw),c=-Math.sin(i.yaw),l=i.dist*.9*t;i.target.x=Yi.clamp(i.target.x+(a*s-c*r)*l,zt.minX-2,zt.maxX+2),i.target.z=Yi.clamp(i.target.z+(c*s+a*r)*l,zt.minZ-2,zt.maxZ+2)}const o=Math.cos(i.pitch);this.camera.position.set(i.target.x+Math.cos(i.yaw)*o*i.dist,i.target.y+Math.sin(i.pitch)*i.dist,i.target.z+Math.sin(i.yaw)*o*i.dist),this.camera.lookAt(i.target)}resize(){const t=this.canvas.clientWidth||window.innerWidth,e=this.canvas.clientHeight||window.innerHeight;if(this._size===`${t}x${e}`)return;const i=!this._size;this._size=`${t}x${e}`,this.renderer.setSize(t,e,!1),this.camera.aspect=t/e,this.camera.updateProjectionMatrix(),i&&this.resetCamera()}_tween(t,e,i=un.out){return new Promise(s=>{if(t<=0||this._curSeq<=this._ffSeq){e(1),s();return}this._tweens.push({t0:performance.now(),ms:t*this.timeScale,fn:e,ez:i,res:s})})}fastForward(){this._ffSeq=this._playSeq;const t=this._tweens;this._tweens=[];for(const e of t)e.fn(1),e.res()}get busy(){return this._curSeq<this._playSeq||this._tweens.length>0}render(){var s;const t=Math.min(.05,this._clock.getDelta()),e=this._clock.elapsedTime,i=performance.now();if(this._tweens.length){const r=this._tweens;this._tweens=[];for(const o of r){const a=Math.min(1,(i-o.t0)/o.ms);o.fn(o.ez(a)),a>=1?o.res():this._tweens.push(o)}}for(const r of this.ents.values()){const o=r.model.userData;for(const a of o.spin)a.obj.rotation.y+=a.speed*t;o.bob&&(o.bob.position.y=((s=o.bob.userData).y0??(s.y0=o.bob.position.y))+Math.sin(e*2+r.phase)*.12)}for(const r of this.wells.values())r.update(e);for(const r of this.hl.children)if(r.userData.pulse){const o=1+Math.sin(e*5)*.06;r.scale.set(o,1,o)}for(const r of this._ghosts)r.parent&&(r.position.y=.05+Math.sin(e*4)*.04);for(const r of this.ents.values())r.capRing&&(r.capRing.rotation.y=e*.15);this._updateDeployLines(),this._updateCamera(t),this.renderer.render(this.scene,this.camera)}_def(t){try{return this.getDef(t)||null}catch{return null}}_stats(t){var s;if(this.getStatsFn&&this.state)try{const r=this.getStatsFn(this.state,t.id);if(r)return r}catch{}const e=((s=this._def(t.defId))==null?void 0:s.stats)||{},i=r=>(t.mods||[]).filter(o=>o.stat===r).reduce((o,a)=>o+a.amount,0);return{atk:(e.atk??0)+i("atk"),maxHp:t.maxHp??(e.hp??t.hp)+i("maxHp"),range:(e.range??1)+i("range")}}_entityFromEvent(t){var e,i;return t.entity||((i=(e=this.state)==null?void 0:e.entities)==null?void 0:i[t.id??t.entityId])||(t.defId?t:null)}_facing(t){return t===1?-Math.PI/2:Math.PI/2}_createEntity(t){var g,_;const e=this._def(t.defId),i=t.radius??((g=e==null?void 0:e.stats)==null?void 0:g.radius)??.6,s=new se;s.position.set(t.x,0,t.z);const r=(e==null?void 0:e.model)||t.model||"pawn",o=Cd(r,t.owner,i,{commander:t.kind==="commander",figure:Rd(r)?1:Ud[t.kind]??1});o.rotation.y=this._facing(t.owner),s.add(o);const a=new Gt(new an(i,i,Math.max(1.5,o.userData.height),12),new Ie({visible:!1}));a.position.y=a.geometry.parameters.height/2,a.userData.entityId=t.id,s.add(a);const c=document.createElement("canvas");c.width=_o,c.height=xo;const l=new Sc(c);l.colorSpace=ye;const d=new ph(new yc({map:l,depthTest:!1,transparent:!0,toneMapped:!1}));d.renderOrder=10,d.center.set(.5,0);const h=Yi.clamp(i*3.6,2.7,4.2)*(o.userData.wall?.6:1);d.scale.set(h,h*(xo/_o),1),d.position.y=o.userData.height+.2,d.visible=t.kind!=="artifact",s.add(d),o.traverse(m=>{m.isMesh&&(m.userData.baseColor=m.material.color.clone(),m.userData.baseEm=m.material.emissive.clone(),m.userData.baseEi=m.material.emissiveIntensity,m.userData.baseOp=m.material.opacity)}),this.root.add(s);const u=t.hp??((_=e==null?void 0:e.stats)==null?void 0:_.hp)??1,p={id:t.id,owner:t.owner,defId:t.defId,group:s,model:o,pick:a,label:d,canvas:c,tex:l,radius:i,phase:Math.random()*6,hp:u,maxHp:u,atk:0,dim:!1,kind:t.kind,labelKey:"",ap:0,maxAp:0,showAp:!1,engaged:!1};if(t.kind==="artifact"){const m=(e==null?void 0:e.captureRadius)??Dd,f=Ln(t.owner);p.capMat=new Ie({color:f,transparent:!0,opacity:.75,depthWrite:!1,toneMapped:!1}),p.capFill=new Ie({color:f,transparent:!0,opacity:.07,depthWrite:!1,toneMapped:!1});const v=new se,x=28;for(let R=0;R<x;R++)v.add(new Gt(new Qn(m-.06,m+.06,3,1,R/x*Math.PI*2,Math.PI*2/x*.5),p.capMat));const M=new Gt(new gn(m,48),p.capFill);v.children.forEach(R=>R.rotation.x=-Math.PI/2),M.rotation.x=-Math.PI/2,M.position.y=-.005,v.add(M),v.position.y=.025,s.add(v),p.capRing=v,p.capR=m}return this.ents.set(t.id,p),p}_removeEntity(t){const e=this.ents.get(t);e&&(this.root.remove(e.group),Pd(e.model),e.capRing&&Xn(e.capRing),e.pick.geometry.dispose(),e.tex.dispose(),e.label.material.dispose(),this.ents.delete(t))}_orientWall(t,e){if(!t.model.userData.wall||!e)return;let i=null,s=t.radius*2.6;for(const r of Object.values(e.entities||{})){if(r.id===t.id||r.defId!==t.defId||r.owner!==t.owner)continue;const o=Math.hypot(r.x-t.group.position.x,r.z-t.group.position.z);o<s&&(s=o,i=r)}t.model.rotation.y=i?Math.atan2(-(i.z-t.group.position.z),i.x-t.group.position.x):this._facing(t.owner)}_drawLabel(t){if(t.kind==="artifact")return;const e=`${t.hp}|${t.maxHp}|${t.atk}|${t.dim}|${t.showAp?t.ap+"/"+t.maxAp:""}|${t.engaged}`;if(e===t.labelKey)return;t.labelKey=e;const i=t.canvas.getContext("2d"),s=_o;i.clearRect(0,0,s,xo);const r="#"+new wt(Ln(t.owner)).getHexString(),o=28,a=6,c=200,l=22,d=Math.max(0,Math.min(1,t.hp/Math.max(1,t.maxHp)));i.fillStyle="rgba(30,32,38,0.85)",Gs(i,o-3,a-3,c+6,l+6,8),i.fill(),i.fillStyle="#e9e6df",Gs(i,o,a,c,l,5),i.fill(),i.fillStyle=d>.34?r:"#e0a020",Gs(i,o,a,Math.max(4,c*d),l,5),i.fill();const h=(x,M,R,S,b,P)=>{i.fillStyle=R,Gs(i,x,36,M,60,30),i.fill(),i.strokeStyle="rgba(30,32,38,0.9)",i.lineWidth=4,Gs(i,x,36,M,60,30),i.stroke(),P(x+30,66),i.fillStyle=S,i.font="800 46px system-ui, sans-serif",i.textAlign="center",i.textBaseline="middle",i.fillText(b,x+M/2+14,68)},u=(x,M,R="#f4efe4",S=1)=>{i.strokeStyle=R,i.lineWidth=5*S,i.lineCap="round",i.beginPath(),i.moveTo(x-10*S,M+12*S),i.lineTo(x+10*S,M-12*S),i.moveTo(x-9*S,M-1*S),i.lineTo(x+1*S,M+9*S),i.stroke()},p=(x,M)=>{i.fillStyle="#d23a2e",i.beginPath(),i.moveTo(x,M+12),i.bezierCurveTo(x-20,M-2,x-8,M-16,x,M-6),i.bezierCurveTo(x+8,M-16,x+20,M-2,x,M+12),i.fill()};t.atk>0||t.kind!=="emplacement"?(h(14,110,"#2a2c33","#ffffff",String(t.atk),u),h(132,110,"#ffffff","#1d1f24",String(t.hp),p)):h(73,110,"#ffffff","#1d1f24",String(t.hp),p);const _=t.showAp?Math.max(t.maxAp,t.ap):0,m=34,f=124,v=s/2-(_-1)*m/2-(t.engaged&&_?20:0);for(let x=0;x<_;x++){const M=v+x*m,R=x<t.ap;i.beginPath(),i.moveTo(M,f-14),i.lineTo(M+14,f),i.lineTo(M,f+14),i.lineTo(M-14,f),i.closePath(),i.fillStyle=R?"#f0a400":"rgba(255,255,255,0.9)",i.fill(),i.lineWidth=4,i.strokeStyle=R?"#1d1f24":"#8a8f99",i.stroke()}if(t.engaged){const x=_?v+(_-1)*m+44:s/2;i.fillStyle="#c0392b",i.beginPath(),i.arc(x,f,18,0,Math.PI*2),i.fill(),i.lineWidth=3,i.strokeStyle="#fff",i.stroke(),u(x,f,"#fff",.75),i.save(),i.translate(x,f),i.scale(-1,1),u(0,0,"#fff",.75),i.restore()}t.label.material.opacity=t.dim?.55:1,t.tex.needsUpdate=!0}_setDim(t,e){if(t.dim===e)return;t.dim=e;const i=new wt(10132122);t.model.traverse(s=>{!s.isMesh||!s.userData.baseColor||(s.material.color.copy(s.userData.baseColor),e&&s.material.color.lerp(i,.55).multiplyScalar(.85))}),t.labelKey=""}_flash(t,e,i){const s=new wt(e);t.model.traverse(r=>{!r.isMesh||!r.userData.baseEm||(r.material.emissive.copy(r.userData.baseEm).multiplyScalar(r.userData.baseEi).lerp(s,i),r.material.emissiveIntensity=1,i===0&&(r.material.emissive.copy(r.userData.baseEm),r.material.emissiveIntensity=r.userData.baseEi))})}_fade(t,e){t.model.traverse(i=>{i.isMesh&&(i.material.transparent=!0,i.material.opacity=(i.userData.baseOp??1)*e)}),t.label.material.opacity=e}_face(t,e,i){const s=e-t.group.position.x,r=i-t.group.position.z;s*s+r*r>1e-4&&(t.model.rotation.y=Math.atan2(s,r))}_updateDeployLines(){const t=this.state;this.deployLines.forEach((e,i)=>{var r,o;const s=t&&t.winner==null?this.ents.get((o=(r=t.players)==null?void 0:r[i])==null?void 0:o.commanderId):null;e.visible=!!s,s&&(e.position.x=s.group.position.x)})}sync(t){var o,a;this.state=t;const e=new Set,i=Object.values(t.entities||{});for(const c of i){e.add(c.id);let l=this.ents.get(c.id);l&&(l.owner!==c.owner||l.defId!==c.defId)&&(this._removeEntity(c.id),l=null),l||(l=this._createEntity(c),this._orientWall(l,t)),l.group.position.set(c.x,0,c.z),l.group.scale.setScalar(1),l.model.position.set(0,0,0);const d=this._stats(c);l.stats=d,l.hp=c.hp,l.maxHp=Math.max(d.maxHp??c.hp,c.hp),l.atk=d.atk??0,l.range=d.range??1,l.ap=c.ap??0,l.maxAp=d.ap??l.ap,l.showAp=Fr(c)&&c.owner===t.active&&t.winner==null;const h=(c.statuses||[]).some(p=>p.type==="stun"),u=c.owner===t.active&&Fr(c)&&c.ap===0;this._setDim(l,!!(u||h))}for(const c of[...this.ents.keys()])e.has(c)||this._removeEntity(c);for(const c of[...this.links.children])this.links.remove(c),Xn(c);for(const c of this.ents.values())c.engaged=!1;const s=new Ie({color:12597547,transparent:!0,opacity:.85,depthWrite:!1,toneMapped:!1});for(let c=0;c<i.length;c++)for(let l=c+1;l<i.length;l++){const d=i[c],h=i[l];if(d.owner===h.owner||!Fr(d)||!Fr(h))continue;const u=Math.hypot(d.x-h.x,d.z-h.z);if(u-d.radius-h.radius>go+1e-6)continue;const p=this.ents.get(d.id),g=this.ents.get(h.id),_=(((o=p.stats)==null?void 0:o.atk)??0)>0,m=(((a=g.stats)==null?void 0:a.atk)??0)>0;if(m&&(p.engaged=!0),_&&(g.engaged=!0),!_&&!m)continue;const f=(h.x-d.x)/(u||1),v=(h.z-d.z)/(u||1);this.links.add(Ui([{x:d.x+f*d.radius*.85,z:d.z+v*d.radius*.85},{x:h.x-f*h.radius*.85,z:h.z-v*h.radius*.85}],.14,s,.24,[.2,.12]))}this.links.visible=!0;for(const c of this.ents.values())this._drawLabel(c);for(const c of t.wells||[]){let l=this.wells.get(c.id);l||(l=Tv(c),this.wells.set(c.id,l),this.root.add(l.group)),l.owner!==c.owner&&l.setOwner(c.owner??null)}const r=new Set;for(const c of t.obstacles||[]){if(r.add(c.id),this.props.has(c.id))continue;const l=new se;l.position.set(c.x,0,c.z),l.add(Cv(c.prop,c.radius,typeof c.id=="number"?c.id+1:String(c.id).length*13+Math.round(c.x*7),c.rot??null)),this.root.add(l),this.props.set(c.id,l)}for(const[c,l]of this.props)r.has(c)||(this.root.remove(l),Xn(l),this.props.delete(c));this.setHighlights(this.highlights)}play(t,e){const i=++this._playSeq;return this._queue=this._queue.then(async()=>{this._curSeq=i,this._playState=e||this.state,t!=null&&t.length&&(this.links.visible=!1);for(const s of t||[])try{await this._playEvent(s)}catch(r){console.warn("BoardView event failed",s,r)}this._curSeq=i,e&&this.sync(e)}),this._queue}async _playEvent(t){var i,s,r,o,a,c,l,d,h;const e=t.targetId??t.id??t.entityId;switch(t.type){case"entitySpawned":{const u=this._entityFromEvent(t);if(!u||u.x==null)return;const p=this.ents.get(u.id)||this._createEntity(u);this._orientWall(p,this._playState),this._drawLabel(p),this._dust(u.x,u.z,p.radius,Ln(u.owner)),await this._tween(260,g=>{p.model.position.y=3*(1-g),p.group.scale.setScalar(.6+.4*g)},un.back);return}case"entityMoved":{const u=this.ents.get(t.id);if(!u||!t.to)return;const p=t.from||{x:u.group.position.x,z:u.group.position.z},g=((i=t.path)==null?void 0:i.length)>=2?t.path:[p,t.to],_=[0];for(let x=1;x<g.length;x++)_.push(_[x-1]+Math.hypot(g[x].x-g[x-1].x,g[x].z-g[x-1].z));const m=_[_.length-1]||1e-6,f=!u.model.userData.bob&&!t.teleport;let v=-1;await this._tween(Yi.clamp(160+m*55,260,720),x=>{const M=x*m;let R=1;for(;R<g.length-1&&_[R]<M;)R++;const S=g[R-1],b=g[R],P=(M-_[R-1])/(_[R]-_[R-1]||1);R!==v&&(v=R,this._face(u,b.x,b.z));const y=t.forced?0:f?Math.abs(Math.sin(M*Math.PI/.9))*.12:Math.sin(x*Math.PI)*.3;u.group.position.set(S.x+(b.x-S.x)*P,y,S.z+(b.z-S.z)*P)},t.forced?un.out:un.inOut),u.group.position.set(t.to.x,0,t.to.z);return}case"artifactCaptured":{let u=this.ents.get(t.id);const p=(r=(s=this._playState)==null?void 0:s.entities)==null?void 0:r[t.id];if(u&&p&&(this._removeEntity(t.id),u=this._createEntity({...p,owner:t.owner})),!u)return;this._dust(u.group.position.x,u.group.position.z,u.capR??Dd,Ln(t.owner)),this._popText(u,"CAPTURED","#"+new wt(Ln(t.owner)).getHexString(),.8),await this._tween(520,g=>{var m;const _=Math.sin(g*Math.PI);(m=u.capRing)==null||m.scale.setScalar(1+.12*_),u.capMat&&(u.capMat.opacity=.75+.25*_),u.capFill&&(u.capFill.opacity=.07+.25*_),this._flash(u,Ln(t.owner),_*.7)},un.lin),this._flash(u,16777215,0);return}case"apChanged":{const u=this.ents.get(e);if(!u)return;u.ap=t.ap??u.ap,u.labelKey="",this._drawLabel(u);const p=t.amount??0;this._popText(u,`${p>=0?"+":""}${p} AP`,"#b07800",.8),await kr(this,160);return}case"fatigue":{const u=(c=(a=(o=this._playState)==null?void 0:o.players)==null?void 0:a[t.player])==null?void 0:c.commanderId,p=u&&this.ents.get(u);if(!p)return;this._popText(p,"FATIGUE","#6a4c9c",.8),await kr(this,220);return}case"attackDeclared":{const u=this.ents.get(t.attackerId),p=this.ents.get(t.targetId);if(!u||!p)return;const g=u.group.position,_=p.group.position;this._face(u,_.x,_.z),u.kind!=="emplacement"&&u.kind!=="commander"&&this._face(p,g.x,g.z);const m=Math.hypot(_.x-g.x,_.z-g.z)-u.radius-p.radius;if((u.range??1)>go||m>go+.2){const v=Od(Bo[u.owner]??8947848),x=new Gt(new or(.22,10,8),new Ie({color:v.clone().lerp(new wt(16777215),.3),toneMapped:!1})),M=new Gt(new an(.02,.16,1.4,6),new Ie({color:v,transparent:!0,opacity:.5,toneMapped:!1}));M.rotation.x=Math.PI/2,x.add(M),M.position.z=-.7,this.fx.add(x);const R=u.model.userData.height*.7,S=p.model.userData.height*.5,b=Math.min(4,Math.hypot(_.x-g.x,_.z-g.z)*.15),P=g.clone(),y=_.clone();await this._tween(240,T=>{const O=new D().lerpVectors(P,y,T);O.y=R+(S-R)*T+Math.sin(T*Math.PI)*b,x.lookAt(O),x.position.copy(O)},un.lin),this.fx.remove(x),Xn(x)}else{const v=g.x,x=g.z,M=Math.max(.01,Math.hypot(_.x-v,_.z-x)),R=Math.min(.9,Math.max(0,m)+.3)/M;await this._tween(130,S=>u.group.position.set(v+(_.x-v)*R*S,0,x+(_.z-x)*R*S),un.inOut),this._tween(170,S=>u.group.position.set(v+(_.x-v)*R*(1-S),0,x+(_.z-x)*R*(1-S)))}return}case"damageDealt":case"healed":{const u=this.ents.get(e);if(!u)return;const p=t.type==="healed",g=t.amount??0;u.hp=p?Math.min(u.maxHp,u.hp+g):u.hp-g,this._drawLabel(u),this._popText(u,`${p?"+":"-"}${g}`,p?"#1f9a45":"#d8261a",1);const _=p?4259712:16724e3;await this._tween(220,m=>{this._flash(u,_,(1-m)*.9),p||(u.model.position.x=Math.sin(m*30)*.08*(1-m))},un.lin),this._flash(u,_,0),u.model.position.x=0;return}case"statusApplied":case"modApplied":{const u=this.ents.get(e);if(!u)return;let p;if(t.type==="statusApplied")p=String(t.status??t.statusType??t.kind??t.name??"status").toUpperCase();else{const g=t.amount??((l=t.mod)==null?void 0:l.amount)??0;p=`${g>=0?"+":""}${g} ${String(t.stat??((d=t.mod)==null?void 0:d.stat)??"").toUpperCase()}`,(t.stat??((h=t.mod)==null?void 0:h.stat))==="atk"&&(u.atk+=g,this._drawLabel(u))}this._popText(u,p,"#3a3f8f",.75),await kr(this,160);return}case"areaEffect":{const u=Od(t.tint,t.owner!=null?Bo[t.owner]:16742960),p={x:t.x,z:t.z,radius:t.radius??2,angle:t.angle??60,length:t.length??6,width:t.width??1.5,dir:Lv(t.dir)},g=t.shape||"circle",_=new Ie({color:u,transparent:!0,opacity:.5,depthWrite:!1,toneMapped:!1}),m=new Ie({color:u.clone().multiplyScalar(.75),transparent:!0,opacity:.9,depthWrite:!1,toneMapped:!1}),f=new se;f.add(kd(g,p,_),Fd(g,p,m,.18)),this.fx.add(f);const v=x=>{const M=.25+.75*Math.min(1,x*1.6);for(const R of f.children)g==="circle"?R.scale.set(M,1,M):R.scale.setScalar(M),R.position.y=.04;_.opacity=.5*(x<.6?1:1-(x-.6)/.4),m.opacity=.9*(x<.6?1:1-(x-.6)/.4)};this._tween(520,v,un.lin).then(()=>{this.fx.remove(f),Xn(f)}),await kr(this,300);return}case"entityDied":{const u=this.ents.get(t.id);if(!u)return;await this._tween(300,p=>{u.group.scale.setScalar(1-.75*p),u.model.rotation.z=p*.6,u.group.position.y=-.2*p,this._fade(u,1-p)},un.inOut),this._removeEntity(t.id);return}case"wellCaptured":{const u=this.wells.get(t.wellId);if(!u)return;u.setOwner(t.owner??null),await this._tween(320,p=>u.pulse(p),un.out);return}default:return}}_popText(t,e,i,s){const r=Nd(e,i,72),o=t.model.userData.height+(t.label.visible?t.label.scale.y+.3:.9);r.scale.multiplyScalar(s*.9);const a=r.scale.clone();r.position.set(t.group.position.x,o,t.group.position.z),this.fx.add(r),this._tween(750,c=>{r.position.y=o+c*1.4;const l=c<.15?.6+c/.15*.6:1.2-Math.min(.2,c-.15);r.scale.set(a.x*l,a.y*l,1),r.material.opacity=c<.6?1:1-(c-.6)/.4},un.lin).then(()=>{this.fx.remove(r),Xn(r)})}_dust(t,e,i,s){const r=new Ie({color:s,transparent:!0,opacity:.6,depthWrite:!1}),o=new Gt(new Qn(.85,1,40),r);o.rotation.x=-Math.PI/2,o.position.set(t,.04,e),this.fx.add(o),this._tween(420,a=>{o.scale.setScalar(i*(1+a*1.5)),r.opacity=.6*(1-a)}).then(()=>{this.fx.remove(o),Xn(o)})}pick(t){const e=this.canvas.getBoundingClientRect(),i=new St((t.clientX-e.left)/e.width*2-1,-((t.clientY-e.top)/e.height)*2+1);this._raycaster.setFromCamera(i,this.camera);const s=this._raycaster.intersectObjects([...this.ents.values()].map(c=>c.pick),!1),r=new D,o=this._raycaster.ray.intersectPlane(new ui(new D(0,1,0),0),r);let a=s.length?s[0].object.userData.entityId:null;if(o){let c=1/0;for(const l of this.ents.values()){const d=Math.hypot(l.group.position.x-r.x,l.group.position.z-r.z)-l.radius;d<.15&&d<c&&(c=d,a=l.id)}}return{point:o?{x:r.x,z:r.z}:null,entityId:a}}setHighlights(t={}){var l,d,h,u,p,g,_,m;this.highlights=t||{};for(const f of[...this.hl.children])this.hl.remove(f),f.userData.ghost||Xn(f);const e=(f,v)=>new Ie({color:f,transparent:!0,opacity:v,depthWrite:!1,toneMapped:!1}),i=f=>(f.traverse(v=>{v.material&&(v.material.depthTest=!1,v.renderOrder=6)}),f),s=(f,v,x,M,R,S=0,b=.06)=>{const P=new se;if(S){const y=Math.max(12,Math.round(x*S));for(let T=0;T<y;T++)P.add(new Gt(new Qn(x-M/2,x+M/2,4,1,T/y*Math.PI*2,Math.PI*2/y*.55),R))}else P.add(new Gt(new Qn(x-M/2,x+M/2,72),R));return P.children.forEach(y=>y.rotation.x=-Math.PI/2),P.position.set(f,b,v),this.hl.add(P),P},r=(f,v,x,M,R=.035)=>{const S=new Gt(new gn(x,64),M);return S.rotation.x=-Math.PI/2,S.position.set(f,R,v),this.hl.add(S),S},o=(f,v,x,M,R=.09)=>{const S=new se;for(const b of[Math.PI/4,-Math.PI/4]){const P=new Gt(new On(x,x*.22),M);P.rotation.set(-Math.PI/2,0,b),S.add(P)}return S.position.set(f,R,v),this.hl.add(S),S};if(t.deployZone&&Number.isFinite(t.deployZone.x)){const{owner:f,x:v}=t.deployZone,x=f===0?zt.minX:zt.maxX,M=Math.abs(v-x),R=Ln(f);if(M>.001){const S=new Gt(new On(M,zt.maxZ-zt.minZ),e(R,.085));S.rotation.x=-Math.PI/2,S.position.set((v+x)/2,.026,0),this.hl.add(S)}this.hl.add(Ui([{x:v,z:zt.minZ},{x:v,z:zt.maxZ}],.16,e(R,.85),.033))}if((d=(l=t.reach)==null?void 0:l.cells)!=null&&d.length){const f=t.reach.step,v=f/2,x=new Float32Array(t.reach.cells.length*18);t.reach.cells.forEach((S,b)=>{const P=S.x-v,y=S.x+v,T=S.z-v,O=S.z+v,V=b*18;x.set([P,0,T,P,0,O,y,0,O,P,0,T,y,0,O,y,0,T],V)});const M=new Ve;M.setAttribute("position",new _n(x,3));const R=new Gt(M,e(3108822,.13));R.position.y=.03,this.hl.add(R)}if(t.moveRing){const{x:f,z:v,radius:x}=t.moveRing;t.reach||r(f,v,x,e(3108822,.1)),s(f,v,x,.1,e(3108822,t.reach?.45:.85),t.reach?2.5:0)}for(const f of[t.rangeRing,...t.rangeRings||[]])f&&s(f.x,f.z,f.radius,.12,e(2830136,.7),2.2,.065);if(t.selectedId!=null&&this.ents.has(t.selectedId)){const f=this.ents.get(t.selectedId),v=f.group.position;s(v.x,v.z,f.radius+.3,.16,e(1777188,.95)).userData.pulse=!0,s(v.x,v.z,f.radius+.55,.06,e(1777188,.5),6)}for(const f of t.targets||[]){const v=this.ents.get(f);if(!v)continue;const x=v.group.position,M=s(x.x,x.z,v.radius+.35,.2,e(15770624,.95));M.userData.pulse=!0;for(let R=0;R<4;R++){const S=new Gt(new On(.16,.55),e(15770624,.95)),b=R*Math.PI/2+Math.PI/4,P=v.radius+.7;S.rotation.set(-Math.PI/2,0,-b+Math.PI/2),S.position.set(Math.cos(b)*P,0,Math.sin(b)*P),M.add(S)}}for(const f of t.invalid||[]){const v=this.ents.get(f.id);if(!v)continue;const x=v.group.position,M=Pv[f.code]??9080729,R=e(M,.9);s(x.x,x.z,v.radius+.3,.12,R,5),o(x.x+(v.radius+.45)*.7,x.z+(v.radius+.45)*.7,.5,R)}if((h=t.area)!=null&&h.spec){const{spec:f,origin:v,point:x}=t.area,M=v||x,R=x||v;if(M&&R){const S=f.shape||"circle",b=S==="circle"?{x:R.x,z:R.z,radius:f.radius}:{x:M.x,z:M.z,angle:f.angle,length:f.length,width:f.width,dir:Math.atan2(R.z-M.z,R.x-M.x)},P=kd(S,b,e(16738842,.22));P.position.y=.045,this.hl.add(P);const y=Fd(S,b,e(14700554,.9),.14);y.position.y=.055,this.hl.add(y),S==="circle"&&r(R.x,R.z,.15,e(14700554,.9),.06)}}if(((p=(u=t.path)==null?void 0:u.points)==null?void 0:p.length)>=2){const f=t.path.points,v=t.path.ok===!1?14168112:3108822,x=e(v,.95);this.hl.add(i(Ui(f,.14,x,.08)));for(const M of f.slice(1,-1))i(r(M.x,M.z,.14,x,.085));if(t.path.label){const M=f[f.length-1],R=Nd(t.path.label,t.path.ok===!1?"#b0301f":"#1d3f8a",56);R.scale.multiplyScalar(1),R.position.set(M.x,.6,M.z),R.center.set(.5,-.4),this.hl.add(R)}}if((g=t.sight)!=null&&g.from&&((_=t.sight)!=null&&_.to)){const{from:f,to:v,cut:x}=t.sight;if(x){const M=e(14168112,.95);this.hl.add(i(Ui([f,x],.12,M,.09))),this.hl.add(i(Ui([x,v],.08,e(14168112,.45),.09,[.3,.25]))),i(o(x.x,x.z,.9,M,.1))}else this.hl.add(i(Ui([f,v],.12,e(3123279,.9),.09)))}const a=t.ghosts||(t.ghost&&t.ghost.x!=null?[t.ghost]:[]),c=((m=this.state)==null?void 0:m.active)??0;a.forEach((f,v)=>{var P;const x=this._def(f.defId),M=((P=x==null?void 0:x.stats)==null?void 0:P.radius)??.6,R=`${f.defId}|${c}`;let S=this._ghosts[v];if(!S||S.userData.key!==R){S&&Pd(S);const y=(x==null?void 0:x.model)||"pawn";S=Cd(y,c,M,{commander:(x==null?void 0:x.kind)==="commander",figure:Rd(y)?1:Ud[x==null?void 0:x.kind]??1}),S.userData.key=R,S.userData.ghost=!0,S.traverse(T=>{T.isMesh&&(T.material.transparent=!0,T.material.opacity=.5,T.material.depthWrite=!1,T.castShadow=!1)}),this._ghosts[v]=S}const b=f.valid===!1?14168112:3123279;S.traverse(y=>{y.isMesh&&(y.material.emissive.setHex(b),y.material.emissiveIntensity=.35)}),S.rotation.y=f.rot??this._facing(c),S.position.set(f.x,.05,f.z),this.hl.add(S),r(f.x,f.z,M+.15,e(b,.18)),s(f.x,f.z,M+.15,.12,e(b,.9))})}dispose(){var t;cancelAnimationFrame(this._raf);for(const[e,i,s,r]of this._on)e.removeEventListener(i,s,r);window.removeEventListener("resize",this._resize),(t=this._ro)==null||t.disconnect(),Xn(this.scene),this.renderer.dispose()}}function Gs(n,t,e,i,s,r){n.beginPath(),n.moveTo(t+r,e),n.arcTo(t+i,e,t+i,e+s,r),n.arcTo(t+i,e+s,t,e+s,r),n.arcTo(t,e+s,t,e,r),n.arcTo(t,e,t+i,e,r),n.closePath()}const Dv=[["main1","Main"],["combat","Combat"],["main2","Main"],["end","End"]],Uv={ashen:"Ashen Covenant",brass:"Brass Foundry"},Bd={w0:"centre",w1:"north",w2:"south"},Hd={unit:"Unit",spell:"Spell",emplacement:"Emplacement",commander:"Commander",artifact:"Artifact"},Gd={stun:"stunned",burn:"burning",shield:"shielded"},Nv={main1:"first main phase",combat:"combat",main2:"second main phase"},Vd={rush:"Arrives with full AP: can move and attack the turn it lands.",guard:"An enemy that could hit this guard must hit it before anything of ours within 3 spans of it.",flying:"Moves in a straight line over obstacles, walls and bases.",blocker:"Blocks movement and line of sight, like a wall.",conduit:'Your spells marked "conduit" can be cast from here instead of your commander.',ranged:"Attacks from a distance; ranged attacks take no strike-back."},Qt=n=>String(n??"").replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),Fi=n=>Number.isInteger(n)?String(n):(+n).toFixed(1),Ke=n=>`${Fi(n)} span${n===1?"":"s"}`,yn=(n,t)=>`${n} ${t}${n===1?"":"s"}`;function Wd(n,t,e){const i=document.createElement(n);return t&&(i.className=t),e!=null&&(i.innerHTML=e),i}function Ov(n){return n?n.shape==="circle"?`circle, radius ${Ke(n.radius)}`:n.shape==="cone"?`${Fi(n.angle)}° cone, ${Ke(n.length)} long`:n.shape==="line"?`line ${Fi(n.length)} × ${Ke(n.width)}`:n.shape:""}function sa(n){if(!n)return"";if(n.facing)return"a facing point";const t=n.type==="unit"?`${n.filter&&n.filter!=="any"?n.filter+" ":""}${n.kind&&n.kind!=="unit"?n.kind:"unit"}`:"point",e=n.range!=null?` within ${Ke(n.range)}`:"";return`${t}${e}${n.area?" · "+Ov(n.area):""}`}const kv=n=>!n.facing&&(n.los??n.type==="unit"),Fv=n=>{var t,e;return((t=n.area)==null?void 0:t.shape)==="cone"||((e=n.area)==null?void 0:e.shape)==="line"};function $d(n,t=null){const e=[];t!=null&&t.deployMode&&["unit","emplacement","artifact"].includes(n.kind)&&(t.deployMode(n)==="line"?e.push({icon:"❙",cls:"cf-ic-deploy",title:"Deploys anywhere at or behind your commander's line (across the whole table). Walk your commander forward to deploy further up."}):e.push({icon:"◌",cls:"cf-ic-deploy",title:`Placed within ${Ke(t.RULES.deployRange)} of your commander, in any direction.`}));const i=n.kind==="spell"?n.targets||[]:[];n.kind==="spell"&&i.length&&(i.some(kv)?e.push({icon:"◎",cls:"cf-ic-direct",title:"Direct: needs line of sight from your commander to the target (walls and obstacles block it)."}):i.some(Fv)?e.push({icon:"◎",cls:"cf-ic-direct",title:"Direct: the cone or line only hits what its origin can see (walls and obstacles shadow it)."}):e.push({icon:"⌒",cls:"cf-ic-indirect",title:"Indirect: lobbed over walls and obstacles, no line of sight needed."})),i.some(s=>s.origin==="conduit")&&e.push({icon:"✦",title:"Conduit: can be cast from your commander or any of your conduit units, whichever reaches."}),(i.some(s=>s.facing)||(n.effects||[]).some(s=>s.formation==="line"))&&e.push({icon:"═",title:"Wall: pick where it stands, then which way it faces."});for(const s of i)for(const r of[].concat(s.cond??[]))r==="damaged"?e.push({icon:"♥",title:"Target must be damaged."}):r==="engaged"?e.push({icon:"⚔",title:"Target must be engaged in melee."}):r!=null&&r.nearAllyKind&&e.push({icon:"◈",title:`Target must be within ${Ke(r.within??0)} of one of your ${r.nearAllyKind}s.`});for(const s of n.requires||[])s.type==="commanderNotEngaged"?e.push({icon:"⛨",cls:"cf-ic-req",title:"Requires: your commander is not engaged."}):s.type==="allyDiedThisTurn"?e.push({icon:"✝",cls:"cf-ic-req",title:"Requires: one of your units died this turn."}):s.type==="controls"?e.push({icon:`${s.min??1}×`,cls:"cf-ic-req",title:`Requires: you control ${yn(s.min??1,s.kind||"unit")}${s.defId?" of that type":""}.`}):s.type==="wellsHeld"?e.push({icon:`◉${s.min??1}`,cls:"cf-ic-req",title:`Requires: you hold ${yn(s.min??1,"well")}.`}):s.type==="phase"&&e.push({icon:s.phase==="combat"?"C":"M",cls:"cf-ic-req",title:`Only in ${Nv[s.phase]||s.phase}.`});return e}const Xd=n=>n.map(t=>`<span class="cf-ic ${t.cls||""}" title="${Qt(t.title)}">${Qt(t.icon)}</span>`).join("");class zv{constructor(t,{engine:e,getCard:i,isHumanTurn:s}){this.root=t,this.E=e,this.getCard=i,this.isHumanTurn=s||(o=>{var a;return((a=o.controllers)==null?void 0:a[o.active])!=="ai"}),this.mode=null,this.cb={},this.state=null,this.sel={cardUid:null,entityId:null},this.inspectId=null,this.interactive=!1,this.lastLog=null,this.stackEls=new Map,t.classList.add("cf-hud"),t.innerHTML="";const r=(o,a)=>t.appendChild(Wd("div",o,a));this.elTurn=r("cf-turn"),this.elP=[r("cf-player cf-p0"),r("cf-player cf-p1")],this.elInspect=r("cf-panel cf-inspect cf-hidden"),this.elFeed=r("cf-panel cf-feed",'<div class="cf-title">Stack &amp; log</div><div class="cf-feed-list"></div>'),this.elFeedList=this.elFeed.querySelector(".cf-feed-list"),this.elMana=r("cf-panel cf-mana"),this.elHand=r("cf-hand"),this.elHandNote=r("cf-handnote cf-hidden"),this.elPrompt=r("cf-prompt cf-hidden"),this.elToast=r("cf-toast cf-hidden"),this.elCtl=r("cf-panel cf-turnctl",`<div class="cf-phases"></div>
       <div class="cf-btnrow"><button class="cf-next" title="Next phase (Space)">Next <kbd>Space</kbd></button>
       <button class="cf-end" title="End turn (E)">End turn <kbd>E</kbd></button></div>`),this.elPhases=this.elCtl.querySelector(".cf-phases"),this.elPhases.innerHTML=[["draw","Draw"],...Dv].map(([o,a])=>`<span data-ph="${o}">${a}</span>`).join("<i>›</i>"),this.btnNext=this.elCtl.querySelector(".cf-next"),this.btnEnd=this.elCtl.querySelector(".cf-end"),this.elHint=r("cf-hint","Click select · Right-click / Esc cancel · 1-7 cards<br>Right-drag orbit · Wheel zoom · WASD pan"),this.elBanner=r("cf-banner cf-hidden"),this.elOver=r("cf-over cf-hidden"),t.addEventListener("mousedown",o=>{o.target.closest("button")&&o.preventDefault()}),this.btnNext.onclick=()=>{var o,a;return(a=(o=this.cb).onNext)==null?void 0:a.call(o)},this.btnEnd.onclick=()=>{var o,a;return(a=(o=this.cb).onEndTurn)==null?void 0:a.call(o)},this.elHand.addEventListener("click",o=>{var c,l;const a=o.target.closest(".cf-card");a&&a.dataset.uid&&((l=(c=this.cb).onCard)==null||l.call(c,a.dataset.uid,+a.dataset.i))}),this.elInspect.addEventListener("click",o=>{var c,l;const a=o.target.closest("button[data-ab]");a&&!a.disabled&&((l=(c=this.cb).onAbility)==null||l.call(c,a.dataset.unit,+a.dataset.ab))})}on(t){Object.assign(this.cb,t)}setMode(t){this.mode=t?{canAct:!!t.canAct&&!t.spectator,viewSeat:t.viewSeat??null,spectator:!!t.spectator,names:t.names||null}:null,this.state&&this.update(this.state)}canAct(t=this.state){return this.mode?this.mode.canAct:this.isHumanTurn(t)}def(t){try{return this.getCard(t)||null}catch{return null}}cardName(t){var e;return((e=this.def(t))==null?void 0:e.name)||t}ent(t){var e;return this.state&&t!=null&&(this.state.entities[t]||((e=this.state.dead)==null?void 0:e[t]))||null}entName(t){const e=this.ent(t);return e?this.cardName(e.defId):"something"}deckName(t){var s,r,o,a;const e=this.state.players[t].deckId;let i;try{i=(a=(o=(r=(s=this.E).getRegistry)==null?void 0:r.call(s).DECKS)==null?void 0:o[e])==null?void 0:a.name}catch{}return i||Uv[e]||e[0].toUpperCase()+e.slice(1)}ctrl(t){var e;return((e=this.state.controllers)==null?void 0:e[t])||"human"}hotseat(){return!this.mode&&this.ctrl(0)==="human"&&this.ctrl(1)==="human"}who(t){var i;const e=this.mode;return e?(i=e.names)!=null&&i[t]?e.names[t]:e.viewSeat==null||e.spectator?`Player ${t+1}`:t===e.viewSeat?"You":this.ctrl(t)==="ai"?"AI":"Opponent":this.hotseat()?`Player ${t+1}`:this.ctrl(t)==="ai"?"AI":"You"}viewer(t=this.state){if(this.mode)return this.mode.viewSeat;if(this.isHumanTurn(t))return t.active;const e=(t.controllers||[]).indexOf("human");return e>=0?e:0}tag(t,e){return`<b class="cf-o${t}">${Qt(e)}</b>`}etag(t){const e=this.ent(t);return e?this.tag(e.owner,this.entName(t)):"something"}ptag(t){return this.tag(t,this.deckName(t))}update(t){const e=t!==this.state;this.state=t,e&&(this.lastLog=null,this.elFeedList.innerHTML="",this.stackEls.clear()),this.consumeLog(e),this.renderTurn(),this.renderPlayers(),this.renderMana(),this.renderPhases(),this.renderHand(),this.renderInspect(),this.renderOver()}setInteractive(t){t!==this.interactive&&(this.interactive=t,this.renderHand(),this.renderInspect(),this.renderPhases())}setSelection(t){const e={cardUid:t.cardUid??null,entityId:t.entityId??null};e.cardUid===this.sel.cardUid&&e.entityId===this.sel.entityId||(this.sel=e,this.renderHand(),this.renderInspect())}setTuck(t){!!t!=!!this.tucked&&(this.tucked=!!t,this.elHand.classList.toggle("cf-tuck",this.tucked))}setInspect(t){t!==this.inspectId&&(this.inspectId=t,this.renderInspect())}setNextHint(t){this.btnNext.classList.toggle("cf-pulse",!!t)}setPrompt(t){t!==this._prompt&&(this._prompt=t,this.elPrompt.innerHTML=t||"",this.elPrompt.classList.toggle("cf-hidden",!t))}flash(t){this.elToast.textContent=t,this.elToast.classList.remove("cf-hidden","cf-toast-in"),this.elToast.offsetWidth,this.elToast.classList.add("cf-toast-in"),clearTimeout(this._toastT),this._toastT=setTimeout(()=>this.elToast.classList.add("cf-hidden"),1900)}banner(t,e){const i=this.elBanner;i.innerHTML=`<span class="cf-o${e}">${Qt(t)}</span>`,i.classList.remove("cf-hidden","cf-show"),i.offsetWidth,i.classList.add("cf-show"),clearTimeout(this._bannerT),this._bannerT=setTimeout(()=>i.classList.add("cf-hidden"),1300)}renderTurn(){const t=this.state,e=t.active,i=this.mode;let s="";t.winner==null&&i&&(i.spectator?s='<span class="cf-badge">Spectating</span>':i.canAct||(s=`<span class="cf-badge">${i.viewSeat!=null&&e!==i.viewSeat?"Their turn":"Waiting"}</span>`)),this.elTurn.innerHTML=t.winner!=null?"Game over":`Turn ${t.turn} · ${this.ptag(e)} <span class="cf-dim">(${Qt(this.who(e))})</span>${s}`}renderPlayers(){var e;const t=this.state;for(const i of[0,1]){const s=t.players[i],r=t.entities[s.commanderId],o=r?this.E.getStats(t,r.id).maxHp:((e=this.ent(s.commanderId))==null?void 0:e.maxHp)||1,a=r?r.hp:0,c=t.wells.filter(h=>h.owner===i).length,l=this.elP[i];l.classList.toggle("cf-active",t.active===i&&t.winner==null);const d=s.library.length;l.innerHTML=`
        <div class="cf-pname"><i class="cf-dot cf-bg${i}"></i>${Qt(this.deckName(i))} <span class="cf-dim">${Qt(this.who(i))}</span></div>
        <div class="cf-hpline"><span>${Qt(this.entName(s.commanderId))}</span><span><b>${Math.max(0,a)}</b> / ${o} hp</span></div>
        <div class="cf-hpbar"><div class="cf-bg${i}" style="width:${Math.max(0,Math.min(100,a/o*100))}%"></div></div>
        <div class="cf-counts"><span title="Cards in hand">Hand <b>${s.hand.length}</b></span>
          <span title="Cards left in library${d?"":": empty, every draw now deals fatigue damage"}" class="${d?"":"cf-warn"}">Library <b>${d}</b></span>
          <span title="Wells held right now">Wells <b>${c}</b></span>
          <span title="Mana available">Mana <b>${s.mana}</b></span></div>`}}renderMana(){var R;const t=this.state,e=this.E,i=e.RULES,s=this.viewer()??t.active,r=t.players[s],o=S=>e.baseIncome?e.baseIncome(Math.max(0,S)):i.baseIncome,a=t.active===s,l=t.wells.filter(S=>(S.type??"mana")==="mana").filter(S=>S.owner===s).length,d=o((r.turnsTaken??1)-1),h=Math.max(0,r.income-d),u=o(r.turnsTaken??0),p=u+i.perWell*l,g=Math.max(r.income,r.mana);let _="";for(let S=0;S<g;S++)_+=`<i class="${S<r.mana?"cf-on":""}"></i>`;const m=t.wells.map(S=>{const b=S.type==="archive",P=`${b?"Archive":"Mana"} well (${Bd[S.id]||S.id}): ${S.owner==null?"neutral":"held by "+this.deckName(S.owner)}. ${b?"Its holder draws 1 extra card at turn start.":`+${i.perWell} mana at its holder's turn start.`}`;return`<i class="cf-well ${b?"cf-archive":""} ${S.owner==null?"":"cf-bg"+S.owner}" title="${Qt(P)}"></i>`}).join(""),f=t.wells.find(S=>S.type==="archive"),v=f?f.owner==null?"Archive neutral — hold it for +1 card a turn":f.owner===s?"<b>Archive held</b>: +1 card at your turn start":`Archive held by ${this.ptag(f.owner)}: +1 card for them`:"",x=r.library.length,M=x?x<=3?`<div class="cf-income cf-warn">Library: ${yn(x,"card")} left</div>`:"":`<div class="cf-income cf-fatigue">Library empty: each draw deals fatigue to your commander (next: <b>${(r.fatigue??0)+1}</b>)</div>`;this.elMana.innerHTML=`
      <div class="cf-manarow"><span class="cf-big">${a?r.mana:0}</span><span class="cf-dim">/ ${r.income} mana${s!==((R=this.mode)==null?void 0:R.viewSeat)&&this.mode?" · "+Qt(this.deckName(s)):""}</span><span class="cf-pips">${a?_:""}</span></div>
      <div class="cf-income" title="Base income grows by 1 every ${i.incomeEvery??2} of your turns, up to ${i.incomeCap??6}. Mana wells add ${i.perWell} each.">${r.turnsTaken?`Income ${r.income} = ${d} base + ${yn(h,"well")}`:"No income yet: paid at the start of your turn"}</div>
      <div class="cf-income">${m} next turn: ${u} base + ${yn(l,"well")} = <b>${p}</b> if held</div>
      ${v?`<div class="cf-income">${v}</div>`:""}${M}`}renderPhases(){const t=this.state;for(const i of this.elPhases.querySelectorAll("span"))i.classList.toggle("cf-cur",i.dataset.ph===t.phase);const e=this.interactive&&t.winner==null;this.btnNext.disabled=!e,this.btnEnd.disabled=!e,this.btnNext.firstChild.textContent=t.phase==="main2"?"End turn ":t.phase==="main1"?"To combat ":t.phase==="combat"?"To main ":"Next ",this.elCtl.classList.toggle("cf-ro",!!this.mode&&!this.mode.canAct)}cardStats(t){if(t.kind==="spell"){const s=(t.targets||[]).map(sa).join(", then ");return s?`<span>Target: ${Qt(s)}</span>`:"<span>No target</span>"}if(t.kind==="artifact")return"<span>No hp · captured, not killed</span>";const e=t.stats||{},i=[];return(e.atk||t.kind==="unit")&&i.push(["ATK",e.atk??0,"Attack"]),i.push(["HP",e.hp??1,"Hit points"]),t.kind==="unit"&&i.push(["MV",e.move??0,`Move ${Ke(e.move??0)} per AP`]),e.atk&&i.push(["RNG",e.range??1,`Range ${Ke(e.range??1)}, edge to edge`]),i.map(([s,r,o])=>`<span title="${Qt(o)}"><small>${s}</small>${Fi(r)}</span>`).join("")}cardHtml(t,e,i,s,r,o){const a=this.def(t.defId)||{name:t.defId,kind:"spell",cost:"?"},c=(i-1)/2,l=e-c,d=i>6?84:96,h=`--x:${l*d}px;--y:${Math.abs(l)*Math.abs(l)*3.5}px;--r:${l*3.2}deg;z-index:${e+1}`,u=(a.keywords||[]).map(m=>`<em title="${Qt(Vd[m]||m)}">${Qt(m)}</em>`).join(" "),p=Hd[a.kind]||a.kind,g=a.apCost?`<div class="cf-apcost" title="Also costs ${a.apCost} AP from your commander">${a.apCost}<small>AP</small></div>`:"",_=o&&s;return`<div class="cf-card cf-k-${a.kind}${_||!o?" cf-off":""}${r?" cf-sel":""}" data-uid="${t.uid}" data-i="${e}" style="${h}">
      <div class="cf-cost" title="Costs ${a.cost??"?"} mana">${a.cost??"?"}</div>${g}
      <div class="cf-cname">${Qt(a.name||t.defId)}</div>
      <div class="cf-ckind">${Qt(p)}<span class="cf-icons">${Xd($d(a,this.E))}</span></div>
      <div class="cf-cstats">${this.cardStats(a)}</div>
      <div class="cf-ctext">${u?u+"<br>":""}${Qt(a.text||"")}</div>
      ${_?`<div class="cf-cerr">${Qt(s.text)}</div>`:""}
      ${e<7?`<div class="cf-ckey">${e+1}</div>`:""}
    </div>`}renderHand(){const t=this.state;if(!t)return;const e=this.viewer();if(e==null){this.elHand.innerHTML="",this.elHandNote.innerHTML=`${this.ptag(0)} ${yn(t.players[0].hand.length,"card")} in hand · ${this.ptag(1)} ${yn(t.players[1].hand.length,"card")} in hand`,this.elHandNote.classList.remove("cf-hidden");return}this.elHandNote.classList.add("cf-hidden");const i=t.players[e].hand,s=this.interactive&&t.active===e&&t.winner==null;this.elHand.innerHTML=i.map((r,o)=>this.cardHtml(r,o,i.length,s?this.E.castError(t,r.uid):null,r.uid===this.sel.cardUid,s)).join(""),this.elHand.classList.toggle("cf-waiting",!s),this.elHand.classList.toggle("cf-tuck",!!this.tucked)}renderInspect(){const t=this.state,e=this.inspectId??this.sel.entityId,i=t&&e!=null?t.entities[e]:null;if(this.elInspect.classList.toggle("cf-hidden",!i),!i)return;const s=this.E,r=this.def(i.defId)||{},o=s.getStats(t,i.id),a=r.stats||{},c=i.kind==="unit"||i.kind==="commander",l=(m,f,v,x)=>`<span title="${Qt(f)}"><small>${m}</small>${Fi(v)}${x!=null&&v!==x?`<sup class="${v>x?"cf-up":"cf-down"}">${v>x?"+":""}${Fi(v-x)}</sup>`:""}</span>`,d=i.kind==="artifact"?[]:[`<span title="Hit points"><small>HP</small>${Fi(i.hp)}<span class="cf-dim">/${o.maxHp}</span></span>`,l("ATK","Attack",o.atk,a.atk??0),l("ARM","Armor: reduces attack damage (not spells)",o.armor,a.armor??0),c?l("MV",`Move: up to ${Ke(o.move)} per move (1 AP)`,o.move,a.move??0):"",o.atk>0?l("RNG",`Range: ${Ke(o.range)}, edge to edge`,o.range,a.range??s.RULES.defaultRange):""];if(c){const m=i.owner===t.active;d.push(`<span title="${m?"Action points left this turn: move 1, attack 1, abilities as listed":"Action points: refills at the start of its turn"}"><small>AP</small>${m?`${i.ap}<span class="cf-dim">/${o.ap}</span>`:o.ap}</span>`)}const h=[];if(c){const m=s.engagers?s.engagers(t,i):[];m.length&&h.push(`<div class="cf-eng" title="Within ${Ke(s.RULES.meleeRange)} of an enemy fighter: may only attack its engagers; moving away costs +${s.RULES.engagedMoveAp??1} AP">⚔ Engaged with ${m.map(f=>this.etag(f.id)).join(", ")}</div>`)}const u=o.keywords.map(m=>`<div class="cf-kw"><em>${Qt(m)}</em> ${Qt(Vd[m]||"")}</div>`).join(""),p=[];for(const m of i.statuses)p.push(`<em class="cf-st">${Gd[m.type]||m.type}${m.amount?" "+m.amount:""} · ${yn(m.turns,"turn")}</em>`);for(const m of i.mods)m.keyword||p.push(`<em class="cf-mod">${m.set!=null?"="+m.set:(m.amount>0?"+":"")+m.amount} ${m.stat}${m.duration==="turn"?" (this turn)":""}</em>`);if(i.kind==="artifact"){const m=r.captureRadius??s.RULES.captureRadius??2.5;h.push(`<div class="cf-itext">Cannot be attacked or damaged. At the start of a player's turn it switches to them if one of their units is within ${Ke(m)} and none of its owner's are.</div>`)}const g=this.interactive&&i.owner===t.active&&t.winner==null,_=(r.abilities||[]).map((m,f)=>{var P,y;const v=g?s.abilityError(t,i.id,f):null,x=i.kind==="artifact"?0:m.ap??s.RULES.abilityAp??1,M=m.oncePerTurn&&((y=(P=i.usedAbilities)==null?void 0:P.includes)==null?void 0:y.call(P,f)),R=(m.targets||[]).map(sa).join(", then "),S=`<span class="cf-acost" title="${m.cost??0} mana">${m.cost??0}</span>${x?`<span class="cf-aap" title="${x} AP">${x}<small>AP</small></span>`:""}`,b=m.oncePerTurn?M?"used this turn":"once per turn":"repeatable";return`<button data-unit="${i.id}" data-ab="${f}" ${g&&!v?"":"disabled"}>
        ${S}<b>${Qt(m.name||"Ability "+(f+1))}</b> <span class="cf-dim">${b}</span>${Xd($d({...m,kind:"spell"}).filter(T=>T.cls!=="cf-ic-direct"&&T.cls!=="cf-ic-indirect"))}
        <span class="cf-abtext">${Qt(m.text||"")}${R?` <span class="cf-dim">[${Qt(R)}]</span>`:""}</span>
        ${g&&v?`<span class="cf-aberr">${Qt(v.text)}</span>`:""}</button>`}).join("");this.elInspect.innerHTML=`
      <div class="cf-iname"><i class="cf-dot cf-bg${i.owner}"></i>${Qt(r.name||i.defId)}</div>
      <div class="cf-dim">${Hd[i.kind]||i.kind} · ${Qt(this.deckName(i.owner))}</div>
      ${d.length?`<div class="cf-istats">${d.join("")}</div>`:""}
      ${h.join("")}
      ${u?`<div class="cf-kws">${u}</div>`:""}
      ${p.length?`<div class="cf-tags">${p.join(" ")}</div>`:""}
      ${r.text&&r.kind!=="commander"?`<div class="cf-itext">${Qt(r.text)}</div>`:""}
      ${_?`<div class="cf-abs">${_}</div>`:""}`}renderOver(){const t=this.state,e=t.winner!=null;if(this.elOver.classList.toggle("cf-hidden",!e),!e)return;const i=t.winner,s=this.mode,r=s?s.viewSeat==null||s.spectator?`${this.deckName(i)} wins`:i===s.viewSeat?"Victory":"Defeat":this.hotseat()?`${this.who(i)} wins`:this.ctrl(i)==="human"?"Victory":"Defeat";this.elOver.innerHTML=`<div class="cf-overbox"><div class="cf-overtitle cf-o${i}">${Qt(r)}</div>
      <div>${Qt(this.deckName(i))} destroyed the enemy commander on turn ${t.turn}.</div>
      <button class="cf-rematch">${s!=null&&s.spectator?"Back":"Rematch"}</button></div>`,this.elOver.querySelector(".cf-rematch").onclick=()=>{var o,a;return(a=(o=this.cb).onRematch)==null?void 0:a.call(o)}}consumeLog(t){const e=this.state.log||[];let i=0;if(this.lastLog){const o=e.lastIndexOf(this.lastLog);i=o>=0?o+1:0}else if(t){const o=e.map(a=>a.type).lastIndexOf("turnStarted");i=Math.max(0,o)}const s=e.slice(i);e.length&&(this.lastLog=e[e.length-1]);let r=null;for(const o of s)o.type==="turnStarted"&&(r=o.player),this.feedEvent(o);for(;this.elFeedList.childElementCount>90;)this.elFeedList.firstChild.remove();if(this.elFeedList.scrollTop=this.elFeedList.scrollHeight,r!=null&&this.state.winner==null){const o=this.mode,a=o?o.viewSeat===r&&!o.spectator?"Your turn":`${this.deckName(r)} turn`:this.hotseat()?`${this.who(r)} — ${this.deckName(r)}`:this.ctrl(r)==="ai"?`${this.deckName(r)} turn`:"Your turn";this.banner(a,r)}}line(t,e=""){const i=Wd("div","cf-line "+e,t);return this.elFeedList.appendChild(i),this._draw=null,i}feedEvent(t){var s,r,o,a;const e=this.state,i=this.E.RULES;switch(t.type){case"turnStarted":this.line(`Turn ${t.turn} — ${this.ptag(t.player)}`,"cf-head"),this._income=t.player;break;case"manaChanged":if(this._income===t.player){this._income=null;const c=e.players[t.player],l=this.E.baseIncome?this.E.baseIncome(Math.max(0,(c.turnsTaken??1)-1)):i.baseIncome,d=Math.max(0,t.income-l);this.line(d<=e.wells.length?`+${t.income} mana (${l} base + ${yn(d,"well")})`:`+${t.income} mana`,"cf-minor")}break;case"cardDrawn":if(t.burned){this.line(`${this.ptag(t.player)} burns a card (hand full)`,"cf-minor");break}if(((s=this._draw)==null?void 0:s.player)===t.player){this._draw.n++,this._draw.el.innerHTML=`${this.ptag(t.player)} draws ${this._draw.n} cards`;break}{const c=this.line(`${this.ptag(t.player)} draws a card`,"cf-minor");this._draw={player:t.player,n:1,el:c}}break;case"fatigue":this.line(`${this.ptag(t.player)} draws from an empty library: <b>${t.amount}</b> fatigue damage`,"cf-dmg");break;case"cardPlayed":this.line(`${this.ptag(t.player)} plays <b>${Qt(this.cardName(t.defId))}</b>`);break;case"stackPushed":{const c=t.item;let l;c.kind==="cast"?l=`${Qt(this.cardName(c.defId))}`:c.kind==="ability"?l=`${this.etag(c.sourceId)}: ${Qt(((a=(o=(r=this.def(c.defId))==null?void 0:r.abilities)==null?void 0:o[c.index])==null?void 0:a.name)||"ability")}`:l=`${this.etag(c.sourceId)} triggers`;const d=this.line(`<span class="cf-stk">▸</span> ${l}`,"cf-stack");this.stackEls.set(c.sid,d);break}case"stackResolved":{const c=this.stackEls.get(t.sid);c&&(c.classList.add("cf-done"),c.querySelector(".cf-stk").textContent="✓",this.stackEls.delete(t.sid));break}case"entitySpawned":e.turn>0&&t.kind!=="commander"&&this.line(`${this.etag(t.id)} enters`,"cf-minor");break;case"entityMoved":t.forced&&this.line(`${this.etag(t.id)} is ${t.teleport?"teleported":"shoved"}`,"cf-minor");break;case"attackDeclared":this.line(`${this.etag(t.attackerId)} attacks ${this.etag(t.targetId)}`);break;case"damageDealt":this.line(`${this.etag(t.targetId)} takes ${t.amount}${t.absorbed?` (${t.absorbed} shielded)`:""}`,"cf-dmg");break;case"healed":this.line(`${this.etag(t.targetId??t.id)} heals ${t.amount}`,"cf-heal");break;case"statusApplied":this.line(`${this.etag(t.targetId??t.id)} is ${Gd[t.status]||t.status}${t.turns?` (${yn(t.turns,"turn")})`:""}`);break;case"modApplied":this.line(`${this.etag(t.targetId??t.id)} ${t.keyword?"gains "+Qt(t.keyword):`${t.amount>0?"+":""}${t.amount} ${Qt(t.stat)}`}${t.duration==="turn"?" this turn":""}`,"cf-minor");break;case"apChanged":this.line(`${this.etag(t.targetId)} ${t.amount>=0?"gains":"loses"} ${yn(Math.abs(t.amount),"AP")} (now ${t.ap})`,"cf-minor");break;case"artifactCaptured":this.line(`${this.ptag(t.owner)} captures ${this.etag(t.id)}`);break;case"entityDied":this.line(`${this.etag(t.id)} ${t.kind==="artifact"?"is destroyed":"dies"}`,"cf-death");break;case"wellCaptured":{const c=e.wells.find(d=>d.id===t.wellId),l=`${Bd[t.wellId]||t.wellId} ${(c==null?void 0:c.type)==="archive"?"archive":"well"}`;this.line(t.owner==null?`The ${l} goes neutral`:`${this.ptag(t.owner)} holds the ${l}`,"cf-minor");break}case"stackCapped":this.line(`Stack stopped after ${t.cap} resolutions`,"cf-death");break;case"gameOver":this.line(`${this.ptag(t.winner)} wins!`,"cf-head");break}}}const Bv=n=>Number.isInteger(n)?String(n):(+n).toFixed(1),zr=.5;class Hv{constructor({canvas:t,view:e,engine:i,hud:s,dispatch:r,isHumanTurn:o}){this.canvas=t||e.canvas,this.view=e,this.E=i,this.hud=s,this.dispatch=r,this.isHumanTurn=o||(a=>{var c;return((c=a.controllers)==null?void 0:c[a.active])!=="ai"}),this.mode=null,this.state=null,this.ver=0,this.cache=new Map,this.pending=!1,this.tgt=null,this.selId=null,this.hover={point:null,entityId:null},this._listen(),s.on({onCard:a=>this.pickCard(a),onAbility:(a,c)=>this.pickAbility(a,c),onNext:()=>this.act({type:"nextPhase"}),onEndTurn:()=>this.act({type:"endTurn"})})}canActNow(t=this.state){return this.mode?this.mode.canAct&&!this.mode.spectator:this.isHumanTurn(t)}get locked(){const t=this.state;return!t||this.pending||this.view.busy||t.winner!=null||!this.canActNow(t)}setMode(t){this.mode=t?{canAct:!!t.canAct&&!t.spectator,viewSeat:t.viewSeat??null,spectator:!!t.spectator}:null,this.state&&this.setState(this.state)}setState(t){this.state=t,this.ver++,this.cache.clear();const e=t;this.selId&&!e.entities[this.selId]&&(this.selId=null),this.tgt&&((this.tgt.cardUid?!e.players[e.active].hand.some(s=>s.uid===this.tgt.cardUid):!e.entities[this.tgt.unitId])||!this.canActNow(e)||e.winner!=null)&&(this.tgt=null),this.refresh()}memo(t,e){return this.cache.has(t)||this.cache.set(t,e()),this.cache.get(t)}own(t){var i;const e=(i=this.state)==null?void 0:i.entities[t];return!!e&&e.owner===this.state.active&&this.canActNow(this.state)}abilitiesUsable(t){const e=this.state.entities[t],i=(this.E.getDef(e.defId).abilities||[]).length;for(let s=0;s<i;s++)if(this.E.canUseAbility(this.state,t,s))return!0;return!1}hasWork(t){if(!this.own(t))return!1;const e=this.state;return this.abilitiesUsable(t)?!0:e.phase!=="combat"?!1:this.E.getMoveInfo(e,t).canMove||this.E.getAttackTargets(e,t).length>0}onlyNextLeft(){const t=this.state;return!t||t.winner!=null||!this.canActNow(t)?!1:this.memo("onlyNext",()=>{if((t.phase==="main1"||t.phase==="main2")&&t.players[t.active].hand.some(e=>this.E.canCast(t,e.uid)))return!1;for(const e of Object.values(t.entities))if(e.owner===t.active&&this.hasWork(e.id))return!1;return!0})}originOf(t=this.tgt){const e=this.state;return t.cardUid?e.entities[e.players[e.active].commanderId]:e.entities[t.unitId]}originsOf(t,e=this.tgt){const i=this.state,s=this.originOf(e);return s?!e.cardUid||t.origin!=="conduit"?[s]:[s,...Object.values(i.entities).filter(r=>r.owner===i.active&&r.id!==s.id&&this.E.getStats(i,r.id).keywords.includes("conduit"))]:[]}sightCut(t,e){const i=this.state,s=e.x-t.x,r=e.z-t.z,o=s*s+r*r;if(o<1e-9)return null;const a=this.memo("blockers",()=>[...i.obstacles,...Object.values(i.entities).filter(l=>this.E.getStats(i,l.id).keywords.includes("blocker"))]);let c=1/0;for(const l of a){if(t.id&&l.id===t.id||e.id&&l.id===e.id)continue;const d=t.x-l.x,h=t.z-l.z,u=2*(d*s+h*r),p=d*d+h*h-l.radius*l.radius,g=u*u-4*o*p;if(g<=0)continue;const _=(-u-Math.sqrt(g))/(2*o);(-u+Math.sqrt(g))/(2*o)<0||_>1||(c=Math.min(c,Math.max(0,_)))}return c===1/0?null:{x:t.x+s*c,z:t.z+r*c}}sight(t,e){if(!t||!e)return null;const i=!this.E.hasLoS(this.state,t,e);return{from:{x:t.x,z:t.z},to:{x:e.x,z:e.z},cut:i?this.sightCut(t,e)||{x:(t.x+e.x)/2,z:(t.z+e.z)/2}:null}}reachCells(t){return this.memo(`reach|${t.id}`,()=>{const e=this.state,i=this.E.getStats(e,t.id).move,s=[],r=Math.ceil(i/zr);for(let o=-r;o<=r;o++)for(let a=-r;a<=r;a++){const c=o*zr,l=a*zr;if(c*c+l*l>i*i)continue;const d={x:t.x+c,z:t.z+l};(o||a)&&this.E.isValidMove(e,t.id,d)&&s.push(d)}return s})}unitInfo(t){return this.memo(`unit|${t.id}`,()=>{const e=this.state,i=this.E,s=i.getMoveInfo(e,t.id),r=i.getStats(e,t.id),o=i.getAttackTargets(e,t.id),a=[];if(t.ap>=(i.RULES.attackAp??1)&&r.atk>0)for(const c of Object.values(e.entities)){if(c.owner===t.owner||c.kind==="artifact"||o.includes(c.id))continue;const l=i.attackError(e,t.id,c.id);l&&["range","los","guard","engaged"].includes(l.code)&&a.push({id:c.id,code:l.code,text:l.text})}return{mi:s,st:r,targets:o,invalid:a}})}specInfo(){const t=this.tgt,e=t.chosen.length;return this.memo(`spec|${JSON.stringify(t.src)}|${e}`,()=>{const i=this.state,s=[],r=[];for(const o of Object.keys(i.entities)){const a=this.E.targetError(i,t.src,e,{id:o});a?(a.code==="range"||a.code==="los")&&r.push({id:o,code:a.code,text:a.text}):s.push(o)}return{valid:s,invalid:r}})}async act(t){if(this.locked){this.view.busy&&this.view.fastForward();return}this.pending=!0,this.view.setHighlights({}),this.hud.setInteractive(!1);let e;try{e=await this.dispatch(t)}catch(s){console.error(s),e={ok:!1,error:String((s==null?void 0:s.message)||s)}}finally{this.pending=!1}e&&e.ok===!1&&e.error&&this.hud.flash(e.error),this.tgt=null;const i=this.selId&&this.state.entities[this.selId];return i&&(t.type==="endTurn"||!this.canActNow(this.state)||this.own(i.id)&&!this.hasWork(i.id))&&(this.selId=null),this.refresh(),e}cancel(){this.tgt?this.tgt=null:this.selId=null,this.refresh()}pickCard(t){var c;if(this.locked){this.view.busy&&this.view.fastForward();return}const e=this.state;if(((c=this.tgt)==null?void 0:c.cardUid)===t){this.cancel();return}const i=e.players[e.active].hand.find(l=>l.uid===t);if(!i)return;const s=this.E.getDef(i.defId),r=this.E.castError(e,t);if(r){this.hud.flash(r.text);return}const o=this.E.getTargetSpec(e,t);if(!o.length){this.act({type:"cast",cardUid:t,targets:[]});return}const a=(s.effects||[]).find(l=>{var d;return(l.op??l.type)==="summon"&&((d=l.at)==null?void 0:d.chosen)!=null});this.tgt={src:t,cardUid:t,specs:o,chosen:[],defId:i.defId,name:s.name||i.defId,kind:s.kind,summon:a},this.refresh()}pickAbility(t,e){if(this.locked){this.view.busy&&this.view.fastForward();return}const i=this.state,s=this.E.abilityError(i,t,e);if(s){this.hud.flash(s.text);return}const r=i.entities[t],o=this.E.getDef(r.defId).abilities[e],a={unitId:t,index:e},c=this.E.getTargetSpec(i,a);if(this.selId=t,!c.length){this.act({type:"ability",unitId:t,index:e,targets:[]});return}const l=(o.effects||[]).find(d=>{var h;return(d.op??d.type)==="summon"&&((h=d.at)==null?void 0:h.chosen)!=null});this.tgt={src:a,unitId:t,index:e,specs:c,chosen:[],defId:r.defId,name:o.name||"Ability",summon:l},this.refresh()}targetFromPick(t){return this.tgt.specs[this.tgt.chosen.length].type==="unit"?t.entityId?{id:t.entityId}:null:t.point?{x:t.point.x,z:t.point.z}:null}targetErr(t){return t?this.E.targetError(this.state,this.tgt.src,this.tgt.chosen.length,t):{code:"target",text:this.tgt.specs[this.tgt.chosen.length].type==="unit"?"Pick a unit":"Pick a point on the field"}}clickTarget(t){const e=this.targetFromPick(t),i=this.targetErr(e);if(i){this.hud.flash(i.text);return}if(this.tgt.chosen.push(e),this.tgt.chosen.length<this.tgt.specs.length){this.refresh();return}const s=this.tgt;this.act(s.cardUid?{type:"cast",cardUid:s.cardUid,targets:s.chosen}:{type:"ability",unitId:s.unitId,index:s.index,targets:s.chosen})}click(t){if(this.view.busy){if(this.view.fastForward(),!this.pending&&this.view.pick(t).entityId){let a=0;const c=()=>{this.view.busy&&a++<20?requestAnimationFrame(c):this.view.busy||this.click(t)};requestAnimationFrame(c)}return}if(!this.state||this.pending)return;const e=this.view.pick(t),i=this.state,s=this.E;if(this.locked){this.selId=e.entityId||null,this.refresh();return}if(this.tgt){this.clickTarget(e);return}const r=this.selId&&i.entities[this.selId],o=r&&this.own(r.id)&&i.phase==="combat";if(e.entityId){const a=i.entities[e.entityId];if(o&&a&&a.owner!==r.owner&&a.kind!=="artifact"){const c=s.attackError(i,r.id,a.id);if(!c){this.act({type:"attack",unitId:r.id,targetId:a.id});return}this.hud.flash(c.text);return}this.selId=e.entityId===this.selId?null:e.entityId,this.refresh();return}if(o&&e.point&&r.kind!=="emplacement"&&r.kind!=="artifact"){const a=s.getMoveInfo(i,r.id).canMove?null:s.actionError(i,{type:"move",unitId:r.id,to:e.point});if(a){this.hud.flash(a.text);return}const c=s.clampMove(i,r.id,e.point);if(c){this.act({type:"move",unitId:r.id,to:c});return}this.hud.flash("No clear path that way");return}this.selId=null,this.refresh()}refresh(){var r;const t=this.state;if(!t)return;const e=this.locked;if(this.view.busy&&!this._idleWait){this._idleWait=!0;const o=()=>{this.view.busy?requestAnimationFrame(o):(this._idleWait=!1,this.refresh())};requestAnimationFrame(o)}if(this.hud.setInteractive(!e),this.hud.setSelection({cardUid:((r=this.tgt)==null?void 0:r.cardUid)??null,entityId:this.selId}),this.hud.setInspect(this.hover.entityId&&t.entities[this.hover.entityId]?this.hover.entityId:this.selId),this.hud.setNextHint(!e&&this.onlyNextLeft()),this.hud.setTuck(!e&&(this.tgt||this.selId&&this.own(this.selId)&&t.phase==="combat")),this.pending)return;const i={selectedId:this.selId};let s="";this.tgt&&!e?s=this.targetingHighlights(i):this.selId&&!e&&this.own(this.selId)&&(s=this.unitHighlights(i)),!s&&!e&&!this.selId&&this.onlyNextLeft()&&(s="Nothing useful left — press <b>Next</b> (Space)"),!s&&!e&&!this.selId&&t.phase==="combat"&&(s="Combat: select a unit to move and attack"),this.view.setHighlights(e&&!this.selId?{}:i),this.hud.setPrompt(s)}targetingHighlights(t){const e=this.state,i=this.E,s=this.tgt,r=s.chosen.length,o=s.specs[r],a=s.specs.length>1?` (${r+1}/${s.specs.length})`:"",c=this.originsOf(o);o.range!=null&&!o.facing&&(t.rangeRings=c.map(p=>({x:p.x,z:p.z,radius:o.range+p.radius}))),s.unitId&&(t.selectedId=s.unitId);const l=this.hover.point,d=this.hover.entityId;let h,u="";if(o.placement){if(o.deploy==="line"){const p=i.deployLine(e,e.active);p&&(t.deployZone={owner:e.active,x:p.x}),h=`Place <b>${s.name}</b> anywhere in the shaded zone behind your commander`}else h=`Place <b>${s.name}</b> within ${Ke(o.range)} of your commander`;if(l){const p=this.targetErr(l);t.ghost={defId:s.defId,x:l.x,z:l.z,valid:!p},p&&(u=p.text)}}else if(o.type==="unit"){h=`<b>${s.name}</b>: choose ${sa(o)}`;const p=this.specInfo();if(t.targets=p.valid,t.invalid=p.invalid.filter(g=>g.code==="los"||g.id===d),d&&e.entities[d]){const g=e.entities[d],_=this.targetErr({id:d});if(_&&(u=_.text),o.area&&!_&&(t.area={spec:o.area,origin:c[0],point:g}),o.los??!0){const m=r===0?i.getCastOrigin(e,s.src,[{id:d}]):null,f=m&&e.entities[m]||c[0];f&&f.id!==d&&(!_||_.code==="los")&&(t.sight=this.sight(f,g))}}}else if(o.facing){const p=s.chosen[0];h=`<b>${s.name}</b>: point where it should face`,p&&l&&(t.path={points:[p,l],ok:!0})}else if(h=`<b>${s.name}</b>: choose a point${o.range!=null?` within ${Ke(o.range)}`:""}${o.area?" · "+sa(o).split(" · ")[1]:""}`,l){const p=this.targetErr(l);if(p&&(u=p.text),o.area){const g=i.getCastOrigin(e,s.src,[...s.chosen,l]),_=g&&e.entities[g]||c[0];t.area={spec:o.area,origin:_,point:l},t.targets=i.previewArea(e,o.area,_,l,s.src).filter(m=>m!==(_==null?void 0:_.id)||o.area.shape==="circle")}o.los&&c[0]&&(t.sight=this.sight(c[0],l))}if(s.summon&&l&&!o.placement){const p=[...s.chosen,l],g=i.previewSummon(e,s.src,p),_=r===0?this.targetErr(l):null;let m;if(g.length>1){const f=g[0],v=g[g.length-1];m=Math.atan2(-(v.z-f.z),v.x-f.x)}t.ghosts=g.map(f=>({defId:s.summon.unit,x:f.x,z:f.z,valid:f.valid&&!_,rot:m}))}return`${h}${a}${u?` <span class="cf-why">${u}</span>`:""} <span class="cf-dim">· right-click / Esc cancels</span>`}unitHighlights(t){const e=this.state,i=this.E,s=e.entities[this.selId],r=`<b>${i.getDef(s.defId).name||s.defId}</b>`;if(e.phase!=="combat")return s.kind==="unit"||s.kind==="commander"?`${r}: ${s.ap} AP · moves and attacks happen in combat`:"";const{mi:o,st:a,targets:c,invalid:l}=this.unitInfo(s);o.canMove&&(t.moveRing={x:s.x,z:s.z,radius:o.maxDist},t.reach={cells:this.reachCells(s),step:zr}),s.ap>0&&a.atk>0&&(s.kind==="unit"||s.kind==="commander")&&(t.rangeRing={x:s.x,z:s.z,radius:a.range+s.radius}),t.targets=c;const d=this.hover.entityId,h=this.hover.point;t.invalid=l.filter(_=>_.code!=="range"||_.id===d);let u="";if(d&&e.entities[d]&&e.entities[d].owner!==s.owner){const _=e.entities[d];if(c.includes(d))u=`<span class="cf-ok">Attack ${i.getDef(_.defId).name}: 1 AP</span>`,i.edgeDist(s,_)>i.RULES.meleeRange&&(t.sight=this.sight(s,_));else{const m=l.find(v=>v.id===d),f=m||(_.kind==="artifact"?{text:"Artifacts cannot be attacked"}:i.attackError(e,s.id,d));f&&(u=`<span class="cf-why">${f.text}</span>`),(m==null?void 0:m.code)==="los"&&(t.sight=this.sight(s,_))}}else if(o.canMove&&h&&!d){const _=i.clampMove(e,s.id,h),m=_&&i.pathTo(e,s.id,_);if(m){const f=o.apCost>(i.RULES.moveAp??1);t.path={points:m.path,ok:!0,label:`${Bv(Math.round(m.length*10)/10)} spans · ${o.apCost} AP`},t.ghost={defId:s.defId,x:_.x,z:_.z,valid:!0},u=`Move ${Ke(Math.round(m.length*10)/10)}: ${o.apCost} AP${f?' <span class="cf-why">(+1 to leave engagement)</span>':""}`}else u='<span class="cf-why">No clear path that way</span>'}const p=[];o.canMove&&p.push(`click ground to move (${o.apCost} AP${o.apCost>1?", disengaging":""})`),c.length&&p.push("click a marked enemy to attack (1 AP)"),!p.length&&this.abilitiesUsable(s.id)&&p.push("use an ability from the panel");const g=`${r}: ${s.ap} AP left`;return u?`${g} · ${u}`:`${g} · ${p.length?p.join(", "):"nothing left to do"}`}_listen(){const t=this.canvas;let e=0,i=null;const s=h=>{i=h,!e&&(e=requestAnimationFrame(()=>{if(e=0,!this.state)return;const u=this.view.pick(i);if(u.entityId===this.hover.entityId&&!this.tgt&&!(this.selId&&this.state.phase==="combat")){this.hover=u;return}this.hover=u,this.refresh()}))},r=h=>{var u,p;(p=(u=h.relatedTarget)==null?void 0:u.closest)!=null&&p.call(u,".cf-inspect")||(this.hover={point:null,entityId:null},this.refresh())},o=h=>{h.button===0&&this.click(h)};let a=!1;const c=h=>{h.button===2&&(a=!0)},l=h=>{if(!(h.button!==2||!a)&&(a=!1,!this.view.dragMoved)){if(this.view.busy){this.view.fastForward();return}this.cancel()}},d=h=>{var p;if(h.ctrlKey||h.metaKey||h.altKey||/INPUT|TEXTAREA|SELECT/.test(((p=h.target)==null?void 0:p.tagName)||""))return;const u=h.key;if(u===" "||u==="Spacebar"){if(h.preventDefault(),h.repeat)return;if(this.view.busy){this.view.fastForward();return}this.tgt=null,this.act({type:"nextPhase"})}else if(u==="e"||u==="E"){if(h.repeat)return;this.tgt=null,this.act({type:"endTurn"})}else if(u==="Escape")this.cancel();else if(/^[1-7]$/.test(u)){const g=this.state,_=g==null?void 0:g.players[g.active].hand;_&&_[+u-1]&&!this.locked?this.pickCard(_[+u-1].uid):this.view.busy&&this.view.fastForward()}};t.addEventListener("mousemove",s),t.addEventListener("mouseleave",r),t.addEventListener("click",o),t.addEventListener("mousedown",c),window.addEventListener("mouseup",l),window.addEventListener("keydown",d),this._off=()=>{t.removeEventListener("mousemove",s),t.removeEventListener("mouseleave",r),t.removeEventListener("click",o),t.removeEventListener("mousedown",c),window.removeEventListener("mouseup",l),window.removeEventListener("keydown",d)}}dispose(){var t;(t=this._off)==null||t.call(this)}}function Gv({root:n,view:t,engine:e,getCard:i,dispatch:s,isHumanTurn:r,onRematch:o}){const a=r||(h=>{var u;return((u=h.controllers)==null?void 0:u[h.active])!=="ai"}),c=new zv(n,{engine:e,getCard:i||e.getDef,isHumanTurn:a});let l=null;const d={hud:c,input:null,onRematch:o,get state(){return l},get mode(){return c.mode},update(h){l=h,c.update(h),d.input.setState(h)},setMode(h){c.setMode(h),d.input.setMode(h)},flash:h=>c.flash(h),dispose(){d.input.dispose(),n.innerHTML="",n.classList.remove("cf-hud")}};return d.input=new Hv({canvas:t.canvas,view:t,engine:e,hud:c,isHumanTurn:a,dispatch:async h=>{const u=await s(h);return l&&d.update(l),u}}),c.on({onRematch:()=>d.onRematch?d.onRematch():location.reload()}),d}$o(yf);const Vv=220,Wv=n=>new Promise(t=>setTimeout(t,n)),Sn=n=>String(n??"").replace(/[&<>"']/g,t=>`&#${t.charCodeAt(0)};`),on=n=>document.getElementById(n),vh=on("board"),Mh=on("hud"),Xi=on("start"),Ea=on("menu-box"),vs=on("panel"),Br=on("net"),Se=new Iv(vh,{getDef:ee,getStats:ne}),qd=n=>{var t;return((t=sr[n])==null?void 0:t.name)||n},$v=n=>Object.keys(sr).find(t=>t!==n)||n,Ti={get:(n,t=null)=>{try{return localStorage.getItem("chalkfield."+n)??t}catch{return t}},set:(n,t)=>{try{localStorage.setItem("chalkfield."+n,t)}catch{}}},Yd=new URLSearchParams(location.search).get("sync");let ni=null,kn=null;const wa=(async()=>{ni=await jd(()=>import("./index-mzF03MD_.js").then(t=>t.i),[],import.meta.url);const n=await Xv();return kn=await ni.createNet({clientId:n,syncUrl:Yd==="off"?null:Yd||ni.SYNC_URL}),kn})();wa.catch(n=>console.error("chalkfield: sync engine failed to load",n));let qs=null;async function Xv(){const{createIdentity:n}=await jd(async()=>{const{createIdentity:i}=await import("./identity-Ce-ufkLc.js");return{createIdentity:i}},[],import.meta.url),t={get:i=>{try{return sessionStorage.getItem("chalkfield."+i)}catch{return null}},set:(i,s)=>{try{sessionStorage.setItem("chalkfield."+i,s)}catch{}}},e=()=>{var i,s;return((s=(i=globalThis.crypto)==null?void 0:i.randomUUID)==null?void 0:s.call(i))||Math.random().toString(36).slice(2)+Date.now().toString(36)};return qs=n({local:Ti,session:t,locks:navigator.locks||null,fresh:e}),qs.pick()}function yh(){const n=fu({decks:["ashen","brass"],seed:7,controllers:["ai","ai"]});for(let t=0;t<200&&n.turn<=4&&n.winner===null;t++){const e=uc(n);if(!e||!cc(n,e).ok)break}Se.fastForward(),Se.setHighlights({}),Se.resetCamera(0),Se.sync(n)}let lt=null,cn=0,Ge=null,Vr=Promise.resolve(),tr=0,Vo=null,ra="";function vo(n){const t=cn;return tr++,Vr=Vr.then(()=>t===cn?n():null).catch(e=>console.error(e)).finally(()=>{tr--}),Vr}async function wc(){for(;tr||Se.busy;)await(tr?Vr:Wv(40))}function Tc(n=null){var t,e,i;if(cn++,lt){(t=lt.off)==null||t.call(lt),(e=lt.stopAi)==null||e.call(lt),(i=lt.prevOff)==null||i.call(lt);for(const s of[lt.session,lt.prev])s&&s!==n&&s.close()}lt=null,Ge==null||Ge.dispose(),Ge=null,Mh.innerHTML="",ra="",Se.fastForward(),Se.setHighlights({}),Aa()}function Sh(n){history.replaceState(null,"",n?"#g="+n:location.pathname+location.search)}function Ta(n,t=null){var i;Tc(t);const e=cn;return lt={session:n,prev:t},t&&(lt.prevOff=t.onChange(({doc:s})=>{e===cn&&s.next&&s.next!==n.url&&er(s.next)})),Sh(n.docId),lt.off=n.onChange(s=>{e===cn&&qv(s)}),n.isCreator&&(lt.stopAi=ni.runAi(n,uc,{delay:Vv,gate:wc})),aa(),(i=n.doc)!=null&&i.next&&er(n.doc.next),n}function aa(){const n=lt.session,t=n.doc;if(Aa(),!n.schemaOk)return Un(`<h2>Different version</h2><p>This game was made with a different version of Chalkfield
      (rules v${Sn(t==null?void 0:t.schema)}, this page is v${ni.SCHEMA_VERSION}), so it can't be replayed here.
      It is open read-only and nothing was changed.</p>`,[["New game",Fn]]);if(t.status==="lobby")return tM();if(!n.state)return Un("<h2>Can’t open this game</h2><p>Its setup is not valid for this version.</p>",[["New game",Fn]]);Ge||Zv()}function qv({doc:n,applied:t,rebuilt:e}){const i=lt.session;if(n.next&&n.next!==lt.followed&&er(n.next),!Ge)return aa();if(e)vo(()=>{Se.fastForward(),Se.sync(i.state)});else if(t.length){const s=t.flatMap(r=>r.events);vo(()=>Se.play(s,i.state))}vo(Jv)}function Yv(n){var e;const t=lt==null?void 0:lt.session;return!!t&&t.canAct(n.active)&&!((e=t.doc.seats[n.active])!=null&&e.ai)}const jv=n=>{const t=lt.session;return t.doc.mode==="hotseat"?n.active:t.mySeats[0]??0};function Kv(){const n=lt.session,t=n.doc,e=n.state,i=n.mySeats,s=t.seats.map((r,o)=>i.includes(o)||!r?null:r.ai?"AI":r.name||`Player ${o+1}`);return i.length?t.mode==="online"?{canAct:t.status==="playing"&&n.canAct(e.active),viewSeat:i[0],spectator:!1,names:s}:null:{canAct:!1,viewSeat:null,spectator:!0,names:t.seats.map((r,o)=>r!=null&&r.ai?"AI":(r==null?void 0:r.name)||`Player ${o+1}`)}}function Zv(){const n=lt.session.state;Qv(),Ge=Gv({root:Mh,view:Se,engine:Tu,getCard:ee,dispatch:Eh,isHumanTurn:Yv,onRematch:Th}),Se.fastForward(),Se.setHighlights({}),Se.resetCamera(jv(n)),Se.sync(n),Vo=n.active,ra="",bc()}function bc(){if(!Ge||!(lt!=null&&lt.session.state))return;const n=lt.session.state,t=Kv(),e=JSON.stringify(t);Ge.update(n),e!==ra&&(ra=e,Ge.setMode(t)),Aa()}function Jv(){const n=lt==null?void 0:lt.session.state;!n||!Ge||(lt.session.doc.mode==="hotseat"&&n.active!==Vo&&n.winner==null&&Se.resetCamera(n.active),Vo=n.active,bc())}async function Eh(n){if(!lt)return{ok:!1,error:"No game in progress"};const t=lt.session.submit(n);return t.ok&&await wc(),t}async function wh({deck:n="ashen",opp:t="ai",seed:e,name:i}={}){let s;try{s=kn||(Un('<p class="cf-sub">Loading…</p>'),await wa)}catch(r){return Un(`<h2>Can’t start</h2><p>The game engine failed to load: ${Sn(r.message)}</p>`,[["Back",bh]]),null}return Ta(s.createGame({mode:t,deck:n,name:i||"Player 1",seed:e}))}async function ba(n){Tc(),Un('<h2>Opening game…</h2><p class="cf-sub">Looking for it here and on the relay.</p>',[["Cancel",Fn]]);const t=cn;try{const e=kn||await wa;let i=await e.openGame(n,{timeout:15e3});const s=await(qs==null?void 0:qs.adopt(i.doc));return s&&t===cn&&(e.clientId=s,i.close(),i=await e.openGame(n,{timeout:15e3})),t!==cn?(i.close(),null):Ta(i)}catch(e){return t===cn&&Un(`<h2>Can’t open that game</h2><p>${Sn(e.message)}</p>`,[["New game",Fn],["Try again",()=>ba(n)]]),null}}async function er(n){if(!lt||lt.followed===n)return;lt.followed=n;const t=cn;try{const e=await kn.openGame(n,{timeout:2e4});t===cn?Ta(e):e.close()}catch(e){t===cn&&(Ge==null||Ge.flash(`Could not open the rematch: ${e.message}`))}}function Th(){const n=lt==null?void 0:lt.session;if(!n||!n.mySeats.length)return Fn();const t=n.doc;if(t.next)return lt.followed=null,er(t.next);const e=kn.createGame({mode:t.mode,seats:t.seats,deck:t.seats[n.mySeats[0]].deck});return lt.followed=e.url,n.setNext(e.url),Ta(e,n),n.doc.next!==e.url&&er(n.doc.next),e}function Fn(){Tc(),Sh(null),yh(),bh()}function bh(){Xi.classList.remove("cf-hidden"),Ea.classList.remove("cf-hidden"),vs.classList.add("cf-hidden")}function Qv(){Xi.classList.add("cf-hidden")}function Un(n,t=[]){Xi.classList.remove("cf-hidden","cf-compact"),Ea.classList.add("cf-hidden"),vs.classList.remove("cf-hidden"),vs.innerHTML=n+(t.length?`<div class="cf-btns">${t.map(([e,,i],s)=>`<button data-b="${s}" class="${s?"cf-sec":"cf-go"}"${i?" disabled":""}>${Sn(e)}</button>`).join("")}</div>`:""),vs.querySelectorAll("[data-b]").forEach(e=>{e.onclick=()=>t[+e.dataset.b][1]()})}const Cn={deck:null,name:Ti.get("name","")};function tM(){var r;const n=lt.session,t=n.doc,e=n.mySeats,i=[0,1].find(o=>!t.seats[o]),s=[0,1].map(o=>{const a=t.seats[o];return`<div class="cf-seat"><i class="cf-dot cf-bg${o}"></i><b>Seat ${o+1}</b>${a?` ${Sn(a.name||`Player ${o+1}`)} · ${Sn(qd(a.deck))}${e.includes(o)?' <span class="cf-dim">(you)</span>':""}`:' <span class="cf-dim">waiting for a player…</span>'}</div>`}).join("");if(e.length){const o=!!(t.seats[0]&&t.seats[1]),a=ni.linkFor(n);if(n.isCreator){Un(`<h2>Online game</h2><p>Send this link to your opponent:</p>
        <div class="cf-linkrow"><input id="cf-link" readonly value="${Sn(a)}"><button id="cf-copy">Copy</button></div>
        <div class="cf-seats">${s}</div>
        <p class="cf-sub">${o?"Both seats are filled.":"Start unlocks once someone joins."}</p>`,[["Start",()=>n.start(),!o],["Leave",Fn]]);const c=on("cf-link");c.onclick=()=>c.select(),on("cf-copy").onclick=async()=>{var l;try{await navigator.clipboard.writeText(a)}catch{c.select(),(l=document.execCommand)==null||l.call(document,"copy")}on("cf-copy").textContent="Copied"}}else Un(`<h2>Online game</h2><div class="cf-seats">${s}</div><p class="cf-sub">You’re in. Waiting for the host to start.</p>`,[["Leave",Fn]])}else if(i!=null&&!lt.watching){const o=(r=t.seats[1-i])==null?void 0:r.deck;Cn.deck||(Cn.deck=o?$v(o):"ashen");const a=t.seats[1-i];Un(`<h2>Join game</h2>
      <p>${a?`${Sn(a.name||"Someone")} (${Sn(qd(a.deck))}) is waiting for an opponent.`:"This game has a free seat."}</p>
      <div class="cf-plabel">Your deck</div>
      <div class="cf-opts" id="cf-jdeck">${Object.values(sr).map(c=>`<button data-v="${c.id}" class="${c.id===Cn.deck?"cf-on":""}"><b>${Sn(c.name)}</b></button>`).join("")}</div>
      <div class="cf-namerow"><label class="cf-plabel" for="cf-jname">Name (optional)</label><input id="cf-jname" maxlength="24" placeholder="Player ${i+1}" value="${Sn(Cn.name)}"></div>`,[["Join",()=>{Ti.set("name",Cn.name),n.claimSeat(i,{deck:Cn.deck,name:Cn.name.trim()||`Player ${i+1}`})||aa()}],["Watch",()=>{lt.watching=!0,aa()}]]);for(const c of vs.querySelectorAll("#cf-jdeck button"))c.onclick=()=>{Cn.deck=c.dataset.v,vs.querySelectorAll("#cf-jdeck button").forEach(l=>l.classList.toggle("cf-on",l===c))};on("cf-jname").oninput=c=>{Cn.name=c.target.value}}else Un(`<h2>Spectating</h2><div class="cf-seats">${s}</div><p class="cf-sub">Waiting for the players to start.</p>`,[["Leave",Fn]])}function Aa(){var s;const n=lt==null?void 0:lt.session;if(Br.classList.toggle("cf-hidden",!n),!n)return;const t=kn==null?void 0:kn.relayStatus,i=((s=n.doc)==null?void 0:s.mode)==="online"?t==="open"?"synced":"offline":"local";Br.dataset.k=i,Br.querySelector(".cf-netlabel").textContent=i,Br.title=i==="local"?"Local game: saved in this browser, no network used.":i==="synced"?"Connected to the sync relay.":"Relay not reachable: play continues here (and in other tabs) and syncs when it reconnects."}setInterval(Aa,1e3);on("menu").onclick=Fn;const oa={deck:Ti.get("deck","ashen"),opp:Ti.get("opp","ai")};for(const n of Xi.querySelectorAll("#menu-box .cf-opts"))for(const t of n.querySelectorAll("button"))t.classList.toggle("cf-on",t.dataset.v===oa[n.dataset.key]),t.onclick=()=>{oa[n.dataset.key]=t.dataset.v,Ti.set(n.dataset.key,t.dataset.v),n.querySelectorAll("button").forEach(e=>e.classList.toggle("cf-on",e===t))};const bs=on("name");bs.value=Ti.get("name","");bs.oninput=()=>Ti.set("name",bs.value);const Wo=()=>wh({...oa,name:bs.value.trim()});on("go").onclick=Wo;const Ac=()=>Xi.classList.remove("cf-compact");Ea.addEventListener("pointerenter",Ac,{once:!0});Xi.addEventListener("pointerdown",Ac,{once:!0});window.addEventListener("keydown",n=>{if(Xi.classList.contains("cf-hidden")||Ea.classList.contains("cf-hidden")||n.target===bs){n.key==="Enter"&&n.target===bs&&Wo();return}Ac(),n.key==="Enter"&&Wo()});window.addEventListener("hashchange",async()=>{if(await wa.catch(()=>null),!/[#&]g=/.test(location.hash))return;const n=ni==null?void 0:ni.parseGameId(location.hash);(!n||n!==(lt==null?void 0:lt.session.docId))&&ba(location.hash)});yh();/[#&]g=/.test(location.hash)&&ba(location.hash);window.__game={get state(){return(lt==null?void 0:lt.session.state)??null},get session(){return(lt==null?void 0:lt.session)??null},get replica(){return(lt==null?void 0:lt.session.replica)??null},get net(){return kn},get ui(){return Ge},dispatch:Eh,submit:(n,t)=>(lt==null?void 0:lt.session.submit(n,t))??{ok:!1,error:"No game in progress"},engine:Tu,chooseAction:uc,start:(n={})=>wh({...oa,...n}),open:ba,rematch:Th,menu:Fn,idle:wc,refresh:()=>{lt!=null&&lt.session.state&&Ge&&(Se.sync(lt.session.state),bc())},get busy(){return tr>0||Se.busy},view:Se,toScreen(n,t,e=0){const i=Se.camera.position.clone().set(n,e,t).project(Se.camera),s=vh.getBoundingClientRect();return{x:s.left+(i.x+1)/2*s.width,y:s.top+(1-i.y)/2*s.height}}};export{Kd as S,jd as _,yf as d,Tu as e};
