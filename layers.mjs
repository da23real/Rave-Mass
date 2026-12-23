import {normalizeStructure,structure,coreTool,fittedOpening,sizeInside} from './structure.mjs'
import {cylinder,holeCutters,holePattern,normalizeScoubidou} from './scoubidou.mjs'
import {ovalPoint} from './oval.mjs'
import {surroundKinds,surroundLabels,surroundMesh,bendLocal} from './surround.mjs'
import {requiredWall,normalizeHardware,threadPoints,hardwareWarnings,hardwareSpec,bossHeight} from './hardware.mjs'
import {outline,splitSurface,bent,constraints} from './wrap.mjs'
import {ramp,steps,fonts,profiles,wordBounds,wordContours,lettering,pattern,organic,detailStamp,curvedFront,validText,extraction} from './profiles.mjs'
import {finish,combine} from './mesh.mjs'
import {plateau,printableRelief} from './geometry.mjs'
export const shapes={bar:'Barre',bores:'Scoubidous · découpe ronde',...surroundLabels,hex:'Hexagone',disk:'Rond',diamond:'Losange',star:'Étoile',triangle:'Triangle',block:'Rectangle',oval:'Ellipse',poly:'Polygone',spiral:'Spirale',rotor:'Turbine',wave:'Onde audio',bloom:'Rosace',gear:'Engrenage',text:'Texte'}
export const uses={piece:'Indépendant',join:'Fusionné',mask:'Modificateur',part:'Insert séparé',cut:'Découpe'}
export const blank={fold:0,distortion:0,slant:0,flare:0,macroDistortion:0,macroGroup:'',carrier:'auto',pierce:false,fix:'glue',protect:false,catchDepth:.15,name:'Hexagones',kind:'hex',parent:null,onBase:false,disposition:'around',fraction:50,symmetry:'none',enabled:true,color:'#f75fa6',use:'join',anchor:'surface',start:0,overlap:false,curve:'ring',n:1,size:14,h:3,ratio:1,sides:6,spin:0,phase:0,axial:0,radial:0,bevel:.65,bevelBottom:0,adaptiveBevel:false,policy:'all',stride:2,first:1,count:1,distance:0,angle:0,seat:1,play:.2,slope:'straight',front:'curved',eject:false,bore:2,bottomGap:0,text:'RAVE',font:'bold',italic:false,tracking:1,sepGap:1,sepLayout:'inner',clipBeads:3,screwSize:'M3',screwClearance:3.5,screwHead:6.2,screwHeadDepth:1.8,centerBase:6,thread:true,threadDepth:3,threadMode:'center',threadPlacement:.5,threadScale:1,macroOn:false,macroSteps:3,edgeOverride:'inherit',tubeMode:'along',rimMode:'top',plug:'none',plugWidth:.42,plugPitch:1.6,plugHeight:.2,plugContact:.2,tubeAngle:0,drillTilt:0,macroDistance:2,macroSpread:0,macroSize:0,macroRelief:0,macroRotation:0,macroAxial:0,macroWave:0,macroWaveLength:4,macroIrregularity:0,macroSeed:1,expert:false}
export const ranges={fold:[-100,100,1],distortion:[-100,100,1],slant:[-100,100,1],flare:[-95,95,1],macroDistortion:[-100,100,1],catchDepth:[.05,.35,.05],
 fraction:[0,100,1],start:[0,50,.01],n:[0,512,1],size:[.01,500,.01],h:[0,30,.01],ratio:[.15,3,.05],sides:[3,32,1],
 spin:[-180,180,1],phase:[-180,180,.5],axial:[-500,500,.01],radial:[-15,30,.01],bevel:[0,35,.01],bevelBottom:[0,5,.01],
 stride:[2,80,1],first:[1,512,1],count:[1,32,1],distance:[0,5000,.01],angle:[-180,180,1],seat:[0,50,.1],play:[0,1.5,.05],bottomGap:[0,1,.05],bore:[.4,10,.1],tracking:[.1,10,.1],sepGap:[0,50,.01],screwClearance:[1.2,10,.05],screwHead:[2,14,.1],screwHeadDepth:[.4,4,.05],threadDepth:[.5,100,.1],threadPlacement:[0,1,.05],threadScale:[.5,1.5,.05],clipBeads:[1,5,1]
 ,macroSteps:[0,512,1],plugWidth:[.2,1.5,.01],plugPitch:[.4,6,.1],plugHeight:[.08,.6,.01],plugContact:[.05,.8,.01],tubeAngle:[-180,180,1],drillTilt:[-45,45,1],macroDistance:[-5000,5000,.01],macroSpread:[-5000,5000,.01],macroSize:[-70,70,.01],macroRelief:[-30,30,.01],macroRotation:[-90,90,.5],macroAxial:[-80,80,.01],macroWave:[0,80,.01],macroWaveLength:[1,16,.5],macroIrregularity:[0,100,1],macroSeed:[1,9999,1]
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
  const discrete={n:[0,512],count:[1,512],macroSteps:[0,512],first:[1,512],stride:[1,512],sides:[3,512],macroSeed:[1,2147483647]}
  const signed=['fold','distortion','slant','flare','macroDistortion','phase','spin','axial','radial','angle','macroDistance','macroSpread','macroSize','macroRelief','macroRotation','macroAxial']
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
  if(typeof raw.macroGroup==='string'&&/^[a-zA-Z0-9_-]{1,48}$/.test(raw.macroGroup))a.macroGroup=raw.macroGroup
  if(raw.parent!=null)a.parent=raw.parent
  a.onBase=!a.parent&&raw.onBase===true
  if(typeof raw.name==='string')a.name=raw.name.trim().slice(0,42)||'Motif'
  if(isValidColor(raw.color))a.color=raw.color
  if(typeof raw.kind==='string'&&Object.hasOwn(shapes,raw.kind))a.kind=raw.kind
  if(typeof raw.use==='string'&&Object.hasOwn(uses,raw.use))a.use=raw.use
  if(['all','every','single'].includes(raw.policy))a.policy=raw.policy
  if(['on','around','between','sides'].includes(raw.disposition))a.disposition=raw.disposition
  if(['mirror','copy','central','total'].includes(raw.symmetry))a.symmetry=raw.symmetry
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
  if(['limit','bounce','wrap'].includes(raw.edgeOverride)||expert&&raw.edgeOverride==='free')a.edgeOverride=raw.edgeOverride
  if(raw.tubeMode==='around')a.tubeMode='around'
  if(['all','none'].includes(raw.rimMode))a.rimMode=raw.rimMode
  if(['bars','film','auto'].includes(raw.plug))a.plug=raw.plug
  a.roundDrill=raw.roundDrill===true
  a.drillTilt=Math.max(-45,Math.min(45,+raw.drillTilt||0))
  a.tubeAngle=Math.max(-180,Math.min(180,+raw.tubeAngle||0))
  for(const k of ['plugWidth','plugHeight','plugContact','plugPitch'])a[k]=Math.max(ranges[k][0],Math.min(ranges[k][1],a[k]))
 if(raw.fix==='screw')a.fix='screw'
 const hw=normalizeHardware(raw)
 Object.assign(a,{clipBeads:hw.clipBeads,screwSize:hw.screwSize,screwClearance:hw.screwClearance,screwHead:hw.screwHead,screwHeadDepth:hw.screwHeadDepth,centerBase:hw.centerBase,thread:hw.thread,threadDepth:hw.threadDepth,threadMode:hw.threadMode,threadPlacement:hw.threadPlacement,threadScale:hw.threadScale})
  a.eject=raw.eject===true&&a.fix!=='screw'
  if(a.use==='part')a.front=raw.front==='flat'?'flat':'curved'
  if(a.use!=='part')a.h=Math.max(expert?.05:.2,a.h)
  a.enabled=raw.enabled!==false
  a.macroOn=raw.macroOn===true
  a.protect=raw.protect===true
  a.expert=expert
  a.waveTarget=['size','h','axial'].includes(raw.waveTarget)?raw.waveTarget:'axial'
  a.overlap=raw.overlap===true
  if(['inside','through','surface','body','envelope'].includes(raw.anchor))a.anchor=raw.anchor
  for(const [key,min,max,def] of [['roundness',0,100,100],['eccentric',-80,80,0],['ringInner',0,200,0],['ringOuter',0,200,0],['ringTilt',-85,85,0],['decoCount',1,64,5],['decoSize',2,5,3],['decoDepth',.1,expert?500:25,1.5],['decoSpacing',0,100,4],['decoOffset',0,1,.5]]){
   a[key]=Number.isFinite(raw[key])?Math.max(min,Math.min(max,raw[key])):def
  }
  if(a.kind==='bores'){
   a.use='cut';a.anchor='surface';a.n=1
   a.bores=normalizeScoubidou(raw.bores||{enabled:true})
  }
  for(const k of ['strokeMM','roundMM'])a[k]=Number.isFinite(raw[k])?Math.max(0,Math.min(5,raw[k])):0
  normalizeStructure(a,raw)
  if(a.bodyType==='contour'&&a.use==='part')Object.assign(a,{anchor:'through',bottomGap:0,seat:Math.max(.2,a.seat),eject:false})
  a.spreadPct=Number.isFinite(raw.spreadPct)?Math.max(0,Math.min(100,raw.spreadPct)):100
  a.bodyOnly=raw.bodyOnly===true
  a.followFrame=raw.followFrame===true
  a.innerKind=['disk','diamond','hex','block','triangle'].includes(raw.innerKind)?raw.innerKind:'same'
  if(!expert)a.decoDepth=Math.min(a.h,a.decoDepth)
  a.decoSize=Math.round(a.decoSize);a.decoCount=Math.round(a.decoCount)
  a.deco=raw.deco===true||raw.deco==null&&raw.threadMode==='skeleton'
  a.threadMode='center'
  a.decoHeads=!!raw.decoHeads
  a.decoAuto=raw.decoAuto!==false
  a.curve=['rigid','ring','both'].includes(raw.curve)?raw.curve:'ring'
  if(surroundKinds.has(a.kind)){
   a.curve='both';a.anchor='surface';if(a.use==='part'||!raw.use)a.use=a.kind==='groove'?'cut':'join'
  }
  a.fix='glue';a.deco=false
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
function distorted(a){return !!(a.fold||a.distortion||a.slant||a.flare)}
function warp(poly,a){
 if(!distorted(a))return poly
 const h=Math.max(.001,a.size*(a.kind==='text'?1:a.ratio)/2),out=[]
 for(let i=0;i<poly.length;i++){
  const [x,y]=poly[i],[u,v]=poly[(i+1)%poly.length]
  const steps=a.distortion?Math.min(48,Math.max(1,Math.ceil(16*Math.abs(v-y)/h))):1
  const ts=Array.from({length:steps},(_,j)=>j/steps)
  if(a.fold&&y*v<0&&ts.every(t=>Math.abs(t-y/(y-v))>1e-6))ts.push(y/(y-v))
  for(const t of ts.sort((l,r)=>l-r)){
   const Y=y+(v-y)*t,q=Math.max(-1,Math.min(1,Y/h))
   out.push([(x+(u-x)*t)*(1+a.flare*q/100)+h/100*(a.fold*(.5-Math.abs(q))+a.distortion*Math.sin(Math.PI*q)+a.slant*q),Y])
  }
 }
 return out
}
export function path(a){
 return a.fitted||warp(plainPath(a),a)
}
function plainPath(a){
 if(a.kind==='bar'){const x=a.size*.06,y=a.size*a.ratio/2;return [[x,y],[-x,y],[-x,-y],[x,-y]]}
 if(a.kind==='bores')return path({...a,kind:'disk'})
 if(surroundKinds.has(a.kind))return path({...a,kind:a.kind==='band'?'block':'oval',ratio:a.kind==='bump'?a.ratio:.35})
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
 return a.kind==='text'?(a.glyph?.polys||wordContours(a,pivotHalf)).map(poly=>warp(poly,a)):[path(a)]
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
 if(a.fitted||distorted(a)||a.kind==='bar'||options.up||a.kind==='text'||organic.includes(a.kind)||extra>0)return detailStamp(a,contours(a,options.pivotHalf||0),height,extra,cutter,options)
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
 const theta=Math.PI/2+Math.asin(p.open/p.d)+s/R+(p.pose==='stand'&&(!p.open||p.standStyle==='cradle'&&!p.endsOn)?Math.PI:0)
 let c=Math.cos(theta),t=Math.sin(theta)
 const flat=p.pose==='flat', [ox,oy]=ovalPoint(p,R*c,R*t)
 if(p.ellipse){const [x,y]=ovalPoint(p,(R+1)*c,(R+1)*t);c=x-ox;t=y-oy}
 const axis=flat?[0,0,1]:[0,1,0]
 const tangent=flat?[-t,c,0]:[-t,0,-c]
 const normal=flat?[c,t,0]:[c,0,-t]
 const x=Math.cos(spin*deg),z=Math.sin(spin*deg)
 const u=tangent.map((v,j)=>v*x+axis[j]*z),v=tangent.map((v,j)=>axis[j]*x-v*z)
 const origin=flat?[0,0,p.w/2+y]:[0,y,plateau(p)]
 if(p.ellipse){origin[0]=ox-R*c;origin[flat?1:2]+=(flat?1:-1)*(oy-R*t)}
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
 if(surroundKinds.has(a.kind))return {start:[0,p.t],radial:a.kind==='groove'?[-Math.min(p.t*.35,.7),Math.min(p.t*.4,a.h*.9)]:[-Math.min(p.t*.4,a.h*.9),p.t*.4]}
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
// Clip outward-facing support triangles to the insert's clearance box in
// its own tangent frame. The minimum is attained at a clipped vertex.
// The rectangle conservatively includes counters and gaps in a glyph.
function seatPlane(main,o,a,reflected){
 const points=contours(a).flat()
 const xs=points.map(pt=>reflected?-pt[0]:pt[0]),ys=points.map(pt=>pt[1])
 const bounds=[[0,1,Math.max(...xs)+a.play],[0,-1,-Math.min(...xs)+a.play],
               [1,1,Math.max(...ys)+a.play],[1,-1,-Math.min(...ys)+a.play]]
 const local=main.verts.map(pt=>inverse(o,pt))
 let lowest=Infinity
 for(let i=0;i<main.faces.length;i++){
  if(dot(main.normals[i],o.normal)<=1e-8)continue
  const [ia,ib,ic]=main.faces[i],A=local[ia],B=local[ib],C=local[ic]
  if(Math.max(A[2],B[2],C[2])<=0)continue
  let poly=[A,B,C]
  for(const [k,sign,limit] of bounds){
   if(!poly.length)break
   const next=[]
   let prev=poly.at(-1),d=sign*prev[k]-limit
   for(const pt of poly){
    const e=sign*pt[k]-limit
    if((d>0)!==(e>0))next.push(prev.map((x,j)=>x+(pt[j]-x)*d/(d-e)))
    if(e<=0)next.push(pt)
    prev=pt;d=e
   }
   poly=next
  }
  for(const v of poly)if(v[2]>0)lowest=Math.min(lowest,v[2])
 }
 return lowest
}
export function border(x,lo,hi,mode){
 if(mode==='free')return x
 const w=hi-lo
 if(w<=0)return (lo+hi)/2
 if(x>=lo&&x<=hi)return x
 const mod=(a,b)=>((a%b)+b)%b
 if(mode==='bounce')return hi-Math.abs(mod(x-lo,2*w)-w)
 if(mode==='wrap')return lo+mod(x-lo,w)
 return Math.max(lo,Math.min(x,hi))
}
function limitsFor(a){
 const pts=outline(path(a),a.spin)
 const pad=(a.use==='part'?a.play:0)+(['part','cut'].includes(a.use)&&a.rimMode!=='none'?a.bevel:0)
 return [0,1].map(i=>Math.max(0,...pts.map(q=>Math.abs(q[i])))+pad)
}
export function resolve(main,geometry=true){
 const {p}=main,R=p.d/2+p.t,L=ringLength(p),force=main.force===true
 const baseRelief=p.shape===6?0:Math.min(p.h,printableRelief(p))
 const commonOuter=R+baseRelief
 const groups=[],map=new Map(),warnings=[],stamps=new Map(),holes=new Map()
 let total=0,error='',work=0
 for(const [i,raw] of (p.layers||[]).entries()){
  const a=supported(p,raw)
  if(a.fix==='screw'){a.thread=true;a.centerBase=0;a.expert=!!p.expert}
  const frame=map.get(a.parent)?.a
  if(a.use==='part'&&a.bodyType==='contour')a.anchor='through'
  if(frame?.bodyType==='contour'&&['part','piece','join'].includes(frame.use)&&!p.expert){
   Object.assign(a,{nested:true,followFrame:true,use:'part',carrier:'body',policy:'all',front:frame.front,seat:Math.max(.2,a.seat),bevel:0,bevelBottom:0,fix:'glue',eject:false,innerKind:'same',bottomGap:0,bodyType:a.bodyType==='contour'?'contour':'solid'})
  }
  if(frame&&a.followFrame&&(a.nested||a.bodyType==='contour')&&!surroundKinds.has(frame.kind)&&frame.kind!=='bores'){
   for(const k of ['fold','distortion','slant','flare','kind','size','sides','ratio','spin','text','font','strokeMM','roundMM','italic','tracking','roundness','sepLayout','sepGap'])a[k]=frame[k]
   if(frame.bodyType==='contour'){a.size=Math.max(.1,frame.size-2*(frame.contourWidth+(a.play||0))/Math.min(1,frame.ratio));a.carrier='body'}
   Object.assign(a,{disposition:'around',count:1,distance:0,phase:0,axial:0,symmetry:'none',macroOn:false})
  }
  const mode0=a.edgeOverride&&a.edgeOverride!=='inherit'?a.edgeOverride:p.edgeMode
  const mode=a.use==='cut'?'free':mode0==='free'&&!p.expert?'limit':mode0||'limit'
  const margin=p.marginZone??5
  const adjusted=a.anchor==='inside'?a.start!==raw.start:a.use!=='part'&&a.anchor!=='through'&&a.radial!==raw.radial
  const rootCount=p.shape<5?p.n:1
  const parent=a.onBase?{level:0,items:Array.from({length:rootCount},(_,j)=>({s:(j+.5)*L/rootCount,y:0,index:j}))}:map.get(a.parent)
  const role=7+i,items=[],group={a,items,role,level:parent?parent.level+1:0,sources:parent?.items.length||0,hidden:!a.enabled,seatMin:0,through:false,thin:false}
  groups.push(group);map.set(a.id,group)
  if(error)continue
  if(a.kind==='bores'){
   const cfg={...p,scoubidou:a.bores}
   if(p.section!=='round')warnings.push(a.name+' · perçages réservés au tube rond.')
   for(const w of holePattern(cfg).warnings)warnings.push(a.name+' · '+w)
   if(geometry)for(const m of holeCutters(cfg)){
    m.role=role;m.roles.fill(role)
    items.push({a,role,mesh:m,tool:m,use:'cut',s:0,y:0,index:items.length})
   }
   continue
  }
  if(a.kind==='text'&&!Object.hasOwn(fonts,a.font)){
   error=a.name+' · Police locale absente. Réimporte le fichier ou choisis une autre police.'
   continue
  }
  if(adjusted)warnings.push(a.name+' · position radiale ramenée au contact du support.')
  let unbacked=0,flatInvalid=false,throughWall=false
  const word=a.kind==='text'&&a.use==='part'?lettering(a):null
  const cutIssues=new Set()
  let floor=Infinity,minInsert=Infinity,boreMax=Infinity,actualBevel=Infinity
  const limit=reliefLimit(p,a)
  if(parent?.a?.use==='part'&&parent.a.kind==='text'&&a.disposition!=='between'&&a.carrier!=='body')cutIssues.add('Place les filles sur le bijou ou entre les textes à plat.')
  if(word&&a.tracking<=2*a.play&&a.seat>0)cutIssues.add('Espace les lettres de plus de deux fois le jeu par côté.')
  if(a.use==='part'&&a.seat<=a.bottomGap&&a.seat>0)cutIssues.add('Le jeu au fond doit rester inférieur à la profondeur.')
  if(a.use==='part'&&a.seat===0&&a.h<.2)cutIssues.add('Prévois au moins 0,2 mm pour la pièce à coller.')
  if(a.use==='part'&&a.seat===0&&a.eject)cutIssues.add('Ajoute un logement pour le trou d’extraction.')
  const macroPeers=a.macroGroup&&a.macroRotation?p.layers.filter(b=>b.macroGroup===a.macroGroup&&b.parent===a.parent):[]
  const pivot=macroPeers.length?{x:macroPeers.reduce((sum,b)=>sum+b.phase,0)/macroPeers.length,y:macroPeers.reduce((sum,b)=>sum+b.axial,0)/macroPeers.length}:null
  const indices=new Map()
  function place(s,y,host,reference=host,allowMirror=true,axis=0){
   const reflected=reference?.reflected||false,row=reference?.row||''
   
   function pair(x,z,r,v){
    const flip=!!reference?.flipX
    if(flip){x=2*reference.s-x;v={...v,spin:v.spin+180}}
    emit(x,z,host,reflected,r,v,reference,flip)
    if(!allowMirror||a.symmetry==='none')return
    const cross=['central','total'].includes(a.symmetry)
    const mx=cross?2*(reference?.s??L/2)-x:x,my=a.symmetry==='total'?z:-z
    if(Math.hypot(mx-x,my-z)<.00001)return
    emit(mx,my,host,['mirror','total'].includes(a.symmetry)?!reflected:reflected,r+'/'+a.id,cross?{...v,spin:v.spin+180}:v,reference,cross?!flip:flip)
   }
   if(a.macroOn){
    const count=Math.max(0,Math.min(512,Math.round(a.macroSteps)))
    for(let k=0;k<count&&!error;k++){
     const v=macroVariant(a,k,0,p)
     const offset=v.distance-a.distance
     let ss=s+v.macroOffsetS+offset*Math.cos(axis),yy=y+(reference?.reflected?-1:1)*(v.macroOffsetY+offset*Math.sin(axis)),rowk=row+'#'+k
     if(pivot&&k){
      const theta=k*a.macroRotation*deg,dx=(a.phase-pivot.x)*R*deg
      const dy=a.axial-pivot.y
      ss+=dx*(Math.cos(theta)-1)-dy*Math.sin(theta)
      yy+=dy*(Math.cos(theta)-1)+dx*Math.sin(theta)
     }
     pair(ss,yy,rowk,v)
    }
    return
   }
   pair(s,y,row,a)
  }
  function emit(s,y,host,reflected,row,variant=a,reference=null,flipX=false){
   if(error)return
   if(variant.size*Math.max(1,variant.ratio)>Math.max(2000,L*4)){error='Contour trop grand pour la résolution du maillage.';return}
   if(++total>512){error='Plus de 512 occurrences. Réduis les répétitions ou la répartition des filles.';return}
   if(mode!=='free'&&!(host&&a.followFrame&&(a.nested||a.bodyType==='contour'))&&!surroundKinds.has(variant.kind)){
    const [dx,dy]=limitsFor(variant)
    if(p.open){
     const pad=(margin+dx)*(p.section==='round'?R/(R-p.t/2):1)
     if(2*pad>L)warningsOnce('Motif trop grand pour la zone longitudinale.')
     s=border(s,pad,L-pad,mode)
    }
    if(p.section!=='round'){
     const half=p.w/2-dy-margin
     if(half<0)warningsOnce('Marge latérale insuffisante pour ce motif.')
     y=border(y,-Math.max(0,half),Math.max(0,half),mode)
    }
   }
   s=p.open?s:shift(s,L)
   if(frame&&reference&&a.followFrame&&(a.nested||a.bodyType==='contour')){
    const parentVariant=reference.variant||reference.a
    if(parentVariant)variant={...variant,distortion:parentVariant.distortion,spin:parentVariant.spin,size:Math.max(.1,variant.size+parentVariant.size-frame.size)}
   }
   if(reference&&frame&&!p.expert&&!a.nested&&a.kind!=='text'&&frame.kind!=='text'&&!surroundKinds.has(frame.kind)&&
      (a.disposition==='on'||a.disposition==='around'&&!a.distance)&&!['cut','mask'].includes(a.use)){
    const source=reference.a||reference.variant
    const loops=(shape,mirror)=>contours(shape).map(r=>outline(r,shape.spin).map(([x,y])=>[x,mirror?-y:y]))
    const scale=sizeInside(loops(source,reference.reflected),loops(variant,reflected),s-reference.s,y-reference.y,variant.use==='part'?variant.play:0)
    if(scale<1){
     if(scale*variant.size<.1){error='La fille doit rester dans sa mère.';return}
     variant={...variant,size:variant.size*scale}
     group.fittedSize=Math.min(group.fittedSize??Infinity,variant.size)
    }
   }
   if(a.nested&&reference){
    s=reference.s;y=reference.y;reflected=reference.reflected
    let source=reference.a||reference.variant
    if(source.innerKind!=='same'&&!source.opening)source={...source,opening:path({...source,fitted:null,kind:source.innerKind,ratio:1})}
    const fitted=fittedOpening(source,contours(source),a.play)
    if(!fitted){error='Ouverture trop petite ou divisée pour la fille.';return}
    variant={...variant,fitted,spin:reference.variant?.spin??source.spin,kind:source.kind,tubeAngle:source.tubeAngle}
   }
   const spin=reflected?180-variant.spin:variant.spin
   const mother=reference?.a||parent?.a
   const split=variant.kind==='text'&&variant.text.includes('*')
   const pivotHalf=split&&mother?Math.max(...outline(path(mother),(reference.spin??mother.spin)-spin).map(([x])=>Math.abs(x))):0
   const info={variant,s,y,flipX,reflected,row,spin,pivotHalf,footprint:pivotHalf?outline(wordBounds(variant,pivotHalf),variant.spin):a.macroOn?outline(path(variant),variant.spin):null,index:items.length}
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
    if(p.section==='round'&&a.use==='cut'&&a.kind==='disk'&&(a.drillTilt||a.roundDrill)&&a.ratio===1){
     const rc=(p.d+p.t)/2
     const cfg={enabled:true,count:1,angular:a.tubeAngle,tilt:a.drillTilt,diameter:Math.min(8,a.size),clearance:0,internalLength:a.anchor==='through'?0:a.h,longitudinal:(s-L/2)*rc/R}
     const hole=holePattern({...p,expert:true,edgeMode:'free'},cfg).holes[0]
     if(!hole){warningsOnce('Perçage impossible.');return}
     const m=cylinder(hole.start,hole.end,a.size/2,role)
     const normal=hole.axis.map(x=>-x),len=Math.hypot(normal[0],normal[1])
     const u=len<1e-8?[1,0,0]:[-normal[1]/len,normal[0]/len,0]
     const v=[-normal[2]*u[1],normal[2]*u[0],normal[0]*u[1]-normal[1]*u[0]]
     const o={origin:hole.end,normal,u,v},H=hole.depth+.09
     const local=stamp({...a,bevel:0},H,0,true)
     return {...info,o,local,mesh:located(local,o,role),tool:m,low:0,high:H,role,a,use:'cut'}
    }
    const tube=p.section==='round'&&!surroundKinds.has(a.kind)&&a.tubeAngle
    const o=basis(p,s,tube?0:y,spin)
    if(tube){
     const beta=tube*deg,c=Math.cos(beta),d=Math.sin(beta),ax=p.pose==='flat'?[0,0,1]:[0,1,0],rc=R-p.t/2
     const turn=v=>plus(plus(v,o.normal,dot(v,o.normal)*(c-1)-dot(v,ax)*d),ax,dot(v,o.normal)*d+dot(v,ax)*(c-1))
     o.u=turn(o.u);o.v=turn(o.v)
     const n=turn(o.normal)
     o.origin=plus(plus(o.origin,o.normal,rc),n,-rc);o.normal=n
    }
    o.flat=p.pose==='flat'
    const insert=a.use==='part'
    if(insert&&a.rimMode==='none')a={...a,bevel:0,bevelBottom:0}
    const contour=a.bodyType==='contour'&&!['mask','cut'].includes(a.use)&&!surroundKinds.has(a.kind)
    const windowCut=!!a.nested||contour
    if(contour&&a.innerKind!=='same')a={...a,opening:path({...a,fitted:null,kind:a.innerKind,ratio:1})}
    if(windowCut&&insert)a={...a,seat:Math.max(.2,a.seat),bottomGap:0,bevelBottom:0}
    let radius=0,localSurface=0
    // A split word flanks its parent. The band supports the letters.
    const flank=split&&pivotHalf>0&&(!insert||a.carrier!=='mother')
    let contact=flank?null:(insert?a.carrier==='body':['body','envelope'].includes(a.anchor))?null:host
    while(contact?.use==='mask'||contact?.use==='cut')contact=contact.host
    if(contact?.mesh){radius=surface(contact.mesh,o);localSurface=radius}
    if(radius<1e-6&&contour&&a.followFrame&&contact?.high&&!a.distance){
     radius=contact.high;localSurface=radius
    }
    if(radius<1e-6){
     if(insert&&a.carrier==='mother'&&a.parent&&a.disposition!=='between')cutIssues.add('La fille est hors de sa mère. Choisis le corps du bijou ou rapproche la fille.')
     contact=null;radius=surface(main,o);localSurface=radius
    }
    // Sur une base irrégulière, les motifs suivent la courbure générale commune
    // sans épouser le relief local, puis s'enfoncent jusqu'à la matière réelle.
    const followCommon=!contact&&!insert&&['piece','join'].includes(a.use)&&['surface','body','envelope'].includes(a.anchor)&&p.shape!==6
    const profiled=p.shape===6&&p.section!=='round'&&(p.crown||p.skin!=='none')
    const commonFace=insert&&!contact&&(p.shape!==6||p.section==='round'||profiled)
    if(followCommon||commonFace)radius=commonOuter+(profiled?Math.max(0,p.crown)+(p.skin==='none'?0:p.skinHeight):0)
    // A reference for placement does not own the pocket. Follow the actual hit.
    const mount=flank||a.use==='cut'?null:insert?(contact?.owner||null):host?.owner||null
    let back=p.d/2
    if(insert&&mount){
     const den=dot(o.normal,mount.o.normal)
     if(den<=.01)cutIssues.add('Orientation incompatible avec la mère.')
     else back=Math.max(back,dot(plus(mount.o.origin,o.origin,-1),mount.o.normal)/den)
    }
    if(!windowCut&&insert&&a.followFrame&&mount&&a.seat>0&&contact?.mesh){
     const surfaceMin=seatPlane(contact.mesh,o,a,reflected)
     if(Number.isFinite(surfaceMin)){
      const seat=Math.max(a.seat,Math.ceil((radius-surfaceMin+.04)*100)/100)
      if(seat>a.seat)warningsOnce('Appui plat sur la mère · logement ajusté à '+seat.toFixed(2)+' mm.')
      a={...a,seat}
     }
    }
    if(!windowCut&&a.front==='flat'&&commonFace&&a.seat>0){
     const surfaceMin=seatPlane(main,o,a,reflected)
     if(!Number.isFinite(surfaceMin)){flatInvalid=true;warningsOnce('Aucun appui sous le logement. Déplace le motif.')}
     const plane=(Number.isFinite(surfaceMin)?surfaceMin:R)-a.seat
     const depth=Math.max(a.seat,Math.ceil((radius-plane)*1000)/1000)
     a={...a,seat:depth}
     group.seatMin=Math.max(group.seatMin,depth)
    }
    if(insert){
     const available=Math.max(0,radius-back-(a.front==='curved'&&!contact&&profiled?Math.max(0,p.crown):0))
     group.available=Math.min(group.available??Infinity,available)
     if(!windowCut&&!a.pierce&&!a.expert&&a.seat>available-.6+1e-6&&a.seat>0){
      const safe=Math.max(0,Math.floor((available-.6)*10+1e-6)/10)
      warningsOnce('Profondeur limitée pour conserver le fond. Active le mode traversant pour aller plus loin.')
      a={...a,seat:safe}
      if(!safe)cutIssues.add('Épaisseur insuffisante pour un logement. Active le mode traversant ou augmente la paroi.')
     }
     if(a.seat&&a.bottomGap>=a.seat)cutIssues.add('Réduis le jeu au fond.')
     if(a.fix==='screw'){
      const wall=Math.max(0,available-a.seat)
      for(const w of hardwareWarnings(a,wall))warningsOnce(w)
      if(a.deco&&a.glyph&&!threadPoints(a,a.glyph).length)warningsOnce('Lettre trop fine pour les filetages de façade · agrandis le texte.')

     }
    }
    if(!insert&&a.anchor==="envelope")radius=R+(p.shape===6?0:Math.min(p.h,printableRelief(p)))
    if(radius<1e-6){unbacked++;radius=R}
    const flat=a.use==='part'||!!mount
    const mask=a.use==='mask',cut=a.use==='cut',sub=mask||cut
    const skin=!flat&&['inside','through'].includes(a.anchor)
    const from=skin?(a.anchor==='through'?0:a.start):null
    const through=skin&&a.anchor==='through'
    const depth=through?p.t+Math.max(0,p.crown||0)+(p.skin==='none'?0:p.skinHeight||0):a.h
    const flush=skin&&from+depth<=p.t+1e-6
    const embed=Math.min(.35,p.t*.24)
    let low,high
    if(skin){
     low=p.d/2+from-(from===0?.08:0)
     if(!flush&&!sub)low=Math.min(low,radius-Math.min(.12,embed))
     high=p.d/2+from+depth+(from+depth>=p.t-1e-6?.08:0)
    }else if(a.use==='part'){
     low=windowCut?radius-a.seat:Math.max(p.d/2,radius-a.seat+a.bottomGap)
     high=windowCut?low+Math.max(.2,a.seat+a.h):Math.max(low+.2,radius+a.h)
     if(windowCut&&contour&&a.play>=a.contourWidth/2)warningsOnce("Contour traversant · jeu important, vérifie la tenue latérale.")
     if(!windowCut)floor=Math.min(floor,Math.max(0,radius-a.seat-back))
     if(!windowCut&&radius-a.seat<p.d/2-1e-5)warningsOnce('Logement traversant · le dos de l’insert reste tangent au diamètre intérieur. Vérifie l’appui.')
     if(!windowCut&&a.seat>0&&radius-a.seat<=p.d/2+1e-4){throughWall=true;warningsOnce('Traversée de paroi · profondeur '+a.seat+' mm sur '+p.t+' mm de paroi.')}
     if(a.seat>0&&radius-a.seat+a.bottomGap>=radius-.001)flatInvalid=true
    }else if(sub){
     low=Math.max(p.d/2-.1,radius+a.radial-a.h-.02)
     high=Math.max(low+.02,radius+a.radial+.1)
    }else{
     low=Math.max(p.d/2+.03,radius+a.radial-embed)
     if(followCommon)low=Math.max(p.d/2+.01,Math.min(low,R-embed-.04))
     high=Math.max(low+.05,radius+a.radial+a.h)
    }
    o.origin=plus(o.origin,o.normal,low)
    if(windowCut&&insert&&low<=0){error='Profondeur au-delà de l’axe du bijou.';return}
    const height=high-low
    // Une pièce intégrée ou fusionnée part de la surface réelle du support
    // extérieur (ou de la mère) jusqu'au sommet. Un insert séparé garde ses
    // deux chanfreins indépendants, bas et haut.
    const surfaceZ=!flat&&!skin&&!sub?Math.max(0,Math.min(height,radius-low)):0
    const up=insert&&a.rimMode==='top'?[(reflected?-1:1)*o.u[2],o.v[2]]:null
    const curvedBack=insert&&a.front==='curved'&&(!contact||windowCut)
    const cacheKey=[curvedBack,a.fitted?JSON.stringify(a.fitted):'',p.crown?y:0,a.fold,a.distortion,a.flare,a.slant,up?.join(','),a.id,a.glyph?.char||'',reflected,height.toFixed(5),flat,high.toFixed(4),surfaceZ.toFixed(5),a.kind,a.size,a.ratio,a.sides,a.spin,a.bevel,a.bevelBottom,a.slope,a.front,a.text,a.font,a.italic,a.tracking,a.adaptiveBevel?'1':'0',a.sepLayout,a.sepGap,pivotHalf.toFixed(3),radius.toFixed(4)].join('_')
    let local=stamps.get(cacheKey)
    if(!local){
     try{
      let raw=stamp(flush||sub?{...a,bevel:0,bevelBottom:0}:a,height,0,false,{up,surface:surfaceZ,bottomBevel:insert&&!flush&&!sub?Math.max(0,Number(a.bevelBottom)||0):0,pivotHalf})
      if(!sub&&!surroundKinds.has(a.kind)){
       raw=structure(raw,a,contours(a,pivotHalf),height)
       if(raw.note)warningsOnce(raw.note)
      }
      if(a.use==='part')raw=curvedFront(raw,a.spin,high,low,!contact&&profiled?p.crown:0,p.w,y,reflected,curvedBack)
      actualBevel=Math.min(actualBevel,raw.actualBevel)
      const sliced=flat?(reflected?reflectFlat(raw):raw):splitSurface(raw,a.spin,R)
      // Reflect the already tessellated mesh. Re-triangulating from a reversed
      // polygon would change the diagonal on each bevel and its breakpoints.
      local=flat||!reflected?sliced:{
       verts:sliced.verts.map(([x,y,z,shade])=>[x,-y,z,shade]),
       faces:sliced.faces.map(([i,j,k])=>[i,k,j])
      }
      stamps.set(cacheKey,local)
     }catch(err){
      {error=err.structure||'Contour trop fin. Agrandis la forme ou réduis son chanfrein.';return}
     }
    }
    if(!local){error='Contour trop fin. Agrandis la forme ou réduis son chanfrein.';return}
    work+=local.faces.length
    if(work>380000){error='Trop de détails. Réduis le texte, les répétitions ou la complexité des profils.';return}
    const ring=surroundKinds.has(a.kind)
    if(ring&&p.section!=='round'){error='Les anneaux nécessitent un tube rond.';return}
    const deform=shape=>p.ellipse||a.curve==='rigid'||(p.section==='round'&&a.curve==='both')?bendLocal(shape,p,o,low,role,a):bent(shape,o,low,role)
    if(!flat&&!tube&&!ring&&!contact&&profiled&&p.crown&&!skin&&!sub&&a.anchor==='surface'){
     const at=z=>p.crown*(1-Math.min(1,(2*z/p.w)**2))
     local={...local,verts:local.verts.map(([x,v,z,q])=>[x,v,z+at(y+v)-at(y),q])}
    }
    let m
    try{m=ring?surroundMesh(p,a,s,y,role):flat||tube?located(local,o,role):deform(local)}
    catch(e){error=a.name+' · '+e.message;return}
    const item={surfaceZ:Math.max(0,radius-low),...info,contact,o,mesh:m,local,host,mount,use:a.use,owner:mount,a,role,flush,low,high,back}
    if(windowCut&&insert&&!a.nested){
     const reach=Math.max(p.t+Math.abs(p.crown||0)+a.seat+5,high-back+3)
     const tool=stamp(a,2*reach+height,a.play,true)
     item.window=located(reflected?reflectFlat(tool):tool,{...o,origin:point(o,0,0,-reach)},role)
    }else if(contour&&!insert){
     const reach=Math.max(p.t+baseRelief+2,radius-back+2)
     const core=coreTool(a,contours(a,pivotHalf),reach*2+height,0)
     if(core){
      const shape=finish(core.verts.map(([x,y,z])=>[x,y,z-reach,1]),core.faces)
      const cutShape=flat||tube?located(reflected?reflectFlat(shape):shape,o,role):deform(splitSurface(shape,a.spin,R))
      item.window=cutShape
     }else warningsOnce('Ouverture trop petite pour le jeu du logement.')
    }
    if(cut&&through){
     // Extend the machining volume past raised details, keeping the on-screen guide short.
     const reach=p.layers.reduce((n,b)=>n+(['cut','mask'].includes(b.use)?0:b.h+Math.max(0,b.radial)),p.h+1)
     const tool={...local,verts:local.verts.map(([x,y,z,q])=>[x,y,z*(1+reach/height),q])}
     item.tool=tube?located(tool,o,role):deform(tool)
    }
    if(a.use==='part'){
     item.owner=item
     item.back=back
     item.surface=contact?'mother':'body'
     item.clipped=false
     item.curvedBack=curvedBack;item.openFit=windowCut;item.recess=windowCut?0:radius-a.seat-low
     const support=contact?.mesh||main
     const poly=contours(a).flat()
     const cos=Math.cos(spin*deg)*(reflected?-1:1),sin=Math.sin(spin*deg)
     const wide=Math.max(...poly.map(([x,y])=>Math.abs(x*cos-y*sin)))
     minInsert=Math.min(minInsert,curvedBack?height:Math.max(.2,Math.sqrt(Math.max(0,high**2-wide**2))-low))
     if(a.seat>0&&!windowCut){
      const reach=Math.hypot(wide+a.play,radius-a.seat)
      if(!curvedBack&&!commonFace&&reach>radius-.001)flatInvalid=true
      if(curvedBack){floor=Math.min(floor,p.t-a.seat)}else if(!contact&&p.shape===6&&p.section!=='round'&&!profiled){
       for(const [x,y]of poly){
        const wall=p.w/2-Math.abs(y*cos+x*sin+(reflected?-1:1)*o.y)-a.play
        const inset=Math.max(0,p.edge-wall)
        if(wall<.001){flatInvalid=true;break}
        const lip=ramp(({round:'convex',chamfer:'straight'})[p.profile]||p.profile,p.edge?inset/p.edge:0)*p.edge
        if(Math.hypot(Math.abs(x*cos-y*sin)+a.play,radius-a.seat)>R-lip-.001){flatInvalid=true;break}
        floor=Math.min(floor,Math.max(0,Math.hypot(x*cos-y*sin,radius-a.seat)-p.d/2-lip))
       }
      }else if(profiled&&!contact){
       // La profondeur provient du minimum mesuré sur toute la boîte du motif.
      }else if(contour&&a.followFrame&&mount&&contact===mount){
       // Shared tangent plane. A radial ray can graze the straight outside wall.
       const top=seatPlane(support,{...o,origin:point(o,0,0,-low)},a,reflected)
       if(!Number.isFinite(top)||radius-a.seat>top-.001)flatInvalid=true
      }else{
       for(const [x,y]of poly){
        const pos=point(o,x,y,item.recess),r=Math.hypot(pos[0],o.flat?pos[1]:pos[2]-o.center)
        const axis=o.flat?pos[2]:pos[1],origin=o.flat?[0,0,axis]:[0,axis,o.center]
        const q={origin,flat:o.flat,normal:plus(pos,origin,-1).map(v=>v/r)}
        const backing=surface(support,q)
        if(r>backing-.001){flatInvalid=true;warningsOnce(!backing?'Contour au-dessus d’un vide · déplace ou réduis le motif.':'Fond hors matière · profondeur supplémentaire nécessaire localement '+(r-backing+.01).toFixed(2)+' mm.');break}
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
    const direction=h.reflected!==!!h.flipX?-1:1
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
   const tubeRoot=p.section==='round'&&!surroundKinds.has(a.kind)
   const around=tubeRoot&&a.tubeMode==='around'
   const displacement=tubeRoot?a.axial*R/(R-p.t/2):0
   const pad=p.open&&mode!=='free'&&a.n>1&&!surroundKinds.has(a.kind)?Math.min(L/2,(margin+limitsFor(a)[0])*(tubeRoot?R/(R-p.t/2):1)):0
   const span=pad?L-2*pad:L*(a.n-1)/Math.max(1,a.n)
   group.maxSpread=around?Math.PI*p.t*(a.n-1)/Math.max(1,a.n):span*(tubeRoot?(R-p.t/2)/R:1)
   const scale=(a.spreadPct??100)/100
   for(let j=0;j<a.n;j++){
    const halfSeries=a.symmetry==='total'&&!around&&!a.macroOn
    const startGap=limitsFor(a)[0]+.25
    const delta=halfSeries?startGap+(a.n>1?j/(a.n-1)*Math.max(0,span/2-startGap)*scale:0):around||a.n<2?0:(j/(a.n-1)-.5)*span*scale
    const s=L/2+delta+a.phase*deg*R+displacement
    if(around)emit(s,0,null,false,'',{...a,tubeAngle:((a.tubeAngle+360*((a.n-1)/2+(j-(a.n-1)/2)*scale)/a.n+540)%360)-180})
    else place(s,tubeRoot?0:a.axial,null)
   }
  }
  if(group.fittedSize)a.size=group.fittedSize
  if(a.h>limit+.001&&items.some(t=>!t.mount))warnings.push(a.name+' · pente insuffisante. Relief conseillé ≤ '+limit.toLocaleString('fr-FR')+' mm.')
  const status=constraints(p,L,items,outline(path(a),a.spin),a.overlap)
  if(p.section==='round'&&a.tubeMode==='around'){
   const pitch=Math.PI*p.t/Math.max(1,a.n)
   status.crowded=!a.overlap&&a.n>1&&limitsFor(a)[1]*2>pitch
  }
  if(a.use==='cut'){status.borderCut=status.outside;status.outside=false;status.crowded=false}
  if(geometry&&a.use==='part'&&items.length){
   const all=items.flatMap(t=>t.letters||[t])
   group.onMother=all.filter(t=>t.surface==='mother').length
   group.onBody=all.length-group.onMother
   group.depth=Math.min(...all.map(t=>t.a.seat))
   group.maxDepth=Math.max(...all.map(t=>t.a.seat))
   group.requestedDepth=a.seat
   if(group.depth>a.seat+.001)warningsOnce('Profondeur effective '+Number(group.depth.toFixed(2)).toLocaleString('fr-FR')+' mm pour garder le fond hors du support.')
   if(minInsert<.19999)cutIssues.add('Insert sous 0,2 mm. Augmente le relief ou la profondeur.')
   if(boreMax<a.bore)cutIssues.add(boreMax<.4?'Pas assez de matière pour ce trou. Désactive-le ou agrandis la forme.':'Trou trop large. Maximum '+boreMax.toLocaleString('fr-FR')+' mm pour conserver un appui.')
   if(floor<.6-1e-6)warningsOnce('Fond sous 0,6 mm. Vérifie les appuis avant impression.')
   if(minInsert<.45)warningsOnce('Insert très fin. Vérifie la première couche et le matériau.')
   if(!a.seat)warningsOnce('Sans logement, vérifie la zone de collage sur la courbe.')
  }
  if(geometry&&items.length){
   const parts=items.flatMap(t=>t.letters||[t])
   let made=0,conflicts=0
   for(const t of parts){
    const b=t.a
    if(b.use==='part'&&b.fix==='screw'){
     const wall=t.low-b.bottomGap-t.back
     if(wall<requiredWall(b)-1e-5){
      group.missingWall=Math.max(group.missingWall||0,requiredWall(b)-wall)
      cutIssues.add('Fraisage impossible · ajoute au moins '+(Math.ceil(group.missingWall*100)/100)+' mm sous le logement.')
     }
    }
    if(!b.deco||['cut','mask'].includes(b.use)||surroundKinds.has(b.kind))continue
    const points=threadPoints({...b,threadMode:'skeleton',threadPlacement:b.decoOffset},{polys:contours(b,t.pivotHalf)})
    t.decorations=[]
    for(const pt of points){
     const x=t.reflected?-pt.x:pt.x,y=pt.y
     const ray={...t.o,origin:point(t.o,x,y,0)}
     const z=surface(t.mesh,ray)
     if(z<=0)continue
     if(b.use==='part'&&b.fix==='screw'&&Math.hypot(x,y)<(pt.size+Number(b.screwSize.slice(1)))/2+.6&&z-b.decoDepth<b.threadDepth+.6){conflicts++;continue}
     const depth=b.expert?b.decoDepth:Math.min(b.decoDepth,b.h,z-t.surfaceZ)
     if(depth<.099){conflicts++;continue}
     t.decorations.push({x,y,z,size:pt.size,depth});made++
    }
   }
   if(conflicts)warningsOnce('Collision de vis ou paroi insuffisante · '+conflicts+' perçage(s) écarté(s).')
   if(a.deco&&!made)warningsOnce('Vis décoratives · espace insuffisant. Agrandis le motif ou réduis le diamètre ou la profondeur.')
   group.decoMade=made
  }
  if(geometry&&a.rimMode!=='none'&&actualBevel<a.bevel-.001&&!['mask','cut'].includes(a.use)&&!items[0]?.flush&&items.length)warningsOnce('Chanfrein ajusté à '+Number(actualBevel.toFixed(2)).toLocaleString('fr-FR')+' mm pour préserver les détails.')
  Object.assign(group,status,{through:throughWall,thin:floor<.6,flatInvalid,adjusted,floor,minInsert,boreMax,actualBevel,limit})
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
export function joinedPreview(main,resolved,mask=true,all=false){
 const out=[]
 for(const g of resolved.groups)if((all||!g.hidden)&&(!['mask','cut'].includes(g.a.use)||mask))for(const item of g.items)out.push(item.mesh)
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
 const along=!a.macroGroup&&!!(a.parent||a.onBase)&&['around','sides'].includes(a.disposition)
 const R=p.d/2+p.t
 const shift=k*a.macroDistance+k*(k-1)/2*(a.macroSpread||0)
 const pos=a.phase+(along?0:shift/(R*deg))
 const phase=bounded('phase',!p.open&&!a.expert?((pos+180)%360+360)%360-180:pos,a.expert)
 const axial=bounded('axial',a.axial+k*a.macroAxial+delta('axial'),a.expert)
 return {...a,phase,axial,distortion:Math.max(-100,Math.min(100,(a.distortion||0)+k*(a.macroDistortion||0))),
  size:bounded('size',a.size+k*a.macroSize+delta('size'),a.expert),
  h:Math.max(a.expert?.05:.2,bounded('h',a.h+k*a.macroRelief+delta('h'),a.expert)),
  spin:bounded('spin',((a.spin+a.macroRotation*k+900)%360)-180,a.expert),
  distance:along?bounded('distance',a.distance+shift,a.expert):a.distance,
  macroOffsetS:!p.open&&!along?shift:(phase-a.phase)*R*deg,macroOffsetY:axial-a.axial}
}
// The editor and the generator use the same rounded, bounded coordinates.
export function dissociate(input,id,makeId,geometry){
 const source=Array.isArray(input)?input.find(x=>x.id===id):input
 if(!source?.macroOn){
  if(!source||!geometry)return Array.isArray(input)?input.slice():[]
  const group=resolve({p:{...geometry,layers:input}},false).groups.find(g=>g.a.id===id)
  const out=[],R=geometry.d/2+geometry.t,L=ringLength(geometry)
  for(const t of group.items){
   const v=t.variant
   const chars=v.kind==='text'?lettering(v,t.pivotHalf):[{x:0}]
   for(const g of chars){
    if(g.char&&!g.char.trim())continue
    const s=t.s+g.x*Math.cos(v.spin*deg)
    const phase=(s-L/2)/(R*deg)
    const axial=t.y+g.x*Math.sin(v.spin*deg)*(t.reflected?-1:1)
    out.push({...v,id:out.length?makeId():id,parent:null,onBase:false,n:1,symmetry:'none',spin:t.spin,
     name:(g.char||v.name)+' '+(out.length+1),text:g.char||v.text,phase:geometry.open?phase:((phase%360+540)%360)-180,axial,tubeMode:'along'})
   }
  }
  return out.length?input.flatMap(a=>a.id===id?out:[a]):input.slice()
 }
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
