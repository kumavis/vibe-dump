import assert from 'node:assert/strict'
import * as T from 'three'
import {clipping} from '../clipping.js'

// A closed torus with a central hole. Every non-degenerate intersection
// should have a paired endpoint and survive reversal of the plane.
import {mergeVertices} from "three/addons/utils/BufferGeometryUtils.js"
const raw=new T.TorusGeometry(75,17,32,80)
raw.deleteAttribute("uv")
raw.deleteAttribute("normal")
const g=mergeVertices(raw)
const plane={value:new T.Vector4()}
const original=g.index
const cut=clipping({geometry:g},plane)
const geom=cut.mask.geometry
let checks=0
for(let i=0;i<60;i++){
  const n=new T.Vector3(Math.cos(i*.8),Math.sin(i*.8),Math.sin(.17*i)).normalize()
  const u=new T.Vector3(0,0,1).cross(n).normalize()
  const v=n.clone().cross(u)
  const o=n.clone().multiplyScalar(7.3+6*Math.sin(3*i))
  let old
  for(const sign of [1,-1]){
    plane.value.set(...n,-n.dot(o)).multiplyScalar(sign)
    const box=cut.update(o,u,v)
    assert(!box.isEmpty())
    const count=geom.drawRange.count
    assert(count>0)
    const p=geom.attributes.position.array
    const parity=new Set()
    for(let j=0;j<count;j++){
      const q=new T.Vector3().fromArray(p,j*3)
      assert(Math.abs(q.dot(n)-o.dot(n))<1e-4)
      if(j%3===0)continue
      const key=q.toArray().join(',')
      if(parity.has(key))parity.delete(key)
      else parity.add(key)
    }
    assert.equal(parity.size,0)
    if(old)assert.equal(old,count)
    old=count
    checks++
  }
}
cut.exterior()
assert.equal(g.index,original)
assert.equal(g.drawRange.count,original.count)
console.log(checks,'closed contour and orientation checks')
