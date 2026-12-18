import {fabricate} from './manufacture.mjs'
import {overhangs} from './relief.mjs'
export async function assess(p){
 const {body,report}=await fabricate(p,'review')
 let area=0
 const minima=new Set(body.verts.map((v,i)=>v[2]>.015?i:-1))
 minima.delete(-1)
 for(const f of body.faces){
  const [a,b,c]=f.map(i=>body.verts[i])
  for(const i of f)if(body.verts[i][2]>Math.min(a[2],b[2],c[2])+.0001)minima.delete(i)
  if(Math.max(a[2],b[2],c[2])<.015)area+=Math.abs((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))/2
 }
 const roofs=new Set()
 for(const [j,f] of body.faces.entries())if(body.normals[j][2]<-.9){
  for(const i of f)if(minima.has(i))roofs.add(i)
 }
 for(const f of body.faces)for(const i of f)if(roofs.has(i)&&f.some(k=>!minima.has(k)&&body.verts[k][2]<=body.verts[i][2]+.0001))roofs.delete(i)
 const unsupported=report.detached||body.min[2]>.015||roofs.size>0
 const slope=overhangs(body,p.angle).area
 const minimum=Math.max(2,body.size[0]*body.size[1]*.005)
 const warnings=[]
 if(area<minimum)warnings.push('Appui faible estimé '+area.toFixed(1)+' mm²')
 if(unsupported)warnings.push('Solide détaché ou départ dans le vide possible')
 if(slope>.01)warnings.push('Surplombs '+slope.toFixed(1)+' mm²')
 return {size:body.size,center:body.min.map((v,i)=>v+body.size[i]/2),warnings,score:slope+Math.max(0,minimum-area)+(unsupported?1000:0)}
}
