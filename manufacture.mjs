import {localSupports} from './local-support.mjs'
import {frustum,threaded,pitches,endStuds,femaleTools} from './threads.mjs'
import {reliefPass,overhangs} from './relief.mjs'

import {normalize as buildSettings,build,inspect,stl} from './geometry.mjs'
import {combine,finish} from './mesh.mjs'
import {resolve,inverse,point,stamp,located,blank,reflectFlat} from './layers.mjs'
import {cradle} from './accessories.mjs'
import {kernel,curvedFront} from './profiles.mjs'
import {holeCutters} from './scoubidou.mjs'
import {requiredWall,screwBossLocal,baseCutterLocal,threadCutterLocal,threadPoints} from './hardware.mjs'
const slug=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9_-]+/g,'-').replace(/^-|-$/g,'')||'Motif'
const label=g=>String(g.role-6).padStart(2,'0')+'_'+slug(g.a.name)
const txt=v=>new TextEncoder().encode(v)
// Booleans run only when the user asks for an exact solid or export.
// Groups are processed in dependency order, independent of the UI selection.
export async function fabricate(p,target='zip',options=null){
 const report={preserved:0,sliceInfo:"",pockets:[],skipped:0,shortened:0,parts:[],width:p.w,angle:p.angle??45}
 const print=buildSettings(p)
 const mode=options?.mode??print.reliefMode
 options={...options,print,mode,apply:mode!=='none'&&(options?.apply??true),angle:options?.angle??Math.min(75,Math.max(10,print.angle)),profile:options?.profile||'straight',extent:options?.extent>0?options.extent:print.pocketDepth}
 const preview=target==='preview',surfaces=[]
 const withColors=target==='3mf'||target==='assembly'
 const force=options?.force===true
 const relaxed=preview||force
 const main=build(p,withColors||preview)
 main.force=force
 const layout=resolve(main)
 if(layout.error||(!relaxed&&layout.issue))throw Error(layout.error||layout.issue)
 const {Mesh,Manifold}=kernel,pool=[]
 const keep=s=>{pool.push(s);return s}
 function solid(m){
  const vs=new Float32Array(m.verts.length*3)
  m.verts.forEach(([x,y,z],i)=>{vs[3*i]=x;vs[3*i+1]=y;vs[3*i+2]=z})
  return keep(new Manifold(new Mesh({numProp:3,vertProperties:vs,triVerts:Uint32Array.from(m.faces.flat())})))
 }
 const union=all=>all.length===1?all[0]:keep(Manifold.union(all))
 function convert(shape,role=0,name='Bijou'){
  if(shape.status()!=='NoError'||shape.isEmpty())throw Error('Volume vide ou invalide · '+name)
  const raw=shape.getMesh(),verts=[],faces=[]
  for(let i=0;i<raw.vertProperties.length;i+=3)verts.push(Array.from(raw.vertProperties.subarray(i,i+3)))
  for(let i=0;i<raw.triVerts.length;i+=3)faces.push(Array.from(raw.triVerts.subarray(i,i+3)))
  const out=finish(verts,faces,{role,label:name})
  if(!relaxed&&!inspect(out))throw Error('Vérifie les intersections de « '+name+' ».')
  return out
 }
 function connected(s,title){
  const shells=s.decompose()
  const n=shells.filter(x=>x.volume()>1e-5).length
  for(const a of shells)a.delete()
  if(n>1&&!relaxed)throw Error(title+' comporte '+n+' solides détachés. Rapproche les reliefs, ajuste le décalage radial ou choisis Pièce séparée.')
 }
 const local=(m,o)=>finish(m.verts.map(pt=>inverse(o,pt)),m.faces)
 try{
  const owners=new Map(),universalCuts=[]
  const plan=['Rave Mass — fabrication en millimètres','00_Corps.stl contient le support du bijou, les reliefs intégrés et les logements.']
  const entries=[],assembly=[],modifiers=[]
  const warning=[...layout.warnings]
  function owner(key,mesh){
   const rec={key,mesh,add:[],cuts:[],spec:[],masks:new Map()}
   owners.set(key,rec);return rec
  }
  owner(null,main)
  for(const tool of femaleTools(main.p))owners.get(null).cuts.push(tool)
  if(p.scoubidou?.enabled&&p.shape===6&&p.section==='round')for(const cut of holeCutters(p))owners.get(null).cuts.push(cut)
  for(const g of layout.groups){
   const {items,a}=g
   if(!items.length)continue
   if(a.use==='cut'){
    for(const t of items){
     if(a.bodyOnly)owners.get(null).cuts.push(t.tool||t.mesh);else universalCuts.push({g,t,mesh:t.tool||t.mesh})
    }
    continue
   }
   if(a.use==='mask'){
    if(target==='assembly'){
     const volume=union(items.map(t=>solid(t.mesh)))
     modifiers.push(convert(volume,g.role,'MODIFICATEUR_'+label(g)+'_X'+items.length))
    }
    if(target==='zip'){
     if(items[0].mount){
      // A modifier attached to a detachable part belongs to its flat master.
      // Keep that same reference frame when the part is rotated for printing.
      for(const t of items){
       const rec=owners.get(t.mount)
       if(!rec.masks.has(g))rec.masks.set(g,[])
       rec.masks.get(g).push(t.mesh)
       rec.spec.push([g,t.mesh])
      }
      continue
     }
     const group=union(items.map(t=>solid(t.mesh)))
     const m=convert(group,g.role,label(g))
     const file='Modificateur_Corps_'+g.role+'_'+label(g)+'_X'+items.length+'.stl'
     entries.push([file,stl(m)])
     plan.push(file+' — charger comme modificateur du bijou en conservant les coordonnées. Ne pas imprimer isolément.')
    }
    continue
   }
   for(const t of items.flatMap(m=>m.letters||[m])){
    const a=t.a
    const parent=owners.get(t.mount)
    if(t.window){
     parent.cuts.push(t.window);parent.spec.push([g,t.window])
     if(t.mount){const root=owners.get(null);root.cuts.push(t.window);root.spec.push([g,t.window])}
    }
    const ornaments=(t.decorations||[]).map(({x,y,z,size,depth})=>{
     const tool=threaded(size,pitches['M'+size],depth+1,.085)
     const placeTool=m=>located({...m,verts:m.verts.map(([u,v,w])=>[x+u,y+v,z-depth+w,1])},t.o,g.role)
     if(preview&&a.decoHeads){
      const head=frustum(size*.84,size*.75,0,.7)
      const cap=located({...head,verts:head.verts.map(([u,v,w])=>[x+u,y+v,z+w,1])},t.o,6)
      surfaces.push(cap)
     }
     return placeTool(tool)
    })
    if(a.expert)for(const mesh of ornaments)universalCuts.push({g,t:{},mesh})
    if(a.use==='part'){
     let partMesh=t.mesh,threadCuts=a.expert?[]:[...ornaments]
     let bossAdded=false
     if(a.fix==='screw'){
      const wall=Math.max(0,(t.low-(a.bottomGap||0))-t.back)
      if(wall<requiredWall(a)-1e-5&&!relaxed)throw Error(a.name+' · fraisage impossible, paroi minimale '+requiredWall(a)+' mm.')
      const boss=screwBossLocal(a,wall)
      if(boss){const placedBoss=located(boss,t.o,g.role);partMesh=convert(union([solid(partMesh),solid(placedBoss)]),g.role,'Insert');bossAdded=true}
      if(a.thread){
       const boreRadius=(Number(a.screwSize.slice(1))+.15)/2
       const sag=a.front==='curved'?t.high-Math.sqrt(Math.max(0,t.high*t.high-boreRadius*boreRadius)):0
       const length=a.expert?a.threadDepth:Math.floor((t.high-t.low-sag-.61)*100)/100
       if(length<.5)throw Error(a.name+' · épaisseur insuffisante pour un filetage borgne. Augmente le relief ou la profondeur.')
       const center=threadCutterLocal({...a,threadDepth:length},wall)
       if(center)threadCuts.push(located(center,t.o,g.role))
      }
     }
     const rec=owner(t,partMesh)
     if(bossAdded||ornaments.length)t.changed=true
     for(const cut of threadCuts){rec.cuts.push(cut);rec.spec.push([g,cut])}
     if(a.fix==='screw'){
      const wall=Math.max(0,(t.low-(a.bottomGap||0))-t.back)
      const cutter=baseCutterLocal(a,wall)
      if(cutter){const placed=located(cutter,t.o,g.role);parent.cuts.push(placed);parent.spec.push([g,placed])}
     }
     if(a.seat>0&&!t.openFit){
      let pocket=stamp(t.a,Math.max(a.seat+a.h+1,60),a.play,true)

      if(t.curvedBack){
       const base=t.low+t.recess,H=Math.max(a.seat+a.h+1,60)
       pocket=curvedFront(pocket,a.spin,base+H,base,p.shape===6&&p.section!=='round'?p.crown:0,p.w,t.y,t.reflected,true)
      }
      const cut=located(t.reflected?reflectFlat(pocket):pocket,{...t.o,origin:point(t.o,0,0,t.recess)},g.role)
      if(t.hole){
       // Into the pocket from the wrist side only. Never drill the insert.
       const len=Math.max(0,t.low+t.recess-t.back)+2
       const o={...t.o,origin:point(t.o,t.hole.x,t.hole.y,t.recess-len+.3)}
       const bore=located(stamp({...blank,kind:'disk',size:a.bore,bevel:0},len,0,true),o,g.role)
       parent.cuts.push(bore)
       parent.spec.push([g,bore])
      }
      cut.pocket=t;parent.cuts.push(cut)
      parent.spec.push([g,cut])
     }
    }else{
     // En Studio, soustraire avant l’union pour préserver le support.
     const raised=!a.expert&&ornaments.length?convert(keep(solid(t.mesh).subtract(union(ornaments.map(solid)))),g.role,a.name):t.mesh
     parent.add.push([g,raised,t.flush])
     if(!a.expert)for(const tool of ornaments)parent.spec.push([g,tool])
     parent.spec.push([g,t.mesh])
    }
   }
  }
  const copies=new Map()
  // One common boolean tool for the bracelet and all separate pieces.
  const common=universalCuts.length?union(universalCuts.map(({t,mesh})=>cutTool(t,mesh,{solid,union,keep,Manifold,preview,surfaces,convert,warning}))):null
  const shared=common?{solid:common,bounds:common.boundingBox()}:null
  let flatSupport=null,body=null,bodyShape=null
  for(const record of owners.values()){
   const {key,mesh,add,cuts,spec,masks}=record
   const title=key?key.a.name:'Le bijou'
   let variant
   // A distant cut should not split identical masters into separate files.
   const overlaps=other=>mesh.min.every((v,i)=>v<=other.max[i]&&mesh.max[i]>=other.min[i])
   const affected=common&&(!key||add.length||universalCuts.some(t=>overlaps(t.mesh)))
   if(key&&target==='zip'&&!affected){
    // Identical bare parts share one master. A different child pattern or
    // pocket set creates a different master, even when the parent ID matches.
    const signature=[p.crown?key.y:0,key.a.id,key.a.fold,key.a.distortion,key.a.slant,key.a.flare,key.a.rimMode==='top'?key.o.u[2].toFixed(5)+','+key.o.v[2].toFixed(5):'',key.a.size,key.a.spin,key.a.glyph?.char,key.reflected?'mirror':'direct',key.local.max[2].toFixed(4)].join(':')+'|'+spec.map(([g,m])=>g.a.id+':'+m.verts.map(v=>inverse(key.o,v).map(x=>Math.round(x*1000)).join(',')).join('/')).join('|')
    if(copies.has(signature)){copies.get(signature).qty++;continue}
    variant={qty:1,item:key}
    copies.set(signature,variant)
   }
   if(key&&(target==='stl'||target==='review'))continue
   const studs=key?[]:endStuds(main.p)
   const original=union([solid(mesh),...studs.flatMap(m=>m.shells||[m]).map(solid)])
   const cutters=cuts.map(cut=>{
    const meshSolid=cut.pocket?.island?keep(solid(cut).subtract(solid(cut.pocket.island))):solid(cut)
    const tagged=options&&cut.pocket?keep(meshSolid.asOriginal()):meshSolid
    return {cut,t:cut.pocket,solid:tagged,bounds:tagged.boundingBox()}
   })
   if(affected)cutters.push(shared)
   let holes=cutters.length?union(cutters.map(c=>c.solid)):null
   const trim=s=>holes?keep(s.subtract(holes)):s
   const added=new Map()
   for(const [g,m,flush]of add){
    if(!added.has(g))added.set(g,{arr:[],flush})
    added.get(g).arr.push(solid(m))
   }
   // Material assignments are resolved only at manufacturing time. The
   // lowest visible independent layer takes priority in the shared region.
   const regions=new Map(),baseExtras=[]
   const byId=new Map(layout.groups.map(g=>[g.a.id,g]))
   // Fused additions share the nearest physical parent's material and file.
   // Independent additions own their volume even inside the wall.
   function region(g){
    let h=g
    while(h&&h.a.use!=='piece'&&h.a.use!=='part'){
     if(h.a.disposition==='between'||h.a.anchor==='body')return baseExtras
     h=byId.get(h.a.parent)
    }
    if(!h||h.a.use==='part')return baseExtras
    if(!regions.has(h))regions.set(h,[])
    return regions.get(h)
   }
   let shape=original
   for(const [g,{arr,flush}]of added){
    const stamp=union(arr)
    const extra=flush?keep(stamp.intersect(original)):stamp
    if(!relaxed&&extra.isEmpty())throw Error('La couche « '+g.a.name+' » est hors matière.')
    if(withColors)region(g).push(extra)
    if(!flush)shape=keep(shape.add(extra))
   }
   if(options&&cutters.some(c=>c.t))holes=reliefPass({shape,holes,cutters,key,keep,options,report})
   if(!key&&report.sliceInfo)warning.push(report.sliceInfo)
   const final=trim(shape)
   let convertedFinal=null
   if(key&&final.isEmpty()&&affected)continue
   if(key&&target==='zip'&&affected){
    convertedFinal=convert(final)
    const localFinal=local(convertedFinal,key.o)
    const signature='cut:'+key.role+':'+(key.a.glyph?.char||'')+':'+spec.map(([g,m])=>g.role+':'+m.verts.map(v=>inverse(key.o,v).map(x=>Math.round(x*1000))).join('/')).join('|')+':'+localFinal.faces.join('/')+':'+localFinal.verts.map(v=>v.map(x=>Math.round(x*1000)).join(',')).join(';')
    if(copies.has(signature)){copies.get(signature).qty++;continue}
    variant={qty:1,item:key};copies.set(signature,variant)
   }
   if(!key?.a.glyph){
    if(affected){
     const shells=final.decompose()
     try{report.detached=report.detached||shells.filter(x=>x.volume()>1e-5).length>1}finally{for(const shell of shells)shell.delete()}
     if(report.detached)warning.push('Coupe de bordure · plusieurs solides. Vérifie les appuis.')
    }else connected(final,title)
   }
   if(preview){
    const show=(solid,role)=>{
     if(role>=7&&!p.layers[role-7].enabled)return
     const visible=trim(solid)
     if(!visible.isEmpty()&&visible.volume()>1e-6)surfaces.push(convert(visible,role))
    }
    if(key)show(original,key.role)
    else if(!main.parts.length||studs.length)show(original,0)
    else for(const m of main.parts)show(solid(m),m.role||0)
    for(const [g,{arr,flush}] of added){
     const layer=union(arr)
     show(flush?keep(layer.intersect(original)):layer,g.role)
    }
   }
   if(!key){bodyShape=final;body=convert(final)}
   if(withColors){
    const result=[]
    let priority=null
    const omit=s=>priority?keep(s.subtract(priority)):s
    for(const [g,solids]of [...regions].reverse()){
     const extra=union(solids)
     const piece=trim(omit(extra))
     if(!piece.isEmpty()&&piece.volume()>.00001)
      result.unshift(convert(piece,g.role,label(g)))
     priority=priority?keep(priority.add(extra)):extra
    }
    const originals=key||studs.length?[mesh]:(main.parts.length?main.parts:[main])
    for(const [j,m]of originals.entries()){
     let part=key||studs.length?original:solid(m)
     if(j===0&&baseExtras.length){
      const ext=union(baseExtras)
      part=keep(part.add(key?ext:keep(ext.subtract(original))))
     }
     const piece=trim(omit(part))
     if(!piece.isEmpty()&&piece.volume()>.00001)assembly.push(convert(piece,key?key.role:(m.role??0),
      key?'Insert_'+String(key.role-6).padStart(2,'0')+'_'+slug(key.a.name):j===0?'Corps':'Base_'+j))
    }
    assembly.push(...result)
   }
   if(variant){
    let m=spec.length||affected||key.changed?local(convertedFinal||convert(final),key.o):key.local
    const down=m.min[2]
    if(Math.abs(down)>.000001)m=finish(m.verts.map(([x,y,z,q])=>[x,y,z-down,q]),m.faces)
    variant.m=m
    if(options.film&&key.a.bodyType==='contour'){
     const part=solid(m),foot=keep(part.project())
     const outer=keep(new kernel.CrossSection(foot.toPolygons().filter(poly=>poly.reduce((v,[x,y],i)=>{const [u,w]=poly[(i+1)%poly.length];return v+x*w-y*u},0)>0),'EvenOdd'))
     const layer=Math.min(.3,Math.max(.1,print.layerHeight||.2))
     const sheet=keep(outer.extrude(layer))
     const line=print.lineWidth||.45
     const strips=[]
     for(let x=m.min[0]+line/2;x<m.max[0];x+=Math.max(2,line*6)){
      const rect=keep(new kernel.CrossSection([[[x,m.min[1]-1],[x+line,m.min[1]-1],[x+line,m.max[1]+1],[x,m.max[1]+1]]]))
      strips.push(keep(foot.intersect(rect)))
     }
     const z=layer*2
     const base=key.low
     const ribs=keep(keep(keep(kernel.CrossSection.union(strips)).extrude(1)).warp(v=>{
      if(v[2]<.5)return
      const crown=p.section!=='round'&&p.shape===6?p.crown||0:0
      const angle=key.spin*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle)
      const x=v[0]*c-v[1]*s,y=v[0]*s+v[1]*c
      const sag=!key.curvedBack?0:Math.sqrt(Math.max(0,base*base-x*x))-base+crown*(1-Math.min(1,(2*(key.y+y)/p.w)**2))-Math.max(0,crown)
      v[2]=z+Math.max(0,sag-down)+.08
     }))
     const raised=keep(part.translate([0,0,z]))
     const full=union([raised,sheet,ribs])
     connected(full,'Fond détachable')
     variant.m=convert(full,key.role,'Contour avec fond')
     plan.push(key.a.name+' · retirer le fond de '+layer+' mm et les attaches après impression.')
    }
    variant.masks=[]
    for(const [g,arr]of masks){
     const layer=local(convert(union(arr.map(solid)),g.role,g.a.name),key.o)
     for(const v of layer.verts)v[2]+=(options.film&&key.a.bodyType==='contour'?2*Math.min(.3,Math.max(.1,print.layerHeight||.2)):0)-down
     variant.masks.push({g,layer,count:arr.length})
    }
   }
  }
  if(p.pose==='stand'||p.flatStand){
   const {base,pins}=cradle({...body,p,rad:main.rad})
   if(!p.flatStand&&!relaxed&&!pins.length)throw Error('Aucun appui sur le berceau. Change la pose.')
   let stand=base.shells?union(base.shells.map(solid)):solid(base)
   if(base.bores?.length)stand=keep(stand.subtract(union(base.bores.map(solid))))
   if(preview)surfaces.push(convert(stand,3))
   connected(stand,'Le support')
   if(p.flatStand){
    const lift=m=>finish(m.verts.map(([x,y,z])=>[x,y,z+2.1,1]),m.faces,{role:m.role,label:m.label})
    if(withColors){
     assembly.push(convert(keep(stand.subtract(bodyShape)),3,'Berceau'))
     for(const list of [assembly,modifiers])for(let i=0;i<list.length;i++)list[i]=lift(list[i])
    }
    const joined=union([bodyShape,stand])
    connected(joined,'Berceau à plat')
    body=convert(joined)
    if(!preview)body=lift(body)
    plan.push('Berceau intégré sous le bijou · détacher la nervure après impression.')
   }else{
   const bridges=union(pins.map(solid))
   if(withColors){
    assembly.push(convert(stand,3,'Presentoir'),convert(keep(keep(bridges.subtract(bodyShape)).subtract(stand)),4,'Picots'))
   }
   const full=union([bodyShape,stand,bridges])
   connected(full,'Le présentoir')
   body=convert(full)
   }
  }
  let postsMesh=null
  if(!preview&&options.smallSupports){
   postsMesh=localSupports(body,print)
   report.posts=postsMesh?.count||0
   if(postsMesh){
    const clipped=keep(solid(postsMesh).subtract(solid(body)))
    postsMesh=convert(clipped,4,'Supports_internes')
    if(target==='stl')body=convert(union([solid(body),solid(postsMesh)]),0,'Corps avec appuis')
    if(withColors)assembly.push(postsMesh)
    if(target==='zip'){
     entries.push(['Supports_internes.stl',stl(postsMesh)])
     plan.push('Grouper Supports_internes.stl et 00_Corps.stl sans déplacer. Vérifier les attaches et leur accès.')
    }
   }else warning.push('Aucun appui interne accessible détecté. Vérifie les ponts dans le trancheur.')
  }
  if(target==='zip'){
   entries.unshift(['00_Corps.stl',stl(body)])
   let k=0
   for(const {item,qty,m,masks}of copies.values()){
    const pad=n=>String(n).padStart(3,'0')
    const macroIds=[...new Set(p.layers.filter(a=>a.macroOn).map(a=>a.macroGroup||a.id))]
    const macro=macroIds.indexOf(item.a.macroGroup||item.a.id)
    const name=pad(++k)+'_X'+qty+'_M'+pad(item.role-6)+(macro<0?'':'_MAC'+pad(macro+1))+'_R'+pad(item.index+1)+'_'+slug(item.a.name)+(item.a.glyph?'_'+slug(item.a.glyph.char):'')+'.stl'
    entries.push([name,stl(m)])
    plan.push(name+' — un exemplaire à plat. Imprimer '+qty+' fois.')
    for(const {g,layer,count}of masks){
     const file='Modificateur_Piece_'+String(k).padStart(2,'0')+'_'+g.role+'_'+label(g)+'_X'+count+'.stl'
     entries.push([file,stl(layer)])
     plan.push(file+' — appliquer comme modificateur de '+name+' avant de dupliquer cette pièce. Conserver les coordonnées.')
    }
   }
   entries.push(['Fabrication.md',txt(plan.concat(warning).join('\r\n'))])
  }
  // The ZIP and 3MF share these grouped volumes, already in assembly space.
  const groups=new Map()
  for(const m of assembly){
   const key=m.role>=7?'layer'+m.role:'base'+m.label
   if(!groups.has(key))groups.set(key,[])
   groups.get(key).push(m)
  }
  const parts=[...groups.values()].map(ms=>ms.length===1?ms[0]:convert(union(ms.map(solid)),ms[0].role,ms[0].label))
  if(options){
   report.parts.push({name:'Corps',...overhangs(body,report.angle)})
   for(const {item,m,qty} of copies.values())if(m)report.parts.push({name:item.a.name+(item.a.glyph?' '+item.a.glyph.char:''),qty,...overhangs(m,report.angle)})
  }
  return {local:postsMesh,forced:force,report,body,flatSupport,surfaces,assembly:parts,modifiers,entries,warning,masters:[...copies.values()].map(({item,m,qty})=>({frame:item.o,m,qty,role:item.role,name:item.a.name+(item.a.glyph?' '+item.a.glyph.char:'')}))}
 }finally{for(const a of pool.reverse())a.delete()}
}

// Orient the bridges in the build plane. Keep the webs inside the original
// material by subtracting them from the machining tool, never adding them.
function cutTool(t,mesh,{solid,union,keep,Manifold,preview,surfaces,convert,warning}){
 const a=t.a,o=t.o
 let tool=solid(mesh)
 if(!a||!o||!t.local||a.kind==='band'||a.kind==='groove')return tool
 const hull=pts=>keep(Manifold.hull(pts))
 const mouth=t.high-t.low-.09
 const D=o.normal
 const move=(v,d,l)=>v.slice(0,3).map((x,i)=>x+d[i]*l)
 if(a.rimMode!=='none'&&a.bevel>0&&mouth>.05){
  const wedges=[],m=t.mesh,H=t.high-t.low,w=Math.min(a.bevel,mouth*.9,a.size*.22)
  // Use one outward direction per vertex on curved cut edges.
  const adjacent=new Map(),edges=[]
  for(let i=0;i<t.local.faces.length;i++){
   const indices=t.local.faces[i],n=m.normals[i]
   if(!n||Math.abs(t.local.normals?.[i]?.[2]||0)>.8)continue
   const edge=indices.filter(j=>Math.abs(t.local.verts[j][2]-H)<.001)
   if(edge.length!==2||a.rimMode==='top'&&n[2]<.45)continue
   edges.push(edge)
   for(const j of edge){
    const sum=adjacent.get(j)||[0,0,0]
    adjacent.set(j,move(sum,n,1))
   }
  }
  for(const edge of edges){
   const points=edge.flatMap(j=>{
    const v=m.verts[j],sum=adjacent.get(j)
    const n=sum.map(x=>x/Math.max(.0001,Math.hypot(...sum)))
    return [move(move(v,D,-w-.13),n,-.04),move(move(v,D,.2),n,w+.25),move(move(v,D,.2),n,-.06)]
   })
   wedges.push(hull(points))
  }
  if(wedges.length)tool=union([tool,...wedges])
 }
 if(!a.plug||a.plug==='none'||mouth<=.1)return tool
 const vertical=Math.abs(D[2])>.65
 if(a.plug==='auto'&&D[2]>.65&&a.anchor!=='through')return tool
 const film=a.plug==='film'||a.plug==='auto'&&vertical
 const norm=Math.hypot(D[0],D[1])
 const u=norm<1e-6?[1,0,0]:[-D[1]/norm,D[0]/norm,0]
 const v=[-D[2]*u[1],D[2]*u[0],D[0]*u[1]-D[1]*u[0]]
 const thickness=Math.min(mouth*.6,a.plugHeight)
 const depth=Math.max(thickness/2,Math.min(mouth-thickness/2,mouth-(a.bevel||0)-a.plugContact))
 const c=move(o.origin,D,depth)
 const extent=Math.max(...t.local.verts.map(([x,y])=>Math.hypot(x,y)))+a.bevel+1
 const strips=[]
 const box=(y,width,h)=>hull([-extent,extent].flatMap(x=>[-width/2,width/2].flatMap(b=>[-h/2,h/2].map(z=>move(move(move(c,u,x),v,y+b),D,z)))))
 if(film)strips.push(box(0,extent*2,thickness))
 else{
  const pitch=Math.max(a.plugWidth+.1,a.plugPitch)
  const count=Math.floor(extent/pitch)
  if(count>200)throw Error('Bouchon trop dense · augmente l’espacement.')
  for(let j=-count;j<=count;j++)strips.push(box(j*pitch,a.plugWidth,thickness))
 }
 const webs=union(strips)
 const retained=keep(tool.intersect(webs))
 if(retained.isEmpty()){warning.push(a.name+' · bouchon hors découpe.');return tool}
 if(preview)surfaces.push(convert(retained,6,'Bouchon'))
 return keep(tool.subtract(webs))
}
