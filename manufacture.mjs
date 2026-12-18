import {reliefPass,overhangs} from './relief.mjs'
import {withTabs} from './clips.mjs'
import {build,inspect,stl} from './geometry.mjs'
import {combine,finish} from './mesh.mjs'
import {resolve,inverse,point,stamp,located,blank,reflectFlat} from './layers.mjs'
import {cradle} from './accessories.mjs'
import {kernel} from './profiles.mjs'
const slug=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9_-]+/g,'-').replace(/^-|-$/g,'')||'Motif'
const label=g=>String(g.role-6).padStart(2,'0')+'_'+slug(g.a.name)
const txt=v=>new TextEncoder().encode(v)
// Booleans run only when the user asks for an exact solid or export.
// Groups are processed in dependency order, independent of the UI selection.
export async function fabricate(p,target='zip',options=null){
 const report={pockets:[],skipped:0,shortened:0,parts:[],width:p.w,angle:p.angle??45}
 const preview=target==='preview',surfaces=[]
 const withColors=target==='3mf'||target==='assembly'
 const main=build(p,withColors||preview),layout=resolve(main)
 if(layout.error||layout.issue)throw Error(layout.error||layout.issue)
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
  if(!inspect(out))throw Error('Vérifie les intersections de « '+name+' ».')
  return out
 }
 function connected(s,title){
  const shells=s.decompose()
  const n=shells.filter(x=>x.volume()>1e-5).length
  for(const a of shells)a.delete()
  if(n>1)throw Error(title+' comporte '+n+' solides détachés. Rapproche les reliefs, ajuste le décalage radial ou choisis Pièce séparée.')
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
  for(const g of layout.groups){
   const {items,a}=g
   if(!items.length)continue
   if(a.use==='cut'){
    for(const t of items){
     universalCuts.push({g,mesh:t.tool||t.mesh})
    }
    continue
   }
   if(a.use==='mask'){
    if(target==='assembly'){
     const volume=union(items.map(t=>solid(t.mesh)))
     modifiers.push(convert(volume,g.role,'MODIFICATEUR_'+label(g)+'_x'+items.length))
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
     const file='Modificateur_Corps_'+g.role+'_'+label(g)+'_x'+items.length+'.stl'
     entries.push([file,stl(m)])
     plan.push(file+' — charger comme modificateur du bijou en conservant les coordonnées. Ne pas imprimer isolément.')
    }
    continue
   }
   for(const t of items.flatMap(m=>m.letters||[m])){
    const a=t.a
    const parent=owners.get(t.mount)
    if(a.use==='part'){
     owner(t,t.mesh)
     if(a.seat>0){
      let pocket=stamp(t.a,Math.max(a.seat+a.h+1,60),a.play,true)
      if(t.clipped)pocket=withTabs(pocket,t.a,true)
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
     parent.add.push([g,t.mesh,t.flush])
     parent.spec.push([g,t.mesh])
    }
   }
  }
  const copies=new Map()
  // One common boolean tool for the bracelet and all separate pieces.
  const common=universalCuts.length?union(universalCuts.map(t=>solid(t.mesh))):null
  const shared=common?{solid:common,bounds:common.boundingBox()}:null
  let body=null,bodyShape=null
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
    const signature=[key.a.id,key.a.size,key.a.spin,key.a.glyph?.char,key.reflected?'mirror':'direct',key.local.max[2].toFixed(4)].join(':')+'|'+spec.map(([g,m])=>g.a.id+':'+m.verts.map(v=>inverse(key.o,v).map(x=>Math.round(x*1000)).join(',')).join('/')).join('|')
    if(copies.has(signature)){copies.get(signature).qty++;continue}
    variant={qty:1,item:key}
    copies.set(signature,variant)
   }
   if(key&&(target==='stl'||target==='review'))continue
   const original=solid(mesh)
   const cutters=cuts.map(cut=>{
    const meshSolid=solid(cut)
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
    if(extra.isEmpty())throw Error('La couche « '+g.a.name+' » est hors matière.')
    if(withColors)region(g).push(extra)
    if(!flush)shape=keep(shape.add(extra))
   }
   if(options&&cutters.some(c=>c.t))holes=reliefPass({shape,holes,cutters,key,keep,options,report})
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
    else for(const m of main.parts||[main])show(solid(m),m.role||0)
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
    const originals=key?[mesh]:main.parts
    for(const [j,m]of originals.entries()){
     let part=key?original:solid(m)
     if(j===0&&baseExtras.length){
      const ext=union(baseExtras)
      part=keep(part.add(key?ext:keep(ext.subtract(original))))
     }
     const piece=trim(omit(part))
     if(!piece.isEmpty()&&piece.volume()>.00001)assembly.push(convert(piece,key?key.role:m.role,
      key?'Insert_'+String(key.role-6).padStart(2,'0')+'_'+slug(key.a.name):j===0?'Corps':'Base_'+j))
    }
    assembly.push(...result)
   }
   if(variant){
    const m=spec.length||affected?local(convertedFinal||convert(final),key.o):key.local
    const down=m.min[2]
    if(Math.abs(down)>.000001)for(const v of m.verts)v[2]-=down
    variant.m=m
    variant.masks=[]
    for(const [g,arr]of masks){
     const layer=local(convert(union(arr.map(solid)),g.role,g.a.name),key.o)
     for(const v of layer.verts)v[2]-=down
     variant.masks.push({g,layer,count:arr.length})
    }
   }
  }
  if(p.pose==='stand'){
   const {base,pins}=cradle({...body,p,rad:main.rad})
   if(!pins.length)throw Error('Aucun appui sur le berceau. Change la pose.')
   const stand=solid(base),bridges=union(pins.map(solid))
   if(withColors){
    assembly.push({...base,label:'Presentoir'},convert(keep(keep(bridges.subtract(bodyShape)).subtract(stand)),4,'Picots'))
   }
   const full=union([bodyShape,stand,bridges])
   connected(full,'Le présentoir')
   body=convert(full)
  }
  if(target==='zip'){
   entries.unshift(['00_Corps.stl',stl(body)])
   let k=0
   for(const {item,qty,m,masks}of copies.values()){
    const name=String(++k).padStart(2,'0')+'_'+slug(item.a.name)+(item.a.glyph?'_'+slug(item.a.glyph.char):'')+'_x'+qty+'.stl'
    entries.push([name,stl(m)])
    plan.push(name+' — un exemplaire à plat. Imprimer '+qty+' fois.')
    for(const {g,layer,count}of masks){
     const file='Modificateur_Piece_'+String(k).padStart(2,'0')+'_'+g.role+'_'+label(g)+'_x'+count+'.stl'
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
  return {report,body,surfaces,assembly:parts,modifiers,entries,warning,masters:[...copies.values()].map(({item,m,qty})=>({frame:item.o,m,qty,role:item.role,name:item.a.name+(item.a.glyph?' '+item.a.glyph.char:'')}))}
 }finally{for(const a of pool.reverse())a.delete()}
}
