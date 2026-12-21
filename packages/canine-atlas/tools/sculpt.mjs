// Bake a narrow band signed distance field. The same field is used for
// surface extraction and measuring skin depth on the section.
import { writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { nx, ny, nz, mid, step, unitsPerCm } from '../grid.js'
const grid = new Float32Array(nx*ny*nz).fill(500)
const {sin,cos,min,max,abs,sqrt,pow} = Math
function brush(x,y,z,rx,ry,rz,k=10,angle=0,p=2,warp) {
  const a=angle*Math.PI/180,c=cos(a),s=sin(a)
  const rad=max(rx,ry,rz)+abs(k)+22
  const lo=(x)=>max(0,Math.floor((x-rad)/step))
  const hi=(x,n)=>min(n,Math.ceil((x+rad)/step))
  let band=abs(k)
  for(let l=lo(z);l<hi(z,mid);l++){
    let w=l*step-z
    if(abs(w)>rz+band+24)continue
    for(let j=lo(y);j<hi(y,ny);j++){
      let v=j*step-y
      for(let i=lo(x),t=i+nx*(j+ny*(l+mid));i<hi(x,nx);i++,t++){
        let u=i*step-x,b=(c*u+s*v)/rx,d=(c*v-s*u)/ry,e=w/rz
        if(warp) [b,d,e]=warp(b,d,e)
        const h=p===2?sqrt(b*b+d*d+e*e):pow(pow(abs(b),p)+pow(abs(d),p)+pow(abs(e),p),1/p)
        // First-order distance in the shell, bounded through the medial axis.
        const g=sqrt((b/rx)**2+(d/ry)**2+(e/rz)**2)
        const dist=(h-1)*min(min(rx,ry,rz)*2,(h+1e-5)/(g+1e-7))
        const old=grid[t]
        const blend=max(0,band-abs(old-dist))**2/(4*band)
        grid[t]=k>0?min(old,dist)-blend:max(old,-dist)+max(0,band-abs(old+dist))**2/(4*band)
      }
    }
  }
}
// Barrel chest, rising loin and tucked waist.
brush(395,500,0,192,171,145,12,1,2.23)
brush(539,477,0,203,136,119,64,-10)
brush(658,448,0,158,119,109,45,3,2.18)
brush(749,474,0,115,118,112,34,14)
brush(278,399,0,104,188,112,52,-26)
brush(267,351,0,113,141,113,30,-35)
brush(286,546,0,82,84,108,25)
brush(336,448,118,72,119,36,29,26)
brush(326,525,122,70,94,44,15,-36)
brush(371,557,123,68,110,40,19,9)
// Forelimb and paw.
brush(364,632,107,48,100,45,23,2)
brush(356,731,109,40,117,35,17,4)
brush(354,802,110,34,38,34,9)
brush(345,841,110,31,52,32,10,11)
function paw(x,y,z,scale){
  brush(x,y,z,38*scale,29,37*scale,10,3,2.5)
  for(let i=0;i<4;i++){
    const a=abs(i-1.5), toe=x-(40-a*9)*scale,off=z+(i-1.5)*19*scale
    brush(toe,y+6,off,(24-2*a)*scale,23-3*a,11.7*scale,4,7,2.4)
    brush(toe-20*scale,y+14,off,11,5.5,4.6,2,-40)
    brush(toe+2,y+22,off,13,5.5,8.2,3,0)
    if(i<3)brush(toe-3,y+4,off+9.5*scale,16,18,2.7,-3,12)
  }
}
paw(346,870,110,1)
// Pelvic limb, thigh, gastrocnemius, hock and metatarsals.
brush(775,536,84,91,129,67,26,19)
brush(763,594,92,83,107,61,19,-15)
brush(798,663,99,61,107,45,18,-35)
brush(847,736,101,33,39,29,11)
brush(847,794,102,26,80,23,14,1)
brush(842,847,102,26,46,28,11,7)
paw(843,870,102,.92)
brush(831,400,0,47,25,32,6,30)
brush(860,430,0,17,32,21,5,-11)
// Skull, masseters, jaw and deep-set lids
brush(184,272,0,104,102,114,25,0,2.35)
brush(115,274,75,26,20,24,12,20)
brush(185,315,66,80,70,50,18,-10)
brush(154,345,0,87,49,80,18,11)
brush(114,351,0,66,35,62,12,7)
brush(121,229,64,36,23,36,13,-13)
brush(95,258,72,14,13,21,-8)
brush(102,258,72,20,20,20,10)
// Flews, nasal folds and nose leather.
brush(83,319,0,47,44,73,14,-17)
brush(74,332,43,43,52,37,13,-23)
brush(81,277,24,14,35,26,6,-25)
brush(60,270,0,17,17,34,8,0,2.5)
brush(45,273,14,5,6,6,-2,20)
// Auricle with rolled rim, conchal bowl, antitragus
brush(247,157,94,31,97,49,11,9,2.25,
 (x,y,z)=>[x-1.18*z+.52*y*y+.10,y,z+.51*y])
brush(215,152,95,33,81,38,-5,9,2.1,
 (x,y,z)=>[x-1.18*z+.45*y*y,y,z+.51*y])
brush(235,210,94,18,25,23,6,15)
brush(226,218,97,12,17,13,-5)
// Short folds of the brow, nasal roll and lateral muzzle. Displace
// the distance field itself so the cut surface and the skin agree.
const bell=t=>Math.exp(-t*t)
for(let k=0;k<54;k++)for(let j=67;j<158;j++)for(let i=10;i<66;i++){
  const idx=i+nx*(j+ny*(k+mid)),x=i*step,y=j*step,z=k*step
  const brow=bell((x-95)/25)*bell((z-35)/36)
  const dy=y+.007*(z-26)**2+.3*(x-94)
  grid[idx]+=brow*(3.2*bell((dy-224)/3.2)-1.9*bell((dy-217)/5)+2.4*bell((dy-206)/3.8))
  const muzzle=bell((z-42)/19)*bell((x-64)/24)
  const roll=y-.48*(z-35)+.24*(x-64)
  grid[idx]+=muzzle*(3.4*bell((roll-266)/3.1)-2.9*bell((roll-257)/6.3))
  grid[idx]+=bell((z-67)/17)*bell((y-311)/34)*4.1*bell((x-83-.39*(y-296))/4)
}
let count=0
for(let k=0;k<mid;k++){
  const j=mid-k
  for(let i=0;i<nx*ny;i++){
    const index=i+(mid+k)*nx*ny
    if(grid[index]<0)count+=k?2:1
    if(k)grid[i+j*nx*ny]=grid[index]
  }
}
console.log('Enclosed volume',count*(step/unitsPerCm)**3/1000,'liters')
const data=Uint8Array.from(grid,d=>min(255,max(0,Math.round(d*8+127.5))))
writeFileSync('skin.bin',gzipSync(data,{level:9}))
