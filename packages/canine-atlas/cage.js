import * as T from 'three'
import {weights,deform} from './rig.js'
import {upload} from './clipping.js'

// Slice a deforming tetrahedral lattice. Each crossing stores both the
// position on the current plane and its location in the standing atlas.
// This inverse map is shared by the tissue classifier and shading pass.
export function createCage(basis,skin){
  const step=16,nx=60,ny=61,nz=27,slab=nx*ny
  const bind=new Float32Array(3*slab*nz),posed=new Float32Array(bind.length)
  const distances=new Float32Array(slab*nz)
  for(let z=0,i=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
    bind[i++]=x*step-16
    bind[i++]=y*step-16
    bind[i++]=(z-13)*step
  }
  const binding=weights(bind)
  const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,
    minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  const geometry=new T.BufferGeometry()
  let capacity=90000,count=0
  function allocate(){
    for(const name of ['position','source']){
      const data=new Float32Array(3*capacity)
      if(geometry.attributes[name])data.set(geometry.attributes[name].array)
      geometry.setAttribute(name,new T.BufferAttribute(data,3).setUsage(T.DynamicDrawUsage))
    }
  }
  allocate()
  const scene=new T.Scene()
  const cut=new T.Mesh(geometry,new T.ShaderMaterial({
    uniforms:{...basis,...skin},side:T.DoubleSide,
    vertexShader:`
      attribute vec3 source;
      varying vec3 rest;
      uniform vec3 u,v,centre;
      uniform float span;
      void main(){
        rest=source;
        vec3 q=position-centre;
        gl_Position=vec4(2.*vec2(dot(q,u),dot(q,v))/span,0.,1.);
      }`,
    fragmentShader:`
      precision highp sampler3D;
      uniform sampler3D skin;
      uniform vec3 dimensions,offset;
      uniform float pitch;
      varying vec3 rest;
      void main(){
        // At a fold prefer the sample deeper inside the dog.
        float depth=texture(skin,(rest/pitch+offset)/dimensions).r;
        // Keep the chest wall continuous when a swinging forearm
        // and the rib cage both cover a sample in the posed lattice.
        float chest=smoothstep(275.,340.,rest.x)*(1.-smoothstep(510.,550.,rest.x))
          *(1.-smoothstep(580.,635.,rest.y))*(1.-smoothstep(94.,115.,abs(rest.z)));
        gl_FragDepth=depth*.7+.3*(1.-chest);
        gl_FragColor=vec4(rest-vec3(450.,460.,0.),1.);
      }`
  }))
  cut.frustumCulled=false
  scene.add(cut)
  function cross(i,j){
    if(j<i){const tmp=i;i=j;j=tmp}
    const t=distances[i]/(distances[i]-distances[j])
    const a=geometry.attributes.position.array,b=geometry.attributes.source.array
    for(let h=0;h<3;h++){
      const u=3*i+h,v=3*j+h
      a[count]=posed[u]+t*(posed[v]-posed[u])
      b[count++]=bind[u]+t*(bind[v]-bind[u])
    }
  }
  const front=new Int32Array(4),back=new Int32Array(4)
  function tetra(i,j,k,l){
    let f=0,b=0
    if(distances[i]>0)front[f++]=i;else back[b++]=i
    if(distances[j]>0)front[f++]=j;else back[b++]=j
    if(distances[k]>0)front[f++]=k;else back[b++]=k
    if(distances[l]>0)front[f++]=l;else back[b++]=l
    if(!f||!b)return
    if(count+18>capacity*3){capacity*=2;geometry.dispose();allocate()}
    if(f===2){
      cross(front[0],back[0]);cross(front[0],back[1]);cross(front[1],back[1])
      cross(front[1],back[1]);cross(front[1],back[0]);cross(front[0],back[0])
    }else{
      const m=f===1?front[0]:back[0],r=f===1?back:front
      cross(m,r[0]);cross(m,r[1]);cross(m,r[2])
    }
  }
  function slice(joints){
    count=0
    deform(bind,binding,posed,joints)
    const {x,y,z,w}=basis.plane.value
    for(let i=0,j=0;i<distances.length;i++,j+=3)
      distances[i]=x*posed[j]+y*posed[j+1]+z*posed[j+2]+w
    const side=new Uint8Array(distances.length)
    for(let i=0;i<side.length;i++)side[i]=distances[i]>0
    for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
      const a=i+nx*j+slab*k,b=a+1,c=a+nx,d=c+1,e=a+slab,f=e+1,g=e+nx,h=g+1
      const s=side[a]
      if(s===side[b]&&s===side[c]&&s===side[d]&&s===side[e]&&s===side[f]&&s===side[g]&&s===side[h])continue
      tetra(a,b,d,h);tetra(a,d,c,h);tetra(a,c,g,h)
      tetra(a,g,e,h);tetra(a,e,f,h);tetra(a,f,b,h)
    }
    geometry.setDrawRange(0,count/3)
    for(const attr of Object.values(geometry.attributes))upload(attr,count)
  }
  return (renderer,camera,size,joints)=>{
    slice(joints)
    target.setSize(size,size)
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    return target.texture
  }
}
