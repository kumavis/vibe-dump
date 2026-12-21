// Development-only. Use an orthographic camera in the same frame as
// the probes in scans.py and read the actual material ID attachment.
import * as T from 'three'
import {loadDog} from '../surface.js'
import {createSection} from '../section.js'

export async function prepare(){
  const plane={value:new T.Vector4()}
  const dog=await loadDog(plane)
  const slice=await createSection(dog,plane)
  const panel=slice.children.find(m=>m.material.uniforms?.field)
  const scene=new T.Scene()
  scene.add(dog.mesh,slice)
  const renderer=new T.WebGLRenderer({antialias:true,stencil:true})
  renderer.setSize(600,600)
  renderer.setClearColor(0x14161a)
  const camera=new T.OrthographicCamera(-450,450,450,-450,1,7000)
  camera.zoom=3
  camera.updateProjectionMatrix()
  const point=arr=>new T.Vector3(...arr)
  const world=v=>new T.Vector3(v.x,-v.y,v.z)
  return async({center,normal,u,v,name})=>{
    const o=point(center),n=point(normal)
    camera.position.copy(world(o)).addScaledVector(world(n),2500)
    camera.up.copy(world(point(v))).negate()
    camera.lookAt(world(o))
    plane.value.set(...normal,-o.dot(n))
    await new Promise(resolve=>slice.compileSlice(renderer,camera,resolve))
    const rt=slice.compileSlice(renderer,camera,()=>{})
    if(rt?.width!==1920)throw Error('Expected settled slice')
    const data=new Uint8Array(rt.width*rt.height*4)
    renderer.readRenderTargetPixels(rt,0,0,rt.width,rt.height,data)
    dog.groom(camera)
    renderer.render(scene,camera)
    const render=renderer.domElement.toDataURL()
    const {centre,span}=panel.material.uniforms
    const delta=o.sub(centre.value)
    const offsetX=delta.dot(point(u)),offsetY=delta.dot(point(v))
    const pixel=x=>Math.floor(rt.width*(.5+x/span.value))
    const labels=new Uint8Array(600*600)
    for(let j=0;j<600;j++)for(let i=0;i<600;i++){
      const x=pixel(offsetX+(i-299.5)*.5),y=pixel(offsetY+(j-299.5)*.5)
      if(x<0||y<0||x>=rt.width||y>=rt.height)continue
      const k=4*(x+rt.width*y)
      if(name==='Thorax'){
        labels[i+j*600]=Number(data[k]===9||data[k]===31||((data[k]===10||data[k]===11)&&data[k+2]>234))
      }else labels[i+j*600]=data[k]===28?1:data[k]===6?(data[k+2]>185?3:2):0
    }
    let raw=''
    for(let i=0;i<labels.length;i+=8192)raw+=String.fromCharCode(...labels.subarray(i,i+8192))
    return {render,labels:btoa(raw)}
  }
}
