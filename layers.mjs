import {checkClip,withTabs} from './clips.mjs'
import {outline,splitSurface,bent,constraints} from './wrap.mjs'
import {ramp,steps,fonts,profiles,wordBounds,wordContours,lettering,pattern,organic,detailStamp,curvedFront,validText,extraction} from './profiles.mjs'
import {finish,combine} from './mesh.mjs'
import {plateau,printableRelief} from './geometry.mjs'
export const shapes={hex:'Hexagone',disk:'Rond',diamond:'Losange',star:'Étoile',triangle:'Triangle',block:'Rectangle',oval:'Ellipse',poly:'Polygone',spiral:'Spirale',rotor:'Turbine',wave:'Onde audio',bloom:'Rosace',gear:'Engrenage',text:'Texte'}
export const uses={piece:'Indépendant',join:'Fusionné',mask:'Modificateur',part:'Insert séparé',cut:'Découpe'}
export const blank={carrier:'auto',pierce:false,fix:'glue',catchDepth:.15,name:'Hexagones',kind:'hex',parent:null,onBase:false,disposition:'around',fraction:50,symmetry:'none',enabled:true,color:'#f75fa6',use:'join',anchor:'surface',start:0,overlap:false,n:10,size:14,h:3,ratio:1,sides:6,spin:0,phase:0,axial:0,radial:0,bevel:.65,bevelBottom:0,adaptiveBevel:false,policy:'all',stride:2,first:1,count:1,distance:0,angle:0,seat:1,play:.2,slope:'straight',front:'curved',eject:false,bore:2,bottomGap:0,text:'RAVE',font:'bold',italic:false,tracking:1,sepGap:1,sepLayout:'inner',macroOn:false,macroSteps:4,macroDistance:2,macroSpread:0,macroSize:0,macroRelief:0,macroRotation:0,macroAxial:0,macroWave:0,macroWaveLength:4,macroIrregularity:0,macroSeed:1,expert:false}
export const ranges={catchDepth:[.05,.35,.05],
 fraction:[0,100,1],start:[0,50,.01],n:[1,80,1],size:[1,70,.01],h:[0,30,.01],ratio:[.15,3,.05],sides:[3,32,1],
 spin:[-180,180,1],phase:[-180,180,.5],axial:[-80,80,.01],radial:[-15,30,.01],bevel:[0,35,.01],bevelBottom:[0,5,.01],
 stride:[2,80,1],first:[1,512,1],count:[1,32,1],distance:[0,5000,.01],angle:[-180,180,1],seat:[0,12,.1],play:[0,1.5,.05],bottomGap:[0,1,.05],bore:[.4,10,.1],tracking:[.1,10,.1],sepGap:[0,50,.01]
 ,macroSteps:[1,32,1],macroDistance:[-5000,5000,.01],macroSpread:[-5000,5000,.01],macroSize:[-70,70,.01],macroRelief:[-30,30,.01],macroRotation:[-90,90,.5],macroAxial:[-80,80,.01],macroWave:[0,80,.01],macroWaveLength:[1,16,.5],macroIrregularity:[0,100,1],macroSeed:[1,9999,1]
}
export const isValidColor=c=>typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c)
const TAU=Math.PI*2, deg=Math.PI/180
export function normalizeLayers(input){
 if(!Array.isArray(input)||input.length>48)throw Error('Jusqu’à 48 couches par projet.')
 const ids=new Set()
 const result=input.map(raw=>{
  const id=raw.id
  if(typeof id!=='string'||!/^[a-zA-Z0-9_-]{1,48}$/.test(id)||ids.has(id))throw Error('Identifiant de couche incorrect.')
  ids.add(id)
  const a={...blank,id}
  if(Object.keys(ranges).some(k=>typeof raw[k]==='number'&&(!Number.isFinite(raw[k])||Math.abs(raw[k])>1e8)))throw Error('Précision insuffisante pour ces dimensions.')
  const expert=raw.expert===true
  const discrete={n:[1,512],count:[1,512],macroSteps:[1,512],first:[1,512],stride:[1,512],sides:[3,512],macroSeed:[1,2147483647]}
  const signed=['phase','spin','axial','radial','angle','macroDistance','macroSpread','macroSize','macroRelief','macroRotation','macroAxial']
  for(const key in ranges){
   let [min,max,step]=ranges[key]
   if(expert){
    if(discrete[key])[min,max]=discrete[key]
    else {
     min=signed.includes(key)?-Infinity:['size','ratio','macroWaveLength'].includes(key)?.001:0
     max=key==='fraction'||key==='macroIrregularity'?100:Infinity
     step=.001
    }
   }
   // Continuous values keep millimetre precision even when the slider is coarser.
   const precise=discrete[key]||expert?step:.001
   if(Number.isFinite(raw[key]))a[key]=+Math.max(min,Math.min(max,Math.round(raw[key]/precise)*precise)).toFixed(3)
  }
  if(raw.parent!=null)a.parent=raw.parent
  a.onBase=!a.parent&&raw.onBase===true
  if(typeof raw.name==='string')a.name=raw.name.trim().slice(0,42)||'Motif'
  if(isValidColor(raw.color))a.color=raw.color
  if(typeof raw.kind==='string'&&Object.hasOwn(shapes,raw.kind))a.kind=raw.kind
  if(typeof raw.use==='string'&&Object.hasOwn(uses,raw.use))a.use=raw.use
  if(['all','every','single'].includes(raw.policy))a.policy=raw.policy
  if(['on','around','between','sides'].includes(raw.disposition))a.disposition=raw.disposition
  if(['mirror','copy'].includes(raw.symmetry))a.symmetry=raw.symmetry
  if(typeof raw.slope==='string'&&Object.hasOwn(profiles,raw.slope))a.slope=raw.slope
  if(typeof raw.font==='string'&&/^[a-zA-Z0-9_-]{1,48}$/.test(raw.font)&&(Object.hasOwn(fonts,raw.font)||raw.font.startsWith('local_')))a.font=raw.font
  a.italic=raw.italic===true
  a.adaptiveBevel=raw.adaptiveBevel===true
 if(typeof raw.text==='string'&&raw.text.trim()){
  const t=raw.text.normalize('NFC').slice(0,24)
   if(Object.hasOwn(fonts,a.font)&&!validText(t,a.font))throw Error('Le texte contient un caractère indisponible dans cette police.')
   a.text=t
  }
 if(['inner','center','outer','justify'].includes(raw.sepLayout))a.sepLayout=raw.sepLayout
  if(['body','mother'].includes(raw.carrier))a.carrier=raw.carrier
  a.pierce=raw.pierce===true
  if(raw.fix==='clip')a.fix='clip'
  a.eject=raw.eject===true
  if(raw.front==='flat'||(!raw.front&&a.use==='part'))a.front='flat'
  if(a.use!=='part')a.h=Math.max(expert?.05:.2,a.h)
  a.enabled=raw.enabled!==false
  a.macroOn=raw.macroOn===true
  a.expert=expert
  a.waveTarget=['size','h','axial'].includes(raw.waveTarget)?raw.waveTarget:'axial'
  a.overlap=raw.overlap===true
  if(['inside','through','surface','body','envelope'].includes(raw.anchor))a.anchor=raw.anchor
  return a
 })
 for(const a of result)if(a.parent!==null&&!ids.has(a.parent))throw Error('Couche mère absente.')
 const ordered=tree(result)
 if(ordered.length!==result.length)throw Error('Lien circulaire entre couches.')
 return ordered
}
export function tree(layers,parent=null){
 return layers.filter(a=>a.parent===parent).flatMap(a=>[a,...tree(layers,a.id)])
}
export function example(base){
 return {...base,shape:6,profile:'chamfer',w:28,t:4.2,body:'#30303c',d:66,name:'Pulse',layers:normalizeLayers([
  {id:'hex',use:'piece',name:'Plaques hexagonales',kind:'hex',size:21,h:4,bevel:1.55,n:10,color:'#f64c9b'},
  {id:'inner',use:'piece',parent:'hex',name:'Médaillons',kind:'hex',size:14.5,h:1.65,bevel:.7,color:'#353441'},
  {id:'stud',use:'piece',parent:'inner',name:'Rivets',kind:'diamond',size:8,h:1.6,bevel:.65,color:'#d5d8ed',ratio:1.12}
 ])}
}
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export const plus=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k]
export function point(o,x,y,z){return plus(plus(plus(o.origin,o.u,x),o.v,y),o.normal,z)}
export function inverse(o,pt){
 const v=plus(pt,o.origin,-1)
 return [dot(v,o.u),dot(v,o.v),dot(v,o.normal)]
}
export function path(a){
 if(a.kind==='text')return wordBounds(a)
 if(organic.includes(a.kind))return pattern(a)
 const disk=['disk','oval'].includes(a.kind)
 const n=disk?48:({hex:6,diamond:4,triangle:3,star:a.sides*2,block:4,poly:a.sides})[a.kind]
 return Array.from({length:n},(_,i)=>{
  const t=TAU*i/n+(a.kind==='block'?Math.PI/4:Math.PI/2)
  const r=a.size*.5*(a.kind==='block'?Math.SQRT2:a.kind==='star'&&i%2?.54:1)
  return [r*Math.cos(t),r*Math.sin(t)*a.ratio]
 })
}
// Local X tangent to the ring, Y across the width, Z pointing outwards.
// The very same local mesh serves as a flat, print-ready master part.
export function contours(a,pivotHalf=0){
 return a.glyph?.polys||(a.kind==='text'?wordContours(a,pivotHalf):[path(a)])
}
// Local chamfer weighting: narrow edges and sharp corners receive a softer
// chamfer, smoothed around the contour for progressive transitions.
function adaptiveFactors(contour){
 const n=contour.length,edges=[]
 for(let j=0;j<n;j++){
  const a=contour[j],b=contour[(j+1)%n]
  edges.push(Math.hypot(b[0]-a[0],b[1]-a[1]))
 }
 const span=Math.max(...contour.flatMap(([x,y])=>[Math.abs(x),Math.abs(y)]))*2||1
 const raw=[]
 for(let j=0;j<n;j++){
  const prev=contour[(j-1+n)%n],cur=contour[j],next=contour[(j+1)%n]
  const e1=[cur[0]-prev[0],cur[1]-prev[1]],e2=[next[0]-cur[0],next[1]-cur[1]]
  const l1=Math.hypot(e1[0],e1[1])||1,l2=Math.hypot(e2[0],e2[1])||1
  const cos=Math.max(-1,Math.min(1,(e1[0]*e2[0]+e1[1]*e2[1])/(l1*l2))),turn=Math.acos(cos)
  const narrow=Math.min(edges[(j-1+n)%n],edges[j])/(span*.22)
  raw.push(Math.max(.42,Math.min(1,(.45+.55*Math.min(1,narrow))*(1-.42*(1-Math.cos(turn/2))/2))))
 }
 let f=raw
 for(let pass=0;pass<2;pass++)f=f.map((v,j)=>(f[(j-1+n)%n]+2*v+f[(j+1)%n])/4)
 return f
}
export function stamp(a,height,extra=0,cutter=false,options={}){
 if(a.kind==='text'||organic.includes(a.kind)||extra>0)return detailStamp(a,contours(a,options.pivotHalf||0),height,extra,cutter,options)
 const contour=path(a),n=contour.length,verts=[],faces=[]
 const simple=['hex','disk','diamond','triangle','block','oval','poly'].includes(a.kind)
 const surface=Math.max(0,Math.min(height,Number(options.surface)||0))
 const topLimit=Math.max(.001,height-surface)
 const rawTop=cutter||a.use==='mask'?0:Math.max(0,Number(a.bevel)||0)
 const rawBottom=cutter||a.use==='mask'?0:Math.max(0,Number(options.bottomBevel)||0)
 const rows=[]
 let topBevel=0,bottomBevel=0
 if(a.use==='part'){
  // Insert séparé : chanfrein bas et chanfrein haut indépendants.
  bottomBevel=Math.min(height*.45,rawBottom,a.size*.48)
  if(bottomBevel>0){
   rows.push([0,1-2*bottomBevel/a.size])
   for(const t of steps(a.slope))rows.push([bottomBevel*t,1-2*bottomBevel*(1-ramp(a.slope,t))/a.size])
  }else rows.push([0,1])
  topBevel=Math.min(height-bottomBevel,rawTop,simple?a.size*.5:a.size*.22*Math.min(1,a.ratio))
  if(topBevel>0){
   const start=Math.max(bottomBevel,height-topBevel)
   rows.push([start,1])
   for(const t of steps(a.slope))rows.push([start+(height-start)*t,1-2*topBevel*ramp(a.slope,t)/a.size])
  }else rows.push([height,1])
 }else if(surface>1e-6&&!['cut','mask'].includes(a.use)){
  // Pièce intégrée et fusionnée : le chanfrein part de la surface du support
  // extérieur jusqu'au sommet. Une forme simple peut finir en pointe.
  rows.push([0,1],[surface,1])
  topBevel=Math.min(rawTop,simple?a.size*.5:a.size*.22*Math.min(1,a.ratio))
  if(topBevel>0){
   for(const t of steps(a.slope)){
    const k=1-2*topBevel*ramp(a.slope,t)/a.size
    rows.push([surface+topLimit*t,Math.max(simple?0:.015,k)])
   }
  }else rows.push([height,1])
 }else{
  topBevel=rawTop>0?Math.min(height*.83,rawTop,a.size*.22*Math.min(1,a.ratio)):0
  if(cutter||a.use==='mask')topBevel=0
  rows.push([0,1])
  if(topBevel>0){
   rows.push([height-topBevel,1])
   for(const t of steps(a.slope))rows.push([height-topBevel*(1-t),1-2*topBevel*ramp(a.slope,t)/a.size])
  }else rows.push([height,1])
 }
 const clean=[]
 for(const [z,k0]of rows){
  const zz=Math.max(0,Math.min(height,z)),k=Math.max(0,k0)
  if(clean.length&&Math.abs(clean[clean.length-1][0]-zz)<1e-6&&Math.abs(clean[clean.length-1][1]-k)<1e-6)continue
  if(!clean.length&&Math.abs(zz)>1e-6)clean.push([0,k])
  clean.push([zz,k])
 }
 let apex=null
 if(clean.length>1&&clean[clean.length-1][1]<=1e-4){apex=clean.pop()}
 const adaptive=a.adaptiveBevel&&!cutter&&a.use!=='mask'&&(topBevel>0||bottomBevel>0)
 const factors=adaptive?adaptiveFactors(contour):null
 if(adaptive&&apex&&factors.some(f=>f<.999)){clean.push([apex[0],.001]);apex=null}
 for(const [z,k]of clean)for(let j=0;j<n;j++){
  const [x,y]=contour[j],kk=factors?1-(1-k)*factors[j]:k
  verts.push([x*kk,y*kk,z,1])
 }
 for(let row=1;row<clean.length;row++)for(let j=0;j<n;j++){
  const i=(row-1)*n+j,k=(row-1)*n+(j+1)%n
  faces.push([i,k,k+n],[i,k+n,i+n])
 }
 const last=verts.length-n
 const bottomCenter=verts.length
 verts.push([0,0,0,.8])
 for(let j=0;j<n;j++){
  const k=(j+1)%n
  faces.push([bottomCenter,k,j])
 }
 if(apex){
  const top=verts.length
  verts.push([0,0,apex[0],1])
  for(let j=0;j<n;j++){
   const k=(j+1)%n
   faces.push([top,last+j,last+k])
  }
 }else{
  const top=verts.length
  verts.push([0,0,height,1])
  for(let j=0;j<n;j++){
   const k=(j+1)%n
   faces.push([top,last+j,last+k])
  }
 }
 return finish(verts,faces,{actualBevel:topBevel,actualBevelBottom:bottomBevel})
}
// The rotated basis for a mirrored row reverses its local X. Reverse the
// artwork as well so the reflection is axial for a chiral insert or glyph.
export function reflectFlat(local){
 return finish(local.verts.map(([x,y,z,shade])=>[-x,y,z,shade]),local.faces.map(([i,j,k])=>[i,k,j]),{actualBevel:local.actualBevel})
}
export function located(local,o,role){
 return finish(local.verts.map(([x,y,z,shade])=>[...point(o,x,y,z),shade]),local.faces,{role})
}
function basis(p,s,y,spin){
 const R=p.d/2+p.t
 const theta=Math.PI/2+Math.asin(p.open/p.d)+s/R+(p.pose==='stand'?Math.PI:0)
 const c=Math.cos(theta),t=Math.sin(theta),flat=p.pose==='flat'
 const axis=flat?[0,0,1]:[0,1,0]
 const tangent=flat?[-t,c,0]:[-t,0,-c]
 const normal=flat?[c,t,0]:[c,0,-t]
 const x=Math.cos(spin*deg),z=Math.sin(spin*deg)
 const u=tangent.map((v,j)=>v*x+axis[j]*z),v=tangent.map((v,j)=>axis[j]*x-v*z)
 const origin=flat?[0,0,p.w/2+y]:[0,y,plateau(p)]
 return {u,v,normal,origin,s,y,theta,R,center:plateau(p)}
}
// Frontmost radial intersection with a real triangle. Hits are measured
// from the centreline even with an upright torque or a faceted base.
function surface(mesh,o){
 const {origin:O,normal:N}=o,ax=N[0],az=o.flat?N[1]:N[2]
 const u=o.flat?1:2,v=o.flat?2:1,plane=O[v],a=O[0],b=O[u]
 let high=0
 for(const [i,j,k]of mesh.faces){
  const A=mesh.verts[i],B=mesh.verts[j],C=mesh.verts[k]
  if(plane<Math.min(A[v],B[v],C[v])-1e-7||plane>Math.max(A[v],B[v],C[v])+1e-7)continue
  const x=(A[u]-b)*ax-(A[0]-a)*az,y=A[v]-plane
  const dx=(B[u]-A[u])*ax-(B[0]-A[0])*az,dy=B[v]-A[v]
  const ex=(C[u]-A[u])*ax-(C[0]-A[0])*az,ey=C[v]-A[v]
  const det=dx*ey-dy*ex
  if(Math.abs(det)<1e-10)continue
  const s=(y*ex-x*ey)/det,t=(x*dy-y*dx)/det
  if(s< -1e-6||t< -1e-6||s+t>1.000001)continue
  const distance=(A[0]-a+s*(B[0]-A[0])+t*(C[0]-A[0]))*ax+(A[u]-b+s*(B[u]-A[u])+t*(C[u]-A[u]))*az
  high=Math.max(high,distance)
 }
 return high
}
export function ringLength(p){return (TAU-2*Math.asin(p.open/p.d))*(p.d/2+p.t)}
const shift=(x,l)=>(x%l+l)%l
export function starExample(base){
 return {...example(base),t:3,w:34,name:'Étoile',body:'#df178c',layers:normalizeLayers([
  {id:'plaque',name:'Plaques',kind:'hex',size:30,h:2.2,bevel:.65,n:8,use:'piece',color:'#f55ea8'},
  {id:'etoile',parent:'plaque',name:'Étoiles',kind:'star',size:21,sides:5,h:2.2,bevel:0,use:'mask',color:'#9d80ff'}
 ])}
}
export function echoExample(base){
 return {...example(base),t:3.5,w:32,name:'Écho',body:'#252532',layers:normalizeLayers([
  {id:'stars',name:'Étoiles',kind:'star',size:19,sides:5,h:2.7,n:10,bevel:1.55,use:'piece',color:'#ff529f'},
  {id:'circles',parent:'stars',name:'Pastilles',kind:'disk',size:6.8,h:1.3,bevel:.65,use:'piece',color:'#d6d6ee',disposition:'between',fraction:50,symmetry:'mirror',axial:9.5}
 ])}
}
// The positive direction is relief, not a way of creating air under a motif.
// Keep a small intersection on both sides of the actual contact surface.
// Conservative size guard for long cantilevers, not a slicing simulation.
export function reliefLimit(p,a){
 if(!['piece','join'].includes(a.use)||a.anchor==='through')return 30
 const proj=outline(path(a),a.spin).map(pt=>pt[1])
 const span=Math.min(p.w,Math.max(...proj)-Math.min(...proj))
 const fraction=Math.min(1,2*a.bevel/a.size)
 const run=span*.5*fraction/Math.tan(p.angle*deg)
 const embedded=a.anchor==='inside'?Math.max(0,p.t-a.start):Math.max(0,-a.radial)
 return Math.max(.2,Math.min(30,Math.floor((run+embedded)*100)/100))
}
export function radialLimits(p,a){
 const tool=a.use==='cut'||a.use==='mask'
 const radial=tool?[.1-p.t,a.h-.1]:[Math.max(.1-a.h,.5-p.t),0]
 return {start:[0,p.t],radial:radial.map(x=>+x.toFixed(2))}
}
export function supported(p,a){
 if(a.expert)return {...a}
 const result={...a}
 for(const [key,[lo,hi]] of Object.entries(radialLimits(p,a)))result[key]=Math.max(lo,Math.min(hi,a[key]))
 return result
}
// Each mirrored row has the same logical indices. Sorting only the lookup
// table preserves the parent's numbering when a phase passes the seam.
function successors(items,open){
 const rows=new Map(),next=new Map()
 for(const h of items){
  if(!rows.has(h.row))rows.set(h.row,[])
  rows.get(h.row).push(h)
 }
 for(const row of rows.values()){
  row.sort((a,b)=>a.s-b.s)
  if(row.length<2)continue
  for(let i=0;i<row.length;i++){
   for(let j=i+1;j<row.length+(open?0:i+1);j++){
    const h=row[j%row.length]
    if(Math.abs(h.s-row[i].s)>1e-5){next.set(row[i],h);break}
   }
  }
 }
 return next
}
export function resolve(main,geometry=true){
 const {p}=main,R=p.d/2+p.t,L=ringLength(p)
 const groups=[],map=new Map(),warnings=[],stamps=new Map(),holes=new Map()
 let total=0,error='',work=0
 for(const [i,raw] of (p.layers||[]).entries()){
  const a=supported(p,raw)
  const adjusted=a.anchor==='inside'?a.start!==raw.start:a.use!=='part'&&a.anchor!=='through'&&a.radial!==raw.radial
  const rootCount=p.shape<5?p.n:1
  const parent=a.onBase?{level:0,items:Array.from({length:rootCount},(_,j)=>({s:(j+.5)*L/rootCount,y:0,index:j}))}:map.get(a.parent)
  const role=7+i,items=[],group={a,items,role,level:parent?parent.level+1:0,sources:parent?.items.length||0,hidden:!a.enabled}
  groups.push(group);map.set(a.id,group)
  if(error)continue
  if(a.kind==='text'&&!Object.hasOwn(fonts,a.font)){
   error=a.name+' · Police locale absente. Réimporte le fichier ou choisis une autre police.'
   continue
  }
  if(adjusted)warnings.push(a.name+' · position radiale ramenée au contact du support.')
  let unbacked=0,flatInvalid=false
  const word=a.kind==='text'&&a.use==='part'?lettering(a):null
  const cutIssues=new Set()
  let floor=Infinity,minInsert=Infinity,boreMax=Infinity,actualBevel=Infinity
  const limit=reliefLimit(p,a)
  if(parent?.a?.use==='part'&&parent.a.kind==='text'&&a.disposition!=='between'&&a.carrier!=='body')cutIssues.add('Place les filles sur le bijou ou entre les textes à plat.')
  if(word&&a.tracking<=2*a.play&&a.seat>0)cutIssues.add('Espace les lettres de plus de deux fois le jeu par côté.')
  if(a.use==='part'&&a.seat<=a.bottomGap&&a.seat>0)cutIssues.add('Le jeu au fond doit rester inférieur à la profondeur.')
  if(a.use==='part'&&a.seat===0&&a.h<.2)cutIssues.add('Prévois au moins 0,2 mm pour la pièce à coller.')
  if(a.use==='part'&&a.seat===0&&a.eject)cutIssues.add('Ajoute un logement pour le trou d’extraction.')
  const indices=new Map()
  function place(s,y,host,reference=host,allowMirror=true,axis=0){
   const reflected=reference?.reflected||false,row=reference?.row||''
   
   if(a.macroOn&&(a.parent||a.onBase)){
    const count=Math.max(1,Math.min(512,Math.round(a.macroSteps)))
    for(let k=0;k<count&&!error;k++){
     const v=macroVariant(a,k,0,p)
     const offset=v.distance-a.distance
     const ss=s+v.macroOffsetS+offset*Math.cos(axis),yy=y+(reference?.reflected?-1:1)*(v.macroOffsetY+offset*Math.sin(axis)),rowk=row+'#'+k
     emit(ss,yy,host,reflected,rowk,v,reference)
     if(allowMirror&&a.symmetry!=='none'&&Math.abs(yy)>.00001)
      emit(ss,-yy,host,a.symmetry==='mirror'?!reflected:reflected,rowk+'/'+a.id,v,reference)
    }
    return
   }
   emit(s,y,host,reflected,row,a,reference)
   if(allowMirror&&a.symmetry!=='none'&&Math.abs(y)>.00001)
    emit(s,-y,host,a.symmetry==='mirror'?!reflected:reflected,row+'/'+a.id,a,reference)
  }
  function emit(s,y,host,reflected,row,variant=a,reference=null){
   if(error)return
   if(variant.size*Math.max(1,variant.ratio)>Math.max(2000,L*4)){error='Contour trop grand pour la résolution du maillage.';return}
   if(++total>512){error='Plus de 512 occurrences. Réduis les répétitions ou la répartition des filles.';return}
   s=p.open?s:shift(s,L)
   const spin=reflected?180-variant.spin:variant.spin
   const mother=reference?.a||parent?.a
   const split=variant.kind==='text'&&variant.text.includes('*')
   const pivotHalf=split&&mother?Math.max(...outline(path(mother),(reference.spin??mother.spin)-spin).map(([x])=>Math.abs(x))):0
   const info={s,y,reflected,row,spin,pivotHalf,footprint:pivotHalf?outline(wordBounds(variant,pivotHalf),variant.spin):a.macroOn?outline(path(variant),variant.spin):null,index:items.length}
   if(!geometry){items.push(info);return}
   const av=variant
   if(av.kind==='text'&&av.use==='part'){
    const glyphs=lettering(av,pivotHalf),c=Math.cos(av.spin*deg),d=Math.sin(av.spin*deg)
    const letters=glyphs.map(glyph=>make({...av,glyph},s+c*glyph.x,y+(reflected?-1:1)*d*glyph.x)).filter(Boolean)
    if(letters.length)items.push({...info,letters,mesh:combine(letters.map(t=>t.mesh),{role}),use:av.use,host})
   }else{
    const piece=make(av,s,y,pivotHalf)
    if(piece)items.push(piece)
   }
   function make(a,s,y,pivotHalf=0){
    if(error)return
    const o=basis(p,s,y,spin)
    o.flat=p.pose==='flat'
    const insert=a.use==='part'
    let radius=0
    // A split word flanks its parent. The band supports the letters.
    const flank=split&&pivotHalf>0&&(!insert||a.carrier!=='mother')
    let contact=flank?null:(insert?a.carrier==='body':['body','envelope'].includes(a.anchor))?null:host
    while(contact?.use==='mask'||contact?.use==='cut')contact=contact.host
    if(contact?.mesh)radius=surface(contact.mesh,o)
    if(radius<1e-6){
     if(insert&&a.carrier==='mother'&&a.parent&&a.disposition!=='between')cutIssues.add('La fille est hors de sa mère. Choisis le corps du bijou ou rapproche la fille.')
     contact=null;radius=surface(main,o)
    }
    // A reference for placement does not own the pocket. Follow the actual hit.
    const mount=flank||a.use==='cut'?null:insert?(contact?.owner||null):host?.owner||null
    let back=p.d/2
    if(insert&&mount){
     const den=dot(o.normal,mount.o.normal)
     if(den<=.01)cutIssues.add('Orientation incompatible avec la mère.')
     else back=Math.max(back,dot(plus(mount.o.origin,o.origin,-1),mount.o.normal)/den)
    }
    if(insert){
     const available=Math.max(0,radius-back)
     group.available=Math.min(group.available??Infinity,available)
     if(!a.pierce&&!a.expert&&a.seat>available-.6+1e-6&&a.seat>0){
      const safe=Math.max(0,Math.floor((available-.6)*10+1e-6)/10)
      warningsOnce('Profondeur limitée pour conserver le fond. Active le mode traversant pour aller plus loin.')
      a={...a,seat:safe}
      if(!safe)cutIssues.add('Épaisseur insuffisante pour un logement. Active le mode traversant ou augmente la paroi.')
     }
     if(a.seat&&a.bottomGap>=a.seat)cutIssues.add('Réduis le jeu au fond.')
     if(a.fix==='clip'){
      const room=Math.min(p.w/2-Math.abs(y)-Math.max(...outline(path(a),a.spin).map(pt=>Math.abs(pt[1])))-a.play,
       (!a.parent&&a.n>1?(L/a.n-Math.max(...outline(path(a),a.spin).map(pt=>Math.abs(pt[0])))*2)/2-a.play:Infinity)-a.catchDepth)
      const issue=checkClip(a,radius,available-a.seat,room)
      if(issue)cutIssues.add(issue)
      if(contact||p.shape!==6)cutIssues.add('Clip · utilise le corps lisse du bijou.')
     }
    }
    if(!insert&&a.anchor==="envelope")radius=R+(p.shape===6?0:Math.min(p.h,printableRelief(p)))
    if(radius<1e-6){unbacked++;radius=R}
    const flat=a.use==='part'||!!mount
    const mask=a.use==='mask',cut=a.use==='cut',sub=mask||cut
    const skin=!flat&&['inside','through'].includes(a.anchor)
    const from=skin?(a.anchor==='through'?0:a.start):null
    const through=skin&&a.anchor==='through'
    const depth=through?p.t:a.h
    const flush=skin&&from+depth<=p.t+1e-6
    const embed=Math.min(.35,p.t*.24)
    let low,high
    if(skin){
     low=p.d/2+from-(from===0?.08:0)
     if(!flush&&!sub)low=Math.min(low,radius-Math.min(.12,embed))
     high=p.d/2+from+depth+(from+depth>=p.t-1e-6?.08:0)
    }else if(a.use==='part'){
     low=Math.max(p.d/2,radius-a.seat+a.bottomGap)
     high=Math.max(low+.2,radius+a.h)
     floor=Math.min(floor,Math.max(0,radius-a.seat-back))
     if(radius-a.seat<p.d/2-1e-5)warningsOnce('Logement traversant · le dos de l’insert reste tangent au diamètre intérieur. Vérifie l’appui.')
     if(a.seat>0&&radius-a.seat+a.bottomGap>=radius-.001)flatInvalid=true
    }else if(sub){
     low=Math.max(p.d/2-.1,radius+a.radial-a.h-.02)
     high=Math.max(low+.02,radius+a.radial+.1)
    }else{
     low=Math.max(p.d/2+.03,radius+a.radial-embed)
     high=Math.max(low+.05,radius+a.radial+a.h)
    }
    o.origin=plus(o.origin,o.normal,low)
    const clipped=insert&&a.fix==='clip'&&!cutIssues.size
    const height=high-low
    // Une pièce intégrée ou fusionnée part de la surface réelle du support
    // extérieur (ou de la mère) jusqu'au sommet. Un insert séparé garde ses
    // deux chanfreins indépendants, bas et haut.
    const surfaceZ=!flat&&!skin&&!sub?Math.max(0,Math.min(height,radius-low)):0
    const cacheKey=[clipped,a.id,a.glyph?.char||'',reflected,height.toFixed(5),flat,high.toFixed(4),surfaceZ.toFixed(5),a.kind,a.size,a.ratio,a.sides,a.spin,a.bevel,a.bevelBottom,a.slope,a.front,a.text,a.font,a.italic,a.tracking,a.adaptiveBevel?'1':'0',a.sepLayout,a.sepGap,pivotHalf.toFixed(3),radius.toFixed(4)].join('_')
    if(!stamps.has(cacheKey)){
     let local
     try{
      local=stamp(flush||sub?{...a,bevel:0,bevelBottom:0}:a,height,0,false,{surface:surfaceZ,bottomBevel:insert&&!flush&&!sub?Math.max(0,Number(a.bevelBottom)||0):0,pivotHalf})
      if(a.use==='part'&&a.front==='curved')local=curvedFront(local,a.spin,high,low)
      if(clipped)local=withTabs(local,a)
     }catch{error='Contour trop fin. Agrandis la forme ou réduis son chanfrein.';return}
     actualBevel=Math.min(actualBevel,local.actualBevel)
     const sliced=flat?(reflected?reflectFlat(local):local):splitSurface(local,a.spin,R)
     // Reflect the already tessellated mesh. Re-triangulating from a reversed
     // polygon would change the diagonal on each bevel and its breakpoints.
     stamps.set(cacheKey,flat||!reflected?sliced:{
      verts:sliced.verts.map(([x,y,z,shade])=>[x,-y,z,shade]),
      faces:sliced.faces.map(([i,j,k])=>[i,k,j])
     })
    }
    const local=stamps.get(cacheKey)
    work+=local.faces.length
    if(work>380000){error='Trop de détails. Réduis le texte, les répétitions ou la complexité des profils.';return}
    const m=flat?located(local,o,role):bent(local,o,low,role)
    const item={...info,contact,o,mesh:m,local,host,mount,use:a.use,owner:mount,a,role,flush,low,high}
    if(cut&&through){
     // Extend the machining volume past raised details, keeping the on-screen guide short.
     const reach=p.layers.reduce((n,b)=>n+(['cut','mask'].includes(b.use)?0:b.h+Math.max(0,b.radial)),p.h+1)
     const tool={...local,verts:local.verts.map(([x,y,z,q])=>[x,y,z*(1+reach/height),q])}
     item.tool=bent(tool,o,low,role)
    }
    if(a.use==='part'){
     item.owner=item
     item.back=back
     item.surface=contact?'mother':'body'
     item.clipped=clipped
     item.recess=radius-a.seat-low
     const support=contact?.mesh||main
     const poly=contours(a).flat()
     const cos=Math.cos(spin*deg)*(reflected?-1:1),sin=Math.sin(spin*deg)
     const wide=Math.max(...poly.map(([x,y])=>Math.abs(x*cos-y*sin)))
     minInsert=Math.min(minInsert,(a.front==='curved'?Math.sqrt(Math.max(0,high**2-wide**2)):high)-low)
     if(a.seat>0){
      const reach=Math.hypot(wide+a.play,radius-a.seat)
      if(reach>radius-.001)flatInvalid=true
      if(!contact&&p.shape===6){
       for(const [x,y]of poly){
        const wall=p.w/2-Math.abs(y*cos+x*sin+(reflected?-1:1)*o.y)-a.play
        const inset=Math.max(0,p.edge-wall)
        if(wall<.001){flatInvalid=true;break}
        const lip=ramp(({round:'convex',chamfer:'straight'})[p.profile]||p.profile,p.edge?inset/p.edge:0)*p.edge
        if(Math.hypot(Math.abs(x*cos-y*sin)+a.play,radius-a.seat)>R-lip-.001){flatInvalid=true;break}
        floor=Math.min(floor,Math.max(0,Math.hypot(x*cos-y*sin,radius-a.seat)-p.d/2-lip))
       }
      }else{
       for(const [x,y]of poly){
        const pos=point(o,x,y,item.recess),r=Math.hypot(pos[0],o.flat?pos[1]:pos[2]-o.center)
        const axis=o.flat?pos[2]:pos[1],origin=o.flat?[0,0,axis]:[0,axis,o.center]
        const q={origin,flat:o.flat,normal:plus(pos,origin,-1).map(v=>v/r)}
        if(r>surface(support,q)-.001){flatInvalid=true;break}
       }
      }
      if(mount){
       for(const [x,y]of poly){
        const origin=inverse(mount.o,point(o,x,y,item.recess))
        floor=Math.min(floor,Math.max(0,origin[2]))
       }
      }
      if(a.eject){
       if(!holes.has(cacheKey))holes.set(cacheKey,extraction(contours(a),a.bore))
       item.hole=holes.get(cacheKey)
       if(reflected)item.hole={...item.hole,x:-item.hole.x}
       boreMax=Math.min(boreMax,item.hole.max)
      }
     }
    }
    return item
   }
  }
  function warningsOnce(msg){const t=a.name+' · '+msg;if(!warnings.includes(t))warnings.push(t)}
  if(parent){
   const parents=parent.items,between=a.disposition==='between',around=a.disposition==='around',sides=a.disposition==='sides'
   const next=between?successors(parents,p.open):null
   group.sources=0
   for(const h of parents){
    if(between&&!next.has(h))continue
    const j=indices.get(h.row)||0
    indices.set(h.row,j+1)
    group.sources=Math.max(group.sources,j+1)
    if(a.policy==='single'&&j!==a.first-1)continue
    if(a.policy==='every'&&(j<a.first-1||(j-a.first+1)%a.stride))continue
    const direction=h.reflected?-1:1
    if(sides){
     for(const sign of [-1,1]){
      const t=a.angle*deg+(sign<0?Math.PI:0)
      place(h.s+a.phase*deg*R+a.distance*Math.cos(t),h.y+direction*(a.axial+a.distance*Math.sin(t)),h,h,true,t)
     }
    }else if(between){
     const other=next.get(h),f=a.fraction/100
     const span=p.open?other.s-h.s:shift(other.s-h.s,L)
     place(h.s+span*f,h.y+(other.y-h.y)*f+direction*a.axial,null,h)
    }else{
     const count=around?a.count:1,distance=around?a.distance:0
     for(let k=0;k<count;k++){
      const t=a.angle*deg+TAU*k/count
      place(h.s+a.phase*deg*R+distance*Math.cos(t),h.y+direction*(a.axial+distance*Math.sin(t)),h,h,true,t)
     }
    }
   }
   if(between&&!group.sources&&parents.length)warnings.push(a.name+' · deux positions de mère sont nécessaires pour intercaler.')
   if(a.policy!=='all'&&a.first>group.sources&&group.sources)warnings.push(a.name+' · position n° '+a.first+' absente.')
   if(around&&a.count>1&&a.distance===0)warnings.push(a.name+' · rayon nul, les occurrences se superposent.')
  }else{
   for(let j=0;j<a.n;j++)place((j+.5)*L/a.n+a.phase*deg*R,a.axial,null)
  }
  if(a.h>limit+.001&&items.some(t=>!t.mount))warnings.push(a.name+' · pente insuffisante. Relief conseillé ≤ '+limit.toLocaleString('fr-FR')+' mm.')
  const status=constraints(p,L,items,outline(path(a),a.spin),a.overlap)
  if(a.use==='cut'){status.borderCut=status.outside;status.outside=false;status.crowded=false}
  if(geometry&&a.use==='part'&&items.length){
   const all=items.flatMap(t=>t.letters||[t])
   group.onMother=all.filter(t=>t.surface==='mother').length
   group.onBody=all.length-group.onMother
   group.depth=Math.min(...all.map(t=>t.a.seat))
   if(minInsert<.19999)cutIssues.add('Insert sous 0,2 mm. Augmente le relief ou la profondeur.')
   if(boreMax<a.bore)cutIssues.add(boreMax<.4?'Pas assez de matière pour ce trou. Désactive-le ou agrandis la forme.':'Trou trop large. Maximum '+boreMax.toLocaleString('fr-FR')+' mm pour conserver un appui.')
   if(floor<.6-1e-6)warningsOnce('Fond sous 0,6 mm. Vérifie les appuis avant impression.')
   if(minInsert<.45)warningsOnce('Insert très fin. Vérifie la première couche et le matériau.')
   if(!a.seat)warningsOnce('Sans logement, vérifie la zone de collage sur la courbe.')
  }
  if(geometry&&actualBevel<a.bevel-.001&&!['mask','cut'].includes(a.use)&&!items[0]?.flush&&items.length)warningsOnce('Chanfrein ajusté à '+Number(actualBevel.toFixed(2)).toLocaleString('fr-FR')+' mm pour préserver les détails.')
  Object.assign(group,status,{flatInvalid,adjusted,floor,minInsert,boreMax,actualBevel,limit})
  if(cutIssues.size)group.problem=a.name+' · '+[...cutIssues].join(' ')
  if(group.problem)warnings.push(group.problem)
  if(status.outside)warnings.push(a.name+' · dépassement du bord ou de l’ouverture.')
  if(status.crowded)warnings.push(a.name+' · répétitions superposées. Réduis la taille ou autorise le chevauchement.')
  if(flatInvalid)warnings.push(a.name+' · fond plat hors du support. Réduis la taille ou ajuste la profondeur.')
  if(!geometry)continue
  if(unbacked&&a.use!=='cut')warnings.push(a.name+' · '+unbacked+' centre(s) sans appui. Vérifie le placement.')

  if(!['mask','part','cut'].includes(a.use)&&items.some(t=>!t.mount&&t.mesh.min[2]<-.001))
   warnings.push(a.name+' · dépasse sous le plateau. Vérifie la pose dans le trancheur.')
 }
 // Deliberate border cuts are allowed: only real conflicts block fabrication.
 const first=groups.find(g=>g.problem||(!g.a.expert&&(g.outside||g.crowded||g.flatInvalid)))
 const issue=first&&(first.problem||first.a.name+' · '+(first.outside?'Hors de la largeur ou de l’ouverture.':first.crowded?'Les répétitions se superposent.':'Le fond plat dépasse du support. Augmente la profondeur ou réduis la taille.'))
 return {groups,warnings,error,L,issue}
}
export function joinedPreview(main,resolved,mask=true){
 const out=[]
 for(const g of resolved.groups)if(!g.hidden&&(!['mask','cut'].includes(g.a.use)||mask))for(const item of g.items)out.push(item.mesh)
 return out
}

// Base edits never rewrite the design. Explicit, undoable fit only.
export function fitLayers(p){
 const layers=structuredClone(p.layers).map(a=>({...a,expert:false}))
 for(const a of layers){
  const fails=()=>{const group=resolve({p:{...p,layers}},false).groups.find(g=>g.a.id===a.id);return (a.use!=='cut'&&group.outside)||group.crowded}
  if(!fails())continue
  const max=a.size,backup={...a}
  a.size=1
  if(fails()){
   a.axial=0
   if(p.open)a.phase=0
   if(fails()&&a.parent)a.distance=0
   if(fails()){Object.assign(a,backup);continue}
  }
  let l=100,h=Math.floor(max*100)
  while(l<h){
   const mid=Math.ceil((l+h)/2)
   a.size=mid/100
   if(fails())h=mid-1
   else l=mid
  }
  a.size=l/100
 }
 return normalizeLayers(layers)
}

// Probe the centre and the footprint on the actual triangulated support.
export function printRisks(main,layout){
 const p=main.p,results=[]
 for(const {a,items} of layout.groups){
  if(!['join','piece'].includes(a.use)||!items.length)continue
  const counts=[[],[],[],[]]
  for(const [index,t] of items.entries()){
   if(!t.o||t.mount)continue
   const outline=contours(t.a||a,t.pivotHalf||0).flat(),points=[[0,0]]
   for(let j=0;j<outline.length;j+=Math.ceil(outline.length/12)){
    const [x,y]=outline[j]
    points.push([.9*x,.9*y])
   }
   const c=Math.cos(t.spin*deg),d=Math.sin(t.spin*deg)
   const hits=points.map(([x,y])=>{
    const o=basis(p,t.s+x*c-y*d,t.y+x*d+y*c,0)
    o.flat=p.pose==='flat'
    return Math.max(surface(main,o),t.contact?.mesh?surface(t.contact.mesh,o):0)
   })
   const count=hits.filter(r=>r>t.low+.01).length
   const mark=k=>counts[k].push(index+1)
   if(!count)mark(1)
   else if(hits.every(r=>r>=t.high))mark(3)
   else if(count<hits.length*.5)mark(2)
   else if(count<hits.length||t.mesh.faces.some(face=>{
    const [A,B,C]=face.map(i=>t.mesh.verts[i])
    if(Math.min(A[2],B[2],C[2])<.05)return false
    const u=B.map((v,i)=>v-A[i]),v=C.map((v,i)=>v-A[i])
    const z=u[0]*v[1]-u[1]*v[0]
    return z < -Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2])-.00001 &&
      Math.max(...[A,B,C].map(P=>Math.hypot(P[0],p.pose==='flat'?P[1]:P[2]-plateau(p))))>hits[0]+.4
   }))mark(0)
  }
  counts.forEach((ids,k)=>{if(ids.length)results.push({k,a,ids,total:items.length})})
 }
 return results
}
function stableNoise(seed,j,k){
 const x=Math.sin(seed*12.9898+j*78.233+k*37.719+1.618)*43758.5453
 return (x-Math.floor(x))*2-1
}
// Onde sinusoïdale déterministe : la même graine redonne exactement la même
// irrégularité à chaque calcul, au chargement et à l'export.
export function macroWave(a,j=0,k=0){
 const irr=a.macroIrregularity/100
 return Math.sin(TAU*k/Math.max(1,a.macroWaveLength))*(1-irr*.5)+stableNoise(a.macroSeed,0,k)*irr
}
const bounded=(key,x,expert=false)=>{
 if(expert)return +Math.max(key==='size'?.001:-Infinity,x).toFixed(3)
 const [lo,hi,step]=ranges[key]
 const discrete=['n','count','macroSteps','first','stride','sides','macroSeed'].includes(key)
 const precise=discrete?step:.001
 return +Math.max(lo,Math.min(hi,Math.round(x/precise)*precise)).toFixed(3)
}
export function macroLimits(p,a){
 const L=ringLength(p),steps=Math.max(1,Math.round(a.macroSteps)||1),span=Math.max(1,steps-1)
 const initial=Math.max(12,Math.ceil(L/span*100)/100)
 const spread=Math.max(12,Math.ceil(2*L/Math.max(1,span*(span-1)/2)*100)/100)
 return {macroDistance:[-initial,initial],macroSpread:[-spread,spread]}
}
export function macroVariant(a,k,j=0,p={d:64,t:4}){
 const wave=macroWave(a,0,k)*a.macroWave
 const delta=key=>a.waveTarget===key?wave:0
 const along=['around','sides'].includes(a.disposition)
 const R=p.d/2+p.t
 const shift=k*a.macroDistance+k*(k-1)/2*(a.macroSpread||0)
 const pos=a.phase+(along?0:shift/(R*deg))
 const phase=bounded('phase',!p.open&&!a.expert?((pos+180)%360+360)%360-180:pos,a.expert)
 const axial=bounded('axial',a.axial+k*a.macroAxial+delta('axial'),a.expert)
 return {...a,phase,axial,
  size:bounded('size',a.size+k*a.macroSize+delta('size'),a.expert),
  h:Math.max(a.expert?.05:.2,bounded('h',a.h+k*a.macroRelief+delta('h'),a.expert)),
  spin:bounded('spin',((a.spin+a.macroRotation*k+900)%360)-180,a.expert),
  distance:along?bounded('distance',a.distance+shift,a.expert):a.distance,
  macroOffsetS:(phase-a.phase)*R*deg,macroOffsetY:axial-a.axial}
}
// The editor and the generator use the same rounded, bounded coordinates.
export function dissociate(input,id,makeId,geometry){
 const source=Array.isArray(input)?input.find(x=>x.id===id):input
 if(!source?.macroOn)return Array.isArray(input)?input.slice():source?[source]:[]
 const fragments=Array.from({length:source.macroSteps},(_,k)=>{
  const {macroOffsetS,macroOffsetY,...v}=macroVariant(source,k,0,geometry)
  return {...v,id:k===0?source.id:makeId?makeId(k):source.id.slice(0,43)+'-'+k,
   name:source.name.slice(0,38)+' '+(k+1),macroOn:false,macroSteps:1,macroWave:0,
   macroSize:0,macroRelief:0,macroAxial:0,macroRotation:0,macroDistance:0,macroSpread:0}
 })
 if(!Array.isArray(input))return fragments
 const index=input.indexOf(source)
 return [...input.slice(0,index),...fragments,...input.slice(index+1)]
}
