// Decode only the CT-derived components of Vet Atlas in anatomical axes.
// Source dimensions are metres. Output coordinates are millimetres.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {Vector3} from 'three'
const dir=process.argv[2]
const bytes=readFileSync(join(dir,'visceral.glb'))
const digest=createHash('sha256').update(bytes).digest('hex')
if(digest!=='865408e9963cc7460ab12b9ca75b693861fed196717189d83e4e4fe175f64ede')
  throw Error('Unexpected Vet Atlas input. See TORSO.md for the pinned asset.')
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const {scene}=await loader.parseAsync(Uint8Array.from(bytes).buffer,'')
scene.updateMatrixWorld(true)
scene.traverse(node=>{
  if(!node.isMesh)return
  const name=node.name.replace('dog_visceral_','')
  if(!/^(heart|lungs_[LR]|stomach|liver|kidneys_[LR])$/.test(name))return
  const g=node.geometry,v=new Vector3(),p=new Float32Array(g.attributes.position.count*3)
  const min=[Infinity,Infinity,Infinity],max=min.map(a=>-a)
  for(let i=0;i<p.length/3;i++){
    v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(node.matrixWorld)
    p.set([v.z*1000,-v.y*1000,-v.x*1000],i*3)
    for(let j=0;j<3;j++){
      min[j]=Math.min(min[j],p[i*3+j])
      max[j]=Math.max(max[j],p[i*3+j])
    }
  }
  console.log(name,min.map(Math.round),max.map(Math.round))
  writeFileSync(join(dir,name+'.xyz'),p)
  writeFileSync(join(dir,name+'.tri'),new Uint32Array(g.index.array))
})
