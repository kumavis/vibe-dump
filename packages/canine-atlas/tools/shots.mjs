// Set VIEWER_URL to a running dev or preview server. Examples:
// node tools/shots.mjs 0 1 1-640 2 2-310 3 0 4 oblique reverse mobile
import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const out=new URL('./shots/',import.meta.url)
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']})
try {
  const p=await browser.newPage({viewport:{width:1280,height:800}})
  const errors=[]
  p.on('console',m=>{if(m.type()==='error') errors.push(m.text())})
  p.on('pageerror',m=>errors.push(String(m)))
  await p.goto(process.env.VIEWER_URL||'http://127.0.0.1:5173/')
  await p.waitForSelector('.ready',{timeout:20000})
  for(const name of process.argv.slice(2)){
    const [mode,val]=name.split('-')
    if(!isNaN(+mode)){
      await p.locator('nav button').nth(+mode).click()
      assert.equal(await p.locator('nav button').nth(+mode).getAttribute('aria-pressed'),'true')
      assert.equal(await p.locator('#depth').isVisible(),mode!=='0')
    }
    if(["zoom","chest","gut","skull"].includes(mode))await p.locator('#plus').click({clickCount:3,delay:150})
    if(mode==="face"||mode==="paw"||mode==="head"||mode==="trunk"||mode==="abd"){
      const point={face:[453,242],paw:[539,593],head:[453,216],trunk:[619,380],abd:[743,380]}[mode]
      await p.mouse.dblclick(...point)
      await p.locator("#plus").click({clickCount:5,delay:85})
    }
    if(mode==='mobile')await p.setViewportSize({width:390,height:844})
    if(mode==='reverse'){
      await p.mouse.move(400,400)
      await p.mouse.down()
      await p.mouse.move(800,400,{steps:4})
      await p.mouse.up()
    }
    if(mode==='oblique'){
      await p.locator('#yaw').fill('-26.5')
      await p.locator('#tilt').fill('19')
    }
    if(mode==='align')await p.locator('#align').click()
    if(mode==='reset')await p.locator('#reset').click()
    if(val)await p.locator('#depth').fill(val)
    await p.mouse.move(6,8)
    await p.waitForTimeout(240)
    await p.evaluate(async()=>{
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
      await Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>{})))
    })
    assert.deepEqual(errors,[])
    const path=new URL(name+'.png',out).pathname
    await p.screenshot({path,animations:'disabled'})
    console.log(name)
    if(name==='0')await p.screenshot({path:new URL('../../thumbnail.jpg',out).pathname,type:'jpeg',quality:91})
  }
} finally {await browser.close()}
