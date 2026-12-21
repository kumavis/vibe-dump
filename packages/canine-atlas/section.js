import {createCage} from './cage'
import {weights,deform,rigShader} from './rig'
import {clipping} from './clipping'
import * as T from 'three'
import { anatomy } from './anatomy'
import { nx,ny,nz,mid,step } from './grid'
import { profileData,profileNames } from './contours'
import visceraURL from './viscera.bin?url'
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
const vertexShader=rigShader+`
  attribute vec4 origin,extent,paint,shape;
  uniform vec4 plane;uniform vec3 u,v,centre;uniform float span;
  varying vec3 worldSample;
  flat varying vec4 A,B,C,D;
  void main(){
    A=origin;B=extent;C=paint;D=shape;
    vec3 n=plane.xyz;
    vec3 center=shape.x>0.?mix(origin.xyz,extent.xyz,.5):origin.xyz;
    bool rigid=animated&&C.b>0.;
    mat4 bone=mat4(1.);
    if(animated){
      bone=rigid?joints[int(C.b)-1]:skinMatrix();
      center=(bone*vec4(center,1.)).xyz;
    }
    float d=dot(center,n)+plane.w;
    float r=origin.w;
    vec2 size=vec2(r);
    if(animated){
      // Conservative support for primitives spanning several joints.
      r=r*1.19+11.;
      size=vec2(r);
    }else if(D.x>0.){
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
    worldSample=center-n*d+u*position.x*size.x+v*position.y*size.y;
    gl_Position=vec4(2.*vec2(dot(worldSample-centre,u),dot(worldSample-centre,v))/span,0.,1.);
    if(rigid)worldSample=transpose(mat3(bone))*(worldSample-bone[3].xyz);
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
async function volume(url,x,y,z,channels=1){
  const res=await fetch(url)
  const bytes=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  if(bytes.byteLength!==x*y*z*channels)throw Error('Unexpected scan dimensions')
  const tex=new T.Data3DTexture(new Uint8Array(bytes),x,y,z)
  tex.format=channels===4?T.RGBAFormat:T.RedFormat
  tex.magFilter=tex.minFilter=T.LinearFilter
  tex.needsUpdate=true
  return tex
}
export async function createSection({mesh,sdf,rig},plane){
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

  const centers=new Float32Array(geo.instanceCount*3)
  for(let i=0;i<geo.instanceCount;i++)for(let k=0;k<3;k++){
    const j=i*4+k
    centers[i*3+k]=data.shape[i*4]>0?(data.origin[j]+data.extent[j])*.5:data.origin[j]
  }
  geo.setAttribute('binding',new T.InstancedBufferAttribute(weights(centers),4))
  // The section is a material field in plane coordinates. Cache it while
  // orbiting. The final pass shades that field at the screen resolution.
  const [atlas,detail,skull,neural,marrow,viscera]=await Promise.all([
    ...[materialURL,detailURL].map(url=>new T.TextureLoader().loadAsync(url)),
    volume(skullURL,352,300,272),volume(neuralURL,176,160,144),volume(marrowURL,264,225,204),
    volume(visceraURL,288,168,168,4)
  ])
  atlas.flipY=detail.flipY=false
  const profiles=new T.DataTexture(profileData(),1024,2*profileNames.length,T.RGBAFormat,T.FloatType)
  profiles.needsUpdate=true
  const targets=[704,1920].map(size=>new T.WebGLRenderTarget(size,size,{
    depthBuffer:true,minFilter:T.NearestFilter,magFilter:T.NearestFilter
  }))
  const u=new T.Vector3(),v=new T.Vector3(),centre=new T.Vector3()
  const noiseMap={value:noiseVolume()}
  const basis={...rig.uniforms,restMap:{value:null},u:{value:u},v:{value:v},centre:{value:centre},span:{value:1320},noiseMap,plane}
  group.textures={noiseMap,atlas:{value:atlas}}
  const layers={value:0}
  const compiler=new T.Scene()
  const fields=new T.Mesh(geo,new T.ShaderMaterial({
    uniforms:{...basis,layers,viscera:{value:viscera},marrow:{value:marrow},skull:{value:skull},neural:{value:neural},skin:{value:sdf},profiles:{value:profiles},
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
      varying vec3 samplePosition;
      uniform vec3 u,v,centre;
      uniform float span;
      void main(){
        coord=uv;
        samplePosition=centre+(position.x*u+position.y*v)*span*.5;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(samplePosition,1.);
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
  function footprint(camera,radius){
    const whole=new T.Box2(new T.Vector2(-radius,-radius),new T.Vector2(radius,radius))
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
  const skin=mesh.geometry
  let poseBuffer,renderCage,previousFrame
  group.poseSkin=()=>{
    if(!group.frame){skin.userData.posed=null;return}
    if(previousFrame===group.frame&&skin.userData.posed)return
    const p=skin.attributes.position.array
    poseBuffer??=new Float32Array(p.length)
    deform(p,skin.attributes.binding.array,poseBuffer,group.frame.joints)
    skin.userData.posed=poseBuffer
    skin.userData.changed=true
  }
  group.compileSlice=(renderer,camera,redraw,cut=0)=>{
    if(layers.value!==cut){
      layers.value=cut
      panel.material.depthTest=!!cut
      cached.makeEmpty()
    }
    camera.updateMatrixWorld()
    const moved=!sameSlice(plane.value)||previousFrame!==group.frame
    previousFrame=group.frame
    if(moved){
      cached.makeEmpty()
      previous.copy(plane.value)
      n.copy(previous)
      origin.set(450+(group.frame?.dx||0),477,0)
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
    // Extended hind paws can travel beyond the standing atlas bounds.
    const radius=group.frame?860:660
    const box=footprint(camera,radius).intersect(clip.update(origin,u,v))
    if(box.isEmpty()){
      panel.visible=false
      return
    }
    panel.visible=true
    const size=box.getSize(new T.Vector2())
    const required=Math.max(size.x,size.y,16)
    if(field.value===target.texture && cached.containsBox(box) &&
        basis.span.value<=required*1.23)return

    const span=Math.min(2*radius,required*(camera.zoom<=1?1:1.14))
    const offset=box.getCenter(new T.Vector2())
    const limit=radius-span/2
    offset.clampScalar(-limit,limit)
    cached.setFromCenterAndSize(offset,new T.Vector2(span,span)).expandByScalar(1e-6)
    basis.span.value=span
    centre.copy(origin).addScaledVector(u,offset.x).addScaledVector(v,offset.y)
    if(group.frame){
      renderCage??=createCage(basis,fields.material.uniforms)
      basis.restMap.value=renderCage(renderer,camera,target.width,group.frame.joints)
    }
    renderer.setRenderTarget(target)
    renderer.render(compiler,camera)
    renderer.setRenderTarget(null)
    field.value=target.texture
    return target
  }
  return group
}
