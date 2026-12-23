import {build,inspect,renderColor,stl} from './geometry.mjs'
import {combine,finish} from './mesh.mjs'
import {cradle} from './accessories.mjs'
const enc=new TextEncoder()
const data=text=>enc.encode(text)
let library
async function standMeshes(main,parts){
 const {base,pins}=cradle(main)
 if(!pins.length)throw Error('Aucun contact sous le bijou. Change de position.')
 if(!library){
  const init=(await import('./vendor/manifold.js')).default
  library=await init()
  library.setup()
 }
 const {Mesh,Manifold}=library,garbage=[]
 function keep(obj){garbage.push(obj);return obj}
 function solid(m){
  const vs=new Float32Array(3*m.verts.length)
  m.verts.forEach(([x,y,z],i)=>{vs[3*i]=x;vs[3*i+1]=y;vs[3*i+2]=z})
  return keep(new Manifold(new Mesh({numProp:3,vertProperties:vs,triVerts:Uint32Array.from(m.faces.flat())})))
 }
 function convert(a,role){
  const raw=a.getMesh(),verts=[],faces=[]
  for(let i=0;i<raw.vertProperties.length;i+=3)verts.push(Array.from(raw.vertProperties.subarray(i,i+3)))
  for(let i=0;i<raw.triVerts.length;i+=3)faces.push(Array.from(raw.triVerts.subarray(i,i+3)))
  return finish(verts,faces,{role})
 }
 try{
  const jewel=solid(main),stand=base.shells?keep(Manifold.union(base.shells.map(solid))):solid(base),bridges=solid(combine(pins))
  if(parts){
   const trimmed=keep(keep(bridges.subtract(jewel)).subtract(stand))
   return [...(main.parts.length?main.parts:[main]),base,convert(trimmed,4)]
  }
  const whole=keep(Manifold.union([stand,jewel,bridges]))
  return [convert(whole,0)]
 }finally{for(const a of garbage.reverse())a.delete()}
}
const crcLut=Uint32Array.from({length:256},(_,c)=>{
 for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1
 return c>>>0
})
export function crc32(bytes){
 let crc=-1
 for(const b of bytes)crc=crcLut[(crc^b)&255]^(crc>>>8)
 return (~crc)>>>0
}
export function zip(entries){
 const parts=[],catalog=[]
 let offset=0,total=0
 for(const [name,bytes] of entries){
  let crc=-1
  for(const b of bytes)crc=crcLut[(crc^b)&255]^(crc>>>8)
  const file=data(name),local=new Uint8Array(30+file.length),dv=new DataView(local.buffer)
  const len=bytes.length
  dv.setUint32(0,0x04034b50,true);dv.setUint16(4,20,true)
  dv.setUint16(6,2048,true);dv.setUint16(12,33,true)
  dv.setUint32(14,~crc,true);dv.setUint32(18,len,true);dv.setUint32(22,len,true)
  dv.setUint16(26,file.length,true);local.set(file,30)
  const header=new Uint8Array(46+file.length),h=new DataView(header.buffer)
  h.setUint32(0,0x02014b50,true);h.setUint16(4,20,true)
  header.set(local.subarray(4,30),6)
  h.setUint32(42,offset,true);header.set(file,46)
  catalog.push(header);total+=header.length
  parts.push(local,bytes);offset+=local.length+len
 }
 const footer=new Uint8Array(22),end=new DataView(footer.buffer)
 end.setUint32(0,0x06054b50,true);end.setUint16(8,entries.length,true);end.setUint16(10,entries.length,true)
 end.setUint32(12,total,true);end.setUint32(16,offset,true)
 const result=new Uint8Array(offset+total+22)
 let at=0
 for(const a of [...parts,...catalog,footer]){result.set(a,at);at+=a.length}
 return result
}
function model3mf(p,parts){
 const resources=parts.map((m,i)=>{
  const vs=m.verts.map(([x,y,z])=>'<vertex x="'+x+'" y="'+y+'" z="'+z+'"/>').join('')
  const fs=m.faces.map(([i,j,k])=>'<triangle v1="'+i+'" v2="'+j+'" v3="'+k+'"/>').join('')
  return '<object type="model" id="'+(i+2)+'" pid="1" pindex="'+i+'" name="'+m.label+'"><mesh><vertices>'+vs+'</vertices><triangles>'+fs+'</triangles></mesh></object>'
 }).join('')
 const group=parts.map((_,i)=>'<component objectid="'+(i+2)+'"/>').join('')
 const colors=parts.map(m=>'<base name="'+m.label+'" displaycolor="'+renderColor(p,m.role).toUpperCase()+'"/>').join('')
 const e='<?xml version="1.0" encoding="UTF-8"?>'
 const model=e+'<model xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" unit="millimeter" xml:lang="fr-FR"><metadata name="Application">Rave Mass</metadata><resources><basematerials id="1">'+colors+'</basematerials>'+resources+'<object type="model" id="'+(parts.length+2)+'" name="Rave Mass"><components>'+group+'</components></object></resources><build><item objectid="'+(parts.length+2)+'"/></build></model>'
 return zip([
  ['[Content_Types].xml',data(e+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>')],
  ['_rels/.rels',data(e+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>')],
  ['3D/3dmodel.model',data(model)]
 ])
}
function assembledZip(p,parts,modifiers,warnings){
 const rows=[
  'RAVE MASS   /   '+p.name+'   /   millimètres',
  '',
  'Bambu Studio',
  '1. Décompresse ce dossier. Sélectionne simultanément tous les STL à la racine de l’archive.',
  '2. Importe la sélection comme un objet unique avec plusieurs pièces. Garde la position relative et l’échelle de 100 %.',
  '3. Dans Objets, attribue un filament aux pièces. Les STL ne contiennent pas les couleurs.',
 ]
 if(modifiers.length)rows.push(
  '4. Avant de trancher, clic droit sur chaque volume MODIFICATEUR, puis Changer le type > Modificateur (Change type > Modifier).',
  '5. Sélectionne ce modificateur et règle localement le remplissage, ses parois et les couches pleines selon ton projet.',
  'Le motif interne ne sera visible en surface que si le tranchage le laisse apparent. Contrôle les couches dans Aperçu.',
  'Ne conserve jamais un volume MODIFICATEUR comme pièce imprimable.'
 )
 rows.push('','Liste des volumes dans leur position d’assemblage')
 const entries=[...parts,...modifiers].map((m,i)=>{
  const name=String(i+1).padStart(2,'0')+'_'+m.label+'.stl'
  rows.push(name+'    '+(modifiers.includes(m)?'Réglages uniquement':renderColor(p,m.role??0).toUpperCase()))
  return [name,stl(m)]
 })
 entries.push(['LIRE-MOI.md',data(rows.concat([''],warnings).join('\r\n'))])
 return {entries,bytes:zip(entries),count:entries.length-1}
}
export async function makeFile(raw,format,options=null){
 if(options?.smallSupports||raw.female||raw.flatStand||raw.layers?.length||raw.scoubidou?.enabled||raw.endsOn||raw.pose==='stand'&&raw.standStyle!=='cradle'){
  const {fabricate}=await import('./manufacture.mjs')
  const {body,entries,assembly,modifiers,warning}=await fabricate(raw,format==='zip'?'assembly':format==='kit'?'zip':format,options)
  if(format==='zip')return assembledZip(raw,assembly,modifiers,warning)
  if(format==='kit')return {entries,bytes:zip(entries),count:entries.length-1}
  if(format==='3mf')return {bytes:model3mf(raw,assembly),count:assembly.length}
  return {bytes:stl(body),count:1}
 }
 const split=format!=='stl'
 const main=build(raw,split)
 const {p}=main
 const parts=p.pose==='stand'?await standMeshes(main,split):split?(main.parts.length?main.parts:[main]):[main]
 for(const [i,m] of parts.entries()){
  if(!inspect(m))throw Error('Maillage non valide. Vérifie le profil et l’espacement.')
  m.role=m.role??0
  const name=['Base','Motif','Accent','Presentoir','Picots'][m.role]
  m.label=String(i+1).padStart(2,'0')+'_'+name
 }
 if(format==='zip')return assembledZip(p,parts,[],[])
 const bytes=format==='stl'?stl(parts[0]):model3mf(p,parts)
 return {bytes,count:parts.length}
}
