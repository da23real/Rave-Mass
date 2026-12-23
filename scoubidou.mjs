import {place} from './geometry.mjs'
import {finish} from './mesh.mjs'
const TAU=Math.PI*2, rad=Math.PI/180
export const layouts={crown:'Autour du tube',along:'Le long du tube',pair:'Duos opposés'}
export const defaults={enabled:false,count:8,diameter:2,clearance:.2,layout:'crown',angular:0,rowGap:90,longitudinal:0,spacing:8,internalLength:3,tilt:0,turn:360,transparent:false}
const num=(value,min,max,step=0.01)=>{
 const n=Number(value)
 if(!Number.isFinite(n))return min
 return Math.round(Math.max(min,Math.min(max,n))/step)*step
}
export function normalizeScoubidou(raw){
 const s={...defaults,...(raw&&typeof raw==='object'?raw:{})}
 s.enabled=s.enabled===true
 s.transparent=s.transparent===true
 if(!Object.hasOwn(layouts,s.layout))s.layout='crown'
 s.count=Math.round(num(s.count,1,64,1))
 s.diameter=num(s.diameter,.5,8,.05)
 s.clearance=num(s.clearance,0,1.5,.05)
 s.spacing=num(s.spacing,0,100,.1)
 s.angular=num(s.angular,-180,180,1)
 s.rowGap=num(s.rowGap,0,180,5)
 s.longitudinal=num(s.longitudinal,-200,200,.1)
 s.internalLength=num(s.internalLength,0,60,.1)
 s.tilt=num(s.tilt,-45,45,1)
 s.turn=num(s.turn,-1440,1440,15)
 return s
}
function ringFrame(p){
 const {d,t,w,open}=p, r=d/2, rc=r+t/2, rr=t/2
 const angle=2*Math.asin(Math.min(1,open/d)), span=TAU-angle, start=Math.PI/2+angle/2
 return {rc,rr,w,open,closed:open<1e-6,span,start,L:span*rc}
}
// Compute bore centres, directions and collision diagnostics in world space.
export function holePattern(p,raw){
 const cfg=normalizeScoubidou(raw??p.scoubidou), {rc,rr,w,open,closed,span,start,L}=ringFrame(p)
 const rb=(cfg.diameter+cfg.clearance)/2
 const geometry=p.shape===6&&p.section==='round'
 const warnings=[],holes=[]
 if(!cfg.enabled||!geometry)return {cfg,holes,warnings}
 if(rb>=rr-.04){warnings.push('Perçage trop large pour la section du tube.');return {cfg,holes,warnings}}
 const pair=cfg.layout==='pair',alongTube=cfg.layout==='along',n=cfg.count*(pair?2:1)
 const pad=rb/Math.cos(cfg.tilt*rad)+(p.marginZone??5)
 const free=p.expert&&p.edgeMode==='free'
 if(!closed&&!free&&2*pad>L)return {cfg,holes,warnings:['Zone trop courte pour les perçages.']}
 for(let i=0;i<n;i++){
  let s=L/2+cfg.longitudinal
  const side=i%2?1:-1
  if(pair)s+=side*cfg.spacing/2
  if(alongTube&&n>1)s=cfg.longitudinal+(closed?(i+.5)*L/n:pad+i*(L-2*pad)/(n-1))
  if(!closed&&!free){
   const w=L-2*pad,mod=(x,m)=>((x%m)+m)%m
   if(s<pad||s>L-pad)s=w<=0?L/2:p.edgeMode==='bounce'?L-pad-Math.abs(mod(s-pad,2*w)-w):p.edgeMode==='wrap'?pad+mod(s-pad,w):Math.min(L-pad,Math.max(pad,s))
  }
  const phi=cfg.angular+(alongTube?0:360*(pair?Math.floor(i/2):i)/cfg.count)
  if(closed)s=(s%L+L)%L
  if(!closed&&(s<rb||s>L-rb))warnings.push('Trou '+(i+1)+' près d’une extrémité ou hors du tube.')
  const a=start+s/rc, b=phi*rad
  const ex=(rc+rr*Math.cos(b))*Math.cos(a), ey=(rc+rr*Math.cos(b))*Math.sin(a), ez=w/2+rr*Math.sin(b)
  const entry=place(p,ex,ey,ez,1).slice(0,3)
  const tilt=(pair?side*Math.abs(cfg.tilt):cfg.tilt)*rad,along=Math.sin(tilt),inward=Math.cos(tilt)
  const dx=-inward*Math.cos(b)*Math.cos(a)-along*Math.sin(a)
  const dy=-inward*Math.cos(b)*Math.sin(a)+along*Math.cos(a),dz=-inward*Math.sin(b)
  const next=place(p,ex+dx*.05,ey+dy*.05,ez+dz*.05,1)
  let ax=next[0]-entry[0],ay=next[1]-entry[1],az=next[2]-entry[2]
  const len=Math.hypot(ax,ay,az)||1
  ax/=len;ay/=len;az/=len
  const inside=d=>Math.hypot(Math.hypot(ex+d*dx,ey+d*dy)-rc,ez+d*dz-w/2)-rr
  let lo=0,hi=rr*4
  for(let j=0;j<20;j++){const m=(lo+hi)/2;if(inside(m)<0)lo=m;else hi=m}
  const chord=lo,depth=cfg.internalLength||chord+rb+1
  const issue=cfg.internalLength&&(depth>=chord||depth>chord/2&&inside(depth)>-rb-.4)?'Trou '+(i+1)+' · sortie possible ou paroi mince, longueur disponible sur l’axe '+chord.toFixed(1)+' mm.':''
  if(!closed&&(s+depth*along<rb||s+depth*along>L-rb))warnings.push('Trou '+(i+1)+' · vérifier la sortie en bout de tube.')
  const ox=rb+.3
  const startPt=[entry[0]-ax*(.35+ox),entry[1]-ay*(.35+ox),entry[2]-az*(.35+ox)]
  const endPt=[entry[0]+ax*depth,entry[1]+ay*depth,entry[2]+az*depth]
  if(depth<=.05){warnings.push('Profondeur interne insuffisante.');continue}
  const axis=[ax,ay,az]
  for(const h of holes){
   const d=entry.map((x,j)=>x-h.entry[j])
   const dot=(a,b)=>a.reduce((s,x,k)=>s+x*b[k],0)
   const u=dot(axis,h.axis),v=dot(d,axis),w=dot(d,h.axis)
   let t=Math.max(0,Math.min(depth,(u*w-v)/Math.max(1e-10,1-u*u)))
   const q=Math.max(0,Math.min(h.depth,w+t*u))
   t=Math.max(0,Math.min(depth,q*u-v))
   const dist=Math.hypot(...d.map((x,j)=>x+t*axis[j]-q*h.axis[j]))
   if(dist<2*rb+.4){warnings.push('Trous '+(h.i+1)+' et '+(i+1)+(dist<2*rb?' · collision interne.':' · paroi mince.'));break}
  }
  if(issue&&!warnings.includes(issue))warnings.push(issue)
  holes.push({i,s,phi,tilt:tilt/rad,entry,axis:[ax,ay,az],start:startPt,end:endPt,depth,chord,radius:rb})
 }
 return {cfg,holes,warnings:warnings.length>6?[...warnings.slice(0,6),'Et '+(warnings.length-6)+' autre(s) alerte(s).']:warnings,L}
}
export function cylinder(a,b,radius,role=6,segments=32){
 let ax=b[0]-a[0],ay=b[1]-a[1],az=b[2]-a[2]
 const L=Math.hypot(ax,ay,az)
 if(!(L>1e-6))return null
 ax/=L;ay/=L;az/=L
 const ref=Math.abs(az)<.9?[0,0,1]:[1,0,0]
 let ux=ay*ref[2]-az*ref[1],uy=az*ref[0]-ax*ref[2],uz=ax*ref[1]-ay*ref[0]
 const ul=Math.hypot(ux,uy,uz)||1;ux/=ul;uy/=ul;uz/=ul
 const vx=ay*uz-az*uy,vy=az*ux-ax*uz,vz=ax*uy-ay*ux
 const verts=[],faces=[]
 const ring=(p,center)=>{
  for(let j=0;j<segments;j++){
   const t=TAU*j/segments,c=Math.cos(t)*radius,s=Math.sin(t)*radius
   verts.push([center[0]+ux*c+vx*s,center[1]+uy*c+vy*s,center[2]+uz*c+vz*s,1])
  }
 }
 ring(a,a);ring(b,b)
 for(let j=0;j<segments;j++){
  const k=(j+1)%segments
  faces.push([j,k,k+segments],[j,k+segments,j+segments])
 }
 const ca=verts.length;verts.push([a[0],a[1],a[2],1])
 const cb=verts.length;verts.push([b[0],b[1],b[2],1])
 for(let j=0;j<segments;j++){
  const k=(j+1)%segments
  faces.push([ca,k,j])
  faces.push([cb,j+segments,k+segments])
 }
 const mesh=finish(verts,faces,{role,roles:faces.map(()=>role)})
 if(mesh.volume<0){mesh.faces=mesh.faces.map(([i,j,k])=>[i,k,j]);mesh.normals=mesh.normals.map(n=>n.map(v=>-v));mesh.volume=-mesh.volume}
 return mesh
}
export function holeCutters(p){
 const {holes}=holePattern(p,p.scoubidou)
 return holes.map(h=>cylinder(h.start,h.end,h.radius,0)).filter(Boolean)
}
export function holeMarkers(p){
 const {holes}=holePattern(p,p.scoubidou)
 return holes.map(h=>cylinder(h.start,h.end,h.radius,6,10)).filter(Boolean)
}
