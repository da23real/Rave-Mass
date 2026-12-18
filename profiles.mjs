// Planar outlines use millimetres. Counterforms are kept in every cap and offset.
import letters from './fonts/letters.mjs'
import init from './vendor/manifold.js'
import {finish} from './mesh.mjs'
import {splitSurface} from './wrap.mjs'

export const kernel=await init()
kernel.setup()
export const fonts={bold:'Open Sans ExtraBold',narrow:'Open Sans Condensed',mono:'DejaVu Sans Mono'}
export const profiles={straight:'Droit',convex:'Convexe',concave:'Concave',double:'Double'}
const localFonts=new Map()
const localCharset=[
 ' !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~',
 'ÀÂÄÆÇÈÉÊËÎÏÔÖŒÙÛÜŸàâäæçéèêëîïôöœùûüÿ',
 '–—’“”…°€£'
].join('')
function hashBytes(bytes,name){
 let h=2166136261>>>0
 for(const ch of name)h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0
 for(let i=0;i<bytes.length;i++)h=Math.imul(h^bytes[i],16777619)>>>0
 return 'local_'+h.toString(16)
}
function ringsFromGlyph(glyph,scale){
 if(!glyph)return []
 const path=glyph.getPath(0,0,scale),rings=[]
 let ring=[],cx=0,cy=0
 const add=(x,y)=>{
  const p=[Math.round(x*100)/100,Math.round(-y*100)/100]
  const last=ring[ring.length-1]
  if(!last||Math.hypot(last[0]-p[0],last[1]-p[1])>.01)ring.push(p)
 }
 const finish=()=>{if(ring.length>2)rings.push(ring);ring=[]}
 for(const c of path.commands){
  if(c.type==='M'){finish();cx=c.x;cy=c.y;add(c.x,c.y)}
  else if(c.type==='L'){add(c.x,c.y);cx=c.x;cy=c.y}
  else if(c.type==='Q'){
   const x0=cx,y0=cy
   for(let i=1;i<=6;i++){const t=i/6,m=1-t;add(m*m*x0+2*m*t*c.x1+t*t*c.x,m*m*y0+2*m*t*c.y1+t*t*c.y)}
   cx=c.x;cy=c.y
  }else if(c.type==='C'){
   const x0=cx,y0=cy
   for(let i=1;i<=8;i++){
    const t=i/8,m=1-t
    add(m*m*m*x0+3*m*m*t*c.x1+3*m*t*t*c.x2+t*t*t*c.x,m*m*m*y0+3*m*m*t*c.y1+3*m*t*t*c.y2+t*t*t*c.y)
   }
   cx=c.x;cy=c.y
  }else if(c.type==='Z')finish()
 }
 finish()
 // CFF and TrueType can use opposite winding conventions.
 const area=r=>r.reduce((sum,[x,y],i)=>{
  const [u,v]=r[(i+1)%r.length]
  return sum+x*v-y*u
 },0)
 const outer=rings.map(area).sort((a,b)=>Math.abs(b)-Math.abs(a))[0]
 if(outer>0)for(const r of rings)r.reverse()
 return rings
}
function makeGlyph(font,char,scale){
 let glyph
 try{glyph=font.charToGlyph(char)}catch{return null}
 if(!glyph||!glyph.index)return null
 const rings=ringsFromGlyph(glyph,scale)
 return rings.length?rings:null
}
function localGlyph(id,char){
 const entry=localFonts.get(id)
 if(!entry)return null
 if(Object.hasOwn(entry.glyphs,char))return entry.glyphs[char]
 if(entry.font&&char!==' '){
  const rings=makeGlyph(entry.font,char,entry.scale)
  if(rings){entry.glyphs[char]=rings;return rings}
 }
 return null
}
export function importLocalFont(input,filename){
 const source=globalThis.opentype
 if(!source||typeof source.parse!=='function')throw Error('Lecteur OpenType indisponible.')
 const bytes=input instanceof Uint8Array?input:new Uint8Array(input)
 if(bytes.length<128)throw Error('Fichier de police vide ou trop court.')
 const name=String(filename||'Police locale').replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ').trim().slice(0,42)||'Police locale'
 const found=source.parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
 if(!found||!found.glyphs||!found.glyphs.length)throw Error('Contours de police illisibles.')
 const units=found.unitsPerEm||1000
 const cap=found.tables?.os2?.sCapHeight||found.charToGlyph('H')?.yMax||units*.7
 const scale=1000*units/cap
 const id=hashBytes(bytes,'')
 const glyphs={}
 for(const char of Array.from(new Set(localCharset))){
  if(char===' ')continue
  const rings=makeGlyph(found,char,scale)
  if(rings)glyphs[char]=rings
 }
 if(!Object.keys(glyphs).length)throw Error('Aucun contour utilisable dans cette police.')
 fonts[id]=name+' (locale)'
 localFonts.set(id,{id,name,glyphs,font:found,scale})
 return {id,name,glyphs:Object.keys(glyphs).length}
}
export function restoreLocalFonts(list){
 if(!Array.isArray(list))return
 for(const entry of list){
  if(!entry||typeof entry.id!=='string'||!entry.id.startsWith('local_')||typeof entry.name!=='string'||!entry.glyphs)continue
  const glyphs={}
  for(const [char,rings] of Object.entries(entry.glyphs)){
   if(Array.isArray(rings)&&rings.length&&rings.every(r=>Array.isArray(r)&&r.length>=3))glyphs[char]=rings
  }
  if(!Object.keys(glyphs).length)continue
  fonts[entry.id]=entry.name+' (locale)'
  localFonts.set(entry.id,{id:entry.id,name:entry.name,glyphs})
 }
}
export function replaceLocalFonts(list){
 for(const id of localFonts.keys())delete fonts[id]
 localFonts.clear()
 restoreLocalFonts(list)
}
export function serializeLocalFonts(){
 return [...localFonts.values()].map(({id,name,glyphs})=>({id,name,glyphs}))
}
export function removeLocalFont(id){
 if(!localFonts.has(id))return false
 localFonts.delete(id);delete fonts[id];return true
}
export const fontAvailable=id=>Object.hasOwn(fonts,id)
const sourceRings=(font,char)=>{
 if(localFonts.has(font))return localGlyph(font,char)||localGlyph(font,'?')||letters.bold['?']
 return letters[font]?.[char]??letters[font]?.['?']??letters.bold['?']
}
export const validText=(s,font)=>{
 if(localFonts.has(font))return Array.from(s.normalize('NFC')).every(k=>k===' '||k==='*'||!!localGlyph(font,k))
 if(!s.replaceAll('*','').trim()||s.split('*').length>2)return false
 if(!Object.hasOwn(letters,font))return true
 return Array.from(s.normalize('NFC')).every(k=>k===' '||k==='*'||Object.hasOwn(letters[font],k))
}
function rawLettering(a,str){
 const glyphs=[],k=a.size/1000
 const shear=a.italic?.22:0
 let x=0
 for(const char of str){
  if(char===' '){x+=.38*a.size;continue}
  const rings=sourceRings(a.font,char)
  const xx=rings.flat().map(p=>p[0]), left=Math.min(...xx),right=Math.max(...xx)
  const width=(right-left)*k*a.ratio
  const polys=rings.map(ring=>[...ring].reverse().map(([u,v])=>{
   const y=(v-500)*k
   return [(u-(left+right)/2)*k*a.ratio+y*shear,y]
  }))
  glyphs.push({char,x:x+width/2,polys,width})
  x+=width+a.tracking
 }
 const end=glyphs.length?x-a.tracking:x
 return {glyphs,width:Math.max(0,end)}
}
export function lettering(a,pivotHalf=0){
 const text=String(a.text||'')
 if(!text.includes('*')){
  const glyphs=[],k=a.size/1000
  const shear=a.italic?.22:0
  let x=0
  for(const char of text){
   if(char===' '){x+=.38*a.size;continue}
   const rings=sourceRings(a.font,char)
   const xx=rings.flat().map(p=>p[0]), left=Math.min(...xx),right=Math.max(...xx)
   const width=(right-left)*k*a.ratio
   const polys=rings.map(ring=>[...ring].reverse().map(([u,v])=>{
    const y=(v-500)*k
    return [(u-(left+right)/2)*k*a.ratio+y*shear,y]
   }))
   glyphs.push({char,x:x+width/2,polys,width})
   x+=width+a.tracking
  }
  const half=(x-a.tracking)/2
  for(const g of glyphs)g.x-=half
  return glyphs
 }
 const cut=text.indexOf('*')
 const left=rawLettering(a,text.slice(0,cut))
 const right=rawLettering(a,text.slice(cut+1).replaceAll('*',''))
 const gap=Math.max(0,Number(a.sepGap)||0),half=Math.abs(Number(pivotHalf)||0)
 const width=Math.max(left.width,right.width),out=[]
 for(const [side,sign] of [[left,-1],[right,1]]){
  const spare=width-side.width,n=side.glyphs.length
  const spread=a.sepLayout==='justify'&&n>1
  const offset=a.sepLayout==='outer'?spare:a.sepLayout==='center'||(a.sepLayout==='justify'&&n===1)?spare/2:0
  const start=sign*(half+gap+offset)-(sign<0?(spread?width:side.width):0)
  side.glyphs.forEach((g,i)=>out.push({...g,x:start+g.x+(spread?i*spare/(n-1):0)}))
 }
 return out
}
export function wordContours(a,pivotHalf=0){
 return lettering(a,pivotHalf).flatMap(g=>g.polys.map(r=>r.map(([x,y])=>[x+g.x,y])))
}
export function wordBounds(a,pivotHalf=0){
 const pts=wordContours(a,pivotHalf).flat()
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
// Work on the oriented contours returned by CrossSection. Limit each vertex
// by its neighbours and by opposing edges, including the counters of a glyph.
function localInset(base,width){
 const segments=base.flatMap(r=>r.map((a,i)=>[a,r[(i+1)%r.length]]))
 const unit=(a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1;return [-y/l,x/l,l]}
 return base.map(r=>{
  const n=r.length,raw=r.map((p,i)=>{
   const a=unit(r[(i+n-1)%n],p),b=unit(p,r[(i+1)%n])
   const nx=a[0]+b[0],ny=a[1]+b[1],len=Math.hypot(nx,ny)||1
   let reach=Math.min(width/Math.max(.5,len/2),.42*Math.min(a[2],b[2]))
   for(const [u,v] of segments){
    if(u===p||v===p)continue
    const x=v[0]-u[0],y=v[1]-u[1],dx=p[0]-u[0],dy=p[1]-u[1]
    const t=Math.max(0,Math.min(1,(dx*x+dy*y)/(x*x+y*y||1)))
    reach=Math.min(reach,.39*Math.hypot(dx-t*x,dy-t*y))
   }
   return [nx/len,ny/len,reach]
  })
  return raw.map(([x,y,d],i)=>{
   const smoothed=Math.min(d,(raw[(i+n-1)%n][2]+2*d+raw[(i+1)%n][2])/4)
   return [x*smoothed,y*smoothed]
  })
 })
}
// Cap with actual constrained triangulation, including rings around counters.
// Shoulder strips between nested offsets allow the number of vertices to vary.
export function detailStamp(a,contours,height,extra=0,cutter=false,options={}){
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
 function wall(from,to){
  from.forEach((r,i)=>r.forEach((p,j)=>{
   const k=(j+1)%r.length
   faces.push([p,r[k],to[i][k]],[p,to[i][k],to[i][j]])
  }))
 }
 const surface=Math.max(0,Math.min(height,Number(options.surface)||0))
 const integrated=surface>1e-6&&!['cut','mask'].includes(a.use)
 const bevelLimit=a.size*(a.kind==='text'?.037:a.kind==='wave'?.018:.043)*Math.min(1,a.ratio)
 let bevel=cutter||a.use==='mask'?0:Math.max(0,Number(a.bevel)||0)
 bevel=integrated?Math.min(height-surface,bevel,bevelLimit):Math.min(height*.68,bevel,bevelLimit)
 const adaptive=a.adaptiveBevel&&bevel>0
 if(adaptive)bevel=Math.min(Number(a.bevel),integrated?height-surface:height*.68,a.size*.22)
 const offsets=adaptive?localInset(base,bevel):null
 let levels=[]
 if(bevel>0){
  for(const s of steps(a.slope)){
   const fraction=ramp(a.slope,s)
   const r=adaptive?base.map((ring,i)=>ring.map((p,j)=>p.map((x,k)=>x+offsets[i][j][k]*fraction))):regions(base,-bevel*fraction)
   if(r.length!==base.length||!r.length){levels=[];bevel=0;break}
   levels.push([r,integrated?surface+(height-surface)*s:height-bevel*(1-s)])
  }
 }
 let bottomBevel=cutter||a.use==='mask'||a.use!=='part'?0:Math.min(height*.45,Math.max(0,Number(options.bottomBevel)||0),a.size*.5,height-bevel)
 let bottomRings=null
 if(bottomBevel>0){
  const r=regions(base,-bottomBevel)
  if(r.length!==base.length||!r.length)bottomBevel=0
  else bottomRings=r
 }
 let current
 if(bottomBevel>0){
  const under=add(bottomRings,0)
  cap(under,true)
  current=add(base,bottomBevel)
  cap([...current,...under.map(r=>[...r].reverse())],true)
 }else{
  current=add(base,0)
  cap(current,true)
 }
 const bodyTop=integrated&&bevel>0?surface:height-bevel
 const currentZ=bottomBevel>0?bottomBevel:0
 if(bodyTop>currentZ+1e-6){
  const body=add(base,bodyTop)
  wall(current,body)
  current=body
 }
 for(const [rings,z]of levels){
  const next=add(rings,z)
  if(adaptive)wall(current,next)
  else cap([...current,...next.map(r=>[...r].reverse())])
  current=next
 }
 cap(current)
 return finish(verts,faces,{actualBevel:bevel,actualBevelBottom:bottomBevel})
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
