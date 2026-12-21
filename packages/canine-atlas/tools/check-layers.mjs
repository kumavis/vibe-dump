// Check layer isolation against actual rendered pixels, excluding controls.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,
  args:['--enable-unsafe-swiftshader','--enable-gpu','--ignore-gpu-blocklist']})
try{
  const page=await browser.newPage({viewport:{width:1100,height:760}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.goto(process.env.VIEWER_URL||'http://127.0.0.1:5173/')
  await page.waitForSelector('body.ready')
  const select=name=>page.getByRole('button',{name,exact:true}).click()
  async function layer(name,state){
    await select('Layers')
    await page.getByRole('group',{name}).getByText(state).click()
    await page.keyboard.press('Escape')
  }
  async function capture(){
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
    await page.waitForTimeout(250)
    await page.waitForSelector('#load',{state:'hidden'})
    return page.screenshot({clip:{x:220,y:70,width:670,height:520}})
  }
  // The browser compositor may dither the final colour by one code
  // value between identical frames. Compare decoded RGB channels.
  async function same(a,b){
    if(a.equals(b))return true
    return page.evaluate(async urls=>{
      const [x,y]=await Promise.all(urls.map(async url=>{
        const image=await createImageBitmap(await (await fetch(url)).blob())
        const ctx=new OffscreenCanvas(image.width,image.height).getContext('2d')
        ctx.drawImage(image,0,0)
        return ctx.getImageData(0,0,image.width,image.height).data
      }))
      return x.every((v,i)=>Math.abs(v-y[i])<=1)
    },[a,b].map(bytes=>'data:image/png;base64,'+bytes.toString('base64')))
  }
  const exterior=await capture()
  await select('Layers')
  await select('Sagittal cutaway')
  const half=await capture()
  assert(!await same(half,exterior))
  assert.deepEqual(await page.locator('#layer-rows [aria-pressed=true]').allTextContents(),['Cut','Whole','Whole'])
  await page.mouse.move(360,310)
  await page.mouse.down()
  await page.mouse.move(740,310,{steps:4})
  await page.mouse.up()
  assert(!await same(await capture(),half))
  await layer('Skin','Off')
  const whole=await capture()
  await page.locator('#depth').fill('650')
  assert(await same(whole,await capture()),'Whole structures must be independent of the slider')
  await layer('Organs','Off')
  const bones=await capture()
  assert(!await same(bones,whole))
  await layer('Bones','Cut')
  assert(!await same(bones,await capture()))
  await layer('Organs','Whole')
  await layer('Bones','Off')
  const organs=await capture()
  assert(!await same(organs,bones)&&!await same(organs,whole))
  await layer('Organs','Cut')
  assert(!await same(organs,await capture()))
  await select('Camera')
  await select('Layers')
  await select('Cut all layers')
  assert.deepEqual(await page.locator('#layer-rows [aria-pressed=true]').allTextContents(),['Cut','Cut','Cut'])
  await select('Reset view')
  const reset=await capture()
  assert(await same(exterior,reset))
  await page.setViewportSize({width:390,height:844})
  await select('Layers')
  await select('Sagittal cutaway')
  assert.equal(await page.locator('#depth').inputValue(),'500')
  assert.deepEqual(errors,[])
  console.log('Layer isolation, orbit, independent cuts, reset and mobile preset passed')
}finally{await browser.close()}
