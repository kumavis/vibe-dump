// Observe the offscreen field pass on the actual WebGL context, including
// transient preview frames which would be missed by settled screenshots.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:960,height:640}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.addInitScript(()=>{
    window.passes=[]
    const gl=WebGL2RenderingContext.prototype
    const draw=gl.drawElementsInstanced
    gl.drawElementsInstanced=function(...args){
      if(this.getParameter(this.DRAW_FRAMEBUFFER_BINDING))window.passes.push(this.getParameter(this.VIEWPORT)[2])
      return draw.apply(this,args)
    }
  })
  await page.goto(process.env.VIEWER_URL||'http://127.0.0.1:5173/')
  await page.waitForSelector('.ready')
  async function passes(label){
    await page.evaluate(async()=>{
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    })
    await page.waitForFunction(()=>window.passes.at(-1)!==704)
    const sizes=await page.evaluate(()=>window.passes.splice(0))
    console.log(label,sizes)
    assert.deepEqual(errors,[])
    return sizes
  }
  async function drag(dx,button='left'){
    await page.mouse.move(360,300)
    await page.mouse.down({button})
    await page.mouse.move(360+dx,300,{steps:3})
    await page.mouse.up({button})
  }
  const select=name=>page.getByRole('button',{name,exact:true}).click()
  await select('Sagittal')
  assert.deepEqual(await passes('Initial slice'),[704,1920])
  await drag(320)
  assert.deepEqual(await passes('Opposite side'),[])
  await page.locator('#plus').click({clickCount:5,delay:65})
  const zoom=await passes('Zoom in')
  assert(zoom.length>0&&zoom.every(w=>w===1920))
  await drag(3)
  await drag(6,'right')
  assert.deepEqual(await passes('Small orbit and pan at high zoom'),[])
  await drag(195,'right')
  const pan=await passes('Pan beyond cached region')
  assert(pan.length>0&&pan.every(w=>w===1920))
  await drag(320)
  assert((await passes('Magnified orbit')).every(w=>w===1920))
  await page.locator('#depth').fill('520')
  assert.deepEqual(await passes('New plane'),[704,1920])
  await select('Camera')
  await passes('Follow camera')
  await drag(18)
  const follow=await passes('Orbit with changing plane')
  assert(follow.includes(704)&&follow.at(-1)===1920)
  await select('Oblique')
  await drag(4)
  assert((await passes('Freeze and orbit')).every(w=>w===1920))
}finally{await browser.close()}
