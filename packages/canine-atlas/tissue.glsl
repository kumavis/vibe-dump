precision highp sampler3D;
uniform sampler3D noiseMap;
uniform sampler2D atlas,detail,field;
uniform vec4 plane;
uniform vec3 u,v;
uniform float span;
varying vec3 samplePosition;
uniform sampler2D restMap;
uniform bool animated;
varying vec2 coord;
vec4 noiseAt(vec3 p){return texture(noiseMap,p/64.)-.5;}
vec3 tile(vec2 q,vec2 index){
  // Reflect inside each quadrant, using unwrapped derivatives at repeats.
  vec2 uv=.014+.472*abs(fract(q*.5)*2.-1.);
  if(index.x>=2.)return textureGrad(detail,(index-vec2(2.,0.))*.5+uv,.472*dFdx(q),.472*dFdy(q)).rgb;
  return textureGrad(atlas,index*.5+uv,.472*dFdx(q),.472*dFdy(q)).rgb;
}
vec3 material(vec3 p,vec3 n,vec2 index){
  vec3 w=pow(abs(n),vec3(4.));
  w/=dot(w,vec3(1.));
  return tile(p.xy,index)*w.z+tile(p.xz+.23,index)*w.y+tile(p.yz+.32,index)*w.x;
}
// Two intersecting correlated noise fields form connected struts
// through the volume. Slice orientation never enters this function.
float lattice(vec3 q){
  vec4 g=noiseAt(q);
  return 1.-smoothstep(.048,.157,min(length(g.xy),length(g.yz)));
}
float depression(int k,float d){
  if(k==7||k==13||k==18)return -1.4-.8*smoothstep(0.,4.,d);
  if(k==10||k==11||k==19||k==20||k==21||k==25)return -.53;
  if(k==2||k==17||k==22||k==28)return .32;
  if(k==29)return -.36;
  float height=k==1?.45:k==8||k==12?.95:k==3?.28:.59;
  return height*(1.-exp(-d*.37))-.23*exp(-d*.97);
}
void main(){
  vec3 P=samplePosition;
  if(animated)P=texture(restMap,coord).xyz+vec3(450.,460.,0.);
  vec4 a=texture(field,coord);
  // Interpolate within the current material, never across the lumen.
  vec2 size=vec2(textureSize(field,0)),px=coord*size-.5;
  vec2 frac=fract(px);
  vec4 total=vec4(0.);
  float weight=0.;
  for(int i=0;i<4;i++){
    vec2 corner=vec2(i%2,i/2);
    vec4 sampleA=texelFetch(field,ivec2(floor(px)+corner),0);
    vec2 w=mix(1.-frac,frac,corner);
    if(abs(a.x-sampleA.x)<.001){
      sampleA.w+=round(a.w-sampleA.w);
      total+=sampleA*w.x*w.y;
      weight+=w.x*w.y;
    }
  }
  if(weight>.001)a=total/weight;
  int k=int(a.x*255.+.5);
  if(k==0)discard;
  if(k==31)k=3;
  float d=a.y*28.,ang=a.w*3.141593;
  if(k==9)ang=.82;
  vec3 n=plane.xyz;
  mat2 turn=mat2(cos(ang),-sin(ang),sin(ang),cos(ang));
  vec4 b=noiseAt(P*.032),m=noiseAt(P*.13),f=noiseAt(P*.53);
  vec3 p=P+4.8*b.xyz+1.88*m.xyz+.42*f.xyz;
  vec4 fine=noiseAt(P*1.14);
  float wet=m.x*.72+b.w*.64+fine.y*.44+f.x*.26;
  vec3 fibre=p,localN=n;
  // A fixed fibre frame per muscle avoids Moiré and large UV jumps when
  // the plane crosses an almost horizontal bundle.
  vec2 centreF=vec2(442.,485.);
  fibre.xy=turn*(p.xy-centreF);
  localN.xy=turn*n.xy;
  const vec2 adipose=vec2(1.,0.),alveoli=vec2(0.,1.),hepatic=vec2(1.);
  vec3 fat=material(p/43.,n,adipose)*vec3(1.03,1.07,1.06);
  fat=mix(fat,material((p.yzx+8.*b.yzx)/vec3(79.,84.,68.),n.yzx,adipose),.35);
  vec3 col=fat;
  float gloss=.5;
  float height=depression(k,d);
  float micro=dot(f.xyz,vec3(.23,.38,.25));
  float rough=.37;
  float scatter=.23;
  if(k==3||k==8||k==12||k==6)scatter=.66;
  if(k==2||k==22||k==28)scatter=.08;
  if(k==1||k==9){
    vec3 muscle=material(fibre/vec3(95.,62.,62.),localN,vec2(0.));
    // Fibres viewed end-on break into short fascicles instead of streaks.
    float crosscut=smoothstep(.41,.97,abs(localN.x));
    vec3 block=material(p/vec3(48.,61.,66.),n,vec2(2.,0.));
    vec3 cut=block*vec3(1.12,1.23,1.08);
    muscle=mix(muscle,cut,crosscut*.89);
    float bundles=abs(noiseAt(fibre*vec3(.012,.098,.092)+b.xyz*.46+m.xyz*.15).z);
    vec4 fascicle=noiseAt(fibre*vec3(.021,.276,.284)+.27*m.xyz);
    float fibreEdge=1.-smoothstep(.01,.097,abs(fascicle.x));
    muscle*=.95+.19*fascicle.y+.14*fibreEdge;
    micro+=.13*fibreEdge;
    float septum=1.-smoothstep(.0,.034,bundles);
    muscle=mix(muscle,fat,.37*septum*smoothstep(-.21,.31,b.w));
    col=muscle*vec3(1.08,.96,1.03)+vec3(.014,.031,.029);
    col*=k==1?.55+.58*a.z:.81;
    float fascia=(1.-smoothstep(.24,2.75+m.y*2.69,d))*(.83+b.x*.37);
    col=mix(col,fat,fascia);
    if(k==9)col=mix(col,material(p/48.,n,vec2(2.,0.)),.40);
    float streak=noiseAt(fibre*vec3(.034,.87,.8)).x;
    col+=streak*.039;
    micro+=streak*.32;
    col=mix(col,vec3(.63,.18,.135),.078);
    gloss=.7;
  }else if(k==30){
    float spar=lattice(P*.62+b.xyz*.33);
    col=mix(material(p/26.,n,vec2(3.,0.)),vec3(.95,.80,.63),.18+spar*.36+a.z*.89);
    gloss=.39;
    height=.19+.11*spar;
  }else if(k==28){
    float mineral=smoothstep(.28,.82,a.z);
    vec3 marrow=material(p/29.,n,vec2(3.,0.));
    col=mix(marrow*vec3(.94,.74,.73),vec3(.975,.859,.70),min(1.,.15+1.08*mineral));
    col=mix(col,vec3(.98,.933,.81),smoothstep(.85,.99,a.z));
    col+=micro*.08;
    gloss=.33;
  }else if(k==2||k==22){
    float cortex=1.-smoothstep(1.,2.5,d);
    vec3 marrow=material(p/31.,n,vec2(3.,0.));
    float trabecula=lattice(P*.58+.29*b.xyz);
    col=mix(marrow,vec3(.94,.765,.57),.10+.55*trabecula);
    height+=.21*trabecula*(1.-cortex);
    col=mix(col,vec3(.97,.88,.75)+micro*.13,cortex*.9);
    gloss=.26;
  }else if(k==4){
    col=material(p/74.,n,alveoli);
    col*=vec3(1.04,.96,1.02)*(.79+.21*a.z+.22*b.w);
    float pores=smoothstep(.15,.37,noiseAt(p*.56).y+.5*f.x);
    col*=.63+.37*smoothstep(.0,2.1,d);
    col*=1.-.18*pores;
    height-=.1*pores;
    gloss=.74;
    micro+=col.g*.65;
  }else if(k==5||k==16||k==14||k==15){
    col=material(p/59.,n,hepatic);
    if(k==16)col*=vec3(.53,.47,.85);
    if(k==5)col*=vec3(1.03,.85,.87)*(.85+.22*a.z);
    if(k==14||k==15){
      float ray=sin(a.z*146.+6.*b.z+2.*m.x);
      col=col*vec3(1.15,1.07,.96)+vec3(.07,.035,.01);
      if(k==15)col+=vec3(.19,.14,.105)+.071*ray;
    }
    col*=.47+.53*smoothstep(.0,2.25,d);
    micro+=col.r*.44;
    gloss=.88;
  }else if(k==6){
    // White matter follows the registered MRI labels. Fine capillaries
    // affect colour without changing the shape of the cortex.
    float wm=smoothstep(.60,.91,a.z);
    col=mix(vec3(.795,.585,.533),vec3(.944,.833,.697),wm);
    col*=.78+.25*smoothstep(.33,.56,a.z);
    col+=.041*m.x+.026*b.y;
    rough=.22;
    gloss=.65;
  }else if(k==29){
    col=mix(vec3(.32,.18,.149),vec3(.713,.505,.43),smoothstep(.10,.36,a.z))+.05*m.x;
    rough=.12;
    gloss=.83;
  }else if(k==7||k==13||k==18){
    vec3 mucosa=material(p/42.,n,vec2(2.,1.));
    col=mix(vec3(.21,.036,.024),vec3(.037,.003,.009),smoothstep(.0,5.,d));
    col+=mucosa*(k==18?.48:.06);
    if(k==13)col=mucosa*(.35+.43*exp(-d*.13))*(.87+.33*f.w);
    gloss=.13;
  }else if(k==8||k==12){
    vec3 lining=mix(fat,material(p/49.,n,vec2(2.,1.)),k==12?.56:.24);
    col=lining*vec3(1.06,.91,.92);
    float folds=1.3*m.w+b.x;
    col*=.91+.09*folds;
    if(k==12)col=mix(col,vec3(.85,.33,.29),a.z*.42);
    height+=folds*.18;
    gloss=.92;
  }else if(k==10||k==11||k==19||k==20||k==21||k==25){
    col=k==10?vec3(.39,.014,.032):vec3(.212,.011,.038);
    if((k==10||k==11)&&a.z>.92){
      vec3 trabeculae=material(p/85.,n,vec2(3.,1.));
      col=mix(col,trabeculae,.67)*(.89-.26*smoothstep(1.,10.,d));
      height+=.45*(trabeculae.r-.51);
    }
    if(k==19)col=vec3(.40,.20,.09)+micro*.25+vec3(b.w*.09+m.z*.15);
    if(k==20)col=vec3(.49,.269,.133);
    if(k==21)col=vec3(.21,.245,.09);
    if(k==25)col=vec3(.068,.031,.021);
    if(k==20)col=mix(col,fat,.13+.04*m.y);
    col*=.72+.28*smoothstep(0.,3.,d);
    rough=.24;gloss=k==19?.18:1.06;micro*=.29;
  }else if(k==17||k==24){
    col=mix(vec3(.92,.754,.612),fat,.41);
    if(k==24)col=mix(col,vec3(.98,.875,.74),.74);
  }else if(k==26){
    col=mix(vec3(.39,.215,.19),fat,smoothstep(0.,3.,d));
  }
  // Sample the local relief of the cut for crevice occlusion, surface
  // slope and soft scattering. The normal remains camera-independent.
  float occ=0.,transmission=0.;
  // Local attenuation from surrounding tissue and a short-range warm
  // scattering approximation. A cavity cannot contribute transmitted light.
  vec2 grad=vec2(0.);
  for(int i=0;i<12;i++){
    float theta=float(i)*2.39996+fine.y*.43;
    vec2 shift=vec2(cos(theta),sin(theta));
    float dist=.89+float(i)*.37;
    vec4 other=texture(field,coord+shift*dist/span);
    float stepH=clamp(depression(int(other.r*255.+.5),other.g*28.)-height,-.97,.97);
    grad+=shift*stepH/dist;
    occ+=max(0.,stepH)/dist;
    int neighbour=int(other.r*255.+.5);
    if(neighbour==1||neighbour==9||neighbour==5||neighbour==4)
      transmission+=exp(-dist*.48);
  }
  vec2 slopes=grad*.41;
  vec3 viewer=normalize(cameraPosition*vec3(1,-1,1)-P);
  vec3 light=normalize(.98*viewer+.45*vec3(-.51,-.80,.38));
  vec3 halfDir=normalize(viewer+light);
  vec3 normal=normalize(n-u*slopes.x-v*slopes.y+rough*(b.xyz*.66+m.xyz*.83+f.xyz*.55+fine.xyz*.28));
  float sparkle=pow(max(0.,dot(normal,halfDir)),155.);
  float bead=pow(max(0.,dot(normal,normalize(viewer+.32*vec3(.84,-.45,-.2)))),285.);
  float film=smoothstep(-.23,.36,wet);
  float glints=pow(max(0.,dot(normal,normalize(viewer+vec3(-.08,.15,.13)))),326.);
  float reflection=glints*.52*smoothstep(-.3,.3,fine.x)+(sparkle*.88+bead*.78)*(.09+1.08*film*film);
  float sheen=pow(max(0.,dot(normal,halfDir)),13.);
  float fresnel=pow(1.-clamp(dot(viewer,n),0.,1.),4.);
  col*=vec3(.99,.974,.978)*(.83+dot(normal,light)*.18+.15*b.g+.088*micro);
  vec3 falloff=vec3(.125,.18,.215)*(1.-scatter*vec3(.55,.32,.18));
  col*=exp(-falloff*occ);
  col+=scatter*min(1.,transmission*.34)*vec3(.066,.014,.005);
  // Water-like surface film with a rough microfacet lobe and softer
  // broad reflection. Reduce highlights when pixels cover many glints.
  float wetF=.021+.979*fresnel;
  float alpha=mix(.22,.092,film)*(.73+rough);
  float NdotH=max(0.,dot(normal,halfDir));
  float denom=1.+(alpha*alpha-1.)*NdotH*NdotH;
  float coat=wetF*alpha*alpha/(3.14159*denom*denom+.0002);
  float footprint=max(length(dFdx(samplePosition)),length(dFdy(samplePosition)));
  reflection=mix(.62*reflection+.22*min(coat,.92),.09*sheen,smoothstep(1.1,4.,footprint)*.79);
  if(k==1||k==6||k==3||k==8||k==12){
    float vessel=lattice(P*.113+m.xyz*.105)*smoothstep(.04,.31,b.y);
    col=mix(col,col*vec3(.95,.49,.47),vessel*(k==3?.43:.22));
  }
  col+=gloss*(vec3(.9,.94,1.)*(reflection+sheen*.074+fresnel*.13))*exp(-occ*.25);
  gl_FragColor=vec4(col,1.);
}
