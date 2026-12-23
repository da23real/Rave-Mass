import {kernel} from './profiles.mjs'
import {finish} from './mesh.mjs'
import {BODY_TYPES,TEXTURE_PATTERNS,EXTERIOR_RELIEFS,INNER_PROFILES,V12_DEFAULTS,V12_RANGES,parseInnerProfile,exteriorReliefValue} from './v12.mjs'

export function normalizeStructure(a,raw){
 Object.assign(a,V12_DEFAULTS)
 for(const [k,choices] of Object.entries({bodyType:BODY_TYPES,texturePattern:TEXTURE_PATTERNS,exteriorRelief:EXTERIOR_RELIEFS,innerProfile:INNER_PROFILES}))
  if(typeof raw[k]==='string'&&Object.hasOwn(choices,raw[k]))a[k]=raw[k]
 for(const [k,[lo,hi]] of Object.entries(V12_RANGES))
  if(Number.isFinite(raw[k]))a[k]=Math.max(lo,Math.min(hi,raw[k]))
 if(typeof raw.innerProfileData==='string')a.innerProfileData=raw.innerProfileData.slice(0,512)
}
function fail(msg){throw Object.assign(Error(msg),{structure:msg})}

// Construct apertures inside a continuous rim. Distances are in local mm.
function lattice(a,span){
 const poly=[],w=a.textureThickness,p=w+1+(100-a.textureDensity)*.085
 const kind=a.texturePattern,angle=(a.textureOrientation+(kind==='diagonal'?45:0))*Math.PI/180
 const c=Math.cos(angle),s=Math.sin(angle)
 const add=pts=>{if(pts.reduce((sum,[x,y],i)=>{const [u,v]=pts[(i+1)%pts.length];return sum+x*v-y*u},0)<0)pts.reverse();poly.push(pts.map(([x,y])=>[x*c-y*s,x*s+y*c]))}
 const box=(x,y,r,h)=>add([[x-r,y-h],[x+r,y-h],[x+r,y+h],[x-r,y+h]])
 const n=Math.ceil(span/p)+2,r=(p-w)/2
 if(n>32)fail('Texture trop dense pour ce motif. Réduis la densité.')
 for(let i=-n;i<=n;i++){
  if(kind==='slots'){box(i*p,0,r,span);continue}
  for(let j=-Math.ceil(n*1.2);j<=Math.ceil(n*1.2);j++){
   let x=i*p,y=j*p
   if(kind==='honeycomb'||kind==='triangle'){
    x+=(j%2)*p/2;y*=Math.sqrt(3)/2
    if(kind==='triangle'){
     const R=p/Math.sqrt(3)-w
     if(R<.12)fail('Triangles trop serrés. Réduis la densité ou la largeur.')
     for(const sign of [-1,1])add([0,1,2].map(k=>{
      const t=k*2*Math.PI/3
      return [x+p/2+R*Math.sin(t),y+sign*(p/Math.sqrt(12)+R*Math.cos(t))]
     }))
    }else add(Array.from({length:6},(_,k)=>[x+2*r/Math.sqrt(3)*Math.sin(k*Math.PI/3),y+2*r/Math.sqrt(3)*Math.cos(k*Math.PI/3)]))
   }else if(kind==='organic'){
    add(Array.from({length:14},(_,k)=>{
     const t=k*Math.PI/7,d=r*(.84+.16*Math.cos(t*3+i*8+j*4))
     return [x+d*Math.cos(t),y+d*Math.sin(t)]
    }))
   }else box(x,y,r,r)
  }
 }
 return poly
}
function roof(a){
 const pts=parseInnerProfile(a.innerProfileData)
 return t=>{
  if(a.innerProfile==='ogive')return t*(1.4-.4*t)
  if(a.innerProfile==='round')return Math.sqrt(t*(2-t))
  if(a.innerProfile==='trapezoid')return Math.min(1,t*2.5)
  const x=t // normalized from rim to centre
  let i=1
  while(i<pts.length-1&&pts[i][0]<x)i++
  const [u,h]=pts[i-1],[v,k]=pts[i]
  return h+(k-h)*Math.max(0,Math.min(1,(x-u)/Math.max(.0001,v-u)))
 }
}
function dome(cs,a,H,span,keep){
 const edges=cs.toPolygons().flatMap(loop=>loop.map(([x,y],i)=>{
  const [u,v]=loop[(i+1)%loop.length],dx=u-x,dy=v-y
  return {x,y,dx,dy,l:dx*dx+dy*dy||1}
 }))
 const f=roof(a),dist=(x,y)=>{
  let min=Infinity
  for(const e of edges){
   const u=x-e.x,v=y-e.y,t=Math.max(0,Math.min(1,(u*e.dx+v*e.dy)/e.l))
   min=Math.min(min,(u-e.dx*t)**2+(v-e.dy*t)**2)
  }
  return Math.sqrt(min)
 }
 const slab=keep(cs.extrude(1)),fine=keep(slab.refineToLength(Math.max(.35,span/32)))
 if(fine.numTri()*edges.length>3e7)fail('Bulle trop complexe. Simplifie le contour.')
 const raw=fine.getMesh().vertProperties
 let radius=.001
 for(let i=0;i<raw.length;i+=3)radius=Math.max(radius,dist(raw[i],raw[i+1]))
 return keep(fine.warp(v=>{
  const t=Math.min(1,dist(v[0],v[1])/radius)
  v[2]=-.2+v[2]*(.2+H*(.15+.85*f(t)))
 }))
}
function innerSection(a,outline,width,keep){
 const inside=keep(outline.offset(-width,'Miter',2))
 if(!a.opening||inside.isEmpty())return inside
 // Fit the requested opening inside the inward offset with uniform scaling.
 const shape=keep(new kernel.CrossSection([a.opening],'EvenOdd'))
 let lo=0,hi=2
 for(let i=0;i<16;i++){
  const k=(lo+hi)/2
  if(keep(keep(shape.scale([k,k])).subtract(inside)).isEmpty())lo=k
  else hi=k
 }
 return keep(shape.scale([lo,lo]))
}
export function coreTool(a,rings,length,play){
 const pool=[],keep=x=>{pool.push(x);return x}
 try{
  const outline=keep(new kernel.CrossSection(rings,'EvenOdd'))
  let cs=innerSection(a,outline,a.contourWidth,keep)
  if(play)cs=keep(cs.offset(-play,'Miter',2))
  if(cs.isEmpty())return null
  const mesh=keep(cs.extrude(length)).getMesh(),verts=[],faces=[]
  for(let i=0;i<mesh.vertProperties.length;i+=3)verts.push([...mesh.vertProperties.subarray(i,i+3),1])
  for(let i=0;i<mesh.triVerts.length;i+=3)faces.push([...mesh.triVerts.subarray(i,i+3)])
  return finish(verts,faces)
 }finally{for(const t of pool.reverse())t.delete()}
}
export function structure(raw,a,rings,height){
 if(a.bodyType==='solid'&&a.exteriorRelief==='none')return raw
 const pool=[],keep=x=>{pool.push(x);return x}
 try{
  const {CrossSection,Manifold,Mesh}=kernel
  const outline=keep(new CrossSection(rings,'EvenOdd'))
  const {min,max}=outline.bounds(),span=Math.hypot(...min.map((x,i)=>Math.max(Math.abs(x),Math.abs(max[i]))))
  let shape=keep(new Manifold(new Mesh({numProp:3,vertProperties:Float32Array.from(raw.verts.flatMap(p=>p.slice(0,3))),triVerts:Uint32Array.from(raw.faces.flat())})))
  let note
  if(a.exteriorRelief!=='none'){
   const refined=keep(shape.refineToLength(Math.max(.25,a.exteriorReliefScale/9,span/40,height/24)))
   shape=keep(refined.warp(v=>{
    const f=Math.max(0,1-(height-v[2])/Math.min(height,.5))
    v[2]+=f*exteriorReliefValue(a,v[0],v[1])
   }))
  }
  if(a.bodyType!=='solid'){
   const bubble=a.bodyType==='bubble'
   const width=bubble?Math.max(a.bubbleWidth,a.bubbleThickness):a.bodyType==='contour'?a.contourWidth:a.textureThickness
   let cs=innerSection(a,outline,width,keep)
   if(a.bodyType==='texture')cs=keep(cs.intersect(keep(new CrossSection(lattice(a,span),'EvenOdd'))))
   if(cs.isEmpty())fail('Aucun vide possible. Agrandis la forme ou réduis la largeur.')
   let tool
   if(bubble){
    const H=Math.min(a.bubbleHeight,height-a.bubbleThickness)
    if(H<.1)fail('Augmente le relief ou réduis l’épaisseur de la coque.')
    if(H<a.bubbleHeight-.001)note='Hauteur intérieure limitée à '+H.toFixed(2)+' mm avant courbure.'
    tool=dome(cs,a,H,span,keep)
   }else tool=keep(keep(cs.extrude(height+a.exteriorReliefHeight+2)).translate([0,0,-1]))
   shape=keep(shape.subtract(tool))
  }
  if(shape.isEmpty()||shape.status()!=='NoError')fail('Structure invalide. Vérifie les dimensions.')
  const mesh=shape.getMesh(),verts=[],faces=[]
  for(let i=0;i<mesh.vertProperties.length;i+=3)verts.push([...mesh.vertProperties.subarray(i,i+3),1])
  for(let i=0;i<mesh.triVerts.length;i+=3)faces.push([...mesh.triVerts.subarray(i,i+3)])
  return finish(verts,faces,{actualBevel:raw.actualBevel,actualBevelBottom:raw.actualBevelBottom,note})
 }finally{for(const entry of pool.reverse())entry.delete()}
}


export function fittedOpening(a,rings,play){
 const pool=[],keep=x=>{pool.push(x);return x}
 try{
  const outline=keep(new kernel.CrossSection(rings,'EvenOdd'))
  const inner=innerSection(a,outline,a.contourWidth,keep)
  const fit=keep(inner.offset(-play,'Miter',2))
  const paths=fit.toPolygons()
  return paths.length===1?paths[0]:null
 }finally{for(const x of pool.reverse())x.delete()}
}

export function sizeInside(parent,child,dx,dy,gap){
 const pool=[],keep=x=>{pool.push(x);return x}
 try{
  const outline=keep(new kernel.CrossSection(parent,'EvenOdd'))
  const bounds=gap?keep(outline.offset(-gap,'Miter',2)):outline
  const shape=keep(new kernel.CrossSection(child,'EvenOdd'))
  const fits=k=>keep(keep(keep(shape.scale([k,k])).translate([dx,dy])).subtract(bounds)).isEmpty()
  if(fits(1))return 1
  let lo=0,hi=1
  for(let i=0;i<16;i++){
   const k=(lo+hi)/2
   if(fits(k))lo=k
   else hi=k
  }
  return lo
 }finally{for(const x of pool.reverse())x.delete()}
}
