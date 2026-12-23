import {sliceCheck,compareWalls} from './layer-check.mjs'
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
function near(a,b,gap=.05){
 return a.min.every((x,j)=>x<=b.max[j]+gap&&a.max[j]+gap>=b.min[j])
}
// Group clipped triangles by the original straight side of the cutter.
// Adjacent flanks share the same lip vertices and depth.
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
  const triangles=[]
  for(const z of zones){
   if(dot(z.normal,n)>-.9999)continue
   const q=z.pts.map(pt=>sub(pt,end[0]))
   if(q.some(v=>Math.abs(dot(v,n))>.0005))continue
   const x=q.map(v=>dot(v,axis))
   if(Math.min(...x)>len||Math.max(...x)<0)continue
   triangles.push(z)
   lo=Math.min(lo,...x);hi=Math.max(hi,...x)
   depth=Math.max(depth,...q.map(v=>dot(v,D)))
  }
  lo=Math.max(0,lo);hi=Math.min(len,hi)
  if(hi-lo<.001||depth<.01)continue
  lines.push({n,D,triangles,a:plus(end[0],axis,lo),b:plus(end[0],axis,hi),depth})
 }
 return lines
}
// Share each corner between adjacent facets. A common bisector keeps the
// outer lip connected even where normals diverge along a circular opening.
function strips(lines,options){
 const points=new Map()
 function node(pt,line){
  const k=pt.map(x=>Math.round(x*1e4)).join(',')
  if(!points.has(k))points.set(k,{pt,lines:[],depth:Infinity})
  const v=points.get(k)
  v.lines.push(line);v.depth=Math.min(v.depth,line.depth)
  return v
 }
 for(const l of lines){l.left=node(l.a,l);l.right=node(l.b,l)}
 for(const v of points.values()){
  const [a,b]=v.lines
  if(v.lines.length>2||b&&dot(a.n,b.n)<-.85)return []
  v.dir=b?plus(a.n,b.n,1).map(x=>x/(1+dot(a.n,b.n))):a.n
  v.run=Math.min(v.depth,options.extent)
  if(!b&&v.lines[0].left.lines.length+v.lines[0].right.lines.length>2)v.run=0
 }
 // Bound the change of depth by the length of the adjacent facet.
 for(let i=0;i<5;i++)for(const {left:a,right:b} of lines){
  const d=Math.hypot(...sub(a.pt,b.pt))*.55
  a.run=Math.min(a.run,b.run+d);b.run=Math.min(b.run,a.run+d)
 }
 const unseen=new Set(lines),out=[]
 while(unseen.size){
  const todo=[unseen.values().next().value],component=[]
  while(todo.length){
   const l=todo.pop()
   if(!unseen.delete(l))continue
   component.push(l)
   todo.push(...l.left.lines,...l.right.lines)
  }
  out.push(component)
 }
 return out
}
function wedge(line,options,fraction,keep){
 const {left,right,D}=line,slices=options.profile==='straight'?1:5
 const row=f=>[left,right].flatMap(v=>{
  const y=options.profile==='convex'?f*(1.55-.55*f):options.profile==='concave'?f*(.45+.55*f):f
  const run=v.run*fraction,z=v.depth-run*(1-f)
  const reach=run*Math.tan((options.angle+1)*Math.PI/180)
  return [-.015,reach*y].map(x=>plus(plus(v.pt,D,z),v.dir,x))
 })
 const pieces=[]
 let prev=row(0)
 for(let i=1;i<=slices;i++){
  const next=row(i/slices)
  pieces.push(keep(kernel.Manifold.hull([...prev,...next])))
  prev=next
 }
 const lip=prev.map((v,i)=>plus(plus(v,D,.12),i<2?left.dir:right.dir,i%2&&(i<2?left:right).run ? .12*Math.tan((options.angle+1)*Math.PI/180):0))
 pieces.push(keep(kernel.Manifold.hull([...prev,...lip])))
 return keep(kernel.Manifold.union(pieces))
}
export function reliefPass({shape,holes,cutters,key,keep,options,report}){
 const up=key?key.o.normal:[0,0,1],sources=new Map()
 for(const rec of cutters)if(rec.t)sources.set(rec.solid.originalID(),rec)
 const base=keep(shape.subtract(holes)),p=options.print
 const before=roofs(base,sources,up,report.angle)
 if(!before.length)return holes
 const smart=options.mode==='smart'
 const check=!key&&smart?sliceCheck(base,before,p):null
 if(check){
  report.sliceInfo=check.layers+' niveaux locaux · '+check.bridges+' points franchissables · '+check.unsupported.toFixed(2)+' mm² sans appui estimés'
  if(check.limited)report.sliceInfo='Analyse trop complexe · géométrie conservée'
 }
 const added=[]
 if(options.apply&&!key&&!check?.limited&&options.mode!=='none'){
  for(const rec of new Set(before.map(z=>z.src))){
   const {t,cut}=rec
   if(t.clipped||t.a.fix==='clip'||t.a.pierce||t.mount)continue
   if(check&&!check.risk.has(rec)){report.preserved++;continue}
   const zones=before.filter(z=>z.src===rec)
   const lines=segments(t,cut,zones)
   const runs=strips(lines,options)
   if(!runs.length)report.skipped++
   for(const run of runs){
    if(check&&!run.some(l=>l.triangles.some(z=>check.faces.has(z))))continue
    let ok=false
    for(const fraction of [1,.75,.5,.25]){
     const pieces=[]
     for(const line of run){
      if(Math.max(line.left.run,line.right.run)*fraction<.01)break
      const candidate=wedge(line,options,fraction,keep)
      const box=candidate.boundingBox()
      const axis=t.o.flat?2:1,center=t.o.flat?report.width/2:0
      if(box.min[axis]<center-report.width/2+p.nozzle/2||box.max[axis]>center+report.width/2-p.nozzle/2)break
      const collision=other=>other!==rec&&other.t!==t&&near(box,other.bounds,p.nozzle)&&candidate.minGap(other.solid,p.nozzle+.001)<p.nozzle
      if(cutters.some(collision)||added.some(collision))break
      pieces.push(candidate)
     }
     if(pieces.length!==run.length)continue
     const strip=keep(kernel.Manifold.union(pieces))
     const connected=strip.decompose()
     const valid=connected.length===1&&strip.status()==='NoError'
     connected.forEach(x=>x.delete())
     if(!valid)continue
     const tagged=keep(strip.asOriginal())
     sources.set(tagged.originalID(),rec)
     added.push({t,solid:tagged,bounds:tagged.boundingBox()})
     if(fraction<1)report.shortened++
     ok=true;break
    }
    if(!ok)report.skipped++
   }
  }
 }
 let total=holes,surfaces=before,after=before
 if(added.length){
  const proposed=keep(kernel.Manifold.union([holes,...added.map(x=>x.solid)]))
  const result=keep(shape.subtract(proposed))
  const faces=roofs(result,sources,up,report.angle,true)
  const risk=faces.filter(z=>dot(z.normal,up)<threshold(report.angle))
  const area=zones=>zones.reduce((sum,z)=>sum+z.area,0)
  let reason=''
  if(area(risk)>area(before)+.001)reason='surface en surplomb accrue'
  if(!reason&&check){
   const next=sliceCheck(result,risk,p)
   if(next.limited||next.unsupported>check.unsupported+.001)reason='appuis dégradés'
  }
  if(!reason){
   const oldArea=new Map(),newArea=new Map()
   for(const f of before)oldArea.set(f.src,(oldArea.get(f.src)||0)+f.area)
   for(const f of risk)newArea.set(f.src,(newArea.get(f.src)||0)+f.area)
   if([...newArea].some(([rec,v])=>v>(oldArea.get(rec)||0)+.001))reason='surplomb local accru'
  }
  if(!reason)reason=compareWalls(base,result,added,p)
  if(reason)report.rejected='Original conservé · '+reason
  else {total=proposed;surfaces=faces;after=risk}
 }
 if(!key){
  const notices=[report.sliceInfo,report.rejected,report.preserved?report.preserved+' logement(s) conservé(s) sur appuis suffisants':'',report.skipped?'Portions non raccordables ou protégées · '+report.skipped:'']
  report.sliceInfo=notices.filter(Boolean).join(' · ')
 }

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
  const lines=ceiling?segments(t,rec.cut,before.filter(z=>z.src===rec)):[]
  const depth=lines.reduce((m,line)=>Math.max(m,line.depth),0)
  const locked=!!(!ceiling||t.clipped||t.a.fix==='clip'||t.a.pierce||t.mount)
  report.pockets.push({frame:t.o,host:key?.o,id:t.a.id,name:t.a.name,letter:t.a.glyph?.char||'',seat:t.a.seat,outline,bevel,
   before:zone(before),after:zone(after),locked,depth,editable:!locked&&depth>.01&&lines.length>0})
 }
 return total
}
