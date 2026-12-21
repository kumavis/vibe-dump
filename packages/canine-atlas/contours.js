// Stations in the same standing coordinate system as skin.bin.
// Each row specifies x, dorsal/ventral limits and right/left limits.
// The last value bends the transverse midline toward the dorsum (+z).
// Slopes taper to zero on local extrema, preserving thin walls near tips.
export const stations = {
  cavity: [
    [278,490,502,-8,8],[294,466,550,-31,31],[317,445,580,-52,52],
    [338,438,600,-70,70],[366,412,610,-90,90],[400,405,618,-100,100],
    [436,412,620,-104,104],[480,416,613,-105,105],[518,411,602,-96,96],
    [560,404,591,-90,90],[604,397,573,-91,91],[650,398,557,-87,87],
    [677,400,552,-71,71],[706,411,544,-51,51],[743,436,520,-31,31],[786,454,480,-12,12]
  ],
  // Chamber boundaries are independently tapered. The left ventricle
  // forms the apex while the crescent of the right wall ends earlier.
  pericardium: [
    [309,526,537,-19,-9],[316,505,558,-28,13,4],[332,489,580,-45,30,-6],
    [352,478,598,-58,51,-7],[376,473,612,-61,65,-4],[393,471,616,-59,71,-6],
    [410,479,615,-42,67,3],[429,511,608,-21,55,9],[441,550,597,3,43,6],[449,580,587,24,29]
  ],
  leftVentricle: [
    [344,531,543,11,17],[357,515,555,5,32],[372,508,578,-9,45,1],[388,515,595,-10,48,3],
    [403,524,598,-8,47,4],[417,547,589,6,42,4],[432,572,583,24,32],[434,580,581,28,29]
  ],
  rightVentricle: [
    [322,527,537,-19,-11],[338,513,561,-34,4,3],[353,511,576,-42,4,5],
    [369,513,590,-49,2,-7],[386,523,596,-43,7,-11],[404,548,596,-28,11,-8],[414,587,590,-2,4]
  ],
  leftAtrium: [
    [353,509,513,24,30],[365,491,521,14,43],[385,481,521,5,50,-5],
    [401,486,525,7,49,1],[414,505,522,17,36],[420,518,519,28,31]
  ],
  rightAtrium: [
    [310,527,531,-21,-16],[319,505,548,-27,7],[333,497,534,-37,6,4],
    [348,491,523,-41,-2,4],[364,491,518,-40,-10],[377,508,513,-31,-22]
  ],
  fundus: [
    [503,492,497,46,49],[513,474,513,31,65],[528,458,533,15,78,11],
    [545,449,546,-14,81,15],[560,451,549,-27,79,21],[575,462,546,0,74,11],
    [588,479,533,22,62,6],[594,503,514,44,49]
  ],
  // Spleen flattened along the left body wall, curving ventromedially.
  spleen: [
    [543,487,499,78,82],[556,460,511,74,86],[575,455,531,74,89,4],
    [597,461,552,70,89,10],[614,487,561,58,80,18],[627,537,556,28,63,13],
    [640,537,553,-17,43,9],[649,539,545,7,19]
  ],
  bladder: [
    [654,524,528,0,4],[664,505,540,-19,24],[680,492,548,-31,32,1],
    [699,484,545,-34,33,1],[718,482,531,-26,25],[741,486,504,-9,9],[752,489,495,-4,4]
  ]
}
export const profileNames = Object.keys(stations)
export function sampleProfile(rows,x){
  if(x<rows[0][0]||x>rows.at(-1)[0])return [0,0,0,0,0]
  const i=Math.max(1,rows.findIndex(row=>row[0]>=x))
  const a=rows[i-1],b=rows[i],h=b[0]-a[0],t=(x-a[0])/h
  return [1,2,3,4,5].map(j=>{
    const slope=(a,b)=>((b[j]??0)-(a[j]??0))/(b[0]-a[0])
    const avg=(a,b)=>a*b<=0?0:2*a*b/(a+b)
    const s=slope(a,b)
    const s0=i>1?avg(slope(rows[i-2],a),s):s
    const s1=i+1<rows.length?avg(s,slope(b,rows[i+1])):s
    return (a[j]??0)+h*t*(s0+t*(3*s-2*s0-s1+t*(s0+s1-2*s)))
  })
}
export function profileData(){
  const a=new Float32Array(1024*8*profileNames.length)
  profileNames.forEach((name,i)=>{
    for(let x=0;x<1024;x++){
      const [lo,hi,r,l,skew]=sampleProfile(stations[name],x)
      a.set([(lo+hi)/2,(hi-lo)/2,(r+l)/2,(l-r)/2],(i*2048+x)*4)
      a[(i*2048+1024+x)*4]=skew
    }
  })
  return a
}
