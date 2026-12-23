import {plateau} from './geometry.mjs'
import {endpoint,ovalPoint} from './oval.mjs'
import {finish,combine} from './mesh.mjs'
export const threadSizes=['M2','M2.5','M3','M4','M5','M6','M8','M10','M12','M14','M16','M18','M20','M22','M24','M27','M30']
export const pitches={M2:.4,'M2.5':.45,M3:.5,M4:.7,M5:.8,M6:1,M8:1.25,M10:1.5,M12:1.75,M14:2,M16:2,M18:2.5,M20:2.5,M22:2.5,M24:3,M27:3,M30:3.5}
export const threadPitch=name=>pitches[name]||.7
// Right-hand helical flank, truncated crest and root. Dimensions in mm.
export function threaded(d,pitch,length,offset=0,lead=0){
 const n=32,steps=Math.max(12,Math.ceil(length/pitch*12)),verts=[],faces=[]
 for(let i=0;i<=steps;i++){
  const z=length*i/steps
  for(let j=0;j<n;j++){
   const angle=2*Math.PI*j/n,phase=z/pitch-j/n
   const f=Math.max(0,Math.min(1,(Math.abs(phase-Math.round(phase))-.06)/.35))
   const r=Math.max(.2,d/2+offset-pitch*.6*f)
   verts.push([r*Math.cos(angle),r*Math.sin(angle),z,1])
   if(i){const a=(i-1)*n+j,b=(i-1)*n+(j+1)%n;faces.push([a,b,a+n],[b,b+n,a+n])}
  }
 }
 for(const i of [0,steps]){
  const center=verts.length
  verts.push([0,0,i?length:0,1])
  for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;faces.push(i?[center,a,b]:[center,b,a])}
 }
 return finish(verts,faces,{role:0})
}
export function shoulder(p){
 return p.open&&p.endsOn&&p.section==='round'?p.t*.5*(1-p.open/p.d)+.4:0
}
export function transition(p){
 return p.open&&p.endsOn?Math.max(0,(Math.min(p.t,p.w)-Number(p.standThread.slice(1)))*.55):0
}
export function endStuds(p){
 if(!p.open||!p.endsOn)return []
 const cos=Math.sqrt(1-(p.open/p.d)**2),x=endpoint(p)[0]
 const nominal=Number(p.standThread.slice(1)),tube=Math.min(p.t,p.w)
 // Le filetage mâle reste inscrit dans le diamètre du tube, sans dépassement brutal.
 const dia=Math.min(nominal,tube),len=p.standThreadLength
 const join=p.section==='round'?Math.min(.4,p.t*.12):p.t*cos*.5+Math.min(p.t*.25,2)
 const y=(p.ellipse&&p.section==='round'?endpoint(p)[1]+p.t/2:(p.d/2+p.t)*cos)+shoulder(p)-join
 const pitch=p.studPitch||pitches[p.standThread]||.7
 const fit=p.studFit,trans=transition(p),full=len+join+trans
 return [-1,1].map(side=>{
  const m=threaded(dia,pitch,len+(trans?Math.min(.25,trans):join),-fit)
  const map=([a,b,c])=>p.pose==='flat'?[side*x+a,y+full-c,p.w/2+b,1]:[side*x+a,b,c,1]
  const verts=m.verts.map(map)
  const pieces=[finish(verts,m.faces,{role:0})]
  if(trans>0){
   const r0=Math.max(.2,dia*.5-fit),r1=tube*.5
   const z0=len,z1=len+trans
   const collar=frustum(r1,r1,z1-.01,full)
   pieces.push(finish(collar.verts.map(map),collar.faces,{role:0}))
   const taper=frustum(r0,r1,z0,z1)
   const tv=taper.verts.map(map)
   const tm=finish(tv,taper.faces,{role:0})
   pieces.push(tm.volume<0?finish(tv,taper.faces.map(([a,b,c])=>[a,c,b]),{role:0}):tm)
  }
  return Object.assign(combine(pieces,{role:0}),{shells:pieces})
 })
}
export function frustum(r0,r1,z0,z1,segments=32){
 const verts=[],faces=[]
 for(const [z,r] of [[z0,r0],[z1,r1]])for(let j=0;j<segments;j++){
  const a=2*Math.PI*j/segments
  verts.push([r*Math.cos(a),r*Math.sin(a),z])
 }
 for(let j=0;j<segments;j++){
  const k=(j+1)%segments
  faces.push([j,k,k+segments],[j,k+segments,j+segments])
 }
 for(const offset of [0,segments]){
  const center=verts.length,z=offset?z1:z0
  verts.push([0,0,z])
  for(let j=0;j<segments;j++){
   const k=(j+1)%segments
   faces.push(offset?[center,offset+j,offset+k]:[center,offset+k,offset+j])
  }
 }
 let mesh=finish(verts,faces,{role:0})
 if(mesh.volume<0)mesh=finish(verts,faces.map(([a,b,c])=>[a,c,b]),{role:0})
 return mesh
}

export function femaleTools(p){
 if(!p.female||!p.open||p.section!=='round')return []
 const r=(p.d+p.t)/2,t=Math.asin(p.open/p.d),d=Number(p.standThread.slice(1)),pitch=p.studPitch||pitches[p.standThread]
 const [x,y]=endpoint(p),[u,v]=ovalPoint(p,r*Math.sin(t+.001),r*Math.cos(t+.001))
 const len=Math.hypot(u-x,v-y),dx=(u-x)/len,dy=(v-y)/len
 const depth=p.standThreadLength
 if(d+2*p.studFit+1.2>Math.min(p.t,p.w)||Math.hypot(r,depth)-r+(d/2+p.studFit+.6)>p.t/2)throw Error('Taraudage femelle · paroi insuffisante. Réduis le diamètre ou la profondeur.')
 return [-1,1].map(side=>{
  const m=threaded(d,pitch,depth+.5,p.studFit)
  if(p.pose!=='flat'){
   const reverse=p.pose==='stand'&&p.standStyle==='cradle'
   const mid=reverse?[-side*x,0,plateau(p)+y]:[side*Math.sqrt(Math.max(0,x*x+y*y-plateau(p)**2)),0,0]
   const ux=reverse?-side*dx:0,uz=reverse?dy:1
   return finish(m.verts.map(([a,b,c])=>[mid[0]+ux*(c-.5)+uz*a,b,mid[2]+uz*(c-.5)-ux*a,1]),m.faces)
  }
  return finish(m.verts.map(([a,b,c])=>[side*x+side*dx*(c-.5)+dy*a,y+dy*(c-.5)-side*dx*a,p.w/2-b,1]),m.faces)
 })
}
