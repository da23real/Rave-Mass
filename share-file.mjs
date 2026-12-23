import {zip,makeFile,crc32} from './export.mjs'
import {defaults as boreKeys,normalizeScoubidou} from './scoubidou.mjs'
import {normalize,presets} from './geometry.mjs'
import {normalizeLayers} from './layers.mjs'
import {serializeLocalFonts,restoreLocalFonts,fontAvailable} from './profiles.mjs'
const encode=s=>new TextEncoder().encode(s)
const decode=b=>new TextDecoder('utf-8',{fatal:true}).decode(b)
export function projectData(raw,meta={}){
 const model={}
 for(const k of [...Object.keys(normalize(presets[6])),'custom','revision','expert']){
  if(['string','boolean','number'].includes(typeof raw[k]))model[k]=raw[k]
 }
 const bores=s=>Object.fromEntries(Object.entries(normalizeScoubidou(s)).filter(([k])=>Object.hasOwn(boreKeys,k)))
 model.layers=normalizeLayers(raw.layers||[])
 for(const a of model.layers)if(a.bores)a.bores=bores(a.bores)
 if(raw.scoubidou)model.scoubidou=bores(raw.scoubidou)
 const author=String(meta.author??'da23real').slice(0,100),license=String(meta.license??'').slice(0,200)
 return {application:'Rave Mass',version:8,software:'8.17',author,license,model}
}
function resources(project){
 const used=new Map()
 for(const a of project.model.layers){
  if(a.kind!=='text'||!a.font.startsWith('local_'))continue
  if(!used.has(a.font))used.set(a.font,new Set())
  for(const char of a.text)if(char!==' '&&char!=='*')used.get(a.font).add(char)
 }
 return serializeLocalFonts().filter(f=>used.has(f.id)).map(f=>({
  id:f.id,name:f.name,glyphs:Object.fromEntries([...used.get(f.id)].filter(ch=>f.glyphs[ch]).map(ch=>[ch,f.glyphs[ch]]))
 }))
}
export function archive(project,image,permission=false){
 const entries=[['projet.json',encode(JSON.stringify(project))],['apercu.webp',image]]
 if(permission)entries.push(['glyphes.json',encode(JSON.stringify(resources(project)))])
 const bytes=zip(entries)
 if(bytes.length>8000000)throw Error('RVM trop volumineux. Réduis les ressources intégrées.')
 return bytes
}
// RVM 1 uses only stored ZIP entries, with no extraction to disk.
export function readArchive(bytes){
 if(bytes.length>8000000||bytes.length<52)throw Error('Taille RVM invalide')
 const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.length),files=new Map()
 let i=0
 while(i+30<bytes.length&&d.getUint32(i,true)===0x04034b50){
  const n=d.getUint16(i+26,true),start=i+30+n+d.getUint16(i+28,true),end=start+d.getUint32(i+18,true)
  const name=decode(bytes.subarray(i+30,i+30+n))
  if(!['projet.json','apercu.webp','glyphes.json'].includes(name)||files.has(name)||d.getUint16(i+8,true)||end>bytes.length||end-start!==d.getUint32(i+22,true))throw Error('Entrée RVM invalide')
  const data=bytes.subarray(start,end)
  if(crc32(data)!==d.getUint32(i+14,true))throw Error('RVM endommagé')
  files.set(name,data);i=end
 }
 if(!files.has('projet.json')||!files.has('apercu.webp')||d.getUint32(bytes.length-22,true)!==0x06054b50||d.getUint32(bytes.length-6,true)!==i)throw Error('Archive RVM incomplète')
 const project=JSON.parse(decode(files.get('projet.json')))
 if(project.application!=='Rave Mass'||project.version!==8||!Array.isArray(project.model?.layers)||project.model.layers.length>48)throw Error('Projet incompatible')
 if(files.has('glyphes.json')){
  const entries=JSON.parse(decode(files.get('glyphes.json')))
  if(!Array.isArray(entries)||entries.length>48)throw Error('Ressources invalides')
  for(const f of entries){
   if(!/^local_[a-zA-Z0-9_-]{1,42}$/.test(f.id)||typeof f.name!=='string'||f.name.length>150||!project.model.layers.some(a=>a.font===f.id))throw Error('Police invalide')
   for(const [ch,rings] of Object.entries(f.glyphs)){
    if([...ch].length!==1||!Array.isArray(rings)||!rings.every(r=>Array.isArray(r)&&r.length>=3&&r.length<5000&&r.every(p=>Array.isArray(p)&&p.length===2&&p.every(x=>Number.isFinite(x)&&Math.abs(x)<100000))))throw Error('Glyphe invalide')
   }
  }
  restoreLocalFonts(entries.filter(f=>!fontAvailable(f.id)))
 }
 return project
}
export async function packageFiles(model,entries,choice,thumbnail,options,meta){
 const project=projectData(model,meta)
 const image=choice.image||choice.rvm?thumbnail():null
 const out=entries.filter(([n])=>choice.notice||!n.endsWith('.md'))
 if(choice.json)out.push(['projet.json',encode(JSON.stringify(project,null,2))])
 if(choice.rvm)out.push(['projet.rvm',archive(project,image,choice.glyphs)])
 if(choice.image)out.push(['apercu.webp',image])
 if(choice.mf)out.push(['assemblage.3mf',(await makeFile(model,'3mf',options)).bytes])
 return {entries:out,bytes:zip(out),count:out.length}
}
