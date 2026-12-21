import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {pose,clips} from '../motion.js'
import {weights,deform} from '../rig.js'
import {anatomy} from '../anatomy.js'

const p=new Float32Array(3*31*31*13)
for(let i=0;i<p.length/3;i++){
  p[i*3]=(i%31)*30
  p[i*3+1]=(Math.floor(i/31)%31)*30
  p[i*3+2]=(Math.floor(i/(31*31))-6)*30
}
const w=weights(p),out=new Float32Array(p.length)
deform(p,w,out,pose('Stand',0).joints)
for(let i=0;i<p.length;i++)assert(Math.abs(out[i]-p[i])<.012,'Bind pose must be neutral')
const data=anatomy()
const rigid=new Set(data.paint.filter((_,i)=>i%4===2).map(v=>v-1))
for(let j=0;j<20;j++)if(j!==15)assert(rigid.has(j),'Missing rigid segment '+j)

function paws(joints){
  return [5,8,18,19].map((j,i)=>new Vector3(i<2?346:843,869,(i%2?-1:1)*(i<2?110:102)).applyMatrix4(joints[j]))
}
for(const name of Object.keys(clips)){
  const start=pose(name,0),end=pose(name,1)
  const counts=new Set()
  start.joints.forEach((joint,i)=>{
    assert(joint.elements.every((n,k)=>Math.abs(n-end.joints[i].elements[k])<1e-7),name+' loop seam')
  })
  for(let i=0;i<240;i++){
    const {joints}=pose(name,i/240)
    assert.equal(joints.length,20)
    for(const transform of joints)assert(Math.abs(transform.determinant()-1)<1e-8,name+' joint scaling')
    const feet=paws(joints)
    assert(feet.every(v=>v.y<874),name+' paw below ground tolerance')
    counts.add(feet.filter(v=>v.y>=868).length)
  }
  if(name==='Walk')assert.deepEqual([...counts].sort(),[2,3])
  if(name==='Run')assert(counts.has(0)&&counts.has(2))
}
const airborne=paws(pose('Jump',.53).joints)
assert(airborne.every(p=>p.y<730))
const landing=paws(pose('Jump',.64).joints)
assert(landing[0].y>860&&landing[2].y<795)
console.log('Bind pose, 20 joint transforms, gait contacts, jump clearance and landing passed')

// The anterior chest wall must cover the sternum even when the head
// tilts up in a sit. The lateral lung must not follow the forearm.
const chest=new Float32Array([
  210,580,0,220,600,0,243,620,0,272,640,0,
  335,641,0,380,664,0,415,655,-15,390,501,88,390,501,-88
])
const bind=weights(chest),moving=new Float32Array(chest.length)
for(const name of Object.keys(clips))for(let i=0;i<120;i++){
  const {joints}=pose(name,i/120)
  deform(chest,bind,moving,joints)
  for(let j=0;j<chest.length;j+=3){
    const reference=new Vector3().fromArray(chest,j).applyMatrix4(joints[0])
    assert(reference.distanceTo(new Vector3().fromArray(moving,j))<.01,name+' displaced chest landmark '+j/3)
  }
}
console.log('Chest wall and lung landmarks stable through all clips')
