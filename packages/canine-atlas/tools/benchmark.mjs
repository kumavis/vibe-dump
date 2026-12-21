// Run identical pointer trajectories, timing the end of each rendered
// frame with a synchronous one-pixel readback. Warm-up frames excluded.
import {chromium} from 'playwright'
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']})
try{
  for(const url of process.argv.slice(2)){
    const p=await browser.newPage({viewport:{width:960,height:640}})
    await p.exposeFunction("hold",async()=>{await p.mouse.move(360,300);await p.mouse.down()})
    await p.exposeFunction("release",async()=>{await p.mouse.up()})
    await p.goto(url)
    await p.waitForSelector('.ready')
    const result=await p.evaluate(async()=>{
      const c=document.querySelector('canvas'),gl=c.getContext('webgl2')
      const buf=new Uint8Array(4)
      const frame=()=>new Promise(r=>requestAnimationFrame(r))
      const flush=()=>gl.readPixels(480,320,1,1,gl.RGBA,gl.UNSIGNED_BYTE,buf)
      const results={}
      for(const index of [1,5]){
        document.querySelectorAll('nav button')[index].click()
        await frame()
        await new Promise(r=>setTimeout(r,280))
        await frame()
        flush()
        const timings=[]
        // Use actual pointer capture via the Playwright mouse, then
        // issue synchronous moves to avoid variable event coalescing.
        await window.hold()
        for(let i=0;i<13;i++){
          const start=performance.now()
          c.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',pointerId:1,buttons:1,clientX:360+i*6,clientY:300+i,bubbles:true}))
          await frame()
          flush()
          if(i>=3)timings.push(Math.round(performance.now()-start))
        }
        await window.release()
        const sorted=timings.slice().sort((a,b)=>a-b)
        results[index===1?'fixed':'following']={medianMs:(sorted[4]+sorted[5])/2,timings}
      }
      return results
    })
    console.log(url,JSON.stringify(result))
    await p.close()
  }
}finally{await browser.close()}
