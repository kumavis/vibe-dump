(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&i(a)}).observe(document,{childList:!0,subtree:!0});function e(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(s){if(s.ep)return;s.ep=!0;const r=e(s);fetch(s.href,r)}})();const Uu="modulepreload",Nu=function(n,t){return new URL(n,t).href},Oc={},Kd=function(t,e,i){let s=Promise.resolve();if(e&&e.length>0){const a=document.getElementsByTagName("link"),o=document.querySelector("meta[property=csp-nonce]"),c=(o==null?void 0:o.nonce)||(o==null?void 0:o.getAttribute("nonce"));s=Promise.allSettled(e.map(l=>{if(l=Nu(l,i),l in Oc)return;Oc[l]=!0;const d=l.endsWith(".css"),f=d?'[rel="stylesheet"]':"";if(!!i)for(let g=a.length-1;g>=0;g--){const _=a[g];if(_.href===l&&(!d||_.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${l}"]${f}`))return;const h=document.createElement("link");if(h.rel=d?"stylesheet":Uu,d||(h.as="script"),h.crossOrigin="",h.href=l,c&&h.setAttribute("nonce",c),document.head.appendChild(h),d)return new Promise((g,_)=>{h.addEventListener("load",g),h.addEventListener("error",()=>_(new Error(`Unable to preload CSS for ${l}`)))})}))}function r(a){const o=new Event("vite:preloadError",{cancelable:!0});if(o.payload=a,window.dispatchEvent(o),!o.defaultPrevented)throw a}return s.then(a=>{for(const o of a||[])o.status==="rejected"&&r(o.reason);return t().catch(r)})},bn={halfX:24,halfZ:16},Jd=3,ft={baseIncome:3,incomeEvery:2,incomeCap:6,perWell:1,archiveDraw:1,handMax:7,openingHand:4,drawPerTurn:1,ap:2,commanderAp:3,apOverflow:2,moveAp:1,attackAp:1,abilityAp:1,engagedMoveAp:1,deploy:{unit:"line",emplacement:"line",artifact:"radius"},deployRange:8,meleeRange:1.5,guardRadius:3,captureRadius:2.5,summonRings:1,stackCap:200,logMax:300,defaultRadius:.8,defaultRange:1,eps:1e-6},Qd=[{x:-20,z:0},{x:20,z:0}],th=[{id:"w0",type:"archive",x:0,z:0,radius:2.5},{id:"w1",type:"mana",x:0,z:-11,radius:2.5},{id:"w2",type:"mana",x:0,z:11,radius:2.5}],eh=[{id:"o0",prop:"siegeTower",x:0,z:-5.5,radius:2,rot:0},{id:"o1",prop:"barricade",x:-9,z:-4,radius:1.5,rot:.4},{id:"o2",prop:"barricade",x:9,z:-4,radius:1.5,rot:-.4},{id:"o3",prop:"ballista",x:-7,z:8,radius:1.3,rot:0},{id:"o4",prop:"ballista",x:7,z:8,radius:1.3,rot:Math.PI}];function ku(n){if(typeof n=="number"&&Number.isFinite(n))return n>>>0;const t=String(n??"chalkfield");let e=2166136261;for(let i=0;i<t.length;i++)e=Math.imul(e^t.charCodeAt(i),16777619);return e>>>0}function Ou(n){let t=n.rngState=n.rngState+1831565813>>>0;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Fu(n,t){for(let e=t.length-1;e>0;e--){const i=Math.floor(Ou(n)*(e+1));[t[e],t[i]]=[t[i],t[e]]}return t}let wo=null;function jo(n){if(!n||typeof n.getCard!="function"||!n.DECKS)throw new Error("chalkfield: registry must provide getCard(id) and DECKS");wo=n}function Zo(){if(!wo)throw new Error("chalkfield: no card registry - call setRegistry(registry) or pass opts.registry");return wo}function ee(n){const t=Zo().getCard(n);if(!t)throw new Error("chalkfield: unknown card "+n);return t}const En=ft.eps,_t=(n,t)=>Math.hypot(n.x-t.x,n.z-t.z),ke=(n,t)=>_t(n,t)-(n.radius||0)-(t.radius||0),Fc=(n,t,e,i)=>_t(n,e)<t+i-En;function Xr(n,t,e){const i=t.x-n.x,s=t.z-n.z,r=i*i+s*s;let a=r>0?((e.x-n.x)*i+(e.z-n.z)*s)/r:0;return a=Math.max(0,Math.min(1,a)),Math.hypot(n.x+i*a-e.x,n.z+s*a-e.z)}function ir(n,t,e=0){return Math.abs(n)<=bn.halfX-e+En&&Math.abs(t)<=bn.halfZ-e+En}function nh(n,t){const e=t.x-n.x,i=t.z-n.z;return e*e+i*i<En*En?0:Math.atan2(i,e)}const zu=n=>Math.atan2(Math.sin(n),Math.cos(n));function ih(n,t,e,i,s=0){if(n.shape==="circle")return _t(t,i)<=n.radius+s+En;const r=nh(t,e),a=Math.cos(r),o=Math.sin(r);if(n.shape==="line"){const c={x:t.x+a*n.length,z:t.z+o*n.length};return Xr(t,c,i)<=n.width/2+s+En}if(n.shape==="cone"){const c=_t(t,i);if(c>n.length+s+En)return!1;if(c<En)return!0;const l=n.angle*Math.PI/360;if(Math.abs(zu(Math.atan2(i.z-t.z,i.x-t.x)-r))<=l+En)return!0;for(const d of[-1,1]){const f=r+d*l,u={x:t.x+Math.cos(f)*n.length,z:t.z+Math.sin(f)*n.length};if(Xr(t,u,i)<=s+En)return!0}return!1}throw new Error("unknown area shape "+n.shape)}const fi=(n,t)=>t==null?null:n.entities[t]||n.dead[t]||null,zn=(n,t)=>n.born-t.born;function da(n,t,e){return t==="ally"?n.owner===e:t==="enemy"?n.owner!==e:!0}function ne(n,t){const e=fi(n,t);if(!e)return null;const i=ee(e.defId),s=i.stats||{},r={atk:s.atk??0,armor:s.armor??0,move:s.move??0,range:s.range??ft.defaultRange,maxHp:s.hp??1,ap:s.ap??(e.kind==="commander"?ft.commanderAp:ft.ap),radius:e.radius,keywords:[...i.keywords||[]]},a=e.mods.map(o=>({...o}));if(n.entities[e.id])for(const o of Object.values(n.entities)){const c=ee(o.defId).auras;if(c){for(const l of c)if(!(o.id===e.id&&!l.self)&&da(e,l.filter||"ally",o.owner)&&!(l.radius!=null&&_t(o,e)>l.radius+e.radius+ft.eps))for(const d of l.mods||[])a.push({...d,stamp:o.born})}}a.sort((o,c)=>o.stamp-c.stamp);for(const o of a){const c=o.stat==="hp"?"maxHp":o.stat;c==="keyword"||c==="keywords"?o.remove?r.keywords=r.keywords.filter(l=>l!==o.keyword):o.keyword&&!r.keywords.includes(o.keyword)&&r.keywords.push(o.keyword):o.set!=null?r[c]=o.set:r[c]=(r[c]??0)+(o.amount??0)}for(const o of["atk","armor","move","range","maxHp","ap"])r[o]=Math.max(0,r[o]);return(e.kind==="emplacement"||e.kind==="artifact")&&(r.move=0),e.kind==="artifact"&&(r.atk=0,r.ap=0,r.maxHp=null),r}const Bu=(n,t,e)=>{var i;return!!((i=ne(n,t))!=null&&i.keywords.includes(e))},Hu=(n,t)=>!!(n!=null&&n.statuses.some(e=>e.type===t)),sr=n=>Hu(n,"stun"),Ei=n=>n.kind==="unit"||n.kind==="commander";function Ko(n,t){return Ei(t)?Object.values(n.entities).filter(e=>e.owner!==t.owner&&Ei(e)&&ke(t,e)<=ft.meleeRange+ft.eps&&ne(n,e.id).atk>0).sort(zn):[]}const Rs=(n,t)=>Ko(n,t).length>0;function sh(){return{events:[],pending:[],seq:0,resolutions:0}}function pe(n,t,e){t.events.push(e),n.log.push(e),n.log.length>ft.logMax&&n.log.splice(0,n.log.length-ft.logMax)}function Kn(n,t,e,i={}){n.pending.push({on:t,seq:n.seq++,subjectId:(e==null?void 0:e.id)??null,owner:(e==null?void 0:e.owner)??null,kind:(e==null?void 0:e.kind)??null,x:e==null?void 0:e.x,z:e==null?void 0:e.z,radius:(e==null?void 0:e.radius)||0,targetId:(e==null?void 0:e.id)??null,sourceId:(e==null?void 0:e.id)??null,...i})}function wi(n,t,e,i,s=null){if(!ir(t,e,i))return!1;const r={x:t,z:e};for(const a of n.obstacles)if(Fc(r,i,a,a.radius))return!1;for(const a of Object.values(n.entities))if(a.id!==s&&Fc(r,i,a,a.radius))return!1;return!0}function qr(n,t,e,i,s=null,r=8){if(wi(n,t.x,t.z,e,s))return{x:t.x,z:t.z};const a=i||e*2+.3;for(let o=1;o<=r;o++){const c=6*o;for(let l=0;l<c;l++){const d=l/c*Math.PI*2,f={x:t.x+Math.cos(d)*a*o,z:t.z+Math.sin(d)*a*o};if(wi(n,f.x,f.z,e,s))return f}}return null}function Yr(n,t,e,i,s,r={}){var f;const a=ee(e),o=n.nextId++,c=r.kind||(["emplacement","commander","artifact"].includes(a.kind)?a.kind:"unit"),l={id:"e"+o,owner:i,defId:e,kind:c,x:s.x,z:s.z,radius:((f=a.stats)==null?void 0:f.radius)??ft.defaultRadius,hp:0,maxHp:0,born:o,ap:0,usedAbilities:[],statuses:[],mods:[],cardUid:r.cardUid??null,cardOwner:i,lastHitBy:null};n.entities[l.id]=l;const d=ne(n,l.id);return c==="artifact"?l.hp=l.maxHp=null:l.hp=l.maxHp=d.maxHp,l.ap=c==="unit"&&!d.keywords.includes("rush")?0:d.ap,pe(n,t,{type:"entitySpawned",id:l.id,owner:i,defId:e,kind:c,x:l.x,z:l.z,entity:JSON.parse(JSON.stringify(l))}),Kn(t,"summoned",l),l}function Ms(n,t,e,i,s){const r=n.entities[e];if(!r||r.kind==="artifact"||!(i>0))return 0;let a=0;const o=r.statuses.find(c=>c.type==="shield");return o&&(a=Math.min(o.amount,i),o.amount-=a,i-=a,o.amount<=0&&r.statuses.splice(r.statuses.indexOf(o),1)),r.hp-=i,i>0&&(r.lastHitBy=s??null),pe(n,t,{type:"damageDealt",targetId:e,amount:i,absorbed:a,sourceId:s??null}),i>0&&Kn(t,"damaged",r,{sourceId:s??null}),i}function Jo(n,t,e,i){const s=n.players[e];for(let r=0;r<i;r++){if(!s.library.length){s.fatigue++,pe(n,t,{type:"fatigue",player:e,amount:s.fatigue}),Ms(n,t,s.commanderId,s.fatigue,null);continue}const a=s.library.shift(),o=s.hand.length>=ft.handMax;(o?s.discard:s.hand).push(a),pe(n,t,{type:"cardDrawn",player:e,uid:a.uid,defId:a.defId,burned:o})}}function js(n,t,e,i){const s=n.players[e];s.mana=i,pe(n,t,{type:"manaChanged",player:e,mana:i,income:s.income})}const rh=n=>n.kind==="unit"||n.kind==="commander";function ah(n,t){for(const e of n.wells){const i=new Set;for(const r of Object.values(n.entities))rh(r)&&_t(r,e)<=e.radius+ft.eps&&i.add(r.owner);const s=i.size===1?[...i][0]:null;s!==e.owner&&(e.owner=s,pe(n,t,{type:"wellCaptured",wellId:e.id,owner:s}))}}function Gu(n,t,e){const i=Object.values(n.entities);for(const s of i.filter(r=>r.kind==="artifact"&&r.owner!==e).sort((r,a)=>r.born-a.born)){const r=ee(s.defId).captureRadius??ft.captureRadius,a=o=>i.some(c=>c.owner===o&&rh(c)&&_t(c,s)<=r+c.radius+ft.eps);a(e)&&!a(s.owner)&&(s.owner=e,pe(n,t,{type:"artifactCaptured",id:s.id,owner:e}))}}const ti=ft.eps,zc=new WeakMap;function Vu(n){let t="";for(const e in n.entities){const i=n.entities[e];t+=`${e}:${i.x},${i.z},${i.owner},${i.mods.length}${i.mods.some(s=>s.keyword)?"k":""};`}return t}function Qo(n){const t=Vu(n);let e=zc.get(n);return(!e||e.sig!==t)&&(e={sig:t,blockers:null,kw:new Map,graphs:new Map,trees:new Map},zc.set(n,e)),e}const ha=(n,t,e)=>(t.kw.has(e.id)||t.kw.set(e.id,ne(n,e.id).keywords),t.kw.get(e.id));function Wu(n){const t=Qo(n);return t.blockers||(t.blockers=[...n.obstacles,...Object.values(n.entities).filter(e=>ha(n,t,e).includes("blocker"))]),t.blockers}function Ai(n,t,e){for(const i of Wu(n))if(!(t.id&&i.id===t.id||e.id&&i.id===e.id)&&Xr(t,e,i)<i.radius-ti)return!1;return!0}function $u(n,t,e){const i=n.obstacles.map(s=>({id:s.id,x:s.x,z:s.z,R:s.radius+e.radius}));for(const s of Object.values(n.entities))s.id!==e.id&&(s.owner!==e.owner||s.kind==="artifact"||ha(n,t,s).includes("blocker"))&&i.push({id:s.id,x:s.x,z:s.z,R:s.radius+e.radius});return i}const jr=(n,t,e)=>{for(const i of e)if(Xr(n,t,i)<i.R-ti)return!1;return!0},Vr=Math.PI*2,Nn=n=>(n%Vr+Vr)%Vr,To=n=>Math.max(-1,Math.min(1,n)),Ws=(n,t)=>({x:n.x+Math.cos(t)*n.R,z:n.z+Math.sin(t)*n.R});function Xu(n,t,e){const i=[];for(const s of t){if(s===n)continue;const r=_t(n,s);if(!(r>=n.R+s.R||r<=n.R-s.R)){if(r<=s.R-n.R)return[[0,Math.PI]];i.push([Math.atan2(s.z-n.z,s.x-n.x),Math.acos(To((n.R*n.R+r*r-s.R*s.R)/(2*n.R*r)))])}}for(const[s,r,a]of[[1,0,bn.halfX-e],[-1,0,bn.halfX-e],[0,1,bn.halfZ-e],[0,-1,bn.halfZ-e]]){const o=(a-(s*n.x+r*n.z))/n.R;o<1&&i.push([Math.atan2(r,s),o<=-1?Math.PI:Math.acos(o)])}return i}function Ss(n,t,e){for(const[i,s]of n){if(s>=Math.PI-1e-12)return!1;const r=Nn(i-s-t);if(r<e-1e-9||r+2*s>Vr+1e-9)return!1}return!0}function oh(n,t){const e=_t(n,t),i=Math.atan2(n.z-t.z,n.x-t.x);if(e<t.R-ti)return[];if(e<=t.R+1e-9)return[i];const s=Math.acos(t.R/e);return[i-s,i+s]}function qu(n,t){const e=_t(n,t),i=Math.atan2(t.z-n.z,t.x-n.x),s=[];if(e>Math.abs(n.R-t.R)){const r=Math.acos(To((n.R-t.R)/e));s.push([i+r,i+r],[i-r,i-r])}if(e>n.R+t.R){const r=Math.acos(To((n.R+t.R)/e));s.push([i+r,i+r+Math.PI],[i-r,i-r+Math.PI])}return s}function ch(n,t,e){const i=$u(n,t,e),s=i.filter(u=>_t(e,u)>=u.R-ti),r=`${e.owner}|${e.radius}|${e.kind==="unit"||e.kind==="commander"?"":e.id}|${i.length-s.length?s.map(u=>u.id).join(","):""}`;let a=t.graphs.get(r);if(a)return a;const o=s.map(u=>Xu(u,s,e.radius)),c=u=>ir(u.x,u.z,e.radius)&&!s.some(h=>_t(u,h)<h.R-ti),l=[],d=[],f=(u,h)=>{const g={...Ws(s[u],h),k:u,a:Nn(h)};return l.push(g),d.push([]),l.length-1};for(let u=0;u<s.length;u++)for(let h=u+1;h<s.length;h++)for(const[g,_]of qu(s[u],s[h])){const m=Ws(s[u],g),p=Ws(s[h],_);if(!c(m)||!c(p)||!jr(m,p,s))continue;const v=f(u,g),x=f(h,_),y=_t(m,p);d[v].push([x,y]),d[x].push([v,y])}return a={key:r,circles:s,blocked:o,okPoint:c,nodes:l,adj:d},t.graphs.set(r,a),a}function Yu(n,t){const e=n.circles.map(()=>[]);t.forEach((i,s)=>e[i.k].push(s));for(const i of e)i.sort((s,r)=>t[s].a-t[r].a||s-r);return e}function ju(n,t,e,i){const s=`${i.key}@${e.x},${e.z}`;let r=t.trees.get(s);if(r)return r;const a=i.nodes.slice(),o=[],c=[];for(let p=0;p<i.circles.length;p++)for(const v of oh(e,i.circles[p])){const x={...Ws(i.circles[p],v),k:p,a:Nn(v)};!i.okPoint(x)||!jr(e,x,i.circles)||(a.push(x),c.push([a.length-1,_t(e,x)]))}const l=Yu(i,a),d=[];for(const p of l)p.forEach((v,x)=>{d[v]=x});const f=a.length,u=new Array(f).fill(-1);for(let p=0;p<f;p++)o.push(1/0);const h=[],g=(p,v)=>{h.push([v,p]);for(let x=h.length-1;x>0;){const y=x-1>>1;if(h[y][0]<=h[x][0])break;[h[y],h[x]]=[h[x],h[y]],x=y}},_=()=>{const p=h[0],v=h.pop();if(h.length){h[0]=v;for(let x=0;;){const y=2*x+1,A=y+1;let E=x;if(y<h.length&&h[y][0]<h[E][0]&&(E=y),A<h.length&&h[A][0]<h[E][0]&&(E=A),E===x)break;[h[E],h[x]]=[h[x],h[E]],x=E}}return p},m=(p,v,x)=>{o[p]+x<o[v]-1e-12&&(o[v]=o[p]+x,u[v]=p,g(v,o[v]))};for(const[p,v]of c)v<o[p]&&(o[p]=v,g(p,v));for(;h.length;){const[p,v]=_();if(p>o[v])continue;for(const[N,V]of i.adj[v]||[])m(v,N,V);const x=a[v],y=l[x.k],A=i.circles[x.k],E=i.blocked[x.k];if(y.length<2)continue;const S=y[(d[v]+1)%y.length],P=y[(d[v]-1+y.length)%y.length],M=Nn(a[S].a-x.a),T=Nn(x.a-a[P].a);Ss(E,x.a,M)&&m(v,S,A.R*M),Ss(E,a[P].a,T)&&m(v,P,A.R*T)}return r={nodes:a,d:o,prev:u,rims:l},t.trees.set(s,r),r}function Bc(n,t,e){const i=Math.ceil(Math.abs(e)/.2);if(!i)return[];const s=e/i,r=n.R/Math.cos(s/2),a=[];for(let o=0;o<i;o++){const c=t+s*(o+.5);a.push({x:n.x+Math.cos(c)*r,z:n.z+Math.sin(c)*r})}return a}const Zu=(n,t,e,i)=>{const s=Nn(e.a-t.a),r=Nn(t.a-e.a);return s<=r&&Ss(i,t.a,s)?s:Ss(i,e.a,r)?-r:s};function ua(n,t,e){const i=n.entities[t];if(!i||!e||!Number.isFinite(e.x)||!Number.isFinite(e.z)||!ir(e.x,e.z,i.radius))return null;const s={x:i.x,z:i.z},r={x:e.x,z:e.z},a=Qo(n);if(ha(n,a,i).includes("flying"))return{path:[s,r],length:_t(s,r)};const o=ch(n,a,i);if(o.circles.some(h=>_t(r,h)<h.R-ti))return null;if(jr(s,r,o.circles))return{path:[s,r],length:_t(s,r)};const c=ju(n,a,i,o);let l=null,d=1/0;for(let h=0;h<o.circles.length;h++){const g=o.circles[h],_=c.rims[h],m=o.blocked[h];if(_.length)for(const p of oh(r,g)){const v=Nn(p),x=Ws(g,v);if(!o.okPoint(x)||!jr(x,r,o.circles))continue;const y=_t(x,r);let A=0;for(;A<_.length&&c.nodes[_[A]].a<v;)A++;const E=_[A%_.length],S=_[(A-1+_.length)%_.length];for(const[P,M]of[[E,-Nn(c.nodes[E].a-v)],[S,Nn(v-c.nodes[S].a)]]){if(c.d[P]===1/0)continue;const T=M<0?Ss(m,v,-M):Ss(m,c.nodes[P].a,M),N=c.d[P]+g.R*Math.abs(M)+y;T&&N<d-1e-12&&(d=N,l={v:P,q:x,da:M,k:g})}}}if(!l)return null;const f=[];for(let h=l.v;h>=0;h=c.prev[h])f.push(h);f.reverse();const u=[s];return f.forEach((h,g)=>{const _=c.nodes[h];if(g>0){const m=c.nodes[f[g-1]];m.k===_.k&&u.push(...Bc(o.circles[_.k],m.a,Zu(o.circles[_.k],m,_,o.blocked[_.k])))}u.push({x:_.x,z:_.z})}),u.push(...Bc(l.k,c.nodes[l.v].a,l.da),{x:l.q.x,z:l.q.z},r),{path:u,length:d}}function Ku(n,t){for(let e=1;e<n.length;e++){const i=_t(n[e-1],n[e]);if(t<=i||e===n.length-1){const s=i>0?Math.min(1,t/i):0;return{x:n[e-1].x+(n[e].x-n[e-1].x)*s,z:n[e-1].z+(n[e].z-n[e-1].z)*s}}t-=i}return{...n[0]}}function Ju(n,t,e){const i=n.entities[t],s=i.radius,r={x:Math.max(-bn.halfX+s,Math.min(bn.halfX-s,e.x)),z:Math.max(-bn.halfZ+s,Math.min(bn.halfZ-s,e.z))},a=Qo(n);if(ha(n,a,i).includes("flying"))return r;const o=ch(n,a,i).circles;for(let c=0;c<3;c++)for(const l of o){const d=_t(r,l);if(d>=l.R-ti)continue;const f=d>ti?(r.x-l.x)/d:(i.x-l.x)/(_t(i,l)||1),u=d>ti?(r.z-l.z)/d:(i.z-l.z)/(_t(i,l)||1);r.x=l.x+f*(l.R+.02),r.z=l.z+u*(l.R+.02)}return r}const hr=n=>n?[n]:[],bo=(n,t)=>!!(t!=null&&t.id)&&n.entities[t.id]===t&&(t.kind==="artifact"?!t.destroyed:t.hp>0),lh=(n,t)=>t?n.kind===t:n.kind!=="artifact";function fa(n,t,e,i){var s,r,a;if(e==null)return[];if(e==="self"||e==="source")return hr(fi(n,i.selfId));if(e==="eventTarget")return hr(fi(n,(s=i.event)==null?void 0:s.targetId));if(e==="eventSource")return hr(fi(n,(r=i.event)==null?void 0:r.sourceId));if(typeof e!="object")throw new Error("bad selector "+JSON.stringify(e));if("chosen"in e){const o=(a=i.targets)==null?void 0:a[e.chosen];return o?o.id!=null?hr(fi(n,o.id)):[{x:o.x,z:o.z}]:[]}if(e.all)return Object.values(n.entities).filter(o=>da(o,e.all,i.controller)&&lh(o,e.kind)).filter(o=>!(e.excludeSelf&&o.id===i.selfId)).sort(zn);if(e.area){const o=e.area,c=fa(n,t,e.at??"self",i)[0];if(!c)return[];const l=fi(n,i.originId??i.selfId)||c,d=o.shape==="circle"?c:l,f=o.shape==="circle"?0:nh(d,c),u={type:"areaEffect",shape:o.shape,x:d.x,z:d.z,dir:f,tint:o.tint??null,owner:i.controller};o.shape==="circle"?u.radius=o.radius:o.shape==="cone"?Object.assign(u,{angle:o.angle,length:o.length}):Object.assign(u,{length:o.length,width:o.width});const h=JSON.stringify(u);return i.areaKeys.has(h)||(i.areaKeys.add(h),pe(n,t,u)),Ao(n,o,d,c,{filter:e.filter||"all",controller:i.controller,exclude:e.excludeSelf||o.shape!=="circle"?[i.selfId,l.id]:[],kind:e.kind})}throw new Error("bad selector "+JSON.stringify(e))}function Ao(n,t,e,i,{filter:s="all",controller:r=null,exclude:a=[],kind:o}={}){return Object.values(n.entities).filter(c=>lh(c,o)&&(r==null||da(c,s,r))).filter(c=>!a.includes(c.id)&&ih(t,e,i,c,c.radius)).filter(c=>t.shape==="circle"||Ai(n,e,c)).sort(zn)}const si=(n,t,e,i)=>fa(n,t,e,i).filter(s=>bo(n,s)),Ua=(n,t,e,i)=>fa(n,t,e,i).map(s=>({x:s.x,z:s.z}));function Qu(n,t,e,i,s,r,a,o){if(!Ei(e)||!(s>0))return;let c=e.x-i.x,l=e.z-i.z;const d=Math.hypot(c,l);if(d<ft.eps)return;c/=d,l/=d,r&&(c=-c,l=-l,s=Math.min(s,Math.max(0,d-e.radius-a)));const f={x:e.x,z:e.z},u=v=>({x:f.x+c*v,z:f.z+l*v}),h=v=>{const x=u(v);return wi(n,x.x,x.z,e.radius,e.id)};let g=0,_=null;const m=Math.ceil(s/.1);for(let v=1;v<=m;v++){const x=s*v/m;if(!h(x)){_=x;break}g=x}if(_!=null)for(let v=0;v<12;v++){const x=(g+_)/2;h(x)?g=x:_=x}if(g>1e-4){const v=u(g);e.x=v.x,e.z=v.z,pe(n,t,{type:"entityMoved",id:e.id,from:f,to:{...v},path:[f,{...v}],forced:!0})}const p=Math.floor(s-g+.001);p>=1&&Ms(n,t,e.id,p,o??null)}function dh(n,t,e,i,s){var u;const r=((u=ee(t.unit).stats)==null?void 0:u.radius)??ft.defaultRadius,a=t.count??1;let o=s===0?1:-1,c=0;i&&_t(e,i)>ft.eps&&(o=(i.x-e.x)/_t(e,i),c=(i.z-e.z)/_t(e,i));const l=-c,d=o,f=t.spacing??2*r;return Array.from({length:a},(h,g)=>{const _=(g-(a-1)/2)*f,m={x:e.x+l*_+0,z:e.z+d*_+0};return{x:m.x,z:m.z,radius:r,valid:ir(m.x,m.z,r)&&wi(n,m.x,m.z,r)}})}function tf(n,t,e,i){const s=i.amount??0,r=i.turns??1,a=e.statuses.find(o=>o.type===i.type);a?(a.amount=i.type==="shield"?a.amount+s:Math.max(a.amount,s),a.turns=Math.max(a.turns,r),a.since=n.turn):e.statuses.push({type:i.type,amount:s,turns:r,since:n.turn}),i.type==="stun"&&(e.ap=0),pe(n,t,{type:"statusApplied",id:e.id,status:i.type,amount:s,turns:r})}const hh={damage(n,t,e,i){for(const s of si(n,t,e.to,i))bo(n,s)&&Ms(n,t,s.id,e.amount,i.selfId)},heal(n,t,e,i){for(const s of si(n,t,e.to,i)){if(s.kind==="artifact")continue;const r=ne(n,s.id).maxHp,a=Math.max(0,Math.min(e.amount,r-s.hp));s.hp+=a,pe(n,t,{type:"healed",id:s.id,amount:a})}},summon(n,t,e,i){var a;const s=Ua(n,t,e.at??"self",i)[0];if(!s)return;if(e.formation==="line"){const o=e.toward!=null?Ua(n,t,e.toward,i)[0]:null;for(const c of dh(n,e,s,o,i.controller))wi(n,c.x,c.z,c.radius)&&Yr(n,t,e.unit,i.controller,c);return}const r=((a=ee(e.unit).stats)==null?void 0:a.radius)??ft.defaultRadius;for(let o=0;o<(e.count??1);o++){const c=qr(n,s,r,e.spread,null,ft.summonRings);c&&Yr(n,t,e.unit,i.controller,c)}},buff(n,t,e,i){const s=n.nextId++;for(const r of si(n,t,e.to,i)){const a={stat:e.stat,amount:e.amount??0,duration:e.duration||"permanent",sourceId:i.selfId??null,stamp:s};e.set!=null&&(a.set=e.set),e.keyword&&(a.keyword=e.keyword),r.mods.push(a),pe(n,t,{type:"modApplied",id:r.id,stat:a.stat,amount:a.amount,keyword:e.keyword??null,duration:a.duration})}},status(n,t,e,i){for(const s of si(n,t,e.to,i))tf(n,t,s,e)},push(n,t,e,i,s=!1){const r=fa(n,t,e.from??"source",i)[0];if(!r)return;const a={x:r.x,z:r.z};for(const o of si(n,t,e.to,i))bo(n,o)&&o.id!==r.id&&Qu(n,t,o,a,e.distance,s,r.radius||0,i.selfId)},pull(n,t,e,i){hh.push(n,t,e,i,!0)},teleport(n,t,e,i){const s=si(n,t,e.to,i)[0],r=Ua(n,t,e.at,i)[0];if(!s||!r||!Ei(s))return;const a=qr(n,r,s.radius,null,s.id);if(!a)return;const o={x:s.x,z:s.z};s.x=a.x,s.z=a.z,pe(n,t,{type:"entityMoved",id:s.id,from:o,to:{...a},forced:!0,teleport:!0})},draw(n,t,e,i){Jo(n,t,e.player==="enemy"?1-i.controller:i.controller,e.n??1)},mana(n,t,e,i){js(n,t,i.controller,n.players[i.controller].mana+(e.n??1))},destroy(n,t,e,i){for(const s of si(n,t,e.to,i))s.kind==="artifact"?s.destroyed=!0:s.hp=0,s.lastHitBy=i.selfId??null},ap(n,t,e,i){for(const s of si(n,t,e.to,i)){if(s.kind==="artifact")continue;const r=ne(n,s.id).ap+ft.apOverflow,a=Math.max(0,Math.min(r,s.ap+(e.amount??1)));a!==s.ap&&(s.ap=a,pe(n,t,{type:"apChanged",targetId:s.id,ap:a,amount:e.amount??1}))}}};function Na(n,t,e,i){for(const s of e||[]){if(n.winner!==null)return;const r=hh[s.op??s.type];if(!r)throw new Error("unknown effect op "+(s.op??s.type));r(n,t,s,i)}}function Ro(n,t,e){e.sid="s"+n.nextId++,n.stack.push(e);const{sid:i,kind:s,controller:r,sourceId:a,defId:o,index:c=null,cardUid:l=null}=e;pe(n,t,{type:"stackPushed",item:{sid:i,kind:s,controller:r,sourceId:a,defId:o,index:c,cardUid:l}})}function ef(n,t,e){if(e.on==="turnStart"||e.on==="turnEnd"){const s=t.who||"self";return s==="enemy"?n.owner!==e.player:s==="any"?!0:n.owner===e.player}const i=t.who||"self";return!(i==="self"&&e.subjectId!==n.id||i==="ally"&&(e.owner!==n.owner||e.subjectId===n.id)||i==="enemy"&&e.owner===n.owner||t.kind&&e.kind!==t.kind||t.within!=null&&e.x!=null&&_t(n,e)-e.radius>t.within+ft.eps)}function Hc(n,t){const e=t.pending.splice(0),i=[];for(const s of e){const r=Object.values(n.entities);if(s.on==="died")for(const a of s.batch??[s.subjectId])n.dead[a]&&r.push(n.dead[a]);for(const a of r)(ee(a.defId).triggers||[]).forEach((o,c)=>{o.on===s.on&&ef(a,o,s)&&i.push({T:a,i:c,ev:s})})}i.sort((s,r)=>s.T.born-r.T.born||s.ev.seq-r.ev.seq||s.i-r.i);for(let s=i.length-1;s>=0;s--){const{T:r,i:a,ev:o}=i[s];Ro(n,t,{kind:"trigger",controller:r.owner,sourceId:r.id,defId:r.defId,index:a,targets:[],event:{on:o.on,targetId:o.targetId,sourceId:o.sourceId}})}}function nf(n){for(const t of Object.values(n.entities)){if(t.kind==="artifact")continue;const e=ne(n,t.id).maxHp;e!==t.maxHp&&(t.hp+=e-t.maxHp,t.maxHp=e),t.hp>t.maxHp&&(t.hp=t.maxHp)}}const sf=n=>n.kind==="artifact"?!!n.destroyed:n.hp<=0;function Gc(n,t){for(;;){nf(n);const e=Object.values(n.entities).filter(sf).sort(zn);if(!e.length)break;const i=e.map(s=>s.id);for(const s of e)delete n.entities[s.id],n.dead[s.id]=s,s.cardUid&&n.players[s.cardOwner??s.owner].discard.push({uid:s.cardUid,defId:s.defId}),n.players[s.owner].lostThisTurn++,pe(n,t,{type:"entityDied",id:s.id,owner:s.owner,defId:s.defId,kind:s.kind,x:s.x,z:s.z}),Kn(t,"died",s,{sourceId:s.lastHitBy,batch:i})}if(ah(n,t),n.winner===null){const e=[0,1].filter(i=>!n.entities[n.players[i].commanderId]);e.length&&(n.winner=e.length===2?n.active:1-e[0],n.phase="over",n.stack.length=0,t.pending.length=0,pe(n,t,{type:"gameOver",winner:n.winner}))}}function rf(n,t,e){var s;const i={controller:e.controller,selfId:e.sourceId,originId:e.originId??e.sourceId,targets:e.targets||[],event:e.event||null,areaKeys:new Set};if(e.kind==="cast"){const r=ee(e.defId);if(r.kind!=="spell"){const a=e.targets[0],o=((s=r.stats)==null?void 0:s.radius)??ft.defaultRadius,c=qr(n,a,o,null,null,ft.summonRings);c?Yr(n,t,e.defId,e.controller,{x:c.x,z:c.z},{cardUid:e.cardUid}):n.players[e.controller].discard.push({uid:e.cardUid,defId:e.defId})}else Na(n,t,r.effects,i)}else if(e.kind==="ability"){const r=fi(n,e.sourceId);r&&n.entities[r.id]&&Na(n,t,ee(e.defId).abilities[e.index].effects,i)}else e.kind==="trigger"&&Na(n,t,ee(e.defId).triggers[e.index].effects,i)}function pi(n,t){for(Gc(n,t),n.winner===null&&Hc(n,t);n.stack.length&&n.winner===null;){if(t.resolutions>=ft.stackCap){n.stack.length=0,t.pending.length=0,pe(n,t,{type:"stackCapped",cap:ft.stackCap});break}const e=n.stack.pop();t.resolutions++,rf(n,t,e),pe(n,t,{type:"stackResolved",sid:e.sid,kind:e.kind,sourceId:e.sourceId,defId:e.defId,index:e.index??null}),Gc(n,t),n.winner===null&&Hc(n,t)}n.winner!==null&&(n.stack.length=0)}const Zs=(n,t,e)=>{n.phase=e,pe(n,t,{type:"phaseChanged",phase:e,player:n.active,turn:n.turn})},uh=n=>Math.min(ft.baseIncome+Math.floor(n/ft.incomeEvery),ft.incomeCap);function fh(n,t,e){n.active=e,n.turn++,pe(n,t,{type:"turnStarted",turn:n.turn,player:e}),Zs(n,t,"draw");for(const c of n.players)c.lostThisTurn=0;for(const c of Object.values(n.entities))c.usedAbilities=[];Gu(n,t,e),ah(n,t);const i=n.players[e],s=c=>n.wells.filter(l=>l.owner===e&&(l.type??"mana")===c).length,r=s("archive");i.income=uh(i.turnsTaken++)+ft.perWell*s("mana"),js(n,t,e,i.income);const a=Object.values(n.entities).filter(c=>c.owner===e).sort(zn);for(const c of a)c.ap=sr(c)?0:ne(n,c.id).ap;for(const c of a){const l=c.statuses.find(d=>d.type==="burn");l&&n.entities[c.id]&&Ms(n,t,c.id,l.amount,null)}if(Kn(t,"turnStart",null,{player:e}),pi(n,t),n.winner!==null)return;const o=(n.turn===1?0:ft.drawPerTurn)+ft.archiveDraw*r;Jo(n,t,e,o),pi(n,t),n.winner===null&&Zs(n,t,"main1")}function ph(n,t){const e=n.active;if(Zs(n,t,"end"),Kn(t,"turnEnd",null,{player:e}),pi(n,t),n.winner===null){for(const i of Object.values(n.entities))if(i.mods=i.mods.filter(s=>s.duration!=="turn"),i.owner===e){for(const s of i.statuses)s.since!==n.turn&&s.turns--;i.statuses=i.statuses.filter(s=>s.turns>0)}pi(n,t),n.winner===null&&(js(n,t,e,0),fh(n,t,1-e))}}function af(n,t){n.phase==="main1"?Zs(n,t,"combat"):n.phase==="combat"?Zs(n,t,"main2"):ph(n,t)}function mh(n={}){n.registry&&jo(n.registry);const t=Zo(),e=n.decks||["ashen","brass"],i={schema:Jd,seed:n.seed??1,turn:0,active:0,phase:"setup",winner:null,rngState:ku(n.seed??1),nextId:1,controllers:n.controllers||["human","ai"],log:[],stack:[],players:[],entities:{},dead:{},wells:th.map(r=>({...r,owner:null})),obstacles:eh.map(r=>({...r}))},s=sh();e.forEach(r=>{const a=t.DECKS[r];if(!a)throw new Error("chalkfield: unknown deck "+r);const o=Fu(i,a.cards.map(c=>({uid:"c"+i.nextId++,defId:c})));i.players.push({deckId:r,mana:0,income:0,hand:[],library:o,discard:[],commanderId:null,turnsTaken:0,fatigue:0,lostThisTurn:0})}),e.forEach((r,a)=>{const o=Yr(i,s,t.DECKS[r].commander,a,Qd[a],{kind:"commander"});i.players[a].commanderId=o.id}),s.pending.length=0;for(const r of[0,1])Jo(i,s,r,ft.openingHand);return fh(i,s,0),i}const gh=["main1","main2"],_h=["main1","combat","main2"],gt=(n,t)=>({code:n,text:t}),Ks=n=>n&&typeof n=="object"&&Number.isFinite(n.x)&&Number.isFinite(n.z),An=(n,t)=>typeof t=="string"&&Object.hasOwn(n.entities,t)?n.entities[t]:null,xh=(n,t)=>Number.isInteger(t)&&t>=0&&t<((n==null?void 0:n.length)??0),tc=(n,t)=>Number.isFinite(n)&&n<=t+ft.eps,Co=(n,t)=>`${n} ${t}${n===1?"":"s"}`,vh=n=>n.kind==="unit"||n.kind==="emplacement"||n.kind==="artifact",ec=n=>n.deploy??ft.deploy[n.kind]??"radius",of=n=>n===0?-1:1;function pa(n,t){var i;const e=n.entities[(i=n.players[t])==null?void 0:i.commanderId];return e?{x:e.x,back:of(t)}:null}const yh=(n,t)=>!!n&&(t.x-n.x)*n.back>=-ft.eps,cf="Deploy at or behind your commander's line";function lf(n,t){if(typeof t!="string")return null;for(const e of[n.active,1-n.active]){const i=n.players[e].hand.find(s=>s.uid===t);if(i)return{card:i,player:e}}return null}function Cs(n,t){var r;if(typeof t=="string"){const a=lf(n,t);if(!a)return null;const o=ee(a.card.defId),c=n.entities[n.players[a.player].commanderId],l=vh(o)?ec(o):null,d=l?[{type:"point",placement:!0,deploy:l,range:l==="radius"?ft.deployRange:null,radius:((r=o.stats)==null?void 0:r.radius)??ft.defaultRadius}]:o.targets||[],f=u=>c?(u==null?void 0:u.origin)!=="conduit"||u.placement?[c]:[c,...Object.values(n.entities).filter(h=>h.owner===a.player&&h.id!==c.id&&ne(n,h.id).keywords.includes("conduit")).sort(zn)]:[];return{controller:a.player,origin:c,origins:f,specs:d,def:o,card:a.card,effects:o.effects}}const e=t&&An(n,t.unitId),i=e&&ee(e.defId).abilities;if(!e||!xh(i,t.index))return null;const s=i[t.index];return{controller:e.owner,origin:e,origins:()=>[e],specs:s.targets||[],ability:s,entity:e,effects:s.effects}}function Ps(n,t){var e;return((e=Cs(n,t))==null?void 0:e.specs)??[]}function Vc(n,t,e,i,s){const r=e.cond==null?[]:[].concat(e.cond);for(const a of r)if(a==="damaged"){if(!s||s.kind==="artifact"||s.hp>=ne(n,s.id).maxHp)return gt("cond","Pick a damaged unit")}else if(a==="engaged"){if(!s||!Rs(n,s))return gt("cond","Pick an engaged unit")}else if(a&&a.nearAllyKind){const o=s||{x:i.x,z:i.z,radius:0};if(!Object.values(n.entities).some(l=>l.owner===t.controller&&l.kind===a.nearAllyKind&&l.id!==o.id&&tc(ke(l,o),a.within??0)))return gt("cond",`Must be within ${a.within??0} spans of your ${a.nearAllyKind}`)}return null}function Po(n,t,e,i,s){const r=e.type==="unit",a=e.los??r,o={inRange:!1,ok:[]};for(const c of t.origins(e)){const l=r?ke(c,s):_t(c,i)-c.radius;e.range!=null&&!tc(l,e.range)||(o.inRange=!0,!(a&&c.id!==(s==null?void 0:s.id)&&!Ai(n,c,r?s:i))&&o.ok.push({o:c,d:l}))}return o.ok.sort((c,l)=>c.d-l.d||c.o.born-l.o.born),o}function ma(n,t,e,i){const s=Cs(n,t);if(!s)return gt("source","Nothing to target with");const r=s.specs[e];if(!r)return gt("spec","No target needed here");if(!i||typeof i!="object")return gt("target","Pick a target");if(r.type==="unit"){if("x"in i||"z"in i)return gt("target","Pick a unit");const a=An(n,i.id);if(!a)return gt("target","Pick a unit");if(a.kind==="artifact"&&r.kind!=="artifact")return gt("kind","Artifacts cannot be targeted");if(!da(a,r.filter||"any",s.controller))return gt("filter",r.filter==="enemy"?"Pick an enemy":"Pick an ally");if(r.kind&&a.kind!==r.kind)return gt("kind",`Pick a${/^[aeiou]/.test(r.kind)?"n":""} ${r.kind}`);const o=Vc(n,s,r,i,a);if(o)return o;const c=Po(n,s,r,i,a);return c.inRange?c.ok.length?null:gt("los","No line of sight"):gt("range","Out of range")}if(r.type==="point"){if("id"in i||!Ks(i)||!ir(i.x,i.z))return gt("target","Pick a point on the field");if(r.facing)return null;const a=Vc(n,s,r,i,null);if(a)return a;const o=Po(n,s,r,i,null);return o.inRange?o.ok.length?r.deploy==="line"&&!yh(pa(n,s.controller),i)?gt("line",cf):r.placement&&!wi(n,i.x,i.z,r.radius)?gt("blocked","That spot is occupied"):null:gt("los","No line of sight"):gt("range",r.placement?`Must be within ${r.range} spans of your commander`:"Out of range")}return gt("spec","Unknown target type")}const ga=(n,t,e,i)=>!ma(n,t,e,i);function Wc(n,t,e){const i=Ps(n,t);if(!Array.isArray(e)||e.length!==i.length)return gt("targets",`Expected ${Co(i.length,"target")}`);for(let s=0;s<i.length;s++){const r=ma(n,t,s,e[s]);if(r)return r}return null}function Mh(n,t,e=[]){var a;const i=Cs(n,t);if(!i)return null;const s=i.specs[0],r=e[0];if(s&&r&&!s.facing){const o=s.type==="unit"?An(n,r.id):null,c=Po(n,i,s,r,o).ok[0];if(c)return c.o.id}return((a=i.origin)==null?void 0:a.id)??null}function Sh(n,t,e){const i=n.players[t],s=n.entities[i.commanderId];for(const r of e||[])if(r.type==="commanderNotEngaged"){if(!s||Rs(n,s))return gt("engaged","Your commander is engaged")}else if(r.type==="allyDiedThisTurn"){if(!i.lostThisTurn)return gt("allyDied","Needs an ally to have died this turn")}else if(r.type==="controls"){if(Object.values(n.entities).filter(o=>o.owner===t&&(r.kind?o.kind===r.kind:o.kind==="unit")&&(!r.defId||o.defId===r.defId)).length<(r.min??1))return gt("controls",`Needs ${Co(r.min??1,r.kind||"unit")} on the field`)}else if(r.type==="wellsHeld"){if(n.wells.filter(a=>a.owner===t).length<(r.min??1))return gt("wells",`Needs ${Co(r.min??1,"well")} held`)}else if(r.type==="phase"&&n.phase!==r.phase)return gt("phase",`Only in ${r.phase}`);return null}function nc(n,t){if(n.winner!==null)return gt("over","The game is over");const e=n.players[n.active],i=typeof t=="string"?e.hand.find(a=>a.uid===t):null;if(!i)return gt("hand","That card is not in your hand");if(!gh.includes(n.phase))return gt("phase","Cards are cast in a main phase");const s=ee(i.defId);if(s.cost>e.mana)return gt("mana",`Needs ${s.cost} mana`);const r=n.entities[e.commanderId];return s.apCost&&(!r||r.ap<s.apCost)?gt("ap",`Your commander needs ${s.apCost} AP`):Sh(n,n.active,s.requires)}const ic=(n,t)=>!nc(n,t),Eh=(n,t)=>n.kind==="artifact"?0:t.ap??ft.abilityAp;function sc(n,t,e){if(n.winner!==null)return gt("over","The game is over");if(!_h.includes(n.phase))return gt("phase","Wrong phase");const i=An(n,t);if(!i||i.owner!==n.active)return gt("owner","Not your unit");const s=ee(i.defId).abilities;if(!xh(s,e))return gt("ability","No such ability");const r=s[e];if(r.oncePerTurn&&i.usedAbilities.includes(e))return gt("used","Already used this turn");if((r.cost??0)>n.players[n.active].mana)return gt("mana",`Needs ${r.cost} mana`);const a=Eh(i,r);return i.ap<a?gt("ap",sr(i)?"Stunned":`Needs ${a} AP`):Sh(n,n.active,r.requires)}const rc=(n,t,e)=>!sc(n,t,e),ac=(n,t)=>ft.moveAp+(Rs(n,t)?ft.engagedMoveAp:0);function oc(n,t){if(n.winner!==null)return gt("over","The game is over");if(n.phase!=="combat")return gt("phase","Units move in combat");const e=An(n,t);if(!e||e.owner!==n.active)return gt("owner","Not your unit");if(!Ei(e)||ne(n,t).move<=0)return gt("immobile","This cannot move");const i=ac(n,e);return e.ap<i?gt("ap",sr(e)?"Stunned":i>ft.moveAp?`Engaged: moving needs ${i} AP`:"No AP left"):null}function wh(n,t){const e=An(n,t),i=e?ne(n,t):null;return{canMove:!oc(n,t),maxDist:i?i.move:0,apCost:e?ac(n,e):0}}function Zr(n,t,e){const i=An(n,t);if(!i||!Ks(e)||!Ei(i)||_t(i,e)<.001||!wi(n,e.x,e.z,i.radius,i.id))return!1;const s=ua(n,t,e);return!!s&&s.length<=ne(n,t).move+ft.eps}function cc(n,t,e){const i=An(n,t);if(!i||!Ks(e)||!Ei(i))return null;const s=ne(n,t).move;if(s<=0)return null;if(Zr(n,t,e))return{x:e.x,z:e.z};const r=d=>_t(i,d)>=.001&&wi(n,d.x,d.z,i.radius,i.id),a=ua(n,t,Ju(n,t,e));if(a){for(let d=Math.min(s,a.length);d>.01;d-=.1){const f=Ku(a.path,d);if(r(f))return f}return null}const o=_t(i,e);if(o<.001)return null;const c=(e.x-i.x)/o,l=(e.z-i.z)/o;for(let d=Math.min(o,s);d>.01;d-=.25){const f={x:i.x+c*d,z:i.z+l*d};if(Zr(n,t,f))return f}return null}function Th(n,t){if(n.winner!==null)return gt("over","The game is over");if(n.phase!=="combat")return gt("phase","Units attack in combat");const e=An(n,t);return!e||e.owner!==n.active?gt("owner","Not your unit"):!Ei(e)||ne(n,t).atk<=0?gt("noAttack","This cannot attack"):e.ap<ft.attackAp?gt("ap",sr(e)?"Stunned":"No AP left"):null}function $c(n,t,e){if(!e||e.owner===t.owner)return gt("target","Pick an enemy");if(e.kind==="artifact")return gt("target","Artifacts cannot be attacked");const i=ke(t,e);if(!tc(i,Math.max(ne(n,t.id).range,ft.meleeRange)))return gt("range","Out of range — move closer");if(i>ft.meleeRange+ft.eps&&!Ai(n,t,e))return gt("los","No line of sight");const s=Ko(n,t);return s.length&&!s.includes(e)?gt("engaged","Engaged: can only attack adjacent fighters"):null}function lc(n,t,e){const i=Th(n,t);if(i)return i;const s=An(n,t),r=An(n,e),a=$c(n,s,r);return a||(!ne(n,r.id).keywords.includes("guard")&&Object.values(n.entities).some(c=>c.owner===r.owner&&c.id!==r.id&&ke(c,r)<=ft.guardRadius+ft.eps&&ne(n,c.id).keywords.includes("guard")&&!$c(n,s,c))?gt("guard","A guard must be attacked first"):null)}function dc(n,t){return Th(n,t)?[]:Object.values(n.entities).sort(zn).filter(e=>!lc(n,t,e.id)).map(e=>e.id)}function df(n,t){const e=JSON.stringify(t),i=s=>{if(!s||typeof s!="object")return null;if(s.area&&JSON.stringify(s.area)===e)return s;for(const r of Object.keys(s)){const a=i(s[r]);if(a)return a}return null};return i(n)}function hf(n,t,e,i,s=null){var l;const r=t.shape==="circle"?i:e,a=s!=null?Cs(n,s):null,o=a!=null&&a.effects?df(a.effects,t):null;if(!o)return Ao(n,t,r,i).map(d=>d.id);const c=o.excludeSelf||t.shape!=="circle"?[e==null?void 0:e.id,(l=a.origin)==null?void 0:l.id]:[];return Ao(n,t,r,i,{filter:o.filter||"all",controller:a.controller,exclude:c,kind:o.kind}).map(d=>d.id)}function uf(n,t,e=[]){var a;const i=Cs(n,t);if(!i)return[];if(i.def&&vh(i.def)){const o=e[0],c=i.specs[0].radius;return Ks(o)?[{x:o.x,z:o.z,radius:c,valid:!ma(n,t,0,o)}]:[]}const s=o=>o&&typeof o=="object"&&"chosen"in o&&Ks(e[o.chosen])?e[o.chosen]:null,r=[];for(const o of i.effects||[]){if((o.op??o.type)!=="summon")continue;const c=s(o.at);if(c)if(o.formation==="line")r.push(...dh(n,o,c,s(o.toward),i.controller));else{const l=((a=ee(o.unit).stats)==null?void 0:a.radius)??ft.defaultRadius;for(let d=0;d<(o.count??1);d++)r.push({x:c.x,z:c.z,radius:l,valid:!!qr(n,c,l,o.spread,null,ft.summonRings)})}}return r}function bh(n,t){if(!t||typeof t!="object")return gt("bad","Bad action");if(n.winner!==null)return gt("over","The game is over");switch(t.type){case"nextPhase":case"endTurn":return _h.includes(n.phase)?null:gt("phase","Wrong phase");case"cast":return nc(n,t.cardUid)||Wc(n,t.cardUid,t.targets??[]);case"ability":{const e={unitId:t.unitId,index:t.index};return sc(n,t.unitId,t.index)||Wc(n,e,t.targets??[])}case"move":return oc(n,t.unitId)||(Zr(n,t.unitId,t.to)?null:gt("destination","Cannot reach that spot"));case"attack":return lc(n,t.unitId,t.targetId);default:return gt("bad","Unknown action type")}}const hc=(n,t)=>{var e;return((e=bh(n,t))==null?void 0:e.text)??null};function ff(n,t,e){const i=Ps(n,t)[e],s=Cs(n,t),r=o=>ga(n,t,e,o);if(i.type==="unit")return Object.values(n.entities).sort(zn).map(o=>({id:o.id})).filter(r);const a=[];if(i.placement&&i.deploy==="line"){const o=s.origin,c=pa(n,s.controller),l=[];for(const d of[0,2,5,9])for(let f=-14;f<=14;f+=2)l.push({x:c.x+c.back*d,z:f+o.z%2});a.push(...l.sort((d,f)=>_t(d,o)-_t(f,o)))}else if(i.placement){const o=s.origin;for(const c of[.35,.7,1])for(let l=0;l<12;l++){const d=l/12*Math.PI*2,f=o.radius+i.radius+(i.range-i.radius)*c;a.push({x:o.x+Math.cos(d)*f,z:o.z+Math.sin(d)*f})}}else if(i.facing){const o=n.entities[n.players[1-s.controller].commanderId];o&&a.push({x:o.x,z:o.z}),a.push({x:0,z:0},{x:0,z:15},{x:0,z:-15})}else{for(const o of Object.values(n.entities).sort(zn))a.push({x:o.x,z:o.z});for(const o of n.wells)a.push({x:o.x,z:o.z});for(let o=-22;o<=22;o+=4)for(let c=-14;c<=14;c+=4)a.push({x:o,z:c});for(const o of s.origins(i))for(let c=0;c<8;c++){const l=c/8*Math.PI*2,d=o.radius+Math.min(i.range??6,6)*.8;a.push({x:o.x+Math.cos(l)*d,z:o.z+Math.sin(l)*d})}}return a.filter(r).slice(0,i.facing?2:16)}function Xc(n,t){const e=Ps(n,t).length;let i=[[]];for(let s=0;s<e;s++){const r=ff(n,t,s);i=i.flatMap(a=>r.map(o=>[...a,o])).slice(0,24)}return i}function pf(n){if(n.winner!==null)return[];const t=[{type:"nextPhase"},{type:"endTurn"}],e=n.players[n.active];if(gh.includes(n.phase)){for(const s of e.hand)if(ic(n,s.uid))for(const r of Xc(n,s.uid))t.push({type:"cast",cardUid:s.uid,targets:r})}const i=Object.values(n.entities).filter(s=>s.owner===n.active).sort(zn);for(const s of i){if((ee(s.defId).abilities||[]).forEach((l,d)=>{if(rc(n,s.id,d))for(const f of Xc(n,{unitId:s.id,index:d}))t.push({type:"ability",unitId:s.id,index:d,targets:f})}),n.phase!=="combat")continue;for(const l of dc(n,s.id))t.push({type:"attack",unitId:s.id,targetId:l});if(oc(n,s.id))continue;const r=ne(n,s.id).move,a=[...n.wells],o=Object.values(n.entities).filter(l=>l.owner!==s.owner);o.length&&a.push(o.reduce((l,d)=>_t(s,d)<_t(s,l)?d:l));for(let l=0;l<12;l++)for(const d of[1,.5]){const f=l/12*Math.PI*2;a.push({x:s.x+Math.cos(f)*r*d,z:s.z+Math.sin(f)*r*d})}const c=new Set;for(const l of a){const d=cc(n,s.id,{x:l.x,z:l.z});if(!d)continue;const f=`${d.x.toFixed(1)},${d.z.toFixed(1)}`;c.has(f)||(c.add(f),t.push({type:"move",unitId:s.id,to:d}))}}return t}const qc=(n,t,e)=>{const i=Ps(n,t);return e.map((s,r)=>i[r].type==="unit"?{id:s.id}:{x:s.x,z:s.z})};function uc(n,t){const e=hc(n,t);if(e)return{ok:!1,error:e,events:[]};const i=sh(),s=n.active,r=n.players[s];switch(t.type){case"nextPhase":af(n,i);break;case"endTurn":ph(n,i);break;case"cast":{const a=qc(n,t.cardUid,t.targets??[]),o=Mh(n,t.cardUid,a),c=r.hand.findIndex(u=>u.uid===t.cardUid),[l]=r.hand.splice(c,1),d=ee(l.defId);js(n,i,s,r.mana-d.cost),d.apCost&&(n.entities[r.commanderId].ap-=d.apCost),pe(n,i,{type:"cardPlayed",player:s,uid:l.uid,defId:l.defId,targets:a}),d.kind==="spell"&&r.discard.push(l),Ro(n,i,{kind:"cast",controller:s,sourceId:r.commanderId,originId:o,defId:l.defId,cardUid:l.uid,targets:a});const f=n.entities[r.commanderId];Kn(i,"cast",f,{defId:l.defId}),pi(n,i);break}case"ability":{const a=n.entities[t.unitId],o=ee(a.defId).abilities[t.index];a.usedAbilities.push(t.index),a.ap-=Eh(a,o),o.cost&&js(n,i,s,r.mana-o.cost);const c=qc(n,{unitId:a.id,index:t.index},t.targets??[]);Ro(n,i,{kind:"ability",controller:s,sourceId:a.id,defId:a.defId,index:t.index,targets:c}),pi(n,i);break}case"move":{const a=n.entities[t.unitId],o={x:a.x,z:a.z},{path:c}=ua(n,a.id,t.to);a.ap-=ac(n,a),a.x=t.to.x,a.z=t.to.z,pe(n,i,{type:"entityMoved",id:a.id,from:o,to:{x:a.x,z:a.z},path:c}),Kn(i,"moved",a),pi(n,i);break}case"attack":{const a=n.entities[t.unitId],o=n.entities[t.targetId];a.ap-=ft.attackAp,pe(n,i,{type:"attackDeclared",attackerId:a.id,targetId:o.id}),Kn(i,"attacks",a,{targetId:o.id,sourceId:a.id}),Kn(i,"attacked",o,{targetId:o.id,sourceId:a.id});const c=ne(n,a.id),l=ne(n,o.id),d=Math.max(1,c.atk-l.armor),f=c.range<=ft.meleeRange&&l.atk>0&&(o.kind==="unit"||o.kind==="commander")?Math.max(1,l.atk-c.armor):0;Ms(n,i,o.id,d,a.id),f&&Ms(n,i,a.id,f,o.id),pi(n,i);break}}return{ok:!0,events:i.events}}const Ah=Object.freeze(Object.defineProperty({__proto__:null,COMMANDER_POS:Qd,FIELD:bn,OBSTACLES:eh,RULES:ft,SCHEMA_VERSION:Jd,WELLS:th,abilityError:sc,actionError:bh,applyAction:uc,attackError:lc,baseIncome:uh,behindLine:yh,canCast:ic,canUseAbility:rc,castError:nc,clampMove:cc,createGame:mh,deployLine:pa,deployMode:ec,dist:_t,edgeDist:ke,engagers:Ko,getAttackTargets:dc,getCastOrigin:Mh,getDef:ee,getEnt:fi,getMoveInfo:wh,getRegistry:Zo,getStats:ne,getTargetSpec:Ps,hasKeyword:Bu,hasLoS:Ai,inArea:ih,isEngaged:Rs,isStunned:sr,isValidMove:Zr,isValidTarget:ga,listLegalActions:pf,pathTo:ua,previewArea:hf,previewSummon:uf,setRegistry:jo,targetError:ma,validateAction:hc},Symbol.toStringTag,{value:"Module"})),Le="ashen",Pn=(n,t,e,i,s,r,a=2)=>({hp:n,atk:t,armor:e,move:i,range:s,radius:r,ap:a}),fc=(n,t="plague")=>({shape:"circle",radius:n,tint:t}),Pi=(n,t,e="enemy")=>({area:n,at:t,filter:e}),ka=fc(3),mf=fc(4),gf=fc(4,"shadow"),Oa={shape:"cone",angle:90,length:7,tint:"shadow"},Yc={shape:"line",length:12,width:1.4,tint:"shadow"},Rh={id:"ash_morrow",name:"Morrow, Ash-Shepherd",kind:"commander",cost:0,theme:Le,model:"necromancer",stats:Pn(16,2,1,5,1,1,3),text:"Commander, 3 AP. Raise Thrall (1 mana, 1 AP): summon a 1/1 Thrall within 4 spans. Reap (0 mana, 1 AP): destroy one of your units within 6 spans, gain 1 mana and draw a card, once per turn.",abilities:[{name:"Raise Thrall",cost:1,ap:1,text:"Summon a 1/1 Thrall within 4 spans.",targets:[{type:"point",range:4}],effects:[{op:"summon",unit:"ash_thrall_token",at:{chosen:0}}]},{name:"Reap",cost:0,ap:1,oncePerTurn:!0,text:"Destroy one of your units within 6 spans, gain 1 mana and draw a card. Once per turn.",targets:[{type:"unit",range:6,filter:"ally",kind:"unit",los:!1}],effects:[{op:"destroy",to:{chosen:0}},{op:"mana",n:1},{op:"draw",n:1}]}]},_f=[{id:"ash_thrall_token",name:"Thrall",kind:"unit",cost:0,theme:Le,token:!0,model:"skeleton",stats:Pn(1,1,0,5,1,.5),text:"Token."},{id:"ash_bone_wall_token",name:"Bone Wall",kind:"emplacement",cost:0,theme:Le,token:!0,model:"bone_wall",stats:Pn(3,0,0,0,0,.6),keywords:["blocker"],text:"Token. Blocker: blocks movement and line of sight."},{id:"ash_bonewarden",name:"Bonewarden",kind:"unit",cost:1,theme:Le,model:"skeleton",stats:Pn(3,1,0,4,1,.6),keywords:["guard"],text:"Guard."},{id:"ash_carrion_hound",name:"Carrion Hound",kind:"unit",cost:2,theme:Le,model:"bonehound",stats:Pn(4,3,0,6,1,.6),keywords:["rush"],text:"Rush."},{id:"ash_acolyte",name:"Ash Acolyte",kind:"unit",cost:2,theme:Le,model:"conduit_acolyte",stats:Pn(4,1,0,5,1,.6),keywords:["conduit"],text:'Conduit: spells that say "from a conduit" can be cast from this.'},{id:"ash_lantern_wraith",name:"Lantern Wraith",kind:"unit",cost:3,theme:Le,model:"wraith",stats:Pn(4,2,0,6,4,.6),keywords:["flying"],text:"Flying. Range 4."},{id:"ash_bone_colossus",name:"Bone Colossus",kind:"unit",cost:5,theme:Le,model:"bone_colossus",stats:Pn(12,4,1,4,1,1.3),text:"Armor 1. Whenever another unit dies within 5 spans, heal 2 to this.",triggers:[{on:"died",who:"any",kind:"unit",within:5,effects:[{op:"heal",amount:2,to:"self"}]}]},{id:"ash_grave_totem",name:"Grave Totem",kind:"emplacement",cost:3,theme:Le,model:"grave_totem",stats:Pn(5,0,0,0,0,.7),text:"Whenever one of your units dies within 6 spans, summon a 1/1 Thrall where it fell.",triggers:[{on:"died",who:"ally",kind:"unit",within:6,effects:[{op:"summon",unit:"ash_thrall_token",at:"eventTarget"}]}]},{id:"ash_plague_cauldron",name:"Plague Cauldron",kind:"emplacement",cost:3,theme:Le,model:"plague_cauldron",stats:Pn(6,0,0,0,0,.9),text:"At the start of your turn, deal 1 damage to enemies within 4 spans. Your units within 4 spans get +1 atk.",auras:[{radius:4,filter:"ally",mods:[{stat:"atk",amount:1}]}],triggers:[{on:"turnStart",who:"self",effects:[{op:"damage",amount:1,to:Pi(mf,"self")}]}]},{id:"ash_bone_palisade",name:"Bone Palisade",kind:"spell",cost:1,theme:Le,text:"Raise a wall of 4 three-hp Bone Wall segments (blockers) at a point within 8 spans, facing a second point.",targets:[{type:"point",range:8},{type:"point",facing:!0}],effects:[{op:"summon",unit:"ash_bone_wall_token",at:{chosen:0},count:4,formation:"line",toward:{chosen:1}}]},{id:"ash_bone_reliquary",name:"Bone Reliquary",kind:"artifact",cost:3,theme:Le,model:"relic_obelisk",stats:{radius:.6},text:"Artifact. At the start of your turn, summon a 1/1 Thrall next to this. Changes hands at the start of a turn if only that side has a unit within 2.5 spans of it.",triggers:[{on:"turnStart",who:"self",effects:[{op:"summon",unit:"ash_thrall_token",at:"self"}]}]},{id:"ash_grave_censer",name:"Grave Censer",kind:"artifact",cost:2,theme:Le,model:"relic_censer",stats:{radius:.6},text:"Artifact. At the start of your opponent's turn, their units within 4 spans of this lose 1 AP. Changes hands at the start of a turn if only that side has a unit within 2.5 spans of it.",triggers:[{on:"turnStart",who:"enemy",effects:[{op:"ap",amount:-1,to:Pi(gf,"self")}]}]},{id:"ash_pestilent_cloud",name:"Pestilent Cloud",kind:"spell",cost:3,theme:Le,text:"From your commander or a conduit: deal 2 damage to enemies within 3 spans of a point within 10 spans, then burn them 1 for 2 turns.",targets:[{type:"point",range:10,origin:"conduit",area:ka}],effects:[{op:"damage",amount:2,to:Pi(ka,{chosen:0})},{op:"status",type:"burn",amount:1,turns:2,to:Pi(ka,{chosen:0})}]},{id:"ash_grave_howl",name:"Grave Howl",kind:"spell",cost:2,theme:Le,requires:[{type:"allyDiedThisTurn"}],text:"Needs one of your units to have died this turn. From your commander or a conduit, a 90° cone 7 spans long: deal 2 damage to enemies in it and give your units in it +1 AP.",targets:[{type:"point",range:8,origin:"conduit",area:Oa}],effects:[{op:"damage",amount:2,to:Pi(Oa,{chosen:0})},{op:"ap",amount:1,to:Pi(Oa,{chosen:0},"ally")}]},{id:"ash_wither",name:"Wither",kind:"spell",cost:2,theme:Le,text:"Deal 3 damage to a damaged enemy within 10 spans that your commander can see.",targets:[{type:"unit",range:10,filter:"enemy",cond:"damaged"}],effects:[{op:"damage",amount:3,to:{chosen:0}}]},{id:"ash_marrow_spear",name:"Marrow Spear",kind:"spell",cost:5,apCost:2,theme:Le,requires:[{type:"wellsHeld",min:2}],text:"Needs 2 wells held. Costs your commander 2 AP. Deal 4 damage to enemies in a line 12 spans long from your commander.",targets:[{type:"point",range:12,area:Yc}],effects:[{op:"damage",amount:4,to:Pi(Yc,{chosen:0})}]}],Ke=(n,t)=>Array(t).fill(n),xf={id:"ashen",name:"Ashen Covenant",theme:Le,commander:Rh.id,cards:[...Ke("ash_bonewarden",4),...Ke("ash_carrion_hound",2),...Ke("ash_acolyte",2),...Ke("ash_lantern_wraith",2),...Ke("ash_bone_colossus",1),...Ke("ash_grave_totem",1),...Ke("ash_plague_cauldron",2),...Ke("ash_bone_palisade",1),...Ke("ash_bone_reliquary",1),...Ke("ash_grave_censer",1),...Ke("ash_pestilent_cloud",2),...Ke("ash_grave_howl",2),...Ke("ash_wither",2),...Ke("ash_marrow_spear",1)]},Ne="brass",qn=(n,t,e,i,s,r,a=2)=>({hp:n,atk:t,armor:e,move:i,range:s,radius:r,ap:a}),hi=(n,t,e="enemy")=>({area:n,at:t,filter:e}),jc={shape:"line",length:10,width:1.2,tint:"brass"},Zc={shape:"cone",angle:60,length:7,tint:"brass"},Fa={shape:"cone",angle:70,length:7,tint:"fire"},Kc={shape:"circle",radius:2.5,tint:"fire"},vf={shape:"circle",radius:3,tint:"frost"},za={shape:"line",length:12,width:1.2,tint:"frost"},Ch={id:"brass_odessa",name:"Forgewright Odessa",kind:"commander",cost:0,theme:Ne,model:"artificer",stats:qn(16,2,1,5,1,1,3),text:"Commander, 3 AP. Rivet Volley (2 mana, 1 AP): deal 1 damage to enemies in a line 10 spans long, once per turn. Wind-Up (1 mana, 1 AP): give one of your units within 6 spans +1 AP. Requisition (2 mana, 1 AP): draw a card, once per turn.",abilities:[{name:"Rivet Volley",cost:2,ap:1,oncePerTurn:!0,text:"Deal 1 damage to enemies in a line 10 spans long. Once per turn.",targets:[{type:"point",range:10,area:jc}],effects:[{op:"damage",amount:1,to:hi(jc,{chosen:0})}]},{name:"Wind-Up",cost:1,ap:1,text:"Give one of your units within 6 spans +1 AP.",targets:[{type:"unit",range:6,filter:"ally",kind:"unit",los:!1}],effects:[{op:"ap",amount:1,to:{chosen:0}}]},{name:"Requisition",cost:2,ap:1,oncePerTurn:!0,text:"Draw a card. Once per turn.",targets:[],effects:[{op:"draw",n:1}]}]},yf=[{id:"brass_barricade_token",name:"Riveted Plate",kind:"emplacement",cost:0,theme:Ne,token:!0,model:"brass_barricade",stats:qn(6,0,1,0,0,.8),keywords:["blocker"],text:"Token. Armor 1. Blocker: blocks movement and line of sight."},{id:"brass_automaton",name:"Line Automaton",kind:"unit",cost:1,theme:Ne,model:"automaton",stats:qn(4,1,1,4,1,.65),keywords:["guard"],text:"Guard. Armor 1."},{id:"brass_rifleman",name:"Brass Rifleman",kind:"unit",cost:2,theme:Ne,model:"rifleman",stats:qn(3,2,0,5,6,.55),text:"Range 6."},{id:"brass_signal_drone",name:"Signal Drone",kind:"unit",cost:2,theme:Ne,model:"signal_drone",stats:qn(3,1,0,7,1,.5),keywords:["flying","conduit"],text:'Flying. Conduit: spells that say "from a conduit" can be cast from this.'},{id:"brass_gyrocopter",name:"Gyrocopter",kind:"unit",cost:3,theme:Ne,model:"gyrocopter",stats:qn(4,2,0,7,3,.7),keywords:["rush","flying"],text:"Rush. Flying. Range 3."},{id:"brass_steam_knight",name:"Steam Knight",kind:"unit",cost:4,theme:Ne,model:"steam_knight",stats:qn(7,3,1,4,1,1),keywords:["guard"],text:"Guard. Armor 1."},{id:"brass_tesla_coil",name:"Tesla Coil",kind:"emplacement",cost:3,theme:Ne,model:"tesla_coil",stats:qn(5,0,0,0,0,.7),text:"Arc (1 mana, 1 AP): deal 2 damage to an enemy within 5 spans that this can see, once per turn.",abilities:[{name:"Arc",cost:1,ap:1,oncePerTurn:!0,text:"Deal 2 damage to an enemy within 5 spans that this can see. Once per turn.",targets:[{type:"unit",range:5,filter:"enemy"}],effects:[{op:"damage",amount:2,to:{chosen:0}}]}]},{id:"brass_turret",name:"Gun Turret",kind:"emplacement",cost:3,theme:Ne,model:"turret",stats:qn(6,0,1,0,0,.8),text:"Armor 1. Sweep (0 mana, 1 AP): deal 1 damage to enemies in a 60° cone 7 spans long, once per turn.",abilities:[{name:"Sweep",cost:0,ap:1,oncePerTurn:!0,text:"Deal 1 damage to enemies in a 60° cone 7 spans long. Once per turn.",targets:[{type:"point",range:7,area:Zc}],effects:[{op:"damage",amount:1,to:hi(Zc,{chosen:0})}]}]},{id:"brass_riveted_barricade",name:"Riveted Barricade",kind:"spell",cost:2,theme:Ne,text:"Raise a wall of 3 six-hp Riveted Plates (armor 1, blockers) at a point within 8 spans, facing a second point.",targets:[{type:"point",range:8},{type:"point",facing:!0}],effects:[{op:"summon",unit:"brass_barricade_token",at:{chosen:0},count:3,formation:"line",toward:{chosen:1}}]},{id:"brass_spark_dynamo",name:"Spark Dynamo",kind:"artifact",cost:2,theme:Ne,model:"relic_dynamo",stats:{radius:.6},text:"Artifact. At the start of your turn, your units within 3 spans of this gain +1 AP. Changes hands at the start of a turn if only that side has a unit within 2.5 spans of it.",triggers:[{on:"turnStart",who:"self",effects:[{op:"ap",amount:1,to:hi(vf,"self","ally")}]}]},{id:"brass_range_lens",name:"Range Lens",kind:"artifact",cost:2,theme:Ne,model:"relic_lens",stats:{radius:.6},text:"Artifact. Sight (1 mana): deal 2 damage to an engaged enemy within 8 spans that this can see, once per turn. Changes hands at the start of a turn if only that side has a unit within 2.5 spans of it.",abilities:[{name:"Sight",cost:1,oncePerTurn:!0,text:"Deal 2 damage to an engaged enemy within 8 spans that this can see. Once per turn.",targets:[{type:"unit",range:8,filter:"enemy",cond:"engaged"}],effects:[{op:"damage",amount:2,to:{chosen:0}}]}]},{id:"brass_grapeshot",name:"Grapeshot",kind:"spell",cost:2,theme:Ne,text:"From your commander or a conduit, a 70° cone 7 spans long: deal 2 damage to enemies in it and push them 2 spans away from your commander.",targets:[{type:"point",range:8,origin:"conduit",area:Fa}],effects:[{op:"damage",amount:2,to:hi(Fa,{chosen:0})},{op:"push",distance:2,from:"source",to:hi(Fa,{chosen:0})}]},{id:"brass_shell_barrage",name:"Shell Barrage",kind:"spell",cost:4,apCost:1,theme:Ne,text:"Costs your commander 1 AP. Indirect fire, no line of sight needed: deal 3 damage to enemies within 2.5 spans of a point within 12 spans.",targets:[{type:"point",range:12,area:Kc}],effects:[{op:"damage",amount:3,to:hi(Kc,{chosen:0})}]},{id:"brass_overclock",name:"Overclock",kind:"spell",cost:1,theme:Ne,requires:[{type:"controls",kind:"emplacement",min:1}],text:"Needs an emplacement of yours on the field. Give one of your units within 10 spans +2 AP.",targets:[{type:"unit",range:10,filter:"ally",kind:"unit",los:!1}],effects:[{op:"ap",amount:2,to:{chosen:0}}]},{id:"brass_rail_lance",name:"Rail Lance",kind:"spell",cost:5,apCost:2,theme:Ne,requires:[{type:"wellsHeld",min:2}],text:"Needs 2 wells held. Costs your commander 2 AP. Deal 3 damage to enemies in a line 12 spans long from your commander and stun them for 1 turn.",targets:[{type:"point",range:12,area:za}],effects:[{op:"damage",amount:3,to:hi(za,{chosen:0})},{op:"status",type:"stun",turns:1,to:hi(za,{chosen:0})}]}],Je=(n,t)=>Array(t).fill(n),Mf={id:"brass",name:"Brass Foundry",theme:Ne,commander:Ch.id,cards:[...Je("brass_automaton",3),...Je("brass_rifleman",3),...Je("brass_signal_drone",2),...Je("brass_gyrocopter",2),...Je("brass_steam_knight",2),...Je("brass_tesla_coil",2),...Je("brass_turret",1),...Je("brass_riveted_barricade",1),...Je("brass_spark_dynamo",1),...Je("brass_range_lens",1),...Je("brass_grapeshot",2),...Je("brass_shell_barrage",2),...Je("brass_overclock",1),...Je("brass_rail_lance",1)]},Ph=Object.freeze(Object.fromEntries([Rh,..._f,Ch,...yf].map(n=>[n.id,n]))),rr=Object.freeze({ashen:xf,brass:Mf});function Lh(n){return Ph[n]||null}const Sf={getCard:Lh,DECKS:rr},Ef=Object.freeze(Object.defineProperty({__proto__:null,ALL_CARDS:Ph,DECKS:rr,getCard:Lh,registry:Sf},Symbol.toStringTag,{value:"Module"})),Jc=.5,wf=.4,Qc=.15,Tf=1.4,bf=.4,Af=-6,Oe=n=>Object.values(n.entities).sort((t,e)=>t.born-e.born),_a=n=>n===0?1:-1,Qe=n=>n.kind==="unit"||n.kind==="commander",pc=n=>(n||[]).map(t=>({...t,op:t.op??t.type})),Rf=n=>pc(n.effects).some(t=>t.op==="summon"&&t.formation==="line"),tl=n=>pc(n).some(t=>t.op==="mana"),ar=n=>n.keywords||[],Cf=n=>n.kind==="unit"||n.kind==="emplacement"||n.kind==="artifact",Kr=n=>Cf(n)&&ec(n)==="line";function mc(n){var i,s;if(n.winner!==null||n.phase==="over")return null;const t=n.active;let e=null;return n.phase==="main1"||n.phase==="main2"?e=(i=Io(n,t,!0))==null?void 0:i.action:n.phase==="combat"&&(e=((s=Io(n,t,!1))==null?void 0:s.action)||Wf(n,t)),e&&!hc(n,e)?e:{type:"nextPhase"}}function mi(n){if(n.kind==="commander")return 30;const t=ee(n.defId);return ar(t).includes("blocker")?.4:t.token?1.6:1+1.8*t.cost}function el(n,t){if(n.winner===t)return 1e6;if(n.winner===1-t)return-1e6;let e=0;for(const i of Object.values(n.entities)){const s=i.owner===t?1:-1;if(i.kind==="commander"){e+=s*(i.owner===t?2.5:3)*i.hp;continue}const r=mi(i),a=i.kind==="artifact"?1:i.maxHp>0?Math.max(0,i.hp)/i.maxHp:0;let o=r*(.45+.55*a);for(const c of i.statuses)c.type==="burn"?o-=.4*c.amount*c.turns:c.type==="shield"?o+=.4*c.amount:c.type==="stun"&&(o-=.25*r);o+=.02*(_a(i.owner)*i.x+24),e+=s>0?o:-1.25*o}for(const i of n.wells)i.owner!=null&&(e+=i.owner===t?3:-3);return e+=Tf*n.players[t].hand.length,e}function Pf(n,t){const e=structuredClone({...n,log:[],dead:{}});return uc(e,t).ok?e:null}function Ih(n,t,e,i){const s=Math.max(1,t.atk-i.armor),r=s>=e.hp;if(r&&e.kind==="commander")return 1e3;let a=e.kind==="commander"?3*s:r?mi(e)+1:.6*mi(e)*s/Math.max(1,e.maxHp);if(t.range<=ft.meleeRange&&Qe(e)&&i.atk>0){const o=Math.max(1,i.atk-t.armor);a-=n.kind==="commander"?2.5*o:o>=n.hp?mi(n):.6*mi(n)*o/Math.max(1,n.maxHp)}return a}function Lf(n,t){const e=ne(n,t.id);if(e.atk<=0)return .1;let i=.2;for(const s of Object.values(n.entities))s.owner===t.owner||s.kind==="artifact"||ke(t,s)>e.range+e.move||(i=Math.max(i,.7*Ih(t,e,s,ne(n,s.id))));return i}function If(n,t,e){if(t.active!==e||n.phase==="main2")return 0;let i=0;for(const s of Object.values(t.entities)){const r=n.entities[s.id];s.owner!==e||!Qe(s)||!r||s.ap<=r.ap||(i+=Math.min(s.ap-r.ap,2)*Lf(t,s))}return i}function nl(n,t,e){const i=_t(n,t);return i<=e||i<1e-6?{x:t.x,z:t.z}:{x:n.x+(t.x-n.x)/i*e,z:n.z+(t.z-n.z)/i*e}}function il(n){const t=new Set;return n.filter(e=>{const i=`${e.x.toFixed(1)},${e.z.toFixed(1)}`;return t.has(i)?!1:(t.add(i),!0)})}function Df(n,t,e,i,s){var d;const r=n.entities[n.players[1-t].commanderId],a=Oe(n).filter(f=>f.owner!==t&&f.kind!=="artifact"),o=(i.range??40)+(e.radius||0)-.05,c=[],l=i.area&&i.area.shape!=="circle";for(const f of a)c.push({x:f.x,z:f.z}),l&&c.push(nl(e,f,o));if(((d=i.area)==null?void 0:d.shape)==="circle")for(let f=0;f<a.length;f++)for(let u=f+1;u<a.length;u++)_t(a[f],a[u])<i.area.radius*2&&c.push({x:(a[f].x+a[u].x)/2,z:(a[f].z+a[u].z)/2});if(i.deploy==="line")return il(Uf(n,t,i,s));if(!i.area){const f=i.radius||.6;for(const u of[...n.wells,r].filter(Boolean))for(const h of[1,.75,.45]){const g=nl(e,u,(o-f)*h);c.push(g,{x:g.x,z:g.z+1.6},{x:g.x,z:g.z-1.6})}if((s==null?void 0:s.kind)==="artifact"||(s==null?void 0:s.kind)==="emplacement"){for(const u of Oe(n).filter(h=>h.owner===t&&h.kind==="unit"))for(let h=0;h<4;h++){const g=h/4*Math.PI*2;c.push({x:u.x+Math.cos(g)*(u.radius+f+.3),z:u.z+Math.sin(g)*(u.radius+f+.3)})}for(let u=0;u<8;u++){const h=u/8*Math.PI*2;c.push({x:e.x+Math.cos(h)*(e.radius+f+1),z:e.z+Math.sin(h)*(e.radius+f+1)})}}}return il(c)}function Uf(n,t,e,i){const s=pa(n,t),r=n.entities[n.players[t].commanderId];if(!s||!r)return[];const a=e.radius||.6,o=f=>s.back<0?Math.min(f,s.x):Math.max(f,s.x),c=[],l=[...n.wells,...Oe(n).filter(f=>f.kind==="artifact")],d=n.entities[n.players[1-t].commanderId];d&&l.push(d);for(const f of l){const u=o(f.x);for(const h of[0,1.6,-1.6,3.2,-3.2])c.push({x:u,z:f.z+h});if(u===f.x)for(let h=0;h<6;h++){const g=h/6*Math.PI*2,_=(f.radius||.5)+a+.2;c.push({x:f.x+Math.cos(g)*_,z:f.z+Math.sin(g)*_})}}for(const f of[1,2])for(const u of[1,-1])c.push({x:s.x,z:r.z+u*(r.radius+(2*f-1)*a+.25*f)});c.push({x:s.x+s.back*(r.radius+a+.25),z:r.z});for(const f of Oe(n).filter(u=>u.owner===t&&u.kind==="unit"))for(const u of[1,-1])c.push({x:o(f.x),z:f.z+u*(f.radius+a+.3)});if((i==null?void 0:i.kind)==="emplacement")for(let f=0;f<8;f++){const u=f/8*Math.PI*2;c.push({x:o(r.x+Math.cos(u)*(r.radius+a+1)),z:r.z+Math.sin(u)*(r.radius+a+1)})}return c}function Nf(n,t,e,i){var l;const s=n.entities[n.players[t].commanderId],r=Oe(n),a=[];for(const d of n.wells)d.owner!==t&&a.push(d);for(const d of r.filter(f=>f.kind==="artifact"&&f.owner!==t))a.push(d);const o=n.entities[n.players[1-t].commanderId];!a.length&&o&&a.push(o);let c=0;return e.kind==="unit"&&a.length&&(c-=.06*Math.min(...a.map(d=>_t(d,i)))),s&&ar(e).includes("guard")&&r.some(f=>f.owner!==t&&Qe(f)&&_t(f,s)<=14)&&_t(s,i)-s.radius-(((l=e.stats)==null?void 0:l.radius)??.6)<=ft.guardRadius&&(c+=.8),c}function kf(n,t){if(n.phase!=="main1")return!1;const e=n.entities[n.players[t].commanderId];return!e||e.ap<1||Rs(n,e)||e.hp<6?!1:_a(t)*e.x<-6}function Of(n,t){if(n.phase==="main2")return null;const e=n.players[t];let i=null;for(const s of e.hand){const r=ee(s.defId);Kr(r)&&!ar(r).includes("rush")&&r.cost<=e.mana&&(i==null||r.cost<i)&&(i=r.cost)}return i}function Lo(n,t,e,i,s=null){const r=Ps(n,e);if(!r.length)return[[]];if(r.length>1)return[];const a=r[0],o=l=>a.filter==="enemy"?l.owner!==t:a.filter==="ally"?l.owner===t:!0;return(a.type==="unit"?Oe(n).filter(o).sort((l,d)=>_t(l,i)-_t(d,i)).map(l=>({id:l.id})):Df(n,t,i,a,s)).filter(l=>ga(n,e,0,l)).slice(0,16).map(l=>[l])}function Dh(n,t){const e=n.entities[n.players[t].commanderId];return e?Oe(n).filter(i=>{if(i.owner===t||!Qe(i)||i.kind==="commander")return!1;const s=ne(n,i.id);return s.atk>0&&s.range>ft.meleeRange&&ke(i,e)<=s.move+s.range+1.5&&Ai(n,i,e)}):[]}function Ff(n,t,e){const i=n.entities[n.players[t].commanderId],s=Dh(n,t);if(!i||!s.length)return[];const r={x:s.reduce((d,f)=>d+f.x,0)/s.length,z:s.reduce((d,f)=>d+f.z,0)/s.length},a=_t(i,r)||1,o=(r.x-i.x)/a,c=(r.z-i.z)/a,l=[];for(const d of[2,2.8,3.6,5])for(const f of[0,1.2,-1.2]){const u={x:i.x+o*(i.radius+d)-c*f,z:i.z+c*(i.radius+d)+o*f};ga(n,e,0,u)&&l.push([u,{x:r.x,z:r.z}])}return l}function zf(n,t,e){const i=t.entities[t.players[e].commanderId];let s=0;for(const r of Dh(n,e))t.entities[r.id]&&!Ai(t,r,i)&&(s+=1.8*ne(n,r.id).atk);return s}function Bf(n,t,e,i){var d,f;let s=0;const r=(e.captureRadius??ft.captureRadius)+.6,a=(u,h)=>_t(u,i)<=h+u.radius,o=Oe(n).filter(u=>u.owner===t&&Qe(u)),c=Oe(n).filter(u=>u.owner!==t&&Qe(u));c.some(u=>a(u,r+ne(n,u.id).move))&&!o.some(u=>a(u,r))&&(s-=.6*(1+1.8*e.cost));for(const u of e.triggers||[])for(const h of pc(u.effects)){if(h.op!=="ap")continue;const g=((f=(d=h.to)==null?void 0:d.area)==null?void 0:f.radius)??3;h.amount>0?s+=.5*o.filter(_=>_.kind==="unit"&&a(_,g)).length:s+=.3*Math.min(3,c.filter(_=>a(_,g+4)).length)+.2*n.wells.filter(_=>_t(_,i)<=g+1).length}return s-=.04*_t(i,n.entities[n.players[t].commanderId]||i),s}function Hf(n,t){var r,a;if(n.phase==="main2")return!1;const e=n.players[t],i=n.entities[e.commanderId];if(!i)return!1;const s=ne(n,i.id).move;for(const o of e.hand){const c=ee(o.defId),l=(r=c.targets)==null?void 0:r[0];if(c.kind!=="spell"||!l||l.facing||l.filter==="ally"||c.cost>e.mana)continue;const d=i.ap-(c.apCost??0);if(d<1||(c.requires||[]).some(u=>u.type!=="wellsHeld"&&u.type!=="phase")||n.phase==="main1"&&Lo(n,t,o.uid,i,c).length)continue;const f=l.range+(((a=l.area)==null?void 0:a.shape)==="circle"?l.area.radius:0)+s*Math.min(d,2);if(Oe(n).some(u=>u.owner!==t&&Qe(u)&&ke(i,u)<=f))return!0}return!1}function Io(n,t,e,i=0){const s=el(n,t),r=n.players[t],a=n.entities[r.commanderId],o=n.phase==="main2"?.1:wf;let c=null;const l=[],d=(u,h,g=()=>0,_=!1)=>{const m=Pf(n,u);if(!m)return;const p=el(m,t)-s-h+If(n,m,t)+g(m);_&&i===0?l.push({score:p,action:u,s:m}):p>Qc&&(!c||p>c.score)&&(c={score:p,action:u})};let f=n.phase==="combat";if(e&&a){const u=new Set,h=kf(n,t);for(const g of r.hand){if(u.has(g.defId)||!ic(n,g.uid))continue;u.add(g.defId);const _=ee(g.defId);if(h&&Kr(_)&&!ar(_).includes("rush")){f=!0;continue}const m=Jc*_.cost+o*(_.apCost??0);if(Rf(_)){for(const p of Ff(n,t,g.uid))d({type:"cast",cardUid:g.uid,targets:p},m,v=>zf(n,v,t));continue}for(const p of Lo(n,t,g.uid,a,_)){const v=_.kind==="artifact"?()=>Bf(n,t,_,p[0]):Kr(_)?()=>Nf(n,t,_,p[0]):()=>0;d({type:"cast",cardUid:g.uid,targets:p},m,v,tl(_.effects))}}}if(!(e&&c)){const u=Hf(n,t),h=f?Of(n,t):null;for(const g of Oe(n))if(g.owner===t&&((ee(g.defId).abilities||[]).forEach((_,m)=>{if(!rc(n,g.id,m)||u&&g.kind==="commander"&&(_.ap??ft.abilityAp)>0||h!=null&&(_.cost??0)>0&&r.mana-_.cost<h)return;const p={unitId:g.id,index:m},v=Jc*(_.cost??0)+(g.kind==="commander"?o*(_.ap??ft.abilityAp):0);for(const x of Lo(n,t,p,g))d({type:"ability",unitId:g.id,index:m,targets:x},v,()=>0,tl(_.effects))}),!e))for(const _ of dc(n,g.id))d({type:"attack",unitId:g.id,targetId:_},0)}for(const u of l){const h=Io(u.s,t,e,i+1),g=u.score+Math.max(0,(h==null?void 0:h.score)??0);h&&g>Qc&&(!c||g>c.score+.3)&&(c={score:g,action:u.action})}return c}function Gf(n,t,e){const i=_a(t),s=Oe(n),r=n.entities[n.players[1-t].commanderId];if(e.kind==="commander"){const f=s.filter(g=>g.owner!==t&&g.kind==="unit").length,u=s.filter(g=>g.owner===t&&g.kind==="unit");if(r&&e.hp>=r.hp&&e.hp>=6&&(f<=1&&u.length>=3||r.hp<=8||n.turn>16))return r;const h=r||{x:i*20,z:0};return{x:i*Math.max(-16,Math.min(-4,i*h.x-12)),z:h.z*.5}}const a=s.filter(f=>f.owner===t&&f.kind==="unit").length,o=s.filter(f=>f.owner!==t&&f.kind==="unit").length,c=n.turn>8||a>=o+2||r&&r.hp<=6,l=(f,u)=>s.some(h=>h.id!==e.id&&h.owner===t&&Qe(h)&&_t(h,f)<=u+h.radius),d=[];for(const f of n.wells)f.owner!==t&&!l(f,f.radius)&&d.push({p:f,d:_t(e,f)+(c?6:0)});for(const f of s.filter(u=>u.kind==="artifact")){const u=ft.captureRadius,h=s.some(g=>g.owner!==t&&Qe(g)&&_t(g,f)<=u+5);f.owner!==t&&!l(f,u)?d.push({p:f,d:_t(e,f)-2}):f.owner===t&&h&&!l(f,u)&&d.push({p:f,d:_t(e,f)-3})}return c&&r&&d.push({p:r,d:5}),d.length?d.reduce((f,u)=>u.d<f.d?u:f).p:r}function Vf(n,t,e,i){var c;const s=n.players[t],r=Oe(n).filter(l=>l.owner!==t&&l.kind!=="artifact"&&!ar(ee(l.defId)).includes("blocker")),a=new Set;let o=0;for(const l of s.hand){const d=ee(l.defId);if(a.has(d.id)||d.kind!=="spell"||d.cost>s.mana||(d.apCost??0)>i)continue;a.add(d.id);const f=(c=d.targets)==null?void 0:c[0];if(!f||f.range==null||f.facing||f.filter==="ally")continue;const u=f.area,h=f.range+1+((u==null?void 0:u.shape)==="circle"?u.radius:0),g=u&&u.shape!=="circle"?u.length:h;r.some(_=>ke(e,_)<=Math.min(h,g)&&(f.type!=="unit"||Ai(n,e,_)))&&o++}return Math.min(o,2)}function sl(n,t,e,i,s,r,a,o){var h,g;let c=-(e.kind==="commander"?.25:r.kind==="commander"?.5:.3)*_t(s,r);const l={x:s.x,z:s.z,radius:e.radius};if(o>=ft.attackAp&&i.atk>0){const _=a.filter(y=>Qe(y.e)&&y.stats.atk>0&&ke(l,y.e)<=ft.meleeRange),m=y=>y.stats.keywords.includes("guard"),p=y=>ke(l,y.e)<=i.range&&(ke(l,y.e)<=ft.meleeRange||Ai(n,l,y.e)),v=y=>!m(y)&&a.some(A=>A!==y&&m(A)&&ke(A.e,y.e)<=ft.guardRadius&&p(A));let x=0;for(const y of _.length?_:a)y.e.kind==="artifact"||!p(y)||v(y)||(x=Math.max(x,Ih(e,i,y.e,y.stats)));c+=x*Math.min(o,2)*.75}const d=n.players[t],f=Oe(n);for(const _ of n.wells){if(_t(s,_)>_.radius-.05)continue;let p=f.some(v=>v.id!==e.id&&v.owner===t&&Qe(v)&&_t(v,_)<=_.radius)?.3:_.owner===t?2.5:6;_.type==="archive"&&d.library.length<2?p*=.2:_.type!=="archive"&&!d.library.length&&d.hand.length<2&&(p*=.25),e.kind==="commander"&&(p*=.4),c+=p}if(e.kind==="unit")for(const _ of f.filter(m=>m.kind==="artifact")){const m=(ee(_.defId).captureRadius??ft.captureRadius)+e.radius;if(_t(s,_)>m-.05||f.some(x=>x.id!==e.id&&x.owner===t&&Qe(x)&&_t(x,_)<=m))continue;const v=a.some(x=>Qe(x.e)&&_t(x.e,_)<=m+x.stats.move+1);_.owner!==t?c+=.8*mi(_):v&&(c+=.6*mi(_))}let u=0;for(const _ of a){if(!Qe(_.e))continue;const m=_.stats.move+_.stats.range;if(_.stats.atk>0&&ke(l,_.e)<=m&&(u+=Math.max(1,_.stats.atk-i.armor)),e.kind==="commander"&&e.hp<6){(_.e.kind==="commander"||_.stats.keywords.includes("conduit"))&&ke(l,_.e)<=_.stats.move+11&&(u+=1.5);for(const p of ee(_.e.defId).abilities||[]){const v=(g=(h=p.targets)==null?void 0:h[0])==null?void 0:g.range;v!=null&&ke(l,_.e)<=_.stats.move+v&&(u+=1)}}}if(e.kind==="commander"){if(c-=(e.hp<6?.9:.5)*u,c+=2.5*Vf(n,t,l,o),e.hp>=6){const _=d.hand.filter(m=>{const p=ee(m.defId);return Kr(p)&&p.cost<=d.mana}).length;c+=bf*Math.min(_,2)*Math.min(_a(t)*s.x,Af)}}else r.kind!=="commander"&&(c-=.12*u+(u>=e.hp?.15*mi(e):0));return c}function Wf(n,t){const e=Oe(n).filter(r=>r.owner!==t).map(r=>({e:r,stats:ne(n,r.id)})),i=n.entities[n.players[t].commanderId];let s=null;for(const r of Oe(n)){const a=wh(n,r.id);if(r.owner!==t||!a.canMove)continue;const o=ne(n,r.id),c=Gf(n,t,r),l=sl(n,t,r,o,r,c,e,r.ap),d=r.ap-a.apCost,f=[...n.wells,c];for(const h of Oe(n).filter(g=>g.kind==="artifact"))f.push(h);for(const h of e){const g=_t(r,h.e);if(g>o.move+o.range+r.radius+h.e.radius+1)continue;const _=h.e.radius+r.radius+Math.max(0,o.range-.15);f.push({x:h.e.x+(r.x-h.e.x)/g*_,z:h.e.z+(r.z-h.e.z)/g*_})}for(let h=0;h<12;h++){const g=h/12*Math.PI*2;f.push({x:r.x+Math.cos(g)*o.move,z:r.z+Math.sin(g)*o.move}),r.kind==="commander"&&f.push({x:r.x+Math.cos(g)*o.move*.5,z:r.z+Math.sin(g)*o.move*.5})}const u=.25+(Rs(n,r)?1.5:0)+(r===i?.4:0);for(const h of f){const g=cc(n,r.id,{x:h.x,z:h.z});if(!g)continue;const _=sl(n,t,r,o,g,c,e,d)-l;_>u&&(!s||_>s.gain)&&(s={gain:_,action:{type:"move",unitId:r.id,to:g}})}}return(s==null?void 0:s.action)??null}/**
 * @license
 * Copyright 2010-2023 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const gc="160",$f=0,rl=1,Xf=2,Uh=1,Nh=2,Yn=3,Ti=0,tn=1,jn=2,vi=0,_s=1,al=2,ol=3,cl=4,qf=5,Oi=100,Yf=101,jf=102,ll=103,dl=104,Zf=200,Kf=201,Jf=202,Qf=203,Do=204,Uo=205,tp=206,ep=207,np=208,ip=209,sp=210,rp=211,ap=212,op=213,cp=214,lp=0,dp=1,hp=2,Jr=3,up=4,fp=5,pp=6,mp=7,kh=0,gp=1,_p=2,yi=0,xp=1,vp=2,yp=3,Oh=4,Mp=5,Sp=6,Fh=300,Es=301,ws=302,No=303,ko=304,xa=306,Oo=1e3,wn=1001,Fo=1002,je=1003,hl=1004,Ba=1005,fn=1006,Ep=1007,Js=1008,Mi=1009,wp=1010,Tp=1011,_c=1012,zh=1013,gi=1014,_i=1015,Qs=1016,Bh=1017,Hh=1018,Bi=1020,bp=1021,Tn=1023,Ap=1024,Rp=1025,Hi=1026,Ts=1027,Cp=1028,Gh=1029,Pp=1030,Vh=1031,Wh=1033,Ha=33776,Ga=33777,Va=33778,Wa=33779,ul=35840,fl=35841,pl=35842,ml=35843,$h=36196,gl=37492,_l=37496,xl=37808,vl=37809,yl=37810,Ml=37811,Sl=37812,El=37813,wl=37814,Tl=37815,bl=37816,Al=37817,Rl=37818,Cl=37819,Pl=37820,Ll=37821,$a=36492,Il=36494,Dl=36495,Lp=36283,Ul=36284,Nl=36285,kl=36286,Xh=3e3,Gi=3001,Ip=3200,Dp=3201,qh=0,Up=1,gn="",Me="srgb",ii="srgb-linear",xc="display-p3",va="display-p3-linear",Qr="linear",ue="srgb",ta="rec709",ea="p3",Yi=7680,Ol=519,Np=512,kp=513,Op=514,Yh=515,Fp=516,zp=517,Bp=518,Hp=519,zo=35044,Fl="300 es",Bo=1035,Jn=2e3,na=2001;class Ls{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const i=this._listeners;return i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const s=this._listeners[t];if(s!==void 0){const r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const i=this._listeners[t.type];if(i!==void 0){t.target=this;const s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}}const Be=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let zl=1234567;const $s=Math.PI/180,tr=180/Math.PI;function ei(){const n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Be[n&255]+Be[n>>8&255]+Be[n>>16&255]+Be[n>>24&255]+"-"+Be[t&255]+Be[t>>8&255]+"-"+Be[t>>16&15|64]+Be[t>>24&255]+"-"+Be[e&63|128]+Be[e>>8&255]+"-"+Be[e>>16&255]+Be[e>>24&255]+Be[i&255]+Be[i>>8&255]+Be[i>>16&255]+Be[i>>24&255]).toLowerCase()}function Ge(n,t,e){return Math.max(t,Math.min(e,n))}function vc(n,t){return(n%t+t)%t}function Gp(n,t,e,i,s){return i+(n-t)*(s-i)/(e-t)}function Vp(n,t,e){return n!==t?(e-n)/(t-n):0}function Xs(n,t,e){return(1-e)*n+e*t}function Wp(n,t,e,i){return Xs(n,t,1-Math.exp(-e*i))}function $p(n,t=1){return t-Math.abs(vc(n,t*2)-t)}function Xp(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*(3-2*n))}function qp(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*n*(n*(n*6-15)+10))}function Yp(n,t){return n+Math.floor(Math.random()*(t-n+1))}function jp(n,t){return n+Math.random()*(t-n)}function Zp(n){return n*(.5-Math.random())}function Kp(n){n!==void 0&&(zl=n);let t=zl+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Jp(n){return n*$s}function Qp(n){return n*tr}function Ho(n){return(n&n-1)===0&&n!==0}function tm(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function ia(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function em(n,t,e,i,s){const r=Math.cos,a=Math.sin,o=r(e/2),c=a(e/2),l=r((t+i)/2),d=a((t+i)/2),f=r((t-i)/2),u=a((t-i)/2),h=r((i-t)/2),g=a((i-t)/2);switch(s){case"XYX":n.set(o*d,c*f,c*u,o*l);break;case"YZY":n.set(c*u,o*d,c*f,o*l);break;case"ZXZ":n.set(c*f,c*u,o*d,o*l);break;case"XZX":n.set(o*d,c*g,c*h,o*l);break;case"YXY":n.set(c*h,o*d,c*g,o*l);break;case"ZYZ":n.set(c*g,c*h,o*d,o*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Dn(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function oe(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}const ji={DEG2RAD:$s,RAD2DEG:tr,generateUUID:ei,clamp:Ge,euclideanModulo:vc,mapLinear:Gp,inverseLerp:Vp,lerp:Xs,damp:Wp,pingpong:$p,smoothstep:Xp,smootherstep:qp,randInt:Yp,randFloat:jp,randFloatSpread:Zp,seededRandom:Kp,degToRad:Jp,radToDeg:Qp,isPowerOfTwo:Ho,ceilPowerOfTwo:tm,floorPowerOfTwo:ia,setQuaternionFromProperEuler:em,normalize:oe,denormalize:Dn};class Mt{constructor(t=0,e=0){Mt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(Ge(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const i=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*i-a*s+t.x,this.y=r*s+a*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Kt{constructor(t,e,i,s,r,a,o,c,l){Kt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,a,o,c,l)}set(t,e,i,s,r,a,o,c,l){const d=this.elements;return d[0]=t,d[1]=s,d[2]=o,d[3]=e,d[4]=r,d[5]=c,d[6]=i,d[7]=a,d[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,s=e.elements,r=this.elements,a=i[0],o=i[3],c=i[6],l=i[1],d=i[4],f=i[7],u=i[2],h=i[5],g=i[8],_=s[0],m=s[3],p=s[6],v=s[1],x=s[4],y=s[7],A=s[2],E=s[5],S=s[8];return r[0]=a*_+o*v+c*A,r[3]=a*m+o*x+c*E,r[6]=a*p+o*y+c*S,r[1]=l*_+d*v+f*A,r[4]=l*m+d*x+f*E,r[7]=l*p+d*y+f*S,r[2]=u*_+h*v+g*A,r[5]=u*m+h*x+g*E,r[8]=u*p+h*y+g*S,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],d=t[8];return e*a*d-e*o*l-i*r*d+i*o*c+s*r*l-s*a*c}invert(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],d=t[8],f=d*a-o*l,u=o*c-d*r,h=l*r-a*c,g=e*f+i*u+s*h;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/g;return t[0]=f*_,t[1]=(s*l-d*i)*_,t[2]=(o*i-s*a)*_,t[3]=u*_,t[4]=(d*e-s*c)*_,t[5]=(s*r-o*e)*_,t[6]=h*_,t[7]=(i*c-l*e)*_,t[8]=(a*e-i*r)*_,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,r,a,o){const c=Math.cos(r),l=Math.sin(r);return this.set(i*c,i*l,-i*(c*a+l*o)+a+t,-s*l,s*c,-s*(-l*a+c*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(Xa.makeScale(t,e)),this}rotate(t){return this.premultiply(Xa.makeRotation(-t)),this}translate(t,e){return this.premultiply(Xa.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Xa=new Kt;function jh(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function sa(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function nm(){const n=sa("canvas");return n.style.display="block",n}const Bl={};function qs(n){n in Bl||(Bl[n]=!0,console.warn(n))}const Hl=new Kt().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),Gl=new Kt().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),ur={[ii]:{transfer:Qr,primaries:ta,toReference:n=>n,fromReference:n=>n},[Me]:{transfer:ue,primaries:ta,toReference:n=>n.convertSRGBToLinear(),fromReference:n=>n.convertLinearToSRGB()},[va]:{transfer:Qr,primaries:ea,toReference:n=>n.applyMatrix3(Gl),fromReference:n=>n.applyMatrix3(Hl)},[xc]:{transfer:ue,primaries:ea,toReference:n=>n.convertSRGBToLinear().applyMatrix3(Gl),fromReference:n=>n.applyMatrix3(Hl).convertLinearToSRGB()}},im=new Set([ii,va]),ce={enabled:!0,_workingColorSpace:ii,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(n){if(!im.has(n))throw new Error(`Unsupported working color space, "${n}".`);this._workingColorSpace=n},convert:function(n,t,e){if(this.enabled===!1||t===e||!t||!e)return n;const i=ur[t].toReference,s=ur[e].fromReference;return s(i(n))},fromWorkingColorSpace:function(n,t){return this.convert(n,this._workingColorSpace,t)},toWorkingColorSpace:function(n,t){return this.convert(n,t,this._workingColorSpace)},getPrimaries:function(n){return ur[n].primaries},getTransfer:function(n){return n===gn?Qr:ur[n].transfer}};function xs(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function qa(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let Zi;class Zh{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Zi===void 0&&(Zi=sa("canvas")),Zi.width=t.width,Zi.height=t.height;const i=Zi.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),e=Zi}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=sa("canvas");e.width=t.width,e.height=t.height;const i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);const s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=xs(r[a]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(xs(e[i]/255)*255):e[i]=xs(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let sm=0;class Kh{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:sm++}),this.uuid=ei(),this.data=t,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Ya(s[a].image)):r.push(Ya(s[a]))}else r=Ya(s);i.url=r}return e||(t.images[this.uuid]=i),i}}function Ya(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Zh.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let rm=0;class en extends Ls{constructor(t=en.DEFAULT_IMAGE,e=en.DEFAULT_MAPPING,i=wn,s=wn,r=fn,a=Js,o=Tn,c=Mi,l=en.DEFAULT_ANISOTROPY,d=gn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:rm++}),this.uuid=ei(),this.name="",this.source=new Kh(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new Mt(0,0),this.repeat=new Mt(1,1),this.center=new Mt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Kt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof d=="string"?this.colorSpace=d:(qs("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=d===Gi?Me:gn),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Fh)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Oo:t.x=t.x-Math.floor(t.x);break;case wn:t.x=t.x<0?0:1;break;case Fo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Oo:t.y=t.y-Math.floor(t.y);break;case wn:t.y=t.y<0?0:1;break;case Fo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return qs("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace===Me?Gi:Xh}set encoding(t){qs("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=t===Gi?Me:gn}}en.DEFAULT_IMAGE=null;en.DEFAULT_MAPPING=Fh;en.DEFAULT_ANISOTROPY=1;class De{constructor(t=0,e=0,i=0,s=1){De.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,i=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*i+a[11]*s+a[15]*r,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,s,r;const c=t.elements,l=c[0],d=c[4],f=c[8],u=c[1],h=c[5],g=c[9],_=c[2],m=c[6],p=c[10];if(Math.abs(d-u)<.01&&Math.abs(f-_)<.01&&Math.abs(g-m)<.01){if(Math.abs(d+u)<.1&&Math.abs(f+_)<.1&&Math.abs(g+m)<.1&&Math.abs(l+h+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const x=(l+1)/2,y=(h+1)/2,A=(p+1)/2,E=(d+u)/4,S=(f+_)/4,P=(g+m)/4;return x>y&&x>A?x<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(x),s=E/i,r=S/i):y>A?y<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),i=E/s,r=P/s):A<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(A),i=S/r,s=P/r),this.set(i,s,r,e),this}let v=Math.sqrt((m-g)*(m-g)+(f-_)*(f-_)+(u-d)*(u-d));return Math.abs(v)<.001&&(v=1),this.x=(m-g)/v,this.y=(f-_)/v,this.z=(u-d)/v,this.w=Math.acos((l+h+p-1)/2),this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class am extends Ls{constructor(t=1,e=1,i={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new De(0,0,t,e),this.scissorTest=!1,this.viewport=new De(0,0,t,e);const s={width:t,height:e,depth:1};i.encoding!==void 0&&(qs("THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace."),i.colorSpace=i.encoding===Gi?Me:gn),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:fn,depthBuffer:!0,stencilBuffer:!1,depthTexture:null,samples:0},i),this.texture=new en(s,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=i.generateMipmaps,this.texture.internalFormat=i.internalFormat,this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.depthTexture=i.depthTexture,this.samples=i.samples}setSize(t,e,i=1){(this.width!==t||this.height!==e||this.depth!==i)&&(this.width=t,this.height=e,this.depth=i,this.texture.image.width=t,this.texture.image.height=e,this.texture.image.depth=i,this.dispose()),this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.texture=t.texture.clone(),this.texture.isRenderTargetTexture=!0;const e=Object.assign({},t.texture.image);return this.texture.source=new Kh(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Vi extends am{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}}class Jh extends en{constructor(t=null,e=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=je,this.minFilter=je,this.wrapR=wn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class om extends en{constructor(t=null,e=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=je,this.minFilter=je,this.wrapR=wn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class or{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,r,a,o){let c=i[s+0],l=i[s+1],d=i[s+2],f=i[s+3];const u=r[a+0],h=r[a+1],g=r[a+2],_=r[a+3];if(o===0){t[e+0]=c,t[e+1]=l,t[e+2]=d,t[e+3]=f;return}if(o===1){t[e+0]=u,t[e+1]=h,t[e+2]=g,t[e+3]=_;return}if(f!==_||c!==u||l!==h||d!==g){let m=1-o;const p=c*u+l*h+d*g+f*_,v=p>=0?1:-1,x=1-p*p;if(x>Number.EPSILON){const A=Math.sqrt(x),E=Math.atan2(A,p*v);m=Math.sin(m*E)/A,o=Math.sin(o*E)/A}const y=o*v;if(c=c*m+u*y,l=l*m+h*y,d=d*m+g*y,f=f*m+_*y,m===1-o){const A=1/Math.sqrt(c*c+l*l+d*d+f*f);c*=A,l*=A,d*=A,f*=A}}t[e]=c,t[e+1]=l,t[e+2]=d,t[e+3]=f}static multiplyQuaternionsFlat(t,e,i,s,r,a){const o=i[s],c=i[s+1],l=i[s+2],d=i[s+3],f=r[a],u=r[a+1],h=r[a+2],g=r[a+3];return t[e]=o*g+d*f+c*h-l*u,t[e+1]=c*g+d*u+l*f-o*h,t[e+2]=l*g+d*h+o*u-c*f,t[e+3]=d*g-o*f-c*u-l*h,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const i=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,c=Math.sin,l=o(i/2),d=o(s/2),f=o(r/2),u=c(i/2),h=c(s/2),g=c(r/2);switch(a){case"XYZ":this._x=u*d*f+l*h*g,this._y=l*h*f-u*d*g,this._z=l*d*g+u*h*f,this._w=l*d*f-u*h*g;break;case"YXZ":this._x=u*d*f+l*h*g,this._y=l*h*f-u*d*g,this._z=l*d*g-u*h*f,this._w=l*d*f+u*h*g;break;case"ZXY":this._x=u*d*f-l*h*g,this._y=l*h*f+u*d*g,this._z=l*d*g+u*h*f,this._w=l*d*f-u*h*g;break;case"ZYX":this._x=u*d*f-l*h*g,this._y=l*h*f+u*d*g,this._z=l*d*g-u*h*f,this._w=l*d*f+u*h*g;break;case"YZX":this._x=u*d*f+l*h*g,this._y=l*h*f+u*d*g,this._z=l*d*g-u*h*f,this._w=l*d*f-u*h*g;break;case"XZY":this._x=u*d*f-l*h*g,this._y=l*h*f-u*d*g,this._z=l*d*g+u*h*f,this._w=l*d*f+u*h*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,i=e[0],s=e[4],r=e[8],a=e[1],o=e[5],c=e[9],l=e[2],d=e[6],f=e[10],u=i+o+f;if(u>0){const h=.5/Math.sqrt(u+1);this._w=.25/h,this._x=(d-c)*h,this._y=(r-l)*h,this._z=(a-s)*h}else if(i>o&&i>f){const h=2*Math.sqrt(1+i-o-f);this._w=(d-c)/h,this._x=.25*h,this._y=(s+a)/h,this._z=(r+l)/h}else if(o>f){const h=2*Math.sqrt(1+o-i-f);this._w=(r-l)/h,this._x=(s+a)/h,this._y=.25*h,this._z=(c+d)/h}else{const h=2*Math.sqrt(1+f-i-o);this._w=(a-s)/h,this._x=(r+l)/h,this._y=(c+d)/h,this._z=.25*h}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<Number.EPSILON?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Ge(this.dot(t),-1,1)))}rotateTowards(t,e){const i=this.angleTo(t);if(i===0)return this;const s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const i=t._x,s=t._y,r=t._z,a=t._w,o=e._x,c=e._y,l=e._z,d=e._w;return this._x=i*d+a*o+s*l-r*c,this._y=s*d+a*c+r*o-i*l,this._z=r*d+a*l+i*c-s*o,this._w=a*d-i*o-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const i=this._x,s=this._y,r=this._z,a=this._w;let o=a*t._w+i*t._x+s*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=i,this._y=s,this._z=r,this;const c=1-o*o;if(c<=Number.EPSILON){const h=1-e;return this._w=h*a+e*this._w,this._x=h*i+e*this._x,this._y=h*s+e*this._y,this._z=h*r+e*this._z,this.normalize(),this}const l=Math.sqrt(c),d=Math.atan2(l,o),f=Math.sin((1-e)*d)/l,u=Math.sin(e*d)/l;return this._w=a*f+this._w*u,this._x=i*f+this._x*u,this._y=s*f+this._y*u,this._z=r*f+this._z*u,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){const t=Math.random(),e=Math.sqrt(1-t),i=Math.sqrt(t),s=2*Math.PI*Math.random(),r=2*Math.PI*Math.random();return this.set(e*Math.cos(s),i*Math.sin(r),i*Math.cos(r),e*Math.sin(s))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class D{constructor(t=0,e=0,i=0){D.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Vl.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Vl.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*s,this.y=r[1]*e+r[4]*i+r[7]*s,this.z=r[2]*e+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,i=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(t){const e=this.x,i=this.y,s=this.z,r=t.x,a=t.y,o=t.z,c=t.w,l=2*(a*s-o*i),d=2*(o*e-r*s),f=2*(r*i-a*e);return this.x=e+c*l+a*f-o*d,this.y=i+c*d+o*l-r*f,this.z=s+c*f+r*d-a*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s,this.y=r[1]*e+r[5]*i+r[9]*s,this.z=r[2]*e+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const i=t.x,s=t.y,r=t.z,a=e.x,o=e.y,c=e.z;return this.x=s*c-r*o,this.y=r*a-i*c,this.z=i*o-s*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return ja.copy(this).projectOnVector(t),this.sub(ja)}reflect(t){return this.sub(ja.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(Ge(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){const s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=(Math.random()-.5)*2,e=Math.random()*Math.PI*2,i=Math.sqrt(1-t**2);return this.x=i*Math.cos(e),this.y=i*Math.sin(e),this.z=t,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const ja=new D,Vl=new or;class $i{constructor(t=new D(1/0,1/0,1/0),e=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(xn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(xn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const i=xn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const i=t.geometry;if(i!==void 0){const r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,xn):xn.fromBufferAttribute(r,a),xn.applyMatrix4(t.matrixWorld),this.expandByPoint(xn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),fr.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),fr.copy(i.boundingBox)),fr.applyMatrix4(t.matrixWorld),this.union(fr)}const s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return!(t.x<this.min.x||t.x>this.max.x||t.y<this.min.y||t.y>this.max.y||t.z<this.min.z||t.z>this.max.z)}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return!(t.max.x<this.min.x||t.min.x>this.max.x||t.max.y<this.min.y||t.min.y>this.max.y||t.max.z<this.min.z||t.min.z>this.max.z)}intersectsSphere(t){return this.clampPoint(t.center,xn),xn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Ns),pr.subVectors(this.max,Ns),Ki.subVectors(t.a,Ns),Ji.subVectors(t.b,Ns),Qi.subVectors(t.c,Ns),ri.subVectors(Ji,Ki),ai.subVectors(Qi,Ji),Li.subVectors(Ki,Qi);let e=[0,-ri.z,ri.y,0,-ai.z,ai.y,0,-Li.z,Li.y,ri.z,0,-ri.x,ai.z,0,-ai.x,Li.z,0,-Li.x,-ri.y,ri.x,0,-ai.y,ai.x,0,-Li.y,Li.x,0];return!Za(e,Ki,Ji,Qi,pr)||(e=[1,0,0,0,1,0,0,0,1],!Za(e,Ki,Ji,Qi,pr))?!1:(mr.crossVectors(ri,ai),e=[mr.x,mr.y,mr.z],Za(e,Ki,Ji,Qi,pr))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,xn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(xn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Hn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Hn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Hn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Hn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Hn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Hn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Hn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Hn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Hn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const Hn=[new D,new D,new D,new D,new D,new D,new D,new D],xn=new D,fr=new $i,Ki=new D,Ji=new D,Qi=new D,ri=new D,ai=new D,Li=new D,Ns=new D,pr=new D,mr=new D,Ii=new D;function Za(n,t,e,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){Ii.fromArray(n,r);const o=s.x*Math.abs(Ii.x)+s.y*Math.abs(Ii.y)+s.z*Math.abs(Ii.z),c=t.dot(Ii),l=e.dot(Ii),d=i.dot(Ii);if(Math.max(-Math.max(c,l,d),Math.min(c,l,d))>o)return!1}return!0}const cm=new $i,ks=new D,Ka=new D;class yc{constructor(t=new D,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const i=this.center;e!==void 0?i.copy(e):cm.setFromPoints(t).getCenter(i);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;ks.subVectors(t,this.center);const e=ks.lengthSq();if(e>this.radius*this.radius){const i=Math.sqrt(e),s=(i-this.radius)*.5;this.center.addScaledVector(ks,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Ka.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(ks.copy(t.center).add(Ka)),this.expandByPoint(ks.copy(t.center).sub(Ka))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const Gn=new D,Ja=new D,gr=new D,oi=new D,Qa=new D,_r=new D,to=new D;class Qh{constructor(t=new D,e=new D(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Gn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Gn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Gn.copy(this.origin).addScaledVector(this.direction,e),Gn.distanceToSquared(t))}distanceSqToSegment(t,e,i,s){Ja.copy(t).add(e).multiplyScalar(.5),gr.copy(e).sub(t).normalize(),oi.copy(this.origin).sub(Ja);const r=t.distanceTo(e)*.5,a=-this.direction.dot(gr),o=oi.dot(this.direction),c=-oi.dot(gr),l=oi.lengthSq(),d=Math.abs(1-a*a);let f,u,h,g;if(d>0)if(f=a*c-o,u=a*o-c,g=r*d,f>=0)if(u>=-g)if(u<=g){const _=1/d;f*=_,u*=_,h=f*(f+a*u+2*o)+u*(a*f+u+2*c)+l}else u=r,f=Math.max(0,-(a*u+o)),h=-f*f+u*(u+2*c)+l;else u=-r,f=Math.max(0,-(a*u+o)),h=-f*f+u*(u+2*c)+l;else u<=-g?(f=Math.max(0,-(-a*r+o)),u=f>0?-r:Math.min(Math.max(-r,-c),r),h=-f*f+u*(u+2*c)+l):u<=g?(f=0,u=Math.min(Math.max(-r,-c),r),h=u*(u+2*c)+l):(f=Math.max(0,-(a*r+o)),u=f>0?r:Math.min(Math.max(-r,-c),r),h=-f*f+u*(u+2*c)+l);else u=a>0?-r:r,f=Math.max(0,-(a*u+o)),h=-f*f+u*(u+2*c)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(Ja).addScaledVector(gr,u),h}intersectSphere(t,e){Gn.subVectors(t.center,this.origin);const i=Gn.dot(this.direction),s=Gn.dot(Gn)-i*i,r=t.radius*t.radius;if(s>r)return null;const a=Math.sqrt(r-s),o=i-a,c=i+a;return c<0?null:o<0?this.at(c,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){const i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,s,r,a,o,c;const l=1/this.direction.x,d=1/this.direction.y,f=1/this.direction.z,u=this.origin;return l>=0?(i=(t.min.x-u.x)*l,s=(t.max.x-u.x)*l):(i=(t.max.x-u.x)*l,s=(t.min.x-u.x)*l),d>=0?(r=(t.min.y-u.y)*d,a=(t.max.y-u.y)*d):(r=(t.max.y-u.y)*d,a=(t.min.y-u.y)*d),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),f>=0?(o=(t.min.z-u.z)*f,c=(t.max.z-u.z)*f):(o=(t.max.z-u.z)*f,c=(t.min.z-u.z)*f),i>c||o>s)||((o>i||i!==i)&&(i=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(i>=0?i:s,e)}intersectsBox(t){return this.intersectBox(t,Gn)!==null}intersectTriangle(t,e,i,s,r){Qa.subVectors(e,t),_r.subVectors(i,t),to.crossVectors(Qa,_r);let a=this.direction.dot(to),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;oi.subVectors(this.origin,t);const c=o*this.direction.dot(_r.crossVectors(oi,_r));if(c<0)return null;const l=o*this.direction.dot(Qa.cross(oi));if(l<0||c+l>a)return null;const d=-o*oi.dot(to);return d<0?null:this.at(d/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Te{constructor(t,e,i,s,r,a,o,c,l,d,f,u,h,g,_,m){Te.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,a,o,c,l,d,f,u,h,g,_,m)}set(t,e,i,s,r,a,o,c,l,d,f,u,h,g,_,m){const p=this.elements;return p[0]=t,p[4]=e,p[8]=i,p[12]=s,p[1]=r,p[5]=a,p[9]=o,p[13]=c,p[2]=l,p[6]=d,p[10]=f,p[14]=u,p[3]=h,p[7]=g,p[11]=_,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Te().fromArray(this.elements)}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){const e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,i=t.elements,s=1/ts.setFromMatrixColumn(t,0).length(),r=1/ts.setFromMatrixColumn(t,1).length(),a=1/ts.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*a,e[9]=i[9]*a,e[10]=i[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,i=t.x,s=t.y,r=t.z,a=Math.cos(i),o=Math.sin(i),c=Math.cos(s),l=Math.sin(s),d=Math.cos(r),f=Math.sin(r);if(t.order==="XYZ"){const u=a*d,h=a*f,g=o*d,_=o*f;e[0]=c*d,e[4]=-c*f,e[8]=l,e[1]=h+g*l,e[5]=u-_*l,e[9]=-o*c,e[2]=_-u*l,e[6]=g+h*l,e[10]=a*c}else if(t.order==="YXZ"){const u=c*d,h=c*f,g=l*d,_=l*f;e[0]=u+_*o,e[4]=g*o-h,e[8]=a*l,e[1]=a*f,e[5]=a*d,e[9]=-o,e[2]=h*o-g,e[6]=_+u*o,e[10]=a*c}else if(t.order==="ZXY"){const u=c*d,h=c*f,g=l*d,_=l*f;e[0]=u-_*o,e[4]=-a*f,e[8]=g+h*o,e[1]=h+g*o,e[5]=a*d,e[9]=_-u*o,e[2]=-a*l,e[6]=o,e[10]=a*c}else if(t.order==="ZYX"){const u=a*d,h=a*f,g=o*d,_=o*f;e[0]=c*d,e[4]=g*l-h,e[8]=u*l+_,e[1]=c*f,e[5]=_*l+u,e[9]=h*l-g,e[2]=-l,e[6]=o*c,e[10]=a*c}else if(t.order==="YZX"){const u=a*c,h=a*l,g=o*c,_=o*l;e[0]=c*d,e[4]=_-u*f,e[8]=g*f+h,e[1]=f,e[5]=a*d,e[9]=-o*d,e[2]=-l*d,e[6]=h*f+g,e[10]=u-_*f}else if(t.order==="XZY"){const u=a*c,h=a*l,g=o*c,_=o*l;e[0]=c*d,e[4]=-f,e[8]=l*d,e[1]=u*f+_,e[5]=a*d,e[9]=h*f-g,e[2]=g*f-h,e[6]=o*d,e[10]=_*f+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(lm,t,dm)}lookAt(t,e,i){const s=this.elements;return sn.subVectors(t,e),sn.lengthSq()===0&&(sn.z=1),sn.normalize(),ci.crossVectors(i,sn),ci.lengthSq()===0&&(Math.abs(i.z)===1?sn.x+=1e-4:sn.z+=1e-4,sn.normalize(),ci.crossVectors(i,sn)),ci.normalize(),xr.crossVectors(sn,ci),s[0]=ci.x,s[4]=xr.x,s[8]=sn.x,s[1]=ci.y,s[5]=xr.y,s[9]=sn.y,s[2]=ci.z,s[6]=xr.z,s[10]=sn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,s=e.elements,r=this.elements,a=i[0],o=i[4],c=i[8],l=i[12],d=i[1],f=i[5],u=i[9],h=i[13],g=i[2],_=i[6],m=i[10],p=i[14],v=i[3],x=i[7],y=i[11],A=i[15],E=s[0],S=s[4],P=s[8],M=s[12],T=s[1],N=s[5],V=s[9],nt=s[13],I=s[2],O=s[6],$=s[10],Y=s[14],q=s[3],X=s[7],J=s[11],et=s[15];return r[0]=a*E+o*T+c*I+l*q,r[4]=a*S+o*N+c*O+l*X,r[8]=a*P+o*V+c*$+l*J,r[12]=a*M+o*nt+c*Y+l*et,r[1]=d*E+f*T+u*I+h*q,r[5]=d*S+f*N+u*O+h*X,r[9]=d*P+f*V+u*$+h*J,r[13]=d*M+f*nt+u*Y+h*et,r[2]=g*E+_*T+m*I+p*q,r[6]=g*S+_*N+m*O+p*X,r[10]=g*P+_*V+m*$+p*J,r[14]=g*M+_*nt+m*Y+p*et,r[3]=v*E+x*T+y*I+A*q,r[7]=v*S+x*N+y*O+A*X,r[11]=v*P+x*V+y*$+A*J,r[15]=v*M+x*nt+y*Y+A*et,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[4],s=t[8],r=t[12],a=t[1],o=t[5],c=t[9],l=t[13],d=t[2],f=t[6],u=t[10],h=t[14],g=t[3],_=t[7],m=t[11],p=t[15];return g*(+r*c*f-s*l*f-r*o*u+i*l*u+s*o*h-i*c*h)+_*(+e*c*h-e*l*u+r*a*u-s*a*h+s*l*d-r*c*d)+m*(+e*l*f-e*o*h-r*a*f+i*a*h+r*o*d-i*l*d)+p*(-s*o*d-e*c*f+e*o*u+s*a*f-i*a*u+i*c*d)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],d=t[8],f=t[9],u=t[10],h=t[11],g=t[12],_=t[13],m=t[14],p=t[15],v=f*m*l-_*u*l+_*c*h-o*m*h-f*c*p+o*u*p,x=g*u*l-d*m*l-g*c*h+a*m*h+d*c*p-a*u*p,y=d*_*l-g*f*l+g*o*h-a*_*h-d*o*p+a*f*p,A=g*f*c-d*_*c-g*o*u+a*_*u+d*o*m-a*f*m,E=e*v+i*x+s*y+r*A;if(E===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const S=1/E;return t[0]=v*S,t[1]=(_*u*r-f*m*r-_*s*h+i*m*h+f*s*p-i*u*p)*S,t[2]=(o*m*r-_*c*r+_*s*l-i*m*l-o*s*p+i*c*p)*S,t[3]=(f*c*r-o*u*r-f*s*l+i*u*l+o*s*h-i*c*h)*S,t[4]=x*S,t[5]=(d*m*r-g*u*r+g*s*h-e*m*h-d*s*p+e*u*p)*S,t[6]=(g*c*r-a*m*r-g*s*l+e*m*l+a*s*p-e*c*p)*S,t[7]=(a*u*r-d*c*r+d*s*l-e*u*l-a*s*h+e*c*h)*S,t[8]=y*S,t[9]=(g*f*r-d*_*r-g*i*h+e*_*h+d*i*p-e*f*p)*S,t[10]=(a*_*r-g*o*r+g*i*l-e*_*l-a*i*p+e*o*p)*S,t[11]=(d*o*r-a*f*r-d*i*l+e*f*l+a*i*h-e*o*h)*S,t[12]=A*S,t[13]=(d*_*s-g*f*s+g*i*u-e*_*u-d*i*m+e*f*m)*S,t[14]=(g*o*s-a*_*s-g*i*c+e*_*c+a*i*m-e*o*m)*S,t[15]=(a*f*s-d*o*s+d*i*c-e*f*c-a*i*u+e*o*u)*S,this}scale(t){const e=this.elements,i=t.x,s=t.y,r=t.z;return e[0]*=i,e[4]*=s,e[8]*=r,e[1]*=i,e[5]*=s,e[9]*=r,e[2]*=i,e[6]*=s,e[10]*=r,e[3]*=i,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const i=Math.cos(e),s=Math.sin(e),r=1-i,a=t.x,o=t.y,c=t.z,l=r*a,d=r*o;return this.set(l*a+i,l*o-s*c,l*c+s*o,0,l*o+s*c,d*o+i,d*c-s*a,0,l*c-s*o,d*c+s*a,r*c*c+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,r,a){return this.set(1,i,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){const s=this.elements,r=e._x,a=e._y,o=e._z,c=e._w,l=r+r,d=a+a,f=o+o,u=r*l,h=r*d,g=r*f,_=a*d,m=a*f,p=o*f,v=c*l,x=c*d,y=c*f,A=i.x,E=i.y,S=i.z;return s[0]=(1-(_+p))*A,s[1]=(h+y)*A,s[2]=(g-x)*A,s[3]=0,s[4]=(h-y)*E,s[5]=(1-(u+p))*E,s[6]=(m+v)*E,s[7]=0,s[8]=(g+x)*S,s[9]=(m-v)*S,s[10]=(1-(u+_))*S,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){const s=this.elements;let r=ts.set(s[0],s[1],s[2]).length();const a=ts.set(s[4],s[5],s[6]).length(),o=ts.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],vn.copy(this);const l=1/r,d=1/a,f=1/o;return vn.elements[0]*=l,vn.elements[1]*=l,vn.elements[2]*=l,vn.elements[4]*=d,vn.elements[5]*=d,vn.elements[6]*=d,vn.elements[8]*=f,vn.elements[9]*=f,vn.elements[10]*=f,e.setFromRotationMatrix(vn),i.x=r,i.y=a,i.z=o,this}makePerspective(t,e,i,s,r,a,o=Jn){const c=this.elements,l=2*r/(e-t),d=2*r/(i-s),f=(e+t)/(e-t),u=(i+s)/(i-s);let h,g;if(o===Jn)h=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(o===na)h=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=l,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=d,c[9]=u,c[13]=0,c[2]=0,c[6]=0,c[10]=h,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,s,r,a,o=Jn){const c=this.elements,l=1/(e-t),d=1/(i-s),f=1/(a-r),u=(e+t)*l,h=(i+s)*d;let g,_;if(o===Jn)g=(a+r)*f,_=-2*f;else if(o===na)g=r*f,_=-1*f;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-u,c[1]=0,c[5]=2*d,c[9]=0,c[13]=-h,c[2]=0,c[6]=0,c[10]=_,c[14]=-g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}}const ts=new D,vn=new Te,lm=new D(0,0,0),dm=new D(1,1,1),ci=new D,xr=new D,sn=new D,Wl=new Te,$l=new or;class ya{constructor(t=0,e=0,i=0,s=ya.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){const s=t.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],d=s[9],f=s[2],u=s[6],h=s[10];switch(e){case"XYZ":this._y=Math.asin(Ge(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-d,h),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Ge(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(o,h),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ge(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-f,h),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-Ge(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(u,h),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(Ge(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-d,l),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(o,h));break;case"XZY":this._z=Math.asin(-Ge(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-d,h),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Wl.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Wl,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return $l.setFromEuler(this),this.setFromQuaternion($l,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}ya.DEFAULT_ORDER="XYZ";class Mc{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let hm=0;const Xl=new D,es=new or,Vn=new Te,vr=new D,Os=new D,um=new D,fm=new or,ql=new D(1,0,0),Yl=new D(0,1,0),jl=new D(0,0,1),pm={type:"added"},mm={type:"removed"};class Ue extends Ls{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:hm++}),this.uuid=ei(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Ue.DEFAULT_UP.clone();const t=new D,e=new ya,i=new or,s=new D(1,1,1);function r(){i.setFromEuler(e,!1)}function a(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Te},normalMatrix:{value:new Kt}}),this.matrix=new Te,this.matrixWorld=new Te,this.matrixAutoUpdate=Ue.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Ue.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Mc,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return es.setFromAxisAngle(t,e),this.quaternion.multiply(es),this}rotateOnWorldAxis(t,e){return es.setFromAxisAngle(t,e),this.quaternion.premultiply(es),this}rotateX(t){return this.rotateOnAxis(ql,t)}rotateY(t){return this.rotateOnAxis(Yl,t)}rotateZ(t){return this.rotateOnAxis(jl,t)}translateOnAxis(t,e){return Xl.copy(t).applyQuaternion(this.quaternion),this.position.add(Xl.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(ql,t)}translateY(t){return this.translateOnAxis(Yl,t)}translateZ(t){return this.translateOnAxis(jl,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Vn.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?vr.copy(t):vr.set(t,e,i);const s=this.parent;this.updateWorldMatrix(!0,!1),Os.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Vn.lookAt(Os,vr,this.up):Vn.lookAt(vr,Os,this.up),this.quaternion.setFromRotationMatrix(Vn),s&&(Vn.extractRotation(s.matrixWorld),es.setFromRotationMatrix(Vn),this.quaternion.premultiply(es.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.parent!==null&&t.parent.remove(t),t.parent=this,this.children.push(t),t.dispatchEvent(pm)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(mm)),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Vn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Vn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Vn),this.add(t),t.updateWorldMatrix(!1,!0),this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){const a=this.children[i].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Os,t,um),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Os,fm,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let i=0,s=e.length;i<s;i++){const r=e[i];(r.matrixWorldAutoUpdate===!0||t===!0)&&r.updateMatrixWorld(t)}}updateWorldMatrix(t,e){const i=this.parent;if(t===!0&&i!==null&&i.matrixWorldAutoUpdate===!0&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),e===!0){const s=this.children;for(let r=0,a=s.length;r<a;r++){const o=s[r];o.matrixWorldAutoUpdate===!0&&o.updateWorldMatrix(!1,!0)}}}toJSON(t){const e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),s.maxGeometryCount=this._maxGeometryCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const c=o.shapes;if(Array.isArray(c))for(let l=0,d=c.length;l<d;l++){const f=c[l];r(t.shapes,f)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(t.materials,this.material[c]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const c=this.animations[o];s.animations.push(r(t.animations,c))}}if(e){const o=a(t.geometries),c=a(t.materials),l=a(t.textures),d=a(t.images),f=a(t.shapes),u=a(t.skeletons),h=a(t.animations),g=a(t.nodes);o.length>0&&(i.geometries=o),c.length>0&&(i.materials=c),l.length>0&&(i.textures=l),d.length>0&&(i.images=d),f.length>0&&(i.shapes=f),u.length>0&&(i.skeletons=u),h.length>0&&(i.animations=h),g.length>0&&(i.nodes=g)}return i.object=s,i;function a(o){const c=[];for(const l in o){const d=o[l];delete d.metadata,c.push(d)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){const s=t.children[i];this.add(s.clone())}return this}}Ue.DEFAULT_UP=new D(0,1,0);Ue.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ue.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const yn=new D,Wn=new D,eo=new D,$n=new D,ns=new D,is=new D,Zl=new D,no=new D,io=new D,so=new D;let yr=!1;class pn{constructor(t=new D,e=new D,i=new D){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,s){s.subVectors(i,e),yn.subVectors(t,e),s.cross(yn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,i,s,r){yn.subVectors(s,e),Wn.subVectors(i,e),eo.subVectors(t,e);const a=yn.dot(yn),o=yn.dot(Wn),c=yn.dot(eo),l=Wn.dot(Wn),d=Wn.dot(eo),f=a*l-o*o;if(f===0)return r.set(0,0,0),null;const u=1/f,h=(l*c-o*d)*u,g=(a*d-o*c)*u;return r.set(1-h-g,g,h)}static containsPoint(t,e,i,s){return this.getBarycoord(t,e,i,s,$n)===null?!1:$n.x>=0&&$n.y>=0&&$n.x+$n.y<=1}static getUV(t,e,i,s,r,a,o,c){return yr===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),yr=!0),this.getInterpolation(t,e,i,s,r,a,o,c)}static getInterpolation(t,e,i,s,r,a,o,c){return this.getBarycoord(t,e,i,s,$n)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,$n.x),c.addScaledVector(a,$n.y),c.addScaledVector(o,$n.z),c)}static isFrontFacing(t,e,i,s){return yn.subVectors(i,e),Wn.subVectors(t,e),yn.cross(Wn).dot(s)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,s){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,i,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return yn.subVectors(this.c,this.b),Wn.subVectors(this.a,this.b),yn.cross(Wn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return pn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return pn.getBarycoord(t,this.a,this.b,this.c,e)}getUV(t,e,i,s,r){return yr===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),yr=!0),pn.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}getInterpolation(t,e,i,s,r){return pn.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}containsPoint(t){return pn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return pn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const i=this.a,s=this.b,r=this.c;let a,o;ns.subVectors(s,i),is.subVectors(r,i),no.subVectors(t,i);const c=ns.dot(no),l=is.dot(no);if(c<=0&&l<=0)return e.copy(i);io.subVectors(t,s);const d=ns.dot(io),f=is.dot(io);if(d>=0&&f<=d)return e.copy(s);const u=c*f-d*l;if(u<=0&&c>=0&&d<=0)return a=c/(c-d),e.copy(i).addScaledVector(ns,a);so.subVectors(t,r);const h=ns.dot(so),g=is.dot(so);if(g>=0&&h<=g)return e.copy(r);const _=h*l-c*g;if(_<=0&&l>=0&&g<=0)return o=l/(l-g),e.copy(i).addScaledVector(is,o);const m=d*g-h*f;if(m<=0&&f-d>=0&&h-g>=0)return Zl.subVectors(r,s),o=(f-d)/(f-d+(h-g)),e.copy(s).addScaledVector(Zl,o);const p=1/(m+_+u);return a=_*p,o=u*p,e.copy(i).addScaledVector(ns,a).addScaledVector(is,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const tu={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},li={h:0,s:0,l:0},Mr={h:0,s:0,l:0};function ro(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}class wt{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Me){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ce.toWorkingColorSpace(this,e),this}setRGB(t,e,i,s=ce.workingColorSpace){return this.r=t,this.g=e,this.b=i,ce.toWorkingColorSpace(this,s),this}setHSL(t,e,i,s=ce.workingColorSpace){if(t=vc(t,1),e=Ge(e,0,1),i=Ge(i,0,1),e===0)this.r=this.g=this.b=i;else{const r=i<=.5?i*(1+e):i+e-i*e,a=2*i-r;this.r=ro(a,r,t+1/3),this.g=ro(a,r,t),this.b=ro(a,r,t-1/3)}return ce.toWorkingColorSpace(this,s),this}setStyle(t,e=Me){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Me){const i=tu[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=xs(t.r),this.g=xs(t.g),this.b=xs(t.b),this}copyLinearToSRGB(t){return this.r=qa(t.r),this.g=qa(t.g),this.b=qa(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Me){return ce.fromWorkingColorSpace(He.copy(this),t),Math.round(Ge(He.r*255,0,255))*65536+Math.round(Ge(He.g*255,0,255))*256+Math.round(Ge(He.b*255,0,255))}getHexString(t=Me){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ce.workingColorSpace){ce.fromWorkingColorSpace(He.copy(this),e);const i=He.r,s=He.g,r=He.b,a=Math.max(i,s,r),o=Math.min(i,s,r);let c,l;const d=(o+a)/2;if(o===a)c=0,l=0;else{const f=a-o;switch(l=d<=.5?f/(a+o):f/(2-a-o),a){case i:c=(s-r)/f+(s<r?6:0);break;case s:c=(r-i)/f+2;break;case r:c=(i-s)/f+4;break}c/=6}return t.h=c,t.s=l,t.l=d,t}getRGB(t,e=ce.workingColorSpace){return ce.fromWorkingColorSpace(He.copy(this),e),t.r=He.r,t.g=He.g,t.b=He.b,t}getStyle(t=Me){ce.fromWorkingColorSpace(He.copy(this),t);const e=He.r,i=He.g,s=He.b;return t!==Me?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,e,i){return this.getHSL(li),this.setHSL(li.h+t,li.s+e,li.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(li),t.getHSL(Mr);const i=Xs(li.h,Mr.h,e),s=Xs(li.s,Mr.s,e),r=Xs(li.l,Mr.l,e);return this.setHSL(i,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,i=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*s,this.g=r[1]*e+r[4]*i+r[7]*s,this.b=r[2]*e+r[5]*i+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const He=new wt;wt.NAMES=tu;let gm=0;class Is extends Ls{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:gm++}),this.uuid=ei(),this.name="",this.type="Material",this.blending=_s,this.side=Ti,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Do,this.blendDst=Uo,this.blendEquation=Oi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new wt(0,0,0),this.blendAlpha=0,this.depthFunc=Jr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ol,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Yi,this.stencilZFail=Yi,this.stencilZPass=Yi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==_s&&(i.blending=this.blending),this.side!==Ti&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==Do&&(i.blendSrc=this.blendSrc),this.blendDst!==Uo&&(i.blendDst=this.blendDst),this.blendEquation!==Oi&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Jr&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Ol&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Yi&&(i.stencilFail=this.stencilFail),this.stencilZFail!==Yi&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==Yi&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){const a=[];for(const o in r){const c=r[o];delete c.metadata,a.push(c)}return a}if(e){const r=s(t.textures),a=s(t.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let i=null;if(e!==null){const s=e.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class Ie extends Is{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new wt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=kh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Ee=new D,Sr=new Mt;class _n{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=zo,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=_i,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}get updateRange(){return console.warn("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)Sr.fromBufferAttribute(this,e),Sr.applyMatrix3(t),this.setXY(e,Sr.x,Sr.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Ee.fromBufferAttribute(this,e),Ee.applyMatrix3(t),this.setXYZ(e,Ee.x,Ee.y,Ee.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Ee.fromBufferAttribute(this,e),Ee.applyMatrix4(t),this.setXYZ(e,Ee.x,Ee.y,Ee.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Ee.fromBufferAttribute(this,e),Ee.applyNormalMatrix(t),this.setXYZ(e,Ee.x,Ee.y,Ee.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Ee.fromBufferAttribute(this,e),Ee.transformDirection(t),this.setXYZ(e,Ee.x,Ee.y,Ee.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=Dn(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=oe(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Dn(e,this.array)),e}setX(t,e){return this.normalized&&(e=oe(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Dn(e,this.array)),e}setY(t,e){return this.normalized&&(e=oe(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Dn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=oe(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Dn(e,this.array)),e}setW(t,e){return this.normalized&&(e=oe(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=oe(e,this.array),i=oe(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=oe(e,this.array),i=oe(i,this.array),s=oe(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t*=this.itemSize,this.normalized&&(e=oe(e,this.array),i=oe(i,this.array),s=oe(s,this.array),r=oe(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==zo&&(t.usage=this.usage),t}}class eu extends _n{constructor(t,e,i){super(new Uint16Array(t),e,i)}}class nu extends _n{constructor(t,e,i){super(new Uint32Array(t),e,i)}}class re extends _n{constructor(t,e,i){super(new Float32Array(t),e,i)}}let _m=0;const hn=new Te,ao=new Ue,ss=new D,rn=new $i,Fs=new $i,Pe=new D;class Fe extends Ls{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:_m++}),this.uuid=ei(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(jh(t)?nu:eu)(t,1):this.index=t,this}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const r=new Kt().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return hn.makeRotationFromQuaternion(t),this.applyMatrix4(hn),this}rotateX(t){return hn.makeRotationX(t),this.applyMatrix4(hn),this}rotateY(t){return hn.makeRotationY(t),this.applyMatrix4(hn),this}rotateZ(t){return hn.makeRotationZ(t),this.applyMatrix4(hn),this}translate(t,e,i){return hn.makeTranslation(t,e,i),this.applyMatrix4(hn),this}scale(t,e,i){return hn.makeScale(t,e,i),this.applyMatrix4(hn),this}lookAt(t){return ao.lookAt(t),ao.updateMatrix(),this.applyMatrix4(ao.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ss).negate(),this.translate(ss.x,ss.y,ss.z),this}setFromPoints(t){const e=[];for(let i=0,s=t.length;i<s;i++){const r=t[i];e.push(r.x,r.y,r.z||0)}return this.setAttribute("position",new re(e,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new $i);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){const r=e[i];rn.setFromBufferAttribute(r),this.morphTargetsRelative?(Pe.addVectors(this.boundingBox.min,rn.min),this.boundingBox.expandByPoint(Pe),Pe.addVectors(this.boundingBox.max,rn.max),this.boundingBox.expandByPoint(Pe)):(this.boundingBox.expandByPoint(rn.min),this.boundingBox.expandByPoint(rn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new yc);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingSphere.set(new D,1/0);return}if(t){const i=this.boundingSphere.center;if(rn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){const o=e[r];Fs.setFromBufferAttribute(o),this.morphTargetsRelative?(Pe.addVectors(rn.min,Fs.min),rn.expandByPoint(Pe),Pe.addVectors(rn.max,Fs.max),rn.expandByPoint(Pe)):(rn.expandByPoint(Fs.min),rn.expandByPoint(Fs.max))}rn.getCenter(i);let s=0;for(let r=0,a=t.count;r<a;r++)Pe.fromBufferAttribute(t,r),s=Math.max(s,i.distanceToSquared(Pe));if(e)for(let r=0,a=e.length;r<a;r++){const o=e[r],c=this.morphTargetsRelative;for(let l=0,d=o.count;l<d;l++)Pe.fromBufferAttribute(o,l),c&&(ss.fromBufferAttribute(t,l),Pe.add(ss)),s=Math.max(s,i.distanceToSquared(Pe))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=t.array,s=e.position.array,r=e.normal.array,a=e.uv.array,o=s.length/3;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new _n(new Float32Array(4*o),4));const c=this.getAttribute("tangent").array,l=[],d=[];for(let T=0;T<o;T++)l[T]=new D,d[T]=new D;const f=new D,u=new D,h=new D,g=new Mt,_=new Mt,m=new Mt,p=new D,v=new D;function x(T,N,V){f.fromArray(s,T*3),u.fromArray(s,N*3),h.fromArray(s,V*3),g.fromArray(a,T*2),_.fromArray(a,N*2),m.fromArray(a,V*2),u.sub(f),h.sub(f),_.sub(g),m.sub(g);const nt=1/(_.x*m.y-m.x*_.y);isFinite(nt)&&(p.copy(u).multiplyScalar(m.y).addScaledVector(h,-_.y).multiplyScalar(nt),v.copy(h).multiplyScalar(_.x).addScaledVector(u,-m.x).multiplyScalar(nt),l[T].add(p),l[N].add(p),l[V].add(p),d[T].add(v),d[N].add(v),d[V].add(v))}let y=this.groups;y.length===0&&(y=[{start:0,count:i.length}]);for(let T=0,N=y.length;T<N;++T){const V=y[T],nt=V.start,I=V.count;for(let O=nt,$=nt+I;O<$;O+=3)x(i[O+0],i[O+1],i[O+2])}const A=new D,E=new D,S=new D,P=new D;function M(T){S.fromArray(r,T*3),P.copy(S);const N=l[T];A.copy(N),A.sub(S.multiplyScalar(S.dot(N))).normalize(),E.crossVectors(P,N);const nt=E.dot(d[T])<0?-1:1;c[T*4]=A.x,c[T*4+1]=A.y,c[T*4+2]=A.z,c[T*4+3]=nt}for(let T=0,N=y.length;T<N;++T){const V=y[T],nt=V.start,I=V.count;for(let O=nt,$=nt+I;O<$;O+=3)M(i[O+0]),M(i[O+1]),M(i[O+2])}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new _n(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let u=0,h=i.count;u<h;u++)i.setXYZ(u,0,0,0);const s=new D,r=new D,a=new D,o=new D,c=new D,l=new D,d=new D,f=new D;if(t)for(let u=0,h=t.count;u<h;u+=3){const g=t.getX(u+0),_=t.getX(u+1),m=t.getX(u+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,_),a.fromBufferAttribute(e,m),d.subVectors(a,r),f.subVectors(s,r),d.cross(f),o.fromBufferAttribute(i,g),c.fromBufferAttribute(i,_),l.fromBufferAttribute(i,m),o.add(d),c.add(d),l.add(d),i.setXYZ(g,o.x,o.y,o.z),i.setXYZ(_,c.x,c.y,c.z),i.setXYZ(m,l.x,l.y,l.z)}else for(let u=0,h=e.count;u<h;u+=3)s.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),a.fromBufferAttribute(e,u+2),d.subVectors(a,r),f.subVectors(s,r),d.cross(f),i.setXYZ(u+0,d.x,d.y,d.z),i.setXYZ(u+1,d.x,d.y,d.z),i.setXYZ(u+2,d.x,d.y,d.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Pe.fromBufferAttribute(t,e),Pe.normalize(),t.setXYZ(e,Pe.x,Pe.y,Pe.z)}toNonIndexed(){function t(o,c){const l=o.array,d=o.itemSize,f=o.normalized,u=new l.constructor(c.length*d);let h=0,g=0;for(let _=0,m=c.length;_<m;_++){o.isInterleavedBufferAttribute?h=c[_]*o.data.stride+o.offset:h=c[_]*d;for(let p=0;p<d;p++)u[g++]=l[h++]}return new _n(u,d,f)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new Fe,i=this.index.array,s=this.attributes;for(const o in s){const c=s[o],l=t(c,i);e.setAttribute(o,l)}const r=this.morphAttributes;for(const o in r){const c=[],l=r[o];for(let d=0,f=l.length;d<f;d++){const u=l[d],h=t(u,i);c.push(h)}e.morphAttributes[o]=c}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,c=a.length;o<c;o++){const l=a[o];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const i=this.attributes;for(const c in i){const l=i[c];t.data.attributes[c]=l.toJSON(t.data)}const s={};let r=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],d=[];for(let f=0,u=l.length;f<u;f++){const h=l[f];d.push(h.toJSON(t.data))}d.length>0&&(s[c]=d,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const i=t.index;i!==null&&this.setIndex(i.clone(e));const s=t.attributes;for(const l in s){const d=s[l];this.setAttribute(l,d.clone(e))}const r=t.morphAttributes;for(const l in r){const d=[],f=r[l];for(let u=0,h=f.length;u<h;u++)d.push(f[u].clone(e));this.morphAttributes[l]=d}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let l=0,d=a.length;l<d;l++){const f=a[l];this.addGroup(f.start,f.count,f.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Kl=new Te,Di=new Qh,Er=new yc,Jl=new D,rs=new D,as=new D,os=new D,oo=new D,wr=new D,Tr=new Mt,br=new Mt,Ar=new Mt,Ql=new D,td=new D,ed=new D,Rr=new D,Cr=new D;class Ot extends Ue{constructor(t=new Fe,e=new Ie){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){const i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;e.fromBufferAttribute(s,t);const o=this.morphTargetInfluences;if(r&&o){wr.set(0,0,0);for(let c=0,l=r.length;c<l;c++){const d=o[c],f=r[c];d!==0&&(oo.fromBufferAttribute(f,t),a?wr.addScaledVector(oo,d):wr.addScaledVector(oo.sub(e),d))}e.add(wr)}return e}raycast(t,e){const i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Er.copy(i.boundingSphere),Er.applyMatrix4(r),Di.copy(t.ray).recast(t.near),!(Er.containsPoint(Di.origin)===!1&&(Di.intersectSphere(Er,Jl)===null||Di.origin.distanceToSquared(Jl)>(t.far-t.near)**2))&&(Kl.copy(r).invert(),Di.copy(t.ray).applyMatrix4(Kl),!(i.boundingBox!==null&&Di.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,Di)))}_computeIntersections(t,e,i){let s;const r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,d=r.attributes.uv1,f=r.attributes.normal,u=r.groups,h=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,_=u.length;g<_;g++){const m=u[g],p=a[m.materialIndex],v=Math.max(m.start,h.start),x=Math.min(o.count,Math.min(m.start+m.count,h.start+h.count));for(let y=v,A=x;y<A;y+=3){const E=o.getX(y),S=o.getX(y+1),P=o.getX(y+2);s=Pr(this,p,t,i,l,d,f,E,S,P),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const g=Math.max(0,h.start),_=Math.min(o.count,h.start+h.count);for(let m=g,p=_;m<p;m+=3){const v=o.getX(m),x=o.getX(m+1),y=o.getX(m+2);s=Pr(this,a,t,i,l,d,f,v,x,y),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let g=0,_=u.length;g<_;g++){const m=u[g],p=a[m.materialIndex],v=Math.max(m.start,h.start),x=Math.min(c.count,Math.min(m.start+m.count,h.start+h.count));for(let y=v,A=x;y<A;y+=3){const E=y,S=y+1,P=y+2;s=Pr(this,p,t,i,l,d,f,E,S,P),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const g=Math.max(0,h.start),_=Math.min(c.count,h.start+h.count);for(let m=g,p=_;m<p;m+=3){const v=m,x=m+1,y=m+2;s=Pr(this,a,t,i,l,d,f,v,x,y),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}}function xm(n,t,e,i,s,r,a,o){let c;if(t.side===tn?c=i.intersectTriangle(a,r,s,!0,o):c=i.intersectTriangle(s,r,a,t.side===Ti,o),c===null)return null;Cr.copy(o),Cr.applyMatrix4(n.matrixWorld);const l=e.ray.origin.distanceTo(Cr);return l<e.near||l>e.far?null:{distance:l,point:Cr.clone(),object:n}}function Pr(n,t,e,i,s,r,a,o,c,l){n.getVertexPosition(o,rs),n.getVertexPosition(c,as),n.getVertexPosition(l,os);const d=xm(n,t,e,i,rs,as,os,Rr);if(d){s&&(Tr.fromBufferAttribute(s,o),br.fromBufferAttribute(s,c),Ar.fromBufferAttribute(s,l),d.uv=pn.getInterpolation(Rr,rs,as,os,Tr,br,Ar,new Mt)),r&&(Tr.fromBufferAttribute(r,o),br.fromBufferAttribute(r,c),Ar.fromBufferAttribute(r,l),d.uv1=pn.getInterpolation(Rr,rs,as,os,Tr,br,Ar,new Mt),d.uv2=d.uv1),a&&(Ql.fromBufferAttribute(a,o),td.fromBufferAttribute(a,c),ed.fromBufferAttribute(a,l),d.normal=pn.getInterpolation(Rr,rs,as,os,Ql,td,ed,new D),d.normal.dot(i.direction)>0&&d.normal.multiplyScalar(-1));const f={a:o,b:c,c:l,normal:new D,materialIndex:0};pn.getNormal(rs,as,os,f.normal),d.face=f}return d}class _e extends Fe{constructor(t=1,e=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};const o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const c=[],l=[],d=[],f=[];let u=0,h=0;g("z","y","x",-1,-1,i,e,t,a,r,0),g("z","y","x",1,-1,i,e,-t,a,r,1),g("x","z","y",1,1,t,i,e,s,a,2),g("x","z","y",1,-1,t,i,-e,s,a,3),g("x","y","z",1,-1,t,e,i,s,r,4),g("x","y","z",-1,-1,t,e,-i,s,r,5),this.setIndex(c),this.setAttribute("position",new re(l,3)),this.setAttribute("normal",new re(d,3)),this.setAttribute("uv",new re(f,2));function g(_,m,p,v,x,y,A,E,S,P,M){const T=y/S,N=A/P,V=y/2,nt=A/2,I=E/2,O=S+1,$=P+1;let Y=0,q=0;const X=new D;for(let J=0;J<$;J++){const et=J*N-nt;for(let ut=0;ut<O;ut++){const W=ut*T-V;X[_]=W*v,X[m]=et*x,X[p]=I,l.push(X.x,X.y,X.z),X[_]=0,X[m]=0,X[p]=E>0?1:-1,d.push(X.x,X.y,X.z),f.push(ut/S),f.push(1-J/P),Y+=1}}for(let J=0;J<P;J++)for(let et=0;et<S;et++){const ut=u+et+O*J,W=u+et+O*(J+1),j=u+(et+1)+O*(J+1),dt=u+(et+1)+O*J;c.push(ut,W,dt),c.push(W,j,dt),q+=6}o.addGroup(h,q,M),h+=q,u+=Y}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new _e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function bs(n){const t={};for(const e in n){t[e]={};for(const i in n[e]){const s=n[e][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone():Array.isArray(s)?t[e][i]=s.slice():t[e][i]=s}}return t}function Ye(n){const t={};for(let e=0;e<n.length;e++){const i=bs(n[e]);for(const s in i)t[s]=i[s]}return t}function vm(n){const t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function iu(n){return n.getRenderTarget()===null?n.outputColorSpace:ce.workingColorSpace}const ym={clone:bs,merge:Ye};var Mm=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Sm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Wi extends Is{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Mm,this.fragmentShader=Sm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1,clipCullDistance:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=bs(t.uniforms),this.uniformsGroups=vm(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const i={};for(const s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}}class su extends Ue{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Te,this.projectionMatrix=new Te,this.projectionMatrixInverse=new Te,this.coordinateSystem=Jn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}class mn extends su{constructor(t=50,e=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=tr*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan($s*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return tr*2*Math.atan(Math.tan($s*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(t,e,i,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan($s*.5*this.fov)/this.zoom,i=2*e,s=this.aspect*i,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,e-=a.offsetY*i/l,s*=a.width/c,i*=a.height/l}const o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-i,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const cs=-90,ls=1;class Em extends Ue{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new mn(cs,ls,t,e);s.layers=this.layers,this.add(s);const r=new mn(cs,ls,t,e);r.layers=this.layers,this.add(r);const a=new mn(cs,ls,t,e);a.layers=this.layers,this.add(a);const o=new mn(cs,ls,t,e);o.layers=this.layers,this.add(o);const c=new mn(cs,ls,t,e);c.layers=this.layers,this.add(c);const l=new mn(cs,ls,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[i,s,r,a,o,c]=e;for(const l of e)this.remove(l);if(t===Jn)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===na)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,c,l,d]=this.children,f=t.getRenderTarget(),u=t.getActiveCubeFace(),h=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const _=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,s),t.render(e,r),t.setRenderTarget(i,1,s),t.render(e,a),t.setRenderTarget(i,2,s),t.render(e,o),t.setRenderTarget(i,3,s),t.render(e,c),t.setRenderTarget(i,4,s),t.render(e,l),i.texture.generateMipmaps=_,t.setRenderTarget(i,5,s),t.render(e,d),t.setRenderTarget(f,u,h),t.xr.enabled=g,i.texture.needsPMREMUpdate=!0}}class ru extends en{constructor(t,e,i,s,r,a,o,c,l,d){t=t!==void 0?t:[],e=e!==void 0?e:Es,super(t,e,i,s,r,a,o,c,l,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class wm extends Vi{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const i={width:t,height:t,depth:1},s=[i,i,i,i,i,i];e.encoding!==void 0&&(qs("THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace."),e.colorSpace=e.encoding===Gi?Me:gn),this.texture=new ru(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:fn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new _e(5,5,5),r=new Wi({name:"CubemapFromEquirect",uniforms:bs(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:tn,blending:vi});r.uniforms.tEquirect.value=e;const a=new Ot(s,r),o=e.minFilter;return e.minFilter===Js&&(e.minFilter=fn),new Em(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,i,s){const r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,i,s);t.setRenderTarget(r)}}const co=new D,Tm=new D,bm=new Kt;class ui{constructor(t=new D(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,s){return this.normal.set(t,e,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){const s=co.subVectors(i,e).cross(Tm.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const i=t.delta(co),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(i,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const i=e||bm.getNormalMatrix(t),s=this.coplanarPoint(co).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Ui=new yc,Lr=new D;class Sc{constructor(t=new ui,e=new ui,i=new ui,s=new ui,r=new ui,a=new ui){this.planes=[t,e,i,s,r,a]}set(t,e,i,s,r,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){const e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Jn){const i=this.planes,s=t.elements,r=s[0],a=s[1],o=s[2],c=s[3],l=s[4],d=s[5],f=s[6],u=s[7],h=s[8],g=s[9],_=s[10],m=s[11],p=s[12],v=s[13],x=s[14],y=s[15];if(i[0].setComponents(c-r,u-l,m-h,y-p).normalize(),i[1].setComponents(c+r,u+l,m+h,y+p).normalize(),i[2].setComponents(c+a,u+d,m+g,y+v).normalize(),i[3].setComponents(c-a,u-d,m-g,y-v).normalize(),i[4].setComponents(c-o,u-f,m-_,y-x).normalize(),e===Jn)i[5].setComponents(c+o,u+f,m+_,y+x).normalize();else if(e===na)i[5].setComponents(o,f,_,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Ui.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Ui.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Ui)}intersectsSprite(t){return Ui.center.set(0,0,0),Ui.radius=.7071067811865476,Ui.applyMatrix4(t.matrixWorld),this.intersectsSphere(Ui)}intersectsSphere(t){const e=this.planes,i=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let i=0;i<6;i++){const s=e[i];if(Lr.x=s.normal.x>0?t.max.x:t.min.x,Lr.y=s.normal.y>0?t.max.y:t.min.y,Lr.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Lr)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function au(){let n=null,t=!1,e=null,i=null;function s(r,a){e(r,a),i=n.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(i=n.requestAnimationFrame(s),t=!0)},stop:function(){n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){n=r}}}function Am(n,t){const e=t.isWebGL2,i=new WeakMap;function s(l,d){const f=l.array,u=l.usage,h=f.byteLength,g=n.createBuffer();n.bindBuffer(d,g),n.bufferData(d,f,u),l.onUploadCallback();let _;if(f instanceof Float32Array)_=n.FLOAT;else if(f instanceof Uint16Array)if(l.isFloat16BufferAttribute)if(e)_=n.HALF_FLOAT;else throw new Error("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.");else _=n.UNSIGNED_SHORT;else if(f instanceof Int16Array)_=n.SHORT;else if(f instanceof Uint32Array)_=n.UNSIGNED_INT;else if(f instanceof Int32Array)_=n.INT;else if(f instanceof Int8Array)_=n.BYTE;else if(f instanceof Uint8Array)_=n.UNSIGNED_BYTE;else if(f instanceof Uint8ClampedArray)_=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+f);return{buffer:g,type:_,bytesPerElement:f.BYTES_PER_ELEMENT,version:l.version,size:h}}function r(l,d,f){const u=d.array,h=d._updateRange,g=d.updateRanges;if(n.bindBuffer(f,l),h.count===-1&&g.length===0&&n.bufferSubData(f,0,u),g.length!==0){for(let _=0,m=g.length;_<m;_++){const p=g[_];e?n.bufferSubData(f,p.start*u.BYTES_PER_ELEMENT,u,p.start,p.count):n.bufferSubData(f,p.start*u.BYTES_PER_ELEMENT,u.subarray(p.start,p.start+p.count))}d.clearUpdateRanges()}h.count!==-1&&(e?n.bufferSubData(f,h.offset*u.BYTES_PER_ELEMENT,u,h.offset,h.count):n.bufferSubData(f,h.offset*u.BYTES_PER_ELEMENT,u.subarray(h.offset,h.offset+h.count)),h.count=-1),d.onUploadCallback()}function a(l){return l.isInterleavedBufferAttribute&&(l=l.data),i.get(l)}function o(l){l.isInterleavedBufferAttribute&&(l=l.data);const d=i.get(l);d&&(n.deleteBuffer(d.buffer),i.delete(l))}function c(l,d){if(l.isGLBufferAttribute){const u=i.get(l);(!u||u.version<l.version)&&i.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}l.isInterleavedBufferAttribute&&(l=l.data);const f=i.get(l);if(f===void 0)i.set(l,s(l,d));else if(f.version<l.version){if(f.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");r(f.buffer,l,d),f.version=l.version}}return{get:a,remove:o,update:c}}class kn extends Fe{constructor(t=1,e=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:s};const r=t/2,a=e/2,o=Math.floor(i),c=Math.floor(s),l=o+1,d=c+1,f=t/o,u=e/c,h=[],g=[],_=[],m=[];for(let p=0;p<d;p++){const v=p*u-a;for(let x=0;x<l;x++){const y=x*f-r;g.push(y,-v,0),_.push(0,0,1),m.push(x/o),m.push(1-p/c)}}for(let p=0;p<c;p++)for(let v=0;v<o;v++){const x=v+l*p,y=v+l*(p+1),A=v+1+l*(p+1),E=v+1+l*p;h.push(x,y,E),h.push(y,A,E)}this.setIndex(h),this.setAttribute("position",new re(g,3)),this.setAttribute("normal",new re(_,3)),this.setAttribute("uv",new re(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new kn(t.width,t.height,t.widthSegments,t.heightSegments)}}var Rm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Cm=`#ifdef USE_ALPHAHASH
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
#endif`,Pm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Lm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Im=`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,Dm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Um=`#ifdef USE_AOMAP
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
#endif`,Nm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,km=`#ifdef USE_BATCHING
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
#endif`,Om=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,Fm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,zm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Bm=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Hm=`#ifdef USE_IRIDESCENCE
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
#endif`,Gm=`#ifdef USE_BUMPMAP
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
#endif`,Vm=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Wm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,$m=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Xm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,qm=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Ym=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,jm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,Zm=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,Km=`#define PI 3.141592653589793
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
} // validated`,Jm=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Qm=`vec3 transformedNormal = objectNormal;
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
#endif`,t0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,e0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,n0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,i0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,s0="gl_FragColor = linearToOutputTexel( gl_FragColor );",r0=`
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
}`,a0=`#ifdef USE_ENVMAP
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
#endif`,o0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,c0=`#ifdef USE_ENVMAP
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
#endif`,l0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,d0=`#ifdef USE_ENVMAP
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
#endif`,h0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,u0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,f0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,p0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,m0=`#ifdef USE_GRADIENTMAP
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
}`,g0=`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,_0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,x0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,v0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,y0=`uniform bool receiveShadow;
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
#endif`,M0=`#ifdef USE_ENVMAP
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
#endif`,S0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,E0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,w0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,T0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,b0=`PhysicalMaterial material;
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
#endif`,A0=`struct PhysicalMaterial {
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
}`,R0=`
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
#endif`,C0=`#if defined( RE_IndirectDiffuse )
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
#endif`,P0=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,L0=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,I0=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,D0=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,U0=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,N0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,k0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,O0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,F0=`#if defined( USE_POINTS_UV )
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
#endif`,z0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,B0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,H0=`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,G0=`#ifdef USE_MORPHNORMALS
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
#endif`,V0=`#ifdef USE_MORPHTARGETS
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
#endif`,W0=`#ifdef USE_MORPHTARGETS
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
#endif`,$0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,X0=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,q0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Y0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,j0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Z0=`#ifdef USE_NORMALMAP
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
#endif`,K0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,J0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Q0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,tg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,eg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,ng=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,ig=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,sg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,rg=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,ag=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,og=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,cg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,lg=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,dg=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,hg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,ug=`float getShadowMask() {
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
}`,fg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,pg=`#ifdef USE_SKINNING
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
#endif`,mg=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,gg=`#ifdef USE_SKINNING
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
#endif`,_g=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,xg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,vg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,yg=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Mg=`#ifdef USE_TRANSMISSION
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
#endif`,Sg=`#ifdef USE_TRANSMISSION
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
#endif`,Eg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,wg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Tg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,bg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Ag=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Rg=`uniform sampler2D t2D;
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
}`,Cg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Pg=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Lg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ig=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Dg=`#include <common>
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
}`,Ug=`#if DEPTH_PACKING == 3200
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
}`,Ng=`#define DISTANCE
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
}`,kg=`#define DISTANCE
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
}`,Og=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Fg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,zg=`uniform float scale;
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
}`,Bg=`uniform vec3 diffuse;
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
}`,Hg=`#include <common>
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
}`,Gg=`uniform vec3 diffuse;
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
}`,Vg=`#define LAMBERT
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
}`,Wg=`#define LAMBERT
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
}`,$g=`#define MATCAP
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
}`,Xg=`#define MATCAP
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
}`,qg=`#define NORMAL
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
}`,Yg=`#define NORMAL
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
}`,jg=`#define PHONG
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
}`,Zg=`#define PHONG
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
}`,Kg=`#define STANDARD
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
}`,Jg=`#define STANDARD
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
}`,Qg=`#define TOON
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
}`,t_=`#define TOON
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
}`,e_=`uniform float size;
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
}`,n_=`uniform vec3 diffuse;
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
}`,i_=`#include <common>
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
}`,s_=`uniform vec3 color;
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
}`,r_=`uniform float rotation;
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
}`,a_=`uniform vec3 diffuse;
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
}`,$t={alphahash_fragment:Rm,alphahash_pars_fragment:Cm,alphamap_fragment:Pm,alphamap_pars_fragment:Lm,alphatest_fragment:Im,alphatest_pars_fragment:Dm,aomap_fragment:Um,aomap_pars_fragment:Nm,batching_pars_vertex:km,batching_vertex:Om,begin_vertex:Fm,beginnormal_vertex:zm,bsdfs:Bm,iridescence_fragment:Hm,bumpmap_pars_fragment:Gm,clipping_planes_fragment:Vm,clipping_planes_pars_fragment:Wm,clipping_planes_pars_vertex:$m,clipping_planes_vertex:Xm,color_fragment:qm,color_pars_fragment:Ym,color_pars_vertex:jm,color_vertex:Zm,common:Km,cube_uv_reflection_fragment:Jm,defaultnormal_vertex:Qm,displacementmap_pars_vertex:t0,displacementmap_vertex:e0,emissivemap_fragment:n0,emissivemap_pars_fragment:i0,colorspace_fragment:s0,colorspace_pars_fragment:r0,envmap_fragment:a0,envmap_common_pars_fragment:o0,envmap_pars_fragment:c0,envmap_pars_vertex:l0,envmap_physical_pars_fragment:M0,envmap_vertex:d0,fog_vertex:h0,fog_pars_vertex:u0,fog_fragment:f0,fog_pars_fragment:p0,gradientmap_pars_fragment:m0,lightmap_fragment:g0,lightmap_pars_fragment:_0,lights_lambert_fragment:x0,lights_lambert_pars_fragment:v0,lights_pars_begin:y0,lights_toon_fragment:S0,lights_toon_pars_fragment:E0,lights_phong_fragment:w0,lights_phong_pars_fragment:T0,lights_physical_fragment:b0,lights_physical_pars_fragment:A0,lights_fragment_begin:R0,lights_fragment_maps:C0,lights_fragment_end:P0,logdepthbuf_fragment:L0,logdepthbuf_pars_fragment:I0,logdepthbuf_pars_vertex:D0,logdepthbuf_vertex:U0,map_fragment:N0,map_pars_fragment:k0,map_particle_fragment:O0,map_particle_pars_fragment:F0,metalnessmap_fragment:z0,metalnessmap_pars_fragment:B0,morphcolor_vertex:H0,morphnormal_vertex:G0,morphtarget_pars_vertex:V0,morphtarget_vertex:W0,normal_fragment_begin:$0,normal_fragment_maps:X0,normal_pars_fragment:q0,normal_pars_vertex:Y0,normal_vertex:j0,normalmap_pars_fragment:Z0,clearcoat_normal_fragment_begin:K0,clearcoat_normal_fragment_maps:J0,clearcoat_pars_fragment:Q0,iridescence_pars_fragment:tg,opaque_fragment:eg,packing:ng,premultiplied_alpha_fragment:ig,project_vertex:sg,dithering_fragment:rg,dithering_pars_fragment:ag,roughnessmap_fragment:og,roughnessmap_pars_fragment:cg,shadowmap_pars_fragment:lg,shadowmap_pars_vertex:dg,shadowmap_vertex:hg,shadowmask_pars_fragment:ug,skinbase_vertex:fg,skinning_pars_vertex:pg,skinning_vertex:mg,skinnormal_vertex:gg,specularmap_fragment:_g,specularmap_pars_fragment:xg,tonemapping_fragment:vg,tonemapping_pars_fragment:yg,transmission_fragment:Mg,transmission_pars_fragment:Sg,uv_pars_fragment:Eg,uv_pars_vertex:wg,uv_vertex:Tg,worldpos_vertex:bg,background_vert:Ag,background_frag:Rg,backgroundCube_vert:Cg,backgroundCube_frag:Pg,cube_vert:Lg,cube_frag:Ig,depth_vert:Dg,depth_frag:Ug,distanceRGBA_vert:Ng,distanceRGBA_frag:kg,equirect_vert:Og,equirect_frag:Fg,linedashed_vert:zg,linedashed_frag:Bg,meshbasic_vert:Hg,meshbasic_frag:Gg,meshlambert_vert:Vg,meshlambert_frag:Wg,meshmatcap_vert:$g,meshmatcap_frag:Xg,meshnormal_vert:qg,meshnormal_frag:Yg,meshphong_vert:jg,meshphong_frag:Zg,meshphysical_vert:Kg,meshphysical_frag:Jg,meshtoon_vert:Qg,meshtoon_frag:t_,points_vert:e_,points_frag:n_,shadow_vert:i_,shadow_frag:s_,sprite_vert:r_,sprite_frag:a_},st={common:{diffuse:{value:new wt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Kt},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Kt}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Kt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Kt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Kt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Kt},normalScale:{value:new Mt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Kt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Kt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Kt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Kt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new wt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new wt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0},uvTransform:{value:new Kt}},sprite:{diffuse:{value:new wt(16777215)},opacity:{value:1},center:{value:new Mt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Kt},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0}}},In={basic:{uniforms:Ye([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.fog]),vertexShader:$t.meshbasic_vert,fragmentShader:$t.meshbasic_frag},lambert:{uniforms:Ye([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.fog,st.lights,{emissive:{value:new wt(0)}}]),vertexShader:$t.meshlambert_vert,fragmentShader:$t.meshlambert_frag},phong:{uniforms:Ye([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.fog,st.lights,{emissive:{value:new wt(0)},specular:{value:new wt(1118481)},shininess:{value:30}}]),vertexShader:$t.meshphong_vert,fragmentShader:$t.meshphong_frag},standard:{uniforms:Ye([st.common,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.roughnessmap,st.metalnessmap,st.fog,st.lights,{emissive:{value:new wt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:$t.meshphysical_vert,fragmentShader:$t.meshphysical_frag},toon:{uniforms:Ye([st.common,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.gradientmap,st.fog,st.lights,{emissive:{value:new wt(0)}}]),vertexShader:$t.meshtoon_vert,fragmentShader:$t.meshtoon_frag},matcap:{uniforms:Ye([st.common,st.bumpmap,st.normalmap,st.displacementmap,st.fog,{matcap:{value:null}}]),vertexShader:$t.meshmatcap_vert,fragmentShader:$t.meshmatcap_frag},points:{uniforms:Ye([st.points,st.fog]),vertexShader:$t.points_vert,fragmentShader:$t.points_frag},dashed:{uniforms:Ye([st.common,st.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:$t.linedashed_vert,fragmentShader:$t.linedashed_frag},depth:{uniforms:Ye([st.common,st.displacementmap]),vertexShader:$t.depth_vert,fragmentShader:$t.depth_frag},normal:{uniforms:Ye([st.common,st.bumpmap,st.normalmap,st.displacementmap,{opacity:{value:1}}]),vertexShader:$t.meshnormal_vert,fragmentShader:$t.meshnormal_frag},sprite:{uniforms:Ye([st.sprite,st.fog]),vertexShader:$t.sprite_vert,fragmentShader:$t.sprite_frag},background:{uniforms:{uvTransform:{value:new Kt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:$t.background_vert,fragmentShader:$t.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:$t.backgroundCube_vert,fragmentShader:$t.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:$t.cube_vert,fragmentShader:$t.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:$t.equirect_vert,fragmentShader:$t.equirect_frag},distanceRGBA:{uniforms:Ye([st.common,st.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:$t.distanceRGBA_vert,fragmentShader:$t.distanceRGBA_frag},shadow:{uniforms:Ye([st.lights,st.fog,{color:{value:new wt(0)},opacity:{value:1}}]),vertexShader:$t.shadow_vert,fragmentShader:$t.shadow_frag}};In.physical={uniforms:Ye([In.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Kt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Kt},clearcoatNormalScale:{value:new Mt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Kt},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Kt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Kt},sheen:{value:0},sheenColor:{value:new wt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Kt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Kt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Kt},transmissionSamplerSize:{value:new Mt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Kt},attenuationDistance:{value:0},attenuationColor:{value:new wt(0)},specularColor:{value:new wt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Kt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Kt},anisotropyVector:{value:new Mt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Kt}}]),vertexShader:$t.meshphysical_vert,fragmentShader:$t.meshphysical_frag};const Ir={r:0,b:0,g:0};function o_(n,t,e,i,s,r,a){const o=new wt(0);let c=r===!0?0:1,l,d,f=null,u=0,h=null;function g(m,p){let v=!1,x=p.isScene===!0?p.background:null;x&&x.isTexture&&(x=(p.backgroundBlurriness>0?e:t).get(x)),x===null?_(o,c):x&&x.isColor&&(_(x,1),v=!0);const y=n.xr.getEnvironmentBlendMode();y==="additive"?i.buffers.color.setClear(0,0,0,1,a):y==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(n.autoClear||v)&&n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil),x&&(x.isCubeTexture||x.mapping===xa)?(d===void 0&&(d=new Ot(new _e(1,1,1),new Wi({name:"BackgroundCubeMaterial",uniforms:bs(In.backgroundCube.uniforms),vertexShader:In.backgroundCube.vertexShader,fragmentShader:In.backgroundCube.fragmentShader,side:tn,depthTest:!1,depthWrite:!1,fog:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(A,E,S){this.matrixWorld.copyPosition(S.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(d)),d.material.uniforms.envMap.value=x,d.material.uniforms.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=p.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=p.backgroundIntensity,d.material.toneMapped=ce.getTransfer(x.colorSpace)!==ue,(f!==x||u!==x.version||h!==n.toneMapping)&&(d.material.needsUpdate=!0,f=x,u=x.version,h=n.toneMapping),d.layers.enableAll(),m.unshift(d,d.geometry,d.material,0,0,null)):x&&x.isTexture&&(l===void 0&&(l=new Ot(new kn(2,2),new Wi({name:"BackgroundMaterial",uniforms:bs(In.background.uniforms),vertexShader:In.background.vertexShader,fragmentShader:In.background.fragmentShader,side:Ti,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=x,l.material.uniforms.backgroundIntensity.value=p.backgroundIntensity,l.material.toneMapped=ce.getTransfer(x.colorSpace)!==ue,x.matrixAutoUpdate===!0&&x.updateMatrix(),l.material.uniforms.uvTransform.value.copy(x.matrix),(f!==x||u!==x.version||h!==n.toneMapping)&&(l.material.needsUpdate=!0,f=x,u=x.version,h=n.toneMapping),l.layers.enableAll(),m.unshift(l,l.geometry,l.material,0,0,null))}function _(m,p){m.getRGB(Ir,iu(n)),i.buffers.color.setClear(Ir.r,Ir.g,Ir.b,p,a)}return{getClearColor:function(){return o},setClearColor:function(m,p=1){o.set(m),c=p,_(o,c)},getClearAlpha:function(){return c},setClearAlpha:function(m){c=m,_(o,c)},render:g}}function c_(n,t,e,i){const s=n.getParameter(n.MAX_VERTEX_ATTRIBS),r=i.isWebGL2?null:t.get("OES_vertex_array_object"),a=i.isWebGL2||r!==null,o={},c=m(null);let l=c,d=!1;function f(I,O,$,Y,q){let X=!1;if(a){const J=_(Y,$,O);l!==J&&(l=J,h(l.object)),X=p(I,Y,$,q),X&&v(I,Y,$,q)}else{const J=O.wireframe===!0;(l.geometry!==Y.id||l.program!==$.id||l.wireframe!==J)&&(l.geometry=Y.id,l.program=$.id,l.wireframe=J,X=!0)}q!==null&&e.update(q,n.ELEMENT_ARRAY_BUFFER),(X||d)&&(d=!1,P(I,O,$,Y),q!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(q).buffer))}function u(){return i.isWebGL2?n.createVertexArray():r.createVertexArrayOES()}function h(I){return i.isWebGL2?n.bindVertexArray(I):r.bindVertexArrayOES(I)}function g(I){return i.isWebGL2?n.deleteVertexArray(I):r.deleteVertexArrayOES(I)}function _(I,O,$){const Y=$.wireframe===!0;let q=o[I.id];q===void 0&&(q={},o[I.id]=q);let X=q[O.id];X===void 0&&(X={},q[O.id]=X);let J=X[Y];return J===void 0&&(J=m(u()),X[Y]=J),J}function m(I){const O=[],$=[],Y=[];for(let q=0;q<s;q++)O[q]=0,$[q]=0,Y[q]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:O,enabledAttributes:$,attributeDivisors:Y,object:I,attributes:{},index:null}}function p(I,O,$,Y){const q=l.attributes,X=O.attributes;let J=0;const et=$.getAttributes();for(const ut in et)if(et[ut].location>=0){const j=q[ut];let dt=X[ut];if(dt===void 0&&(ut==="instanceMatrix"&&I.instanceMatrix&&(dt=I.instanceMatrix),ut==="instanceColor"&&I.instanceColor&&(dt=I.instanceColor)),j===void 0||j.attribute!==dt||dt&&j.data!==dt.data)return!0;J++}return l.attributesNum!==J||l.index!==Y}function v(I,O,$,Y){const q={},X=O.attributes;let J=0;const et=$.getAttributes();for(const ut in et)if(et[ut].location>=0){let j=X[ut];j===void 0&&(ut==="instanceMatrix"&&I.instanceMatrix&&(j=I.instanceMatrix),ut==="instanceColor"&&I.instanceColor&&(j=I.instanceColor));const dt={};dt.attribute=j,j&&j.data&&(dt.data=j.data),q[ut]=dt,J++}l.attributes=q,l.attributesNum=J,l.index=Y}function x(){const I=l.newAttributes;for(let O=0,$=I.length;O<$;O++)I[O]=0}function y(I){A(I,0)}function A(I,O){const $=l.newAttributes,Y=l.enabledAttributes,q=l.attributeDivisors;$[I]=1,Y[I]===0&&(n.enableVertexAttribArray(I),Y[I]=1),q[I]!==O&&((i.isWebGL2?n:t.get("ANGLE_instanced_arrays"))[i.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](I,O),q[I]=O)}function E(){const I=l.newAttributes,O=l.enabledAttributes;for(let $=0,Y=O.length;$<Y;$++)O[$]!==I[$]&&(n.disableVertexAttribArray($),O[$]=0)}function S(I,O,$,Y,q,X,J){J===!0?n.vertexAttribIPointer(I,O,$,q,X):n.vertexAttribPointer(I,O,$,Y,q,X)}function P(I,O,$,Y){if(i.isWebGL2===!1&&(I.isInstancedMesh||Y.isInstancedBufferGeometry)&&t.get("ANGLE_instanced_arrays")===null)return;x();const q=Y.attributes,X=$.getAttributes(),J=O.defaultAttributeValues;for(const et in X){const ut=X[et];if(ut.location>=0){let W=q[et];if(W===void 0&&(et==="instanceMatrix"&&I.instanceMatrix&&(W=I.instanceMatrix),et==="instanceColor"&&I.instanceColor&&(W=I.instanceColor)),W!==void 0){const j=W.normalized,dt=W.itemSize,Et=e.get(W);if(Et===void 0)continue;const St=Et.buffer,Ht=Et.type,Vt=Et.bytesPerElement,Lt=i.isWebGL2===!0&&(Ht===n.INT||Ht===n.UNSIGNED_INT||W.gpuType===zh);if(W.isInterleavedBufferAttribute){const te=W.data,F=te.stride,We=W.offset;if(te.isInstancedInterleavedBuffer){for(let At=0;At<ut.locationSize;At++)A(ut.location+At,te.meshPerAttribute);I.isInstancedMesh!==!0&&Y._maxInstanceCount===void 0&&(Y._maxInstanceCount=te.meshPerAttribute*te.count)}else for(let At=0;At<ut.locationSize;At++)y(ut.location+At);n.bindBuffer(n.ARRAY_BUFFER,St);for(let At=0;At<ut.locationSize;At++)S(ut.location+At,dt/ut.locationSize,Ht,j,F*Vt,(We+dt/ut.locationSize*At)*Vt,Lt)}else{if(W.isInstancedBufferAttribute){for(let te=0;te<ut.locationSize;te++)A(ut.location+te,W.meshPerAttribute);I.isInstancedMesh!==!0&&Y._maxInstanceCount===void 0&&(Y._maxInstanceCount=W.meshPerAttribute*W.count)}else for(let te=0;te<ut.locationSize;te++)y(ut.location+te);n.bindBuffer(n.ARRAY_BUFFER,St);for(let te=0;te<ut.locationSize;te++)S(ut.location+te,dt/ut.locationSize,Ht,j,dt*Vt,dt/ut.locationSize*te*Vt,Lt)}}else if(J!==void 0){const j=J[et];if(j!==void 0)switch(j.length){case 2:n.vertexAttrib2fv(ut.location,j);break;case 3:n.vertexAttrib3fv(ut.location,j);break;case 4:n.vertexAttrib4fv(ut.location,j);break;default:n.vertexAttrib1fv(ut.location,j)}}}}E()}function M(){V();for(const I in o){const O=o[I];for(const $ in O){const Y=O[$];for(const q in Y)g(Y[q].object),delete Y[q];delete O[$]}delete o[I]}}function T(I){if(o[I.id]===void 0)return;const O=o[I.id];for(const $ in O){const Y=O[$];for(const q in Y)g(Y[q].object),delete Y[q];delete O[$]}delete o[I.id]}function N(I){for(const O in o){const $=o[O];if($[I.id]===void 0)continue;const Y=$[I.id];for(const q in Y)g(Y[q].object),delete Y[q];delete $[I.id]}}function V(){nt(),d=!0,l!==c&&(l=c,h(l.object))}function nt(){c.geometry=null,c.program=null,c.wireframe=!1}return{setup:f,reset:V,resetDefaultState:nt,dispose:M,releaseStatesOfGeometry:T,releaseStatesOfProgram:N,initAttributes:x,enableAttribute:y,disableUnusedAttributes:E}}function l_(n,t,e,i){const s=i.isWebGL2;let r;function a(d){r=d}function o(d,f){n.drawArrays(r,d,f),e.update(f,r,1)}function c(d,f,u){if(u===0)return;let h,g;if(s)h=n,g="drawArraysInstanced";else if(h=t.get("ANGLE_instanced_arrays"),g="drawArraysInstancedANGLE",h===null){console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}h[g](r,d,f,u),e.update(f,r,u)}function l(d,f,u){if(u===0)return;const h=t.get("WEBGL_multi_draw");if(h===null)for(let g=0;g<u;g++)this.render(d[g],f[g]);else{h.multiDrawArraysWEBGL(r,d,0,f,0,u);let g=0;for(let _=0;_<u;_++)g+=f[_];e.update(g,r,1)}}this.setMode=a,this.render=o,this.renderInstances=c,this.renderMultiDraw=l}function d_(n,t,e){let i;function s(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){const S=t.get("EXT_texture_filter_anisotropic");i=n.getParameter(S.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function r(S){if(S==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";S="mediump"}return S==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}const a=typeof WebGL2RenderingContext<"u"&&n.constructor.name==="WebGL2RenderingContext";let o=e.precision!==void 0?e.precision:"highp";const c=r(o);c!==o&&(console.warn("THREE.WebGLRenderer:",o,"not supported, using",c,"instead."),o=c);const l=a||t.has("WEBGL_draw_buffers"),d=e.logarithmicDepthBuffer===!0,f=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),u=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=n.getParameter(n.MAX_TEXTURE_SIZE),g=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),_=n.getParameter(n.MAX_VERTEX_ATTRIBS),m=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),p=n.getParameter(n.MAX_VARYING_VECTORS),v=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),x=u>0,y=a||t.has("OES_texture_float"),A=x&&y,E=a?n.getParameter(n.MAX_SAMPLES):0;return{isWebGL2:a,drawBuffers:l,getMaxAnisotropy:s,getMaxPrecision:r,precision:o,logarithmicDepthBuffer:d,maxTextures:f,maxVertexTextures:u,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:m,maxVaryings:p,maxFragmentUniforms:v,vertexTextures:x,floatFragmentTextures:y,floatVertexTextures:A,maxSamples:E}}function h_(n){const t=this;let e=null,i=0,s=!1,r=!1;const a=new ui,o=new Kt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(f,u){const h=f.length!==0||u||i!==0||s;return s=u,i=f.length,h},this.beginShadows=function(){r=!0,d(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,u){e=d(f,u,0)},this.setState=function(f,u,h){const g=f.clippingPlanes,_=f.clipIntersection,m=f.clipShadows,p=n.get(f);if(!s||g===null||g.length===0||r&&!m)r?d(null):l();else{const v=r?0:i,x=v*4;let y=p.clippingState||null;c.value=y,y=d(g,u,x,h);for(let A=0;A!==x;++A)y[A]=e[A];p.clippingState=y,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=v}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function d(f,u,h,g){const _=f!==null?f.length:0;let m=null;if(_!==0){if(m=c.value,g!==!0||m===null){const p=h+_*4,v=u.matrixWorldInverse;o.getNormalMatrix(v),(m===null||m.length<p)&&(m=new Float32Array(p));for(let x=0,y=h;x!==_;++x,y+=4)a.copy(f[x]).applyMatrix4(v,o),a.normal.toArray(m,y),m[y+3]=a.constant}c.value=m,c.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,m}}function u_(n){let t=new WeakMap;function e(a,o){return o===No?a.mapping=Es:o===ko&&(a.mapping=ws),a}function i(a){if(a&&a.isTexture){const o=a.mapping;if(o===No||o===ko)if(t.has(a)){const c=t.get(a).texture;return e(c,a.mapping)}else{const c=a.image;if(c&&c.height>0){const l=new wm(c.height/2);return l.fromEquirectangularTexture(n,a),t.set(a,l),a.addEventListener("dispose",s),e(l.texture,a.mapping)}else return null}}return a}function s(a){const o=a.target;o.removeEventListener("dispose",s);const c=t.get(o);c!==void 0&&(t.delete(o),c.dispose())}function r(){t=new WeakMap}return{get:i,dispose:r}}class ou extends su{constructor(t=-1,e=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=i-t,a=i+t,o=s+e,c=s-e;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=d*this.view.offsetY,c=o-d*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const ms=4,nd=[.125,.215,.35,.446,.526,.582],Fi=20,lo=new ou,id=new wt;let ho=null,uo=0,fo=0;const ki=(1+Math.sqrt(5))/2,ds=1/ki,sd=[new D(1,1,1),new D(-1,1,1),new D(1,1,-1),new D(-1,1,-1),new D(0,ki,ds),new D(0,ki,-ds),new D(ds,0,ki),new D(-ds,0,ki),new D(ki,ds,0),new D(-ki,ds,0)];class rd{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,s=100){ho=this._renderer.getRenderTarget(),uo=this._renderer.getActiveCubeFace(),fo=this._renderer.getActiveMipmapLevel(),this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,i,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=cd(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=od(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(ho,uo,fo),t.scissorTest=!1,Dr(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Es||t.mapping===ws?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),ho=this._renderer.getRenderTarget(),uo=this._renderer.getActiveCubeFace(),fo=this._renderer.getActiveMipmapLevel();const i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:fn,minFilter:fn,generateMipmaps:!1,type:Qs,format:Tn,colorSpace:ii,depthBuffer:!1},s=ad(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=ad(t,e,i);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=f_(r)),this._blurMaterial=p_(r,t,e)}return s}_compileMaterial(t){const e=new Ot(this._lodPlanes[0],t);this._renderer.compile(e,lo)}_sceneToCubeUV(t,e,i,s){const o=new mn(90,1,e,i),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],d=this._renderer,f=d.autoClear,u=d.toneMapping;d.getClearColor(id),d.toneMapping=yi,d.autoClear=!1;const h=new Ie({name:"PMREM.Background",side:tn,depthWrite:!1,depthTest:!1}),g=new Ot(new _e,h);let _=!1;const m=t.background;m?m.isColor&&(h.color.copy(m),t.background=null,_=!0):(h.color.copy(id),_=!0);for(let p=0;p<6;p++){const v=p%3;v===0?(o.up.set(0,c[p],0),o.lookAt(l[p],0,0)):v===1?(o.up.set(0,0,c[p]),o.lookAt(0,l[p],0)):(o.up.set(0,c[p],0),o.lookAt(0,0,l[p]));const x=this._cubeSize;Dr(s,v*x,p>2?x:0,x,x),d.setRenderTarget(s),_&&d.render(g,o),d.render(t,o)}g.geometry.dispose(),g.material.dispose(),d.toneMapping=u,d.autoClear=f,t.background=m}_textureToCubeUV(t,e){const i=this._renderer,s=t.mapping===Es||t.mapping===ws;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=cd()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=od());const r=s?this._cubemapMaterial:this._equirectMaterial,a=new Ot(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;const c=this._cubeSize;Dr(e,0,0,3*c,2*c),i.setRenderTarget(e),i.render(a,lo)}_applyPMREM(t){const e=this._renderer,i=e.autoClear;e.autoClear=!1;for(let s=1;s<this._lodPlanes.length;s++){const r=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),a=sd[(s-1)%sd.length];this._blur(t,s-1,s,r,a)}e.autoClear=i}_blur(t,e,i,s,r){const a=this._pingPongRenderTarget;this._halfBlur(t,a,e,i,s,"latitudinal",r),this._halfBlur(a,t,i,i,s,"longitudinal",r)}_halfBlur(t,e,i,s,r,a,o){const c=this._renderer,l=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const d=3,f=new Ot(this._lodPlanes[s],l),u=l.uniforms,h=this._sizeLods[i]-1,g=isFinite(r)?Math.PI/(2*h):2*Math.PI/(2*Fi-1),_=r/g,m=isFinite(r)?1+Math.floor(d*_):Fi;m>Fi&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Fi}`);const p=[];let v=0;for(let S=0;S<Fi;++S){const P=S/_,M=Math.exp(-P*P/2);p.push(M),S===0?v+=M:S<m&&(v+=2*M)}for(let S=0;S<p.length;S++)p[S]=p[S]/v;u.envMap.value=t.texture,u.samples.value=m,u.weights.value=p,u.latitudinal.value=a==="latitudinal",o&&(u.poleAxis.value=o);const{_lodMax:x}=this;u.dTheta.value=g,u.mipInt.value=x-i;const y=this._sizeLods[s],A=3*y*(s>x-ms?s-x+ms:0),E=4*(this._cubeSize-y);Dr(e,A,E,3*y,2*y),c.setRenderTarget(e),c.render(f,lo)}}function f_(n){const t=[],e=[],i=[];let s=n;const r=n-ms+1+nd.length;for(let a=0;a<r;a++){const o=Math.pow(2,s);e.push(o);let c=1/o;a>n-ms?c=nd[a-n+ms-1]:a===0&&(c=0),i.push(c);const l=1/(o-2),d=-l,f=1+l,u=[d,d,f,d,f,f,d,d,f,f,d,f],h=6,g=6,_=3,m=2,p=1,v=new Float32Array(_*g*h),x=new Float32Array(m*g*h),y=new Float32Array(p*g*h);for(let E=0;E<h;E++){const S=E%3*2/3-1,P=E>2?0:-1,M=[S,P,0,S+2/3,P,0,S+2/3,P+1,0,S,P,0,S+2/3,P+1,0,S,P+1,0];v.set(M,_*g*E),x.set(u,m*g*E);const T=[E,E,E,E,E,E];y.set(T,p*g*E)}const A=new Fe;A.setAttribute("position",new _n(v,_)),A.setAttribute("uv",new _n(x,m)),A.setAttribute("faceIndex",new _n(y,p)),t.push(A),s>ms&&s--}return{lodPlanes:t,sizeLods:e,sigmas:i}}function ad(n,t,e){const i=new Vi(n,t,e);return i.texture.mapping=xa,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Dr(n,t,e,i,s){n.viewport.set(t,e,i,s),n.scissor.set(t,e,i,s)}function p_(n,t,e){const i=new Float32Array(Fi),s=new D(0,1,0);return new Wi({name:"SphericalGaussianBlur",defines:{n:Fi,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Ec(),fragmentShader:`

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
		`,blending:vi,depthTest:!1,depthWrite:!1})}function od(){return new Wi({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Ec(),fragmentShader:`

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
		`,blending:vi,depthTest:!1,depthWrite:!1})}function cd(){return new Wi({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Ec(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:vi,depthTest:!1,depthWrite:!1})}function Ec(){return`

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
	`}function m_(n){let t=new WeakMap,e=null;function i(o){if(o&&o.isTexture){const c=o.mapping,l=c===No||c===ko,d=c===Es||c===ws;if(l||d)if(o.isRenderTargetTexture&&o.needsPMREMUpdate===!0){o.needsPMREMUpdate=!1;let f=t.get(o);return e===null&&(e=new rd(n)),f=l?e.fromEquirectangular(o,f):e.fromCubemap(o,f),t.set(o,f),f.texture}else{if(t.has(o))return t.get(o).texture;{const f=o.image;if(l&&f&&f.height>0||d&&f&&s(f)){e===null&&(e=new rd(n));const u=l?e.fromEquirectangular(o):e.fromCubemap(o);return t.set(o,u),o.addEventListener("dispose",r),u.texture}else return null}}}return o}function s(o){let c=0;const l=6;for(let d=0;d<l;d++)o[d]!==void 0&&c++;return c===l}function r(o){const c=o.target;c.removeEventListener("dispose",r);const l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:i,dispose:a}}function g_(n){const t={};function e(i){if(t[i]!==void 0)return t[i];let s;switch(i){case"WEBGL_depth_texture":s=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=n.getExtension(i)}return t[i]=s,s}return{has:function(i){return e(i)!==null},init:function(i){i.isWebGL2?(e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance")):(e("WEBGL_depth_texture"),e("OES_texture_float"),e("OES_texture_half_float"),e("OES_texture_half_float_linear"),e("OES_standard_derivatives"),e("OES_element_index_uint"),e("OES_vertex_array_object"),e("ANGLE_instanced_arrays")),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture")},get:function(i){const s=e(i);return s===null&&console.warn("THREE.WebGLRenderer: "+i+" extension not supported."),s}}}function __(n,t,e,i){const s={},r=new WeakMap;function a(f){const u=f.target;u.index!==null&&t.remove(u.index);for(const g in u.attributes)t.remove(u.attributes[g]);for(const g in u.morphAttributes){const _=u.morphAttributes[g];for(let m=0,p=_.length;m<p;m++)t.remove(_[m])}u.removeEventListener("dispose",a),delete s[u.id];const h=r.get(u);h&&(t.remove(h),r.delete(u)),i.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,e.memory.geometries--}function o(f,u){return s[u.id]===!0||(u.addEventListener("dispose",a),s[u.id]=!0,e.memory.geometries++),u}function c(f){const u=f.attributes;for(const g in u)t.update(u[g],n.ARRAY_BUFFER);const h=f.morphAttributes;for(const g in h){const _=h[g];for(let m=0,p=_.length;m<p;m++)t.update(_[m],n.ARRAY_BUFFER)}}function l(f){const u=[],h=f.index,g=f.attributes.position;let _=0;if(h!==null){const v=h.array;_=h.version;for(let x=0,y=v.length;x<y;x+=3){const A=v[x+0],E=v[x+1],S=v[x+2];u.push(A,E,E,S,S,A)}}else if(g!==void 0){const v=g.array;_=g.version;for(let x=0,y=v.length/3-1;x<y;x+=3){const A=x+0,E=x+1,S=x+2;u.push(A,E,E,S,S,A)}}else return;const m=new(jh(u)?nu:eu)(u,1);m.version=_;const p=r.get(f);p&&t.remove(p),r.set(f,m)}function d(f){const u=r.get(f);if(u){const h=f.index;h!==null&&u.version<h.version&&l(f)}else l(f);return r.get(f)}return{get:o,update:c,getWireframeAttribute:d}}function x_(n,t,e,i){const s=i.isWebGL2;let r;function a(h){r=h}let o,c;function l(h){o=h.type,c=h.bytesPerElement}function d(h,g){n.drawElements(r,g,o,h*c),e.update(g,r,1)}function f(h,g,_){if(_===0)return;let m,p;if(s)m=n,p="drawElementsInstanced";else if(m=t.get("ANGLE_instanced_arrays"),p="drawElementsInstancedANGLE",m===null){console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}m[p](r,g,o,h*c,_),e.update(g,r,_)}function u(h,g,_){if(_===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<_;p++)this.render(h[p]/c,g[p]);else{m.multiDrawElementsWEBGL(r,g,0,o,h,0,_);let p=0;for(let v=0;v<_;v++)p+=g[v];e.update(p,r,1)}}this.setMode=a,this.setIndex=l,this.render=d,this.renderInstances=f,this.renderMultiDraw=u}function v_(n){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(e.calls++,a){case n.TRIANGLES:e.triangles+=o*(r/3);break;case n.LINES:e.lines+=o*(r/2);break;case n.LINE_STRIP:e.lines+=o*(r-1);break;case n.LINE_LOOP:e.lines+=o*r;break;case n.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:i}}function y_(n,t){return n[0]-t[0]}function M_(n,t){return Math.abs(t[1])-Math.abs(n[1])}function S_(n,t,e){const i={},s=new Float32Array(8),r=new WeakMap,a=new De,o=[];for(let l=0;l<8;l++)o[l]=[l,0];function c(l,d,f){const u=l.morphTargetInfluences;if(t.isWebGL2===!0){const h=d.morphAttributes.position||d.morphAttributes.normal||d.morphAttributes.color,g=h!==void 0?h.length:0;let _=r.get(d);if(_===void 0||_.count!==g){let I=function(){V.dispose(),r.delete(d),d.removeEventListener("dispose",I)};_!==void 0&&_.texture.dispose();const v=d.morphAttributes.position!==void 0,x=d.morphAttributes.normal!==void 0,y=d.morphAttributes.color!==void 0,A=d.morphAttributes.position||[],E=d.morphAttributes.normal||[],S=d.morphAttributes.color||[];let P=0;v===!0&&(P=1),x===!0&&(P=2),y===!0&&(P=3);let M=d.attributes.position.count*P,T=1;M>t.maxTextureSize&&(T=Math.ceil(M/t.maxTextureSize),M=t.maxTextureSize);const N=new Float32Array(M*T*4*g),V=new Jh(N,M,T,g);V.type=_i,V.needsUpdate=!0;const nt=P*4;for(let O=0;O<g;O++){const $=A[O],Y=E[O],q=S[O],X=M*T*4*O;for(let J=0;J<$.count;J++){const et=J*nt;v===!0&&(a.fromBufferAttribute($,J),N[X+et+0]=a.x,N[X+et+1]=a.y,N[X+et+2]=a.z,N[X+et+3]=0),x===!0&&(a.fromBufferAttribute(Y,J),N[X+et+4]=a.x,N[X+et+5]=a.y,N[X+et+6]=a.z,N[X+et+7]=0),y===!0&&(a.fromBufferAttribute(q,J),N[X+et+8]=a.x,N[X+et+9]=a.y,N[X+et+10]=a.z,N[X+et+11]=q.itemSize===4?a.w:1)}}_={count:g,texture:V,size:new Mt(M,T)},r.set(d,_),d.addEventListener("dispose",I)}let m=0;for(let v=0;v<u.length;v++)m+=u[v];const p=d.morphTargetsRelative?1:1-m;f.getUniforms().setValue(n,"morphTargetBaseInfluence",p),f.getUniforms().setValue(n,"morphTargetInfluences",u),f.getUniforms().setValue(n,"morphTargetsTexture",_.texture,e),f.getUniforms().setValue(n,"morphTargetsTextureSize",_.size)}else{const h=u===void 0?0:u.length;let g=i[d.id];if(g===void 0||g.length!==h){g=[];for(let x=0;x<h;x++)g[x]=[x,0];i[d.id]=g}for(let x=0;x<h;x++){const y=g[x];y[0]=x,y[1]=u[x]}g.sort(M_);for(let x=0;x<8;x++)x<h&&g[x][1]?(o[x][0]=g[x][0],o[x][1]=g[x][1]):(o[x][0]=Number.MAX_SAFE_INTEGER,o[x][1]=0);o.sort(y_);const _=d.morphAttributes.position,m=d.morphAttributes.normal;let p=0;for(let x=0;x<8;x++){const y=o[x],A=y[0],E=y[1];A!==Number.MAX_SAFE_INTEGER&&E?(_&&d.getAttribute("morphTarget"+x)!==_[A]&&d.setAttribute("morphTarget"+x,_[A]),m&&d.getAttribute("morphNormal"+x)!==m[A]&&d.setAttribute("morphNormal"+x,m[A]),s[x]=E,p+=E):(_&&d.hasAttribute("morphTarget"+x)===!0&&d.deleteAttribute("morphTarget"+x),m&&d.hasAttribute("morphNormal"+x)===!0&&d.deleteAttribute("morphNormal"+x),s[x]=0)}const v=d.morphTargetsRelative?1:1-p;f.getUniforms().setValue(n,"morphTargetBaseInfluence",v),f.getUniforms().setValue(n,"morphTargetInfluences",s)}}return{update:c}}function E_(n,t,e,i){let s=new WeakMap;function r(c){const l=i.render.frame,d=c.geometry,f=t.get(c,d);if(s.get(f)!==l&&(t.update(f),s.set(f,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",o)===!1&&c.addEventListener("dispose",o),s.get(c)!==l&&(e.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,n.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){const u=c.skeleton;s.get(u)!==l&&(u.update(),s.set(u,l))}return f}function a(){s=new WeakMap}function o(c){const l=c.target;l.removeEventListener("dispose",o),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:r,dispose:a}}class cu extends en{constructor(t,e,i,s,r,a,o,c,l,d){if(d=d!==void 0?d:Hi,d!==Hi&&d!==Ts)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&d===Hi&&(i=gi),i===void 0&&d===Ts&&(i=Bi),super(null,s,r,a,o,c,d,i,l),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:je,this.minFilter=c!==void 0?c:je,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}const lu=new en,du=new cu(1,1);du.compareFunction=Yh;const hu=new Jh,uu=new om,fu=new ru,ld=[],dd=[],hd=new Float32Array(16),ud=new Float32Array(9),fd=new Float32Array(4);function Ds(n,t,e){const i=n[0];if(i<=0||i>0)return n;const s=t*e;let r=ld[s];if(r===void 0&&(r=new Float32Array(s),ld[s]=r),t!==0){i.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,n[a].toArray(r,o)}return r}function be(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function Ae(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function Ma(n,t){let e=dd[t];e===void 0&&(e=new Int32Array(t),dd[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function w_(n,t){const e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function T_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(be(e,t))return;n.uniform2fv(this.addr,t),Ae(e,t)}}function b_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(be(e,t))return;n.uniform3fv(this.addr,t),Ae(e,t)}}function A_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(be(e,t))return;n.uniform4fv(this.addr,t),Ae(e,t)}}function R_(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(be(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),Ae(e,t)}else{if(be(e,i))return;fd.set(i),n.uniformMatrix2fv(this.addr,!1,fd),Ae(e,i)}}function C_(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(be(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),Ae(e,t)}else{if(be(e,i))return;ud.set(i),n.uniformMatrix3fv(this.addr,!1,ud),Ae(e,i)}}function P_(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(be(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),Ae(e,t)}else{if(be(e,i))return;hd.set(i),n.uniformMatrix4fv(this.addr,!1,hd),Ae(e,i)}}function L_(n,t){const e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function I_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(be(e,t))return;n.uniform2iv(this.addr,t),Ae(e,t)}}function D_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(be(e,t))return;n.uniform3iv(this.addr,t),Ae(e,t)}}function U_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(be(e,t))return;n.uniform4iv(this.addr,t),Ae(e,t)}}function N_(n,t){const e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function k_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(be(e,t))return;n.uniform2uiv(this.addr,t),Ae(e,t)}}function O_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(be(e,t))return;n.uniform3uiv(this.addr,t),Ae(e,t)}}function F_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(be(e,t))return;n.uniform4uiv(this.addr,t),Ae(e,t)}}function z_(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);const r=this.type===n.SAMPLER_2D_SHADOW?du:lu;e.setTexture2D(t||r,s)}function B_(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture3D(t||uu,s)}function H_(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTextureCube(t||fu,s)}function G_(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture2DArray(t||hu,s)}function V_(n){switch(n){case 5126:return w_;case 35664:return T_;case 35665:return b_;case 35666:return A_;case 35674:return R_;case 35675:return C_;case 35676:return P_;case 5124:case 35670:return L_;case 35667:case 35671:return I_;case 35668:case 35672:return D_;case 35669:case 35673:return U_;case 5125:return N_;case 36294:return k_;case 36295:return O_;case 36296:return F_;case 35678:case 36198:case 36298:case 36306:case 35682:return z_;case 35679:case 36299:case 36307:return B_;case 35680:case 36300:case 36308:case 36293:return H_;case 36289:case 36303:case 36311:case 36292:return G_}}function W_(n,t){n.uniform1fv(this.addr,t)}function $_(n,t){const e=Ds(t,this.size,2);n.uniform2fv(this.addr,e)}function X_(n,t){const e=Ds(t,this.size,3);n.uniform3fv(this.addr,e)}function q_(n,t){const e=Ds(t,this.size,4);n.uniform4fv(this.addr,e)}function Y_(n,t){const e=Ds(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function j_(n,t){const e=Ds(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function Z_(n,t){const e=Ds(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function K_(n,t){n.uniform1iv(this.addr,t)}function J_(n,t){n.uniform2iv(this.addr,t)}function Q_(n,t){n.uniform3iv(this.addr,t)}function tx(n,t){n.uniform4iv(this.addr,t)}function ex(n,t){n.uniform1uiv(this.addr,t)}function nx(n,t){n.uniform2uiv(this.addr,t)}function ix(n,t){n.uniform3uiv(this.addr,t)}function sx(n,t){n.uniform4uiv(this.addr,t)}function rx(n,t,e){const i=this.cache,s=t.length,r=Ma(e,s);be(i,r)||(n.uniform1iv(this.addr,r),Ae(i,r));for(let a=0;a!==s;++a)e.setTexture2D(t[a]||lu,r[a])}function ax(n,t,e){const i=this.cache,s=t.length,r=Ma(e,s);be(i,r)||(n.uniform1iv(this.addr,r),Ae(i,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||uu,r[a])}function ox(n,t,e){const i=this.cache,s=t.length,r=Ma(e,s);be(i,r)||(n.uniform1iv(this.addr,r),Ae(i,r));for(let a=0;a!==s;++a)e.setTextureCube(t[a]||fu,r[a])}function cx(n,t,e){const i=this.cache,s=t.length,r=Ma(e,s);be(i,r)||(n.uniform1iv(this.addr,r),Ae(i,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||hu,r[a])}function lx(n){switch(n){case 5126:return W_;case 35664:return $_;case 35665:return X_;case 35666:return q_;case 35674:return Y_;case 35675:return j_;case 35676:return Z_;case 5124:case 35670:return K_;case 35667:case 35671:return J_;case 35668:case 35672:return Q_;case 35669:case 35673:return tx;case 5125:return ex;case 36294:return nx;case 36295:return ix;case 36296:return sx;case 35678:case 36198:case 36298:case 36306:case 35682:return rx;case 35679:case 36299:case 36307:return ax;case 35680:case 36300:case 36308:case 36293:return ox;case 36289:case 36303:case 36311:case 36292:return cx}}class dx{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=V_(e.type)}}class hx{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=lx(e.type)}}class ux{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const o=s[r];o.setValue(t,e[o.id],i)}}}const po=/(\w+)(\])?(\[|\.)?/g;function pd(n,t){n.seq.push(t),n.map[t.id]=t}function fx(n,t,e){const i=n.name,s=i.length;for(po.lastIndex=0;;){const r=po.exec(i),a=po.lastIndex;let o=r[1];const c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){pd(e,l===void 0?new dx(o,n,t):new hx(o,n,t));break}else{let f=e.map[o];f===void 0&&(f=new ux(o),pd(e,f)),e=f}}}class Wr{constructor(t,e){this.seq=[],this.map={};const i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){const r=t.getActiveUniform(e,s),a=t.getUniformLocation(e,r.name);fx(r,a,this)}}setValue(t,e,i,s){const r=this.map[e];r!==void 0&&r.setValue(t,i,s)}setOptional(t,e,i){const s=e[i];s!==void 0&&this.setValue(t,i,s)}static upload(t,e,i,s){for(let r=0,a=e.length;r!==a;++r){const o=e[r],c=i[o.id];c.needsUpdate!==!1&&o.setValue(t,c.value,s)}}static seqWithValue(t,e){const i=[];for(let s=0,r=t.length;s!==r;++s){const a=t[s];a.id in e&&i.push(a)}return i}}function md(n,t,e){const i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}const px=37297;let mx=0;function gx(n,t){const e=n.split(`
`),i=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){const o=a+1;i.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return i.join(`
`)}function _x(n){const t=ce.getPrimaries(ce.workingColorSpace),e=ce.getPrimaries(n);let i;switch(t===e?i="":t===ea&&e===ta?i="LinearDisplayP3ToLinearSRGB":t===ta&&e===ea&&(i="LinearSRGBToLinearDisplayP3"),n){case ii:case va:return[i,"LinearTransferOETF"];case Me:case xc:return[i,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",n),[i,"LinearTransferOETF"]}}function gd(n,t,e){const i=n.getShaderParameter(t,n.COMPILE_STATUS),s=n.getShaderInfoLog(t).trim();if(i&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const a=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+gx(n.getShaderSource(t),a)}else return s}function xx(n,t){const e=_x(t);return`vec4 ${n}( vec4 value ) { return ${e[0]}( ${e[1]}( value ) ); }`}function vx(n,t){let e;switch(t){case xp:e="Linear";break;case vp:e="Reinhard";break;case yp:e="OptimizedCineon";break;case Oh:e="ACESFilmic";break;case Sp:e="AgX";break;case Mp:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}function yx(n){return[n.extensionDerivatives||n.envMapCubeUVHeight||n.bumpMap||n.normalMapTangentSpace||n.clearcoatNormalMap||n.flatShading||n.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(n.extensionFragDepth||n.logarithmicDepthBuffer)&&n.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",n.extensionDrawBuffers&&n.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(n.extensionShaderTextureLOD||n.envMap||n.transmission)&&n.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter(gs).join(`
`)}function Mx(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":""].filter(gs).join(`
`)}function Sx(n){const t=[];for(const e in n){const i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function Ex(n,t){const e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){const r=n.getActiveAttrib(t,s),a=r.name;let o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:n.getAttribLocation(t,a),locationSize:o}}return e}function gs(n){return n!==""}function _d(n,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function xd(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const wx=/^[ \t]*#include +<([\w\d./]+)>/gm;function Go(n){return n.replace(wx,bx)}const Tx=new Map([["encodings_fragment","colorspace_fragment"],["encodings_pars_fragment","colorspace_pars_fragment"],["output_fragment","opaque_fragment"]]);function bx(n,t){let e=$t[t];if(e===void 0){const i=Tx.get(t);if(i!==void 0)e=$t[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return Go(e)}const Ax=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function vd(n){return n.replace(Ax,Rx)}function Rx(n,t,e,i){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function yd(n){let t="precision "+n.precision+` float;
precision `+n.precision+" int;";return n.precision==="highp"?t+=`
#define HIGH_PRECISION`:n.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function Cx(n){let t="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===Uh?t="SHADOWMAP_TYPE_PCF":n.shadowMapType===Nh?t="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===Yn&&(t="SHADOWMAP_TYPE_VSM"),t}function Px(n){let t="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case Es:case ws:t="ENVMAP_TYPE_CUBE";break;case xa:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Lx(n){let t="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case ws:t="ENVMAP_MODE_REFRACTION";break}return t}function Ix(n){let t="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case kh:t="ENVMAP_BLENDING_MULTIPLY";break;case gp:t="ENVMAP_BLENDING_MIX";break;case _p:t="ENVMAP_BLENDING_ADD";break}return t}function Dx(n){const t=n.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),7*16)),texelHeight:i,maxMip:e}}function Ux(n,t,e,i){const s=n.getContext(),r=e.defines;let a=e.vertexShader,o=e.fragmentShader;const c=Cx(e),l=Px(e),d=Lx(e),f=Ix(e),u=Dx(e),h=e.isWebGL2?"":yx(e),g=Mx(e),_=Sx(r),m=s.createProgram();let p,v,x=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_].filter(gs).join(`
`),p.length>0&&(p+=`
`),v=[h,"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_].filter(gs).join(`
`),v.length>0&&(v+=`
`)):(p=[yd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+d:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors&&e.isWebGL2?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(gs).join(`
`),v=[h,yd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+d:"",e.envMap?"#define "+f:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==yi?"#define TONE_MAPPING":"",e.toneMapping!==yi?$t.tonemapping_pars_fragment:"",e.toneMapping!==yi?vx("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",$t.colorspace_pars_fragment,xx("linearToOutputTexel",e.outputColorSpace),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(gs).join(`
`)),a=Go(a),a=_d(a,e),a=xd(a,e),o=Go(o),o=_d(o,e),o=xd(o,e),a=vd(a),o=vd(o),e.isWebGL2&&e.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,p=[g,"precision mediump sampler2DArray;","#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,v=["precision mediump sampler2DArray;","#define varying in",e.glslVersion===Fl?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Fl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+v);const y=x+p+a,A=x+v+o,E=md(s,s.VERTEX_SHADER,y),S=md(s,s.FRAGMENT_SHADER,A);s.attachShader(m,E),s.attachShader(m,S),e.index0AttributeName!==void 0?s.bindAttribLocation(m,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(m,0,"position"),s.linkProgram(m);function P(V){if(n.debug.checkShaderErrors){const nt=s.getProgramInfoLog(m).trim(),I=s.getShaderInfoLog(E).trim(),O=s.getShaderInfoLog(S).trim();let $=!0,Y=!0;if(s.getProgramParameter(m,s.LINK_STATUS)===!1)if($=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,m,E,S);else{const q=gd(s,E,"vertex"),X=gd(s,S,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(m,s.VALIDATE_STATUS)+`

Program Info Log: `+nt+`
`+q+`
`+X)}else nt!==""?console.warn("THREE.WebGLProgram: Program Info Log:",nt):(I===""||O==="")&&(Y=!1);Y&&(V.diagnostics={runnable:$,programLog:nt,vertexShader:{log:I,prefix:p},fragmentShader:{log:O,prefix:v}})}s.deleteShader(E),s.deleteShader(S),M=new Wr(s,m),T=Ex(s,m)}let M;this.getUniforms=function(){return M===void 0&&P(this),M};let T;this.getAttributes=function(){return T===void 0&&P(this),T};let N=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return N===!1&&(N=s.getProgramParameter(m,px)),N},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(m),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=mx++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=E,this.fragmentShader=S,this}let Nx=0;class kx{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,i=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(i),a=this._getShaderCacheForMaterial(t);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){const e=this.shaderCache;let i=e.get(t);return i===void 0&&(i=new Ox(t),e.set(t,i)),i}}class Ox{constructor(t){this.id=Nx++,this.code=t,this.usedTimes=0}}function Fx(n,t,e,i,s,r,a){const o=new Mc,c=new kx,l=[],d=s.isWebGL2,f=s.logarithmicDepthBuffer,u=s.vertexTextures;let h=s.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(M){return M===0?"uv":`uv${M}`}function m(M,T,N,V,nt){const I=V.fog,O=nt.geometry,$=M.isMeshStandardMaterial?V.environment:null,Y=(M.isMeshStandardMaterial?e:t).get(M.envMap||$),q=Y&&Y.mapping===xa?Y.image.height:null,X=g[M.type];M.precision!==null&&(h=s.getMaxPrecision(M.precision),h!==M.precision&&console.warn("THREE.WebGLProgram.getParameters:",M.precision,"not supported, using",h,"instead."));const J=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,et=J!==void 0?J.length:0;let ut=0;O.morphAttributes.position!==void 0&&(ut=1),O.morphAttributes.normal!==void 0&&(ut=2),O.morphAttributes.color!==void 0&&(ut=3);let W,j,dt,Et;if(X){const $e=In[X];W=$e.vertexShader,j=$e.fragmentShader}else W=M.vertexShader,j=M.fragmentShader,c.update(M),dt=c.getVertexShaderID(M),Et=c.getFragmentShaderID(M);const St=n.getRenderTarget(),Ht=nt.isInstancedMesh===!0,Vt=nt.isBatchedMesh===!0,Lt=!!M.map,te=!!M.matcap,F=!!Y,We=!!M.aoMap,At=!!M.lightMap,Ft=!!M.bumpMap,xt=!!M.normalMap,me=!!M.displacementMap,Xt=!!M.emissiveMap,C=!!M.metalnessMap,w=!!M.roughnessMap,B=M.anisotropy>0,Q=M.clearcoat>0,K=M.iridescence>0,tt=M.sheen>0,vt=M.transmission>0,ot=B&&!!M.anisotropyMap,pt=Q&&!!M.clearcoatMap,Pt=Q&&!!M.clearcoatNormalMap,qt=Q&&!!M.clearcoatRoughnessMap,Z=K&&!!M.iridescenceMap,ae=K&&!!M.iridescenceThicknessMap,Jt=tt&&!!M.sheenColorMap,Nt=tt&&!!M.sheenRoughnessMap,Tt=!!M.specularMap,mt=!!M.specularColorMap,Wt=!!M.specularIntensityMap,ie=vt&&!!M.transmissionMap,xe=vt&&!!M.thicknessMap,jt=!!M.gradientMap,it=!!M.alphaMap,L=M.alphaTest>0,rt=!!M.alphaHash,at=!!M.extensions,It=!!O.attributes.uv1,Rt=!!O.attributes.uv2,le=!!O.attributes.uv3;let de=yi;return M.toneMapped&&(St===null||St.isXRRenderTarget===!0)&&(de=n.toneMapping),{isWebGL2:d,shaderID:X,shaderType:M.type,shaderName:M.name,vertexShader:W,fragmentShader:j,defines:M.defines,customVertexShaderID:dt,customFragmentShaderID:Et,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:h,batching:Vt,instancing:Ht,instancingColor:Ht&&nt.instanceColor!==null,supportsVertexTextures:u,outputColorSpace:St===null?n.outputColorSpace:St.isXRRenderTarget===!0?St.texture.colorSpace:ii,map:Lt,matcap:te,envMap:F,envMapMode:F&&Y.mapping,envMapCubeUVHeight:q,aoMap:We,lightMap:At,bumpMap:Ft,normalMap:xt,displacementMap:u&&me,emissiveMap:Xt,normalMapObjectSpace:xt&&M.normalMapType===Up,normalMapTangentSpace:xt&&M.normalMapType===qh,metalnessMap:C,roughnessMap:w,anisotropy:B,anisotropyMap:ot,clearcoat:Q,clearcoatMap:pt,clearcoatNormalMap:Pt,clearcoatRoughnessMap:qt,iridescence:K,iridescenceMap:Z,iridescenceThicknessMap:ae,sheen:tt,sheenColorMap:Jt,sheenRoughnessMap:Nt,specularMap:Tt,specularColorMap:mt,specularIntensityMap:Wt,transmission:vt,transmissionMap:ie,thicknessMap:xe,gradientMap:jt,opaque:M.transparent===!1&&M.blending===_s,alphaMap:it,alphaTest:L,alphaHash:rt,combine:M.combine,mapUv:Lt&&_(M.map.channel),aoMapUv:We&&_(M.aoMap.channel),lightMapUv:At&&_(M.lightMap.channel),bumpMapUv:Ft&&_(M.bumpMap.channel),normalMapUv:xt&&_(M.normalMap.channel),displacementMapUv:me&&_(M.displacementMap.channel),emissiveMapUv:Xt&&_(M.emissiveMap.channel),metalnessMapUv:C&&_(M.metalnessMap.channel),roughnessMapUv:w&&_(M.roughnessMap.channel),anisotropyMapUv:ot&&_(M.anisotropyMap.channel),clearcoatMapUv:pt&&_(M.clearcoatMap.channel),clearcoatNormalMapUv:Pt&&_(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:qt&&_(M.clearcoatRoughnessMap.channel),iridescenceMapUv:Z&&_(M.iridescenceMap.channel),iridescenceThicknessMapUv:ae&&_(M.iridescenceThicknessMap.channel),sheenColorMapUv:Jt&&_(M.sheenColorMap.channel),sheenRoughnessMapUv:Nt&&_(M.sheenRoughnessMap.channel),specularMapUv:Tt&&_(M.specularMap.channel),specularColorMapUv:mt&&_(M.specularColorMap.channel),specularIntensityMapUv:Wt&&_(M.specularIntensityMap.channel),transmissionMapUv:ie&&_(M.transmissionMap.channel),thicknessMapUv:xe&&_(M.thicknessMap.channel),alphaMapUv:it&&_(M.alphaMap.channel),vertexTangents:!!O.attributes.tangent&&(xt||B),vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,vertexUv1s:It,vertexUv2s:Rt,vertexUv3s:le,pointsUvs:nt.isPoints===!0&&!!O.attributes.uv&&(Lt||it),fog:!!I,useFog:M.fog===!0,fogExp2:I&&I.isFogExp2,flatShading:M.flatShading===!0,sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:f,skinning:nt.isSkinnedMesh===!0,morphTargets:O.morphAttributes.position!==void 0,morphNormals:O.morphAttributes.normal!==void 0,morphColors:O.morphAttributes.color!==void 0,morphTargetsCount:et,morphTextureStride:ut,numDirLights:T.directional.length,numPointLights:T.point.length,numSpotLights:T.spot.length,numSpotLightMaps:T.spotLightMap.length,numRectAreaLights:T.rectArea.length,numHemiLights:T.hemi.length,numDirLightShadows:T.directionalShadowMap.length,numPointLightShadows:T.pointShadowMap.length,numSpotLightShadows:T.spotShadowMap.length,numSpotLightShadowsWithMaps:T.numSpotLightShadowsWithMaps,numLightProbes:T.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:M.dithering,shadowMapEnabled:n.shadowMap.enabled&&N.length>0,shadowMapType:n.shadowMap.type,toneMapping:de,useLegacyLights:n._useLegacyLights,decodeVideoTexture:Lt&&M.map.isVideoTexture===!0&&ce.getTransfer(M.map.colorSpace)===ue,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===jn,flipSided:M.side===tn,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionDerivatives:at&&M.extensions.derivatives===!0,extensionFragDepth:at&&M.extensions.fragDepth===!0,extensionDrawBuffers:at&&M.extensions.drawBuffers===!0,extensionShaderTextureLOD:at&&M.extensions.shaderTextureLOD===!0,extensionClipCullDistance:at&&M.extensions.clipCullDistance&&i.has("WEBGL_clip_cull_distance"),rendererExtensionFragDepth:d||i.has("EXT_frag_depth"),rendererExtensionDrawBuffers:d||i.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:d||i.has("EXT_shader_texture_lod"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()}}function p(M){const T=[];if(M.shaderID?T.push(M.shaderID):(T.push(M.customVertexShaderID),T.push(M.customFragmentShaderID)),M.defines!==void 0)for(const N in M.defines)T.push(N),T.push(M.defines[N]);return M.isRawShaderMaterial===!1&&(v(T,M),x(T,M),T.push(n.outputColorSpace)),T.push(M.customProgramCacheKey),T.join()}function v(M,T){M.push(T.precision),M.push(T.outputColorSpace),M.push(T.envMapMode),M.push(T.envMapCubeUVHeight),M.push(T.mapUv),M.push(T.alphaMapUv),M.push(T.lightMapUv),M.push(T.aoMapUv),M.push(T.bumpMapUv),M.push(T.normalMapUv),M.push(T.displacementMapUv),M.push(T.emissiveMapUv),M.push(T.metalnessMapUv),M.push(T.roughnessMapUv),M.push(T.anisotropyMapUv),M.push(T.clearcoatMapUv),M.push(T.clearcoatNormalMapUv),M.push(T.clearcoatRoughnessMapUv),M.push(T.iridescenceMapUv),M.push(T.iridescenceThicknessMapUv),M.push(T.sheenColorMapUv),M.push(T.sheenRoughnessMapUv),M.push(T.specularMapUv),M.push(T.specularColorMapUv),M.push(T.specularIntensityMapUv),M.push(T.transmissionMapUv),M.push(T.thicknessMapUv),M.push(T.combine),M.push(T.fogExp2),M.push(T.sizeAttenuation),M.push(T.morphTargetsCount),M.push(T.morphAttributeCount),M.push(T.numDirLights),M.push(T.numPointLights),M.push(T.numSpotLights),M.push(T.numSpotLightMaps),M.push(T.numHemiLights),M.push(T.numRectAreaLights),M.push(T.numDirLightShadows),M.push(T.numPointLightShadows),M.push(T.numSpotLightShadows),M.push(T.numSpotLightShadowsWithMaps),M.push(T.numLightProbes),M.push(T.shadowMapType),M.push(T.toneMapping),M.push(T.numClippingPlanes),M.push(T.numClipIntersection),M.push(T.depthPacking)}function x(M,T){o.disableAll(),T.isWebGL2&&o.enable(0),T.supportsVertexTextures&&o.enable(1),T.instancing&&o.enable(2),T.instancingColor&&o.enable(3),T.matcap&&o.enable(4),T.envMap&&o.enable(5),T.normalMapObjectSpace&&o.enable(6),T.normalMapTangentSpace&&o.enable(7),T.clearcoat&&o.enable(8),T.iridescence&&o.enable(9),T.alphaTest&&o.enable(10),T.vertexColors&&o.enable(11),T.vertexAlphas&&o.enable(12),T.vertexUv1s&&o.enable(13),T.vertexUv2s&&o.enable(14),T.vertexUv3s&&o.enable(15),T.vertexTangents&&o.enable(16),T.anisotropy&&o.enable(17),T.alphaHash&&o.enable(18),T.batching&&o.enable(19),M.push(o.mask),o.disableAll(),T.fog&&o.enable(0),T.useFog&&o.enable(1),T.flatShading&&o.enable(2),T.logarithmicDepthBuffer&&o.enable(3),T.skinning&&o.enable(4),T.morphTargets&&o.enable(5),T.morphNormals&&o.enable(6),T.morphColors&&o.enable(7),T.premultipliedAlpha&&o.enable(8),T.shadowMapEnabled&&o.enable(9),T.useLegacyLights&&o.enable(10),T.doubleSided&&o.enable(11),T.flipSided&&o.enable(12),T.useDepthPacking&&o.enable(13),T.dithering&&o.enable(14),T.transmission&&o.enable(15),T.sheen&&o.enable(16),T.opaque&&o.enable(17),T.pointsUvs&&o.enable(18),T.decodeVideoTexture&&o.enable(19),M.push(o.mask)}function y(M){const T=g[M.type];let N;if(T){const V=In[T];N=ym.clone(V.uniforms)}else N=M.uniforms;return N}function A(M,T){let N;for(let V=0,nt=l.length;V<nt;V++){const I=l[V];if(I.cacheKey===T){N=I,++N.usedTimes;break}}return N===void 0&&(N=new Ux(n,T,M,r),l.push(N)),N}function E(M){if(--M.usedTimes===0){const T=l.indexOf(M);l[T]=l[l.length-1],l.pop(),M.destroy()}}function S(M){c.remove(M)}function P(){c.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:y,acquireProgram:A,releaseProgram:E,releaseShaderCache:S,programs:l,dispose:P}}function zx(){let n=new WeakMap;function t(r){let a=n.get(r);return a===void 0&&(a={},n.set(r,a)),a}function e(r){n.delete(r)}function i(r,a,o){n.get(r)[a]=o}function s(){n=new WeakMap}return{get:t,remove:e,update:i,dispose:s}}function Bx(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.z!==t.z?n.z-t.z:n.id-t.id}function Md(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function Sd(){const n=[];let t=0;const e=[],i=[],s=[];function r(){t=0,e.length=0,i.length=0,s.length=0}function a(f,u,h,g,_,m){let p=n[t];return p===void 0?(p={id:f.id,object:f,geometry:u,material:h,groupOrder:g,renderOrder:f.renderOrder,z:_,group:m},n[t]=p):(p.id=f.id,p.object=f,p.geometry=u,p.material=h,p.groupOrder=g,p.renderOrder=f.renderOrder,p.z=_,p.group=m),t++,p}function o(f,u,h,g,_,m){const p=a(f,u,h,g,_,m);h.transmission>0?i.push(p):h.transparent===!0?s.push(p):e.push(p)}function c(f,u,h,g,_,m){const p=a(f,u,h,g,_,m);h.transmission>0?i.unshift(p):h.transparent===!0?s.unshift(p):e.unshift(p)}function l(f,u){e.length>1&&e.sort(f||Bx),i.length>1&&i.sort(u||Md),s.length>1&&s.sort(u||Md)}function d(){for(let f=t,u=n.length;f<u;f++){const h=n[f];if(h.id===null)break;h.id=null,h.object=null,h.geometry=null,h.material=null,h.group=null}}return{opaque:e,transmissive:i,transparent:s,init:r,push:o,unshift:c,finish:d,sort:l}}function Hx(){let n=new WeakMap;function t(i,s){const r=n.get(i);let a;return r===void 0?(a=new Sd,n.set(i,[a])):s>=r.length?(a=new Sd,r.push(a)):a=r[s],a}function e(){n=new WeakMap}return{get:t,dispose:e}}function Gx(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new D,color:new wt};break;case"SpotLight":e={position:new D,direction:new D,color:new wt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new D,color:new wt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new D,skyColor:new wt,groundColor:new wt};break;case"RectAreaLight":e={color:new wt,position:new D,halfWidth:new D,halfHeight:new D};break}return n[t.id]=e,e}}}function Vx(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Mt};break;case"SpotLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Mt};break;case"PointLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Mt,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}let Wx=0;function $x(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function Xx(n,t){const e=new Gx,i=Vx(),s={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let d=0;d<9;d++)s.probe.push(new D);const r=new D,a=new Te,o=new Te;function c(d,f){let u=0,h=0,g=0;for(let V=0;V<9;V++)s.probe[V].set(0,0,0);let _=0,m=0,p=0,v=0,x=0,y=0,A=0,E=0,S=0,P=0,M=0;d.sort($x);const T=f===!0?Math.PI:1;for(let V=0,nt=d.length;V<nt;V++){const I=d[V],O=I.color,$=I.intensity,Y=I.distance,q=I.shadow&&I.shadow.map?I.shadow.map.texture:null;if(I.isAmbientLight)u+=O.r*$*T,h+=O.g*$*T,g+=O.b*$*T;else if(I.isLightProbe){for(let X=0;X<9;X++)s.probe[X].addScaledVector(I.sh.coefficients[X],$);M++}else if(I.isDirectionalLight){const X=e.get(I);if(X.color.copy(I.color).multiplyScalar(I.intensity*T),I.castShadow){const J=I.shadow,et=i.get(I);et.shadowBias=J.bias,et.shadowNormalBias=J.normalBias,et.shadowRadius=J.radius,et.shadowMapSize=J.mapSize,s.directionalShadow[_]=et,s.directionalShadowMap[_]=q,s.directionalShadowMatrix[_]=I.shadow.matrix,y++}s.directional[_]=X,_++}else if(I.isSpotLight){const X=e.get(I);X.position.setFromMatrixPosition(I.matrixWorld),X.color.copy(O).multiplyScalar($*T),X.distance=Y,X.coneCos=Math.cos(I.angle),X.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),X.decay=I.decay,s.spot[p]=X;const J=I.shadow;if(I.map&&(s.spotLightMap[S]=I.map,S++,J.updateMatrices(I),I.castShadow&&P++),s.spotLightMatrix[p]=J.matrix,I.castShadow){const et=i.get(I);et.shadowBias=J.bias,et.shadowNormalBias=J.normalBias,et.shadowRadius=J.radius,et.shadowMapSize=J.mapSize,s.spotShadow[p]=et,s.spotShadowMap[p]=q,E++}p++}else if(I.isRectAreaLight){const X=e.get(I);X.color.copy(O).multiplyScalar($),X.halfWidth.set(I.width*.5,0,0),X.halfHeight.set(0,I.height*.5,0),s.rectArea[v]=X,v++}else if(I.isPointLight){const X=e.get(I);if(X.color.copy(I.color).multiplyScalar(I.intensity*T),X.distance=I.distance,X.decay=I.decay,I.castShadow){const J=I.shadow,et=i.get(I);et.shadowBias=J.bias,et.shadowNormalBias=J.normalBias,et.shadowRadius=J.radius,et.shadowMapSize=J.mapSize,et.shadowCameraNear=J.camera.near,et.shadowCameraFar=J.camera.far,s.pointShadow[m]=et,s.pointShadowMap[m]=q,s.pointShadowMatrix[m]=I.shadow.matrix,A++}s.point[m]=X,m++}else if(I.isHemisphereLight){const X=e.get(I);X.skyColor.copy(I.color).multiplyScalar($*T),X.groundColor.copy(I.groundColor).multiplyScalar($*T),s.hemi[x]=X,x++}}v>0&&(t.isWebGL2?n.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=st.LTC_FLOAT_1,s.rectAreaLTC2=st.LTC_FLOAT_2):(s.rectAreaLTC1=st.LTC_HALF_1,s.rectAreaLTC2=st.LTC_HALF_2):n.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=st.LTC_FLOAT_1,s.rectAreaLTC2=st.LTC_FLOAT_2):n.has("OES_texture_half_float_linear")===!0?(s.rectAreaLTC1=st.LTC_HALF_1,s.rectAreaLTC2=st.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),s.ambient[0]=u,s.ambient[1]=h,s.ambient[2]=g;const N=s.hash;(N.directionalLength!==_||N.pointLength!==m||N.spotLength!==p||N.rectAreaLength!==v||N.hemiLength!==x||N.numDirectionalShadows!==y||N.numPointShadows!==A||N.numSpotShadows!==E||N.numSpotMaps!==S||N.numLightProbes!==M)&&(s.directional.length=_,s.spot.length=p,s.rectArea.length=v,s.point.length=m,s.hemi.length=x,s.directionalShadow.length=y,s.directionalShadowMap.length=y,s.pointShadow.length=A,s.pointShadowMap.length=A,s.spotShadow.length=E,s.spotShadowMap.length=E,s.directionalShadowMatrix.length=y,s.pointShadowMatrix.length=A,s.spotLightMatrix.length=E+S-P,s.spotLightMap.length=S,s.numSpotLightShadowsWithMaps=P,s.numLightProbes=M,N.directionalLength=_,N.pointLength=m,N.spotLength=p,N.rectAreaLength=v,N.hemiLength=x,N.numDirectionalShadows=y,N.numPointShadows=A,N.numSpotShadows=E,N.numSpotMaps=S,N.numLightProbes=M,s.version=Wx++)}function l(d,f){let u=0,h=0,g=0,_=0,m=0;const p=f.matrixWorldInverse;for(let v=0,x=d.length;v<x;v++){const y=d[v];if(y.isDirectionalLight){const A=s.directional[u];A.direction.setFromMatrixPosition(y.matrixWorld),r.setFromMatrixPosition(y.target.matrixWorld),A.direction.sub(r),A.direction.transformDirection(p),u++}else if(y.isSpotLight){const A=s.spot[g];A.position.setFromMatrixPosition(y.matrixWorld),A.position.applyMatrix4(p),A.direction.setFromMatrixPosition(y.matrixWorld),r.setFromMatrixPosition(y.target.matrixWorld),A.direction.sub(r),A.direction.transformDirection(p),g++}else if(y.isRectAreaLight){const A=s.rectArea[_];A.position.setFromMatrixPosition(y.matrixWorld),A.position.applyMatrix4(p),o.identity(),a.copy(y.matrixWorld),a.premultiply(p),o.extractRotation(a),A.halfWidth.set(y.width*.5,0,0),A.halfHeight.set(0,y.height*.5,0),A.halfWidth.applyMatrix4(o),A.halfHeight.applyMatrix4(o),_++}else if(y.isPointLight){const A=s.point[h];A.position.setFromMatrixPosition(y.matrixWorld),A.position.applyMatrix4(p),h++}else if(y.isHemisphereLight){const A=s.hemi[m];A.direction.setFromMatrixPosition(y.matrixWorld),A.direction.transformDirection(p),m++}}}return{setup:c,setupView:l,state:s}}function Ed(n,t){const e=new Xx(n,t),i=[],s=[];function r(){i.length=0,s.length=0}function a(f){i.push(f)}function o(f){s.push(f)}function c(f){e.setup(i,f)}function l(f){e.setupView(i,f)}return{init:r,state:{lightsArray:i,shadowsArray:s,lights:e},setupLights:c,setupLightsView:l,pushLight:a,pushShadow:o}}function qx(n,t){let e=new WeakMap;function i(r,a=0){const o=e.get(r);let c;return o===void 0?(c=new Ed(n,t),e.set(r,[c])):a>=o.length?(c=new Ed(n,t),o.push(c)):c=o[a],c}function s(){e=new WeakMap}return{get:i,dispose:s}}class Yx extends Is{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Ip,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class jx extends Is{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const Zx=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Kx=`uniform sampler2D shadow_pass;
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
}`;function Jx(n,t,e){let i=new Sc;const s=new Mt,r=new Mt,a=new De,o=new Yx({depthPacking:Dp}),c=new jx,l={},d=e.maxTextureSize,f={[Ti]:tn,[tn]:Ti,[jn]:jn},u=new Wi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Mt},radius:{value:4}},vertexShader:Zx,fragmentShader:Kx}),h=u.clone();h.defines.HORIZONTAL_PASS=1;const g=new Fe;g.setAttribute("position",new _n(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new Ot(g,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Uh;let p=this.type;this.render=function(E,S,P){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||E.length===0)return;const M=n.getRenderTarget(),T=n.getActiveCubeFace(),N=n.getActiveMipmapLevel(),V=n.state;V.setBlending(vi),V.buffers.color.setClear(1,1,1,1),V.buffers.depth.setTest(!0),V.setScissorTest(!1);const nt=p!==Yn&&this.type===Yn,I=p===Yn&&this.type!==Yn;for(let O=0,$=E.length;O<$;O++){const Y=E[O],q=Y.shadow;if(q===void 0){console.warn("THREE.WebGLShadowMap:",Y,"has no shadow.");continue}if(q.autoUpdate===!1&&q.needsUpdate===!1)continue;s.copy(q.mapSize);const X=q.getFrameExtents();if(s.multiply(X),r.copy(q.mapSize),(s.x>d||s.y>d)&&(s.x>d&&(r.x=Math.floor(d/X.x),s.x=r.x*X.x,q.mapSize.x=r.x),s.y>d&&(r.y=Math.floor(d/X.y),s.y=r.y*X.y,q.mapSize.y=r.y)),q.map===null||nt===!0||I===!0){const et=this.type!==Yn?{minFilter:je,magFilter:je}:{};q.map!==null&&q.map.dispose(),q.map=new Vi(s.x,s.y,et),q.map.texture.name=Y.name+".shadowMap",q.camera.updateProjectionMatrix()}n.setRenderTarget(q.map),n.clear();const J=q.getViewportCount();for(let et=0;et<J;et++){const ut=q.getViewport(et);a.set(r.x*ut.x,r.y*ut.y,r.x*ut.z,r.y*ut.w),V.viewport(a),q.updateMatrices(Y,et),i=q.getFrustum(),y(S,P,q.camera,Y,this.type)}q.isPointLightShadow!==!0&&this.type===Yn&&v(q,P),q.needsUpdate=!1}p=this.type,m.needsUpdate=!1,n.setRenderTarget(M,T,N)};function v(E,S){const P=t.update(_);u.defines.VSM_SAMPLES!==E.blurSamples&&(u.defines.VSM_SAMPLES=E.blurSamples,h.defines.VSM_SAMPLES=E.blurSamples,u.needsUpdate=!0,h.needsUpdate=!0),E.mapPass===null&&(E.mapPass=new Vi(s.x,s.y)),u.uniforms.shadow_pass.value=E.map.texture,u.uniforms.resolution.value=E.mapSize,u.uniforms.radius.value=E.radius,n.setRenderTarget(E.mapPass),n.clear(),n.renderBufferDirect(S,null,P,u,_,null),h.uniforms.shadow_pass.value=E.mapPass.texture,h.uniforms.resolution.value=E.mapSize,h.uniforms.radius.value=E.radius,n.setRenderTarget(E.map),n.clear(),n.renderBufferDirect(S,null,P,h,_,null)}function x(E,S,P,M){let T=null;const N=P.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(N!==void 0)T=N;else if(T=P.isPointLight===!0?c:o,n.localClippingEnabled&&S.clipShadows===!0&&Array.isArray(S.clippingPlanes)&&S.clippingPlanes.length!==0||S.displacementMap&&S.displacementScale!==0||S.alphaMap&&S.alphaTest>0||S.map&&S.alphaTest>0){const V=T.uuid,nt=S.uuid;let I=l[V];I===void 0&&(I={},l[V]=I);let O=I[nt];O===void 0&&(O=T.clone(),I[nt]=O,S.addEventListener("dispose",A)),T=O}if(T.visible=S.visible,T.wireframe=S.wireframe,M===Yn?T.side=S.shadowSide!==null?S.shadowSide:S.side:T.side=S.shadowSide!==null?S.shadowSide:f[S.side],T.alphaMap=S.alphaMap,T.alphaTest=S.alphaTest,T.map=S.map,T.clipShadows=S.clipShadows,T.clippingPlanes=S.clippingPlanes,T.clipIntersection=S.clipIntersection,T.displacementMap=S.displacementMap,T.displacementScale=S.displacementScale,T.displacementBias=S.displacementBias,T.wireframeLinewidth=S.wireframeLinewidth,T.linewidth=S.linewidth,P.isPointLight===!0&&T.isMeshDistanceMaterial===!0){const V=n.properties.get(T);V.light=P}return T}function y(E,S,P,M,T){if(E.visible===!1)return;if(E.layers.test(S.layers)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&T===Yn)&&(!E.frustumCulled||i.intersectsObject(E))){E.modelViewMatrix.multiplyMatrices(P.matrixWorldInverse,E.matrixWorld);const nt=t.update(E),I=E.material;if(Array.isArray(I)){const O=nt.groups;for(let $=0,Y=O.length;$<Y;$++){const q=O[$],X=I[q.materialIndex];if(X&&X.visible){const J=x(E,X,M,T);E.onBeforeShadow(n,E,S,P,nt,J,q),n.renderBufferDirect(P,null,nt,J,E,q),E.onAfterShadow(n,E,S,P,nt,J,q)}}}else if(I.visible){const O=x(E,I,M,T);E.onBeforeShadow(n,E,S,P,nt,O,null),n.renderBufferDirect(P,null,nt,O,E,null),E.onAfterShadow(n,E,S,P,nt,O,null)}}const V=E.children;for(let nt=0,I=V.length;nt<I;nt++)y(V[nt],S,P,M,T)}function A(E){E.target.removeEventListener("dispose",A);for(const P in l){const M=l[P],T=E.target.uuid;T in M&&(M[T].dispose(),delete M[T])}}}function Qx(n,t,e){const i=e.isWebGL2;function s(){let L=!1;const rt=new De;let at=null;const It=new De(0,0,0,0);return{setMask:function(Rt){at!==Rt&&!L&&(n.colorMask(Rt,Rt,Rt,Rt),at=Rt)},setLocked:function(Rt){L=Rt},setClear:function(Rt,le,de,Re,$e){$e===!0&&(Rt*=Re,le*=Re,de*=Re),rt.set(Rt,le,de,Re),It.equals(rt)===!1&&(n.clearColor(Rt,le,de,Re),It.copy(rt))},reset:function(){L=!1,at=null,It.set(-1,0,0,0)}}}function r(){let L=!1,rt=null,at=null,It=null;return{setTest:function(Rt){Rt?Vt(n.DEPTH_TEST):Lt(n.DEPTH_TEST)},setMask:function(Rt){rt!==Rt&&!L&&(n.depthMask(Rt),rt=Rt)},setFunc:function(Rt){if(at!==Rt){switch(Rt){case lp:n.depthFunc(n.NEVER);break;case dp:n.depthFunc(n.ALWAYS);break;case hp:n.depthFunc(n.LESS);break;case Jr:n.depthFunc(n.LEQUAL);break;case up:n.depthFunc(n.EQUAL);break;case fp:n.depthFunc(n.GEQUAL);break;case pp:n.depthFunc(n.GREATER);break;case mp:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}at=Rt}},setLocked:function(Rt){L=Rt},setClear:function(Rt){It!==Rt&&(n.clearDepth(Rt),It=Rt)},reset:function(){L=!1,rt=null,at=null,It=null}}}function a(){let L=!1,rt=null,at=null,It=null,Rt=null,le=null,de=null,Re=null,$e=null;return{setTest:function(he){L||(he?Vt(n.STENCIL_TEST):Lt(n.STENCIL_TEST))},setMask:function(he){rt!==he&&!L&&(n.stencilMask(he),rt=he)},setFunc:function(he,Xe,Rn){(at!==he||It!==Xe||Rt!==Rn)&&(n.stencilFunc(he,Xe,Rn),at=he,It=Xe,Rt=Rn)},setOp:function(he,Xe,Rn){(le!==he||de!==Xe||Re!==Rn)&&(n.stencilOp(he,Xe,Rn),le=he,de=Xe,Re=Rn)},setLocked:function(he){L=he},setClear:function(he){$e!==he&&(n.clearStencil(he),$e=he)},reset:function(){L=!1,rt=null,at=null,It=null,Rt=null,le=null,de=null,Re=null,$e=null}}}const o=new s,c=new r,l=new a,d=new WeakMap,f=new WeakMap;let u={},h={},g=new WeakMap,_=[],m=null,p=!1,v=null,x=null,y=null,A=null,E=null,S=null,P=null,M=new wt(0,0,0),T=0,N=!1,V=null,nt=null,I=null,O=null,$=null;const Y=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let q=!1,X=0;const J=n.getParameter(n.VERSION);J.indexOf("WebGL")!==-1?(X=parseFloat(/^WebGL (\d)/.exec(J)[1]),q=X>=1):J.indexOf("OpenGL ES")!==-1&&(X=parseFloat(/^OpenGL ES (\d)/.exec(J)[1]),q=X>=2);let et=null,ut={};const W=n.getParameter(n.SCISSOR_BOX),j=n.getParameter(n.VIEWPORT),dt=new De().fromArray(W),Et=new De().fromArray(j);function St(L,rt,at,It){const Rt=new Uint8Array(4),le=n.createTexture();n.bindTexture(L,le),n.texParameteri(L,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(L,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let de=0;de<at;de++)i&&(L===n.TEXTURE_3D||L===n.TEXTURE_2D_ARRAY)?n.texImage3D(rt,0,n.RGBA,1,1,It,0,n.RGBA,n.UNSIGNED_BYTE,Rt):n.texImage2D(rt+de,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,Rt);return le}const Ht={};Ht[n.TEXTURE_2D]=St(n.TEXTURE_2D,n.TEXTURE_2D,1),Ht[n.TEXTURE_CUBE_MAP]=St(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),i&&(Ht[n.TEXTURE_2D_ARRAY]=St(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Ht[n.TEXTURE_3D]=St(n.TEXTURE_3D,n.TEXTURE_3D,1,1)),o.setClear(0,0,0,1),c.setClear(1),l.setClear(0),Vt(n.DEPTH_TEST),c.setFunc(Jr),Xt(!1),C(rl),Vt(n.CULL_FACE),xt(vi);function Vt(L){u[L]!==!0&&(n.enable(L),u[L]=!0)}function Lt(L){u[L]!==!1&&(n.disable(L),u[L]=!1)}function te(L,rt){return h[L]!==rt?(n.bindFramebuffer(L,rt),h[L]=rt,i&&(L===n.DRAW_FRAMEBUFFER&&(h[n.FRAMEBUFFER]=rt),L===n.FRAMEBUFFER&&(h[n.DRAW_FRAMEBUFFER]=rt)),!0):!1}function F(L,rt){let at=_,It=!1;if(L)if(at=g.get(rt),at===void 0&&(at=[],g.set(rt,at)),L.isWebGLMultipleRenderTargets){const Rt=L.texture;if(at.length!==Rt.length||at[0]!==n.COLOR_ATTACHMENT0){for(let le=0,de=Rt.length;le<de;le++)at[le]=n.COLOR_ATTACHMENT0+le;at.length=Rt.length,It=!0}}else at[0]!==n.COLOR_ATTACHMENT0&&(at[0]=n.COLOR_ATTACHMENT0,It=!0);else at[0]!==n.BACK&&(at[0]=n.BACK,It=!0);It&&(e.isWebGL2?n.drawBuffers(at):t.get("WEBGL_draw_buffers").drawBuffersWEBGL(at))}function We(L){return m!==L?(n.useProgram(L),m=L,!0):!1}const At={[Oi]:n.FUNC_ADD,[Yf]:n.FUNC_SUBTRACT,[jf]:n.FUNC_REVERSE_SUBTRACT};if(i)At[ll]=n.MIN,At[dl]=n.MAX;else{const L=t.get("EXT_blend_minmax");L!==null&&(At[ll]=L.MIN_EXT,At[dl]=L.MAX_EXT)}const Ft={[Zf]:n.ZERO,[Kf]:n.ONE,[Jf]:n.SRC_COLOR,[Do]:n.SRC_ALPHA,[sp]:n.SRC_ALPHA_SATURATE,[np]:n.DST_COLOR,[tp]:n.DST_ALPHA,[Qf]:n.ONE_MINUS_SRC_COLOR,[Uo]:n.ONE_MINUS_SRC_ALPHA,[ip]:n.ONE_MINUS_DST_COLOR,[ep]:n.ONE_MINUS_DST_ALPHA,[rp]:n.CONSTANT_COLOR,[ap]:n.ONE_MINUS_CONSTANT_COLOR,[op]:n.CONSTANT_ALPHA,[cp]:n.ONE_MINUS_CONSTANT_ALPHA};function xt(L,rt,at,It,Rt,le,de,Re,$e,he){if(L===vi){p===!0&&(Lt(n.BLEND),p=!1);return}if(p===!1&&(Vt(n.BLEND),p=!0),L!==qf){if(L!==v||he!==N){if((x!==Oi||E!==Oi)&&(n.blendEquation(n.FUNC_ADD),x=Oi,E=Oi),he)switch(L){case _s:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case al:n.blendFunc(n.ONE,n.ONE);break;case ol:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case cl:n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}else switch(L){case _s:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case al:n.blendFunc(n.SRC_ALPHA,n.ONE);break;case ol:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case cl:n.blendFunc(n.ZERO,n.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}y=null,A=null,S=null,P=null,M.set(0,0,0),T=0,v=L,N=he}return}Rt=Rt||rt,le=le||at,de=de||It,(rt!==x||Rt!==E)&&(n.blendEquationSeparate(At[rt],At[Rt]),x=rt,E=Rt),(at!==y||It!==A||le!==S||de!==P)&&(n.blendFuncSeparate(Ft[at],Ft[It],Ft[le],Ft[de]),y=at,A=It,S=le,P=de),(Re.equals(M)===!1||$e!==T)&&(n.blendColor(Re.r,Re.g,Re.b,$e),M.copy(Re),T=$e),v=L,N=!1}function me(L,rt){L.side===jn?Lt(n.CULL_FACE):Vt(n.CULL_FACE);let at=L.side===tn;rt&&(at=!at),Xt(at),L.blending===_s&&L.transparent===!1?xt(vi):xt(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),c.setFunc(L.depthFunc),c.setTest(L.depthTest),c.setMask(L.depthWrite),o.setMask(L.colorWrite);const It=L.stencilWrite;l.setTest(It),It&&(l.setMask(L.stencilWriteMask),l.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),l.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),B(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?Vt(n.SAMPLE_ALPHA_TO_COVERAGE):Lt(n.SAMPLE_ALPHA_TO_COVERAGE)}function Xt(L){V!==L&&(L?n.frontFace(n.CW):n.frontFace(n.CCW),V=L)}function C(L){L!==$f?(Vt(n.CULL_FACE),L!==nt&&(L===rl?n.cullFace(n.BACK):L===Xf?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Lt(n.CULL_FACE),nt=L}function w(L){L!==I&&(q&&n.lineWidth(L),I=L)}function B(L,rt,at){L?(Vt(n.POLYGON_OFFSET_FILL),(O!==rt||$!==at)&&(n.polygonOffset(rt,at),O=rt,$=at)):Lt(n.POLYGON_OFFSET_FILL)}function Q(L){L?Vt(n.SCISSOR_TEST):Lt(n.SCISSOR_TEST)}function K(L){L===void 0&&(L=n.TEXTURE0+Y-1),et!==L&&(n.activeTexture(L),et=L)}function tt(L,rt,at){at===void 0&&(et===null?at=n.TEXTURE0+Y-1:at=et);let It=ut[at];It===void 0&&(It={type:void 0,texture:void 0},ut[at]=It),(It.type!==L||It.texture!==rt)&&(et!==at&&(n.activeTexture(at),et=at),n.bindTexture(L,rt||Ht[L]),It.type=L,It.texture=rt)}function vt(){const L=ut[et];L!==void 0&&L.type!==void 0&&(n.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function ot(){try{n.compressedTexImage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function pt(){try{n.compressedTexImage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Pt(){try{n.texSubImage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function qt(){try{n.texSubImage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Z(){try{n.compressedTexSubImage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function ae(){try{n.compressedTexSubImage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Jt(){try{n.texStorage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Nt(){try{n.texStorage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Tt(){try{n.texImage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function mt(){try{n.texImage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Wt(L){dt.equals(L)===!1&&(n.scissor(L.x,L.y,L.z,L.w),dt.copy(L))}function ie(L){Et.equals(L)===!1&&(n.viewport(L.x,L.y,L.z,L.w),Et.copy(L))}function xe(L,rt){let at=f.get(rt);at===void 0&&(at=new WeakMap,f.set(rt,at));let It=at.get(L);It===void 0&&(It=n.getUniformBlockIndex(rt,L.name),at.set(L,It))}function jt(L,rt){const It=f.get(rt).get(L);d.get(rt)!==It&&(n.uniformBlockBinding(rt,It,L.__bindingPointIndex),d.set(rt,It))}function it(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),i===!0&&(n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null)),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),u={},et=null,ut={},h={},g=new WeakMap,_=[],m=null,p=!1,v=null,x=null,y=null,A=null,E=null,S=null,P=null,M=new wt(0,0,0),T=0,N=!1,V=null,nt=null,I=null,O=null,$=null,dt.set(0,0,n.canvas.width,n.canvas.height),Et.set(0,0,n.canvas.width,n.canvas.height),o.reset(),c.reset(),l.reset()}return{buffers:{color:o,depth:c,stencil:l},enable:Vt,disable:Lt,bindFramebuffer:te,drawBuffers:F,useProgram:We,setBlending:xt,setMaterial:me,setFlipSided:Xt,setCullFace:C,setLineWidth:w,setPolygonOffset:B,setScissorTest:Q,activeTexture:K,bindTexture:tt,unbindTexture:vt,compressedTexImage2D:ot,compressedTexImage3D:pt,texImage2D:Tt,texImage3D:mt,updateUBOMapping:xe,uniformBlockBinding:jt,texStorage2D:Jt,texStorage3D:Nt,texSubImage2D:Pt,texSubImage3D:qt,compressedTexSubImage2D:Z,compressedTexSubImage3D:ae,scissor:Wt,viewport:ie,reset:it}}function tv(n,t,e,i,s,r,a){const o=s.isWebGL2,c=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),d=new WeakMap;let f;const u=new WeakMap;let h=!1;try{h=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(C,w){return h?new OffscreenCanvas(C,w):sa("canvas")}function _(C,w,B,Q){let K=1;if((C.width>Q||C.height>Q)&&(K=Q/Math.max(C.width,C.height)),K<1||w===!0)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap){const tt=w?ia:Math.floor,vt=tt(K*C.width),ot=tt(K*C.height);f===void 0&&(f=g(vt,ot));const pt=B?g(vt,ot):f;return pt.width=vt,pt.height=ot,pt.getContext("2d").drawImage(C,0,0,vt,ot),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+C.width+"x"+C.height+") to ("+vt+"x"+ot+")."),pt}else return"data"in C&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+C.width+"x"+C.height+")."),C;return C}function m(C){return Ho(C.width)&&Ho(C.height)}function p(C){return o?!1:C.wrapS!==wn||C.wrapT!==wn||C.minFilter!==je&&C.minFilter!==fn}function v(C,w){return C.generateMipmaps&&w&&C.minFilter!==je&&C.minFilter!==fn}function x(C){n.generateMipmap(C)}function y(C,w,B,Q,K=!1){if(o===!1)return w;if(C!==null){if(n[C]!==void 0)return n[C];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let tt=w;if(w===n.RED&&(B===n.FLOAT&&(tt=n.R32F),B===n.HALF_FLOAT&&(tt=n.R16F),B===n.UNSIGNED_BYTE&&(tt=n.R8)),w===n.RED_INTEGER&&(B===n.UNSIGNED_BYTE&&(tt=n.R8UI),B===n.UNSIGNED_SHORT&&(tt=n.R16UI),B===n.UNSIGNED_INT&&(tt=n.R32UI),B===n.BYTE&&(tt=n.R8I),B===n.SHORT&&(tt=n.R16I),B===n.INT&&(tt=n.R32I)),w===n.RG&&(B===n.FLOAT&&(tt=n.RG32F),B===n.HALF_FLOAT&&(tt=n.RG16F),B===n.UNSIGNED_BYTE&&(tt=n.RG8)),w===n.RGBA){const vt=K?Qr:ce.getTransfer(Q);B===n.FLOAT&&(tt=n.RGBA32F),B===n.HALF_FLOAT&&(tt=n.RGBA16F),B===n.UNSIGNED_BYTE&&(tt=vt===ue?n.SRGB8_ALPHA8:n.RGBA8),B===n.UNSIGNED_SHORT_4_4_4_4&&(tt=n.RGBA4),B===n.UNSIGNED_SHORT_5_5_5_1&&(tt=n.RGB5_A1)}return(tt===n.R16F||tt===n.R32F||tt===n.RG16F||tt===n.RG32F||tt===n.RGBA16F||tt===n.RGBA32F)&&t.get("EXT_color_buffer_float"),tt}function A(C,w,B){return v(C,B)===!0||C.isFramebufferTexture&&C.minFilter!==je&&C.minFilter!==fn?Math.log2(Math.max(w.width,w.height))+1:C.mipmaps!==void 0&&C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?w.mipmaps.length:1}function E(C){return C===je||C===hl||C===Ba?n.NEAREST:n.LINEAR}function S(C){const w=C.target;w.removeEventListener("dispose",S),M(w),w.isVideoTexture&&d.delete(w)}function P(C){const w=C.target;w.removeEventListener("dispose",P),N(w)}function M(C){const w=i.get(C);if(w.__webglInit===void 0)return;const B=C.source,Q=u.get(B);if(Q){const K=Q[w.__cacheKey];K.usedTimes--,K.usedTimes===0&&T(C),Object.keys(Q).length===0&&u.delete(B)}i.remove(C)}function T(C){const w=i.get(C);n.deleteTexture(w.__webglTexture);const B=C.source,Q=u.get(B);delete Q[w.__cacheKey],a.memory.textures--}function N(C){const w=C.texture,B=i.get(C),Q=i.get(w);if(Q.__webglTexture!==void 0&&(n.deleteTexture(Q.__webglTexture),a.memory.textures--),C.depthTexture&&C.depthTexture.dispose(),C.isWebGLCubeRenderTarget)for(let K=0;K<6;K++){if(Array.isArray(B.__webglFramebuffer[K]))for(let tt=0;tt<B.__webglFramebuffer[K].length;tt++)n.deleteFramebuffer(B.__webglFramebuffer[K][tt]);else n.deleteFramebuffer(B.__webglFramebuffer[K]);B.__webglDepthbuffer&&n.deleteRenderbuffer(B.__webglDepthbuffer[K])}else{if(Array.isArray(B.__webglFramebuffer))for(let K=0;K<B.__webglFramebuffer.length;K++)n.deleteFramebuffer(B.__webglFramebuffer[K]);else n.deleteFramebuffer(B.__webglFramebuffer);if(B.__webglDepthbuffer&&n.deleteRenderbuffer(B.__webglDepthbuffer),B.__webglMultisampledFramebuffer&&n.deleteFramebuffer(B.__webglMultisampledFramebuffer),B.__webglColorRenderbuffer)for(let K=0;K<B.__webglColorRenderbuffer.length;K++)B.__webglColorRenderbuffer[K]&&n.deleteRenderbuffer(B.__webglColorRenderbuffer[K]);B.__webglDepthRenderbuffer&&n.deleteRenderbuffer(B.__webglDepthRenderbuffer)}if(C.isWebGLMultipleRenderTargets)for(let K=0,tt=w.length;K<tt;K++){const vt=i.get(w[K]);vt.__webglTexture&&(n.deleteTexture(vt.__webglTexture),a.memory.textures--),i.remove(w[K])}i.remove(w),i.remove(C)}let V=0;function nt(){V=0}function I(){const C=V;return C>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+C+" texture units while this GPU supports only "+s.maxTextures),V+=1,C}function O(C){const w=[];return w.push(C.wrapS),w.push(C.wrapT),w.push(C.wrapR||0),w.push(C.magFilter),w.push(C.minFilter),w.push(C.anisotropy),w.push(C.internalFormat),w.push(C.format),w.push(C.type),w.push(C.generateMipmaps),w.push(C.premultiplyAlpha),w.push(C.flipY),w.push(C.unpackAlignment),w.push(C.colorSpace),w.join()}function $(C,w){const B=i.get(C);if(C.isVideoTexture&&me(C),C.isRenderTargetTexture===!1&&C.version>0&&B.__version!==C.version){const Q=C.image;if(Q===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Q.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{dt(B,C,w);return}}e.bindTexture(n.TEXTURE_2D,B.__webglTexture,n.TEXTURE0+w)}function Y(C,w){const B=i.get(C);if(C.version>0&&B.__version!==C.version){dt(B,C,w);return}e.bindTexture(n.TEXTURE_2D_ARRAY,B.__webglTexture,n.TEXTURE0+w)}function q(C,w){const B=i.get(C);if(C.version>0&&B.__version!==C.version){dt(B,C,w);return}e.bindTexture(n.TEXTURE_3D,B.__webglTexture,n.TEXTURE0+w)}function X(C,w){const B=i.get(C);if(C.version>0&&B.__version!==C.version){Et(B,C,w);return}e.bindTexture(n.TEXTURE_CUBE_MAP,B.__webglTexture,n.TEXTURE0+w)}const J={[Oo]:n.REPEAT,[wn]:n.CLAMP_TO_EDGE,[Fo]:n.MIRRORED_REPEAT},et={[je]:n.NEAREST,[hl]:n.NEAREST_MIPMAP_NEAREST,[Ba]:n.NEAREST_MIPMAP_LINEAR,[fn]:n.LINEAR,[Ep]:n.LINEAR_MIPMAP_NEAREST,[Js]:n.LINEAR_MIPMAP_LINEAR},ut={[Np]:n.NEVER,[Hp]:n.ALWAYS,[kp]:n.LESS,[Yh]:n.LEQUAL,[Op]:n.EQUAL,[Bp]:n.GEQUAL,[Fp]:n.GREATER,[zp]:n.NOTEQUAL};function W(C,w,B){if(B?(n.texParameteri(C,n.TEXTURE_WRAP_S,J[w.wrapS]),n.texParameteri(C,n.TEXTURE_WRAP_T,J[w.wrapT]),(C===n.TEXTURE_3D||C===n.TEXTURE_2D_ARRAY)&&n.texParameteri(C,n.TEXTURE_WRAP_R,J[w.wrapR]),n.texParameteri(C,n.TEXTURE_MAG_FILTER,et[w.magFilter]),n.texParameteri(C,n.TEXTURE_MIN_FILTER,et[w.minFilter])):(n.texParameteri(C,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(C,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE),(C===n.TEXTURE_3D||C===n.TEXTURE_2D_ARRAY)&&n.texParameteri(C,n.TEXTURE_WRAP_R,n.CLAMP_TO_EDGE),(w.wrapS!==wn||w.wrapT!==wn)&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),n.texParameteri(C,n.TEXTURE_MAG_FILTER,E(w.magFilter)),n.texParameteri(C,n.TEXTURE_MIN_FILTER,E(w.minFilter)),w.minFilter!==je&&w.minFilter!==fn&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),w.compareFunction&&(n.texParameteri(C,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(C,n.TEXTURE_COMPARE_FUNC,ut[w.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){const Q=t.get("EXT_texture_filter_anisotropic");if(w.magFilter===je||w.minFilter!==Ba&&w.minFilter!==Js||w.type===_i&&t.has("OES_texture_float_linear")===!1||o===!1&&w.type===Qs&&t.has("OES_texture_half_float_linear")===!1)return;(w.anisotropy>1||i.get(w).__currentAnisotropy)&&(n.texParameterf(C,Q.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,s.getMaxAnisotropy())),i.get(w).__currentAnisotropy=w.anisotropy)}}function j(C,w){let B=!1;C.__webglInit===void 0&&(C.__webglInit=!0,w.addEventListener("dispose",S));const Q=w.source;let K=u.get(Q);K===void 0&&(K={},u.set(Q,K));const tt=O(w);if(tt!==C.__cacheKey){K[tt]===void 0&&(K[tt]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,B=!0),K[tt].usedTimes++;const vt=K[C.__cacheKey];vt!==void 0&&(K[C.__cacheKey].usedTimes--,vt.usedTimes===0&&T(w)),C.__cacheKey=tt,C.__webglTexture=K[tt].texture}return B}function dt(C,w,B){let Q=n.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(Q=n.TEXTURE_2D_ARRAY),w.isData3DTexture&&(Q=n.TEXTURE_3D);const K=j(C,w),tt=w.source;e.bindTexture(Q,C.__webglTexture,n.TEXTURE0+B);const vt=i.get(tt);if(tt.version!==vt.__version||K===!0){e.activeTexture(n.TEXTURE0+B);const ot=ce.getPrimaries(ce.workingColorSpace),pt=w.colorSpace===gn?null:ce.getPrimaries(w.colorSpace),Pt=w.colorSpace===gn||ot===pt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,w.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,w.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Pt);const qt=p(w)&&m(w.image)===!1;let Z=_(w.image,qt,!1,s.maxTextureSize);Z=Xt(w,Z);const ae=m(Z)||o,Jt=r.convert(w.format,w.colorSpace);let Nt=r.convert(w.type),Tt=y(w.internalFormat,Jt,Nt,w.colorSpace,w.isVideoTexture);W(Q,w,ae);let mt;const Wt=w.mipmaps,ie=o&&w.isVideoTexture!==!0&&Tt!==$h,xe=vt.__version===void 0||K===!0,jt=A(w,Z,ae);if(w.isDepthTexture)Tt=n.DEPTH_COMPONENT,o?w.type===_i?Tt=n.DEPTH_COMPONENT32F:w.type===gi?Tt=n.DEPTH_COMPONENT24:w.type===Bi?Tt=n.DEPTH24_STENCIL8:Tt=n.DEPTH_COMPONENT16:w.type===_i&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),w.format===Hi&&Tt===n.DEPTH_COMPONENT&&w.type!==_c&&w.type!==gi&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),w.type=gi,Nt=r.convert(w.type)),w.format===Ts&&Tt===n.DEPTH_COMPONENT&&(Tt=n.DEPTH_STENCIL,w.type!==Bi&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),w.type=Bi,Nt=r.convert(w.type))),xe&&(ie?e.texStorage2D(n.TEXTURE_2D,1,Tt,Z.width,Z.height):e.texImage2D(n.TEXTURE_2D,0,Tt,Z.width,Z.height,0,Jt,Nt,null));else if(w.isDataTexture)if(Wt.length>0&&ae){ie&&xe&&e.texStorage2D(n.TEXTURE_2D,jt,Tt,Wt[0].width,Wt[0].height);for(let it=0,L=Wt.length;it<L;it++)mt=Wt[it],ie?e.texSubImage2D(n.TEXTURE_2D,it,0,0,mt.width,mt.height,Jt,Nt,mt.data):e.texImage2D(n.TEXTURE_2D,it,Tt,mt.width,mt.height,0,Jt,Nt,mt.data);w.generateMipmaps=!1}else ie?(xe&&e.texStorage2D(n.TEXTURE_2D,jt,Tt,Z.width,Z.height),e.texSubImage2D(n.TEXTURE_2D,0,0,0,Z.width,Z.height,Jt,Nt,Z.data)):e.texImage2D(n.TEXTURE_2D,0,Tt,Z.width,Z.height,0,Jt,Nt,Z.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){ie&&xe&&e.texStorage3D(n.TEXTURE_2D_ARRAY,jt,Tt,Wt[0].width,Wt[0].height,Z.depth);for(let it=0,L=Wt.length;it<L;it++)mt=Wt[it],w.format!==Tn?Jt!==null?ie?e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,it,0,0,0,mt.width,mt.height,Z.depth,Jt,mt.data,0,0):e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,it,Tt,mt.width,mt.height,Z.depth,0,mt.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ie?e.texSubImage3D(n.TEXTURE_2D_ARRAY,it,0,0,0,mt.width,mt.height,Z.depth,Jt,Nt,mt.data):e.texImage3D(n.TEXTURE_2D_ARRAY,it,Tt,mt.width,mt.height,Z.depth,0,Jt,Nt,mt.data)}else{ie&&xe&&e.texStorage2D(n.TEXTURE_2D,jt,Tt,Wt[0].width,Wt[0].height);for(let it=0,L=Wt.length;it<L;it++)mt=Wt[it],w.format!==Tn?Jt!==null?ie?e.compressedTexSubImage2D(n.TEXTURE_2D,it,0,0,mt.width,mt.height,Jt,mt.data):e.compressedTexImage2D(n.TEXTURE_2D,it,Tt,mt.width,mt.height,0,mt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ie?e.texSubImage2D(n.TEXTURE_2D,it,0,0,mt.width,mt.height,Jt,Nt,mt.data):e.texImage2D(n.TEXTURE_2D,it,Tt,mt.width,mt.height,0,Jt,Nt,mt.data)}else if(w.isDataArrayTexture)ie?(xe&&e.texStorage3D(n.TEXTURE_2D_ARRAY,jt,Tt,Z.width,Z.height,Z.depth),e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,Z.width,Z.height,Z.depth,Jt,Nt,Z.data)):e.texImage3D(n.TEXTURE_2D_ARRAY,0,Tt,Z.width,Z.height,Z.depth,0,Jt,Nt,Z.data);else if(w.isData3DTexture)ie?(xe&&e.texStorage3D(n.TEXTURE_3D,jt,Tt,Z.width,Z.height,Z.depth),e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,Z.width,Z.height,Z.depth,Jt,Nt,Z.data)):e.texImage3D(n.TEXTURE_3D,0,Tt,Z.width,Z.height,Z.depth,0,Jt,Nt,Z.data);else if(w.isFramebufferTexture){if(xe)if(ie)e.texStorage2D(n.TEXTURE_2D,jt,Tt,Z.width,Z.height);else{let it=Z.width,L=Z.height;for(let rt=0;rt<jt;rt++)e.texImage2D(n.TEXTURE_2D,rt,Tt,it,L,0,Jt,Nt,null),it>>=1,L>>=1}}else if(Wt.length>0&&ae){ie&&xe&&e.texStorage2D(n.TEXTURE_2D,jt,Tt,Wt[0].width,Wt[0].height);for(let it=0,L=Wt.length;it<L;it++)mt=Wt[it],ie?e.texSubImage2D(n.TEXTURE_2D,it,0,0,Jt,Nt,mt):e.texImage2D(n.TEXTURE_2D,it,Tt,Jt,Nt,mt);w.generateMipmaps=!1}else ie?(xe&&e.texStorage2D(n.TEXTURE_2D,jt,Tt,Z.width,Z.height),e.texSubImage2D(n.TEXTURE_2D,0,0,0,Jt,Nt,Z)):e.texImage2D(n.TEXTURE_2D,0,Tt,Jt,Nt,Z);v(w,ae)&&x(Q),vt.__version=tt.version,w.onUpdate&&w.onUpdate(w)}C.__version=w.version}function Et(C,w,B){if(w.image.length!==6)return;const Q=j(C,w),K=w.source;e.bindTexture(n.TEXTURE_CUBE_MAP,C.__webglTexture,n.TEXTURE0+B);const tt=i.get(K);if(K.version!==tt.__version||Q===!0){e.activeTexture(n.TEXTURE0+B);const vt=ce.getPrimaries(ce.workingColorSpace),ot=w.colorSpace===gn?null:ce.getPrimaries(w.colorSpace),pt=w.colorSpace===gn||vt===ot?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,w.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,w.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,pt);const Pt=w.isCompressedTexture||w.image[0].isCompressedTexture,qt=w.image[0]&&w.image[0].isDataTexture,Z=[];for(let it=0;it<6;it++)!Pt&&!qt?Z[it]=_(w.image[it],!1,!0,s.maxCubemapSize):Z[it]=qt?w.image[it].image:w.image[it],Z[it]=Xt(w,Z[it]);const ae=Z[0],Jt=m(ae)||o,Nt=r.convert(w.format,w.colorSpace),Tt=r.convert(w.type),mt=y(w.internalFormat,Nt,Tt,w.colorSpace),Wt=o&&w.isVideoTexture!==!0,ie=tt.__version===void 0||Q===!0;let xe=A(w,ae,Jt);W(n.TEXTURE_CUBE_MAP,w,Jt);let jt;if(Pt){Wt&&ie&&e.texStorage2D(n.TEXTURE_CUBE_MAP,xe,mt,ae.width,ae.height);for(let it=0;it<6;it++){jt=Z[it].mipmaps;for(let L=0;L<jt.length;L++){const rt=jt[L];w.format!==Tn?Nt!==null?Wt?e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+it,L,0,0,rt.width,rt.height,Nt,rt.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+it,L,mt,rt.width,rt.height,0,rt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Wt?e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+it,L,0,0,rt.width,rt.height,Nt,Tt,rt.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+it,L,mt,rt.width,rt.height,0,Nt,Tt,rt.data)}}}else{jt=w.mipmaps,Wt&&ie&&(jt.length>0&&xe++,e.texStorage2D(n.TEXTURE_CUBE_MAP,xe,mt,Z[0].width,Z[0].height));for(let it=0;it<6;it++)if(qt){Wt?e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+it,0,0,0,Z[it].width,Z[it].height,Nt,Tt,Z[it].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+it,0,mt,Z[it].width,Z[it].height,0,Nt,Tt,Z[it].data);for(let L=0;L<jt.length;L++){const at=jt[L].image[it].image;Wt?e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+it,L+1,0,0,at.width,at.height,Nt,Tt,at.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+it,L+1,mt,at.width,at.height,0,Nt,Tt,at.data)}}else{Wt?e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+it,0,0,0,Nt,Tt,Z[it]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+it,0,mt,Nt,Tt,Z[it]);for(let L=0;L<jt.length;L++){const rt=jt[L];Wt?e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+it,L+1,0,0,Nt,Tt,rt.image[it]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+it,L+1,mt,Nt,Tt,rt.image[it])}}}v(w,Jt)&&x(n.TEXTURE_CUBE_MAP),tt.__version=K.version,w.onUpdate&&w.onUpdate(w)}C.__version=w.version}function St(C,w,B,Q,K,tt){const vt=r.convert(B.format,B.colorSpace),ot=r.convert(B.type),pt=y(B.internalFormat,vt,ot,B.colorSpace);if(!i.get(w).__hasExternalTextures){const qt=Math.max(1,w.width>>tt),Z=Math.max(1,w.height>>tt);K===n.TEXTURE_3D||K===n.TEXTURE_2D_ARRAY?e.texImage3D(K,tt,pt,qt,Z,w.depth,0,vt,ot,null):e.texImage2D(K,tt,pt,qt,Z,0,vt,ot,null)}e.bindFramebuffer(n.FRAMEBUFFER,C),xt(w)?c.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Q,K,i.get(B).__webglTexture,0,Ft(w)):(K===n.TEXTURE_2D||K>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&K<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,Q,K,i.get(B).__webglTexture,tt),e.bindFramebuffer(n.FRAMEBUFFER,null)}function Ht(C,w,B){if(n.bindRenderbuffer(n.RENDERBUFFER,C),w.depthBuffer&&!w.stencilBuffer){let Q=o===!0?n.DEPTH_COMPONENT24:n.DEPTH_COMPONENT16;if(B||xt(w)){const K=w.depthTexture;K&&K.isDepthTexture&&(K.type===_i?Q=n.DEPTH_COMPONENT32F:K.type===gi&&(Q=n.DEPTH_COMPONENT24));const tt=Ft(w);xt(w)?c.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,tt,Q,w.width,w.height):n.renderbufferStorageMultisample(n.RENDERBUFFER,tt,Q,w.width,w.height)}else n.renderbufferStorage(n.RENDERBUFFER,Q,w.width,w.height);n.framebufferRenderbuffer(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.RENDERBUFFER,C)}else if(w.depthBuffer&&w.stencilBuffer){const Q=Ft(w);B&&xt(w)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Q,n.DEPTH24_STENCIL8,w.width,w.height):xt(w)?c.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Q,n.DEPTH24_STENCIL8,w.width,w.height):n.renderbufferStorage(n.RENDERBUFFER,n.DEPTH_STENCIL,w.width,w.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.RENDERBUFFER,C)}else{const Q=w.isWebGLMultipleRenderTargets===!0?w.texture:[w.texture];for(let K=0;K<Q.length;K++){const tt=Q[K],vt=r.convert(tt.format,tt.colorSpace),ot=r.convert(tt.type),pt=y(tt.internalFormat,vt,ot,tt.colorSpace),Pt=Ft(w);B&&xt(w)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Pt,pt,w.width,w.height):xt(w)?c.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Pt,pt,w.width,w.height):n.renderbufferStorage(n.RENDERBUFFER,pt,w.width,w.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Vt(C,w){if(w&&w.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(n.FRAMEBUFFER,C),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!i.get(w.depthTexture).__webglTexture||w.depthTexture.image.width!==w.width||w.depthTexture.image.height!==w.height)&&(w.depthTexture.image.width=w.width,w.depthTexture.image.height=w.height,w.depthTexture.needsUpdate=!0),$(w.depthTexture,0);const Q=i.get(w.depthTexture).__webglTexture,K=Ft(w);if(w.depthTexture.format===Hi)xt(w)?c.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,Q,0,K):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,Q,0);else if(w.depthTexture.format===Ts)xt(w)?c.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,Q,0,K):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,Q,0);else throw new Error("Unknown depthTexture format")}function Lt(C){const w=i.get(C),B=C.isWebGLCubeRenderTarget===!0;if(C.depthTexture&&!w.__autoAllocateDepthBuffer){if(B)throw new Error("target.depthTexture not supported in Cube render targets");Vt(w.__webglFramebuffer,C)}else if(B){w.__webglDepthbuffer=[];for(let Q=0;Q<6;Q++)e.bindFramebuffer(n.FRAMEBUFFER,w.__webglFramebuffer[Q]),w.__webglDepthbuffer[Q]=n.createRenderbuffer(),Ht(w.__webglDepthbuffer[Q],C,!1)}else e.bindFramebuffer(n.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer=n.createRenderbuffer(),Ht(w.__webglDepthbuffer,C,!1);e.bindFramebuffer(n.FRAMEBUFFER,null)}function te(C,w,B){const Q=i.get(C);w!==void 0&&St(Q.__webglFramebuffer,C,C.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),B!==void 0&&Lt(C)}function F(C){const w=C.texture,B=i.get(C),Q=i.get(w);C.addEventListener("dispose",P),C.isWebGLMultipleRenderTargets!==!0&&(Q.__webglTexture===void 0&&(Q.__webglTexture=n.createTexture()),Q.__version=w.version,a.memory.textures++);const K=C.isWebGLCubeRenderTarget===!0,tt=C.isWebGLMultipleRenderTargets===!0,vt=m(C)||o;if(K){B.__webglFramebuffer=[];for(let ot=0;ot<6;ot++)if(o&&w.mipmaps&&w.mipmaps.length>0){B.__webglFramebuffer[ot]=[];for(let pt=0;pt<w.mipmaps.length;pt++)B.__webglFramebuffer[ot][pt]=n.createFramebuffer()}else B.__webglFramebuffer[ot]=n.createFramebuffer()}else{if(o&&w.mipmaps&&w.mipmaps.length>0){B.__webglFramebuffer=[];for(let ot=0;ot<w.mipmaps.length;ot++)B.__webglFramebuffer[ot]=n.createFramebuffer()}else B.__webglFramebuffer=n.createFramebuffer();if(tt)if(s.drawBuffers){const ot=C.texture;for(let pt=0,Pt=ot.length;pt<Pt;pt++){const qt=i.get(ot[pt]);qt.__webglTexture===void 0&&(qt.__webglTexture=n.createTexture(),a.memory.textures++)}}else console.warn("THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.");if(o&&C.samples>0&&xt(C)===!1){const ot=tt?w:[w];B.__webglMultisampledFramebuffer=n.createFramebuffer(),B.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,B.__webglMultisampledFramebuffer);for(let pt=0;pt<ot.length;pt++){const Pt=ot[pt];B.__webglColorRenderbuffer[pt]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,B.__webglColorRenderbuffer[pt]);const qt=r.convert(Pt.format,Pt.colorSpace),Z=r.convert(Pt.type),ae=y(Pt.internalFormat,qt,Z,Pt.colorSpace,C.isXRRenderTarget===!0),Jt=Ft(C);n.renderbufferStorageMultisample(n.RENDERBUFFER,Jt,ae,C.width,C.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+pt,n.RENDERBUFFER,B.__webglColorRenderbuffer[pt])}n.bindRenderbuffer(n.RENDERBUFFER,null),C.depthBuffer&&(B.__webglDepthRenderbuffer=n.createRenderbuffer(),Ht(B.__webglDepthRenderbuffer,C,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(K){e.bindTexture(n.TEXTURE_CUBE_MAP,Q.__webglTexture),W(n.TEXTURE_CUBE_MAP,w,vt);for(let ot=0;ot<6;ot++)if(o&&w.mipmaps&&w.mipmaps.length>0)for(let pt=0;pt<w.mipmaps.length;pt++)St(B.__webglFramebuffer[ot][pt],C,w,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ot,pt);else St(B.__webglFramebuffer[ot],C,w,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ot,0);v(w,vt)&&x(n.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(tt){const ot=C.texture;for(let pt=0,Pt=ot.length;pt<Pt;pt++){const qt=ot[pt],Z=i.get(qt);e.bindTexture(n.TEXTURE_2D,Z.__webglTexture),W(n.TEXTURE_2D,qt,vt),St(B.__webglFramebuffer,C,qt,n.COLOR_ATTACHMENT0+pt,n.TEXTURE_2D,0),v(qt,vt)&&x(n.TEXTURE_2D)}e.unbindTexture()}else{let ot=n.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(o?ot=C.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY:console.error("THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.")),e.bindTexture(ot,Q.__webglTexture),W(ot,w,vt),o&&w.mipmaps&&w.mipmaps.length>0)for(let pt=0;pt<w.mipmaps.length;pt++)St(B.__webglFramebuffer[pt],C,w,n.COLOR_ATTACHMENT0,ot,pt);else St(B.__webglFramebuffer,C,w,n.COLOR_ATTACHMENT0,ot,0);v(w,vt)&&x(ot),e.unbindTexture()}C.depthBuffer&&Lt(C)}function We(C){const w=m(C)||o,B=C.isWebGLMultipleRenderTargets===!0?C.texture:[C.texture];for(let Q=0,K=B.length;Q<K;Q++){const tt=B[Q];if(v(tt,w)){const vt=C.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:n.TEXTURE_2D,ot=i.get(tt).__webglTexture;e.bindTexture(vt,ot),x(vt),e.unbindTexture()}}}function At(C){if(o&&C.samples>0&&xt(C)===!1){const w=C.isWebGLMultipleRenderTargets?C.texture:[C.texture],B=C.width,Q=C.height;let K=n.COLOR_BUFFER_BIT;const tt=[],vt=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ot=i.get(C),pt=C.isWebGLMultipleRenderTargets===!0;if(pt)for(let Pt=0;Pt<w.length;Pt++)e.bindFramebuffer(n.FRAMEBUFFER,ot.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Pt,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,ot.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Pt,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,ot.__webglMultisampledFramebuffer),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,ot.__webglFramebuffer);for(let Pt=0;Pt<w.length;Pt++){tt.push(n.COLOR_ATTACHMENT0+Pt),C.depthBuffer&&tt.push(vt);const qt=ot.__ignoreDepthValues!==void 0?ot.__ignoreDepthValues:!1;if(qt===!1&&(C.depthBuffer&&(K|=n.DEPTH_BUFFER_BIT),C.stencilBuffer&&(K|=n.STENCIL_BUFFER_BIT)),pt&&n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,ot.__webglColorRenderbuffer[Pt]),qt===!0&&(n.invalidateFramebuffer(n.READ_FRAMEBUFFER,[vt]),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[vt])),pt){const Z=i.get(w[Pt]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Z,0)}n.blitFramebuffer(0,0,B,Q,0,0,B,Q,K,n.NEAREST),l&&n.invalidateFramebuffer(n.READ_FRAMEBUFFER,tt)}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),pt)for(let Pt=0;Pt<w.length;Pt++){e.bindFramebuffer(n.FRAMEBUFFER,ot.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Pt,n.RENDERBUFFER,ot.__webglColorRenderbuffer[Pt]);const qt=i.get(w[Pt]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,ot.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Pt,n.TEXTURE_2D,qt,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,ot.__webglMultisampledFramebuffer)}}function Ft(C){return Math.min(s.maxSamples,C.samples)}function xt(C){const w=i.get(C);return o&&C.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function me(C){const w=a.render.frame;d.get(C)!==w&&(d.set(C,w),C.update())}function Xt(C,w){const B=C.colorSpace,Q=C.format,K=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||C.format===Bo||B!==ii&&B!==gn&&(ce.getTransfer(B)===ue?o===!1?t.has("EXT_sRGB")===!0&&Q===Tn?(C.format=Bo,C.minFilter=fn,C.generateMipmaps=!1):w=Zh.sRGBToLinear(w):(Q!==Tn||K!==Mi)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",B)),w}this.allocateTextureUnit=I,this.resetTextureUnits=nt,this.setTexture2D=$,this.setTexture2DArray=Y,this.setTexture3D=q,this.setTextureCube=X,this.rebindTextures=te,this.setupRenderTarget=F,this.updateRenderTargetMipmap=We,this.updateMultisampleRenderTarget=At,this.setupDepthRenderbuffer=Lt,this.setupFrameBufferTexture=St,this.useMultisampledRTT=xt}function ev(n,t,e){const i=e.isWebGL2;function s(r,a=gn){let o;const c=ce.getTransfer(a);if(r===Mi)return n.UNSIGNED_BYTE;if(r===Bh)return n.UNSIGNED_SHORT_4_4_4_4;if(r===Hh)return n.UNSIGNED_SHORT_5_5_5_1;if(r===wp)return n.BYTE;if(r===Tp)return n.SHORT;if(r===_c)return n.UNSIGNED_SHORT;if(r===zh)return n.INT;if(r===gi)return n.UNSIGNED_INT;if(r===_i)return n.FLOAT;if(r===Qs)return i?n.HALF_FLOAT:(o=t.get("OES_texture_half_float"),o!==null?o.HALF_FLOAT_OES:null);if(r===bp)return n.ALPHA;if(r===Tn)return n.RGBA;if(r===Ap)return n.LUMINANCE;if(r===Rp)return n.LUMINANCE_ALPHA;if(r===Hi)return n.DEPTH_COMPONENT;if(r===Ts)return n.DEPTH_STENCIL;if(r===Bo)return o=t.get("EXT_sRGB"),o!==null?o.SRGB_ALPHA_EXT:null;if(r===Cp)return n.RED;if(r===Gh)return n.RED_INTEGER;if(r===Pp)return n.RG;if(r===Vh)return n.RG_INTEGER;if(r===Wh)return n.RGBA_INTEGER;if(r===Ha||r===Ga||r===Va||r===Wa)if(c===ue)if(o=t.get("WEBGL_compressed_texture_s3tc_srgb"),o!==null){if(r===Ha)return o.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(r===Ga)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(r===Va)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(r===Wa)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(o=t.get("WEBGL_compressed_texture_s3tc"),o!==null){if(r===Ha)return o.COMPRESSED_RGB_S3TC_DXT1_EXT;if(r===Ga)return o.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(r===Va)return o.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(r===Wa)return o.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(r===ul||r===fl||r===pl||r===ml)if(o=t.get("WEBGL_compressed_texture_pvrtc"),o!==null){if(r===ul)return o.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(r===fl)return o.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(r===pl)return o.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(r===ml)return o.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(r===$h)return o=t.get("WEBGL_compressed_texture_etc1"),o!==null?o.COMPRESSED_RGB_ETC1_WEBGL:null;if(r===gl||r===_l)if(o=t.get("WEBGL_compressed_texture_etc"),o!==null){if(r===gl)return c===ue?o.COMPRESSED_SRGB8_ETC2:o.COMPRESSED_RGB8_ETC2;if(r===_l)return c===ue?o.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:o.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(r===xl||r===vl||r===yl||r===Ml||r===Sl||r===El||r===wl||r===Tl||r===bl||r===Al||r===Rl||r===Cl||r===Pl||r===Ll)if(o=t.get("WEBGL_compressed_texture_astc"),o!==null){if(r===xl)return c===ue?o.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:o.COMPRESSED_RGBA_ASTC_4x4_KHR;if(r===vl)return c===ue?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:o.COMPRESSED_RGBA_ASTC_5x4_KHR;if(r===yl)return c===ue?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:o.COMPRESSED_RGBA_ASTC_5x5_KHR;if(r===Ml)return c===ue?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:o.COMPRESSED_RGBA_ASTC_6x5_KHR;if(r===Sl)return c===ue?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:o.COMPRESSED_RGBA_ASTC_6x6_KHR;if(r===El)return c===ue?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:o.COMPRESSED_RGBA_ASTC_8x5_KHR;if(r===wl)return c===ue?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:o.COMPRESSED_RGBA_ASTC_8x6_KHR;if(r===Tl)return c===ue?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:o.COMPRESSED_RGBA_ASTC_8x8_KHR;if(r===bl)return c===ue?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:o.COMPRESSED_RGBA_ASTC_10x5_KHR;if(r===Al)return c===ue?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:o.COMPRESSED_RGBA_ASTC_10x6_KHR;if(r===Rl)return c===ue?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:o.COMPRESSED_RGBA_ASTC_10x8_KHR;if(r===Cl)return c===ue?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:o.COMPRESSED_RGBA_ASTC_10x10_KHR;if(r===Pl)return c===ue?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:o.COMPRESSED_RGBA_ASTC_12x10_KHR;if(r===Ll)return c===ue?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:o.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(r===$a||r===Il||r===Dl)if(o=t.get("EXT_texture_compression_bptc"),o!==null){if(r===$a)return c===ue?o.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:o.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(r===Il)return o.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(r===Dl)return o.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(r===Lp||r===Ul||r===Nl||r===kl)if(o=t.get("EXT_texture_compression_rgtc"),o!==null){if(r===$a)return o.COMPRESSED_RED_RGTC1_EXT;if(r===Ul)return o.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(r===Nl)return o.COMPRESSED_RED_GREEN_RGTC2_EXT;if(r===kl)return o.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return r===Bi?i?n.UNSIGNED_INT_24_8:(o=t.get("WEBGL_depth_texture"),o!==null?o.UNSIGNED_INT_24_8_WEBGL:null):n[r]!==void 0?n[r]:null}return{convert:s}}class nv extends mn{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class se extends Ue{constructor(){super(),this.isGroup=!0,this.type="Group"}}const iv={type:"move"};class mo{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new se,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new se,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new se,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let s=null,r=null,a=null;const o=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){a=!0;for(const _ of t.hand.values()){const m=e.getJointPose(_,i),p=this._getHandJoint(l,_);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const d=l.joints["index-finger-tip"],f=l.joints["thumb-tip"],u=d.position.distanceTo(f.position),h=.02,g=.005;l.inputState.pinching&&u>h+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&u<=h-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));o!==null&&(s=e.getPose(t.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(iv)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const i=new se;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}}class sv extends Ls{constructor(t,e){super();const i=this;let s=null,r=1,a=null,o="local-floor",c=1,l=null,d=null,f=null,u=null,h=null,g=null;const _=e.getContextAttributes();let m=null,p=null;const v=[],x=[],y=new Mt;let A=null;const E=new mn;E.layers.enable(1),E.viewport=new De;const S=new mn;S.layers.enable(2),S.viewport=new De;const P=[E,S],M=new nv;M.layers.enable(1),M.layers.enable(2);let T=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(W){let j=v[W];return j===void 0&&(j=new mo,v[W]=j),j.getTargetRaySpace()},this.getControllerGrip=function(W){let j=v[W];return j===void 0&&(j=new mo,v[W]=j),j.getGripSpace()},this.getHand=function(W){let j=v[W];return j===void 0&&(j=new mo,v[W]=j),j.getHandSpace()};function V(W){const j=x.indexOf(W.inputSource);if(j===-1)return;const dt=v[j];dt!==void 0&&(dt.update(W.inputSource,W.frame,l||a),dt.dispatchEvent({type:W.type,data:W.inputSource}))}function nt(){s.removeEventListener("select",V),s.removeEventListener("selectstart",V),s.removeEventListener("selectend",V),s.removeEventListener("squeeze",V),s.removeEventListener("squeezestart",V),s.removeEventListener("squeezeend",V),s.removeEventListener("end",nt),s.removeEventListener("inputsourceschange",I);for(let W=0;W<v.length;W++){const j=x[W];j!==null&&(x[W]=null,v[W].disconnect(j))}T=null,N=null,t.setRenderTarget(m),h=null,u=null,f=null,s=null,p=null,ut.stop(),i.isPresenting=!1,t.setPixelRatio(A),t.setSize(y.width,y.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(W){r=W,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(W){o=W,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(W){l=W},this.getBaseLayer=function(){return u!==null?u:h},this.getBinding=function(){return f},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(W){if(s=W,s!==null){if(m=t.getRenderTarget(),s.addEventListener("select",V),s.addEventListener("selectstart",V),s.addEventListener("selectend",V),s.addEventListener("squeeze",V),s.addEventListener("squeezestart",V),s.addEventListener("squeezeend",V),s.addEventListener("end",nt),s.addEventListener("inputsourceschange",I),_.xrCompatible!==!0&&await e.makeXRCompatible(),A=t.getPixelRatio(),t.getSize(y),s.renderState.layers===void 0||t.capabilities.isWebGL2===!1){const j={antialias:s.renderState.layers===void 0?_.antialias:!0,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};h=new XRWebGLLayer(s,e,j),s.updateRenderState({baseLayer:h}),t.setPixelRatio(1),t.setSize(h.framebufferWidth,h.framebufferHeight,!1),p=new Vi(h.framebufferWidth,h.framebufferHeight,{format:Tn,type:Mi,colorSpace:t.outputColorSpace,stencilBuffer:_.stencil})}else{let j=null,dt=null,Et=null;_.depth&&(Et=_.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,j=_.stencil?Ts:Hi,dt=_.stencil?Bi:gi);const St={colorFormat:e.RGBA8,depthFormat:Et,scaleFactor:r};f=new XRWebGLBinding(s,e),u=f.createProjectionLayer(St),s.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),p=new Vi(u.textureWidth,u.textureHeight,{format:Tn,type:Mi,depthTexture:new cu(u.textureWidth,u.textureHeight,dt,void 0,void 0,void 0,void 0,void 0,void 0,j),stencilBuffer:_.stencil,colorSpace:t.outputColorSpace,samples:_.antialias?4:0});const Ht=t.properties.get(p);Ht.__ignoreDepthValues=u.ignoreDepthValues}p.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),ut.setContext(s),ut.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode};function I(W){for(let j=0;j<W.removed.length;j++){const dt=W.removed[j],Et=x.indexOf(dt);Et>=0&&(x[Et]=null,v[Et].disconnect(dt))}for(let j=0;j<W.added.length;j++){const dt=W.added[j];let Et=x.indexOf(dt);if(Et===-1){for(let Ht=0;Ht<v.length;Ht++)if(Ht>=x.length){x.push(dt),Et=Ht;break}else if(x[Ht]===null){x[Ht]=dt,Et=Ht;break}if(Et===-1)break}const St=v[Et];St&&St.connect(dt)}}const O=new D,$=new D;function Y(W,j,dt){O.setFromMatrixPosition(j.matrixWorld),$.setFromMatrixPosition(dt.matrixWorld);const Et=O.distanceTo($),St=j.projectionMatrix.elements,Ht=dt.projectionMatrix.elements,Vt=St[14]/(St[10]-1),Lt=St[14]/(St[10]+1),te=(St[9]+1)/St[5],F=(St[9]-1)/St[5],We=(St[8]-1)/St[0],At=(Ht[8]+1)/Ht[0],Ft=Vt*We,xt=Vt*At,me=Et/(-We+At),Xt=me*-We;j.matrixWorld.decompose(W.position,W.quaternion,W.scale),W.translateX(Xt),W.translateZ(me),W.matrixWorld.compose(W.position,W.quaternion,W.scale),W.matrixWorldInverse.copy(W.matrixWorld).invert();const C=Vt+me,w=Lt+me,B=Ft-Xt,Q=xt+(Et-Xt),K=te*Lt/w*C,tt=F*Lt/w*C;W.projectionMatrix.makePerspective(B,Q,K,tt,C,w),W.projectionMatrixInverse.copy(W.projectionMatrix).invert()}function q(W,j){j===null?W.matrixWorld.copy(W.matrix):W.matrixWorld.multiplyMatrices(j.matrixWorld,W.matrix),W.matrixWorldInverse.copy(W.matrixWorld).invert()}this.updateCamera=function(W){if(s===null)return;M.near=S.near=E.near=W.near,M.far=S.far=E.far=W.far,(T!==M.near||N!==M.far)&&(s.updateRenderState({depthNear:M.near,depthFar:M.far}),T=M.near,N=M.far);const j=W.parent,dt=M.cameras;q(M,j);for(let Et=0;Et<dt.length;Et++)q(dt[Et],j);dt.length===2?Y(M,E,S):M.projectionMatrix.copy(E.projectionMatrix),X(W,M,j)};function X(W,j,dt){dt===null?W.matrix.copy(j.matrixWorld):(W.matrix.copy(dt.matrixWorld),W.matrix.invert(),W.matrix.multiply(j.matrixWorld)),W.matrix.decompose(W.position,W.quaternion,W.scale),W.updateMatrixWorld(!0),W.projectionMatrix.copy(j.projectionMatrix),W.projectionMatrixInverse.copy(j.projectionMatrixInverse),W.isPerspectiveCamera&&(W.fov=tr*2*Math.atan(1/W.projectionMatrix.elements[5]),W.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(!(u===null&&h===null))return c},this.setFoveation=function(W){c=W,u!==null&&(u.fixedFoveation=W),h!==null&&h.fixedFoveation!==void 0&&(h.fixedFoveation=W)};let J=null;function et(W,j){if(d=j.getViewerPose(l||a),g=j,d!==null){const dt=d.views;h!==null&&(t.setRenderTargetFramebuffer(p,h.framebuffer),t.setRenderTarget(p));let Et=!1;dt.length!==M.cameras.length&&(M.cameras.length=0,Et=!0);for(let St=0;St<dt.length;St++){const Ht=dt[St];let Vt=null;if(h!==null)Vt=h.getViewport(Ht);else{const te=f.getViewSubImage(u,Ht);Vt=te.viewport,St===0&&(t.setRenderTargetTextures(p,te.colorTexture,u.ignoreDepthValues?void 0:te.depthStencilTexture),t.setRenderTarget(p))}let Lt=P[St];Lt===void 0&&(Lt=new mn,Lt.layers.enable(St),Lt.viewport=new De,P[St]=Lt),Lt.matrix.fromArray(Ht.transform.matrix),Lt.matrix.decompose(Lt.position,Lt.quaternion,Lt.scale),Lt.projectionMatrix.fromArray(Ht.projectionMatrix),Lt.projectionMatrixInverse.copy(Lt.projectionMatrix).invert(),Lt.viewport.set(Vt.x,Vt.y,Vt.width,Vt.height),St===0&&(M.matrix.copy(Lt.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),Et===!0&&M.cameras.push(Lt)}}for(let dt=0;dt<v.length;dt++){const Et=x[dt],St=v[dt];Et!==null&&St!==void 0&&St.update(Et,j,l||a)}J&&J(W,j),j.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:j}),g=null}const ut=new au;ut.setAnimationLoop(et),this.setAnimationLoop=function(W){J=W},this.dispose=function(){}}}function rv(n,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function i(m,p){p.color.getRGB(m.fogColor.value,iu(n)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,v,x,y){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),f(m,p)):p.isMeshPhongMaterial?(r(m,p),d(m,p)):p.isMeshStandardMaterial?(r(m,p),u(m,p),p.isMeshPhysicalMaterial&&h(m,p,y)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),_(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(a(m,p),p.isLineDashedMaterial&&o(m,p)):p.isPointsMaterial?c(m,p,v,x):p.isSpriteMaterial?l(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===tn&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===tn&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const v=t.get(p).envMap;if(v&&(m.envMap.value=v,m.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap){m.lightMap.value=p.lightMap;const x=n._useLegacyLights===!0?Math.PI:1;m.lightMapIntensity.value=p.lightMapIntensity*x,e(p.lightMap,m.lightMapTransform)}p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function a(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function o(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function c(m,p,v,x){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*v,m.scale.value=x*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function l(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function d(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function f(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function u(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),t.get(p).envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function h(m,p,v){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===tn&&m.clearcoatNormalScale.value.negate())),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=v.texture,m.transmissionSamplerSize.value.set(v.width,v.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function _(m,p){const v=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(v.matrixWorld),m.nearDistance.value=v.shadow.camera.near,m.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function av(n,t,e,i){let s={},r={},a=[];const o=e.isWebGL2?n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS):0;function c(v,x){const y=x.program;i.uniformBlockBinding(v,y)}function l(v,x){let y=s[v.id];y===void 0&&(g(v),y=d(v),s[v.id]=y,v.addEventListener("dispose",m));const A=x.program;i.updateUBOMapping(v,A);const E=t.render.frame;r[v.id]!==E&&(u(v),r[v.id]=E)}function d(v){const x=f();v.__bindingPointIndex=x;const y=n.createBuffer(),A=v.__size,E=v.usage;return n.bindBuffer(n.UNIFORM_BUFFER,y),n.bufferData(n.UNIFORM_BUFFER,A,E),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,x,y),y}function f(){for(let v=0;v<o;v++)if(a.indexOf(v)===-1)return a.push(v),v;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(v){const x=s[v.id],y=v.uniforms,A=v.__cache;n.bindBuffer(n.UNIFORM_BUFFER,x);for(let E=0,S=y.length;E<S;E++){const P=Array.isArray(y[E])?y[E]:[y[E]];for(let M=0,T=P.length;M<T;M++){const N=P[M];if(h(N,E,M,A)===!0){const V=N.__offset,nt=Array.isArray(N.value)?N.value:[N.value];let I=0;for(let O=0;O<nt.length;O++){const $=nt[O],Y=_($);typeof $=="number"||typeof $=="boolean"?(N.__data[0]=$,n.bufferSubData(n.UNIFORM_BUFFER,V+I,N.__data)):$.isMatrix3?(N.__data[0]=$.elements[0],N.__data[1]=$.elements[1],N.__data[2]=$.elements[2],N.__data[3]=0,N.__data[4]=$.elements[3],N.__data[5]=$.elements[4],N.__data[6]=$.elements[5],N.__data[7]=0,N.__data[8]=$.elements[6],N.__data[9]=$.elements[7],N.__data[10]=$.elements[8],N.__data[11]=0):($.toArray(N.__data,I),I+=Y.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,V,N.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function h(v,x,y,A){const E=v.value,S=x+"_"+y;if(A[S]===void 0)return typeof E=="number"||typeof E=="boolean"?A[S]=E:A[S]=E.clone(),!0;{const P=A[S];if(typeof E=="number"||typeof E=="boolean"){if(P!==E)return A[S]=E,!0}else if(P.equals(E)===!1)return P.copy(E),!0}return!1}function g(v){const x=v.uniforms;let y=0;const A=16;for(let S=0,P=x.length;S<P;S++){const M=Array.isArray(x[S])?x[S]:[x[S]];for(let T=0,N=M.length;T<N;T++){const V=M[T],nt=Array.isArray(V.value)?V.value:[V.value];for(let I=0,O=nt.length;I<O;I++){const $=nt[I],Y=_($),q=y%A;q!==0&&A-q<Y.boundary&&(y+=A-q),V.__data=new Float32Array(Y.storage/Float32Array.BYTES_PER_ELEMENT),V.__offset=y,y+=Y.storage}}}const E=y%A;return E>0&&(y+=A-E),v.__size=y,v.__cache={},this}function _(v){const x={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(x.boundary=4,x.storage=4):v.isVector2?(x.boundary=8,x.storage=8):v.isVector3||v.isColor?(x.boundary=16,x.storage=12):v.isVector4?(x.boundary=16,x.storage=16):v.isMatrix3?(x.boundary=48,x.storage=48):v.isMatrix4?(x.boundary=64,x.storage=64):v.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",v),x}function m(v){const x=v.target;x.removeEventListener("dispose",m);const y=a.indexOf(x.__bindingPointIndex);a.splice(y,1),n.deleteBuffer(s[x.id]),delete s[x.id],delete r[x.id]}function p(){for(const v in s)n.deleteBuffer(s[v]);a=[],s={},r={}}return{bind:c,update:l,dispose:p}}class pu{constructor(t={}){const{canvas:e=nm(),context:i=null,depth:s=!0,stencil:r=!0,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:f=!1}=t;this.isWebGLRenderer=!0;let u;i!==null?u=i.getContextAttributes().alpha:u=a;const h=new Uint32Array(4),g=new Int32Array(4);let _=null,m=null;const p=[],v=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Me,this._useLegacyLights=!1,this.toneMapping=yi,this.toneMappingExposure=1;const x=this;let y=!1,A=0,E=0,S=null,P=-1,M=null;const T=new De,N=new De;let V=null;const nt=new wt(0);let I=0,O=e.width,$=e.height,Y=1,q=null,X=null;const J=new De(0,0,O,$),et=new De(0,0,O,$);let ut=!1;const W=new Sc;let j=!1,dt=!1,Et=null;const St=new Te,Ht=new Mt,Vt=new D,Lt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function te(){return S===null?Y:1}let F=i;function We(R,k){for(let H=0;H<R.length;H++){const G=R[H],z=e.getContext(G,k);if(z!==null)return z}return null}try{const R={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:d,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${gc}`),e.addEventListener("webglcontextlost",it,!1),e.addEventListener("webglcontextrestored",L,!1),e.addEventListener("webglcontextcreationerror",rt,!1),F===null){const k=["webgl2","webgl","experimental-webgl"];if(x.isWebGL1Renderer===!0&&k.shift(),F=We(k,R),F===null)throw We(k)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}typeof WebGLRenderingContext<"u"&&F instanceof WebGLRenderingContext&&console.warn("THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163."),F.getShaderPrecisionFormat===void 0&&(F.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(R){throw console.error("THREE.WebGLRenderer: "+R.message),R}let At,Ft,xt,me,Xt,C,w,B,Q,K,tt,vt,ot,pt,Pt,qt,Z,ae,Jt,Nt,Tt,mt,Wt,ie;function xe(){At=new g_(F),Ft=new d_(F,At,t),At.init(Ft),mt=new ev(F,At,Ft),xt=new Qx(F,At,Ft),me=new v_(F),Xt=new zx,C=new tv(F,At,xt,Xt,Ft,mt,me),w=new u_(x),B=new m_(x),Q=new Am(F,Ft),Wt=new c_(F,At,Q,Ft),K=new __(F,Q,me,Wt),tt=new E_(F,K,Q,me),Jt=new S_(F,Ft,C),qt=new h_(Xt),vt=new Fx(x,w,B,At,Ft,Wt,qt),ot=new rv(x,Xt),pt=new Hx,Pt=new qx(At,Ft),ae=new o_(x,w,B,xt,tt,u,c),Z=new Jx(x,tt,Ft),ie=new av(F,me,Ft,xt),Nt=new l_(F,At,me,Ft),Tt=new x_(F,At,me,Ft),me.programs=vt.programs,x.capabilities=Ft,x.extensions=At,x.properties=Xt,x.renderLists=pt,x.shadowMap=Z,x.state=xt,x.info=me}xe();const jt=new sv(x,F);this.xr=jt,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){const R=At.get("WEBGL_lose_context");R&&R.loseContext()},this.forceContextRestore=function(){const R=At.get("WEBGL_lose_context");R&&R.restoreContext()},this.getPixelRatio=function(){return Y},this.setPixelRatio=function(R){R!==void 0&&(Y=R,this.setSize(O,$,!1))},this.getSize=function(R){return R.set(O,$)},this.setSize=function(R,k,H=!0){if(jt.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}O=R,$=k,e.width=Math.floor(R*Y),e.height=Math.floor(k*Y),H===!0&&(e.style.width=R+"px",e.style.height=k+"px"),this.setViewport(0,0,R,k)},this.getDrawingBufferSize=function(R){return R.set(O*Y,$*Y).floor()},this.setDrawingBufferSize=function(R,k,H){O=R,$=k,Y=H,e.width=Math.floor(R*H),e.height=Math.floor(k*H),this.setViewport(0,0,R,k)},this.getCurrentViewport=function(R){return R.copy(T)},this.getViewport=function(R){return R.copy(J)},this.setViewport=function(R,k,H,G){R.isVector4?J.set(R.x,R.y,R.z,R.w):J.set(R,k,H,G),xt.viewport(T.copy(J).multiplyScalar(Y).floor())},this.getScissor=function(R){return R.copy(et)},this.setScissor=function(R,k,H,G){R.isVector4?et.set(R.x,R.y,R.z,R.w):et.set(R,k,H,G),xt.scissor(N.copy(et).multiplyScalar(Y).floor())},this.getScissorTest=function(){return ut},this.setScissorTest=function(R){xt.setScissorTest(ut=R)},this.setOpaqueSort=function(R){q=R},this.setTransparentSort=function(R){X=R},this.getClearColor=function(R){return R.copy(ae.getClearColor())},this.setClearColor=function(){ae.setClearColor.apply(ae,arguments)},this.getClearAlpha=function(){return ae.getClearAlpha()},this.setClearAlpha=function(){ae.setClearAlpha.apply(ae,arguments)},this.clear=function(R=!0,k=!0,H=!0){let G=0;if(R){let z=!1;if(S!==null){const ht=S.texture.format;z=ht===Wh||ht===Vh||ht===Gh}if(z){const ht=S.texture.type,yt=ht===Mi||ht===gi||ht===_c||ht===Bi||ht===Bh||ht===Hh,Ct=ae.getClearColor(),Ut=ae.getClearAlpha(),Yt=Ct.r,zt=Ct.g,Gt=Ct.b;yt?(h[0]=Yt,h[1]=zt,h[2]=Gt,h[3]=Ut,F.clearBufferuiv(F.COLOR,0,h)):(g[0]=Yt,g[1]=zt,g[2]=Gt,g[3]=Ut,F.clearBufferiv(F.COLOR,0,g))}else G|=F.COLOR_BUFFER_BIT}k&&(G|=F.DEPTH_BUFFER_BIT),H&&(G|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),F.clear(G)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",it,!1),e.removeEventListener("webglcontextrestored",L,!1),e.removeEventListener("webglcontextcreationerror",rt,!1),pt.dispose(),Pt.dispose(),Xt.dispose(),w.dispose(),B.dispose(),tt.dispose(),Wt.dispose(),ie.dispose(),vt.dispose(),jt.dispose(),jt.removeEventListener("sessionstart",$e),jt.removeEventListener("sessionend",he),Et&&(Et.dispose(),Et=null),Xe.stop()};function it(R){R.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),y=!0}function L(){console.log("THREE.WebGLRenderer: Context Restored."),y=!1;const R=me.autoReset,k=Z.enabled,H=Z.autoUpdate,G=Z.needsUpdate,z=Z.type;xe(),me.autoReset=R,Z.enabled=k,Z.autoUpdate=H,Z.needsUpdate=G,Z.type=z}function rt(R){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",R.statusMessage)}function at(R){const k=R.target;k.removeEventListener("dispose",at),It(k)}function It(R){Rt(R),Xt.remove(R)}function Rt(R){const k=Xt.get(R).programs;k!==void 0&&(k.forEach(function(H){vt.releaseProgram(H)}),R.isShaderMaterial&&vt.releaseShaderCache(R))}this.renderBufferDirect=function(R,k,H,G,z,ht){k===null&&(k=Lt);const yt=z.isMesh&&z.matrixWorld.determinant()<0,Ct=Pu(R,k,H,G,z);xt.setMaterial(G,yt);let Ut=H.index,Yt=1;if(G.wireframe===!0){if(Ut=K.getWireframeAttribute(H),Ut===void 0)return;Yt=2}const zt=H.drawRange,Gt=H.attributes.position;let ye=zt.start*Yt,nn=(zt.start+zt.count)*Yt;ht!==null&&(ye=Math.max(ye,ht.start*Yt),nn=Math.min(nn,(ht.start+ht.count)*Yt)),Ut!==null?(ye=Math.max(ye,0),nn=Math.min(nn,Ut.count)):Gt!=null&&(ye=Math.max(ye,0),nn=Math.min(nn,Gt.count));const Ce=nn-ye;if(Ce<0||Ce===1/0)return;Wt.setup(z,G,Ct,H,Ut);let Bn,ge=Nt;if(Ut!==null&&(Bn=Q.get(Ut),ge=Tt,ge.setIndex(Bn)),z.isMesh)G.wireframe===!0?(xt.setLineWidth(G.wireframeLinewidth*te()),ge.setMode(F.LINES)):ge.setMode(F.TRIANGLES);else if(z.isLine){let Zt=G.linewidth;Zt===void 0&&(Zt=1),xt.setLineWidth(Zt*te()),z.isLineSegments?ge.setMode(F.LINES):z.isLineLoop?ge.setMode(F.LINE_LOOP):ge.setMode(F.LINE_STRIP)}else z.isPoints?ge.setMode(F.POINTS):z.isSprite&&ge.setMode(F.TRIANGLES);if(z.isBatchedMesh)ge.renderMultiDraw(z._multiDrawStarts,z._multiDrawCounts,z._multiDrawCount);else if(z.isInstancedMesh)ge.renderInstances(ye,Ce,z.count);else if(H.isInstancedBufferGeometry){const Zt=H._maxInstanceCount!==void 0?H._maxInstanceCount:1/0,Pa=Math.min(H.instanceCount,Zt);ge.renderInstances(ye,Ce,Pa)}else ge.render(ye,Ce)};function le(R,k,H){R.transparent===!0&&R.side===jn&&R.forceSinglePass===!1?(R.side=tn,R.needsUpdate=!0,dr(R,k,H),R.side=Ti,R.needsUpdate=!0,dr(R,k,H),R.side=jn):dr(R,k,H)}this.compile=function(R,k,H=null){H===null&&(H=R),m=Pt.get(H),m.init(),v.push(m),H.traverseVisible(function(z){z.isLight&&z.layers.test(k.layers)&&(m.pushLight(z),z.castShadow&&m.pushShadow(z))}),R!==H&&R.traverseVisible(function(z){z.isLight&&z.layers.test(k.layers)&&(m.pushLight(z),z.castShadow&&m.pushShadow(z))}),m.setupLights(x._useLegacyLights);const G=new Set;return R.traverse(function(z){const ht=z.material;if(ht)if(Array.isArray(ht))for(let yt=0;yt<ht.length;yt++){const Ct=ht[yt];le(Ct,H,z),G.add(Ct)}else le(ht,H,z),G.add(ht)}),v.pop(),m=null,G},this.compileAsync=function(R,k,H=null){const G=this.compile(R,k,H);return new Promise(z=>{function ht(){if(G.forEach(function(yt){Xt.get(yt).currentProgram.isReady()&&G.delete(yt)}),G.size===0){z(R);return}setTimeout(ht,10)}At.get("KHR_parallel_shader_compile")!==null?ht():setTimeout(ht,10)})};let de=null;function Re(R){de&&de(R)}function $e(){Xe.stop()}function he(){Xe.start()}const Xe=new au;Xe.setAnimationLoop(Re),typeof self<"u"&&Xe.setContext(self),this.setAnimationLoop=function(R){de=R,jt.setAnimationLoop(R),R===null?Xe.stop():Xe.start()},jt.addEventListener("sessionstart",$e),jt.addEventListener("sessionend",he),this.render=function(R,k){if(k!==void 0&&k.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(y===!0)return;R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),k.parent===null&&k.matrixWorldAutoUpdate===!0&&k.updateMatrixWorld(),jt.enabled===!0&&jt.isPresenting===!0&&(jt.cameraAutoUpdate===!0&&jt.updateCamera(k),k=jt.getCamera()),R.isScene===!0&&R.onBeforeRender(x,R,k,S),m=Pt.get(R,v.length),m.init(),v.push(m),St.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse),W.setFromProjectionMatrix(St),dt=this.localClippingEnabled,j=qt.init(this.clippingPlanes,dt),_=pt.get(R,p.length),_.init(),p.push(_),Rn(R,k,0,x.sortObjects),_.finish(),x.sortObjects===!0&&_.sort(q,X),this.info.render.frame++,j===!0&&qt.beginShadows();const H=m.state.shadowsArray;if(Z.render(H,R,k),j===!0&&qt.endShadows(),this.info.autoReset===!0&&this.info.reset(),ae.render(_,R),m.setupLights(x._useLegacyLights),k.isArrayCamera){const G=k.cameras;for(let z=0,ht=G.length;z<ht;z++){const yt=G[z];Lc(_,R,yt,yt.viewport)}}else Lc(_,R,k);S!==null&&(C.updateMultisampleRenderTarget(S),C.updateRenderTargetMipmap(S)),R.isScene===!0&&R.onAfterRender(x,R,k),Wt.resetDefaultState(),P=-1,M=null,v.pop(),v.length>0?m=v[v.length-1]:m=null,p.pop(),p.length>0?_=p[p.length-1]:_=null};function Rn(R,k,H,G){if(R.visible===!1)return;if(R.layers.test(k.layers)){if(R.isGroup)H=R.renderOrder;else if(R.isLOD)R.autoUpdate===!0&&R.update(k);else if(R.isLight)m.pushLight(R),R.castShadow&&m.pushShadow(R);else if(R.isSprite){if(!R.frustumCulled||W.intersectsSprite(R)){G&&Vt.setFromMatrixPosition(R.matrixWorld).applyMatrix4(St);const yt=tt.update(R),Ct=R.material;Ct.visible&&_.push(R,yt,Ct,H,Vt.z,null)}}else if((R.isMesh||R.isLine||R.isPoints)&&(!R.frustumCulled||W.intersectsObject(R))){const yt=tt.update(R),Ct=R.material;if(G&&(R.boundingSphere!==void 0?(R.boundingSphere===null&&R.computeBoundingSphere(),Vt.copy(R.boundingSphere.center)):(yt.boundingSphere===null&&yt.computeBoundingSphere(),Vt.copy(yt.boundingSphere.center)),Vt.applyMatrix4(R.matrixWorld).applyMatrix4(St)),Array.isArray(Ct)){const Ut=yt.groups;for(let Yt=0,zt=Ut.length;Yt<zt;Yt++){const Gt=Ut[Yt],ye=Ct[Gt.materialIndex];ye&&ye.visible&&_.push(R,yt,ye,H,Vt.z,Gt)}}else Ct.visible&&_.push(R,yt,Ct,H,Vt.z,null)}}const ht=R.children;for(let yt=0,Ct=ht.length;yt<Ct;yt++)Rn(ht[yt],k,H,G)}function Lc(R,k,H,G){const z=R.opaque,ht=R.transmissive,yt=R.transparent;m.setupLightsView(H),j===!0&&qt.setGlobalState(x.clippingPlanes,H),ht.length>0&&Cu(z,ht,k,H),G&&xt.viewport(T.copy(G)),z.length>0&&lr(z,k,H),ht.length>0&&lr(ht,k,H),yt.length>0&&lr(yt,k,H),xt.buffers.depth.setTest(!0),xt.buffers.depth.setMask(!0),xt.buffers.color.setMask(!0),xt.setPolygonOffset(!1)}function Cu(R,k,H,G){if((H.isScene===!0?H.overrideMaterial:null)!==null)return;const ht=Ft.isWebGL2;Et===null&&(Et=new Vi(1,1,{generateMipmaps:!0,type:At.has("EXT_color_buffer_half_float")?Qs:Mi,minFilter:Js,samples:ht?4:0})),x.getDrawingBufferSize(Ht),ht?Et.setSize(Ht.x,Ht.y):Et.setSize(ia(Ht.x),ia(Ht.y));const yt=x.getRenderTarget();x.setRenderTarget(Et),x.getClearColor(nt),I=x.getClearAlpha(),I<1&&x.setClearColor(16777215,.5),x.clear();const Ct=x.toneMapping;x.toneMapping=yi,lr(R,H,G),C.updateMultisampleRenderTarget(Et),C.updateRenderTargetMipmap(Et);let Ut=!1;for(let Yt=0,zt=k.length;Yt<zt;Yt++){const Gt=k[Yt],ye=Gt.object,nn=Gt.geometry,Ce=Gt.material,Bn=Gt.group;if(Ce.side===jn&&ye.layers.test(G.layers)){const ge=Ce.side;Ce.side=tn,Ce.needsUpdate=!0,Ic(ye,H,G,nn,Ce,Bn),Ce.side=ge,Ce.needsUpdate=!0,Ut=!0}}Ut===!0&&(C.updateMultisampleRenderTarget(Et),C.updateRenderTargetMipmap(Et)),x.setRenderTarget(yt),x.setClearColor(nt,I),x.toneMapping=Ct}function lr(R,k,H){const G=k.isScene===!0?k.overrideMaterial:null;for(let z=0,ht=R.length;z<ht;z++){const yt=R[z],Ct=yt.object,Ut=yt.geometry,Yt=G===null?yt.material:G,zt=yt.group;Ct.layers.test(H.layers)&&Ic(Ct,k,H,Ut,Yt,zt)}}function Ic(R,k,H,G,z,ht){R.onBeforeRender(x,k,H,G,z,ht),R.modelViewMatrix.multiplyMatrices(H.matrixWorldInverse,R.matrixWorld),R.normalMatrix.getNormalMatrix(R.modelViewMatrix),z.onBeforeRender(x,k,H,G,R,ht),z.transparent===!0&&z.side===jn&&z.forceSinglePass===!1?(z.side=tn,z.needsUpdate=!0,x.renderBufferDirect(H,k,G,z,R,ht),z.side=Ti,z.needsUpdate=!0,x.renderBufferDirect(H,k,G,z,R,ht),z.side=jn):x.renderBufferDirect(H,k,G,z,R,ht),R.onAfterRender(x,k,H,G,z,ht)}function dr(R,k,H){k.isScene!==!0&&(k=Lt);const G=Xt.get(R),z=m.state.lights,ht=m.state.shadowsArray,yt=z.state.version,Ct=vt.getParameters(R,z.state,ht,k,H),Ut=vt.getProgramCacheKey(Ct);let Yt=G.programs;G.environment=R.isMeshStandardMaterial?k.environment:null,G.fog=k.fog,G.envMap=(R.isMeshStandardMaterial?B:w).get(R.envMap||G.environment),Yt===void 0&&(R.addEventListener("dispose",at),Yt=new Map,G.programs=Yt);let zt=Yt.get(Ut);if(zt!==void 0){if(G.currentProgram===zt&&G.lightsStateVersion===yt)return Uc(R,Ct),zt}else Ct.uniforms=vt.getUniforms(R),R.onBuild(H,Ct,x),R.onBeforeCompile(Ct,x),zt=vt.acquireProgram(Ct,Ut),Yt.set(Ut,zt),G.uniforms=Ct.uniforms;const Gt=G.uniforms;return(!R.isShaderMaterial&&!R.isRawShaderMaterial||R.clipping===!0)&&(Gt.clippingPlanes=qt.uniform),Uc(R,Ct),G.needsLights=Iu(R),G.lightsStateVersion=yt,G.needsLights&&(Gt.ambientLightColor.value=z.state.ambient,Gt.lightProbe.value=z.state.probe,Gt.directionalLights.value=z.state.directional,Gt.directionalLightShadows.value=z.state.directionalShadow,Gt.spotLights.value=z.state.spot,Gt.spotLightShadows.value=z.state.spotShadow,Gt.rectAreaLights.value=z.state.rectArea,Gt.ltc_1.value=z.state.rectAreaLTC1,Gt.ltc_2.value=z.state.rectAreaLTC2,Gt.pointLights.value=z.state.point,Gt.pointLightShadows.value=z.state.pointShadow,Gt.hemisphereLights.value=z.state.hemi,Gt.directionalShadowMap.value=z.state.directionalShadowMap,Gt.directionalShadowMatrix.value=z.state.directionalShadowMatrix,Gt.spotShadowMap.value=z.state.spotShadowMap,Gt.spotLightMatrix.value=z.state.spotLightMatrix,Gt.spotLightMap.value=z.state.spotLightMap,Gt.pointShadowMap.value=z.state.pointShadowMap,Gt.pointShadowMatrix.value=z.state.pointShadowMatrix),G.currentProgram=zt,G.uniformsList=null,zt}function Dc(R){if(R.uniformsList===null){const k=R.currentProgram.getUniforms();R.uniformsList=Wr.seqWithValue(k.seq,R.uniforms)}return R.uniformsList}function Uc(R,k){const H=Xt.get(R);H.outputColorSpace=k.outputColorSpace,H.batching=k.batching,H.instancing=k.instancing,H.instancingColor=k.instancingColor,H.skinning=k.skinning,H.morphTargets=k.morphTargets,H.morphNormals=k.morphNormals,H.morphColors=k.morphColors,H.morphTargetsCount=k.morphTargetsCount,H.numClippingPlanes=k.numClippingPlanes,H.numIntersection=k.numClipIntersection,H.vertexAlphas=k.vertexAlphas,H.vertexTangents=k.vertexTangents,H.toneMapping=k.toneMapping}function Pu(R,k,H,G,z){k.isScene!==!0&&(k=Lt),C.resetTextureUnits();const ht=k.fog,yt=G.isMeshStandardMaterial?k.environment:null,Ct=S===null?x.outputColorSpace:S.isXRRenderTarget===!0?S.texture.colorSpace:ii,Ut=(G.isMeshStandardMaterial?B:w).get(G.envMap||yt),Yt=G.vertexColors===!0&&!!H.attributes.color&&H.attributes.color.itemSize===4,zt=!!H.attributes.tangent&&(!!G.normalMap||G.anisotropy>0),Gt=!!H.morphAttributes.position,ye=!!H.morphAttributes.normal,nn=!!H.morphAttributes.color;let Ce=yi;G.toneMapped&&(S===null||S.isXRRenderTarget===!0)&&(Ce=x.toneMapping);const Bn=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,ge=Bn!==void 0?Bn.length:0,Zt=Xt.get(G),Pa=m.state.lights;if(j===!0&&(dt===!0||R!==M)){const dn=R===M&&G.id===P;qt.setState(G,R,dn)}let ve=!1;G.version===Zt.__version?(Zt.needsLights&&Zt.lightsStateVersion!==Pa.state.version||Zt.outputColorSpace!==Ct||z.isBatchedMesh&&Zt.batching===!1||!z.isBatchedMesh&&Zt.batching===!0||z.isInstancedMesh&&Zt.instancing===!1||!z.isInstancedMesh&&Zt.instancing===!0||z.isSkinnedMesh&&Zt.skinning===!1||!z.isSkinnedMesh&&Zt.skinning===!0||z.isInstancedMesh&&Zt.instancingColor===!0&&z.instanceColor===null||z.isInstancedMesh&&Zt.instancingColor===!1&&z.instanceColor!==null||Zt.envMap!==Ut||G.fog===!0&&Zt.fog!==ht||Zt.numClippingPlanes!==void 0&&(Zt.numClippingPlanes!==qt.numPlanes||Zt.numIntersection!==qt.numIntersection)||Zt.vertexAlphas!==Yt||Zt.vertexTangents!==zt||Zt.morphTargets!==Gt||Zt.morphNormals!==ye||Zt.morphColors!==nn||Zt.toneMapping!==Ce||Ft.isWebGL2===!0&&Zt.morphTargetsCount!==ge)&&(ve=!0):(ve=!0,Zt.__version=G.version);let Ri=Zt.currentProgram;ve===!0&&(Ri=dr(G,k,z));let Nc=!1,Us=!1,La=!1;const ze=Ri.getUniforms(),Ci=Zt.uniforms;if(xt.useProgram(Ri.program)&&(Nc=!0,Us=!0,La=!0),G.id!==P&&(P=G.id,Us=!0),Nc||M!==R){ze.setValue(F,"projectionMatrix",R.projectionMatrix),ze.setValue(F,"viewMatrix",R.matrixWorldInverse);const dn=ze.map.cameraPosition;dn!==void 0&&dn.setValue(F,Vt.setFromMatrixPosition(R.matrixWorld)),Ft.logarithmicDepthBuffer&&ze.setValue(F,"logDepthBufFC",2/(Math.log(R.far+1)/Math.LN2)),(G.isMeshPhongMaterial||G.isMeshToonMaterial||G.isMeshLambertMaterial||G.isMeshBasicMaterial||G.isMeshStandardMaterial||G.isShaderMaterial)&&ze.setValue(F,"isOrthographic",R.isOrthographicCamera===!0),M!==R&&(M=R,Us=!0,La=!0)}if(z.isSkinnedMesh){ze.setOptional(F,z,"bindMatrix"),ze.setOptional(F,z,"bindMatrixInverse");const dn=z.skeleton;dn&&(Ft.floatVertexTextures?(dn.boneTexture===null&&dn.computeBoneTexture(),ze.setValue(F,"boneTexture",dn.boneTexture,C)):console.warn("THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required."))}z.isBatchedMesh&&(ze.setOptional(F,z,"batchingTexture"),ze.setValue(F,"batchingTexture",z._matricesTexture,C));const Ia=H.morphAttributes;if((Ia.position!==void 0||Ia.normal!==void 0||Ia.color!==void 0&&Ft.isWebGL2===!0)&&Jt.update(z,H,Ri),(Us||Zt.receiveShadow!==z.receiveShadow)&&(Zt.receiveShadow=z.receiveShadow,ze.setValue(F,"receiveShadow",z.receiveShadow)),G.isMeshGouraudMaterial&&G.envMap!==null&&(Ci.envMap.value=Ut,Ci.flipEnvMap.value=Ut.isCubeTexture&&Ut.isRenderTargetTexture===!1?-1:1),Us&&(ze.setValue(F,"toneMappingExposure",x.toneMappingExposure),Zt.needsLights&&Lu(Ci,La),ht&&G.fog===!0&&ot.refreshFogUniforms(Ci,ht),ot.refreshMaterialUniforms(Ci,G,Y,$,Et),Wr.upload(F,Dc(Zt),Ci,C)),G.isShaderMaterial&&G.uniformsNeedUpdate===!0&&(Wr.upload(F,Dc(Zt),Ci,C),G.uniformsNeedUpdate=!1),G.isSpriteMaterial&&ze.setValue(F,"center",z.center),ze.setValue(F,"modelViewMatrix",z.modelViewMatrix),ze.setValue(F,"normalMatrix",z.normalMatrix),ze.setValue(F,"modelMatrix",z.matrixWorld),G.isShaderMaterial||G.isRawShaderMaterial){const dn=G.uniformsGroups;for(let Da=0,Du=dn.length;Da<Du;Da++)if(Ft.isWebGL2){const kc=dn[Da];ie.update(kc,Ri),ie.bind(kc,Ri)}else console.warn("THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.")}return Ri}function Lu(R,k){R.ambientLightColor.needsUpdate=k,R.lightProbe.needsUpdate=k,R.directionalLights.needsUpdate=k,R.directionalLightShadows.needsUpdate=k,R.pointLights.needsUpdate=k,R.pointLightShadows.needsUpdate=k,R.spotLights.needsUpdate=k,R.spotLightShadows.needsUpdate=k,R.rectAreaLights.needsUpdate=k,R.hemisphereLights.needsUpdate=k}function Iu(R){return R.isMeshLambertMaterial||R.isMeshToonMaterial||R.isMeshPhongMaterial||R.isMeshStandardMaterial||R.isShadowMaterial||R.isShaderMaterial&&R.lights===!0}this.getActiveCubeFace=function(){return A},this.getActiveMipmapLevel=function(){return E},this.getRenderTarget=function(){return S},this.setRenderTargetTextures=function(R,k,H){Xt.get(R.texture).__webglTexture=k,Xt.get(R.depthTexture).__webglTexture=H;const G=Xt.get(R);G.__hasExternalTextures=!0,G.__hasExternalTextures&&(G.__autoAllocateDepthBuffer=H===void 0,G.__autoAllocateDepthBuffer||At.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),G.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(R,k){const H=Xt.get(R);H.__webglFramebuffer=k,H.__useDefaultFramebuffer=k===void 0},this.setRenderTarget=function(R,k=0,H=0){S=R,A=k,E=H;let G=!0,z=null,ht=!1,yt=!1;if(R){const Ut=Xt.get(R);Ut.__useDefaultFramebuffer!==void 0?(xt.bindFramebuffer(F.FRAMEBUFFER,null),G=!1):Ut.__webglFramebuffer===void 0?C.setupRenderTarget(R):Ut.__hasExternalTextures&&C.rebindTextures(R,Xt.get(R.texture).__webglTexture,Xt.get(R.depthTexture).__webglTexture);const Yt=R.texture;(Yt.isData3DTexture||Yt.isDataArrayTexture||Yt.isCompressedArrayTexture)&&(yt=!0);const zt=Xt.get(R).__webglFramebuffer;R.isWebGLCubeRenderTarget?(Array.isArray(zt[k])?z=zt[k][H]:z=zt[k],ht=!0):Ft.isWebGL2&&R.samples>0&&C.useMultisampledRTT(R)===!1?z=Xt.get(R).__webglMultisampledFramebuffer:Array.isArray(zt)?z=zt[H]:z=zt,T.copy(R.viewport),N.copy(R.scissor),V=R.scissorTest}else T.copy(J).multiplyScalar(Y).floor(),N.copy(et).multiplyScalar(Y).floor(),V=ut;if(xt.bindFramebuffer(F.FRAMEBUFFER,z)&&Ft.drawBuffers&&G&&xt.drawBuffers(R,z),xt.viewport(T),xt.scissor(N),xt.setScissorTest(V),ht){const Ut=Xt.get(R.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+k,Ut.__webglTexture,H)}else if(yt){const Ut=Xt.get(R.texture),Yt=k||0;F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,Ut.__webglTexture,H||0,Yt)}P=-1},this.readRenderTargetPixels=function(R,k,H,G,z,ht,yt){if(!(R&&R.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ct=Xt.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&yt!==void 0&&(Ct=Ct[yt]),Ct){xt.bindFramebuffer(F.FRAMEBUFFER,Ct);try{const Ut=R.texture,Yt=Ut.format,zt=Ut.type;if(Yt!==Tn&&mt.convert(Yt)!==F.getParameter(F.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}const Gt=zt===Qs&&(At.has("EXT_color_buffer_half_float")||Ft.isWebGL2&&At.has("EXT_color_buffer_float"));if(zt!==Mi&&mt.convert(zt)!==F.getParameter(F.IMPLEMENTATION_COLOR_READ_TYPE)&&!(zt===_i&&(Ft.isWebGL2||At.has("OES_texture_float")||At.has("WEBGL_color_buffer_float")))&&!Gt){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}k>=0&&k<=R.width-G&&H>=0&&H<=R.height-z&&F.readPixels(k,H,G,z,mt.convert(Yt),mt.convert(zt),ht)}finally{const Ut=S!==null?Xt.get(S).__webglFramebuffer:null;xt.bindFramebuffer(F.FRAMEBUFFER,Ut)}}},this.copyFramebufferToTexture=function(R,k,H=0){const G=Math.pow(2,-H),z=Math.floor(k.image.width*G),ht=Math.floor(k.image.height*G);C.setTexture2D(k,0),F.copyTexSubImage2D(F.TEXTURE_2D,H,0,0,R.x,R.y,z,ht),xt.unbindTexture()},this.copyTextureToTexture=function(R,k,H,G=0){const z=k.image.width,ht=k.image.height,yt=mt.convert(H.format),Ct=mt.convert(H.type);C.setTexture2D(H,0),F.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,H.flipY),F.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,H.premultiplyAlpha),F.pixelStorei(F.UNPACK_ALIGNMENT,H.unpackAlignment),k.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,G,R.x,R.y,z,ht,yt,Ct,k.image.data):k.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,G,R.x,R.y,k.mipmaps[0].width,k.mipmaps[0].height,yt,k.mipmaps[0].data):F.texSubImage2D(F.TEXTURE_2D,G,R.x,R.y,yt,Ct,k.image),G===0&&H.generateMipmaps&&F.generateMipmap(F.TEXTURE_2D),xt.unbindTexture()},this.copyTextureToTexture3D=function(R,k,H,G,z=0){if(x.isWebGL1Renderer){console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");return}const ht=R.max.x-R.min.x+1,yt=R.max.y-R.min.y+1,Ct=R.max.z-R.min.z+1,Ut=mt.convert(G.format),Yt=mt.convert(G.type);let zt;if(G.isData3DTexture)C.setTexture3D(G,0),zt=F.TEXTURE_3D;else if(G.isDataArrayTexture||G.isCompressedArrayTexture)C.setTexture2DArray(G,0),zt=F.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}F.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,G.flipY),F.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,G.premultiplyAlpha),F.pixelStorei(F.UNPACK_ALIGNMENT,G.unpackAlignment);const Gt=F.getParameter(F.UNPACK_ROW_LENGTH),ye=F.getParameter(F.UNPACK_IMAGE_HEIGHT),nn=F.getParameter(F.UNPACK_SKIP_PIXELS),Ce=F.getParameter(F.UNPACK_SKIP_ROWS),Bn=F.getParameter(F.UNPACK_SKIP_IMAGES),ge=H.isCompressedTexture?H.mipmaps[z]:H.image;F.pixelStorei(F.UNPACK_ROW_LENGTH,ge.width),F.pixelStorei(F.UNPACK_IMAGE_HEIGHT,ge.height),F.pixelStorei(F.UNPACK_SKIP_PIXELS,R.min.x),F.pixelStorei(F.UNPACK_SKIP_ROWS,R.min.y),F.pixelStorei(F.UNPACK_SKIP_IMAGES,R.min.z),H.isDataTexture||H.isData3DTexture?F.texSubImage3D(zt,z,k.x,k.y,k.z,ht,yt,Ct,Ut,Yt,ge.data):H.isCompressedArrayTexture?(console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture."),F.compressedTexSubImage3D(zt,z,k.x,k.y,k.z,ht,yt,Ct,Ut,ge.data)):F.texSubImage3D(zt,z,k.x,k.y,k.z,ht,yt,Ct,Ut,Yt,ge),F.pixelStorei(F.UNPACK_ROW_LENGTH,Gt),F.pixelStorei(F.UNPACK_IMAGE_HEIGHT,ye),F.pixelStorei(F.UNPACK_SKIP_PIXELS,nn),F.pixelStorei(F.UNPACK_SKIP_ROWS,Ce),F.pixelStorei(F.UNPACK_SKIP_IMAGES,Bn),z===0&&G.generateMipmaps&&F.generateMipmap(zt),xt.unbindTexture()},this.initTexture=function(R){R.isCubeTexture?C.setTextureCube(R,0):R.isData3DTexture?C.setTexture3D(R,0):R.isDataArrayTexture||R.isCompressedArrayTexture?C.setTexture2DArray(R,0):C.setTexture2D(R,0),xt.unbindTexture()},this.resetState=function(){A=0,E=0,S=null,xt.reset(),Wt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Jn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=t===xc?"display-p3":"srgb",e.unpackColorSpace=ce.workingColorSpace===va?"display-p3":"srgb"}get outputEncoding(){return console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace===Me?Gi:Xh}set outputEncoding(t){console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace=t===Gi?Me:ii}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(t){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=t}}class ov extends pu{}ov.prototype.isWebGL1Renderer=!0;class cv extends Ue{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e}}class lv{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=zo,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.version=0,this.uuid=ei()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}get updateRange(){return console.warn("THREE.InterleavedBuffer: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,i){t*=this.stride,i*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[i+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ei()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),i=new this.constructor(e,this.stride);return i.setUsage(this.usage),i}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ei()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const qe=new D;class ra{constructor(t,e,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=i,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,i=this.data.count;e<i;e++)qe.fromBufferAttribute(this,e),qe.applyMatrix4(t),this.setXYZ(e,qe.x,qe.y,qe.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)qe.fromBufferAttribute(this,e),qe.applyNormalMatrix(t),this.setXYZ(e,qe.x,qe.y,qe.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)qe.fromBufferAttribute(this,e),qe.transformDirection(t),this.setXYZ(e,qe.x,qe.y,qe.z);return this}setX(t,e){return this.normalized&&(e=oe(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=oe(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=oe(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=oe(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=Dn(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=Dn(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=Dn(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=Dn(e,this.array)),e}setXY(t,e,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=oe(e,this.array),i=oe(i,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this}setXYZ(t,e,i,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=oe(e,this.array),i=oe(i,this.array),s=oe(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=oe(e,this.array),i=oe(i,this.array),s=oe(s,this.array),r=oe(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new _n(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new ra(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class wc extends Is{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new wt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let hs;const zs=new D,us=new D,fs=new D,ps=new Mt,Bs=new Mt,mu=new Te,Ur=new D,Hs=new D,Nr=new D,wd=new Mt,go=new Mt,Td=new Mt;class gu extends Ue{constructor(t=new wc){if(super(),this.isSprite=!0,this.type="Sprite",hs===void 0){hs=new Fe;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new lv(e,5);hs.setIndex([0,1,2,0,2,3]),hs.setAttribute("position",new ra(i,3,0,!1)),hs.setAttribute("uv",new ra(i,2,3,!1))}this.geometry=hs,this.material=t,this.center=new Mt(.5,.5)}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),us.setFromMatrixScale(this.matrixWorld),mu.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),fs.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&us.multiplyScalar(-fs.z);const i=this.material.rotation;let s,r;i!==0&&(r=Math.cos(i),s=Math.sin(i));const a=this.center;kr(Ur.set(-.5,-.5,0),fs,a,us,s,r),kr(Hs.set(.5,-.5,0),fs,a,us,s,r),kr(Nr.set(.5,.5,0),fs,a,us,s,r),wd.set(0,0),go.set(1,0),Td.set(1,1);let o=t.ray.intersectTriangle(Ur,Hs,Nr,!1,zs);if(o===null&&(kr(Hs.set(-.5,.5,0),fs,a,us,s,r),go.set(0,1),o=t.ray.intersectTriangle(Ur,Nr,Hs,!1,zs),o===null))return;const c=t.ray.origin.distanceTo(zs);c<t.near||c>t.far||e.push({distance:c,point:zs.clone(),uv:pn.getInterpolation(zs,Ur,Hs,Nr,wd,go,Td,new Mt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}}function kr(n,t,e,i,s,r){ps.subVectors(n,e).addScalar(.5).multiply(i),s!==void 0?(Bs.x=r*ps.x-s*ps.y,Bs.y=s*ps.x+r*ps.y):Bs.copy(ps),n.copy(t),n.x+=Bs.x,n.y+=Bs.y,n.applyMatrix4(mu)}class Tc extends en{constructor(t,e,i,s,r,a,o,c,l){super(t,e,i,s,r,a,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class bc extends Fe{constructor(t=[new Mt(0,-.5),new Mt(.5,0),new Mt(0,.5)],e=12,i=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:i,phiLength:s},e=Math.floor(e),s=Ge(s,0,Math.PI*2);const r=[],a=[],o=[],c=[],l=[],d=1/e,f=new D,u=new Mt,h=new D,g=new D,_=new D;let m=0,p=0;for(let v=0;v<=t.length-1;v++)switch(v){case 0:m=t[v+1].x-t[v].x,p=t[v+1].y-t[v].y,h.x=p*1,h.y=-m,h.z=p*0,_.copy(h),h.normalize(),c.push(h.x,h.y,h.z);break;case t.length-1:c.push(_.x,_.y,_.z);break;default:m=t[v+1].x-t[v].x,p=t[v+1].y-t[v].y,h.x=p*1,h.y=-m,h.z=p*0,g.copy(h),h.x+=_.x,h.y+=_.y,h.z+=_.z,h.normalize(),c.push(h.x,h.y,h.z),_.copy(g)}for(let v=0;v<=e;v++){const x=i+v*d*s,y=Math.sin(x),A=Math.cos(x);for(let E=0;E<=t.length-1;E++){f.x=t[E].x*y,f.y=t[E].y,f.z=t[E].x*A,a.push(f.x,f.y,f.z),u.x=v/e,u.y=E/(t.length-1),o.push(u.x,u.y);const S=c[3*E+0]*y,P=c[3*E+1],M=c[3*E+0]*A;l.push(S,P,M)}}for(let v=0;v<e;v++)for(let x=0;x<t.length-1;x++){const y=x+v*t.length,A=y,E=y+t.length,S=y+t.length+1,P=y+1;r.push(A,E,P),r.push(S,P,E)}this.setIndex(r),this.setAttribute("position",new re(a,3)),this.setAttribute("uv",new re(o,2)),this.setAttribute("normal",new re(l,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new bc(t.points,t.segments,t.phiStart,t.phiLength)}}class on extends Fe{constructor(t=1,e=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:i,thetaLength:s},e=Math.max(3,e);const r=[],a=[],o=[],c=[],l=new D,d=new Mt;a.push(0,0,0),o.push(0,0,1),c.push(.5,.5);for(let f=0,u=3;f<=e;f++,u+=3){const h=i+f/e*s;l.x=t*Math.cos(h),l.y=t*Math.sin(h),a.push(l.x,l.y,l.z),o.push(0,0,1),d.x=(a[u]/t+1)/2,d.y=(a[u+1]/t+1)/2,c.push(d.x,d.y)}for(let f=1;f<=e;f++)r.push(f,f+1,0);this.setIndex(r),this.setAttribute("position",new re(a,3)),this.setAttribute("normal",new re(o,3)),this.setAttribute("uv",new re(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new on(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class an extends Fe{constructor(t=1,e=1,i=1,s=32,r=1,a=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:c};const l=this;s=Math.floor(s),r=Math.floor(r);const d=[],f=[],u=[],h=[];let g=0;const _=[],m=i/2;let p=0;v(),a===!1&&(t>0&&x(!0),e>0&&x(!1)),this.setIndex(d),this.setAttribute("position",new re(f,3)),this.setAttribute("normal",new re(u,3)),this.setAttribute("uv",new re(h,2));function v(){const y=new D,A=new D;let E=0;const S=(e-t)/i;for(let P=0;P<=r;P++){const M=[],T=P/r,N=T*(e-t)+t;for(let V=0;V<=s;V++){const nt=V/s,I=nt*c+o,O=Math.sin(I),$=Math.cos(I);A.x=N*O,A.y=-T*i+m,A.z=N*$,f.push(A.x,A.y,A.z),y.set(O,S,$).normalize(),u.push(y.x,y.y,y.z),h.push(nt,1-T),M.push(g++)}_.push(M)}for(let P=0;P<s;P++)for(let M=0;M<r;M++){const T=_[M][P],N=_[M+1][P],V=_[M+1][P+1],nt=_[M][P+1];d.push(T,N,nt),d.push(N,V,nt),E+=6}l.addGroup(p,E,0),p+=E}function x(y){const A=g,E=new Mt,S=new D;let P=0;const M=y===!0?t:e,T=y===!0?1:-1;for(let V=1;V<=s;V++)f.push(0,m*T,0),u.push(0,T,0),h.push(.5,.5),g++;const N=g;for(let V=0;V<=s;V++){const I=V/s*c+o,O=Math.cos(I),$=Math.sin(I);S.x=M*$,S.y=m*T,S.z=M*O,f.push(S.x,S.y,S.z),u.push(0,T,0),E.x=O*.5+.5,E.y=$*.5*T+.5,h.push(E.x,E.y),g++}for(let V=0;V<s;V++){const nt=A+V,I=N+V;y===!0?d.push(I,I+1,nt):d.push(I+1,I,nt),P+=3}l.addGroup(p,P,y===!0?1:2),p+=P}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new an(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class vs extends an{constructor(t=1,e=1,i=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,i,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new vs(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Sa extends Fe{constructor(t=[],e=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:i,detail:s};const r=[],a=[];o(s),l(i),d(),this.setAttribute("position",new re(r,3)),this.setAttribute("normal",new re(r.slice(),3)),this.setAttribute("uv",new re(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(v){const x=new D,y=new D,A=new D;for(let E=0;E<e.length;E+=3)h(e[E+0],x),h(e[E+1],y),h(e[E+2],A),c(x,y,A,v)}function c(v,x,y,A){const E=A+1,S=[];for(let P=0;P<=E;P++){S[P]=[];const M=v.clone().lerp(y,P/E),T=x.clone().lerp(y,P/E),N=E-P;for(let V=0;V<=N;V++)V===0&&P===E?S[P][V]=M:S[P][V]=M.clone().lerp(T,V/N)}for(let P=0;P<E;P++)for(let M=0;M<2*(E-P)-1;M++){const T=Math.floor(M/2);M%2===0?(u(S[P][T+1]),u(S[P+1][T]),u(S[P][T])):(u(S[P][T+1]),u(S[P+1][T+1]),u(S[P+1][T]))}}function l(v){const x=new D;for(let y=0;y<r.length;y+=3)x.x=r[y+0],x.y=r[y+1],x.z=r[y+2],x.normalize().multiplyScalar(v),r[y+0]=x.x,r[y+1]=x.y,r[y+2]=x.z}function d(){const v=new D;for(let x=0;x<r.length;x+=3){v.x=r[x+0],v.y=r[x+1],v.z=r[x+2];const y=m(v)/2/Math.PI+.5,A=p(v)/Math.PI+.5;a.push(y,1-A)}g(),f()}function f(){for(let v=0;v<a.length;v+=6){const x=a[v+0],y=a[v+2],A=a[v+4],E=Math.max(x,y,A),S=Math.min(x,y,A);E>.9&&S<.1&&(x<.2&&(a[v+0]+=1),y<.2&&(a[v+2]+=1),A<.2&&(a[v+4]+=1))}}function u(v){r.push(v.x,v.y,v.z)}function h(v,x){const y=v*3;x.x=t[y+0],x.y=t[y+1],x.z=t[y+2]}function g(){const v=new D,x=new D,y=new D,A=new D,E=new Mt,S=new Mt,P=new Mt;for(let M=0,T=0;M<r.length;M+=9,T+=6){v.set(r[M+0],r[M+1],r[M+2]),x.set(r[M+3],r[M+4],r[M+5]),y.set(r[M+6],r[M+7],r[M+8]),E.set(a[T+0],a[T+1]),S.set(a[T+2],a[T+3]),P.set(a[T+4],a[T+5]),A.copy(v).add(x).add(y).divideScalar(3);const N=m(A);_(E,T+0,v,N),_(S,T+2,x,N),_(P,T+4,y,N)}}function _(v,x,y,A){A<0&&v.x===1&&(a[x]=v.x-1),y.x===0&&y.z===0&&(a[x]=A/2/Math.PI+.5)}function m(v){return Math.atan2(v.z,-v.x)}function p(v){return Math.atan2(-v.y,Math.sqrt(v.x*v.x+v.z*v.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Sa(t.vertices,t.indices,t.radius,t.details)}}class Ea extends Sa{constructor(t=1,e=0){const i=(1+Math.sqrt(5))/2,s=1/i,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-i,0,-s,i,0,s,-i,0,s,i,-s,-i,0,-s,i,0,s,-i,0,s,i,0,-i,0,-s,i,0,-s,-i,0,s,i,0,s],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new Ea(t.radius,t.detail)}}class wa extends Sa{constructor(t=1,e=0){const i=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(i,s,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new wa(t.radius,t.detail)}}class Qn extends Fe{constructor(t=.5,e=1,i=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:a},i=Math.max(3,i),s=Math.max(1,s);const o=[],c=[],l=[],d=[];let f=t;const u=(e-t)/s,h=new D,g=new Mt;for(let _=0;_<=s;_++){for(let m=0;m<=i;m++){const p=r+m/i*a;h.x=f*Math.cos(p),h.y=f*Math.sin(p),c.push(h.x,h.y,h.z),l.push(0,0,1),g.x=(h.x/e+1)/2,g.y=(h.y/e+1)/2,d.push(g.x,g.y)}f+=u}for(let _=0;_<s;_++){const m=_*(i+1);for(let p=0;p<i;p++){const v=p+m,x=v,y=v+i+1,A=v+i+2,E=v+1;o.push(x,y,E),o.push(y,A,E)}}this.setIndex(o),this.setAttribute("position",new re(c,3)),this.setAttribute("normal",new re(l,3)),this.setAttribute("uv",new re(d,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Qn(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class cr extends Fe{constructor(t=1,e=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));const c=Math.min(a+o,Math.PI);let l=0;const d=[],f=new D,u=new D,h=[],g=[],_=[],m=[];for(let p=0;p<=i;p++){const v=[],x=p/i;let y=0;p===0&&a===0?y=.5/e:p===i&&c===Math.PI&&(y=-.5/e);for(let A=0;A<=e;A++){const E=A/e;f.x=-t*Math.cos(s+E*r)*Math.sin(a+x*o),f.y=t*Math.cos(a+x*o),f.z=t*Math.sin(s+E*r)*Math.sin(a+x*o),g.push(f.x,f.y,f.z),u.copy(f).normalize(),_.push(u.x,u.y,u.z),m.push(E+y,1-x),v.push(l++)}d.push(v)}for(let p=0;p<i;p++)for(let v=0;v<e;v++){const x=d[p][v+1],y=d[p][v],A=d[p+1][v],E=d[p+1][v+1];(p!==0||a>0)&&h.push(x,y,E),(p!==i-1||c<Math.PI)&&h.push(y,A,E)}this.setIndex(h),this.setAttribute("position",new re(g,3)),this.setAttribute("normal",new re(_,3)),this.setAttribute("uv",new re(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new cr(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Si extends Fe{constructor(t=1,e=.4,i=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:s,arc:r},i=Math.floor(i),s=Math.floor(s);const a=[],o=[],c=[],l=[],d=new D,f=new D,u=new D;for(let h=0;h<=i;h++)for(let g=0;g<=s;g++){const _=g/s*r,m=h/i*Math.PI*2;f.x=(t+e*Math.cos(m))*Math.cos(_),f.y=(t+e*Math.cos(m))*Math.sin(_),f.z=e*Math.sin(m),o.push(f.x,f.y,f.z),d.x=t*Math.cos(_),d.y=t*Math.sin(_),u.subVectors(f,d).normalize(),c.push(u.x,u.y,u.z),l.push(g/s),l.push(h/i)}for(let h=1;h<=i;h++)for(let g=1;g<=s;g++){const _=(s+1)*h+g-1,m=(s+1)*(h-1)+g-1,p=(s+1)*(h-1)+g,v=(s+1)*h+g;a.push(_,m,v),a.push(m,p,v)}this.setIndex(a),this.setAttribute("position",new re(o,3)),this.setAttribute("normal",new re(c,3)),this.setAttribute("uv",new re(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Si(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class Zn extends Is{constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new wt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new wt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=qh,this.normalScale=new Mt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class _u extends Ue{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new wt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),e}}class dv extends _u{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ue.DEFAULT_UP),this.updateMatrix(),this.groundColor=new wt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const _o=new Te,bd=new D,Ad=new D;class hv{constructor(t){this.camera=t,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Mt(512,512),this.map=null,this.mapPass=null,this.matrix=new Te,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Sc,this._frameExtents=new Mt(1,1),this._viewportCount=1,this._viewports=[new De(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,i=this.matrix;bd.setFromMatrixPosition(t.matrixWorld),e.position.copy(bd),Ad.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Ad),e.updateMatrixWorld(),_o.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(_o),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(_o)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class uv extends hv{constructor(){super(new ou(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class fv extends _u{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ue.DEFAULT_UP),this.updateMatrix(),this.target=new Ue,this.shadow=new uv}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class pv{constructor(t=!0){this.autoStart=t,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=Rd(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let t=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const e=Rd();t=(e-this.oldTime)/1e3,this.oldTime=e,this.elapsedTime+=t}return t}}function Rd(){return(typeof performance>"u"?Date:performance).now()}class mv{constructor(t,e,i=0,s=1/0){this.ray=new Qh(t,e),this.near=i,this.far=s,this.camera=null,this.layers=new Mc,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}intersectObject(t,e=!0,i=[]){return Vo(t,this,i,e),i.sort(Cd),i}intersectObjects(t,e=!0,i=[]){for(let s=0,r=t.length;s<r;s++)Vo(t[s],this,i,e);return i.sort(Cd),i}}function Cd(n,t){return n.distance-t.distance}function Vo(n,t,e,i){if(n.layers.test(t.layers)&&n.raycast(t,e),i===!0){const s=n.children;for(let r=0,a=s.length;r<a;r++)Vo(s[r],t,e,!0)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:gc}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=gc);const Wo=[14172970,1285519],gv=10197912,Ln=n=>n===0||n===1?Wo[n]:gv,U={bone:15392708,boneDark:13154705,cloth:3880003,clothDark:2762032,flesh:8885626,plague:9411672,leather:5980976,brass:13212222,copper:11888700,steel:9081755,iron:4868944,wood:8016434,skin:14726286,navy:4871779,stone:10327948,green:9240394,cyan:7333887,amber:16753978,red:16730682},Or=new Map,Xi=(n,t)=>(Or.has(n)||Or.set(n,t()),Or.get(n)),ct=(n,t,e)=>Xi(`b${n},${t},${e}`,()=>new _e(n,t,e)),bt=(n,t,e,i=8,s=!1)=>Xi(`c${n},${t},${e},${i},${s}`,()=>new an(n,t,e,i,1,s)),kt=(n,t=8,e=6)=>Xi(`s${n},${t},${e}`,()=>new cr(n,t,e)),we=(n,t,e=8)=>Xi(`k${n},${t},${e}`,()=>new vs(n,t,e)),fe=(n,t,e=6,i=16)=>Xi(`t${n},${t},${e},${i}`,()=>new Si(n,t,e,i)),Gs=n=>Xi(`h${n}`,()=>new cr(n,10,5,0,Math.PI*2,Math.PI/2,Math.PI/2)),_v=new D(0,1,0);class xv{constructor(t){this.g=new se,this.mats=new Map,this.team=Ln(t),this.spin=[]}m(t,e={}){const i=`${t}|${e.e??""}|${e.m??""}|${e.t??""}|${e.r??""}`;return this.mats.has(i)||this.mats.set(i,new Zn({color:t,roughness:e.r??.78,metalness:e.m??0,flatShading:!0,emissive:e.e!=null?e.e:0,emissiveIntensity:e.ei??(e.e!=null?1:0),transparent:e.t!=null,opacity:e.t??1,depthWrite:e.t==null})),this.mats.get(i)}add(t,e,i=[0,0,0],s=null,r=null,a=this.g){const o=new Ot(t,typeof e=="number"?this.m(e):e);return o.position.set(i[0],i[1],i[2]),s&&o.rotation.set(s[0],s[1],s[2]),r&&(typeof r=="number"?o.scale.setScalar(r):o.scale.set(r[0],r[1],r[2])),o.castShadow=!0,o.receiveShadow=!0,a.add(o),o}limb(t,e,i,s,r=this.g,a=i){const o=new D(...t),c=new D(...e),l=o.distanceTo(c),d=this.add(bt(a,i,1,6),s,[0,0,0],null,null,r);return d.scale.set(1,l,1),d.position.copy(o).add(c).multiplyScalar(.5),d.quaternion.setFromUnitVectors(_v,c.clone().sub(o).normalize()),d}joint(t,e,i,s,r,a){this.limb(t,e,s,r,a),this.limb(e,i,s*.9,r,a),this.add(kt(s*1.15,6,4),r,e,null,null,a)}group(t=[0,0,0],e=this.g){const i=new se;return i.position.set(...t),e.add(i),i}eyes(t,e,i,s,r=.045,a){const o=this.m(s,{e:s,ei:1.6});this.add(kt(r,6,4),o,[-i,t,e],null,null,a),this.add(kt(r,6,4),o,[i,t,e],null,null,a)}stand(t){this.add(bt(.05,.05,t,6),this.m(15398655,{t:.35,r:.1}),[0,.2+t/2,0])}}function vv(n){n.add(bt(1,1.04,.16,28),3881528,[0,.08,0]),n.add(bt(.93,.95,.03,28),9406587,[0,.175,0]);const t=n.m(n.team,{e:n.team,ei:.35,r:.5});n.add(fe(.98,.075,6,36),t,[0,.17,0],[-Math.PI/2,0,0]),n.add(bt(1.07,1.09,.07,28),t,[0,.035,0])}const b=.19,Dt=Math.PI,Pd={pawn(n){n.add(bt(.22,.5,1.2,10),7301732,[0,b+.6,0]),n.add(kt(.3,10,8),7301732,[0,b+1.45,0]),n.add(fe(.3,.06,6,12),n.team,[0,b+1.15,0],[-Dt/2,0,0])},necromancer(n){const t=U.cloth;n.add(bt(.26,.62,1.55,7),t,[0,b+.78,0]),n.add(bt(.44,.52,.24,7),n.team,[0,b+1.58,0]),n.add(we(.36,.78,7),U.clothDark,[0,b+2.08,-.05],[-.18,0,0]),n.add(kt(.2,8,6),U.bone,[0,b+1.88,.1]),n.eyes(b+1.92,.27,.07,U.green),n.limb([.36,b+1.55,0],[.55,b+1.25,.25],.09,t),n.limb([-.36,b+1.55,0],[-.4,b+1.15,.3],.09,t),n.add(kt(.08,6,4),U.bone,[-.4,b+1.1,.33]),n.limb([.6,b,.28],[.6,b+2.75,.28],.045,U.wood),n.add(kt(.15,8,6),U.bone,[.6,b+2.8,.28]),n.add(we(.05,.3,5),U.bone,[.5,b+2.95,.28],[0,0,.7]),n.add(we(.05,.3,5),U.bone,[.7,b+2.95,.28],[0,0,-.7]),n.add(kt(.11,8,6),n.m(U.green,{e:U.green,ei:1.4,t:.85}),[.6,b+3.12,.28]);for(let e=0;e<5;e++)n.add(we(.12,.28,4),t,[Math.cos(e*1.3)*.55,b+.08,Math.sin(e*1.3)*.55],[Dt,e,0])},skeleton(n){const t=U.bone;n.limb([.13,b+.95,0],[.15,b+.05,.05],.055,t),n.limb([-.13,b+.95,0],[-.17,b+.05,-.05],.055,t),n.add(ct(.36,.14,.2),t,[0,b+.97,0]),n.limb([0,b+.97,-.02],[0,b+1.6,0],.05,U.boneDark),n.add(bt(.24,.16,.42,6,!0),n.m(t,{r:.7}),[0,b+1.38,0]),n.add(kt(.2,8,6),t,[0,b+1.82,.03]),n.add(ct(.2,.08,.16),t,[0,b+1.67,.08]),n.eyes(b+1.85,.2,.07,1710618,.05),n.add(ct(.6,.08,.14),t,[0,b+1.6,0]),n.joint([.3,b+1.58,0],[.38,b+1.25,.1],[.35,b+1.3,.42],.045,t),n.add(ct(.07,.95,.03),n.m(U.steel,{m:.5,r:.4}),[.35,b+1.78,.45],[.25,0,0]),n.add(ct(.26,.05,.06),U.iron,[.35,b+1.32,.42]),n.joint([-.3,b+1.58,0],[-.4,b+1.25,.05],[-.36,b+1.15,.3],.045,t),n.add(bt(.34,.34,.06,8),U.iron,[-.38,b+1.2,.36],[Dt/2,0,0]),n.add(bt(.2,.2,.07,8),n.team,[-.38,b+1.2,.37],[Dt/2,0,0])},ghoul(n){const t=U.flesh;for(const e of[1,-1]){n.joint([e*.2,b+.75,-.15],[e*.25,b+.42,.18],[e*.22,b+.03,-.05],.08,t),n.joint([e*.36,b+1.25,.25],[e*.55,b+.85,.5],[e*.45,b+.12,.78],.07,t);for(const i of[-1,0,1])n.add(we(.03,.18,4),U.boneDark,[e*.45+i*.06,b+.05,.88],[Dt/2,0,0])}n.add(kt(.45,9,7),t,[0,b+1.05,.12],[.6,0,0],[1,.8,1.25]);for(let e=0;e<4;e++)n.add(we(.06,.16,4),U.boneDark,[0,b+1.32+e*.05,-.25+e*.16],[-.6,0,0]);n.add(kt(.22,8,6),t,[0,b+1.2,.62],null,[1,.9,1.1]),n.add(ct(.26,.08,.24),U.boneDark,[0,b+1.05,.68],[.3,0,0]),n.eyes(b+1.27,.82,.08,16769126,.04),n.add(ct(.5,.3,.06),n.team,[0,b+.68,.33],[.2,0,0])},bonehound(n){const t=U.bone;n.add(bt(.27,.22,.95,7,!0),n.m(t),[0,b+.85,-.05],[Dt/2,0,0]),n.limb([0,b+1.05,-.6],[0,b+1.08,.45],.06,U.boneDark);for(const e of[1,-1])n.joint([e*.2,b+.75,.35],[e*.25,b+.38,.45],[e*.24,b+.02,.4],.06,t),n.joint([e*.2,b+.75,-.45],[e*.26,b+.4,-.7],[e*.24,b+.02,-.5],.06,t);n.add(ct(.34,.3,.5),t,[0,b+1.15,.78],[.2,0,0]),n.add(ct(.28,.1,.42),U.boneDark,[0,b+.92,.85],[.45,0,0]),n.add(we(.06,.25,4),t,[.13,b+1.4,.65],[-.4,0,0]),n.add(we(.06,.25,4),t,[-.13,b+1.4,.65],[-.4,0,0]),n.eyes(b+1.2,1.03,.09,U.red,.045),n.limb([0,b+1,-.6],[0,b+1.45,-.95],.04,t),n.add(fe(.22,.05,5,10),n.team,[0,b+1.05,.5],[.6,0,0])},wraith(n){const t=n.group([0,.55,0]);n.stand(.5);const e=n.m(9419202,{t:.88,e:2789280,ei:.3,r:.4});n.add(bt(.28,.66,1.5,7,!0),e,[0,b+.9,0],null,null,t);for(let i=0;i<7;i++){const s=i/7*Dt*2;n.add(we(.14,.5+i%3*.12,4),e,[Math.cos(s)*.55,b+0,Math.sin(s)*.55],[Dt,0,0],null,t)}n.add(we(.36,.75,7),e,[0,b+1.95,-.05],[-.25,0,0],null,t),n.add(kt(.22,8,6),1581096,[0,b+1.78,.1],null,null,t),n.eyes(b+1.82,.29,.08,U.cyan,.05,t);for(const i of[1,-1]){n.joint([i*.3,b+1.5,0],[i*.5,b+1.35,.35],[i*.38,b+1.25,.75],.06,e,t);for(const s of[-1,0,1])n.add(we(.025,.22,4),U.boneDark,[i*.38+s*.05,b+1.25,.88],[Dt/2,0,0],null,t)}n.add(fe(.3,.05,5,12),n.team,[0,b+1.5,0],[-Dt/2,0,0],null,t),n.g.userData.bob=t},plague_bearer(n){for(const t of[1,-1])n.limb([t*.22,b+.6,0],[t*.25,b+.02,.05],.1,U.leather);n.add(kt(.6,10,8),U.plague,[0,b+1,0],null,[1,.85,.95]),n.add(bt(.5,.66,.5,8,!0),n.m(U.cloth),[0,b+.65,0]),n.add(ct(.5,.55,.1),n.team,[0,b+.9,.52],[.1,0,0]),n.add(kt(.23,8,6),U.leather,[0,b+1.65,.05]),n.add(we(.1,.45,6),U.leather,[0,b+1.58,.4],[Dt/2+.3,0,0]),n.eyes(b+1.72,.24,.09,14221178,.055),n.add(bt(.42,.42,.04,10),U.clothDark,[0,b+1.83,0]),n.add(bt(.18,.22,.3,8),U.clothDark,[0,b+1.98,0]),n.joint([.5,b+1.25,0],[.7,b+1.05,.2],[.72,b+1.15,.45],.08,U.plague),n.limb([.72,b+1.15,.45],[.72,b+.6,.5],.015,U.iron),n.add(kt(.16,8,6),n.m(U.brass,{m:.4}),[.72,b+.5,.5]),n.add(kt(.22,8,6),n.m(12124010,{t:.35,e:8191786,ei:.6}),[.72,b+.6,.5]),n.joint([-.5,b+1.25,0],[-.65,b+.9,.15],[-.5,b+.85,.45],.08,U.plague)},bone_colossus(n){const t=U.bone,e=U.boneDark;for(const i of[1,-1])n.joint([i*.32,b+1,0],[i*.42,b+.55,.15],[i*.45,b+.05,0],.12,t);n.add(ct(.8,.25,.45),e,[0,b+1.05,0]),n.limb([0,b+1.05,-.05],[0,b+2.2,-.05],.09,e),n.add(bt(.55,.32,.95,7,!0),n.m(t),[0,b+1.7,0]),n.add(kt(.2,8,6),n.m(U.green,{e:U.green,ei:1.2}),[0,b+1.7,0]),n.add(ct(1.4,.18,.4),t,[0,b+2.2,0]);for(const i of[1,-1])n.add(kt(.26,8,6),t,[i*.75,b+2.3,0]),n.add(we(.07,.35,5),e,[i*.75,b+2.6,-.05],[0,0,-i*.4]),n.joint([i*.75,b+2.15,.05],[i*.95,b+1.5,.25],[i*.88,b+.85,.5],.12,t),n.add(kt(.22,7,5),e,[i*.88,b+.75,.52]);n.add(kt(.22,8,6),t,[0,b+2.48,.2]),n.eyes(b+2.5,.39,.08,U.green,.05),n.add(we(.06,.3,4),e,[.15,b+2.72,.15],[0,0,-.5]),n.add(we(.06,.3,4),e,[-.15,b+2.72,.15],[0,0,.5]),n.add(ct(.9,.5,.06),n.team,[0,b+.85,.26])},grave_totem(n){n.add(ct(1.1,.35,1.1),U.stone,[0,b+.17,0],[0,.3,0]),n.add(ct(.75,.25,.75),8880501,[0,b+.45,0],[0,.7,0]),n.limb([0,b+.5,0],[0,b+2.9,0],.08,U.wood);for(let t=0;t<3;t++)n.add(kt(.22,8,6),U.bone,[Math.sin(t*2)*.05,b+1.05+t*.45,.06]),n.eyes(b+1.08+t*.45,.25,.07,U.green,.04);n.add(ct(1.4,.1,.1),U.wood,[0,b+2.55,0],[0,0,.08]);for(const t of[1,-1])n.limb([t*.6,b+2.55,0],[t*.6,b+2.1,0],.012,U.iron),n.add(kt(.12,7,5),U.bone,[t*.6,b+2,0]);n.add(fe(.3,.04,5,16),n.m(U.green,{e:U.green,ei:1.4}),[0,b+3.05,0]),n.add(ct(.5,.7,.04),n.team,[0,b+2.15,.07])},plague_cauldron(n){for(let t=0;t<3;t++){const e=t*2.09;n.limb([Math.cos(e)*.5,b+.55,Math.sin(e)*.5],[Math.cos(e)*.72,b,Math.sin(e)*.72],.05,U.iron)}n.add(ct(.8,.12,.14),U.wood,[0,b+.08,0],[0,.5,0]),n.add(ct(.8,.12,.14),U.wood,[0,b+.08,0],[0,-.6,0]),n.add(kt(.2,6,4),n.m(U.amber,{e:U.amber,ei:1.2}),[0,b+.18,0]),n.add(Gs(.75),n.m(U.iron,{m:.4,r:.5}),[0,b+1.05,0],[0,0,0],[1,.85,1]),n.add(fe(.72,.07,6,20),U.iron,[0,b+1.05,0],[-Dt/2,0,0]),n.add(bt(.68,.68,.03,20),n.m(10288970,{e:7134240,ei:1}),[0,b+1,0]);for(let t=0;t<5;t++)n.add(kt(.07+t%2*.05,6,4),n.m(12910474,{e:8191786,ei:.8}),[Math.cos(t*1.7)*.35,b+1.06,Math.sin(t*1.7)*.35]);n.limb([.3,b+.95,.1],[.55,b+1.85,-.2],.035,U.wood),n.add(ct(.5,.3,.05),n.team,[0,b+.72,.72],[-.3,0,0])},artificer(n){for(const e of[1,-1])n.limb([e*.15,b+.9,0],[e*.18,b+.08,.02],.08,U.navy),n.add(ct(.18,.14,.3),U.leather,[e*.18,b+.07,.06]);n.add(bt(.3,.48,1.1,8),U.leather,[0,b+1.1,0]),n.add(fe(.26,.08,6,12),n.team,[0,b+1.62,0],[-Dt/2,0,0]),n.add(kt(.21,8,6),U.skin,[0,b+1.85,.03]),n.add(ct(.36,.08,.06),U.iron,[0,b+1.93,.18]);for(const e of[1,-1])n.add(bt(.07,.07,.07,8),n.m(10479871,{e:4897023,ei:.6}),[e*.09,b+1.93,.22],[Dt/2,0,0]);n.add(bt(.32,.32,.03,10),U.clothDark,[0,b+2.03,0]),n.add(bt(.19,.2,.38,10),U.clothDark,[0,b+2.22,0]),n.add(bt(.2,.2,.06,10),n.m(U.brass,{m:.6,r:.35}),[0,b+2.1,0]);const t=n.m(U.brass,{m:.6,r:.35});n.add(bt(.26,.26,.8,10),t,[0,b+1.3,-.45]),n.add(bt(.07,.09,.7,6),U.iron,[.15,b+1.95,-.5]),n.add(bt(.09,.07,.08,6),U.iron,[.15,b+2.32,-.5]),n.limb([-.25,b+1,-.4],[-.45,b+1.2,-.1],.04,n.m(U.copper,{m:.5})),n.joint([.35,b+1.5,0],[.5,b+1.2,.2],[.55,b+1.35,.45],.07,U.leather),n.limb([.55,b+.6,.5],[.55,b+2.1,.5],.04,U.steel),n.add(ct(.32,.2,.1),n.m(U.steel,{m:.6}),[.55,b+2.15,.5]),n.joint([-.35,b+1.5,0],[-.45,b+1.15,.1],[-.4,b+1,.3],.07,U.leather)},rifleman(n){for(const t of[1,-1])n.limb([t*.13,b+.85,0],[t*.17,b+.05,t*.08],.075,U.navy);n.add(bt(.24,.3,.75,8),U.navy,[0,b+1.2,0]),n.add(ct(.12,.8,.52),n.team,[0,b+1.25,0],[.7,0,.55]),n.add(ct(.36,.4,.2),U.leather,[0,b+1.25,-.3]),n.add(kt(.18,8,6),U.skin,[0,b+1.72,.02]),n.add(Gs(.26),n.m(U.brass,{m:.6,r:.35}),[0,b+1.74,0],[Dt,0,0],[1,.55,1]),n.add(bt(.33,.33,.03,10),n.m(U.brass,{m:.6,r:.35}),[0,b+1.76,0]),n.add(we(.03,.12,5),n.m(U.brass,{m:.6}),[0,b+1.96,0]),n.limb([.18,b+1.38,-.25],[.18,b+1.5,1.05],.035,U.iron),n.add(ct(.07,.14,.45),U.wood,[.18,b+1.35,-.1]),n.joint([.28,b+1.5,0],[.32,b+1.25,.12],[.2,b+1.38,.1],.06,U.navy),n.joint([-.28,b+1.5,0],[-.12,b+1.3,.35],[.15,b+1.43,.6],.06,U.navy)},automaton(n){const t=n.m(U.steel,{m:.5,r:.45}),e=n.m(U.brass,{m:.6,r:.35});for(const i of[1,-1])n.add(ct(.22,.75,.25),t,[i*.2,b+.45,0]),n.add(ct(.28,.12,.4),U.iron,[i*.2,b+.06,.06]),n.add(ct(.2,.55,.22),t,[i*.62,b+1.15,.08]),n.add(kt(.14,6,4),e,[i*.58,b+1.5,0]),n.add(ct(.24,.2,.24),U.iron,[i*.62,b+.78,.12]);n.add(bt(.5,.4,.85,8),e,[0,b+1.2,0]),n.add(fe(.46,.05,5,16),n.m(U.copper,{m:.5}),[0,b+1.05,0],[-Dt/2,0,0]),n.add(ct(.42,.3,.06),n.team,[0,b+1.3,.43]),n.add(ct(.38,.32,.34),t,[0,b+1.8,.02]),n.add(bt(.08,.08,.06,10),n.m(U.amber,{e:U.amber,ei:1.6}),[0,b+1.83,.2],[Dt/2,0,0]),n.add(bt(.08,.1,.55,6),U.iron,[0,b+1.85,-.35])},mortar(n){const t=n.m(U.brass,{m:.6,r:.35});n.add(bt(.75,.85,.16,8),U.iron,[0,b+.08,0]);for(const i of[1,-1])n.add(ct(.12,.6,.4),U.wood,[i*.4,b+.42,0]),n.add(fe(.3,.05,5,12),U.wood,[i*.55,b+.32,-.15],[0,Dt/2,0]);const e=n.group([0,b+.7,0]);e.rotation.x=.75,n.add(bt(.27,.32,1.25,12),t,[0,.35,0],null,null,e),n.add(fe(.28,.06,6,14),t,[0,.97,0],[Dt/2,0,0],null,e),n.add(bt(.2,.2,.05,10),1710618,[0,.98,0],null,null,e),n.add(fe(.32,.04,5,14),n.team,[0,.1,0],[Dt/2,0,0],null,e);for(let i=0;i<3;i++)n.add(kt(.12,6,5),U.iron,[-.55+i*.12,b+.12,-.55+i%2*.1]);n.limb([.6,b+.1,-.6],[.6,b+1.7,-.6],.025,U.wood),n.add(ct(.03,.3,.45),n.team,[.6,b+1.55,-.38])},steam_knight(n){const t=n.m(U.steel,{m:.5,r:.45}),e=n.m(U.brass,{m:.6,r:.35});for(const i of[1,-1])n.joint([i*.25,b+1,0],[i*.32,b+.55,.12],[i*.3,b+.12,0],.13,t),n.add(ct(.3,.18,.45),U.iron,[i*.3,b+.09,.07]);n.add(ct(.8,.75,.6),t,[0,b+1.45,0],null,[1,1,1]),n.add(ct(.84,.12,.64),e,[0,b+1.1,0]),n.add(ct(.4,.35,.05),n.team,[0,b+1.5,.31]);for(const i of[1,-1])n.add(Gs(.3),n.team,[i*.52,b+1.72,0],[Dt,0,0],[1,.8,1]),n.add(bt(.11,.13,.85,8),U.iron,[i*.22,b+2.05,-.38]),n.add(kt(.12,6,4),n.m(14540253,{t:.7}),[i*.22,b+2.55,-.38]);n.add(ct(.36,.38,.38),t,[0,b+2.05,.05]),n.add(ct(.28,.05,.05),n.m(U.amber,{e:U.amber,ei:1.5}),[0,b+2.08,.24]),n.add(we(.08,.2,4),e,[0,b+2.32,.05]),n.joint([.55,b+1.6,0],[.7,b+1.25,.2],[.65,b+1.3,.45],.1,t),n.limb([.65,b+.6,.5],[.65,b+2.3,.5],.045,U.wood),n.add(ct(.5,.3,.3),U.iron,[.65,b+2.3,.5]),n.joint([-.55,b+1.6,0],[-.68,b+1.2,.15],[-.6,b+.95,.35],.1,t)},gyrocopter(n){n.stand(.9);const t=n.group([0,.95,0]),e=n.m(U.brass,{m:.6,r:.35});n.add(kt(.42,10,8),e,[0,b+.45,.05],null,[1,.85,1.5],t),n.add(kt(.16,8,6),U.skin,[0,b+.85,.2],null,null,t),n.add(ct(.3,.06,.08),U.iron,[0,b+.88,.33],null,null,t),n.limb([0,b+.45,-.4],[0,b+.65,-1.1],.06,U.iron,t),n.add(ct(.04,.35,.25),n.team,[0,b+.75,-1.1],null,null,t);for(const s of[1,-1])n.limb([s*.3,b+0,.45],[s*.3,b+0,-.45],.03,U.iron,t);n.limb([0,b+.75,0],[0,b+1.1,0],.04,U.iron,t);const i=n.group([0,b+1.12,0],t);n.add(ct(2.1,.03,.14),U.wood,[0,0,0],null,null,i),n.add(ct(.14,.03,2.1),U.wood,[0,0,0],null,null,i),n.add(ct(.35,.18,.18),n.team,[0,b+.45,.5],null,null,t),n.spin.push({obj:i,speed:14}),n.g.userData.bob=t},tesla_coil(n){n.add(bt(.7,.85,.35,8),U.iron,[0,b+.17,0]),n.add(bt(.18,.28,2,8),n.m(U.steel,{m:.5}),[0,b+1.3,0]);const t=n.m(U.copper,{m:.6,r:.35});for(let e=0;e<6;e++)n.add(fe(.3-e*.02,.06,5,14),t,[0,b+.6+e*.25,0],[-Dt/2,0,0]);n.add(fe(.42,.11,8,18),n.m(U.steel,{m:.7,r:.25}),[0,b+2.35,0],[-Dt/2,0,0]),n.add(kt(.24,10,8),n.m(12186367,{e:U.cyan,ei:1.8}),[0,b+2.55,0]),n.add(ct(.5,.18,.05),n.team,[0,b+.25,.78]);for(const e of[1,-1])n.add(ct(.05,.18,.5),n.team,[e*.78,b+.25,0])},turret(n){n.add(bt(.72,.85,.5,6),U.iron,[0,b+.25,0]),n.add(bt(.5,.6,.18,12),n.m(U.brass,{m:.6,r:.35}),[0,b+.6,0]);const t=n.group([0,b+.95,0]);n.add(ct(.75,.5,.7),n.m(U.steel,{m:.5}),[0,0,0],null,null,t),n.add(ct(.77,.15,.4),n.team,[0,.12,-.1],null,null,t);for(const e of[1,-1])n.limb([e*.15,0,.3],[e*.15,.04,1.15],.07,U.iron,t),n.add(bt(.1,.1,.12,8),U.iron,[e*.15,.04,1.12],[Dt/2,0,0],null,t);n.add(ct(.2,.2,.2),n.m(U.amber,{e:U.amber,ei:1.2}),[0,.3,.15],null,null,t)},shield_pylon(n){for(let e=0;e<3;e++){const i=e*2.09+.5;n.limb([Math.cos(i)*.75,b,Math.sin(i)*.75],[0,b+1.2,0],.06,n.m(U.brass,{m:.6}))}n.limb([0,b,0],[0,b+2,0],.08,U.steel),n.add(Xi("oct",()=>new wa(.32)),n.m(11466734,{e:2808004,ei:1.3,t:.9}),[0,b+2.45,0],null,[1,1.5,1]);const t=n.group([0,b+2.45,0]);n.add(fe(.6,.04,5,20),n.team,[0,0,0],[-Dt/2+.3,0,0],null,t),n.add(fe(.75,.03,5,20),n.m(U.brass,{m:.6}),[0,0,0],[-Dt/2-.3,0,0],null,t),n.spin.push({obj:t,speed:1.5}),n.add(Gs(.95),n.m(10482687,{t:.12,e:2808004,ei:.4}),[0,b,0],[Dt,0,0]).castShadow=!1},drone(n){n.stand(.7);const t=n.group([0,.75,0]),e=n.m(U.brass,{m:.6,r:.35});n.add(kt(.38,10,8),e,[0,b+.4,0],null,null,t),n.add(fe(.38,.05,5,16),n.team,[0,b+.4,0],[-Dt/2,0,0],null,t),n.add(bt(.12,.12,.08,10),n.m(U.red,{e:U.red,ei:1.5}),[0,b+.45,.36],[Dt/2,0,0],null,t);for(const i of[1,-1]){n.limb([i*.3,b+.5,0],[i*.75,b+.6,0],.03,U.iron,t);const s=n.group([i*.75,b+.65,0],t);n.add(ct(.7,.02,.08),U.iron,[0,0,0],null,null,s),n.spin.push({obj:s,speed:22*i})}n.g.userData.bob=t},signal_drone(n){n.stand(.9);const t=n.group([0,.95,0]),e=n.m(U.brass,{m:.6,r:.35}),i=n.m(U.steel,{m:.5,r:.4});n.add(ct(.62,.28,.72),e,[0,b+.35,0],null,null,t),n.add(ct(.66,.08,.5),n.team,[0,b+.52,-.05],null,null,t),n.add(bt(.1,.1,.1,8),n.m(U.red,{e:U.red,ei:1.6}),[0,b+.33,.38],[Dt/2,0,0],null,t),n.limb([0,b+.5,-.15],[0,b+.95,-.25],.03,U.iron,t),n.add(Gs(.3),i,[0,b+1,-.28],[-Dt/2-.5,0,0],[1,.45,1],t),n.add(kt(.06,6,4),n.m(U.cyan,{e:U.cyan,ei:1.8}),[0,b+1.12,-.12],null,null,t);for(const s of[1,-1])for(const r of[1,-1]){n.limb([s*.3,b+.4,r*.3],[s*.62,b+.48,r*.55],.025,U.iron,t);const a=n.group([s*.62,b+.52,r*.55],t);n.add(ct(.5,.02,.07),U.iron,[0,0,0],null,null,a),n.spin.push({obj:a,speed:24*s*r})}n.g.userData.bob=t},conduit_acolyte(n){n.add(bt(.22,.55,1.45,8),5917294,[0,b+.73,0]),n.add(bt(.5,.56,.08,8),14141864,[0,b+.06,0]),n.add(fe(.24,.06,6,12),n.team,[0,b+1.2,0],[-Dt/2,0,0]),n.add(we(.3,.6,8),4602455,[0,b+1.78,-.04],[-.15,0,0]),n.add(kt(.16,8,6),2761779,[0,b+1.62,.08]),n.eyes(b+1.64,.22,.06,U.cyan,.04),n.joint([.3,b+1.38,0],[.48,b+1.12,.2],[.45,b+1.3,.42],.07,5917294),n.joint([-.3,b+1.38,0],[-.42,b+1.05,.12],[-.3,b+.95,.3],.07,5917294),n.limb([.45,b,.45],[.45,b+2.3,.45],.035,U.wood),n.add(fe(.13,.03,5,12),n.m(U.brass,{m:.6}),[.45,b+2.38,.45],[-Dt/2,0,0]);const i=n.group([.45,b+2.62,.45]);n.add(kt(.15,10,8),n.m(14087935,{e:U.cyan,ei:1.8}),[0,0,0],null,null,i),n.add(fe(.26,.018,4,20),n.m(U.cyan,{e:U.cyan,ei:1.2}),[0,0,0],[-Dt/2+.4,0,0],null,i),n.spin.push({obj:i,speed:2.2});const s=n.group([0,b+.02,0]);for(let r=0;r<6;r++){const a=r/6*Dt*2;n.add(ct(.16,.02,.06),n.m(U.cyan,{e:U.cyan,ei:1}),[Math.cos(a)*.82,0,Math.sin(a)*.82],[0,-a,0],null,s)}n.spin.push({obj:s,speed:-.6})},bone_wall(n){n.add(ct(2.12,.22,.95),7300956,[0,.11,0]),n.add(ct(2.12,.1,.18),n.m(n.team,{e:n.team,ei:.35}),[0,.2,.47]),n.add(ct(2.12,.1,.18),n.m(n.team,{e:n.team,ei:.35}),[0,.2,-.47]);const t=[2.1,2.5,2.25,2.6,2.15];for(let e=0;e<5;e++){const i=-.84+e*.42,s=t[e];n.limb([i,.2,0],[i+(e%2?.04:-.04),s,0],.1,e%2?U.bone:U.boneDark),n.add(we(.1,.3,5),U.bone,[i,s+.12,0])}for(const e of[.85,1.6])n.add(ct(2.1,.14,.16),U.boneDark,[0,e,.12],[0,0,(e-1.2)*.04]);for(const e of[-.42,.42])n.add(kt(.2,8,6),U.bone,[e,1.25,.22]),n.eyes(1.28,.38,.07,U.green,.04);n.add(ct(.5,.5,.04),n.team,[0,.62,.22])},brass_barricade(n){const t=n.m(U.steel,{m:.55,r:.45}),e=n.m(U.brass,{m:.6,r:.35});n.add(ct(2.12,.2,1),U.iron,[0,.1,0]),n.add(ct(2.12,1.95,.22),t,[0,1.15,.12]),n.add(ct(2.12,.14,.3),e,[0,2.15,.12]),n.add(ct(2.12,.32,.05),n.m(n.team,{e:n.team,ei:.3}),[0,1.55,.25]);for(const i of[-.7,0,.7]){n.add(ct(.06,1.95,.06),e,[i,1.15,.25]),n.limb([i,.2,-.45],[i,1.7,.02],.05,U.iron);for(const s of[.55,1,1.95])n.add(kt(.045,5,4),e,[i+.12,s,.25])}n.add(ct(.3,.08,.05),n.m(U.amber,{e:U.amber,ei:1.4}),[.35,1.9,.26])},relic_obelisk(n){const t=n.m(9407106,{r:.9});n.add(bt(.22,.36,2.4,4),t,[0,b+.5+1.2,0],[0,Dt/4,0]),n.add(we(.27,.42,4),n.m(n.team,{e:n.team,ei:.9}),[0,b+3.1,0],[0,Dt/4,0]);const e=n.m(12580095,{e:U.cyan,ei:1.6});for(let i=0;i<4;i++){const s=i/4*Dt*2;for(let r=0;r<3;r++)n.add(ct(.09,.16,.02),e,[Math.sin(s)*.3,b+1.1+r*.5,Math.cos(s)*.3],[0,s,0])}},relic_censer(n){const t=n.m(U.iron,{m:.5,r:.5});for(let i=0;i<3;i++){const s=i/3*Dt*2;n.limb([Math.cos(s)*.6,b+.5,Math.sin(s)*.6],[0,b+2.7,0],.045,t)}const e=n.group([0,b+2.7,0]);n.limb([0,0,0],[0,-.9,0],.015,t,e),n.add(kt(.36,8,6),n.m(U.brass,{m:.6,r:.35}),[0,-1.15,0],null,[1,.8,1],e),n.add(fe(.33,.04,5,14),n.team,[0,-1.15,0],[-Dt/2,0,0],null,e),n.add(kt(.2,8,6),n.m(14221210,{e:8191786,ei:1.5}),[0,-.92,0],null,null,e);for(let i=0;i<4;i++)n.add(kt(.13+i*.04,6,4),n.m(13621440,{t:.4}),[Math.sin(i*1.9)*.12,-.6+i*.32,Math.cos(i*1.9)*.12],null,null,e);n.spin.push({obj:e,speed:.8})},relic_dynamo(n){const t=n.m(U.brass,{m:.6,r:.35}),e=n.m(U.copper,{m:.6,r:.35});n.add(bt(.42,.5,1.2,10),t,[0,b+1.1,0]),n.add(bt(.2,.2,.9,8),n.m(13170431,{e:U.cyan,ei:1.7,t:.9}),[0,b+2.1,0]);const i=n.group([0,b+2.1,0]);n.add(fe(.62,.07,6,22),e,[0,0,0],[-Dt/2,0,0],null,i);for(let s=0;s<4;s++)n.add(ct(1.24,.05,.06),e,[0,0,0],[0,s/4*Dt,0],null,i);n.spin.push({obj:i,speed:3}),n.add(bt(.46,.46,.14,10),n.team,[0,b+1.5,0]),n.add(kt(.12,8,6),n.m(U.amber,{e:U.amber,ei:1.6}),[0,b+2.65,0])},relic_lens(n){const t=n.m(U.brass,{m:.6,r:.35});n.limb([0,b+.4,0],[0,b+1.5,0],.08,U.iron);const e=n.group([0,b+2.2,0]);n.add(fe(.68,.08,6,24),t,[0,0,0],null,null,e),n.add(bt(.64,.64,.05,24),n.m(14218495,{t:.45,e:7329023,ei:.5,r:.1}),[0,0,0],[Dt/2,0,0],null,e),n.add(fe(.78,.035,5,24),n.team,[0,0,0],null,null,e),n.limb([0,-.75,0],[0,-.68,0],.1,t,e),n.spin.push({obj:e,speed:.7})}},$o=new Set(["bone_wall","brass_barricade"]),yv=new Set(["relic_obelisk","relic_censer","relic_dynamo","relic_lens"]),Ld=n=>$o.has(n);function Mv(n){const t=n.m(12170151,{r:.95});n.add(bt(1,1.08,.28,6),t,[0,.14,0]),n.add(bt(.78,.86,.22,6),10722705,[0,.38,0],[0,Dt/6,0]),n.add(fe(.95,.06,4,6),n.m(n.team,{e:n.team,ei:.5}),[0,.29,0],[-Dt/2,0,Dt/6])}function Sv(n){n.limb([-.75,b,-.6],[-.75,b+3.6,-.6],.035,U.wood),n.add(ct(.03,.7,.9),n.m(n.team,{e:n.team,ei:.25}),[-.75,b+3.15,-.15]),n.add(kt(.08,6,4),n.m(U.brass,{m:.6}),[-.75,b+3.65,-.6])}function Id(n,t,e=.6,i={}){const s=Pd[n]?n:"pawn",r=new xv(t),a=r.g;yv.has(s)?Mv(r):$o.has(s)||vv(r);const o=r.group();r.g=o,Pd[s](r),i.commander&&Sv(r);const c=i.figure??1,l=1+(c-1)*.5;o.scale.set(l,c,l),r.g=a,a.scale.setScalar(e),a.updateMatrixWorld(!0);const d=new $i().setFromObject(a);return a.userData={key:s,spin:r.spin,bob:o.userData.bob,height:d.max.y,wall:$o.has(s)},a}function Dd(n){n.traverse(t=>{var e;t.isMesh&&((e=t.material)!=null&&e.dispose)&&t.material.dispose()})}const Bt={minX:-24,maxX:24,minZ:-16,maxZ:16},Xo=16777215,xo=[40,110];function Ev(n){const t=new pu({canvas:n,antialias:!0});return t.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),t.outputColorSpace=Me,t.toneMapping=Oh,t.toneMappingExposure=1,t.shadowMap.enabled=!0,t.shadowMap.type=Nh,t.setClearColor(Xo,1),t}function wv(){const n=Bt.maxX-Bt.minX,t=Bt.maxZ-Bt.minZ,e=40,i=1,s=document.createElement("canvas");s.width=(n+i*2)*e,s.height=(t+i*2)*e;const r=s.getContext("2d"),a=g=>(g-Bt.minX+i)*e,o=g=>(g-Bt.minZ+i)*e;let c=7;const l=()=>(c=c*16807%2147483647)/2147483647,d=(g,_,m,p,v,x,y,A)=>{r.strokeStyle=x,r.lineCap="round";for(let E=0;E<3;E++){r.globalAlpha=y*(E===0?1:.4),r.lineWidth=v*(E===0?1:.6),r.setLineDash(A?A.map(P=>P*e):[]);const S=()=>(l()-.5)*v*.6;r.beginPath(),r.moveTo(a(g)+S(),o(_)+S()),r.lineTo(a(m)+S(),o(p)+S()),r.stroke()}r.globalAlpha=1},f="#7f8794";for(let g=Bt.minX+4;g<Bt.maxX;g+=4)d(g,Bt.minZ,g,Bt.maxZ,1.6,f,.12);for(let g=Bt.minZ+4;g<Bt.maxZ;g+=4)d(Bt.minX,g,Bt.maxX,g,1.6,f,.12);d(0,Bt.minZ,0,Bt.maxZ,3,f,.45,[.6,.5]);const u=[[Bt.minX,Bt.minZ],[Bt.maxX,Bt.minZ],[Bt.maxX,Bt.maxZ],[Bt.minX,Bt.maxZ]];for(let g=0;g<4;g++)d(...u[g],...u[(g+1)%4],5,"#5f6672",.6);for(let g=Bt.minX+1;g<Bt.maxX;g++){const _=g%4===0?.7:.35;d(g,Bt.minZ,g,Bt.minZ+_,1.5,"#5f6672",.4),d(g,Bt.maxZ,g,Bt.maxZ-_,1.5,"#5f6672",.4)}const h=new Tc(s);return h.colorSpace=Me,h.anisotropy=8,{tex:h,w:n+i*2,h:t+i*2}}function Tv(n){n.background=new wt(Xo);const t=new Zn({color:16316403,roughness:1,metalness:0});t.onBeforeCompile=d=>{d.uniforms.uFade={value:new Mt(xo[0],xo[1])},d.uniforms.uBg={value:new wt(Xo)},d.vertexShader=d.vertexShader.replace("#include <common>",`#include <common>
varying vec2 vGroundXZ;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vGroundXZ = (modelMatrix * vec4(position, 1.0)).xz;`),d.fragmentShader=d.fragmentShader.replace("#include <common>",`#include <common>
varying vec2 vGroundXZ;
uniform vec2 uFade;
uniform vec3 uBg;`).replace("#include <dithering_fragment>",`gl_FragColor.rgb = mix(gl_FragColor.rgb, uBg, smoothstep(uFade.x, uFade.y, length(vGroundXZ)));
#include <dithering_fragment>`)};const e=new Ot(new on(xo[1]+10,96),t);e.rotation.x=-Math.PI/2,e.receiveShadow=!0,e.name="ground",n.add(e);const{tex:i,w:s,h:r}=wv(),a=new Ot(new kn(s,r),new Zn({map:i,transparent:!0,roughness:1,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1}));a.rotation.x=-Math.PI/2,a.position.y=.005,a.receiveShadow=!0,a.renderOrder=1,n.add(a);const o=new dv(16777215,14275528,3.6);n.add(o);const c=new fv(16775920,4.2);c.position.set(-22,40,18),c.castShadow=!0,c.shadow.mapSize.set(4096,4096);const l=c.shadow.camera;return l.left=-34,l.right=34,l.top=26,l.bottom=-26,l.near=5,l.far=110,c.shadow.bias=-4e-4,c.shadow.normalBias=.03,n.add(c),n.add(c.target),{ground:e,keyLight:c,hemi:o}}function bv(n,t,e=64){return new Qn(n-t/2,n+t/2,e)}function Av(n){const t=new se;t.position.set(n.x,0,n.z);const e=Math.min(1.5,Math.max(.8,n.radius*.45)),i=new Zn({color:12367530,roughness:.95,flatShading:!0}),s=new Ot(new Si(e,e*.2,6,n.type==="archive"?4:14),i);s.rotation.x=-Math.PI/2,s.position.y=e*.12,s.scale.z=.7,n.type==="archive"&&(s.rotation.z=Math.PI/4,i.color.set(11118260)),s.castShadow=s.receiveShadow=!0,t.add(s);for(let S=0;S<7;S++){const P=S/7*Math.PI*2+.3,M=new Ot(new Ea(e*.22,0),i);M.position.set(Math.cos(P)*e*1.18,e*.1,Math.sin(P)*e*1.18),M.rotation.set(S,S*2,0),M.scale.y=.6,M.castShadow=M.receiveShadow=!0,t.add(M)}const r=new Ot(new on(e*.95,24),new Zn({color:9275260,roughness:1}));r.rotation.x=-Math.PI/2,r.position.y=.02,t.add(r);const a=new Ie({color:11184810,transparent:!0,opacity:.9,toneMapped:!1}),o=new Ot(new on(e*.85,24),a);o.rotation.x=-Math.PI/2,o.position.y=e*.14,t.add(o);const c=n.type==="archive",l=new Zn({color:16777215,emissive:11184810,emissiveIntensity:1,flatShading:!0,roughness:.3}),d=new se,f=new se;if(c){const S=new Zn({color:5913130,roughness:.8,flatShading:!0});for(const M of[1,-1]){const T=new se;T.rotation.z=M*.38,d.add(T);const N=new Ot(new _e(e*.55,e*.04,e*.75),S);N.position.x=M*e*.27,N.castShadow=!0,T.add(N);const V=new Ot(new _e(e*.5,e*.06,e*.68),l);V.position.set(M*e*.26,e*.045,0),T.add(V)}const P=new Zn({color:14275266,roughness:.7,flatShading:!0,emissive:0});for(let M=0;M<3;M++){const T=M/3*Math.PI*2,N=new Ot(new _e(e*.22,e*.3,e*.04),P);N.position.set(Math.cos(T)*e*.95,0,Math.sin(T)*e*.95),N.rotation.y=-T+Math.PI/2,N.castShadow=!0,f.add(N)}f.userData.tabMat=P}else{const S=new Ot(new wa(e*.3),l);S.scale.y=1.7,S.castShadow=!0,d.add(S)}d.position.y=e*.9,c&&d.scale.setScalar(1.5),t.add(d,f);const u=new Ie({color:11184810,transparent:!0,opacity:.25,depthWrite:!1,toneMapped:!1}),h=new Ot(new on(e*2.2,32),u);h.rotation.x=-Math.PI/2,h.position.y=.012,t.add(h);const g=new Ie({color:10066329,transparent:!0,opacity:.55,depthWrite:!1}),_=24,m=new se;for(let S=0;S<_;S++){const P=new Ot(new Qn(n.radius-.07,n.radius+.07,6,1,S/_*Math.PI*2,Math.PI*2/_*.6),g);m.add(P)}m.rotation.x=-Math.PI/2,m.position.y=.015,t.add(m);const p=new Ie({color:10066329,transparent:!0,opacity:.05,depthWrite:!1}),v=new Ot(new on(n.radius,48),p);v.rotation.x=-Math.PI/2,v.position.y=.01,t.add(v);const x=new Ie({color:10066329,transparent:!0,opacity:0,depthWrite:!1}),y=new Ot(bv(1,.12),x);y.rotation.x=-Math.PI/2,y.position.y=.03,t.add(y);let A;const E={group:t,get owner(){return A},setOwner(S){var T;A=S;const P=new wt(Ln(S)),M=S==null?new wt(c?15984312:14211284):P.clone().lerp(new wt(c?16773832:16777215),c?.5:.25);a.color.copy(M),u.color.copy(S==null?new wt(12434872):P),u.opacity=S==null?.12:.2,l.emissive.copy(S==null?new wt(c?13215304:7829367):c?P.clone().lerp(new wt(16765562),.45):P),(T=f.userData.tabMat)==null||T.emissive.copy(S==null?new wt(0):P).multiplyScalar(.35),l.color.copy(M),g.color.copy(S==null?new wt(9079432):P),p.color.copy(g.color),p.opacity=S==null?.03:.07,x.color.copy(g.color)},pulse(S){y.scale.setScalar(e+(n.radius*1.3-e)*S),x.opacity=S>=1?0:.8*(1-S),d.scale.setScalar((c?1.5:1)*(1+.4*Math.sin(S*Math.PI)))},update(S){d.position.y=e*(.9+.12*Math.sin(S*1.6+n.x)),d.rotation.y=c?Math.sin(S*.5)*.5:S*.7,f.position.y=d.position.y,f.rotation.y=S*.5,m.rotation.z=S*.05}};return E.setOwner(n.owner??null),E}const Ud=[9136711,8215868,9794898,7230006],xi=5000272,xu=12104358,vu=10788498;function Rv(n){let t=n>>>0||1;return()=>(t=t*1664525+1013904223>>>0)/4294967296}class Cv{constructor(t){this.g=new se,this.r=Rv(t),this.cache=new Map}m(t,e={}){const i=t+"|"+(e.m??0);return this.cache.has(i)||this.cache.set(i,new Zn({color:t,roughness:e.r??.9,metalness:e.m??0,flatShading:!0})),this.cache.get(i)}wood(){return this.m(Ud[Math.floor(this.r()*Ud.length)])}add(t,e,i,s,r=this.g){const a=new Ot(t,typeof e=="number"?this.m(e):e);return a.position.set(...i),s&&a.rotation.set(...s),a.castShadow=a.receiveShadow=!0,r.add(a),a}beam(t,e,i,s,r,a=this.g){const o=new D(...t),c=new D(...e),l=this.add(new _e(i,s,o.distanceTo(c)),r,[0,0,0],null,a);return l.position.copy(o).add(c).multiplyScalar(.5),l.quaternion.setFromUnitVectors(new D(0,0,1),c.clone().sub(o).normalize()),l}group(t=[0,0,0],e=[0,0,0],i=this.g){const s=new se;return s.position.set(...t),s.rotation.set(...e),i.add(s),s}crate(t,e,i,s){const r=this.group(e,[0,i,0],s);this.add(new _e(t*.94,t*.94,t*.94),this.wood(),[0,t/2,0],null,r);const a=this.m(6046512),o=t*.09,c=t/2;for(const l of[-1,1])for(const d of[-1,1])this.add(new _e(o,t,o),a,[l*(c-o/2),c,d*(c-o/2)],null,r);for(const l of[o/2,t-o/2]){for(const d of[-1,1])this.add(new _e(t,o,o),a,[0,l,d*(c-o/2)],null,r);for(const d of[-1,1])this.add(new _e(o,o,t),a,[d*(c-o/2),l,0],null,r)}return this.add(new _e(t*1,o*.7,o*.7),this.m(xi,{m:.4}),[0,c,c+.01],[0,0,.78],r),r}barrel(t,e,i,s,r){const a=[];for(let c=0;c<=8;c++){const l=c/8;a.push(new Mt(t*(.82+.18*Math.sin(l*Math.PI)),l*e))}const o=this.group(i,s,r);this.add(new bc(a,12),this.wood(),[0,0,0],null,o),this.add(new on(t*.82,12),this.m(6046512),[0,e-.005,0],[-Math.PI/2,0,0],o);for(const c of[.15,.5,.85]){const l=t*(.82+.18*Math.sin(c*Math.PI))+.012;this.add(new Si(l,t*.05,4,16),this.m(xi,{m:.4}),[0,c*e,0],[Math.PI/2,0,0],o)}return o}wheel(t,e,i,s,r=8,a=0){const o=this.group(e,i,s),c=this.m(7230006);this.add(new Si(t,t*.09,5,20,Math.PI*2-a),c,[0,0,0],null,o),this.add(new Si(t*1.02,t*.04,4,20,Math.PI*2-a),this.m(xi,{m:.4}),[0,0,0],null,o),this.add(new an(t*.16,t*.16,t*.3,8),this.m(xi,{m:.4}),[0,0,0],[Math.PI/2,0,0],o);for(let l=0;l<r;l++){const d=l/r*Math.PI*2;a&&d>Math.PI*2-a-.2||this.beam([0,0,0],[Math.cos(d)*t,Math.sin(d)*t,0],t*.08,t*.08,c,o)}return o}rock(t,e){const i=this.add(new Ea(t,0),this.r()>.5?xu:vu,e,[this.r()*3,this.r()*3,this.r()*3]);return i.scale.set(1,.6+this.r()*.3,1),i}}const Nd={crate(n){n.crate(.9,[-.3,0,-.2],.25),n.crate(.75,[.48,0,.3],-.4),n.crate(.65,[-.3,.9,-.15],.6),n.add(new _e(.9,.05,.2),n.wood(),[.35,.03,-.55],[0,.9,0])},barrels(n){n.barrel(.32,.95,[-.35,0,-.25],[0,0,0]),n.barrel(.3,.9,[.3,0,-.35],[0,1,0]),n.barrel(.32,.95,[-.05,0,.3],[0,.4,0]),n.barrel(.28,.85,[.35,.28,.45],[Math.PI/2,0,1.2])},ballista(n){const t=n.m(8215868),e=n.m(6046512),i=n.m(xi,{m:.4});n.beam([-.7,.1,-.4],[.7,.1,-.4],.14,.14,t),n.beam([-.7,.1,.4],[.6,.1,.4],.14,.14,t),n.beam([-.6,.1,-.5],[-.6,.1,.5],.14,.14,e),n.beam([.55,.1,-.5],[.55,.1,.5],.14,.14,e),n.beam([0,.1,-.4],[.05,.75,0],.1,.1,e),n.beam([0,.1,.4],[.05,.75,0],.1,.1,e),n.beam([-.85,.25,.05],[.7,.9,-.05],.16,.12,t),n.add(new _e(.22,.28,.4),i,[.55,.85,-.05],[0,0,.4]),n.beam([.6,.9,-.05],[.4,1,-.85],.08,.1,e),n.beam([.62,.88,.05],[.58,.85,.35],.08,.1,e),n.beam([.2,.05,.55],[.75,.05,.85],.08,.1,e),n.beam([.4,1,-.85],[-.3,.55,-.05],.015,.015,n.m(14274488)),n.wheel(.32,[-.7,.32,-.62],[0,0,.1],n.g,6),n.wheel(.32,[-.25,.05,.72],[Math.PI/2,0,.3],n.g,6,1.2),n.beam([-.4,.04,-.85],[.35,.04,-.72],.04,.04,t),n.add(new vs(.06,.16,4),i,[.42,.04,-.71],[0,0,-Math.PI/2])},wheel(n){const t=n.m(8215868),e=n.m(6046512),i=n.group([0,0,0],[0,0,.32]);for(let s=0;s<4;s++)n.add(new _e(1.25,.06,.24),s%2?t:n.wood(),[.05,.25,-.38+s*.25],null,i);n.beam([-.55,.18,-.5],[.65,.18,-.5],.08,.1,e,i),n.beam([-.55,.18,.5],[.65,.18,.5],.08,.1,e,i);for(const s of[-.55,.65])n.beam([s,.25,-.5],[s,.6,-.5],.07,.07,e,i);n.wheel(.48,[.42,.48,-.62],[0,0,.2],n.g,8),n.wheel(.42,[-.25,.07,.6],[Math.PI/2,0,.5],n.g,8),n.beam([.4,.06,.05],[.9,.06,.4],.1,.1,e)},pillar(n){const t=n.m(xu),e=n.m(vu);n.add(new _e(1,.2,1),e,[-.15,.1,-.1],[0,.3,0]),n.add(new an(.36,.4,.9,10),t,[-.15,.65,-.1]),n.add(new an(.33,.36,.8,10),e,[-.15,1.5,-.1],[.05,0,.06]),n.add(new an(.18,.33,.35,7),t,[-.12,2.05,-.1],[.2,0,-.15]),n.add(new an(.33,.36,.8,10),t,[.5,.33,.45],[Math.PI/2,0,.9]);for(let i=0;i<6;i++)n.rock(.08+n.r()*.12,[-.7+n.r()*1.4,.05,-.7+n.r()*1.4])},palisade(n){const t=n.m(xi,{m:.4});for(let e=0;e<7;e++){const i=-.8+e*.27,s=1.1+n.r()*.6,r=(n.r()-.5)*.25;if(e===4){n.beam([i,.1,.2],[i+.7,.12,.6],.16,.16,n.wood());continue}n.add(new an(.1,.12,s,6),n.wood(),[i,s/2,0],[r,0,r*.5]),n.add(new vs(.1,.25,6),n.wood(),[i,s+.12,0],[r,0,r*.5])}n.beam([-.85,.65,.12],[.85,.7,.12],.08,.1,n.m(6046512)),n.beam([-.85,.3,.12],[.85,.28,.12],.04,.04,t)},siegeTower(n){const t=n.m(8215868),e=n.m(6046512),i=n.m(xi,{m:.4}),s=n.group([0,0,0],[0,0,.06]);for(const r of[-.45,.45])for(const a of[-.45,.45])n.beam([r,.25,a],[r*.8,2.6,a*.8],.12,.12,e,s);for(const r of[.3,1.1,1.9]){const a=1-r*.08;for(const o of[-.45,.45])n.beam([-.5*a,r,o*a],[.5*a,r,o*a],.09,.09,t,s);for(const o of[-.45,.45])n.beam([o*a,r,-.5*a],[o*a,r,.5*a],.09,.09,t,s)}for(let r=0;r<5;r++)n.add(new _e(.16,1.5,.04),n.wood(),[-.3+r*.15,1.05+r%2*.1,.42],[0,0,(r-2)*.04],s);n.beam([-.4,1.9,-.4],[.4,2.6,.38],.07,.07,e,s),n.add(new _e(.9,.06,.6),t,[.05,2.62,-.05],[.25,0,.1],s),n.add(new _e(.85,.06,.08),i,[0,1.12,.47],null,s);for(const r of[-.5,.5])for(const a of[-.55,.55])r>0&&a>0||n.wheel(.26,[r,.26,a],[0,0,0],n.g,6);n.wheel(.26,[.75,.04,.7],[Math.PI/2,0,.4],n.g,6,1.4);for(let r=0;r<3;r++)n.add(new _e(.7,.05,.14),n.wood(),[-.55+r*.3,.03,.8-r*.1],[0,.7*r,0])},barricade(n){const t=n.m(6046512),e=n.m(xi,{m:.4});n.add(new an(.13,.13,1.8,8),n.wood(),[0,.55,0],[0,0,Math.PI/2]);for(let i=0;i<5;i++){const s=-.75+i*.375;for(const r of[1,-1]){const a=r*.75+(i%2?.1:-.1);n.beam([s,.55-Math.cos(a)*.65,-Math.sin(a)*.65],[s,.55+Math.cos(a)*.6,Math.sin(a)*.6],.08,.08,i===2&&r>0?t:n.wood()),n.add(new vs(.06,.2,4),e,[s,.55+Math.cos(a)*.68,Math.sin(a)*.68],[a,0,0])}}for(const i of[-.85,.85])n.add(new Si(.14,.03,4,10),e,[i,.55,0],[0,Math.PI/2,0])},rocks(n){n.rock(.55,[-.2,.2,-.1]),n.rock(.4,[.45,.15,.3]),n.rock(.3,[.3,.1,-.5]),n.rock(.25,[-.55,.08,.5])}},Pv={tower:"siegeTower",siege_tower:"siegeTower",chevaldefrise:"barricade",crates:"crate",barrel:"barrels",cart:"wheel",siege:"ballista",column:"pillar",stakes:"palisade",rock:"rocks"};function Lv(n,t=1.5,e=1,i=null){const s=Nd[n]?n:Pv[n]||"rocks",r=new Cv(e*7919+s.length);Nd[s](r);const a=new $i().setFromObject(r.g);let o=0;for(const l of[a.min.x,a.max.x])for(const d of[a.min.z,a.max.z])o=Math.max(o,Math.hypot(l,d));const c=t*Math.min(1,.95/o);return r.g.scale.setScalar(c),r.g.rotation.y=i??e*2.399%(Math.PI*2),r.g.userData.prop=s,r.g}const un={out:n=>1-(1-n)**3,inOut:n=>n<.5?4*n*n*n:1-(-2*n+2)**3/2,lin:n=>n,back:n=>1+2.2*(n-1)**3+1.2*(n-1)**2},vo=1.5,kd=2.5,Od={unit:1.6,commander:1.6,emplacement:1.3,artifact:1},yo=256,Mo=150,Fr=(n,t)=>n._tween(t,()=>{}),zr=n=>n.kind==="unit"||n.kind==="commander",Iv={range:9080729,los:14168112,guard:8081366,engaged:14707216};function So(n,t="#222",e=64,i="#fff"){const s=document.createElement("canvas"),r=s.getContext("2d"),a=`800 ${e}px system-ui, -apple-system, Segoe UI, sans-serif`;r.font=a,s.width=Math.ceil(r.measureText(n).width+e*.6),s.height=Math.ceil(e*1.4),r.font=a,r.textAlign="center",r.textBaseline="middle",r.lineWidth=e*.18,r.strokeStyle=i,r.lineJoin="round",r.strokeText(n,s.width/2,s.height/2),r.fillStyle=t,r.fillText(n,s.width/2,s.height/2);const o=new Tc(s);o.colorSpace=Me;const c=new gu(new wc({map:o,depthTest:!1,transparent:!0,toneMapped:!1}));return c.scale.set(s.width/s.height,1,1),c.renderOrder=20,c}function Fd(n,t=16742960){if(n==null)return new wt(t);const e={ashen:8176186,plague:8176186,brass:15769648,fire:16738848,frost:7000319,shadow:6966428,holy:16767072};if(typeof n=="string"&&e[n])return new wt(e[n]);try{return new wt(n)}catch{return new wt(t)}}const yu=n=>n>Math.PI*2?n*Math.PI/180:n,Dv=n=>typeof n=="number"?n:n?Math.atan2(n.z,n.x):0;function zd(n,t,e){let i;if(n==="circle")i=new on(t.radius,48);else if(n==="cone"){const a=yu(t.angle);i=new on(t.length,32,-a/2,a)}else i=new kn(t.length,t.width),i.translate(t.length/2,0,0);const s=new Ot(i,e);s.rotation.x=-Math.PI/2;const r=new se;return r.add(s),r.rotation.y=-(t.dir??0),r.position.set(t.x,.04,t.z),r}function Bd(n,t,e,i=.12){let s;if(n==="circle")s=new Qn(t.radius-i/2,t.radius+i/2,64);else if(n==="cone"){const o=yu(t.angle),c=[new Mt(0,0)];for(let l=0;l<=24;l++){const d=-o/2+o*l/24;c.push(new Mt(Math.cos(d)*t.length,Math.sin(d)*t.length))}return c.push(new Mt(0,0)),Hd(c,t,e)}else{const o=t.length,c=t.width/2;return Hd([[0,-c],[o,-c],[o,c],[0,c],[0,-c]].map(([l,d])=>new Mt(l,d)),t,e)}const r=new Ot(s,e);r.rotation.x=-Math.PI/2;const a=new se;return a.add(r),a.position.set(t.x,.05,t.z),a}function Hd(n,t,e,i=.1){const s=new se;for(let r=0;r<n.length-1;r++){const a=n[r],o=n[r+1],c=a.distanceTo(o);if(c<1e-4)continue;const l=new Ot(new kn(c+i,i),e);l.rotation.x=-Math.PI/2;const d=new se;d.add(l),d.position.set((a.x+o.x)/2,0,-(a.y+o.y)/2),d.rotation.y=Math.atan2(o.y-a.y,o.x-a.x),s.add(d)}return s.rotation.y=-(t.dir??0),s.position.set(t.x,.05,t.z),s}function Ni(n,t,e,i=.07,s=null){const r=new se,a=(o,c)=>{const l=Math.hypot(c.x-o.x,c.z-o.z);if(l<1e-4)return;const d=new Ot(new kn(l,t),e);d.rotation.x=-Math.PI/2;const f=new se;f.add(d),f.position.set((o.x+c.x)/2,i,(o.z+c.z)/2),f.rotation.y=-Math.atan2(c.z-o.z,c.x-o.x),r.add(f)};for(let o=0;o<n.length-1;o++){const c=n[o],l=n[o+1];if(!s){a(c,l);continue}const d=Math.hypot(l.x-c.x,l.z-c.z),f=(l.x-c.x)/(d||1),u=(l.z-c.z)/(d||1);for(let h=0;h<d;h+=s[0]+s[1]){const g=Math.min(d,h+s[0]);a({x:c.x+f*h,z:c.z+u*h},{x:c.x+f*g,z:c.z+u*g})}}return r}function Uv(n,t,e,i,s=0){const r=[],o=n-t/2,c=n+t/2;for(let d=0;d<e;d++){const f=(d+s)/e*Math.PI*2,u=i/e*Math.PI*2;for(let h=0;h<5;h++){const g=f+u*h/5,_=f+u*(h+1)/5,m=Math.cos(g),p=Math.sin(g),v=Math.cos(_),x=Math.sin(_);r.push(o*m,o*p,0,c*m,c*p,0,c*v,c*x,0,o*m,o*p,0,c*v,c*x,0,o*v,o*x,0)}}const l=new Fe;return l.setAttribute("position",new re(r,3)),l}const Br={ally:{ring:2071125,text:"#16723f"},enemy:{ring:12592762,text:"#9c1a62"},any:{ring:7040890,text:"#4a4e58"},capture:{ring:10975756,text:"#7d5a06"}};function Xn(n){n.traverse(t=>{var e,i,s,r,a,o;t.geometry&&!((e=t.geometry.userData)!=null&&e.shared)&&((s=(i=t.geometry).dispose)==null||s.call(i)),t.material&&((r=t.material.map)==null||r.dispose(),(o=(a=t.material).dispose)==null||o.call(a))})}class Nv{constructor(t,e={}){this.canvas=t,this.getDef=e.getDef||(()=>null),this.getStatsFn=e.getStats||null,this.renderer=Ev(t),this.scene=new cv,this.camera=new mn(38,1,.5,400),this.stage=Tv(this.scene),this.root=new se,this.scene.add(this.root),this.hl=new se,this.scene.add(this.hl),this.fx=new se,this.scene.add(this.fx),this.ents=new Map,this.wells=new Map,this.props=new Map,this.state=null,this.highlights={},this._tweens=[],this.timeScale=1,this._playSeq=0,this._ffSeq=0,this._curSeq=0,this._queue=Promise.resolve(),this._raycaster=new mv,this._ghosts=[],this.links=new se,this.scene.add(this.links),this.deployLines=[0,1].map(s=>{const r=new Ie({color:Ln(s),transparent:!0,opacity:.38,depthWrite:!1,toneMapped:!1}),a=Ni([{x:0,z:Bt.minZ+.25},{x:0,z:Bt.maxZ-.25}],.12,r,.028,[.7,.45]);return a.visible=!1,a.name=`deployLine${s}`,this.scene.add(a),a}),this.dragMoved=!1,this._initCamera(),this._resize=()=>this.resize(),window.addEventListener("resize",this._resize),window.ResizeObserver&&(this._ro=new ResizeObserver(this._resize),this._ro.observe(t)),this.resize(),this._clock=new pv;const i=()=>{this._raf=requestAnimationFrame(i),this.render()};i()}_initCamera(){this.cam={target:new D,yaw:Math.PI,pitch:.9,dist:50},this.resetCamera();const t=this.canvas;let e=null;this._on=[];const i=(r,a,o,c)=>{r.addEventListener(a,o,c),this._on.push([r,a,o,c])};i(t,"contextmenu",r=>r.preventDefault()),i(t,"mousedown",r=>{r.button===2&&(e={x:r.clientX,y:r.clientY,d:0},this.dragMoved=!1)}),i(window,"mousemove",r=>{if(!e)return;const a=r.clientX-e.x,o=r.clientY-e.y;e.x=r.clientX,e.y=r.clientY,e.d+=Math.abs(a)+Math.abs(o),e.d>5&&(this.dragMoved=!0),this.cam.yaw+=a*.006,this.cam.pitch=ji.clamp(this.cam.pitch+o*.005,.3,1.45)}),i(window,"mouseup",r=>{r.button===2&&(e=null)}),i(t,"wheel",r=>{r.preventDefault(),this.cam.dist=ji.clamp(this.cam.dist*Math.exp(r.deltaY*.0012),12,90)},{passive:!1}),this._keys=new Set;const s=r=>{var a;return/INPUT|TEXTAREA|SELECT/.test(((a=r.target)==null?void 0:a.tagName)||"")};i(window,"keydown",r=>{!s(r)&&!r.ctrlKey&&!r.metaKey&&this._keys.add(r.key.toLowerCase())}),i(window,"keyup",r=>this._keys.delete(r.key.toLowerCase())),i(window,"blur",()=>this._keys.clear())}resetCamera(t=this.side||0){this.side=t;const e=this.camera.aspect||1.6;Object.assign(this.cam,{yaw:t?0:Math.PI,pitch:.9,dist:64*Math.max(1,1.6/e)}),this.cam.target.set(t?5:-5,0,0)}_updateCamera(t){const e=this._keys,i=this.cam;let s=0,r=0;if(e.has("w")&&(s+=1),e.has("s")&&(s-=1),e.has("d")&&(r+=1),e.has("a")&&(r-=1),s||r){const o=-Math.cos(i.yaw),c=-Math.sin(i.yaw),l=i.dist*.9*t;i.target.x=ji.clamp(i.target.x+(o*s-c*r)*l,Bt.minX-2,Bt.maxX+2),i.target.z=ji.clamp(i.target.z+(c*s+o*r)*l,Bt.minZ-2,Bt.maxZ+2)}const a=Math.cos(i.pitch);this.camera.position.set(i.target.x+Math.cos(i.yaw)*a*i.dist,i.target.y+Math.sin(i.pitch)*i.dist,i.target.z+Math.sin(i.yaw)*a*i.dist),this.camera.lookAt(i.target)}resize(){const t=this.canvas.clientWidth||window.innerWidth,e=this.canvas.clientHeight||window.innerHeight;if(this._size===`${t}x${e}`)return;const i=!this._size;this._size=`${t}x${e}`,this.renderer.setSize(t,e,!1),this.camera.aspect=t/e,this.camera.updateProjectionMatrix(),i&&this.resetCamera()}_tween(t,e,i=un.out){return new Promise(s=>{if(t<=0||this._curSeq<=this._ffSeq){e(1),s();return}this._tweens.push({t0:performance.now(),ms:t*this.timeScale,fn:e,ez:i,res:s})})}fastForward(){this._ffSeq=this._playSeq;const t=this._tweens;this._tweens=[];for(const e of t)e.fn(1),e.res()}get busy(){return this._curSeq<this._playSeq||this._tweens.length>0}render(){var s;const t=Math.min(.05,this._clock.getDelta()),e=this._clock.elapsedTime,i=performance.now();if(this._tweens.length){const r=this._tweens;this._tweens=[];for(const a of r){const o=Math.min(1,(i-a.t0)/a.ms);a.fn(a.ez(o)),o>=1?a.res():this._tweens.push(a)}}for(const r of this.ents.values()){const a=r.model.userData;for(const o of a.spin)o.obj.rotation.y+=o.speed*t;a.bob&&(a.bob.position.y=((s=a.bob.userData).y0??(s.y0=a.bob.position.y))+Math.sin(e*2+r.phase)*.12)}for(const r of this.wells.values())r.update(e);for(const r of this.hl.children)if(r.userData.pulse){const a=1+Math.sin(e*5)*.06;r.scale.set(a,1,a)}for(const r of this._ghosts)r.parent&&(r.position.y=.05+Math.sin(e*4)*.04);for(const r of this.ents.values())r.capRing&&(r.capRing.rotation.y=e*.15);this._updateDeployLines(),this._updateCamera(t),this.renderer.render(this.scene,this.camera)}_def(t){try{return this.getDef(t)||null}catch{return null}}_stats(t){var s;if(this.getStatsFn&&this.state)try{const r=this.getStatsFn(this.state,t.id);if(r)return r}catch{}const e=((s=this._def(t.defId))==null?void 0:s.stats)||{},i=r=>(t.mods||[]).filter(a=>a.stat===r).reduce((a,o)=>a+o.amount,0);return{atk:(e.atk??0)+i("atk"),maxHp:t.maxHp??(e.hp??t.hp)+i("maxHp"),range:(e.range??1)+i("range")}}_entityFromEvent(t){var e,i;return t.entity||((i=(e=this.state)==null?void 0:e.entities)==null?void 0:i[t.id??t.entityId])||(t.defId?t:null)}_facing(t){return t===1?-Math.PI/2:Math.PI/2}_createEntity(t){var g,_;const e=this._def(t.defId),i=t.radius??((g=e==null?void 0:e.stats)==null?void 0:g.radius)??.6,s=new se;s.position.set(t.x,0,t.z);const r=(e==null?void 0:e.model)||t.model||"pawn",a=Id(r,t.owner,i,{commander:t.kind==="commander",figure:Ld(r)?1:Od[t.kind]??1});a.rotation.y=this._facing(t.owner),s.add(a);const o=new Ot(new an(i,i,Math.max(1.5,a.userData.height),12),new Ie({visible:!1}));o.position.y=o.geometry.parameters.height/2,o.userData.entityId=t.id,s.add(o);const c=document.createElement("canvas");c.width=yo,c.height=Mo;const l=new Tc(c);l.colorSpace=Me;const d=new gu(new wc({map:l,depthTest:!1,transparent:!0,toneMapped:!1}));d.renderOrder=10,d.center.set(.5,0);const f=ji.clamp(i*3.6,2.7,4.2)*(a.userData.wall?.6:1);d.scale.set(f,f*(Mo/yo),1),d.position.y=a.userData.height+.2,d.visible=t.kind!=="artifact",s.add(d),a.traverse(m=>{m.isMesh&&(m.userData.baseColor=m.material.color.clone(),m.userData.baseEm=m.material.emissive.clone(),m.userData.baseEi=m.material.emissiveIntensity,m.userData.baseOp=m.material.opacity)}),this.root.add(s);const u=t.hp??((_=e==null?void 0:e.stats)==null?void 0:_.hp)??1,h={id:t.id,owner:t.owner,defId:t.defId,group:s,model:a,pick:o,label:d,canvas:c,tex:l,radius:i,phase:Math.random()*6,hp:u,maxHp:u,atk:0,dim:!1,kind:t.kind,labelKey:"",ap:0,maxAp:0,showAp:!1,engaged:!1};if(t.kind==="artifact"){const m=(e==null?void 0:e.captureRadius)??kd,p=Ln(t.owner);h.capMat=new Ie({color:p,transparent:!0,opacity:.75,depthWrite:!1,toneMapped:!1}),h.capFill=new Ie({color:p,transparent:!0,opacity:.07,depthWrite:!1,toneMapped:!1});const v=new se,x=28;for(let A=0;A<x;A++)v.add(new Ot(new Qn(m-.06,m+.06,3,1,A/x*Math.PI*2,Math.PI*2/x*.5),h.capMat));const y=new Ot(new on(m,48),h.capFill);v.children.forEach(A=>A.rotation.x=-Math.PI/2),y.rotation.x=-Math.PI/2,y.position.y=-.005,v.add(y),v.position.y=.025,s.add(v),h.capRing=v,h.capR=m}return this.ents.set(t.id,h),h}_removeEntity(t){const e=this.ents.get(t);e&&(this.root.remove(e.group),Dd(e.model),e.capRing&&Xn(e.capRing),e.pick.geometry.dispose(),e.tex.dispose(),e.label.material.dispose(),this.ents.delete(t))}_orientWall(t,e){if(!t.model.userData.wall||!e)return;let i=null,s=t.radius*2.6;for(const r of Object.values(e.entities||{})){if(r.id===t.id||r.defId!==t.defId||r.owner!==t.owner)continue;const a=Math.hypot(r.x-t.group.position.x,r.z-t.group.position.z);a<s&&(s=a,i=r)}t.model.rotation.y=i?Math.atan2(-(i.z-t.group.position.z),i.x-t.group.position.x):this._facing(t.owner)}_drawLabel(t){if(t.kind==="artifact")return;const e=`${t.hp}|${t.maxHp}|${t.atk}|${t.dim}|${t.showAp?t.ap+"/"+t.maxAp:""}|${t.engaged}`;if(e===t.labelKey)return;t.labelKey=e;const i=t.canvas.getContext("2d"),s=yo;i.clearRect(0,0,s,Mo);const r="#"+new wt(Ln(t.owner)).getHexString(),a=28,o=6,c=200,l=22,d=Math.max(0,Math.min(1,t.hp/Math.max(1,t.maxHp)));i.fillStyle="rgba(30,32,38,0.85)",Vs(i,a-3,o-3,c+6,l+6,8),i.fill(),i.fillStyle="#e9e6df",Vs(i,a,o,c,l,5),i.fill(),i.fillStyle=d>.34?r:"#e0a020",Vs(i,a,o,Math.max(4,c*d),l,5),i.fill();const f=(x,y,A,E,S,P)=>{i.fillStyle=A,Vs(i,x,36,y,60,30),i.fill(),i.strokeStyle="rgba(30,32,38,0.9)",i.lineWidth=4,Vs(i,x,36,y,60,30),i.stroke(),P(x+30,66),i.fillStyle=E,i.font="800 46px system-ui, sans-serif",i.textAlign="center",i.textBaseline="middle",i.fillText(S,x+y/2+14,68)},u=(x,y,A="#f4efe4",E=1)=>{i.strokeStyle=A,i.lineWidth=5*E,i.lineCap="round",i.beginPath(),i.moveTo(x-10*E,y+12*E),i.lineTo(x+10*E,y-12*E),i.moveTo(x-9*E,y-1*E),i.lineTo(x+1*E,y+9*E),i.stroke()},h=(x,y)=>{i.fillStyle="#d23a2e",i.beginPath(),i.moveTo(x,y+12),i.bezierCurveTo(x-20,y-2,x-8,y-16,x,y-6),i.bezierCurveTo(x+8,y-16,x+20,y-2,x,y+12),i.fill()};t.atk>0||t.kind!=="emplacement"?(f(14,110,"#2a2c33","#ffffff",String(t.atk),u),f(132,110,"#ffffff","#1d1f24",String(t.hp),h)):f(73,110,"#ffffff","#1d1f24",String(t.hp),h);const _=t.showAp?Math.max(t.maxAp,t.ap):0,m=34,p=124,v=s/2-(_-1)*m/2-(t.engaged&&_?20:0);for(let x=0;x<_;x++){const y=v+x*m,A=x<t.ap;i.beginPath(),i.moveTo(y,p-14),i.lineTo(y+14,p),i.lineTo(y,p+14),i.lineTo(y-14,p),i.closePath(),i.fillStyle=A?"#f0a400":"rgba(255,255,255,0.9)",i.fill(),i.lineWidth=4,i.strokeStyle=A?"#1d1f24":"#8a8f99",i.stroke()}if(t.engaged){const x=_?v+(_-1)*m+44:s/2;i.fillStyle="#c0392b",i.beginPath(),i.arc(x,p,18,0,Math.PI*2),i.fill(),i.lineWidth=3,i.strokeStyle="#fff",i.stroke(),u(x,p,"#fff",.75),i.save(),i.translate(x,p),i.scale(-1,1),u(0,0,"#fff",.75),i.restore()}t.label.material.opacity=t.dim?.55:1,t.tex.needsUpdate=!0}_setDim(t,e){if(t.dim===e)return;t.dim=e;const i=new wt(10132122);t.model.traverse(s=>{!s.isMesh||!s.userData.baseColor||(s.material.color.copy(s.userData.baseColor),e&&s.material.color.lerp(i,.55).multiplyScalar(.85))}),t.labelKey=""}_flash(t,e,i){const s=new wt(e);t.model.traverse(r=>{!r.isMesh||!r.userData.baseEm||(r.material.emissive.copy(r.userData.baseEm).multiplyScalar(r.userData.baseEi).lerp(s,i),r.material.emissiveIntensity=1,i===0&&(r.material.emissive.copy(r.userData.baseEm),r.material.emissiveIntensity=r.userData.baseEi))})}_fade(t,e){t.model.traverse(i=>{i.isMesh&&(i.material.transparent=!0,i.material.opacity=(i.userData.baseOp??1)*e)}),t.label.material.opacity=e}_face(t,e,i){const s=e-t.group.position.x,r=i-t.group.position.z;s*s+r*r>1e-4&&(t.model.rotation.y=Math.atan2(s,r))}_updateDeployLines(){const t=this.state;this.deployLines.forEach((e,i)=>{var r,a;const s=t&&t.winner==null?this.ents.get((a=(r=t.players)==null?void 0:r[i])==null?void 0:a.commanderId):null;e.visible=!!s,s&&(e.position.x=s.group.position.x)})}sync(t){var a,o;this.state=t;const e=new Set,i=Object.values(t.entities||{});for(const c of i){e.add(c.id);let l=this.ents.get(c.id);l&&(l.owner!==c.owner||l.defId!==c.defId)&&(this._removeEntity(c.id),l=null),l||(l=this._createEntity(c),this._orientWall(l,t)),l.group.position.set(c.x,0,c.z),l.group.scale.setScalar(1),l.model.position.set(0,0,0);const d=this._stats(c);l.stats=d,l.hp=c.hp,l.maxHp=Math.max(d.maxHp??c.hp,c.hp),l.atk=d.atk??0,l.range=d.range??1,l.ap=c.ap??0,l.maxAp=d.ap??l.ap,l.showAp=zr(c)&&c.owner===t.active&&t.winner==null;const f=(c.statuses||[]).some(h=>h.type==="stun"),u=c.owner===t.active&&zr(c)&&c.ap===0;this._setDim(l,!!(u||f))}for(const c of[...this.ents.keys()])e.has(c)||this._removeEntity(c);for(const c of[...this.links.children])this.links.remove(c),Xn(c);for(const c of this.ents.values())c.engaged=!1;const s=new Ie({color:12597547,transparent:!0,opacity:.85,depthWrite:!1,toneMapped:!1});for(let c=0;c<i.length;c++)for(let l=c+1;l<i.length;l++){const d=i[c],f=i[l];if(d.owner===f.owner||!zr(d)||!zr(f))continue;const u=Math.hypot(d.x-f.x,d.z-f.z);if(u-d.radius-f.radius>vo+1e-6)continue;const h=this.ents.get(d.id),g=this.ents.get(f.id),_=(((a=h.stats)==null?void 0:a.atk)??0)>0,m=(((o=g.stats)==null?void 0:o.atk)??0)>0;if(m&&(h.engaged=!0),_&&(g.engaged=!0),!_&&!m)continue;const p=(f.x-d.x)/(u||1),v=(f.z-d.z)/(u||1);this.links.add(Ni([{x:d.x+p*d.radius*.85,z:d.z+v*d.radius*.85},{x:f.x-p*f.radius*.85,z:f.z-v*f.radius*.85}],.14,s,.24,[.2,.12]))}this.links.visible=!0;for(const c of this.ents.values())this._drawLabel(c);for(const c of t.wells||[]){let l=this.wells.get(c.id);l||(l=Av(c),this.wells.set(c.id,l),this.root.add(l.group)),l.owner!==c.owner&&l.setOwner(c.owner??null)}const r=new Set;for(const c of t.obstacles||[]){if(r.add(c.id),this.props.has(c.id))continue;const l=new se;l.position.set(c.x,0,c.z),l.add(Lv(c.prop,c.radius,typeof c.id=="number"?c.id+1:String(c.id).length*13+Math.round(c.x*7),c.rot??null)),this.root.add(l),this.props.set(c.id,l)}for(const[c,l]of this.props)r.has(c)||(this.root.remove(l),Xn(l),this.props.delete(c));this.setHighlights(this.highlights)}play(t,e){const i=++this._playSeq;return this._queue=this._queue.then(async()=>{this._curSeq=i,this._playState=e||this.state,t!=null&&t.length&&(this.links.visible=!1);for(const s of t||[])try{await this._playEvent(s)}catch(r){console.warn("BoardView event failed",s,r)}this._curSeq=i,e&&this.sync(e)}),this._queue}async _playEvent(t){var i,s,r,a,o,c,l,d,f;const e=t.targetId??t.id??t.entityId;switch(t.type){case"entitySpawned":{const u=this._entityFromEvent(t);if(!u||u.x==null)return;const h=this.ents.get(u.id)||this._createEntity(u);this._orientWall(h,this._playState),this._drawLabel(h),this._dust(u.x,u.z,h.radius,Ln(u.owner)),await this._tween(260,g=>{h.model.position.y=3*(1-g),h.group.scale.setScalar(.6+.4*g)},un.back);return}case"entityMoved":{const u=this.ents.get(t.id);if(!u||!t.to)return;const h=t.from||{x:u.group.position.x,z:u.group.position.z},g=((i=t.path)==null?void 0:i.length)>=2?t.path:[h,t.to],_=[0];for(let x=1;x<g.length;x++)_.push(_[x-1]+Math.hypot(g[x].x-g[x-1].x,g[x].z-g[x-1].z));const m=_[_.length-1]||1e-6,p=!u.model.userData.bob&&!t.teleport;let v=-1;await this._tween(ji.clamp(160+m*55,260,720),x=>{const y=x*m;let A=1;for(;A<g.length-1&&_[A]<y;)A++;const E=g[A-1],S=g[A],P=(y-_[A-1])/(_[A]-_[A-1]||1);A!==v&&(v=A,this._face(u,S.x,S.z));const M=t.forced?0:p?Math.abs(Math.sin(y*Math.PI/.9))*.12:Math.sin(x*Math.PI)*.3;u.group.position.set(E.x+(S.x-E.x)*P,M,E.z+(S.z-E.z)*P)},t.forced?un.out:un.inOut),u.group.position.set(t.to.x,0,t.to.z);return}case"artifactCaptured":{let u=this.ents.get(t.id);const h=(r=(s=this._playState)==null?void 0:s.entities)==null?void 0:r[t.id];if(u&&h&&(this._removeEntity(t.id),u=this._createEntity({...h,owner:t.owner})),!u)return;this._dust(u.group.position.x,u.group.position.z,u.capR??kd,Ln(t.owner)),this._popText(u,"CAPTURED","#"+new wt(Ln(t.owner)).getHexString(),.8),await this._tween(520,g=>{var m;const _=Math.sin(g*Math.PI);(m=u.capRing)==null||m.scale.setScalar(1+.12*_),u.capMat&&(u.capMat.opacity=.75+.25*_),u.capFill&&(u.capFill.opacity=.07+.25*_),this._flash(u,Ln(t.owner),_*.7)},un.lin),this._flash(u,16777215,0);return}case"apChanged":{const u=this.ents.get(e);if(!u)return;u.ap=t.ap??u.ap,u.labelKey="",this._drawLabel(u);const h=t.amount??0;this._popText(u,`${h>=0?"+":""}${h} AP`,"#b07800",.8),await Fr(this,160);return}case"fatigue":{const u=(c=(o=(a=this._playState)==null?void 0:a.players)==null?void 0:o[t.player])==null?void 0:c.commanderId,h=u&&this.ents.get(u);if(!h)return;this._popText(h,"FATIGUE","#6a4c9c",.8),await Fr(this,220);return}case"attackDeclared":{const u=this.ents.get(t.attackerId),h=this.ents.get(t.targetId);if(!u||!h)return;const g=u.group.position,_=h.group.position;this._face(u,_.x,_.z),u.kind!=="emplacement"&&u.kind!=="commander"&&this._face(h,g.x,g.z);const m=Math.hypot(_.x-g.x,_.z-g.z)-u.radius-h.radius;if((u.range??1)>vo||m>vo+.2){const v=Fd(Wo[u.owner]??8947848),x=new Ot(new cr(.22,10,8),new Ie({color:v.clone().lerp(new wt(16777215),.3),toneMapped:!1})),y=new Ot(new an(.02,.16,1.4,6),new Ie({color:v,transparent:!0,opacity:.5,toneMapped:!1}));y.rotation.x=Math.PI/2,x.add(y),y.position.z=-.7,this.fx.add(x);const A=u.model.userData.height*.7,E=h.model.userData.height*.5,S=Math.min(4,Math.hypot(_.x-g.x,_.z-g.z)*.15),P=g.clone(),M=_.clone();await this._tween(240,T=>{const N=new D().lerpVectors(P,M,T);N.y=A+(E-A)*T+Math.sin(T*Math.PI)*S,x.lookAt(N),x.position.copy(N)},un.lin),this.fx.remove(x),Xn(x)}else{const v=g.x,x=g.z,y=Math.max(.01,Math.hypot(_.x-v,_.z-x)),A=Math.min(.9,Math.max(0,m)+.3)/y;await this._tween(130,E=>u.group.position.set(v+(_.x-v)*A*E,0,x+(_.z-x)*A*E),un.inOut),this._tween(170,E=>u.group.position.set(v+(_.x-v)*A*(1-E),0,x+(_.z-x)*A*(1-E)))}return}case"damageDealt":case"healed":{const u=this.ents.get(e);if(!u)return;const h=t.type==="healed",g=t.amount??0;u.hp=h?Math.min(u.maxHp,u.hp+g):u.hp-g,this._drawLabel(u),this._popText(u,`${h?"+":"-"}${g}`,h?"#1f9a45":"#d8261a",1);const _=h?4259712:16724e3;await this._tween(220,m=>{this._flash(u,_,(1-m)*.9),h||(u.model.position.x=Math.sin(m*30)*.08*(1-m))},un.lin),this._flash(u,_,0),u.model.position.x=0;return}case"statusApplied":case"modApplied":{const u=this.ents.get(e);if(!u)return;let h;if(t.type==="statusApplied")h=String(t.status??t.statusType??t.kind??t.name??"status").toUpperCase();else{const g=t.amount??((l=t.mod)==null?void 0:l.amount)??0;h=`${g>=0?"+":""}${g} ${String(t.stat??((d=t.mod)==null?void 0:d.stat)??"").toUpperCase()}`,(t.stat??((f=t.mod)==null?void 0:f.stat))==="atk"&&(u.atk+=g,this._drawLabel(u))}this._popText(u,h,"#3a3f8f",.75),await Fr(this,160);return}case"areaEffect":{const u=Fd(t.tint,t.owner!=null?Wo[t.owner]:16742960),h={x:t.x,z:t.z,radius:t.radius??2,angle:t.angle??60,length:t.length??6,width:t.width??1.5,dir:Dv(t.dir)},g=t.shape||"circle",_=new Ie({color:u,transparent:!0,opacity:.5,depthWrite:!1,toneMapped:!1}),m=new Ie({color:u.clone().multiplyScalar(.75),transparent:!0,opacity:.9,depthWrite:!1,toneMapped:!1}),p=new se;p.add(zd(g,h,_),Bd(g,h,m,.18)),this.fx.add(p);const v=x=>{const y=.25+.75*Math.min(1,x*1.6);for(const A of p.children)g==="circle"?A.scale.set(y,1,y):A.scale.setScalar(y),A.position.y=.04;_.opacity=.5*(x<.6?1:1-(x-.6)/.4),m.opacity=.9*(x<.6?1:1-(x-.6)/.4)};this._tween(520,v,un.lin).then(()=>{this.fx.remove(p),Xn(p)}),await Fr(this,300);return}case"entityDied":{const u=this.ents.get(t.id);if(!u)return;await this._tween(300,h=>{u.group.scale.setScalar(1-.75*h),u.model.rotation.z=h*.6,u.group.position.y=-.2*h,this._fade(u,1-h)},un.inOut),this._removeEntity(t.id);return}case"wellCaptured":{const u=this.wells.get(t.wellId);if(!u)return;u.setOwner(t.owner??null),await this._tween(320,h=>u.pulse(h),un.out);return}default:return}}_popText(t,e,i,s){const r=So(e,i,72),a=t.model.userData.height+(t.label.visible?t.label.scale.y+.3:.9);r.scale.multiplyScalar(s*.9);const o=r.scale.clone();r.position.set(t.group.position.x,a,t.group.position.z),this.fx.add(r),this._tween(750,c=>{r.position.y=a+c*1.4;const l=c<.15?.6+c/.15*.6:1.2-Math.min(.2,c-.15);r.scale.set(o.x*l,o.y*l,1),r.material.opacity=c<.6?1:1-(c-.6)/.4},un.lin).then(()=>{this.fx.remove(r),Xn(r)})}_dust(t,e,i,s){const r=new Ie({color:s,transparent:!0,opacity:.6,depthWrite:!1}),a=new Ot(new Qn(.85,1,40),r);a.rotation.x=-Math.PI/2,a.position.set(t,.04,e),this.fx.add(a),this._tween(420,o=>{a.scale.setScalar(i*(1+o*1.5)),r.opacity=.6*(1-o)}).then(()=>{this.fx.remove(a),Xn(a)})}pick(t){const e=this.canvas.getBoundingClientRect(),i=new Mt((t.clientX-e.left)/e.width*2-1,-((t.clientY-e.top)/e.height)*2+1);this._raycaster.setFromCamera(i,this.camera);const s=this._raycaster.intersectObjects([...this.ents.values()].map(c=>c.pick),!1),r=new D,a=this._raycaster.ray.intersectPlane(new ui(new D(0,1,0),0),r);let o=s.length?s[0].object.userData.entityId:null;if(a){let c=1/0;for(const l of this.ents.values()){const d=Math.hypot(l.group.position.x-r.x,l.group.position.z-r.z)-l.radius;d<.15&&d<c&&(c=d,o=l.id)}}return{point:a?{x:r.x,z:r.z}:null,entityId:o}}setHighlights(t={}){var l,d,f,u,h,g,_,m,p;this.highlights=t||{};for(const v of[...this.hl.children])this.hl.remove(v),v.userData.ghost||Xn(v);const e=(v,x)=>new Ie({color:v,transparent:!0,opacity:x,depthWrite:!1,toneMapped:!1}),i=v=>(v.traverse(x=>{x.material&&(x.material.depthTest=!1,x.renderOrder=6)}),v),s=(v,x,y,A,E,S=0,P=.06)=>{const M=new se;if(S){const T=Math.max(12,Math.round(y*S));for(let N=0;N<T;N++)M.add(new Ot(new Qn(y-A/2,y+A/2,4,1,N/T*Math.PI*2,Math.PI*2/T*.55),E))}else M.add(new Ot(new Qn(y-A/2,y+A/2,72),E));return M.children.forEach(T=>T.rotation.x=-Math.PI/2),M.position.set(v,P,x),this.hl.add(M),M},r=(v,x,y,A,E=.035)=>{const S=new Ot(new on(y,64),A);return S.rotation.x=-Math.PI/2,S.position.set(v,E,x),this.hl.add(S),S},a=(v,x,y,A,E=.09)=>{const S=new se;for(const P of[Math.PI/4,-Math.PI/4]){const M=new Ot(new kn(y,y*.22),A);M.rotation.set(-Math.PI/2,0,P),S.add(M)}return S.position.set(v,E,x),this.hl.add(S),S};if(t.deployZone&&Number.isFinite(t.deployZone.x)){const{owner:v,x}=t.deployZone,y=v===0?Bt.minX:Bt.maxX,A=Math.abs(x-y),E=Ln(v);if(A>.001){const S=new Ot(new kn(A,Bt.maxZ-Bt.minZ),e(E,.085));S.rotation.x=-Math.PI/2,S.position.set((x+y)/2,.026,0),this.hl.add(S)}this.hl.add(Ni([{x,z:Bt.minZ},{x,z:Bt.maxZ}],.16,e(E,.85),.033))}if((d=(l=t.reach)==null?void 0:l.cells)!=null&&d.length){const v=t.reach.step,x=v/2,y=new Float32Array(t.reach.cells.length*18);t.reach.cells.forEach((S,P)=>{const M=S.x-x,T=S.x+x,N=S.z-x,V=S.z+x,nt=P*18;y.set([M,0,N,M,0,V,T,0,V,M,0,N,T,0,V,T,0,N],nt)});const A=new Fe;A.setAttribute("position",new _n(y,3));const E=new Ot(A,e(3108822,.13));E.position.y=.03,this.hl.add(E)}if(t.moveRing){const{x:v,z:x,radius:y}=t.moveRing;t.reach||r(v,x,y,e(3108822,.1)),s(v,x,y,.1,e(3108822,t.reach?.45:.85),t.reach?2.5:0)}for(const v of[t.rangeRing,...t.rangeRings||[]])v&&s(v.x,v.z,v.radius,.12,e(2830136,.7),2.2,.065);if(t.selectedId!=null&&this.ents.has(t.selectedId)){const v=this.ents.get(t.selectedId),x=v.group.position;s(x.x,x.z,v.radius+.3,.16,e(1777188,.95)).userData.pulse=!0,s(x.x,x.z,v.radius+.55,.06,e(1777188,.5),6)}for(const v of t.targets||[]){const x=this.ents.get(v);if(!x)continue;const y=x.group.position,A=s(y.x,y.z,x.radius+.35,.2,e(15770624,.95));A.userData.pulse=!0;for(let E=0;E<4;E++){const S=new Ot(new kn(.16,.55),e(15770624,.95)),P=E*Math.PI/2+Math.PI/4,M=x.radius+.7;S.rotation.set(-Math.PI/2,0,-P+Math.PI/2),S.position.set(Math.cos(P)*M,0,Math.sin(P)*M),A.add(S)}}for(const v of t.invalid||[]){const x=this.ents.get(v.id);if(!x)continue;const y=x.group.position,A=Iv[v.code]??9080729,E=e(A,.9);s(y.x,y.z,x.radius+.3,.12,E,5),a(y.x+(x.radius+.45)*.7,y.z+(x.radius+.45)*.7,.5,E)}if((f=t.area)!=null&&f.spec){const{spec:v,origin:x,point:y}=t.area,A=x||y,E=y||x;if(A&&E){const S=v.shape||"circle",P=S==="circle"?{x:E.x,z:E.z,radius:v.radius}:{x:A.x,z:A.z,angle:v.angle,length:v.length,width:v.width,dir:Math.atan2(E.z-A.z,E.x-A.x)},M=zd(S,P,e(16738842,.22));M.position.y=.045,this.hl.add(M);const T=Bd(S,P,e(14700554,.9),.14);T.position.y=.055,this.hl.add(T),S==="circle"&&r(E.x,E.z,.15,e(14700554,.9),.06)}}if(((h=(u=t.path)==null?void 0:u.points)==null?void 0:h.length)>=2){const v=t.path.points,x=t.path.ok===!1?14168112:3108822,y=e(x,.95);this.hl.add(i(Ni(v,.14,y,.08)));for(const A of v.slice(1,-1))i(r(A.x,A.z,.14,y,.085));if(t.path.label){const A=v[v.length-1],E=So(t.path.label,t.path.ok===!1?"#b0301f":"#1d3f8a",56);E.scale.multiplyScalar(1),E.position.set(A.x,.6,A.z),E.center.set(.5,-.4),this.hl.add(E)}}if((g=t.sight)!=null&&g.from&&((_=t.sight)!=null&&_.to)){const{from:v,to:x,cut:y}=t.sight;if(y){const A=e(14168112,.95);this.hl.add(i(Ni([v,y],.12,A,.09))),this.hl.add(i(Ni([y,x],.08,e(14168112,.45),.09,[.3,.25]))),i(a(y.x,y.z,.9,A,.1))}else this.hl.add(i(Ni([v,x],.12,e(3123279,.9),.09)))}(m=t.passive)!=null&&m.length&&this._passiveRings(t.passive,e);const o=t.ghosts||(t.ghost&&t.ghost.x!=null?[t.ghost]:[]),c=((p=this.state)==null?void 0:p.active)??0;o.forEach((v,x)=>{var M;const y=this._def(v.defId),A=((M=y==null?void 0:y.stats)==null?void 0:M.radius)??.6,E=`${v.defId}|${c}`;let S=this._ghosts[x];if(!S||S.userData.key!==E){S&&Dd(S);const T=(y==null?void 0:y.model)||"pawn";S=Id(T,c,A,{commander:(y==null?void 0:y.kind)==="commander",figure:Ld(T)?1:Od[y==null?void 0:y.kind]??1}),S.userData.key=E,S.userData.ghost=!0,S.traverse(N=>{N.isMesh&&(N.material.transparent=!0,N.material.opacity=.5,N.material.depthWrite=!1,N.castShadow=!1)}),this._ghosts[x]=S}const P=v.valid===!1?14168112:3123279;S.traverse(T=>{T.isMesh&&(T.material.emissive.setHex(P),T.material.emissiveIntensity=.35)}),S.rotation.y=v.rot??this._facing(c),S.position.set(v.x,.05,v.z),this.hl.add(S),r(v.x,v.z,A+.15,e(P,.18)),s(v.x,v.z,A+.15,.12,e(P,.9))})}_passiveRings(t,e){this._pGeo??(this._pGeo=new Map),this._pLbl??(this._pLbl=new Map);const i=(h,g,_)=>{const m=`${h}|${g}|${_}`;let p=this._pGeo.get(m);return p||(p=Uv(h,.075,g,_==null?.55:.4,_??0),p.userData.shared=!0,this._pGeo.set(m,p)),p},s=new Map,r=(h,g)=>{const _=s.get(h+g)??0;s.set(h+g,_+1);const m=`${h}|${g}|${_}`;let p=this._pLbl.get(m);return p||(p=So(h,g,64),p.userData.ghost=!0,p.scale.multiplyScalar(.95),this._pLbl.set(m,p)),p},a=Math.sin(this.cam.yaw),o=-Math.cos(this.cam.yaw),c=new Map,l=new Map;for(const h of t){if(!(h.radius>0)||!Number.isFinite(h.x)||!Number.isFinite(h.z))continue;const g=`${h.x.toFixed(2)}|${h.z.toFixed(2)}`,_=`${g}|${h.radius}`;c.has(_)||c.set(_,[]),c.get(_).push(h),l.has(g)||l.set(g,[]),l.get(g).push(h)}for(const h of c.values()){const{x:g,z:_,radius:m}=h[0],p=Math.max(16,Math.round(m*7)),v=h.filter(x=>!x.labelOnly);v.forEach((x,y)=>{const A=(Br[x.side]||Br.any).ring,E=new Ot(v.length>1?i(m,p,y/v.length):i(m,p,null),e(A,.95));E.rotation.x=-Math.PI/2,E.position.set(g,.07+y*.002,_),E.renderOrder=2,this.hl.add(E);const S=new Ot(new on(m,64),e(A,.035));S.rotation.x=-Math.PI/2,S.position.set(g,.032,_),this.hl.add(S)})}const d=-Math.cos(this.cam.yaw),f=-Math.sin(this.cam.yaw),u=(h,g)=>(new D(h,.1,g).project(this.camera).x+1)/2;for(const h of l.values()){const g=h.filter(S=>S.label).sort((S,P)=>P.radius-S.radius);if(!g.length)continue;const{x:_,z:m}=h[0],p=Math.max(...h.map(S=>S.radius))+.3,v=g.length,x=g.map(S=>r(S.label,(Br[S.side]||Br.any).text)),y=Math.max(...x.map(S=>S.scale.x)),A=(S,P,M,T)=>{const N=u(S,P),V=u(S+M*y,P+T*y);return Math.min(N,V)>.21&&Math.max(N,V)<.79};let E="top";A(_+a*p,m+o*p,a,o)?E="right":A(_-a*p,m-o*p,-a,-o)&&(E="left"),x.forEach((S,P)=>{if(E==="top")S.center.set(.5,-.05-(v-1-P)),S.position.set(_+d*(p-.3),.1,m+f*(p-.3));else{S.center.set(E==="right"?0:1,.5-((v-1)/2-P));const M=E==="right"?p:-p;S.position.set(_+a*M,.1,m+o*M)}this.hl.add(S)})}}dispose(){var t;cancelAnimationFrame(this._raf);for(const[e,i,s,r]of this._on)e.removeEventListener(i,s,r);window.removeEventListener("resize",this._resize),(t=this._ro)==null||t.disconnect(),Xn(this.scene),this.renderer.dispose()}}function Vs(n,t,e,i,s,r){n.beginPath(),n.moveTo(t+r,e),n.arcTo(t+i,e,t+i,e+s,r),n.arcTo(t+i,e+s,t,e+s,r),n.arcTo(t,e+s,t,e,r),n.arcTo(t,e,t+i,e,r),n.closePath()}const kv=[["main1","Main"],["combat","Combat"],["main2","Main"],["end","End"]],Ov={ashen:"Ashen Covenant",brass:"Brass Foundry"},Gd={w0:"centre",w1:"north",w2:"south"},Vd={unit:"Unit",spell:"Spell",emplacement:"Emplacement",commander:"Commander",artifact:"Artifact"},Wd={stun:"stunned",burn:"burning",shield:"shielded"},Fv={main1:"first main phase",combat:"combat",main2:"second main phase"},$d={rush:"Arrives with full AP: can move and attack the turn it lands.",guard:"An enemy that could hit this guard must hit it before anything of ours within 3 spans of it.",flying:"Moves in a straight line over obstacles, walls and bases.",blocker:"Blocks movement and line of sight, like a wall.",conduit:'Your spells marked "conduit" can be cast from here instead of your commander.',ranged:"Attacks from a distance; ranged attacks take no strike-back."},di={w:124,pad:12,gap:14,overhang:10,maxStep:132,zone:{rest:84,tuck:46,ext:238}},Qt=n=>String(n??"").replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),zi=n=>Number.isInteger(n)?String(n):(+n).toFixed(1),Ze=n=>`${zi(n)} span${n===1?"":"s"}`,Mn=(n,t)=>`${n} ${t}${n===1?"":"s"}`;function Xd(n,t,e){const i=document.createElement(n);return t&&(i.className=t),e!=null&&(i.innerHTML=e),i}function zv(n){return n?n.shape==="circle"?`circle, radius ${Ze(n.radius)}`:n.shape==="cone"?`${zi(n.angle)}° cone, ${Ze(n.length)} long`:n.shape==="line"?`line ${zi(n.length)} × ${Ze(n.width)}`:n.shape:""}function aa(n){if(!n)return"";if(n.facing)return"a facing point";const t=n.type==="unit"?`${n.filter&&n.filter!=="any"?n.filter+" ":""}${n.kind&&n.kind!=="unit"?n.kind:"unit"}`:"point",e=n.range!=null?` within ${Ze(n.range)}`:"";return`${t}${e}${n.area?" · "+zv(n.area):""}`}const Bv=n=>!n.facing&&(n.los??n.type==="unit"),Hv=n=>{var t,e;return((t=n.area)==null?void 0:t.shape)==="cone"||((e=n.area)==null?void 0:e.shape)==="line"};function qd(n,t=null){const e=[];t!=null&&t.deployMode&&["unit","emplacement","artifact"].includes(n.kind)&&(t.deployMode(n)==="line"?e.push({icon:"❙",cls:"cf-ic-deploy",title:"Deploys anywhere at or behind your commander's line (across the whole table). Walk your commander forward to deploy further up."}):e.push({icon:"◌",cls:"cf-ic-deploy",title:`Placed within ${Ze(t.RULES.deployRange)} of your commander, in any direction.`}));const i=n.kind==="spell"?n.targets||[]:[];n.kind==="spell"&&i.length&&(i.some(Bv)?e.push({icon:"◎",cls:"cf-ic-direct",title:"Direct: needs line of sight from your commander to the target (walls and obstacles block it)."}):i.some(Hv)?e.push({icon:"◎",cls:"cf-ic-direct",title:"Direct: the cone or line only hits what its origin can see (walls and obstacles shadow it)."}):e.push({icon:"⌒",cls:"cf-ic-indirect",title:"Indirect: lobbed over walls and obstacles, no line of sight needed."})),i.some(s=>s.origin==="conduit")&&e.push({icon:"✦",title:"Conduit: can be cast from your commander or any of your conduit units, whichever reaches."}),(i.some(s=>s.facing)||(n.effects||[]).some(s=>s.formation==="line"))&&e.push({icon:"═",title:"Wall: pick where it stands, then which way it faces."});for(const s of i)for(const r of[].concat(s.cond??[]))r==="damaged"?e.push({icon:"♥",title:"Target must be damaged."}):r==="engaged"?e.push({icon:"⚔",title:"Target must be engaged in melee."}):r!=null&&r.nearAllyKind&&e.push({icon:"◈",title:`Target must be within ${Ze(r.within??0)} of one of your ${r.nearAllyKind}s.`});for(const s of n.requires||[])s.type==="commanderNotEngaged"?e.push({icon:"⛨",cls:"cf-ic-req",title:"Requires: your commander is not engaged."}):s.type==="allyDiedThisTurn"?e.push({icon:"✝",cls:"cf-ic-req",title:"Requires: one of your units died this turn."}):s.type==="controls"?e.push({icon:`${s.min??1}×`,cls:"cf-ic-req",title:`Requires: you control ${Mn(s.min??1,s.kind||"unit")}${s.defId?" of that type":""}.`}):s.type==="wellsHeld"?e.push({icon:`◉${s.min??1}`,cls:"cf-ic-req",title:`Requires: you hold ${Mn(s.min??1,"well")}.`}):s.type==="phase"&&e.push({icon:s.phase==="combat"?"C":"M",cls:"cf-ic-req",title:`Only in ${Fv[s.phase]||s.phase}.`});return e}function Gv(n,{mine:t=!0,captureRadius:e=2.5,getDef:i=null}={}){var u;if(!n||!["unit","emplacement","artifact","commander"].includes(n.kind))return[];const s=[],r=(h,g)=>({ally:"ally",self:"ally",enemy:"enemy",any:"any",all:"any"})[h||g]||"any",a=h=>h==="ally"?t?"Your units":"Their units":h==="enemy"?t?"Enemies":"Your units":"All units",o=h=>`${h>=0?"+":"−"}${Math.abs(h)}`,c=h=>h.keyword?h.keyword:h.set!=null?`${h.stat} = ${h.set}`:`${o(h.amount??0)} ${h.stat}`,l=h=>{var _;const g=h.op??h.type;if(g==="damage")return`${h.amount} dmg`;if(g==="heal")return h.to==="self"?`heals itself ${h.amount}`:`heal ${h.amount}`;if(g==="ap")return`${o(h.amount??0)} AP`;if(g==="status")return`${h.type??h.status??"status"}`;if(g==="summon"){let m=null;try{m=(_=i==null?void 0:i(h.unit))==null?void 0:_.name}catch{}return`raise a ${m||"token"}`}return g==="mod"?c(h):g||"effect"},d=h=>h.on==="turnStart"||h.on==="turnEnd",f=h=>d(h)?(h.who||"self")==="enemy"?t?" on their turn":" on your turn":(h.who||"self")==="any"?" every turn":t?" on your turn":" on their turn":"";for(const h of n.auras||[]){if(h.radius==null)continue;const g=r(h.filter,"ally");s.push({radius:h.radius,side:g,label:`${a(g)} ${(h.mods||[]).map(c).join(", ")}`})}for(const h of n.triggers||[]){if(h.within!=null){const g=r(h.who,"any"),_=(h.effects||[]).map(l).join(", "),m=h.on==="died"?`${g==="any"?"A":g==="ally"?t?"Your":"Their":t?"Enemy":"Your"} ${h.kind||"unit"} dies here`:h.on;s.push({radius:h.within,side:g,label:`${m}: ${_}`})}if(!((h.who||"self")==="self"&&!d(h)))for(const g of h.effects||[]){const _=g.to;if(((u=_==null?void 0:_.area)==null?void 0:u.shape)!=="circle"||_.at!=="self")continue;const m=r(_.filter,"enemy");s.push({radius:_.area.radius,side:m,label:`${a(m)} ${l(g)}${f(h)}`})}}return n.kind==="artifact"&&s.push({radius:n.captureRadius??e,side:"capture",label:"Capture zone"}),s}const Yd=n=>n.map(t=>`<span class="cf-ic ${t.cls||""}" title="${Qt(t.title)}">${Qt(t.icon)}</span>`).join("");class Vv{constructor(t,{engine:e,getCard:i,isHumanTurn:s}){this.root=t,this.E=e,this.getCard=i,this.isHumanTurn=s||(a=>{var o;return((o=a.controllers)==null?void 0:o[a.active])!=="ai"}),this.mode=null,this.cb={},this.state=null,this.sel={cardUid:null,entityId:null},this.inspectId=null,this.interactive=!1,this.lastLog=null,this.stackEls=new Map,t.classList.add("cf-hud"),t.innerHTML="";const r=(a,o)=>t.appendChild(Xd("div",a,o));this.elTurn=r("cf-turn"),this.elP=[r("cf-player cf-p0"),r("cf-player cf-p1")],this.elInspect=r("cf-panel cf-inspect cf-hidden"),this.elFeed=r("cf-panel cf-feed",'<div class="cf-title">Stack &amp; log</div><div class="cf-feed-list"></div>'),this.elFeedList=this.elFeed.querySelector(".cf-feed-list"),this.elMana=r("cf-panel cf-mana"),this.elHand=r("cf-hand"),this.elHandNote=r("cf-handnote cf-hidden"),this.elPrompt=r("cf-prompt cf-hidden"),this.elToast=r("cf-toast cf-hidden"),this.elCtl=r("cf-panel cf-turnctl",`<div class="cf-phases"></div>
       <div class="cf-btnrow"><button class="cf-next" title="Next phase (Space)">Next <kbd>Space</kbd></button>
       <button class="cf-end" title="End turn (E)">End turn <kbd>E</kbd></button></div>`),this.elPhases=this.elCtl.querySelector(".cf-phases"),this.elPhases.innerHTML=[["draw","Draw"],...kv].map(([a,o])=>`<span data-ph="${a}">${o}</span>`).join("<i>›</i>"),this.btnNext=this.elCtl.querySelector(".cf-next"),this.btnEnd=this.elCtl.querySelector(".cf-end"),this.elHint=r("cf-hint","Click select · Right-click / Esc cancel · 1-7 cards<br>Right-drag orbit · Wheel zoom · WASD pan"),this.elBanner=r("cf-banner cf-hidden"),this.elOver=r("cf-over cf-hidden"),t.addEventListener("mousedown",a=>{a.target.closest("button")&&a.preventDefault()}),this.btnNext.onclick=()=>{var a,o;return(o=(a=this.cb).onNext)==null?void 0:o.call(a)},this.btnEnd.onclick=()=>{var a,o;return(o=(a=this.cb).onEndTurn)==null?void 0:o.call(a)},this.handExt=!1,this.handHot=-1,this._handX=null,this._handCards=[],this._handArmed=!0,this.elHand.addEventListener("mousemove",a=>this._handPointer(a.clientX)),this.elHand.addEventListener("mouseleave",()=>this._handPointer(null)),this.elHand.addEventListener("click",a=>{var l,d;const o=this._handIndex(a.clientX),c=this._handCards[o];c&&((d=(l=this.cb).onCard)==null||d.call(l,c.uid,o))}),this._onResize=()=>{this._handHtml=null,this.state&&this.renderHand()},window.addEventListener("resize",this._onResize),this.elInspect.addEventListener("click",a=>{var c,l;const o=a.target.closest("button[data-ab]");o&&!o.disabled&&((l=(c=this.cb).onAbility)==null||l.call(c,o.dataset.unit,+o.dataset.ab))})}on(t){Object.assign(this.cb,t)}setMode(t){this.mode=t?{canAct:!!t.canAct&&!t.spectator,viewSeat:t.viewSeat??null,spectator:!!t.spectator,names:t.names||null}:null,this.state&&this.update(this.state)}canAct(t=this.state){return this.mode?this.mode.canAct:this.isHumanTurn(t)}def(t){try{return this.getCard(t)||null}catch{return null}}cardName(t){var e;return((e=this.def(t))==null?void 0:e.name)||t}ent(t){var e;return this.state&&t!=null&&(this.state.entities[t]||((e=this.state.dead)==null?void 0:e[t]))||null}entName(t){const e=this.ent(t);return e?this.cardName(e.defId):"something"}deckName(t){var s,r,a,o;const e=this.state.players[t].deckId;let i;try{i=(o=(a=(r=(s=this.E).getRegistry)==null?void 0:r.call(s).DECKS)==null?void 0:a[e])==null?void 0:o.name}catch{}return i||Ov[e]||e[0].toUpperCase()+e.slice(1)}ctrl(t){var e;return((e=this.state.controllers)==null?void 0:e[t])||"human"}hotseat(){return!this.mode&&this.ctrl(0)==="human"&&this.ctrl(1)==="human"}who(t){var i;const e=this.mode;return e?(i=e.names)!=null&&i[t]?e.names[t]:e.viewSeat==null||e.spectator?`Player ${t+1}`:t===e.viewSeat?"You":this.ctrl(t)==="ai"?"AI":"Opponent":this.hotseat()?`Player ${t+1}`:this.ctrl(t)==="ai"?"AI":"You"}viewer(t=this.state){if(this.mode)return this.mode.viewSeat;if(this.isHumanTurn(t))return t.active;const e=(t.controllers||[]).indexOf("human");return e>=0?e:0}tag(t,e){return`<b class="cf-o${t}">${Qt(e)}</b>`}etag(t){const e=this.ent(t);return e?this.tag(e.owner,this.entName(t)):"something"}ptag(t){return this.tag(t,this.deckName(t))}update(t){const e=t!==this.state;this.state=t,e&&(this.lastLog=null,this.elFeedList.innerHTML="",this.stackEls.clear()),this.consumeLog(e),this.renderTurn(),this.renderPlayers(),this.renderMana(),this.renderPhases(),this.renderHand(),this.renderInspect(),this.renderOver()}setInteractive(t){t!==this.interactive&&(this.interactive=t,this.renderHand(),this.renderInspect(),this.renderPhases())}setSelection(t){const e={cardUid:t.cardUid??null,entityId:t.entityId??null};if(e.cardUid===this.sel.cardUid&&e.entityId===this.sel.entityId)return;const i=e.cardUid!==this.sel.cardUid&&e.cardUid!=null;this.sel=e,i&&this.tucked&&this._dropHand(),this.renderHand(),this.renderInspect()}setTuck(t){!!t!=!!this.tucked&&(this.tucked=!!t,this.tucked&&this._dropHand(),this._applyHand())}_dropHand(){this.handExt&&(this.handExt=!1,this.handHot=-1,this._handArmed=this._handX==null)}_handIndex(t){const e=this._handCards.length,i=this._handLayout;if(!e||t==null||!i)return-1;const s=this.elHand.getBoundingClientRect(),r=Math.round((t-(s.left+s.width/2))/(i.step||1)+(e-1)/2);return Math.max(0,Math.min(e-1,r))}_handPointer(t){this._handX=t,t==null&&(this._handArmed=!0);const e=t!=null&&this._handArmed&&this._handCards.length>0,i=e?this._handIndex(t):-1;e===this.handExt&&i===this.handHot||(this.handExt=e,this.handHot=i,this._applyHand())}_applyHand(){const t=this.elHand,e=this._handLayout,i=this.handExt?"ext":this.tucked?"tuck":"rest";t.classList.toggle("cf-ext",i==="ext"),t.classList.toggle("cf-tuck",i==="tuck"),e&&(t.style.height=`${di.zone[i]}px`),t.querySelectorAll(".cf-card").forEach((s,r)=>s.classList.toggle("cf-hot",this.handExt&&r===this.handHot)),t.dataset.hot=this.handExt?String(this.handHot):""}_layoutHand(t){const e=window.innerWidth,i=e/2,s=this.elMana.getBoundingClientRect(),r=this.elCtl.getBoundingClientRect(),a=s.width?s.right:0,o=r.width?r.left:e,c=Math.max(di.w,Math.min(i-a,o-i)-di.gap-di.overhang),l=t>1?Math.max(36,Math.min(di.maxStep,(2*c-di.w)/(t-1))):0;return{step:l,width:(t-1)*l+di.w+2*di.pad}}setInspect(t){t!==this.inspectId&&(this.inspectId=t,this.renderInspect())}setNextHint(t){this.btnNext.classList.toggle("cf-pulse",!!t)}setPrompt(t){t!==this._prompt&&(this._prompt=t,this.elPrompt.innerHTML=t||"",this.elPrompt.classList.toggle("cf-hidden",!t))}flash(t){this.elToast.textContent=t,this.elToast.classList.remove("cf-hidden","cf-toast-in"),this.elToast.offsetWidth,this.elToast.classList.add("cf-toast-in"),clearTimeout(this._toastT),this._toastT=setTimeout(()=>this.elToast.classList.add("cf-hidden"),1900)}banner(t,e){const i=this.elBanner;i.innerHTML=`<span class="cf-o${e}">${Qt(t)}</span>`,i.classList.remove("cf-hidden","cf-show"),i.offsetWidth,i.classList.add("cf-show"),clearTimeout(this._bannerT),this._bannerT=setTimeout(()=>i.classList.add("cf-hidden"),1300)}renderTurn(){const t=this.state,e=t.active,i=this.mode;let s="";t.winner==null&&i&&(i.spectator?s='<span class="cf-badge">Spectating</span>':i.canAct||(s=`<span class="cf-badge">${i.viewSeat!=null&&e!==i.viewSeat?"Their turn":"Waiting"}</span>`)),this.elTurn.innerHTML=t.winner!=null?"Game over":`Turn ${t.turn} · ${this.ptag(e)} <span class="cf-dim">(${Qt(this.who(e))})</span>${s}`}renderPlayers(){var e;const t=this.state;for(const i of[0,1]){const s=t.players[i],r=t.entities[s.commanderId],a=r?this.E.getStats(t,r.id).maxHp:((e=this.ent(s.commanderId))==null?void 0:e.maxHp)||1,o=r?r.hp:0,c=t.wells.filter(f=>f.owner===i).length,l=this.elP[i];l.classList.toggle("cf-active",t.active===i&&t.winner==null);const d=s.library.length;l.innerHTML=`
        <div class="cf-pname"><i class="cf-dot cf-bg${i}"></i>${Qt(this.deckName(i))} <span class="cf-dim">${Qt(this.who(i))}</span></div>
        <div class="cf-hpline"><span>${Qt(this.entName(s.commanderId))}</span><span><b>${Math.max(0,o)}</b> / ${a} hp</span></div>
        <div class="cf-hpbar"><div class="cf-bg${i}" style="width:${Math.max(0,Math.min(100,o/a*100))}%"></div></div>
        <div class="cf-counts"><span title="Cards in hand">Hand <b>${s.hand.length}</b></span>
          <span title="Cards left in library${d?"":": empty, every draw now deals fatigue damage"}" class="${d?"":"cf-warn"}">Library <b>${d}</b></span>
          <span title="Wells held right now">Wells <b>${c}</b></span>
          <span title="Mana available">Mana <b>${s.mana}</b></span></div>`}}renderMana(){var A;const t=this.state,e=this.E,i=e.RULES,s=this.viewer()??t.active,r=t.players[s],a=E=>e.baseIncome?e.baseIncome(Math.max(0,E)):i.baseIncome,o=t.active===s,l=t.wells.filter(E=>(E.type??"mana")==="mana").filter(E=>E.owner===s).length,d=a((r.turnsTaken??1)-1),f=Math.max(0,r.income-d),u=a(r.turnsTaken??0),h=u+i.perWell*l,g=Math.max(r.income,r.mana);let _="";for(let E=0;E<g;E++)_+=`<i class="${E<r.mana?"cf-on":""}"></i>`;const m=t.wells.map(E=>{const S=E.type==="archive",P=`${S?"Archive":"Mana"} well (${Gd[E.id]||E.id}): ${E.owner==null?"neutral":"held by "+this.deckName(E.owner)}. ${S?"Its holder draws 1 extra card at turn start.":`+${i.perWell} mana at its holder's turn start.`}`;return`<i class="cf-well ${S?"cf-archive":""} ${E.owner==null?"":"cf-bg"+E.owner}" title="${Qt(P)}"></i>`}).join(""),p=t.wells.find(E=>E.type==="archive"),v=p?p.owner==null?"Archive neutral — hold it for +1 card a turn":p.owner===s?"<b>Archive held</b>: +1 card at your turn start":`Archive held by ${this.ptag(p.owner)}: +1 card for them`:"",x=r.library.length,y=x?x<=3?`<div class="cf-income cf-warn">Library: ${Mn(x,"card")} left</div>`:"":`<div class="cf-income cf-fatigue">Library empty: each draw deals fatigue to your commander (next: <b>${(r.fatigue??0)+1}</b>)</div>`;this.elMana.innerHTML=`
      <div class="cf-manarow"><span class="cf-big">${o?r.mana:0}</span><span class="cf-dim">/ ${r.income} mana${s!==((A=this.mode)==null?void 0:A.viewSeat)&&this.mode?" · "+Qt(this.deckName(s)):""}</span><span class="cf-pips">${o?_:""}</span></div>
      <div class="cf-income" title="Base income grows by 1 every ${i.incomeEvery??2} of your turns, up to ${i.incomeCap??6}. Mana wells add ${i.perWell} each.">${r.turnsTaken?`Income ${r.income} = ${d} base + ${Mn(f,"well")}`:"No income yet: paid at the start of your turn"}</div>
      <div class="cf-income">${m} next turn: ${u} base + ${Mn(l,"well")} = <b>${h}</b> if held</div>
      ${v?`<div class="cf-income">${v}</div>`:""}${y}`}renderPhases(){const t=this.state;for(const i of this.elPhases.querySelectorAll("span"))i.classList.toggle("cf-cur",i.dataset.ph===t.phase);const e=this.interactive&&t.winner==null;this.btnNext.disabled=!e,this.btnEnd.disabled=!e,this.btnNext.firstChild.textContent=t.phase==="main2"?"End turn ":t.phase==="main1"?"To combat ":t.phase==="combat"?"To main ":"Next ",this.elCtl.classList.toggle("cf-ro",!!this.mode&&!this.mode.canAct)}cardStats(t){if(t.kind==="spell"){const s=(t.targets||[]).map(aa).join(", then ");return s?`<span>Target: ${Qt(s)}</span>`:"<span>No target</span>"}if(t.kind==="artifact")return"<span>No hp · captured, not killed</span>";const e=t.stats||{},i=[];return(e.atk||t.kind==="unit")&&i.push(["ATK",e.atk??0,"Attack"]),i.push(["HP",e.hp??1,"Hit points"]),t.kind==="unit"&&i.push(["MV",e.move??0,`Move ${Ze(e.move??0)} per AP`]),e.atk&&i.push(["RNG",e.range??1,`Range ${Ze(e.range??1)}, edge to edge`]),i.map(([s,r,a])=>`<span title="${Qt(a)}"><small>${s}</small>${zi(r)}</span>`).join("")}cardHtml(t,e,i,s,r,a,o){const c=this.def(t.defId)||{name:t.defId,kind:"spell",cost:"?"},l=e-(i-1)/2,d=`--x:${(l*o).toFixed(1)}px;--arc:${(l*l*3.5).toFixed(1)}px;--r:${(l*3.2).toFixed(2)}deg;--z:${e+1}`,f=(c.keywords||[]).map(_=>`<em title="${Qt($d[_]||_)}">${Qt(_)}</em>`).join(" "),u=Vd[c.kind]||c.kind,h=c.apCost?`<div class="cf-apcost" title="Also costs ${c.apCost} AP from your commander">${c.apCost}<small>AP</small></div>`:"",g=a&&s;return`<div class="cf-card cf-k-${c.kind}${g||!a?" cf-off":""}${r?" cf-sel":""}" data-uid="${t.uid}" data-i="${e}" style="${d}">
      <div class="cf-cost" title="Costs ${c.cost??"?"} mana">${c.cost??"?"}</div>${h}
      ${e<7?`<kbd class="cf-ckey" title="Press ${e+1} to pick this card">${e+1}</kbd>`:""}
      <div class="cf-cname">${Qt(c.name||t.defId)}</div>
      <div class="cf-ckind">${Qt(u)}<span class="cf-icons">${Yd(qd(c,this.E))}</span></div>
      <div class="cf-cstats">${this.cardStats(c)}</div>
      <div class="cf-ctext">${f?f+"<br>":""}${Qt(c.text||"")}</div>
      ${g?`<div class="cf-cerr">${Qt(s.text)}</div>`:""}
    </div>`}renderHand(){const t=this.state;if(!t)return;const e=this.viewer();if(e==null){this.elHand.innerHTML="",this._handHtml="",this._handCards=[],this.elHand.classList.add("cf-hidden"),this.elHandNote.innerHTML=`${this.ptag(0)} ${Mn(t.players[0].hand.length,"card")} in hand · ${this.ptag(1)} ${Mn(t.players[1].hand.length,"card")} in hand`,this.elHandNote.classList.remove("cf-hidden");return}this.elHandNote.classList.add("cf-hidden");const i=t.players[e].hand,s=this.interactive&&t.active===e&&t.winner==null,r=this._handLayout=this._layoutHand(i.length),a=i.map((o,c)=>this.cardHtml(o,c,i.length,s?this.E.castError(t,o.uid):null,o.uid===this.sel.cardUid,s,r.step)).join("");this._handCards=i,this.elHand.classList.toggle("cf-hidden",!i.length),this.elHand.classList.toggle("cf-waiting",!s),this.elHand.style.width=`${r.width}px`,a!==this._handHtml&&(this._handHtml=a,this.elHand.innerHTML=a),this.handExt&&(this.handHot=i.length?this._handIndex(this._handX):-1,i.length||(this.handExt=!1,this._handX=null,this._handArmed=!0)),this._applyHand()}renderInspect(){const t=this.state,e=this.inspectId??this.sel.entityId,i=t&&e!=null?t.entities[e]:null;if(this.elInspect.classList.toggle("cf-hidden",!i),!i)return;const s=this.E,r=this.def(i.defId)||{},a=s.getStats(t,i.id),o=r.stats||{},c=i.kind==="unit"||i.kind==="commander",l=(m,p,v,x)=>`<span title="${Qt(p)}"><small>${m}</small>${zi(v)}${x!=null&&v!==x?`<sup class="${v>x?"cf-up":"cf-down"}">${v>x?"+":""}${zi(v-x)}</sup>`:""}</span>`,d=i.kind==="artifact"?[]:[`<span title="Hit points"><small>HP</small>${zi(i.hp)}<span class="cf-dim">/${a.maxHp}</span></span>`,l("ATK","Attack",a.atk,o.atk??0),l("ARM","Armor: reduces attack damage (not spells)",a.armor,o.armor??0),c?l("MV",`Move: up to ${Ze(a.move)} per move (1 AP)`,a.move,o.move??0):"",a.atk>0?l("RNG",`Range: ${Ze(a.range)}, edge to edge`,a.range,o.range??s.RULES.defaultRange):""];if(c){const m=i.owner===t.active;d.push(`<span title="${m?"Action points left this turn: move 1, attack 1, abilities as listed":"Action points: refills at the start of its turn"}"><small>AP</small>${m?`${i.ap}<span class="cf-dim">/${a.ap}</span>`:a.ap}</span>`)}const f=[];if(c){const m=s.engagers?s.engagers(t,i):[];m.length&&f.push(`<div class="cf-eng" title="Within ${Ze(s.RULES.meleeRange)} of an enemy fighter: may only attack its engagers; moving away costs +${s.RULES.engagedMoveAp??1} AP">⚔ Engaged with ${m.map(p=>this.etag(p.id)).join(", ")}</div>`)}const u=a.keywords.map(m=>`<div class="cf-kw"><em>${Qt(m)}</em> ${Qt($d[m]||"")}</div>`).join(""),h=[];for(const m of i.statuses)h.push(`<em class="cf-st">${Wd[m.type]||m.type}${m.amount?" "+m.amount:""} · ${Mn(m.turns,"turn")}</em>`);for(const m of i.mods)m.keyword||h.push(`<em class="cf-mod">${m.set!=null?"="+m.set:(m.amount>0?"+":"")+m.amount} ${m.stat}${m.duration==="turn"?" (this turn)":""}</em>`);if(i.kind==="artifact"){const m=r.captureRadius??s.RULES.captureRadius??2.5;f.push(`<div class="cf-itext">Cannot be attacked or damaged. At the start of a player's turn it switches to them if one of their units is within ${Ze(m)} and none of its owner's are.</div>`)}const g=this.interactive&&i.owner===t.active&&t.winner==null,_=(r.abilities||[]).map((m,p)=>{var P,M;const v=g?s.abilityError(t,i.id,p):null,x=i.kind==="artifact"?0:m.ap??s.RULES.abilityAp??1,y=m.oncePerTurn&&((M=(P=i.usedAbilities)==null?void 0:P.includes)==null?void 0:M.call(P,p)),A=(m.targets||[]).map(aa).join(", then "),E=`<span class="cf-acost" title="${m.cost??0} mana">${m.cost??0}</span>${x?`<span class="cf-aap" title="${x} AP">${x}<small>AP</small></span>`:""}`,S=m.oncePerTurn?y?"used this turn":"once per turn":"repeatable";return`<button data-unit="${i.id}" data-ab="${p}" ${g&&!v?"":"disabled"}>
        ${E}<b>${Qt(m.name||"Ability "+(p+1))}</b> <span class="cf-dim">${S}</span>${Yd(qd({...m,kind:"spell"}).filter(T=>T.cls!=="cf-ic-direct"&&T.cls!=="cf-ic-indirect"))}
        <span class="cf-abtext">${Qt(m.text||"")}${A?` <span class="cf-dim">[${Qt(A)}]</span>`:""}</span>
        ${g&&v?`<span class="cf-aberr">${Qt(v.text)}</span>`:""}</button>`}).join("");this.elInspect.innerHTML=`
      <div class="cf-iname"><i class="cf-dot cf-bg${i.owner}"></i>${Qt(r.name||i.defId)}</div>
      <div class="cf-dim">${Vd[i.kind]||i.kind} · ${Qt(this.deckName(i.owner))}</div>
      ${d.length?`<div class="cf-istats">${d.join("")}</div>`:""}
      ${f.join("")}
      ${u?`<div class="cf-kws">${u}</div>`:""}
      ${h.length?`<div class="cf-tags">${h.join(" ")}</div>`:""}
      ${r.text&&r.kind!=="commander"?`<div class="cf-itext">${Qt(r.text)}</div>`:""}
      ${_?`<div class="cf-abs">${_}</div>`:""}`}renderOver(){const t=this.state,e=t.winner!=null;if(this.elOver.classList.toggle("cf-hidden",!e),!e)return;const i=t.winner,s=this.mode,r=s?s.viewSeat==null||s.spectator?`${this.deckName(i)} wins`:i===s.viewSeat?"Victory":"Defeat":this.hotseat()?`${this.who(i)} wins`:this.ctrl(i)==="human"?"Victory":"Defeat";this.elOver.innerHTML=`<div class="cf-overbox"><div class="cf-overtitle cf-o${i}">${Qt(r)}</div>
      <div>${Qt(this.deckName(i))} destroyed the enemy commander on turn ${t.turn}.</div>
      <button class="cf-rematch">${s!=null&&s.spectator?"Back":"Rematch"}</button></div>`,this.elOver.querySelector(".cf-rematch").onclick=()=>{var a,o;return(o=(a=this.cb).onRematch)==null?void 0:o.call(a)}}consumeLog(t){const e=this.state.log||[];let i=0;if(this.lastLog){const a=e.lastIndexOf(this.lastLog);i=a>=0?a+1:0}else if(t){const a=e.map(o=>o.type).lastIndexOf("turnStarted");i=Math.max(0,a)}const s=e.slice(i);e.length&&(this.lastLog=e[e.length-1]);let r=null;for(const a of s)a.type==="turnStarted"&&(r=a.player),this.feedEvent(a);for(;this.elFeedList.childElementCount>90;)this.elFeedList.firstChild.remove();if(this.elFeedList.scrollTop=this.elFeedList.scrollHeight,r!=null&&this.state.winner==null){const a=this.mode,o=a?a.viewSeat===r&&!a.spectator?"Your turn":`${this.deckName(r)} turn`:this.hotseat()?`${this.who(r)} — ${this.deckName(r)}`:this.ctrl(r)==="ai"?`${this.deckName(r)} turn`:"Your turn";this.banner(o,r)}}line(t,e=""){const i=Xd("div","cf-line "+e,t);return this.elFeedList.appendChild(i),this._draw=null,i}feedEvent(t){var s,r,a,o;const e=this.state,i=this.E.RULES;switch(t.type){case"turnStarted":this.line(`Turn ${t.turn} — ${this.ptag(t.player)}`,"cf-head"),this._income=t.player;break;case"manaChanged":if(this._income===t.player){this._income=null;const c=e.players[t.player],l=this.E.baseIncome?this.E.baseIncome(Math.max(0,(c.turnsTaken??1)-1)):i.baseIncome,d=Math.max(0,t.income-l);this.line(d<=e.wells.length?`+${t.income} mana (${l} base + ${Mn(d,"well")})`:`+${t.income} mana`,"cf-minor")}break;case"cardDrawn":if(t.burned){this.line(`${this.ptag(t.player)} burns a card (hand full)`,"cf-minor");break}if(((s=this._draw)==null?void 0:s.player)===t.player){this._draw.n++,this._draw.el.innerHTML=`${this.ptag(t.player)} draws ${this._draw.n} cards`;break}{const c=this.line(`${this.ptag(t.player)} draws a card`,"cf-minor");this._draw={player:t.player,n:1,el:c}}break;case"fatigue":this.line(`${this.ptag(t.player)} draws from an empty library: <b>${t.amount}</b> fatigue damage`,"cf-dmg");break;case"cardPlayed":this.line(`${this.ptag(t.player)} plays <b>${Qt(this.cardName(t.defId))}</b>`);break;case"stackPushed":{const c=t.item;let l;c.kind==="cast"?l=`${Qt(this.cardName(c.defId))}`:c.kind==="ability"?l=`${this.etag(c.sourceId)}: ${Qt(((o=(a=(r=this.def(c.defId))==null?void 0:r.abilities)==null?void 0:a[c.index])==null?void 0:o.name)||"ability")}`:l=`${this.etag(c.sourceId)} triggers`;const d=this.line(`<span class="cf-stk">▸</span> ${l}`,"cf-stack");this.stackEls.set(c.sid,d);break}case"stackResolved":{const c=this.stackEls.get(t.sid);c&&(c.classList.add("cf-done"),c.querySelector(".cf-stk").textContent="✓",this.stackEls.delete(t.sid));break}case"entitySpawned":e.turn>0&&t.kind!=="commander"&&this.line(`${this.etag(t.id)} enters`,"cf-minor");break;case"entityMoved":t.forced&&this.line(`${this.etag(t.id)} is ${t.teleport?"teleported":"shoved"}`,"cf-minor");break;case"attackDeclared":this.line(`${this.etag(t.attackerId)} attacks ${this.etag(t.targetId)}`);break;case"damageDealt":this.line(`${this.etag(t.targetId)} takes ${t.amount}${t.absorbed?` (${t.absorbed} shielded)`:""}`,"cf-dmg");break;case"healed":this.line(`${this.etag(t.targetId??t.id)} heals ${t.amount}`,"cf-heal");break;case"statusApplied":this.line(`${this.etag(t.targetId??t.id)} is ${Wd[t.status]||t.status}${t.turns?` (${Mn(t.turns,"turn")})`:""}`);break;case"modApplied":this.line(`${this.etag(t.targetId??t.id)} ${t.keyword?"gains "+Qt(t.keyword):`${t.amount>0?"+":""}${t.amount} ${Qt(t.stat)}`}${t.duration==="turn"?" this turn":""}`,"cf-minor");break;case"apChanged":this.line(`${this.etag(t.targetId)} ${t.amount>=0?"gains":"loses"} ${Mn(Math.abs(t.amount),"AP")} (now ${t.ap})`,"cf-minor");break;case"artifactCaptured":this.line(`${this.ptag(t.owner)} captures ${this.etag(t.id)}`);break;case"entityDied":this.line(`${this.etag(t.id)} ${t.kind==="artifact"?"is destroyed":"dies"}`,"cf-death");break;case"wellCaptured":{const c=e.wells.find(d=>d.id===t.wellId),l=`${Gd[t.wellId]||t.wellId} ${(c==null?void 0:c.type)==="archive"?"archive":"well"}`;this.line(t.owner==null?`The ${l} goes neutral`:`${this.ptag(t.owner)} holds the ${l}`,"cf-minor");break}case"stackCapped":this.line(`Stack stopped after ${t.cap} resolutions`,"cf-death");break;case"gameOver":this.line(`${this.ptag(t.winner)} wins!`,"cf-head");break}}}const Wv=n=>Number.isInteger(n)?String(n):(+n).toFixed(1),Hr=.5;class $v{constructor({canvas:t,view:e,engine:i,hud:s,dispatch:r,isHumanTurn:a}){this.canvas=t||e.canvas,this.view=e,this.E=i,this.hud=s,this.dispatch=r,this.isHumanTurn=a||(o=>{var c;return((c=o.controllers)==null?void 0:c[o.active])!=="ai"}),this.mode=null,this.state=null,this.ver=0,this.cache=new Map,this.pending=!1,this.tgt=null,this.selId=null,this.hover={point:null,entityId:null},this._listen(),s.on({onCard:o=>this.pickCard(o),onAbility:(o,c)=>this.pickAbility(o,c),onNext:()=>this.act({type:"nextPhase"}),onEndTurn:()=>this.act({type:"endTurn"})})}canActNow(t=this.state){return this.mode?this.mode.canAct&&!this.mode.spectator:this.isHumanTurn(t)}get locked(){const t=this.state;return!t||this.pending||this.view.busy||t.winner!=null||!this.canActNow(t)}setMode(t){this.mode=t?{canAct:!!t.canAct&&!t.spectator,viewSeat:t.viewSeat??null,spectator:!!t.spectator}:null,this.state&&this.setState(this.state)}setState(t){this.state=t,this.ver++,this.cache.clear();const e=t;this.selId&&!e.entities[this.selId]&&(this.selId=null),this.tgt&&((this.tgt.cardUid?!e.players[e.active].hand.some(s=>s.uid===this.tgt.cardUid):!e.entities[this.tgt.unitId])||!this.canActNow(e)||e.winner!=null)&&(this.tgt=null),this.refresh()}memo(t,e){return this.cache.has(t)||this.cache.set(t,e()),this.cache.get(t)}own(t){var i;const e=(i=this.state)==null?void 0:i.entities[t];return!!e&&e.owner===this.state.active&&this.canActNow(this.state)}abilitiesUsable(t){const e=this.state.entities[t],i=(this.E.getDef(e.defId).abilities||[]).length;for(let s=0;s<i;s++)if(this.E.canUseAbility(this.state,t,s))return!0;return!1}hasWork(t){if(!this.own(t))return!1;const e=this.state;return this.abilitiesUsable(t)?!0:e.phase!=="combat"?!1:this.E.getMoveInfo(e,t).canMove||this.E.getAttackTargets(e,t).length>0}onlyNextLeft(){const t=this.state;return!t||t.winner!=null||!this.canActNow(t)?!1:this.memo("onlyNext",()=>{if((t.phase==="main1"||t.phase==="main2")&&t.players[t.active].hand.some(e=>this.E.canCast(t,e.uid)))return!1;for(const e of Object.values(t.entities))if(e.owner===t.active&&this.hasWork(e.id))return!1;return!0})}originOf(t=this.tgt){const e=this.state;return t.cardUid?e.entities[e.players[e.active].commanderId]:e.entities[t.unitId]}originsOf(t,e=this.tgt){const i=this.state,s=this.originOf(e);return s?!e.cardUid||t.origin!=="conduit"?[s]:[s,...Object.values(i.entities).filter(r=>r.owner===i.active&&r.id!==s.id&&this.E.getStats(i,r.id).keywords.includes("conduit"))]:[]}sightCut(t,e){const i=this.state,s=e.x-t.x,r=e.z-t.z,a=s*s+r*r;if(a<1e-9)return null;const o=this.memo("blockers",()=>[...i.obstacles,...Object.values(i.entities).filter(l=>this.E.getStats(i,l.id).keywords.includes("blocker"))]);let c=1/0;for(const l of o){if(t.id&&l.id===t.id||e.id&&l.id===e.id)continue;const d=t.x-l.x,f=t.z-l.z,u=2*(d*s+f*r),h=d*d+f*f-l.radius*l.radius,g=u*u-4*a*h;if(g<=0)continue;const _=(-u-Math.sqrt(g))/(2*a);(-u+Math.sqrt(g))/(2*a)<0||_>1||(c=Math.min(c,Math.max(0,_)))}return c===1/0?null:{x:t.x+s*c,z:t.z+r*c}}sight(t,e){if(!t||!e)return null;const i=!this.E.hasLoS(this.state,t,e);return{from:{x:t.x,z:t.z},to:{x:e.x,z:e.z},cut:i?this.sightCut(t,e)||{x:(t.x+e.x)/2,z:(t.z+e.z)/2}:null}}reachCells(t){return this.memo(`reach|${t.id}`,()=>{const e=this.state,i=this.E.getStats(e,t.id).move,s=[],r=Math.ceil(i/Hr);for(let a=-r;a<=r;a++)for(let o=-r;o<=r;o++){const c=a*Hr,l=o*Hr;if(c*c+l*l>i*i)continue;const d={x:t.x+c,z:t.z+l};(a||o)&&this.E.isValidMove(e,t.id,d)&&s.push(d)}return s})}unitInfo(t){return this.memo(`unit|${t.id}`,()=>{const e=this.state,i=this.E,s=i.getMoveInfo(e,t.id),r=i.getStats(e,t.id),a=i.getAttackTargets(e,t.id),o=[];if(t.ap>=(i.RULES.attackAp??1)&&r.atk>0)for(const c of Object.values(e.entities)){if(c.owner===t.owner||c.kind==="artifact"||a.includes(c.id))continue;const l=i.attackError(e,t.id,c.id);l&&["range","los","guard","engaged"].includes(l.code)&&o.push({id:c.id,code:l.code,text:l.text})}return{mi:s,st:r,targets:a,invalid:o}})}specInfo(){const t=this.tgt,e=t.chosen.length;return this.memo(`spec|${JSON.stringify(t.src)}|${e}`,()=>{const i=this.state,s=[],r=[];for(const a of Object.keys(i.entities)){const o=this.E.targetError(i,t.src,e,{id:a});o?(o.code==="range"||o.code==="los")&&r.push({id:a,code:o.code,text:o.text}):s.push(a)}return{valid:s,invalid:r}})}async act(t){if(this.locked){this.view.busy&&this.view.fastForward();return}this.pending=!0,this.view.setHighlights({}),this.hud.setInteractive(!1);let e;try{e=await this.dispatch(t)}catch(s){console.error(s),e={ok:!1,error:String((s==null?void 0:s.message)||s)}}finally{this.pending=!1}e&&e.ok===!1&&e.error&&this.hud.flash(e.error),this.tgt=null;const i=this.selId&&this.state.entities[this.selId];return i&&(t.type==="endTurn"||!this.canActNow(this.state)||this.own(i.id)&&!this.hasWork(i.id))&&(this.selId=null),this.refresh(),e}cancel(){this.tgt?this.tgt=null:this.selId=null,this.refresh()}pickCard(t){var c;if(this.locked){this.view.busy&&this.view.fastForward();return}const e=this.state;if(((c=this.tgt)==null?void 0:c.cardUid)===t){this.cancel();return}const i=e.players[e.active].hand.find(l=>l.uid===t);if(!i)return;const s=this.E.getDef(i.defId),r=this.E.castError(e,t);if(r){this.hud.flash(r.text);return}const a=this.E.getTargetSpec(e,t);if(!a.length){this.act({type:"cast",cardUid:t,targets:[]});return}const o=(s.effects||[]).find(l=>{var d;return(l.op??l.type)==="summon"&&((d=l.at)==null?void 0:d.chosen)!=null});this.tgt={src:t,cardUid:t,specs:a,chosen:[],defId:i.defId,name:s.name||i.defId,kind:s.kind,summon:o},this.refresh()}pickAbility(t,e){if(this.locked){this.view.busy&&this.view.fastForward();return}const i=this.state,s=this.E.abilityError(i,t,e);if(s){this.hud.flash(s.text);return}const r=i.entities[t],a=this.E.getDef(r.defId).abilities[e],o={unitId:t,index:e},c=this.E.getTargetSpec(i,o);if(this.selId=t,!c.length){this.act({type:"ability",unitId:t,index:e,targets:[]});return}const l=(a.effects||[]).find(d=>{var f;return(d.op??d.type)==="summon"&&((f=d.at)==null?void 0:f.chosen)!=null});this.tgt={src:o,unitId:t,index:e,specs:c,chosen:[],defId:r.defId,name:a.name||"Ability",summon:l},this.refresh()}targetFromPick(t){return this.tgt.specs[this.tgt.chosen.length].type==="unit"?t.entityId?{id:t.entityId}:null:t.point?{x:t.point.x,z:t.point.z}:null}targetErr(t){return t?this.E.targetError(this.state,this.tgt.src,this.tgt.chosen.length,t):{code:"target",text:this.tgt.specs[this.tgt.chosen.length].type==="unit"?"Pick a unit":"Pick a point on the field"}}clickTarget(t){const e=this.targetFromPick(t),i=this.targetErr(e);if(i){this.hud.flash(i.text);return}if(this.tgt.chosen.push(e),this.tgt.chosen.length<this.tgt.specs.length){this.refresh();return}const s=this.tgt;this.act(s.cardUid?{type:"cast",cardUid:s.cardUid,targets:s.chosen}:{type:"ability",unitId:s.unitId,index:s.index,targets:s.chosen})}click(t){if(this.view.busy){if(this.view.fastForward(),!this.pending&&this.view.pick(t).entityId){let o=0;const c=()=>{this.view.busy&&o++<20?requestAnimationFrame(c):this.view.busy||this.click(t)};requestAnimationFrame(c)}return}if(!this.state||this.pending)return;const e=this.view.pick(t),i=this.state,s=this.E;if(this.locked){this.selId=e.entityId||null,this.refresh();return}if(this.tgt){this.clickTarget(e);return}const r=this.selId&&i.entities[this.selId],a=r&&this.own(r.id)&&i.phase==="combat";if(e.entityId){const o=i.entities[e.entityId];if(a&&o&&o.owner!==r.owner&&o.kind!=="artifact"){const c=s.attackError(i,r.id,o.id);if(!c){this.act({type:"attack",unitId:r.id,targetId:o.id});return}this.hud.flash(c.text);return}this.selId=e.entityId===this.selId?null:e.entityId,this.refresh();return}if(a&&e.point&&r.kind!=="emplacement"&&r.kind!=="artifact"){const o=s.getMoveInfo(i,r.id).canMove?null:s.actionError(i,{type:"move",unitId:r.id,to:e.point});if(o){this.hud.flash(o.text);return}const c=s.clampMove(i,r.id,e.point);if(c){this.act({type:"move",unitId:r.id,to:c});return}this.hud.flash("No clear path that way");return}this.selId=null,this.refresh()}refresh(){var a;const t=this.state;if(!t)return;const e=this.locked;if(this.view.busy&&!this._idleWait){this._idleWait=!0;const o=()=>{this.view.busy?requestAnimationFrame(o):(this._idleWait=!1,this.refresh())};requestAnimationFrame(o)}if(this.hud.setInteractive(!e),this.hud.setSelection({cardUid:((a=this.tgt)==null?void 0:a.cardUid)??null,entityId:this.selId}),this.hud.setInspect(this.hover.entityId&&t.entities[this.hover.entityId]?this.hover.entityId:this.selId),this.hud.setNextHint(!e&&this.onlyNextLeft()),this.hud.setTuck(!e&&(this.tgt||this.selId&&this.own(this.selId)&&t.phase==="combat")),this.pending)return;const i={selectedId:this.selId};let s="";this.tgt&&!e?s=this.targetingHighlights(i):this.selId&&!e&&this.own(this.selId)&&(s=this.unitHighlights(i)),!s&&!e&&!this.selId&&this.onlyNextLeft()&&(s="Nothing useful left — press <b>Next</b> (Space)"),!s&&!e&&!this.selId&&t.phase==="combat"&&(s="Combat: select a unit to move and attack");const r=this.passiveHighlights(i);this.view.setHighlights(e&&!this.selId?{passive:r}:{...i,passive:r}),this.hud.setPrompt(s)}passiveHighlights(t){const e=this.state,i=this.E,s=[],r=this.mode?this.mode.viewSeat:e.active,a=i.RULES.captureRadius??2.5,o=(h,g,_,m,p=!1)=>{let v;try{v=i.getDef(h)}catch{return}for(const x of Gv(v,{mine:g===r,captureRadius:a,getDef:i.getDef}))s.push({...x,x:_,z:m,labelOnly:p&&x.side==="capture"})},c=t.ghosts||(t.ghost?[t.ghost]:[]);for(const h of c)h.x!=null&&o(h.defId,e.active,h.x,h.z);const l=this.selId&&e.entities[this.selId],d=l&&!this.tgt&&t.ghost&&t.ghost.defId===l.defId,u=this.hover.entityId&&e.entities[this.hover.entityId]||(d?null:l);return u&&o(u.defId,u.owner,u.x,u.z,!0),s}targetingHighlights(t){const e=this.state,i=this.E,s=this.tgt,r=s.chosen.length,a=s.specs[r],o=s.specs.length>1?` (${r+1}/${s.specs.length})`:"",c=this.originsOf(a);a.range!=null&&!a.facing&&(t.rangeRings=c.map(h=>({x:h.x,z:h.z,radius:a.range+h.radius}))),s.unitId&&(t.selectedId=s.unitId);const l=this.hover.point,d=this.hover.entityId;let f,u="";if(a.placement){if(a.deploy==="line"){const h=i.deployLine(e,e.active);h&&(t.deployZone={owner:e.active,x:h.x}),f=`Place <b>${s.name}</b> anywhere in the shaded zone behind your commander`}else f=`Place <b>${s.name}</b> within ${Ze(a.range)} of your commander`;if(l){const h=this.targetErr(l);t.ghost={defId:s.defId,x:l.x,z:l.z,valid:!h},h&&(u=h.text)}}else if(a.type==="unit"){f=`<b>${s.name}</b>: choose ${aa(a)}`;const h=this.specInfo();if(t.targets=h.valid,t.invalid=h.invalid.filter(g=>g.code==="los"||g.id===d),d&&e.entities[d]){const g=e.entities[d],_=this.targetErr({id:d});if(_&&(u=_.text),a.area&&!_&&(t.area={spec:a.area,origin:c[0],point:g}),a.los??!0){const m=r===0?i.getCastOrigin(e,s.src,[{id:d}]):null,p=m&&e.entities[m]||c[0];p&&p.id!==d&&(!_||_.code==="los")&&(t.sight=this.sight(p,g))}}}else if(a.facing){const h=s.chosen[0];f=`<b>${s.name}</b>: point where it should face`,h&&l&&(t.path={points:[h,l],ok:!0})}else if(f=`<b>${s.name}</b>: choose a point${a.range!=null?` within ${Ze(a.range)}`:""}${a.area?" · "+aa(a).split(" · ")[1]:""}`,l){const h=this.targetErr(l);if(h&&(u=h.text),a.area){const g=i.getCastOrigin(e,s.src,[...s.chosen,l]),_=g&&e.entities[g]||c[0];t.area={spec:a.area,origin:_,point:l},t.targets=i.previewArea(e,a.area,_,l,s.src).filter(m=>m!==(_==null?void 0:_.id)||a.area.shape==="circle")}a.los&&c[0]&&(t.sight=this.sight(c[0],l))}if(s.summon&&l&&!a.placement){const h=[...s.chosen,l],g=i.previewSummon(e,s.src,h),_=r===0?this.targetErr(l):null;let m;if(g.length>1){const p=g[0],v=g[g.length-1];m=Math.atan2(-(v.z-p.z),v.x-p.x)}t.ghosts=g.map(p=>({defId:s.summon.unit,x:p.x,z:p.z,valid:p.valid&&!_,rot:m}))}return`${f}${o}${u?` <span class="cf-why">${u}</span>`:""} <span class="cf-dim">· right-click / Esc cancels</span>`}unitHighlights(t){const e=this.state,i=this.E,s=e.entities[this.selId],r=`<b>${i.getDef(s.defId).name||s.defId}</b>`;if(e.phase!=="combat")return s.kind==="unit"||s.kind==="commander"?`${r}: ${s.ap} AP · moves and attacks happen in combat`:"";const{mi:a,st:o,targets:c,invalid:l}=this.unitInfo(s);a.canMove&&(t.moveRing={x:s.x,z:s.z,radius:a.maxDist},t.reach={cells:this.reachCells(s),step:Hr}),s.ap>0&&o.atk>0&&(s.kind==="unit"||s.kind==="commander")&&(t.rangeRing={x:s.x,z:s.z,radius:o.range+s.radius}),t.targets=c;const d=this.hover.entityId,f=this.hover.point;t.invalid=l.filter(_=>_.code!=="range"||_.id===d);let u="";if(d&&e.entities[d]&&e.entities[d].owner!==s.owner){const _=e.entities[d];if(c.includes(d))u=`<span class="cf-ok">Attack ${i.getDef(_.defId).name}: 1 AP</span>`,i.edgeDist(s,_)>i.RULES.meleeRange&&(t.sight=this.sight(s,_));else{const m=l.find(v=>v.id===d),p=m||(_.kind==="artifact"?{text:"Artifacts cannot be attacked"}:i.attackError(e,s.id,d));p&&(u=`<span class="cf-why">${p.text}</span>`),(m==null?void 0:m.code)==="los"&&(t.sight=this.sight(s,_))}}else if(a.canMove&&f&&!d){const _=i.clampMove(e,s.id,f),m=_&&i.pathTo(e,s.id,_);if(m){const p=a.apCost>(i.RULES.moveAp??1);t.path={points:m.path,ok:!0,label:`${Wv(Math.round(m.length*10)/10)} spans · ${a.apCost} AP`},t.ghost={defId:s.defId,x:_.x,z:_.z,valid:!0},u=`Move ${Ze(Math.round(m.length*10)/10)}: ${a.apCost} AP${p?' <span class="cf-why">(+1 to leave engagement)</span>':""}`}else u='<span class="cf-why">No clear path that way</span>'}const h=[];a.canMove&&h.push(`click ground to move (${a.apCost} AP${a.apCost>1?", disengaging":""})`),c.length&&h.push("click a marked enemy to attack (1 AP)"),!h.length&&this.abilitiesUsable(s.id)&&h.push("use an ability from the panel");const g=`${r}: ${s.ap} AP left`;return u?`${g} · ${u}`:`${g} · ${h.length?h.join(", "):"nothing left to do"}`}_listen(){const t=this.canvas;let e=0,i=null;const s=f=>{i=f,!e&&(e=requestAnimationFrame(()=>{if(e=0,!this.state)return;const u=this.view.pick(i);if(u.entityId===this.hover.entityId&&!this.tgt&&!(this.selId&&this.state.phase==="combat")){this.hover=u;return}this.hover=u,this.refresh()}))},r=f=>{var u,h;(h=(u=f.relatedTarget)==null?void 0:u.closest)!=null&&h.call(u,".cf-inspect")||(this.hover={point:null,entityId:null},this.refresh())},a=f=>{f.button===0&&this.click(f)};let o=!1;const c=f=>{f.button===2&&(o=!0)},l=f=>{if(!(f.button!==2||!o)&&(o=!1,!this.view.dragMoved)){if(this.view.busy){this.view.fastForward();return}this.cancel()}},d=f=>{var h;if(f.ctrlKey||f.metaKey||f.altKey||/INPUT|TEXTAREA|SELECT/.test(((h=f.target)==null?void 0:h.tagName)||""))return;const u=f.key;if(u===" "||u==="Spacebar"){if(f.preventDefault(),f.repeat)return;if(this.view.busy){this.view.fastForward();return}this.tgt=null,this.act({type:"nextPhase"})}else if(u==="e"||u==="E"){if(f.repeat)return;this.tgt=null,this.act({type:"endTurn"})}else if(u==="Escape")this.cancel();else if(/^[1-7]$/.test(u)){const g=this.state,_=g==null?void 0:g.players[g.active].hand;_&&_[+u-1]&&!this.locked?this.pickCard(_[+u-1].uid):this.view.busy&&this.view.fastForward()}};t.addEventListener("mousemove",s),t.addEventListener("mouseleave",r),t.addEventListener("click",a),t.addEventListener("mousedown",c),window.addEventListener("mouseup",l),window.addEventListener("keydown",d),this._off=()=>{t.removeEventListener("mousemove",s),t.removeEventListener("mouseleave",r),t.removeEventListener("click",a),t.removeEventListener("mousedown",c),window.removeEventListener("mouseup",l),window.removeEventListener("keydown",d)}}dispose(){var t;(t=this._off)==null||t.call(this)}}function Xv({root:n,view:t,engine:e,getCard:i,dispatch:s,isHumanTurn:r,onRematch:a}){const o=r||(f=>{var u;return((u=f.controllers)==null?void 0:u[f.active])!=="ai"}),c=new Vv(n,{engine:e,getCard:i||e.getDef,isHumanTurn:o});let l=null;const d={hud:c,input:null,onRematch:a,get state(){return l},get mode(){return c.mode},update(f){l=f,c.update(f),d.input.setState(f)},setMode(f){c.setMode(f),d.input.setMode(f)},flash:f=>c.flash(f),dispose(){d.input.dispose(),n.innerHTML="",n.classList.remove("cf-hud")}};return d.input=new $v({canvas:t.canvas,view:t,engine:e,hud:c,isHumanTurn:o,dispatch:async f=>{const u=await s(f);return l&&d.update(l),u}}),c.on({onRematch:()=>d.onRematch?d.onRematch():location.reload()}),d}jo(Ef);const qv=220,Yv=n=>new Promise(t=>setTimeout(t,n)),Sn=n=>String(n??"").replace(/[&<>"']/g,t=>`&#${t.charCodeAt(0)};`),cn=n=>document.getElementById(n),Mu=cn("board"),Su=cn("hud"),qi=cn("start"),Ta=cn("menu-box"),ys=cn("panel"),Gr=cn("net"),Se=new Nv(Mu,{getDef:ee,getStats:ne}),jd=n=>{var t;return((t=rr[n])==null?void 0:t.name)||n},jv=n=>Object.keys(rr).find(t=>t!==n)||n,bi={get:(n,t=null)=>{try{return localStorage.getItem("chalkfield."+n)??t}catch{return t}},set:(n,t)=>{try{localStorage.setItem("chalkfield."+n,t)}catch{}}},Zd=new URLSearchParams(location.search).get("sync");let ni=null,On=null;const ba=(async()=>{ni=await Kd(()=>import("./index-DRYN4O1N.js").then(t=>t.i),[],import.meta.url);const n=await Zv();return On=await ni.createNet({clientId:n,syncUrl:Zd==="off"?null:Zd||ni.SYNC_URL}),On})();ba.catch(n=>console.error("chalkfield: sync engine failed to load",n));let Ys=null;async function Zv(){const{createIdentity:n}=await Kd(async()=>{const{createIdentity:i}=await import("./identity-Ce-ufkLc.js");return{createIdentity:i}},[],import.meta.url),t={get:i=>{try{return sessionStorage.getItem("chalkfield."+i)}catch{return null}},set:(i,s)=>{try{sessionStorage.setItem("chalkfield."+i,s)}catch{}}},e=()=>{var i,s;return((s=(i=globalThis.crypto)==null?void 0:i.randomUUID)==null?void 0:s.call(i))||Math.random().toString(36).slice(2)+Date.now().toString(36)};return Ys=n({local:bi,session:t,locks:navigator.locks||null,fresh:e}),Ys.pick()}function Eu(){const n=mh({decks:["ashen","brass"],seed:7,controllers:["ai","ai"]});for(let t=0;t<200&&n.turn<=4&&n.winner===null;t++){const e=mc(n);if(!e||!uc(n,e).ok)break}Se.fastForward(),Se.setHighlights({}),Se.resetCamera(0),Se.sync(n)}let lt=null,ln=0,Ve=null,$r=Promise.resolve(),er=0,qo=null,oa="";function Eo(n){const t=ln;return er++,$r=$r.then(()=>t===ln?n():null).catch(e=>console.error(e)).finally(()=>{er--}),$r}async function Ac(){for(;er||Se.busy;)await(er?$r:Yv(40))}function Rc(n=null){var t,e,i;if(ln++,lt){(t=lt.off)==null||t.call(lt),(e=lt.stopAi)==null||e.call(lt),(i=lt.prevOff)==null||i.call(lt);for(const s of[lt.session,lt.prev])s&&s!==n&&s.close()}lt=null,Ve==null||Ve.dispose(),Ve=null,Su.innerHTML="",oa="",Se.fastForward(),Se.setHighlights({}),Ca()}function wu(n){history.replaceState(null,"",n?"#g="+n:location.pathname+location.search)}function Aa(n,t=null){var i;Rc(t);const e=ln;return lt={session:n,prev:t},t&&(lt.prevOff=t.onChange(({doc:s})=>{e===ln&&s.next&&s.next!==n.url&&nr(s.next)})),wu(n.docId),lt.off=n.onChange(s=>{e===ln&&Kv(s)}),n.isCreator&&(lt.stopAi=ni.runAi(n,mc,{delay:qv,gate:Ac})),ca(),(i=n.doc)!=null&&i.next&&nr(n.doc.next),n}function ca(){const n=lt.session,t=n.doc;if(Ca(),!n.schemaOk)return Un(`<h2>Different version</h2><p>This game was made with a different version of Chalkfield
      (rules v${Sn(t==null?void 0:t.schema)}, this page is v${ni.SCHEMA_VERSION}), so it can't be replayed here.
      It is open read-only and nothing was changed.</p>`,[["New game",Fn]]);if(t.status==="lobby")return sy();if(!n.state)return Un("<h2>Can’t open this game</h2><p>Its setup is not valid for this version.</p>",[["New game",Fn]]);Ve||ey()}function Kv({doc:n,applied:t,rebuilt:e}){const i=lt.session;if(n.next&&n.next!==lt.followed&&nr(n.next),!Ve)return ca();if(e)Eo(()=>{Se.fastForward(),Se.sync(i.state)});else if(t.length){const s=t.flatMap(r=>r.events);Eo(()=>Se.play(s,i.state))}Eo(ny)}function Jv(n){var e;const t=lt==null?void 0:lt.session;return!!t&&t.canAct(n.active)&&!((e=t.doc.seats[n.active])!=null&&e.ai)}const Qv=n=>{const t=lt.session;return t.doc.mode==="hotseat"?n.active:t.mySeats[0]??0};function ty(){const n=lt.session,t=n.doc,e=n.state,i=n.mySeats,s=t.seats.map((r,a)=>i.includes(a)||!r?null:r.ai?"AI":r.name||`Player ${a+1}`);return i.length?t.mode==="online"?{canAct:t.status==="playing"&&n.canAct(e.active),viewSeat:i[0],spectator:!1,names:s}:null:{canAct:!1,viewSeat:null,spectator:!0,names:t.seats.map((r,a)=>r!=null&&r.ai?"AI":(r==null?void 0:r.name)||`Player ${a+1}`)}}function ey(){const n=lt.session.state;iy(),Ve=Xv({root:Su,view:Se,engine:Ah,getCard:ee,dispatch:Tu,isHumanTurn:Jv,onRematch:Au}),Se.fastForward(),Se.setHighlights({}),Se.resetCamera(Qv(n)),Se.sync(n),qo=n.active,oa="",Cc()}function Cc(){if(!Ve||!(lt!=null&&lt.session.state))return;const n=lt.session.state,t=ty(),e=JSON.stringify(t);Ve.update(n),e!==oa&&(oa=e,Ve.setMode(t)),Ca()}function ny(){const n=lt==null?void 0:lt.session.state;!n||!Ve||(lt.session.doc.mode==="hotseat"&&n.active!==qo&&n.winner==null&&Se.resetCamera(n.active),qo=n.active,Cc())}async function Tu(n){if(!lt)return{ok:!1,error:"No game in progress"};const t=lt.session.submit(n);return t.ok&&await Ac(),t}async function bu({deck:n="ashen",opp:t="ai",seed:e,name:i}={}){let s;try{s=On||(Un('<p class="cf-sub">Loading…</p>'),await ba)}catch(r){return Un(`<h2>Can’t start</h2><p>The game engine failed to load: ${Sn(r.message)}</p>`,[["Back",Ru]]),null}return Aa(s.createGame({mode:t,deck:n,name:i||"Player 1",seed:e}))}async function Ra(n){Rc(),Un('<h2>Opening game…</h2><p class="cf-sub">Looking for it here and on the relay.</p>',[["Cancel",Fn]]);const t=ln;try{const e=On||await ba;let i=await e.openGame(n,{timeout:15e3});const s=await(Ys==null?void 0:Ys.adopt(i.doc));return s&&t===ln&&(e.clientId=s,i.close(),i=await e.openGame(n,{timeout:15e3})),t!==ln?(i.close(),null):Aa(i)}catch(e){return t===ln&&Un(`<h2>Can’t open that game</h2><p>${Sn(e.message)}</p>`,[["New game",Fn],["Try again",()=>Ra(n)]]),null}}async function nr(n){if(!lt||lt.followed===n)return;lt.followed=n;const t=ln;try{const e=await On.openGame(n,{timeout:2e4});t===ln?Aa(e):e.close()}catch(e){t===ln&&(Ve==null||Ve.flash(`Could not open the rematch: ${e.message}`))}}function Au(){const n=lt==null?void 0:lt.session;if(!n||!n.mySeats.length)return Fn();const t=n.doc;if(t.next)return lt.followed=null,nr(t.next);const e=On.createGame({mode:t.mode,seats:t.seats,deck:t.seats[n.mySeats[0]].deck});return lt.followed=e.url,n.setNext(e.url),Aa(e,n),n.doc.next!==e.url&&nr(n.doc.next),e}function Fn(){Rc(),wu(null),Eu(),Ru()}function Ru(){qi.classList.remove("cf-hidden"),Ta.classList.remove("cf-hidden"),ys.classList.add("cf-hidden")}function iy(){qi.classList.add("cf-hidden")}function Un(n,t=[]){qi.classList.remove("cf-hidden","cf-compact"),Ta.classList.add("cf-hidden"),ys.classList.remove("cf-hidden"),ys.innerHTML=n+(t.length?`<div class="cf-btns">${t.map(([e,,i],s)=>`<button data-b="${s}" class="${s?"cf-sec":"cf-go"}"${i?" disabled":""}>${Sn(e)}</button>`).join("")}</div>`:""),ys.querySelectorAll("[data-b]").forEach(e=>{e.onclick=()=>t[+e.dataset.b][1]()})}const Cn={deck:null,name:bi.get("name","")};function sy(){var r;const n=lt.session,t=n.doc,e=n.mySeats,i=[0,1].find(a=>!t.seats[a]),s=[0,1].map(a=>{const o=t.seats[a];return`<div class="cf-seat"><i class="cf-dot cf-bg${a}"></i><b>Seat ${a+1}</b>${o?` ${Sn(o.name||`Player ${a+1}`)} · ${Sn(jd(o.deck))}${e.includes(a)?' <span class="cf-dim">(you)</span>':""}`:' <span class="cf-dim">waiting for a player…</span>'}</div>`}).join("");if(e.length){const a=!!(t.seats[0]&&t.seats[1]),o=ni.linkFor(n);if(n.isCreator){Un(`<h2>Online game</h2><p>Send this link to your opponent:</p>
        <div class="cf-linkrow"><input id="cf-link" readonly value="${Sn(o)}"><button id="cf-copy">Copy</button></div>
        <div class="cf-seats">${s}</div>
        <p class="cf-sub">${a?"Both seats are filled.":"Start unlocks once someone joins."}</p>`,[["Start",()=>n.start(),!a],["Leave",Fn]]);const c=cn("cf-link");c.onclick=()=>c.select(),cn("cf-copy").onclick=async()=>{var l;try{await navigator.clipboard.writeText(o)}catch{c.select(),(l=document.execCommand)==null||l.call(document,"copy")}cn("cf-copy").textContent="Copied"}}else Un(`<h2>Online game</h2><div class="cf-seats">${s}</div><p class="cf-sub">You’re in. Waiting for the host to start.</p>`,[["Leave",Fn]])}else if(i!=null&&!lt.watching){const a=(r=t.seats[1-i])==null?void 0:r.deck;Cn.deck||(Cn.deck=a?jv(a):"ashen");const o=t.seats[1-i];Un(`<h2>Join game</h2>
      <p>${o?`${Sn(o.name||"Someone")} (${Sn(jd(o.deck))}) is waiting for an opponent.`:"This game has a free seat."}</p>
      <div class="cf-plabel">Your deck</div>
      <div class="cf-opts" id="cf-jdeck">${Object.values(rr).map(c=>`<button data-v="${c.id}" class="${c.id===Cn.deck?"cf-on":""}"><b>${Sn(c.name)}</b></button>`).join("")}</div>
      <div class="cf-namerow"><label class="cf-plabel" for="cf-jname">Name (optional)</label><input id="cf-jname" maxlength="24" placeholder="Player ${i+1}" value="${Sn(Cn.name)}"></div>`,[["Join",()=>{bi.set("name",Cn.name),n.claimSeat(i,{deck:Cn.deck,name:Cn.name.trim()||`Player ${i+1}`})||ca()}],["Watch",()=>{lt.watching=!0,ca()}]]);for(const c of ys.querySelectorAll("#cf-jdeck button"))c.onclick=()=>{Cn.deck=c.dataset.v,ys.querySelectorAll("#cf-jdeck button").forEach(l=>l.classList.toggle("cf-on",l===c))};cn("cf-jname").oninput=c=>{Cn.name=c.target.value}}else Un(`<h2>Spectating</h2><div class="cf-seats">${s}</div><p class="cf-sub">Waiting for the players to start.</p>`,[["Leave",Fn]])}function Ca(){var s;const n=lt==null?void 0:lt.session;if(Gr.classList.toggle("cf-hidden",!n),!n)return;const t=On==null?void 0:On.relayStatus,i=((s=n.doc)==null?void 0:s.mode)==="online"?t==="open"?"synced":"offline":"local";Gr.dataset.k=i,Gr.querySelector(".cf-netlabel").textContent=i,Gr.title=i==="local"?"Local game: saved in this browser, no network used.":i==="synced"?"Connected to the sync relay.":"Relay not reachable: play continues here (and in other tabs) and syncs when it reconnects."}setInterval(Ca,1e3);cn("menu").onclick=Fn;const la={deck:bi.get("deck","ashen"),opp:bi.get("opp","ai")};for(const n of qi.querySelectorAll("#menu-box .cf-opts"))for(const t of n.querySelectorAll("button"))t.classList.toggle("cf-on",t.dataset.v===la[n.dataset.key]),t.onclick=()=>{la[n.dataset.key]=t.dataset.v,bi.set(n.dataset.key,t.dataset.v),n.querySelectorAll("button").forEach(e=>e.classList.toggle("cf-on",e===t))};const As=cn("name");As.value=bi.get("name","");As.oninput=()=>bi.set("name",As.value);const Yo=()=>bu({...la,name:As.value.trim()});cn("go").onclick=Yo;const Pc=()=>qi.classList.remove("cf-compact");Ta.addEventListener("pointerenter",Pc,{once:!0});qi.addEventListener("pointerdown",Pc,{once:!0});window.addEventListener("keydown",n=>{if(qi.classList.contains("cf-hidden")||Ta.classList.contains("cf-hidden")||n.target===As){n.key==="Enter"&&n.target===As&&Yo();return}Pc(),n.key==="Enter"&&Yo()});window.addEventListener("hashchange",async()=>{if(await ba.catch(()=>null),!/[#&]g=/.test(location.hash))return;const n=ni==null?void 0:ni.parseGameId(location.hash);(!n||n!==(lt==null?void 0:lt.session.docId))&&Ra(location.hash)});Eu();/[#&]g=/.test(location.hash)&&Ra(location.hash);window.__game={get state(){return(lt==null?void 0:lt.session.state)??null},get session(){return(lt==null?void 0:lt.session)??null},get replica(){return(lt==null?void 0:lt.session.replica)??null},get net(){return On},get ui(){return Ve},dispatch:Tu,submit:(n,t)=>(lt==null?void 0:lt.session.submit(n,t))??{ok:!1,error:"No game in progress"},engine:Ah,chooseAction:mc,start:(n={})=>bu({...la,...n}),open:Ra,rematch:Au,menu:Fn,idle:Ac,refresh:()=>{lt!=null&&lt.session.state&&Ve&&(Se.sync(lt.session.state),Cc())},get busy(){return er>0||Se.busy},view:Se,toScreen(n,t,e=0){const i=Se.camera.position.clone().set(n,e,t).project(Se.camera),s=Mu.getBoundingClientRect();return{x:s.left+(i.x+1)/2*s.width,y:s.top+(1-i.y)/2*s.height}}};export{Jd as S,Kd as _,Ef as d,Ah as e};
