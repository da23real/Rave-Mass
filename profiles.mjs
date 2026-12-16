// Planar outlines use millimetres. Counterforms are kept in every cap and offset.
import letters from './fonts/letters.mjs'
import init from './vendor/manifold.js'
import {finish} from './mesh.mjs'
import {splitSurface} from './wrap.mjs'

export const kernel=await init()
kernel.setup()
export const fonts={bold:'Open Sans ExtraBold',narrow:'Open Sans Condensed',mono:'DejaVu Sans Mono'}
export const profiles={straight:'Droit',convex:'Convexe',concave:'Concave',double:'Double'}
export const validText=(s,font)=>Array.from(s.normalize('NFC')).every(k=>k===' '||Object.hasOwn(letters[font],k))
export function lettering(a){
 const glyphs=[],k=a.size/1000
 let x=0
 for(const char of a.text){
  if(char===' '){x+=.38*a.size;continue}
  const rings=letters[a.font][char]??letters[a.font]['?']
  const xx=rings.flat().map(p=>p[0]), left=Math.min(...xx),right=Math.max(...xx)
  const width=(right-left)*k*a.ratio
  const polys=rings.map(ring=>[...ring].reverse().map(([u,v])=>[(u-(left+right)/2)*k*a.ratio,(v-500)*k]))
  glyphs.push({char,x:x+width/2,polys,width})
  x+=width+a.tracking
 }
 const half=(x-a.tracking)/2
 for(const g of glyphs)g.x-=half
 return glyphs
}
export function wordContours(a){
 return lettering(a).flatMap(g=>g.polys.map(r=>r.map(([x,y])=>[x+g.x,y])))
}
export function wordBounds(a){
 const pts=wordContours(a).flat()
 const x=pts.map(q=>q[0]),y=pts.map(q=>q[1])
 const l=Math.min(...x),r=Math.max(...x),b=Math.min(...y),t=Math.max(...y)
 return [[l,b],[r,b],[r,t],[l,t]]
}
export const organic=['spiral','rotor','wave','bloom','gear']
export function pattern(a){
 const tau=2*Math.PI, R=a.size/2
 let outline=[]
 if(a.kind==='spiral'){
  const side=[]
  for(let i=0;i<=92;i++){
   const t=i/92*1.72*tau, r=.14+.75*i/92, dr=.75/(1.72*tau)
   const d=Math.hypot(dr,r), c=Math.cos(t),s=Math.sin(t)
   for(const sign of [-1,1]){
    const f=sign*.106/d
    const v=[c*r+f*(s*dr+c*r),s*r-f*(c*dr-s*r)]
    if(sign>0)outline.push(v);else side.unshift(v)
   }
  }
  outline.push(...side)
 }else if(a.kind==='wave'){
  const up=[], down=[]
  const heights=[.16,.33,.15,.55,.92,.3,.5,.75,.22,.46,.18]
  for(let i=0;i<heights.length;i++){
   const x=(i-5)/5.5,f=heights[i]
   up.unshift([x+.081,.09],[x+.035,f],[x-.035,f],[x-.081,.09])
   down.push([x-.081,-.09],[x-.035,-f],[x+.035,-f],[x+.081,-.09])
  }
  outline=[...down,...up]
 }else{
  const gear=a.kind==='gear', rotor=a.kind==='rotor'
  const count=gear?48:96
  for(let i=0;i<count;i++){
   const t=tau*i/count
   const r=gear?([1,1,.76,.76][i%4]):rotor?.68+.32*Math.cos(t*4):.8+.20*Math.cos(8*t)
   const u=rotor?t+r*1.05:t
   outline.push([Math.cos(u)*r,Math.sin(u)*r])
  }
 }
 return outline.map(([x,y])=>[x*R,y*R*a.ratio])
}
// Normalised height along the bevel -> fraction of width removed.
export function ramp(f,t){
 if(f==='convex')return 1-Math.sqrt(Math.max(0,1-t*t))
 if(f==='concave')return Math.sqrt(Math.max(0,1-(1-t)**2))
 if(f==='double')return t<.5?t*.55:.275+(t-.5)*1.45
 return t
}
export function steps(f){
 return f==='double'?[.5,1]:f==='convex'||f==='concave'?[.18,.36,.53,.70,.84,.945,1]:[1]
}
function regions(rings,d){
 const raw=new kernel.CrossSection(rings,'EvenOdd')
 const delta=d?raw.offset(d,'Miter',2):raw
 const simple=delta.simplify(.0001)
 const polys=simple.toPolygons()
 simple.delete();if(raw!==delta)delta.delete();raw.delete()
 return polys
}
// Cap with actual constrained triangulation, including rings around counters.
// Shoulder strips between nested offsets allow the number of vertices to vary.
export function detailStamp(a,contours,height,extra=0,cutter=false){
 const base=regions(contours,extra)
 if(!base.length)throw Error('Contour vide. Augmente la taille du motif.')
 const verts=[],faces=[]
 function add(rings,z){
  return rings.map(r=>r.map(([x,y])=>{verts.push([x,y,z,1]);return verts.length-1}))
 }
 function cap(ids,reverse=false){
  const loops=ids.map(r=>r.map(i=>verts[i].slice(0,2)))
  const indices=ids.flat()
  for(const [i,j,k]of kernel.triangulate(loops,1e-8,false)){
   faces.push(reverse?[indices[k],indices[j],indices[i]]:[indices[i],indices[j],indices[k]])
  }
 }
 const low=add(base,0)
 cap(low,true)
 const bevelLimit=a.size*(a.kind==='text'?.037:a.kind==='wave'?.018:.043)*Math.min(1,a.ratio)
 let bevel=cutter||a.use==='mask'?0:Math.min(height*.68,a.bevel,bevelLimit)
 let levels=[]
 if(bevel>0){
  for(const s of steps(a.slope)){
   const r=regions(base,-bevel*ramp(a.slope,s))
   if(r.length!==base.length||!r.length){levels=[];bevel=0;break}
   levels.push([r,height-bevel*(1-s)])
  }
 }
 let last=add(base,height-bevel)
 low.forEach((r,i)=>r.forEach((p,j)=>{
  const k=(j+1)%r.length
  faces.push([p,r[k],last[i][k]],[p,last[i][k],last[i][j]])
 }))
 for(const [rings,z]of levels){
  const next=add(rings,z)
  cap([...last,...next.map(r=>[...r].reverse())])
  last=next
 }
 cap(last)
 return finish(verts,faces,{actualBevel:bevel})
}
// A planar back with a front that follows the outside cylinder. Subdivide in
// the circumferential direction only, then return to the print-bed frame.
export function curvedFront(mesh,angle,radius,low){
 const m=splitSurface(mesh,angle,radius)
 const c=Math.cos(angle*Math.PI/180),s=Math.sin(angle*Math.PI/180)
 const verts=m.verts.map(([x,y,z,q])=>{
  const sag=radius-Math.sqrt(Math.max(0,radius*radius-x*x))
  const top=Math.max(.2,radius-low-sag)
  return [x*c+y*s,y*c-x*s,z*top/(radius-low),q]
 })
 return finish(verts,m.faces,{actualBevel:mesh.actualBevel})
}

// Locate the push-out hole on actual material, even in an O or a spiral.
// Prefer the centre, then move to the middle of the widest stroke.
export function extraction(rings,diameter){
 const points=rings.flat(),xx=points.map(p=>p[0]),yy=points.map(p=>p[1])
 const x0=Math.min(...xx),y0=Math.min(...yy),w=Math.max(...xx)-x0,h=Math.max(...yy)-y0
 let best={r:0,x:0,y:0}
 function visit(x,y){
  let inside=false,d=Infinity
  for(const ring of rings)for(let i=0;i<ring.length;i++){
   const [u,v]=ring[i],[a,b]=ring[(i+1)%ring.length],dx=a-u,dy=b-v
   if((v>y)!==(b>y)&&x<u+dx*(y-v)/dy)inside=!inside
   const t=Math.max(0,Math.min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy||1)))
   d=Math.min(d,(x-u-t*dx)**2+(y-v-t*dy)**2)
  }
  if(inside&&d>best.r**2)best={r:Math.sqrt(d),x,y}
 }
 visit(x0+w/2,y0+h/2)
 if(best.r<diameter/2+.4)for(let i=1;i<24;i++)for(let j=1;j<24;j++)visit(x0+w*i/24,y0+h*j/24)
 return {...best,max:Math.max(0,Math.floor((best.r-.4)*20)/10)}
}
