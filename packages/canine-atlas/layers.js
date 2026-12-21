import {rigShader} from './rig'
import * as T from 'three'
import layersURL from './layers.bin?url'
import shader from './layers.glsl?raw'

const colours={
  2:0xefdaba,28:0xf3dfc1,4:0xd47b77,5:0x8a3632,6:0xe4b4a4,8:0xd98c75,
  9:0xaa4239,10:0xce3830,11:0x733645,12:0xdc9981,14:0x9e4133,16:0x88313c,
  17:0xdaba9d,20:0xf2ae8d,21:0x938243,24:0xeed8aa,25:0x55392d
}
function material(id,plane,textures){
  return new T.ShaderMaterial({
    uniforms:{...textures,plane,id:{value:id},base:{value:new T.Color().setHex(colours[id]||0x894b41,T.LinearSRGBColorSpace)}},
    vertexShader:rigShader+`
      attribute float openness;
      varying vec3 P,N;
      varying float light;
      void main(){
        mat4 joint=skinMatrix();
        P=position;N=mat3(joint)*normal;light=openness;
        posed=(joint*vec4(P,1.)).xyz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(posed,1.);
      }`,fragmentShader:shader,
    side:id===0?T.BackSide:T.FrontSide
  })
}

// Delta-coded positions and surface-net quads. Unpack only on first use.
function decode(buffer,add){
  const bytes=new Uint8Array(buffer),view=new DataView(buffer)
  let pos=0
  function count(){const n=view.getUint32(pos,true);pos+=4;return n}
  function delta(){
    let x=0,s=0,b
    do{b=bytes[pos++];x|=(b&127)<<s;s+=7}while(b&128)
    return (x>>>1)^-(x&1)
  }
  while(pos<bytes.length){
    const id=count(),n=count(),m=count()
    const p=new Float32Array(n*3),indices=new Uint32Array(m)
    for(let j=0;j<3;j++){
      let x=0
      for(let i=j;i<p.length;i+=3)p[i]=(x+=delta())/32
    }
    let a=0
    for(let i=0;i<m;i+=6){
      a+=delta()
      indices[i]=indices[i+3]=a
      indices[i+1]=a-delta()
      indices[i+2]=indices[i+4]=a-delta()
      indices[i+5]=a-delta()
    }
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.BufferAttribute(p,3))
    geometry.setAttribute('openness',new T.BufferAttribute(bytes.slice(pos,pos+n),1,true))
    pos+=n
    geometry.setIndex(new T.BufferAttribute(indices,1))
    geometry.computeVertexNormals()
    add(id,geometry)
  }
}

export async function loadLayers(dog,section,plane){
  const response=await fetch(layersURL)
  const buffer=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const body=new T.Group()
  body.scale.y=-1
  const bones=new T.Group(),organs=new T.Group()
  // On the retained side only show anatomy through the opening. An
  // articulated bone crossing the coat elsewhere must stay hidden.
  // Whole layers also draw the exposed side, sharing the same buffers.
  const exposedBones=new T.Group(),exposedOrgans=new T.Group()
  const inverse={value:new T.Vector4()}
  const lining=new T.Mesh(dog.mesh.geometry,material(0,plane,section.textures))
  body.add(lining,bones,organs,exposedBones,exposedOrgans)
  const cutting=[null,{value:new T.Vector4()},{value:new T.Vector4()}]
  decode(buffer,(id,geometry)=>{
    const bone=id===2||id===28||id>=32
    if(id>=32||id===28||id===6)geometry.userData.rigid=id>=32?id-32:1
    const kind=id>=32?2:id
    const inside=material(kind,cutting[bone?1:2],section.textures)
    inside.stencilFunc=T.NotEqualStencilFunc
    inside.stencilRef=0
    const exposed=material(kind,inverse,section.textures)
    const group=bone?bones:organs,other=bone?exposedBones:exposedOrgans
    group.add(new T.Mesh(geometry,inside))
    other.add(new T.Mesh(geometry,exposed))
  })
  body.update=([skin,skeleton,viscera])=>{
    const shell=skin==='Cut'
    lining.visible=shell
    inverse.value.copy(plane.value).multiplyScalar(-1)
    for(const [group,other,uniform,state] of [
      [bones,exposedBones,cutting[1],skeleton],
      [organs,exposedOrgans,cutting[2],viscera]
    ]){
      group.visible=state!=='Off'
      other.visible=shell&&state==='Whole'
      if(shell||state==='Cut')uniform.value.copy(plane.value)
      else uniform.value.set(0,0,0,-1)
      for(const mesh of group.children)mesh.material.stencilWrite=shell
    }
  }
  dog.rig.bind(body)
  return body
}
