import {holePattern} from './scoubidou.mjs'
import {endStuds} from './threads.mjs'
import {normalize,build,plateau} from './geometry.mjs'
import {normalizeLayers,resolve} from './layers.mjs'
import {overhangs} from './relief.mjs'

const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
const round=(v,d=2)=>Math.round(v*10**d)/10**d

export const sculptPresets=[
 {id:'simple-ring',name:'Anneau lisse',action:'add',description:'Base simple sans motif, prête à sculpter.',layer:null},
 {id:'add-wave',name:'Vague ajoutée',action:'add',description:'Ajoute une vague en relief fusionnée sur une base simple.',
  layer:{name:'Vague sculptée',kind:'wave',use:'join',anchor:'surface',n:1,size:18,h:1.6,bevel:.65,color:'#ff5fa6'}},
 {id:'add-nodes',name:'Nœuds ajoutés',action:'add',description:'Ajoute une rangée de nœuds arrondis en relief.',
  layer:{name:'Nœuds sculptés',kind:'disk',use:'join',anchor:'surface',n:10,size:11,h:1.4,bevel:.85,slope:'convex',color:'#82eadd'}},
 {id:'cut-windows',name:'Fenêtres découpées',action:'cut',description:'Découpe des fenêtres losanges traversantes.',
  layer:{name:'Fenêtres sculptées',kind:'diamond',use:'cut',anchor:'through',n:10,size:10,ratio:1.25,color:'#262634'}},
 {id:'cut-grooves',name:'Encoches découpées',action:'cut',description:'Découpe une rangée d’encoches rectangulaires.',
  layer:{name:'Encoches sculptées',kind:'block',use:'cut',anchor:'through',n:12,size:8,ratio:.55,color:'#262634'}},
 {id:'mix-window-wave',name:'Ajout et découpe',action:'mix',description:'Combine une vague ajoutée et des fenêtres découpées.',
  layer:{name:'Vague sculptée',kind:'wave',use:'join',anchor:'surface',n:1,size:17,h:1.5,bevel:.6,color:'#ff5fa6'},
  extra:{name:'Fenêtres sculptées',kind:'diamond',use:'cut',anchor:'through',n:10,size:9,ratio:1.3,color:'#262634'}}
]

function nextId(layers,base){
 let i=1
 while(layers.some(a=>a.id===base+'-'+i))i++
 return base+'-'+i
}

export function sculptBase(raw,presetId='simple-ring'){
 const p=normalize({...raw,shape:6,section:raw?.section==='round'?'round':'flat',layers:raw?.layers||[]})
 const preset=sculptPresets.find(s=>s.id===presetId)
 if(!preset||presetId==='simple-ring')return p
 const layers=[...p.layers]
 if(preset.layer)layers.push({...preset.layer,id:nextId(layers,presetId)})
 if(preset.extra)layers.push({...preset.extra,id:nextId(layers,presetId+'-cut')})
 return {...p,layers:normalizeLayers(layers)}
}

export function applySculptPreset(raw,presetId){
 return sculptBase(raw,presetId)
}

export function removeSculptLayer(raw,id){
 const p=normalize(raw)
 return {...p,layers:normalizeLayers(p.layers.filter(a=>a.id!==id))}
}

function protectedAnchors(p,mesh){
 const out=[],protectedIds=new Set((p.layers||[]).filter(a=>a.fix==='screw'||a.fix==='clip'||a.protect===true).map(a=>a.id))
 if(!protectedIds.size)return out
 try{
  const layout=resolve(mesh.p?mesh:build(p))
  for(const g of layout.groups){
   if(!protectedIds.has(g.a.id))continue
   for(const t of g.items){
    const m=t.mesh||t.tool
    if(!m)continue
    const c=m.min?m.min.map((v,i)=>v+(m.max[i]-v)/2):t.o.origin
    out.push({id:g.a.id,name:g.a.name,center:c,fix:g.a.fix||'protégée'})
   }
  }
 }catch{}
 if(!out.length)for(const a of p.layers||[])if(protectedIds.has(a.id))out.push({id:a.id,name:a.name,center:[0,0,0],fix:a.fix||'protégée'})
 return out
}

function connectedComponents(mesh){
 const n=mesh.verts.length,parent=Int32Array.from({length:n},(_,i)=>i)
 const find=a=>{while(parent[a]!==a){parent[a]=parent[parent[a]];a=parent[a]}return a}
 const join=(a,b)=>{a=find(a);b=find(b);if(a!==b)parent[b]=a}
 for(const [a,b,c] of mesh.faces){join(a,b);join(b,c)}
 const comps=new Map()
 for(let i=0;i<n;i++){
  if(!Number.isFinite(mesh.verts[i]?.[2]))continue
  const r=find(i)
  if(!comps.has(r))comps.set(r,{verts:new Set(),faces:[],minZ:Infinity,maxZ:-Infinity,min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]})
  const c=comps.get(r);c.verts.add(i)
 }
 for(const [i,f] of mesh.faces.entries()){
  const r=find(f[0]),c=comps.get(r);if(!c)continue
  c.faces.push(i)
  for(const k of f){
   const v=mesh.verts[k]
   c.minZ=Math.min(c.minZ,v[2]);c.maxZ=Math.max(c.maxZ,v[2])
   for(let j=0;j<3;j++){c.min[j]=Math.min(c.min[j],v[j]);c.max[j]=Math.max(c.max[j],v[j])}
  }
 }
 return [...comps.values()]
}

function downwardFaces(mesh){
 const zones=[],threshold=-.78
 const cols=new Map(),cell=4
 const key=(x,y)=>Math.floor(x/cell)+'|'+Math.floor(y/cell)
 for(const [i,f] of mesh.faces.entries()){
  const [a,b,c]=f.map(k=>mesh.verts[k])
  const cx=(a[0]+b[0]+c[0])/3,cy=(a[1]+b[1]+c[1])/3,cz=(a[2]+b[2]+c[2])/3
  if(cz<.15)continue
  const n=mesh.normals[i]
  const k=key(cx,cy),r=cols.get(k)||{min:Infinity,max:-Infinity}
  r.min=Math.min(r.min,cz);r.max=Math.max(r.max,cz);cols.set(k,r)
 }
 for(const [i,f] of mesh.faces.entries()){
  const pts=f.map(k=>mesh.verts[k]),n=mesh.normals[i]
  const cz=(pts[0][2]+pts[1][2]+pts[2][2])/3
  if(cz<.35||n[2]>=threshold)continue
  const cx=(pts[0][0]+pts[1][0]+pts[2][0])/3,cy=(pts[0][1]+pts[1][1]+pts[2][1])/3
  const gx=Math.floor(cx/cell),gy=Math.floor(cy/cell)
  let supported=false
  for(let dx=-1;dx<=1&&!supported;dx++)for(let dy=-1;dy<=1;dy++){
   const r=cols.get((gx+dx)+'|'+(gy+dy))
   if(r&&r.min<cz-.6){supported=true;break}
  }
  if(supported)continue
  const A=pts[0],B=pts[1],C=pts[2]
   const ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C[0]-A[0],vy=C[1]-A[1],vz=C[2]-A[2]
  const area=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)/2
  if(area>1e-7)zones.push({kind:'bridge',area,center:[cx,cy,cz],normal:n})
 }
 return zones
}

export function analyzeMesh(mesh,p,options={}){
 const zones=[],protectedList=protectedAnchors(p,mesh)
 for(const h of holePattern(p).holes)protectedList.push({name:'Perçage',center:h.entry},{name:'Fond du perçage',center:h.end})
 for(const stud of endStuds(p))protectedList.push({name:'Filetage',center:stud.min.map((x,j)=>(x+stud.max[j])/2)})
 const threshold=p.angle??45
 const over=overhangs(mesh,threshold)
 const addZone=(kind,area,center,extra={})=>{
  if(area<.08)return
  const nearby=protectedList.find(a=>Math.hypot(a.center[0]-center[0],a.center[1]-center[1],a.center[2]-center[2])<18)
  const gx=Math.floor(center[0]/12),gy=Math.floor(center[1]/12)
  const id=gx+':'+gy+':'+kind
  let z=zones.find(q=>q.id===id)
  if(!z){z={id,kind,area:0,count:0,center:[center[0],center[1],center[2]],protected:!!nearby,protectedBy:nearby?.name||'',before:0,after:0};zones.push(z)}
  z.area+=area;z.count++;z.before+=area
  z.center=[(z.center[0]*(z.count-1)+center[0])/z.count,(z.center[1]*(z.count-1)+center[1])/z.count,(z.center[2]*(z.count-1)+center[2])/z.count]
  if(nearby&&!z.protected){z.protected=true;z.protectedBy=nearby.name}
  if(Object.keys(extra).length)Object.assign(z,extra)
 }
 // Track newly appearing perimeter components through horizontal sections.
 const step=Math.max(.25,mesh.size[2]/650),layers=[]
 for(const face of mesh.faces){
  const pts=face.map(i=>mesh.verts[i]).sort((a,b)=>a[2]-b[2])
  const [a,b,c]=pts
  for(let k=Math.max(0,Math.ceil(a[2]/step-.5));(k+.5)*step<c[2];k++){
   const h=(k+.5)*step
   const at=(u,v)=>{const f=(h-u[2])/(v[2]-u[2]);return [u[0]+(v[0]-u[0])*f,u[1]+(v[1]-u[1])*f]}
   ;(layers[k]??=[]).push([at(a,c),h<b[2]?at(a,b):at(b,c)])
  }
 }
 let prev=new Set()
 const cell=Math.max(.45,step*1.6),key=(x,y)=>x*100000+y
 for(let k=0;k<layers.length;k++){
  const cur=new Set()
  for(const [[x,y],[u,v]] of layers[k]||[]){
   const n=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)/cell*1.5))
   for(let j=0;j<=n;j++)cur.add(key(Math.round((x+(u-x)*j/n)/cell),Math.round((y+(v-y)*j/n)/cell)))
  }
  if(k){
   const seen=new Set()
   for(const start of cur)if(!seen.has(start)){
    const stack=[start];seen.add(start)
    let supported=false,count=0
    while(stack.length){
     const t=stack.pop();count++
     for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
      const v=t+key(dx,dy)
      if(prev.has(v))supported=true
      if(cur.has(v)&&!seen.has(v)){seen.add(v);stack.push(v)}
     }
    }
    const x=Math.round(start/100000)
    if(!supported&&count>2)addZone('island',count*cell*step,[x*cell,(start-x*100000)*cell,(k+.5)*step])
   }
  }
  prev=cur
 }
 const comps=connectedComponents(mesh)
 for(const c of comps){
  if(c.minZ>.35){
   const center=c.min.map((v,i)=>(v+c.max[i])/2),size=c.max.map((v,i)=>v-c.min[i])
   addZone('island',Math.max(.5,size[0]*size[1]),center,{componentSize:size,island:true})
  }
 }
 for(const b of downwardFaces(mesh))addZone('bridge',b.area,b.center)
 for(const [i,f] of mesh.faces.entries())if(mesh.normals[i][2]<-Math.cos(threshold*Math.PI/180)-1e-5){
  const pts=f.map(k=>mesh.verts[k]),cz=(pts[0][2]+pts[1][2]+pts[2][2])/3
  if(cz<.15)continue
  const [a,b,c]=pts,ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2]
  const area=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)/2
  addZone('overhang',area,[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3,cz])
 }
 for(const z of zones){
  z.kind=z.kind==='bridge'?'bridge':z.kind==='island'?'island':'overhang'
  z.action=z.protected?'none':z.kind==='island'?'remove':'add'
  z.suggestion=z.protected?'Fixation protégée · aucune modification proposée':z.kind==='island'?'Retirer ou raccorder l’îlot avant impression':z.kind==='bridge'?'Ajouter un appui sous le pont ou augmenter la pente':'Ajouter un appui ou réduire le surplomb'
 }
 zones.sort((a,b)=>b.area-a.area)
 return {zones,overhang:over,protected:protectedList,counts:{islands:zones.filter(z=>z.kind==='island').length,bridges:zones.filter(z=>z.kind==='bridge').length,overhangs:zones.filter(z=>z.kind==='overhang').length}}
}

function correct(p,zones,mode){
 const layers=[...p.layers]
 const R=p.d/2+p.t, O=plateau(p),flat=p.pose==='flat',span=2*Math.PI-2*Math.asin(p.open/p.d)
 for(const z of zones.filter(q=>!q.protected).slice(0,8)){
  if(layers.length>=48)break
  let [x,y,h]=z.center
  const axial=flat?h-p.w/2:y
  if(!flat)y=O-h
  if(p.pose==='stand'&&(!p.open||p.standStyle==='cradle')){x=-x;y=-y}
  const angle=Math.atan2(y,x)
  const phase=((angle+Math.PI/2)*180/Math.PI+540)%360-180
  if(Math.abs(phase)>span*90/Math.PI||Math.abs(axial)>p.w/2+.5)continue
  const size=clamp(Math.sqrt(z.area)*1.6,1.4,Math.min(p.w*.5,9))
  const remove=mode==='remove'||mode==='mixed'&&z.kind==='overhang'
  const extra=Math.max(0,Math.hypot(x,y)-R)
  const depth=clamp(size*.23,.35,Math.min(1.8,p.t*.35))
  const y0=clamp(axial-(flat&&!remove?size*.35:0),-(p.w-size)/2,(p.w-size)/2)
  layers.push({id:nextId(layers,'prep'),name:(remove?'Retrait ':'Renfort ')+z.id,
   kind:'disk',use:remove?'cut':'join',anchor:'body',n:1,phase,axial:y0,size,
   h:remove?depth*2:Math.max(.5,extra+.3),radial:remove?extra+depth:-.12,
   bevel:remove?0:Math.min(size*.35,.7),slope:'convex',color:p.body})
 }
 return {...p,layers:normalizeLayers(layers)}
}
export function applyPreparation(raw,mode='mixed',selected){
 const p=normalize(raw),zones=selected||analyzeMesh(build(p),p).zones
 return {model:correct(p,zones,mode),mode}
}
export async function preparePrint(raw,options={}){
 const p={...normalize(raw),layers:normalizeLayers(raw.layers||[])}
 const {fabricate}=await import('./manufacture.mjs')
 const make=async q=>(await fabricate(q,'review')).body
 let mesh,note=''
 try{mesh=await make(p)}catch(e){mesh=build(p);note='Analyse indicative de la base seule · '+e.message}
 const analysis=analyzeMesh(mesh,p,options),zones=analysis.zones,candidates=[]
 const selected=zones.filter(z=>!z.protected&&(!options.ids||options.ids.includes(z.id))).slice(0,8)
 if(!note&&selected.length)for(const mode of ['add','remove','mixed']){
  try{
   const model=correct(p,selected,mode)
   if(model.layers.length===p.layers.length)continue
   const next=await make(model),report=analyzeMesh(next,model)
   const before=analysis.overhang.area,after=report.overhang.area
   candidates.push({model,mode,before,after,delta:next.volume-mesh.volume,valid:true,counts:report.counts})
  }catch(e){candidates.push({mode,valid:false,error:e.message})}
 }
 return {model:p,mesh,analysis,zones,candidates,note,
  summary:{zones:zones.length,islands:analysis.counts.islands,bridges:analysis.counts.bridges,overhangs:analysis.counts.overhangs,area:round(analysis.overhang.area,2),protected:zones.filter(z=>z.protected).length}}
}
