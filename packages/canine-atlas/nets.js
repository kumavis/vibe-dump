// Surface nets: a vertex at the mean isosurface crossing of each mixed
// cell. Each sign-changing edge connects its four incident cells.
export function surface(f,nx,ny,nz,step,mid){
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
  return {positions,indices}
}
