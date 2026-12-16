import {finish,layer} from './mesh.mjs'
// Dimensions in mm. Positive Z is the build direction, the underside is at Z=0.
export const motifs = ['Prisme','Chevrons','Blocs','Croisillons','Hexagones','Pointe','Lisse']
const piece=(name,type,shape,d,t,w,n,g,h,open,color)=>({name,type,shape,d,t,w,n,g,h,open,color})
export const presets=[
 piece('Prisme','bracelet',0,64,3,22,14,1.2,5,0,0),
 piece('Nexus','bracelet',3,62,3.2,26,10,1.6,1.4,0,3),
 piece('Éclipse','collier',2,146,4,22,34,2,6,104,1),
 piece('Vortex','bracelet',1,66,2.8,20,20,1.4,5,0,2),
 piece('Alvéole','bracelet',4,64,3,23,12,1.6,1.5,0,4),
 piece('Aura','collier',3,152,3,20,22,2.5,1.6,118,0),
]
export const isOpenwork=p=>p.shape===3||p.shape===4
export const isSmooth=p=>p.shape===6
export const multi=p=>p.shape<5
export const palettes=['#e6e5f0','#e4bc7c','#33333d','#ff4ca4','#9d9cdb']
export const defaults={tipRound:0,rail:0,edge:0,pose:'flat',profile:'chamfer',angle:45,alternate:0,tipWidth:21,pins:7,neck:.8,gap:3,standColor:'#535269',accent:'#ff53a8',partMode:'series'}
presets.push(
 {...piece('Impact','bracelet',0,66,4,36,12,1.4,8,0,0),profile:'chamfer',body:'#252631',decoration:'#dbddec',alternate:3},
 {...piece('Zénith','collier',5,144,11,17,1,1,22,105,3),profile:'round',pose:'feet',body:'#272835',decoration:'#ff4ca4'},
 {...piece('Orbit','bracelet',2,65,4,28,20,1.6,4,0,4),profile:'round',pose:'stand',body:'#242530',decoration:'#ada4fe'},
 {...piece('Onde','collier',6,145,13,16,1,0,0,111,0),pose:'feet',profile:'round',body:'#d8deea'},
 {...piece('Fracture','bracelet',1,68,4,42,18,2,6,0,3),profile:'chamfer',body:'#29272e',decoration:'#f64f9c'}
)
function studioClearance(p){
 const heights=new Map()
 let max=0
 for(const a of p.layers||[]){
  const mount=a.disposition==='between'||a.anchor==='body'?0:heights.get(a.parent)||0
  let h=mount
  if(a.enabled&&a.use!=='mask'&&a.use!=='cut'){
   h=a.anchor==='through'?0:a.anchor==='inside'?Math.max(0,Math.min(a.start,p.t)+a.h-p.t):mount+Math.max(0,a.h+(a.use==='part'?0:Math.min(0,a.radial)))
   if(a.use==='part')h+=a.size*a.size/(8*(p.d/2+p.t))
  }
  heights.set(a.id,h);max=Math.max(max,h)
 }
 return max
}
export function plateau(p){
 const r=p.d/2
 return p.pose==='feet'?Math.sqrt(r*r-p.open*p.open/4):p.pose==='stand'?r+p.t+(isSmooth(p)?0:p.h)+p.gap+6+studioClearance(p):0
}
export function place(p,x,y,z,shade=1){
 if(p.pose==='flat')return [x,y,z,shade]
 const r=p.d/2
 if(p.pose==='stand'){x=-x;y=-y}
 if(p.pose==='feet'&&y>0){
  // Sample the lower arc by its inside height. Across each section all
  // radii end on the same horizontal plane, with the exact requested gap.
  const rho=Math.hypot(x,y)
  const y0=y*r/rho
  x=Math.sign(x)*Math.sqrt(Math.max(0,rho*rho-y0*y0))
  y=y0
 }
 return [x,z-p.w/2,Math.max(0,plateau(p)-y),shade]
}
export function renderColor(p,role){
 if(role>=7){
  let a=p.layers[role-7]
  if(a.use==='join'){
   while(a&&['join','cut','mask'].includes(a.use))a=p.layers.find(q=>q.id===a.parent)
   return a?.color||p.body
  }
  return a.color
 }
 return [p.body,p.decoration,p.accent,p.standColor,p.body,'#cea78e','#ff692d'][role]
}
export function printableRelief(p){
 if(p.expert||p.pose!=='flat'||p.profile==='legacy'||p.shape>2)return p.h
 return Math.max(.1,Math.floor(10*(p.w/2-.2)/(Math.tan(p.angle*Math.PI/180)*(p.profile==='round'?Math.PI/2:1)))/10)
}
export function limits(p){
 const collar=p.type==='collier', lace=isOpenwork(p)
 const d=collar?[100,210,.5]:[40,100,.5]
 const min=p.pose==='feet'?Math.max(10,Math.floor(p.d*.27)):0
 const open=collar?[Math.max(min,30),Math.floor(.97*p.d),1]:[min,Math.floor(.94*p.d),1]
 const span=(Math.PI*2-2*Math.asin(Math.min(open[1],p.open)/p.d))*(p.d/2+p.t)
 const minPitch=lace?10:5
 const n=[Math.max(4,Math.ceil(span/(p.d/2+p.t)/.96)),Math.min(64,Math.floor(span/minPitch)),1]
 const pitch=span/Math.min(n[1],Math.max(n[0],p.n))
 const g=[.2,Math.min(12, Math.floor(10*(pitch-(lace?9.5:4.5)))/10),.1]
 return {d:[d[0],d[1],.01],edge:[0,Math.floor(Math.min(p.t*.48,p.w*.46)*100)/100,.01],t:[1.5,22,.01],w:[lace?12:6,85,.01],n,g,h:[.5,lace?7:p.shape===5?38:18,.1],open,
  angle:[30,70,1],tipWidth:[6,Math.min(60,Math.floor(span*.45)),.5],pins:[3,17,1],neck:[.5,1.8,.1],gap:[2,8,.5],alternate:[0,8,1]}
}
export function normalize(raw){
 const p={...defaults,...raw,expert:raw.expert===true}
 if(!['flat','feet','stand'].includes(p.pose))p.pose='flat'
 if(!['legacy','round','chamfer','concave','double'].includes(p.profile))p.profile='chamfer'
 if(!raw.profile&&raw.name&&presets.slice(0,6).some(q=>q.name===raw.name))p.profile='legacy'
 if(!['series','each'].includes(p.partMode))p.partMode='series'
 if(!['bracelet','collier'].includes(p.type))p.type='bracelet'
 if(!Number.isInteger(p.shape)||!motifs[p.shape])p.shape=0
 if(!Number.isInteger(p.color)||p.color<0||p.color>4)p.color=0
 for(const key of ['body','decoration','accent','standColor']){
  if(typeof p[key]!=='string'||!/^#[0-9a-f]{6}$/i.test(p[key]))p[key]=defaults[key]||palettes[p.color]
 }
 for(const key of ['d','t','open','w','n','g','h','edge','angle','tipWidth','pins','neck','gap','alternate']){
  let [min,max,step]=limits(p)[key]
  if(p.expert){
   const openMin=p.type==='collier'?Math.min(30,Math.max(0,p.d-.01)):p.pose==='feet'?1:0
   const valid={d:[1,Infinity],w:[isOpenwork(p)?6:1,Infinity],t:[.1,Infinity],open:[openMin,Math.max(0,p.d-.01)],edge:[0,Math.min(p.t,p.w)*.499],angle:[.1,89.9],h:[.01,Infinity],g:[0,Math.max(0,(Math.PI*2-2*Math.asin(p.open/p.d))*(p.d/2+p.t)/p.n-.1)],n:[1,512],pins:[1,512],gap:[0,Infinity],neck:[.01,Infinity],alternate:[0,512]}
   if(valid[key])[min,max]=valid[key]
   if(!['n','pins','alternate'].includes(key))step=.01
  }
  const x=Number.isFinite(p[key])?p[key]:min
  if(p.expert&&['d','t'].includes(key)&&x>16000)throw Error('Circonférence excessive pour le maillage.')
  p[key]=+Math.max(min,Math.min(max,Math.round(x/step)*step)).toFixed(2)
 }
 p.tipRound=Math.min(p.w/2,Math.max(0,Number(p.tipRound)||0))
 p.rail=p.rail?Math.min(p.w*.32,Math.max(.5,Number(p.rail)||0)):0
 return p
}
const TAU=2*Math.PI
const lerp=(a,b,f)=>a+(b-a)*f
// The same indexed triangles drive the viewer, volume computation and STL.
// Outer surface in (arc length, height), mirrored at the inner radius.
// Only free edges are capped. This also forms the internal walls of all cutouts.
export function build(raw,split=false){
 const p=normalize(raw), {d,t,w,n,g,open,shape}=p
 const h=isSmooth(p)?0:Math.min(p.h,printableRelief(p))
 const layers=[],outer=[],inner=[],divider=[],roles=[]
 let cell=0
 const edgeFall=p.pose==='flat'&&p.profile!=='legacy'?Math.min(1,1/Math.tan(p.angle*Math.PI/180)):1
 const r=d/2, R=r+t, angle=2*Math.asin(open/d), span=TAU-angle, step=span*R/n
 const verts=[], faces=[], keys=new Map(), edges=new Map()
 const ch=shape===6?p.edge:Math.min(.38,t*.18,w*.045)
 const start=Math.PI/2+angle/2
 const intervals=span*R
 const unit=R*Math.min(.039,Math.sqrt(.11/R))
 function vertex(s,z,depth,ao=1){
  if(!open&&s>=intervals-1e-6)s-=intervals
  const key=Math.round(s*1e6)+':'+Math.round(z*1e6+.00001)
  if(keys.has(key))return keys.get(key)
  // Shorten both ends towards the corners, keeping the nominal bore and opening.
  const rd=open?p.tipRound:0
  const dy=Math.max(0,rd-Math.min(z,w-z))
  const trim=rd-Math.sqrt(Math.max(0,rd*rd-dy*dy))
  const k=verts.length, a=start+(trim+s*(1-2*trim/intervals))/R, cs=Math.cos(a),sn=Math.sin(a)
  const inset=shape!==6&&p.edge===0?0:Math.max(0,ch-Math.min(z,w-z))
  const curved=shape>=5&&p.profile==='round'
  const roll=curved?t*.5*(1-Math.sqrt(Math.max(0,1-(2*z/w-1)**2)))*.996:0
  const fillet=curved&&ch>0?ch-Math.sqrt(Math.max(0,ch*ch-inset*inset)):
   p.profile==='concave'?Math.sqrt(Math.max(0,ch*ch-(ch-inset)**2)):
   p.profile==='double'?(inset<=ch/2?inset*.55:.275*ch+(inset-ch/2)*1.45):inset
  const ui=shape===6?fillet:curved?roll:inset*edgeFall
  const uo=shape===6?fillet:curved?roll:p.profile==='legacy'?inset:0
  const radius=R-uo
  const pt=(a,shade)=>place(p,a*cs,a*sn,z,shade)
  const basePt=pt(radius,ao)
  const raised=depth>1e-8?pt(radius+depth,ao):basePt
  const core=pt(r+ui,.88)
  outer[k]=raised;divider[k]=basePt;inner[k]=core
  verts.push(raised,core)
  keys.set(key,k)
  return k
 }
 function edge(a,b){
  const k=Math.min(a,b)*1000000+Math.max(a,b)
  if(!edges.delete(k))edges.set(k,[a,b,cell])
 }
 function triangle(a,b,c){
  if(a===b||b===c||a===c)return
  const raised=outer[a]!==divider[a]||outer[b]!==divider[b]||outer[c]!==divider[c]
  const col=raised?(p.alternate>=2&&cell%p.alternate===0?2:1):0
  roles.push(col,0)
  if(split){
   ;(layers[0]??=[]).push([a,b,c])
   if(raised)(layers[p.partMode==='each'?cell+1:col]??=[]).push([a,b,c])
  }
  faces.push([a,b,c],[a+1,c+1,b+1])
  edge(a,b);edge(b,c);edge(c,a)
 }
 function strip(A,B){
  for(let j=0;j<A.length-1;j++){
   triangle(A[j],B[j],B[j+1]);triangle(A[j],B[j+1],A[j+1])
  }
 }
 // Matched cross-sections, including coincident points at the tips of openings.
 function loft(from,to){
  const length=Math.max(...to.map((row,i)=>Math.abs(row[0]-from[i][0])))
  const count=Math.max(1,Math.ceil(length/(shape===1?.60*unit:unit)))
  let a=from.map(v=>vertex(...v))
  for(let k=1;k<=count;k++){
   const f=k/count
   const b=k===count?to.map(v=>vertex(...v)):to.map((v,i)=>vertex(...v.map((q,j)=>lerp(from[i][j],q,f))))
   strip(a,b);a=b
  }
 }
 function series(sections){
  for(let i=1;i<sections.length;i++)loft(sections[i-1],sections[i])
 }
 if(shape>=5){
  const mid=intervals/2, extent=p.tipWidth/2
  const columns=[0,mid-extent,mid-.3,mid+.3,mid+extent,intervals]
  const fillets=Array.from({length:10},(_,i)=>ch*(1-Math.cos(i*Math.PI/18)))
  let zs=shape===6&&p.profile==='double'?[0,ch/2,ch,w/2,w-ch,w-ch/2,w]:shape===6&&['round','concave'].includes(p.profile)?[...fillets,...fillets.map(z=>w-z),w*.5]:p.profile==='round'?Array.from({length:41},(_,j)=>w*(1-Math.cos(Math.PI*j/40))/2):[0,ch,w*.5,w-ch,w]; zs=[...new Set(zs.map(z=>Math.round(z*1e6)/1e6))].sort((a,b)=>a-b); if(zs.length<2)zs=[0,w]
  const band=Math.min(w*.41,extent)
  const ends=open&&p.tipRound?Array.from({length:13},(_,i)=>p.tipRound*(1-Math.cos(i*Math.PI/24))).flatMap(z=>[z,w-z]):[]
  const heights=[...new Set([...ends,...zs,w/2-band,w/2-.3,w/2+.3,w/2+band].map(z=>Math.round(z*1e6)/1e6))].sort((a,b)=>a-b)
  let last
  for(let i=1;i<columns.length;i++){
   let l=columns[i-1],rr=columns[i]
   const count=Math.ceil((rr-l)/(i===2||i===4?Math.min(unit,1):unit))
   for(let j=i===1?0:1;j<=count;j++){
    const s=lerp(l,rr,j/count)
    const col=heights.map(z=>{
     const dx=Math.abs(s-mid),dz=Math.abs(z-w*.5)
     const f=Math.max(0,Math.min(1,(extent-dx)/(extent-.3),(band-dz)/(band-.3)))
     const height=p.profile==='round'?h*Math.max(0,1-Math.hypot(Math.max(0,dx-.3)/(extent-.3),Math.max(0,dz-.3)/(band-.3))):h*f
     return vertex(s,z,height)
    })
    if(last)strip(last,col)
    last=col
   }
  }
 }else for(let i=0;i<n;i++){
  cell=i
  const origin=step*i
  const arc=(x)=>origin+g/2+x*(step-g)
  const W=step-g
  if(shape<=2){
   // A narrow recessed valley separates successive gems. At zero gap
   // adjacent profiles share their foot, without an extra internal cap.
   const jewel=shape===0
   function col(x,levels,heights,occlusion){
    const s=arc(x)
    return levels.map((y,j)=>{
     let offset=0
     if(shape===1){
      let taper=open?Math.min(1,s/step,(intervals-s)/step):1
      if(p.profile==='legacy'||p.pose!=='flat')offset=(1-2*Math.abs(y-.5))*.6*step*taper
      else{
       const tan=Math.tan(p.angle*Math.PI/180)
       const lip=Math.min(w*.5-.005,Math.max(ch+.035,h*tan*(p.profile==='round'?Math.PI/2:1)))
       const reach=Math.min(.60*step,.94*(w*.5-lip)/tan*R/(R+h))
       offset=Math.max(0,1-Math.abs(y-.5)*w/(w*.5-lip))*reach*taper
      }
     }
     return [s+offset,y*w,heights[j]*h,occlusion]
    })
   }
   const y=ch/w
   const u=Math.min(.228,Math.max(y+.025,1.35/w))
   const base=jewel?[0,y,.09,.46,.54,.91,1-y,1]:[0,y,u*.85,u,1-u,1-u*.85,1-y,1]
   const zero=base.map(()=>0)
   const gap=(x)=>col(x,base,zero,.53)
   const foot=(x)=>col(x,base,zero,.65)
   const sections=[foot(0)]
   if(g>0)sections.unshift(gap(-g/(2*W)))
   if(p.profile!=='legacy'){
    // A sine fillet is lengthened so its maximum radial derivative is
    // no greater than cot(angle).
    const round=p.profile==='round'
    const ramp=Math.min(w*.5-.005,h*Math.tan(p.angle*Math.PI/180)*(round?Math.PI/2:1))
    let ztop=Math.max(ch+.035,ramp)
    if(jewel&&!round){
     const reach=Math.min(w*.71,Math.max(h*Math.tan(p.angle*Math.PI/180),w*.32+ramp*.65))
     function facet(x,peak,root){
      const tip=peak===0?.65:peak
      const end=(tip-root)*reach/w
      const sharp=[0,end,.5,1-end,1]
      const heights=[root,peak,peak,peak,root]
      return col(x,sharp,heights,peak===0?.6:peak<1?.89:1)
     }
     const part=[facet(0,0,0),facet(.048,.65,0),facet(.49,1,.80),facet(.51,1,.80),facet(.952,.65,0),facet(1,0,0)]
     if(g>0)part.unshift(facet(-g/(2*W),0,0)),part.push(facet(1+g/(2*W),0,0))
     series(part)
     continue
    }
    const k=round?10:4
    const bands=[0,...Array.from({length:k+1},(_,i)=>(ch+(ztop-ch)*i/k)/w)]
    const levels=[...bands,.5,...bands.map(x=>1-x).reverse()]
    const profile=x=>{
     const edge=Math.min(x,1-x)
     const lift=jewel?Math.min(1,edge/.488):Math.min(1,edge/Math.min(.22,1.5/W))
     let heights=levels.map(y=>{
      const v=Math.min(1,Math.min(y,1-y)*w/ztop)
      const amp=round?Math.sin(v*Math.PI/2):v
      return (round?Math.sin(lift*Math.PI/2):lift)*amp
     })
     if(jewel)heights=heights.map((value,i)=>value*(1-.52*Math.abs(2*levels[i]-1)))
     return col(x,levels,heights,.66+.34*lift)
    }
    const b=jewel?.488:Math.min(.22,1.5/W)
    const xs=round?[0,b*.25,b*.5,b*.75,b,1-b,1-b*.75,1-b*.5,1-b*.25,1]:[0,b,1-b,1]
    if(g>0)xs.unshift(-g/(2*W)),xs.push(1+g/(2*W))
    const part=xs.map(x=>x<0||x>1?col(x,levels,levels.map(()=>0),.64):profile(x))
    if(shape===1)for(let j=levels.length-2;j>=0;j--){
     const travel=levels[j+1]===.5||levels[j]===.5?
       (p.pose==='flat'?Math.min(.6*step,.94*(w*.5-ztop)/Math.tan(p.angle*Math.PI/180)*R/(R+h)):.6*step*2*(levels[j+1]-levels[j])):
       (p.pose==='flat'?0:.6*step*2*(levels[j+1]-levels[j]))
     const count=Math.max(1,Math.ceil(travel/(.38*unit)))
     for(const rows of part){
      const samples=Array.from({length:count-1},(_,k)=>rows[j].map((v,l)=>lerp(v,rows[j+1][l],(k+1)/count)))
      rows.splice(j+1,0,...samples)
     }
    }
    series(part)
    continue
   }
   if(jewel){
    // Facets cut into a raised rhombus, with a slim bevel around the girdle.
    const tip=[0,y,.09,.478,.522,.91,1-y,1]
    const spine=[0,y,.09,.185,.815,.91,1-y,1]
    let a=[0,.006,.64-.388*1.48,.64,.64,.64-.388*1.48,.006,0]
    let c=[.79,.8,1-.095*1.48,1,1,1-.095*1.48,.8,.79]
    sections.push(col(.058,tip,a,.86),col(.49,spine,c,1),
      col(.51,spine,c,1),col(.942,tip,a,.86))
   }else{
    const b=Math.min(.18,1.45/W)
    const z=[0,y,u*.85,u,1-u,1-u*.85,1-y,1]
    const lower=[0,.24,.68,.74,.74,.68,.24,0]
    const upper=[0,.39,.91,1,1,.91,.39,0]
    sections.push(col(b*.5,z,lower,.86),col(b,z,upper,1),col(1-b,z,upper,1),col(1-b*.5,z,lower,.86))
   }
   sections.push(foot(1))
   if(g>0)sections.push(gap(1+g/(2*W)))
   if(shape===1){
    // True chevron apex and extra samples across the slanted arcs. This
    // limits the chord error of the bore even for a sparse pattern.
    for(const rows of sections){
     const center=rows[3].map((v,j)=>lerp(v,rows[4][j],.5))
     const k=1-2*Math.abs(.5-rows[3][1]/w)
     const s=rows[0][0]
     const taper=open?Math.min(1,s/step,(intervals-s)/step):1
     center[0]+=(1-k)*.6*step*taper
     rows.splice(4,0,center)
    }
    for(let j=7;j>=0;j--){
     const upper=u
     const maxRise=[y,upper*.85-y,.15*upper,.5-upper]
     const count=Math.ceil(maxRise[Math.min(j,7-j)]*1.2*step/(.38*unit))
     if(count<=1)continue
     for(const rows of sections){
      const samples=Array.from({length:count-1},(_,k)=>rows[j].map((v,l)=>lerp(v,rows[j+1][l],(k+1)/count)))
      rows.splice(j+1,0,...samples)
     }
    }
   }
   series(sections)
  }else{
   // Opposing triangular voids for a truss, or one hexagonal window per cell.
   const truss=shape===3
   const rail=p.rail||Math.max(1.7,Math.min(3.6,w*.114)), v=w-2*rail
   const side=Math.min(.11,1.35/W)
   const xs=truss?[0,.037,.077,.18,.38,.5,.62,.82,.923,.963,1]:[0,.05,.106,.315,.5,.685,.894,.95,1]
   if(g>0)xs.unshift(-g/(2*W)),xs.push(1+g/(2*W))
   const bands=[[],[],[],[]]
   for(const x of xs){
    const f=Math.min(x,1-x), s=arc(x)
    const phase=Math.min(1,Math.max(0,f/side)),lift=p.profile==='round'?Math.sin(phase*Math.PI/2):phase
    const shade=.73+.27*lift, amp=h*lift
    const mk=(z,d=1)=>{
     let depth=d*amp
     if(p.profile!=='legacy'){
      const round=p.profile==='round'
      const q=Math.min(1,Math.min(z,w-z)/(h*Math.tan(p.angle*Math.PI/180)*(round?Math.PI/2:1)))
      depth=amp*(round?Math.sin(q*Math.PI/2):q)
     }
     return [s,z,depth,shade]
    }
    const b=Math.min(1,Math.max(0,(f-.18)/.32))*.36
    const k=truss?Math.max(0,Math.min((f-.037)/.04,(.38-f)/.303))*.375:
          Math.max(0,Math.min(1,(f-.106)/.209))*.5
    const low=rail+v*(.5-k), high=rail+v*(.5+k)
    const lower=[mk(0,.35),mk(ch,.84),mk(rail)]
    const upper=[mk(w-rail),mk(w-ch,.84),mk(w,.35)]
    if(truss){
     bands[0].push(lower)
     bands[1].push([mk(rail+b*v),mk(low)])
     bands[2].push([mk(high),mk(w-rail-b*v)])
     bands[3].push(upper)
    }else{
     bands[0].push([...lower,mk(low)])
     bands[1].push([mk(high),...upper])
    }
   }
   bands.forEach(series)
  }
 }
 const seam=new Map()
 function joint(a){
  if(divider[a]===outer[a])return a
  if(!seam.has(a)){seam.set(a,verts.length);verts.push(divider[a])}
  return seam.get(a)
 }
 for(const [a,b,i] of edges.values()){
  const x=joint(a),y=joint(b)
  const type=p.alternate>=2&&i%p.alternate===0?2:1
  if(a!==x){faces.push([b,a,x]);roles.push(type)}
  if(b!==y){faces.push([b,x,y]);roles.push(type)}
  faces.push([y,x,a+1],[y,a+1,b+1]);roles.push(0,0)
 }
 const parts=[]
 if(split){
  parts.push(layer(layers[0],divider,inner,0))
  for(let i=1;i<layers.length;i++)if(layers[i]?.length){
   const role=p.partMode==='each'?(p.alternate>=2&&(i-1)%p.alternate===0?2:1):i
   parts.push(layer(layers[i],outer,divider,role))
  }
 }
 return finish(verts,faces,{p,roles,parts,rad:R+h,step,actualH:h,coreEnd:outer.length})
}
export function inspect(mesh){
 const {faces,verts,volume,normals}=mesh, edges=new Set()
 if(!(volume>0)||!normals.every(v=>v.every(Number.isFinite)))return false
 for(const f of faces)for(let j=0;j<3;j++){
  const a=f[j],b=f[(j+1)%3]
  if(edges.has(a*verts.length+b))return false
  edges.add(a*verts.length+b)
 }
 for(const id of edges){
  const i=Math.floor(id/verts.length),j=id%verts.length
  if(!edges.has(j*verts.length+i))return false
 }
 return true
}
export function stl(mesh){
 const {faces,verts,normals}=mesh
 const buf=new ArrayBuffer(84+50*faces.length),dv=new DataView(buf)
 new Uint8Array(buf).set(new TextEncoder().encode('RAVE MASS V8.04 | ERS115 | STL binary | mm | Z up'))
 dv.setUint32(80,faces.length,true)
 let i=84
 for(let k=0;k<faces.length;k++){
  const f=faces[k]
  for(const vec of [normals[k],verts[f[0]],verts[f[1]],verts[f[2]]])
   for(let j=0;j<3;j++,i+=4)dv.setFloat32(i,vec[j],true)
  i+=2
 }
 return new Uint8Array(buf)
}
