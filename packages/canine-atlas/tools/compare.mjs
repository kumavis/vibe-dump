import {thorax,trace} from './thorax.mjs'
import {chromium} from 'playwright'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {join} from 'node:path'
import assert from 'node:assert/strict'

const dir=join(process.argv[2],'sections')
const cases=JSON.parse(readFileSync(join(dir,'cases.json')))
cases.push(thorax)
const output=new URL('../../../outputs/',import.meta.url)
mkdirSync(output,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']})
const pack=b=>gzipSync(b).toString('base64')
const report={}
try{
  const p=await browser.newPage()
  const errors=[]
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/tools/probe.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>Section probe</title>'}))
  await p.goto(new URL('/tools/probe.html',process.env.VIEWER_URL||'http://127.0.0.1:5173').href)
  await p.evaluate(async()=>{window.cut=await(await import('/tools/readback.js')).prepare()})
  for(const c of cases){
    const {render,labels}=await p.evaluate(c=>window.cut(c),c)
    assert.deepEqual(errors,[])
    if(c.name==='Thorax'){
      const gpu=Buffer.from(labels,'base64'),ref=trace()
      const metrics={Heart:measure(ref,gpu,k=>k===1)}
      console.log('Thorax',metrics)
      report[c.name]=metrics
      Object.assign(c,{render,raw:pack(ref),gpu:pack(gpu),metrics})
      writeFileSync(join(dir,c.name+'.png'),Buffer.from(render.split(',')[1],'base64'))
      continue
    }
    const src=readFileSync(join(dir,c.name+'.raw'))
    const gpu=Buffer.from(labels,'base64')
    const ref=Buffer.alloc(gpu.length)
    for(let i=0;i<ref.length;i++)ref[i]=src[4*i+3]?1:src[4*i+2]>2?3:src[4*i+2]===2?2:0
    const metrics={}
    for(const [label,fn] of Object.entries({Skull:k=>k===1,Brain:k=>k>=2,'White matter':k=>k===3})){
      metrics[label]=measure(ref,gpu,fn)
      assert(metrics[label].dice>.65,c.name+' '+label)
    }
    report[c.name]=metrics
    console.log(c.name,Object.values(metrics).map(m=>m.dice))
    Object.assign(c,{render,raw:pack(src),gpu:pack(gpu),metrics})
    writeFileSync(join(dir,c.name+'.png'),Buffer.from(render.split(',')[1],'base64'))
  }
}finally{await browser.close()}
writeFileSync(new URL('canine-metrics.json',output),JSON.stringify(report,null,2)+'\n')
const template=readFileSync(new URL('comparison.html',import.meta.url),'utf8')
writeFileSync(new URL('canine-validation.html',output),template.replace('/*DATA*/',()=>JSON.stringify(cases)))

function measure(ref,gpu,include){
  const mask=()=>({n:0,x:0,y:0,l:600,r:0,t:600,b:0})
  const a=mask(),b=mask()
  const mm=.5/1.8
  const round=x=>Number(x.toFixed(3))
  let both=0
  for(let i=0;i<ref.length;i++){
    const x=i%600,y=Math.floor(i/600)
    function add(m){
      m.n++;m.x+=x;m.y+=y
      m.l=Math.min(x,m.l);m.r=Math.max(x,m.r)
      m.t=Math.min(y,m.t);m.b=Math.max(y,m.b)
    }
    const l=include(ref[i]),r=include(gpu[i])
    if(l)add(a)
    if(r)add(b)
    if(l&&r)both++
  }
  const dimensions=m=>({widthMm:round(mm*(m.r-m.l+1)),heightMm:round(mm*(m.b-m.t+1)),areaMm2:round(m.n*mm*mm)})
  return {dice:round(2*both/(a.n+b.n)),centroidMm:round(mm*Math.hypot(a.x/a.n-b.x/b.n,a.y/a.n-b.y/b.n)),
    reference:dimensions(a),render:dimensions(b)}
}
