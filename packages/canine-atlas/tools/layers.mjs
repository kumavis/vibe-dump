// Run against npm run dev. Set CHROME_PATH to override Playwright's browser.
import {chromium} from 'playwright'
import {gunzipSync,gzipSync} from 'node:zlib'
import {readFileSync,writeFileSync} from 'node:fs'
import {surface} from '../nets.js'
import * as T from 'three'

const grid={size:462,spacing:2,half:88}
const layers=[]
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,
  args:['--enable-unsafe-swiftshader','--enable-gpu','--ignore-gpu-blocklist']})
try{
  const page=await browser.newPage()
  page.on('console',m=>console.log(m.text()))
  await page.route('**/tools/probe.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}))
  await page.goto(new URL('/tools/probe.html',process.env.VIEWER_URL||'http://127.0.0.1:5173').href)
  await page.exposeFunction('collect',(bone,b64)=>{
    const data=gunzipSync(Buffer.from(b64,'base64'))
    layers.push(data)
    console.log(bone?'Bones':'Organs',new Set(data))
  })
  await page.evaluate(async grid=>(await import('./layer-fields.js')).sample(grid),grid)
}finally{await browser.close()}

// Quantize positions to 1/32 model unit. Surface nets visit adjacent
// cells in sequence, so most differences take just one byte.
const output=[]
function encode(id,geometry,shade){
  const positions=geometry.attributes.position.array,indices=geometry.index.array
  output.push(id,positions.length/3,indices.length)
  const data=new Uint8Array(positions.length*4+indices.length*4)
  let size=0
  function delta(x){
    let value=(x<<1)^(x>>31)
    while(value>127){data[size++]=128|(value&127);value>>>=7}
    data[size++]=value
  }
  for(let axis=0;axis<3;axis++){
    let previous=0
    for(let i=axis;i<positions.length;i+=3){
      const value=Math.round(positions[i]*32)
      delta(value-previous)
      previous=value
    }
  }
  // Each net quad consists of (a,b,c),(a,c,d).
  let last=0
  for(let i=0;i<indices.length;i+=6){
    const a=indices[i]
    delta(a-last)
    for(const j of [1,2,5])delta(a-indices[i+j])
    last=a
  }
  output.push(data.subarray(0,size),shade)
}
function extract(id,field,nx,ny,nz,step,offset,passes){
  const {positions,indices}=surface(field,nx,ny,nz,step,0)
  const geom=new T.BufferGeometry()
  const attr=new T.Float32BufferAttribute(positions,3)
  const p=attr.array
  geom.setAttribute('position',attr)
  geom.setIndex(indices)
  const sum=new Float32Array(p.length),degree=new Uint16Array(attr.count)
  for(const i of indices)degree[i]++
  // Relax the voxel stair steps with a weighted neighbour average.
  for(let n=0;n<passes;n++){
    sum.fill(0)
    for(let i=0;i<indices.length;i+=3){
      for(let j=0;j<3;j++){
        const a=3*indices[i+j],b=3*indices[i+(j+1)%3]
        for(let k=0;k<3;k++)sum[a+k]+=p[b+k]
      }
    }
    for(let i=0;i<p.length;i++)p[i]+=.52*(sum[i]/degree[Math.floor(i/3)]-p[i])
  }
  geom.computeVertexNormals()
  // Ambient visibility sampled in concentric shells. Compute it per
  // structure so removing the skeleton never leaves rib shadows in air.
  const shade=new Uint8Array(attr.count),norm=geom.attributes.normal.array
  const dirs=Array.from({length:48},(_,i)=>{
    const z=(i+.5)/24-1,r=Math.sqrt(1-z*z)
    return [Math.sin(2.4*i)*r,Math.cos(2.4*i)*r,z]
  })
  for(let i=0;i<p.length;i+=3){
    const x=p[i]/step,y=p[i+1]/step,z=p[i+2]/step
    let occ=0,total=.001
    for(const [dx,dy,dz] of dirs){
      const w=dx*norm[i]+dy*norm[i+1]+dz*norm[i+2]
      if(w<=0)continue
      total+=w
      for(let r=2;r<=32;r*=2){
        const a=Math.round(x+dx*r),b=Math.round(y+dy*r),c=Math.round(z+dz*r)
        if(a<0||b<0||c<0||a>=nx||b>=ny||c>=nz)break
        if(field[a+nx*(b+ny*c)]<128){occ+=w*(1-r/45);break}
      }
    }
    shade[i/3]=Math.round(255*(1-occ/total))
    for(let j=0;j<3;j++)p[i+j]+=offset[j]
  }
  console.log(id,attr.count)
  encode(id,geom,shade)
}
const {size,half,spacing}=grid
for(const labels of layers){
  const bounds=new Map()
  for(let i=0;i<labels.length;i++){
    const id=labels[i]
    if(id<2||id===3)continue
    const x=i%size,y=Math.floor(i/size)%size,z=Math.floor(i/(size*size))
    if(!bounds.has(id))bounds.set(id,[size,size,size,0,0,0])
    const b=bounds.get(id)
    b[0]=Math.min(x,b[0]);b[1]=Math.min(y,b[1]);b[2]=Math.min(z,b[2])
    b[3]=Math.max(x,b[3]);b[4]=Math.max(y,b[4]);b[5]=Math.max(z,b[5])
  }
  for(const [id,[x,y,z,X,Y,Z]] of bounds){
    const w=X-x+3,h=Y-y+3,d=Z-z+3
    const f=new Uint8Array(w*h*d).fill(255)
    for(let k=0;k<d-2;k++)for(let j=0;j<h-2;j++){
      const base=x+size*(y+j+size*(k+z)),target=1+w*(j+1+h*(k+1))
      for(let i=0;i<w-2;i++)if(labels[base+i]===id)f[target+i]=0
    }
    extract(id,f,w,h,d,spacing,[x-1,y-1,z-1-half].map(v=>v*spacing),id===2||id>=32?4:6)
  }
}
function scan(name){return gunzipSync(readFileSync(new URL('../'+name+'.bin',import.meta.url)))}
// Downsample the registered scans for the interactive outer shell only.
// Pool dense cortical bone to keep thin plates from becoming perforated.
function resample(name,id,w,h,d,t,offset){
  const src=scan(name)
  const nx=w/2,ny=h/2,nz=d/2
  const out=new Uint8Array(nx*ny*nz).fill(255)
  for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){
    let sum=0,peak=0
    for(let i=0;i<8;i++){
      const v=src[2*x+(i&1)+w*(2*y+((i>>1)&1)+h*(2*z+(i>>2)))]
      sum+=v
      peak=Math.max(v,peak)
    }
    const value=id===28?.4*peak+.6*sum/8:sum/8
    out[x+nx*(y+z*ny)]=Math.min(255,Math.max(0,127+t-value))
  }
  extract(id,out,nx,ny,nz,1.5,offset.map(x=>x+.375),2)
}
resample('skull',28,352,300,272,70,[24,165,-102])
resample('neural',6,176,160,144,92,[126,189,-54])
const chunks=output.map(item=>typeof item==='number'?Buffer.from(Uint32Array.of(item).buffer):item)
writeFileSync(new URL('../layers.bin',import.meta.url),gzipSync(Buffer.concat(chunks),{level:9}))
