// Reslice the anatomical fields into tissue ID, boundary distance,
// local density and principal fibre angle. All lengths are in model units.
precision highp sampler3D;
uniform sampler3D skin,noiseMap,skull,neural,marrow;
uniform sampler2D profiles;
uniform vec3 offset,dimensions;
uniform float pitch;
uniform int layers;
varying vec3 worldSample;
uniform bool animated;
uniform sampler2D restMap;
flat varying vec4 A,B,C,D;
vec4 noiseAt(vec3 p){return texture(noiseMap,p/64.)-.5;}
float norm2(vec2 p,float e){
  vec2 a=pow(abs(p),vec2(e));
  return pow(a.x+a.y,1./e);
}
float loft(int index, vec3 p, float exponent, out vec2 q){
  int j=2*(index-1),x=int(p.x);
  float t=fract(p.x);
  vec4 h=mix(texelFetch(profiles,ivec2(x,j),0),texelFetch(profiles,ivec2(x+1,j),0),t);
  if(h.y<.01||h.w<.01)discard;
  float skew=mix(texelFetch(profiles,ivec2(x,j+1),0).x,texelFetch(profiles,ivec2(x+1,j+1),0).x,t);
  q.x=(p.y-h.x)/h.y;
  q.y=(p.z-h.z+q.x*skew)/h.w;
  return (1.-norm2(q,exponent))*min(h.y,h.w);
}
void main(){
  vec3 P=worldSample;
  if(animated&&C.b==0.){
    vec4 local=texelFetch(restMap,ivec2(gl_FragCoord.xy),0);
    P=local.xyz+vec3(450.,460.,0.);
    if(local.w==0.){
      if(C.w!=0.||(layers!=0&&(layers&4)==0))discard;
      gl_FragDepth=.999;gl_FragColor=vec4(26./255.,0.,0.,0.);return;
    }
  }
  int kind=int(C.w+.5);
  // In isolated layer views retain only the requested caps. The scan
  // contains both mineral and neural tissue, resolved per sample below.
  if(layers!=0&&kind!=28){
    if(kind==0){
      if((layers&4)==0)discard;
    }else if(C.g==0.||(C.g==2.?(layers&1)==0:(layers&2)==0))discard;
  }
  vec3 q=P-A.xyz;
  #ifdef BAKE
    if(kind==28)discard;
  #endif
  if(kind==28){
    if(layers==4||any(greaterThan(abs(q),B.xyz)))discard;
    vec3 coord=((P-vec3(24,165,-102))/.75+.5)/vec3(textureSize(skull,0));
    float density=texture(skull,coord).r;
    // 240 HU in the registered skull, with the continuous attenuation
    // retained for the cortical, cancellous and dental material response.
    if(density>=70./255.){
      gl_FragColor=vec4(28./255.,.22,density,0.);
    }else{
      vec3 local=((P-vec3(126,189,-54))/.75+.5)/vec3(textureSize(neural,0));
      float tissue=texture(neural,local).r;
      if(tissue>=.08)gl_FragColor=vec4((tissue<.36?29.:6.)/255.,.30,tissue,0.);
      else{
        vec3 trabecular=(P-vec3(24,165,-102)+.5)/vec3(textureSize(marrow,0));
        if(texture(marrow,trabecular).r<.48)discard;
        gl_FragColor=vec4(30./255.,.24,density,0.);
      }
    }
    if(layers!=0){
      int scan=int(gl_FragColor.r*255.+.5);
      bool bone=scan==28||scan==30;
      if(bone?(layers&1)==0:(layers&2)==0)discard;
    }
    gl_FragDepth=.001;
    return;
  }
  if(D.x>0.){
    vec3 ab=B.xyz-A.xyz;
    if(length(q-ab*clamp(dot(q,ab)/max(.00001,dot(ab,ab)),0.,1.))>max(D.x,D.y)+10.)discard;
  }
  float edge=(127.5-texture(skin,(P/pitch+offset)/dimensions).r*255.)*.125;
  // Close to the toes a blanket 4 mm inset erases entire phalanges.
  float inset=7.2+1.1*texture(noiseMap,P/313.).r;
  if(kind==2)inset=mix(inset,1.7,smoothstep(779.,855.,P.y));
  if(kind!=0&&edge<inset)discard;
  vec4 largeN=noiseAt(P*.018),n=noiseAt(P*.051+largeN.xyz*.42),m=noiseAt(P*.19);
  vec3 bend=largeN.xyz*9.3+n.xyz*4.1+m.xyz*1.63;
  float wrinkle=1.8*n.w+1.3*m.w+noiseAt(P*.65).x;
  vec3 p=P+bend*(kind==2||kind==22?.32:1.);
  float sd=0.,r=1.,angle=atan(D.z,D.y+.0001),amount=C.r;
  vec3 pos=p-A.xyz;
  if(kind==0&&edge< -2.){gl_FragDepth=.999;gl_FragColor=vec4(26./255.,0.,0.,0.);return;}
  if(kind==0){
    // Leave a rim of dermis and subcutis in the open-shell view.
    if(layers!=0&&edge>8.2+wrinkle)discard;
    sd=edge;
    float subcut=edge+wrinkle+largeN.z*7.;
    if(edge<2.7){kind=26;}
    else if(subcut<13.5){kind=3;}
    else{
      kind=1;
      angle=smoothstep(470.,650.,p.y)*1.53;
      angle+=.66*(1.-smoothstep(277.,366.,p.x));
      amount=.72+n.g*.28;
      sd=subcut-12.;
    }
  }else if(D.w>0.){
    vec2 h;
    sd=loft(int(D.w+.5),p,kind==23?2.22:kind==6?2.35:2.05,h);
    if(sd<-.9)discard;
    if(kind==23){
      // Chest and abdomen share a curved diaphragm. Its lateral and
      // crural attachments run well caudal to its ventral central dome.
      float dz=abs(p.z),dy=(p.y-555.)/113.;
      float dome=448.+53.*dy*dy+39.*pow(dz/100.,2.)-14.*dy;
      float dia=p.x-dome;
      float hilum=abs(p.z-5.)-6.-12.*exp(-pow(abs(p.x-374.)/66.,2.))*exp(-pow(abs(p.y-471.)/32.,2.));
      if(abs(dia)<3.5){
        kind=1;angle=1.45;amount=.81;sd=3.5-abs(dia);
      }else if(dia<0.){
        // Lobes follow the inside of the ribs and meet the mediastinum.
        float inner=hilum+smoothstep(475.,555.,p.y)*12.-smoothstep(421.,469.,p.y)*3.;
        inner-=smoothstep(540.,620.,p.y)*10.;
        inner+=4.*sin(.05*p.x+.04*p.y);
        inner+=3.*exp(-pow(abs(p.y-520.)/29.,2.));
        if(p.x<340.)inner-=8.;
        if(inner<0.)kind=3;
        else{
          kind=4;
          float caudal=p.x-388.+(p.y-490.)*.51-dz*.22+8.*sin(.054*p.y)+.0019*(p.y-520.)*(p.y-520.);
          float middle=p.x-352.+(p.y-516.)*.34+dz*.058;
          float fissure=abs(caudal);
          if(p.z<0.)fissure=min(fissure,abs(middle)+max(0.,500.-p.y)*.4);
          sd=min(sd,min(min(-dia-3.5,inner),fissure+.1));
          amount=.75+.18*tanh(caudal*.4)+.07*sign(p.z);
        }
      }else{
        float posterior=548.+.08*(p.y-513.)-p.z*.32-19.*pow(abs(p.y-553.)/69.,2.)+7.*sin(.062*p.y+.029*p.z);
        if(p.x>posterior||p.y<440.&&p.z>0.)kind=3;
        else{
          kind=5;
          // Interlobar clefts converge on the porta hepatis.
          float lobe=p.z+.47*(p.x-520.)-.49*(p.y-540.)-.003*(p.x-502.)*(p.y-537.)+sin(p.y*.056)*4.;
          float cleft=min(abs(lobe+27.),min(abs(lobe-19.),abs(lobe-64.)));
          cleft+=max(0.,518.-p.y)*.5;
          float cut=abs(p.x-499.+.21*(p.y-550.)+.15*dz+sin(p.y*.074)*4.);
          cut+=max(0.,550.-p.y)+max(0.,18.-dz)+max(0.,16.-cleft);
          sd=min(sd,min(min(dia-3.5,posterior-p.x),min(cleft,cut)));
          amount=.74+.16*sin(floor((lobe+23.)/39.)*3.7);
        }
      }
    }else if(kind==9){
      sd-=max(0.,.53-h.x)*abs(h.y)*7.3;
      if(sd<0.)discard;
      angle=.6+.78*h.x-.23*h.y;
      if(sd<2.3+2.*n.x)kind=31;
    }else if(kind==10||kind==11){
      amount=1.;
      // A concave interventricular septum and trabeculated wall
      if(D.w==4.)sd-=max(0.,p.z+10.)*exp(-h.x*h.x*5.)*1.47;
      sd+=n.y*4.6+m.y*2.5+1.1*sin(p.x*.61+p.z*.31)+.9;
      // The septum is a shared no-lumen region, curved toward the right.
      float septum=p.z+8.5-.24*(p.x-387.)-.0048*(p.y-545.)*(p.y-545.);
      if(D.w==4.)sd=min(sd,-septum-5.);
      if(D.w==3.)sd=min(sd,septum-5.);
      if(D.w==3.||D.w==5.){
        float annulus=p.y-519.-.20*(p.z-18.)+1.6*sin(.26*p.x);
        sd=min(sd,(D.w==3.?annulus:-annulus)-1.65);
      }
    }else if(kind==12){
      float a=atan(h.x,h.y+.00001);
      float fold=sin(14.*a+.13*p.x+n.y*1.44+sin(h.y*13.)*.48)*.5+.5;
      fold*=.88+.37*sin(.37*p.x+.2*p.z);
      float d=sd-10.1-15.8*fold*fold-1.3*wrinkle;
      if(d>0.){kind=13;sd=d;}
      else {amount=clamp(sd/14.,0.,1.);sd=min(sd,-d);}
    }else if(kind==20){
      if(sd<4.)kind=8;
      else sd-=4.;
    }
  }else if(D.x>0.){
    vec3 ab=B.xyz-A.xyz;
    float t=clamp(dot(pos,ab)/max(dot(ab,ab),.001),0.,1.);
    pos-=t*ab;
    r=mix(D.x,D.y,t);
    sd=r-length(pos);
    angle=atan(ab.y,ab.x+.0001);
    if(kind==8||kind==18||kind==19){
      sd+=wrinkle*.53+sin(p.x*.13+p.y*.09+p.z*.056)*r*.07;
      if(kind==18){
        float mucosa=3.1+3.6*n.y+1.28*m.z+.56*sin(.57*p.y+.64*p.z);
        // Wrinkles in body coordinates stay continuous at curve joints.
        float fold=noiseAt(p*.27).y;
        sd-=mucosa+1.45*fold+.62*sin(.82*p.x+.47*p.z+1.3*noiseAt(p*.12).z);
      }
      amount=r/20.;
    }
  }else{
    pos.xy=mat2(D.y,-D.z,D.z,D.y)*pos.xy;
    vec3 a=pos/B.xyz;
    r=min(B.x,min(B.y,B.z));
    if(kind==27){
      sd=(1.-length(a))*r;
      float turbinates=abs(sin(pos.z*.56+1.76*sin(pos.y*.23)+.12*pos.x+n.z*2.)*cos(pos.y*.31+.09*pos.x));
      if(sd>0.){ kind=turbinates>.25?7:8;amount=turbinates; }
    }else if(kind==22){
      // Rounded rectangular vertebral centra with cortical end plates.
      sd=(1.-norm2(vec2(norm2(a.xy,3.15),a.z),2.75))*r;
    }else if(kind==14){
      a.z*=sign(A.z);
      a.z-=.16*a.x*a.x+.41*exp(-a.x*a.x*10.-a.y*a.y*6.);
      sd=(1.-length(a))*r;
      // Fused medulla and longitudinal renal crest. Narrow pelvic
      // recesses interrupt the medulla around the central sinus.
      float ridge=sin(18.*a.x+1.1*a.z+.58*wrinkle);
      float sinus=length(vec3(a.x*1.45,a.y*3.25,(a.z+.47)*1.75));
      float recess=abs(ridge)+abs(a.z+.25)*.93;
      amount=atan(a.y,a.z+.34)*.159+.5;
      if(sd>6.6+.87*wrinkle+ridge*1.41)kind=15;
      if(sinus<.86||a.z<-.38&&norm2(a.xy*vec2(2.48,6.5),1.8)<1.)kind=3;
      if(abs(a.x)<.58&&abs(a.y)<.35&&a.z>-.41&&a.z<.04){
        if(abs(a.y)<.105+.06*ridge)kind=15;
        else if(recess<.36&&abs(a.y)<.29)kind=17;
      }
    }else{
      if(kind==1){
        a+=.115*largeN.yxz+.075*n.xzy;
        a.y+=.18*a.x*a.x*sign(A.z+.1);
        a.z+=a.x*a.y*.27;
        a.y*=1.+.17*a.x;
      }
      sd=(1.-length(a))*r;
      if(kind==1){
        sd=(1.-norm2(vec2(norm2(a.xy,2.43),a.z+.14*a.x*a.x),2.4))*r;
      }
    }
  }
  if(layers!=0&&C.w==23.&&kind!=4&&kind!=5)discard;
  sd+=wrinkle*(kind==1||kind==6?.83:.32);
  if(sd<0.&&C.w>0.)discard;
  // Deeper samples win within a single sweep, eliminating the circular
  // interfaces between neighbouring pieces of a curved tube.
  float depth=B.w+1.+clamp(sd/64.,0.,.99);
  // Resolve overlaps within the muscle compartment by interior distance,
  // rather than painting a complete oval on top of another muscle.
  if(D.w<0.)depth=8.+34.*clamp(sd/(.6*r+9.),0.,1.)+.012*B.w;
  gl_FragDepth=1.-depth/1024.;
  #ifdef BAKE
    // Separate the surfaces along the lobar fissures of the lung.
    if(kind==4&&sd<1.1)discard;
    if(C.w!=23.)kind=C.b>0.?31+int(C.b):int(C.g);
  #endif
  gl_FragColor=vec4(float(kind)/255.,clamp(sd/28.,0.,1.),amount,fract(angle/3.141593));
}
