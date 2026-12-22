// How the weights of the big crank machine were found: not learned from poems, but searched for so that they follow a pattern.
//   node tools/grammar.mjs [hidden bars 20] [seconds 60] [seed 1]      needs a C compiler; prints the weights for src/gen/crank.js
// The pattern:  adjective creature verb, / adjective weather verb, / the|one|no|this CREATURE verb WEATHER .     (capitals: must be the one from before)
// Each word is a code of 6 bits: chance allowed next, kind (2 bits, the last one is "a noun"), which of eight. The eight positions of the disc are three bits that pick "which of eight".
// A hidden bar moves when its row of W1 allows it; a word bar is stuck when one of its hidden bars has moved. (A word that needs a moved bar would jam: the hidden bars go home while the word is held.)
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
export const G={adj:'old pale small lost gray wild quiet slow',cre:'fox crow moth owl hare wolf frog heron',verb:'sleeps, waits, sings, falls, fades, calls, burns, drifts,',wea:'rain snow wind dusk',det:'the one no this',v3:'dreams_of follows becomes remembers',end:'.'};for(const k in G)G[k]=G[k].split(' ')
export const order=['det','adj','cre','wea','verb','v3','end'],B=i=>[i>>2&1,i>>1&1,i&1]
export function table(C){const words=[];for(const k of order)G[k].forEach((w,i)=>words.push({w,k,i,id:G[k].length===8?B(i):[i>>1&1,i&1,0]}))
 const dot=words.length-1
 const code=v=>v?[...B(C[v.k]),...v.id]:[0,0,0,0,0,0],inputs=(s,n)=>[...code(s.n).slice(0,3),...code(s.c).slice(2,6),...code(s.w).slice(2,5),...n]
 const next=(s,v)=>v?{n:v,c:v.k==='end'?null:v.k==='cre'||v.k==='v3'?v:s.c,w:v.k==='end'?null:v.k==='wea'?v:s.w}:{n:null,c:null,w:null},N=[...Array(8)].map((_,i)=>B(i)),quiet=s=>s.n&&C[s.n.k]<4
 const want=(s,n)=>{const k=!s.n||s.n.k==='end'?'verb':s.n.k,W=s.w,K=s.c?.k==='cre',pick=k=>words.filter(v=>v.k===k&&v.id.every((b,j)=>(k==='wea'||k==='det'||k==='v3')&&j===2||b===n[j]));if(k==='verb')return pick(W?'det':'adj');if(k==='adj')return K?pick('wea'):pick('cre');if(k==='det')return [s.c];if(k==='cre')return pick(W?'v3':'verb');if(k==='v3')return [s.w];return K?pick('verb'):[words[dot]]}
 const start={n:null,c:null,w:null},rows=[],seen=new Set(),todo=[start],key=s=>[s.n,s.c,s.w].map(v=>v?.w).join();seen.add(key(start));while(todo.length){const s=todo.pop();for(const n of quiet(s)?[[0,0,0]]:N){const o=want(s,n);if(o.length>1)throw Error('two words');rows.push([inputs(s,n),o[0]?words.indexOf(o[0]):-1]);const t=next(s,o[0]);if(!seen.has(key(t))){seen.add(key(t));todo.push(t)}}}
 return {words,rows,code,N,want,next,start,quiet,key}}
const C = { verb: 4, adj: 6, cre: 5, wea: 7, det: 3, v3: 2, end: 4 }, [H0 = 20, secs = 60, seed = 1] = process.argv.slice(2), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'grammar-')), here = path.dirname(new URL(import.meta.url).pathname)
{ const u = new Map(table(C).rows.map(r => [r[0].join(' '), r[1]])); fs.writeFileSync(path.join(dir, 'rows.txt'), u.size + '\n' + [...u].map(([x, v]) => x + ' ' + v).join('\n')) }
execFileSync('cc', ['-O3', path.join(here, 'train/grammar.c'), '-o', path.join(dir, 'anneal'), '-lm']); const said = execFileSync(path.join(dir, 'anneal'), [path.join(dir, 'rows.txt'), H0, secs, seed]).toString(), found = said.split('CUBES ')[1]?.trim(); if (!found) { console.error(said + 'no solution: try more time, another seed or one more hidden bar'); process.exit(1) }
const cubes = found.split(' ').map(q => [...q].map(Number)), t = table(C),{words,rows,code}=t,H=cubes.length,on=(c,x)=>c.every((r,i)=>r===0||(r===1?!x[i]:x[i]))
const W2=cubes.map(c=>words.map((_,v)=>rows.some(([x,w])=>w===v&&on(c,x))?0:1));let drop=0
const free=x=>{const y=cubes.map(c=>on(c,x));return words.flatMap((_,v)=>W2.every((r,h)=>!(r[v]&&y[h]))?[v]:[])}
// take out every tooth that is not needed: fewer teeth, less friction
const hit=rows.map(([x])=>cubes.map(c=>on(c,x)));for(let v=0;v<words.length;v++){for(let h=0;h<H;h++)if(W2[h][v]){W2[h][v]=0;if(rows.every((r,i)=>r[1]===v||W2.some((q,k)=>q[v]&&hit[i][k])))drop++;else W2[h][v]=1}}
let bad=0;for(const [x,v] of rows){const f=free(x);if(f.length!==(v<0?0:1)||(v>=0&&f[0]!==v))bad++}
const s=a=>a.map(r=>r.join('')).join(' ');console.error(`H ${H}: ${rows.length} situations, wrong ${bad}, teeth left out ${drop}, teeth ${W2.flat().filter(Boolean).length}`);if(bad)process.exit(1)
console.log(JSON.stringify({vocab:words.map(v=>v.w).join(' ')+' ∅',e:6,H,noise:3,patterns:[0,4,2,6,1,5,3,7],mute:0,regs:[{name:'newest word',writes:words.map(v=>v.w).join(' ')+' ∅',tap:0,bits:3},{name:'who',writes:[...G.cre,...G.v3,'.','∅'].join(' '),tap:2,bits:4},{name:'weather',writes:[...G.wea,'.','∅'].join(' '),tap:2,bits:3}],E:s([...words.map(code),[0,0,0,0,0,0]]),W1:s(cubes[0].map((_,i)=>cubes.map(c=>c[i]))),W2:s(W2)}))
