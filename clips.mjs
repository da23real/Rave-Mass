// A flat-back insert with two opposed, laterally compliant cantilevers.
// All distances in the local print frame. A ramp and matching keyway
// provide retention on the side walls without a peg through the back.
import {kernel} from './profiles.mjs'
import {finish} from './mesh.mjs'
export function clipSize(a){
 const hex=a.kind==='hex'
 return {x:a.size*(hex?Math.sqrt(3)/4:.5),y:a.size*a.ratio*(hex?.25:.5)}
}
export function checkClip(a,radius,remaining,room){
 const {x,y}=clipSize(a)
 if(!['block','hex'].includes(a.kind)||x<5||y<4)return 'Clip · choisis un hexagone de 16 mm ou un rectangle de 10 × 8 mm au minimum.'
 if(a.bottomGap||a.play<.08||a.play>.3||a.bevel>.6)return 'Clip · jeu par côté de 0,08 à 0,30 mm, jeu au fond nul et chanfrein de 0,6 mm maximum.'
 if(a.eject&&a.bore/2>x-2.6)return 'Clip · le trou empiète sur les languettes.'
 if(remaining<.8||room<.8)return 'Clip · conserve 0,8 mm de matière au fond et autour des encoches.'
 const edge=x+a.play+a.catchDepth+.18
 if(a.seat<1.98+radius-Math.sqrt(Math.max(0,radius*radius-edge*edge)))return 'Clip · augmente la profondeur ou réduis la taille pour loger les crans.'
 return ''
}
export function withTabs(mesh,a,pocket=false){
 const pool=[],use=x=>{pool.push(x);return x}
 const {x,y}=clipSize(a),r=a.play+a.catchDepth
 const cube=(l,b,z,w,d,h)=>use(use(kernel.Manifold.cube([w,d,h])).translate([l,b,z]))
 try{
  let out=use(new kernel.Manifold(new kernel.Mesh({numProp:3,vertProperties:Float32Array.from(mesh.verts.flatMap(p=>p.slice(0,3))),triVerts:Uint32Array.from(mesh.faces.flat())})))
  const gap=pocket?.14:0
  const ridge=[[x-.26,.04],[x,.04],[x+r+gap,.62],[x+r+gap,.88],[x,1.42+gap],[x-.26,1.42+gap]]
  // XZ wedge extruded in -Y. Side slots stop before the root of each arm.
  const path=use(new kernel.CrossSection([ridge]))
  const knob=use(use(use(path.extrude(1.7+gap*2)).rotate([90,0,0])).translate([0,y-1.42+gap,0]))
  const slots=pocket?[]:[cube(x-1.7,-y+.6,-1,.7,2*y-1.12,mesh.max[2]+2),cube(x-1.65,y-1.16,-1,2.7,.64,mesh.max[2]+2)]
  for(const sign of [1,-1]){
   const side=o=>sign===1?o:use(o.mirror([1,0,0]))
   out=use(out.add(side(knob)))
   for(const slot of slots)out=use(out.subtract(side(slot)))
  }
  if(out.isEmpty()||out.status()!=='NoError')throw Error('Clip invalide')
  const m=out.getMesh(),verts=[],faces=[]
  for(let i=0;i<m.vertProperties.length;i+=3)verts.push([...m.vertProperties.slice(i,i+3),1])
  for(let i=0;i<m.triVerts.length;i+=3)faces.push([...m.triVerts.slice(i,i+3)])
  return finish(verts,faces,{actualBevel:mesh.actualBevel})
 }finally{for(const t of pool.reverse())t.delete()}
}
