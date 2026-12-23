import {fabricate} from './manufacture.mjs'
import {replaceLocalFonts} from './profiles.mjs'
import {combine} from './mesh.mjs'
import {sceneFor} from './accessories.mjs'
onmessage=async({data:{seq,p,reference,fonts}})=>{
 try{
  replaceLocalFonts(fonts)
  const {surfaces,body,report}=await fabricate(p,'preview')
  const raw=sceneFor(p,reference,true)
  const guides={verts:raw.verts,faces:[],normals:[],roles:[]}
  for(const [i,r] of raw.roles.entries()){
   if((r>=4&&r<=6)||(r>=7&&['cut','mask'].includes(p.layers[r-7].use))){
    guides.faces.push(raw.faces[i]);guides.normals.push(raw.normals[i]);guides.roles.push(r)
   }
  }
  if(guides.faces.length)surfaces.push({...guides,min:raw.min,max:raw.max,volume:0})
  const result=combine(surfaces,{p,reference:raw.reference,coreEnd:0,rad:raw.rad,step:raw.step,separateRoles:raw.separateRoles,exact:true,printSize:body.size,printCenter:body.min.map((x,i)=>x+body.size[i]/2)})
  result.posts=report.posts;result.sliceInfo=report.sliceInfo
  for(const pt of result.verts)pt[3]??=1
  postMessage({seq,result})
 }catch(e){postMessage({seq,error:e.message})}
}
