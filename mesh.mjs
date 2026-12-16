export function finish(verts,faces,extra={}){
 let min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity]
 for(const v of verts)for(let k=0;k<3;k++){
  min[k]=Math.min(min[k],v[k]);max[k]=Math.max(max[k],v[k])
 }
 let volume=0
 const normals=faces.map(([A,B,C])=>{
  const a=verts[A],b=verts[B],c=verts[C]
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
  const v=c[0]-a[0],u=c[1]-a[1],w=c[2]-a[2]
  const nx=y*w-z*u,ny=z*v-x*w,nz=x*u-y*v
  const len=Math.hypot(nx,ny,nz)
  volume+=(nx*a[0]+ny*a[1]+nz*a[2])/6
  return [nx/len,ny/len,nz/len]
 })
 return {...extra,verts,faces,normals,min,max,volume,size:max.map((m,i)=>m-min[i])}
}
export function combine(meshes,extra={}){
 const verts=[],faces=[],normals=[],roles=[]
 let volume=0
 for(const m of meshes){
  const n=verts.length
  for(const a of m.verts)verts.push(a)
  for(let i=0;i<m.faces.length;i++){
   const [a,b,c]=m.faces[i]
   faces.push([a+n,b+n,c+n]);normals.push(m.normals[i]);roles.push(m.roles?.[i]??m.role??0)
  }
  volume+=m.volume
 }
 const min=[0,1,2].map(j=>Math.min(...meshes.map(m=>m.min[j])))
 const max=[0,1,2].map(j=>Math.max(...meshes.map(m=>m.max[j])))
 return {...extra,verts,faces,normals,roles,min,max,volume,size:max.map((q,j)=>q-min[j])}
}
// A solid between two parameter-matched surfaces. Shared zero-thickness
// edges close directly. All remaining border edges receive a side wall.
export function layer(outer,upper,lower,role){
 const verts=[],ids=new Map(),edges=new Map(),faces=[]
 function index(v){
  if(ids.has(v))return ids.get(v)
  const i=verts.length;ids.set(v,i);verts.push(v);return i
 }
 const tri=(a,b,c)=>{if(a!==b&&b!==c&&a!==c)faces.push([a,b,c])}
 for(const triad of outer){
  const [a,b,c]=triad
  tri(index(upper[a]),index(upper[b]),index(upper[c]))
  tri(index(lower[c]),index(lower[b]),index(lower[a]))
  for(let i=0;i<3;i++){
   const x=triad[i],y=triad[(i+1)%3], k=Math.min(x,y)*1e6+Math.max(x,y)
   if(!edges.delete(k))edges.set(k,[x,y])
  }
 }
 for(const [x,y] of edges.values()){
  const a=index(upper[x]),b=index(upper[y]),c=index(lower[y]),d=index(lower[x])
  tri(b,a,d);tri(b,d,c)
 }
 return finish(verts,faces,{role})
}
