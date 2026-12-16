import {resolve,joinedPreview} from './layers.mjs'
import {build,plateau} from './geometry.mjs'
import {finish,combine} from './mesh.mjs'
const TAU=Math.PI*2
// A tapered reference surface. Circumference is measured around the actual
// polygon at its central section, independently of bracelet dimensions.
export function wristSection(ref){
 const female=ref.sex==='f'
 const loop=Array.from({length:112},(_,i)=>{
  const a=TAU*i/112,x=Math.cos(a),y=Math.sin(a)
  return [x*(1+.035*y),y*(female?.755:.79)*(1-.052*x)+.03*x]
 })
 const perimeter=loop.reduce((sum,[x,y],i)=>{
  const [u,v]=loop[(i+1)%loop.length]
  return sum+Math.hypot(u-x,v-y)
 },0)
 return loop.map(([x,y])=>[x*ref.cm*10/perimeter,y*ref.cm*10/perimeter])
}
function lathe(rows,role){
 const n=rows[0].length,verts=rows.flat(),faces=[]
 for(let a=0;a<rows.length-1;a++)for(let j=0;j<n;j++){
  const i=a*n+j,k=a*n+(j+1)%n
  faces.push([i,k,k+n],[i,k+n,i+n])
 }
 const end=verts.length-n
 for(let j=1;j<n-1;j++)faces.push([0,j+1,j],[end,end+j,end+j+1])
 return finish(verts,faces,{role})
}
export function arm(p,ref){
 const core=wristSection(ref),female=ref.sex==='f'
 const reach=ref.cm*3.9
 const pos=[-1,-.9,-.7,-.45,-.23,-.11,-.06,-.035,0,.03,.075,.09,.11,.14,.18,.25,.32,.38,.42,.55,.72,.86,1]
 const rows=pos.map(u=>core.map(([x,y],i)=>{
  const a=TAU*i/core.length,width=reach
  const side=Math.max(0,u),fore=Math.max(0,-u),bone=Math.exp(-((u-.35)**2)/.022)
  const swell=1+fore*(female?.19:.24)+side*side*(female?.255:.28)
  const v=x*swell+Math.sign(x)*bone*1.55*(Math.cos(a)**8)+side*side*1.2
  const q=y*(1+fore*.22+side*.08)+3*side*side*Math.cos(a+.15)
  const shade=.96-.06*bone-.06*Math.sin(2*a)
  return p.pose==='flat'?[v,q,p.w/2+width*u,shade]:[v,width*u,plateau(p)-q,shade]
 }))
 return lathe(rows,5)
}
function pin(x,y,lo,hi,d){
 const thick=Math.max(1.0,d*.8),thin=d/2
 const rows=[[lo-.45,thick],[lo+.1,thick],[lo+.5,thin],[lo+.95,thick*.85],[hi-.8,thick*.85],[hi-.32,thin],[hi+.32,thin]].map(([z,r])=>
  Array.from({length:12},(_,i)=>[x+r*Math.cos(i*TAU/12),y+r*Math.sin(i*TAU/12),z,1]))
 return lathe(rows,4)
}
// Cast from the bed to the first actual triangle, including reliefs and cutouts.
function bottom(mesh,x,y){
 let lo=Infinity
 for(const [a,b,c] of mesh.faces){
  const A=mesh.verts[a],B=mesh.verts[b],C=mesh.verts[c]
  if(x<Math.min(A[0],B[0],C[0])||x>Math.max(A[0],B[0],C[0]))continue
  const ux=B[0]-A[0],uy=B[1]-A[1],vx=C[0]-A[0],vy=C[1]-A[1]
  const det=ux*vy-uy*vx
  if(det>=-1e-8)continue
  const dx=x-A[0],dy=y-A[1],s=(dx*vy-dy*vx)/det,t=(dy*ux-dx*uy)/det
  if(s< -1e-7||t< -1e-7||s+t>1.0000001)continue
  lo=Math.min(lo,A[2]+s*(B[2]-A[2])+t*(C[2]-A[2]))
 }
 return lo
}
export function cradle(mesh){
 const {p,rad}=mesh,O=plateau(p),r=O-6,half=r*.77
 const slices=88
 const top=x=>O-Math.sqrt(r*r-x*x)
 // The two lips belong to the display stand, outside the axial extent of
 // the jewellery. After the necks break the ring can sit in the channel.
 const inner=Math.max(p.w/2,Math.abs(mesh.min[1]),Math.abs(mesh.max[1]))+1.05
 const w=inner+2.6, lip=Math.min(6,Math.max(3.2,p.w*.16))
 const sections=[[-w,lip-.6],[-w+.65,lip],[-inner-.5,lip],[-inner,0],[inner,0],[inner+.5,lip],[w-.65,lip],[w,lip-.6]]
 const verts=[],faces=[],n=sections.length,m=n*2
 const quad=(a,b,c,d)=>faces.push([a,b,c],[a,c,d])
 for(let i=0;i<=slices;i++){
  const x=half*(2*i/slices-1),z=top(x),o=m*i
  for(const [y,h] of sections)verts.push([x,y,0,.92],[x,y,z+h,.98])
  for(let j=0;j<n-1;j++){
   const k=o+2*j
   if(i===0)quad(k,k+1,k+3,k+2)
   if(i===slices){quad(k,k+2,k+3,k+1);continue}
   quad(k,k+2,k+2+m,k+m)
   quad(k+1,k+1+m,k+3+m,k+3)
  }
  if(i<slices){
   quad(o,o+m,o+m+1,o+1)
   const k=o+m-2
   quad(k,k+1,k+m+1,k+m)
  }
 }
 const base=finish(verts,faces,{role:3}), pins=[]
 const count=Math.max(2,Math.ceil(p.w/16))
 const delta=p.shape>=5?p.w*.25:p.w/2-Math.max(1.1,Math.min(1.8,p.w*.06))
 for(let i=0;i<p.pins;i++){
  const x=rad*.64*(2*i/(p.pins-1)-1)
  for(let j=0;j<count;j++){
   const y=delta*(2*j/(count-1)-1),h=bottom(mesh,x,y)
   if(h>=O||h-top(x)<1.9)continue
   pins.push(pin(x,y,top(x),h,p.neck))
  }
 }
 return {base,pins}
}
export function sceneFor(raw,reference=null,masks=true){
 const main=build(raw),{p}=main
 const layout=resolve(main)
 const pieces=[main,...joinedPreview(main,layout,false)]
 if(p.pose==='stand'){
  const {base,pins}=cradle(pieces.length===1?main:combine(pieces,{p,rad:main.rad}))
  pieces.push(base,...pins)
 }
 const meta={p,step:main.step,actualH:main.actualH,rad:main.rad}
 const printable=pieces.length===1?main:combine(pieces,meta)
 const fit=reference&&p.type==='bracelet'&&reference.on
 const ghosts=masks?layout.groups.filter(g=>['mask','cut'].includes(g.a.use)).flatMap(g=>g.items.map(t=>t.mesh)):[]
 const out=fit||ghosts.length?combine([...pieces,...ghosts,...(fit?[arm(p,reference)]:[])],meta):printable
 out.layout=layout;out.masks=masks
 out.printSize=printable.size;out.printVolume=printable.volume
 out.reference=fit?reference:null
 out.pinCount=pieces.filter(m=>m.role===4).length
 out.overhang=printable.normals.reduce((count,n,i)=>count+Number(n[2]<-Math.cos(p.angle*Math.PI/180)-1e-5&&printable.faces[i].some(j=>printable.verts[j][2]>.01)),0)
 out.coreEnd=main.coreEnd
 return out
}
