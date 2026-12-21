precision highp sampler3D;
uniform sampler3D noiseMap;
uniform sampler2D atlas;
uniform vec4 plane;
uniform vec3 base;
uniform int id;
varying vec3 P,N,posed;
varying float light;
vec3 noiseAt(vec3 p){return texture(noiseMap,p/64.).xyz-.5;}
vec3 tissue(vec2 p,vec2 tile){
  return texture2D(atlas,.5*tile+.015+.47*abs(fract(p*.5)*2.-1.)).rgb;
}
void main(){
  float depth=-dot(vec4(posed,1.),plane);
  if(depth<0.)discard;
  bool wall=id==0,bone=id==2||id==28;
  vec3 n=normalize(N)*(wall?-1.:1.);
  vec3 eye=normalize(vec3(viewMatrix[0].z,-viewMatrix[1].z,viewMatrix[2].z));
  vec3 broad=noiseAt(P*.043),grain=noiseAt(P*.24),fine=noiseAt(P*1.17);
  vec3 p=(P+4.*broad+grain)/(wall?88.:53.);
  vec3 w=pow(abs(n),vec3(4.));
  w/=dot(w,vec3(1.));
  vec2 tile=wall?vec2(0.):bone?vec2(1.,0.):id==4?vec2(0.,1.):vec2(1.);
  vec3 tex=w.z*tissue(p.xy,tile)+w.y*tissue(p.xz,tile)+w.x*tissue(p.yz,tile);
  vec3 albedo=base*(.95+.17*broad.x+.092*grain.z+.062*fine.y);
  if(bone)albedo=mix(albedo,tex,.19);
  else if(wall){
    albedo=tex*vec3(.84,.85,.87)+vec3(.04,.043,.03);
    albedo=mix(vec3(.98,.76,.51),albedo,smoothstep(1.,6.,depth+grain.x*2.));
  }else{
    albedo*=.72+.61*dot(tex,vec3(.53,.33,.14));
    if(id==4)albedo=mix(albedo,tex,.38);
    if(id==17)albedo*=.88+.12*smoothstep(-.76,-.35,sin(.645*(P.x+P.y)*.707+broad.x*.6));
    if(id==25)albedo=mix(vec3(.86,.76,.64),vec3(.12,.074,.066),smoothstep(11.,15.,abs(P.z)-61.-.48*(P.x-101.)));
  }
  n=normalize(n+.10*grain+.082*fine);
  vec3 key=normalize(vec3(-.57,-.82,.15)+.46*eye);
  vec3 side=normalize(vec3(.8,-.5,-.65));
  float ao=wall?.72-.29*smoothstep(9.,165.,depth):.23+.77*light;
  float diffuse=.43+.47*max(0.,dot(n,key))+.19*max(0.,dot(n,eye))+.15*max(0.,dot(n,side));
  float edge=pow(1.-max(0.,dot(eye,n)),3.);
  float spec=pow(max(0.,dot(n,normalize(key+eye))),bone?28.:68.);
  float rim=pow(max(0.,dot(n,normalize(side+eye*.55))),15.);
  vec3 col=albedo*diffuse*ao;
  col+=vec3(1.,.92,.83)*(spec*(bone?.14:wall?.09:.32)+.13*rim)*ao;
  col+=vec3(.64,.78,.97)*edge*(wall?.05:.23)*ao;
  gl_FragColor=vec4(col,1.);
}
