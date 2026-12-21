import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1180,height:820}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(new URL('../../../outputs/canine-validation.html',import.meta.url).href)
  for(const name of ['Midline','Lateral','Transverse','Dorsal','Oblique','Thorax']){
    await p.getByRole('button',{name,exact:true}).click()
    await p.waitForFunction(name=>typeof active!=='undefined'&&active?.name===name,name)
    assert.equal(await p.locator('#stats strong').count(),5)
    if(name!=='Thorax')await p.getByText('Brain',{exact:true}).click()
    if(name==='Midline'||name==='Thorax')await p.screenshot({path:new URL('./shots/review-'+name+'.png',import.meta.url).pathname})
    await p.check('#diff')
    await p.uncheck('#diff')
  }
  await p.setViewportSize({width:390,height:844})
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=390))
  await p.getByText('Open 3D',{exact:false}).click()
  await p.waitForSelector('.ready')
  assert.deepEqual(errors,[])
  console.log('Six comparisons, tissue selection, differences, mobile width and viewer link verified')
}finally{await browser.close()}
