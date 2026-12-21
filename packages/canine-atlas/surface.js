import {upload} from './clipping'
import * as T from 'three'
import {nx,ny,nz,mid,step} from './grid'
import fieldURL from './skin.bin?url'
import coatURL from './coat.png'

// Surface nets: a vertex at the mean isosurface crossing of each mixed
// cell. Each sign-changing edge connects its four incident cells.
function surface(f){
  const stride=[1,nx,nx*ny], lookup=new Int32Array(nx*ny*2)
  const offsets=[0,1,nx,nx+1,nx*ny,nx*ny+1,nx*ny+nx,nx*ny+nx+1]
  const corners=new Float32Array(8), positions=[], indices=[]
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++){
    let index=nx*(j+ny*k),v=nx*(j+ny*(k%2))
    stride[2]=(k%2?1:-1)*nx*ny
    for(let i=0;i<nx-1;i++,index++,v++){
      let mask=0
      for(let m=0;m<8;m++){
        corners[m]=f[index+offsets[m]]-127.5
        if(corners[m]<0)mask|=1<<m
      }
      if(mask===0||mask===255)continue
      let x=0,y=0,z=0,n=0
      for(let m=0;m<7;m++)for(let b=1;b<=4;b*=2){
        if(m&b||corners[m]*corners[m+b]>=0)continue
        const t=corners[m]/(corners[m]-corners[m+b])
        x+=b===1?t:m&1
        y+=b===2?t:(m>>1)&1
        z+=b===4?t:(m>>2)&1
        n++
      }
      const a=lookup[v]=positions.length/3
      positions.push((i+x/n)*step,(j+y/n)*step,(k-mid+z/n)*step)
      for(let axis=0;axis<3;axis++){
        if(corners[0]*corners[1<<axis]>=0)continue
        const p=stride[(axis+1)%3],q=stride[(axis+2)%3]
        const b=lookup[v-p],c=lookup[v-p-q],d=lookup[v-q]
        if(mask&1)indices.push(a,b,c,a,c,d)
        else indices.push(a,d,c,a,c,b)
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setIndex(indices)
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.computeVertexNormals()
  return geo
}

export async function loadDog(plane){
  const [buffer,coat]=await Promise.all([
    fetch(fieldURL).then(r=>new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),
    new T.TextureLoader().loadAsync(coatURL)
  ])
  const f=new Uint8Array(buffer)
  const sdf=new T.Data3DTexture(f,nx,ny,nz)
  sdf.format=T.RedFormat
  sdf.magFilter=sdf.minFilter=T.LinearFilter
  sdf.needsUpdate=true
  coat.flipY=false
  coat.anisotropy=8
  const geometry=surface(f)
  const skin=new T.ShaderMaterial({
    uniforms:{plane,coat:{value:coat}},
    vertexShader:`
      varying vec3 P,N;
      void main(){
        P=position; N=normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);
      }`,
    fragmentShader:`
      varying vec3 P,N;
      uniform vec4 plane;
      uniform sampler2D coat;
      vec3 sampleCoat(vec2 p){return texture2D(coat,p/vec2(1536.,1024.)).rgb;}
      float rand(vec2 p){
        vec3 h=fract(p.xyx*vec3(.1031,.103,.0973));
        h+=dot(h,h.yzx+33.33);
        return fract((h.x+h.y)*h.z);
      }
      void main(){
        if(dot(vec4(P,1.),plane)>0.)discard;
        vec3 n=normalize(N);
        vec3 view=normalize(cameraPosition*vec3(1,-1,1)-P);
        float x=P.x,y=P.y,z=abs(P.z);
        // Hair grain uses local coat flow on the flank, limbs and chest.
        float limb=smoothstep(515.,707.,y);
        float rake=mix(.24+.55*exp(-pow(abs(x-317.)/105.,2.)),1.48,limb);
        rake=mix(rake,-.75,1.-smoothstep(192.,269.,y));
        vec2 flowUV=mat2(cos(rake),-sin(rake),sin(rake),cos(rake))*(P.xy-vec2(340.,530.));
        flowUV+=vec2(.51,.43)*sin(P.yx*.32+P.z*.19);
        vec2 trace=vec2(flowUV.x*.21+.12*z,flowUV.y*1.9+1.21*z);
        float grain=rand(floor(trace))-.5;
        float down=rand(floor(vec2(trace.x*.53,trace.y*.58)))-.5;
        grain=(.82*grain+.52*down)*clamp(1.46-fwidth(P.y)*.35,.2,1.);
        vec2 uv=P.xy;
        // Contract projections slightly inside the photographed silhouette.
        if(y>600.) {
          float rear=step(570.,x);
          float center=mix(354.,832.,rear);
          uv.x=mix(x,center,.12*smoothstep(600.,660.,y));
          uv.y=mix(y,750.,.046*smoothstep(600.,660.,y))-5.*rear*smoothstep(600.,660.,y);
        }
        uv.y+=6.*smoothstep(355.,395.,x)*(1.-smoothstep(495.,530.,y));
        if(x<260.&&y>160.&&y<400.)uv+=.064*(vec2(158.,270.)-uv);
        vec3 side=sampleCoat(uv);
        float dark=(1.-smoothstep(217.,267.,x))*(1.-smoothstep(355.,403.,y));
        // Fill occluded surfaces from nearby coat regions.
        vec3 white=sampleCoat(vec2(355.,475.)+34.*sin(P.xy/39.))*.97;
        vec3 black=sampleCoat(vec2(174.,283.)+31.*sin(P.xy/31.));
        float grey=1.-smoothstep(.018,.045,abs(side.r-side.b)+abs(side.g-side.b));
        grey*=smoothstep(.32,.47,side.g)*(1.-smoothstep(.54,.68,side.g));
        side=mix(side,mix(white,black,dark),grey);
        side=mix(side,white,.64*smoothstep(.25,.88,-n.x)*smoothstep(520.,700.,y)*max(smoothstep(245.,285.,x),smoothstep(642.,673.,y)));
        side=mix(side,white,.34*smoothstep(635.,668.,y)*(1.-smoothstep(455.,540.,x)));
        // Facial and ear projection with local registration at eyes, nose and blaze.
        float ear=smoothstep(169.,206.,x)*(1.-smoothstep(219.,260.,y))*smoothstep(25.,65.,z);
        float fy=398.+(y-258.)*1.94+24.*(1.-smoothstep(20.,65.,z))*smoothstep(220.,270.,y);
        fy=mix(fy,55.+(y-64.)*1.76,ear);

        float orbit=(1.-smoothstep(28.,53.,abs(y-258.)))*smoothstep(33.,53.,z);
        float wrap=orbit*(clamp(x-84.,-10.,55.)*.52-11.)*(1.-ear);
        float fx=1249.+sign(P.z)*(z+wrap)*mix(1.96,1.89,ear);
        vec3 face=sampleCoat(vec2(clamp(fx,975.,1501.),min(665.,fy)));
        float border=1.-smoothstep(99.,115.,z);
        float front=(1.-smoothstep(102.,135.,x))*border*(1.-smoothstep(364.,393.,y));
        front=max(front,ear*smoothstep(-.28,.32,-n.x));
        side=mix(side,black,ear);
        side=mix(side,black,(1.-smoothstep(130.,161.,x))*(1.-smoothstep(266.,293.,y)));
        side=mix(side,black,smoothstep(75.,101.,x)*(1.-smoothstep(110.,155.,x))*smoothstep(65.,84.,z)*smoothstep(265.,282.,y)*(1.-smoothstep(360.,393.,y)));
        face=mix(face,black,ear*smoothstep(.78,1.,length(vec2((z-98.+.26*(y-155.))/57.,(y-155.)/100.))));
        front*=1.-smoothstep(129.,157.,z+wrap);
        front*=1.-smoothstep(51.,75.,z)*smoothstep(281.,302.,y);
        front*=1.-smoothstep(88.,102.,x)*smoothstep(299.,330.,y);
        front*=1.-smoothstep(102.,135.,x)*(1.-smoothstep(30.,60.,z))*smoothstep(235.,255.,y);
        side=mix(side,black,smoothstep(172.,220.,x)*(1.-smoothstep(219.,247.,y)));
        side=mix(side,black,smoothstep(788.,818.,x)*(1.-smoothstep(448.,488.,y)));

        side=mix(side,black,(1.-smoothstep(151.,187.,y))*smoothstep(180.,208.,x));
        side=mix(side,black,(1.-smoothstep(128.,156.,x))*smoothstep(86.,100.,z)*(1.-smoothstep(295.,330.,y)));


        vec3 col=mix(side,face,front);
        // Spherical registration around the lateral canthus.
        vec2 eye=vec2((z-73.)*.73+(x-86.)*.67-5.,y-258.);
        float eyeMask=(1.-smoothstep(18.,29.,length(eye)))*smoothstep(70.,83.,x)*smoothstep(52.,63.,z);
        vec3 iris=sampleCoat(vec2(1249.+sign(P.z)*(134.+1.67*eye.x),398.+1.75*eye.y));
        // The lids and iris share the coat projection. Add a convex
        // tear film with highlights that move over it as the view turns.
        float cornea=eyeMask*(1.-smoothstep(11.8,15.,length(eye*vec2(1.,1.15))));
        vec3 optical=normalize(vec3(-.88,0.,.48*sign(P.z)));
        vec3 eyeN=normalize(optical+vec3(.48*eye.x,eye.y,.88*eye.x*sign(P.z))/17.);
        vec3 rEye=reflect(-view,eyeN);
        float glint=pow(max(0.,dot(rEye,normalize(vec3(-.83,-.45,.32)))),76.);
        float sky=smoothstep(.21,.65,-rEye.y);
        iris=mix(iris,iris*(vec3(.78,.77,.75)+.21*sky),cornea);
        col=mix(col,iris,eyeMask);
        col+=cornea*(.53*glint+.074*sky)*vec3(.83,.94,1.);

        // Around the concha the projected lateral distance follows the fold.
        float ez=z-95.+.25*(y-157.);
        float ex=x-247.-.67*ez+.15*(y-157.);
        vec3 pinna=sampleCoat(vec2(1241.+sign(P.z)*(178.+1.87*ez-.56*ex-.42*(y-157.)),55.+(y-64.)*1.78));
        float bowl=(1.-smoothstep(.63,1.,length(vec2(ez/47.,(y-157.)/96.))))*(1.-smoothstep(0.,24.,ex));
        col=mix(col,pinna,ear*bowl);
        // Nasal leather stops at the alar fold.
        float nose=length(vec3((x-58.)/18.,(y-270.)/15.,z/32.));
        vec3 leather=sampleCoat(vec2(1254.+P.z*1.6,445.+(y-270.)*1.45));
        float nasal=1.-smoothstep(.87,1.22,nose);
        float pit=rand(floor(vec2(P.z*1.11+.4*x,y+.45*x)));
        col=mix(col,leather*(.61+.3*pit),nasal);
        float roll=y-.48*(z-35.)+.24*(x-64.);
        float crease=exp(-pow(abs(roll-266.)/3.5,2.)-pow(abs(z-42.)/19.,2.)-pow(abs(x-64.)/24.,2.));
        col*=1.-.36*crease;
        float marking=(1.-smoothstep(60.,79.,x))*(1.-smoothstep(268.,284.,y))*smoothstep(32.,45.,z);
        col=mix(col,white*.74,marking);
        // Flews and commissure
        float lip=smoothstep(360.,381.,y)*(1.-smoothstep(103.,151.,x));
        col=mix(col,black,lip);

        // Continue the blaze and saddle over the dorsal midline.
        if(y<224.&&x<205.)col=mix(col,black,smoothstep(21.,40.,z)*(1.-front)*(1.-smoothstep(194.,224.,y)));
        col=mix(col,white,(1.-smoothstep(12.,29.,z))*(1.-smoothstep(186.,210.,y))*(1.-smoothstep(146.,192.,x)));

        col=mix(col,white,smoothstep(391.,430.,y)*(1.-smoothstep(230.,265.,x)));
        vec3 bib=sampleCoat(vec2(1235.+P.z*1.42,min(1010.,705.+(y-390.)*.99)));
        col=mix(col,bib,smoothstep(393.,428.,y)*(1.-smoothstep(208.,283.,x))*(1.-smoothstep(90.,135.,z)));


        if(x>275.&&y>255.&&y<390.){
          vec3 saddle=sampleCoat(vec2(x+.08*z,355.+.22*z));
          col=mix(col,saddle,smoothstep(275.,342.,x)*(1.-smoothstep(325.,383.,y)));
        }
        if(x>736.){
          vec3 rump=mix(black,white,smoothstep(458.,483.,y+z*.13));
          col=mix(col,rump,smoothstep(818.,853.,x)*(1.-smoothstep(519.,541.,y)));
        }
        float under=smoothstep(.22,.78,n.y)*smoothstep(506.,583.,y);
        col=mix(col,white*.82,under*(1.-smoothstep(635.,683.,y))*.68);
        col=mix(col,white,.68*smoothstep(832.,866.,x)*smoothstep(482.,540.,y));
        if(y>839.){
          float rear=step(530.,x),sc=mix(1.,.92,rear);
          float side=(z-mix(110.,102.,rear))/sc;
          float offset=clamp(floor(side/19.)+.5,-1.5,1.5);
          float toe=mix(346.,843.,rear)-(40.-abs(offset)*9.)*sc;
          float gap=abs(side-19.*offset);
          float nails=length(vec3((x-toe+21.*sc)/10.5,(y-884.)/6.3,gap/4.2));
          col*=1.-.28*smoothstep(6.,10.,gap)*(1.-smoothstep(0.,22.,x-toe))*smoothstep(840.,870.,y);
          col=mix(col,vec3(.38,.318,.286)+.16*abs(n.y)+grain*.036,1.-smoothstep(.86,1.29,nails));
          vec2 pad=vec2((x-toe-2.)/14.,gap/8.5);
          float bulb=min(length(pad),length(vec2((x-mix(346.,843.,rear))/27.,side/26.)));
          col=mix(col,vec3(.18,.143,.14)+.056*grain,(1.-smoothstep(.88,1.08,bulb))*smoothstep(.57,.88,n.y));
        }
        float lambert=dot(n,normalize(vec3(-.53,-.8,.49)));
        float rim=pow(1.-clamp(dot(view,n),0.,1.),3.);
        vec3 light=vec3(.83,.84,.87)+vec3(.21,.20,.18)*lambert-.08*n.y;
        light*=1.-.21*smoothstep(460.,608.,y)*(1.-smoothstep(-110.,-30.,P.z))*(1.-smoothstep(.4,.99,-view.z));
        light*=1.-.22*exp(-pow(abs(y-413.)/68.,2.))*(1.-smoothstep(230.,343.,x));
        col=col*light+vec3(.085,.096,.112)*rim+grain*mix(.033,.051,smoothstep(.10,.58,col.g))*(1.-cornea);
        #ifdef STRANDS
          col*=.99+.105*(fract(sin(dot(floor(P),vec3(13.1,24.27,27.43)))*153.11)-.42);
        #endif
        col+=vec3(.10,.11,.13)*pow(max(0.,dot(n,normalize(view+vec3(-.7,-.56,.44)))),22.)*(1.-col);
        gl_FragColor=vec4(col,1.);
      }`
  })
  const mesh=new T.Mesh(geometry,skin)
  mesh.scale.y=-1
  // Short guard hairs follow the surface flow and soften the silhouette.
  const strands=new T.BufferGeometry()
  const count=geometry.attributes.position.count
  const end=new Float32Array(count*2)
  for(let i=0;i<count;i++)end[i*2+1]=1
  strands.setAttribute('end',new T.BufferAttribute(end,1))
  for(const attr of ['position','normal']){
    const src=geometry.attributes[attr].array
    const doubled=new Float32Array(count*6)
    for(let i=0;i<count*3;i+=3){
      for(let j=0;j<3;j++)doubled[2*i+j]=doubled[2*i+3+j]=src[i+j]
    }
    strands.setAttribute(attr,new T.BufferAttribute(doubled,3))
  }
  const hair=new T.ShaderMaterial({
    uniforms:skin.uniforms,defines:{STRANDS:1},
    vertexShader:`
      attribute float end;
      varying vec3 P,N;
      void main(){
        vec3 n=normal,base=position;
        vec3 view=normalize(cameraPosition*vec3(1,-1,1)-base);
        if(abs(dot(n,view))>.58){gl_Position=vec4(2.,2.,2.,1.);return;}
        vec3 rng=fract(sin(base.yzx*vec3(12.31,35.1,13.13)+base)*298.67);
        vec3 flow=mix(vec3(1,.32,.06),vec3(.08,1.,.01),smoothstep(420.,650.,base.y));
        if(base.y<270.) flow=vec3(.4,-.8,.0);
        float shoulder=exp(-pow(abs(base.x-320.)/112.,2.))*smoothstep(260.,350.,base.y);
        flow=mix(flow,vec3(.49,1.,.26*sign(base.z)),shoulder);
        if(base.y<235.&&base.x>170.)flow=vec3(.35,-1.,.15*sign(base.z));
        if(base.x<155.&&base.y>278.)flow=vec3(.25,.62,.48*sign(base.z));
        flow+=.66*(rng-.5);
        float size=.34+.72*rng.z;
        if(base.x<122.||base.y<228.||base.y>846.)size*=.35;
        vec3 tip=base+size*(n*1.65+(flow-n*dot(flow,n))*6.);
        P=mix(base,tip,end);
        N=n;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);
      }`,
    fragmentShader:skin.fragmentShader
  })
  const fur=new T.LineSegments(strands,hair)
  fur.frustumCulled=false
  mesh.add(fur,whiskers(geometry,plane))
  // Cull whole hairs before running either endpoint through the shader.
  const visible=new T.BufferAttribute(new Uint32Array(count*2),1).setUsage(T.DynamicDrawUsage)
  strands.setIndex(visible)
  const p=geometry.attributes.position.array,n=geometry.attributes.normal.array
  function groom(camera){
    const {x,y,z,w}=plane.value,eye=camera.position
    let k=0
    for(let i=0,j=0;i<count;i++,j+=3){
      const a=p[j],b=p[j+1],c=p[j+2]
      if(a*x+b*y+c*z+w>11)continue
      const dx=eye.x-a,dy=-eye.y-b,dz=eye.z-c
      const dot=dx*n[j]+dy*n[j+1]+dz*n[j+2]
      if(dot*dot>.34*(dx*dx+dy*dy+dz*dz))continue
      visible.array[k++]=2*i
      visible.array[k++]=2*i+1
    }
    strands.setDrawRange(0,k)
    upload(visible,k)
  }
  return {mesh,sdf,groom}
}

// Anchor each vibrissa on the actual skin and curve it forward or back.
// The clipping equation is shared with the fur and coat.
function whiskers(geometry,plane){
  const points=[],tones=[]
  const pos=geometry.attributes.position
  for(const side of [-1,1]){
    for(let i=0;i<15;i++){
      const brow=i>=12
      const y=brow?231+(i-13)*3.2:304+i%4*9+2*Math.sin(i)
      const z=side*(brow?68+7*(i-12):32+13*Math.floor(i/4)+4*Math.sin(2*i))
      let idx=0,best=Infinity
      for(let j=0;j<pos.count;j++){
        const x=pos.getX(j)
        if(x>(brow?124:85))continue
        const score=(pos.getY(j)-y)**2+(pos.getZ(j)-z)**2+.4*x
        if(score<best){idx=j;best=score}
      }
      const root=new T.Vector3().fromBufferAttribute(pos,idx)
      const len=brow?24+3*(i-12):39+17*Math.sin(4*i)+i
      const axis=new T.Vector3(brow?-.62:-.57+.18*Math.floor(i/4),brow?-.56:(i%4-2)*.17,side*.92).normalize()
      const drift=new T.Vector3(brow?.07:.44,brow?-.26:.15+.16*Math.sin(i),side*.11)
      for(let k=0;k<10;k++)for(const t of [k/10,(k+1)/10]){
        const v=root.clone().addScaledVector(axis,len*t).addScaledVector(drift,len*t*t)
        points.push(v.x,v.y,v.z)
        tones.push(i%4===0?.73:.074,.43*(1.-t*t))
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('tone',new T.Float32BufferAttribute(tones,2))
  return new T.LineSegments(g,new T.ShaderMaterial({
    uniforms:{plane},transparent:true,depthWrite:false,
    vertexShader:`attribute vec2 tone; varying vec2 ink; varying vec3 P;
      void main(){P=position;ink=tone;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform vec4 plane; varying vec2 ink; varying vec3 P;
      void main(){if(dot(vec4(P,1.),plane)>0.)discard;gl_FragColor=vec4(vec3(ink.x),ink.y);}`
  }))
}
