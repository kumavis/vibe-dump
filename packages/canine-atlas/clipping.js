import * as T from 'three'

// Use the very same skin triangles for the cut outline and the retained
// coat. Only intersected triangles contribute to the parity stencil.
// Joining every segment to a common point fills nested loops and holes
// without sorting contours or triangulating each limb separately.
export function clipping(mesh,plane){
  const skin=mesh.geometry
  let positions=skin.attributes.position.array
  const count=positions.length/3
  const faces=skin.index.array
  const kept=new T.BufferAttribute(new Uint32Array(faces.length),1).setUsage(T.DynamicDrawUsage)
  const distances=new Float64Array(count)
  const geom=new T.BufferGeometry()
  const mask=new T.Mesh(geom,new T.MeshBasicMaterial({
    side:T.DoubleSide,colorWrite:false,depthWrite:false,depthTest:false,
    stencilWrite:true,stencilFunc:T.AlwaysStencilFunc,stencilZPass:T.InvertStencilOp
  }))
  // Both the shell interior and the section cap need this stencil.
  mask.renderOrder=-1
  mask.frustumCulled=false
  let buffer=new Float32Array(8192*9)
  function install(){
    geom.setAttribute('position',new T.BufferAttribute(buffer,3).setUsage(T.DynamicDrawUsage))
  }
  install()
  function point(i,k,j){
    // Canonical ordering keeps shared endpoints bit-identical.
    if(i>k){const a=k;k=i;i=a}
    const t=distances[i]/(distances[i]-distances[k])
    for(let d=0;d<3;d++)buffer[j+d]=positions[3*i+d]*(1-t)+positions[3*k+d]*t
  }
  const last=new T.Vector4()
  const box=new T.Box2()
  function update(origin,u,v){
    const current=skin.userData.posed||skin.attributes.position.array
    if(last.equals(plane.value)&&current===positions&&!skin.userData.changed)return box
    positions=current
    skin.userData.changed=false
    last.copy(plane.value)
    const {x,y,z,w}=last
    for(let i=0,j=0;i<count;i++,j+=3){
      distances[i]=positions[j]*x+positions[j+1]*y+positions[j+2]*z+w
    }
    let len=0,m=0
    for(let i=0;i<faces.length;i+=3){
      const a=faces[i],b=faces[i+1],c=faces[i+2]
      const A=distances[a]>0,B=distances[b]>0,C=distances[c]>0
      if(A&&B&&C)continue
      kept.array[len++]=a;kept.array[len++]=b;kept.array[len++]=c
      if(!A&&!B&&!C)continue
      if(m===buffer.length){
        const old=buffer
        buffer=new Float32Array(old.length*2)
        buffer.set(old)
        geom.dispose()
        install()
      }
      const i0=A===B?c:A===C?b:a
      point(i0,i0===a?b:a,m+3)
      point(i0,i0===c?b:c,m+6)
      m+=9
    }
    box.makeEmpty()
    const d=new T.Vector3()
    for(let j=3;j<m;j+=9){
      d.fromArray(buffer,j).sub(origin)
      box.expandByPoint(new T.Vector2(d.dot(u),d.dot(v)))
      d.fromArray(buffer,j+3).sub(origin)
      box.expandByPoint(new T.Vector2(d.dot(u),d.dot(v)))
    }
    // A point near the middle keeps the stencil overdraw small.
    const mid=box.getCenter(new T.Vector2())
    d.copy(origin).addScaledVector(u,mid.x).addScaledVector(v,mid.y)
    for(let i=0;i<m;i+=9)d.toArray(buffer,i)
    geom.setDrawRange(0,m/3)
    upload(geom.attributes.position,m)
    skin.setIndex(kept)
    skin.setDrawRange(0,len)
    upload(kept,len)
    return box.expandByScalar(7)
  }
  function exterior(){
    if(skin.index!==kept)return
    skin.setIndex(original)
    skin.setDrawRange(0,faces.length)
    last.set(0,0,0,0)
  }
  const original=skin.index
  return {mask,update,exterior}
}
export function upload(attr,length){
  if(length===0)return
  attr.clearUpdateRanges()
  attr.addUpdateRange(0,length)
  attr.needsUpdate=true
}
