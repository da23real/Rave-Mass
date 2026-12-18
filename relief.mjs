// Classify the actual triangles left by subtraction using Manifold's original IDs.
// Mesh coordinates stay in assembly space; the build vector belongs to the owner.
import {kernel} from './profiles.mjs'
import {dot,plus,point,inverse} from './layers.mjs'
const sub=(a,b)=>plus(a,b,-1)
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>a.map(x=>x/Math.hypot(...a))
const threshold=angle=>-Math.cos(angle*Math.PI/180)-1e-5
export function overhangs(mesh,angle){
 let area=0,count=0
 for(let i=0;i<mesh.faces.length;i++){
  if(mesh.normals[i][2]>=threshold(angle))continue
  const [a,b,c]=mesh.faces[i].map(j=>mesh.verts[j])
  if(Math.max(a[2],b[2],c[2])<.015)continue
  area+=Math.hypot(...cross(sub(b,a),sub(c,a)))/2;count++
 }
 return {area,count}
}
function roofs(shape,sources,up,angle,all=false){
 const raw=shape.getMesh(),zones=[]
 const vertex=i=>Array.from(raw.vertProperties.subarray(i*raw.numProp,i*raw.numProp+3))
 for(let i=0;i<raw.runOriginalID.length;i++){
  const src=sources.get(raw.runOriginalID[i])
  if(!src)continue
  for(let j=raw.runIndex[i];j<raw.runIndex[i+1];j+=3){
   const pts=[0,1,2].map(k=>vertex(raw.triVerts[j+k]))
   const v=cross(sub(pts[1],pts[0]),sub(pts[2],pts[0])),area=Math.hypot(...v)/2
   if(area<1e-7)continue
   const normal=unit(v)
   if(!all&&dot(normal,up)>=threshold(angle))continue
   zones.push({pts,area,normal,src,added:raw.runOriginalID[i]!==src.solid.originalID()})
  }
 }
 return zones
}
function near(a,b){
 return a.min.every((x,j)=>x<=b.max[j]+.05&&a.max[j]+.05>=b.min[j])
}
// Group clipped triangles by the original straight side of the cutter.
// A bevel is a local triangular prism growing from zero at the back toward the mouth.
function segments(t,cut,zones){
 const D=t.o.normal,origin=point(t.o,0,0,t.recess),lines=[]
 for(let i=0;i<cut.faces.length;i++){
  const n=cut.normals[i]
  if(Math.abs(dot(n,D))>1e-5)continue
  const end=cut.faces[i].map(j=>cut.verts[j]).filter(v=>Math.abs(dot(sub(v,origin),D))<1e-4)
  if(end.length!==2)continue
  const axis=unit(sub(end[1],end[0]))
  const len=dot(sub(end[1],end[0]),axis)
  if(!(len>.001))continue
  let depth=0,lo=len,hi=0
  for(const z of zones){
   if(dot(z.normal,n)>-.9999)continue
   const q=z.pts.map(pt=>sub(pt,end[0]))
   if(q.some(v=>Math.abs(dot(v,n))>.0005))continue
   const x=q.map(v=>dot(v,axis))
   if(Math.min(...x)>len||Math.max(...x)<0)continue
   lo=Math.min(lo,...x);hi=Math.max(hi,...x)
   depth=Math.max(depth,...q.map(v=>dot(v,D)))
  }
  lo=Math.max(0,lo);hi=Math.min(len,hi)
  if(hi-lo<.001||depth<.01)continue
  lines.push({n,D,a:plus(end[0],axis,lo),b:plus(end[0],axis,hi),depth})
 }
 return lines
}
function wedge(line,options,keep){
 const {a,b,n,D,depth}=line
 const start=Math.max(0,depth-(options.extent||depth))
 const run=depth-start,reach=run*Math.tan((options.angle+.02)*Math.PI/180)
 const slices=options.profile==='straight'?1:5
 const pieces=[]
 const row=f=>{
  const y=options.profile==='convex'?f*(1.55-.55*f):options.profile==='concave'?f*(.45+.55*f):f
  const z=start+f*run
  return [a,b].flatMap(pt=>[-.015,reach*y].map(x=>plus(plus(pt,D,z),n,x)))
 }
 let prev=row(0)
 for(let i=1;i<=slices;i++){
  const next=row(i/slices)
  pieces.push(keep(kernel.Manifold.hull([...prev,...next])))
  prev=next
 }
 // Continue the aperture slightly past the outside to avoid an inward lip.
 const extra=prev.map(v=>plus(v,D,.12))
 pieces.push(keep(kernel.Manifold.hull([...prev,...extra])))
 return keep(kernel.Manifold.union(pieces))
}
export function reliefPass({shape,holes,cutters,key,keep,options,report}){
 const up=key?key.o.normal:[0,0,1],sources=new Map()
 for(const rec of cutters)if(rec.t)sources.set(rec.solid.originalID(),rec)
 const base=keep(shape.subtract(holes))
 const before=roofs(base,sources,up,report.angle)
 if(!before.length)return holes
 const added=[]
 if(options.apply){
  for(const rec of new Set(before.map(z=>z.src))){
   const {t,cut}=rec
   if(t.clipped||t.a.fix==='clip'||t.a.pierce||t.mount)continue
   const zones=before.filter(z=>z.src===rec)
   for(const line of segments(t,cut,zones)){
    // Only the open side of a pocket may grow. Avoid the edge of the band.
    const collision=(tool,bounds)=>other=>other!==rec&&other.t!==t&&near(bounds,other.bounds)&&tool.minGap(other.solid,.04)<.035
    let tool,bounds
    for(const fraction of [1,.75,.5,.25]){
     const extent=Math.min(line.depth,options.extent||line.depth)*fraction
     const delta=extent*Math.tan((options.angle+.02)*Math.PI/180)
     if(delta<.012||delta>20)continue
     const candidate=wedge(line,{...options,extent},keep)
     const box=candidate.boundingBox()
     const axis=t.o.flat?2:1,center=t.o.flat?report.width/2:0
     if(box.min[axis]<center-report.width/2+.045||box.max[axis]>center+report.width/2-.045)continue
     const conflict=collision(candidate,box)
     if(cutters.some(conflict)||added.some(conflict))continue
     tool=candidate;bounds=box
     if(fraction<1)report.shortened++
     break
    }
    if(!tool){report.skipped++;continue}
    const tagged=keep(tool.asOriginal())
    sources.set(tagged.originalID(),rec)
    added.push({t,solid:tagged,bounds})
   }
  }
 }
 const total=added.length?keep(kernel.Manifold.union([holes,...added.map(x=>x.solid)])):holes
 const surfaces=added.length?roofs(keep(shape.subtract(total)),sources,up,report.angle,true):before
 const after=surfaces.filter(z=>dot(z.normal,up)<threshold(report.angle))
 for(const rec of new Set(before.map(z=>z.src))){
  const {t}=rec
  const project=z=>({area:z.area,pts:z.pts.map(pt=>inverse(t.o,pt))})
  const zone=list=>list.filter(z=>z.src===rec).map(project)
  const outline=[]
  const local=rec.cut.verts.map(pt=>inverse(t.o,pt))
  for(const [i,f] of rec.cut.faces.entries()){
   if(Math.abs(dot(rec.cut.normals[i],t.o.normal))>.0001)continue
   const ends=f.map(j=>local[j]).filter(pt=>Math.abs(pt[2]-t.recess)<.001)
   if(ends.length===2)outline.push(ends)
  }
  const bevel=surfaces.filter(z=>z.src===rec&&z.added&&dot(z.normal,t.o.normal)>.001&&dot(z.normal,up)>=threshold(report.angle)).map(project)
  const ceiling=before.some(z=>z.src===rec&&Math.abs(dot(z.normal,t.o.normal))<.001)
  report.pockets.push({frame:t.o,host:key?.o,id:t.a.id,name:t.a.name,letter:t.a.glyph?.char||'',seat:t.a.seat,outline,bevel,
   before:zone(before),after:zone(after),locked:!!(!ceiling||t.clipped||t.a.fix==='clip'||t.a.pierce||t.mount)})
 }
 return total
}
