import {threaded} from './threads.mjs'
import {kernel} from './profiles.mjs'
import {finish} from './mesh.mjs'
const TAU=Math.PI*2
export const screwSizes={
 M2:{clearance:2.4,head:4.4,headDepth:1.3,pitch:.4},
 M3:{clearance:3.5,head:6.2,headDepth:1.8,pitch:.5},
 M4:{clearance:4.5,head:7.8,headDepth:2.3,pitch:.7},
 M5:{clearance:5.5,head:9.5,headDepth:2.8,pitch:.8}
}
export const centeringDiameters=[5,6,7]
const num=(value,min,max,step=.05)=>{
 const n=Number(value)
 if(!Number.isFinite(n))return min
 return +Math.max(min,Math.min(max,Math.round(n/step)*step)).toFixed(3)
}
export const hardwareDefaults={screwSize:'M3',screwClearance:3.5,screwHead:6.2,screwHeadDepth:1.8,centerBase:6,thread:true,threadDepth:3,threadMode:'center',threadPlacement:.5,threadScale:1,clipBeads:3}
export function normalizeHardware(raw){
 const h={...hardwareDefaults,...(raw&&typeof raw==='object'?raw:{})}
 if(!Object.hasOwn(screwSizes,h.screwSize))h.screwSize='M3'
 const size=screwSizes[h.screwSize]
 h.screwClearance=num(h.screwClearance,Math.max(1.2,size.clearance-.6),size.clearance+1.2,.05)
 h.screwHead=num(h.screwHead,Math.max(h.screwClearance+.6,size.head-.8),size.head+1.8,.1)
 h.screwHeadDepth=num(h.screwHeadDepth,.4,4,.05)
 h.centerBase=[0,...centeringDiameters].includes(Number(h.centerBase))?Number(h.centerBase):6
 h.thread=h.thread===true
 h.threadDepth=num(h.threadDepth,.5,100,.1)
 h.threadMode=h.threadMode==='skeleton'?'skeleton':'center'
 h.threadPlacement=num(h.threadPlacement,0,1,.05)
 h.threadScale=num(h.threadScale,.5,1.5,.05)
 h.clipBeads=Math.round(num(h.clipBeads,1,5,1))
 return h
}
export function hardwareSpec(a){
 const h=normalizeHardware(a)
 const size=screwSizes[h.screwSize]
 const nominal=Number(h.screwSize.slice(1))
 const major=Math.max(1,nominal+.15)
 const minor=Math.max(.65,major-1.2*size.pitch)
 return {...h,nominal,major,minor,pitch:size.pitch}
}
export function bossHeight(spec,wall){
 if(!spec.centerBase||wall<1.2)return 0
 return Math.max(.5,Math.min(1.6,wall*.4))
}
function toMesh(m,role=0){
 try{
  if(m.status()!=='NoError'||m.isEmpty())throw Error('Outil de fixation invalide')
  const raw=m.getMesh(),verts=[],faces=[]
  for(let i=0;i<raw.vertProperties.length;i+=3)verts.push([raw.vertProperties[i],raw.vertProperties[i+1],raw.vertProperties[i+2],1])
  for(let i=0;i<raw.triVerts.length;i+=3)faces.push([raw.triVerts[i],raw.triVerts[i+1],raw.triVerts[i+2]])
  return finish(verts,faces,{role})
 }finally{m.delete()}
}
function cylinder(height,radiusLow,radiusHigh=radiusLow,segments=28){
 return kernel.Manifold.cylinder(Math.max(.001,height),Math.max(.001,radiusLow),Math.max(.001,radiusHigh),segments)
}
function move(m,delta){
 const moved=m.translate(delta)
 m.delete()
 return moved
}
function unionAll(list){
 if(!list.length)return null
 if(list.length===1)return list[0]
 return kernel.Manifold.union(list)
}
export function screwBossLocal(a,wall){
 const spec=hardwareSpec(a),bh=bossHeight(spec,wall)
 if(!bh)return null
 return toMesh(move(cylinder(bh+.3,spec.centerBase/2),[0,0,-bh]))
}
export function threadCutterLocal(a,wall,point={x:0,y:0},scale=1){
 const spec=hardwareSpec(a)
 if(!spec.thread)return null
 const bh=bossHeight(spec,wall)
 const start=-(bh||0)-.05
 const depth=spec.threadDepth
 const tool=threaded(spec.major*scale,spec.pitch*scale,depth+.06)
 for(const v of tool.verts){v[0]+=point.x;v[1]+=point.y;v[2]+=start}
 return finish(tool.verts,tool.faces)
}
export function baseCutterLocal(a,wall){
 const spec=hardwareSpec(a)
 const usable=Math.max(1.2,wall)
 const bh=bossHeight(spec,usable)
 const pool=[]
 try{
  if(bh>0&&spec.centerBase){
   const recess=move(cylinder(bh+.12,(spec.centerBase+.25)/2),[0,0,-bh-.12]);pool.push(recess)
  }
  const start=-usable-.5,top=-bh+.1
  if(top>start+.05){const clearance=move(cylinder(top-start,spec.screwClearance/2),[0,0,start]);pool.push(clearance)}
  const sinkDepth=Math.max(.35,Math.min(spec.screwHeadDepth+.35,Math.max(.4,usable-bh-.25)))
  const sink=move(cylinder(sinkDepth+.45,spec.screwHead/2+.45,spec.screwClearance/2),[0,0,-usable-.45]);pool.push(sink)
  return toMesh(unionAll(pool))
 }finally{for(const m of pool)try{m.delete()}catch{}}
}
function area(poly){
 let s=0
 for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];s+=a[0]*b[1]-b[0]*a[1]}
 return Math.abs(s)/2
}
export function glyphAnchor(glyph,placement=.5){
 const polys=glyph?.polys||[]
 if(!polys.length)return {x:0,y:0}
 const outer=polys.slice().sort((a,b)=>area(b)-area(a))[0]
 let sx=0,sy=0,sa=0
 for(let i=0;i<outer.length;i++){
  const a=outer[i],b=outer[(i+1)%outer.length],f=a[0]*b[1]-b[0]*a[1]
  sx+=(a[0]+b[0])*f;sy+=(a[1]+b[1])*f;sa+=f
 }
 const cx=sa?sx/(3*sa):0
 const cy=sa?sy/(3*sa):0
 const ys=outer.map(p=>p[1]),lo=Math.min(...ys),hi=Math.max(...ys)
 const shift=(Math.max(0,Math.min(1,placement))-.5)*(hi-lo)*.55
 const tryPoint=(x,y)=>{
  let inside=false
  for(let i=0,j=outer.length-1;i<outer.length;j=i++){
   const xi=outer[i][0],yi=outer[i][1],xj=outer[j][0],yj=outer[j][1]
   if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))inside=!inside
  }
  return inside
 }
 for(const f of [1,.7,.4,.15]){const y=cy+shift*f;if(tryPoint(cx,y))return {x:cx,y}}
 return {x:cx,y:cy}
}
// Intersect the glyph with horizontal and vertical scan lines. Even/odd
// pairs exclude counters. Keep midpoints with adequate distance to every edge.
export function threadPoints(a,glyph){
 if(a.threadMode!=='skeleton'||!glyph)return [{x:0,y:0}]
 const all=glyph.polys.flat(),edges=glyph.polys.flatMap(poly=>poly.map((p,i)=>[p,poly[(i+1)%poly.length]]))
 const possible=[],chosen=[]
 const scale=a.threadScale||1,spacing=a.decoSpacing??Math.max(2.6,a.size*.17*scale)
 for(const axis of [0,1]){
  const other=1-axis,vals=all.map(v=>v[axis]),min=Math.min(...vals),max=Math.max(...vals)
  for(let i=0;i<56;i++){
   const h=min+(max-min)*(i+.1+.8*(a.threadPlacement??.5))/56
   const xs=[]
   for(const [p,q] of edges)if((p[axis]>h)!==(q[axis]>h))xs.push(p[other]+(h-p[axis])*(q[other]-p[other])/(q[axis]-p[axis]))
   xs.sort((a,b)=>a-b)
   for(let j=1;j<xs.length;j+=2){
    const u=(xs[j-1]+xs[j])/2,[x,y]=axis?[u,h]:[h,u]
    let r=Infinity
    for(const [[a,b],[c,d]] of edges){
     const dx=c-a,dy=d-b,t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)))
     r=Math.min(r,Math.hypot(x-a-dx*t,y-b-dy*t))
    }
    const size=[5,4,3,2].find(k=>k<=2*r-1&&k<=(a.decoSize??Math.max(2,a.size*.12*scale))&&(a.decoAuto!==false||k===a.decoSize))
    if(size)possible.push({x,y,r,size})
   }
  }
 }
 for(const v of possible.sort((a,b)=>b.r-a.r)){
  if(chosen.every(q=>Math.hypot(q.x-v.x,q.y-v.y)>Math.max(spacing,(q.size+v.size)/2+1)))chosen.push(v)
  if(chosen.length>=(a.decoCount||24))break
 }
 return chosen
}
export function hardwareWarnings(a,wall){
 const spec=hardwareSpec(a),out=[]
 if(a.fix!=='screw')return out
 if(wall<requiredWall(a))out.push('Fraisage impossible · paroi requise '+requiredWall(a).toFixed(2)+' mm, disponible '+wall.toFixed(2)+' mm.')
 if(wall<1.8)out.push('Vis · paroi trop fine sous le logement ('+wall.toFixed(1)+' mm).')
 if(spec.screwHead>spec.screwClearance+3.4)out.push('Vis · tête très large pour la paroi.')
 if(spec.centerBase&&nodeUp(spec.centerBase+.25,wall))out.push('Vis · embase de centrage plus large que la matière disponible.')
 return out
}
function nodeUp(dia,wall){return dia>Math.max(2,wall*2+12)}
export function screwMarkers(){return []}

export function requiredWall(a){
 const spec=hardwareSpec(a)
 let w=spec.screwHeadDepth+.6
 for(let i=0;i<15;i++)w=spec.screwHeadDepth+.6+bossHeight(spec,w)
 return Math.ceil(w*100)/100
}
