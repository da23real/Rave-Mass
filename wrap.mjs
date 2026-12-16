// Develop the motif in arc-length / axial coordinates. Slice every triangle at
// the same meridians, including the caps, before projecting onto the ring.
import {finish} from './mesh.mjs'
const rad=Math.PI/180
export function outline(points,angle){
 const c=Math.cos(angle*rad),s=Math.sin(angle*rad)
 return points.map(([x,y,z=0,w=1])=>[x*c-y*s,y*c+x*s,z,w])
}
export function splitSurface(mesh,angle,R){
 const src=outline(mesh.verts,angle)
 const verts=[],faces=[],ids=new Map()
 const pitch=Math.min(2,R*.045)
 function add(p){
  const k=p.slice(0,3).map(u=>Math.round(u*1e7)).join('/')
  if(!ids.has(k)){ids.set(k,verts.length);verts.push(p)}
  return ids.get(k)
 }
 function clip(poly,x,sign){
  const q=[]
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length]
   const j=sign*(a[0]-x),k=sign*(b[0]-x)
   if(j>=-1e-8)q.push(a)
   if((j>1e-8&&k< -1e-8)||(k>1e-8&&j< -1e-8)){
    const t=j/(j-k)
    q.push(a.map((u,h)=>u+(b[h]-u)*t))
   }
  }
  return q
 }
 for(const face of mesh.faces){
  const tri=face.map(i=>src[i])
  const xs=tri.map(p=>p[0])
  if(!(pitch>0)||Math.max(...xs)-Math.min(...xs)>pitch*8000||faces.length>380000)throw Error('Résolution excessive')
  const left=Math.floor(Math.min(...xs)/pitch+.5+1e-8)
  const right=Math.max(left,Math.ceil(Math.max(...xs)/pitch+.5-1e-8)-1)
  for(let i=left;i<=right;i++){
   const band=clip(clip(tri,(i-.5)*pitch,1),(i+.5)*pitch,-1)
   const f=[...new Set(band.map(add))]
   for(let j=2;j<f.length;j++)faces.push([f[0],f[j-1],f[j]])
  }
 }
 return {verts,faces}
}
export function bent(local,base,radius,role){
 const verts=local.verts.map(([x,y,z,w])=>{
  const a=base.theta+x/base.R,r=radius+z,u=Math.cos(a)*r,v=Math.sin(a)*r
  return base.flat?[u,v,base.origin[2]+y,w]:[u,base.origin[1]+y,base.center-v,w]
 })
 return finish(verts,local.faces,{role})
}
function inside(x,y,poly){
 let hit=false
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [a,b]=poly[i],[c,d]=poly[j]
  if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit
 }
 return hit
}
function intersection(poly,x,y,other){
 if(inside(x,y,poly))return true
 for(let i=0;i<poly.length;i++){
  const [a,b]=poly[i],[c,d]=poly[(i+1)%poly.length]
  for(let j=0;j<other.length;j++){
   const [u,v]=other[j],[w,h]=other[(j+1)%other.length]
   const den=(c-a)*(h-v)-(d-b)*(w-u)
   if(Math.abs(den)<1e-10)continue
   const t=((u+x-a)*(h-v)-(v+y-b)*(w-u))/den
   const s=((u+x-a)*(d-b)-(v+y-b)*(c-a))/den
   if(t>1e-7&&t<1-1e-7&&s>1e-7&&s<1-1e-7)return true
  }
  const [u,v]=other[i],[w,h]=other[(i+1)%other.length]
  if(inside(.999999*u+x,.999999*v+y,poly)||inside(.999999*(u+w)/2+x,.999999*(v+h)/2+y,poly)||inside(.999999*a-x,.999999*b-y,other))return true
 }
 return false
}
// Extents in the unrolled band. Only compare copies of the SAME layer.
export function constraints(p,L,items,poly,allow){
 if(items.some(t=>t.footprint)){
  const shapes=items.map(t=>(t.footprint||poly).map(([x,y])=>[x,t.reflected?-y:y]))
  const outside=items.some((a,i)=>shapes[i].some(([x,y])=>Math.abs(a.y+y)>p.w/2+.0001||p.open&&(a.s+x<-.0001||a.s+x>L+.0001)))
  let crowded=false
  for(let i=1;i<items.length&&!allow&&!crowded;i++)for(let j=0;j<i&&!crowded;j++){
   let x=items[i].s-items[j].s
   if(!p.open&&Math.abs(x)>L/2)x-=Math.sign(x)*L
   crowded=intersection(shapes[j],x,items[i].y-items[j].y,shapes[i])
  }
  return {outside,crowded}
 }
 const xs=poly.map(q=>q[0]),ys=poly.map(q=>q[1])
 const left=Math.min(...xs),right=Math.max(...xs),bottom=Math.min(...ys),top=Math.max(...ys)
 const flipped=poly.map(([x,y])=>[x,-y])
 let outside=false,crowded=false
 for(let i=0;i<items.length;i++){
  const a=items[i]
  const min=a.reflected?-top:bottom,max=a.reflected?-bottom:top
  if(a.y+min< -p.w/2-.0001||a.y+max>p.w/2+.0001||p.open&&(a.s+left<-.0001||a.s+right>L+.0001))outside=true
  if(allow||crowded)continue
  if(!p.open&&right-left>L+.0001)crowded=true
  for(let j=0;j<i&&!crowded;j++){
   const y=a.y-items[j].y
   const b=items[j]
   if(y+min>=(b.reflected?-bottom:top)-1e-6||y+max<=(b.reflected?-top:bottom)+1e-6)continue
   let x=Math.abs(a.s-items[j].s)
   if(!p.open)x=Math.min(x,L-x)
   if(x>=right-left-1e-6)continue
   const signed=a.s-items[j].s
   crowded=intersection(b.reflected?flipped:poly,!p.open&&Math.abs(signed)>L/2?signed-Math.sign(signed)*L:signed,y,a.reflected?flipped:poly)
  }
 }
 return {outside,crowded}
}
