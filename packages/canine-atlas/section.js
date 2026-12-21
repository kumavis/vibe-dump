import {clipping} from './clipping'
import * as T from 'three'
import { anatomy } from './anatomy'
import { nx,ny,nz,mid,step } from './grid'
import { profileData,profileNames } from './contours'
import skullURL from './skull.bin?url'
import marrowURL from './marrow.bin?url'
import neuralURL from './neural.bin?url'
import detailURL from './detail.png'
import materialURL from './tissue.png'
import fieldShader from './field.glsl?raw'
import tissueShader from './tissue.glsl?raw'

// Each instance bounds the intersection of a 3D tissue primitive with
// the chosen plane. Evaluate its field at the actual 3D sample location.
// Nested structures are composited in anatomical order.
const vertexShader=`
  attribute vec4 origin,extent,paint,shape;
  uniform vec4 plane;uniform vec3 u,v,centre;uniform float span;
  varying vec3 P;
  flat varying vec4 A,B,C,D;
  void main(){
    A=origin;B=extent;C=paint;D=shape;
    vec3 n=plane.xyz;
    vec3 center=shape.x>0.?mix(origin.xyz,extent.xyz,.5):origin.xyz;
    float d=dot(center,n)+plane.w;
    float r=origin.w;
    vec2 size=vec2(r);
    if(D.x>0.){
      vec3 h=(B.xyz-A.xyz)*.5;
      float pad=max(D.x,D.y)+11.;
      r=min(r,abs(dot(h,n))+pad);
      size=abs(vec2(dot(h,u),dot(h,v)))+pad;
    }else if(D.w<=0.&&C.w!=0.){
      // Tighten the projected support of long bones and muscle bundles.
      float factor=D.w<0.?1.4:1.03;
      mat2 rot=mat2(D.y,-D.z,D.z,D.y);
      vec3 scale=B.xyz*factor;
      r=min(r,length(vec3(rot*n.xy,n.z)*scale)+12.);
      size=min(size,vec2(length(vec3(rot*u.xy,u.z)*scale),length(vec3(rot*v.xy,v.z)*scale))+12.);
    }
    if(abs(d)>r){gl_Position=vec4(2.,2.,2.,1.);return;}
    P=center-n*d+u*position.x*size.x+v*position.y*size.y;
    gl_Position=vec4(2.*vec2(dot(P-centre,u),dot(P-centre,v))/span,0.,1.);
  }`
function noiseVolume(){
  const w=64,bytes=new Uint8Array(w**3*4)
  let rand=39813
  for(let i=0;i<bytes.length;i++){
    rand=(Math.imul(rand,1664525)+1013904223)>>>0
    bytes[i]=rand>>>24
  }
  const tex=new T.Data3DTexture(bytes,w,w,w)
  tex.magFilter=tex.minFilter=T.LinearFilter
  tex.wrapS=tex.wrapR=tex.wrapT=T.RepeatWrapping
  tex.needsUpdate=true
  return tex
}
async function volume(url,x,y,z){
  const res=await fetch(url)
  const bytes=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  if(bytes.byteLength!==x*y*z)throw Error('Unexpected scan dimensions')
  const tex=new T.Data3DTexture(new Uint8Array(bytes),x,y,z)
  tex.format=T.RedFormat
  tex.magFilter=tex.minFilter=T.LinearFilter
  tex.needsUpdate=true
  return tex
}
export async function createSection({mesh,sdf},plane){
  const group=new T.Group()
  group.scale.y=-1
  const clip=clipping(mesh,plane)
  group.add(clip.mask)
  group.exterior=clip.exterior
  const geo=new T.InstancedBufferGeometry()
  const quad=new T.PlaneGeometry(2,2)
  geo.setIndex(quad.index)
  geo.setAttribute('position',quad.attributes.position)
  const data=anatomy()
  for(const [name,arr] of Object.entries(data))
    geo.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(arr),4))
  geo.instanceCount=data.origin.length/4

  // The section is a material field in plane coordinates. Cache it while
  // orbiting. The final pass shades that field at the screen resolution.
  const [atlas,detail,skull,neural,marrow]=await Promise.all([
    ...[materialURL,detailURL].map(url=>new T.TextureLoader().loadAsync(url)),
    volume(skullURL,352,300,272),volume(neuralURL,176,160,144),volume(marrowURL,264,225,204)
  ])
  atlas.flipY=detail.flipY=false
  const profiles=new T.DataTexture(profileData(),1024,2*profileNames.length,T.RGBAFormat,T.FloatType)
  profiles.needsUpdate=true
  const targets=[704,1920].map(size=>new T.WebGLRenderTarget(size,size,{
    depthBuffer:true,minFilter:T.NearestFilter,magFilter:T.NearestFilter
  }))
  const u=new T.Vector3(),v=new T.Vector3(),centre=new T.Vector3()
  const noiseMap={value:noiseVolume()}
  const basis={u:{value:u},v:{value:v},centre:{value:centre},span:{value:1320},noiseMap,plane}
  group.textures={noiseMap,atlas:{value:atlas}}
  const layers={value:0}
  const compiler=new T.Scene()
  const fields=new T.Mesh(geo,new T.ShaderMaterial({
    uniforms:{...basis,layers,marrow:{value:marrow},skull:{value:skull},neural:{value:neural},skin:{value:sdf},profiles:{value:profiles},
      offset:{value:new T.Vector3(.5,.5,mid+.5)},
      dimensions:{value:new T.Vector3(nx,ny,nz)},pitch:{value:step}},
    vertexShader,fragmentShader:fieldShader,side:T.DoubleSide
  }))
  fields.frustumCulled=false
  compiler.add(fields)
  if(import.meta.env?.DEV)group.bake={compiler,fields,basis}
  const field={value:null}
  const panel=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{...basis,atlas:{value:atlas},detail:{value:detail},field},
    vertexShader:`
      varying vec2 coord;
      varying vec3 P;
      uniform vec3 u,v,centre;
      uniform float span;
      void main(){
        coord=uv;
        P=centre+(position.x*u+position.y*v)*span*.5;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);
      }`,fragmentShader:tissueShader,
    stencilWrite:true,stencilFunc:T.NotEqualStencilFunc,stencilRef:0,
    side:T.DoubleSide,depthTest:false,depthWrite:false
  }))
  panel.frustumCulled=false
  panel.renderOrder=2
  group.add(panel)
  const [preview,full]=targets
  const previous=new T.Vector4()
  const origin=new T.Vector3(),n=new T.Vector3()
  const cached=new T.Box2()
  let timer,settled=true

  // Crossing behind a fixed slice reverses the clipping half-space, but
  // the tissue samples are identical. Ignore roundoff from orbit controls.
  function sameSlice(p){
    const sign=n.dot(p)<0?-1:1
    return Math.abs(previous.w-sign*p.w)<1e-7 &&
      Math.abs(n.x-sign*p.x)<1e-10 && Math.abs(n.y-sign*p.y)<1e-10 &&
      Math.abs(n.z-sign*p.z)<1e-10
  }

  // The material buffer lives in the slice's own coordinates. Keep a
  // border for the relief shader and some extra space for camera motion.
  function footprint(camera){
    const whole=new T.Box2(new T.Vector2(-660,-660),new T.Vector2(660,660))
    if(camera.zoom<=1)return whole
    const view=camera.getWorldDirection(new T.Vector3())
    view.y=-view.y
    const nd=n.dot(view)
    if(Math.abs(nd)<.16)return whole
    const box=new T.Box2()
    for(const x of [-1,1])for(const y of [-1,1]){
      const q=new T.Vector3(x,y,0).unproject(camera)
      q.y=-q.y
      q.sub(origin)
      q.addScaledVector(view,-n.dot(q)/nd)
      box.expandByPoint(new T.Vector2(q.dot(u),q.dot(v)))
    }
    return box.expandByScalar(6).intersect(whole)
  }
  group.compileSlice=(renderer,camera,redraw,cut=0)=>{
    if(layers.value!==cut){
      layers.value=cut
      panel.material.depthTest=!!cut
      cached.makeEmpty()
    }
    camera.updateMatrixWorld()
    const moved=!sameSlice(plane.value)
    if(moved){
      cached.makeEmpty()
      previous.copy(plane.value)
      n.copy(previous)
      origin.set(450,477,0)
      origin.addScaledVector(n,-n.dot(origin)-previous.w)
      u.set(0,1,0)
      if(Math.abs(n.y)>.93)u.set(0,0,1)
      u.cross(n).normalize()
      v.crossVectors(n,u)
      settled=false
      clearTimeout(timer)
      timer=setTimeout(()=>{settled=true;redraw()},120)
    }
    // Only a moving plane gets a preview. A camera-only cache miss
    // renders directly at full resolution, without restarting the timer.
    const target=settled?full:preview
    const box=footprint(camera).intersect(clip.update(origin,u,v))
    if(box.isEmpty()){
      panel.visible=false
      return
    }
    panel.visible=true
    const size=box.getSize(new T.Vector2())
    const required=Math.max(size.x,size.y,16)
    if(field.value===target.texture && cached.containsBox(box) &&
        basis.span.value<=required*1.23)return

    const span=Math.min(1320,required*(camera.zoom<=1?1:1.14))
    const offset=box.getCenter(new T.Vector2())
    const limit=(1320-span)/2
    offset.clampScalar(-limit,limit)
    cached.setFromCenterAndSize(offset,new T.Vector2(span,span)).expandByScalar(1e-6)
    basis.span.value=span
    centre.copy(origin).addScaledVector(u,offset.x).addScaledVector(v,offset.y)
    renderer.setRenderTarget(target)
    renderer.render(compiler,camera)
    renderer.setRenderTarget(null)
    field.value=target.texture
    return target
  }
  return group
}
