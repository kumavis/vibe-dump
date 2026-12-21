// Sample the exact plane shader on parallel native-coordinate grids.
// Only the outer label changes. Air and blood inside an organ do not
// split the surface, and hiding bones reveals the anatomy behind them.
import * as T from 'three'
import {loadDog} from '../surface'
import {createSection} from '../section'

export async function sample({size,spacing,half}){
  const renderer=new T.WebGLRenderer()
  const camera=new T.OrthographicCamera()
  const plane={value:new T.Vector4(0,0,1,0)}
  const dog=await loadDog(plane)
  const {bake:{fields,compiler,basis}}=await createSection(dog,plane)
  const target=new T.WebGLRenderTarget(size,size)
  const rgba=new Uint8Array(size*size*4)
  const bytes=new Uint8Array(size*size*(2*half+1))
  const mid=(size-1)*spacing*.5
  basis.u.value.set(1,0,0)
  basis.v.value.set(0,1,0)
  basis.span.value=size*spacing
  fields.material.defines={BAKE:1}
  renderer.setRenderTarget(target)
  for(const bone of [true,false]){
    fields.material.uniforms.layers.value=bone?1:2
    for(let k=-half;k<=half;k++){
      plane.value.w=-k*spacing
      basis.centre.value.set(mid,mid,k*spacing)
      renderer.render(compiler,camera)
      renderer.readRenderTargetPixels(target,0,0,size,size,rgba)
      const base=(k+half)*size*size
      for(let i=0;i<size*size;i++)bytes[base+i]=rgba[i*4]
    }
    const raw=await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()
    const url=await new Promise(resolve=>{
      const reader=new FileReader()
      reader.onload=()=>resolve(reader.result)
      reader.readAsDataURL(new Blob([raw]))
    })
    await window.collect(bone,url.split(',')[1])
  }
}
