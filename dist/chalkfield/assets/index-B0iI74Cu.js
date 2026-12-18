(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&i(a)}).observe(document,{childList:!0,subtree:!0});function t(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(s){if(s.ep)return;s.ep=!0;const r=t(s);fetch(s.href,r)}})();const ga={halfX:24,halfZ:16},je={baseIncome:3,perWell:2,handMax:7,openingHand:4,drawPerTurn:1,deployRange:8,meleeRange:1.5,guardRadius:3,summonRings:1,stackCap:200,logMax:300,defaultRadius:.8,defaultRange:1,eps:1e-6},wc=[{x:-20,z:0},{x:20,z:0}],Tc=[{id:"w0",x:0,z:0,radius:2.5},{id:"w1",x:0,z:-11,radius:2.5},{id:"w2",x:0,z:11,radius:2.5}],bc=[{id:"o0",prop:"siegeTower",x:0,z:-5.5,radius:2,rot:0},{id:"o1",prop:"barricade",x:-9,z:-4,radius:1.5,rot:.4},{id:"o2",prop:"barricade",x:9,z:-4,radius:1.5,rot:-.4},{id:"o3",prop:"ballista",x:-7,z:8,radius:1.3,rot:0},{id:"o4",prop:"ballista",x:7,z:8,radius:1.3,rot:Math.PI}];function Wd(n){if(typeof n=="number"&&Number.isFinite(n))return n>>>0;const e=String(n??"chalkfield");let t=2166136261;for(let i=0;i<e.length;i++)t=Math.imul(t^e.charCodeAt(i),16777619);return t>>>0}function Xd(n){let e=n.rngState=n.rngState+1831565813>>>0;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function $d(n,e){for(let t=e.length-1;t>0;t--){const i=Math.floor(Xd(n)*(t+1));[e[t],e[i]]=[e[i],e[t]]}return e}let _a=null;function Oa(n){if(!n||typeof n.getCard!="function"||!n.DECKS)throw new Error("chalkfield: registry must provide getCard(id) and DECKS");_a=n}function za(){if(!_a)throw new Error("chalkfield: no card registry - call setRegistry(registry) or pass opts.registry");return _a}function ft(n){const e=za().getCard(n);if(!e)throw new Error("chalkfield: unknown card "+n);return e}const en=je.eps,dt=(n,e)=>Math.hypot(n.x-e.x,n.z-e.z),Xn=(n,e)=>dt(n,e)-(n.radius||0)-(e.radius||0),Eo=(n,e,t,i)=>dt(n,t)<e+i-en;function xa(n,e,t){const i=e.x-n.x,s=e.z-n.z,r=i*i+s*s;let a=r>0?((t.x-n.x)*i+(t.z-n.z)*s)/r:0;return a=Math.max(0,Math.min(1,a)),Math.hypot(n.x+i*a-t.x,n.z+s*a-t.z)}function Ac(n,e,t=0){return Math.abs(n)<=ga.halfX-t+en&&Math.abs(e)<=ga.halfZ-t+en}function Rc(n,e){const t=e.x-n.x,i=e.z-n.z;return t*t+i*i<en*en?0:Math.atan2(i,t)}const qd=n=>Math.atan2(Math.sin(n),Math.cos(n));function ka(n,e,t,i,s=0){if(n.shape==="circle")return dt(e,i)<=n.radius+s+en;const r=Rc(e,t),a=Math.cos(r),o=Math.sin(r);if(n.shape==="line"){const l={x:e.x+a*n.length,z:e.z+o*n.length};return xa(e,l,i)<=n.width/2+s+en}if(n.shape==="cone"){const l=dt(e,i);if(l>n.length+s+en)return!1;if(l<en)return!0;const c=n.angle*Math.PI/360;if(Math.abs(qd(Math.atan2(i.z-e.z,i.x-e.x)-r))<=c+en)return!0;for(const d of[-1,1]){const h=r+d*c,u={x:e.x+Math.cos(h)*n.length,z:e.z+Math.sin(h)*n.length};if(xa(e,u,i)<=s+en)return!0}return!1}throw new Error("unknown area shape "+n.shape)}function Yd(n,e,t,i){for(const s of i)if(!(dt(n,s)<t+s.radius-en)&&xa(n,e,s)<t+s.radius-en)return!1;return!0}const In=(n,e)=>e==null?null:n.entities[e]||n.dead[e]||null,On=(n,e)=>n.born-e.born;function ys(n,e,t){return e==="ally"?n.owner===t:e==="enemy"?n.owner!==t:!0}function yt(n,e){const t=In(n,e);if(!t)return null;const i=ft(t.defId),s=i.stats||{},r={atk:s.atk??0,armor:s.armor??0,move:s.move??0,range:s.range??je.defaultRange,maxHp:s.hp??1,radius:t.radius,keywords:[...i.keywords||[]]},a=t.mods.map(o=>({...o}));if(n.entities[t.id])for(const o of Object.values(n.entities)){const l=ft(o.defId).auras;if(l){for(const c of l)if(!(o.id===t.id&&!c.self)&&ys(t,c.filter||"ally",o.owner)&&!(dt(o,t)>c.radius+t.radius+je.eps))for(const d of c.mods||[])a.push({...d,stamp:o.born})}}a.sort((o,l)=>o.stamp-l.stamp);for(const o of a){const l=o.stat==="hp"?"maxHp":o.stat;l==="keyword"||l==="keywords"?o.remove?r.keywords=r.keywords.filter(c=>c!==o.keyword):o.keyword&&!r.keywords.includes(o.keyword)&&r.keywords.push(o.keyword):o.set!=null?r[l]=o.set:r[l]=(r[l]??0)+(o.amount??0)}for(const o of["atk","armor","move","range","maxHp"])r[o]=Math.max(0,r[o]);return t.kind==="emplacement"&&(r.move=0),r}const jd=(n,e,t)=>{var i;return!!((i=yt(n,e))!=null&&i.keywords.includes(t))},Kd=(n,e)=>!!(n!=null&&n.statuses.some(t=>t.type===e)),_r=n=>Kd(n,"stun");function Cc(){return{events:[],pending:[],seq:0,resolutions:0}}function _t(n,e,t){e.events.push(t),n.log.push(t),n.log.length>je.logMax&&n.log.splice(0,n.log.length-je.logMax)}function Un(n,e,t,i={}){n.pending.push({on:e,seq:n.seq++,subjectId:(t==null?void 0:t.id)??null,owner:(t==null?void 0:t.owner)??null,kind:(t==null?void 0:t.kind)??null,x:t==null?void 0:t.x,z:t==null?void 0:t.z,radius:(t==null?void 0:t.radius)||0,targetId:(t==null?void 0:t.id)??null,sourceId:(t==null?void 0:t.id)??null,...i})}function Ss(n,e,t,i,s=null){if(!Ac(e,t,i))return!1;const r={x:e,z:t};for(const a of n.obstacles)if(Eo(r,i,a,a.radius))return!1;for(const a of Object.values(n.entities))if(a.id!==s&&Eo(r,i,a,a.radius))return!1;return!0}function va(n,e,t,i,s=null,r=8){if(Ss(n,e.x,e.z,t,s))return{x:e.x,z:e.z};const a=i||t*2+.3;for(let o=1;o<=r;o++){const l=6*o;for(let c=0;c<l;c++){const d=c/l*Math.PI*2,h={x:e.x+Math.cos(d)*a*o,z:e.z+Math.sin(d)*a*o};if(Ss(n,h.x,h.z,t,s))return h}}return null}function Ba(n,e,t,i,s,r={}){var h;const a=ft(t),o=n.nextId++,l=r.kind||(a.kind==="emplacement"?"emplacement":a.kind==="commander"?"commander":"unit"),c={id:"e"+o,owner:i,defId:t,kind:l,x:s.x,z:s.z,radius:((h=a.stats)==null?void 0:h.radius)??je.defaultRadius,hp:0,maxHp:0,born:o,moved:!1,attacked:!1,abilityUsed:[],summoningSick:!1,statuses:[],mods:[],cardUid:r.cardUid??null,lastHitBy:null};n.entities[c.id]=c;const d=yt(n,c.id);return c.hp=c.maxHp=d.maxHp,c.summoningSick=l!=="commander"&&!d.keywords.includes("rush"),_t(n,e,{type:"entitySpawned",id:c.id,owner:i,defId:t,kind:l,x:c.x,z:c.z}),Un(e,"summoned",c),c}function or(n,e,t,i,s){const r=n.entities[t];if(!r||!(i>0))return 0;let a=0;const o=r.statuses.find(l=>l.type==="shield");return o&&(a=Math.min(o.amount,i),o.amount-=a,i-=a,o.amount<=0&&r.statuses.splice(r.statuses.indexOf(o),1)),r.hp-=i,i>0&&(r.lastHitBy=s??null),_t(n,e,{type:"damageDealt",targetId:t,amount:i,absorbed:a,sourceId:s??null}),i>0&&Un(e,"damaged",r,{sourceId:s??null}),i}function Ha(n,e,t,i){const s=n.players[t];for(let r=0;r<i&&s.library.length;r++){const a=s.library.shift(),o=s.hand.length>=je.handMax;(o?s.discard:s.hand).push(a),_t(n,e,{type:"cardDrawn",player:t,uid:a.uid,defId:a.defId,burned:o})}}function Es(n,e,t,i){const s=n.players[t];s.mana=i,_t(n,e,{type:"manaChanged",player:t,mana:i,income:s.income})}function Lc(n,e){for(const t of n.wells){const i=new Set;for(const r of Object.values(n.entities))r.kind!=="emplacement"&&dt(r,t)<=t.radius+je.eps&&i.add(r.owner);const s=i.size===1?[...i][0]:null;s!==t.owner&&(t.owner=s,_t(n,e,{type:"wellCaptured",wellId:t.id,owner:s}))}}const Is=n=>n?[n]:[];function Ga(n,e,t,i){var s,r,a;if(t==null)return[];if(t==="self"||t==="source")return Is(In(n,i.selfId));if(t==="eventTarget")return Is(In(n,(s=i.event)==null?void 0:s.targetId));if(t==="eventSource")return Is(In(n,(r=i.event)==null?void 0:r.sourceId));if(typeof t!="object")throw new Error("bad selector "+JSON.stringify(t));if("chosen"in t){const o=(a=i.targets)==null?void 0:a[t.chosen];return o?o.id!=null?Is(In(n,o.id)):[{x:o.x,z:o.z}]:[]}if(t.all)return Object.values(n.entities).filter(o=>ys(o,t.all,i.controller)&&(!t.kind||o.kind===t.kind)).filter(o=>!(t.excludeSelf&&o.id===i.selfId)).sort(On);if(t.area){const o=t.area,l=Ga(n,e,t.at??"self",i)[0];if(!l)return[];const c=In(n,i.selfId)||l,d=o.shape==="circle"?l:c,h=o.shape==="circle"?0:Rc(d,l),u={type:"areaEffect",shape:o.shape,x:d.x,z:d.z,dir:h,tint:o.tint??null,owner:i.controller};o.shape==="circle"?u.radius=o.radius:o.shape==="cone"?Object.assign(u,{angle:o.angle,length:o.length}):Object.assign(u,{length:o.length,width:o.width});const m=JSON.stringify(u);return i.areaKeys.has(m)||(i.areaKeys.add(m),_t(n,e,u)),Object.values(n.entities).filter(_=>ys(_,t.filter||"all",i.controller)).filter(_=>!(t.excludeSelf||o.shape!=="circle")||_.id!==i.selfId).filter(_=>ka(o,d,l,_,_.radius)).sort(On)}throw new Error("bad selector "+JSON.stringify(t))}const ii=(n,e,t,i)=>Ga(n,e,t,i).filter(s=>s.id&&n.entities[s.id]),Ir=(n,e,t,i)=>Ga(n,e,t,i).map(s=>({x:s.x,z:s.z}));function Zd(n,e,t,i,s,r){if(t.kind==="emplacement"||!(s>0))return;let a=t.x-i.x,o=t.z-i.z;const l=Math.hypot(a,o);if(l<je.eps)return;a/=l,o/=l,r&&(a=-a,o=-o,s=Math.min(s,l));const c={x:t.x,z:t.z};let d=c;const h=Math.ceil(s/.1);for(let u=1;u<=h;u++){const m=s*u/h,_={x:c.x+a*m,z:c.z+o*m};if(!Ss(n,_.x,_.z,t.radius,t.id))break;d=_}d!==c&&(t.x=d.x,t.z=d.z,_t(n,e,{type:"entityMoved",id:t.id,from:c,to:{...d},forced:!0}))}function Jd(n,e,t,i){const s=i.amount??0,r=i.turns??1,a=t.statuses.find(o=>o.type===i.type);a?(a.amount=i.type==="shield"?a.amount+s:Math.max(a.amount,s),a.turns=Math.max(a.turns,r),a.since=n.turn):t.statuses.push({type:i.type,amount:s,turns:r,since:n.turn}),_t(n,e,{type:"statusApplied",id:t.id,status:i.type,amount:s,turns:r})}const Pc={damage(n,e,t,i){for(const s of ii(n,e,t.to,i))or(n,e,s.id,t.amount,i.selfId)},heal(n,e,t,i){for(const s of ii(n,e,t.to,i)){const r=yt(n,s.id).maxHp,a=Math.max(0,Math.min(t.amount,r-s.hp));s.hp+=a,_t(n,e,{type:"healed",id:s.id,amount:a})}},summon(n,e,t,i){var a;const s=Ir(n,e,t.at??"self",i)[0];if(!s)return;const r=((a=ft(t.unit).stats)==null?void 0:a.radius)??je.defaultRadius;for(let o=0;o<(t.count??1);o++){const l=va(n,s,r,t.spread,null,je.summonRings);l&&Ba(n,e,t.unit,i.controller,l)}},buff(n,e,t,i){var r;const s=((r=In(n,i.selfId))==null?void 0:r.born)??0;for(const a of ii(n,e,t.to,i)){const o={stat:t.stat,amount:t.amount??0,duration:t.duration||"permanent",sourceId:i.selfId??null,stamp:s};t.set!=null&&(o.set=t.set),t.keyword&&(o.keyword=t.keyword),a.mods.push(o),_t(n,e,{type:"modApplied",id:a.id,stat:o.stat,amount:o.amount,keyword:t.keyword??null,duration:o.duration})}},status(n,e,t,i){for(const s of ii(n,e,t.to,i))Jd(n,e,s,t)},push(n,e,t,i,s=!1){const r=Ir(n,e,t.from??"source",i)[0];if(r)for(const a of ii(n,e,t.to,i))Zd(n,e,a,r,t.distance,s)},pull(n,e,t,i){Pc.push(n,e,t,i,!0)},teleport(n,e,t,i){const s=ii(n,e,t.to,i)[0],r=Ir(n,e,t.at,i)[0];if(!s||!r||s.kind==="emplacement")return;const a=va(n,r,s.radius,null,s.id);if(!a)return;const o={x:s.x,z:s.z};s.x=a.x,s.z=a.z,_t(n,e,{type:"entityMoved",id:s.id,from:o,to:{...a},forced:!0,teleport:!0})},draw(n,e,t,i){Ha(n,e,t.player==="enemy"?1-i.controller:i.controller,t.n??1)},mana(n,e,t,i){Es(n,e,i.controller,n.players[i.controller].mana+(t.n??1))},destroy(n,e,t,i){for(const s of ii(n,e,t.to,i))s.hp=0,s.lastHitBy=i.selfId??null}};function Dr(n,e,t,i){for(const s of t||[]){if(n.winner!==null)return;const r=Pc[s.op??s.type];if(!r)throw new Error("unknown effect op "+(s.op??s.type));r(n,e,s,i)}}function Ma(n,e,t){t.sid="s"+n.nextId++,n.stack.push(t);const{sid:i,kind:s,controller:r,sourceId:a,defId:o,index:l=null,cardUid:c=null}=t;_t(n,e,{type:"stackPushed",item:{sid:i,kind:s,controller:r,sourceId:a,defId:o,index:l,cardUid:c}})}function Qd(n,e,t){if(t.on==="turnStart"||t.on==="turnEnd"){const s=e.who||"self";return s==="enemy"?n.owner!==t.player:s==="any"?!0:n.owner===t.player}const i=e.who||"self";return!(i==="self"&&t.subjectId!==n.id||i==="ally"&&(t.owner!==n.owner||t.subjectId===n.id)||i==="enemy"&&t.owner===n.owner||e.kind&&t.kind!==e.kind||e.within!=null&&t.x!=null&&dt(n,t)-t.radius>e.within+je.eps)}function wo(n,e){const t=e.pending.splice(0),i=[];for(const s of t){const r=Object.values(n.entities);if(s.on==="died")for(const a of s.batch??[s.subjectId])n.dead[a]&&r.push(n.dead[a]);for(const a of r)(ft(a.defId).triggers||[]).forEach((o,l)=>{o.on===s.on&&Qd(a,o,s)&&i.push({T:a,i:l,ev:s})})}i.sort((s,r)=>s.T.born-r.T.born||s.ev.seq-r.ev.seq||s.i-r.i);for(let s=i.length-1;s>=0;s--){const{T:r,i:a,ev:o}=i[s];Ma(n,e,{kind:"trigger",controller:r.owner,sourceId:r.id,defId:r.defId,index:a,targets:[],event:{on:o.on,targetId:o.targetId,sourceId:o.sourceId}})}}function eh(n){for(const e of Object.values(n.entities)){const t=yt(n,e.id).maxHp;t!==e.maxHp&&(e.hp+=t-e.maxHp,e.maxHp=t),e.hp>e.maxHp&&(e.hp=e.maxHp)}}function To(n,e){for(;;){eh(n);const t=Object.values(n.entities).filter(s=>s.hp<=0).sort(On);if(!t.length)break;const i=t.map(s=>s.id);for(const s of t)delete n.entities[s.id],n.dead[s.id]=s,s.cardUid&&n.players[s.owner].discard.push({uid:s.cardUid,defId:s.defId}),_t(n,e,{type:"entityDied",id:s.id,owner:s.owner,defId:s.defId,kind:s.kind,x:s.x,z:s.z}),Un(e,"died",s,{sourceId:s.lastHitBy,batch:i})}if(Lc(n,e),n.winner===null){const t=[0,1].filter(i=>!n.entities[n.players[i].commanderId]);t.length&&(n.winner=t.length===2?n.active:1-t[0],n.phase="over",n.stack.length=0,e.pending.length=0,_t(n,e,{type:"gameOver",winner:n.winner}))}}function th(n,e,t){var s;const i={controller:t.controller,selfId:t.sourceId,targets:t.targets||[],event:t.event||null,areaKeys:new Set};if(t.kind==="cast"){const r=ft(t.defId);if(r.kind==="unit"||r.kind==="emplacement"){const a=t.targets[0],o=((s=r.stats)==null?void 0:s.radius)??je.defaultRadius,l=va(n,a,o,null,null,je.summonRings);l?Ba(n,e,t.defId,t.controller,{x:l.x,z:l.z},{cardUid:t.cardUid}):n.players[t.controller].discard.push({uid:t.cardUid,defId:t.defId})}else Dr(n,e,r.effects,i)}else if(t.kind==="ability"){const r=In(n,t.sourceId);r&&n.entities[r.id]&&Dr(n,e,ft(t.defId).abilities[t.index].effects,i)}else t.kind==="trigger"&&Dr(n,e,ft(t.defId).triggers[t.index].effects,i)}function fi(n,e){for(To(n,e),n.winner===null&&wo(n,e);n.stack.length&&n.winner===null;){if(e.resolutions>=je.stackCap){n.stack.length=0,e.pending.length=0,_t(n,e,{type:"stackCapped",cap:je.stackCap});break}const t=n.stack.pop();e.resolutions++,th(n,e,t),_t(n,e,{type:"stackResolved",sid:t.sid,kind:t.kind,sourceId:t.sourceId,defId:t.defId,index:t.index??null}),To(n,e),n.winner===null&&wo(n,e)}n.winner!==null&&(n.stack.length=0)}const ws=(n,e,t)=>{n.phase=t,_t(n,e,{type:"phaseChanged",phase:t,player:n.active,turn:n.turn})};function Ic(n,e,t){n.active=t,n.turn++,_t(n,e,{type:"turnStarted",turn:n.turn,player:t}),ws(n,e,"draw"),Lc(n,e);const i=n.players[t];i.income=je.baseIncome+je.perWell*n.wells.filter(r=>r.owner===t).length,Es(n,e,t,i.income);const s=Object.values(n.entities).filter(r=>r.owner===t).sort(On);for(const r of s)r.moved=r.attacked=r.summoningSick=!1,r.abilityUsed=[];for(const r of s){const a=r.statuses.find(o=>o.type==="burn");a&&n.entities[r.id]&&or(n,e,r.id,a.amount,null)}Un(e,"turnStart",null,{player:t}),fi(n,e),n.winner===null&&(Ha(n,e,t,je.drawPerTurn),ws(n,e,"main1"))}function Dc(n,e){const t=n.active;if(ws(n,e,"end"),Un(e,"turnEnd",null,{player:t}),fi(n,e),n.winner===null){for(const i of Object.values(n.entities))if(i.mods=i.mods.filter(s=>s.duration!=="turn"),i.owner===t){for(const s of i.statuses)s.since!==n.turn&&s.turns--;i.statuses=i.statuses.filter(s=>s.turns>0)}fi(n,e),n.winner===null&&(Es(n,e,t,0),Ic(n,e,1-t))}}function nh(n,e){n.phase==="main1"?ws(n,e,"combat"):n.phase==="combat"?ws(n,e,"main2"):Dc(n,e)}function Va(n={}){n.registry&&Oa(n.registry);const e=za(),t=n.decks||["ashen","brass"],i={turn:0,active:0,phase:"setup",winner:null,rngState:Wd(n.seed??1),nextId:1,controllers:n.controllers||["human","ai"],log:[],stack:[],players:[],entities:{},dead:{},wells:Tc.map(r=>({...r,owner:null})),obstacles:bc.map(r=>({...r}))},s=Cc();t.forEach(r=>{const a=e.DECKS[r];if(!a)throw new Error("chalkfield: unknown deck "+r);const o=$d(i,a.cards.map(l=>({uid:"c"+i.nextId++,defId:l})));i.players.push({deckId:r,mana:0,income:0,hand:[],library:o,discard:[],commanderId:null})}),t.forEach((r,a)=>{const o=Ba(i,s,e.DECKS[r].commander,a,wc[a],{kind:"commander"});i.players[a].commanderId=o.id}),s.pending.length=0;for(const r of[0,1])Ha(i,s,r,je.openingHand);return Ic(i,s,0),i}const Uc=["main1","main2"],Nc=["main1","combat","main2"],Wa=n=>n&&Number.isFinite(n.x)&&Number.isFinite(n.z),wn=(n,e)=>typeof e=="string"&&Object.hasOwn(n.entities,e)?n.entities[e]:null,Fc=(n,e)=>Number.isInteger(e)&&e>=0&&e<((n==null?void 0:n.length)??0),ya=(n,e)=>Number.isFinite(n)&&n<=e+je.eps;function ih(n,e){for(const t of[n.active,1-n.active]){const i=n.players[t].hand.find(s=>s.uid===e);if(i)return{card:i,player:t}}return null}function xr(n,e){var r;if(typeof e=="string"){const a=ih(n,e);if(!a)return null;const o=ft(a.card.defId),l=n.entities[n.players[a.player].commanderId],c=o.kind==="unit"||o.kind==="emplacement"?[{type:"point",range:je.deployRange,placement:!0,radius:((r=o.stats)==null?void 0:r.radius)??je.defaultRadius}]:o.targets||[];return{controller:a.player,origin:l,specs:c,def:o,card:a.card}}const t=e&&wn(n,e.unitId),i=t&&ft(t.defId).abilities;if(!t||!Fc(i,e.index))return null;const s=i[e.index];return{controller:t.owner,origin:t,specs:s.targets||[],ability:s,entity:t}}function is(n,e){var t;return((t=xr(n,e))==null?void 0:t.specs)??[]}function vr(n,e,t,i){const s=xr(n,e),r=s==null?void 0:s.specs[t];if(!r||!i||!s.origin)return!1;if(r.type==="unit"){if("x"in i||"z"in i)return!1;const a=wn(n,i.id);return!a||!ys(a,r.filter||"any",s.controller)||r.kind&&a.kind!==r.kind?!1:r.range==null||ya(Xn(s.origin,a),r.range)}return r.type==="point"?"id"in i||!Wa(i)||!Ac(i.x,i.z)||r.range!=null&&!ya(dt(s.origin,i)-s.origin.radius,r.range)?!1:!r.placement||Ss(n,i.x,i.z,r.radius):!1}function bo(n,e,t){const i=is(n,e);if(!Array.isArray(t)||t.length!==i.length)return`expected ${i.length} target(s)`;for(let s=0;s<i.length;s++)if(!vr(n,e,s,t[s]))return`invalid target ${s}`;return null}function Oc(n,e){if(n.winner!==null)return"game over";if(!Uc.includes(n.phase))return"can only cast in a main phase";const t=n.players[n.active].hand.find(i=>i.uid===e);return t?ft(t.defId).cost>n.players[n.active].mana?"not enough mana":null:"card not in hand"}const Xa=(n,e)=>!Oc(n,e);function zc(n,e,t){if(n.winner!==null)return"game over";if(!Nc.includes(n.phase))return"wrong phase";const i=wn(n,e);if(!i||i.owner!==n.active)return"not your unit";const s=ft(i.defId).abilities;if(!Fc(s,t))return"no such ability";const r=s[t];return i.abilityUsed.includes(t)?"ability already used this turn":_r(i)?"stunned":(r.cost??0)>n.players[n.active].mana?"not enough mana":null}const $a=(n,e,t)=>!zc(n,e,t);function qa(n,e){if(n.winner!==null)return"game over";if(n.phase!=="combat")return"can only move in combat";const t=wn(n,e);if(!t||t.owner!==n.active)return"not your unit";if(t.kind==="emplacement")return"emplacements cannot move";if(t.moved)return"already moved";const i=yt(n,e);return t.summoningSick&&!i.keywords.includes("rush")?"summoning sick":_r(t)?"stunned":i.move<=0?"cannot move":null}function kc(n,e){const t=wn(n,e)?yt(n,e):null;return{canMove:!qa(n,e),maxDist:t?t.move:0}}function Ya(n,e,t){const i=wn(n,e);if(!i||!Wa(t))return!1;const s=yt(n,e),r=dt(i,t);if(r<.001||r>s.move+je.eps||!Ss(n,t.x,t.z,i.radius,i.id))return!1;if(s.keywords.includes("flying"))return!0;const a=[...n.obstacles,...Object.values(n.entities).filter(o=>o.owner!==i.owner)];return Yd(i,t,i.radius,a)}function ja(n,e,t){const i=wn(n,e);if(!i||!Wa(t))return null;const s=yt(n,e).move,r=dt(i,t);if(r<.001)return null;const a=(t.x-i.x)/r,o=(t.z-i.z)/r;for(let l=Math.min(r,s);l>.01;l-=.05){const c={x:i.x+a*l,z:i.z+o*l};if(Ya(n,e,c))return c}return null}function Bc(n,e){if(n.winner!==null)return"game over";if(n.phase!=="combat")return"can only attack in combat";const t=wn(n,e);if(!t||t.owner!==n.active)return"not your unit";if(t.kind==="emplacement")return"emplacements cannot attack";if(t.attacked)return"already attacked";const i=yt(n,e);return t.summoningSick&&!i.keywords.includes("rush")?"summoning sick":_r(t)?"stunned":i.atk<=0?"no attack":null}function Hc(n,e,t){const i=Bc(n,e);if(i)return i;const s=wn(n,e),r=wn(n,t);return!r||r.owner===s.owner?"invalid target":ya(Xn(s,r),yt(n,e).range)?Object.values(n.entities).some(o=>o.owner!==s.owner&&yt(n,o.id).keywords.includes("guard")&&Xn(s,o)<=je.guardRadius+je.eps)&&!yt(n,t).keywords.includes("guard")?"must attack a guard":null:"out of range"}function Ka(n,e){return Bc(n,e)?[]:Object.values(n.entities).sort(On).filter(t=>!Hc(n,e,t.id)).map(t=>t.id)}function sh(n,e){const t=JSON.stringify(e),i=s=>{if(!s||typeof s!="object")return null;if(s.area&&JSON.stringify(s.area)===t)return s;for(const r of Object.keys(s)){const a=i(s[r]);if(a)return a}return null};return i(n)}function rh(n,e,t,i,s=null){var c;const r=e.shape==="circle"?i:t,a=s!=null?xr(n,s):null,o=a?(c=a.ability??a.def)==null?void 0:c.effects:null,l=o?sh(o,e):null;return Object.values(n.entities).sort(On).filter(d=>!l||ys(d,l.filter||"all",a.controller)).filter(d=>{var h;return!l||!(l.excludeSelf||e.shape!=="circle")||d.id!==((h=a.origin)==null?void 0:h.id)}).filter(d=>ka(e,r,i,d,d.radius)).map(d=>d.id)}function Za(n,e){if(!e||typeof e!="object")return"bad action";if(n.winner!==null)return"game over";switch(e.type){case"nextPhase":case"endTurn":return Nc.includes(n.phase)?null:"wrong phase";case"cast":return Oc(n,e.cardUid)||bo(n,e.cardUid,e.targets??[]);case"ability":{const t={unitId:e.unitId,index:e.index};return zc(n,e.unitId,e.index)||bo(n,t,e.targets??[])}case"move":return qa(n,e.unitId)||(Ya(n,e.unitId,e.to)?null:"illegal destination");case"attack":return Hc(n,e.unitId,e.targetId);default:return"unknown action type"}}function ah(n,e,t){const i=is(n,e)[t],s=xr(n,e),r=o=>vr(n,e,t,o);if(i.type==="unit")return Object.values(n.entities).sort(On).map(o=>({id:o.id})).filter(r);const a=[];if(i.placement){const o=s.origin;for(const l of[.35,.7,1])for(let c=0;c<12;c++){const d=c/12*Math.PI*2,h=o.radius+i.radius+(je.deployRange-i.radius)*l;a.push({x:o.x+Math.cos(d)*h,z:o.z+Math.sin(d)*h})}}else{for(const o of Object.values(n.entities).sort(On))a.push({x:o.x,z:o.z});for(const o of n.wells)a.push({x:o.x,z:o.z});for(let o=-22;o<=22;o+=4)for(let l=-14;l<=14;l+=4)a.push({x:o,z:l})}return a.filter(r).slice(0,16)}function Ao(n,e){const t=is(n,e).length;let i=[[]];for(let s=0;s<t;s++){const r=ah(n,e,s);i=i.flatMap(a=>r.map(o=>[...a,o])).slice(0,24)}return i}function oh(n){if(n.winner!==null)return[];const e=[{type:"nextPhase"},{type:"endTurn"}],t=n.players[n.active];if(Uc.includes(n.phase)){for(const s of t.hand)if(Xa(n,s.uid))for(const r of Ao(n,s.uid))e.push({type:"cast",cardUid:s.uid,targets:r})}const i=Object.values(n.entities).filter(s=>s.owner===n.active).sort(On);for(const s of i){if((ft(s.defId).abilities||[]).forEach((c,d)=>{if($a(n,s.id,d))for(const h of Ao(n,{unitId:s.id,index:d}))e.push({type:"ability",unitId:s.id,index:d,targets:h})}),n.phase!=="combat")continue;for(const c of Ka(n,s.id))e.push({type:"attack",unitId:s.id,targetId:c});if(qa(n,s.id))continue;const r=yt(n,s.id).move,a=[...n.wells],o=Object.values(n.entities).filter(c=>c.owner!==s.owner);o.length&&a.push(o.reduce((c,d)=>dt(s,d)<dt(s,c)?d:c));for(let c=0;c<12;c++)for(const d of[1,.5]){const h=c/12*Math.PI*2;a.push({x:s.x+Math.cos(h)*r*d,z:s.z+Math.sin(h)*r*d})}const l=new Set;for(const c of a){const d=ja(n,s.id,{x:c.x,z:c.z});if(!d)continue;const h=`${d.x.toFixed(1)},${d.z.toFixed(1)}`;l.has(h)||(l.add(h),e.push({type:"move",unitId:s.id,to:d}))}}return e}const Ro=(n,e,t)=>{const i=is(n,e);return t.map((s,r)=>i[r].type==="unit"?{id:s.id}:{x:s.x,z:s.z})};function Ji(n,e){const t=Za(n,e);if(t)return{ok:!1,error:t,events:[]};const i=Cc(),s=n.active,r=n.players[s];switch(e.type){case"nextPhase":nh(n,i);break;case"endTurn":Dc(n,i);break;case"cast":{const a=Ro(n,e.cardUid,e.targets??[]),o=r.hand.findIndex(h=>h.uid===e.cardUid),[l]=r.hand.splice(o,1),c=ft(l.defId);Es(n,i,s,r.mana-c.cost),_t(n,i,{type:"cardPlayed",player:s,uid:l.uid,defId:l.defId,targets:a}),c.kind==="spell"&&r.discard.push(l),Ma(n,i,{kind:"cast",controller:s,sourceId:r.commanderId,defId:l.defId,cardUid:l.uid,targets:a});const d=n.entities[r.commanderId];Un(i,"cast",d,{defId:l.defId}),fi(n,i);break}case"ability":{const a=n.entities[e.unitId],o=ft(a.defId).abilities[e.index];a.abilityUsed.push(e.index),o.cost&&Es(n,i,s,r.mana-o.cost);const l=Ro(n,{unitId:a.id,index:e.index},e.targets??[]);Ma(n,i,{kind:"ability",controller:s,sourceId:a.id,defId:a.defId,index:e.index,targets:l}),fi(n,i);break}case"move":{const a=n.entities[e.unitId],o={x:a.x,z:a.z};a.x=e.to.x,a.z=e.to.z,a.moved=!0,_t(n,i,{type:"entityMoved",id:a.id,from:o,to:{x:a.x,z:a.z}}),Un(i,"moved",a),fi(n,i);break}case"attack":{const a=n.entities[e.unitId],o=n.entities[e.targetId];a.attacked=!0,_t(n,i,{type:"attackDeclared",attackerId:a.id,targetId:o.id}),Un(i,"attacks",a,{targetId:o.id,sourceId:a.id}),Un(i,"attacked",o,{targetId:o.id,sourceId:a.id});const l=yt(n,a.id),c=yt(n,o.id),d=Math.max(1,l.atk-c.armor),h=l.range<=je.meleeRange&&c.atk>0&&o.kind!=="emplacement"?Math.max(1,c.atk-l.armor):0;or(n,i,o.id,d,a.id),h&&or(n,i,a.id,h,o.id),fi(n,i);break}}return{ok:!0,events:i.events}}const Gc=Object.freeze(Object.defineProperty({__proto__:null,COMMANDER_POS:wc,FIELD:ga,OBSTACLES:bc,RULES:je,WELLS:Tc,applyAction:Ji,canCast:Xa,canUseAbility:$a,clampMove:ja,createGame:Va,dist:dt,edgeDist:Xn,getAttackTargets:Ka,getDef:ft,getEnt:In,getMoveInfo:kc,getRegistry:za,getStats:yt,getTargetSpec:is,hasKeyword:jd,inArea:ka,isStunned:_r,isValidMove:Ya,isValidTarget:vr,listLegalActions:oh,previewArea:rh,setRegistry:Oa,validateAction:Za},Symbol.toStringTag,{value:"Module"})),Nt="ashen",Mn=(n,e,t,i,s,r)=>({hp:n,atk:e,armor:t,move:i,range:s,radius:r}),Ja=(n,e="plague")=>({shape:"circle",radius:n,tint:e}),Ti=(n,e)=>({area:n,at:e,filter:"enemy"}),lh=Ja(2.5),Ur=Ja(3),Co={shape:"cone",angle:80,length:8,tint:"shadow"},Lo={shape:"line",length:15,width:1.4,tint:"shadow"},ch=Ja(4),Vc={id:"ash_morrow",name:"Morrow, Ash-Shepherd",kind:"commander",cost:0,theme:Nt,model:"necromancer",stats:Mn(20,2,1,5,1,1),text:"Commander. Raise Thrall (1): summon a 1/1 Thrall within 4.",abilities:[{name:"Raise Thrall",cost:1,text:"Summon a 1/1 Thrall within 4.",targets:[{type:"point",range:4}],effects:[{op:"summon",unit:"ash_thrall_token",at:{chosen:0}}]}]},dh=[{id:"ash_thrall_token",name:"Thrall",kind:"unit",cost:0,theme:Nt,token:!0,model:"skeleton",stats:Mn(1,1,0,6,1,.5),text:"Token."},{id:"ash_rattler",name:"Rattling Thrall",kind:"unit",cost:1,theme:Nt,model:"skeleton",stats:Mn(2,2,0,6,1,.55),text:"Cheap and plentiful."},{id:"ash_grave_rising",name:"Grave Rising",kind:"spell",cost:2,theme:Nt,text:"Summon three 1/1 Thralls at a point within 10.",targets:[{type:"point",range:10}],effects:[{op:"summon",unit:"ash_thrall_token",at:{chosen:0},count:3}]},{id:"ash_carrion_hound",name:"Carrion Hound",kind:"unit",cost:2,theme:Nt,model:"bonehound",stats:Mn(3,2,0,7,1,.6),keywords:["rush"],text:"Rush."},{id:"ash_barrow_ghoul",name:"Barrow Ghoul",kind:"unit",cost:3,theme:Nt,model:"ghoul",stats:Mn(7,2,1,5,1,.75),keywords:["guard"],text:"Guard. Armor 1."},{id:"ash_plague_bearer",name:"Plague Bearer",kind:"unit",cost:2,theme:Nt,model:"plague_bearer",stats:Mn(4,1,0,5,1,.7),text:"When this dies, deal 2 damage to enemies within 2.5 of it.",triggers:[{on:"died",who:"self",effects:[{op:"damage",amount:2,to:Ti(lh,"self")}]}]},{id:"ash_lantern_wraith",name:"Lantern Wraith",kind:"unit",cost:3,theme:Nt,model:"wraith",stats:Mn(3,2,0,6,4,.6),keywords:["flying"],text:"Flying. Range 4."},{id:"ash_bone_colossus",name:"Bone Colossus",kind:"unit",cost:5,theme:Nt,model:"bone_colossus",stats:Mn(12,4,1,5,1,1.3),text:"Armor 1. Whenever another unit dies within 5, heal 2 to this.",triggers:[{on:"died",who:"any",kind:"unit",within:5,effects:[{op:"heal",amount:2,to:"self"}]}]},{id:"ash_grave_totem",name:"Grave Totem",kind:"emplacement",cost:3,theme:Nt,model:"grave_totem",stats:Mn(5,0,0,0,0,.7),text:"Whenever an allied unit dies within 6, summon a 1/1 Thrall where it fell.",triggers:[{on:"died",who:"ally",kind:"unit",within:6,effects:[{op:"summon",unit:"ash_thrall_token",at:"eventTarget"}]}]},{id:"ash_plague_cauldron",name:"Plague Cauldron",kind:"emplacement",cost:3,theme:Nt,model:"plague_cauldron",stats:Mn(6,0,0,0,0,.9),text:"At the start of your turn, deal 1 damage to enemies within 4. Allies within 4 get +1 atk.",auras:[{radius:4,filter:"ally",mods:[{stat:"atk",amount:1}]}],triggers:[{on:"turnStart",who:"self",effects:[{op:"damage",amount:1,to:Ti(ch,"self")}]}]},{id:"ash_pestilent_cloud",name:"Pestilent Cloud",kind:"spell",cost:3,theme:Nt,text:"Deal 2 damage to enemies within 3 of a point within 12, then burn them 1 for 2 turns.",targets:[{type:"point",range:12,area:Ur}],effects:[{op:"damage",amount:2,to:Ti(Ur,{chosen:0})},{op:"status",type:"burn",amount:1,turns:2,to:Ti(Ur,{chosen:0})}]},{id:"ash_reaping_arc",name:"Reaping Arc",kind:"spell",cost:2,theme:Nt,text:"Deal 2 damage to enemies in an 80° cone, 8 long, from your commander.",targets:[{type:"point",range:8,area:Co}],effects:[{op:"damage",amount:2,to:Ti(Co,{chosen:0})}]},{id:"ash_marrow_spear",name:"Marrow Spear",kind:"spell",cost:3,theme:Nt,text:"Deal 3 damage to enemies in a line 15 long from your commander.",targets:[{type:"point",range:15,area:Lo}],effects:[{op:"damage",amount:3,to:Ti(Lo,{chosen:0})}]},{id:"ash_last_rites",name:"Last Rites",kind:"spell",cost:1,theme:Nt,text:"Destroy an allied unit (not your commander). Draw 2 cards.",targets:[{type:"unit",range:30,filter:"ally",kind:"unit"}],effects:[{op:"destroy",to:{chosen:0}},{op:"draw",n:2}]}],Kt=(n,e)=>Array(e).fill(n),hh={id:"ashen",name:"Ashen Covenant",theme:Nt,commander:Vc.id,cards:[...Kt("ash_rattler",2),...Kt("ash_grave_rising",2),...Kt("ash_carrion_hound",2),...Kt("ash_barrow_ghoul",2),...Kt("ash_plague_bearer",2),...Kt("ash_lantern_wraith",2),...Kt("ash_bone_colossus",1),...Kt("ash_grave_totem",2),...Kt("ash_plague_cauldron",2),...Kt("ash_pestilent_cloud",2),...Kt("ash_reaping_arc",2),...Kt("ash_marrow_spear",2),...Kt("ash_last_rites",1)]},Lt="brass",un=(n,e,t,i,s,r)=>({hp:n,atk:e,armor:t,move:i,range:s,radius:r}),ci=(n,e)=>({area:n,at:e,filter:"enemy"}),Po={shape:"line",length:12,width:1.2,tint:"brass"},uh={shape:"circle",radius:1.8,tint:"fire"},Io={shape:"cone",angle:60,length:7,tint:"brass"},Nr={shape:"cone",angle:70,length:8,tint:"fire"},Do={shape:"line",length:16,width:1.2,tint:"frost"},Uo={shape:"circle",radius:2.5,tint:"fire"},Wc={id:"brass_odessa",name:"Forgewright Odessa",kind:"commander",cost:0,theme:Lt,model:"artificer",stats:un(20,2,1,5,1,1),text:"Commander. Rivet Volley (2): deal 1 damage to enemies in a line 12 long.",abilities:[{name:"Rivet Volley",cost:2,text:"Deal 1 damage to enemies in a line 12 long.",targets:[{type:"point",range:12,area:Po}],effects:[{op:"damage",amount:1,to:ci(Po,{chosen:0})}]}]},fh=[{id:"brass_drone_token",name:"Cog Drone",kind:"unit",cost:0,theme:Lt,token:!0,model:"drone",stats:un(1,1,0,6,1,.45),keywords:["flying"],text:"Token. Flying."},{id:"brass_bulwark_token",name:"Bulwark",kind:"emplacement",cost:0,theme:Lt,token:!0,model:"shield_pylon",stats:un(6,0,1,0,0,1),text:"Token. Armor 1. A wall."},{id:"brass_automaton",name:"Line Automaton",kind:"unit",cost:1,theme:Lt,model:"automaton",stats:un(3,1,1,5,1,.65),text:"Armor 1."},{id:"brass_drone_swarm",name:"Drone Swarm",kind:"spell",cost:2,theme:Lt,text:"Summon two 1/1 flying Cog Drones at a point within 10.",targets:[{type:"point",range:10}],effects:[{op:"summon",unit:"brass_drone_token",at:{chosen:0},count:2}]},{id:"brass_rifleman",name:"Brass Rifleman",kind:"unit",cost:2,theme:Lt,model:"rifleman",stats:un(2,2,0,5,6,.55),text:"Range 6."},{id:"brass_gyrocopter",name:"Gyrocopter",kind:"unit",cost:3,theme:Lt,model:"gyrocopter",stats:un(3,2,0,8,3,.7),keywords:["rush","flying"],text:"Rush. Flying. Range 3."},{id:"brass_steam_knight",name:"Steam Knight",kind:"unit",cost:3,theme:Lt,model:"steam_knight",stats:un(7,3,1,5,1,1),keywords:["guard"],text:"Guard. Armor 1."},{id:"brass_mortar",name:"Mortar Crew",kind:"unit",cost:3,theme:Lt,model:"mortar",stats:un(3,2,0,4,9,.8),text:"Range 9. Whenever this attacks, deal 1 damage to enemies within 1.8 of the target.",triggers:[{on:"attacks",who:"self",effects:[{op:"damage",amount:1,to:ci(uh,"eventTarget")}]}]},{id:"brass_tesla_coil",name:"Tesla Coil",kind:"emplacement",cost:3,theme:Lt,model:"tesla_coil",stats:un(5,0,0,0,0,.7),text:"Arc (0): deal 2 damage to an enemy within 5.",abilities:[{name:"Arc",cost:0,text:"Deal 2 damage to an enemy within 5.",targets:[{type:"unit",range:5,filter:"enemy"}],effects:[{op:"damage",amount:2,to:{chosen:0}}]}]},{id:"brass_turret",name:"Gun Turret",kind:"emplacement",cost:3,theme:Lt,model:"turret",stats:un(6,0,1,0,0,.8),text:"Armor 1. Sweep (0): deal 1 damage to enemies in a 60° cone, 7 long.",abilities:[{name:"Sweep",cost:0,text:"Deal 1 damage to enemies in a 60° cone, 7 long.",targets:[{type:"point",range:7,area:Io}],effects:[{op:"damage",amount:1,to:ci(Io,{chosen:0})}]}]},{id:"brass_shield_pylon",name:"Shield Pylon",kind:"emplacement",cost:2,theme:Lt,model:"shield_pylon",stats:un(5,0,0,0,0,.7),text:"Allies within 4 get +1 armor.",auras:[{radius:4,filter:"ally",mods:[{stat:"armor",amount:1}]}]},{id:"brass_grapeshot",name:"Grapeshot",kind:"spell",cost:2,theme:Lt,text:"Deal 2 damage to enemies in a 70° cone, 8 long, from your commander, and push them 2.",targets:[{type:"point",range:8,area:Nr}],effects:[{op:"damage",amount:2,to:ci(Nr,{chosen:0})},{op:"push",distance:2,from:"source",to:ci(Nr,{chosen:0})}]},{id:"brass_rail_lance",name:"Rail Lance",kind:"spell",cost:3,theme:Lt,text:"Deal 3 damage to enemies in a line 16 long from your commander.",targets:[{type:"point",range:16,area:Do}],effects:[{op:"damage",amount:3,to:ci(Do,{chosen:0})}]},{id:"brass_shell_barrage",name:"Shell Barrage",kind:"spell",cost:4,theme:Lt,text:"Deal 3 damage to enemies within 2.5 of a point within 14.",targets:[{type:"point",range:14,area:Uo}],effects:[{op:"damage",amount:3,to:ci(Uo,{chosen:0})}]},{id:"brass_iron_bulwark",name:"Iron Bulwark",kind:"spell",cost:2,theme:Lt,text:"Summon two 6-hp Bulwark walls (armor 1) at a point within 12.",targets:[{type:"point",range:12}],effects:[{op:"summon",unit:"brass_bulwark_token",at:{chosen:0},count:2,spread:2.05}]}],Zt=(n,e)=>Array(e).fill(n),ph={id:"brass",name:"Brass Foundry",theme:Lt,commander:Wc.id,cards:[...Zt("brass_automaton",2),...Zt("brass_drone_swarm",2),...Zt("brass_rifleman",3),...Zt("brass_gyrocopter",2),...Zt("brass_steam_knight",2),...Zt("brass_mortar",2),...Zt("brass_tesla_coil",2),...Zt("brass_turret",2),...Zt("brass_shield_pylon",1),...Zt("brass_grapeshot",2),...Zt("brass_rail_lance",2),...Zt("brass_shell_barrage",1),...Zt("brass_iron_bulwark",1)]},Xc=Object.freeze(Object.fromEntries([Vc,...dh,Wc,...fh].map(n=>[n.id,n]))),Qa=Object.freeze({ashen:hh,brass:ph});function $c(n){return Xc[n]||null}const mh={getCard:$c,DECKS:Qa},gh=Object.freeze(Object.defineProperty({__proto__:null,ALL_CARDS:Xc,DECKS:Qa,getCard:$c,registry:mh},Symbol.toStringTag,{value:"Module"})),_h=.5,xh=.15,vh=1.4,fn=n=>Object.values(n.entities).sort((e,t)=>e.born-t.born),qc=n=>n===0?1:-1;function eo(n){if(n.winner!==null||n.phase==="over")return null;const e=n.active;let t=null;return n.phase==="main1"||n.phase==="main2"?t=zo(n,e,!0):n.phase==="combat"&&(t=zo(n,e,!1)||wh(n,e)),t&&!Za(n,t)?t:{type:"nextPhase"}}function $i(n){if(n.kind==="commander")return 30;const e=ft(n.defId);return e.token?1.6:1+1.8*e.cost}function No(n,e){if(n.winner===e)return 1e6;if(n.winner===1-e)return-1e6;let t=0;for(const i of Object.values(n.entities)){const s=i.owner===e?1:-1;if(i.kind==="commander"){t+=s*(i.owner===e?2.5:3)*i.hp;continue}const r=$i(i),a=i.maxHp>0?Math.max(0,i.hp)/i.maxHp:0;let o=r*(.45+.55*a);for(const l of i.statuses)l.type==="burn"?o-=.4*l.amount*l.turns:l.type==="shield"?o+=.4*l.amount:l.type==="stun"&&(o-=.25*r);o+=.02*(qc(i.owner)*i.x+24),t+=s>0?o:-1.25*o}for(const i of n.wells)i.owner!=null&&(t+=i.owner===e?3:-3);return t+=vh*n.players[e].hand.length,t}function Mh(n,e){const t=structuredClone({...n,log:[]});return Ji(t,e).ok?t:null}function Fo(n,e,t){const i=dt(n,e);return i<=t||i<1e-6?{x:e.x,z:e.z}:{x:n.x+(e.x-n.x)/i*t,z:n.z+(e.z-n.z)/i*t}}function yh(n,e,t,i){const s=n.entities[n.players[1-e].commanderId],r=fn(n).filter(d=>d.owner!==e),a=(i.range??40)+(t.radius||0)-.05,o=[],l=i.area&&i.area.shape!=="circle";for(const d of r)o.push(l?Fo(t,d,a):{x:d.x,z:d.z});if(!l&&i.area)for(let d=0;d<r.length;d++)for(let h=d+1;h<r.length;h++)dt(r[d],r[h])<i.area.radius*2&&o.push({x:(r[d].x+r[h].x)/2,z:(r[d].z+r[h].z)/2});if(!i.area)for(const d of[...n.wells,s].filter(Boolean))for(const h of[1,.75,.45]){const u=Fo(t,d,(a-(i.radius||0))*h);o.push(u,{x:u.x,z:u.z+1.6},{x:u.x,z:u.z-1.6})}const c=new Set;return o.filter(d=>{const h=`${d.x.toFixed(1)},${d.z.toFixed(1)}`;return c.has(h)?!1:(c.add(h),!0)})}function Oo(n,e,t,i){const s=is(n,t);if(s.length>1)return[];if(!s.length)return[[]];const r=s[0];return(r.type==="unit"?fn(n).map(o=>({id:o.id})):yh(n,e,i,r)).filter(o=>vr(n,t,0,o)).slice(0,28).map(o=>[o])}function zo(n,e,t){const i=No(n,e),s=n.players[e],r=n.entities[s.commanderId];let a=null;const o=(l,c)=>{const d=Mh(n,l);if(!d)return;const h=No(d,e)-i-_h*c;h>xh&&(!a||h>a.score)&&(a={score:h,action:l})};if(t){const l=new Set;for(const c of s.hand){if(l.has(c.defId)||!Xa(n,c.uid))continue;l.add(c.defId);const d=ft(c.defId);for(const h of Oo(n,e,c.uid,r))o({type:"cast",cardUid:c.uid,targets:h},d.cost)}}if(t&&a)return a.action;for(const l of fn(n))if(l.owner===e&&((ft(l.defId).abilities||[]).forEach((c,d)=>{if(!$a(n,l.id,d))return;const h={unitId:l.id,index:d};for(const u of Oo(n,e,h,l))o({type:"ability",unitId:l.id,index:d,targets:u},c.cost??0)}),!t))for(const c of Ka(n,l.id))o({type:"attack",unitId:l.id,targetId:c},0);return(a==null?void 0:a.action)??null}function Sh(n,e,t,i){const s=Math.max(1,e.atk-i.armor),r=s>=t.hp;let a=t.kind==="commander"?3*s:r?$i(t)+1:.6*$i(t)*s/Math.max(1,t.maxHp);if(e.range<=je.meleeRange&&t.kind!=="emplacement"&&i.atk>0){const o=Math.max(1,i.atk-e.armor);a-=n.kind==="commander"?2.5*o:o>=n.hp?$i(n):.6*$i(n)*o/Math.max(1,n.maxHp)}return a}function Eh(n,e,t){const i=qc(e);if(t.kind==="commander"){const l=n.entities[n.players[1-e].commanderId],c=fn(n).filter(_=>_.owner!==e&&_.kind==="unit").length;if(l&&t.hp>=l.hp&&(c<=1||n.turn>16))return l;const d=fn(n).filter(_=>_.owner===e&&_.kind==="unit");if(!d.length)return{x:i*-15,z:0};const h=d.reduce((_,g)=>_+g.x,0)/d.length,u=d.reduce((_,g)=>_+g.z,0)/d.length;return{x:i*Math.min(3,Math.max(-20,i*h-6)),z:u*.5}}const s=n.entities[n.players[1-e].commanderId],r=fn(n).filter(l=>l.owner===e&&l.kind==="unit").length,a=fn(n).filter(l=>l.owner!==e&&l.kind==="unit").length;if(n.turn>12||r>=a+3)return s;const o=n.wells.filter(l=>l.owner!==e&&!fn(n).some(c=>c.id!==t.id&&c.owner===e&&c.kind!=="emplacement"&&dt(c,l)<=l.radius));return o.length?o.reduce((l,c)=>dt(t,c)<dt(t,l)?c:l):s}function ko(n,e,t,i,s,r,a){var d,h;let o=-(r.kind==="commander"?.5:.3)*dt(s,r);const l={x:s.x,z:s.z,radius:t.radius};if(!t.attacked&&i.atk>0&&(!t.summoningSick||i.keywords.includes("rush"))){const u=a.some(_=>_.stats.keywords.includes("guard")&&Xn(l,_.e)<=je.guardRadius);let m=0;for(const _ of a)Xn(l,_.e)>i.range||u&&!_.stats.keywords.includes("guard")||(m=Math.max(m,Sh(t,i,_.e,_.stats)));o+=m}for(const u of n.wells){if(dt(s,u)>u.radius-.05)continue;let _=fn(n).some(p=>p.id!==t.id&&p.owner===e&&p.kind!=="emplacement"&&dt(p,u)<=u.radius)?.3:u.owner===e?2.5:6;const g=n.players[e];!g.library.length&&g.hand.length<2&&(_*=.25),t.kind==="commander"&&(_*=.4),o+=_}let c=0;for(const u of a){const m=u.e.kind==="emplacement"?0:u.stats.move;if(u.stats.atk>0&&u.e.kind!=="emplacement"&&Xn(l,u.e)<=m+u.stats.range&&(c+=Math.max(1,u.stats.atk-i.armor)),t.kind==="commander")for(const _ of ft(u.e.defId).abilities||[]){const g=(h=(d=_.targets)==null?void 0:d[0])==null?void 0:h.range;g!=null&&Xn(l,u.e)<=m+g&&(c+=1.5)}}return t.kind==="commander"?o-=.7*c:o-=.12*c+(c>=t.hp?.15*$i(t):0),o}function wh(n,e){const t=fn(n).filter(s=>s.owner!==e).map(s=>({e:s,stats:yt(n,s.id)}));let i=null;for(const s of fn(n)){if(s.owner!==e||!kc(n,s.id).canMove)continue;const r=yt(n,s.id),a=Eh(n,e,s),o=ko(n,e,s,r,s,a,t),l=[...n.wells,a];for(const c of t){const d=dt(s,c.e);if(d>r.move+r.range+s.radius+c.e.radius+1)continue;const h=c.e.radius+s.radius+Math.max(0,r.range-.15);l.push({x:c.e.x+(s.x-c.e.x)/d*h,z:c.e.z+(s.z-c.e.z)/d*h})}for(let c=0;c<12;c++){const d=c/12*Math.PI*2;l.push({x:s.x+Math.cos(d)*r.move,z:s.z+Math.sin(d)*r.move})}for(const c of l){const d=ja(n,s.id,{x:c.x,z:c.z});if(!d)continue;const h=ko(n,e,s,r,d,a,t)-o;h>.25&&(!i||h>i.gain)&&(i={gain:h,action:{type:"move",unitId:s.id,to:d}})}}return(i==null?void 0:i.action)??null}/**
 * @license
 * Copyright 2010-2023 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const to="160",Th=0,Bo=1,bh=2,Yc=1,jc=2,Pn=3,ei=0,qt=1,Dn=2,jn=0,ji=1,Ho=2,Go=3,Vo=4,Ah=5,hi=100,Rh=101,Ch=102,Wo=103,Xo=104,Lh=200,Ph=201,Ih=202,Dh=203,Sa=204,Ea=205,Uh=206,Nh=207,Fh=208,Oh=209,zh=210,kh=211,Bh=212,Hh=213,Gh=214,Vh=0,Wh=1,Xh=2,lr=3,$h=4,qh=5,Yh=6,jh=7,Kc=0,Kh=1,Zh=2,Kn=0,Jh=1,Qh=2,eu=3,Zc=4,tu=5,nu=6,Jc=300,Qi=301,es=302,wa=303,Ta=304,Mr=306,ba=1e3,pn=1001,Aa=1002,Gt=1003,$o=1004,Fr=1005,rn=1006,iu=1007,Ts=1008,Zn=1009,su=1010,ru=1011,no=1012,Qc=1013,$n=1014,qn=1015,bs=1016,ed=1017,td=1018,pi=1020,au=1021,mn=1023,ou=1024,lu=1025,mi=1026,ts=1027,cu=1028,nd=1029,du=1030,id=1031,sd=1033,Or=33776,zr=33777,kr=33778,Br=33779,qo=35840,Yo=35841,jo=35842,Ko=35843,rd=36196,Zo=37492,Jo=37496,Qo=37808,el=37809,tl=37810,nl=37811,il=37812,sl=37813,rl=37814,al=37815,ol=37816,ll=37817,cl=37818,dl=37819,hl=37820,ul=37821,Hr=36492,fl=36494,pl=36495,hu=36283,ml=36284,gl=36285,_l=36286,ad=3e3,gi=3001,uu=3200,fu=3201,od=0,pu=1,ln="",mt="srgb",zn="srgb-linear",io="display-p3",yr="display-p3-linear",cr="linear",at="srgb",dr="rec709",hr="p3",bi=7680,xl=519,mu=512,gu=513,_u=514,ld=515,xu=516,vu=517,Mu=518,yu=519,Ra=35044,vl="300 es",Ca=1035,Nn=2e3,ur=2001;class ss{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;const i=this._listeners;return i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;const s=this._listeners[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){if(this._listeners===void 0)return;const i=this._listeners[e.type];if(i!==void 0){e.target=this;const s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}}const It=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Ml=1234567;const _s=Math.PI/180,As=180/Math.PI;function Fn(){const n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(It[n&255]+It[n>>8&255]+It[n>>16&255]+It[n>>24&255]+"-"+It[e&255]+It[e>>8&255]+"-"+It[e>>16&15|64]+It[e>>24&255]+"-"+It[t&63|128]+It[t>>8&255]+"-"+It[t>>16&255]+It[t>>24&255]+It[i&255]+It[i>>8&255]+It[i>>16&255]+It[i>>24&255]).toLowerCase()}function Ft(n,e,t){return Math.max(e,Math.min(t,n))}function so(n,e){return(n%e+e)%e}function Su(n,e,t,i,s){return i+(n-e)*(s-i)/(t-e)}function Eu(n,e,t){return n!==e?(t-n)/(e-n):0}function xs(n,e,t){return(1-t)*n+t*e}function wu(n,e,t,i){return xs(n,e,1-Math.exp(-t*i))}function Tu(n,e=1){return e-Math.abs(so(n,e*2)-e)}function bu(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*(3-2*n))}function Au(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*n*(n*(n*6-15)+10))}function Ru(n,e){return n+Math.floor(Math.random()*(e-n+1))}function Cu(n,e){return n+Math.random()*(e-n)}function Lu(n){return n*(.5-Math.random())}function Pu(n){n!==void 0&&(Ml=n);let e=Ml+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Iu(n){return n*_s}function Du(n){return n*As}function La(n){return(n&n-1)===0&&n!==0}function Uu(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function fr(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function Nu(n,e,t,i,s){const r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+i)/2),d=a((e+i)/2),h=r((e-i)/2),u=a((e-i)/2),m=r((i-e)/2),_=a((i-e)/2);switch(s){case"XYX":n.set(o*d,l*h,l*u,o*c);break;case"YZY":n.set(l*u,o*d,l*h,o*c);break;case"ZXZ":n.set(l*h,l*u,o*d,o*c);break;case"XZX":n.set(o*d,l*_,l*m,o*c);break;case"YXY":n.set(l*m,o*d,l*_,o*c);break;case"ZYZ":n.set(l*_,l*m,o*d,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Sn(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function et(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}const ls={DEG2RAD:_s,RAD2DEG:As,generateUUID:Fn,clamp:Ft,euclideanModulo:so,mapLinear:Su,inverseLerp:Eu,lerp:xs,damp:wu,pingpong:Tu,smoothstep:bu,smootherstep:Au,randInt:Ru,randFloat:Cu,randFloatSpread:Lu,seededRandom:Pu,degToRad:Iu,radToDeg:Du,isPowerOfTwo:La,ceilPowerOfTwo:Uu,floorPowerOfTwo:fr,setQuaternionFromProperEuler:Nu,normalize:et,denormalize:Sn};class _e{constructor(e=0,t=0){_e.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(Ft(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class We{constructor(e,t,i,s,r,a,o,l,c){We.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c)}set(e,t,i,s,r,a,o,l,c){const d=this.elements;return d[0]=e,d[1]=s,d[2]=o,d[3]=t,d[4]=r,d[5]=l,d[6]=i,d[7]=a,d[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],d=i[4],h=i[7],u=i[2],m=i[5],_=i[8],g=s[0],p=s[3],f=s[6],x=s[1],v=s[4],E=s[7],C=s[2],A=s[5],R=s[8];return r[0]=a*g+o*x+l*C,r[3]=a*p+o*v+l*A,r[6]=a*f+o*E+l*R,r[1]=c*g+d*x+h*C,r[4]=c*p+d*v+h*A,r[7]=c*f+d*E+h*R,r[2]=u*g+m*x+_*C,r[5]=u*p+m*v+_*A,r[8]=u*f+m*E+_*R,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8];return t*a*d-t*o*c-i*r*d+i*o*l+s*r*c-s*a*l}invert(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8],h=d*a-o*c,u=o*l-d*r,m=c*r-a*l,_=t*h+i*u+s*m;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);const g=1/_;return e[0]=h*g,e[1]=(s*c-d*i)*g,e[2]=(o*i-s*a)*g,e[3]=u*g,e[4]=(d*t-s*l)*g,e[5]=(s*r-o*t)*g,e[6]=m*g,e[7]=(i*l-c*t)*g,e[8]=(a*t-i*r)*g,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(Gr.makeScale(e,t)),this}rotate(e){return this.premultiply(Gr.makeRotation(-e)),this}translate(e,t){return this.premultiply(Gr.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const Gr=new We;function cd(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function pr(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Fu(){const n=pr("canvas");return n.style.display="block",n}const yl={};function vs(n){n in yl||(yl[n]=!0,console.warn(n))}const Sl=new We().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),El=new We().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),Ds={[zn]:{transfer:cr,primaries:dr,toReference:n=>n,fromReference:n=>n},[mt]:{transfer:at,primaries:dr,toReference:n=>n.convertSRGBToLinear(),fromReference:n=>n.convertLinearToSRGB()},[yr]:{transfer:cr,primaries:hr,toReference:n=>n.applyMatrix3(El),fromReference:n=>n.applyMatrix3(Sl)},[io]:{transfer:at,primaries:hr,toReference:n=>n.convertSRGBToLinear().applyMatrix3(El),fromReference:n=>n.applyMatrix3(Sl).convertLinearToSRGB()}},Ou=new Set([zn,yr]),tt={enabled:!0,_workingColorSpace:zn,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(n){if(!Ou.has(n))throw new Error(`Unsupported working color space, "${n}".`);this._workingColorSpace=n},convert:function(n,e,t){if(this.enabled===!1||e===t||!e||!t)return n;const i=Ds[e].toReference,s=Ds[t].fromReference;return s(i(n))},fromWorkingColorSpace:function(n,e){return this.convert(n,this._workingColorSpace,e)},toWorkingColorSpace:function(n,e){return this.convert(n,e,this._workingColorSpace)},getPrimaries:function(n){return Ds[n].primaries},getTransfer:function(n){return n===ln?cr:Ds[n].transfer}};function Ki(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Vr(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let Ai;class dd{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{Ai===void 0&&(Ai=pr("canvas")),Ai.width=e.width,Ai.height=e.height;const i=Ai.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),t=Ai}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=pr("canvas");t.width=e.width,t.height=e.height;const i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);const s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Ki(r[a]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(Ki(t[i]/255)*255):t[i]=Ki(t[i]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let zu=0;class hd{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:zu++}),this.uuid=Fn(),this.data=e,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Wr(s[a].image)):r.push(Wr(s[a]))}else r=Wr(s);i.url=r}return t||(e.images[this.uuid]=i),i}}function Wr(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?dd.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let ku=0;class Yt extends ss{constructor(e=Yt.DEFAULT_IMAGE,t=Yt.DEFAULT_MAPPING,i=pn,s=pn,r=rn,a=Ts,o=mn,l=Zn,c=Yt.DEFAULT_ANISOTROPY,d=ln){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ku++}),this.uuid=Fn(),this.name="",this.source=new hd(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new _e(0,0),this.repeat=new _e(1,1),this.center=new _e(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new We,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof d=="string"?this.colorSpace=d:(vs("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=d===gi?mt:ln),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Jc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case ba:e.x=e.x-Math.floor(e.x);break;case pn:e.x=e.x<0?0:1;break;case Aa:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case ba:e.y=e.y-Math.floor(e.y);break;case pn:e.y=e.y<0?0:1;break;case Aa:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return vs("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace===mt?gi:ad}set encoding(e){vs("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=e===gi?mt:ln}}Yt.DEFAULT_IMAGE=null;Yt.DEFAULT_MAPPING=Jc;Yt.DEFAULT_ANISOTROPY=1;class At{constructor(e=0,t=0,i=0,s=1){At.prototype.isVector4=!0,this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*i+a[11]*s+a[15]*r,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r;const l=e.elements,c=l[0],d=l[4],h=l[8],u=l[1],m=l[5],_=l[9],g=l[2],p=l[6],f=l[10];if(Math.abs(d-u)<.01&&Math.abs(h-g)<.01&&Math.abs(_-p)<.01){if(Math.abs(d+u)<.1&&Math.abs(h+g)<.1&&Math.abs(_+p)<.1&&Math.abs(c+m+f-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const v=(c+1)/2,E=(m+1)/2,C=(f+1)/2,A=(d+u)/4,R=(h+g)/4,z=(_+p)/4;return v>E&&v>C?v<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(v),s=A/i,r=R/i):E>C?E<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(E),i=A/s,r=z/s):C<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(C),i=R/r,s=z/r),this.set(i,s,r,t),this}let x=Math.sqrt((p-_)*(p-_)+(h-g)*(h-g)+(u-d)*(u-d));return Math.abs(x)<.001&&(x=1),this.x=(p-_)/x,this.y=(h-g)/x,this.z=(u-d)/x,this.w=Math.acos((c+m+f-1)/2),this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Bu extends ss{constructor(e=1,t=1,i={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new At(0,0,e,t),this.scissorTest=!1,this.viewport=new At(0,0,e,t);const s={width:e,height:t,depth:1};i.encoding!==void 0&&(vs("THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace."),i.colorSpace=i.encoding===gi?mt:ln),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:rn,depthBuffer:!0,stencilBuffer:!1,depthTexture:null,samples:0},i),this.texture=new Yt(s,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=i.generateMipmaps,this.texture.internalFormat=i.internalFormat,this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.depthTexture=i.depthTexture,this.samples=i.samples}setSize(e,t,i=1){(this.width!==e||this.height!==t||this.depth!==i)&&(this.width=e,this.height=t,this.depth=i,this.texture.image.width=e,this.texture.image.height=t,this.texture.image.depth=i,this.dispose()),this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.texture=e.texture.clone(),this.texture.isRenderTargetTexture=!0;const t=Object.assign({},e.texture.image);return this.texture.source=new hd(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class vi extends Bu{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}}class ud extends Yt{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Gt,this.minFilter=Gt,this.wrapR=pn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Hu extends Yt{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Gt,this.minFilter=Gt,this.wrapR=pn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Rs{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,a,o){let l=i[s+0],c=i[s+1],d=i[s+2],h=i[s+3];const u=r[a+0],m=r[a+1],_=r[a+2],g=r[a+3];if(o===0){e[t+0]=l,e[t+1]=c,e[t+2]=d,e[t+3]=h;return}if(o===1){e[t+0]=u,e[t+1]=m,e[t+2]=_,e[t+3]=g;return}if(h!==g||l!==u||c!==m||d!==_){let p=1-o;const f=l*u+c*m+d*_+h*g,x=f>=0?1:-1,v=1-f*f;if(v>Number.EPSILON){const C=Math.sqrt(v),A=Math.atan2(C,f*x);p=Math.sin(p*A)/C,o=Math.sin(o*A)/C}const E=o*x;if(l=l*p+u*E,c=c*p+m*E,d=d*p+_*E,h=h*p+g*E,p===1-o){const C=1/Math.sqrt(l*l+c*c+d*d+h*h);l*=C,c*=C,d*=C,h*=C}}e[t]=l,e[t+1]=c,e[t+2]=d,e[t+3]=h}static multiplyQuaternionsFlat(e,t,i,s,r,a){const o=i[s],l=i[s+1],c=i[s+2],d=i[s+3],h=r[a],u=r[a+1],m=r[a+2],_=r[a+3];return e[t]=o*_+d*h+l*m-c*u,e[t+1]=l*_+d*u+c*h-o*m,e[t+2]=c*_+d*m+o*u-l*h,e[t+3]=d*_-o*h-l*u-c*m,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const i=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),d=o(s/2),h=o(r/2),u=l(i/2),m=l(s/2),_=l(r/2);switch(a){case"XYZ":this._x=u*d*h+c*m*_,this._y=c*m*h-u*d*_,this._z=c*d*_+u*m*h,this._w=c*d*h-u*m*_;break;case"YXZ":this._x=u*d*h+c*m*_,this._y=c*m*h-u*d*_,this._z=c*d*_-u*m*h,this._w=c*d*h+u*m*_;break;case"ZXY":this._x=u*d*h-c*m*_,this._y=c*m*h+u*d*_,this._z=c*d*_+u*m*h,this._w=c*d*h-u*m*_;break;case"ZYX":this._x=u*d*h-c*m*_,this._y=c*m*h+u*d*_,this._z=c*d*_-u*m*h,this._w=c*d*h+u*m*_;break;case"YZX":this._x=u*d*h+c*m*_,this._y=c*m*h+u*d*_,this._z=c*d*_-u*m*h,this._w=c*d*h-u*m*_;break;case"XZY":this._x=u*d*h-c*m*_,this._y=c*m*h-u*d*_,this._z=c*d*_+u*m*h,this._w=c*d*h+u*m*_;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,i=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],d=t[6],h=t[10],u=i+o+h;if(u>0){const m=.5/Math.sqrt(u+1);this._w=.25/m,this._x=(d-l)*m,this._y=(r-c)*m,this._z=(a-s)*m}else if(i>o&&i>h){const m=2*Math.sqrt(1+i-o-h);this._w=(d-l)/m,this._x=.25*m,this._y=(s+a)/m,this._z=(r+c)/m}else if(o>h){const m=2*Math.sqrt(1+o-i-h);this._w=(r-c)/m,this._x=(s+a)/m,this._y=.25*m,this._z=(l+d)/m}else{const m=2*Math.sqrt(1+h-i-o);this._w=(a-s)/m,this._x=(r+c)/m,this._y=(l+d)/m,this._z=.25*m}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<Number.EPSILON?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Ft(this.dot(e),-1,1)))}rotateTowards(e,t){const i=this.angleTo(e);if(i===0)return this;const s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const i=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,d=t._w;return this._x=i*d+a*o+s*c-r*l,this._y=s*d+a*l+r*o-i*c,this._z=r*d+a*c+i*l-s*o,this._w=a*d-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const i=this._x,s=this._y,r=this._z,a=this._w;let o=a*e._w+i*e._x+s*e._y+r*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=i,this._y=s,this._z=r,this;const l=1-o*o;if(l<=Number.EPSILON){const m=1-t;return this._w=m*a+t*this._w,this._x=m*i+t*this._x,this._y=m*s+t*this._y,this._z=m*r+t*this._z,this.normalize(),this}const c=Math.sqrt(l),d=Math.atan2(c,o),h=Math.sin((1-t)*d)/c,u=Math.sin(t*d)/c;return this._w=a*h+this._w*u,this._x=i*h+this._x*u,this._y=s*h+this._y*u,this._z=r*h+this._z*u,this._onChangeCallback(),this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){const e=Math.random(),t=Math.sqrt(1-e),i=Math.sqrt(e),s=2*Math.PI*Math.random(),r=2*Math.PI*Math.random();return this.set(t*Math.cos(s),i*Math.sin(r),i*Math.cos(r),t*Math.sin(s))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class I{constructor(e=0,t=0,i=0){I.prototype.isVector3=!0,this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(wl.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(wl.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){const t=this.x,i=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*i),d=2*(o*t-r*s),h=2*(r*i-a*t);return this.x=t+l*c+a*h-o*d,this.y=i+l*d+o*c-r*h,this.z=s+l*h+r*d-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const i=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Xr.copy(this).projectOnVector(e),this.sub(Xr)}reflect(e){return this.sub(Xr.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(Ft(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){const s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=(Math.random()-.5)*2,t=Math.random()*Math.PI*2,i=Math.sqrt(1-e**2);return this.x=i*Math.cos(t),this.y=i*Math.sin(t),this.z=e,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Xr=new I,wl=new Rs;class yi{constructor(e=new I(1/0,1/0,1/0),t=new I(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(cn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(cn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const i=cn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const i=e.geometry;if(i!==void 0){const r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,cn):cn.fromBufferAttribute(r,a),cn.applyMatrix4(e.matrixWorld),this.expandByPoint(cn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Us.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Us.copy(i.boundingBox)),Us.applyMatrix4(e.matrixWorld),this.union(Us)}const s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return!(e.x<this.min.x||e.x>this.max.x||e.y<this.min.y||e.y>this.max.y||e.z<this.min.z||e.z>this.max.z)}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return!(e.max.x<this.min.x||e.min.x>this.max.x||e.max.y<this.min.y||e.min.y>this.max.y||e.max.z<this.min.z||e.min.z>this.max.z)}intersectsSphere(e){return this.clampPoint(e.center,cn),cn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(cs),Ns.subVectors(this.max,cs),Ri.subVectors(e.a,cs),Ci.subVectors(e.b,cs),Li.subVectors(e.c,cs),kn.subVectors(Ci,Ri),Bn.subVectors(Li,Ci),si.subVectors(Ri,Li);let t=[0,-kn.z,kn.y,0,-Bn.z,Bn.y,0,-si.z,si.y,kn.z,0,-kn.x,Bn.z,0,-Bn.x,si.z,0,-si.x,-kn.y,kn.x,0,-Bn.y,Bn.x,0,-si.y,si.x,0];return!$r(t,Ri,Ci,Li,Ns)||(t=[1,0,0,0,1,0,0,0,1],!$r(t,Ri,Ci,Li,Ns))?!1:(Fs.crossVectors(kn,Bn),t=[Fs.x,Fs.y,Fs.z],$r(t,Ri,Ci,Li,Ns))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,cn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(cn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(bn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),bn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),bn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),bn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),bn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),bn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),bn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),bn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(bn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}const bn=[new I,new I,new I,new I,new I,new I,new I,new I],cn=new I,Us=new yi,Ri=new I,Ci=new I,Li=new I,kn=new I,Bn=new I,si=new I,cs=new I,Ns=new I,Fs=new I,ri=new I;function $r(n,e,t,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){ri.fromArray(n,r);const o=s.x*Math.abs(ri.x)+s.y*Math.abs(ri.y)+s.z*Math.abs(ri.z),l=e.dot(ri),c=t.dot(ri),d=i.dot(ri);if(Math.max(-Math.max(l,c,d),Math.min(l,c,d))>o)return!1}return!0}const Gu=new yi,ds=new I,qr=new I;class ro{constructor(e=new I,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const i=this.center;t!==void 0?i.copy(t):Gu.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;ds.subVectors(e,this.center);const t=ds.lengthSq();if(t>this.radius*this.radius){const i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(ds,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(qr.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(ds.copy(e.center).add(qr)),this.expandByPoint(ds.copy(e.center).sub(qr))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}}const An=new I,Yr=new I,Os=new I,Hn=new I,jr=new I,zs=new I,Kr=new I;class fd{constructor(e=new I,t=new I(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,An)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=An.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(An.copy(this.origin).addScaledVector(this.direction,t),An.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){Yr.copy(e).add(t).multiplyScalar(.5),Os.copy(t).sub(e).normalize(),Hn.copy(this.origin).sub(Yr);const r=e.distanceTo(t)*.5,a=-this.direction.dot(Os),o=Hn.dot(this.direction),l=-Hn.dot(Os),c=Hn.lengthSq(),d=Math.abs(1-a*a);let h,u,m,_;if(d>0)if(h=a*l-o,u=a*o-l,_=r*d,h>=0)if(u>=-_)if(u<=_){const g=1/d;h*=g,u*=g,m=h*(h+a*u+2*o)+u*(a*h+u+2*l)+c}else u=r,h=Math.max(0,-(a*u+o)),m=-h*h+u*(u+2*l)+c;else u=-r,h=Math.max(0,-(a*u+o)),m=-h*h+u*(u+2*l)+c;else u<=-_?(h=Math.max(0,-(-a*r+o)),u=h>0?-r:Math.min(Math.max(-r,-l),r),m=-h*h+u*(u+2*l)+c):u<=_?(h=0,u=Math.min(Math.max(-r,-l),r),m=u*(u+2*l)+c):(h=Math.max(0,-(a*r+o)),u=h>0?r:Math.min(Math.max(-r,-l),r),m=-h*h+u*(u+2*l)+c);else u=a>0?-r:r,h=Math.max(0,-(a*u+o)),m=-h*h+u*(u+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Yr).addScaledVector(Os,u),m}intersectSphere(e,t){An.subVectors(e.center,this.origin);const i=An.dot(this.direction),s=An.dot(An)-i*i,r=e.radius*e.radius;if(s>r)return null;const a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){const i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,a,o,l;const c=1/this.direction.x,d=1/this.direction.y,h=1/this.direction.z,u=this.origin;return c>=0?(i=(e.min.x-u.x)*c,s=(e.max.x-u.x)*c):(i=(e.max.x-u.x)*c,s=(e.min.x-u.x)*c),d>=0?(r=(e.min.y-u.y)*d,a=(e.max.y-u.y)*d):(r=(e.max.y-u.y)*d,a=(e.min.y-u.y)*d),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),h>=0?(o=(e.min.z-u.z)*h,l=(e.max.z-u.z)*h):(o=(e.max.z-u.z)*h,l=(e.min.z-u.z)*h),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,An)!==null}intersectTriangle(e,t,i,s,r){jr.subVectors(t,e),zs.subVectors(i,e),Kr.crossVectors(jr,zs);let a=this.direction.dot(Kr),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Hn.subVectors(this.origin,e);const l=o*this.direction.dot(zs.crossVectors(Hn,zs));if(l<0)return null;const c=o*this.direction.dot(jr.cross(Hn));if(c<0||l+c>a)return null;const d=-o*Hn.dot(Kr);return d<0?null:this.at(d/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Mt{constructor(e,t,i,s,r,a,o,l,c,d,h,u,m,_,g,p){Mt.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c,d,h,u,m,_,g,p)}set(e,t,i,s,r,a,o,l,c,d,h,u,m,_,g,p){const f=this.elements;return f[0]=e,f[4]=t,f[8]=i,f[12]=s,f[1]=r,f[5]=a,f[9]=o,f[13]=l,f[2]=c,f[6]=d,f[10]=h,f[14]=u,f[3]=m,f[7]=_,f[11]=g,f[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Mt().fromArray(this.elements)}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){const t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,i=e.elements,s=1/Pi.setFromMatrixColumn(e,0).length(),r=1/Pi.setFromMatrixColumn(e,1).length(),a=1/Pi.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),d=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){const u=a*d,m=a*h,_=o*d,g=o*h;t[0]=l*d,t[4]=-l*h,t[8]=c,t[1]=m+_*c,t[5]=u-g*c,t[9]=-o*l,t[2]=g-u*c,t[6]=_+m*c,t[10]=a*l}else if(e.order==="YXZ"){const u=l*d,m=l*h,_=c*d,g=c*h;t[0]=u+g*o,t[4]=_*o-m,t[8]=a*c,t[1]=a*h,t[5]=a*d,t[9]=-o,t[2]=m*o-_,t[6]=g+u*o,t[10]=a*l}else if(e.order==="ZXY"){const u=l*d,m=l*h,_=c*d,g=c*h;t[0]=u-g*o,t[4]=-a*h,t[8]=_+m*o,t[1]=m+_*o,t[5]=a*d,t[9]=g-u*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){const u=a*d,m=a*h,_=o*d,g=o*h;t[0]=l*d,t[4]=_*c-m,t[8]=u*c+g,t[1]=l*h,t[5]=g*c+u,t[9]=m*c-_,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){const u=a*l,m=a*c,_=o*l,g=o*c;t[0]=l*d,t[4]=g-u*h,t[8]=_*h+m,t[1]=h,t[5]=a*d,t[9]=-o*d,t[2]=-c*d,t[6]=m*h+_,t[10]=u-g*h}else if(e.order==="XZY"){const u=a*l,m=a*c,_=o*l,g=o*c;t[0]=l*d,t[4]=-h,t[8]=c*d,t[1]=u*h+g,t[5]=a*d,t[9]=m*h-_,t[2]=_*h-m,t[6]=o*d,t[10]=g*h+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Vu,e,Wu)}lookAt(e,t,i){const s=this.elements;return Jt.subVectors(e,t),Jt.lengthSq()===0&&(Jt.z=1),Jt.normalize(),Gn.crossVectors(i,Jt),Gn.lengthSq()===0&&(Math.abs(i.z)===1?Jt.x+=1e-4:Jt.z+=1e-4,Jt.normalize(),Gn.crossVectors(i,Jt)),Gn.normalize(),ks.crossVectors(Jt,Gn),s[0]=Gn.x,s[4]=ks.x,s[8]=Jt.x,s[1]=Gn.y,s[5]=ks.y,s[9]=Jt.y,s[2]=Gn.z,s[6]=ks.z,s[10]=Jt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],d=i[1],h=i[5],u=i[9],m=i[13],_=i[2],g=i[6],p=i[10],f=i[14],x=i[3],v=i[7],E=i[11],C=i[15],A=s[0],R=s[4],z=s[8],y=s[12],T=s[1],G=s[5],V=s[9],te=s[13],P=s[2],k=s[6],X=s[10],Y=s[14],$=s[3],q=s[7],j=s[11],ne=s[15];return r[0]=a*A+o*T+l*P+c*$,r[4]=a*R+o*G+l*k+c*q,r[8]=a*z+o*V+l*X+c*j,r[12]=a*y+o*te+l*Y+c*ne,r[1]=d*A+h*T+u*P+m*$,r[5]=d*R+h*G+u*k+m*q,r[9]=d*z+h*V+u*X+m*j,r[13]=d*y+h*te+u*Y+m*ne,r[2]=_*A+g*T+p*P+f*$,r[6]=_*R+g*G+p*k+f*q,r[10]=_*z+g*V+p*X+f*j,r[14]=_*y+g*te+p*Y+f*ne,r[3]=x*A+v*T+E*P+C*$,r[7]=x*R+v*G+E*k+C*q,r[11]=x*z+v*V+E*X+C*j,r[15]=x*y+v*te+E*Y+C*ne,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],d=e[2],h=e[6],u=e[10],m=e[14],_=e[3],g=e[7],p=e[11],f=e[15];return _*(+r*l*h-s*c*h-r*o*u+i*c*u+s*o*m-i*l*m)+g*(+t*l*m-t*c*u+r*a*u-s*a*m+s*c*d-r*l*d)+p*(+t*c*h-t*o*m-r*a*h+i*a*m+r*o*d-i*c*d)+f*(-s*o*d-t*l*h+t*o*u+s*a*h-i*a*u+i*l*d)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8],h=e[9],u=e[10],m=e[11],_=e[12],g=e[13],p=e[14],f=e[15],x=h*p*c-g*u*c+g*l*m-o*p*m-h*l*f+o*u*f,v=_*u*c-d*p*c-_*l*m+a*p*m+d*l*f-a*u*f,E=d*g*c-_*h*c+_*o*m-a*g*m-d*o*f+a*h*f,C=_*h*l-d*g*l-_*o*u+a*g*u+d*o*p-a*h*p,A=t*x+i*v+s*E+r*C;if(A===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const R=1/A;return e[0]=x*R,e[1]=(g*u*r-h*p*r-g*s*m+i*p*m+h*s*f-i*u*f)*R,e[2]=(o*p*r-g*l*r+g*s*c-i*p*c-o*s*f+i*l*f)*R,e[3]=(h*l*r-o*u*r-h*s*c+i*u*c+o*s*m-i*l*m)*R,e[4]=v*R,e[5]=(d*p*r-_*u*r+_*s*m-t*p*m-d*s*f+t*u*f)*R,e[6]=(_*l*r-a*p*r-_*s*c+t*p*c+a*s*f-t*l*f)*R,e[7]=(a*u*r-d*l*r+d*s*c-t*u*c-a*s*m+t*l*m)*R,e[8]=E*R,e[9]=(_*h*r-d*g*r-_*i*m+t*g*m+d*i*f-t*h*f)*R,e[10]=(a*g*r-_*o*r+_*i*c-t*g*c-a*i*f+t*o*f)*R,e[11]=(d*o*r-a*h*r-d*i*c+t*h*c+a*i*m-t*o*m)*R,e[12]=C*R,e[13]=(d*g*s-_*h*s+_*i*u-t*g*u-d*i*p+t*h*p)*R,e[14]=(_*o*s-a*g*s-_*i*l+t*g*l+a*i*p-t*o*p)*R,e[15]=(a*h*s-d*o*s+d*i*l-t*h*l-a*i*u+t*o*u)*R,this}scale(e){const t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const i=Math.cos(t),s=Math.sin(t),r=1-i,a=e.x,o=e.y,l=e.z,c=r*a,d=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,d*o+i,d*l-s*a,0,c*l-s*o,d*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){const s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,d=a+a,h=o+o,u=r*c,m=r*d,_=r*h,g=a*d,p=a*h,f=o*h,x=l*c,v=l*d,E=l*h,C=i.x,A=i.y,R=i.z;return s[0]=(1-(g+f))*C,s[1]=(m+E)*C,s[2]=(_-v)*C,s[3]=0,s[4]=(m-E)*A,s[5]=(1-(u+f))*A,s[6]=(p+x)*A,s[7]=0,s[8]=(_+v)*R,s[9]=(p-x)*R,s[10]=(1-(u+g))*R,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){const s=this.elements;let r=Pi.set(s[0],s[1],s[2]).length();const a=Pi.set(s[4],s[5],s[6]).length(),o=Pi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],dn.copy(this);const c=1/r,d=1/a,h=1/o;return dn.elements[0]*=c,dn.elements[1]*=c,dn.elements[2]*=c,dn.elements[4]*=d,dn.elements[5]*=d,dn.elements[6]*=d,dn.elements[8]*=h,dn.elements[9]*=h,dn.elements[10]*=h,t.setFromRotationMatrix(dn),i.x=r,i.y=a,i.z=o,this}makePerspective(e,t,i,s,r,a,o=Nn){const l=this.elements,c=2*r/(t-e),d=2*r/(i-s),h=(t+e)/(t-e),u=(i+s)/(i-s);let m,_;if(o===Nn)m=-(a+r)/(a-r),_=-2*a*r/(a-r);else if(o===ur)m=-a/(a-r),_=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=h,l[12]=0,l[1]=0,l[5]=d,l[9]=u,l[13]=0,l[2]=0,l[6]=0,l[10]=m,l[14]=_,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,i,s,r,a,o=Nn){const l=this.elements,c=1/(t-e),d=1/(i-s),h=1/(a-r),u=(t+e)*c,m=(i+s)*d;let _,g;if(o===Nn)_=(a+r)*h,g=-2*h;else if(o===ur)_=r*h,g=-1*h;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-u,l[1]=0,l[5]=2*d,l[9]=0,l[13]=-m,l[2]=0,l[6]=0,l[10]=g,l[14]=-_,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){const t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}}const Pi=new I,dn=new Mt,Vu=new I(0,0,0),Wu=new I(1,1,1),Gn=new I,ks=new I,Jt=new I,Tl=new Mt,bl=new Rs;class Sr{constructor(e=0,t=0,i=0,s=Sr.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){const s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],d=s[9],h=s[2],u=s[6],m=s[10];switch(t){case"XYZ":this._y=Math.asin(Ft(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-d,m),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Ft(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(o,m),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ft(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-h,m),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Ft(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(u,m),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Ft(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-d,c),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(o,m));break;case"XZY":this._z=Math.asin(-Ft(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-d,m),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return Tl.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Tl,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return bl.setFromEuler(this),this.setFromQuaternion(bl,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Sr.DEFAULT_ORDER="XYZ";class ao{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let Xu=0;const Al=new I,Ii=new Rs,Rn=new Mt,Bs=new I,hs=new I,$u=new I,qu=new Rs,Rl=new I(1,0,0),Cl=new I(0,1,0),Ll=new I(0,0,1),Yu={type:"added"},ju={type:"removed"};class Rt extends ss{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Xu++}),this.uuid=Fn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Rt.DEFAULT_UP.clone();const e=new I,t=new Sr,i=new Rs,s=new I(1,1,1);function r(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Mt},normalMatrix:{value:new We}}),this.matrix=new Mt,this.matrixWorld=new Mt,this.matrixAutoUpdate=Rt.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Rt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ao,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ii.setFromAxisAngle(e,t),this.quaternion.multiply(Ii),this}rotateOnWorldAxis(e,t){return Ii.setFromAxisAngle(e,t),this.quaternion.premultiply(Ii),this}rotateX(e){return this.rotateOnAxis(Rl,e)}rotateY(e){return this.rotateOnAxis(Cl,e)}rotateZ(e){return this.rotateOnAxis(Ll,e)}translateOnAxis(e,t){return Al.copy(e).applyQuaternion(this.quaternion),this.position.add(Al.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Rl,e)}translateY(e){return this.translateOnAxis(Cl,e)}translateZ(e){return this.translateOnAxis(Ll,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Rn.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Bs.copy(e):Bs.set(e,t,i);const s=this.parent;this.updateWorldMatrix(!0,!1),hs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Rn.lookAt(hs,Bs,this.up):Rn.lookAt(Bs,hs,this.up),this.quaternion.setFromRotationMatrix(Rn),s&&(Rn.extractRotation(s.matrixWorld),Ii.setFromRotationMatrix(Rn),this.quaternion.premultiply(Ii.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.parent!==null&&e.parent.remove(e),e.parent=this,this.children.push(e),e.dispatchEvent(Yu)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(ju)),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Rn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Rn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Rn),this.add(e),e.updateWorldMatrix(!1,!0),this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){const a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(hs,e,$u),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(hs,qu,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let i=0,s=t.length;i<s;i++){const r=t[i];(r.matrixWorldAutoUpdate===!0||e===!0)&&r.updateMatrixWorld(e)}}updateWorldMatrix(e,t){const i=this.parent;if(e===!0&&i!==null&&i.matrixWorldAutoUpdate===!0&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),t===!0){const s=this.children;for(let r=0,a=s.length;r<a;r++){const o=s[r];o.matrixWorldAutoUpdate===!0&&o.updateWorldMatrix(!1,!0)}}}toJSON(e){const t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),s.maxGeometryCount=this._maxGeometryCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(e),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,d=l.length;c<d;c++){const h=l[c];r(e.shapes,h)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){const o=a(e.geometries),l=a(e.materials),c=a(e.textures),d=a(e.images),h=a(e.shapes),u=a(e.skeletons),m=a(e.animations),_=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),d.length>0&&(i.images=d),h.length>0&&(i.shapes=h),u.length>0&&(i.skeletons=u),m.length>0&&(i.animations=m),_.length>0&&(i.nodes=_)}return i.object=s,i;function a(o){const l=[];for(const c in o){const d=o[c];delete d.metadata,l.push(d)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){const s=e.children[i];this.add(s.clone())}return this}}Rt.DEFAULT_UP=new I(0,1,0);Rt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Rt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const hn=new I,Cn=new I,Zr=new I,Ln=new I,Di=new I,Ui=new I,Pl=new I,Jr=new I,Qr=new I,ea=new I;let Hs=!1;class an{constructor(e=new I,t=new I,i=new I){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),hn.subVectors(e,t),s.cross(hn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){hn.subVectors(s,t),Cn.subVectors(i,t),Zr.subVectors(e,t);const a=hn.dot(hn),o=hn.dot(Cn),l=hn.dot(Zr),c=Cn.dot(Cn),d=Cn.dot(Zr),h=a*c-o*o;if(h===0)return r.set(0,0,0),null;const u=1/h,m=(c*l-o*d)*u,_=(a*d-o*l)*u;return r.set(1-m-_,_,m)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,Ln)===null?!1:Ln.x>=0&&Ln.y>=0&&Ln.x+Ln.y<=1}static getUV(e,t,i,s,r,a,o,l){return Hs===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Hs=!0),this.getInterpolation(e,t,i,s,r,a,o,l)}static getInterpolation(e,t,i,s,r,a,o,l){return this.getBarycoord(e,t,i,s,Ln)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Ln.x),l.addScaledVector(a,Ln.y),l.addScaledVector(o,Ln.z),l)}static isFrontFacing(e,t,i,s){return hn.subVectors(i,t),Cn.subVectors(e,t),hn.cross(Cn).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return hn.subVectors(this.c,this.b),Cn.subVectors(this.a,this.b),hn.cross(Cn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return an.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return an.getBarycoord(e,this.a,this.b,this.c,t)}getUV(e,t,i,s,r){return Hs===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Hs=!0),an.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}getInterpolation(e,t,i,s,r){return an.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return an.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return an.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const i=this.a,s=this.b,r=this.c;let a,o;Di.subVectors(s,i),Ui.subVectors(r,i),Jr.subVectors(e,i);const l=Di.dot(Jr),c=Ui.dot(Jr);if(l<=0&&c<=0)return t.copy(i);Qr.subVectors(e,s);const d=Di.dot(Qr),h=Ui.dot(Qr);if(d>=0&&h<=d)return t.copy(s);const u=l*h-d*c;if(u<=0&&l>=0&&d<=0)return a=l/(l-d),t.copy(i).addScaledVector(Di,a);ea.subVectors(e,r);const m=Di.dot(ea),_=Ui.dot(ea);if(_>=0&&m<=_)return t.copy(r);const g=m*c-l*_;if(g<=0&&c>=0&&_<=0)return o=c/(c-_),t.copy(i).addScaledVector(Ui,o);const p=d*_-m*h;if(p<=0&&h-d>=0&&m-_>=0)return Pl.subVectors(r,s),o=(h-d)/(h-d+(m-_)),t.copy(s).addScaledVector(Pl,o);const f=1/(p+g+u);return a=g*f,o=u*f,t.copy(i).addScaledVector(Di,a).addScaledVector(Ui,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const pd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Vn={h:0,s:0,l:0},Gs={h:0,s:0,l:0};function ta(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}class Ee{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=mt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,tt.toWorkingColorSpace(this,t),this}setRGB(e,t,i,s=tt.workingColorSpace){return this.r=e,this.g=t,this.b=i,tt.toWorkingColorSpace(this,s),this}setHSL(e,t,i,s=tt.workingColorSpace){if(e=so(e,1),t=Ft(t,0,1),i=Ft(i,0,1),t===0)this.r=this.g=this.b=i;else{const r=i<=.5?i*(1+t):i+t-i*t,a=2*i-r;this.r=ta(a,r,e+1/3),this.g=ta(a,r,e),this.b=ta(a,r,e-1/3)}return tt.toWorkingColorSpace(this,s),this}setStyle(e,t=mt){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=mt){const i=pd[e.toLowerCase()];return i!==void 0?this.setHex(i,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ki(e.r),this.g=Ki(e.g),this.b=Ki(e.b),this}copyLinearToSRGB(e){return this.r=Vr(e.r),this.g=Vr(e.g),this.b=Vr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=mt){return tt.fromWorkingColorSpace(Dt.copy(this),e),Math.round(Ft(Dt.r*255,0,255))*65536+Math.round(Ft(Dt.g*255,0,255))*256+Math.round(Ft(Dt.b*255,0,255))}getHexString(e=mt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=tt.workingColorSpace){tt.fromWorkingColorSpace(Dt.copy(this),t);const i=Dt.r,s=Dt.g,r=Dt.b,a=Math.max(i,s,r),o=Math.min(i,s,r);let l,c;const d=(o+a)/2;if(o===a)l=0,c=0;else{const h=a-o;switch(c=d<=.5?h/(a+o):h/(2-a-o),a){case i:l=(s-r)/h+(s<r?6:0);break;case s:l=(r-i)/h+2;break;case r:l=(i-s)/h+4;break}l/=6}return e.h=l,e.s=c,e.l=d,e}getRGB(e,t=tt.workingColorSpace){return tt.fromWorkingColorSpace(Dt.copy(this),t),e.r=Dt.r,e.g=Dt.g,e.b=Dt.b,e}getStyle(e=mt){tt.fromWorkingColorSpace(Dt.copy(this),e);const t=Dt.r,i=Dt.g,s=Dt.b;return e!==mt?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(Vn),this.setHSL(Vn.h+e,Vn.s+t,Vn.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Vn),e.getHSL(Gs);const i=xs(Vn.h,Gs.h,t),s=xs(Vn.s,Gs.s,t),r=xs(Vn.l,Gs.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Dt=new Ee;Ee.NAMES=pd;let Ku=0;class rs extends ss{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Ku++}),this.uuid=Fn(),this.name="",this.type="Material",this.blending=ji,this.side=ei,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Sa,this.blendDst=Ea,this.blendEquation=hi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ee(0,0,0),this.blendAlpha=0,this.depthFunc=lr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=xl,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=bi,this.stencilZFail=bi,this.stencilZPass=bi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const i=e[t];if(i===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==ji&&(i.blending=this.blending),this.side!==ei&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==Sa&&(i.blendSrc=this.blendSrc),this.blendDst!==Ea&&(i.blendDst=this.blendDst),this.blendEquation!==hi&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==lr&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==xl&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==bi&&(i.stencilFail=this.stencilFail),this.stencilZFail!==bi&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==bi&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(t){const r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let i=null;if(t!==null){const s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}class $t extends rs{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ee(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=Kc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const xt=new I,Vs=new _e;class _n{constructor(e,t,i=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=Ra,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=qn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}get updateRange(){return console.warn("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Vs.fromBufferAttribute(this,t),Vs.applyMatrix3(e),this.setXY(t,Vs.x,Vs.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)xt.fromBufferAttribute(this,t),xt.applyMatrix3(e),this.setXYZ(t,xt.x,xt.y,xt.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)xt.fromBufferAttribute(this,t),xt.applyMatrix4(e),this.setXYZ(t,xt.x,xt.y,xt.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)xt.fromBufferAttribute(this,t),xt.applyNormalMatrix(e),this.setXYZ(t,xt.x,xt.y,xt.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)xt.fromBufferAttribute(this,t),xt.transformDirection(e),this.setXYZ(t,xt.x,xt.y,xt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=Sn(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=et(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Sn(t,this.array)),t}setX(e,t){return this.normalized&&(t=et(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Sn(t,this.array)),t}setY(e,t){return this.normalized&&(t=et(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Sn(t,this.array)),t}setZ(e,t){return this.normalized&&(t=et(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Sn(t,this.array)),t}setW(e,t){return this.normalized&&(t=et(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=et(t,this.array),i=et(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=et(t,this.array),i=et(i,this.array),s=et(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=et(t,this.array),i=et(i,this.array),s=et(s,this.array),r=et(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Ra&&(e.usage=this.usage),e}}class md extends _n{constructor(e,t,i){super(new Uint16Array(e),t,i)}}class gd extends _n{constructor(e,t,i){super(new Uint32Array(e),t,i)}}class nt extends _n{constructor(e,t,i){super(new Float32Array(e),t,i)}}let Zu=0;const sn=new Mt,na=new Rt,Ni=new I,Qt=new yi,us=new yi,bt=new I;class Xt extends ss{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Zu++}),this.uuid=Fn(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(cd(e)?gd:md)(e,1):this.index=e,this}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const r=new We().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return sn.makeRotationFromQuaternion(e),this.applyMatrix4(sn),this}rotateX(e){return sn.makeRotationX(e),this.applyMatrix4(sn),this}rotateY(e){return sn.makeRotationY(e),this.applyMatrix4(sn),this}rotateZ(e){return sn.makeRotationZ(e),this.applyMatrix4(sn),this}translate(e,t,i){return sn.makeTranslation(e,t,i),this.applyMatrix4(sn),this}scale(e,t,i){return sn.makeScale(e,t,i),this.applyMatrix4(sn),this}lookAt(e){return na.lookAt(e),na.updateMatrix(),this.applyMatrix4(na.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ni).negate(),this.translate(Ni.x,Ni.y,Ni.z),this}setFromPoints(e){const t=[];for(let i=0,s=e.length;i<s;i++){const r=e[i];t.push(r.x,r.y,r.z||0)}return this.setAttribute("position",new nt(t,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new yi);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingBox.set(new I(-1/0,-1/0,-1/0),new I(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){const r=t[i];Qt.setFromBufferAttribute(r),this.morphTargetsRelative?(bt.addVectors(this.boundingBox.min,Qt.min),this.boundingBox.expandByPoint(bt),bt.addVectors(this.boundingBox.max,Qt.max),this.boundingBox.expandByPoint(bt)):(this.boundingBox.expandByPoint(Qt.min),this.boundingBox.expandByPoint(Qt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ro);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingSphere.set(new I,1/0);return}if(e){const i=this.boundingSphere.center;if(Qt.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){const o=t[r];us.setFromBufferAttribute(o),this.morphTargetsRelative?(bt.addVectors(Qt.min,us.min),Qt.expandByPoint(bt),bt.addVectors(Qt.max,us.max),Qt.expandByPoint(bt)):(Qt.expandByPoint(us.min),Qt.expandByPoint(us.max))}Qt.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)bt.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(bt));if(t)for(let r=0,a=t.length;r<a;r++){const o=t[r],l=this.morphTargetsRelative;for(let c=0,d=o.count;c<d;c++)bt.fromBufferAttribute(o,c),l&&(Ni.fromBufferAttribute(e,c),bt.add(Ni)),s=Math.max(s,i.distanceToSquared(bt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=e.array,s=t.position.array,r=t.normal.array,a=t.uv.array,o=s.length/3;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new _n(new Float32Array(4*o),4));const l=this.getAttribute("tangent").array,c=[],d=[];for(let T=0;T<o;T++)c[T]=new I,d[T]=new I;const h=new I,u=new I,m=new I,_=new _e,g=new _e,p=new _e,f=new I,x=new I;function v(T,G,V){h.fromArray(s,T*3),u.fromArray(s,G*3),m.fromArray(s,V*3),_.fromArray(a,T*2),g.fromArray(a,G*2),p.fromArray(a,V*2),u.sub(h),m.sub(h),g.sub(_),p.sub(_);const te=1/(g.x*p.y-p.x*g.y);isFinite(te)&&(f.copy(u).multiplyScalar(p.y).addScaledVector(m,-g.y).multiplyScalar(te),x.copy(m).multiplyScalar(g.x).addScaledVector(u,-p.x).multiplyScalar(te),c[T].add(f),c[G].add(f),c[V].add(f),d[T].add(x),d[G].add(x),d[V].add(x))}let E=this.groups;E.length===0&&(E=[{start:0,count:i.length}]);for(let T=0,G=E.length;T<G;++T){const V=E[T],te=V.start,P=V.count;for(let k=te,X=te+P;k<X;k+=3)v(i[k+0],i[k+1],i[k+2])}const C=new I,A=new I,R=new I,z=new I;function y(T){R.fromArray(r,T*3),z.copy(R);const G=c[T];C.copy(G),C.sub(R.multiplyScalar(R.dot(G))).normalize(),A.crossVectors(z,G);const te=A.dot(d[T])<0?-1:1;l[T*4]=C.x,l[T*4+1]=C.y,l[T*4+2]=C.z,l[T*4+3]=te}for(let T=0,G=E.length;T<G;++T){const V=E[T],te=V.start,P=V.count;for(let k=te,X=te+P;k<X;k+=3)y(i[k+0]),y(i[k+1]),y(i[k+2])}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new _n(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let u=0,m=i.count;u<m;u++)i.setXYZ(u,0,0,0);const s=new I,r=new I,a=new I,o=new I,l=new I,c=new I,d=new I,h=new I;if(e)for(let u=0,m=e.count;u<m;u+=3){const _=e.getX(u+0),g=e.getX(u+1),p=e.getX(u+2);s.fromBufferAttribute(t,_),r.fromBufferAttribute(t,g),a.fromBufferAttribute(t,p),d.subVectors(a,r),h.subVectors(s,r),d.cross(h),o.fromBufferAttribute(i,_),l.fromBufferAttribute(i,g),c.fromBufferAttribute(i,p),o.add(d),l.add(d),c.add(d),i.setXYZ(_,o.x,o.y,o.z),i.setXYZ(g,l.x,l.y,l.z),i.setXYZ(p,c.x,c.y,c.z)}else for(let u=0,m=t.count;u<m;u+=3)s.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),a.fromBufferAttribute(t,u+2),d.subVectors(a,r),h.subVectors(s,r),d.cross(h),i.setXYZ(u+0,d.x,d.y,d.z),i.setXYZ(u+1,d.x,d.y,d.z),i.setXYZ(u+2,d.x,d.y,d.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)bt.fromBufferAttribute(e,t),bt.normalize(),e.setXYZ(t,bt.x,bt.y,bt.z)}toNonIndexed(){function e(o,l){const c=o.array,d=o.itemSize,h=o.normalized,u=new c.constructor(l.length*d);let m=0,_=0;for(let g=0,p=l.length;g<p;g++){o.isInterleavedBufferAttribute?m=l[g]*o.data.stride+o.offset:m=l[g]*d;for(let f=0;f<d;f++)u[_++]=c[m++]}return new _n(u,d,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new Xt,i=this.index.array,s=this.attributes;for(const o in s){const l=s[o],c=e(l,i);t.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let d=0,h=c.length;d<h;d++){const u=c[d],m=e(u,i);l.push(m)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const i=this.attributes;for(const l in i){const c=i[l];e.data.attributes[l]=c.toJSON(e.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],d=[];for(let h=0,u=c.length;h<u;h++){const m=c[h];d.push(m.toJSON(e.data))}d.length>0&&(s[l]=d,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const i=e.index;i!==null&&this.setIndex(i.clone(t));const s=e.attributes;for(const c in s){const d=s[c];this.setAttribute(c,d.clone(t))}const r=e.morphAttributes;for(const c in r){const d=[],h=r[c];for(let u=0,m=h.length;u<m;u++)d.push(h[u].clone(t));this.morphAttributes[c]=d}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let c=0,d=a.length;c<d;c++){const h=a[c];this.addGroup(h.start,h.count,h.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Il=new Mt,ai=new fd,Ws=new ro,Dl=new I,Fi=new I,Oi=new I,zi=new I,ia=new I,Xs=new I,$s=new _e,qs=new _e,Ys=new _e,Ul=new I,Nl=new I,Fl=new I,js=new I,Ks=new I;class Ye extends Rt{constructor(e=new Xt,t=new $t){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){const s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){const i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(s,e);const o=this.morphTargetInfluences;if(r&&o){Xs.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const d=o[l],h=r[l];d!==0&&(ia.fromBufferAttribute(h,e),a?Xs.addScaledVector(ia,d):Xs.addScaledVector(ia.sub(t),d))}t.add(Xs)}return t}raycast(e,t){const i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Ws.copy(i.boundingSphere),Ws.applyMatrix4(r),ai.copy(e.ray).recast(e.near),!(Ws.containsPoint(ai.origin)===!1&&(ai.intersectSphere(Ws,Dl)===null||ai.origin.distanceToSquared(Dl)>(e.far-e.near)**2))&&(Il.copy(r).invert(),ai.copy(e.ray).applyMatrix4(Il),!(i.boundingBox!==null&&ai.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,ai)))}_computeIntersections(e,t,i){let s;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,d=r.attributes.uv1,h=r.attributes.normal,u=r.groups,m=r.drawRange;if(o!==null)if(Array.isArray(a))for(let _=0,g=u.length;_<g;_++){const p=u[_],f=a[p.materialIndex],x=Math.max(p.start,m.start),v=Math.min(o.count,Math.min(p.start+p.count,m.start+m.count));for(let E=x,C=v;E<C;E+=3){const A=o.getX(E),R=o.getX(E+1),z=o.getX(E+2);s=Zs(this,f,e,i,c,d,h,A,R,z),s&&(s.faceIndex=Math.floor(E/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{const _=Math.max(0,m.start),g=Math.min(o.count,m.start+m.count);for(let p=_,f=g;p<f;p+=3){const x=o.getX(p),v=o.getX(p+1),E=o.getX(p+2);s=Zs(this,a,e,i,c,d,h,x,v,E),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let _=0,g=u.length;_<g;_++){const p=u[_],f=a[p.materialIndex],x=Math.max(p.start,m.start),v=Math.min(l.count,Math.min(p.start+p.count,m.start+m.count));for(let E=x,C=v;E<C;E+=3){const A=E,R=E+1,z=E+2;s=Zs(this,f,e,i,c,d,h,A,R,z),s&&(s.faceIndex=Math.floor(E/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{const _=Math.max(0,m.start),g=Math.min(l.count,m.start+m.count);for(let p=_,f=g;p<f;p+=3){const x=p,v=p+1,E=p+2;s=Zs(this,a,e,i,c,d,h,x,v,E),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}}}function Ju(n,e,t,i,s,r,a,o){let l;if(e.side===qt?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,e.side===ei,o),l===null)return null;Ks.copy(o),Ks.applyMatrix4(n.matrixWorld);const c=t.ray.origin.distanceTo(Ks);return c<t.near||c>t.far?null:{distance:c,point:Ks.clone(),object:n}}function Zs(n,e,t,i,s,r,a,o,l,c){n.getVertexPosition(o,Fi),n.getVertexPosition(l,Oi),n.getVertexPosition(c,zi);const d=Ju(n,e,t,i,Fi,Oi,zi,js);if(d){s&&($s.fromBufferAttribute(s,o),qs.fromBufferAttribute(s,l),Ys.fromBufferAttribute(s,c),d.uv=an.getInterpolation(js,Fi,Oi,zi,$s,qs,Ys,new _e)),r&&($s.fromBufferAttribute(r,o),qs.fromBufferAttribute(r,l),Ys.fromBufferAttribute(r,c),d.uv1=an.getInterpolation(js,Fi,Oi,zi,$s,qs,Ys,new _e),d.uv2=d.uv1),a&&(Ul.fromBufferAttribute(a,o),Nl.fromBufferAttribute(a,l),Fl.fromBufferAttribute(a,c),d.normal=an.getInterpolation(js,Fi,Oi,zi,Ul,Nl,Fl,new I),d.normal.dot(i.direction)>0&&d.normal.multiplyScalar(-1));const h={a:o,b:l,c,normal:new I,materialIndex:0};an.getNormal(Fi,Oi,zi,h.normal),d.face=h}return d}class vt extends Xt{constructor(e=1,t=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};const o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],d=[],h=[];let u=0,m=0;_("z","y","x",-1,-1,i,t,e,a,r,0),_("z","y","x",1,-1,i,t,-e,a,r,1),_("x","z","y",1,1,e,i,t,s,a,2),_("x","z","y",1,-1,e,i,-t,s,a,3),_("x","y","z",1,-1,e,t,i,s,r,4),_("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new nt(c,3)),this.setAttribute("normal",new nt(d,3)),this.setAttribute("uv",new nt(h,2));function _(g,p,f,x,v,E,C,A,R,z,y){const T=E/R,G=C/z,V=E/2,te=C/2,P=A/2,k=R+1,X=z+1;let Y=0,$=0;const q=new I;for(let j=0;j<X;j++){const ne=j*G-te;for(let ie=0;ie<k;ie++){const W=ie*T-V;q[g]=W*x,q[p]=ne*v,q[f]=P,c.push(q.x,q.y,q.z),q[g]=0,q[p]=0,q[f]=A>0?1:-1,d.push(q.x,q.y,q.z),h.push(ie/R),h.push(1-j/z),Y+=1}}for(let j=0;j<z;j++)for(let ne=0;ne<R;ne++){const ie=u+ne+k*j,W=u+ne+k*(j+1),K=u+(ne+1)+k*(j+1),ce=u+(ne+1)+k*j;l.push(ie,W,ce),l.push(W,K,ce),$+=6}o.addGroup(m,$,y),m+=$,u+=Y}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new vt(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function ns(n){const e={};for(const t in n){e[t]={};for(const i in n[t]){const s=n[t][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone():Array.isArray(s)?e[t][i]=s.slice():e[t][i]=s}}return e}function Ht(n){const e={};for(let t=0;t<n.length;t++){const i=ns(n[t]);for(const s in i)e[s]=i[s]}return e}function Qu(n){const e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function _d(n){return n.getRenderTarget()===null?n.outputColorSpace:tt.workingColorSpace}const ef={clone:ns,merge:Ht};var tf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,nf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Mi extends rs{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=tf,this.fragmentShader=nf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1,clipCullDistance:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ns(e.uniforms),this.uniformsGroups=Qu(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const i={};for(const s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}}class xd extends Rt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Mt,this.projectionMatrix=new Mt,this.projectionMatrixInverse=new Mt,this.coordinateSystem=Nn}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}class on extends xd{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=As*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(_s*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return As*2*Math.atan(Math.tan(_s*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(e,t,i,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(_s*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}const o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const ki=-90,Bi=1;class sf extends Rt{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new on(ki,Bi,e,t);s.layers=this.layers,this.add(s);const r=new on(ki,Bi,e,t);r.layers=this.layers,this.add(r);const a=new on(ki,Bi,e,t);a.layers=this.layers,this.add(a);const o=new on(ki,Bi,e,t);o.layers=this.layers,this.add(o);const l=new on(ki,Bi,e,t);l.layers=this.layers,this.add(l);const c=new on(ki,Bi,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[i,s,r,a,o,l]=t;for(const c of t)this.remove(c);if(e===Nn)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===ur)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,d]=this.children,h=e.getRenderTarget(),u=e.getActiveCubeFace(),m=e.getActiveMipmapLevel(),_=e.xr.enabled;e.xr.enabled=!1;const g=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,e.setRenderTarget(i,0,s),e.render(t,r),e.setRenderTarget(i,1,s),e.render(t,a),e.setRenderTarget(i,2,s),e.render(t,o),e.setRenderTarget(i,3,s),e.render(t,l),e.setRenderTarget(i,4,s),e.render(t,c),i.texture.generateMipmaps=g,e.setRenderTarget(i,5,s),e.render(t,d),e.setRenderTarget(h,u,m),e.xr.enabled=_,i.texture.needsPMREMUpdate=!0}}class vd extends Yt{constructor(e,t,i,s,r,a,o,l,c,d){e=e!==void 0?e:[],t=t!==void 0?t:Qi,super(e,t,i,s,r,a,o,l,c,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class rf extends vi{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];t.encoding!==void 0&&(vs("THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace."),t.colorSpace=t.encoding===gi?mt:ln),this.texture=new vd(s,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:rn}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new vt(5,5,5),r=new Mi({name:"CubemapFromEquirect",uniforms:ns(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:qt,blending:jn});r.uniforms.tEquirect.value=t;const a=new Ye(s,r),o=t.minFilter;return t.minFilter===Ts&&(t.minFilter=rn),new sf(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,i,s){const r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,s);e.setRenderTarget(r)}}const sa=new I,af=new I,of=new We;class Wn{constructor(e=new I(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){const s=sa.subVectors(i,t).cross(af.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const i=e.delta(sa),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(i,r)}intersectsLine(e){const t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const i=t||of.getNormalMatrix(e),s=this.coplanarPoint(sa).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const oi=new ro,Js=new I;class oo{constructor(e=new Wn,t=new Wn,i=new Wn,s=new Wn,r=new Wn,a=new Wn){this.planes=[e,t,i,s,r,a]}set(e,t,i,s,r,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){const t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=Nn){const i=this.planes,s=e.elements,r=s[0],a=s[1],o=s[2],l=s[3],c=s[4],d=s[5],h=s[6],u=s[7],m=s[8],_=s[9],g=s[10],p=s[11],f=s[12],x=s[13],v=s[14],E=s[15];if(i[0].setComponents(l-r,u-c,p-m,E-f).normalize(),i[1].setComponents(l+r,u+c,p+m,E+f).normalize(),i[2].setComponents(l+a,u+d,p+_,E+x).normalize(),i[3].setComponents(l-a,u-d,p-_,E-x).normalize(),i[4].setComponents(l-o,u-h,p-g,E-v).normalize(),t===Nn)i[5].setComponents(l+o,u+h,p+g,E+v).normalize();else if(t===ur)i[5].setComponents(o,h,g,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),oi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),oi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(oi)}intersectsSprite(e){return oi.center.set(0,0,0),oi.radius=.7071067811865476,oi.applyMatrix4(e.matrixWorld),this.intersectsSphere(oi)}intersectsSphere(e){const t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let i=0;i<6;i++){const s=t[i];if(Js.x=s.normal.x>0?e.max.x:e.min.x,Js.y=s.normal.y>0?e.max.y:e.min.y,Js.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Js)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function Md(){let n=null,e=!1,t=null,i=null;function s(r,a){t(r,a),i=n.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function lf(n,e){const t=e.isWebGL2,i=new WeakMap;function s(c,d){const h=c.array,u=c.usage,m=h.byteLength,_=n.createBuffer();n.bindBuffer(d,_),n.bufferData(d,h,u),c.onUploadCallback();let g;if(h instanceof Float32Array)g=n.FLOAT;else if(h instanceof Uint16Array)if(c.isFloat16BufferAttribute)if(t)g=n.HALF_FLOAT;else throw new Error("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.");else g=n.UNSIGNED_SHORT;else if(h instanceof Int16Array)g=n.SHORT;else if(h instanceof Uint32Array)g=n.UNSIGNED_INT;else if(h instanceof Int32Array)g=n.INT;else if(h instanceof Int8Array)g=n.BYTE;else if(h instanceof Uint8Array)g=n.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)g=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:_,type:g,bytesPerElement:h.BYTES_PER_ELEMENT,version:c.version,size:m}}function r(c,d,h){const u=d.array,m=d._updateRange,_=d.updateRanges;if(n.bindBuffer(h,c),m.count===-1&&_.length===0&&n.bufferSubData(h,0,u),_.length!==0){for(let g=0,p=_.length;g<p;g++){const f=_[g];t?n.bufferSubData(h,f.start*u.BYTES_PER_ELEMENT,u,f.start,f.count):n.bufferSubData(h,f.start*u.BYTES_PER_ELEMENT,u.subarray(f.start,f.start+f.count))}d.clearUpdateRanges()}m.count!==-1&&(t?n.bufferSubData(h,m.offset*u.BYTES_PER_ELEMENT,u,m.offset,m.count):n.bufferSubData(h,m.offset*u.BYTES_PER_ELEMENT,u.subarray(m.offset,m.offset+m.count)),m.count=-1),d.onUploadCallback()}function a(c){return c.isInterleavedBufferAttribute&&(c=c.data),i.get(c)}function o(c){c.isInterleavedBufferAttribute&&(c=c.data);const d=i.get(c);d&&(n.deleteBuffer(d.buffer),i.delete(c))}function l(c,d){if(c.isGLBufferAttribute){const u=i.get(c);(!u||u.version<c.version)&&i.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}c.isInterleavedBufferAttribute&&(c=c.data);const h=i.get(c);if(h===void 0)i.set(c,s(c,d));else if(h.version<c.version){if(h.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");r(h.buffer,c,d),h.version=c.version}}return{get:a,remove:o,update:l}}class Si extends Xt{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};const r=e/2,a=t/2,o=Math.floor(i),l=Math.floor(s),c=o+1,d=l+1,h=e/o,u=t/l,m=[],_=[],g=[],p=[];for(let f=0;f<d;f++){const x=f*u-a;for(let v=0;v<c;v++){const E=v*h-r;_.push(E,-x,0),g.push(0,0,1),p.push(v/o),p.push(1-f/l)}}for(let f=0;f<l;f++)for(let x=0;x<o;x++){const v=x+c*f,E=x+c*(f+1),C=x+1+c*(f+1),A=x+1+c*f;m.push(v,E,A),m.push(E,C,A)}this.setIndex(m),this.setAttribute("position",new nt(_,3)),this.setAttribute("normal",new nt(g,3)),this.setAttribute("uv",new nt(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Si(e.width,e.height,e.widthSegments,e.heightSegments)}}var cf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,df=`#ifdef USE_ALPHAHASH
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
#endif`,hf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,uf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,ff=`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,pf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,mf=`#ifdef USE_AOMAP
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
#endif`,gf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,_f=`#ifdef USE_BATCHING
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
#endif`,xf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,vf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Mf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,yf=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Sf=`#ifdef USE_IRIDESCENCE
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
#endif`,Ef=`#ifdef USE_BUMPMAP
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
#endif`,wf=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Tf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,bf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Af=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Rf=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Cf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Lf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,Pf=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,If=`#define PI 3.141592653589793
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
} // validated`,Df=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Uf=`vec3 transformedNormal = objectNormal;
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
#endif`,Nf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Ff=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Of=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,zf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,kf="gl_FragColor = linearToOutputTexel( gl_FragColor );",Bf=`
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
}`,Hf=`#ifdef USE_ENVMAP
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
#endif`,Gf=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Vf=`#ifdef USE_ENVMAP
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
#endif`,Wf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Xf=`#ifdef USE_ENVMAP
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
#endif`,$f=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,qf=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Yf=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,jf=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Kf=`#ifdef USE_GRADIENTMAP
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
}`,Zf=`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,Jf=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Qf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,ep=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,tp=`uniform bool receiveShadow;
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
#endif`,np=`#ifdef USE_ENVMAP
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
#endif`,ip=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,sp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,rp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,ap=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,op=`PhysicalMaterial material;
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
#endif`,lp=`struct PhysicalMaterial {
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
}`,cp=`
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
#endif`,dp=`#if defined( RE_IndirectDiffuse )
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
#endif`,hp=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,up=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,fp=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,pp=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,mp=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,gp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,_p=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,xp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,vp=`#if defined( USE_POINTS_UV )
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
#endif`,Mp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,yp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Sp=`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Ep=`#ifdef USE_MORPHNORMALS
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
#endif`,wp=`#ifdef USE_MORPHTARGETS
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
#endif`,Tp=`#ifdef USE_MORPHTARGETS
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
#endif`,bp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Ap=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Rp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Cp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Lp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Pp=`#ifdef USE_NORMALMAP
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
#endif`,Ip=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Dp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Up=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Np=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Fp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Op=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,zp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,kp=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Bp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Hp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Gp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Vp=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Wp=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Xp=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,$p=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,qp=`float getShadowMask() {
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
}`,Yp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,jp=`#ifdef USE_SKINNING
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
#endif`,Kp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Zp=`#ifdef USE_SKINNING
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
#endif`,Jp=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Qp=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,em=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tm=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,nm=`#ifdef USE_TRANSMISSION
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
#endif`,im=`#ifdef USE_TRANSMISSION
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
#endif`,sm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,rm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,am=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,om=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const lm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,cm=`uniform sampler2D t2D;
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
}`,dm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,hm=`#ifdef ENVMAP_TYPE_CUBE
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
}`,um=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,fm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,pm=`#include <common>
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
}`,mm=`#if DEPTH_PACKING == 3200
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
}`,gm=`#define DISTANCE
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
}`,_m=`#define DISTANCE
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
}`,xm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,vm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Mm=`uniform float scale;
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
}`,ym=`uniform vec3 diffuse;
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
}`,Sm=`#include <common>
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
}`,Em=`uniform vec3 diffuse;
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
}`,wm=`#define LAMBERT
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
}`,Tm=`#define LAMBERT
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
}`,bm=`#define MATCAP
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
}`,Am=`#define MATCAP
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
}`,Rm=`#define NORMAL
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
}`,Cm=`#define NORMAL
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
}`,Lm=`#define PHONG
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
}`,Pm=`#define PHONG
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
}`,Im=`#define STANDARD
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
}`,Dm=`#define STANDARD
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
}`,Um=`#define TOON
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
}`,Nm=`#define TOON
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
}`,Fm=`uniform float size;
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
}`,Om=`uniform vec3 diffuse;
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
}`,zm=`#include <common>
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
}`,km=`uniform vec3 color;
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
}`,Bm=`uniform float rotation;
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
}`,Hm=`uniform vec3 diffuse;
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
}`,ze={alphahash_fragment:cf,alphahash_pars_fragment:df,alphamap_fragment:hf,alphamap_pars_fragment:uf,alphatest_fragment:ff,alphatest_pars_fragment:pf,aomap_fragment:mf,aomap_pars_fragment:gf,batching_pars_vertex:_f,batching_vertex:xf,begin_vertex:vf,beginnormal_vertex:Mf,bsdfs:yf,iridescence_fragment:Sf,bumpmap_pars_fragment:Ef,clipping_planes_fragment:wf,clipping_planes_pars_fragment:Tf,clipping_planes_pars_vertex:bf,clipping_planes_vertex:Af,color_fragment:Rf,color_pars_fragment:Cf,color_pars_vertex:Lf,color_vertex:Pf,common:If,cube_uv_reflection_fragment:Df,defaultnormal_vertex:Uf,displacementmap_pars_vertex:Nf,displacementmap_vertex:Ff,emissivemap_fragment:Of,emissivemap_pars_fragment:zf,colorspace_fragment:kf,colorspace_pars_fragment:Bf,envmap_fragment:Hf,envmap_common_pars_fragment:Gf,envmap_pars_fragment:Vf,envmap_pars_vertex:Wf,envmap_physical_pars_fragment:np,envmap_vertex:Xf,fog_vertex:$f,fog_pars_vertex:qf,fog_fragment:Yf,fog_pars_fragment:jf,gradientmap_pars_fragment:Kf,lightmap_fragment:Zf,lightmap_pars_fragment:Jf,lights_lambert_fragment:Qf,lights_lambert_pars_fragment:ep,lights_pars_begin:tp,lights_toon_fragment:ip,lights_toon_pars_fragment:sp,lights_phong_fragment:rp,lights_phong_pars_fragment:ap,lights_physical_fragment:op,lights_physical_pars_fragment:lp,lights_fragment_begin:cp,lights_fragment_maps:dp,lights_fragment_end:hp,logdepthbuf_fragment:up,logdepthbuf_pars_fragment:fp,logdepthbuf_pars_vertex:pp,logdepthbuf_vertex:mp,map_fragment:gp,map_pars_fragment:_p,map_particle_fragment:xp,map_particle_pars_fragment:vp,metalnessmap_fragment:Mp,metalnessmap_pars_fragment:yp,morphcolor_vertex:Sp,morphnormal_vertex:Ep,morphtarget_pars_vertex:wp,morphtarget_vertex:Tp,normal_fragment_begin:bp,normal_fragment_maps:Ap,normal_pars_fragment:Rp,normal_pars_vertex:Cp,normal_vertex:Lp,normalmap_pars_fragment:Pp,clearcoat_normal_fragment_begin:Ip,clearcoat_normal_fragment_maps:Dp,clearcoat_pars_fragment:Up,iridescence_pars_fragment:Np,opaque_fragment:Fp,packing:Op,premultiplied_alpha_fragment:zp,project_vertex:kp,dithering_fragment:Bp,dithering_pars_fragment:Hp,roughnessmap_fragment:Gp,roughnessmap_pars_fragment:Vp,shadowmap_pars_fragment:Wp,shadowmap_pars_vertex:Xp,shadowmap_vertex:$p,shadowmask_pars_fragment:qp,skinbase_vertex:Yp,skinning_pars_vertex:jp,skinning_vertex:Kp,skinnormal_vertex:Zp,specularmap_fragment:Jp,specularmap_pars_fragment:Qp,tonemapping_fragment:em,tonemapping_pars_fragment:tm,transmission_fragment:nm,transmission_pars_fragment:im,uv_pars_fragment:sm,uv_pars_vertex:rm,uv_vertex:am,worldpos_vertex:om,background_vert:lm,background_frag:cm,backgroundCube_vert:dm,backgroundCube_frag:hm,cube_vert:um,cube_frag:fm,depth_vert:pm,depth_frag:mm,distanceRGBA_vert:gm,distanceRGBA_frag:_m,equirect_vert:xm,equirect_frag:vm,linedashed_vert:Mm,linedashed_frag:ym,meshbasic_vert:Sm,meshbasic_frag:Em,meshlambert_vert:wm,meshlambert_frag:Tm,meshmatcap_vert:bm,meshmatcap_frag:Am,meshnormal_vert:Rm,meshnormal_frag:Cm,meshphong_vert:Lm,meshphong_frag:Pm,meshphysical_vert:Im,meshphysical_frag:Dm,meshtoon_vert:Um,meshtoon_frag:Nm,points_vert:Fm,points_frag:Om,shadow_vert:zm,shadow_frag:km,sprite_vert:Bm,sprite_frag:Hm},re={common:{diffuse:{value:new Ee(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new We},alphaMap:{value:null},alphaMapTransform:{value:new We},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new We}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new We}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new We}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new We},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new We},normalScale:{value:new _e(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new We},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new We}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new We}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new We}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ee(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ee(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new We},alphaTest:{value:0},uvTransform:{value:new We}},sprite:{diffuse:{value:new Ee(16777215)},opacity:{value:1},center:{value:new _e(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new We},alphaMap:{value:null},alphaMapTransform:{value:new We},alphaTest:{value:0}}},yn={basic:{uniforms:Ht([re.common,re.specularmap,re.envmap,re.aomap,re.lightmap,re.fog]),vertexShader:ze.meshbasic_vert,fragmentShader:ze.meshbasic_frag},lambert:{uniforms:Ht([re.common,re.specularmap,re.envmap,re.aomap,re.lightmap,re.emissivemap,re.bumpmap,re.normalmap,re.displacementmap,re.fog,re.lights,{emissive:{value:new Ee(0)}}]),vertexShader:ze.meshlambert_vert,fragmentShader:ze.meshlambert_frag},phong:{uniforms:Ht([re.common,re.specularmap,re.envmap,re.aomap,re.lightmap,re.emissivemap,re.bumpmap,re.normalmap,re.displacementmap,re.fog,re.lights,{emissive:{value:new Ee(0)},specular:{value:new Ee(1118481)},shininess:{value:30}}]),vertexShader:ze.meshphong_vert,fragmentShader:ze.meshphong_frag},standard:{uniforms:Ht([re.common,re.envmap,re.aomap,re.lightmap,re.emissivemap,re.bumpmap,re.normalmap,re.displacementmap,re.roughnessmap,re.metalnessmap,re.fog,re.lights,{emissive:{value:new Ee(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ze.meshphysical_vert,fragmentShader:ze.meshphysical_frag},toon:{uniforms:Ht([re.common,re.aomap,re.lightmap,re.emissivemap,re.bumpmap,re.normalmap,re.displacementmap,re.gradientmap,re.fog,re.lights,{emissive:{value:new Ee(0)}}]),vertexShader:ze.meshtoon_vert,fragmentShader:ze.meshtoon_frag},matcap:{uniforms:Ht([re.common,re.bumpmap,re.normalmap,re.displacementmap,re.fog,{matcap:{value:null}}]),vertexShader:ze.meshmatcap_vert,fragmentShader:ze.meshmatcap_frag},points:{uniforms:Ht([re.points,re.fog]),vertexShader:ze.points_vert,fragmentShader:ze.points_frag},dashed:{uniforms:Ht([re.common,re.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ze.linedashed_vert,fragmentShader:ze.linedashed_frag},depth:{uniforms:Ht([re.common,re.displacementmap]),vertexShader:ze.depth_vert,fragmentShader:ze.depth_frag},normal:{uniforms:Ht([re.common,re.bumpmap,re.normalmap,re.displacementmap,{opacity:{value:1}}]),vertexShader:ze.meshnormal_vert,fragmentShader:ze.meshnormal_frag},sprite:{uniforms:Ht([re.sprite,re.fog]),vertexShader:ze.sprite_vert,fragmentShader:ze.sprite_frag},background:{uniforms:{uvTransform:{value:new We},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ze.background_vert,fragmentShader:ze.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:ze.backgroundCube_vert,fragmentShader:ze.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ze.cube_vert,fragmentShader:ze.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ze.equirect_vert,fragmentShader:ze.equirect_frag},distanceRGBA:{uniforms:Ht([re.common,re.displacementmap,{referencePosition:{value:new I},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ze.distanceRGBA_vert,fragmentShader:ze.distanceRGBA_frag},shadow:{uniforms:Ht([re.lights,re.fog,{color:{value:new Ee(0)},opacity:{value:1}}]),vertexShader:ze.shadow_vert,fragmentShader:ze.shadow_frag}};yn.physical={uniforms:Ht([yn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new We},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new We},clearcoatNormalScale:{value:new _e(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new We},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new We},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new We},sheen:{value:0},sheenColor:{value:new Ee(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new We},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new We},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new We},transmissionSamplerSize:{value:new _e},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new We},attenuationDistance:{value:0},attenuationColor:{value:new Ee(0)},specularColor:{value:new Ee(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new We},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new We},anisotropyVector:{value:new _e},anisotropyMap:{value:null},anisotropyMapTransform:{value:new We}}]),vertexShader:ze.meshphysical_vert,fragmentShader:ze.meshphysical_frag};const Qs={r:0,b:0,g:0};function Gm(n,e,t,i,s,r,a){const o=new Ee(0);let l=r===!0?0:1,c,d,h=null,u=0,m=null;function _(p,f){let x=!1,v=f.isScene===!0?f.background:null;v&&v.isTexture&&(v=(f.backgroundBlurriness>0?t:e).get(v)),v===null?g(o,l):v&&v.isColor&&(g(v,1),x=!0);const E=n.xr.getEnvironmentBlendMode();E==="additive"?i.buffers.color.setClear(0,0,0,1,a):E==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(n.autoClear||x)&&n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil),v&&(v.isCubeTexture||v.mapping===Mr)?(d===void 0&&(d=new Ye(new vt(1,1,1),new Mi({name:"BackgroundCubeMaterial",uniforms:ns(yn.backgroundCube.uniforms),vertexShader:yn.backgroundCube.vertexShader,fragmentShader:yn.backgroundCube.fragmentShader,side:qt,depthTest:!1,depthWrite:!1,fog:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(C,A,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(d)),d.material.uniforms.envMap.value=v,d.material.uniforms.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=f.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=f.backgroundIntensity,d.material.toneMapped=tt.getTransfer(v.colorSpace)!==at,(h!==v||u!==v.version||m!==n.toneMapping)&&(d.material.needsUpdate=!0,h=v,u=v.version,m=n.toneMapping),d.layers.enableAll(),p.unshift(d,d.geometry,d.material,0,0,null)):v&&v.isTexture&&(c===void 0&&(c=new Ye(new Si(2,2),new Mi({name:"BackgroundMaterial",uniforms:ns(yn.background.uniforms),vertexShader:yn.background.vertexShader,fragmentShader:yn.background.fragmentShader,side:ei,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=v,c.material.uniforms.backgroundIntensity.value=f.backgroundIntensity,c.material.toneMapped=tt.getTransfer(v.colorSpace)!==at,v.matrixAutoUpdate===!0&&v.updateMatrix(),c.material.uniforms.uvTransform.value.copy(v.matrix),(h!==v||u!==v.version||m!==n.toneMapping)&&(c.material.needsUpdate=!0,h=v,u=v.version,m=n.toneMapping),c.layers.enableAll(),p.unshift(c,c.geometry,c.material,0,0,null))}function g(p,f){p.getRGB(Qs,_d(n)),i.buffers.color.setClear(Qs.r,Qs.g,Qs.b,f,a)}return{getClearColor:function(){return o},setClearColor:function(p,f=1){o.set(p),l=f,g(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(p){l=p,g(o,l)},render:_}}function Vm(n,e,t,i){const s=n.getParameter(n.MAX_VERTEX_ATTRIBS),r=i.isWebGL2?null:e.get("OES_vertex_array_object"),a=i.isWebGL2||r!==null,o={},l=p(null);let c=l,d=!1;function h(P,k,X,Y,$){let q=!1;if(a){const j=g(Y,X,k);c!==j&&(c=j,m(c.object)),q=f(P,Y,X,$),q&&x(P,Y,X,$)}else{const j=k.wireframe===!0;(c.geometry!==Y.id||c.program!==X.id||c.wireframe!==j)&&(c.geometry=Y.id,c.program=X.id,c.wireframe=j,q=!0)}$!==null&&t.update($,n.ELEMENT_ARRAY_BUFFER),(q||d)&&(d=!1,z(P,k,X,Y),$!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get($).buffer))}function u(){return i.isWebGL2?n.createVertexArray():r.createVertexArrayOES()}function m(P){return i.isWebGL2?n.bindVertexArray(P):r.bindVertexArrayOES(P)}function _(P){return i.isWebGL2?n.deleteVertexArray(P):r.deleteVertexArrayOES(P)}function g(P,k,X){const Y=X.wireframe===!0;let $=o[P.id];$===void 0&&($={},o[P.id]=$);let q=$[k.id];q===void 0&&(q={},$[k.id]=q);let j=q[Y];return j===void 0&&(j=p(u()),q[Y]=j),j}function p(P){const k=[],X=[],Y=[];for(let $=0;$<s;$++)k[$]=0,X[$]=0,Y[$]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:k,enabledAttributes:X,attributeDivisors:Y,object:P,attributes:{},index:null}}function f(P,k,X,Y){const $=c.attributes,q=k.attributes;let j=0;const ne=X.getAttributes();for(const ie in ne)if(ne[ie].location>=0){const K=$[ie];let ce=q[ie];if(ce===void 0&&(ie==="instanceMatrix"&&P.instanceMatrix&&(ce=P.instanceMatrix),ie==="instanceColor"&&P.instanceColor&&(ce=P.instanceColor)),K===void 0||K.attribute!==ce||ce&&K.data!==ce.data)return!0;j++}return c.attributesNum!==j||c.index!==Y}function x(P,k,X,Y){const $={},q=k.attributes;let j=0;const ne=X.getAttributes();for(const ie in ne)if(ne[ie].location>=0){let K=q[ie];K===void 0&&(ie==="instanceMatrix"&&P.instanceMatrix&&(K=P.instanceMatrix),ie==="instanceColor"&&P.instanceColor&&(K=P.instanceColor));const ce={};ce.attribute=K,K&&K.data&&(ce.data=K.data),$[ie]=ce,j++}c.attributes=$,c.attributesNum=j,c.index=Y}function v(){const P=c.newAttributes;for(let k=0,X=P.length;k<X;k++)P[k]=0}function E(P){C(P,0)}function C(P,k){const X=c.newAttributes,Y=c.enabledAttributes,$=c.attributeDivisors;X[P]=1,Y[P]===0&&(n.enableVertexAttribArray(P),Y[P]=1),$[P]!==k&&((i.isWebGL2?n:e.get("ANGLE_instanced_arrays"))[i.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](P,k),$[P]=k)}function A(){const P=c.newAttributes,k=c.enabledAttributes;for(let X=0,Y=k.length;X<Y;X++)k[X]!==P[X]&&(n.disableVertexAttribArray(X),k[X]=0)}function R(P,k,X,Y,$,q,j){j===!0?n.vertexAttribIPointer(P,k,X,$,q):n.vertexAttribPointer(P,k,X,Y,$,q)}function z(P,k,X,Y){if(i.isWebGL2===!1&&(P.isInstancedMesh||Y.isInstancedBufferGeometry)&&e.get("ANGLE_instanced_arrays")===null)return;v();const $=Y.attributes,q=X.getAttributes(),j=k.defaultAttributeValues;for(const ne in q){const ie=q[ne];if(ie.location>=0){let W=$[ne];if(W===void 0&&(ne==="instanceMatrix"&&P.instanceMatrix&&(W=P.instanceMatrix),ne==="instanceColor"&&P.instanceColor&&(W=P.instanceColor)),W!==void 0){const K=W.normalized,ce=W.itemSize,xe=t.get(W);if(xe===void 0)continue;const ge=xe.buffer,Ie=xe.type,Fe=xe.bytesPerElement,be=i.isWebGL2===!0&&(Ie===n.INT||Ie===n.UNSIGNED_INT||W.gpuType===Qc);if(W.isInterleavedBufferAttribute){const qe=W.data,U=qe.stride,Ot=W.offset;if(qe.isInstancedInterleavedBuffer){for(let ye=0;ye<ie.locationSize;ye++)C(ie.location+ye,qe.meshPerAttribute);P.isInstancedMesh!==!0&&Y._maxInstanceCount===void 0&&(Y._maxInstanceCount=qe.meshPerAttribute*qe.count)}else for(let ye=0;ye<ie.locationSize;ye++)E(ie.location+ye);n.bindBuffer(n.ARRAY_BUFFER,ge);for(let ye=0;ye<ie.locationSize;ye++)R(ie.location+ye,ce/ie.locationSize,Ie,K,U*Fe,(Ot+ce/ie.locationSize*ye)*Fe,be)}else{if(W.isInstancedBufferAttribute){for(let qe=0;qe<ie.locationSize;qe++)C(ie.location+qe,W.meshPerAttribute);P.isInstancedMesh!==!0&&Y._maxInstanceCount===void 0&&(Y._maxInstanceCount=W.meshPerAttribute*W.count)}else for(let qe=0;qe<ie.locationSize;qe++)E(ie.location+qe);n.bindBuffer(n.ARRAY_BUFFER,ge);for(let qe=0;qe<ie.locationSize;qe++)R(ie.location+qe,ce/ie.locationSize,Ie,K,ce*Fe,ce/ie.locationSize*qe*Fe,be)}}else if(j!==void 0){const K=j[ne];if(K!==void 0)switch(K.length){case 2:n.vertexAttrib2fv(ie.location,K);break;case 3:n.vertexAttrib3fv(ie.location,K);break;case 4:n.vertexAttrib4fv(ie.location,K);break;default:n.vertexAttrib1fv(ie.location,K)}}}}A()}function y(){V();for(const P in o){const k=o[P];for(const X in k){const Y=k[X];for(const $ in Y)_(Y[$].object),delete Y[$];delete k[X]}delete o[P]}}function T(P){if(o[P.id]===void 0)return;const k=o[P.id];for(const X in k){const Y=k[X];for(const $ in Y)_(Y[$].object),delete Y[$];delete k[X]}delete o[P.id]}function G(P){for(const k in o){const X=o[k];if(X[P.id]===void 0)continue;const Y=X[P.id];for(const $ in Y)_(Y[$].object),delete Y[$];delete X[P.id]}}function V(){te(),d=!0,c!==l&&(c=l,m(c.object))}function te(){l.geometry=null,l.program=null,l.wireframe=!1}return{setup:h,reset:V,resetDefaultState:te,dispose:y,releaseStatesOfGeometry:T,releaseStatesOfProgram:G,initAttributes:v,enableAttribute:E,disableUnusedAttributes:A}}function Wm(n,e,t,i){const s=i.isWebGL2;let r;function a(d){r=d}function o(d,h){n.drawArrays(r,d,h),t.update(h,r,1)}function l(d,h,u){if(u===0)return;let m,_;if(s)m=n,_="drawArraysInstanced";else if(m=e.get("ANGLE_instanced_arrays"),_="drawArraysInstancedANGLE",m===null){console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}m[_](r,d,h,u),t.update(h,r,u)}function c(d,h,u){if(u===0)return;const m=e.get("WEBGL_multi_draw");if(m===null)for(let _=0;_<u;_++)this.render(d[_],h[_]);else{m.multiDrawArraysWEBGL(r,d,0,h,0,u);let _=0;for(let g=0;g<u;g++)_+=h[g];t.update(_,r,1)}}this.setMode=a,this.render=o,this.renderInstances=l,this.renderMultiDraw=c}function Xm(n,e,t){let i;function s(){if(i!==void 0)return i;if(e.has("EXT_texture_filter_anisotropic")===!0){const R=e.get("EXT_texture_filter_anisotropic");i=n.getParameter(R.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function r(R){if(R==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";R="mediump"}return R==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}const a=typeof WebGL2RenderingContext<"u"&&n.constructor.name==="WebGL2RenderingContext";let o=t.precision!==void 0?t.precision:"highp";const l=r(o);l!==o&&(console.warn("THREE.WebGLRenderer:",o,"not supported, using",l,"instead."),o=l);const c=a||e.has("WEBGL_draw_buffers"),d=t.logarithmicDepthBuffer===!0,h=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),u=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),m=n.getParameter(n.MAX_TEXTURE_SIZE),_=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),g=n.getParameter(n.MAX_VERTEX_ATTRIBS),p=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),f=n.getParameter(n.MAX_VARYING_VECTORS),x=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),v=u>0,E=a||e.has("OES_texture_float"),C=v&&E,A=a?n.getParameter(n.MAX_SAMPLES):0;return{isWebGL2:a,drawBuffers:c,getMaxAnisotropy:s,getMaxPrecision:r,precision:o,logarithmicDepthBuffer:d,maxTextures:h,maxVertexTextures:u,maxTextureSize:m,maxCubemapSize:_,maxAttributes:g,maxVertexUniforms:p,maxVaryings:f,maxFragmentUniforms:x,vertexTextures:v,floatFragmentTextures:E,floatVertexTextures:C,maxSamples:A}}function $m(n){const e=this;let t=null,i=0,s=!1,r=!1;const a=new Wn,o=new We,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,u){const m=h.length!==0||u||i!==0||s;return s=u,i=h.length,m},this.beginShadows=function(){r=!0,d(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,u){t=d(h,u,0)},this.setState=function(h,u,m){const _=h.clippingPlanes,g=h.clipIntersection,p=h.clipShadows,f=n.get(h);if(!s||_===null||_.length===0||r&&!p)r?d(null):c();else{const x=r?0:i,v=x*4;let E=f.clippingState||null;l.value=E,E=d(_,u,v,m);for(let C=0;C!==v;++C)E[C]=t[C];f.clippingState=E,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=x}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function d(h,u,m,_){const g=h!==null?h.length:0;let p=null;if(g!==0){if(p=l.value,_!==!0||p===null){const f=m+g*4,x=u.matrixWorldInverse;o.getNormalMatrix(x),(p===null||p.length<f)&&(p=new Float32Array(f));for(let v=0,E=m;v!==g;++v,E+=4)a.copy(h[v]).applyMatrix4(x,o),a.normal.toArray(p,E),p[E+3]=a.constant}l.value=p,l.needsUpdate=!0}return e.numPlanes=g,e.numIntersection=0,p}}function qm(n){let e=new WeakMap;function t(a,o){return o===wa?a.mapping=Qi:o===Ta&&(a.mapping=es),a}function i(a){if(a&&a.isTexture){const o=a.mapping;if(o===wa||o===Ta)if(e.has(a)){const l=e.get(a).texture;return t(l,a.mapping)}else{const l=a.image;if(l&&l.height>0){const c=new rf(l.height/2);return c.fromEquirectangularTexture(n,a),e.set(a,c),a.addEventListener("dispose",s),t(c.texture,a.mapping)}else return null}}return a}function s(a){const o=a.target;o.removeEventListener("dispose",s);const l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function r(){e=new WeakMap}return{get:i,dispose:r}}class yd extends xd{constructor(e=-1,t=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=i-e,a=i+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=d*this.view.offsetY,l=o-d*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}const qi=4,Ol=[.125,.215,.35,.446,.526,.582],ui=20,ra=new yd,zl=new Ee;let aa=null,oa=0,la=0;const di=(1+Math.sqrt(5))/2,Hi=1/di,kl=[new I(1,1,1),new I(-1,1,1),new I(1,1,-1),new I(-1,1,-1),new I(0,di,Hi),new I(0,di,-Hi),new I(Hi,0,di),new I(-Hi,0,di),new I(di,Hi,0),new I(-di,Hi,0)];class Bl{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,i=.1,s=100){aa=this._renderer.getRenderTarget(),oa=this._renderer.getActiveCubeFace(),la=this._renderer.getActiveMipmapLevel(),this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(e,i,s,r),t>0&&this._blur(r,0,0,t),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Vl(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Gl(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(aa,oa,la),e.scissorTest=!1,er(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Qi||e.mapping===es?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),aa=this._renderer.getRenderTarget(),oa=this._renderer.getActiveCubeFace(),la=this._renderer.getActiveMipmapLevel();const i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:rn,minFilter:rn,generateMipmaps:!1,type:bs,format:mn,colorSpace:zn,depthBuffer:!1},s=Hl(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Hl(e,t,i);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Ym(r)),this._blurMaterial=jm(r,e,t)}return s}_compileMaterial(e){const t=new Ye(this._lodPlanes[0],e);this._renderer.compile(t,ra)}_sceneToCubeUV(e,t,i,s){const o=new on(90,1,t,i),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],d=this._renderer,h=d.autoClear,u=d.toneMapping;d.getClearColor(zl),d.toneMapping=Kn,d.autoClear=!1;const m=new $t({name:"PMREM.Background",side:qt,depthWrite:!1,depthTest:!1}),_=new Ye(new vt,m);let g=!1;const p=e.background;p?p.isColor&&(m.color.copy(p),e.background=null,g=!0):(m.color.copy(zl),g=!0);for(let f=0;f<6;f++){const x=f%3;x===0?(o.up.set(0,l[f],0),o.lookAt(c[f],0,0)):x===1?(o.up.set(0,0,l[f]),o.lookAt(0,c[f],0)):(o.up.set(0,l[f],0),o.lookAt(0,0,c[f]));const v=this._cubeSize;er(s,x*v,f>2?v:0,v,v),d.setRenderTarget(s),g&&d.render(_,o),d.render(e,o)}_.geometry.dispose(),_.material.dispose(),d.toneMapping=u,d.autoClear=h,e.background=p}_textureToCubeUV(e,t){const i=this._renderer,s=e.mapping===Qi||e.mapping===es;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Vl()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Gl());const r=s?this._cubemapMaterial:this._equirectMaterial,a=new Ye(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=e;const l=this._cubeSize;er(t,0,0,3*l,2*l),i.setRenderTarget(t),i.render(a,ra)}_applyPMREM(e){const t=this._renderer,i=t.autoClear;t.autoClear=!1;for(let s=1;s<this._lodPlanes.length;s++){const r=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),a=kl[(s-1)%kl.length];this._blur(e,s-1,s,r,a)}t.autoClear=i}_blur(e,t,i,s,r){const a=this._pingPongRenderTarget;this._halfBlur(e,a,t,i,s,"latitudinal",r),this._halfBlur(a,e,i,i,s,"longitudinal",r)}_halfBlur(e,t,i,s,r,a,o){const l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const d=3,h=new Ye(this._lodPlanes[s],c),u=c.uniforms,m=this._sizeLods[i]-1,_=isFinite(r)?Math.PI/(2*m):2*Math.PI/(2*ui-1),g=r/_,p=isFinite(r)?1+Math.floor(d*g):ui;p>ui&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${ui}`);const f=[];let x=0;for(let R=0;R<ui;++R){const z=R/g,y=Math.exp(-z*z/2);f.push(y),R===0?x+=y:R<p&&(x+=2*y)}for(let R=0;R<f.length;R++)f[R]=f[R]/x;u.envMap.value=e.texture,u.samples.value=p,u.weights.value=f,u.latitudinal.value=a==="latitudinal",o&&(u.poleAxis.value=o);const{_lodMax:v}=this;u.dTheta.value=_,u.mipInt.value=v-i;const E=this._sizeLods[s],C=3*E*(s>v-qi?s-v+qi:0),A=4*(this._cubeSize-E);er(t,C,A,3*E,2*E),l.setRenderTarget(t),l.render(h,ra)}}function Ym(n){const e=[],t=[],i=[];let s=n;const r=n-qi+1+Ol.length;for(let a=0;a<r;a++){const o=Math.pow(2,s);t.push(o);let l=1/o;a>n-qi?l=Ol[a-n+qi-1]:a===0&&(l=0),i.push(l);const c=1/(o-2),d=-c,h=1+c,u=[d,d,h,d,h,h,d,d,h,h,d,h],m=6,_=6,g=3,p=2,f=1,x=new Float32Array(g*_*m),v=new Float32Array(p*_*m),E=new Float32Array(f*_*m);for(let A=0;A<m;A++){const R=A%3*2/3-1,z=A>2?0:-1,y=[R,z,0,R+2/3,z,0,R+2/3,z+1,0,R,z,0,R+2/3,z+1,0,R,z+1,0];x.set(y,g*_*A),v.set(u,p*_*A);const T=[A,A,A,A,A,A];E.set(T,f*_*A)}const C=new Xt;C.setAttribute("position",new _n(x,g)),C.setAttribute("uv",new _n(v,p)),C.setAttribute("faceIndex",new _n(E,f)),e.push(C),s>qi&&s--}return{lodPlanes:e,sizeLods:t,sigmas:i}}function Hl(n,e,t){const i=new vi(n,e,t);return i.texture.mapping=Mr,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function er(n,e,t,i,s){n.viewport.set(e,t,i,s),n.scissor.set(e,t,i,s)}function jm(n,e,t){const i=new Float32Array(ui),s=new I(0,1,0);return new Mi({name:"SphericalGaussianBlur",defines:{n:ui,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:lo(),fragmentShader:`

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
		`,blending:jn,depthTest:!1,depthWrite:!1})}function Gl(){return new Mi({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:lo(),fragmentShader:`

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
		`,blending:jn,depthTest:!1,depthWrite:!1})}function Vl(){return new Mi({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:lo(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:jn,depthTest:!1,depthWrite:!1})}function lo(){return`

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
	`}function Km(n){let e=new WeakMap,t=null;function i(o){if(o&&o.isTexture){const l=o.mapping,c=l===wa||l===Ta,d=l===Qi||l===es;if(c||d)if(o.isRenderTargetTexture&&o.needsPMREMUpdate===!0){o.needsPMREMUpdate=!1;let h=e.get(o);return t===null&&(t=new Bl(n)),h=c?t.fromEquirectangular(o,h):t.fromCubemap(o,h),e.set(o,h),h.texture}else{if(e.has(o))return e.get(o).texture;{const h=o.image;if(c&&h&&h.height>0||d&&h&&s(h)){t===null&&(t=new Bl(n));const u=c?t.fromEquirectangular(o):t.fromCubemap(o);return e.set(o,u),o.addEventListener("dispose",r),u.texture}else return null}}}return o}function s(o){let l=0;const c=6;for(let d=0;d<c;d++)o[d]!==void 0&&l++;return l===c}function r(o){const l=o.target;l.removeEventListener("dispose",r);const c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:a}}function Zm(n){const e={};function t(i){if(e[i]!==void 0)return e[i];let s;switch(i){case"WEBGL_depth_texture":s=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=n.getExtension(i)}return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(i){i.isWebGL2?(t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance")):(t("WEBGL_depth_texture"),t("OES_texture_float"),t("OES_texture_half_float"),t("OES_texture_half_float_linear"),t("OES_standard_derivatives"),t("OES_element_index_uint"),t("OES_vertex_array_object"),t("ANGLE_instanced_arrays")),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture")},get:function(i){const s=t(i);return s===null&&console.warn("THREE.WebGLRenderer: "+i+" extension not supported."),s}}}function Jm(n,e,t,i){const s={},r=new WeakMap;function a(h){const u=h.target;u.index!==null&&e.remove(u.index);for(const _ in u.attributes)e.remove(u.attributes[_]);for(const _ in u.morphAttributes){const g=u.morphAttributes[_];for(let p=0,f=g.length;p<f;p++)e.remove(g[p])}u.removeEventListener("dispose",a),delete s[u.id];const m=r.get(u);m&&(e.remove(m),r.delete(u)),i.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,t.memory.geometries--}function o(h,u){return s[u.id]===!0||(u.addEventListener("dispose",a),s[u.id]=!0,t.memory.geometries++),u}function l(h){const u=h.attributes;for(const _ in u)e.update(u[_],n.ARRAY_BUFFER);const m=h.morphAttributes;for(const _ in m){const g=m[_];for(let p=0,f=g.length;p<f;p++)e.update(g[p],n.ARRAY_BUFFER)}}function c(h){const u=[],m=h.index,_=h.attributes.position;let g=0;if(m!==null){const x=m.array;g=m.version;for(let v=0,E=x.length;v<E;v+=3){const C=x[v+0],A=x[v+1],R=x[v+2];u.push(C,A,A,R,R,C)}}else if(_!==void 0){const x=_.array;g=_.version;for(let v=0,E=x.length/3-1;v<E;v+=3){const C=v+0,A=v+1,R=v+2;u.push(C,A,A,R,R,C)}}else return;const p=new(cd(u)?gd:md)(u,1);p.version=g;const f=r.get(h);f&&e.remove(f),r.set(h,p)}function d(h){const u=r.get(h);if(u){const m=h.index;m!==null&&u.version<m.version&&c(h)}else c(h);return r.get(h)}return{get:o,update:l,getWireframeAttribute:d}}function Qm(n,e,t,i){const s=i.isWebGL2;let r;function a(m){r=m}let o,l;function c(m){o=m.type,l=m.bytesPerElement}function d(m,_){n.drawElements(r,_,o,m*l),t.update(_,r,1)}function h(m,_,g){if(g===0)return;let p,f;if(s)p=n,f="drawElementsInstanced";else if(p=e.get("ANGLE_instanced_arrays"),f="drawElementsInstancedANGLE",p===null){console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}p[f](r,_,o,m*l,g),t.update(_,r,g)}function u(m,_,g){if(g===0)return;const p=e.get("WEBGL_multi_draw");if(p===null)for(let f=0;f<g;f++)this.render(m[f]/l,_[f]);else{p.multiDrawElementsWEBGL(r,_,0,o,m,0,g);let f=0;for(let x=0;x<g;x++)f+=_[x];t.update(f,r,1)}}this.setMode=a,this.setIndex=c,this.render=d,this.renderInstances=h,this.renderMultiDraw=u}function e0(n){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=o*(r/3);break;case n.LINES:t.lines+=o*(r/2);break;case n.LINE_STRIP:t.lines+=o*(r-1);break;case n.LINE_LOOP:t.lines+=o*r;break;case n.POINTS:t.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function t0(n,e){return n[0]-e[0]}function n0(n,e){return Math.abs(e[1])-Math.abs(n[1])}function i0(n,e,t){const i={},s=new Float32Array(8),r=new WeakMap,a=new At,o=[];for(let c=0;c<8;c++)o[c]=[c,0];function l(c,d,h){const u=c.morphTargetInfluences;if(e.isWebGL2===!0){const _=d.morphAttributes.position||d.morphAttributes.normal||d.morphAttributes.color,g=_!==void 0?_.length:0;let p=r.get(d);if(p===void 0||p.count!==g){let k=function(){te.dispose(),r.delete(d),d.removeEventListener("dispose",k)};var m=k;p!==void 0&&p.texture.dispose();const v=d.morphAttributes.position!==void 0,E=d.morphAttributes.normal!==void 0,C=d.morphAttributes.color!==void 0,A=d.morphAttributes.position||[],R=d.morphAttributes.normal||[],z=d.morphAttributes.color||[];let y=0;v===!0&&(y=1),E===!0&&(y=2),C===!0&&(y=3);let T=d.attributes.position.count*y,G=1;T>e.maxTextureSize&&(G=Math.ceil(T/e.maxTextureSize),T=e.maxTextureSize);const V=new Float32Array(T*G*4*g),te=new ud(V,T,G,g);te.type=qn,te.needsUpdate=!0;const P=y*4;for(let X=0;X<g;X++){const Y=A[X],$=R[X],q=z[X],j=T*G*4*X;for(let ne=0;ne<Y.count;ne++){const ie=ne*P;v===!0&&(a.fromBufferAttribute(Y,ne),V[j+ie+0]=a.x,V[j+ie+1]=a.y,V[j+ie+2]=a.z,V[j+ie+3]=0),E===!0&&(a.fromBufferAttribute($,ne),V[j+ie+4]=a.x,V[j+ie+5]=a.y,V[j+ie+6]=a.z,V[j+ie+7]=0),C===!0&&(a.fromBufferAttribute(q,ne),V[j+ie+8]=a.x,V[j+ie+9]=a.y,V[j+ie+10]=a.z,V[j+ie+11]=q.itemSize===4?a.w:1)}}p={count:g,texture:te,size:new _e(T,G)},r.set(d,p),d.addEventListener("dispose",k)}let f=0;for(let v=0;v<u.length;v++)f+=u[v];const x=d.morphTargetsRelative?1:1-f;h.getUniforms().setValue(n,"morphTargetBaseInfluence",x),h.getUniforms().setValue(n,"morphTargetInfluences",u),h.getUniforms().setValue(n,"morphTargetsTexture",p.texture,t),h.getUniforms().setValue(n,"morphTargetsTextureSize",p.size)}else{const _=u===void 0?0:u.length;let g=i[d.id];if(g===void 0||g.length!==_){g=[];for(let E=0;E<_;E++)g[E]=[E,0];i[d.id]=g}for(let E=0;E<_;E++){const C=g[E];C[0]=E,C[1]=u[E]}g.sort(n0);for(let E=0;E<8;E++)E<_&&g[E][1]?(o[E][0]=g[E][0],o[E][1]=g[E][1]):(o[E][0]=Number.MAX_SAFE_INTEGER,o[E][1]=0);o.sort(t0);const p=d.morphAttributes.position,f=d.morphAttributes.normal;let x=0;for(let E=0;E<8;E++){const C=o[E],A=C[0],R=C[1];A!==Number.MAX_SAFE_INTEGER&&R?(p&&d.getAttribute("morphTarget"+E)!==p[A]&&d.setAttribute("morphTarget"+E,p[A]),f&&d.getAttribute("morphNormal"+E)!==f[A]&&d.setAttribute("morphNormal"+E,f[A]),s[E]=R,x+=R):(p&&d.hasAttribute("morphTarget"+E)===!0&&d.deleteAttribute("morphTarget"+E),f&&d.hasAttribute("morphNormal"+E)===!0&&d.deleteAttribute("morphNormal"+E),s[E]=0)}const v=d.morphTargetsRelative?1:1-x;h.getUniforms().setValue(n,"morphTargetBaseInfluence",v),h.getUniforms().setValue(n,"morphTargetInfluences",s)}}return{update:l}}function s0(n,e,t,i){let s=new WeakMap;function r(l){const c=i.render.frame,d=l.geometry,h=e.get(l,d);if(s.get(h)!==c&&(e.update(h),s.set(h,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(t.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,n.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){const u=l.skeleton;s.get(u)!==c&&(u.update(),s.set(u,c))}return h}function a(){s=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:a}}class Sd extends Yt{constructor(e,t,i,s,r,a,o,l,c,d){if(d=d!==void 0?d:mi,d!==mi&&d!==ts)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&d===mi&&(i=$n),i===void 0&&d===ts&&(i=pi),super(null,s,r,a,o,l,d,i,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o!==void 0?o:Gt,this.minFilter=l!==void 0?l:Gt,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}const Ed=new Yt,wd=new Sd(1,1);wd.compareFunction=ld;const Td=new ud,bd=new Hu,Ad=new vd,Wl=[],Xl=[],$l=new Float32Array(16),ql=new Float32Array(9),Yl=new Float32Array(4);function as(n,e,t){const i=n[0];if(i<=0||i>0)return n;const s=e*t;let r=Wl[s];if(r===void 0&&(r=new Float32Array(s),Wl[s]=r),e!==0){i.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,n[a].toArray(r,o)}return r}function St(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function Et(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function Er(n,e){let t=Xl[e];t===void 0&&(t=new Int32Array(e),Xl[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function r0(n,e){const t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function a0(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(St(t,e))return;n.uniform2fv(this.addr,e),Et(t,e)}}function o0(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(St(t,e))return;n.uniform3fv(this.addr,e),Et(t,e)}}function l0(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(St(t,e))return;n.uniform4fv(this.addr,e),Et(t,e)}}function c0(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(St(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),Et(t,e)}else{if(St(t,i))return;Yl.set(i),n.uniformMatrix2fv(this.addr,!1,Yl),Et(t,i)}}function d0(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(St(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),Et(t,e)}else{if(St(t,i))return;ql.set(i),n.uniformMatrix3fv(this.addr,!1,ql),Et(t,i)}}function h0(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(St(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),Et(t,e)}else{if(St(t,i))return;$l.set(i),n.uniformMatrix4fv(this.addr,!1,$l),Et(t,i)}}function u0(n,e){const t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function f0(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(St(t,e))return;n.uniform2iv(this.addr,e),Et(t,e)}}function p0(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(St(t,e))return;n.uniform3iv(this.addr,e),Et(t,e)}}function m0(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(St(t,e))return;n.uniform4iv(this.addr,e),Et(t,e)}}function g0(n,e){const t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function _0(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(St(t,e))return;n.uniform2uiv(this.addr,e),Et(t,e)}}function x0(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(St(t,e))return;n.uniform3uiv(this.addr,e),Et(t,e)}}function v0(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(St(t,e))return;n.uniform4uiv(this.addr,e),Et(t,e)}}function M0(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);const r=this.type===n.SAMPLER_2D_SHADOW?wd:Ed;t.setTexture2D(e||r,s)}function y0(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||bd,s)}function S0(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTextureCube(e||Ad,s)}function E0(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||Td,s)}function w0(n){switch(n){case 5126:return r0;case 35664:return a0;case 35665:return o0;case 35666:return l0;case 35674:return c0;case 35675:return d0;case 35676:return h0;case 5124:case 35670:return u0;case 35667:case 35671:return f0;case 35668:case 35672:return p0;case 35669:case 35673:return m0;case 5125:return g0;case 36294:return _0;case 36295:return x0;case 36296:return v0;case 35678:case 36198:case 36298:case 36306:case 35682:return M0;case 35679:case 36299:case 36307:return y0;case 35680:case 36300:case 36308:case 36293:return S0;case 36289:case 36303:case 36311:case 36292:return E0}}function T0(n,e){n.uniform1fv(this.addr,e)}function b0(n,e){const t=as(e,this.size,2);n.uniform2fv(this.addr,t)}function A0(n,e){const t=as(e,this.size,3);n.uniform3fv(this.addr,t)}function R0(n,e){const t=as(e,this.size,4);n.uniform4fv(this.addr,t)}function C0(n,e){const t=as(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function L0(n,e){const t=as(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function P0(n,e){const t=as(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function I0(n,e){n.uniform1iv(this.addr,e)}function D0(n,e){n.uniform2iv(this.addr,e)}function U0(n,e){n.uniform3iv(this.addr,e)}function N0(n,e){n.uniform4iv(this.addr,e)}function F0(n,e){n.uniform1uiv(this.addr,e)}function O0(n,e){n.uniform2uiv(this.addr,e)}function z0(n,e){n.uniform3uiv(this.addr,e)}function k0(n,e){n.uniform4uiv(this.addr,e)}function B0(n,e,t){const i=this.cache,s=e.length,r=Er(t,s);St(i,r)||(n.uniform1iv(this.addr,r),Et(i,r));for(let a=0;a!==s;++a)t.setTexture2D(e[a]||Ed,r[a])}function H0(n,e,t){const i=this.cache,s=e.length,r=Er(t,s);St(i,r)||(n.uniform1iv(this.addr,r),Et(i,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||bd,r[a])}function G0(n,e,t){const i=this.cache,s=e.length,r=Er(t,s);St(i,r)||(n.uniform1iv(this.addr,r),Et(i,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||Ad,r[a])}function V0(n,e,t){const i=this.cache,s=e.length,r=Er(t,s);St(i,r)||(n.uniform1iv(this.addr,r),Et(i,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||Td,r[a])}function W0(n){switch(n){case 5126:return T0;case 35664:return b0;case 35665:return A0;case 35666:return R0;case 35674:return C0;case 35675:return L0;case 35676:return P0;case 5124:case 35670:return I0;case 35667:case 35671:return D0;case 35668:case 35672:return U0;case 35669:case 35673:return N0;case 5125:return F0;case 36294:return O0;case 36295:return z0;case 36296:return k0;case 35678:case 36198:case 36298:case 36306:case 35682:return B0;case 35679:case 36299:case 36307:return H0;case 35680:case 36300:case 36308:case 36293:return G0;case 36289:case 36303:case 36311:case 36292:return V0}}class X0{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=w0(t.type)}}class $0{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=W0(t.type)}}class q0{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const o=s[r];o.setValue(e,t[o.id],i)}}}const ca=/(\w+)(\])?(\[|\.)?/g;function jl(n,e){n.seq.push(e),n.map[e.id]=e}function Y0(n,e,t){const i=n.name,s=i.length;for(ca.lastIndex=0;;){const r=ca.exec(i),a=ca.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){jl(t,c===void 0?new X0(o,n,e):new $0(o,n,e));break}else{let h=t.map[o];h===void 0&&(h=new q0(o),jl(t,h)),t=h}}}class ar{constructor(e,t){this.seq=[],this.map={};const i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){const r=e.getActiveUniform(t,s),a=e.getUniformLocation(t,r.name);Y0(r,a,this)}}setValue(e,t,i,s){const r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){const s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,a=t.length;r!==a;++r){const o=t[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){const i=[];for(let s=0,r=e.length;s!==r;++s){const a=e[s];a.id in t&&i.push(a)}return i}}function Kl(n,e,t){const i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}const j0=37297;let K0=0;function Z0(n,e){const t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){const o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}function J0(n){const e=tt.getPrimaries(tt.workingColorSpace),t=tt.getPrimaries(n);let i;switch(e===t?i="":e===hr&&t===dr?i="LinearDisplayP3ToLinearSRGB":e===dr&&t===hr&&(i="LinearSRGBToLinearDisplayP3"),n){case zn:case yr:return[i,"LinearTransferOETF"];case mt:case io:return[i,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",n),[i,"LinearTransferOETF"]}}function Zl(n,e,t){const i=n.getShaderParameter(e,n.COMPILE_STATUS),s=n.getShaderInfoLog(e).trim();if(i&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const a=parseInt(r[1]);return t.toUpperCase()+`

`+s+`

`+Z0(n.getShaderSource(e),a)}else return s}function Q0(n,e){const t=J0(e);return`vec4 ${n}( vec4 value ) { return ${t[0]}( ${t[1]}( value ) ); }`}function eg(n,e){let t;switch(e){case Jh:t="Linear";break;case Qh:t="Reinhard";break;case eu:t="OptimizedCineon";break;case Zc:t="ACESFilmic";break;case nu:t="AgX";break;case tu:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}function tg(n){return[n.extensionDerivatives||n.envMapCubeUVHeight||n.bumpMap||n.normalMapTangentSpace||n.clearcoatNormalMap||n.flatShading||n.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(n.extensionFragDepth||n.logarithmicDepthBuffer)&&n.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",n.extensionDrawBuffers&&n.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(n.extensionShaderTextureLOD||n.envMap||n.transmission)&&n.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter(Yi).join(`
`)}function ng(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":""].filter(Yi).join(`
`)}function ig(n){const e=[];for(const t in n){const i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function sg(n,e){const t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){const r=n.getActiveAttrib(e,s),a=r.name;let o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:n.getAttribLocation(e,a),locationSize:o}}return t}function Yi(n){return n!==""}function Jl(n,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Ql(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const rg=/^[ \t]*#include +<([\w\d./]+)>/gm;function Pa(n){return n.replace(rg,og)}const ag=new Map([["encodings_fragment","colorspace_fragment"],["encodings_pars_fragment","colorspace_pars_fragment"],["output_fragment","opaque_fragment"]]);function og(n,e){let t=ze[e];if(t===void 0){const i=ag.get(e);if(i!==void 0)t=ze[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("Can not resolve #include <"+e+">")}return Pa(t)}const lg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ec(n){return n.replace(lg,cg)}function cg(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function tc(n){let e="precision "+n.precision+` float;
precision `+n.precision+" int;";return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function dg(n){let e="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===Yc?e="SHADOWMAP_TYPE_PCF":n.shadowMapType===jc?e="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===Pn&&(e="SHADOWMAP_TYPE_VSM"),e}function hg(n){let e="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case Qi:case es:e="ENVMAP_TYPE_CUBE";break;case Mr:e="ENVMAP_TYPE_CUBE_UV";break}return e}function ug(n){let e="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case es:e="ENVMAP_MODE_REFRACTION";break}return e}function fg(n){let e="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case Kc:e="ENVMAP_BLENDING_MULTIPLY";break;case Kh:e="ENVMAP_BLENDING_MIX";break;case Zh:e="ENVMAP_BLENDING_ADD";break}return e}function pg(n){const e=n.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),7*16)),texelHeight:i,maxMip:t}}function mg(n,e,t,i){const s=n.getContext(),r=t.defines;let a=t.vertexShader,o=t.fragmentShader;const l=dg(t),c=hg(t),d=ug(t),h=fg(t),u=pg(t),m=t.isWebGL2?"":tg(t),_=ng(t),g=ig(r),p=s.createProgram();let f,x,v=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(f=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Yi).join(`
`),f.length>0&&(f+=`
`),x=[m,"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Yi).join(`
`),x.length>0&&(x+=`
`)):(f=[tc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+d:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors&&t.isWebGL2?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_TEXTURE":"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.useLegacyLights?"#define LEGACY_LIGHTS":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.logarithmicDepthBuffer&&t.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Yi).join(`
`),x=[m,tc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+d:"",t.envMap?"#define "+h:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.useLegacyLights?"#define LEGACY_LIGHTS":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.logarithmicDepthBuffer&&t.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Kn?"#define TONE_MAPPING":"",t.toneMapping!==Kn?ze.tonemapping_pars_fragment:"",t.toneMapping!==Kn?eg("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",ze.colorspace_pars_fragment,Q0("linearToOutputTexel",t.outputColorSpace),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Yi).join(`
`)),a=Pa(a),a=Jl(a,t),a=Ql(a,t),o=Pa(o),o=Jl(o,t),o=Ql(o,t),a=ec(a),o=ec(o),t.isWebGL2&&t.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,f=[_,"precision mediump sampler2DArray;","#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+f,x=["precision mediump sampler2DArray;","#define varying in",t.glslVersion===vl?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===vl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+x);const E=v+f+a,C=v+x+o,A=Kl(s,s.VERTEX_SHADER,E),R=Kl(s,s.FRAGMENT_SHADER,C);s.attachShader(p,A),s.attachShader(p,R),t.index0AttributeName!==void 0?s.bindAttribLocation(p,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function z(V){if(n.debug.checkShaderErrors){const te=s.getProgramInfoLog(p).trim(),P=s.getShaderInfoLog(A).trim(),k=s.getShaderInfoLog(R).trim();let X=!0,Y=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(X=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,p,A,R);else{const $=Zl(s,A,"vertex"),q=Zl(s,R,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Program Info Log: `+te+`
`+$+`
`+q)}else te!==""?console.warn("THREE.WebGLProgram: Program Info Log:",te):(P===""||k==="")&&(Y=!1);Y&&(V.diagnostics={runnable:X,programLog:te,vertexShader:{log:P,prefix:f},fragmentShader:{log:k,prefix:x}})}s.deleteShader(A),s.deleteShader(R),y=new ar(s,p),T=sg(s,p)}let y;this.getUniforms=function(){return y===void 0&&z(this),y};let T;this.getAttributes=function(){return T===void 0&&z(this),T};let G=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return G===!1&&(G=s.getProgramParameter(p,j0)),G},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=K0++,this.cacheKey=e,this.usedTimes=1,this.program=p,this.vertexShader=A,this.fragmentShader=R,this}let gg=0;class _g{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,i=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(i),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){const t=this.shaderCache;let i=t.get(e);return i===void 0&&(i=new xg(e),t.set(e,i)),i}}class xg{constructor(e){this.id=gg++,this.code=e,this.usedTimes=0}}function vg(n,e,t,i,s,r,a){const o=new ao,l=new _g,c=[],d=s.isWebGL2,h=s.logarithmicDepthBuffer,u=s.vertexTextures;let m=s.precision;const _={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(y){return y===0?"uv":`uv${y}`}function p(y,T,G,V,te){const P=V.fog,k=te.geometry,X=y.isMeshStandardMaterial?V.environment:null,Y=(y.isMeshStandardMaterial?t:e).get(y.envMap||X),$=Y&&Y.mapping===Mr?Y.image.height:null,q=_[y.type];y.precision!==null&&(m=s.getMaxPrecision(y.precision),m!==y.precision&&console.warn("THREE.WebGLProgram.getParameters:",y.precision,"not supported, using",m,"instead."));const j=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,ne=j!==void 0?j.length:0;let ie=0;k.morphAttributes.position!==void 0&&(ie=1),k.morphAttributes.normal!==void 0&&(ie=2),k.morphAttributes.color!==void 0&&(ie=3);let W,K,ce,xe;if(q){const zt=yn[q];W=zt.vertexShader,K=zt.fragmentShader}else W=y.vertexShader,K=y.fragmentShader,l.update(y),ce=l.getVertexShaderID(y),xe=l.getFragmentShaderID(y);const ge=n.getRenderTarget(),Ie=te.isInstancedMesh===!0,Fe=te.isBatchedMesh===!0,be=!!y.map,qe=!!y.matcap,U=!!Y,Ot=!!y.aoMap,ye=!!y.lightMap,Le=!!y.bumpMap,fe=!!y.normalMap,ot=!!y.displacementMap,ke=!!y.emissiveMap,w=!!y.metalnessMap,M=!!y.roughnessMap,F=y.anisotropy>0,Q=y.clearcoat>0,J=y.iridescence>0,ee=y.sheen>0,pe=y.transmission>0,le=F&&!!y.anisotropyMap,he=Q&&!!y.clearcoatMap,Te=Q&&!!y.clearcoatNormalMap,Be=Q&&!!y.clearcoatRoughnessMap,Z=J&&!!y.iridescenceMap,Qe=J&&!!y.iridescenceThicknessMap,Xe=ee&&!!y.sheenColorMap,Ce=ee&&!!y.sheenRoughnessMap,Me=!!y.specularMap,ue=!!y.specularColorMap,Oe=!!y.specularIntensityMap,Ze=pe&&!!y.transmissionMap,ht=pe&&!!y.thicknessMap,Ge=!!y.gradientMap,se=!!y.alphaMap,L=y.alphaTest>0,ae=!!y.alphaHash,oe=!!y.extensions,Ae=!!k.attributes.uv1,Se=!!k.attributes.uv2,it=!!k.attributes.uv3;let st=Kn;return y.toneMapped&&(ge===null||ge.isXRRenderTarget===!0)&&(st=n.toneMapping),{isWebGL2:d,shaderID:q,shaderType:y.type,shaderName:y.name,vertexShader:W,fragmentShader:K,defines:y.defines,customVertexShaderID:ce,customFragmentShaderID:xe,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:m,batching:Fe,instancing:Ie,instancingColor:Ie&&te.instanceColor!==null,supportsVertexTextures:u,outputColorSpace:ge===null?n.outputColorSpace:ge.isXRRenderTarget===!0?ge.texture.colorSpace:zn,map:be,matcap:qe,envMap:U,envMapMode:U&&Y.mapping,envMapCubeUVHeight:$,aoMap:Ot,lightMap:ye,bumpMap:Le,normalMap:fe,displacementMap:u&&ot,emissiveMap:ke,normalMapObjectSpace:fe&&y.normalMapType===pu,normalMapTangentSpace:fe&&y.normalMapType===od,metalnessMap:w,roughnessMap:M,anisotropy:F,anisotropyMap:le,clearcoat:Q,clearcoatMap:he,clearcoatNormalMap:Te,clearcoatRoughnessMap:Be,iridescence:J,iridescenceMap:Z,iridescenceThicknessMap:Qe,sheen:ee,sheenColorMap:Xe,sheenRoughnessMap:Ce,specularMap:Me,specularColorMap:ue,specularIntensityMap:Oe,transmission:pe,transmissionMap:Ze,thicknessMap:ht,gradientMap:Ge,opaque:y.transparent===!1&&y.blending===ji,alphaMap:se,alphaTest:L,alphaHash:ae,combine:y.combine,mapUv:be&&g(y.map.channel),aoMapUv:Ot&&g(y.aoMap.channel),lightMapUv:ye&&g(y.lightMap.channel),bumpMapUv:Le&&g(y.bumpMap.channel),normalMapUv:fe&&g(y.normalMap.channel),displacementMapUv:ot&&g(y.displacementMap.channel),emissiveMapUv:ke&&g(y.emissiveMap.channel),metalnessMapUv:w&&g(y.metalnessMap.channel),roughnessMapUv:M&&g(y.roughnessMap.channel),anisotropyMapUv:le&&g(y.anisotropyMap.channel),clearcoatMapUv:he&&g(y.clearcoatMap.channel),clearcoatNormalMapUv:Te&&g(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Be&&g(y.clearcoatRoughnessMap.channel),iridescenceMapUv:Z&&g(y.iridescenceMap.channel),iridescenceThicknessMapUv:Qe&&g(y.iridescenceThicknessMap.channel),sheenColorMapUv:Xe&&g(y.sheenColorMap.channel),sheenRoughnessMapUv:Ce&&g(y.sheenRoughnessMap.channel),specularMapUv:Me&&g(y.specularMap.channel),specularColorMapUv:ue&&g(y.specularColorMap.channel),specularIntensityMapUv:Oe&&g(y.specularIntensityMap.channel),transmissionMapUv:Ze&&g(y.transmissionMap.channel),thicknessMapUv:ht&&g(y.thicknessMap.channel),alphaMapUv:se&&g(y.alphaMap.channel),vertexTangents:!!k.attributes.tangent&&(fe||F),vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,vertexUv1s:Ae,vertexUv2s:Se,vertexUv3s:it,pointsUvs:te.isPoints===!0&&!!k.attributes.uv&&(be||se),fog:!!P,useFog:y.fog===!0,fogExp2:P&&P.isFogExp2,flatShading:y.flatShading===!0,sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:h,skinning:te.isSkinnedMesh===!0,morphTargets:k.morphAttributes.position!==void 0,morphNormals:k.morphAttributes.normal!==void 0,morphColors:k.morphAttributes.color!==void 0,morphTargetsCount:ne,morphTextureStride:ie,numDirLights:T.directional.length,numPointLights:T.point.length,numSpotLights:T.spot.length,numSpotLightMaps:T.spotLightMap.length,numRectAreaLights:T.rectArea.length,numHemiLights:T.hemi.length,numDirLightShadows:T.directionalShadowMap.length,numPointLightShadows:T.pointShadowMap.length,numSpotLightShadows:T.spotShadowMap.length,numSpotLightShadowsWithMaps:T.numSpotLightShadowsWithMaps,numLightProbes:T.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:y.dithering,shadowMapEnabled:n.shadowMap.enabled&&G.length>0,shadowMapType:n.shadowMap.type,toneMapping:st,useLegacyLights:n._useLegacyLights,decodeVideoTexture:be&&y.map.isVideoTexture===!0&&tt.getTransfer(y.map.colorSpace)===at,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===Dn,flipSided:y.side===qt,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionDerivatives:oe&&y.extensions.derivatives===!0,extensionFragDepth:oe&&y.extensions.fragDepth===!0,extensionDrawBuffers:oe&&y.extensions.drawBuffers===!0,extensionShaderTextureLOD:oe&&y.extensions.shaderTextureLOD===!0,extensionClipCullDistance:oe&&y.extensions.clipCullDistance&&i.has("WEBGL_clip_cull_distance"),rendererExtensionFragDepth:d||i.has("EXT_frag_depth"),rendererExtensionDrawBuffers:d||i.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:d||i.has("EXT_shader_texture_lod"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()}}function f(y){const T=[];if(y.shaderID?T.push(y.shaderID):(T.push(y.customVertexShaderID),T.push(y.customFragmentShaderID)),y.defines!==void 0)for(const G in y.defines)T.push(G),T.push(y.defines[G]);return y.isRawShaderMaterial===!1&&(x(T,y),v(T,y),T.push(n.outputColorSpace)),T.push(y.customProgramCacheKey),T.join()}function x(y,T){y.push(T.precision),y.push(T.outputColorSpace),y.push(T.envMapMode),y.push(T.envMapCubeUVHeight),y.push(T.mapUv),y.push(T.alphaMapUv),y.push(T.lightMapUv),y.push(T.aoMapUv),y.push(T.bumpMapUv),y.push(T.normalMapUv),y.push(T.displacementMapUv),y.push(T.emissiveMapUv),y.push(T.metalnessMapUv),y.push(T.roughnessMapUv),y.push(T.anisotropyMapUv),y.push(T.clearcoatMapUv),y.push(T.clearcoatNormalMapUv),y.push(T.clearcoatRoughnessMapUv),y.push(T.iridescenceMapUv),y.push(T.iridescenceThicknessMapUv),y.push(T.sheenColorMapUv),y.push(T.sheenRoughnessMapUv),y.push(T.specularMapUv),y.push(T.specularColorMapUv),y.push(T.specularIntensityMapUv),y.push(T.transmissionMapUv),y.push(T.thicknessMapUv),y.push(T.combine),y.push(T.fogExp2),y.push(T.sizeAttenuation),y.push(T.morphTargetsCount),y.push(T.morphAttributeCount),y.push(T.numDirLights),y.push(T.numPointLights),y.push(T.numSpotLights),y.push(T.numSpotLightMaps),y.push(T.numHemiLights),y.push(T.numRectAreaLights),y.push(T.numDirLightShadows),y.push(T.numPointLightShadows),y.push(T.numSpotLightShadows),y.push(T.numSpotLightShadowsWithMaps),y.push(T.numLightProbes),y.push(T.shadowMapType),y.push(T.toneMapping),y.push(T.numClippingPlanes),y.push(T.numClipIntersection),y.push(T.depthPacking)}function v(y,T){o.disableAll(),T.isWebGL2&&o.enable(0),T.supportsVertexTextures&&o.enable(1),T.instancing&&o.enable(2),T.instancingColor&&o.enable(3),T.matcap&&o.enable(4),T.envMap&&o.enable(5),T.normalMapObjectSpace&&o.enable(6),T.normalMapTangentSpace&&o.enable(7),T.clearcoat&&o.enable(8),T.iridescence&&o.enable(9),T.alphaTest&&o.enable(10),T.vertexColors&&o.enable(11),T.vertexAlphas&&o.enable(12),T.vertexUv1s&&o.enable(13),T.vertexUv2s&&o.enable(14),T.vertexUv3s&&o.enable(15),T.vertexTangents&&o.enable(16),T.anisotropy&&o.enable(17),T.alphaHash&&o.enable(18),T.batching&&o.enable(19),y.push(o.mask),o.disableAll(),T.fog&&o.enable(0),T.useFog&&o.enable(1),T.flatShading&&o.enable(2),T.logarithmicDepthBuffer&&o.enable(3),T.skinning&&o.enable(4),T.morphTargets&&o.enable(5),T.morphNormals&&o.enable(6),T.morphColors&&o.enable(7),T.premultipliedAlpha&&o.enable(8),T.shadowMapEnabled&&o.enable(9),T.useLegacyLights&&o.enable(10),T.doubleSided&&o.enable(11),T.flipSided&&o.enable(12),T.useDepthPacking&&o.enable(13),T.dithering&&o.enable(14),T.transmission&&o.enable(15),T.sheen&&o.enable(16),T.opaque&&o.enable(17),T.pointsUvs&&o.enable(18),T.decodeVideoTexture&&o.enable(19),y.push(o.mask)}function E(y){const T=_[y.type];let G;if(T){const V=yn[T];G=ef.clone(V.uniforms)}else G=y.uniforms;return G}function C(y,T){let G;for(let V=0,te=c.length;V<te;V++){const P=c[V];if(P.cacheKey===T){G=P,++G.usedTimes;break}}return G===void 0&&(G=new mg(n,T,y,r),c.push(G)),G}function A(y){if(--y.usedTimes===0){const T=c.indexOf(y);c[T]=c[c.length-1],c.pop(),y.destroy()}}function R(y){l.remove(y)}function z(){l.dispose()}return{getParameters:p,getProgramCacheKey:f,getUniforms:E,acquireProgram:C,releaseProgram:A,releaseShaderCache:R,programs:c,dispose:z}}function Mg(){let n=new WeakMap;function e(r){let a=n.get(r);return a===void 0&&(a={},n.set(r,a)),a}function t(r){n.delete(r)}function i(r,a,o){n.get(r)[a]=o}function s(){n=new WeakMap}return{get:e,remove:t,update:i,dispose:s}}function yg(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.z!==e.z?n.z-e.z:n.id-e.id}function nc(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function ic(){const n=[];let e=0;const t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function a(h,u,m,_,g,p){let f=n[e];return f===void 0?(f={id:h.id,object:h,geometry:u,material:m,groupOrder:_,renderOrder:h.renderOrder,z:g,group:p},n[e]=f):(f.id=h.id,f.object=h,f.geometry=u,f.material=m,f.groupOrder=_,f.renderOrder=h.renderOrder,f.z=g,f.group=p),e++,f}function o(h,u,m,_,g,p){const f=a(h,u,m,_,g,p);m.transmission>0?i.push(f):m.transparent===!0?s.push(f):t.push(f)}function l(h,u,m,_,g,p){const f=a(h,u,m,_,g,p);m.transmission>0?i.unshift(f):m.transparent===!0?s.unshift(f):t.unshift(f)}function c(h,u){t.length>1&&t.sort(h||yg),i.length>1&&i.sort(u||nc),s.length>1&&s.sort(u||nc)}function d(){for(let h=e,u=n.length;h<u;h++){const m=n[h];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:o,unshift:l,finish:d,sort:c}}function Sg(){let n=new WeakMap;function e(i,s){const r=n.get(i);let a;return r===void 0?(a=new ic,n.set(i,[a])):s>=r.length?(a=new ic,r.push(a)):a=r[s],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function Eg(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new I,color:new Ee};break;case"SpotLight":t={position:new I,direction:new I,color:new Ee,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new I,color:new Ee,distance:0,decay:0};break;case"HemisphereLight":t={direction:new I,skyColor:new Ee,groundColor:new Ee};break;case"RectAreaLight":t={color:new Ee,position:new I,halfWidth:new I,halfHeight:new I};break}return n[e.id]=t,t}}}function wg(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new _e};break;case"SpotLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new _e};break;case"PointLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new _e,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}let Tg=0;function bg(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function Ag(n,e){const t=new Eg,i=wg(),s={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let d=0;d<9;d++)s.probe.push(new I);const r=new I,a=new Mt,o=new Mt;function l(d,h){let u=0,m=0,_=0;for(let V=0;V<9;V++)s.probe[V].set(0,0,0);let g=0,p=0,f=0,x=0,v=0,E=0,C=0,A=0,R=0,z=0,y=0;d.sort(bg);const T=h===!0?Math.PI:1;for(let V=0,te=d.length;V<te;V++){const P=d[V],k=P.color,X=P.intensity,Y=P.distance,$=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)u+=k.r*X*T,m+=k.g*X*T,_+=k.b*X*T;else if(P.isLightProbe){for(let q=0;q<9;q++)s.probe[q].addScaledVector(P.sh.coefficients[q],X);y++}else if(P.isDirectionalLight){const q=t.get(P);if(q.color.copy(P.color).multiplyScalar(P.intensity*T),P.castShadow){const j=P.shadow,ne=i.get(P);ne.shadowBias=j.bias,ne.shadowNormalBias=j.normalBias,ne.shadowRadius=j.radius,ne.shadowMapSize=j.mapSize,s.directionalShadow[g]=ne,s.directionalShadowMap[g]=$,s.directionalShadowMatrix[g]=P.shadow.matrix,E++}s.directional[g]=q,g++}else if(P.isSpotLight){const q=t.get(P);q.position.setFromMatrixPosition(P.matrixWorld),q.color.copy(k).multiplyScalar(X*T),q.distance=Y,q.coneCos=Math.cos(P.angle),q.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),q.decay=P.decay,s.spot[f]=q;const j=P.shadow;if(P.map&&(s.spotLightMap[R]=P.map,R++,j.updateMatrices(P),P.castShadow&&z++),s.spotLightMatrix[f]=j.matrix,P.castShadow){const ne=i.get(P);ne.shadowBias=j.bias,ne.shadowNormalBias=j.normalBias,ne.shadowRadius=j.radius,ne.shadowMapSize=j.mapSize,s.spotShadow[f]=ne,s.spotShadowMap[f]=$,A++}f++}else if(P.isRectAreaLight){const q=t.get(P);q.color.copy(k).multiplyScalar(X),q.halfWidth.set(P.width*.5,0,0),q.halfHeight.set(0,P.height*.5,0),s.rectArea[x]=q,x++}else if(P.isPointLight){const q=t.get(P);if(q.color.copy(P.color).multiplyScalar(P.intensity*T),q.distance=P.distance,q.decay=P.decay,P.castShadow){const j=P.shadow,ne=i.get(P);ne.shadowBias=j.bias,ne.shadowNormalBias=j.normalBias,ne.shadowRadius=j.radius,ne.shadowMapSize=j.mapSize,ne.shadowCameraNear=j.camera.near,ne.shadowCameraFar=j.camera.far,s.pointShadow[p]=ne,s.pointShadowMap[p]=$,s.pointShadowMatrix[p]=P.shadow.matrix,C++}s.point[p]=q,p++}else if(P.isHemisphereLight){const q=t.get(P);q.skyColor.copy(P.color).multiplyScalar(X*T),q.groundColor.copy(P.groundColor).multiplyScalar(X*T),s.hemi[v]=q,v++}}x>0&&(e.isWebGL2?n.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=re.LTC_FLOAT_1,s.rectAreaLTC2=re.LTC_FLOAT_2):(s.rectAreaLTC1=re.LTC_HALF_1,s.rectAreaLTC2=re.LTC_HALF_2):n.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=re.LTC_FLOAT_1,s.rectAreaLTC2=re.LTC_FLOAT_2):n.has("OES_texture_half_float_linear")===!0?(s.rectAreaLTC1=re.LTC_HALF_1,s.rectAreaLTC2=re.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),s.ambient[0]=u,s.ambient[1]=m,s.ambient[2]=_;const G=s.hash;(G.directionalLength!==g||G.pointLength!==p||G.spotLength!==f||G.rectAreaLength!==x||G.hemiLength!==v||G.numDirectionalShadows!==E||G.numPointShadows!==C||G.numSpotShadows!==A||G.numSpotMaps!==R||G.numLightProbes!==y)&&(s.directional.length=g,s.spot.length=f,s.rectArea.length=x,s.point.length=p,s.hemi.length=v,s.directionalShadow.length=E,s.directionalShadowMap.length=E,s.pointShadow.length=C,s.pointShadowMap.length=C,s.spotShadow.length=A,s.spotShadowMap.length=A,s.directionalShadowMatrix.length=E,s.pointShadowMatrix.length=C,s.spotLightMatrix.length=A+R-z,s.spotLightMap.length=R,s.numSpotLightShadowsWithMaps=z,s.numLightProbes=y,G.directionalLength=g,G.pointLength=p,G.spotLength=f,G.rectAreaLength=x,G.hemiLength=v,G.numDirectionalShadows=E,G.numPointShadows=C,G.numSpotShadows=A,G.numSpotMaps=R,G.numLightProbes=y,s.version=Tg++)}function c(d,h){let u=0,m=0,_=0,g=0,p=0;const f=h.matrixWorldInverse;for(let x=0,v=d.length;x<v;x++){const E=d[x];if(E.isDirectionalLight){const C=s.directional[u];C.direction.setFromMatrixPosition(E.matrixWorld),r.setFromMatrixPosition(E.target.matrixWorld),C.direction.sub(r),C.direction.transformDirection(f),u++}else if(E.isSpotLight){const C=s.spot[_];C.position.setFromMatrixPosition(E.matrixWorld),C.position.applyMatrix4(f),C.direction.setFromMatrixPosition(E.matrixWorld),r.setFromMatrixPosition(E.target.matrixWorld),C.direction.sub(r),C.direction.transformDirection(f),_++}else if(E.isRectAreaLight){const C=s.rectArea[g];C.position.setFromMatrixPosition(E.matrixWorld),C.position.applyMatrix4(f),o.identity(),a.copy(E.matrixWorld),a.premultiply(f),o.extractRotation(a),C.halfWidth.set(E.width*.5,0,0),C.halfHeight.set(0,E.height*.5,0),C.halfWidth.applyMatrix4(o),C.halfHeight.applyMatrix4(o),g++}else if(E.isPointLight){const C=s.point[m];C.position.setFromMatrixPosition(E.matrixWorld),C.position.applyMatrix4(f),m++}else if(E.isHemisphereLight){const C=s.hemi[p];C.direction.setFromMatrixPosition(E.matrixWorld),C.direction.transformDirection(f),p++}}}return{setup:l,setupView:c,state:s}}function sc(n,e){const t=new Ag(n,e),i=[],s=[];function r(){i.length=0,s.length=0}function a(h){i.push(h)}function o(h){s.push(h)}function l(h){t.setup(i,h)}function c(h){t.setupView(i,h)}return{init:r,state:{lightsArray:i,shadowsArray:s,lights:t},setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function Rg(n,e){let t=new WeakMap;function i(r,a=0){const o=t.get(r);let l;return o===void 0?(l=new sc(n,e),t.set(r,[l])):a>=o.length?(l=new sc(n,e),o.push(l)):l=o[a],l}function s(){t=new WeakMap}return{get:i,dispose:s}}class Cg extends rs{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=uu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Lg extends rs{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}const Pg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Ig=`uniform sampler2D shadow_pass;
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
}`;function Dg(n,e,t){let i=new oo;const s=new _e,r=new _e,a=new At,o=new Cg({depthPacking:fu}),l=new Lg,c={},d=t.maxTextureSize,h={[ei]:qt,[qt]:ei,[Dn]:Dn},u=new Mi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new _e},radius:{value:4}},vertexShader:Pg,fragmentShader:Ig}),m=u.clone();m.defines.HORIZONTAL_PASS=1;const _=new Xt;_.setAttribute("position",new _n(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const g=new Ye(_,u),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Yc;let f=this.type;this.render=function(A,R,z){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||A.length===0)return;const y=n.getRenderTarget(),T=n.getActiveCubeFace(),G=n.getActiveMipmapLevel(),V=n.state;V.setBlending(jn),V.buffers.color.setClear(1,1,1,1),V.buffers.depth.setTest(!0),V.setScissorTest(!1);const te=f!==Pn&&this.type===Pn,P=f===Pn&&this.type!==Pn;for(let k=0,X=A.length;k<X;k++){const Y=A[k],$=Y.shadow;if($===void 0){console.warn("THREE.WebGLShadowMap:",Y,"has no shadow.");continue}if($.autoUpdate===!1&&$.needsUpdate===!1)continue;s.copy($.mapSize);const q=$.getFrameExtents();if(s.multiply(q),r.copy($.mapSize),(s.x>d||s.y>d)&&(s.x>d&&(r.x=Math.floor(d/q.x),s.x=r.x*q.x,$.mapSize.x=r.x),s.y>d&&(r.y=Math.floor(d/q.y),s.y=r.y*q.y,$.mapSize.y=r.y)),$.map===null||te===!0||P===!0){const ne=this.type!==Pn?{minFilter:Gt,magFilter:Gt}:{};$.map!==null&&$.map.dispose(),$.map=new vi(s.x,s.y,ne),$.map.texture.name=Y.name+".shadowMap",$.camera.updateProjectionMatrix()}n.setRenderTarget($.map),n.clear();const j=$.getViewportCount();for(let ne=0;ne<j;ne++){const ie=$.getViewport(ne);a.set(r.x*ie.x,r.y*ie.y,r.x*ie.z,r.y*ie.w),V.viewport(a),$.updateMatrices(Y,ne),i=$.getFrustum(),E(R,z,$.camera,Y,this.type)}$.isPointLightShadow!==!0&&this.type===Pn&&x($,z),$.needsUpdate=!1}f=this.type,p.needsUpdate=!1,n.setRenderTarget(y,T,G)};function x(A,R){const z=e.update(g);u.defines.VSM_SAMPLES!==A.blurSamples&&(u.defines.VSM_SAMPLES=A.blurSamples,m.defines.VSM_SAMPLES=A.blurSamples,u.needsUpdate=!0,m.needsUpdate=!0),A.mapPass===null&&(A.mapPass=new vi(s.x,s.y)),u.uniforms.shadow_pass.value=A.map.texture,u.uniforms.resolution.value=A.mapSize,u.uniforms.radius.value=A.radius,n.setRenderTarget(A.mapPass),n.clear(),n.renderBufferDirect(R,null,z,u,g,null),m.uniforms.shadow_pass.value=A.mapPass.texture,m.uniforms.resolution.value=A.mapSize,m.uniforms.radius.value=A.radius,n.setRenderTarget(A.map),n.clear(),n.renderBufferDirect(R,null,z,m,g,null)}function v(A,R,z,y){let T=null;const G=z.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(G!==void 0)T=G;else if(T=z.isPointLight===!0?l:o,n.localClippingEnabled&&R.clipShadows===!0&&Array.isArray(R.clippingPlanes)&&R.clippingPlanes.length!==0||R.displacementMap&&R.displacementScale!==0||R.alphaMap&&R.alphaTest>0||R.map&&R.alphaTest>0){const V=T.uuid,te=R.uuid;let P=c[V];P===void 0&&(P={},c[V]=P);let k=P[te];k===void 0&&(k=T.clone(),P[te]=k,R.addEventListener("dispose",C)),T=k}if(T.visible=R.visible,T.wireframe=R.wireframe,y===Pn?T.side=R.shadowSide!==null?R.shadowSide:R.side:T.side=R.shadowSide!==null?R.shadowSide:h[R.side],T.alphaMap=R.alphaMap,T.alphaTest=R.alphaTest,T.map=R.map,T.clipShadows=R.clipShadows,T.clippingPlanes=R.clippingPlanes,T.clipIntersection=R.clipIntersection,T.displacementMap=R.displacementMap,T.displacementScale=R.displacementScale,T.displacementBias=R.displacementBias,T.wireframeLinewidth=R.wireframeLinewidth,T.linewidth=R.linewidth,z.isPointLight===!0&&T.isMeshDistanceMaterial===!0){const V=n.properties.get(T);V.light=z}return T}function E(A,R,z,y,T){if(A.visible===!1)return;if(A.layers.test(R.layers)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&T===Pn)&&(!A.frustumCulled||i.intersectsObject(A))){A.modelViewMatrix.multiplyMatrices(z.matrixWorldInverse,A.matrixWorld);const te=e.update(A),P=A.material;if(Array.isArray(P)){const k=te.groups;for(let X=0,Y=k.length;X<Y;X++){const $=k[X],q=P[$.materialIndex];if(q&&q.visible){const j=v(A,q,y,T);A.onBeforeShadow(n,A,R,z,te,j,$),n.renderBufferDirect(z,null,te,j,A,$),A.onAfterShadow(n,A,R,z,te,j,$)}}}else if(P.visible){const k=v(A,P,y,T);A.onBeforeShadow(n,A,R,z,te,k,null),n.renderBufferDirect(z,null,te,k,A,null),A.onAfterShadow(n,A,R,z,te,k,null)}}const V=A.children;for(let te=0,P=V.length;te<P;te++)E(V[te],R,z,y,T)}function C(A){A.target.removeEventListener("dispose",C);for(const z in c){const y=c[z],T=A.target.uuid;T in y&&(y[T].dispose(),delete y[T])}}}function Ug(n,e,t){const i=t.isWebGL2;function s(){let L=!1;const ae=new At;let oe=null;const Ae=new At(0,0,0,0);return{setMask:function(Se){oe!==Se&&!L&&(n.colorMask(Se,Se,Se,Se),oe=Se)},setLocked:function(Se){L=Se},setClear:function(Se,it,st,wt,zt){zt===!0&&(Se*=wt,it*=wt,st*=wt),ae.set(Se,it,st,wt),Ae.equals(ae)===!1&&(n.clearColor(Se,it,st,wt),Ae.copy(ae))},reset:function(){L=!1,oe=null,Ae.set(-1,0,0,0)}}}function r(){let L=!1,ae=null,oe=null,Ae=null;return{setTest:function(Se){Se?Fe(n.DEPTH_TEST):be(n.DEPTH_TEST)},setMask:function(Se){ae!==Se&&!L&&(n.depthMask(Se),ae=Se)},setFunc:function(Se){if(oe!==Se){switch(Se){case Vh:n.depthFunc(n.NEVER);break;case Wh:n.depthFunc(n.ALWAYS);break;case Xh:n.depthFunc(n.LESS);break;case lr:n.depthFunc(n.LEQUAL);break;case $h:n.depthFunc(n.EQUAL);break;case qh:n.depthFunc(n.GEQUAL);break;case Yh:n.depthFunc(n.GREATER);break;case jh:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}oe=Se}},setLocked:function(Se){L=Se},setClear:function(Se){Ae!==Se&&(n.clearDepth(Se),Ae=Se)},reset:function(){L=!1,ae=null,oe=null,Ae=null}}}function a(){let L=!1,ae=null,oe=null,Ae=null,Se=null,it=null,st=null,wt=null,zt=null;return{setTest:function(rt){L||(rt?Fe(n.STENCIL_TEST):be(n.STENCIL_TEST))},setMask:function(rt){ae!==rt&&!L&&(n.stencilMask(rt),ae=rt)},setFunc:function(rt,kt,xn){(oe!==rt||Ae!==kt||Se!==xn)&&(n.stencilFunc(rt,kt,xn),oe=rt,Ae=kt,Se=xn)},setOp:function(rt,kt,xn){(it!==rt||st!==kt||wt!==xn)&&(n.stencilOp(rt,kt,xn),it=rt,st=kt,wt=xn)},setLocked:function(rt){L=rt},setClear:function(rt){zt!==rt&&(n.clearStencil(rt),zt=rt)},reset:function(){L=!1,ae=null,oe=null,Ae=null,Se=null,it=null,st=null,wt=null,zt=null}}}const o=new s,l=new r,c=new a,d=new WeakMap,h=new WeakMap;let u={},m={},_=new WeakMap,g=[],p=null,f=!1,x=null,v=null,E=null,C=null,A=null,R=null,z=null,y=new Ee(0,0,0),T=0,G=!1,V=null,te=null,P=null,k=null,X=null;const Y=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let $=!1,q=0;const j=n.getParameter(n.VERSION);j.indexOf("WebGL")!==-1?(q=parseFloat(/^WebGL (\d)/.exec(j)[1]),$=q>=1):j.indexOf("OpenGL ES")!==-1&&(q=parseFloat(/^OpenGL ES (\d)/.exec(j)[1]),$=q>=2);let ne=null,ie={};const W=n.getParameter(n.SCISSOR_BOX),K=n.getParameter(n.VIEWPORT),ce=new At().fromArray(W),xe=new At().fromArray(K);function ge(L,ae,oe,Ae){const Se=new Uint8Array(4),it=n.createTexture();n.bindTexture(L,it),n.texParameteri(L,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(L,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let st=0;st<oe;st++)i&&(L===n.TEXTURE_3D||L===n.TEXTURE_2D_ARRAY)?n.texImage3D(ae,0,n.RGBA,1,1,Ae,0,n.RGBA,n.UNSIGNED_BYTE,Se):n.texImage2D(ae+st,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,Se);return it}const Ie={};Ie[n.TEXTURE_2D]=ge(n.TEXTURE_2D,n.TEXTURE_2D,1),Ie[n.TEXTURE_CUBE_MAP]=ge(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),i&&(Ie[n.TEXTURE_2D_ARRAY]=ge(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Ie[n.TEXTURE_3D]=ge(n.TEXTURE_3D,n.TEXTURE_3D,1,1)),o.setClear(0,0,0,1),l.setClear(1),c.setClear(0),Fe(n.DEPTH_TEST),l.setFunc(lr),ke(!1),w(Bo),Fe(n.CULL_FACE),fe(jn);function Fe(L){u[L]!==!0&&(n.enable(L),u[L]=!0)}function be(L){u[L]!==!1&&(n.disable(L),u[L]=!1)}function qe(L,ae){return m[L]!==ae?(n.bindFramebuffer(L,ae),m[L]=ae,i&&(L===n.DRAW_FRAMEBUFFER&&(m[n.FRAMEBUFFER]=ae),L===n.FRAMEBUFFER&&(m[n.DRAW_FRAMEBUFFER]=ae)),!0):!1}function U(L,ae){let oe=g,Ae=!1;if(L)if(oe=_.get(ae),oe===void 0&&(oe=[],_.set(ae,oe)),L.isWebGLMultipleRenderTargets){const Se=L.texture;if(oe.length!==Se.length||oe[0]!==n.COLOR_ATTACHMENT0){for(let it=0,st=Se.length;it<st;it++)oe[it]=n.COLOR_ATTACHMENT0+it;oe.length=Se.length,Ae=!0}}else oe[0]!==n.COLOR_ATTACHMENT0&&(oe[0]=n.COLOR_ATTACHMENT0,Ae=!0);else oe[0]!==n.BACK&&(oe[0]=n.BACK,Ae=!0);Ae&&(t.isWebGL2?n.drawBuffers(oe):e.get("WEBGL_draw_buffers").drawBuffersWEBGL(oe))}function Ot(L){return p!==L?(n.useProgram(L),p=L,!0):!1}const ye={[hi]:n.FUNC_ADD,[Rh]:n.FUNC_SUBTRACT,[Ch]:n.FUNC_REVERSE_SUBTRACT};if(i)ye[Wo]=n.MIN,ye[Xo]=n.MAX;else{const L=e.get("EXT_blend_minmax");L!==null&&(ye[Wo]=L.MIN_EXT,ye[Xo]=L.MAX_EXT)}const Le={[Lh]:n.ZERO,[Ph]:n.ONE,[Ih]:n.SRC_COLOR,[Sa]:n.SRC_ALPHA,[zh]:n.SRC_ALPHA_SATURATE,[Fh]:n.DST_COLOR,[Uh]:n.DST_ALPHA,[Dh]:n.ONE_MINUS_SRC_COLOR,[Ea]:n.ONE_MINUS_SRC_ALPHA,[Oh]:n.ONE_MINUS_DST_COLOR,[Nh]:n.ONE_MINUS_DST_ALPHA,[kh]:n.CONSTANT_COLOR,[Bh]:n.ONE_MINUS_CONSTANT_COLOR,[Hh]:n.CONSTANT_ALPHA,[Gh]:n.ONE_MINUS_CONSTANT_ALPHA};function fe(L,ae,oe,Ae,Se,it,st,wt,zt,rt){if(L===jn){f===!0&&(be(n.BLEND),f=!1);return}if(f===!1&&(Fe(n.BLEND),f=!0),L!==Ah){if(L!==x||rt!==G){if((v!==hi||A!==hi)&&(n.blendEquation(n.FUNC_ADD),v=hi,A=hi),rt)switch(L){case ji:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Ho:n.blendFunc(n.ONE,n.ONE);break;case Go:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Vo:n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}else switch(L){case ji:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Ho:n.blendFunc(n.SRC_ALPHA,n.ONE);break;case Go:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Vo:n.blendFunc(n.ZERO,n.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}E=null,C=null,R=null,z=null,y.set(0,0,0),T=0,x=L,G=rt}return}Se=Se||ae,it=it||oe,st=st||Ae,(ae!==v||Se!==A)&&(n.blendEquationSeparate(ye[ae],ye[Se]),v=ae,A=Se),(oe!==E||Ae!==C||it!==R||st!==z)&&(n.blendFuncSeparate(Le[oe],Le[Ae],Le[it],Le[st]),E=oe,C=Ae,R=it,z=st),(wt.equals(y)===!1||zt!==T)&&(n.blendColor(wt.r,wt.g,wt.b,zt),y.copy(wt),T=zt),x=L,G=!1}function ot(L,ae){L.side===Dn?be(n.CULL_FACE):Fe(n.CULL_FACE);let oe=L.side===qt;ae&&(oe=!oe),ke(oe),L.blending===ji&&L.transparent===!1?fe(jn):fe(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),l.setFunc(L.depthFunc),l.setTest(L.depthTest),l.setMask(L.depthWrite),o.setMask(L.colorWrite);const Ae=L.stencilWrite;c.setTest(Ae),Ae&&(c.setMask(L.stencilWriteMask),c.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),c.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),F(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?Fe(n.SAMPLE_ALPHA_TO_COVERAGE):be(n.SAMPLE_ALPHA_TO_COVERAGE)}function ke(L){V!==L&&(L?n.frontFace(n.CW):n.frontFace(n.CCW),V=L)}function w(L){L!==Th?(Fe(n.CULL_FACE),L!==te&&(L===Bo?n.cullFace(n.BACK):L===bh?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):be(n.CULL_FACE),te=L}function M(L){L!==P&&($&&n.lineWidth(L),P=L)}function F(L,ae,oe){L?(Fe(n.POLYGON_OFFSET_FILL),(k!==ae||X!==oe)&&(n.polygonOffset(ae,oe),k=ae,X=oe)):be(n.POLYGON_OFFSET_FILL)}function Q(L){L?Fe(n.SCISSOR_TEST):be(n.SCISSOR_TEST)}function J(L){L===void 0&&(L=n.TEXTURE0+Y-1),ne!==L&&(n.activeTexture(L),ne=L)}function ee(L,ae,oe){oe===void 0&&(ne===null?oe=n.TEXTURE0+Y-1:oe=ne);let Ae=ie[oe];Ae===void 0&&(Ae={type:void 0,texture:void 0},ie[oe]=Ae),(Ae.type!==L||Ae.texture!==ae)&&(ne!==oe&&(n.activeTexture(oe),ne=oe),n.bindTexture(L,ae||Ie[L]),Ae.type=L,Ae.texture=ae)}function pe(){const L=ie[ne];L!==void 0&&L.type!==void 0&&(n.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function le(){try{n.compressedTexImage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function he(){try{n.compressedTexImage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Te(){try{n.texSubImage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Be(){try{n.texSubImage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Z(){try{n.compressedTexSubImage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Qe(){try{n.compressedTexSubImage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Xe(){try{n.texStorage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Ce(){try{n.texStorage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Me(){try{n.texImage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function ue(){try{n.texImage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Oe(L){ce.equals(L)===!1&&(n.scissor(L.x,L.y,L.z,L.w),ce.copy(L))}function Ze(L){xe.equals(L)===!1&&(n.viewport(L.x,L.y,L.z,L.w),xe.copy(L))}function ht(L,ae){let oe=h.get(ae);oe===void 0&&(oe=new WeakMap,h.set(ae,oe));let Ae=oe.get(L);Ae===void 0&&(Ae=n.getUniformBlockIndex(ae,L.name),oe.set(L,Ae))}function Ge(L,ae){const Ae=h.get(ae).get(L);d.get(ae)!==Ae&&(n.uniformBlockBinding(ae,Ae,L.__bindingPointIndex),d.set(ae,Ae))}function se(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),i===!0&&(n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null)),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),u={},ne=null,ie={},m={},_=new WeakMap,g=[],p=null,f=!1,x=null,v=null,E=null,C=null,A=null,R=null,z=null,y=new Ee(0,0,0),T=0,G=!1,V=null,te=null,P=null,k=null,X=null,ce.set(0,0,n.canvas.width,n.canvas.height),xe.set(0,0,n.canvas.width,n.canvas.height),o.reset(),l.reset(),c.reset()}return{buffers:{color:o,depth:l,stencil:c},enable:Fe,disable:be,bindFramebuffer:qe,drawBuffers:U,useProgram:Ot,setBlending:fe,setMaterial:ot,setFlipSided:ke,setCullFace:w,setLineWidth:M,setPolygonOffset:F,setScissorTest:Q,activeTexture:J,bindTexture:ee,unbindTexture:pe,compressedTexImage2D:le,compressedTexImage3D:he,texImage2D:Me,texImage3D:ue,updateUBOMapping:ht,uniformBlockBinding:Ge,texStorage2D:Xe,texStorage3D:Ce,texSubImage2D:Te,texSubImage3D:Be,compressedTexSubImage2D:Z,compressedTexSubImage3D:Qe,scissor:Oe,viewport:Ze,reset:se}}function Ng(n,e,t,i,s,r,a){const o=s.isWebGL2,l=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),d=new WeakMap;let h;const u=new WeakMap;let m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function _(w,M){return m?new OffscreenCanvas(w,M):pr("canvas")}function g(w,M,F,Q){let J=1;if((w.width>Q||w.height>Q)&&(J=Q/Math.max(w.width,w.height)),J<1||M===!0)if(typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&w instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&w instanceof ImageBitmap){const ee=M?fr:Math.floor,pe=ee(J*w.width),le=ee(J*w.height);h===void 0&&(h=_(pe,le));const he=F?_(pe,le):h;return he.width=pe,he.height=le,he.getContext("2d").drawImage(w,0,0,pe,le),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+w.width+"x"+w.height+") to ("+pe+"x"+le+")."),he}else return"data"in w&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+w.width+"x"+w.height+")."),w;return w}function p(w){return La(w.width)&&La(w.height)}function f(w){return o?!1:w.wrapS!==pn||w.wrapT!==pn||w.minFilter!==Gt&&w.minFilter!==rn}function x(w,M){return w.generateMipmaps&&M&&w.minFilter!==Gt&&w.minFilter!==rn}function v(w){n.generateMipmap(w)}function E(w,M,F,Q,J=!1){if(o===!1)return M;if(w!==null){if(n[w]!==void 0)return n[w];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+w+"'")}let ee=M;if(M===n.RED&&(F===n.FLOAT&&(ee=n.R32F),F===n.HALF_FLOAT&&(ee=n.R16F),F===n.UNSIGNED_BYTE&&(ee=n.R8)),M===n.RED_INTEGER&&(F===n.UNSIGNED_BYTE&&(ee=n.R8UI),F===n.UNSIGNED_SHORT&&(ee=n.R16UI),F===n.UNSIGNED_INT&&(ee=n.R32UI),F===n.BYTE&&(ee=n.R8I),F===n.SHORT&&(ee=n.R16I),F===n.INT&&(ee=n.R32I)),M===n.RG&&(F===n.FLOAT&&(ee=n.RG32F),F===n.HALF_FLOAT&&(ee=n.RG16F),F===n.UNSIGNED_BYTE&&(ee=n.RG8)),M===n.RGBA){const pe=J?cr:tt.getTransfer(Q);F===n.FLOAT&&(ee=n.RGBA32F),F===n.HALF_FLOAT&&(ee=n.RGBA16F),F===n.UNSIGNED_BYTE&&(ee=pe===at?n.SRGB8_ALPHA8:n.RGBA8),F===n.UNSIGNED_SHORT_4_4_4_4&&(ee=n.RGBA4),F===n.UNSIGNED_SHORT_5_5_5_1&&(ee=n.RGB5_A1)}return(ee===n.R16F||ee===n.R32F||ee===n.RG16F||ee===n.RG32F||ee===n.RGBA16F||ee===n.RGBA32F)&&e.get("EXT_color_buffer_float"),ee}function C(w,M,F){return x(w,F)===!0||w.isFramebufferTexture&&w.minFilter!==Gt&&w.minFilter!==rn?Math.log2(Math.max(M.width,M.height))+1:w.mipmaps!==void 0&&w.mipmaps.length>0?w.mipmaps.length:w.isCompressedTexture&&Array.isArray(w.image)?M.mipmaps.length:1}function A(w){return w===Gt||w===$o||w===Fr?n.NEAREST:n.LINEAR}function R(w){const M=w.target;M.removeEventListener("dispose",R),y(M),M.isVideoTexture&&d.delete(M)}function z(w){const M=w.target;M.removeEventListener("dispose",z),G(M)}function y(w){const M=i.get(w);if(M.__webglInit===void 0)return;const F=w.source,Q=u.get(F);if(Q){const J=Q[M.__cacheKey];J.usedTimes--,J.usedTimes===0&&T(w),Object.keys(Q).length===0&&u.delete(F)}i.remove(w)}function T(w){const M=i.get(w);n.deleteTexture(M.__webglTexture);const F=w.source,Q=u.get(F);delete Q[M.__cacheKey],a.memory.textures--}function G(w){const M=w.texture,F=i.get(w),Q=i.get(M);if(Q.__webglTexture!==void 0&&(n.deleteTexture(Q.__webglTexture),a.memory.textures--),w.depthTexture&&w.depthTexture.dispose(),w.isWebGLCubeRenderTarget)for(let J=0;J<6;J++){if(Array.isArray(F.__webglFramebuffer[J]))for(let ee=0;ee<F.__webglFramebuffer[J].length;ee++)n.deleteFramebuffer(F.__webglFramebuffer[J][ee]);else n.deleteFramebuffer(F.__webglFramebuffer[J]);F.__webglDepthbuffer&&n.deleteRenderbuffer(F.__webglDepthbuffer[J])}else{if(Array.isArray(F.__webglFramebuffer))for(let J=0;J<F.__webglFramebuffer.length;J++)n.deleteFramebuffer(F.__webglFramebuffer[J]);else n.deleteFramebuffer(F.__webglFramebuffer);if(F.__webglDepthbuffer&&n.deleteRenderbuffer(F.__webglDepthbuffer),F.__webglMultisampledFramebuffer&&n.deleteFramebuffer(F.__webglMultisampledFramebuffer),F.__webglColorRenderbuffer)for(let J=0;J<F.__webglColorRenderbuffer.length;J++)F.__webglColorRenderbuffer[J]&&n.deleteRenderbuffer(F.__webglColorRenderbuffer[J]);F.__webglDepthRenderbuffer&&n.deleteRenderbuffer(F.__webglDepthRenderbuffer)}if(w.isWebGLMultipleRenderTargets)for(let J=0,ee=M.length;J<ee;J++){const pe=i.get(M[J]);pe.__webglTexture&&(n.deleteTexture(pe.__webglTexture),a.memory.textures--),i.remove(M[J])}i.remove(M),i.remove(w)}let V=0;function te(){V=0}function P(){const w=V;return w>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+w+" texture units while this GPU supports only "+s.maxTextures),V+=1,w}function k(w){const M=[];return M.push(w.wrapS),M.push(w.wrapT),M.push(w.wrapR||0),M.push(w.magFilter),M.push(w.minFilter),M.push(w.anisotropy),M.push(w.internalFormat),M.push(w.format),M.push(w.type),M.push(w.generateMipmaps),M.push(w.premultiplyAlpha),M.push(w.flipY),M.push(w.unpackAlignment),M.push(w.colorSpace),M.join()}function X(w,M){const F=i.get(w);if(w.isVideoTexture&&ot(w),w.isRenderTargetTexture===!1&&w.version>0&&F.__version!==w.version){const Q=w.image;if(Q===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Q.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{ce(F,w,M);return}}t.bindTexture(n.TEXTURE_2D,F.__webglTexture,n.TEXTURE0+M)}function Y(w,M){const F=i.get(w);if(w.version>0&&F.__version!==w.version){ce(F,w,M);return}t.bindTexture(n.TEXTURE_2D_ARRAY,F.__webglTexture,n.TEXTURE0+M)}function $(w,M){const F=i.get(w);if(w.version>0&&F.__version!==w.version){ce(F,w,M);return}t.bindTexture(n.TEXTURE_3D,F.__webglTexture,n.TEXTURE0+M)}function q(w,M){const F=i.get(w);if(w.version>0&&F.__version!==w.version){xe(F,w,M);return}t.bindTexture(n.TEXTURE_CUBE_MAP,F.__webglTexture,n.TEXTURE0+M)}const j={[ba]:n.REPEAT,[pn]:n.CLAMP_TO_EDGE,[Aa]:n.MIRRORED_REPEAT},ne={[Gt]:n.NEAREST,[$o]:n.NEAREST_MIPMAP_NEAREST,[Fr]:n.NEAREST_MIPMAP_LINEAR,[rn]:n.LINEAR,[iu]:n.LINEAR_MIPMAP_NEAREST,[Ts]:n.LINEAR_MIPMAP_LINEAR},ie={[mu]:n.NEVER,[yu]:n.ALWAYS,[gu]:n.LESS,[ld]:n.LEQUAL,[_u]:n.EQUAL,[Mu]:n.GEQUAL,[xu]:n.GREATER,[vu]:n.NOTEQUAL};function W(w,M,F){if(F?(n.texParameteri(w,n.TEXTURE_WRAP_S,j[M.wrapS]),n.texParameteri(w,n.TEXTURE_WRAP_T,j[M.wrapT]),(w===n.TEXTURE_3D||w===n.TEXTURE_2D_ARRAY)&&n.texParameteri(w,n.TEXTURE_WRAP_R,j[M.wrapR]),n.texParameteri(w,n.TEXTURE_MAG_FILTER,ne[M.magFilter]),n.texParameteri(w,n.TEXTURE_MIN_FILTER,ne[M.minFilter])):(n.texParameteri(w,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(w,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE),(w===n.TEXTURE_3D||w===n.TEXTURE_2D_ARRAY)&&n.texParameteri(w,n.TEXTURE_WRAP_R,n.CLAMP_TO_EDGE),(M.wrapS!==pn||M.wrapT!==pn)&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),n.texParameteri(w,n.TEXTURE_MAG_FILTER,A(M.magFilter)),n.texParameteri(w,n.TEXTURE_MIN_FILTER,A(M.minFilter)),M.minFilter!==Gt&&M.minFilter!==rn&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),M.compareFunction&&(n.texParameteri(w,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(w,n.TEXTURE_COMPARE_FUNC,ie[M.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){const Q=e.get("EXT_texture_filter_anisotropic");if(M.magFilter===Gt||M.minFilter!==Fr&&M.minFilter!==Ts||M.type===qn&&e.has("OES_texture_float_linear")===!1||o===!1&&M.type===bs&&e.has("OES_texture_half_float_linear")===!1)return;(M.anisotropy>1||i.get(M).__currentAnisotropy)&&(n.texParameterf(w,Q.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(M.anisotropy,s.getMaxAnisotropy())),i.get(M).__currentAnisotropy=M.anisotropy)}}function K(w,M){let F=!1;w.__webglInit===void 0&&(w.__webglInit=!0,M.addEventListener("dispose",R));const Q=M.source;let J=u.get(Q);J===void 0&&(J={},u.set(Q,J));const ee=k(M);if(ee!==w.__cacheKey){J[ee]===void 0&&(J[ee]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,F=!0),J[ee].usedTimes++;const pe=J[w.__cacheKey];pe!==void 0&&(J[w.__cacheKey].usedTimes--,pe.usedTimes===0&&T(M)),w.__cacheKey=ee,w.__webglTexture=J[ee].texture}return F}function ce(w,M,F){let Q=n.TEXTURE_2D;(M.isDataArrayTexture||M.isCompressedArrayTexture)&&(Q=n.TEXTURE_2D_ARRAY),M.isData3DTexture&&(Q=n.TEXTURE_3D);const J=K(w,M),ee=M.source;t.bindTexture(Q,w.__webglTexture,n.TEXTURE0+F);const pe=i.get(ee);if(ee.version!==pe.__version||J===!0){t.activeTexture(n.TEXTURE0+F);const le=tt.getPrimaries(tt.workingColorSpace),he=M.colorSpace===ln?null:tt.getPrimaries(M.colorSpace),Te=M.colorSpace===ln||le===he?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,M.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,M.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Te);const Be=f(M)&&p(M.image)===!1;let Z=g(M.image,Be,!1,s.maxTextureSize);Z=ke(M,Z);const Qe=p(Z)||o,Xe=r.convert(M.format,M.colorSpace);let Ce=r.convert(M.type),Me=E(M.internalFormat,Xe,Ce,M.colorSpace,M.isVideoTexture);W(Q,M,Qe);let ue;const Oe=M.mipmaps,Ze=o&&M.isVideoTexture!==!0&&Me!==rd,ht=pe.__version===void 0||J===!0,Ge=C(M,Z,Qe);if(M.isDepthTexture)Me=n.DEPTH_COMPONENT,o?M.type===qn?Me=n.DEPTH_COMPONENT32F:M.type===$n?Me=n.DEPTH_COMPONENT24:M.type===pi?Me=n.DEPTH24_STENCIL8:Me=n.DEPTH_COMPONENT16:M.type===qn&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),M.format===mi&&Me===n.DEPTH_COMPONENT&&M.type!==no&&M.type!==$n&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),M.type=$n,Ce=r.convert(M.type)),M.format===ts&&Me===n.DEPTH_COMPONENT&&(Me=n.DEPTH_STENCIL,M.type!==pi&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),M.type=pi,Ce=r.convert(M.type))),ht&&(Ze?t.texStorage2D(n.TEXTURE_2D,1,Me,Z.width,Z.height):t.texImage2D(n.TEXTURE_2D,0,Me,Z.width,Z.height,0,Xe,Ce,null));else if(M.isDataTexture)if(Oe.length>0&&Qe){Ze&&ht&&t.texStorage2D(n.TEXTURE_2D,Ge,Me,Oe[0].width,Oe[0].height);for(let se=0,L=Oe.length;se<L;se++)ue=Oe[se],Ze?t.texSubImage2D(n.TEXTURE_2D,se,0,0,ue.width,ue.height,Xe,Ce,ue.data):t.texImage2D(n.TEXTURE_2D,se,Me,ue.width,ue.height,0,Xe,Ce,ue.data);M.generateMipmaps=!1}else Ze?(ht&&t.texStorage2D(n.TEXTURE_2D,Ge,Me,Z.width,Z.height),t.texSubImage2D(n.TEXTURE_2D,0,0,0,Z.width,Z.height,Xe,Ce,Z.data)):t.texImage2D(n.TEXTURE_2D,0,Me,Z.width,Z.height,0,Xe,Ce,Z.data);else if(M.isCompressedTexture)if(M.isCompressedArrayTexture){Ze&&ht&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Ge,Me,Oe[0].width,Oe[0].height,Z.depth);for(let se=0,L=Oe.length;se<L;se++)ue=Oe[se],M.format!==mn?Xe!==null?Ze?t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,se,0,0,0,ue.width,ue.height,Z.depth,Xe,ue.data,0,0):t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,se,Me,ue.width,ue.height,Z.depth,0,ue.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ze?t.texSubImage3D(n.TEXTURE_2D_ARRAY,se,0,0,0,ue.width,ue.height,Z.depth,Xe,Ce,ue.data):t.texImage3D(n.TEXTURE_2D_ARRAY,se,Me,ue.width,ue.height,Z.depth,0,Xe,Ce,ue.data)}else{Ze&&ht&&t.texStorage2D(n.TEXTURE_2D,Ge,Me,Oe[0].width,Oe[0].height);for(let se=0,L=Oe.length;se<L;se++)ue=Oe[se],M.format!==mn?Xe!==null?Ze?t.compressedTexSubImage2D(n.TEXTURE_2D,se,0,0,ue.width,ue.height,Xe,ue.data):t.compressedTexImage2D(n.TEXTURE_2D,se,Me,ue.width,ue.height,0,ue.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ze?t.texSubImage2D(n.TEXTURE_2D,se,0,0,ue.width,ue.height,Xe,Ce,ue.data):t.texImage2D(n.TEXTURE_2D,se,Me,ue.width,ue.height,0,Xe,Ce,ue.data)}else if(M.isDataArrayTexture)Ze?(ht&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Ge,Me,Z.width,Z.height,Z.depth),t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,Z.width,Z.height,Z.depth,Xe,Ce,Z.data)):t.texImage3D(n.TEXTURE_2D_ARRAY,0,Me,Z.width,Z.height,Z.depth,0,Xe,Ce,Z.data);else if(M.isData3DTexture)Ze?(ht&&t.texStorage3D(n.TEXTURE_3D,Ge,Me,Z.width,Z.height,Z.depth),t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,Z.width,Z.height,Z.depth,Xe,Ce,Z.data)):t.texImage3D(n.TEXTURE_3D,0,Me,Z.width,Z.height,Z.depth,0,Xe,Ce,Z.data);else if(M.isFramebufferTexture){if(ht)if(Ze)t.texStorage2D(n.TEXTURE_2D,Ge,Me,Z.width,Z.height);else{let se=Z.width,L=Z.height;for(let ae=0;ae<Ge;ae++)t.texImage2D(n.TEXTURE_2D,ae,Me,se,L,0,Xe,Ce,null),se>>=1,L>>=1}}else if(Oe.length>0&&Qe){Ze&&ht&&t.texStorage2D(n.TEXTURE_2D,Ge,Me,Oe[0].width,Oe[0].height);for(let se=0,L=Oe.length;se<L;se++)ue=Oe[se],Ze?t.texSubImage2D(n.TEXTURE_2D,se,0,0,Xe,Ce,ue):t.texImage2D(n.TEXTURE_2D,se,Me,Xe,Ce,ue);M.generateMipmaps=!1}else Ze?(ht&&t.texStorage2D(n.TEXTURE_2D,Ge,Me,Z.width,Z.height),t.texSubImage2D(n.TEXTURE_2D,0,0,0,Xe,Ce,Z)):t.texImage2D(n.TEXTURE_2D,0,Me,Xe,Ce,Z);x(M,Qe)&&v(Q),pe.__version=ee.version,M.onUpdate&&M.onUpdate(M)}w.__version=M.version}function xe(w,M,F){if(M.image.length!==6)return;const Q=K(w,M),J=M.source;t.bindTexture(n.TEXTURE_CUBE_MAP,w.__webglTexture,n.TEXTURE0+F);const ee=i.get(J);if(J.version!==ee.__version||Q===!0){t.activeTexture(n.TEXTURE0+F);const pe=tt.getPrimaries(tt.workingColorSpace),le=M.colorSpace===ln?null:tt.getPrimaries(M.colorSpace),he=M.colorSpace===ln||pe===le?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,M.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,M.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,he);const Te=M.isCompressedTexture||M.image[0].isCompressedTexture,Be=M.image[0]&&M.image[0].isDataTexture,Z=[];for(let se=0;se<6;se++)!Te&&!Be?Z[se]=g(M.image[se],!1,!0,s.maxCubemapSize):Z[se]=Be?M.image[se].image:M.image[se],Z[se]=ke(M,Z[se]);const Qe=Z[0],Xe=p(Qe)||o,Ce=r.convert(M.format,M.colorSpace),Me=r.convert(M.type),ue=E(M.internalFormat,Ce,Me,M.colorSpace),Oe=o&&M.isVideoTexture!==!0,Ze=ee.__version===void 0||Q===!0;let ht=C(M,Qe,Xe);W(n.TEXTURE_CUBE_MAP,M,Xe);let Ge;if(Te){Oe&&Ze&&t.texStorage2D(n.TEXTURE_CUBE_MAP,ht,ue,Qe.width,Qe.height);for(let se=0;se<6;se++){Ge=Z[se].mipmaps;for(let L=0;L<Ge.length;L++){const ae=Ge[L];M.format!==mn?Ce!==null?Oe?t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,L,0,0,ae.width,ae.height,Ce,ae.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,L,ue,ae.width,ae.height,0,ae.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Oe?t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,L,0,0,ae.width,ae.height,Ce,Me,ae.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,L,ue,ae.width,ae.height,0,Ce,Me,ae.data)}}}else{Ge=M.mipmaps,Oe&&Ze&&(Ge.length>0&&ht++,t.texStorage2D(n.TEXTURE_CUBE_MAP,ht,ue,Z[0].width,Z[0].height));for(let se=0;se<6;se++)if(Be){Oe?t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,0,0,0,Z[se].width,Z[se].height,Ce,Me,Z[se].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,0,ue,Z[se].width,Z[se].height,0,Ce,Me,Z[se].data);for(let L=0;L<Ge.length;L++){const oe=Ge[L].image[se].image;Oe?t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,L+1,0,0,oe.width,oe.height,Ce,Me,oe.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,L+1,ue,oe.width,oe.height,0,Ce,Me,oe.data)}}else{Oe?t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,0,0,0,Ce,Me,Z[se]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,0,ue,Ce,Me,Z[se]);for(let L=0;L<Ge.length;L++){const ae=Ge[L];Oe?t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,L+1,0,0,Ce,Me,ae.image[se]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,L+1,ue,Ce,Me,ae.image[se])}}}x(M,Xe)&&v(n.TEXTURE_CUBE_MAP),ee.__version=J.version,M.onUpdate&&M.onUpdate(M)}w.__version=M.version}function ge(w,M,F,Q,J,ee){const pe=r.convert(F.format,F.colorSpace),le=r.convert(F.type),he=E(F.internalFormat,pe,le,F.colorSpace);if(!i.get(M).__hasExternalTextures){const Be=Math.max(1,M.width>>ee),Z=Math.max(1,M.height>>ee);J===n.TEXTURE_3D||J===n.TEXTURE_2D_ARRAY?t.texImage3D(J,ee,he,Be,Z,M.depth,0,pe,le,null):t.texImage2D(J,ee,he,Be,Z,0,pe,le,null)}t.bindFramebuffer(n.FRAMEBUFFER,w),fe(M)?l.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Q,J,i.get(F).__webglTexture,0,Le(M)):(J===n.TEXTURE_2D||J>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&J<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,Q,J,i.get(F).__webglTexture,ee),t.bindFramebuffer(n.FRAMEBUFFER,null)}function Ie(w,M,F){if(n.bindRenderbuffer(n.RENDERBUFFER,w),M.depthBuffer&&!M.stencilBuffer){let Q=o===!0?n.DEPTH_COMPONENT24:n.DEPTH_COMPONENT16;if(F||fe(M)){const J=M.depthTexture;J&&J.isDepthTexture&&(J.type===qn?Q=n.DEPTH_COMPONENT32F:J.type===$n&&(Q=n.DEPTH_COMPONENT24));const ee=Le(M);fe(M)?l.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ee,Q,M.width,M.height):n.renderbufferStorageMultisample(n.RENDERBUFFER,ee,Q,M.width,M.height)}else n.renderbufferStorage(n.RENDERBUFFER,Q,M.width,M.height);n.framebufferRenderbuffer(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.RENDERBUFFER,w)}else if(M.depthBuffer&&M.stencilBuffer){const Q=Le(M);F&&fe(M)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Q,n.DEPTH24_STENCIL8,M.width,M.height):fe(M)?l.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Q,n.DEPTH24_STENCIL8,M.width,M.height):n.renderbufferStorage(n.RENDERBUFFER,n.DEPTH_STENCIL,M.width,M.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.RENDERBUFFER,w)}else{const Q=M.isWebGLMultipleRenderTargets===!0?M.texture:[M.texture];for(let J=0;J<Q.length;J++){const ee=Q[J],pe=r.convert(ee.format,ee.colorSpace),le=r.convert(ee.type),he=E(ee.internalFormat,pe,le,ee.colorSpace),Te=Le(M);F&&fe(M)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Te,he,M.width,M.height):fe(M)?l.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Te,he,M.width,M.height):n.renderbufferStorage(n.RENDERBUFFER,he,M.width,M.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Fe(w,M){if(M&&M.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(n.FRAMEBUFFER,w),!(M.depthTexture&&M.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!i.get(M.depthTexture).__webglTexture||M.depthTexture.image.width!==M.width||M.depthTexture.image.height!==M.height)&&(M.depthTexture.image.width=M.width,M.depthTexture.image.height=M.height,M.depthTexture.needsUpdate=!0),X(M.depthTexture,0);const Q=i.get(M.depthTexture).__webglTexture,J=Le(M);if(M.depthTexture.format===mi)fe(M)?l.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,Q,0,J):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,Q,0);else if(M.depthTexture.format===ts)fe(M)?l.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,Q,0,J):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,Q,0);else throw new Error("Unknown depthTexture format")}function be(w){const M=i.get(w),F=w.isWebGLCubeRenderTarget===!0;if(w.depthTexture&&!M.__autoAllocateDepthBuffer){if(F)throw new Error("target.depthTexture not supported in Cube render targets");Fe(M.__webglFramebuffer,w)}else if(F){M.__webglDepthbuffer=[];for(let Q=0;Q<6;Q++)t.bindFramebuffer(n.FRAMEBUFFER,M.__webglFramebuffer[Q]),M.__webglDepthbuffer[Q]=n.createRenderbuffer(),Ie(M.__webglDepthbuffer[Q],w,!1)}else t.bindFramebuffer(n.FRAMEBUFFER,M.__webglFramebuffer),M.__webglDepthbuffer=n.createRenderbuffer(),Ie(M.__webglDepthbuffer,w,!1);t.bindFramebuffer(n.FRAMEBUFFER,null)}function qe(w,M,F){const Q=i.get(w);M!==void 0&&ge(Q.__webglFramebuffer,w,w.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),F!==void 0&&be(w)}function U(w){const M=w.texture,F=i.get(w),Q=i.get(M);w.addEventListener("dispose",z),w.isWebGLMultipleRenderTargets!==!0&&(Q.__webglTexture===void 0&&(Q.__webglTexture=n.createTexture()),Q.__version=M.version,a.memory.textures++);const J=w.isWebGLCubeRenderTarget===!0,ee=w.isWebGLMultipleRenderTargets===!0,pe=p(w)||o;if(J){F.__webglFramebuffer=[];for(let le=0;le<6;le++)if(o&&M.mipmaps&&M.mipmaps.length>0){F.__webglFramebuffer[le]=[];for(let he=0;he<M.mipmaps.length;he++)F.__webglFramebuffer[le][he]=n.createFramebuffer()}else F.__webglFramebuffer[le]=n.createFramebuffer()}else{if(o&&M.mipmaps&&M.mipmaps.length>0){F.__webglFramebuffer=[];for(let le=0;le<M.mipmaps.length;le++)F.__webglFramebuffer[le]=n.createFramebuffer()}else F.__webglFramebuffer=n.createFramebuffer();if(ee)if(s.drawBuffers){const le=w.texture;for(let he=0,Te=le.length;he<Te;he++){const Be=i.get(le[he]);Be.__webglTexture===void 0&&(Be.__webglTexture=n.createTexture(),a.memory.textures++)}}else console.warn("THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.");if(o&&w.samples>0&&fe(w)===!1){const le=ee?M:[M];F.__webglMultisampledFramebuffer=n.createFramebuffer(),F.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,F.__webglMultisampledFramebuffer);for(let he=0;he<le.length;he++){const Te=le[he];F.__webglColorRenderbuffer[he]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,F.__webglColorRenderbuffer[he]);const Be=r.convert(Te.format,Te.colorSpace),Z=r.convert(Te.type),Qe=E(Te.internalFormat,Be,Z,Te.colorSpace,w.isXRRenderTarget===!0),Xe=Le(w);n.renderbufferStorageMultisample(n.RENDERBUFFER,Xe,Qe,w.width,w.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+he,n.RENDERBUFFER,F.__webglColorRenderbuffer[he])}n.bindRenderbuffer(n.RENDERBUFFER,null),w.depthBuffer&&(F.__webglDepthRenderbuffer=n.createRenderbuffer(),Ie(F.__webglDepthRenderbuffer,w,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(J){t.bindTexture(n.TEXTURE_CUBE_MAP,Q.__webglTexture),W(n.TEXTURE_CUBE_MAP,M,pe);for(let le=0;le<6;le++)if(o&&M.mipmaps&&M.mipmaps.length>0)for(let he=0;he<M.mipmaps.length;he++)ge(F.__webglFramebuffer[le][he],w,M,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+le,he);else ge(F.__webglFramebuffer[le],w,M,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+le,0);x(M,pe)&&v(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(ee){const le=w.texture;for(let he=0,Te=le.length;he<Te;he++){const Be=le[he],Z=i.get(Be);t.bindTexture(n.TEXTURE_2D,Z.__webglTexture),W(n.TEXTURE_2D,Be,pe),ge(F.__webglFramebuffer,w,Be,n.COLOR_ATTACHMENT0+he,n.TEXTURE_2D,0),x(Be,pe)&&v(n.TEXTURE_2D)}t.unbindTexture()}else{let le=n.TEXTURE_2D;if((w.isWebGL3DRenderTarget||w.isWebGLArrayRenderTarget)&&(o?le=w.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY:console.error("THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.")),t.bindTexture(le,Q.__webglTexture),W(le,M,pe),o&&M.mipmaps&&M.mipmaps.length>0)for(let he=0;he<M.mipmaps.length;he++)ge(F.__webglFramebuffer[he],w,M,n.COLOR_ATTACHMENT0,le,he);else ge(F.__webglFramebuffer,w,M,n.COLOR_ATTACHMENT0,le,0);x(M,pe)&&v(le),t.unbindTexture()}w.depthBuffer&&be(w)}function Ot(w){const M=p(w)||o,F=w.isWebGLMultipleRenderTargets===!0?w.texture:[w.texture];for(let Q=0,J=F.length;Q<J;Q++){const ee=F[Q];if(x(ee,M)){const pe=w.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:n.TEXTURE_2D,le=i.get(ee).__webglTexture;t.bindTexture(pe,le),v(pe),t.unbindTexture()}}}function ye(w){if(o&&w.samples>0&&fe(w)===!1){const M=w.isWebGLMultipleRenderTargets?w.texture:[w.texture],F=w.width,Q=w.height;let J=n.COLOR_BUFFER_BIT;const ee=[],pe=w.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,le=i.get(w),he=w.isWebGLMultipleRenderTargets===!0;if(he)for(let Te=0;Te<M.length;Te++)t.bindFramebuffer(n.FRAMEBUFFER,le.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Te,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,le.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Te,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,le.__webglMultisampledFramebuffer),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,le.__webglFramebuffer);for(let Te=0;Te<M.length;Te++){ee.push(n.COLOR_ATTACHMENT0+Te),w.depthBuffer&&ee.push(pe);const Be=le.__ignoreDepthValues!==void 0?le.__ignoreDepthValues:!1;if(Be===!1&&(w.depthBuffer&&(J|=n.DEPTH_BUFFER_BIT),w.stencilBuffer&&(J|=n.STENCIL_BUFFER_BIT)),he&&n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,le.__webglColorRenderbuffer[Te]),Be===!0&&(n.invalidateFramebuffer(n.READ_FRAMEBUFFER,[pe]),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[pe])),he){const Z=i.get(M[Te]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Z,0)}n.blitFramebuffer(0,0,F,Q,0,0,F,Q,J,n.NEAREST),c&&n.invalidateFramebuffer(n.READ_FRAMEBUFFER,ee)}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),he)for(let Te=0;Te<M.length;Te++){t.bindFramebuffer(n.FRAMEBUFFER,le.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Te,n.RENDERBUFFER,le.__webglColorRenderbuffer[Te]);const Be=i.get(M[Te]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,le.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Te,n.TEXTURE_2D,Be,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,le.__webglMultisampledFramebuffer)}}function Le(w){return Math.min(s.maxSamples,w.samples)}function fe(w){const M=i.get(w);return o&&w.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&M.__useRenderToTexture!==!1}function ot(w){const M=a.render.frame;d.get(w)!==M&&(d.set(w,M),w.update())}function ke(w,M){const F=w.colorSpace,Q=w.format,J=w.type;return w.isCompressedTexture===!0||w.isVideoTexture===!0||w.format===Ca||F!==zn&&F!==ln&&(tt.getTransfer(F)===at?o===!1?e.has("EXT_sRGB")===!0&&Q===mn?(w.format=Ca,w.minFilter=rn,w.generateMipmaps=!1):M=dd.sRGBToLinear(M):(Q!==mn||J!==Zn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",F)),M}this.allocateTextureUnit=P,this.resetTextureUnits=te,this.setTexture2D=X,this.setTexture2DArray=Y,this.setTexture3D=$,this.setTextureCube=q,this.rebindTextures=qe,this.setupRenderTarget=U,this.updateRenderTargetMipmap=Ot,this.updateMultisampleRenderTarget=ye,this.setupDepthRenderbuffer=be,this.setupFrameBufferTexture=ge,this.useMultisampledRTT=fe}function Fg(n,e,t){const i=t.isWebGL2;function s(r,a=ln){let o;const l=tt.getTransfer(a);if(r===Zn)return n.UNSIGNED_BYTE;if(r===ed)return n.UNSIGNED_SHORT_4_4_4_4;if(r===td)return n.UNSIGNED_SHORT_5_5_5_1;if(r===su)return n.BYTE;if(r===ru)return n.SHORT;if(r===no)return n.UNSIGNED_SHORT;if(r===Qc)return n.INT;if(r===$n)return n.UNSIGNED_INT;if(r===qn)return n.FLOAT;if(r===bs)return i?n.HALF_FLOAT:(o=e.get("OES_texture_half_float"),o!==null?o.HALF_FLOAT_OES:null);if(r===au)return n.ALPHA;if(r===mn)return n.RGBA;if(r===ou)return n.LUMINANCE;if(r===lu)return n.LUMINANCE_ALPHA;if(r===mi)return n.DEPTH_COMPONENT;if(r===ts)return n.DEPTH_STENCIL;if(r===Ca)return o=e.get("EXT_sRGB"),o!==null?o.SRGB_ALPHA_EXT:null;if(r===cu)return n.RED;if(r===nd)return n.RED_INTEGER;if(r===du)return n.RG;if(r===id)return n.RG_INTEGER;if(r===sd)return n.RGBA_INTEGER;if(r===Or||r===zr||r===kr||r===Br)if(l===at)if(o=e.get("WEBGL_compressed_texture_s3tc_srgb"),o!==null){if(r===Or)return o.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(r===zr)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(r===kr)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(r===Br)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(o=e.get("WEBGL_compressed_texture_s3tc"),o!==null){if(r===Or)return o.COMPRESSED_RGB_S3TC_DXT1_EXT;if(r===zr)return o.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(r===kr)return o.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(r===Br)return o.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(r===qo||r===Yo||r===jo||r===Ko)if(o=e.get("WEBGL_compressed_texture_pvrtc"),o!==null){if(r===qo)return o.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(r===Yo)return o.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(r===jo)return o.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(r===Ko)return o.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(r===rd)return o=e.get("WEBGL_compressed_texture_etc1"),o!==null?o.COMPRESSED_RGB_ETC1_WEBGL:null;if(r===Zo||r===Jo)if(o=e.get("WEBGL_compressed_texture_etc"),o!==null){if(r===Zo)return l===at?o.COMPRESSED_SRGB8_ETC2:o.COMPRESSED_RGB8_ETC2;if(r===Jo)return l===at?o.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:o.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(r===Qo||r===el||r===tl||r===nl||r===il||r===sl||r===rl||r===al||r===ol||r===ll||r===cl||r===dl||r===hl||r===ul)if(o=e.get("WEBGL_compressed_texture_astc"),o!==null){if(r===Qo)return l===at?o.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:o.COMPRESSED_RGBA_ASTC_4x4_KHR;if(r===el)return l===at?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:o.COMPRESSED_RGBA_ASTC_5x4_KHR;if(r===tl)return l===at?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:o.COMPRESSED_RGBA_ASTC_5x5_KHR;if(r===nl)return l===at?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:o.COMPRESSED_RGBA_ASTC_6x5_KHR;if(r===il)return l===at?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:o.COMPRESSED_RGBA_ASTC_6x6_KHR;if(r===sl)return l===at?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:o.COMPRESSED_RGBA_ASTC_8x5_KHR;if(r===rl)return l===at?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:o.COMPRESSED_RGBA_ASTC_8x6_KHR;if(r===al)return l===at?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:o.COMPRESSED_RGBA_ASTC_8x8_KHR;if(r===ol)return l===at?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:o.COMPRESSED_RGBA_ASTC_10x5_KHR;if(r===ll)return l===at?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:o.COMPRESSED_RGBA_ASTC_10x6_KHR;if(r===cl)return l===at?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:o.COMPRESSED_RGBA_ASTC_10x8_KHR;if(r===dl)return l===at?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:o.COMPRESSED_RGBA_ASTC_10x10_KHR;if(r===hl)return l===at?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:o.COMPRESSED_RGBA_ASTC_12x10_KHR;if(r===ul)return l===at?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:o.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(r===Hr||r===fl||r===pl)if(o=e.get("EXT_texture_compression_bptc"),o!==null){if(r===Hr)return l===at?o.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:o.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(r===fl)return o.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(r===pl)return o.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(r===hu||r===ml||r===gl||r===_l)if(o=e.get("EXT_texture_compression_rgtc"),o!==null){if(r===Hr)return o.COMPRESSED_RED_RGTC1_EXT;if(r===ml)return o.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(r===gl)return o.COMPRESSED_RED_GREEN_RGTC2_EXT;if(r===_l)return o.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return r===pi?i?n.UNSIGNED_INT_24_8:(o=e.get("WEBGL_depth_texture"),o!==null?o.UNSIGNED_INT_24_8_WEBGL:null):n[r]!==void 0?n[r]:null}return{convert:s}}class Og extends on{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}}class gt extends Rt{constructor(){super(),this.isGroup=!0,this.type="Group"}}const zg={type:"move"};class da{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new gt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new gt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new I,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new I),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new gt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new I,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new I),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(const g of e.hand.values()){const p=t.getJointPose(g,i),f=this._getHandJoint(c,g);p!==null&&(f.matrix.fromArray(p.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=p.radius),f.visible=p!==null}const d=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],u=d.position.distanceTo(h.position),m=.02,_=.005;c.inputState.pinching&&u>m+_?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&u<=m-_&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(zg)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const i=new gt;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}}class kg extends ss{constructor(e,t){super();const i=this;let s=null,r=1,a=null,o="local-floor",l=1,c=null,d=null,h=null,u=null,m=null,_=null;const g=t.getContextAttributes();let p=null,f=null;const x=[],v=[],E=new _e;let C=null;const A=new on;A.layers.enable(1),A.viewport=new At;const R=new on;R.layers.enable(2),R.viewport=new At;const z=[A,R],y=new Og;y.layers.enable(1),y.layers.enable(2);let T=null,G=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(W){let K=x[W];return K===void 0&&(K=new da,x[W]=K),K.getTargetRaySpace()},this.getControllerGrip=function(W){let K=x[W];return K===void 0&&(K=new da,x[W]=K),K.getGripSpace()},this.getHand=function(W){let K=x[W];return K===void 0&&(K=new da,x[W]=K),K.getHandSpace()};function V(W){const K=v.indexOf(W.inputSource);if(K===-1)return;const ce=x[K];ce!==void 0&&(ce.update(W.inputSource,W.frame,c||a),ce.dispatchEvent({type:W.type,data:W.inputSource}))}function te(){s.removeEventListener("select",V),s.removeEventListener("selectstart",V),s.removeEventListener("selectend",V),s.removeEventListener("squeeze",V),s.removeEventListener("squeezestart",V),s.removeEventListener("squeezeend",V),s.removeEventListener("end",te),s.removeEventListener("inputsourceschange",P);for(let W=0;W<x.length;W++){const K=v[W];K!==null&&(v[W]=null,x[W].disconnect(K))}T=null,G=null,e.setRenderTarget(p),m=null,u=null,h=null,s=null,f=null,ie.stop(),i.isPresenting=!1,e.setPixelRatio(C),e.setSize(E.width,E.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(W){r=W,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(W){o=W,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(W){c=W},this.getBaseLayer=function(){return u!==null?u:m},this.getBinding=function(){return h},this.getFrame=function(){return _},this.getSession=function(){return s},this.setSession=async function(W){if(s=W,s!==null){if(p=e.getRenderTarget(),s.addEventListener("select",V),s.addEventListener("selectstart",V),s.addEventListener("selectend",V),s.addEventListener("squeeze",V),s.addEventListener("squeezestart",V),s.addEventListener("squeezeend",V),s.addEventListener("end",te),s.addEventListener("inputsourceschange",P),g.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(E),s.renderState.layers===void 0||e.capabilities.isWebGL2===!1){const K={antialias:s.renderState.layers===void 0?g.antialias:!0,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:r};m=new XRWebGLLayer(s,t,K),s.updateRenderState({baseLayer:m}),e.setPixelRatio(1),e.setSize(m.framebufferWidth,m.framebufferHeight,!1),f=new vi(m.framebufferWidth,m.framebufferHeight,{format:mn,type:Zn,colorSpace:e.outputColorSpace,stencilBuffer:g.stencil})}else{let K=null,ce=null,xe=null;g.depth&&(xe=g.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,K=g.stencil?ts:mi,ce=g.stencil?pi:$n);const ge={colorFormat:t.RGBA8,depthFormat:xe,scaleFactor:r};h=new XRWebGLBinding(s,t),u=h.createProjectionLayer(ge),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),f=new vi(u.textureWidth,u.textureHeight,{format:mn,type:Zn,depthTexture:new Sd(u.textureWidth,u.textureHeight,ce,void 0,void 0,void 0,void 0,void 0,void 0,K),stencilBuffer:g.stencil,colorSpace:e.outputColorSpace,samples:g.antialias?4:0});const Ie=e.properties.get(f);Ie.__ignoreDepthValues=u.ignoreDepthValues}f.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),ie.setContext(s),ie.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode};function P(W){for(let K=0;K<W.removed.length;K++){const ce=W.removed[K],xe=v.indexOf(ce);xe>=0&&(v[xe]=null,x[xe].disconnect(ce))}for(let K=0;K<W.added.length;K++){const ce=W.added[K];let xe=v.indexOf(ce);if(xe===-1){for(let Ie=0;Ie<x.length;Ie++)if(Ie>=v.length){v.push(ce),xe=Ie;break}else if(v[Ie]===null){v[Ie]=ce,xe=Ie;break}if(xe===-1)break}const ge=x[xe];ge&&ge.connect(ce)}}const k=new I,X=new I;function Y(W,K,ce){k.setFromMatrixPosition(K.matrixWorld),X.setFromMatrixPosition(ce.matrixWorld);const xe=k.distanceTo(X),ge=K.projectionMatrix.elements,Ie=ce.projectionMatrix.elements,Fe=ge[14]/(ge[10]-1),be=ge[14]/(ge[10]+1),qe=(ge[9]+1)/ge[5],U=(ge[9]-1)/ge[5],Ot=(ge[8]-1)/ge[0],ye=(Ie[8]+1)/Ie[0],Le=Fe*Ot,fe=Fe*ye,ot=xe/(-Ot+ye),ke=ot*-Ot;K.matrixWorld.decompose(W.position,W.quaternion,W.scale),W.translateX(ke),W.translateZ(ot),W.matrixWorld.compose(W.position,W.quaternion,W.scale),W.matrixWorldInverse.copy(W.matrixWorld).invert();const w=Fe+ot,M=be+ot,F=Le-ke,Q=fe+(xe-ke),J=qe*be/M*w,ee=U*be/M*w;W.projectionMatrix.makePerspective(F,Q,J,ee,w,M),W.projectionMatrixInverse.copy(W.projectionMatrix).invert()}function $(W,K){K===null?W.matrixWorld.copy(W.matrix):W.matrixWorld.multiplyMatrices(K.matrixWorld,W.matrix),W.matrixWorldInverse.copy(W.matrixWorld).invert()}this.updateCamera=function(W){if(s===null)return;y.near=R.near=A.near=W.near,y.far=R.far=A.far=W.far,(T!==y.near||G!==y.far)&&(s.updateRenderState({depthNear:y.near,depthFar:y.far}),T=y.near,G=y.far);const K=W.parent,ce=y.cameras;$(y,K);for(let xe=0;xe<ce.length;xe++)$(ce[xe],K);ce.length===2?Y(y,A,R):y.projectionMatrix.copy(A.projectionMatrix),q(W,y,K)};function q(W,K,ce){ce===null?W.matrix.copy(K.matrixWorld):(W.matrix.copy(ce.matrixWorld),W.matrix.invert(),W.matrix.multiply(K.matrixWorld)),W.matrix.decompose(W.position,W.quaternion,W.scale),W.updateMatrixWorld(!0),W.projectionMatrix.copy(K.projectionMatrix),W.projectionMatrixInverse.copy(K.projectionMatrixInverse),W.isPerspectiveCamera&&(W.fov=As*2*Math.atan(1/W.projectionMatrix.elements[5]),W.zoom=1)}this.getCamera=function(){return y},this.getFoveation=function(){if(!(u===null&&m===null))return l},this.setFoveation=function(W){l=W,u!==null&&(u.fixedFoveation=W),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=W)};let j=null;function ne(W,K){if(d=K.getViewerPose(c||a),_=K,d!==null){const ce=d.views;m!==null&&(e.setRenderTargetFramebuffer(f,m.framebuffer),e.setRenderTarget(f));let xe=!1;ce.length!==y.cameras.length&&(y.cameras.length=0,xe=!0);for(let ge=0;ge<ce.length;ge++){const Ie=ce[ge];let Fe=null;if(m!==null)Fe=m.getViewport(Ie);else{const qe=h.getViewSubImage(u,Ie);Fe=qe.viewport,ge===0&&(e.setRenderTargetTextures(f,qe.colorTexture,u.ignoreDepthValues?void 0:qe.depthStencilTexture),e.setRenderTarget(f))}let be=z[ge];be===void 0&&(be=new on,be.layers.enable(ge),be.viewport=new At,z[ge]=be),be.matrix.fromArray(Ie.transform.matrix),be.matrix.decompose(be.position,be.quaternion,be.scale),be.projectionMatrix.fromArray(Ie.projectionMatrix),be.projectionMatrixInverse.copy(be.projectionMatrix).invert(),be.viewport.set(Fe.x,Fe.y,Fe.width,Fe.height),ge===0&&(y.matrix.copy(be.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale)),xe===!0&&y.cameras.push(be)}}for(let ce=0;ce<x.length;ce++){const xe=v[ce],ge=x[ce];xe!==null&&ge!==void 0&&ge.update(xe,K,c||a)}j&&j(W,K),K.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:K}),_=null}const ie=new Md;ie.setAnimationLoop(ne),this.setAnimationLoop=function(W){j=W},this.dispose=function(){}}}function Bg(n,e){function t(p,f){p.matrixAutoUpdate===!0&&p.updateMatrix(),f.value.copy(p.matrix)}function i(p,f){f.color.getRGB(p.fogColor.value,_d(n)),f.isFog?(p.fogNear.value=f.near,p.fogFar.value=f.far):f.isFogExp2&&(p.fogDensity.value=f.density)}function s(p,f,x,v,E){f.isMeshBasicMaterial||f.isMeshLambertMaterial?r(p,f):f.isMeshToonMaterial?(r(p,f),h(p,f)):f.isMeshPhongMaterial?(r(p,f),d(p,f)):f.isMeshStandardMaterial?(r(p,f),u(p,f),f.isMeshPhysicalMaterial&&m(p,f,E)):f.isMeshMatcapMaterial?(r(p,f),_(p,f)):f.isMeshDepthMaterial?r(p,f):f.isMeshDistanceMaterial?(r(p,f),g(p,f)):f.isMeshNormalMaterial?r(p,f):f.isLineBasicMaterial?(a(p,f),f.isLineDashedMaterial&&o(p,f)):f.isPointsMaterial?l(p,f,x,v):f.isSpriteMaterial?c(p,f):f.isShadowMaterial?(p.color.value.copy(f.color),p.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(p,f){p.opacity.value=f.opacity,f.color&&p.diffuse.value.copy(f.color),f.emissive&&p.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(p.map.value=f.map,t(f.map,p.mapTransform)),f.alphaMap&&(p.alphaMap.value=f.alphaMap,t(f.alphaMap,p.alphaMapTransform)),f.bumpMap&&(p.bumpMap.value=f.bumpMap,t(f.bumpMap,p.bumpMapTransform),p.bumpScale.value=f.bumpScale,f.side===qt&&(p.bumpScale.value*=-1)),f.normalMap&&(p.normalMap.value=f.normalMap,t(f.normalMap,p.normalMapTransform),p.normalScale.value.copy(f.normalScale),f.side===qt&&p.normalScale.value.negate()),f.displacementMap&&(p.displacementMap.value=f.displacementMap,t(f.displacementMap,p.displacementMapTransform),p.displacementScale.value=f.displacementScale,p.displacementBias.value=f.displacementBias),f.emissiveMap&&(p.emissiveMap.value=f.emissiveMap,t(f.emissiveMap,p.emissiveMapTransform)),f.specularMap&&(p.specularMap.value=f.specularMap,t(f.specularMap,p.specularMapTransform)),f.alphaTest>0&&(p.alphaTest.value=f.alphaTest);const x=e.get(f).envMap;if(x&&(p.envMap.value=x,p.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,p.reflectivity.value=f.reflectivity,p.ior.value=f.ior,p.refractionRatio.value=f.refractionRatio),f.lightMap){p.lightMap.value=f.lightMap;const v=n._useLegacyLights===!0?Math.PI:1;p.lightMapIntensity.value=f.lightMapIntensity*v,t(f.lightMap,p.lightMapTransform)}f.aoMap&&(p.aoMap.value=f.aoMap,p.aoMapIntensity.value=f.aoMapIntensity,t(f.aoMap,p.aoMapTransform))}function a(p,f){p.diffuse.value.copy(f.color),p.opacity.value=f.opacity,f.map&&(p.map.value=f.map,t(f.map,p.mapTransform))}function o(p,f){p.dashSize.value=f.dashSize,p.totalSize.value=f.dashSize+f.gapSize,p.scale.value=f.scale}function l(p,f,x,v){p.diffuse.value.copy(f.color),p.opacity.value=f.opacity,p.size.value=f.size*x,p.scale.value=v*.5,f.map&&(p.map.value=f.map,t(f.map,p.uvTransform)),f.alphaMap&&(p.alphaMap.value=f.alphaMap,t(f.alphaMap,p.alphaMapTransform)),f.alphaTest>0&&(p.alphaTest.value=f.alphaTest)}function c(p,f){p.diffuse.value.copy(f.color),p.opacity.value=f.opacity,p.rotation.value=f.rotation,f.map&&(p.map.value=f.map,t(f.map,p.mapTransform)),f.alphaMap&&(p.alphaMap.value=f.alphaMap,t(f.alphaMap,p.alphaMapTransform)),f.alphaTest>0&&(p.alphaTest.value=f.alphaTest)}function d(p,f){p.specular.value.copy(f.specular),p.shininess.value=Math.max(f.shininess,1e-4)}function h(p,f){f.gradientMap&&(p.gradientMap.value=f.gradientMap)}function u(p,f){p.metalness.value=f.metalness,f.metalnessMap&&(p.metalnessMap.value=f.metalnessMap,t(f.metalnessMap,p.metalnessMapTransform)),p.roughness.value=f.roughness,f.roughnessMap&&(p.roughnessMap.value=f.roughnessMap,t(f.roughnessMap,p.roughnessMapTransform)),e.get(f).envMap&&(p.envMapIntensity.value=f.envMapIntensity)}function m(p,f,x){p.ior.value=f.ior,f.sheen>0&&(p.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),p.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(p.sheenColorMap.value=f.sheenColorMap,t(f.sheenColorMap,p.sheenColorMapTransform)),f.sheenRoughnessMap&&(p.sheenRoughnessMap.value=f.sheenRoughnessMap,t(f.sheenRoughnessMap,p.sheenRoughnessMapTransform))),f.clearcoat>0&&(p.clearcoat.value=f.clearcoat,p.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(p.clearcoatMap.value=f.clearcoatMap,t(f.clearcoatMap,p.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,t(f.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(p.clearcoatNormalMap.value=f.clearcoatNormalMap,t(f.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===qt&&p.clearcoatNormalScale.value.negate())),f.iridescence>0&&(p.iridescence.value=f.iridescence,p.iridescenceIOR.value=f.iridescenceIOR,p.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(p.iridescenceMap.value=f.iridescenceMap,t(f.iridescenceMap,p.iridescenceMapTransform)),f.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=f.iridescenceThicknessMap,t(f.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),f.transmission>0&&(p.transmission.value=f.transmission,p.transmissionSamplerMap.value=x.texture,p.transmissionSamplerSize.value.set(x.width,x.height),f.transmissionMap&&(p.transmissionMap.value=f.transmissionMap,t(f.transmissionMap,p.transmissionMapTransform)),p.thickness.value=f.thickness,f.thicknessMap&&(p.thicknessMap.value=f.thicknessMap,t(f.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=f.attenuationDistance,p.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(p.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(p.anisotropyMap.value=f.anisotropyMap,t(f.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=f.specularIntensity,p.specularColor.value.copy(f.specularColor),f.specularColorMap&&(p.specularColorMap.value=f.specularColorMap,t(f.specularColorMap,p.specularColorMapTransform)),f.specularIntensityMap&&(p.specularIntensityMap.value=f.specularIntensityMap,t(f.specularIntensityMap,p.specularIntensityMapTransform))}function _(p,f){f.matcap&&(p.matcap.value=f.matcap)}function g(p,f){const x=e.get(f).light;p.referencePosition.value.setFromMatrixPosition(x.matrixWorld),p.nearDistance.value=x.shadow.camera.near,p.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function Hg(n,e,t,i){let s={},r={},a=[];const o=t.isWebGL2?n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS):0;function l(x,v){const E=v.program;i.uniformBlockBinding(x,E)}function c(x,v){let E=s[x.id];E===void 0&&(_(x),E=d(x),s[x.id]=E,x.addEventListener("dispose",p));const C=v.program;i.updateUBOMapping(x,C);const A=e.render.frame;r[x.id]!==A&&(u(x),r[x.id]=A)}function d(x){const v=h();x.__bindingPointIndex=v;const E=n.createBuffer(),C=x.__size,A=x.usage;return n.bindBuffer(n.UNIFORM_BUFFER,E),n.bufferData(n.UNIFORM_BUFFER,C,A),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,v,E),E}function h(){for(let x=0;x<o;x++)if(a.indexOf(x)===-1)return a.push(x),x;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(x){const v=s[x.id],E=x.uniforms,C=x.__cache;n.bindBuffer(n.UNIFORM_BUFFER,v);for(let A=0,R=E.length;A<R;A++){const z=Array.isArray(E[A])?E[A]:[E[A]];for(let y=0,T=z.length;y<T;y++){const G=z[y];if(m(G,A,y,C)===!0){const V=G.__offset,te=Array.isArray(G.value)?G.value:[G.value];let P=0;for(let k=0;k<te.length;k++){const X=te[k],Y=g(X);typeof X=="number"||typeof X=="boolean"?(G.__data[0]=X,n.bufferSubData(n.UNIFORM_BUFFER,V+P,G.__data)):X.isMatrix3?(G.__data[0]=X.elements[0],G.__data[1]=X.elements[1],G.__data[2]=X.elements[2],G.__data[3]=0,G.__data[4]=X.elements[3],G.__data[5]=X.elements[4],G.__data[6]=X.elements[5],G.__data[7]=0,G.__data[8]=X.elements[6],G.__data[9]=X.elements[7],G.__data[10]=X.elements[8],G.__data[11]=0):(X.toArray(G.__data,P),P+=Y.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,V,G.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function m(x,v,E,C){const A=x.value,R=v+"_"+E;if(C[R]===void 0)return typeof A=="number"||typeof A=="boolean"?C[R]=A:C[R]=A.clone(),!0;{const z=C[R];if(typeof A=="number"||typeof A=="boolean"){if(z!==A)return C[R]=A,!0}else if(z.equals(A)===!1)return z.copy(A),!0}return!1}function _(x){const v=x.uniforms;let E=0;const C=16;for(let R=0,z=v.length;R<z;R++){const y=Array.isArray(v[R])?v[R]:[v[R]];for(let T=0,G=y.length;T<G;T++){const V=y[T],te=Array.isArray(V.value)?V.value:[V.value];for(let P=0,k=te.length;P<k;P++){const X=te[P],Y=g(X),$=E%C;$!==0&&C-$<Y.boundary&&(E+=C-$),V.__data=new Float32Array(Y.storage/Float32Array.BYTES_PER_ELEMENT),V.__offset=E,E+=Y.storage}}}const A=E%C;return A>0&&(E+=C-A),x.__size=E,x.__cache={},this}function g(x){const v={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(v.boundary=4,v.storage=4):x.isVector2?(v.boundary=8,v.storage=8):x.isVector3||x.isColor?(v.boundary=16,v.storage=12):x.isVector4?(v.boundary=16,v.storage=16):x.isMatrix3?(v.boundary=48,v.storage=48):x.isMatrix4?(v.boundary=64,v.storage=64):x.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",x),v}function p(x){const v=x.target;v.removeEventListener("dispose",p);const E=a.indexOf(v.__bindingPointIndex);a.splice(E,1),n.deleteBuffer(s[v.id]),delete s[v.id],delete r[v.id]}function f(){for(const x in s)n.deleteBuffer(s[x]);a=[],s={},r={}}return{bind:l,update:c,dispose:f}}class Rd{constructor(e={}){const{canvas:t=Fu(),context:i=null,depth:s=!0,stencil:r=!0,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:h=!1}=e;this.isWebGLRenderer=!0;let u;i!==null?u=i.getContextAttributes().alpha:u=a;const m=new Uint32Array(4),_=new Int32Array(4);let g=null,p=null;const f=[],x=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=mt,this._useLegacyLights=!1,this.toneMapping=Kn,this.toneMappingExposure=1;const v=this;let E=!1,C=0,A=0,R=null,z=-1,y=null;const T=new At,G=new At;let V=null;const te=new Ee(0);let P=0,k=t.width,X=t.height,Y=1,$=null,q=null;const j=new At(0,0,k,X),ne=new At(0,0,k,X);let ie=!1;const W=new oo;let K=!1,ce=!1,xe=null;const ge=new Mt,Ie=new _e,Fe=new I,be={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function qe(){return R===null?Y:1}let U=i;function Ot(S,D){for(let O=0;O<S.length;O++){const H=S[O],N=t.getContext(H,D);if(N!==null)return N}return null}try{const S={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:d,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${to}`),t.addEventListener("webglcontextlost",se,!1),t.addEventListener("webglcontextrestored",L,!1),t.addEventListener("webglcontextcreationerror",ae,!1),U===null){const D=["webgl2","webgl","experimental-webgl"];if(v.isWebGL1Renderer===!0&&D.shift(),U=Ot(D,S),U===null)throw Ot(D)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}typeof WebGLRenderingContext<"u"&&U instanceof WebGLRenderingContext&&console.warn("THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163."),U.getShaderPrecisionFormat===void 0&&(U.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(S){throw console.error("THREE.WebGLRenderer: "+S.message),S}let ye,Le,fe,ot,ke,w,M,F,Q,J,ee,pe,le,he,Te,Be,Z,Qe,Xe,Ce,Me,ue,Oe,Ze;function ht(){ye=new Zm(U),Le=new Xm(U,ye,e),ye.init(Le),ue=new Fg(U,ye,Le),fe=new Ug(U,ye,Le),ot=new e0(U),ke=new Mg,w=new Ng(U,ye,fe,ke,Le,ue,ot),M=new qm(v),F=new Km(v),Q=new lf(U,Le),Oe=new Vm(U,ye,Q,Le),J=new Jm(U,Q,ot,Oe),ee=new s0(U,J,Q,ot),Xe=new i0(U,Le,w),Be=new $m(ke),pe=new vg(v,M,F,ye,Le,Oe,Be),le=new Bg(v,ke),he=new Sg,Te=new Rg(ye,Le),Qe=new Gm(v,M,F,fe,ee,u,l),Z=new Dg(v,ee,Le),Ze=new Hg(U,ot,Le,fe),Ce=new Wm(U,ye,ot,Le),Me=new Qm(U,ye,ot,Le),ot.programs=pe.programs,v.capabilities=Le,v.extensions=ye,v.properties=ke,v.renderLists=he,v.shadowMap=Z,v.state=fe,v.info=ot}ht();const Ge=new kg(v,U);this.xr=Ge,this.getContext=function(){return U},this.getContextAttributes=function(){return U.getContextAttributes()},this.forceContextLoss=function(){const S=ye.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){const S=ye.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return Y},this.setPixelRatio=function(S){S!==void 0&&(Y=S,this.setSize(k,X,!1))},this.getSize=function(S){return S.set(k,X)},this.setSize=function(S,D,O=!0){if(Ge.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}k=S,X=D,t.width=Math.floor(S*Y),t.height=Math.floor(D*Y),O===!0&&(t.style.width=S+"px",t.style.height=D+"px"),this.setViewport(0,0,S,D)},this.getDrawingBufferSize=function(S){return S.set(k*Y,X*Y).floor()},this.setDrawingBufferSize=function(S,D,O){k=S,X=D,Y=O,t.width=Math.floor(S*O),t.height=Math.floor(D*O),this.setViewport(0,0,S,D)},this.getCurrentViewport=function(S){return S.copy(T)},this.getViewport=function(S){return S.copy(j)},this.setViewport=function(S,D,O,H){S.isVector4?j.set(S.x,S.y,S.z,S.w):j.set(S,D,O,H),fe.viewport(T.copy(j).multiplyScalar(Y).floor())},this.getScissor=function(S){return S.copy(ne)},this.setScissor=function(S,D,O,H){S.isVector4?ne.set(S.x,S.y,S.z,S.w):ne.set(S,D,O,H),fe.scissor(G.copy(ne).multiplyScalar(Y).floor())},this.getScissorTest=function(){return ie},this.setScissorTest=function(S){fe.setScissorTest(ie=S)},this.setOpaqueSort=function(S){$=S},this.setTransparentSort=function(S){q=S},this.getClearColor=function(S){return S.copy(Qe.getClearColor())},this.setClearColor=function(){Qe.setClearColor.apply(Qe,arguments)},this.getClearAlpha=function(){return Qe.getClearAlpha()},this.setClearAlpha=function(){Qe.setClearAlpha.apply(Qe,arguments)},this.clear=function(S=!0,D=!0,O=!0){let H=0;if(S){let N=!1;if(R!==null){const de=R.texture.format;N=de===sd||de===id||de===nd}if(N){const de=R.texture.type,me=de===Zn||de===$n||de===no||de===pi||de===ed||de===td,we=Qe.getClearColor(),Re=Qe.getClearAlpha(),He=we.r,Pe=we.g,De=we.b;me?(m[0]=He,m[1]=Pe,m[2]=De,m[3]=Re,U.clearBufferuiv(U.COLOR,0,m)):(_[0]=He,_[1]=Pe,_[2]=De,_[3]=Re,U.clearBufferiv(U.COLOR,0,_))}else H|=U.COLOR_BUFFER_BIT}D&&(H|=U.DEPTH_BUFFER_BIT),O&&(H|=U.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),U.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",se,!1),t.removeEventListener("webglcontextrestored",L,!1),t.removeEventListener("webglcontextcreationerror",ae,!1),he.dispose(),Te.dispose(),ke.dispose(),M.dispose(),F.dispose(),ee.dispose(),Oe.dispose(),Ze.dispose(),pe.dispose(),Ge.dispose(),Ge.removeEventListener("sessionstart",zt),Ge.removeEventListener("sessionend",rt),xe&&(xe.dispose(),xe=null),kt.stop()};function se(S){S.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),E=!0}function L(){console.log("THREE.WebGLRenderer: Context Restored."),E=!1;const S=ot.autoReset,D=Z.enabled,O=Z.autoUpdate,H=Z.needsUpdate,N=Z.type;ht(),ot.autoReset=S,Z.enabled=D,Z.autoUpdate=O,Z.needsUpdate=H,Z.type=N}function ae(S){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function oe(S){const D=S.target;D.removeEventListener("dispose",oe),Ae(D)}function Ae(S){Se(S),ke.remove(S)}function Se(S){const D=ke.get(S).programs;D!==void 0&&(D.forEach(function(O){pe.releaseProgram(O)}),S.isShaderMaterial&&pe.releaseShaderCache(S))}this.renderBufferDirect=function(S,D,O,H,N,de){D===null&&(D=be);const me=N.isMesh&&N.matrixWorld.determinant()<0,we=Bd(S,D,O,H,N);fe.setMaterial(H,me);let Re=O.index,He=1;if(H.wireframe===!0){if(Re=J.getWireframeAttribute(O),Re===void 0)return;He=2}const Pe=O.drawRange,De=O.attributes.position;let pt=Pe.start*He,jt=(Pe.start+Pe.count)*He;de!==null&&(pt=Math.max(pt,de.start*He),jt=Math.min(jt,(de.start+de.count)*He)),Re!==null?(pt=Math.max(pt,0),jt=Math.min(jt,Re.count)):De!=null&&(pt=Math.max(pt,0),jt=Math.min(jt,De.count));const Tt=jt-pt;if(Tt<0||Tt===1/0)return;Oe.setup(N,H,we,O,Re);let Tn,lt=Ce;if(Re!==null&&(Tn=Q.get(Re),lt=Me,lt.setIndex(Tn)),N.isMesh)H.wireframe===!0?(fe.setLineWidth(H.wireframeLinewidth*qe()),lt.setMode(U.LINES)):lt.setMode(U.TRIANGLES);else if(N.isLine){let Ve=H.linewidth;Ve===void 0&&(Ve=1),fe.setLineWidth(Ve*qe()),N.isLineSegments?lt.setMode(U.LINES):N.isLineLoop?lt.setMode(U.LINE_LOOP):lt.setMode(U.LINE_STRIP)}else N.isPoints?lt.setMode(U.POINTS):N.isSprite&&lt.setMode(U.TRIANGLES);if(N.isBatchedMesh)lt.renderMultiDraw(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount);else if(N.isInstancedMesh)lt.renderInstances(pt,Tt,N.count);else if(O.isInstancedBufferGeometry){const Ve=O._maxInstanceCount!==void 0?O._maxInstanceCount:1/0,Rr=Math.min(O.instanceCount,Ve);lt.renderInstances(pt,Tt,Rr)}else lt.render(pt,Tt)};function it(S,D,O){S.transparent===!0&&S.side===Dn&&S.forceSinglePass===!1?(S.side=qt,S.needsUpdate=!0,Ps(S,D,O),S.side=ei,S.needsUpdate=!0,Ps(S,D,O),S.side=Dn):Ps(S,D,O)}this.compile=function(S,D,O=null){O===null&&(O=S),p=Te.get(O),p.init(),x.push(p),O.traverseVisible(function(N){N.isLight&&N.layers.test(D.layers)&&(p.pushLight(N),N.castShadow&&p.pushShadow(N))}),S!==O&&S.traverseVisible(function(N){N.isLight&&N.layers.test(D.layers)&&(p.pushLight(N),N.castShadow&&p.pushShadow(N))}),p.setupLights(v._useLegacyLights);const H=new Set;return S.traverse(function(N){const de=N.material;if(de)if(Array.isArray(de))for(let me=0;me<de.length;me++){const we=de[me];it(we,O,N),H.add(we)}else it(de,O,N),H.add(de)}),x.pop(),p=null,H},this.compileAsync=function(S,D,O=null){const H=this.compile(S,D,O);return new Promise(N=>{function de(){if(H.forEach(function(me){ke.get(me).currentProgram.isReady()&&H.delete(me)}),H.size===0){N(S);return}setTimeout(de,10)}ye.get("KHR_parallel_shader_compile")!==null?de():setTimeout(de,10)})};let st=null;function wt(S){st&&st(S)}function zt(){kt.stop()}function rt(){kt.start()}const kt=new Md;kt.setAnimationLoop(wt),typeof self<"u"&&kt.setContext(self),this.setAnimationLoop=function(S){st=S,Ge.setAnimationLoop(S),S===null?kt.stop():kt.start()},Ge.addEventListener("sessionstart",zt),Ge.addEventListener("sessionend",rt),this.render=function(S,D){if(D!==void 0&&D.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(E===!0)return;S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),D.parent===null&&D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),Ge.enabled===!0&&Ge.isPresenting===!0&&(Ge.cameraAutoUpdate===!0&&Ge.updateCamera(D),D=Ge.getCamera()),S.isScene===!0&&S.onBeforeRender(v,S,D,R),p=Te.get(S,x.length),p.init(),x.push(p),ge.multiplyMatrices(D.projectionMatrix,D.matrixWorldInverse),W.setFromProjectionMatrix(ge),ce=this.localClippingEnabled,K=Be.init(this.clippingPlanes,ce),g=he.get(S,f.length),g.init(),f.push(g),xn(S,D,0,v.sortObjects),g.finish(),v.sortObjects===!0&&g.sort($,q),this.info.render.frame++,K===!0&&Be.beginShadows();const O=p.state.shadowsArray;if(Z.render(O,S,D),K===!0&&Be.endShadows(),this.info.autoReset===!0&&this.info.reset(),Qe.render(g,S),p.setupLights(v._useLegacyLights),D.isArrayCamera){const H=D.cameras;for(let N=0,de=H.length;N<de;N++){const me=H[N];_o(g,S,me,me.viewport)}}else _o(g,S,D);R!==null&&(w.updateMultisampleRenderTarget(R),w.updateRenderTargetMipmap(R)),S.isScene===!0&&S.onAfterRender(v,S,D),Oe.resetDefaultState(),z=-1,y=null,x.pop(),x.length>0?p=x[x.length-1]:p=null,f.pop(),f.length>0?g=f[f.length-1]:g=null};function xn(S,D,O,H){if(S.visible===!1)return;if(S.layers.test(D.layers)){if(S.isGroup)O=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(D);else if(S.isLight)p.pushLight(S),S.castShadow&&p.pushShadow(S);else if(S.isSprite){if(!S.frustumCulled||W.intersectsSprite(S)){H&&Fe.setFromMatrixPosition(S.matrixWorld).applyMatrix4(ge);const me=ee.update(S),we=S.material;we.visible&&g.push(S,me,we,O,Fe.z,null)}}else if((S.isMesh||S.isLine||S.isPoints)&&(!S.frustumCulled||W.intersectsObject(S))){const me=ee.update(S),we=S.material;if(H&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),Fe.copy(S.boundingSphere.center)):(me.boundingSphere===null&&me.computeBoundingSphere(),Fe.copy(me.boundingSphere.center)),Fe.applyMatrix4(S.matrixWorld).applyMatrix4(ge)),Array.isArray(we)){const Re=me.groups;for(let He=0,Pe=Re.length;He<Pe;He++){const De=Re[He],pt=we[De.materialIndex];pt&&pt.visible&&g.push(S,me,pt,O,Fe.z,De)}}else we.visible&&g.push(S,me,we,O,Fe.z,null)}}const de=S.children;for(let me=0,we=de.length;me<we;me++)xn(de[me],D,O,H)}function _o(S,D,O,H){const N=S.opaque,de=S.transmissive,me=S.transparent;p.setupLightsView(O),K===!0&&Be.setGlobalState(v.clippingPlanes,O),de.length>0&&kd(N,de,D,O),H&&fe.viewport(T.copy(H)),N.length>0&&Ls(N,D,O),de.length>0&&Ls(de,D,O),me.length>0&&Ls(me,D,O),fe.buffers.depth.setTest(!0),fe.buffers.depth.setMask(!0),fe.buffers.color.setMask(!0),fe.setPolygonOffset(!1)}function kd(S,D,O,H){if((O.isScene===!0?O.overrideMaterial:null)!==null)return;const de=Le.isWebGL2;xe===null&&(xe=new vi(1,1,{generateMipmaps:!0,type:ye.has("EXT_color_buffer_half_float")?bs:Zn,minFilter:Ts,samples:de?4:0})),v.getDrawingBufferSize(Ie),de?xe.setSize(Ie.x,Ie.y):xe.setSize(fr(Ie.x),fr(Ie.y));const me=v.getRenderTarget();v.setRenderTarget(xe),v.getClearColor(te),P=v.getClearAlpha(),P<1&&v.setClearColor(16777215,.5),v.clear();const we=v.toneMapping;v.toneMapping=Kn,Ls(S,O,H),w.updateMultisampleRenderTarget(xe),w.updateRenderTargetMipmap(xe);let Re=!1;for(let He=0,Pe=D.length;He<Pe;He++){const De=D[He],pt=De.object,jt=De.geometry,Tt=De.material,Tn=De.group;if(Tt.side===Dn&&pt.layers.test(H.layers)){const lt=Tt.side;Tt.side=qt,Tt.needsUpdate=!0,xo(pt,O,H,jt,Tt,Tn),Tt.side=lt,Tt.needsUpdate=!0,Re=!0}}Re===!0&&(w.updateMultisampleRenderTarget(xe),w.updateRenderTargetMipmap(xe)),v.setRenderTarget(me),v.setClearColor(te,P),v.toneMapping=we}function Ls(S,D,O){const H=D.isScene===!0?D.overrideMaterial:null;for(let N=0,de=S.length;N<de;N++){const me=S[N],we=me.object,Re=me.geometry,He=H===null?me.material:H,Pe=me.group;we.layers.test(O.layers)&&xo(we,D,O,Re,He,Pe)}}function xo(S,D,O,H,N,de){S.onBeforeRender(v,D,O,H,N,de),S.modelViewMatrix.multiplyMatrices(O.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),N.onBeforeRender(v,D,O,H,S,de),N.transparent===!0&&N.side===Dn&&N.forceSinglePass===!1?(N.side=qt,N.needsUpdate=!0,v.renderBufferDirect(O,D,H,N,S,de),N.side=ei,N.needsUpdate=!0,v.renderBufferDirect(O,D,H,N,S,de),N.side=Dn):v.renderBufferDirect(O,D,H,N,S,de),S.onAfterRender(v,D,O,H,N,de)}function Ps(S,D,O){D.isScene!==!0&&(D=be);const H=ke.get(S),N=p.state.lights,de=p.state.shadowsArray,me=N.state.version,we=pe.getParameters(S,N.state,de,D,O),Re=pe.getProgramCacheKey(we);let He=H.programs;H.environment=S.isMeshStandardMaterial?D.environment:null,H.fog=D.fog,H.envMap=(S.isMeshStandardMaterial?F:M).get(S.envMap||H.environment),He===void 0&&(S.addEventListener("dispose",oe),He=new Map,H.programs=He);let Pe=He.get(Re);if(Pe!==void 0){if(H.currentProgram===Pe&&H.lightsStateVersion===me)return Mo(S,we),Pe}else we.uniforms=pe.getUniforms(S),S.onBuild(O,we,v),S.onBeforeCompile(we,v),Pe=pe.acquireProgram(we,Re),He.set(Re,Pe),H.uniforms=we.uniforms;const De=H.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(De.clippingPlanes=Be.uniform),Mo(S,we),H.needsLights=Gd(S),H.lightsStateVersion=me,H.needsLights&&(De.ambientLightColor.value=N.state.ambient,De.lightProbe.value=N.state.probe,De.directionalLights.value=N.state.directional,De.directionalLightShadows.value=N.state.directionalShadow,De.spotLights.value=N.state.spot,De.spotLightShadows.value=N.state.spotShadow,De.rectAreaLights.value=N.state.rectArea,De.ltc_1.value=N.state.rectAreaLTC1,De.ltc_2.value=N.state.rectAreaLTC2,De.pointLights.value=N.state.point,De.pointLightShadows.value=N.state.pointShadow,De.hemisphereLights.value=N.state.hemi,De.directionalShadowMap.value=N.state.directionalShadowMap,De.directionalShadowMatrix.value=N.state.directionalShadowMatrix,De.spotShadowMap.value=N.state.spotShadowMap,De.spotLightMatrix.value=N.state.spotLightMatrix,De.spotLightMap.value=N.state.spotLightMap,De.pointShadowMap.value=N.state.pointShadowMap,De.pointShadowMatrix.value=N.state.pointShadowMatrix),H.currentProgram=Pe,H.uniformsList=null,Pe}function vo(S){if(S.uniformsList===null){const D=S.currentProgram.getUniforms();S.uniformsList=ar.seqWithValue(D.seq,S.uniforms)}return S.uniformsList}function Mo(S,D){const O=ke.get(S);O.outputColorSpace=D.outputColorSpace,O.batching=D.batching,O.instancing=D.instancing,O.instancingColor=D.instancingColor,O.skinning=D.skinning,O.morphTargets=D.morphTargets,O.morphNormals=D.morphNormals,O.morphColors=D.morphColors,O.morphTargetsCount=D.morphTargetsCount,O.numClippingPlanes=D.numClippingPlanes,O.numIntersection=D.numClipIntersection,O.vertexAlphas=D.vertexAlphas,O.vertexTangents=D.vertexTangents,O.toneMapping=D.toneMapping}function Bd(S,D,O,H,N){D.isScene!==!0&&(D=be),w.resetTextureUnits();const de=D.fog,me=H.isMeshStandardMaterial?D.environment:null,we=R===null?v.outputColorSpace:R.isXRRenderTarget===!0?R.texture.colorSpace:zn,Re=(H.isMeshStandardMaterial?F:M).get(H.envMap||me),He=H.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,Pe=!!O.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),De=!!O.morphAttributes.position,pt=!!O.morphAttributes.normal,jt=!!O.morphAttributes.color;let Tt=Kn;H.toneMapped&&(R===null||R.isXRRenderTarget===!0)&&(Tt=v.toneMapping);const Tn=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,lt=Tn!==void 0?Tn.length:0,Ve=ke.get(H),Rr=p.state.lights;if(K===!0&&(ce===!0||S!==y)){const nn=S===y&&H.id===z;Be.setState(H,S,nn)}let ut=!1;H.version===Ve.__version?(Ve.needsLights&&Ve.lightsStateVersion!==Rr.state.version||Ve.outputColorSpace!==we||N.isBatchedMesh&&Ve.batching===!1||!N.isBatchedMesh&&Ve.batching===!0||N.isInstancedMesh&&Ve.instancing===!1||!N.isInstancedMesh&&Ve.instancing===!0||N.isSkinnedMesh&&Ve.skinning===!1||!N.isSkinnedMesh&&Ve.skinning===!0||N.isInstancedMesh&&Ve.instancingColor===!0&&N.instanceColor===null||N.isInstancedMesh&&Ve.instancingColor===!1&&N.instanceColor!==null||Ve.envMap!==Re||H.fog===!0&&Ve.fog!==de||Ve.numClippingPlanes!==void 0&&(Ve.numClippingPlanes!==Be.numPlanes||Ve.numIntersection!==Be.numIntersection)||Ve.vertexAlphas!==He||Ve.vertexTangents!==Pe||Ve.morphTargets!==De||Ve.morphNormals!==pt||Ve.morphColors!==jt||Ve.toneMapping!==Tt||Le.isWebGL2===!0&&Ve.morphTargetsCount!==lt)&&(ut=!0):(ut=!0,Ve.__version=H.version);let ti=Ve.currentProgram;ut===!0&&(ti=Ps(H,D,N));let yo=!1,os=!1,Cr=!1;const Pt=ti.getUniforms(),ni=Ve.uniforms;if(fe.useProgram(ti.program)&&(yo=!0,os=!0,Cr=!0),H.id!==z&&(z=H.id,os=!0),yo||y!==S){Pt.setValue(U,"projectionMatrix",S.projectionMatrix),Pt.setValue(U,"viewMatrix",S.matrixWorldInverse);const nn=Pt.map.cameraPosition;nn!==void 0&&nn.setValue(U,Fe.setFromMatrixPosition(S.matrixWorld)),Le.logarithmicDepthBuffer&&Pt.setValue(U,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&Pt.setValue(U,"isOrthographic",S.isOrthographicCamera===!0),y!==S&&(y=S,os=!0,Cr=!0)}if(N.isSkinnedMesh){Pt.setOptional(U,N,"bindMatrix"),Pt.setOptional(U,N,"bindMatrixInverse");const nn=N.skeleton;nn&&(Le.floatVertexTextures?(nn.boneTexture===null&&nn.computeBoneTexture(),Pt.setValue(U,"boneTexture",nn.boneTexture,w)):console.warn("THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required."))}N.isBatchedMesh&&(Pt.setOptional(U,N,"batchingTexture"),Pt.setValue(U,"batchingTexture",N._matricesTexture,w));const Lr=O.morphAttributes;if((Lr.position!==void 0||Lr.normal!==void 0||Lr.color!==void 0&&Le.isWebGL2===!0)&&Xe.update(N,O,ti),(os||Ve.receiveShadow!==N.receiveShadow)&&(Ve.receiveShadow=N.receiveShadow,Pt.setValue(U,"receiveShadow",N.receiveShadow)),H.isMeshGouraudMaterial&&H.envMap!==null&&(ni.envMap.value=Re,ni.flipEnvMap.value=Re.isCubeTexture&&Re.isRenderTargetTexture===!1?-1:1),os&&(Pt.setValue(U,"toneMappingExposure",v.toneMappingExposure),Ve.needsLights&&Hd(ni,Cr),de&&H.fog===!0&&le.refreshFogUniforms(ni,de),le.refreshMaterialUniforms(ni,H,Y,X,xe),ar.upload(U,vo(Ve),ni,w)),H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&(ar.upload(U,vo(Ve),ni,w),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&Pt.setValue(U,"center",N.center),Pt.setValue(U,"modelViewMatrix",N.modelViewMatrix),Pt.setValue(U,"normalMatrix",N.normalMatrix),Pt.setValue(U,"modelMatrix",N.matrixWorld),H.isShaderMaterial||H.isRawShaderMaterial){const nn=H.uniformsGroups;for(let Pr=0,Vd=nn.length;Pr<Vd;Pr++)if(Le.isWebGL2){const So=nn[Pr];Ze.update(So,ti),Ze.bind(So,ti)}else console.warn("THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.")}return ti}function Hd(S,D){S.ambientLightColor.needsUpdate=D,S.lightProbe.needsUpdate=D,S.directionalLights.needsUpdate=D,S.directionalLightShadows.needsUpdate=D,S.pointLights.needsUpdate=D,S.pointLightShadows.needsUpdate=D,S.spotLights.needsUpdate=D,S.spotLightShadows.needsUpdate=D,S.rectAreaLights.needsUpdate=D,S.hemisphereLights.needsUpdate=D}function Gd(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return C},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return R},this.setRenderTargetTextures=function(S,D,O){ke.get(S.texture).__webglTexture=D,ke.get(S.depthTexture).__webglTexture=O;const H=ke.get(S);H.__hasExternalTextures=!0,H.__hasExternalTextures&&(H.__autoAllocateDepthBuffer=O===void 0,H.__autoAllocateDepthBuffer||ye.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),H.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(S,D){const O=ke.get(S);O.__webglFramebuffer=D,O.__useDefaultFramebuffer=D===void 0},this.setRenderTarget=function(S,D=0,O=0){R=S,C=D,A=O;let H=!0,N=null,de=!1,me=!1;if(S){const Re=ke.get(S);Re.__useDefaultFramebuffer!==void 0?(fe.bindFramebuffer(U.FRAMEBUFFER,null),H=!1):Re.__webglFramebuffer===void 0?w.setupRenderTarget(S):Re.__hasExternalTextures&&w.rebindTextures(S,ke.get(S.texture).__webglTexture,ke.get(S.depthTexture).__webglTexture);const He=S.texture;(He.isData3DTexture||He.isDataArrayTexture||He.isCompressedArrayTexture)&&(me=!0);const Pe=ke.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(Pe[D])?N=Pe[D][O]:N=Pe[D],de=!0):Le.isWebGL2&&S.samples>0&&w.useMultisampledRTT(S)===!1?N=ke.get(S).__webglMultisampledFramebuffer:Array.isArray(Pe)?N=Pe[O]:N=Pe,T.copy(S.viewport),G.copy(S.scissor),V=S.scissorTest}else T.copy(j).multiplyScalar(Y).floor(),G.copy(ne).multiplyScalar(Y).floor(),V=ie;if(fe.bindFramebuffer(U.FRAMEBUFFER,N)&&Le.drawBuffers&&H&&fe.drawBuffers(S,N),fe.viewport(T),fe.scissor(G),fe.setScissorTest(V),de){const Re=ke.get(S.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_CUBE_MAP_POSITIVE_X+D,Re.__webglTexture,O)}else if(me){const Re=ke.get(S.texture),He=D||0;U.framebufferTextureLayer(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,Re.__webglTexture,O||0,He)}z=-1},this.readRenderTargetPixels=function(S,D,O,H,N,de,me){if(!(S&&S.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let we=ke.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&me!==void 0&&(we=we[me]),we){fe.bindFramebuffer(U.FRAMEBUFFER,we);try{const Re=S.texture,He=Re.format,Pe=Re.type;if(He!==mn&&ue.convert(He)!==U.getParameter(U.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}const De=Pe===bs&&(ye.has("EXT_color_buffer_half_float")||Le.isWebGL2&&ye.has("EXT_color_buffer_float"));if(Pe!==Zn&&ue.convert(Pe)!==U.getParameter(U.IMPLEMENTATION_COLOR_READ_TYPE)&&!(Pe===qn&&(Le.isWebGL2||ye.has("OES_texture_float")||ye.has("WEBGL_color_buffer_float")))&&!De){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}D>=0&&D<=S.width-H&&O>=0&&O<=S.height-N&&U.readPixels(D,O,H,N,ue.convert(He),ue.convert(Pe),de)}finally{const Re=R!==null?ke.get(R).__webglFramebuffer:null;fe.bindFramebuffer(U.FRAMEBUFFER,Re)}}},this.copyFramebufferToTexture=function(S,D,O=0){const H=Math.pow(2,-O),N=Math.floor(D.image.width*H),de=Math.floor(D.image.height*H);w.setTexture2D(D,0),U.copyTexSubImage2D(U.TEXTURE_2D,O,0,0,S.x,S.y,N,de),fe.unbindTexture()},this.copyTextureToTexture=function(S,D,O,H=0){const N=D.image.width,de=D.image.height,me=ue.convert(O.format),we=ue.convert(O.type);w.setTexture2D(O,0),U.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,O.flipY),U.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),U.pixelStorei(U.UNPACK_ALIGNMENT,O.unpackAlignment),D.isDataTexture?U.texSubImage2D(U.TEXTURE_2D,H,S.x,S.y,N,de,me,we,D.image.data):D.isCompressedTexture?U.compressedTexSubImage2D(U.TEXTURE_2D,H,S.x,S.y,D.mipmaps[0].width,D.mipmaps[0].height,me,D.mipmaps[0].data):U.texSubImage2D(U.TEXTURE_2D,H,S.x,S.y,me,we,D.image),H===0&&O.generateMipmaps&&U.generateMipmap(U.TEXTURE_2D),fe.unbindTexture()},this.copyTextureToTexture3D=function(S,D,O,H,N=0){if(v.isWebGL1Renderer){console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");return}const de=S.max.x-S.min.x+1,me=S.max.y-S.min.y+1,we=S.max.z-S.min.z+1,Re=ue.convert(H.format),He=ue.convert(H.type);let Pe;if(H.isData3DTexture)w.setTexture3D(H,0),Pe=U.TEXTURE_3D;else if(H.isDataArrayTexture||H.isCompressedArrayTexture)w.setTexture2DArray(H,0),Pe=U.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}U.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,H.flipY),U.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,H.premultiplyAlpha),U.pixelStorei(U.UNPACK_ALIGNMENT,H.unpackAlignment);const De=U.getParameter(U.UNPACK_ROW_LENGTH),pt=U.getParameter(U.UNPACK_IMAGE_HEIGHT),jt=U.getParameter(U.UNPACK_SKIP_PIXELS),Tt=U.getParameter(U.UNPACK_SKIP_ROWS),Tn=U.getParameter(U.UNPACK_SKIP_IMAGES),lt=O.isCompressedTexture?O.mipmaps[N]:O.image;U.pixelStorei(U.UNPACK_ROW_LENGTH,lt.width),U.pixelStorei(U.UNPACK_IMAGE_HEIGHT,lt.height),U.pixelStorei(U.UNPACK_SKIP_PIXELS,S.min.x),U.pixelStorei(U.UNPACK_SKIP_ROWS,S.min.y),U.pixelStorei(U.UNPACK_SKIP_IMAGES,S.min.z),O.isDataTexture||O.isData3DTexture?U.texSubImage3D(Pe,N,D.x,D.y,D.z,de,me,we,Re,He,lt.data):O.isCompressedArrayTexture?(console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture."),U.compressedTexSubImage3D(Pe,N,D.x,D.y,D.z,de,me,we,Re,lt.data)):U.texSubImage3D(Pe,N,D.x,D.y,D.z,de,me,we,Re,He,lt),U.pixelStorei(U.UNPACK_ROW_LENGTH,De),U.pixelStorei(U.UNPACK_IMAGE_HEIGHT,pt),U.pixelStorei(U.UNPACK_SKIP_PIXELS,jt),U.pixelStorei(U.UNPACK_SKIP_ROWS,Tt),U.pixelStorei(U.UNPACK_SKIP_IMAGES,Tn),N===0&&H.generateMipmaps&&U.generateMipmap(Pe),fe.unbindTexture()},this.initTexture=function(S){S.isCubeTexture?w.setTextureCube(S,0):S.isData3DTexture?w.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?w.setTexture2DArray(S,0):w.setTexture2D(S,0),fe.unbindTexture()},this.resetState=function(){C=0,A=0,R=null,fe.reset(),Oe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Nn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=e===io?"display-p3":"srgb",t.unpackColorSpace=tt.workingColorSpace===yr?"display-p3":"srgb"}get outputEncoding(){return console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace===mt?gi:ad}set outputEncoding(e){console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace=e===gi?mt:zn}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(e){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=e}}class Gg extends Rd{}Gg.prototype.isWebGL1Renderer=!0;class co{constructor(e,t=1,i=1e3){this.isFog=!0,this.name="",this.color=new Ee(e),this.near=t,this.far=i}clone(){return new co(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class Vg extends Rt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t}}class Wg{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Ra,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.version=0,this.uuid=Fn()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}get updateRange(){return console.warn("THREE.InterleavedBuffer: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,i){e*=this.stride,i*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[i+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Fn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),i=new this.constructor(t,this.stride);return i.setUsage(this.usage),i}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Fn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const Bt=new I;class mr{constructor(e,t,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=i,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,i=this.data.count;t<i;t++)Bt.fromBufferAttribute(this,t),Bt.applyMatrix4(e),this.setXYZ(t,Bt.x,Bt.y,Bt.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Bt.fromBufferAttribute(this,t),Bt.applyNormalMatrix(e),this.setXYZ(t,Bt.x,Bt.y,Bt.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Bt.fromBufferAttribute(this,t),Bt.transformDirection(e),this.setXYZ(t,Bt.x,Bt.y,Bt.z);return this}setX(e,t){return this.normalized&&(t=et(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=et(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=et(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=et(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Sn(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Sn(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Sn(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Sn(t,this.array)),t}setXY(e,t,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=et(t,this.array),i=et(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this}setXYZ(e,t,i,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=et(t,this.array),i=et(i,this.array),s=et(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=et(t,this.array),i=et(i,this.array),s=et(s,this.array),r=et(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let i=0;i<this.count;i++){const s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new _n(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new mr(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let i=0;i<this.count;i++){const s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class ho extends rs{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Ee(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}let Gi;const fs=new I,Vi=new I,Wi=new I,Xi=new _e,ps=new _e,Cd=new Mt,tr=new I,ms=new I,nr=new I,rc=new _e,ha=new _e,ac=new _e;class Ld extends Rt{constructor(e=new ho){if(super(),this.isSprite=!0,this.type="Sprite",Gi===void 0){Gi=new Xt;const t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new Wg(t,5);Gi.setIndex([0,1,2,0,2,3]),Gi.setAttribute("position",new mr(i,3,0,!1)),Gi.setAttribute("uv",new mr(i,2,3,!1))}this.geometry=Gi,this.material=e,this.center=new _e(.5,.5)}raycast(e,t){e.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Vi.setFromMatrixScale(this.matrixWorld),Cd.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Wi.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Vi.multiplyScalar(-Wi.z);const i=this.material.rotation;let s,r;i!==0&&(r=Math.cos(i),s=Math.sin(i));const a=this.center;ir(tr.set(-.5,-.5,0),Wi,a,Vi,s,r),ir(ms.set(.5,-.5,0),Wi,a,Vi,s,r),ir(nr.set(.5,.5,0),Wi,a,Vi,s,r),rc.set(0,0),ha.set(1,0),ac.set(1,1);let o=e.ray.intersectTriangle(tr,ms,nr,!1,fs);if(o===null&&(ir(ms.set(-.5,.5,0),Wi,a,Vi,s,r),ha.set(0,1),o=e.ray.intersectTriangle(tr,nr,ms,!1,fs),o===null))return;const l=e.ray.origin.distanceTo(fs);l<e.near||l>e.far||t.push({distance:l,point:fs.clone(),uv:an.getInterpolation(fs,tr,ms,nr,rc,ha,ac,new _e),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}}function ir(n,e,t,i,s,r){Xi.subVectors(n,t).addScalar(.5).multiply(i),s!==void 0?(ps.x=r*Xi.x-s*Xi.y,ps.y=s*Xi.x+r*Xi.y):ps.copy(Xi),n.copy(e),n.x+=ps.x,n.y+=ps.y,n.applyMatrix4(Cd)}class uo extends Yt{constructor(e,t,i,s,r,a,o,l,c){super(e,t,i,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class fo extends Xt{constructor(e=[new _e(0,-.5),new _e(.5,0),new _e(0,.5)],t=12,i=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:i,phiLength:s},t=Math.floor(t),s=Ft(s,0,Math.PI*2);const r=[],a=[],o=[],l=[],c=[],d=1/t,h=new I,u=new _e,m=new I,_=new I,g=new I;let p=0,f=0;for(let x=0;x<=e.length-1;x++)switch(x){case 0:p=e[x+1].x-e[x].x,f=e[x+1].y-e[x].y,m.x=f*1,m.y=-p,m.z=f*0,g.copy(m),m.normalize(),l.push(m.x,m.y,m.z);break;case e.length-1:l.push(g.x,g.y,g.z);break;default:p=e[x+1].x-e[x].x,f=e[x+1].y-e[x].y,m.x=f*1,m.y=-p,m.z=f*0,_.copy(m),m.x+=g.x,m.y+=g.y,m.z+=g.z,m.normalize(),l.push(m.x,m.y,m.z),g.copy(_)}for(let x=0;x<=t;x++){const v=i+x*d*s,E=Math.sin(v),C=Math.cos(v);for(let A=0;A<=e.length-1;A++){h.x=e[A].x*E,h.y=e[A].y,h.z=e[A].x*C,a.push(h.x,h.y,h.z),u.x=x/t,u.y=A/(e.length-1),o.push(u.x,u.y);const R=l[3*A+0]*E,z=l[3*A+1],y=l[3*A+0]*C;c.push(R,z,y)}}for(let x=0;x<t;x++)for(let v=0;v<e.length-1;v++){const E=v+x*e.length,C=E,A=E+e.length,R=E+e.length+1,z=E+1;r.push(C,A,z),r.push(R,z,A)}this.setIndex(r),this.setAttribute("position",new nt(a,3)),this.setAttribute("uv",new nt(o,2)),this.setAttribute("normal",new nt(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new fo(e.points,e.segments,e.phiStart,e.phiLength)}}class gn extends Xt{constructor(e=1,t=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:i,thetaLength:s},t=Math.max(3,t);const r=[],a=[],o=[],l=[],c=new I,d=new _e;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let h=0,u=3;h<=t;h++,u+=3){const m=i+h/t*s;c.x=e*Math.cos(m),c.y=e*Math.sin(m),a.push(c.x,c.y,c.z),o.push(0,0,1),d.x=(a[u]/e+1)/2,d.y=(a[u+1]/e+1)/2,l.push(d.x,d.y)}for(let h=1;h<=t;h++)r.push(h,h+1,0);this.setIndex(r),this.setAttribute("position",new nt(a,3)),this.setAttribute("normal",new nt(o,3)),this.setAttribute("uv",new nt(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new gn(e.radius,e.segments,e.thetaStart,e.thetaLength)}}class tn extends Xt{constructor(e=1,t=1,i=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;s=Math.floor(s),r=Math.floor(r);const d=[],h=[],u=[],m=[];let _=0;const g=[],p=i/2;let f=0;x(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(d),this.setAttribute("position",new nt(h,3)),this.setAttribute("normal",new nt(u,3)),this.setAttribute("uv",new nt(m,2));function x(){const E=new I,C=new I;let A=0;const R=(t-e)/i;for(let z=0;z<=r;z++){const y=[],T=z/r,G=T*(t-e)+e;for(let V=0;V<=s;V++){const te=V/s,P=te*l+o,k=Math.sin(P),X=Math.cos(P);C.x=G*k,C.y=-T*i+p,C.z=G*X,h.push(C.x,C.y,C.z),E.set(k,R,X).normalize(),u.push(E.x,E.y,E.z),m.push(te,1-T),y.push(_++)}g.push(y)}for(let z=0;z<s;z++)for(let y=0;y<r;y++){const T=g[y][z],G=g[y+1][z],V=g[y+1][z+1],te=g[y][z+1];d.push(T,G,te),d.push(G,V,te),A+=6}c.addGroup(f,A,0),f+=A}function v(E){const C=_,A=new _e,R=new I;let z=0;const y=E===!0?e:t,T=E===!0?1:-1;for(let V=1;V<=s;V++)h.push(0,p*T,0),u.push(0,T,0),m.push(.5,.5),_++;const G=_;for(let V=0;V<=s;V++){const P=V/s*l+o,k=Math.cos(P),X=Math.sin(P);R.x=y*X,R.y=p*T,R.z=y*k,h.push(R.x,R.y,R.z),u.push(0,T,0),A.x=k*.5+.5,A.y=X*.5*T+.5,m.push(A.x,A.y),_++}for(let V=0;V<s;V++){const te=C+V,P=G+V;E===!0?d.push(P,P+1,te):d.push(P+1,P,te),z+=3}c.addGroup(f,z,E===!0?1:2),f+=z}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new tn(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Zi extends tn{constructor(e=1,t=1,i=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,i,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new Zi(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class wr extends Xt{constructor(e=[],t=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:i,detail:s};const r=[],a=[];o(s),c(i),d(),this.setAttribute("position",new nt(r,3)),this.setAttribute("normal",new nt(r.slice(),3)),this.setAttribute("uv",new nt(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(x){const v=new I,E=new I,C=new I;for(let A=0;A<t.length;A+=3)m(t[A+0],v),m(t[A+1],E),m(t[A+2],C),l(v,E,C,x)}function l(x,v,E,C){const A=C+1,R=[];for(let z=0;z<=A;z++){R[z]=[];const y=x.clone().lerp(E,z/A),T=v.clone().lerp(E,z/A),G=A-z;for(let V=0;V<=G;V++)V===0&&z===A?R[z][V]=y:R[z][V]=y.clone().lerp(T,V/G)}for(let z=0;z<A;z++)for(let y=0;y<2*(A-z)-1;y++){const T=Math.floor(y/2);y%2===0?(u(R[z][T+1]),u(R[z+1][T]),u(R[z][T])):(u(R[z][T+1]),u(R[z+1][T+1]),u(R[z+1][T]))}}function c(x){const v=new I;for(let E=0;E<r.length;E+=3)v.x=r[E+0],v.y=r[E+1],v.z=r[E+2],v.normalize().multiplyScalar(x),r[E+0]=v.x,r[E+1]=v.y,r[E+2]=v.z}function d(){const x=new I;for(let v=0;v<r.length;v+=3){x.x=r[v+0],x.y=r[v+1],x.z=r[v+2];const E=p(x)/2/Math.PI+.5,C=f(x)/Math.PI+.5;a.push(E,1-C)}_(),h()}function h(){for(let x=0;x<a.length;x+=6){const v=a[x+0],E=a[x+2],C=a[x+4],A=Math.max(v,E,C),R=Math.min(v,E,C);A>.9&&R<.1&&(v<.2&&(a[x+0]+=1),E<.2&&(a[x+2]+=1),C<.2&&(a[x+4]+=1))}}function u(x){r.push(x.x,x.y,x.z)}function m(x,v){const E=x*3;v.x=e[E+0],v.y=e[E+1],v.z=e[E+2]}function _(){const x=new I,v=new I,E=new I,C=new I,A=new _e,R=new _e,z=new _e;for(let y=0,T=0;y<r.length;y+=9,T+=6){x.set(r[y+0],r[y+1],r[y+2]),v.set(r[y+3],r[y+4],r[y+5]),E.set(r[y+6],r[y+7],r[y+8]),A.set(a[T+0],a[T+1]),R.set(a[T+2],a[T+3]),z.set(a[T+4],a[T+5]),C.copy(x).add(v).add(E).divideScalar(3);const G=p(C);g(A,T+0,x,G),g(R,T+2,v,G),g(z,T+4,E,G)}}function g(x,v,E,C){C<0&&x.x===1&&(a[v]=x.x-1),E.x===0&&E.z===0&&(a[v]=C/2/Math.PI+.5)}function p(x){return Math.atan2(x.z,-x.x)}function f(x){return Math.atan2(-x.y,Math.sqrt(x.x*x.x+x.z*x.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new wr(e.vertices,e.indices,e.radius,e.details)}}class Tr extends wr{constructor(e=1,t=0){const i=(1+Math.sqrt(5))/2,s=1/i,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-i,0,-s,i,0,s,-i,0,s,i,-s,-i,0,-s,i,0,s,-i,0,s,i,0,-i,0,-s,i,0,-s,-i,0,s,i,0,s],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Tr(e.radius,e.detail)}}class br extends wr{constructor(e=1,t=0){const i=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(i,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new br(e.radius,e.detail)}}class Jn extends Xt{constructor(e=.5,t=1,i=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:a},i=Math.max(3,i),s=Math.max(1,s);const o=[],l=[],c=[],d=[];let h=e;const u=(t-e)/s,m=new I,_=new _e;for(let g=0;g<=s;g++){for(let p=0;p<=i;p++){const f=r+p/i*a;m.x=h*Math.cos(f),m.y=h*Math.sin(f),l.push(m.x,m.y,m.z),c.push(0,0,1),_.x=(m.x/t+1)/2,_.y=(m.y/t+1)/2,d.push(_.x,_.y)}h+=u}for(let g=0;g<s;g++){const p=g*(i+1);for(let f=0;f<i;f++){const x=f+p,v=x,E=x+i+1,C=x+i+2,A=x+1;o.push(v,E,A),o.push(E,C,A)}}this.setIndex(o),this.setAttribute("position",new nt(l,3)),this.setAttribute("normal",new nt(c,3)),this.setAttribute("uv",new nt(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Jn(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}}class Cs extends Xt{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));const l=Math.min(a+o,Math.PI);let c=0;const d=[],h=new I,u=new I,m=[],_=[],g=[],p=[];for(let f=0;f<=i;f++){const x=[],v=f/i;let E=0;f===0&&a===0?E=.5/t:f===i&&l===Math.PI&&(E=-.5/t);for(let C=0;C<=t;C++){const A=C/t;h.x=-e*Math.cos(s+A*r)*Math.sin(a+v*o),h.y=e*Math.cos(a+v*o),h.z=e*Math.sin(s+A*r)*Math.sin(a+v*o),_.push(h.x,h.y,h.z),u.copy(h).normalize(),g.push(u.x,u.y,u.z),p.push(A+E,1-v),x.push(c++)}d.push(x)}for(let f=0;f<i;f++)for(let x=0;x<t;x++){const v=d[f][x+1],E=d[f][x],C=d[f+1][x],A=d[f+1][x+1];(f!==0||a>0)&&m.push(v,E,A),(f!==i-1||l<Math.PI)&&m.push(E,C,A)}this.setIndex(m),this.setAttribute("position",new nt(_,3)),this.setAttribute("normal",new nt(g,3)),this.setAttribute("uv",new nt(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Cs(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class Qn extends Xt{constructor(e=1,t=.4,i=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:i,tubularSegments:s,arc:r},i=Math.floor(i),s=Math.floor(s);const a=[],o=[],l=[],c=[],d=new I,h=new I,u=new I;for(let m=0;m<=i;m++)for(let _=0;_<=s;_++){const g=_/s*r,p=m/i*Math.PI*2;h.x=(e+t*Math.cos(p))*Math.cos(g),h.y=(e+t*Math.cos(p))*Math.sin(g),h.z=t*Math.sin(p),o.push(h.x,h.y,h.z),d.x=e*Math.cos(g),d.y=e*Math.sin(g),u.subVectors(h,d).normalize(),l.push(u.x,u.y,u.z),c.push(_/s),c.push(m/i)}for(let m=1;m<=i;m++)for(let _=1;_<=s;_++){const g=(s+1)*m+_-1,p=(s+1)*(m-1)+_-1,f=(s+1)*(m-1)+_,x=(s+1)*m+_;a.push(g,p,x),a.push(p,f,x)}this.setIndex(a),this.setAttribute("position",new nt(o,3)),this.setAttribute("normal",new nt(l,3)),this.setAttribute("uv",new nt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Qn(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}}class _i extends rs{constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new Ee(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ee(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=od,this.normalScale=new _e(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Pd extends Rt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ee(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),t}}class Xg extends Pd{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Rt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ee(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}}const ua=new Mt,oc=new I,lc=new I;class $g{constructor(e){this.camera=e,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new _e(512,512),this.map=null,this.mapPass=null,this.matrix=new Mt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new oo,this._frameExtents=new _e(1,1),this._viewportCount=1,this._viewports=[new At(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,i=this.matrix;oc.setFromMatrixPosition(e.matrixWorld),t.position.copy(oc),lc.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(lc),t.updateMatrixWorld(),ua.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(ua),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(ua)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}class qg extends $g{constructor(){super(new yd(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Yg extends Pd{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Rt.DEFAULT_UP),this.updateMatrix(),this.target=new Rt,this.shadow=new qg}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}class jg{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=cc(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const t=cc();e=(t-this.oldTime)/1e3,this.oldTime=t,this.elapsedTime+=e}return e}}function cc(){return(typeof performance>"u"?Date:performance).now()}class Kg{constructor(e,t,i=0,s=1/0){this.ray=new fd(e,t),this.near=i,this.far=s,this.camera=null,this.layers=new ao,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}intersectObject(e,t=!0,i=[]){return Ia(e,this,i,t),i.sort(dc),i}intersectObjects(e,t=!0,i=[]){for(let s=0,r=e.length;s<r;s++)Ia(e[s],this,i,t);return i.sort(dc),i}}function dc(n,e){return n.distance-e.distance}function Ia(n,e,t,i){if(n.layers.test(e.layers)&&n.raycast(e,t),i===!0){const s=n.children;for(let r=0,a=s.length;r<a;r++)Ia(s[r],e,t,!0)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:to}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=to);const Da=[14172970,1285519],Zg=10197912,gr=n=>n===0||n===1?Da[n]:Zg,B={bone:15392708,boneDark:13154705,cloth:3880003,clothDark:2762032,flesh:8885626,plague:9411672,leather:5980976,brass:13212222,copper:11888700,steel:9081755,iron:4868944,wood:8016434,skin:14726286,navy:4871779,stone:10327948,green:9240394,cyan:7333887,amber:16753978,red:16730682},sr=new Map,Ei=(n,e)=>(sr.has(n)||sr.set(n,e()),sr.get(n)),ve=(n,e,t)=>Ei(`b${n},${e},${t}`,()=>new vt(n,e,t)),Ne=(n,e,t,i=8,s=!1)=>Ei(`c${n},${e},${t},${i},${s}`,()=>new tn(n,e,t,i,1,s)),$e=(n,e=8,t=6)=>Ei(`s${n},${e},${t}`,()=>new Cs(n,e,t)),Ct=(n,e,t=8)=>Ei(`k${n},${e},${t}`,()=>new Zi(n,e,t)),Ut=(n,e,t=6,i=16)=>Ei(`t${n},${e},${t},${i}`,()=>new Qn(n,e,t,i)),rr=n=>Ei(`h${n}`,()=>new Cs(n,10,5,0,Math.PI*2,Math.PI/2,Math.PI/2)),Jg=new I(0,1,0);class Qg{constructor(e){this.g=new gt,this.mats=new Map,this.team=gr(e),this.spin=[]}m(e,t={}){const i=`${e}|${t.e??""}|${t.m??""}|${t.t??""}|${t.r??""}`;return this.mats.has(i)||this.mats.set(i,new _i({color:e,roughness:t.r??.78,metalness:t.m??0,flatShading:!0,emissive:t.e!=null?t.e:0,emissiveIntensity:t.ei??(t.e!=null?1:0),transparent:t.t!=null,opacity:t.t??1,depthWrite:t.t==null})),this.mats.get(i)}add(e,t,i=[0,0,0],s=null,r=null,a=this.g){const o=new Ye(e,typeof t=="number"?this.m(t):t);return o.position.set(i[0],i[1],i[2]),s&&o.rotation.set(s[0],s[1],s[2]),r&&(typeof r=="number"?o.scale.setScalar(r):o.scale.set(r[0],r[1],r[2])),o.castShadow=!0,o.receiveShadow=!0,a.add(o),o}limb(e,t,i,s,r=this.g,a=i){const o=new I(...e),l=new I(...t),c=o.distanceTo(l),d=this.add(Ne(a,i,1,6),s,[0,0,0],null,null,r);return d.scale.set(1,c,1),d.position.copy(o).add(l).multiplyScalar(.5),d.quaternion.setFromUnitVectors(Jg,l.clone().sub(o).normalize()),d}joint(e,t,i,s,r,a){this.limb(e,t,s,r,a),this.limb(t,i,s*.9,r,a),this.add($e(s*1.15,6,4),r,t,null,null,a)}group(e=[0,0,0],t=this.g){const i=new gt;return i.position.set(...e),t.add(i),i}eyes(e,t,i,s,r=.045,a){const o=this.m(s,{e:s,ei:1.6});this.add($e(r,6,4),o,[-i,e,t],null,null,a),this.add($e(r,6,4),o,[i,e,t],null,null,a)}stand(e){this.add(Ne(.05,.05,e,6),this.m(15398655,{t:.35,r:.1}),[0,.2+e/2,0])}}function e_(n){n.add(Ne(1,1.04,.16,28),3881528,[0,.08,0]),n.add(Ne(.93,.95,.03,28),9406587,[0,.175,0]);const e=n.m(n.team,{e:n.team,ei:.35,r:.5});n.add(Ut(.98,.075,6,36),e,[0,.17,0],[-Math.PI/2,0,0]),n.add(Ne(1.07,1.09,.07,28),e,[0,.035,0])}const b=.19,Je=Math.PI,fa={pawn(n){n.add(Ne(.22,.5,1.2,10),7301732,[0,b+.6,0]),n.add($e(.3,10,8),7301732,[0,b+1.45,0]),n.add(Ut(.3,.06,6,12),n.team,[0,b+1.15,0],[-Je/2,0,0])},necromancer(n){const e=B.cloth;n.add(Ne(.26,.62,1.55,7),e,[0,b+.78,0]),n.add(Ne(.44,.52,.24,7),n.team,[0,b+1.58,0]),n.add(Ct(.36,.78,7),B.clothDark,[0,b+2.08,-.05],[-.18,0,0]),n.add($e(.2,8,6),B.bone,[0,b+1.88,.1]),n.eyes(b+1.92,.27,.07,B.green),n.limb([.36,b+1.55,0],[.55,b+1.25,.25],.09,e),n.limb([-.36,b+1.55,0],[-.4,b+1.15,.3],.09,e),n.add($e(.08,6,4),B.bone,[-.4,b+1.1,.33]),n.limb([.6,b,.28],[.6,b+2.75,.28],.045,B.wood),n.add($e(.15,8,6),B.bone,[.6,b+2.8,.28]),n.add(Ct(.05,.3,5),B.bone,[.5,b+2.95,.28],[0,0,.7]),n.add(Ct(.05,.3,5),B.bone,[.7,b+2.95,.28],[0,0,-.7]),n.add($e(.11,8,6),n.m(B.green,{e:B.green,ei:1.4,t:.85}),[.6,b+3.12,.28]);for(let t=0;t<5;t++)n.add(Ct(.12,.28,4),e,[Math.cos(t*1.3)*.55,b+.08,Math.sin(t*1.3)*.55],[Je,t,0])},skeleton(n){const e=B.bone;n.limb([.13,b+.95,0],[.15,b+.05,.05],.055,e),n.limb([-.13,b+.95,0],[-.17,b+.05,-.05],.055,e),n.add(ve(.36,.14,.2),e,[0,b+.97,0]),n.limb([0,b+.97,-.02],[0,b+1.6,0],.05,B.boneDark),n.add(Ne(.24,.16,.42,6,!0),n.m(e,{r:.7}),[0,b+1.38,0]),n.add($e(.2,8,6),e,[0,b+1.82,.03]),n.add(ve(.2,.08,.16),e,[0,b+1.67,.08]),n.eyes(b+1.85,.2,.07,1710618,.05),n.add(ve(.6,.08,.14),e,[0,b+1.6,0]),n.joint([.3,b+1.58,0],[.38,b+1.25,.1],[.35,b+1.3,.42],.045,e),n.add(ve(.07,.95,.03),n.m(B.steel,{m:.5,r:.4}),[.35,b+1.78,.45],[.25,0,0]),n.add(ve(.26,.05,.06),B.iron,[.35,b+1.32,.42]),n.joint([-.3,b+1.58,0],[-.4,b+1.25,.05],[-.36,b+1.15,.3],.045,e),n.add(Ne(.34,.34,.06,8),B.iron,[-.38,b+1.2,.36],[Je/2,0,0]),n.add(Ne(.2,.2,.07,8),n.team,[-.38,b+1.2,.37],[Je/2,0,0])},ghoul(n){const e=B.flesh;for(const t of[1,-1]){n.joint([t*.2,b+.75,-.15],[t*.25,b+.42,.18],[t*.22,b+.03,-.05],.08,e),n.joint([t*.36,b+1.25,.25],[t*.55,b+.85,.5],[t*.45,b+.12,.78],.07,e);for(const i of[-1,0,1])n.add(Ct(.03,.18,4),B.boneDark,[t*.45+i*.06,b+.05,.88],[Je/2,0,0])}n.add($e(.45,9,7),e,[0,b+1.05,.12],[.6,0,0],[1,.8,1.25]);for(let t=0;t<4;t++)n.add(Ct(.06,.16,4),B.boneDark,[0,b+1.32+t*.05,-.25+t*.16],[-.6,0,0]);n.add($e(.22,8,6),e,[0,b+1.2,.62],null,[1,.9,1.1]),n.add(ve(.26,.08,.24),B.boneDark,[0,b+1.05,.68],[.3,0,0]),n.eyes(b+1.27,.82,.08,16769126,.04),n.add(ve(.5,.3,.06),n.team,[0,b+.68,.33],[.2,0,0])},bonehound(n){const e=B.bone;n.add(Ne(.27,.22,.95,7,!0),n.m(e),[0,b+.85,-.05],[Je/2,0,0]),n.limb([0,b+1.05,-.6],[0,b+1.08,.45],.06,B.boneDark);for(const t of[1,-1])n.joint([t*.2,b+.75,.35],[t*.25,b+.38,.45],[t*.24,b+.02,.4],.06,e),n.joint([t*.2,b+.75,-.45],[t*.26,b+.4,-.7],[t*.24,b+.02,-.5],.06,e);n.add(ve(.34,.3,.5),e,[0,b+1.15,.78],[.2,0,0]),n.add(ve(.28,.1,.42),B.boneDark,[0,b+.92,.85],[.45,0,0]),n.add(Ct(.06,.25,4),e,[.13,b+1.4,.65],[-.4,0,0]),n.add(Ct(.06,.25,4),e,[-.13,b+1.4,.65],[-.4,0,0]),n.eyes(b+1.2,1.03,.09,B.red,.045),n.limb([0,b+1,-.6],[0,b+1.45,-.95],.04,e),n.add(Ut(.22,.05,5,10),n.team,[0,b+1.05,.5],[.6,0,0])},wraith(n){const e=n.group([0,.55,0]);n.stand(.5);const t=n.m(9419202,{t:.88,e:2789280,ei:.3,r:.4});n.add(Ne(.28,.66,1.5,7,!0),t,[0,b+.9,0],null,null,e);for(let i=0;i<7;i++){const s=i/7*Je*2;n.add(Ct(.14,.5+i%3*.12,4),t,[Math.cos(s)*.55,b+0,Math.sin(s)*.55],[Je,0,0],null,e)}n.add(Ct(.36,.75,7),t,[0,b+1.95,-.05],[-.25,0,0],null,e),n.add($e(.22,8,6),1581096,[0,b+1.78,.1],null,null,e),n.eyes(b+1.82,.29,.08,B.cyan,.05,e);for(const i of[1,-1]){n.joint([i*.3,b+1.5,0],[i*.5,b+1.35,.35],[i*.38,b+1.25,.75],.06,t,e);for(const s of[-1,0,1])n.add(Ct(.025,.22,4),B.boneDark,[i*.38+s*.05,b+1.25,.88],[Je/2,0,0],null,e)}n.add(Ut(.3,.05,5,12),n.team,[0,b+1.5,0],[-Je/2,0,0],null,e),n.g.userData.bob=e},plague_bearer(n){for(const e of[1,-1])n.limb([e*.22,b+.6,0],[e*.25,b+.02,.05],.1,B.leather);n.add($e(.6,10,8),B.plague,[0,b+1,0],null,[1,.85,.95]),n.add(Ne(.5,.66,.5,8,!0),n.m(B.cloth),[0,b+.65,0]),n.add(ve(.5,.55,.1),n.team,[0,b+.9,.52],[.1,0,0]),n.add($e(.23,8,6),B.leather,[0,b+1.65,.05]),n.add(Ct(.1,.45,6),B.leather,[0,b+1.58,.4],[Je/2+.3,0,0]),n.eyes(b+1.72,.24,.09,14221178,.055),n.add(Ne(.42,.42,.04,10),B.clothDark,[0,b+1.83,0]),n.add(Ne(.18,.22,.3,8),B.clothDark,[0,b+1.98,0]),n.joint([.5,b+1.25,0],[.7,b+1.05,.2],[.72,b+1.15,.45],.08,B.plague),n.limb([.72,b+1.15,.45],[.72,b+.6,.5],.015,B.iron),n.add($e(.16,8,6),n.m(B.brass,{m:.4}),[.72,b+.5,.5]),n.add($e(.22,8,6),n.m(12124010,{t:.35,e:8191786,ei:.6}),[.72,b+.6,.5]),n.joint([-.5,b+1.25,0],[-.65,b+.9,.15],[-.5,b+.85,.45],.08,B.plague)},bone_colossus(n){const e=B.bone,t=B.boneDark;for(const i of[1,-1])n.joint([i*.32,b+1,0],[i*.42,b+.55,.15],[i*.45,b+.05,0],.12,e);n.add(ve(.8,.25,.45),t,[0,b+1.05,0]),n.limb([0,b+1.05,-.05],[0,b+2.2,-.05],.09,t),n.add(Ne(.55,.32,.95,7,!0),n.m(e),[0,b+1.7,0]),n.add($e(.2,8,6),n.m(B.green,{e:B.green,ei:1.2}),[0,b+1.7,0]),n.add(ve(1.4,.18,.4),e,[0,b+2.2,0]);for(const i of[1,-1])n.add($e(.26,8,6),e,[i*.75,b+2.3,0]),n.add(Ct(.07,.35,5),t,[i*.75,b+2.6,-.05],[0,0,-i*.4]),n.joint([i*.75,b+2.15,.05],[i*.95,b+1.5,.25],[i*.88,b+.85,.5],.12,e),n.add($e(.22,7,5),t,[i*.88,b+.75,.52]);n.add($e(.22,8,6),e,[0,b+2.48,.2]),n.eyes(b+2.5,.39,.08,B.green,.05),n.add(Ct(.06,.3,4),t,[.15,b+2.72,.15],[0,0,-.5]),n.add(Ct(.06,.3,4),t,[-.15,b+2.72,.15],[0,0,.5]),n.add(ve(.9,.5,.06),n.team,[0,b+.85,.26])},grave_totem(n){n.add(ve(1.1,.35,1.1),B.stone,[0,b+.17,0],[0,.3,0]),n.add(ve(.75,.25,.75),8880501,[0,b+.45,0],[0,.7,0]),n.limb([0,b+.5,0],[0,b+2.9,0],.08,B.wood);for(let e=0;e<3;e++)n.add($e(.22,8,6),B.bone,[Math.sin(e*2)*.05,b+1.05+e*.45,.06]),n.eyes(b+1.08+e*.45,.25,.07,B.green,.04);n.add(ve(1.4,.1,.1),B.wood,[0,b+2.55,0],[0,0,.08]);for(const e of[1,-1])n.limb([e*.6,b+2.55,0],[e*.6,b+2.1,0],.012,B.iron),n.add($e(.12,7,5),B.bone,[e*.6,b+2,0]);n.add(Ut(.3,.04,5,16),n.m(B.green,{e:B.green,ei:1.4}),[0,b+3.05,0]),n.add(ve(.5,.7,.04),n.team,[0,b+2.15,.07])},plague_cauldron(n){for(let e=0;e<3;e++){const t=e*2.09;n.limb([Math.cos(t)*.5,b+.55,Math.sin(t)*.5],[Math.cos(t)*.72,b,Math.sin(t)*.72],.05,B.iron)}n.add(ve(.8,.12,.14),B.wood,[0,b+.08,0],[0,.5,0]),n.add(ve(.8,.12,.14),B.wood,[0,b+.08,0],[0,-.6,0]),n.add($e(.2,6,4),n.m(B.amber,{e:B.amber,ei:1.2}),[0,b+.18,0]),n.add(rr(.75),n.m(B.iron,{m:.4,r:.5}),[0,b+1.05,0],[0,0,0],[1,.85,1]),n.add(Ut(.72,.07,6,20),B.iron,[0,b+1.05,0],[-Je/2,0,0]),n.add(Ne(.68,.68,.03,20),n.m(10288970,{e:7134240,ei:1}),[0,b+1,0]);for(let e=0;e<5;e++)n.add($e(.07+e%2*.05,6,4),n.m(12910474,{e:8191786,ei:.8}),[Math.cos(e*1.7)*.35,b+1.06,Math.sin(e*1.7)*.35]);n.limb([.3,b+.95,.1],[.55,b+1.85,-.2],.035,B.wood),n.add(ve(.5,.3,.05),n.team,[0,b+.72,.72],[-.3,0,0])},artificer(n){for(const t of[1,-1])n.limb([t*.15,b+.9,0],[t*.18,b+.08,.02],.08,B.navy),n.add(ve(.18,.14,.3),B.leather,[t*.18,b+.07,.06]);n.add(Ne(.3,.48,1.1,8),B.leather,[0,b+1.1,0]),n.add(Ut(.26,.08,6,12),n.team,[0,b+1.62,0],[-Je/2,0,0]),n.add($e(.21,8,6),B.skin,[0,b+1.85,.03]),n.add(ve(.36,.08,.06),B.iron,[0,b+1.93,.18]);for(const t of[1,-1])n.add(Ne(.07,.07,.07,8),n.m(10479871,{e:4897023,ei:.6}),[t*.09,b+1.93,.22],[Je/2,0,0]);n.add(Ne(.32,.32,.03,10),B.clothDark,[0,b+2.03,0]),n.add(Ne(.19,.2,.38,10),B.clothDark,[0,b+2.22,0]),n.add(Ne(.2,.2,.06,10),n.m(B.brass,{m:.6,r:.35}),[0,b+2.1,0]);const e=n.m(B.brass,{m:.6,r:.35});n.add(Ne(.26,.26,.8,10),e,[0,b+1.3,-.45]),n.add(Ne(.07,.09,.7,6),B.iron,[.15,b+1.95,-.5]),n.add(Ne(.09,.07,.08,6),B.iron,[.15,b+2.32,-.5]),n.limb([-.25,b+1,-.4],[-.45,b+1.2,-.1],.04,n.m(B.copper,{m:.5})),n.joint([.35,b+1.5,0],[.5,b+1.2,.2],[.55,b+1.35,.45],.07,B.leather),n.limb([.55,b+.6,.5],[.55,b+2.1,.5],.04,B.steel),n.add(ve(.32,.2,.1),n.m(B.steel,{m:.6}),[.55,b+2.15,.5]),n.joint([-.35,b+1.5,0],[-.45,b+1.15,.1],[-.4,b+1,.3],.07,B.leather)},rifleman(n){for(const e of[1,-1])n.limb([e*.13,b+.85,0],[e*.17,b+.05,e*.08],.075,B.navy);n.add(Ne(.24,.3,.75,8),B.navy,[0,b+1.2,0]),n.add(ve(.12,.8,.52),n.team,[0,b+1.25,0],[.7,0,.55]),n.add(ve(.36,.4,.2),B.leather,[0,b+1.25,-.3]),n.add($e(.18,8,6),B.skin,[0,b+1.72,.02]),n.add(rr(.26),n.m(B.brass,{m:.6,r:.35}),[0,b+1.74,0],[Je,0,0],[1,.55,1]),n.add(Ne(.33,.33,.03,10),n.m(B.brass,{m:.6,r:.35}),[0,b+1.76,0]),n.add(Ct(.03,.12,5),n.m(B.brass,{m:.6}),[0,b+1.96,0]),n.limb([.18,b+1.38,-.25],[.18,b+1.5,1.05],.035,B.iron),n.add(ve(.07,.14,.45),B.wood,[.18,b+1.35,-.1]),n.joint([.28,b+1.5,0],[.32,b+1.25,.12],[.2,b+1.38,.1],.06,B.navy),n.joint([-.28,b+1.5,0],[-.12,b+1.3,.35],[.15,b+1.43,.6],.06,B.navy)},automaton(n){const e=n.m(B.steel,{m:.5,r:.45}),t=n.m(B.brass,{m:.6,r:.35});for(const i of[1,-1])n.add(ve(.22,.75,.25),e,[i*.2,b+.45,0]),n.add(ve(.28,.12,.4),B.iron,[i*.2,b+.06,.06]),n.add(ve(.2,.55,.22),e,[i*.62,b+1.15,.08]),n.add($e(.14,6,4),t,[i*.58,b+1.5,0]),n.add(ve(.24,.2,.24),B.iron,[i*.62,b+.78,.12]);n.add(Ne(.5,.4,.85,8),t,[0,b+1.2,0]),n.add(Ut(.46,.05,5,16),n.m(B.copper,{m:.5}),[0,b+1.05,0],[-Je/2,0,0]),n.add(ve(.42,.3,.06),n.team,[0,b+1.3,.43]),n.add(ve(.38,.32,.34),e,[0,b+1.8,.02]),n.add(Ne(.08,.08,.06,10),n.m(B.amber,{e:B.amber,ei:1.6}),[0,b+1.83,.2],[Je/2,0,0]),n.add(Ne(.08,.1,.55,6),B.iron,[0,b+1.85,-.35])},mortar(n){const e=n.m(B.brass,{m:.6,r:.35});n.add(Ne(.75,.85,.16,8),B.iron,[0,b+.08,0]);for(const i of[1,-1])n.add(ve(.12,.6,.4),B.wood,[i*.4,b+.42,0]),n.add(Ut(.3,.05,5,12),B.wood,[i*.55,b+.32,-.15],[0,Je/2,0]);const t=n.group([0,b+.7,0]);t.rotation.x=.75,n.add(Ne(.27,.32,1.25,12),e,[0,.35,0],null,null,t),n.add(Ut(.28,.06,6,14),e,[0,.97,0],[Je/2,0,0],null,t),n.add(Ne(.2,.2,.05,10),1710618,[0,.98,0],null,null,t),n.add(Ut(.32,.04,5,14),n.team,[0,.1,0],[Je/2,0,0],null,t);for(let i=0;i<3;i++)n.add($e(.12,6,5),B.iron,[-.55+i*.12,b+.12,-.55+i%2*.1]);n.limb([.6,b+.1,-.6],[.6,b+1.7,-.6],.025,B.wood),n.add(ve(.03,.3,.45),n.team,[.6,b+1.55,-.38])},steam_knight(n){const e=n.m(B.steel,{m:.5,r:.45}),t=n.m(B.brass,{m:.6,r:.35});for(const i of[1,-1])n.joint([i*.25,b+1,0],[i*.32,b+.55,.12],[i*.3,b+.12,0],.13,e),n.add(ve(.3,.18,.45),B.iron,[i*.3,b+.09,.07]);n.add(ve(.8,.75,.6),e,[0,b+1.45,0],null,[1,1,1]),n.add(ve(.84,.12,.64),t,[0,b+1.1,0]),n.add(ve(.4,.35,.05),n.team,[0,b+1.5,.31]);for(const i of[1,-1])n.add(rr(.3),n.team,[i*.52,b+1.72,0],[Je,0,0],[1,.8,1]),n.add(Ne(.11,.13,.85,8),B.iron,[i*.22,b+2.05,-.38]),n.add($e(.12,6,4),n.m(14540253,{t:.7}),[i*.22,b+2.55,-.38]);n.add(ve(.36,.38,.38),e,[0,b+2.05,.05]),n.add(ve(.28,.05,.05),n.m(B.amber,{e:B.amber,ei:1.5}),[0,b+2.08,.24]),n.add(Ct(.08,.2,4),t,[0,b+2.32,.05]),n.joint([.55,b+1.6,0],[.7,b+1.25,.2],[.65,b+1.3,.45],.1,e),n.limb([.65,b+.6,.5],[.65,b+2.3,.5],.045,B.wood),n.add(ve(.5,.3,.3),B.iron,[.65,b+2.3,.5]),n.joint([-.55,b+1.6,0],[-.68,b+1.2,.15],[-.6,b+.95,.35],.1,e)},gyrocopter(n){n.stand(.9);const e=n.group([0,.95,0]),t=n.m(B.brass,{m:.6,r:.35});n.add($e(.42,10,8),t,[0,b+.45,.05],null,[1,.85,1.5],e),n.add($e(.16,8,6),B.skin,[0,b+.85,.2],null,null,e),n.add(ve(.3,.06,.08),B.iron,[0,b+.88,.33],null,null,e),n.limb([0,b+.45,-.4],[0,b+.65,-1.1],.06,B.iron,e),n.add(ve(.04,.35,.25),n.team,[0,b+.75,-1.1],null,null,e);for(const s of[1,-1])n.limb([s*.3,b+0,.45],[s*.3,b+0,-.45],.03,B.iron,e);n.limb([0,b+.75,0],[0,b+1.1,0],.04,B.iron,e);const i=n.group([0,b+1.12,0],e);n.add(ve(2.1,.03,.14),B.wood,[0,0,0],null,null,i),n.add(ve(.14,.03,2.1),B.wood,[0,0,0],null,null,i),n.add(ve(.35,.18,.18),n.team,[0,b+.45,.5],null,null,e),n.spin.push({obj:i,speed:14}),n.g.userData.bob=e},tesla_coil(n){n.add(Ne(.7,.85,.35,8),B.iron,[0,b+.17,0]),n.add(Ne(.18,.28,2,8),n.m(B.steel,{m:.5}),[0,b+1.3,0]);const e=n.m(B.copper,{m:.6,r:.35});for(let t=0;t<6;t++)n.add(Ut(.3-t*.02,.06,5,14),e,[0,b+.6+t*.25,0],[-Je/2,0,0]);n.add(Ut(.42,.11,8,18),n.m(B.steel,{m:.7,r:.25}),[0,b+2.35,0],[-Je/2,0,0]),n.add($e(.24,10,8),n.m(12186367,{e:B.cyan,ei:1.8}),[0,b+2.55,0]),n.add(ve(.5,.18,.05),n.team,[0,b+.25,.78]);for(const t of[1,-1])n.add(ve(.05,.18,.5),n.team,[t*.78,b+.25,0])},turret(n){n.add(Ne(.72,.85,.5,6),B.iron,[0,b+.25,0]),n.add(Ne(.5,.6,.18,12),n.m(B.brass,{m:.6,r:.35}),[0,b+.6,0]);const e=n.group([0,b+.95,0]);n.add(ve(.75,.5,.7),n.m(B.steel,{m:.5}),[0,0,0],null,null,e),n.add(ve(.77,.15,.4),n.team,[0,.12,-.1],null,null,e);for(const t of[1,-1])n.limb([t*.15,0,.3],[t*.15,.04,1.15],.07,B.iron,e),n.add(Ne(.1,.1,.12,8),B.iron,[t*.15,.04,1.12],[Je/2,0,0],null,e);n.add(ve(.2,.2,.2),n.m(B.amber,{e:B.amber,ei:1.2}),[0,.3,.15],null,null,e)},shield_pylon(n){for(let t=0;t<3;t++){const i=t*2.09+.5;n.limb([Math.cos(i)*.75,b,Math.sin(i)*.75],[0,b+1.2,0],.06,n.m(B.brass,{m:.6}))}n.limb([0,b,0],[0,b+2,0],.08,B.steel),n.add(Ei("oct",()=>new br(.32)),n.m(11466734,{e:2808004,ei:1.3,t:.9}),[0,b+2.45,0],null,[1,1.5,1]);const e=n.group([0,b+2.45,0]);n.add(Ut(.6,.04,5,20),n.team,[0,0,0],[-Je/2+.3,0,0],null,e),n.add(Ut(.75,.03,5,20),n.m(B.brass,{m:.6}),[0,0,0],[-Je/2-.3,0,0],null,e),n.spin.push({obj:e,speed:1.5}),n.add(rr(.95),n.m(10482687,{t:.12,e:2808004,ei:.4}),[0,b,0],[Je,0,0]).castShadow=!1},drone(n){n.stand(.7);const e=n.group([0,.75,0]),t=n.m(B.brass,{m:.6,r:.35});n.add($e(.38,10,8),t,[0,b+.4,0],null,null,e),n.add(Ut(.38,.05,5,16),n.team,[0,b+.4,0],[-Je/2,0,0],null,e),n.add(Ne(.12,.12,.08,10),n.m(B.red,{e:B.red,ei:1.5}),[0,b+.45,.36],[Je/2,0,0],null,e);for(const i of[1,-1]){n.limb([i*.3,b+.5,0],[i*.75,b+.6,0],.03,B.iron,e);const s=n.group([i*.75,b+.65,0],e);n.add(ve(.7,.02,.08),B.iron,[0,0,0],null,null,s),n.spin.push({obj:s,speed:22*i})}n.g.userData.bob=e}};function t_(n){n.limb([-.75,b,-.6],[-.75,b+3.6,-.6],.035,B.wood),n.add(ve(.03,.7,.9),n.m(n.team,{e:n.team,ei:.25}),[-.75,b+3.15,-.15]),n.add($e(.08,6,4),n.m(B.brass,{m:.6}),[-.75,b+3.65,-.6])}function hc(n,e,t=.6,i={}){const s=new Qg(e);e_(s),(fa[n]||fa.pawn)(s),i.commander&&t_(s);const r=s.g;r.scale.setScalar(t);const a=new yi().setFromObject(r);return r.userData={...r.userData,key:fa[n]?n:"pawn",spin:s.spin,height:a.max.y},r}function uc(n){n.traverse(e=>{var t;e.isMesh&&((t=e.material)!=null&&t.dispose)&&e.material.dispose()})}const Ue={minX:-24,maxX:24,minZ:-16,maxZ:16},Ua=16777215;function n_(n){const e=new Rd({canvas:n,antialias:!0});return e.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),e.outputColorSpace=mt,e.toneMapping=Zc,e.toneMappingExposure=1,e.shadowMap.enabled=!0,e.shadowMap.type=jc,e.setClearColor(Ua,1),e}function i_(){const n=Ue.maxX-Ue.minX,e=Ue.maxZ-Ue.minZ,t=40,i=1,s=document.createElement("canvas");s.width=(n+i*2)*t,s.height=(e+i*2)*t;const r=s.getContext("2d"),a=g=>(g-Ue.minX+i)*t,o=g=>(g-Ue.minZ+i)*t;let l=7;const c=()=>(l=l*16807%2147483647)/2147483647,d=(g,p,f,x,v,E,C,A)=>{r.strokeStyle=E,r.lineCap="round";for(let R=0;R<3;R++){r.globalAlpha=C*(R===0?1:.4),r.lineWidth=v*(R===0?1:.6),r.setLineDash(A?A.map(y=>y*t):[]);const z=()=>(c()-.5)*v*.6;r.beginPath(),r.moveTo(a(g)+z(),o(p)+z()),r.lineTo(a(f)+z(),o(x)+z()),r.stroke()}r.globalAlpha=1},h="#7f8794";for(let g=Ue.minX+4;g<Ue.maxX;g+=4)d(g,Ue.minZ,g,Ue.maxZ,1.6,h,.12);for(let g=Ue.minZ+4;g<Ue.maxZ;g+=4)d(Ue.minX,g,Ue.maxX,g,1.6,h,.12);d(0,Ue.minZ,0,Ue.maxZ,3,h,.45,[.6,.5]);const u=["#d8432a","#139d8f"];for(const[g,p]of[[0,-16],[1,16]])d(p,Ue.minZ,p,Ue.maxZ,3,u[g],.42,[1.2,.6]),r.fillStyle=u[g],r.globalAlpha=.035,r.fillRect(Math.min(a(p),a(g?Ue.maxX:Ue.minX)),o(Ue.minZ),Math.abs(a(p)-a(g?Ue.maxX:Ue.minX)),e*t),r.globalAlpha=1;const m=[[Ue.minX,Ue.minZ],[Ue.maxX,Ue.minZ],[Ue.maxX,Ue.maxZ],[Ue.minX,Ue.maxZ]];for(let g=0;g<4;g++)d(...m[g],...m[(g+1)%4],5,"#5f6672",.6);for(let g=Ue.minX+1;g<Ue.maxX;g++){const p=g%4===0?.7:.35;d(g,Ue.minZ,g,Ue.minZ+p,1.5,"#5f6672",.4),d(g,Ue.maxZ,g,Ue.maxZ-p,1.5,"#5f6672",.4)}const _=new uo(s);return _.colorSpace=mt,_.anisotropy=8,{tex:_,w:n+i*2,h:e+i*2}}function s_(n){n.background=new Ee(Ua),n.fog=new co(Ua,55,130);const e=new Ye(new gn(220,64),new _i({color:16316403,roughness:1,metalness:0}));e.rotation.x=-Math.PI/2,e.receiveShadow=!0,e.name="ground",n.add(e);const{tex:t,w:i,h:s}=i_(),r=new Ye(new Si(i,s),new _i({map:t,transparent:!0,roughness:1,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1}));r.rotation.x=-Math.PI/2,r.position.y=.005,r.receiveShadow=!0,r.renderOrder=1,n.add(r);const a=new Xg(16777215,14275528,3.6);n.add(a);const o=new Yg(16775920,4.2);o.position.set(-22,40,18),o.castShadow=!0,o.shadow.mapSize.set(4096,4096);const l=o.shadow.camera;return l.left=-34,l.right=34,l.top=26,l.bottom=-26,l.near=5,l.far=110,o.shadow.bias=-4e-4,o.shadow.normalBias=.03,n.add(o),n.add(o.target),{ground:e,keyLight:o,hemi:a}}function r_(n,e,t=64){return new Jn(n-e/2,n+e/2,t)}function a_(n){const e=new gt;e.position.set(n.x,0,n.z);const t=Math.min(1.5,Math.max(.8,n.radius*.45)),i=new _i({color:12367530,roughness:.95,flatShading:!0}),s=new Ye(new Qn(t,t*.2,6,14),i);s.rotation.x=-Math.PI/2,s.position.y=t*.12,s.scale.z=.7,s.castShadow=s.receiveShadow=!0,e.add(s);for(let C=0;C<7;C++){const A=C/7*Math.PI*2+.3,R=new Ye(new Tr(t*.22,0),i);R.position.set(Math.cos(A)*t*1.18,t*.1,Math.sin(A)*t*1.18),R.rotation.set(C,C*2,0),R.scale.y=.6,R.castShadow=R.receiveShadow=!0,e.add(R)}const r=new Ye(new gn(t*.95,24),new _i({color:9275260,roughness:1}));r.rotation.x=-Math.PI/2,r.position.y=.02,e.add(r);const a=new $t({color:11184810,transparent:!0,opacity:.9,toneMapped:!1}),o=new Ye(new gn(t*.85,24),a);o.rotation.x=-Math.PI/2,o.position.y=t*.14,e.add(o);const l=new _i({color:16777215,emissive:11184810,emissiveIntensity:1,flatShading:!0,roughness:.3}),c=new Ye(new br(t*.3),l);c.scale.y=1.7,c.position.y=t*.9,c.castShadow=!0,e.add(c);const d=new $t({color:11184810,transparent:!0,opacity:.25,depthWrite:!1,toneMapped:!1}),h=new Ye(new gn(t*2.2,32),d);h.rotation.x=-Math.PI/2,h.position.y=.012,e.add(h);const u=new $t({color:10066329,transparent:!0,opacity:.55,depthWrite:!1}),m=24,_=new gt;for(let C=0;C<m;C++){const A=new Ye(new Jn(n.radius-.07,n.radius+.07,6,1,C/m*Math.PI*2,Math.PI*2/m*.6),u);_.add(A)}_.rotation.x=-Math.PI/2,_.position.y=.015,e.add(_);const g=new $t({color:10066329,transparent:!0,opacity:.05,depthWrite:!1}),p=new Ye(new gn(n.radius,48),g);p.rotation.x=-Math.PI/2,p.position.y=.01,e.add(p);const f=new $t({color:10066329,transparent:!0,opacity:0,depthWrite:!1}),x=new Ye(r_(1,.12),f);x.rotation.x=-Math.PI/2,x.position.y=.03,e.add(x);let v;const E={group:e,get owner(){return v},setOwner(C){v=C;const A=new Ee(gr(C)),R=C==null?new Ee(14211284):A.clone().lerp(new Ee(16777215),.25);a.color.copy(R),d.color.copy(C==null?new Ee(12434872):A),d.opacity=C==null?.12:.2,l.emissive.copy(C==null?new Ee(7829367):A),l.color.copy(R),u.color.copy(C==null?new Ee(9079432):A),g.color.copy(u.color),g.opacity=C==null?.03:.07,f.color.copy(u.color)},pulse(C){x.scale.setScalar(t+(n.radius*1.3-t)*C),f.opacity=C>=1?0:.8*(1-C),c.scale.setScalar(1+.4*Math.sin(C*Math.PI)),c.scale.y=1.7*c.scale.x},update(C){c.position.y=t*(.9+.12*Math.sin(C*1.6+n.x)),c.rotation.y=C*.7,_.rotation.z=C*.05}};return E.setOwner(n.owner??null),E}const fc=[9136711,8215868,9794898,7230006],Yn=5000272,Id=12104358,Dd=10788498;function o_(n){let e=n>>>0||1;return()=>(e=e*1664525+1013904223>>>0)/4294967296}class l_{constructor(e){this.g=new gt,this.r=o_(e),this.cache=new Map}m(e,t={}){const i=e+"|"+(t.m??0);return this.cache.has(i)||this.cache.set(i,new _i({color:e,roughness:t.r??.9,metalness:t.m??0,flatShading:!0})),this.cache.get(i)}wood(){return this.m(fc[Math.floor(this.r()*fc.length)])}add(e,t,i,s,r=this.g){const a=new Ye(e,typeof t=="number"?this.m(t):t);return a.position.set(...i),s&&a.rotation.set(...s),a.castShadow=a.receiveShadow=!0,r.add(a),a}beam(e,t,i,s,r,a=this.g){const o=new I(...e),l=new I(...t),c=this.add(new vt(i,s,o.distanceTo(l)),r,[0,0,0],null,a);return c.position.copy(o).add(l).multiplyScalar(.5),c.quaternion.setFromUnitVectors(new I(0,0,1),l.clone().sub(o).normalize()),c}group(e=[0,0,0],t=[0,0,0],i=this.g){const s=new gt;return s.position.set(...e),s.rotation.set(...t),i.add(s),s}crate(e,t,i,s){const r=this.group(t,[0,i,0],s);this.add(new vt(e*.94,e*.94,e*.94),this.wood(),[0,e/2,0],null,r);const a=this.m(6046512),o=e*.09,l=e/2;for(const c of[-1,1])for(const d of[-1,1])this.add(new vt(o,e,o),a,[c*(l-o/2),l,d*(l-o/2)],null,r);for(const c of[o/2,e-o/2]){for(const d of[-1,1])this.add(new vt(e,o,o),a,[0,c,d*(l-o/2)],null,r);for(const d of[-1,1])this.add(new vt(o,o,e),a,[d*(l-o/2),c,0],null,r)}return this.add(new vt(e*1,o*.7,o*.7),this.m(Yn,{m:.4}),[0,l,l+.01],[0,0,.78],r),r}barrel(e,t,i,s,r){const a=[];for(let l=0;l<=8;l++){const c=l/8;a.push(new _e(e*(.82+.18*Math.sin(c*Math.PI)),c*t))}const o=this.group(i,s,r);this.add(new fo(a,12),this.wood(),[0,0,0],null,o),this.add(new gn(e*.82,12),this.m(6046512),[0,t-.005,0],[-Math.PI/2,0,0],o);for(const l of[.15,.5,.85]){const c=e*(.82+.18*Math.sin(l*Math.PI))+.012;this.add(new Qn(c,e*.05,4,16),this.m(Yn,{m:.4}),[0,l*t,0],[Math.PI/2,0,0],o)}return o}wheel(e,t,i,s,r=8,a=0){const o=this.group(t,i,s),l=this.m(7230006);this.add(new Qn(e,e*.09,5,20,Math.PI*2-a),l,[0,0,0],null,o),this.add(new Qn(e*1.02,e*.04,4,20,Math.PI*2-a),this.m(Yn,{m:.4}),[0,0,0],null,o),this.add(new tn(e*.16,e*.16,e*.3,8),this.m(Yn,{m:.4}),[0,0,0],[Math.PI/2,0,0],o);for(let c=0;c<r;c++){const d=c/r*Math.PI*2;a&&d>Math.PI*2-a-.2||this.beam([0,0,0],[Math.cos(d)*e,Math.sin(d)*e,0],e*.08,e*.08,l,o)}return o}rock(e,t){const i=this.add(new Tr(e,0),this.r()>.5?Id:Dd,t,[this.r()*3,this.r()*3,this.r()*3]);return i.scale.set(1,.6+this.r()*.3,1),i}}const pc={crate(n){n.crate(.9,[-.3,0,-.2],.25),n.crate(.75,[.48,0,.3],-.4),n.crate(.65,[-.3,.9,-.15],.6),n.add(new vt(.9,.05,.2),n.wood(),[.35,.03,-.55],[0,.9,0])},barrels(n){n.barrel(.32,.95,[-.35,0,-.25],[0,0,0]),n.barrel(.3,.9,[.3,0,-.35],[0,1,0]),n.barrel(.32,.95,[-.05,0,.3],[0,.4,0]),n.barrel(.28,.85,[.35,.28,.45],[Math.PI/2,0,1.2])},ballista(n){const e=n.m(8215868),t=n.m(6046512),i=n.m(Yn,{m:.4});n.beam([-.7,.1,-.4],[.7,.1,-.4],.14,.14,e),n.beam([-.7,.1,.4],[.6,.1,.4],.14,.14,e),n.beam([-.6,.1,-.5],[-.6,.1,.5],.14,.14,t),n.beam([.55,.1,-.5],[.55,.1,.5],.14,.14,t),n.beam([0,.1,-.4],[.05,.75,0],.1,.1,t),n.beam([0,.1,.4],[.05,.75,0],.1,.1,t),n.beam([-.85,.25,.05],[.7,.9,-.05],.16,.12,e),n.add(new vt(.22,.28,.4),i,[.55,.85,-.05],[0,0,.4]),n.beam([.6,.9,-.05],[.4,1,-.85],.08,.1,t),n.beam([.62,.88,.05],[.58,.85,.35],.08,.1,t),n.beam([.2,.05,.55],[.75,.05,.85],.08,.1,t),n.beam([.4,1,-.85],[-.3,.55,-.05],.015,.015,n.m(14274488)),n.wheel(.32,[-.7,.32,-.62],[0,0,.1],n.g,6),n.wheel(.32,[-.25,.05,.72],[Math.PI/2,0,.3],n.g,6,1.2),n.beam([-.4,.04,-.85],[.35,.04,-.72],.04,.04,e),n.add(new Zi(.06,.16,4),i,[.42,.04,-.71],[0,0,-Math.PI/2])},wheel(n){const e=n.m(8215868),t=n.m(6046512),i=n.group([0,0,0],[0,0,.32]);for(let s=0;s<4;s++)n.add(new vt(1.25,.06,.24),s%2?e:n.wood(),[.05,.25,-.38+s*.25],null,i);n.beam([-.55,.18,-.5],[.65,.18,-.5],.08,.1,t,i),n.beam([-.55,.18,.5],[.65,.18,.5],.08,.1,t,i);for(const s of[-.55,.65])n.beam([s,.25,-.5],[s,.6,-.5],.07,.07,t,i);n.wheel(.48,[.42,.48,-.62],[0,0,.2],n.g,8),n.wheel(.42,[-.25,.07,.6],[Math.PI/2,0,.5],n.g,8),n.beam([.4,.06,.05],[.9,.06,.4],.1,.1,t)},pillar(n){const e=n.m(Id),t=n.m(Dd);n.add(new vt(1,.2,1),t,[-.15,.1,-.1],[0,.3,0]),n.add(new tn(.36,.4,.9,10),e,[-.15,.65,-.1]),n.add(new tn(.33,.36,.8,10),t,[-.15,1.5,-.1],[.05,0,.06]),n.add(new tn(.18,.33,.35,7),e,[-.12,2.05,-.1],[.2,0,-.15]),n.add(new tn(.33,.36,.8,10),e,[.5,.33,.45],[Math.PI/2,0,.9]);for(let i=0;i<6;i++)n.rock(.08+n.r()*.12,[-.7+n.r()*1.4,.05,-.7+n.r()*1.4])},palisade(n){const e=n.m(Yn,{m:.4});for(let t=0;t<7;t++){const i=-.8+t*.27,s=1.1+n.r()*.6,r=(n.r()-.5)*.25;if(t===4){n.beam([i,.1,.2],[i+.7,.12,.6],.16,.16,n.wood());continue}n.add(new tn(.1,.12,s,6),n.wood(),[i,s/2,0],[r,0,r*.5]),n.add(new Zi(.1,.25,6),n.wood(),[i,s+.12,0],[r,0,r*.5])}n.beam([-.85,.65,.12],[.85,.7,.12],.08,.1,n.m(6046512)),n.beam([-.85,.3,.12],[.85,.28,.12],.04,.04,e)},siegeTower(n){const e=n.m(8215868),t=n.m(6046512),i=n.m(Yn,{m:.4}),s=n.group([0,0,0],[0,0,.06]);for(const r of[-.45,.45])for(const a of[-.45,.45])n.beam([r,.25,a],[r*.8,2.6,a*.8],.12,.12,t,s);for(const r of[.3,1.1,1.9]){const a=1-r*.08;for(const o of[-.45,.45])n.beam([-.5*a,r,o*a],[.5*a,r,o*a],.09,.09,e,s);for(const o of[-.45,.45])n.beam([o*a,r,-.5*a],[o*a,r,.5*a],.09,.09,e,s)}for(let r=0;r<5;r++)n.add(new vt(.16,1.5,.04),n.wood(),[-.3+r*.15,1.05+r%2*.1,.42],[0,0,(r-2)*.04],s);n.beam([-.4,1.9,-.4],[.4,2.6,.38],.07,.07,t,s),n.add(new vt(.9,.06,.6),e,[.05,2.62,-.05],[.25,0,.1],s),n.add(new vt(.85,.06,.08),i,[0,1.12,.47],null,s);for(const r of[-.5,.5])for(const a of[-.55,.55])r>0&&a>0||n.wheel(.26,[r,.26,a],[0,0,0],n.g,6);n.wheel(.26,[.75,.04,.7],[Math.PI/2,0,.4],n.g,6,1.4);for(let r=0;r<3;r++)n.add(new vt(.7,.05,.14),n.wood(),[-.55+r*.3,.03,.8-r*.1],[0,.7*r,0])},barricade(n){const e=n.m(6046512),t=n.m(Yn,{m:.4});n.add(new tn(.13,.13,1.8,8),n.wood(),[0,.55,0],[0,0,Math.PI/2]);for(let i=0;i<5;i++){const s=-.75+i*.375;for(const r of[1,-1]){const a=r*.75+(i%2?.1:-.1);n.beam([s,.55-Math.cos(a)*.65,-Math.sin(a)*.65],[s,.55+Math.cos(a)*.6,Math.sin(a)*.6],.08,.08,i===2&&r>0?e:n.wood()),n.add(new Zi(.06,.2,4),t,[s,.55+Math.cos(a)*.68,Math.sin(a)*.68],[a,0,0])}}for(const i of[-.85,.85])n.add(new Qn(.14,.03,4,10),t,[i,.55,0],[0,Math.PI/2,0])},rocks(n){n.rock(.55,[-.2,.2,-.1]),n.rock(.4,[.45,.15,.3]),n.rock(.3,[.3,.1,-.5]),n.rock(.25,[-.55,.08,.5])}},c_={tower:"siegeTower",siege_tower:"siegeTower",chevaldefrise:"barricade",crates:"crate",barrel:"barrels",cart:"wheel",siege:"ballista",column:"pillar",stakes:"palisade",rock:"rocks"};function d_(n,e=1.5,t=1,i=null){const s=pc[n]?n:c_[n]||"rocks",r=new l_(t*7919+s.length);pc[s](r);const a=new yi().setFromObject(r.g);let o=0;for(const c of[a.min.x,a.max.x])for(const d of[a.min.z,a.max.z])o=Math.max(o,Math.hypot(c,d));const l=e*Math.min(1,.95/o);return r.g.scale.setScalar(l),r.g.rotation.y=i??t*2.399%(Math.PI*2),r.g.userData.prop=s,r.g}const vn={out:n=>1-(1-n)**3,inOut:n=>n<.5?4*n*n*n:1-(-2*n+2)**3/2,lin:n=>n,back:n=>1+2.2*(n-1)**3+1.2*(n-1)**2},mc=1.5,gc=(n,e)=>n._tween(e,()=>{});function h_(n,e="#222",t=64,i="#fff"){const s=document.createElement("canvas"),r=s.getContext("2d"),a=`800 ${t}px system-ui, -apple-system, Segoe UI, sans-serif`;r.font=a,s.width=Math.ceil(r.measureText(n).width+t*.6),s.height=Math.ceil(t*1.4),r.font=a,r.textAlign="center",r.textBaseline="middle",r.lineWidth=t*.18,r.strokeStyle=i,r.lineJoin="round",r.strokeText(n,s.width/2,s.height/2),r.fillStyle=e,r.fillText(n,s.width/2,s.height/2);const o=new uo(s);o.colorSpace=mt;const l=new Ld(new ho({map:o,depthTest:!1,transparent:!0,toneMapped:!1}));return l.scale.set(s.width/s.height,1,1),l.renderOrder=20,l}function _c(n,e=16742960){if(n==null)return new Ee(e);const t={ashen:8176186,plague:8176186,brass:15769648,fire:16738848,frost:7000319,shadow:6966428,holy:16767072};if(typeof n=="string"&&t[n])return new Ee(t[n]);try{return new Ee(n)}catch{return new Ee(e)}}const Ud=n=>n>Math.PI*2?n*Math.PI/180:n,u_=n=>typeof n=="number"?n:n?Math.atan2(n.z,n.x):0;function xc(n,e,t){let i;if(n==="circle")i=new gn(e.radius,48);else if(n==="cone"){const a=Ud(e.angle);i=new gn(e.length,32,-a/2,a)}else i=new Si(e.length,e.width),i.translate(e.length/2,0,0);const s=new Ye(i,t);s.rotation.x=-Math.PI/2;const r=new gt;return r.add(s),r.rotation.y=-(e.dir??0),r.position.set(e.x,.04,e.z),r}function vc(n,e,t,i=.12){let s;if(n==="circle")s=new Jn(e.radius-i/2,e.radius+i/2,64);else if(n==="cone"){const o=Ud(e.angle),l=[new _e(0,0)];for(let c=0;c<=24;c++){const d=-o/2+o*c/24;l.push(new _e(Math.cos(d)*e.length,Math.sin(d)*e.length))}return l.push(new _e(0,0)),Mc(l,e,t)}else{const o=e.length,l=e.width/2;return Mc([[0,-l],[o,-l],[o,l],[0,l],[0,-l]].map(([c,d])=>new _e(c,d)),e,t)}const r=new Ye(s,t);r.rotation.x=-Math.PI/2;const a=new gt;return a.add(r),a.position.set(e.x,.05,e.z),a}function Mc(n,e,t,i=.1){const s=new gt;for(let r=0;r<n.length-1;r++){const a=n[r],o=n[r+1],l=a.distanceTo(o);if(l<1e-4)continue;const c=new Ye(new Si(l+i,i),t);c.rotation.x=-Math.PI/2;const d=new gt;d.add(c),d.position.set((a.x+o.x)/2,0,-(a.y+o.y)/2),d.rotation.y=Math.atan2(o.y-a.y,o.x-a.x),s.add(d)}return s.rotation.y=-(e.dir??0),s.position.set(e.x,.05,e.z),s}function li(n){n.traverse(e=>{var t,i,s,r,a,o;e.geometry&&!((t=e.geometry.userData)!=null&&t.shared)&&((s=(i=e.geometry).dispose)==null||s.call(i)),e.material&&((r=e.material.map)==null||r.dispose(),(o=(a=e.material).dispose)==null||o.call(a))})}class f_{constructor(e,t={}){this.canvas=e,this.getDef=t.getDef||(()=>null),this.getStatsFn=t.getStats||null,this.renderer=n_(e),this.scene=new Vg,this.camera=new on(38,1,.5,400),this.stage=s_(this.scene),this.root=new gt,this.scene.add(this.root),this.hl=new gt,this.scene.add(this.hl),this.fx=new gt,this.scene.add(this.fx),this.ents=new Map,this.wells=new Map,this.props=new Map,this.state=null,this.highlights={},this._tweens=[],this.timeScale=1,this._playSeq=0,this._ffSeq=0,this._curSeq=0,this._queue=Promise.resolve(),this._raycaster=new Kg,this._ghost=null,this.dragMoved=!1,this._initCamera(),this._resize=()=>this.resize(),window.addEventListener("resize",this._resize),window.ResizeObserver&&(this._ro=new ResizeObserver(this._resize),this._ro.observe(e)),this.resize(),this._clock=new jg;const i=()=>{this._raf=requestAnimationFrame(i),this.render()};i()}_initCamera(){this.cam={target:new I,yaw:Math.PI,pitch:.9,dist:50},this.resetCamera();const e=this.canvas;let t=null;this._on=[];const i=(r,a,o,l)=>{r.addEventListener(a,o,l),this._on.push([r,a,o,l])};i(e,"contextmenu",r=>r.preventDefault()),i(e,"mousedown",r=>{r.button===2&&(t={x:r.clientX,y:r.clientY,d:0},this.dragMoved=!1)}),i(window,"mousemove",r=>{if(!t)return;const a=r.clientX-t.x,o=r.clientY-t.y;t.x=r.clientX,t.y=r.clientY,t.d+=Math.abs(a)+Math.abs(o),t.d>5&&(this.dragMoved=!0),this.cam.yaw+=a*.006,this.cam.pitch=ls.clamp(this.cam.pitch+o*.005,.3,1.45)}),i(window,"mouseup",r=>{r.button===2&&(t=null)}),i(e,"wheel",r=>{r.preventDefault(),this.cam.dist=ls.clamp(this.cam.dist*Math.exp(r.deltaY*.0012),12,90)},{passive:!1}),this._keys=new Set;const s=r=>{var a;return/INPUT|TEXTAREA|SELECT/.test(((a=r.target)==null?void 0:a.tagName)||"")};i(window,"keydown",r=>{!s(r)&&!r.ctrlKey&&!r.metaKey&&this._keys.add(r.key.toLowerCase())}),i(window,"keyup",r=>this._keys.delete(r.key.toLowerCase())),i(window,"blur",()=>this._keys.clear())}resetCamera(e=this.side||0){this.side=e;const t=this.camera.aspect||1.6;Object.assign(this.cam,{yaw:e?0:Math.PI,pitch:.9,dist:64*Math.max(1,1.6/t)}),this.cam.target.set(e?5:-5,0,0)}_updateCamera(e){const t=this._keys,i=this.cam;let s=0,r=0;if(t.has("w")&&(s+=1),t.has("s")&&(s-=1),t.has("d")&&(r+=1),t.has("a")&&(r-=1),s||r){const o=-Math.cos(i.yaw),l=-Math.sin(i.yaw),c=i.dist*.9*e;i.target.x=ls.clamp(i.target.x+(o*s-l*r)*c,Ue.minX-2,Ue.maxX+2),i.target.z=ls.clamp(i.target.z+(l*s+o*r)*c,Ue.minZ-2,Ue.maxZ+2)}const a=Math.cos(i.pitch);this.camera.position.set(i.target.x+Math.cos(i.yaw)*a*i.dist,i.target.y+Math.sin(i.pitch)*i.dist,i.target.z+Math.sin(i.yaw)*a*i.dist),this.camera.lookAt(i.target)}resize(){const e=this.canvas.clientWidth||window.innerWidth,t=this.canvas.clientHeight||window.innerHeight;if(this._size===`${e}x${t}`)return;const i=!this._size;this._size=`${e}x${t}`,this.renderer.setSize(e,t,!1),this.camera.aspect=e/t,this.camera.updateProjectionMatrix(),i&&this.resetCamera()}_tween(e,t,i=vn.out){return new Promise(s=>{if(e<=0||this._curSeq<=this._ffSeq){t(1),s();return}this._tweens.push({t0:performance.now(),ms:e*this.timeScale,fn:t,ez:i,res:s})})}fastForward(){this._ffSeq=this._playSeq;const e=this._tweens;this._tweens=[];for(const t of e)t.fn(1),t.res()}get busy(){return this._curSeq<this._playSeq||this._tweens.length>0}render(){var s;const e=Math.min(.05,this._clock.getDelta()),t=this._clock.elapsedTime,i=performance.now();if(this._tweens.length){const r=this._tweens;this._tweens=[];for(const a of r){const o=Math.min(1,(i-a.t0)/a.ms);a.fn(a.ez(o)),o>=1?a.res():this._tweens.push(a)}}for(const r of this.ents.values()){const a=r.model.userData;for(const o of a.spin)o.obj.rotation.y+=o.speed*e;a.bob&&(a.bob.position.y=((s=a.bob.userData).y0??(s.y0=a.bob.position.y))+Math.sin(t*2+r.phase)*.12)}for(const r of this.wells.values())r.update(t);for(const r of this.hl.children)if(r.userData.pulse){const a=1+Math.sin(t*5)*.06;r.scale.set(a,1,a)}this._ghost&&(this._ghost.position.y=.05+Math.sin(t*4)*.04),this._updateCamera(e),this.renderer.render(this.scene,this.camera)}_def(e){try{return this.getDef(e)||null}catch{return null}}_stats(e){var s;if(this.getStatsFn&&this.state)try{const r=this.getStatsFn(this.state,e.id);if(r)return r}catch{}const t=((s=this._def(e.defId))==null?void 0:s.stats)||{},i=r=>(e.mods||[]).filter(a=>a.stat===r).reduce((a,o)=>a+o.amount,0);return{atk:(t.atk??0)+i("atk"),maxHp:e.maxHp??(t.hp??e.hp)+i("maxHp"),range:(t.range??1)+i("range")}}_entityFromEvent(e){var t,i;return e.entity||((i=(t=this.state)==null?void 0:t.entities)==null?void 0:i[e.id??e.entityId])||(e.defId?e:null)}_facing(e){return e===1?-Math.PI/2:Math.PI/2}_createEntity(e){var m,_;const t=this._def(e.defId),i=e.radius??((m=t==null?void 0:t.stats)==null?void 0:m.radius)??.6,s=new gt;s.position.set(e.x,0,e.z);const r=hc((t==null?void 0:t.model)||e.model||"pawn",e.owner,i,{commander:e.kind==="commander"});r.rotation.y=this._facing(e.owner),s.add(r);const a=new Ye(new tn(i,i,Math.max(1.5,r.userData.height),12),new $t({visible:!1}));a.position.y=a.geometry.parameters.height/2,a.userData.entityId=e.id,s.add(a);const o=document.createElement("canvas");o.width=256,o.height=112;const l=new uo(o);l.colorSpace=mt;const c=new Ld(new ho({map:l,depthTest:!1,transparent:!0,toneMapped:!1}));c.renderOrder=10;const d=ls.clamp(i*2.6,1.9,3.2);c.scale.set(d,d*(112/256),1),c.position.y=r.userData.height+.55,s.add(c),r.traverse(g=>{g.isMesh&&(g.userData.baseColor=g.material.color.clone(),g.userData.baseEm=g.material.emissive.clone(),g.userData.baseEi=g.material.emissiveIntensity,g.userData.baseOp=g.material.opacity)}),this.root.add(s);const h=e.hp??((_=t==null?void 0:t.stats)==null?void 0:_.hp)??1,u={id:e.id,owner:e.owner,group:s,model:r,pick:a,label:c,canvas:o,tex:l,radius:i,phase:Math.random()*6,hp:h,maxHp:h,atk:0,dim:!1,kind:e.kind,labelKey:""};return this.ents.set(e.id,u),u}_removeEntity(e){const t=this.ents.get(e);t&&(this.root.remove(t.group),uc(t.model),t.pick.geometry.dispose(),t.tex.dispose(),t.label.material.dispose(),this.ents.delete(e))}_drawLabel(e){const t=`${e.hp}|${e.maxHp}|${e.atk}|${e.dim}`;if(t===e.labelKey)return;e.labelKey=t;const i=e.canvas.getContext("2d");i.clearRect(0,0,256,112);const r="#"+new Ee(gr(e.owner)).getHexString(),a=28,o=6,l=200,c=22,d=Math.max(0,Math.min(1,e.hp/Math.max(1,e.maxHp)));i.fillStyle="rgba(30,32,38,0.85)",gs(i,a-3,o-3,l+6,c+6,8),i.fill(),i.fillStyle="#e9e6df",gs(i,a,o,l,c,5),i.fill(),i.fillStyle=d>.34?r:"#e0a020",gs(i,a,o,Math.max(4,l*d),c,5),i.fill();const h=(g,p,f,x,v,E)=>{i.fillStyle=f,gs(i,g,40,p,60,30),i.fill(),i.strokeStyle="rgba(30,32,38,0.9)",i.lineWidth=4,gs(i,g,40,p,60,30),i.stroke(),E(g+30,70),i.fillStyle=x,i.font="800 46px system-ui, sans-serif",i.textAlign="center",i.textBaseline="middle",i.fillText(v,g+p/2+14,72)},u=(g,p)=>{i.strokeStyle="#f4efe4",i.lineWidth=5,i.lineCap="round",i.beginPath(),i.moveTo(g-10,p+12),i.lineTo(g+10,p-12),i.moveTo(g-9,p-1),i.lineTo(g+1,p+9),i.stroke()},m=(g,p)=>{i.fillStyle="#d23a2e",i.beginPath(),i.moveTo(g,p+12),i.bezierCurveTo(g-20,p-2,g-8,p-16,g,p-6),i.bezierCurveTo(g+8,p-16,g+20,p-2,g,p+12),i.fill()};e.atk>0||e.kind!=="emplacement"?(h(14,110,"#2a2c33","#ffffff",String(e.atk),u),h(132,110,"#ffffff","#1d1f24",String(e.hp),m)):h(73,110,"#ffffff","#1d1f24",String(e.hp),m),e.label.material.opacity=e.dim?.55:1,e.tex.needsUpdate=!0}_setDim(e,t){if(e.dim===t)return;e.dim=t;const i=new Ee(10132122);e.model.traverse(s=>{!s.isMesh||!s.userData.baseColor||(s.material.color.copy(s.userData.baseColor),t&&s.material.color.lerp(i,.55).multiplyScalar(.85))}),e.labelKey=""}_flash(e,t,i){const s=new Ee(t);e.model.traverse(r=>{!r.isMesh||!r.userData.baseEm||(r.material.emissive.copy(r.userData.baseEm).multiplyScalar(r.userData.baseEi).lerp(s,i),r.material.emissiveIntensity=1,i===0&&(r.material.emissive.copy(r.userData.baseEm),r.material.emissiveIntensity=r.userData.baseEi))})}_fade(e,t){e.model.traverse(i=>{i.isMesh&&(i.material.transparent=!0,i.material.opacity=(i.userData.baseOp??1)*t)}),e.label.material.opacity=t}_face(e,t,i){const s=t-e.group.position.x,r=i-e.group.position.z;s*s+r*r>1e-4&&(e.model.rotation.y=Math.atan2(s,r))}sync(e){this.state=e;const t=new Set;for(const s of Object.values(e.entities||{})){t.add(s.id);let r=this.ents.get(s.id)||this._createEntity(s);r.group.position.set(s.x,0,s.z),r.group.scale.setScalar(1),r.model.position.set(0,0,0);const a=this._stats(s);r.hp=s.hp,r.maxHp=Math.max(a.maxHp??s.hp,s.hp),r.atk=a.atk??0,r.range=a.range??1;const o=(s.statuses||[]).some(c=>c.type==="stun"),l=s.owner===e.active&&s.kind!=="emplacement"&&(s.summoningSick||s.moved&&s.attacked);this._setDim(r,!!(l||o)),this._drawLabel(r)}for(const s of[...this.ents.keys()])t.has(s)||this._removeEntity(s);for(const s of e.wells||[]){let r=this.wells.get(s.id);r||(r=a_(s),this.wells.set(s.id,r),this.root.add(r.group)),r.owner!==s.owner&&r.setOwner(s.owner??null)}const i=new Set;for(const s of e.obstacles||[]){if(i.add(s.id),this.props.has(s.id))continue;const r=new gt;r.position.set(s.x,0,s.z),r.add(d_(s.prop,s.radius,typeof s.id=="number"?s.id+1:String(s.id).length*13+Math.round(s.x*7),s.rot??null)),this.root.add(r),this.props.set(s.id,r)}for(const[s,r]of this.props)i.has(s)||(this.root.remove(r),li(r),this.props.delete(s));this.setHighlights(this.highlights)}play(e,t){const i=++this._playSeq;return this._queue=this._queue.then(async()=>{this._curSeq=i;for(const s of e||[])try{await this._playEvent(s)}catch(r){console.warn("BoardView event failed",s,r)}this._curSeq=i,t&&this.sync(t)}),this._queue}async _playEvent(e){var i,s,r;const t=e.targetId??e.id??e.entityId;switch(e.type){case"entitySpawned":{const a=this._entityFromEvent(e);if(!a||a.x==null)return;const o=this.ents.get(a.id)||this._createEntity(a);this._drawLabel(o),this._dust(a.x,a.z,o.radius,gr(a.owner)),await this._tween(260,l=>{o.model.position.y=3*(1-l),o.group.scale.setScalar(.6+.4*l)},vn.back);return}case"entityMoved":{const a=this.ents.get(e.id);if(!a||!e.to)return;const o=e.from||{x:a.group.position.x,z:a.group.position.z};this._face(a,e.to.x,e.to.z);const l=a.model.userData.bob?0:1;await this._tween(300,c=>{a.group.position.set(o.x+(e.to.x-o.x)*c,l*Math.sin(c*Math.PI)*.35,o.z+(e.to.z-o.z)*c)},vn.inOut),a.group.position.y=0;return}case"attackDeclared":{const a=this.ents.get(e.attackerId),o=this.ents.get(e.targetId);if(!a||!o)return;const l=a.group.position,c=o.group.position;this._face(a,c.x,c.z),a.kind!=="emplacement"&&a.kind!=="commander"&&this._face(o,l.x,l.z);const d=Math.hypot(c.x-l.x,c.z-l.z)-a.radius-o.radius;if((a.range??1)>mc||d>mc+.2){const u=_c(Da[a.owner]??8947848),m=new Ye(new Cs(.22,10,8),new $t({color:u.clone().lerp(new Ee(16777215),.3),toneMapped:!1})),_=new Ye(new tn(.02,.16,1.4,6),new $t({color:u,transparent:!0,opacity:.5,toneMapped:!1}));_.rotation.x=Math.PI/2,m.add(_),_.position.z=-.7,this.fx.add(m);const g=a.model.userData.height*.7,p=o.model.userData.height*.5,f=Math.min(4,Math.hypot(c.x-l.x,c.z-l.z)*.15),x=l.clone(),v=c.clone();await this._tween(240,E=>{const C=new I().lerpVectors(x,v,E);C.y=g+(p-g)*E+Math.sin(E*Math.PI)*f,m.lookAt(C),m.position.copy(C)},vn.lin),this.fx.remove(m),li(m)}else{const u=l.x,m=l.z,_=Math.max(.01,Math.hypot(c.x-u,c.z-m)),g=Math.min(.9,Math.max(0,d)+.3)/_;await this._tween(130,p=>a.group.position.set(u+(c.x-u)*g*p,0,m+(c.z-m)*g*p),vn.inOut),this._tween(170,p=>a.group.position.set(u+(c.x-u)*g*(1-p),0,m+(c.z-m)*g*(1-p)))}return}case"damageDealt":case"healed":{const a=this.ents.get(t);if(!a)return;const o=e.type==="healed",l=e.amount??0;a.hp=o?Math.min(a.maxHp,a.hp+l):a.hp-l,this._drawLabel(a),this._popText(a,`${o?"+":"-"}${l}`,o?"#1f9a45":"#d8261a",1);const c=o?4259712:16724e3;await this._tween(220,d=>{this._flash(a,c,(1-d)*.9),o||(a.model.position.x=Math.sin(d*30)*.08*(1-d))},vn.lin),this._flash(a,c,0),a.model.position.x=0;return}case"statusApplied":case"modApplied":{const a=this.ents.get(t);if(!a)return;let o;if(e.type==="statusApplied")o=String(e.status??e.statusType??e.kind??e.name??"status").toUpperCase();else{const l=e.amount??((i=e.mod)==null?void 0:i.amount)??0;o=`${l>=0?"+":""}${l} ${String(e.stat??((s=e.mod)==null?void 0:s.stat)??"").toUpperCase()}`,(e.stat??((r=e.mod)==null?void 0:r.stat))==="atk"&&(a.atk+=l,this._drawLabel(a))}this._popText(a,o,"#3a3f8f",.75),await gc(this,160);return}case"areaEffect":{const a=_c(e.tint,e.owner!=null?Da[e.owner]:16742960),o={x:e.x,z:e.z,radius:e.radius??2,angle:e.angle??60,length:e.length??6,width:e.width??1.5,dir:u_(e.dir)},l=e.shape||"circle",c=new $t({color:a,transparent:!0,opacity:.5,depthWrite:!1,toneMapped:!1}),d=new $t({color:a.clone().multiplyScalar(.75),transparent:!0,opacity:.9,depthWrite:!1,toneMapped:!1}),h=new gt;h.add(xc(l,o,c),vc(l,o,d,.18)),this.fx.add(h);const u=m=>{const _=.25+.75*Math.min(1,m*1.6);for(const g of h.children)l==="circle"?g.scale.set(_,1,_):g.scale.setScalar(_),g.position.y=.04;c.opacity=.5*(m<.6?1:1-(m-.6)/.4),d.opacity=.9*(m<.6?1:1-(m-.6)/.4)};this._tween(520,u,vn.lin).then(()=>{this.fx.remove(h),li(h)}),await gc(this,300);return}case"entityDied":{const a=this.ents.get(e.id);if(!a)return;await this._tween(300,o=>{a.group.scale.setScalar(1-.75*o),a.model.rotation.z=o*.6,a.group.position.y=-.2*o,this._fade(a,1-o)},vn.inOut),this._removeEntity(e.id);return}case"wellCaptured":{const a=this.wells.get(e.wellId);if(!a)return;a.setOwner(e.owner??null),await this._tween(320,o=>a.pulse(o),vn.out);return}default:return}}_popText(e,t,i,s){const r=h_(t,i,72),a=e.model.userData.height+.9;r.scale.multiplyScalar(s*.9);const o=r.scale.clone();r.position.set(e.group.position.x,a,e.group.position.z),this.fx.add(r),this._tween(750,l=>{r.position.y=a+l*1.4;const c=l<.15?.6+l/.15*.6:1.2-Math.min(.2,l-.15);r.scale.set(o.x*c,o.y*c,1),r.material.opacity=l<.6?1:1-(l-.6)/.4},vn.lin).then(()=>{this.fx.remove(r),li(r)})}_dust(e,t,i,s){const r=new $t({color:s,transparent:!0,opacity:.6,depthWrite:!1}),a=new Ye(new Jn(.85,1,40),r);a.rotation.x=-Math.PI/2,a.position.set(e,.04,t),this.fx.add(a),this._tween(420,o=>{a.scale.setScalar(i*(1+o*1.5)),r.opacity=.6*(1-o)}).then(()=>{this.fx.remove(a),li(a)})}pick(e){const t=this.canvas.getBoundingClientRect(),i=new _e((e.clientX-t.left)/t.width*2-1,-((e.clientY-t.top)/t.height)*2+1);this._raycaster.setFromCamera(i,this.camera);const s=this._raycaster.intersectObjects([...this.ents.values()].map(l=>l.pick),!1),r=new I,a=this._raycaster.ray.intersectPlane(new Wn(new I(0,1,0),0),r);let o=s.length?s[0].object.userData.entityId:null;if(a){let l=1/0;for(const c of this.ents.values()){const d=Math.hypot(c.group.position.x-r.x,c.group.position.z-r.z)-c.radius;d<.15&&d<l&&(l=d,o=c.id)}}return{point:a?{x:r.x,z:r.z}:null,entityId:o}}setHighlights(e={}){var r,a,o,l,c;this.highlights=e||{};for(const d of[...this.hl.children])this.hl.remove(d),d!==this._ghost&&li(d);const t=(d,h)=>new $t({color:d,transparent:!0,opacity:h,depthWrite:!1,toneMapped:!1}),i=(d,h,u,m,_,g=0,p=.06)=>{const f=new gt;if(g){const x=Math.max(12,Math.round(u*g));for(let v=0;v<x;v++)f.add(new Ye(new Jn(u-m/2,u+m/2,4,1,v/x*Math.PI*2,Math.PI*2/x*.55),_))}else f.add(new Ye(new Jn(u-m/2,u+m/2,72),_));return f.children.forEach(x=>x.rotation.x=-Math.PI/2),f.position.set(d,p,h),this.hl.add(f),f},s=(d,h,u,m,_=.035)=>{const g=new Ye(new gn(u,64),m);return g.rotation.x=-Math.PI/2,g.position.set(d,_,h),this.hl.add(g),g};if(e.moveRing){const{x:d,z:h,radius:u}=e.moveRing;s(d,h,u,t(3108822,.1)),i(d,h,u,.14,t(3108822,.85))}if(e.rangeRing){const{x:d,z:h,radius:u}=e.rangeRing;i(d,h,u,.12,t(2830136,.7),2.2,.065)}if(e.selectedId!=null&&this.ents.has(e.selectedId)){const d=this.ents.get(e.selectedId),h=d.group.position;i(h.x,h.z,d.radius+.3,.16,t(1777188,.95)).userData.pulse=!0,i(h.x,h.z,d.radius+.55,.06,t(1777188,.5),6)}for(const d of e.targets||[]){const h=this.ents.get(d);if(!h)continue;const u=h.group.position,m=i(u.x,u.z,h.radius+.35,.2,t(15770624,.95));m.userData.pulse=!0;for(let _=0;_<4;_++){const g=new Ye(new Si(.16,.55),t(15770624,.95)),p=_*Math.PI/2+Math.PI/4,f=h.radius+.7;g.rotation.set(-Math.PI/2,0,-p+Math.PI/2),g.position.set(Math.cos(p)*f,0,Math.sin(p)*f),m.add(g)}}if((r=e.area)!=null&&r.spec){const{spec:d,origin:h,point:u}=e.area,m=h||u,_=u||h;if(m&&_){const g=d.shape||"circle",p=g==="circle"?{x:_.x,z:_.z,radius:d.radius}:{x:m.x,z:m.z,angle:d.angle,length:d.length,width:d.width,dir:Math.atan2(_.z-m.z,_.x-m.x)},f=xc(g,p,t(16738842,.22));f.position.y=.045,this.hl.add(f);const x=vc(g,p,t(14700554,.9),.14);x.position.y=.055,this.hl.add(x),g==="circle"&&s(_.x,_.z,.15,t(14700554,.9),.06)}}if(e.ghost&&e.ghost.x!=null){const d=e.ghost,h=this._def(d.defId),u=((a=h==null?void 0:h.stats)==null?void 0:a.radius)??.6,m=`${d.defId}|${((o=this.state)==null?void 0:o.active)??0}`;(!this._ghost||this._ghost.userData.key!==m)&&(this._ghost&&uc(this._ghost),this._ghost=hc((h==null?void 0:h.model)||"pawn",((l=this.state)==null?void 0:l.active)??0,u,{commander:(h==null?void 0:h.kind)==="commander"}),this._ghost.userData.key=m,this._ghost.traverse(g=>{g.isMesh&&(g.material.transparent=!0,g.material.opacity=.5,g.material.depthWrite=!1,g.castShadow=!1)}),this._ghost.rotation.y=this._facing(((c=this.state)==null?void 0:c.active)??0));const _=d.valid===!1?14168112:3123279;this._ghost.traverse(g=>{g.isMesh&&(g.material.emissive.setHex(_),g.material.emissiveIntensity=.35)}),this._ghost.position.set(d.x,.05,d.z),this.hl.add(this._ghost),s(d.x,d.z,u+.15,t(_,.18)),i(d.x,d.z,u+.15,.12,t(_,.9))}}dispose(){var e;cancelAnimationFrame(this._raf);for(const[t,i,s,r]of this._on)t.removeEventListener(i,s,r);window.removeEventListener("resize",this._resize),(e=this._ro)==null||e.disconnect(),li(this.scene),this.renderer.dispose()}}function gs(n,e,t,i,s,r){n.beginPath(),n.moveTo(e+r,t),n.arcTo(e+i,t,e+i,t+s,r),n.arcTo(e+i,t+s,e,t+s,r),n.arcTo(e,t+s,e,t,r),n.arcTo(e,t,e+i,t,r),n.closePath()}const p_=[["main1","Main"],["combat","Combat"],["main2","Main"],["end","End"]],m_={ashen:"Ashen Covenant",brass:"Brass Foundry"},pa={w0:"centre",w1:"north",w2:"south"},yc={unit:"Unit",spell:"Spell",emplacement:"Emplacement",commander:"Commander"},Sc={stun:"stunned",burn:"burning",shield:"shielded"},ct=n=>String(n??"").replace(/[&<>"]/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[e]),En=n=>Number.isInteger(n)?String(n):(+n).toFixed(1);function Ec(n,e,t){const i=document.createElement(n);return e&&(i.className=e),t!=null&&(i.innerHTML=t),i}function g_(n){return n?n.shape==="circle"?`circle r${En(n.radius)}`:n.shape==="cone"?`cone ${En(n.angle)}° × ${En(n.length)}`:n.shape==="line"?`line ${En(n.length)} × ${En(n.width)}`:n.shape:""}function Ms(n){if(!n)return"";const e=n.type==="unit"?`${n.filter&&n.filter!=="any"?n.filter+" ":""}unit`:"point",t=n.range!=null?` ≤ ${En(n.range)}`:"";return`${e}${t}${n.area?" · "+g_(n.area):""}`}class __{constructor(e,{engine:t,getCard:i,isHumanTurn:s}){this.root=e,this.E=t,this.getCard=i,this.isHumanTurn=s||(a=>{var o;return((o=a.controllers)==null?void 0:o[a.active])!=="ai"}),this.cb={},this.state=null,this.sel={cardUid:null,entityId:null},this.inspectId=null,this.interactive=!1,this.lastLog=null,this.stackEls=new Map,e.classList.add("cf-hud"),e.innerHTML="";const r=(a,o)=>e.appendChild(Ec("div",a,o));this.elTurn=r("cf-turn"),this.elP=[r("cf-player cf-p0"),r("cf-player cf-p1")],this.elInspect=r("cf-panel cf-inspect cf-hidden"),this.elFeed=r("cf-panel cf-feed",'<div class="cf-title">Stack &amp; log</div><div class="cf-feed-list"></div>'),this.elFeedList=this.elFeed.querySelector(".cf-feed-list"),this.elMana=r("cf-panel cf-mana"),this.elHand=r("cf-hand"),this.elPrompt=r("cf-prompt cf-hidden"),this.elToast=r("cf-toast cf-hidden"),this.elCtl=r("cf-panel cf-turnctl",`<div class="cf-phases"></div>
       <div class="cf-btnrow"><button class="cf-next" title="Next phase (Space)">Next <kbd>Space</kbd></button>
       <button class="cf-end" title="End turn (E)">End turn <kbd>E</kbd></button></div>`),this.elPhases=this.elCtl.querySelector(".cf-phases"),this.elPhases.innerHTML=[["draw","Draw"],...p_].map(([a,o])=>`<span data-ph="${a}">${o}</span>`).join("<i>›</i>"),this.btnNext=this.elCtl.querySelector(".cf-next"),this.btnEnd=this.elCtl.querySelector(".cf-end"),this.elHint=r("cf-hint","Click select · Right-click / Esc cancel · 1-7 cards<br>Right-drag orbit · Wheel zoom · WASD pan"),this.elBanner=r("cf-banner cf-hidden"),this.elOver=r("cf-over cf-hidden"),e.addEventListener("mousedown",a=>{a.target.closest("button")&&a.preventDefault()}),this.btnNext.onclick=()=>{var a,o;return(o=(a=this.cb).onNext)==null?void 0:o.call(a)},this.btnEnd.onclick=()=>{var a,o;return(o=(a=this.cb).onEndTurn)==null?void 0:o.call(a)},this.elHand.addEventListener("click",a=>{var l,c;const o=a.target.closest(".cf-card");o&&((c=(l=this.cb).onCard)==null||c.call(l,o.dataset.uid,+o.dataset.i))}),this.elInspect.addEventListener("click",a=>{var l,c;const o=a.target.closest("button[data-ab]");o&&!o.disabled&&((c=(l=this.cb).onAbility)==null||c.call(l,o.dataset.unit,+o.dataset.ab))})}on(e){Object.assign(this.cb,e)}def(e){try{return this.getCard(e)||null}catch{return null}}cardName(e){var t;return((t=this.def(e))==null?void 0:t.name)||e}ent(e){var t;return this.state&&e!=null&&(this.state.entities[e]||((t=this.state.dead)==null?void 0:t[e]))||null}entName(e){const t=this.ent(e);return t?this.cardName(t.defId):"something"}deckName(e){var s,r,a,o;const t=this.state.players[e].deckId;let i;try{i=(o=(a=(r=(s=this.E).getRegistry)==null?void 0:r.call(s).DECKS)==null?void 0:a[t])==null?void 0:o.name}catch{}return i||m_[t]||t[0].toUpperCase()+t.slice(1)}ctrl(e){var t;return((t=this.state.controllers)==null?void 0:t[e])||"human"}hotseat(){return this.ctrl(0)==="human"&&this.ctrl(1)==="human"}who(e){return this.hotseat()?`Player ${e+1}`:this.ctrl(e)==="ai"?"AI":"You"}viewer(e=this.state){if(this.isHumanTurn(e))return e.active;const t=(e.controllers||[]).indexOf("human");return t>=0?t:0}tag(e,t){return`<b class="cf-o${e}">${ct(t)}</b>`}etag(e){const t=this.ent(e);return t?this.tag(t.owner,this.entName(e)):"something"}update(e){const t=e!==this.state;this.state=e,t&&(this.lastLog=null,this.elFeedList.innerHTML="",this.stackEls.clear()),this.consumeLog(t),this.renderTurn(),this.renderPlayers(),this.renderMana(),this.renderPhases(),this.renderHand(),this.renderInspect(),this.renderOver()}setInteractive(e){e!==this.interactive&&(this.interactive=e,this.renderHand(),this.renderInspect(),this.renderPhases())}setSelection(e){const t={cardUid:e.cardUid??null,entityId:e.entityId??null};t.cardUid===this.sel.cardUid&&t.entityId===this.sel.entityId||(this.sel=t,this.renderHand(),this.renderInspect())}setTuck(e){!!e!=!!this.tucked&&(this.tucked=!!e,this.elHand.classList.toggle("cf-tuck",this.tucked))}setInspect(e){e!==this.inspectId&&(this.inspectId=e,this.renderInspect())}setNextHint(e){this.btnNext.classList.toggle("cf-pulse",!!e)}setPrompt(e){this.elPrompt.innerHTML=e||"",this.elPrompt.classList.toggle("cf-hidden",!e)}flash(e){this.elToast.textContent=e,this.elToast.classList.remove("cf-hidden"),clearTimeout(this._toastT),this._toastT=setTimeout(()=>this.elToast.classList.add("cf-hidden"),1400)}banner(e,t){const i=this.elBanner;i.innerHTML=`<span class="cf-o${t}">${ct(e)}</span>`,i.classList.remove("cf-hidden","cf-show"),i.offsetWidth,i.classList.add("cf-show"),clearTimeout(this._bannerT),this._bannerT=setTimeout(()=>i.classList.add("cf-hidden"),1300)}renderTurn(){const e=this.state,t=e.active;this.elTurn.innerHTML=e.winner!=null?"Game over":`Turn ${e.turn} · ${this.tag(t,this.deckName(t))} <span class="cf-dim">(${this.who(t)})</span>`}renderPlayers(){var t;const e=this.state;for(const i of[0,1]){const s=e.players[i],r=e.entities[s.commanderId],a=r?this.E.getStats(e,r.id).maxHp:((t=this.ent(s.commanderId))==null?void 0:t.maxHp)||1,o=r?r.hp:0,l=e.wells.filter(d=>d.owner===i).length,c=this.elP[i];c.classList.toggle("cf-active",e.active===i&&e.winner==null),c.innerHTML=`
        <div class="cf-pname"><i class="cf-dot cf-bg${i}"></i>${ct(this.deckName(i))} <span class="cf-dim">${this.who(i)}</span></div>
        <div class="cf-hpline"><span>${ct(this.entName(s.commanderId))}</span><span><b>${Math.max(0,o)}</b> / ${a} hp</span></div>
        <div class="cf-hpbar"><div class="cf-bg${i}" style="width:${Math.max(0,Math.min(100,o/a*100))}%"></div></div>
        <div class="cf-counts"><span title="Cards in hand">Hand <b>${s.hand.length}</b></span>
          <span title="Cards left in library">Library <b>${s.library.length}</b></span>
          <span title="Wells held right now">Wells <b>${l}</b></span>
          <span title="Mana available">Mana <b>${s.mana}</b></span></div>`}}renderMana(){const e=this.state,t=this.E.RULES,i=this.viewer(),s=e.players[i],r=Math.max(0,Math.round((s.income-t.baseIncome)/t.perWell)),a=e.wells.filter(u=>u.owner===i).length,o=t.baseIncome+t.perWell*a,l=e.active===i,c=Math.max(s.income,s.mana);let d="";for(let u=0;u<c;u++)d+=`<i class="${u<s.mana?"cf-on":""}"></i>`;const h=e.wells.map(u=>`<i class="cf-well ${u.owner==null?"":"cf-bg"+u.owner}" title="${pa[u.id]||u.id} well: ${u.owner==null?"neutral":this.deckName(u.owner)}"></i>`).join("");this.elMana.innerHTML=`
      <div class="cf-manarow"><span class="cf-big">${l?s.mana:0}</span><span class="cf-dim">/ ${s.income} mana</span><span class="cf-pips">${l?d:""}</span></div>
      <div class="cf-income">Income ${s.income} = ${t.baseIncome} + ${t.perWell} × ${r} well${r===1?"":"s"}</div>
      <div class="cf-income">${h} holding ${a} now → <b>${o}</b> next turn if held</div>`}renderPhases(){const e=this.state;for(const i of this.elPhases.querySelectorAll("span")){const s=i.dataset.ph;i.classList.toggle("cf-cur",s===e.phase)}const t=this.interactive&&e.winner==null;this.btnNext.disabled=!t,this.btnEnd.disabled=!t,this.btnNext.firstChild.textContent=e.phase==="main2"?"End turn ":e.phase==="main1"?"To combat ":e.phase==="combat"?"To main ":"Next "}cardStats(e){if(e.kind==="spell"){const s=(e.targets||[]).map(Ms).join(", ");return s?`<span>Target: ${ct(s)}</span>`:"<span>No target</span>"}const t=e.stats||{},i=[];return(t.atk||e.kind==="unit")&&i.push(["ATK",t.atk??0]),i.push(["HP",t.hp??1]),e.kind==="unit"&&i.push(["MV",t.move??0]),t.atk&&i.push(["RNG",t.range??1]),i.map(([s,r])=>`<span><small>${s}</small>${En(r)}</span>`).join("")}cardHtml(e,t,i,s,r){const a=this.def(e.defId)||{name:e.defId,kind:"spell",cost:"?"},o=(i-1)/2,l=t-o,c=i>6?84:96,d=`--x:${l*c}px;--y:${Math.abs(l)*Math.abs(l)*3.5}px;--r:${l*3.2}deg;z-index:${t+1}`,h=(a.keywords||[]).map(m=>`<em>${ct(m)}</em>`).join(" "),u=yc[a.kind]||a.kind;return`<div class="cf-card cf-k-${a.kind}${s?"":" cf-off"}${r?" cf-sel":""}" data-uid="${e.uid}" data-i="${t}" style="${d}">
      <div class="cf-cost">${a.cost??"?"}</div>
      <div class="cf-cname">${ct(a.name||e.defId)}</div>
      <div class="cf-ckind">${ct(u)}${a.theme?" · "+ct(a.theme):""}</div>
      <div class="cf-cstats">${this.cardStats(a)}</div>
      <div class="cf-ctext">${h?h+"<br>":""}${ct(a.text||"")}</div>
      ${t<7?`<div class="cf-ckey">${t+1}</div>`:""}
    </div>`}renderHand(){const e=this.state;if(!e)return;const t=this.viewer(),i=e.players[t].hand,s=this.interactive&&e.active===t&&e.winner==null;this.elHand.innerHTML=i.map((r,a)=>this.cardHtml(r,a,i.length,s&&this.E.canCast(e,r.uid),r.uid===this.sel.cardUid)).join(""),this.elHand.classList.toggle("cf-waiting",!s),this.elHand.classList.toggle("cf-tuck",!!this.tucked)}renderInspect(){const e=this.state,t=this.inspectId??this.sel.entityId,i=e&&t!=null?e.entities[t]:null;if(this.elInspect.classList.toggle("cf-hidden",!i),!i)return;const s=this.def(i.defId)||{},r=this.E.getStats(e,i.id),a=s.stats||{},o=(u,m,_,g)=>`<span title="${m}"><small>${u}</small>${En(_)}${g!=null&&_!==g?`<sup class="${_>g?"cf-up":"cf-down"}">${_>g?"+":""}${En(_-g)}</sup>`:""}</span>`,l=[`<span title="Hit points"><small>HP</small>${En(i.hp)}<span class="cf-dim">/${r.maxHp}</span></span>`,o("ATK","Attack",r.atk,a.atk??0),o("ARM","Armor",r.armor,a.armor??0),i.kind!=="emplacement"?o("MV","Move",r.move,a.move??0):"",o("RNG","Range (edge to edge)",r.range,a.range??this.E.RULES.defaultRange)].join(""),c=[];for(const u of r.keywords)c.push(`<em>${ct(u)}</em>`);for(const u of i.statuses)c.push(`<em class="cf-st">${Sc[u.type]||u.type}${u.amount?" "+u.amount:""} · ${u.turns}t</em>`);for(const u of i.mods)c.push(`<em class="cf-mod">${u.keyword?(u.remove?"-":"+")+u.keyword:`${u.set!=null?"="+u.set:(u.amount>0?"+":"")+u.amount} ${u.stat}`}${u.duration==="turn"?" (turn)":""}</em>`);i.owner===e.active&&i.kind!=="emplacement"&&(i.summoningSick&&c.push('<em class="cf-flag">summoning sick</em>'),i.moved&&c.push('<em class="cf-flag">moved</em>'),i.attacked&&c.push('<em class="cf-flag">attacked</em>'));const d=this.interactive&&i.owner===e.active&&e.winner==null,h=(s.abilities||[]).map((u,m)=>{var f,x;const _=d&&this.E.canUseAbility(e,i.id,m),g=(x=(f=i.abilityUsed)==null?void 0:f.includes)==null?void 0:x.call(f,m),p=(u.targets||[]).map(Ms).join(", ");return`<button data-unit="${i.id}" data-ab="${m}" ${_?"":"disabled"}>
        <span class="cf-acost">${u.cost??0}</span><b>${ct(u.name||"Ability "+(m+1))}</b>${g?' <span class="cf-dim">(used)</span>':""}
        <span class="cf-abtext">${ct(u.text||"")}${p?` <span class="cf-dim">[${ct(p)}]</span>`:""}</span></button>`}).join("");this.elInspect.innerHTML=`
      <div class="cf-iname"><i class="cf-dot cf-bg${i.owner}"></i>${ct(s.name||i.defId)}</div>
      <div class="cf-dim">${yc[i.kind]||i.kind} · ${ct(this.deckName(i.owner))}</div>
      <div class="cf-istats">${l}</div>
      ${c.length?`<div class="cf-tags">${c.join(" ")}</div>`:""}
      ${s.text&&s.kind!=="commander"?`<div class="cf-itext">${ct(s.text)}</div>`:""}
      ${h?`<div class="cf-abs">${h}</div>`:""}`}renderOver(){const e=this.state,t=e.winner!=null;if(this.elOver.classList.toggle("cf-hidden",!t),!t)return;const i=e.winner,s=this.hotseat()?`${this.who(i)} wins`:this.ctrl(i)==="human"?"Victory":"Defeat";this.elOver.innerHTML=`<div class="cf-overbox"><div class="cf-overtitle cf-o${i}">${s}</div>
      <div>${ct(this.deckName(i))} destroyed the enemy commander on turn ${e.turn}.</div>
      <button class="cf-rematch">Rematch</button></div>`,this.elOver.querySelector(".cf-rematch").onclick=()=>{var r,a;return(a=(r=this.cb).onRematch)==null?void 0:a.call(r)}}consumeLog(e){const t=this.state.log||[];let i=0;if(this.lastLog){const a=t.lastIndexOf(this.lastLog);i=a>=0?a+1:0}else if(e){const a=t.map(o=>o.type).lastIndexOf("turnStarted");i=Math.max(0,a)}const s=t.slice(i);t.length&&(this.lastLog=t[t.length-1]);let r=null;for(const a of s)a.type==="turnStarted"&&(r=a.player),this.feedEvent(a);for(;this.elFeedList.childElementCount>90;)this.elFeedList.firstChild.remove();this.elFeedList.scrollTop=this.elFeedList.scrollHeight,r!=null&&this.state.winner==null&&this.banner(this.hotseat()?`${this.who(r)} — ${this.deckName(r)}`:this.ctrl(r)==="ai"?`${this.deckName(r)} turn`:"Your turn",r)}line(e,t=""){const i=Ec("div","cf-line "+t,e);return this.elFeedList.appendChild(i),i}feedEvent(e){var i,s,r;const t=this.state;switch(e.type){case"turnStarted":this.line(`Turn ${e.turn} — ${this.tag(e.player,this.deckName(e.player))}`,"cf-head"),this._income=!0;break;case"manaChanged":if(this._income){this._income=!1;const a=this.E.RULES,o=Math.round((e.income-a.baseIncome)/a.perWell);this.line(`+${e.income} mana (${a.baseIncome} + ${a.perWell} × ${o} well${o===1?"":"s"})`,"cf-minor")}break;case"cardDrawn":e.burned&&this.line(`${this.tag(e.player,this.deckName(e.player))} burns a card (hand full)`,"cf-minor");break;case"cardPlayed":this.line(`${this.tag(e.player,this.deckName(e.player))} plays <b>${ct(this.cardName(e.defId))}</b>`);break;case"stackPushed":{const a=e.item;let o;a.kind==="cast"?o=`${ct(this.cardName(a.defId))}`:a.kind==="ability"?o=`${this.etag(a.sourceId)}: ${ct(((r=(s=(i=this.def(a.defId))==null?void 0:i.abilities)==null?void 0:s[a.index])==null?void 0:r.name)||"ability")}`:o=`${this.etag(a.sourceId)} triggers`;const l=this.line(`<span class="cf-stk">▸</span> ${o}`,"cf-stack");this.stackEls.set(a.sid,l);break}case"stackResolved":{const a=this.stackEls.get(e.sid);a&&(a.classList.add("cf-done"),a.querySelector(".cf-stk").textContent="✓",this.stackEls.delete(e.sid));break}case"entitySpawned":t.turn>0&&e.kind!=="commander"&&this.line(`${this.etag(e.id)} enters`,"cf-minor");break;case"entityMoved":e.forced&&this.line(`${this.etag(e.id)} is ${e.teleport?"teleported":"shoved"}`,"cf-minor");break;case"attackDeclared":this.line(`${this.etag(e.attackerId)} attacks ${this.etag(e.targetId)}`);break;case"damageDealt":this.line(`${this.etag(e.targetId)} takes ${e.amount}${e.absorbed?` (${e.absorbed} shielded)`:""}`,"cf-dmg");break;case"healed":this.line(`${this.etag(e.targetId??e.id)} heals ${e.amount}`,"cf-heal");break;case"statusApplied":this.line(`${this.etag(e.targetId??e.id)} is ${Sc[e.status]||e.status}${e.turns?` (${e.turns}t)`:""}`);break;case"modApplied":this.line(`${this.etag(e.targetId??e.id)} ${e.keyword?"gains "+ct(e.keyword):`${e.amount>0?"+":""}${e.amount} ${ct(e.stat)}`}${e.duration==="turn"?" this turn":""}`,"cf-minor");break;case"entityDied":this.line(`${this.etag(e.id)} dies`,"cf-death");break;case"wellCaptured":this.line(e.owner==null?`The ${pa[e.wellId]||e.wellId} well goes neutral`:`${this.tag(e.owner,this.deckName(e.owner))} holds the ${pa[e.wellId]||e.wellId} well`,"cf-minor");break;case"stackCapped":this.line(`Stack stopped after ${e.cap} resolutions`,"cf-death");break;case"gameOver":this.line(`${this.tag(e.winner,this.deckName(e.winner))} wins!`,"cf-head");break}}}class x_{constructor({canvas:e,view:t,engine:i,hud:s,dispatch:r,isHumanTurn:a}){this.canvas=e||t.canvas,this.view=t,this.E=i,this.hud=s,this.dispatch=r,this.isHumanTurn=a||(o=>{var l;return((l=o.controllers)==null?void 0:l[o.active])!=="ai"}),this.state=null,this.pending=!1,this.tgt=null,this.selId=null,this.hover={point:null,entityId:null},this._listen(),s.on({onCard:o=>this.pickCard(o),onAbility:(o,l)=>this.pickAbility(o,l),onNext:()=>this.act({type:"nextPhase"}),onEndTurn:()=>this.act({type:"endTurn"})})}get locked(){const e=this.state;return!e||this.pending||this.view.busy||e.winner!=null||!this.isHumanTurn(e)}setState(e){this.state=e;const t=e;this.selId&&!t.entities[this.selId]&&(this.selId=null),this.tgt&&((this.tgt.cardUid?!t.players[t.active].hand.some(s=>s.uid===this.tgt.cardUid):!t.entities[this.tgt.unitId])||!this.isHumanTurn(t)||t.winner!=null)&&(this.tgt=null),this.refresh()}own(e){var i;const t=(i=this.state)==null?void 0:i.entities[e];return!!t&&t.owner===this.state.active&&this.isHumanTurn(this.state)}abilitiesUsable(e){const t=this.state.entities[e],i=(this.E.getDef(t.defId).abilities||[]).length;for(let s=0;s<i;s++)if(this.E.canUseAbility(this.state,e,s))return!0;return!1}hasWork(e){if(!this.own(e))return!1;const t=this.state;return this.abilitiesUsable(e)?!0:t.phase!=="combat"?!1:this.E.getMoveInfo(t,e).canMove||this.E.getAttackTargets(t,e).length>0}onlyNextLeft(){const e=this.state;if(!e||e.winner!=null||!this.isHumanTurn(e)||(e.phase==="main1"||e.phase==="main2")&&e.players[e.active].hand.some(t=>this.E.canCast(e,t.uid)))return!1;for(const t of Object.values(e.entities))if(t.owner===e.active&&this.hasWork(t.id))return!1;return!0}originOf(e=this.tgt){const t=this.state;return e.cardUid?t.entities[t.players[t.active].commanderId]:t.entities[e.unitId]}async act(e){if(this.locked){this.view.busy&&this.view.fastForward();return}this.pending=!0,this.view.setHighlights({}),this.hud.setInteractive(!1);let t;try{t=await this.dispatch(e)}catch(s){console.error(s),t={ok:!1,error:String((s==null?void 0:s.message)||s)}}finally{this.pending=!1}t&&t.ok===!1&&t.error&&this.hud.flash(t.error),this.tgt=null;const i=this.selId&&this.state.entities[this.selId];return i&&(e.type==="endTurn"||!this.isHumanTurn(this.state)||this.own(i.id)&&!this.hasWork(i.id))&&(this.selId=null),this.refresh(),t}cancel(){this.tgt?this.tgt=null:this.selId=null,this.refresh()}pickCard(e){var a;if(this.locked){this.view.busy&&this.view.fastForward();return}const t=this.state;if(((a=this.tgt)==null?void 0:a.cardUid)===e){this.cancel();return}const i=t.players[t.active].hand.find(o=>o.uid===e);if(!i)return;const s=this.E.getDef(i.defId);if(!this.E.canCast(t,e)){const o=t.phase!=="main1"&&t.phase!=="main2"?"Cards are cast in main phases":s.cost>t.players[t.active].mana?`Not enough mana (${s.cost} needed)`:"Cannot cast that now";this.hud.flash(o);return}const r=this.E.getTargetSpec(t,e);if(!r.length){this.act({type:"cast",cardUid:e,targets:[]});return}this.tgt={src:e,cardUid:e,specs:r,chosen:[],defId:i.defId,name:s.name||i.defId,kind:s.kind},this.refresh()}pickAbility(e,t){if(this.locked){this.view.busy&&this.view.fastForward();return}const i=this.state;if(!this.E.canUseAbility(i,e,t)){this.hud.flash("Ability not available");return}const s=i.entities[e],r=this.E.getDef(s.defId).abilities[t],a={unitId:e,index:t},o=this.E.getTargetSpec(i,a);if(this.selId=e,!o.length){this.act({type:"ability",unitId:e,index:t,targets:[]});return}this.tgt={src:a,unitId:e,index:t,specs:o,chosen:[],defId:s.defId,name:r.name||"Ability"},this.refresh()}targetFromPick(e){return this.tgt.specs[this.tgt.chosen.length].type==="unit"?e.entityId?{id:e.entityId}:null:e.point?{x:e.point.x,z:e.point.z}:null}valid(e){return!!e&&this.E.isValidTarget(this.state,this.tgt.src,this.tgt.chosen.length,e)}clickTarget(e){const t=this.targetFromPick(e);if(!this.valid(t)){const s=this.tgt.specs[this.tgt.chosen.length],r=this.originOf();let a=s.type==="unit"?`Pick ${Ms(s)}`:"Invalid spot";if(t&&r&&s.range!=null){const o=t.id?this.state.entities[t.id]:t,l=t.id?this.E.edgeDist(r,o):this.E.dist(r,o)-r.radius;o&&l>s.range+1e-6?a="Out of range":s.placement&&(a="Blocked — needs free ground")}this.hud.flash(a);return}if(this.tgt.chosen.push(t),this.tgt.chosen.length<this.tgt.specs.length){this.refresh();return}const i=this.tgt;this.act(i.cardUid?{type:"cast",cardUid:i.cardUid,targets:i.chosen}:{type:"ability",unitId:i.unitId,index:i.index,targets:i.chosen})}click(e){if(this.view.busy){this.view.fastForward();return}if(!this.state||this.pending)return;const t=this.view.pick(e),i=this.state;if(this.locked){this.selId=t.entityId||null,this.refresh();return}if(this.tgt){this.clickTarget(t);return}const s=this.selId&&i.entities[this.selId],r=s&&this.own(s.id)&&i.phase==="combat";if(t.entityId){const a=i.entities[t.entityId];if(r&&a&&a.owner!==s.owner){if(this.E.getAttackTargets(i,s.id).includes(a.id)){this.act({type:"attack",unitId:s.id,targetId:a.id});return}s.attacked||this.hud.flash(this.attackWhy(s,a))}this.selId=t.entityId===this.selId?null:t.entityId,this.refresh();return}if(r&&t.point&&this.E.getMoveInfo(i,s.id).canMove){const a=this.E.clampMove(i,s.id,t.point);if(a){this.act({type:"move",unitId:s.id,to:a});return}this.hud.flash("No clear path that way");return}this.selId=null,this.refresh()}attackWhy(e,t){const i=this.state,s=this.E.getStats(i,e.id);return e.summoningSick&&!s.keywords.includes("rush")?"Summoning sick":this.E.isStunned(e)?"Stunned":s.atk<=0?"This unit cannot attack":this.E.edgeDist(e,t)>s.range+1e-6?"Out of range — move closer":"A guard must be attacked first"}refresh(){var r;const e=this.state;if(!e)return;const t=this.locked;if(this.hud.setInteractive(!t),this.hud.setSelection({cardUid:((r=this.tgt)==null?void 0:r.cardUid)??null,entityId:this.selId}),this.hud.setInspect(this.hover.entityId&&e.entities[this.hover.entityId]?this.hover.entityId:this.selId),this.hud.setNextHint(!t&&this.onlyNextLeft()),this.hud.setTuck(!t&&(this.tgt||this.selId&&this.own(this.selId)&&e.phase==="combat")),this.pending)return;const i={selectedId:this.selId};let s="";if(this.tgt&&!t){const a=this.tgt,o=a.chosen.length,l=a.specs[o],c=this.originOf(),d=a.specs.length>1?` (${o+1}/${a.specs.length})`:"";c&&l.range!=null&&(i.rangeRing={x:c.x,z:c.z,radius:l.range+c.radius}),a.unitId&&(i.selectedId=a.unitId);const h=this.hover.point,u=this.hover.entityId;l.placement?(s=`Place <b>${a.name}</b> within ${l.range} of your commander`,h&&(i.ghost={defId:a.defId,x:h.x,z:h.z,valid:this.valid({x:h.x,z:h.z})})):l.type==="unit"?(s=`<b>${a.name}</b>: choose ${Ms(l)}`,i.targets=Object.keys(e.entities).filter(m=>this.valid({id:m})),l.area&&u&&i.targets.includes(u)&&(i.area={spec:l.area,origin:c,point:e.entities[u]})):(s=`<b>${a.name}</b>: choose a point${l.range!=null?` within ${l.range}`:""}${l.area?" · "+Ms(l).split(" · ")[1]:""}`,l.area&&h&&(i.area={spec:l.area,origin:c,point:h},i.targets=this.E.previewArea(e,l.area,c,h,a.src).filter(m=>m!==(c==null?void 0:c.id)||l.area.shape==="circle"))),s+=`${d} <span class="cf-dim">· right-click / Esc cancels</span>`}else if(this.selId&&!t&&this.own(this.selId)){const a=e.entities[this.selId];if(e.phase==="combat"){const o=this.E.getMoveInfo(e,a.id),l=this.E.getAttackTargets(e,a.id),c=this.E.getStats(e,a.id);if(o.canMove&&(i.moveRing={x:a.x,z:a.z,radius:o.maxDist}),!a.attacked&&c.atk>0&&a.kind!=="emplacement"&&(i.rangeRing={x:a.x,z:a.z,radius:c.range+a.radius}),i.targets=l,o.canMove&&this.hover.point&&!this.hover.entityId){const h=this.E.clampMove(e,a.id,this.hover.point);h&&(i.ghost={defId:a.defId,x:h.x,z:h.z,valid:!0})}const d=[];o.canMove&&d.push("click ground to move"),l.length&&d.push("click a marked enemy to attack"),s=d.length?d.join(", "):"Nothing left to do with this unit",s=s[0].toUpperCase()+s.slice(1)}}!s&&!t&&!this.selId&&e.phase==="combat"&&(s="Combat: select a unit to move and attack"),this.view.setHighlights(t&&!this.selId?{}:i),this.hud.setPrompt(s)}_listen(){const e=this.canvas;let t=0,i=null;const s=h=>{i=h,!t&&(t=requestAnimationFrame(()=>{if(t=0,!this.state)return;const u=this.view.pick(i);if(u.entityId===this.hover.entityId&&!this.tgt&&!(this.selId&&this.state.phase==="combat")){this.hover=u;return}this.hover=u,this.refresh()}))},r=h=>{var u,m;(m=(u=h.relatedTarget)==null?void 0:u.closest)!=null&&m.call(u,".cf-inspect")||(this.hover={point:null,entityId:null},this.refresh())},a=h=>{h.button===0&&this.click(h)};let o=!1;const l=h=>{h.button===2&&(o=!0)},c=h=>{if(!(h.button!==2||!o)&&(o=!1,!this.view.dragMoved)){if(this.view.busy){this.view.fastForward();return}this.cancel()}},d=h=>{var m;if(h.ctrlKey||h.metaKey||h.altKey||/INPUT|TEXTAREA|SELECT/.test(((m=h.target)==null?void 0:m.tagName)||""))return;const u=h.key;if(u===" "||u==="Spacebar"){if(h.preventDefault(),h.repeat)return;if(this.view.busy){this.view.fastForward();return}this.tgt=null,this.act({type:"nextPhase"})}else if(u==="e"||u==="E"){if(h.repeat)return;this.tgt=null,this.act({type:"endTurn"})}else if(u==="Escape")this.cancel();else if(/^[1-7]$/.test(u)){const _=this.state,g=_==null?void 0:_.players[_.active].hand;g&&g[+u-1]&&!this.locked?this.pickCard(g[+u-1].uid):this.view.busy&&this.view.fastForward()}};e.addEventListener("mousemove",s),e.addEventListener("mouseleave",r),e.addEventListener("click",a),e.addEventListener("mousedown",l),window.addEventListener("mouseup",c),window.addEventListener("keydown",d),this._off=()=>{e.removeEventListener("mousemove",s),e.removeEventListener("mouseleave",r),e.removeEventListener("click",a),e.removeEventListener("mousedown",l),window.removeEventListener("mouseup",c),window.removeEventListener("keydown",d)}}dispose(){var e;(e=this._off)==null||e.call(this)}}function v_({root:n,view:e,engine:t,getCard:i,dispatch:s,isHumanTurn:r,onRematch:a}){const o=r||(h=>{var u;return((u=h.controllers)==null?void 0:u[h.active])!=="ai"}),l=new __(n,{engine:t,getCard:i||t.getDef,isHumanTurn:o});let c=null;const d={hud:l,input:null,onRematch:a,get state(){return c},update(h){c=h,l.update(h),d.input.setState(h)},flash:h=>l.flash(h),dispose(){d.input.dispose(),n.innerHTML="",n.classList.remove("cf-hud")}};return d.input=new x_({canvas:e.canvas,view:e,engine:t,hud:l,isHumanTurn:o,dispatch:async h=>{const u=await s(h);return c&&d.update(c),u}}),l.on({onRematch:()=>d.onRematch?d.onRematch():location.reload()}),d}Oa(gh);const M_=180,y_=n=>new Promise(e=>setTimeout(e,n)),Nd=document.getElementById("board"),Na=document.getElementById("hud"),wi=document.getElementById("start"),Wt=new f_(Nd,{getDef:ft,getStats:yt});let Ke=null,Vt=null,xi=0,Fa=!1;const Fd=()=>Ke&&Ke.controllers.every(n=>n==="human"),po=n=>n.controllers[n.active]==="human";function Od(){const n=Va({decks:["ashen","brass"],seed:7,controllers:["ai","ai"]});for(let e=0;e<200&&n.turn<=4&&n.winner===null;e++){const t=eo(n);if(!t||!Ji(n,t).ok)break}Wt.sync(n)}async function zd(n){const e=xi;if(!Ke||Ke.winner!==null)return{ok:!1,error:"Game over"};const t=Ke.active,i=Ji(Ke,n);if(!i.ok)return i;Fa=!0;try{await Wt.play(i.events,Ke)}finally{Fa=!1}return e!==xi||(Fd()&&Ke.active!==t&&Ke.winner===null&&Wt.resetCamera(Ke.active),Vt.update(Ke),Ke.winner===null&&!po(Ke)&&S_(e)),i}let ma=!1;async function S_(n){if(!ma){ma=!0;try{for(;n===xi&&Ke.winner===null&&!po(Ke)&&(await y_(M_),n===xi);){const e=eo(Ke)||{type:"nextPhase"},t=Ke.active,i=Ji(Ke,e);if(!i.ok){console.warn("AI action rejected",e,i.error),Ji(Ke,{type:"endTurn"}),Vt.update(Ke);continue}if(await Wt.play(i.events,Ke),n!==xi||(Vt.update(Ke),Ke.active!==t))break}}finally{ma=!1}}}function mo({deck:n,opp:e,seed:t=Math.random()*2**31>>>0}){xi++,Ke=Va({decks:[n,n==="ashen"?"brass":"ashen"],seed:t,controllers:["human",e==="ai"?"ai":"human"]}),Vt==null||Vt.dispose(),Na.innerHTML="",Vt=v_({root:Na,view:Wt,engine:Gc,getCard:ft,dispatch:zd,isHumanTurn:po,onRematch:E_}),Wt.resetCamera(0),Wt.sync(Ke),Vt.update(Ke),Vt.hud.banner(Fd()?`Player 1 — ${Qa[n].name}`:"Your turn",0),wi.classList.add("cf-hidden")}function E_(){xi++,Vt==null||Vt.dispose(),Vt=null,Na.innerHTML="",Wt.fastForward(),Wt.setHighlights({}),Wt.resetCamera(0),Od(),wi.classList.remove("cf-hidden","cf-compact")}const Ar={deck:"ashen",opp:"ai"};for(const n of wi.querySelectorAll(".cf-opts"))for(const e of n.querySelectorAll("button"))e.onclick=()=>{Ar[n.dataset.key]=e.dataset.v,n.querySelectorAll("button").forEach(t=>t.classList.toggle("cf-on",t===e))};document.getElementById("go").onclick=()=>mo(Ar);const go=()=>wi.classList.remove("cf-compact");wi.addEventListener("pointerenter",go,{once:!0});wi.addEventListener("pointerdown",go,{once:!0});window.addEventListener("keydown",n=>{wi.classList.contains("cf-hidden")||(go(),n.key==="Enter"&&mo(Ar))});Od();window.__game={get state(){return Ke},dispatch:zd,engine:Gc,chooseAction:eo,start:(n={})=>mo({...Ar,...n}),refresh:()=>{Ke&&Vt&&(Wt.sync(Ke),Vt.update(Ke))},get busy(){return Fa||Wt.busy},view:Wt,toScreen(n,e,t=0){const i=Wt.camera.position.clone().set(n,t,e).project(Wt.camera),s=Nd.getBoundingClientRect();return{x:s.left+(i.x+1)/2*s.width,y:s.top+(1-i.y)/2*s.height}}};
