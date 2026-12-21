// Approximate heart outline traced on the 900 x 600 Minnesota plate.
// The atlas plate and standing model show different dogs and postures.
// Align using the thorax alone. Do not fit the transform to the heart.
export const thorax={
  name:'Thorax',center:[390,510,0],normal:[-1,0,0],u:[0,0,1],v:[0,1,0]
}
const outline=[[405,292],[447,282],[468,284],[481,309],[505,322],
  [536,350],[558,383],[573,427],[573,461],[563,493],[538,523],
  [501,541],[474,548],[432,547],[395,542],[357,527],[327,501],
  [312,476],[308,439],[312,407],[324,380],[343,355],[373,327],[396,312]]
export function cardiacOutline(){
  // x runs in reverse on this plate relative to the viewer. Rib cage
  // spans photo x=239..653 and model z=-103..103. Canal and sternum
  // landmarks are y=169,566 on the photograph and y=397,624 in model.
  return outline.map(([x,y])=>[300+(446-x)*412/414,300+2*(397+(y-169)*227/397-510)])
}
export function trace(points=cardiacOutline()){
  const out=Buffer.alloc(600*600)
  for(let j=0;j<600;j++){
    const y=j+.5,cuts=[]
    points.forEach(([x0,y0],i)=>{
      const [x1,y1]=points[(i+1)%points.length]
      if((y0>y)!==(y1>y))cuts.push(x0+(x1-x0)*(y-y0)/(y1-y0))
    })
    cuts.sort((a,b)=>a-b)
    for(let k=0;k<cuts.length;k+=2)out.fill(1,j*600+Math.round(cuts[k]),j*600+Math.round(cuts[k+1]))
  }
  return out
}
