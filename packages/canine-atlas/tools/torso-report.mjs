// Build a local comparison without bundling the specimen photographs.
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
const [before,after,out]=process.argv.slice(2)
const {rows,motion}=JSON.parse(readFileSync(join(after,'metrics.json')))
const plates={T390:'Thorax 8',T535:'Abdomen 3',T570:'Abdomen 5',T600:'Abdomen 7'}
const colors=['#72ffdf','#ffdf76']
const renders=(id,entries=[])=>[before,after].map((dir,i)=>{
  const img=readFileSync(join(dir,id+'.png')).toString('base64')
  const outline=entries.map(({polygons},n)=>polygons.map(p=>
    `<polygon points="${p.map(x=>x.join(',')).join(' ')}" stroke="${colors[n]}"/>`).join('')).join('')
  return `<figure><figcaption>${i?'Updated':'Before'}</figcaption>
  <div><img src="data:image/png;base64,${img}" alt="${id}"><svg viewBox="0 0 600 600">${outline}</svg></div></figure>`
}).join('')
const panels=Object.entries(plates).map(([cut,name])=>{
  const entries=rows.filter(r=>r.cut===cut)
  const file=cut==='T390'?'thorax/ThTrImages/Thor8':'abdomen/AbTrImages/Abd'+name.at(-1)
  const table=entries.map(({name,results},i)=>`<tr><th style="color:${colors[i]}">${name}</th>
    <td>${results.map(r=>r.dice.toFixed(3)).join(' → ')}</td>
    <td>${results.map(r=>r.offsetMm.toFixed(2)).join(' → ')} mm</td></tr>`).join('')
  return `<section><h2>${name} · x = ${cut.slice(1)}</h2>
    <a href="https://vanat.ahc.umn.edu/cadavSlabs/${file}Trans.jpg" target="_blank" rel="noopener">Specimen photograph ↗</a>
    <main>${renders(cut,entries)}</main>
    <table><tr><th>Outline</th><th>Dice overlap</th><th>Centre offset</th></tr>${table}</table></section>`
}).join('')
writeFileSync(out,`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Canine Atlas · Section comparisons</title>
<style>
body{max-width:1000px;background:#14161a;color:#e9e9e6;margin:auto;padding:4vw;font:16px/1.55 system-ui}
h1{font-size:clamp(30px,5vw,54px);letter-spacing:-.035em;margin:.3em 0}
h2{margin:0 0 .5em}p{max-width:78ch;color:#c4c7ca}a,small{color:#ffd48a}
small,figcaption{font-weight:600;letter-spacing:.11em;text-transform:uppercase}
section{border-top:1px solid #ffffff30;padding:30px 0}
nav{position:sticky;top:0;z-index:1;background:#14161af7;padding:16px 0}
main{display:flex;gap:1.5%}figure{width:49.25%;margin:0}figcaption{font-size:14px;margin:16px 0 9px}
div{position:relative}img,svg{width:100%;display:block}svg{position:absolute;inset:0;fill:none;stroke-width:2.8;stroke-linejoin:round;filter:drop-shadow(0 1px 2px #111)}
body:has(input:not(:checked)) svg{display:none}input{accent-color:#72ffdf}
table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums;margin-top:15px;text-align:left}
th,td{padding:7px 0;border-bottom:1px solid #ffffff20}th{font-weight:500}
@media(max-width:570px){table{font-size:12px}}
</style>
<small>Canine Atlas &nbsp; / &nbsp; Anatomical review</small>
<h1>Inside the moving chest</h1>
<p>Both images use the same sagittal plane and stride phase. Watch the lower chest wall beneath the heart.</p>
<main>${renders('midrun')}</main>
<h2>Foreleg recovery</h2>
<main>${renders('R7')}</main>
<p>At a lateral cut 49 mm from the midline, the lowest overlap of the lung label with its standing shape rose from ${Math.min(...motion[0])} to ${Math.min(...motion[1])}. Twelve phases were aligned to the rib cage. This tests deformation of the material field before skin clipping. It cannot validate breathing.</p>
<h1>Photographic comparisons</h1>
<p>Coloured lines follow manual tracings of <a href="https://vanat.ahc.umn.edu/cadavSlabs/">Minnesota’s frozen canine sections</a>. The ribs or body wall and spinal canal set the scale. The horizontal axis is reversed to match the viewer. The two dogs differ in build, posture and organ filling.</p>
<p>Dice measures area overlap from 0 to 1. The centre offset uses model scale. Visible material labels exclude overlying structures such as vessels. These photographs guided the fit, so the results measure agreement with those plates only.</p>
<nav><label><input type="checkbox" checked> Show photograph outlines</label></nav>
${panels}
<p>Fitted canine CT surfaces adapted from Pixelbeaker’s <a href="https://sketchfab.com/3d-models/normal-canine-heart-anatomy-5b4dec17040248948059e998b46f0b86">heart</a> and <a href="https://sketchfab.com/3d-models/3d-canine-anatomy-normal-abdomen-962de878d2e94b75b10075931f0edaa3">abdomen</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>) via <a href="https://github.com/Ketbome/vet-atlas">Vet Atlas</a>. Fitted surfaces under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</p></html>`)
