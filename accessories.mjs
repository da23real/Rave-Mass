import {separateStand} from './stand.mjs'
import {resolve,joinedPreview} from './layers.mjs'
import {build,plateau} from './geometry.mjs'
import {finish,combine} from './mesh.mjs'
import {holeMarkers} from './scoubidou.mjs'
import {verticalStand,normalizeStand} from './stand.mjs'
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
export function neckSection(ref){
 const female=ref.sex==='f'
 const loop=Array.from({length:112},(_,i)=>{
  const a=TAU*i/112,x=Math.cos(a),y=Math.sin(a)
  return [x*(1+.018*y),y*(female?.82:.86)*(1-.035*x)+.02*x]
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
// Prévisualisation anatomique uniquement : l'avant-bras et la main sont
// ajoutés au rendu « porté », jamais dans les pièces imprimables. La section
// du poignet reste exactement wristSection(ref), sans changer son périmètre.
export function arm(p,ref){
 const core=wristSection(ref),female=ref.sex==='f'
 const maxX=Math.max(...core.map(([x])=>Math.abs(x))),maxY=Math.max(...core.map(([,y])=>Math.abs(y)))
 const unit=ref.cm*10,foreLen=unit*(female?.88:.94),handLen=unit*(female?.98:1.03)
 const placePoint=(lateral,thick,along,shade=1)=>p.pose==='flat'?[lateral,thick,p.w/2+along,shade]:[lateral,along,plateau(p)-thick,shade]
 const ring=(cx,cy,cz,rx,ry,count=12,shade=1,e1=[1,0,0])=>{
  const out=[]
  for(let i=0;i<count;i++){
   const t=TAU*i/count,c=Math.cos(t),s=Math.sin(t)
   out.push(placePoint(cx+e1[0]*rx*c,cy+ry*s,cz+e1[2]*rx*c,shade))
  }
  return out
 }
 // Avant-bras : section exacte au poignet, ventre musculaire puis élégissement
 // progressif vers le coude.
 const foreRows=[core.map(([x,y],i)=>{
  const t=TAU*i/core.length
  return placePoint(x,y,0,.96-.05*Math.sin(2*t))
 })]
 for(const u of [-.035,-.09,-.16,-.25,-.35,-.46,-.57,-.68,-.78,-.87,-.94,-1]){
  const s=-u,bulge=Math.exp(-(((s-.42)/.27)**2))
  const sx=1+.12*s+.13*bulge+.04*s*s,sy=1+.10*s+.12*bulge
  foreRows.push(core.map(([x,y],i)=>{
   const t=TAU*i/core.length,bone=Math.exp(-(((s-.5)/.2)**2))
   const ridge=Math.sign(x)*Math.max(0,Math.abs(x)/maxX-.55)*maxX*.07*bone
   const shade=.95-.07*bulge-.05*Math.sin(2*t)
   return placePoint(x*sx+ridge,y*sy,s*-foreLen,shade)
  }))
 }
 const forearm=lathe(foreRows.reverse(),5)
 // Paume : transition douce du poignet vers la ligne des articulations.
 const knuckleZ=handLen*.54,halfWk=maxX*1.36
 const palmRows=[core.map(([x,y],i)=>{
  const t=TAU*i/core.length
  return placePoint(x,y,0,.96-.05*Math.sin(2*t))
 })]
 for(const [f,sx,sy] of [[.08,.99,.97],[.16,1,.94],[.27,1.08,.88],[.4,1.2,.82],[.52,1.3,.77],[.65,1.34,.69],[.78,1.35,.61],[.86,1.36,.55],[.92,1.35,.49],[.96,1.31,.41],[.99,1.21,.31],[1.02,1.04,.2],[1.035,.74,.1]]){
  palmRows.push(core.map(([x,y],i)=>{
   const u=x/maxX,t=TAU*i/core.length
   const spread=Math.sin(Math.PI*f)
   const pad=Math.exp(-((f-.52)**2)/.044-((u-.55)**2)/.16)
   const bulge=1+.22*u*u*Math.min(1,2*f)
   const ridge=Math.max(0,Math.cos((u+.2)*Math.PI*2.7))**4*f
   const lateral=x*sx+maxX*.11*spread
   const thick=y*sy*bulge+Math.sign(y)*ridge*1.1+pad*maxY*.22+f*f*u*u*2
   return placePoint(lateral,thick,f*knuckleZ*(1-.09*u*u*f),.95-.04*Math.sin(2*t))
  }))
 }
 const palm=lathe(palmRows,5)
 // Quatre doigts et pouce : capsules fuselées avec extrémités arrondies.
 const fingers=[]
 const specs=[
  {s:.70,len:.46,r:.056,bend:.12,splay:.12},
  {s:.225,len:.50,r:.057,bend:.16,splay:.018},
  {s:-.24,len:.468,r:.054,bend:.21,splay:-.065},
  {s:-.66,len:.375,r:.046,bend:.27,splay:-.15}
 ]
 for(const spec of specs){
  const length=spec.len*handLen,rows=[]
  for(const f of [-.22,-.13,-.06,0,.08,.2,.3,.38,.42,.46,.54,.62,.68,.72,.78,.85,.9,.94,.97,.99,.999]){
   const tip=Math.sqrt(1-Math.max(0,(f-.9)/.1)**2)
   const joint=Math.exp(-(((f-.42)/.055)**2))+Math.exp(-(((f-.7)/.046)**2))
   const r=spec.r*handLen*(1-.26*f+.065*joint)*tip*(f<0?1+f*2:1)
   const cx=(spec.s+spec.splay*f+.018*Math.sin(f*3))*halfWk
   const cy=spec.bend*length*(Math.max(0,f-.15)+Math.max(0,f-.45)+Math.max(0,f-.72))+spec.s**2*2
   const cz=knuckleZ*(.97-.08*spec.s**2)+length*f
   rows.push(ring(cx,cy,cz,r,r*.91,24,.97-.04*joint))
  }
  fingers.push(lathe(rows,5))
 }
 const thumbRows=[]
 const thumbLen=handLen*(female?.39:.41),thumbBaseX=halfWk*.62,thumbBaseZ=handLen*.17
 const dirX=.72,dirZ=.69
 for(let j=0;j<=18;j++){
  const f=j/18
  const tip=Math.sqrt(Math.max(.06,1-Math.max(0,(f-.7)/.3)**2))
  const r=handLen*(.09-.043*f)*tip
  const cx=thumbBaseX+dirX*thumbLen*f-thumbLen*.10*f*f
  const cy=maxY*(.22+.61*f)
  const cz=thumbBaseZ+dirZ*thumbLen*f
  thumbRows.push(ring(cx,cy,cz,r,r*.89,24,.94,[dirZ,0,-dirX]))
 }
 const thumb=lathe(thumbRows,5)
 return combine([forearm,palm,...fingers,thumb],{role:5})
}
// Mannequin de cou : section elliptique exacte au niveau du bijou, léger
// effilement vers le haut et épaules suggérées sous l'anneau.
export function neck(p,ref){
 const core=neckSection(ref),female=ref.sex==='f'
 const maxX=Math.max(...core.map(([x])=>Math.abs(x)))
 const unit=ref.cm*10
 const half=Math.max(74,p.w/2+54)
 const placePoint=(lateral,thick,along,shade=1)=>p.pose==='flat'?[lateral,thick,p.w/2+along,shade]:[lateral,along,plateau(p)-thick,shade]
 const rows=[]
 const count=28
 for(let i=0;i<=count;i++){
  const f=i/count,along=-half+2*half*f
  const level=along/half
  const shoulder=Math.pow(Math.max(0,-level),2.6)
  const taper=1-.075*level+.08*Math.max(0,level)**4
  const sx=taper+shoulder*(female?1.36:1.55),sy=taper+shoulder*.49
  rows.push(core.map(([x,y],j)=>{
   const t=TAU*j/core.length
   const clavicle=shoulder*Math.abs(x)*.04
   const shade=.96-.035*Math.sin(2*t)-.04*Math.exp(-Math.pow((along+half)/(unit*.14),2))
   return placePoint(x*sx,y*sy+clavicle,along,shade)
  }))
 }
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
function legacyCradle(mesh){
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
export function cradle(mesh,raw={}){
 if(mesh.p.flatStand)return separateStand(mesh)
 const p=mesh.p,st=normalizeStand({...p,...raw})
 if(st.style==='cradle'||!p.open)return {...legacyCradle(mesh),style:'cradle'}
 return verticalStand(mesh,raw)
}
export function sceneFor(raw,reference=null,masks=true){
 const main=build(raw),{p}=main
 const layout=resolve(main)
 const pieces=[main,...joinedPreview(main,layout,false,true)]
 if(p.pose==='stand'||p.flatStand){
  const support=cradle(pieces.length===1?main:combine(pieces,{p,rad:main.rad}))
  const {base,pins}=support
  main.standInfo={style:support.style,stability:support.stability,placement:support.placement,thread:support.thread,threadLength:support.threadLength}
  pieces.push(base,...pins)
 }
 const meta={p,step:main.step,actualH:main.actualH,rad:main.rad}
 const printable=pieces.length===1?main:combine(pieces,meta)
 const fit=reference&&(p.type==='bracelet'||p.type==='collier')&&reference.on
 const ghosts=masks?layout.groups.filter(g=>['mask','cut'].includes(g.a.use)).flatMap(g=>g.items.map(t=>t.mesh)):[]
 const marks=p.scoubidou?.enabled&&p.scoubidou.transparent&&p.shape===6&&p.section==='round'?holeMarkers(p):[]
 for(const a of p.layers||[])if(a.kind==='bores'&&a.bores?.transparent&&!a.view)marks.push(...holeMarkers({...p,scoubidou:a.bores}))
 const body=fit?[p.type==='collier'?neck(p,reference):arm(p,reference)]:[]
 const out=fit||ghosts.length||marks.length?combine([...pieces,...ghosts,...marks,...body],meta):printable
 out.layout=layout;out.masks=masks
 out.printSize=printable.size;out.printVolume=printable.volume
 out.reference=fit?reference:null
 out.pinCount=pieces.filter(m=>m.role===4).length
 out.standInfo=main.standInfo
 out.separateRoles=layout.groups.filter(g=>g.a.use==='part'||g.items.some(t=>t.mount)).map(g=>g.role)
 const support=layout.groups.some(g=>g.a.use==="part"&&g.items.length)?combine([main,...layout.groups.filter(g=>["join","piece"].includes(g.a.use)).flatMap(g=>g.items.filter(t=>!t.mount).map(t=>t.mesh))]):printable
 const bedMesh=out.separateRoles.length&&p.pose!=='stand'&&!p.flatStand?support:printable
 out.printSize=bedMesh.size
 out.printCenter=bedMesh.min.map((v,i)=>v+bedMesh.size[i]/2)
 out.overhang=support.normals.reduce((count,n,i)=>count+Number(n[2]<-Math.cos(p.angle*Math.PI/180)-1e-5&&support.faces[i].some(j=>support.verts[j][2]>.01)),0)
 out.coreEnd=main.coreEnd
 return out
}
