import {profileNames, stations, sampleProfile, profileData} from '../contours.js'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
import { anatomy } from '../anatomy.js'
import { step,nx,ny,nz,mid,unitsPerCm } from '../grid.js'

const field=gunzipSync(readFileSync(new URL('../skin.bin',import.meta.url)))
assert.equal(field.length,nx*ny*nz)
let cells=0,floor=0,withers=Infinity
for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
  const index=x+nx*(y+ny*z)
  if(field[index]>=128)continue
  cells++
  if(!x||x===nx-1||!y||y===ny-1||!z||z===nz-1)throw Error('Open skin at edge of field')
  if(z===mid&&x*step===400)withers=Math.min(withers,y*step)
  floor=Math.max(floor,y*step)
}
const cm=n=>Number((n/unitsPerCm).toFixed(2))
const height=cm(floor-withers)
assert(height>=27&&height<=35)
const data=anatomy()
for(const a of Object.values(data)){
  assert(a.length===data.origin.length)
  assert(a.every(Number.isFinite))
}
const eggs=[]
for(let i=0;i<data.origin.length;i+=4){
  if(data.shape[i]!==0)continue
  const [x,y,z]=data.origin.slice(i,i+3)
  const [rx,ry,rz]=data.extent.slice(i,i+3)
  const kind=data.paint[i+3]
  eggs.push({x,y,z,rx,ry,rz,kind})
}
const kidneys=eggs.filter(e=>e.rx===47&&e.kind===14)
assert.equal(kidneys.length,2)
assert(kidneys.find(e=>e.z<0).x<kidneys.find(e=>e.z>0).x)
// Measure the fitted surfaces, independently of the shader's support bounds.
const viscera=gunzipSync(readFileSync(new URL('../viscera.bin',import.meta.url)))
assert.equal(viscera.length,288*168*168*4)
const bounds=Array.from({length:6},()=>[Infinity,-Infinity])
for(let i=0;i<viscera.length;i++){
  if(viscera[i]<128)continue
  const x=(i>>2)%288,y=Math.floor(i/1152)%168,z=Math.floor(i/(1152*168))
  assert(x&&x<287&&y&&y<167&&z&&z<167)
  const channel=i%4
  const id=channel===2&&x>144?(z<84?4:5):channel
  bounds[id][0]=Math.min(bounds[id][0],264+1.5*x)
  bounds[id][1]=Math.max(bounds[id][1],264+1.5*x)
}
const lengths=bounds.map(([lo,hi])=>cm(hi-lo+1.5))
assert(lengths.every(length=>length>3))
const renal=lengths.slice(4)
assert(renal.every(length=>length>=4.8&&length<=6.4))
assert(bounds[4][0]<bounds[5][0])
assert(bounds[2][1]<bounds[4][0])
const spine=eggs.filter(e=>e.kind===22&&e.rx===8.5)
assert.equal(spine.length,13)
const profiles=profileData()
assert(profiles.every(Number.isFinite))
for(const [i,name] of profileNames.entries()){
  const rows=stations[name]
  const layers=data.shape.filter((v,k)=>k%4===3&&v===i+1)
  assert.equal(layers.length,1)
  for(let j=1;j<rows.length;j++)assert(rows[j][0]>rows[j-1][0])
  for(let x=rows[0][0];x<=rows.at(-1)[0];x++){
    const [top,bottom,right,left]=sampleProfile(rows,x)
    assert(top<bottom&&right<left)
    const k=(i*2048+x)*4
    assert(Math.abs(profiles[k]+profiles[k+1]-bottom)<.001)
    assert(Math.abs(profiles[k+2]-profiles[k+3]-right)<.001)
    const cx=Math.round(x/step),cy=Math.round((top+bottom)/2/step),cz=mid+Math.round((left+right)/2/step)
    assert(field[cx+nx*(cy+ny*cz)]<128,name+' outside body')
  }
}
const rows=stations.pericardium
const heartX=(bounds[2][0]+bounds[2][1])/2
assert(heartX>spine[2].x&&heartX<spine[6].x)
const [t,b,r,l]=sampleProfile(rows,heartX)
assert(r+l>0)
const [a,z]=sampleProfile(stations.cavity,heartX)
assert(t>a&&b<=z)
console.log({heightCm:height,gridSpacingMm:10*step/unitsPerCm,
  enclosedLitres:cells*(step/unitsPerCm)**3/1000,
  renalLengthCm:renal,thoracicBodies:spine.length,
  cardiacCraniocaudalExtentCm:lengths[2],
  contours:profileNames.length,primitives:data.origin.length/4})

// Check the compressed data and tissue continuity across adjacent planes.
const scans=[['skull',352,300,272,70],['neural',176,160,144,92],['marrow',264,225,204,128]]
for(const [name,w,h,d,threshold] of scans){
  const bytes=gunzipSync(readFileSync(new URL('../'+name+'.bin',import.meta.url)))
  const stride=w*h
  assert.equal(bytes.length,stride*d)
  let overlap=0,left=0,right=0
  for(let i=stride*(d/2);i<stride*(d/2+1);i++){
    const a=bytes[i]>=threshold,b=bytes[i+stride]>=threshold
    left+=a;right+=b;overlap+=a&&b
  }
  const dice=2*overlap/(left+right)
  assert(dice>.60,name+' discontinuity')
  console.log(name,'adjacent central slice overlap',dice.toFixed(3))
}
assert.equal(data.paint.filter((v,i)=>i%4===3&&v===28).length,1)
assert(data.extent.every((v,i)=>i%4!==3||v<1020))
