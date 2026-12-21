import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { loadDog } from './surface'
import { createSection } from './section'
import { clips,pose } from './motion'
import { loadLayers } from './layers'
import { unitsPerCm } from './grid'
const $=selector=>document.querySelector(selector)
document.querySelectorAll('button svg').forEach(svg=>svg.setAttribute('viewBox','0 0 24 24'))
const renderer=new T.WebGLRenderer({antialias:true,alpha:true,stencil:true})
const scene=new T.Scene()
document.body.prepend(renderer.domElement)
const V=T.Vector3, camera=new T.OrthographicCamera(-1,1,1,-1,1,7000)
const controls=new OrbitControls(camera,renderer.domElement)
controls.minZoom=.55
controls.maxZoom=12
controls.zoomToCursor=true
controls.enableDamping=false
const plane={value:new T.Vector4(0,0,0,-1)}
const buttons=[...document.querySelectorAll('nav button')]
const depth=$('#depth'),yaw=$('#yaw'),tilt=$('#tilt')
const center=new V(450,-477,0)
const OBLIQUE=4,CAMERA=5
let mode=0,dog,section,span,queued=false
const normal=new V(0,0,1)
let layers,loading,states=['Whole','Whole','Whole']
const menu=$('#layer-menu')
function showMenu(open){
  menu.hidden=!open
  $('#layers').setAttribute('aria-expanded',open)
}
$('#layers').onclick=()=>showMenu(menu.hidden)
addEventListener('pointerdown',e=>{
  if(!e.target.closest('#layer-menu,#layers'))showMenu(false)
})
addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!menu.hidden){showMenu(false);$('#layers').focus()}
})
const rows=['Skin','Bones','Organs'].map((name,i)=>{
  const row=document.createElement('div')
  row.setAttribute('role','group')
  row.setAttribute('aria-label',name)
  row.textContent=name
  $('#layer-rows').append(row)
  return ['Cut','Whole','Off'].map(state=>{
    const b=document.createElement('button')
    row.append(b)
    b.textContent=state
    b.onclick=()=>{
      states[i]=state
      if(!mode&&state==='Cut')choose(1)
      else syncLayers()
    }
    return b
  })
})
function syncLayers(){
  rows.forEach((buttons,i)=>buttons.forEach(b=>{
    b.setAttribute('aria-pressed',states[i]===b.textContent)
    b.disabled=b.textContent==='Off'&&states.every((v,j)=>j===i||v==='Off')
  }))
  $('#layers').classList.toggle('active',states.some(s=>s!==(mode?'Cut':'Whole')))
  invalidate()
}
$('#cutaway').onclick=()=>{
  states=['Cut','Whole','Whole']
  choose(1)
  home(new V(-.42,.13,1))
  showMenu(false)
}
$('#all-cut').onclick=()=>{
  states.fill('Cut')
  if(!mode)choose(1)
  else syncLayers()
  showMenu(false)
}
function warmLayers(){
  if(loading)return
  const status=$('#load')
  status.textContent='Preparing layers…'
  status.classList.add('busy')
  loading=loadLayers(dog,section,plane).then(model=>{
    layers=model
    scene.add(layers)
    status.classList.remove('busy')
    invalidate()
  }).catch(err=>{
    console.error(err)
    loading=null
    choose(0)
    status.textContent='Layers unavailable. Select again to retry.'
    setTimeout(()=>status.classList.remove('busy'),3000)
  })
}

const clip=$('#clip'),play=$('#play'),scrub=$('#phase'),speed=$('#speed')
let phase=0,playing=false,then=0,lastPose=null
for(const name of Object.keys(clips))clip.add(new Option(name,name))
function playback(on){
  playing=on
  then=performance.now()
  play.setAttribute('aria-label',on?'Pause':'Play')
  play.querySelector('path').setAttribute('d',on?'M6 4h4v16H6zm8 0h4v16h-4z':'M7 4v16l13-8Z')
  invalidate()
}
function selectMotion(name){
  clip.value=name
  phase=0
  $('#timeline').hidden=!clips[name]
  resize()
  playback(!!clips[name])
}
clip.onchange=()=>selectMotion(clip.value)
play.onclick=()=>clips[clip.value]?playback(!playing):selectMotion('Walk')
scrub.oninput=()=>{phase=scrub.value/1000;playback(false)}
document.addEventListener('visibilitychange',()=>{then=performance.now()})
function animate(){
  const now=performance.now()
  if(playing){
    phase=(phase+(now-then)*Number(speed.value)/(clips[clip.value]*1000))%1
    then=now
    invalidate()
  }
  scrub.value=Math.round(phase*1000)
  const key=clip.value+phase
  if(key===lastPose)return
  lastPose=key
  const frame=clips[clip.value]?pose(clip.value,phase):null
  dog.rig.set(frame)
  section.frame=frame
  shadow.position.x=560+(frame?.dx||0)
  shadow.material.uniforms.strength.value=1-.88*(frame?.height||0)
}

const shadow=new T.Mesh(new T.PlaneGeometry(1500,900),new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{strength:{value:1}},
  vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float strength;varying vec2 p;
    void main(){
      vec2 a=vec2(abs(p.x-25.)-248.,abs(p.y)-106.);
      float f=exp(-dot(a/vec2(52.,34.),a/vec2(52.,34.)));
      float g=exp(-dot(a/vec2(96.,73.),a/vec2(96.,73.)));
      vec2 q=p/vec2(403.,185.);
      gl_FragColor=vec4(.011,.012,.016,strength*(.65*f+.35*g+.46*exp(-dot(q,q)*1.65)));
    }`
}))
shadow.rotation.x=-Math.PI/2
shadow.position.set(560,-899,0)
scene.add(shadow)
function draw(){
  queued=false
  const view=camera.position.clone().sub(controls.target).normalize()
  shadow.visible=!mode&&view.y>.005
  const cm=innerHeight*unitsPerCm*camera.zoom/span
  const scale=[.5,1,2,5,10,20].filter(n=>cm*n<Math.min(123,innerWidth*.19)).pop()||.5
  $('.scale div').style.width=scale*cm+'px'
  $('.scale span').textContent=scale+' cm'
  if(section){
    animate()
    const filled=states.every(s=>s==='Cut')
    const open=!filled&&states[0]!=='Whole'
    if(open&&!layers){warmLayers();return}
    if(layers)layers.visible=open
    dog.mesh.visible=states[0]!=='Off'
    shadow.visible=shadow.visible&&dog.mesh.visible
    // Zero selects the conventional solid section. Each other bit
    // requests the cap of one independently clipped surface.
    const cut=(states[1]==='Cut'?1:0)|(states[2]==='Cut'?2:0)|(states[0]==='Cut'?4:0)
    section.visible=filled||open&&cut!==0
    if(mode){
      // Anatomical +y points down. Use the exact orthographic view axis,
      // independent of pan, zoom, and the manual sliders' angular steps.
      view.y=-view.y
      section.poseSkin()
      if(section.frame||section.wasMoving||mode===CAMERA&&!normal.equals(view))
        projectBounds(mode===CAMERA?view:normal)
      section.wasMoving=!!section.frame
      const flip=normal.dot(view)<0?-1:1
      const d=+depth.value/1000
      const dist=section.bounds.min*(1-d)+section.bounds.max*d
      plane.value.set(normal.x,normal.y,normal.z,-dist).multiplyScalar(flip)
      if(section.visible)section.compileSlice(renderer,camera,invalidate,filled?0:cut)
      else section.exterior()
      if(!open&&!filled)plane.value.set(0,0,0,-1)
    }else{plane.value.set(0,0,0,-1);section.exterior()}
    if(open)layers.update(states)
    if(dog.mesh.visible)dog.groom(camera,open)
  }
  renderer.render(scene,camera)
}
function invalidate(){
  if(!queued){queued=true;requestAnimationFrame(draw)}
}
function resize(){
  renderer.setPixelRatio(Math.min(devicePixelRatio,2))
  renderer.setSize(innerWidth,innerHeight)
  const reserved=innerHeight<530?65:mode===OBLIQUE?203:mode?158:106
  span=Math.max((mode===3?600:950)*innerHeight/Math.max(180,innerHeight-reserved),(mode===2?650:1030)*innerHeight/innerWidth)
  if(clips[clip.value])span=Math.max(span*(clip.value==='Jump'?1.27:1.08),(clip.value==='Jump'?1540:1230)*innerHeight/innerWidth)
  // Offset the orthographic frustum so orbiting keeps the centre of the
  // model above the controls even when turning to the opposite side.
  const shift=span*(mode===OBLIQUE ? .10 : mode ? .064 : .038)
  camera.top=span/2-shift
  camera.bottom=-span/2-shift
  camera.right=span*innerWidth/innerHeight/2
  camera.left=-camera.right
  camera.updateProjectionMatrix()
  invalidate()
}
function home(dir){
  controls.target.copy(center)
  camera.position.copy(center).addScaledVector(dir.normalize(),2500)
  camera.zoom=1
  camera.updateProjectionMatrix()
  controls.update()

  invalidate()
}
function projectBounds({x,y,z}){
  normal.set(x,y,z)
  const verts=dog.mesh.geometry.userData.posed||dog.mesh.geometry.attributes.position.array
  let min=Infinity,max=-Infinity
  for(let i=0;i<verts.length;i+=3){
    const v=verts[i]*x+verts[i+1]*y+verts[i+2]*z
    min=Math.min(v,min);max=Math.max(v,max)
  }
  section.bounds={min,max}
}
function setPlaneBounds(direction){
  if(!section)return
  const a=yaw.value*Math.PI/180,b=tilt.value*Math.PI/180
  projectBounds(direction??new V(Math.sin(a)*Math.cos(b),-Math.sin(b),Math.cos(a)*Math.cos(b)))
  yaw.title=Number(yaw.value).toFixed(1)+'°'
  tilt.title=Number(tilt.value).toFixed(1)+'°'
  invalidate()
}
function align(){
  const dir=camera.position.clone().sub(controls.target).normalize()
  yaw.value=Math.atan2(dir.x,dir.z)*180/Math.PI
  tilt.value=Math.asin(dir.y)*180/Math.PI
  setPlaneBounds(dir.setY(-dir.y))
}
function choose(i){
  const keepPosition=(i===CAMERA&&mode!==0)||(i===OBLIQUE&&mode===CAMERA)
  if(!i)states.fill('Whole')
  else if(states.every(s=>s==='Whole'))states.fill('Cut')
  else if(states[0]==='Whole')states[0]='Cut'
  mode=i
  syncLayers()
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  $('#adjust').hidden=!i
  $('#angles').hidden=i!==OBLIQUE
  resize()
  if(i===OBLIQUE){
    align()
  }else if(i!==CAMERA){
    yaw.value=i===2?-90:0
    tilt.value=i===3?90:0
    home([new V(-.81,.14,1),new V(-.16,.075,1),new V(-1,.04,.12),new V(0,1,.17)][i])
    setPlaneBounds()
  }
  if(!keepPosition)depth.value=i===2?570:500
  depth.oninput()
}
buttons.forEach((b,i)=>b.onclick=()=>choose(i))
yaw.oninput=tilt.oninput=()=>setPlaneBounds()
depth.oninput=()=>{$('output').value=Math.round(depth.value/10)+'%';invalidate()}
$('#align').onclick=align
$('#reset').onclick=()=>{selectMotion('Stand');choose(0)}
$('#expand').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
if(!document.fullscreenEnabled)$('#expand').style.display='none'
$('#info').onclick=()=>$('dialog').showModal()
$('#close').onclick=()=>$('dialog').close()
for(const [id,ratio] of [['plus',1.25],['minus',.8]]){
  $('#'+id).onclick=()=>{
    camera.zoom=T.MathUtils.clamp(camera.zoom*ratio,controls.minZoom,controls.maxZoom)
    camera.updateProjectionMatrix()
    invalidate()
  }
}
addEventListener('keydown',e=>{if(e.key==='r')$('#reset').click()})
renderer.domElement.ondblclick=e=>{
  const ray=new T.Raycaster()
  ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera)
  const delta=ray.ray.origin.sub(camera.position).add(new V(0,(camera.top+camera.bottom)*-.5/camera.zoom,0).applyQuaternion(camera.quaternion))
  camera.position.add(delta);controls.target.add(delta)
  controls.update()
}
addEventListener('resize',resize)
controls.addEventListener('change',invalidate)
choose(0)
loadDog(plane).then(async model=>{
  dog=model
  section=await createSection(dog,plane)
  scene.add(dog.mesh,section)
  setPlaneBounds()
  draw()
  document.body.classList.add('ready')
}).catch(err=>{
  console.error(err)
  $('#load').textContent='Unable to load model. Reload to retry.'
})
