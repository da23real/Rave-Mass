// A flat-back insert with two opposed, laterally compliant cantilevers.
// Discontinuous rounded beads follow the usable side contours for retention.
import {kernel} from './profiles.mjs'
import {finish} from './mesh.mjs'
export function clipSize(a){
 const hex=a.kind==='hex'
 return {x:a.size*(hex?Math.sqrt(3)/4:.5),y:a.size*a.ratio*(hex?.25:.5)}
}
export function checkClip(a,radius,remaining,room){
 const {x,y}=clipSize(a)
 if((['block','hex'].includes(a.kind)&&(x<5||y<4))||(!['block','hex'].includes(a.kind)&&!anchors(a).length))return 'Clip · surface insuffisante pour ancrer les bourrelets. Agrandis le motif.'
 if(a.bottomGap||a.play<.08||a.play>.3||a.bevel>.6)return 'Clip · jeu par côté de 0,08 à 0,30 mm, jeu au fond nul et chanfrein de 0,6 mm maximum.'
 if(a.eject&&a.bore/2>x-2.6)return 'Clip · le trou empiète sur les languettes.'
 if(a.fix==='screw')return 'Fixation · choisis collé, clipsé ou vissé, pas les deux.'
 if(remaining<.8||room<.8)return 'Clip · conserve 0,8 mm de matière au fond et autour des encoches.'
 const edge=x+a.play+a.catchDepth+.18
 if(a.seat<1.98+radius-Math.sqrt(Math.max(0,radius*radius-edge*edge)))return 'Clip · augmente la profondeur ou réduis la taille pour loger les crans.'
 return ''
}
function beadContour(x,r,gap){
  const rx=r+gap+.02, rz=.66+gap*.55, cx=x+.03, cz=.76
  const pts=[[x-.28,.04],[x,.04]]
  for(let j=0;j<=10;j++){
   const a=-Math.PI/2+Math.PI*j/10
   pts.push([cx+rx*Math.cos(a),cz+rz*Math.sin(a)])
  }
  pts.push([x-.28,1.47+gap*1.4])
  return pts
}
function anchors(a){
 const loops=a.clipLoops||[],candidates=[],picked=[]
 const inside=(x,y)=>{
  let ok=false
  for(const loop of loops)for(let i=0,j=loop.length-1;i<loop.length;j=i++){
   const [u,v]=loop[i],[s,t]=loop[j]
   if((v>y)!==(t>y)&&x<u+(y-v)*(s-u)/(t-v))ok=!ok
  }
  return ok
 }
 for(const loop of loops)for(let k=0;k<loop.length;k++){
  const [x,y]=loop[k],[X,Y]=loop[(k+1)%loop.length],l=Math.hypot(X-x,Y-y)
  if(l<1e-5)continue
  const dx=(X-x)/l,dy=(Y-y)/l,count=Math.max(1,Math.min(32,Math.ceil(l/1.2)))
  for(let i=0;i<count;i++){
   const u=x+(X-x)*(i+.5)/count,v=y+(Y-y)*(i+.5)/count
   const sign=inside(u+.15*dy,v-.15*dx)?-1:1,nx=dy*sign,ny=-dx*sign
   if([-.46,0,.46].every(t=>inside(u+dx*t-.48*nx,v+dy*t-.48*ny)&&inside(u+dx*t-.9*nx,v+dy*t-.9*ny)&&!inside(u+dx*t+.25*nx,v+dy*t+.25*ny)))candidates.push({u,v,angle:Math.atan2(ny,nx)*180/Math.PI})
  }
 }
 for(let i=0;i<2*a.clipBeads&&candidates.length;i++){
  let best,score=0
  for(const c of candidates){
   const d=picked.length?Math.min(...picked.map(q=>Math.hypot(q.u-c.u,q.v-c.v))):Math.hypot(c.u,c.v)
   if(d>score){best=c;score=d}
  }
  if(!best||picked.length&&score<2)break
  picked.push(best)
 }
 return picked
}
export function withTabs(mesh,a,pocket=false){
 const pool=[],use=x=>{pool.push(x);return x}
 const {x,y}=clipSize(a),r=a.play+a.catchDepth
 const cube=(l,b,z,w,d,h)=>use(use(kernel.Manifold.cube([w,d,h])).translate([l,b,z]))
 try{
  let out=use(new kernel.Manifold(new kernel.Mesh({numProp:3,vertProperties:Float32Array.from(mesh.verts.flatMap(p=>p.slice(0,3))),triVerts:Uint32Array.from(mesh.faces.flat())})))
  const gap=pocket?.14:0
  if(!['hex','block'].includes(a.kind)){
   const points=anchors(a)
   if(!points.length)throw Error('Aucun appui de clip')
   const cross=use(new kernel.CrossSection([beadContour(0,r,gap).map(([v,z])=>[v<0?-.55:v,z])]))
   const ridge=use(use(use(cross.extrude(1+gap*2)).rotate([90,0,0])).translate([0,.5+gap,0]))
   for(const {u,v,angle} of points)out=use(out.add(use(use(ridge.rotate([0,0,angle])).translate([u,v,0]))))
  }else{
  const width=Math.min(1.05,Math.max(.55,y*.22))
  const count=Math.max(1,Math.min(5,Math.round(a.clipBeads||3)))
  const start=Math.max(.15,y*.25),end=Math.max(start,y-width/2-.18)
  const path=use(new kernel.CrossSection([beadContour(x,r,gap)]))
  const beads=[]
  for(let i=0;i<count;i++){
   const centerY=count===1?end:start+(end-start)*i/(count-1)
   const raw=use(path.extrude(width))
   const turned=use(raw.rotate([90,0,0]))
   const placed=use(turned.translate([0,centerY+width/2,0]))
   beads.push(placed)
  }
  const knob=beads.length===1?beads[0]:use(kernel.Manifold.union(beads))
  const slots=pocket?[]:[cube(x-1.7,-y+.6,-1,.7,2*y-1.12,mesh.max[2]+2),cube(x-1.65,y-1.16,-1,2.7,.64,mesh.max[2]+2)]
  for(const sign of [1,-1]){
   const side=o=>sign===1?o:use(o.mirror([1,0,0]))
   out=use(out.add(side(knob)))
   for(const slot of slots)out=use(out.subtract(side(slot)))
  }
  }
  if(out.isEmpty()||out.status()!=='NoError')throw Error('Clip invalide')
  const m=out.getMesh(),verts=[],faces=[]
  for(let i=0;i<m.vertProperties.length;i+=3)verts.push([...m.vertProperties.slice(i,i+3),1])
  for(let i=0;i<m.triVerts.length;i+=3)faces.push([...m.triVerts.slice(i,i+3)])
  return finish(verts,faces,{actualBevel:mesh.actualBevel})
 }finally{for(const t of pool.reverse())try{t.delete()}catch{}}
}
