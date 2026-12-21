import {Vector3 as V, Matrix4 as M, Quaternion, Euler} from 'three'

// Model space is tailward, down, left. All poses map the standing dog
// to a new configuration, so repeating a cycle cannot accumulate drift.
export const clips={Stand:0,Walk:.79,Sit:3.8,Sniff:3.4,Scratch:3.8,Run:.38,Jump:2.28}
const pi=Math.PI,tau=2*pi,{sin,cos}=Math
const clamp=x=>Math.min(1,Math.max(0,x))
const mix=(a,b,t)=>a+(b-a)*t
function smooth(a,b,x){
  const t=clamp((x-a)/(b-a))
  return t*t*(3-2*t)
}
const point=(x,y,z=0)=>new V(x,y,z)
const transform=(m,p)=>p.clone().applyMatrix4(m)
function joint(p,target,rotation){
  const m=new M().makeRotationFromQuaternion(rotation)
  return m.setPosition(target.clone().sub(transform(m,p)))
}
function pivot(p,angle,dx=0,dy=0,dz=0,yaw=0,roll=0){
  return joint(p,p.clone().add(point(dx,dy,dz)),new Quaternion().setFromEuler(new Euler(roll,yaw,angle,'ZXY')))
}
function segment(a,b,A,B){
  const q=new Quaternion().setFromUnitVectors(b.clone().sub(a).normalize(),B.clone().sub(A).normalize())
  return joint(a,A,q)
}
// Solve a two-link chain in a plane through the shoulder/hip and wrist.
// Elbows point caudally, stifles cranially. Limit reach before extension.
function solve(a,b,c,A,C,rear,lateral){
  const d=C.clone().sub(A)
  const l=a.distanceTo(b),r=b.distanceTo(c)
  const len=Math.min(l+r-.3,Math.max(rear?88:102,d.length()))
  d.normalize()
  C.copy(A).addScaledVector(d,len)
  const along=(l*l-r*r+len*len)/(2*len)
  const pole=point(d.y,-d.x,lateral)
  // Lateral elbow clearance must not change either segment's length.
  pole.addScaledVector(d,-pole.dot(d)).normalize()
  return A.clone().addScaledVector(d,along).addScaledVector(pole,(rear?-1:1)*Math.sqrt(Math.max(0,l*l-along*along)))
}
// Linear stance on the moving ground, with matched velocity at toe-off
// and touchdown. The swing foot folds under the wrist before reaching.
function stride(phase,run,rear){
  const f=run?.235:.62,reach=run?149:108
  const t=clamp((phase-f)/(1-f))
  const lift=sin(pi*t)**2
  const dx=reach*(2*phase/f-1-2*smooth(0,1,t)/f)
  const angle=rear?(run?1.04:.49)*sin(pi*t)*sin(pi*(t-.32)):
    -.91*lift*sin(pi*(t+.24))
  return [dx,-lift*(run?(rear?125:146):75),angle]
}
function keys(rows,t){
  let i=1
  while(i<rows.length-1&&rows[i][0]<t)i++
  const [a,...u]=rows[i-1],[b,...v]=rows[i]
  return u.map((x,j)=>mix(x,v[j],smooth(a,b,t)))
}
// Front and rear paw paths relative to the tracking camera during a
// running jump. Times are fractions of the approach-to-recovery window.
const front=[
  [0,-92,0,0],[.14,37,-13,-.2],[.30,80,-214,-1.35],
  [.46,12,-306,-1.1],[.57,-133,-222,-.38],[.73,-148,0,0],[.86,35,0,0],[1,118,-109,-.91]
]
const hind=[
  [0,44,-156,-.32],[.14,-110,0,0],[.3,240,-65,-1.03],
  [.48,307,-293,-1.28],[.64,265,-390,-1.43],[.76,171,-277,-1.31],
  [.92,-102,-63,.42],[1,-145,0,0]
]
export function pose(name,phase){
  const running=name==='Run'||name==='Jump',walking=name==='Walk'
  const scratching=name==='Scratch'
  const stridePhase=(phase*(name==='Jump'?6:1))%1,angle=tau*stridePhase
  const sit=(name==='Sit'||scratching)?smooth(.01,.235,phase)*(1-smooth(.78,.998,phase)):0
  const scratch=scratching?smooth(.22,.336,phase)*(1-smooth(.68,.79,phase)):0
  const sniff=name==='Sniff'?smooth(0,.26,phase)*(1-smooth(.72,1,phase)):0
  const tap=sin(phase*tau*16),nose=sin(phase*tau*17)
  const leap=(phase-1/3)/.407
  const jump=name==='Jump'?smooth(0,.14,leap)*(1-smooth(.90,1,leap)):0
  const air=clamp((leap-.3)/.43)
  const height=4*air*(1-air)
  let dx=sit*31+sniff*23,dy=sit*46+sniff*122,tilt=sit*.61-sniff*.255
  let sway=0,flex=0
  if(walking){
    dy=14+6*sin(2*angle-.7)
    tilt=.028*cos(2*angle+.2)
    sway=11*sin(angle+.3)
  }
  if(running){
    dy=39+24*sin(angle-.25)
    tilt=.09*cos(angle+.47)
    flex=-.08*sin(angle+.35)
    if(name==='Jump'){
      // Track part of the dog's forward travel. The remaining travel
      // happens beneath the camera, as on a treadmill.
      dx=158*(smooth(.015,.28,phase)-2*smooth(.416,.63,phase)+smooth(.77,.99,phase))
      const [drop,pitch]=keys([[0,53,0],[.15,82,.09],[.3,8,.33],[.46,-24,.075],
        [.61,-7,-.26],[.735,33,-.36],[.837,100,-.14],[1,51,.05]],leap)
      dy=mix(dy,drop-163*height,jump)
      tilt=mix(tilt,pitch,jump)
      flex=mix(flex,-.08*height,jump)
    }
  }
  dx+=scratch*(11+3*tap)
  const world=pivot(point(386,459),tilt,dx,dy,sway-scratch*28)
  const back=world.clone().multiply(pivot(point(560,408),flex+.1*sit))
  const neckAngle=-.47*sit-.76*sniff+.056*scratch*tap+
    (running?-.27-.075*sin(angle):walking?-.072+.04*sin(2*angle):0)
  const neck=world.clone().multiply(pivot(point(343,392),neckAngle,-115*sniff,59*sniff,0,
    sniff*.17*sin(phase*tau*2)+scratch*.21,scratch*.22))
  const head=neck.clone().multiply(pivot(point(225,292),-.18*sit-.46*sniff+.018*sniff*nose+
    (running?-.06*cos(angle):0),0,0,0,.115*scratch,.15*scratch))
  const joints=[world,head,back]
  joints[15]=neck
  for(let i=0;i<4;i++){
    const rear=i>=2,s=i%2?-1:1,index=3+i*3
    const a=rear?point(764,482,75*s):point(294,500,112*s)
    const b=rear?point(730,608,96*s):point(370,609,110*s)
    const c=rear?point(843,750,102*s):point(351,789,110*s)
    const foot=rear?point(843,869,102*s):point(346,869,110*s)
    let x=0,y=0,z=0,pitch=0
    if(running||walking){
      const delay=running?[.085,0,.49,.584][i]:[.24,.74,0,.5][i]
      const t=(stridePhase+1-delay)%1
      ;[x,y,pitch]=stride(t,running,rear)
      if(jump){
        const [tx,ty,ta]=keys(rear?hind:front,leap+s*.015)
        x=mix(x,tx,jump);y=mix(y,ty,jump);pitch=mix(pitch,ta,jump)
      }
    }
    if(rear){
      y-=sit*10
      x-=sit*247
      pitch+=sit*1.39
      if(i===2&&scratch){
        x=mix(x,-403+tap*10,scratch)
        y=mix(y,-355+tap*32,scratch)
        pitch=mix(pitch,2.32-.18*tap,scratch)
        z=87*scratch
      }
    }else{
      x+=sniff*23
      z=s*sniff*33
    }
    const target=foot.clone().add(point(x+(name==='Jump'?dx:0),y,z))
    const offset=transform(pivot(foot,pitch),c).sub(foot)
    const C=target.clone().add(offset)
    let parent=back
    if(!rear){
      const swing=Math.max(-.43,Math.min(.43,-x*.0025))
      parent=world.clone().multiply(pivot(point(384,368),swing))
      joints[16+i]=parent
    }
    const A=transform(parent,a)
    let lateral=-s*(rear?.125:.025)-(i===2?scratch*1.2:0)
    if(!rear){
      // Estimate the elbow in rib coordinates. As it tucks alongside
      // the wide chest, the arm must swing around the ribs to recover.
      const probe=solve(a,b,c,A,C.clone(),false,0).applyMatrix4(world.clone().invert())
      const tuck=smooth(300,435,probe.x)*smooth(631,510,probe.y)
      lateral+=s*tuck*.63
      parent.elements[14]+=s*tuck*19
      A.z+=s*tuck*19
    }
    const B=solve(a,b,c,A,C,rear,lateral)
    joints[index]=segment(a,b,A,B)
    joints[index+1]=segment(b,c,B,C)
    joints[index+2]=pivot(c,pitch,C.x-c.x,C.y-c.y,C.z-c.z)
    if(rear){
      const curl=-1.34*sit*(i===2?1-scratch:1)
      joints[18+i-2]=joints[index+2].clone().multiply(pivot(point(843,855,102*s),curl))
    }
  }
  if(name==='Stand')for(const m of joints)m.identity()
  return {joints,dx,height:jump*height}
}
