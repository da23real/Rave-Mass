import {axes,ovalPoint} from './oval.mjs'
import {finish,combine} from './mesh.mjs'
import {plateau} from './geometry.mjs'
import {threadSizes} from './threads.mjs'
const TAU=Math.PI*2
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k]
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k]
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)}
function solidMesh(verts,faces,role=3){
 let m=finish(verts,faces,{role})
 if(m.volume<0){
  const flipped=faces.map(([a,b,c])=>[a,c,b])
  m=finish(verts,flipped,{role})
 }
 return m
}
function basis(dir){
 const w=unit(dir),ref=Math.abs(w[2])<.85?[0,0,1]:[1,0,0]
 const u=unit(cross(ref,w)),v=cross(w,u)
 return {u,v,w}
}
function orientedLathe(origin,dir,rows,segments=18,role=3){
 const {u,v,w}=basis(dir),verts=[],faces=[]
 for(const [z,r] of rows){
  for(let j=0;j<segments;j++){
   const a=TAU*j/segments,c=Math.cos(a),s=Math.sin(a),p=add(add(origin,w,z),add(mul(u,c*r),mul(v,s*r)))
   verts.push([p[0],p[1],p[2],1])
  }
 }
 for(let i=0;i<rows.length-1;i++)for(let j=0;j<segments;j++){
  const a=i*segments+j,b=i*segments+(j+1)%segments,c=(i+1)*segments+(j+1)%segments,d=(i+1)*segments+j
  faces.push([a,b,c],[a,c,d])
 }
 const first=verts.length;verts.push([...add(origin,w,rows[0][0]),1])
 const last=verts.length;verts.push([...add(origin,w,rows.at(-1)[0]),1])
 for(let j=0;j<segments;j++){
  const k=(j+1)%segments
  faces.push([first,k,j])
  const o=(rows.length-1)*segments
  faces.push([last,o+j,o+k])
 }
 return solidMesh(verts,faces,role)
}
function verticalLathe(rows,segments=24,role=3){
 const verts=[],faces=[]
 for(const [z,rx,ry] of rows){
  for(let j=0;j<segments;j++){
   const a=TAU*j/segments
   verts.push([Math.cos(a)*rx,Math.sin(a)*ry,z,1])
  }
 }
 for(let i=0;i<rows.length-1;i++)for(let j=0;j<segments;j++){
  const a=i*segments+j,b=i*segments+(j+1)%segments,c=(i+1)*segments+(j+1)%segments,d=(i+1)*segments+j
  faces.push([a,b,c],[a,c,d])
 }
 const bottom=verts.length;verts.push([0,0,rows[0][0],1])
 const top=verts.length;verts.push([0,0,rows.at(-1)[0],1])
 for(let j=0;j<segments;j++){
  const k=(j+1)%segments
  faces.push([bottom,k,j])
  const o=(rows.length-1)*segments
  faces.push([top,o+j,o+k])
 }
 return solidMesh(verts,faces,role)
}
function box(center,size,role=3){
 const [cx,cy,cz]=center,[sx,sy,sz]=size
 const xs=[cx-sx/2,cx+sx/2],ys=[cy-sy/2,cy+sy/2],zs=[cz-sz/2,cz+sz/2]
 const verts=[]
 for(const z of zs)for(const y of ys)for(const x of xs)verts.push([x,y,z,1])
 const faces=[[0,2,3],[0,3,1],[4,5,7],[4,7,6],[0,1,5],[0,5,4],[2,6,7],[2,7,3],[0,4,6],[0,6,2],[1,3,7],[1,7,5]]
 const mats=faces.map(f=>({f,area:0}))
 return solidMesh(verts,faces,role)
}
function rotatedBox(center,size,yaw,role=3){
 const [cx,cy,cz]=center,[sx,sy,sz]=size,c=Math.cos(yaw),s=Math.sin(yaw),verts=[]
 for(const dz of [-sz/2,sz/2])for(const dy of [-sy/2,sy/2])for(const dx of [-sx/2,sx/2]){
  const x=dx*c+dz*s,z=-dx*s+dz*c
  verts.push([cx+x,cy+dy,cz+z,1])
 }
 const faces=[[0,2,3],[0,3,1],[4,5,7],[4,7,6],[0,1,5],[0,5,4],[2,6,7],[2,7,3],[0,4,6],[0,6,2],[1,3,7],[1,7,5]]
 return solidMesh(verts,faces,role)
}
function cradlePlan(p,o){
 const r=p.d/2,rc=r+p.t/2,tubeW=Math.max(1,p.w)
 const a=.43
 const tubeR=p.section==='round'?tubeW/2:Math.max(.8,Math.min(p.t,p.w)/2)
 const innerWidth=tubeW+1.2,wall=clamp(tubeW*.2,1.1,3),railH=clamp(tubeW*.55,2.2,7),length=clamp(tubeW*.95,4,14)
 return [-1,1].map(side=>{
  const {x,y}=axes(p),cx=side*Math.min(x*.42,y*.42),floor=o+y*Math.sqrt(Math.max(0,1-((Math.abs(cx)+length/2)/x)**2))-1.0,pz=floor+tubeR
  return {side,cx,pz,floor,innerWidth,wall,railH,length,yaw:0,tubeRadius:tubeR,opening:'up',center:[cx,0,pz]}
 })
}
function annulus(center,normal,rOuter,rInner,thick,role=3,segments=24){
 const {u,v,w}=basis(normal),verts=[],faces=[]
 for(const side of [-thick/2,thick/2])for(const r of [rOuter,rInner])for(let j=0;j<segments;j++){
  const a=TAU*j/segments,p=add(add(center,w,side),add(mul(u,Math.cos(a)*r),mul(v,Math.sin(a)*r)))
  verts.push([p[0],p[1],p[2],1])
 }
 const ring=(sideOffset,rOffset)=>sideOffset*2*segments+rOffset*segments
 for(let j=0;j<segments;j++){
  const k=(j+1)%segments
  faces.push([ring(0,0)+j,ring(0,0)+k,ring(1,0)+k],[ring(0,0)+j,ring(1,0)+k,ring(1,0)+j])
  faces.push([ring(0,1)+j,ring(1,1)+k,ring(0,1)+k],[ring(0,1)+j,ring(1,1)+j,ring(1,1)+k])
  faces.push([ring(0,0)+j,ring(0,1)+k,ring(0,0)+k],[ring(0,0)+j,ring(0,1)+j,ring(0,1)+k])
  faces.push([ring(1,0)+j,ring(1,0)+k,ring(1,1)+k],[ring(1,0)+j,ring(1,1)+k,ring(1,1)+j])
 }
 return solidMesh(verts,faces,role)
}
function breakPin(a,b,r,role=4){
 const L=Math.hypot(...sub(b,a))
 const rows=[[0,r],[L*.18,r],[L*.30,r*.46],[L*.42,r*.72],[L*.58,r*.72],[L*.70,r*.46],[L*.82,r],[L,r]].map(([z,rad])=>[z,Math.max(.22,rad)])
 return orientedLathe(a,sub(b,a),rows,12,role)
}
export function normalizeStand(raw={}){
 const style=['vertical','cradle'].includes(raw.standStyle)?raw.standStyle:'vertical'
 const thread=threadSizes.includes(raw.standThread)?raw.standThread:'M4'
 const length=clamp(Number.isFinite(+raw.standThreadLength)?+raw.standThreadLength:5,1.5,14)
 return {style,wall:raw.standWall===true,thread,length}
}

function mass(mesh){
 let vol=0,m=[0,0,0]
 for(const f of mesh.faces){
  const [a,b,c]=f.map(k=>mesh.verts[k]),v=dot(a,cross(b,c))/6
  vol+=v
  for(let k=0;k<3;k++)m[k]+=(a[k]+b[k]+c[k])*v/4
 }
 return {vol,center:m.map(q=>q/(vol||1))}
}
function footLimit(p){
 if(!p.open)return 64
 const clearance=p.endsOn?(p.d+p.t)*.5*p.open/p.d-Math.min(p.t,p.w)*.5-1.2:Infinity
 return Math.max(7,Math.min(p.open*.46,clearance))
}
export function standStability(p,mesh,base=null){
 const o=plateau(p),r=p.d/2,w=p.w,st=normalizeStand(p)
 const height=o+r+(p.h||0)+2
 const footRx=Math.min(clamp(r*.72+(st.wall?4:0),28,64),footLimit(p)),footRy=clamp(Math.max(w/2+18,(o+r)*.21),22,55)
 const ratio=Math.min(footRx,footRy)/Math.max(1,height)
 const stand=base?mass(base):{center:[0,0,height*.22],vol:0}
 const jewel=mass(mesh)
 const com=jewel.center.map((v,k)=>(v*jewel.vol+stand.center[k]*stand.vol)/(jewel.vol+stand.vol||1))
 const margin=c=>Math.min(footRx,footRy)*(1-Math.hypot(c[0]/footRx,c[1]/footRy))
 const empty=margin(stand.center),loaded=margin(com)
 const inside=Math.min(empty,loaded)>0
 const stable=inside&&ratio>=.18
 const warnings=[]
 if(p.endsOn&&(p.d+p.t)*p.open/p.d<Math.min(p.t,p.w)+16)warnings.push('Ouverture trop étroite pour séparer les filetages du pied.')
 if(!inside)warnings.push('Centre de gravité estimé hors du pied.')
 if(ratio<.18)warnings.push('Pied étroit pour la hauteur · élargis le pied.')
 if(st.wall&&p.standWall)warnings.push('Fixation murale active · contrôler les vis et l’appui au mur.')
 return {stable,warnings,loaded,empty,height,footprint:[footRx*2,footRy*2],ratio,com,footRx,footRy}
}

export function standPlacement(p,mesh){
 const o=plateau(p),r=p.d/2,w=p.w,st=normalizeStand(p)
 const footRx=Math.min(clamp(r*.72+(st.wall?4:0),28,64),footLimit(p)),footRy=clamp(Math.max(w/2+18,(o+r)*.21),22,55)
 const cradles=cradlePlan(p,o)
 const branch=cradles.map(c=>({side:c.side<0?'gauche':'droite',root:[0,0,o-3],tip:[c.cx,0,c.floor-c.wall]}))
 return {pose:p.pose,ringCenter:[0,0,o],bedZ:0,foot:{center:[0,0,2],size:[footRx*2,footRy*2,5]},column:{base:[0,0,4],top:[0,0,o]},branches:branch,topSupport:{detachable:true,contacts:branch.length,restsAfterBreak:true,cradles:2},cradles,wall:st.wall?{center:[0,-footRy*.78,o*.48],normal:[0,-1,0]}:null,threads:{size:st.thread,length:st.length,count:p.open&&p.endsOn?2:0}}
}

export function verticalStand(mesh,raw={}){
 const p=mesh.p,o=plateau(p),r=p.d/2,w=p.w,st=normalizeStand({...p,...raw})
 const footRx=Math.min(clamp(r*.72+(st.wall?4:0),28,64),footLimit(p)),footRy=clamp(Math.max(w/2+18,(o+r)*.21),22,55)
 const footH=clamp(4.5+footRy*.025,4.5,6.5),colR=clamp(4.2+w*.025,4.2,6.4),neckR=colR*.76
 const foot=verticalLathe([
  [0,footRx,footRy],[.75,footRx,footRy],[1.5,footRx*.98,footRy*.98],
  [2.4,footRx*.78,footRy*.78],[footH,footRx*.46,footRy*.46],[footH+.6,colR*1.35,colR*1.35]
 ],32,3)
 const columnTop=o+Math.max(3,r*.04)
 const column=verticalLathe([
  [footH-.6,colR*1.22,colR*1.22],[footH+1.2,colR,colR],
  [Math.max(footH+5,o*.55),colR*.92,colR*.92],[columnTop,neckR,neckR],[columnTop+1.2,neckR*.82,neckR*.82]
 ],24,3)
 const parts=[foot,column],bores=[]
 const pins=[]
 const cradles=cradlePlan(p,o)
 for(const c of cradles){
  const rad=Math.min(colR*.77,c.length*.4),flange=c.innerWidth/2+c.wall
  // Pyramide tronquée continue jusqu'aux quatre coins du U.
  const top=c.floor,baseZ=top-Math.max(flange,c.length/2)*1.15
  const root=Math.max(footH,Math.min(o-4,baseZ-Math.abs(c.cx)*1.3-5))
  const sections=[[root,0,rad*.54,rad*.54],[baseZ,c.cx,rad,rad],[top,c.cx,c.length/2,flange]]
  const vv=[],ff=[[0,2,1],[0,3,2],[8,9,10],[8,10,11]]
  for(const [z,x,w,d] of sections)for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])vv.push([x+i*w,j*d,z,1])
  for(const i of [0,4])for(let j=0;j<4;j++){
   const a=i+j,b=i+(j+1)%4
   ff.push([a,b,b+4],[a,b+4,a+4])
  }
  parts.push(solidMesh(vv,ff))
  for(const sign of [-1,1])parts.push(box([c.cx,sign*(c.innerWidth+c.wall)/2,top+c.railH/2],[c.length,c.wall,c.railH]))
  const pinX=c.cx+c.side*c.length*.29
  const pinZ=o+axes(p).y*Math.sqrt(Math.max(0,1-(pinX/axes(p).x)**2))
  pins.push(breakPin([pinX,0,c.floor-.4],[pinX,0,pinZ+Math.min(.7,p.t*.4)],clamp(p.w*.12,.7,1.3),4))
 }

 if(st.wall){
  const plateY=-footRy,plateZ=Math.max(footH+5,o*.48)
  const plate=box([0,plateY+1.1,plateZ],[Math.min(footRx*1.2,58),2.4,Math.max(18,plateZ)],3)
  const bracket=box([0,plateY*.5,plateZ],[Math.max(8,footRx*.34),Math.abs(plateY)+3,8],3)
  parts.push(plate,bracket)
  for(const sign of [-1,1]){
   const x=sign*Math.min(footRx*.34,16)
   bores.push(orientedLathe([x,plateY-1,plateZ+2],[0,1,0],[[0,2],[6,2]],24))
  }
 }
 const base=combine(parts,{role:3})
 base.bores=bores; base.shells=parts
 base.standStyle='vertical'
 base.standCradles=cradles
 base.standStability=standStability(p,mesh,base)
 base.standPlacement=standPlacement(p,mesh)
 return {base,pins,style:'vertical',stability:base.standStability,placement:base.standPlacement,thread:st.thread,threadLength:st.length}
}

// External profile swept around the same centreline as the body.
// The narrow central ridge is the only intentional contact with the print.
export function separateStand(mesh){
 const {p}=mesh,r=p.d/2,rr=p.t/2,rc=r+rr,round=p.section==='round'
 const start=Math.asin(p.open/p.d),arc=TAU-2*start,open=!!p.open
 const n=Math.max(80,Math.ceil(arc*rc/.85)),verts=[],faces=[]
 const half=round?rr*.88:rr+.28,outer=half+1.5
 const z=x=>round?rr-Math.sqrt(Math.max(0,rr*rr-x*x))-.23:-.23
 const profile=[[-outer,-2.1],[outer,-2.1],[outer,z(half)+.65],[half+.12,z(half)+.65],[half,z(half)]]
 if(!round){profile[2][1]=profile[3][1]=Math.min(2,p.w*.35);profile[3][0]=half}
 const rib=Math.min(.18,half*.32)
 for(let j=1;j<=9;j++){const x=half-(half-rib)*j/9;profile.push([x,z(x)])}
 profile.push([rib,.06],[-rib,.06])
 for(let j=9;j>=0;j--){const x=half-(half-rib)*j/9;profile.push([-x,z(x)])}
 profile.push([-profile[3][0],profile[3][1]],[-outer,profile[2][1]])
 const m=profile.length
 for(let i=0;i<n+Number(open);i++){
  const a=Math.PI/2+start+arc*i/n
  for(const [x,h] of profile)verts.push([...ovalPoint(p,(rc+x)*Math.cos(a),(rc+x)*Math.sin(a)),h,1])
 }
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  const k=(j+1)%m,b=i*m,c=((i+1)%(n+Number(open)))*m
  faces.push([b+j,c+j,c+k],[b+j,c+k,b+k])
 }
 if(open){
  // Ear clipping keeps the concave cradle and the breakaway ridge intact.
  const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
  const ids=profile.map((_,i)=>i)
  while(ids.length>2){
   const i=ids.findIndex((b,j)=>{
    const a=ids[(j+ids.length-1)%ids.length],c=ids[(j+1)%ids.length]
    const [A,B,C]=[a,b,c].map(k=>profile[k])
    return cross(A,B,C)>1e-10&&!ids.some(k=>k!==a&&k!==b&&k!==c&&cross(A,B,profile[k])>=-1e-10&&cross(B,C,profile[k])>=-1e-10&&cross(C,A,profile[k])>=-1e-10)
   })
   if(i<0)throw Error('Profil du berceau à vérifier.')
   const a=ids[(i+ids.length-1)%ids.length],b=ids[i],c=ids[(i+1)%ids.length]
   faces.push([a,b,c],[n*m+c,n*m+b,n*m+a]);ids.splice(i,1)
  }
 }
 return {base:solidMesh(verts,faces),pins:[],style:'continuous'}
}
