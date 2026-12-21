import {trace,cardiacOutline} from './thorax.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'

// Coarse outlines in original 900x600 plate pixels. The transforms use
// rib or abdominal wall span and spinal canal to ventral wall depth.
// Reverse the horizontal axis to match the camera looking from the head.
const lungL=[[410,192],[393,177],[341,176],[305,182],[270,204],[249,247],[239,311],[240,358],[253,409],[277,457],[318,496],[308,454],[311,409],[329,369],[366,334],[400,309],[414,281],[390,252],[394,218]]
const lungR=[[488,223],[504,196],[529,183],[565,185],[607,209],[633,255],[651,312],[652,370],[636,430],[610,470],[560,506],[575,455],[568,406],[545,360],[490,313],[483,296],[504,268]]
const kidneyL=[[198,238],[199,211],[213,182],[243,165],[278,160],[315,167],[340,183],[352,207],[352,233],[338,258],[309,275],[268,282],[232,280],[209,269]]
const kidneyR=[[492,221],[500,195],[524,171],[559,154],[587,151],[603,163],[602,200],[594,223],[577,237],[547,249],[514,250],[496,241]]
const renal5=[[504,194],[515,159],[548,137],[580,125],[607,126],[627,144],[631,175],[623,200],[602,221],[576,232],[536,232],[513,221]]
const liver=[[211,272],[240,322],[278,340],[352,356],[407,317],[428,324],[421,388],[458,410],[522,437],[585,440],[629,437],[608,398],[577,335],[532,317],[500,275],[458,247],[489,171],[513,118],[552,98],[584,106],[627,132],[656,172],[674,223],[681,299],[675,353],[649,436],[606,493],[536,537],[460,556],[425,552],[435,520],[377,535],[332,522],[277,487],[233,422],[211,347]]
const stomach=[[219,253],[231,209],[263,177],[288,194],[307,220],[347,240],[380,244],[411,275],[398,310],[370,335],[346,347],[309,347],[268,333],[239,306]]
const map=(x0,y0,sx,sy,canal,center=488)=>points=>points.map(([x,y])=>[300+2*(x0-x)*sx,300+2*(canal+(y-y0)*sy-center)])
const thorax=map(446,169,206/414,227/397,397,510)
const abd3=map(438,85,190/470,229/505,392)
const abd5=map(454,92,182/500,222/490,387)
const abd7=map(433,105,182/546,218/485,382)
const entries=[
  ['T390','Heart',[9,31,32],[cardiacOutline()]],
  ['T390','Lungs',[4],[thorax(lungL),thorax(lungR)]],
  ['T535','Liver',[5],[abd3(liver)]],
  ['T535','Stomach',[12,13],[abd3(stomach)]],
  ['T570','Right kidney',[14,15],[abd5(renal5)]],
  ['T600','Right kidney',[14,15],[abd7(kidneyR)]],
  ['T600','Left kidney',[14,15],[abd7(kidneyL)]]
]
const folders=process.argv.slice(2)
const load=(dir,cut)=>readFileSync(join(dir,cut+'.raw'))
function score(ref,pred){
  let n=0,m=0,both=0,dx=0,dy=0,x=0,y=0
  for(let i=0;i<600*600;i++){
    if(ref[i]){n++;x+=i%600;y+=Math.floor(i/600)}
    if(pred[i]){m++;dx+=i%600;dy+=Math.floor(i/600)}
    if(ref[i]&&pred[i])both++
  }
  return {dice:+(2*both/(n+m)).toFixed(3),offsetMm:+(Math.hypot(x/n-dx/m,y/n-dy/m)/3.6).toFixed(2)}
}
const rows=entries.map(([cut,name,ids,polygons])=>{
  const masks=polygons.map(p=>trace(p))
  const ref=masks[0].map((_,i)=>Number(masks.some(m=>m[i])))
  const results=folders.map(dir=>score(ref,load(dir,cut).map((id,i)=>
    Number(ids.includes(id)&&(!name.includes('kidney')||(i%600>=300)===name.startsWith('Left'))))))
  console.log(cut,name,...results)
  return {cut,name,polygons,results}
})
const motion=folders.map(dir=>{
  const lung=name=>load(dir,name).map(k=>Number(k===4))
  const rest=lung('S88')
  const series=Array.from({length:12},(_,i)=>score(rest,lung('R'+i)).dice)
  console.log(dir,Math.min(...series),series.reduce((a,b)=>a+b)/series.length)
  return series
})
writeFileSync(join(folders.at(-1),'metrics.json'),JSON.stringify({rows,motion},null,2))
