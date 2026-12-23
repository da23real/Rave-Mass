import {finish,combine} from './mesh.mjs'

// Échantillonner les intersections verticales du corps après les découpes.
// Une paire sortie/entrée borne une cavité, jamais le vide sous le bijou.
export function localSupports(body,p){
 const {verts,faces,min,size}=body
 const line=p.lineWidth||.45,layer=p.layerHeight||.2
 const span=Math.max(1.6,p.bridgeSpan||2)
 const pitch=p.expert?p.supportPitch:Math.max(1.6,span*.78)
 const contact=p.expert?p.supportContact:Math.max(.35,line)
 const width=Math.max(contact,Math.min(pitch*.72,line*2.6))
 const step=Math.max(.35,Math.min(.6,width/2),Math.max(size[0],size[1])/650)
 const nx=Math.ceil(size[0]/step)+2,ny=Math.ceil(size[1]/step)+2
 const grid=new Map()
 const X=i=>min[0]+(i-.47)*step,Y=j=>min[1]+(j-.47)*step
 for(const [ia,ib,ic] of faces){
  const [a,b,c]=[verts[ia],verts[ib],verts[ic]]
  const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2]
  const vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2],det=ux*vy-uy*vx
  if(Math.abs(det)<1e-10)continue
  const nz=det/Math.hypot(det,uy*vz-uz*vy,uz*vx-ux*vz)
  const lo=k=>Math.floor((Math.min(a[k],b[k],c[k])-min[k])/step)
  const hi=k=>Math.ceil((Math.max(a[k],b[k],c[k])-min[k])/step+1)
  const endX=hi(0),endY=hi(1)
  for(let i=lo(0);i<=endX;i++)for(let j=lo(1);j<=endY;j++){
   const x=X(i)-a[0],y=Y(j)-a[1],u=(x*vy-y*vx)/det,v=(y*ux-x*uy)/det
   if(u<0||v<0||u+v>1)continue
   const key=i+nx*j
   if(!grid.has(key))grid.set(key,[])
   grid.get(key).push([a[2]+u*uz+v*vz,nz])
  }
 }
 for(const hits of grid.values())hits.sort((a,b)=>a[0]-b[0])
 const open=(k,z)=>{
  const hit=grid.get(k)?.find(([h])=>h>z)
  return !hit||hit[1]<0
 }
 const candidates=[],posts=[]
 for(const [key,hits] of grid){
  for(let n=1;n<hits.length;n++){
   const [floor,up]=hits[n-1],[top,down]=hits[n]
   if(top-floor>Math.min(6,Math.max(2,p.t))||up<.5||down>-.71||top-floor<Math.max(1.2,layer*5))continue
   const i=key%nx,j=Math.floor(key/nx),z=(floor+top)/2
   let clearance=Infinity,accessible=false,reach=0
   for(const dir of [1,-1,nx,-nx]){
    let k=1
    while(k<=Math.max(nx,ny)&&grid.has(key+dir*k)&&open(key+dir*k,z))k++
    if(!grid.has(key+dir*k))accessible=true
    else {clearance=Math.min(clearance,k*step);reach=Math.max(reach,k*step)}
   }
   if(clearance>5||!accessible||clearance<width*.6+.15)continue
   // Les parois voisines portent déjà les ponts courts.
   if(clearance<span*.46&&reach<span)continue
   candidates.push({x:X(i),y:Y(j),floor,top,clearance})
  }
 }
 candidates.sort((a,b)=>Math.min(span,b.clearance)-Math.min(span,a.clearance))
 for(const q of candidates){
  if(posts.some(t=>Math.hypot(t.x-q.x,t.y-q.y)<pitch&&t.top>q.floor&&t.floor<q.top))continue
  posts.push(q)
  if(posts.length===512)break
 }
 if(!posts.length)return null
 const meshes=posts.map(({x,y,floor,top})=>{
  const h=top-floor,neck=Math.min(h*.2,Math.max(layer,.22)),r=width/2,c=contact/2
  const rings=[[floor-.04,c],[floor+neck,c],[floor+2*neck,r],[top-2*neck,r],[top-neck,c],[top+.04,c]]
  const points=[],tris=[],N=10
  for(const [z,radius] of rings)for(let k=0;k<N;k++){
   const t=k*2*Math.PI/N
   points.push([x+radius*Math.cos(t),y+radius*Math.sin(t),z,1])
  }
  for(let row=0;row<5;row++)for(let k=0;k<N;k++){
   const a=row*N+k,b=row*N+(k+1)%N
   tris.push([a,b,b+N],[a,b+N,a+N])
  }
  for(let k=1;k<N-1;k++)tris.push([0,k+1,k],[50,50+k,51+k])
  return finish(points,tris,{role:4})
 })
 return combine(meshes,{label:'Supports_internes',role:4,count:posts.length})
}
