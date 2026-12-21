import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {strict as assert} from 'node:assert'
const out=process.argv[2]
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,
  args:['--enable-unsafe-swiftshader','--enable-gpu','--ignore-gpu-blocklist']})
try{
  const p=await browser.newPage()
  const errors=[]
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/tools/probe.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}))
  await p.goto(new URL('/tools/probe.html',process.env.VIEWER_URL||'http://127.0.0.1:5173').href)
  await p.evaluate(async()=>{window.cut=await(await import('/tools/readback.js')).prepare()})
  async function capture(name,center,sagittal=false,phase){
    const c={name,center,normal:sagittal?[0,0,1]:[-1,0,0],u:sagittal?[1,0,0]:[0,0,1],v:[0,1,0],materials:true,phase}
    const {render,labels}=await p.evaluate(c=>window.cut(c),c)
    assert.deepEqual(errors,[])
    writeFileSync(join(out,name+'.png'),Buffer.from(render.split(',')[1],'base64'))
    writeFileSync(join(out,name+'.raw'),Buffer.from(labels,'base64'))
  }
  for(const x of [335,390,430,470,515,535,570,600,623])
    await capture('T'+x,[x,x<500?510:488,0])
  for(const z of [0,52,88,-52])await capture('S'+z,[390,505,z],true)
  for(let i=0;i<12;i++)await capture('R'+i,[390,505,88],true,i/12)
  await capture('midrun',[390,505,0],true,.37)
}finally{await browser.close()}
