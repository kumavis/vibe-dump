import * as T from 'three'

// Up to four weights per sample. The integer part identifies the
// joint, the fractional part is half its weight. The GPU and the
// sectioner consume the same packed coefficients.
function fade(a,b,x){
  const t=Math.min(1,Math.max(0,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
export function weights(p){
  const w=new Float32Array(p.length/3*4)
  const values=new Float32Array(20)
  for(let i=0,k=0;i<p.length;i+=3,k+=4){
    const x=p[i],y=p[i+1],z=Math.abs(p[i+2]),side=p[i+2]<0?1:0
    const rear=x>560
    const j=3+side*3+(rear?6:0)
    // Distal limbs are wholly articulated. Feather the upper limbs into
    // the trunk at the axilla and groin, preserving the midline ribs.
    // The forelegs sit on either side of a deep brisket. Even below
    // the elbow the midline is chest wall, never part of the forearm.
    // Narrow the protected rib envelope toward the inlet and sternum.
    const width=70+31*fade(282,400,x)-16*fade(556,649,y)
    const upper=fade(440,547,y)*fade(width,width+43,z)*fade(468,382,x)
    const axilla=fade(42,104,z)
    const distal=fade(652-56*axilla,711-42*axilla,y)*fade(465,410,x)*fade(30,68,z)
    const limb=rear?
      fade(433,540,y)*fade(17,79,z)*fade(670,731,x)+fade(566,682,y)*fade(601,708,x)*(1-fade(17,79,z)*fade(670,731,x)):
      upper+(1-upper)*distal
    const lower=fade(578,640,y),paw=rear?fade(722,783,y):fade(761,815,y)
    const blade=rear?0:fade(99,133,z)*fade(433,370,x)*fade(312,390,y)*(1-fade(461,539,y))
    const skull=fade(304,223,x+.52*(y-284))
    // Blend the throat into the chest before reaching the sternum.
    // Otherwise lifting the head folds the skin behind the first sternebra.
    const throat=1-fade(375,565,y)
    const neck=throat*fade(363,259,x+.25*(y-350))*(1-fade(259,320,x)*fade(360,455,y))
    const back=fade(470,686,x)
    const tissue=(1-limb)*(1-blade)
    const trunk=tissue*(1-skull)*(1-neck)
    values.fill(0)
    values[0]=trunk*(1-back)
    values[1]=tissue*skull
    values[2]=trunk*back
    values[15]=tissue*(1-skull)*neck
    values[16+side]=blade*(1-limb)
    values[j]=limb*(1-lower)
    values[j+1]=limb*lower*(1-paw)
    const toe=rear?fade(841,865,y):0
    values[j+2]=limb*paw*(1-toe)
    values[18+side]=limb*paw*toe
    let sum=0,n=0
    for(let h=0;h<20;h++){
      if(values[h]===0)continue
      if(n<4){w[k+n++]=h;sum+=values[h]}
      else{
        let min=k
        for(let l=k+1;l<k+4;l++)if(values[w[l]]<values[w[min]])min=l
        if(values[h]>values[w[min]]){
          sum+=values[h]-values[w[min]]
          w[min]=h
        }
      }
    }
    for(let h=k;h<k+n;h++)w[h]+=.5*values[w[h]]/sum
  }
  return w
}
export function deform(src,w,out,joints){
  const m=joints.map(j=>j.elements)
  for(let i=0,k=0;i<src.length;i+=3,k+=4){
    const x=src[i],y=src[i+1],z=src[i+2]
    let X=0,Y=0,Z=0
    for(let h=k;h<k+4;h++){
      const j=w[h]|0,t=2*(w[h]-j)
      if(!t)continue
      const a=m[j]
      X+=t*(a[0]*x+a[4]*y+a[8]*z+a[12])
      Y+=t*(a[1]*x+a[5]*y+a[9]*z+a[13])
      Z+=t*(a[2]*x+a[6]*y+a[10]*z+a[14])
    }
    out[i]=X;out[i+1]=Y;out[i+2]=Z
  }
}
export const rigShader=`
  uniform mat4 joints[20];
  uniform bool animated;
  attribute vec4 binding;
  varying vec3 posed;
  mat4 skinMatrix(){
    if(!animated)return mat4(1.);
    ivec4 b=ivec4(binding);
    vec4 w=2.*fract(binding);
    return joints[b.x]*w.x+joints[b.y]*w.y+joints[b.z]*w.z+joints[b.w]*w.w;
  }
`
export function makeRig(){
  const uniforms={animated:{value:false},joints:{value:Array.from({length:20},()=>new T.Matrix4())}}
  function bind(root){
    root.traverse(mesh=>{
      if(!mesh.geometry)return
      mesh.frustumCulled=false
      const g=mesh.geometry
      if(!g.attributes.binding){
        let w
        if(g.userData.rigid!=null){
          w=new Float32Array(g.attributes.position.count*4)
          for(let i=0;i<w.length;i+=4)w[i]=g.userData.rigid+.5
        }else w=weights(g.attributes.position.array)
        g.setAttribute('binding',new T.BufferAttribute(w,4))
      }
      Object.assign(mesh.material.uniforms,uniforms)
    })
  }
  return {uniforms,bind,set(pose){
    uniforms.animated.value=!!pose
    if(pose)uniforms.joints.value=pose.joints
  }}
}
