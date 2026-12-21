// Run with VIEWER_URL set to the dev server, preview or standalone file.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,
  args:['--enable-unsafe-swiftshader','--enable-gpu','--ignore-gpu-blocklist']})
try{
  const page=await browser.newPage({viewport:{width:1024,height:768}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.addInitScript(()=>{
    const gl=WebGL2RenderingContext.prototype
    window.passes=[]
    const draw=gl.drawElementsInstanced
    gl.drawElementsInstanced=function(...args){
      if(this.getParameter(this.DRAW_FRAMEBUFFER_BINDING))window.passes.push(this.getParameter(this.VIEWPORT)[2])
      return draw.apply(this,args)
    }
  })
  await page.goto(process.env.VIEWER_URL||'http://127.0.0.1:5173/')
  await page.waitForSelector('body.ready')
  await page.click('#layers')
  await page.click('#cutaway')
  await page.waitForSelector('#load',{state:'hidden'})
  for(const [clip,mode] of [['Walk',1],['Sit',1],['Scratch',5],['Sniff',4],['Run',2],['Jump',3]]){
    if(clip==='Sit'){
      await page.click('#layers')
      await page.click('#all-cut')
    }
    await page.locator('nav button').nth(mode).click()
    await page.evaluate(()=>{window.passes.length=0})
    await page.selectOption('#clip',clip)
    await page.waitForFunction(()=>window.passes.filter(n=>n===704).length>3)
    await page.locator('#phase').fill('530')
    await page.waitForFunction(()=>window.passes.at(-1)===1920)
    assert.equal(await page.locator('#play').getAttribute('aria-label'),'Play')
    assert.equal(await page.locator('#phase').inputValue(),'530')
    assert.deepEqual(errors,[])
    console.log(clip,'moving and settled section passed')
  }
  await page.setViewportSize({width:390,height:844})
  await page.click('#play')
  await page.waitForFunction(()=>document.querySelector('#phase').value!=='530')
  await page.click('#reset')
  assert.equal(await page.locator('#clip').inputValue(),'Stand')
  assert.deepEqual(errors,[])
}finally{await browser.close()}
