// One 3MF object per master, with repeatable build instances. Bambu Studio
// plate membership is also written separately, using zero-based instance IDs.
import {combine} from './mesh.mjs'
const enc=new TextEncoder()
const xml='<?xml version="1.0" encoding="UTF-8"?>'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const meta=(k,v)=>'<metadata key="'+k+'" value="'+esc(v)+'"/>'
export function arrange({body,masters,flatSupport,local},bed=256,margin=7,depth=bed){
 if(![bed,depth].every(x=>Number.isFinite(x)&&x>=10&&x<=5000))throw Error('Plateau inconnu.')
 const objects=[{m:local?combine([body,local]):body,qty:1,name:'Corps',role:0},...masters,...(flatSupport?[{m:flatSupport,qty:1,name:"Présentoir",role:3}]:[])]
 const plates=[],space=bed-2*Math.max(0,margin)
 for(const [index,obj]of objects.entries()){
  const {m,qty,name}=obj,[w,h]=m.size
  if(w>space||h>depth-2*margin)throw Error('Plateau trop petit · '+name)
  const nx=Math.floor((space+4)/(w+4)),ny=Math.floor((depth-2*margin+4)/(h+4))
  for(let offset=0;offset<qty;offset+=nx*ny){
   if(plates.length>=36)throw Error('Trop de plateaux. Réduis le nombre de variantes.')
   const n=Math.min(qty-offset,nx*ny)
   const columns=Math.min(nx,Math.max(Math.ceil(n/ny),Math.ceil(Math.sqrt(n*(h+4)/(w+4)))))
   const rows=Math.ceil(n/columns)
   const items=[]
   for(let j=0;j<n;j++){
    const row=Math.floor(j/columns),cnt=Math.min(columns,n-row*columns)
    const x=(bed-w)/2+(j%columns-(cnt-1)/2)*(w+4)-m.min[0]
    const y=(depth-h)/2+(row-(rows-1)/2)*(h+4)-m.min[1]
    items.push({id:index+1,instance:offset+j,x,y,z:-m.min[2]})
   }
   plates.push({name:name+' × '+n,items})
  }
 }
 const cols=Math.ceil(Math.sqrt(plates.length))
 for(const [k,plate]of plates.entries())for(const item of plate.items){
  item.x+=k%cols*1.2*bed
  item.y-=Math.floor(k/cols)*1.2*depth
 }
 return {objects,plates}
}
export function platesFile(kit,bed,zip,margin=7,depth=bed){
 const {objects,plates}=arrange(kit,bed,margin,depth)
 let resources='',build='',settings='',sheets='',seq=0
 for(const [i,{m,name}]of objects.entries()){
  const id=i+1
  const vertices=m.verts.map(([x,y,z])=>'<vertex x="'+x+'" y="'+y+'" z="'+z+'"/>').join('')
  const tris=m.faces.map(([a,b,c])=>'<triangle v1="'+a+'" v2="'+b+'" v3="'+c+'"/>').join('')
  resources+='<object id="'+id+'" type="model" name="'+esc(name)+'"><mesh><vertices>'+vertices+'</vertices><triangles>'+tris+'</triangles></mesh></object>'
  settings+='<object id="'+id+'">'+meta('name',name)+meta('extruder',1)+'<part id="'+id+'" subtype="normal_part">'+meta('name',name)+meta('matrix','1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 1')+'</part></object>'
 }
 for(const [k,plate]of plates.entries()){
  sheets+='<plate>'+meta('plater_id',k+1)+meta('plater_name',plate.name)+meta('locked','false')
  for(const {id,instance,x,y,z}of plate.items){
   build+='<item objectid="'+id+'" transform="1 0 0 0 1 0 0 0 1 '+[x,y,z].join(' ')+'" printable="1"/>'
   sheets+='<model_instance>'+meta('object_id',id)+meta('instance_id',instance)+meta('identify_id',++seq)+'</model_instance>'
  }
  sheets+='</plate>'
 }
 const model=xml+'<model unit="millimeter" xml:lang="fr-FR" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:BambuStudio="http://schemas.bambulab.com/package/2021"><metadata name="Application">Rave Mass</metadata><metadata name="BambuStudio:3mfVersion">1</metadata><resources>'+resources+'</resources><build>'+build+'</build></model>'
 const files=[
  ['[Content_Types].xml',xml+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/><Default Extension="config" ContentType="application/xml"/></Types>'],
  ['_rels/.rels',xml+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>'],
  ['3D/3dmodel.model',model],
  ['Metadata/model_settings.config',xml+'<config>'+settings+sheets+'</config>'],
  ['Metadata/project_settings.config',JSON.stringify({printable_area:['0x0',bed+'x0',bed+'x'+depth,'0x'+depth]})]
 ]
 return {bytes:zip(files.map(([k,v])=>[k,enc.encode(v)])),count:plates.length}
}
