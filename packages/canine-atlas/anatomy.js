import {profileNames,stations} from './contours.js'
import {Vector3,CatmullRomCurve3} from 'three'

// Shape coordinates use the same landmarks as the sculpt. An ellipsoid
// takes three semiaxes and an in-plane rotation in degrees. Sweeps use
// interpolated radii. Wall and lumen passes keep tube joints continuous.
export function anatomy(){
  const data={origin:[],extent:[],shape:[],paint:[]}
  const muscle=[1,0xbc4e40],deep=[1,0x973329],light=[1,0xd57559]
  const bone=[2,0xffecd0],fat=[3,0xeec18b],cart=[17,0xfee4bf]
  const wall=[8,0xdb8864],air=[7,0x331519],blood=[10,0x630e13],vein=[11,0x46212a]
  // paint.g identifies the whole surface independently of the cut material
  // (for example, the wall and lumen belong to the same vessel).
  let layer=0,system=0,outer=0,rigid=-1
  function loft(material,name){
    layer++
    const rows=stations[name]
    const x=(rows[0][0]+rows.at(-1)[0])/2
    const y=(Math.min(...rows.map(r=>r[1]))+Math.max(...rows.map(r=>r[2])))/2
    const r=Math.max(...rows.flatMap(([dx,t,b,l,h,skew=0])=>[
      Math.hypot(dx-x,Math.max(y-t,b-y),Math.max(Math.abs(l),Math.abs(h))+Math.abs(skew))
    ]))
    add(material,[x,y,0,r+18],[1,1,1,0],[0,1,0,profileNames.indexOf(name)+1])
  }
  function add([kind,hex],a,b,s){
    data.origin.push(...a)
    b[3]=layer
    data.extent.push(...b)
    data.shape.push(...s)
    const surface=outer || (system===2 ? (kind===24?24:2)
      : system===1 ? (kind===1||kind===3||kind===10||kind===11?0:kind)
      : [24,25].includes(kind)?kind:0)
    data.paint.push((hex>>16)/255,surface,rigid+1,kind)
  }
  let compartment=true
  function egg(material,x,y,z,l,h,w,angle=0){
    layer++
    const a=angle*Math.PI/180
    add(material,[x,y,z,Math.max(l,h,w)+11],[l,h,w,0],[0,Math.cos(a),Math.sin(a),compartment&&material[0]===1?-1:0])
  }
  function sweep(material,r,points){
    layer++
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i]
      const rad=Array.isArray(r)?[r[i-1],r[i]]:[r,r]
      const reach=Math.hypot(...a.map((v,j)=>b[j]-v))/2+Math.max(...rad)+11
      add(material,[...a,reach],[...b,0],[...rad,0,0])
    }
  }
  function curve(points){
    return new CatmullRomCurve3(points.map(p=>new Vector3(...p))).getPoints((points.length-1)*4).map(p=>p.toArray())
  }
  function tube(points,r,t,inside=air,shell=wall){
    const path=curve(points)
    outer=system===1?([10,11].includes(inside[0])?inside[0]:8):0
    sweep(shell,r,path)
    sweep(inside,r-t,path)
    outer=0
  }
  const both=fn=>{fn(1);fn(-1)}
  egg([0,0],450,470,0,900,900,900)
  // Epaxial, cervical, thoracic and abdominal musculature
  both(s=>{
    egg(deep,506,373,39*s,224,33,42,-2)
    egg(muscle,528,359,56*s,213,25,37,-2)
    egg(light,509,384,76*s,193,17,24,-3)
    egg(muscle,282,326,48*s,124,36,47,38)
    egg(deep,281,362,37*s,91,27,35,48)
    egg(light,305,309,83*s,117,26,24,38)
    egg(muscle,256,418,66*s,117,26,35,56)
    egg(deep,259,469,30*s,97,23,29,61)
    egg(muscle,357,478,119*s,139,41,33,-61)
    egg(light,384,501,133*s,119,34,19,-57)
    egg(deep,307,577,80*s,118,45,36,40)
    egg(muscle,337,608,44*s,113,24,36,21)
    egg(muscle,449,631,44*s,111,19,28,-12)
    egg(deep,564,599,43*s,113,13,23,-18)
    egg(light,564,484,107*s,141,57,17,-36)
    egg(muscle,495,502,113*s,135,45,15,-51)
    egg(deep,657,405,46*s,86,18,25,7)
    egg(muscle,752,419,75*s,91,44,46,29)
    egg(deep,745,472,94*s,84,51,42,32)
    // Brachium, antebrachium and pelvic limb muscle groups.
    for(const [x,y,z,l,h,w,angle] of [
      [312,522,126,63,30,30,58],[375,544,121,82,31,33,66],
      [347,680,112,85,20,25,97],[382,691,103,73,19,24,100],
      [731,538,89,90,39,45,-69],[772,540,111,98,23,33,-70],
      [803,540,81,103,31,36,-73],[837,551,68,83,22,29,-82],
      [787,646,96,76,28,36,55],[816,637,90,82,22,27,60]
    ])egg(muscle,x,y,z*s,l,h,w,angle)
    egg(deep,169,297,87*s,61,40,24,-11)
    egg(muscle,188,236,72*s,67,32,28,-20)
  })
  // Ventral pectoral group and long muscles below the spine
  egg(light,291,541,0,53,23,45,58)
  egg(muscle,293,569,0,64,15,41,44)
  egg(deep,269,487,0,56,18,39,42)
  both(s=>{
    egg(muscle,259,324,19*s,81,13,23,42)
    egg(deep,307,361,27*s,68,18,21,34)
    egg(muscle,296,412,89*s,106,18,23,-46)
    egg(muscle,307,450,74*s,105,16,23,56)
    egg(deep,381,554,100*s,80,16,27,57)
    egg(muscle,407,575,100*s,68,14,19,58)
    egg(light,461,603,77*s,102,12,24,-12)
    egg(deep,480,630,22*s,110,18,24,-13)
    egg(deep,793,570,85*s,95,21,25,63)
    egg(light,546,376,33*s,193,19,34,-3)
    egg(muscle,634,354,33*s,114,21,28,-4)
  })
  // Prevertebral connective tissue and intermuscular septa
  both(s=>{
    egg(fat,274,402,17*s,108,19,11,48)
    egg(deep,265,407,26*s,115,13,18,49)
    egg(muscle,278,356,11*s,84,16,14,53)
    egg(fat,341,442,96*s,91,10,11,-54)
    egg(fat,356,546,103*s,87,10,11,61)
    egg(light,341,537,120*s,80,20,24,55)
    egg(deep,354,472,104*s,85,15,14,-63)
    egg(light,382,478,118*s,86,17,14,-64)
    egg(deep,425,452,99*s,118,16,16,-56)
    egg(light,506,400,64*s,180,21,26,-2)
    egg(fat,568,395,7*s,196,18,14,-2)
    egg(deep,532,383,15*s,157,13,17,-2)
    egg(deep,653,447,83*s,83,12,21,-14)
    egg(muscle,624,567,55*s,96,13,23,-18)
    egg(deep,721,483,77*s,107,15,27,72)
    egg(light,749,542,86*s,79,19,36,-60)
    egg(deep,808,537,85*s,99,25,19,-76)
  })
  // Lungs, diaphragm, liver lobes and mesentery share the costal envelope
  compartment=false
  system=1
  loft([23,0],'cavity')
  // Psoas, dorsal abdominal wall and mesenteric root
  both(s=>{
    egg(deep,636,409,24*s,79,12,18,1)
    egg(light,662,445,74*s,86,15,19,17)
  })
  for(let i=0;i<8;i++){
    const z=-57+16*i
    tube([[588,437,-3],[605,464,z*.6],[642+23*Math.sin(i),516,z]],2.1,1.1,blood,muscle)
  }
  egg([21,0x697341],501,555,-15,12,25,13,-22)
  // Branching hepatic veins
  both(s=>{
    for(const [x,y,z] of [[495,565,27],[523,531,70],[511,493,38]]){
      tube([[504,475,-21],[x-6,(y+475)/2,z*s*.6],[x,y,z*s]],3.7,.94,vein,light)
      tube([[x,y,z*s],[x+6,y+8,(z-5)*s],[x+13,y+12,(z-10)*s]],1.84,.46,blood,light)
    }
  })
  // Portal trunk and intrahepatic branches
  tube([[574,473,-15],[541,497,-6],[516,512,-4]],6,1.5,vein,light)
  both(s=>{
    tube([[522,510,-5],[511,517,29*s],[508,536,48*s]],4.5,1.3,vein,light)
    tube([[514,517,26*s],[495,530,31*s],[482,553,32*s]],3,1.1,vein,light)
    tube([[516,513,3*s],[513,543,9*s],[522,566,16*s]],3,1,vein,light)
  })
  // Stomach, spleen, pancreas
  egg([3,0xeab47e],579,499,-42,40,12,22,-6)
  loft([12,0],'fundus')
  tube([[504,507,-34],[526,520,-56],[562,513,-71],[618,490,-72],[663,489,-58],[674,507,-29],[628,494,2],[588,493,-9]],14,6.8,[18,0x7a302b])
  // Small bowel in the ventral abdomen
  const bowel=[[588,493,-9],[606,489,2],[634,477,8],[647,468,-20],[654,484,-45],[676,490,-46],[661,498,-13],[625,515,10],[609,527,15],
    [590,496,16],[568,487,9],[565,497,-16],[587,503,-30],[592,526,-42],
    [566,527,-45],[562,532,-19],[585,532,-8],[576,530,18],[564,553,20],
    [565,565,-11],[573,559,-39],[594,554,-27],[597,548,17],
    [576,542,51],[593,518,66],[614,515,46],[620,550,47],[611,566,18],
    [621,562,-24],[621,537,-53],[601,510,-57],[628,499,-33],[637,509,-5],[647,503,26],[627,483,46],[650,485,64],[675,474,43],[685,495,25],[664,509,6],[637,532,-13],
    [650,541,13],[657,516,47],[672,496,40],[693,520,35],[697,538,5],[683,541,-24],
    [654,540,-48],[620,547,-51],[601,546,-28],[601,525,-20],[616,513,-27],[638,527,-24],[659,522,-53],[656,497,-31],[631,476,-46]]
  tube(bowel,13.4,5.4,[18,0x753932])
  // Ascending, transverse, descending colon and rectum
  tube([[647,481,-51],[608,468,-47],[592,465,-13],[589,470,24],[607,478,38],
    [661,464,30],[707,451,11],[761,451,0],[817,458,0],[848,460,0]],15,3.5,[19,0x684032])
  tube([[685,478,-49],[667,462,-55],[655,477,-45],[634,481,-45]],10,4)
  loft([16,0],'spleen')
  // Urinary tract. The right kidney is more cranial.
  both(s=>{
    const x=s>0?614:569,y=s>0?435:426,z=s>0?54:40
    tube([[x,y+9,34*s],[x+32,451,26*s],[682,467,22*s],[722,503,18*s]],2.3,1.2)
    egg([14,0x9c4836],x,y,z*s,47,26,26,-9)
    // The intrarenal arterial branches follow the long axis of the kidney.
    for(const d of [-1,1]){
      const w=x+22*d
      sweep(blood,[1.7,1.23,.92],[[x,y,(z-13)*s],[x+d*11,y-1,(z-6)*s],[w,y-4*d,(z-2)*s]])
      for(const side of [-1,1]){
        sweep(blood,[1.1,.8,.45],[[w,y-4*d,(z-2)*s],[w-d*2,y+side*9-4*d,(z+3)*s],[w-d*6,y+side*12-4*d,(z+8)*s]])
      }
    }
  })
  tube([[711,513,0],[755,491,0],[802,493,0],[812,524,0]],5,2)
  loft([20,0],'bladder')
  // The atria and ventricular spaces sit inside the pericardial contour.
  loft([9,0],'pericardium')
  loft(vein,'rightVentricle')
  loft(blood,'leftVentricle')
  loft(vein,'rightAtrium')
  loft(blood,'leftAtrium')
  outer=9
  for(const [x,y,z,h,a] of [[395,567,43,4,48],[399,550,15,3,42],[377,572,-28,4,50],[385,578,-8,3,29]]){
    egg([9,0],x,y,z,16,h,7,a)
    sweep(cart,[1.2,.45],[[x-8,y-8,z],[x-17,y-29,z*.8]])
  }
  outer=0
  // Large vessels, bronchi and oesophagus
  tube([[378,531,12],[353,489,9],[370,456,16],[411,441,18],[497,422,15],[604,410,8],[695,420,5]],10,2.7,blood,muscle)
  tube([[369,468,12],[329,446,15],[277,389,24],[207,337,34]],6,2,blood,muscle)
  tube([[342,523,-24],[314,488,-24],[259,421,-21],[212,366,-33]],9,2,vein,light)
  tube([[352,528,-23],[418,505,-21],[475,487,-24],[541,443,-19],[620,418,-12],[703,427,-10]],10,2,vein,light)
  both(s=>{
    tube([[698,421,3],[735,439,32*s],[744,487,62*s],[734,567,66*s]],5,1.5,blood)
    tube([[s>0?619:567,414,5],[s>0?615:566,422,22*s],[s>0?614:569,s>0?435:426,s>0?41:-31]],4,1.5,blood)
    tube([[374,475,54*s],[363,504,71*s],[385,538,79*s]],3.7,1.1,blood)
    tube([[421,480,52*s],[440,494,66*s],[437,532,75*s]],4.3,1.5,blood)
    tube([[354,541,-7],[350,500,-3],[378,483,22*s],[430,480,55*s]],8,2,vein,muscle)
  })
  tube([[198,331,0],[235,364,2],[289,422,7],[338,450,2],[408,455,-5],[476,463,4],[539,497,31]],10,6)
  // Branching airway tree. Complete all the walls before carving the
  // lumens so no cap crosses the parent airway at a bifurcation.
  const tree=[]
  function branch(r0,r1,...knots){
    const pts=curve(knots)
    const radii=pts.map((_,k)=>r0+(r1-r0)*k/(pts.length-1))
    tree.push([pts,radii])
  }
  branch(13,12,[186,343,0],[221,370,0],[274,431,0],[309,458,0],[366,472,0])
  both(s=>{
    const airway=(a,b,...path)=>branch(a,b,...path.map(([x,y,z])=>[x,y,z*s]))
    airway(9.8,4.5,[366,472,0],[391,469,30],[426,463,54],[470,453,53],[495,444,41])
    airway(6.8,2.9,[388,469,26],[371,463,48],[342,477,44],[322,489,31])
    airway(4,1.25,[350,474,46],[340,460,32],[320,474,26])
    airway(3.7,1.4,[343,476,44],[350,489,53],[344,514,52])
    airway(3.3,1.1,[445,458,54],[450,445,43],[467,433,34])
    airway(4.6,1.5,[427,463,54],[444,486,73],[449,513,78])
    airway(3,1.2,[444,486,73],[432,501,82],[427,528,82])
    airway(2.6,1.1,[456,455,54],[470,468,69],[464,491,80])
    airway(2.9,1.1,[471,453,53],[482,442,59],[503,436,52])
    // Right middle bronchus and caudal division of left cranial bronchus.
    const start=s<0?[395,468,34]:[371,458,53]
    airway(4.8,1.6,start,[383,480,65],[388,514,79],[390,547,80])
    airway(2.6,1.1,[383,480,65],[394,481,78],[401,502,85])
    airway(2.2,.86,[388,514,79],[378,530,84],[374,555,79])
    tube([[402,480,42*s],[427,473,58*s],[449,486,69*s]],3.1,.9,vein,light)
    tube([[398,483,41*s],[391,490,65*s],[395,515,77*s]],2.8,.86,vein,light)
    tube([[377,484,42*s],[367,465,50*s],[351,470,44*s]],3.1,.92,vein,light)
    tube([[400,495,38*s],[423,497,64*s],[443,518,68*s]],2.7,.7,blood,light)
  })
  branch(4.2,1.4,[414,465,-49],[420,469,-27],[437,475,-7])
  outer=17
  for(const [pts,r] of tree)sweep(cart,r,pts)
  for(const [pts,r] of tree)sweep(air,r.map(v=>v*.71),pts)
  outer=0
  system=2
  // Vertebral bodies, processes and spinal canal
  const neck=[[235,290],[248,306],[260,326],[271,347],[283,367],[297,386],[310,401]]
  const thorax=Array.from({length:13},(_,i)=>[326+i*19,409+4*Math.sin(i*.4)-.78*i])
  const lumbar=Array.from({length:7},(_,i)=>[554+24*i,396-8*Math.sin(.56*i)])
  const sacral=[[721,396],[742,401],[762,406]]
  const column=[...neck,...thorax,...lumbar,...sacral]
  const canal=[]
  column.forEach(([x,y],i)=>{
    const a=i<7?.94:i>25?.24:.06*Math.cos(i*.64)
    const dx=Math.sin(a),dy=-Math.cos(a),len=i<7?14:i<20?19+12*Math.cos(.33*(i-7)):12+4*Math.sin(i*.88)
    const p=[x+dx*14,y+dy*14,0]
    canal.push(p)
    const tilt=i<17?.62-.020*i:-.21
    sweep(bone,[9.2,5.7,3.4],[p,[p[0]+dx*len*.5+len*tilt*.7,p[1]+dy*len*.43,0],
      [p[0]+dx*len+len*tilt,p[1]+dy*len,0]])
    if(i&&i<27){
      const [lx,ly]=column[i-1]
      egg(cart,(lx+x)/2,(ly+y)/2,0,4,9,11,a*57)
    }
    egg(bone,x+dx*6,y+dy*6,0,i<7?11:9,10,20,a*57)
    egg([22,0xffebca],x,y,0,i<7||i>=20?10.4:8.5,8.7,13,a*57)
    if(i>=20&&i<=26)egg(bone,x,y-4,0,5,4,44,-9)
  })
  sweep(cart,7.1,canal)
  sweep([24,0xe6a874],4.8,canal)
  sweep(bone,[10,8,6,4],[[766,407,0],[798,395,0],[834,398,0],[856,438,0]])
  // paint.b is one plus the rigid joint index. Zero uses blended
  // weights for the vertebral column and soft tissues.
  rigid=0
  // Costal arches, cartilages and sternum
  thorax.forEach(([x,y],i)=>{
    const width=89+27*Math.sin(i*.233),h=212-i*1.6,xf=x+1.2*i
    both(s=>{
      const p=curve([[x,y,12*s],[x+7,y+12,width*.54*s],[x+12,y+58,width*.90*s],
        [xf+13,y+110,width*s],[xf+9,y+h-40,width*.91*s],[xf,y+h-13,width*.65*s]])
      if(i>=9)p.length-=2*(i-8)
      sweep(bone,5.6,p)
      if(i<12)sweep(cart,4.5,curve([p.at(-1),[xf-8,y+h+2,width*.42*s],[Math.min(xf-17,459),624+6*Math.sin(i*.45),0]]))
    })
  })
  for(let i=0;i<8;i++)egg(bone,284+25*i,603+28*Math.sin(i*.33),0,12,7,12,22-i*5)
  // Appendicular skeleton
  both(s=>{
    const path=(r,...points)=>sweep(bone,r,points.map(([x,y,z])=>[x,y,s*z]))
    const side=s>0?0:1
    rigid=16+side
    egg(bone,344,420,131*s,102,32,6,-54)
    path([6,10,5],[299,481,132],[339,439,138],[389,353,131])
    path([12,15,16],[290,496,114],[302,481,127],[318,452,131])
    rigid=3+side*3
    path([12,7,8,13],[290,493,111],[299,520,112],[341,578,111],[367,610,109])
    egg(bone,294,502,s*111,18,15,18)
    rigid=4+side*3
    path([9,7,6,11],[359,618,111],[348,681,112],[345,749,112],[350,785,112])
    path([11,6,4],[385,597,108],[371,653,108],[361,783,108])
    rigid=2
    egg(bone,754,462,56*s,78,29,10,32)
    path([10,14,12],[727,399,12],[709,403,34],[700,422,46])
    path([13,10,15,10],[694,419,41],[730,452,51],[763,487,55],[812,504,35])
    path(8,[815,508,38],[784,519,0])
    rigid=9+side*3
    path([14,10,9,16],[765,482,65],[775,496,91],[743,562,96],[729,601,95])
    rigid=10+side*3
    path([15,9,7,10],[731,616,94],[758,643,96],[803,701,99],[833,742,102])
    path(4,[747,615,104],[805,689,112],[839,742,110])
    egg(bone,711,599,96*s,6,11,8)
    egg(bone,847,732,100*s,9,24,12,25)
    path([11,12,11],[831,742,102],[844,750,102],[845,762,102])
    for(let digit=0;digit<4;digit++){
      const dz=(digit-1.5)*19
      for(const rear of [0,1]){
        rigid=(rear?11:5)+side*3
        const x=rear?843:346,z=rear?102:110,y=rear?764:796
        const toe=dz*(rear?.92:1),spread=rear?.39:.52
        egg(bone,x+5,y,(z+dz*spread)*s,11,9,6)
        const tx=x-40+Math.abs(dz)*.39+(rear?3:0)
        path([5,3.7,5.3],[x+6,y+7,z+dz*spread],[x+5,(y+851)*.5,z+dz*(spread+.08)],[x,855,z+toe*.72])
        if(rear)rigid=18+side
        path([4.8,4,5],[x-4,860,z+toe*.74],[x-14,860,z+toe*.91],[tx+8,865,z+toe])
        path([4.5,4.5,3],[tx+6,867,z+toe],[tx,873,z+toe],[tx-12,881,z+toe])
      }
    }
  })
  system=0
  rigid=-1
  // Brachycephalic head, oral and nasal passages
  egg(air,116,292,0,61,10,49,2)
  egg(air,151,324,0,76,11,49,7)
  egg(muscle,128,340,0,67,18,50,3)
  egg(light,121,334,0,55,10,44,4)
  sweep(cart,5,[[79,309,0],[130,311,0],[174,318,0]])
  tube([[53,270,0],[85,276,0],[121,291,0],[167,304,0],[195,324,0],[192,344,0]],10,3,air,cart)
  both(s=>{
    egg([27,0],108,272,23*s,42,23,22,6)
    egg(fat,89,315,61*s,26,37,12,-17)
    egg(fat,111,259,71*s,28,23,23)
    egg(cart,102,258,72*s,19,19,19)
    egg([25,0x37262a],101,258,72*s,17,17,17)
    egg(cart,92,258,75*s,6,11,11)
    tube([[232,200,101*s],[225,232,91*s],[222,263,81*s],[215,273,64*s]],8,3,air,cart)
  })
  // Open the shared pharyngeal passage through the joined wall fields
  sweep(air,6,curve([[182,310,0],[196,325,0],[192,344,0],[209,360,0]]))
  sweep(air,5.8,curve([[52,270,0],[74,273,0],[100,282,0]]))
  sweep(cart,[3,2,1.2],[[74,274,5],[119,285,6],[139,291,7]])
  egg(muscle,122,357,0,43,8,24,10)
  both(s=>{
    egg(light,156,358,19*s,52,8,22,12)
    egg(deep,195,351,21*s,39,9,14,26)
  })
  // Estimated connection of the registered medulla to the cervical cord
  sweep([24,0],[7,6,5],[[213,279,0],[237,285,0],canal[0]])
  // One high-priority scan volume. Empty samples retain the underlying
  // soft tissues, oral structures, external ear and nasal passages.
  rigid=1
  egg([28,0],156,277.5,0,132,112.5,102)
  data.origin[data.origin.length-1]=204
  return data
}
