import {finish} from './mesh.mjs'
import {place} from './geometry.mjs'
const TAU=Math.PI*2
export const surroundKinds=new Set(['bead','band','dome','bump','groove'])
export const surroundLabels={bead:'Bourrelet',band:'Anneau plat',dome:'Anneau bombé',bump:'Bosse',groove:'Gorge'}
export function ringGeometry(p){
 const r=p.d/2,t=p.t,R=r+t,rc=r+t/2,rr=t/2
 const open=Math.min(Math.max(0,p.open||0),p.d)
 const angle=2*Math.asin(Math.min(1,open/p.d))
 return {R,rc,rr,w:p.w,axial:p.w/2,start:Math.PI/2+angle/2,span:TAU-angle,open}
}
export function thetaAt(p,s){
 const {R,start}=ringGeometry(p)
 return start+s/R
}
// Map an unwrapped motif (x along the ring, y across the section, z radial)
// to the ring. The four curvature choices are rigid, ring, wrap and both.
export function mapUnwrapped(p,theta0,x,y,z,curve='both',yOffset=0){
 const {R,rc,rr,axial}=ringGeometry(p)
 const c=Math.cos(theta0),s=Math.sin(theta0)
 let P
 if(curve==='rigid'){
  P=[R*c-s*x+c*z,R*s+c*x+s*z,axial+yOffset+y]
 }else if(curve==='ring'){
  const th=theta0+x/R,rad=R+z
  P=[rad*Math.cos(th),rad*Math.sin(th),axial+yOffset+y]
 }else{
  const phi=(yOffset+y)/rr,rad=Math.max(.02,rr+z)
  if(curve==='wrap'){
   const C=[rc*c,rc*s,axial]
   P=[C[0]-s*x+c*rad*Math.cos(phi),C[1]+c*x+s*rad*Math.cos(phi),C[2]+rad*Math.sin(phi)]
  }else{
   const th=theta0+x/R,ch=Math.cos(th),sh=Math.sin(th)
   P=[(rc+rad*Math.cos(phi))*ch,(rc+rad*Math.cos(phi))*sh,axial+rad*Math.sin(phi)]
  }
 }
 if(p.pose!=='flat'||p.ellipse){
  const q=place(p,P[0],P[1],P[2],1)
  return [q[0],q[1],q[2]]
 }
 return P
}
// Bend an existing local motif mesh with an explicit curvature choice.
export function bendLocal(local,p,o,low,role,a){
 const mode=['rigid','ring','wrap','both'].includes(a.curve)?a.curve:'ring'
 const {R}=ringGeometry(p)
 const theta0=thetaAt(p,o.s),zOffset=low-R
 const verts=local.verts.map(([x,y,z,shade])=>[...mapUnwrapped(p,theta0,x,y,zOffset+z,mode,o.y),shade])
 return finish(verts,local.faces,{role})
}
function solid(verts,faces,role){
 for(const v of verts)v[3]=1
 let m=finish(verts,faces,{role})
 if(m.volume<0)m=finish(verts,faces.map(([a,b,c])=>[a,c,b]),{role})
 return m
}
function sweep(p,theta0,profile,curve,yOffset,role,a,segments=64){
 const {rr}=ringGeometry(p)
 const m=profile.length,verts=[],faces=[]
 for(let j=0;j<segments;j++){
  const y=TAU*j/segments*rr
  for(const [px,pz] of profile){
   const phi=y/rr,angle=(a.ringTilt||0)*Math.PI/180
   const radial=(rr+pz)*Math.cos(phi)+(a.eccentric||0)
   const z=(rr+pz)*Math.sin(phi)
   const dx=px*Math.cos(angle)-z*Math.sin(angle),dz=px*Math.sin(angle)+z*Math.cos(angle)
   const th=theta0+dx/(p.d/2+rr),rho=p.d/2+rr+radial
   verts.push(place(p,rho*Math.cos(th),rho*Math.sin(th),p.w/2+dz))
  }
 }
 for(let j=0;j<segments;j++){
  const j1=(j+1)%segments
  for(let k=0;k<m;k++){
   const k1=(k+1)%m
   const a=j*m+k,b=j*m+k1,c=j1*m+k1,d=j1*m+k
   faces.push([a,b,c],[a,c,d])
  }
 }
 return solid(verts,faces,role)
}
function profileFor(kind,a){
 const w=Math.max(.4,Number(a.size)||1),h=Math.max(.2,Number(a.h)||.2)
 const radial=Number(a.radial)||0,base=Math.min(0,radial)-Math.min(.3,Math.max(.08,h*.2)),top=radial+h
 if(kind==='band')return [[-w/2,base],[w/2,base],[w/2,top],[-w/2,top]]
 if(kind==='dome'){
  const pts=[[-w/2,base],[w/2,base]]
  const n=20
  for(let i=1;i<n;i++){const t=Math.PI*i/n;pts.push([w/2*Math.cos(t),base+(top-base)*Math.sin(t)])}
  return pts
 }
 if(kind==='bead'){
  const pts=[],n=28,cz=base+(top-base)/2,rz=(top-base)/2
  for(let i=0;i<n;i++){const t=TAU*i/n;pts.push([w/2*Math.cos(t),cz+rz*Math.sin(t)])}
  return pts
 }
 const r=Math.min(w*.22,h*.5),floor=radial-h,opening=Math.max(radial+.8,top)
 return [[-w/2,opening],[-w/2,floor+r],[-w/2+r,floor],[w/2-r,floor],[w/2,floor+r],[w/2,opening]]
}
function bump(p,theta0,a,curve,yOffset,role){
 const {rr}=ringGeometry(p)
 const w=Math.max(.6,Number(a.size)||1),h=Math.max(.2,Number(a.h)||.2)
 const radial=Number(a.radial)||0
 const around=Math.min(TAU*rr*.82,Math.max(w*.45,w*Math.max(.2,Number(a.ratio)||1)))
 const half=around/2,base=Math.min(0,radial)-Math.min(.3,Math.max(.08,h*.2)),height=h+radial-base
 const rings=6,segments=36,verts=[],faces=[],idx=(k,j)=>k*segments+(j%segments)
 for(let k=0;k<rings;k++){
  const r=1-k/rings
  for(let j=0;j<segments;j++){
   const phi=TAU*j/segments,px=w/2*r*Math.cos(phi),py=half*r*Math.sin(phi)
   const pz=base+height*Math.sqrt(Math.max(0,1-r*r))
   verts.push(mapUnwrapped(p,theta0,px,py,pz,curve,yOffset))
  }
 }
 const top=verts.length
 verts.push(mapUnwrapped(p,theta0,0,0,base+height,curve,yOffset))
 const bottom=verts.length
 verts.push(mapUnwrapped(p,theta0,0,0,base,curve,yOffset))
 for(let k=0;k<rings-1;k++)for(let j=0;j<segments;j++){
  const a0=idx(k,j),b0=idx(k,j+1),c0=idx(k+1,j+1),d0=idx(k+1,j)
  faces.push([a0,b0,c0],[a0,c0,d0])
 }
 for(let j=0;j<segments;j++){
  const a0=idx(rings-1,j),b0=idx(rings-1,j+1)
  faces.push([a0,b0,top])
  const o0=idx(0,j),o1=idx(0,j+1)
  faces.push([bottom,o1,o0])
 }
 return solid(verts,faces,role)
}
export function surroundMesh(p,a,station,axialOffset,role){
 const curve=['rigid','ring','wrap','both'].includes(a.curve)?a.curve:'both'
 const theta0=thetaAt(p,station),yOffset=Number(axialOffset)||0
 if(a.kind==='bump')return bump(p,theta0,a,curve,yOffset,role)
 const safe={...a,radial:Math.max(-p.t*.4,Math.min(p.t*.4,a.radial))}
 if(a.kind==='groove')safe.h=Math.min(a.h,p.t*.47+safe.radial)
 const shape=profileFor(a.kind,safe)
 const min=Math.min(...shape.map(v=>v[1])),max=Math.max(...shape.map(v=>v[1]))
 const inner=a.ringInner>0?(a.ringInner-p.t)/2:Math.max(-p.t*.49,min)
 const outer=a.ringOuter>0?(a.ringOuter-p.t)/2:max
 if(outer<=inner+.01)throw Error('Anneau · le diamètre extérieur doit dépasser le diamètre intérieur.')
 return sweep(p,theta0,shape.map(([x,z])=>[x,inner+(z-min)*(outer-inner)/(max-min)]),curve,yOffset,role,a)
}
