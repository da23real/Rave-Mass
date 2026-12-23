import {plateau} from './geometry.mjs'
import {home,paintModel,frame,initialView,unroll,orbitCamera} from './studio.mjs'
import {serializeLocalFonts} from './profiles.mjs'
import {icon} from './icons.mjs'
const $=id=>document.getElementById(id)
const view=$('view'), canvas=$('model'), floor=$('ground'), scene=$('scene')
let selectionMap
let c={...home},mesh,timer,raf,version=0,worker,pending,waiting=false,flat2d=false,unrolled,unrolledSource
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
function viewMesh(){
 if(!flat2d||mesh.review)return mesh
 if(unrolledSource!==mesh||unrolled.p!==mesh.p){unrolled=unroll(mesh);unrolledSource=mesh}
 return unrolled
}
function precise(seq,w,h,frac){
 const scale=Math.min(2.2,Math.sqrt(2350000/(w*h)))
 const task={seq,p:mesh.p,masks:mesh.masks,review:mesh.exact?{...mesh,layout:undefined}:null,reference:mesh.reference,warn:mesh.warn,c:{...c},w:Math.round(w*scale),h:Math.round(h*scale),frac,wire:false,flat2d:flat2d&&!mesh.review,fonts:serializeLocalFonts().filter(f=>mesh.p.layers?.some(a=>a.font===f.id))}
 if(!worker){
  canvas.width=task.w;canvas.height=task.h
  paintModel(canvas,viewMesh(),c,false,false,frac)
  return
 }
 if(waiting){pending=task;return}
 worker.postMessage(task);waiting=true
}
try{
 worker=new Worker(new URL('./polish.mjs',import.meta.url),{type:'module'})
 worker.onmessage=({data:{seq,pixels,w,h}})=>{
  if(seq===version){
   canvas.width=w;canvas.height=h
   canvas.getContext('2d').putImageData(new ImageData(pixels,w,h),0,0)
  }
  waiting=false
  if(pending&&pending.seq===version){worker.postMessage(pending);waiting=true}
  pending=null
 }
 worker.onerror=()=>{worker?.terminate();worker=null;refresh()}
}catch{worker=null}
function underlay(w,h,frac){
 const scale=Math.min(2,window.devicePixelRatio||1)
 floor.width=Math.round(w*scale);floor.height=Math.round(h*scale)
 const ctx=floor.getContext('2d')
 ctx.scale(scale,scale)
 if(flat2d){ctx.clearRect(0,0,w,h);return}
 const {X,Y,Z,sc,project,diam}=frame(mesh,c,w,h,frac)
 const z=0
 const elevation=Math.asin(clamp(Z[2],-1,1))
 if(Math.abs(elevation)>.04){
  ctx.strokeStyle='rgba(185,183,212,'+Math.min(.10,Math.abs(elevation)*.28)+')'
  ctx.lineWidth=.85
  let step=10
  while(sc*step<32)step*=2
  while(sc*step>85)step/=2
  const sz=c.perspective?mesh.rad*4:(Math.max(w,h)*1.8/sc)
  ctx.beginPath()
  for(let i=-Math.floor(sz/step);i<=sz/step;i++){
   const j=i*step
   ctx.moveTo(...project(j,-sz,z));ctx.lineTo(...project(j,sz,z))
   ctx.moveTo(...project(-sz,j,z));ctx.lineTo(...project(sz,j,z))
  }
  ctx.stroke()
 }
 // Translucent print bed with the memorised limit and red overflow footprint.
 let bedPrefs=null
 try{bedPrefs=JSON.parse(localStorage.getItem('facette.bed'))}catch{}
 if(bedPrefs?.limit&&(!$('printPage').hidden||mesh.review)){
  const [ox,oy]=mesh.printCenter||mesh.min.map((v,i)=>v+mesh.size[i]/2)
  const half=bedPrefs.size/2,dy=(bedPrefs.depth||bedPrefs.size)/2,margin=bedPrefs.margin
  const usable=Math.max(0,half-margin),uy=Math.max(0,dy-margin)
  const poly=pts=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(...project(x+ox,y+oy,z)):ctx.moveTo(...project(x+ox,y+oy,z)));ctx.closePath()}
  poly([[-half,-dy],[half,-dy],[half,dy],[-half,dy]])
  ctx.fillStyle='rgba(120,150,210,.09)';ctx.fill()
  ctx.strokeStyle='rgba(165,195,255,.42)';ctx.lineWidth=1.2;ctx.stroke()
  if(margin>0){
   poly([[-usable,-uy],[usable,-uy],[usable,uy],[-usable,uy]])
   ctx.setLineDash([5,4]);ctx.strokeStyle='rgba(165,195,255,.26)';ctx.lineWidth=1;ctx.stroke();ctx.setLineDash([])
  }
  const [sx,sy]=mesh.printSize||mesh.size,overflow=sx>2*usable+.001||sy>2*uy+.001
  const fx=sx/2,fy=sy/2
  poly([[-fx,-fy],[fx,-fy],[fx,fy],[-fx,fy]])
  ctx.fillStyle='rgba(255,70,85,.35)'
  if(overflow){const x=Math.min(fx,usable),y=Math.min(fy,uy)
   for(const [a,b,c,d] of [[-fx,-fy,-x,fy],[x,-fy,fx,fy],[-x,-fy,x,-y],[-x,y,x,fy]]){
    poly([[a,b],[c,b],[c,d],[a,d]]);ctx.fill()
   }
   poly([[-fx,-fy],[fx,-fy],[fx,fy],[-fx,fy]])
  }
  ctx.strokeStyle=overflow?'rgba(255,86,100,.95)':'rgba(110,225,160,.55)';ctx.lineWidth=overflow?1.8:1.1;ctx.stroke()
 }
 const roll=Math.atan2(-X[1],X[0])
 const [x,y]=project(0,0,z)
 ctx.save()
 ctx.translate(x,y)
 ctx.rotate(-roll)
 ctx.scale(mesh.p.pose==='flat'?1:.86,Math.max(.085,Math.abs(Math.sin(elevation))*(mesh.p.pose==='flat'?.9:.4)))
 const grad=ctx.createRadialGradient(0,0,diam*.06,0,0,diam*.68)
 grad.addColorStop(0,'rgba(4,3,7,.17)')
 grad.addColorStop(.52,'rgba(6,5,11,.52)')
 grad.addColorStop(.64,'rgba(6,5,11,.72)')
 grad.addColorStop(.80,'rgba(6,5,11,.20)')
 grad.addColorStop(1,'rgba(7,6,9,0)')
 ctx.fillStyle=grad;ctx.fillRect(-diam,-diam,2*diam,2*diam)
 ctx.restore()
 let items=['X','Y','Z'].map((l,i)=>({x:50+X[i]*34,y:50-Y[i]*34,z:Z[i],l,color:['#f37987','#85d99a','#78acff'][i]})).sort((a,b)=>a.z-b.z)
 const lines=items.map(o=>'<path d="M50 50L'+o.x+' '+o.y+'" stroke="'+o.color+'" stroke-width="1.85"/><path d="M50 50L'+(100-o.x)+' '+(100-o.y)+'" stroke="'+o.color+'" opacity=".38" stroke-width="1.6"/><circle cx="'+(100-o.x)+'" cy="'+(100-o.y)+'" r="3.3" stroke="'+o.color+'" fill="#25252e" stroke-width="1.4" opacity=".8"/>').join('')
 const buttons=items.map(o=>'<g data-ax="'+o.l+'"><circle cx="'+o.x+'" cy="'+o.y+'" r="9.4" fill="'+o.color+'"/><text x="'+o.x+'" y="'+(o.y+4.3)+'" fill="#17171d" text-anchor="middle">'+o.l+'</text></g>').join('')
 $('axis').innerHTML='<svg viewBox="0 0 100 100">'+lines+'<circle cx="50" cy="50" r="3.8" fill="#cccbd6"/>'+buttons+'</svg>'
}
function draw(){
 raf=null
 if(!mesh)return
 const w=view.clientWidth,h=view.clientHeight
 if(!w||!h)return
 const frac=w<600?.83:.742
 c.fit=clamp(1-(w<610?121:161)/h,.54,.8)
 const s=Math.min(1.15,Math.sqrt(465000/(w*h)))
 canvas.width=Math.round(w*s);canvas.height=Math.round(h*s)
 selectionMap=paintModel(canvas,viewMesh(),c,true,false,frac);underlay(w,h,frac)
 $('zoom').textContent=Math.round(c.zoom*100)+' %'
 $('minus').disabled=c.zoom<=.3;$('plus').disabled=c.zoom>=4
 const seq=version
 timer=setTimeout(()=>precise(seq,w,h,frac),140)
}
export function refresh(m,reset=false){
 if(m)mesh=m
 $('unfold').disabled=!!mesh?.review
 if(mesh?.review&&flat2d){flat2d=false;c=savedCamera||{...home};savedCamera=null;setLabel('3D');reset=false}
 if(reset){flat2d=false;c={...initialView(mesh.p,mesh.reference),q:null};setLabel('3D')}
 version++;clearTimeout(timer)
 if(!raf)raf=requestAnimationFrame(draw)
}
const views={
 '3D':{...home,q:null},
 '2D déplié à plat':{az:0,el:0,roll:0,perspective:false,q:null},
 'Dessus':{az:0,el:Math.PI/2,roll:0,perspective:false,q:null},
 'Face':{az:0,el:0,roll:0,perspective:false,q:null},
 'Profil':{az:Math.PI/2,el:0,roll:0,perspective:false,q:null},
 'Isométrique':{az:.7854,el:.61548,roll:0,perspective:false,q:null},
 'Dessous':{az:0,el:-Math.PI/2,roll:0,perspective:false,q:null}
}
let savedCamera=null,viewLabel='3D'
function setLabel(name){
 viewLabel=name
 $('viewBtn').setAttribute('aria-pressed',String(!flat2d))
 $('unfold').setAttribute('aria-pressed',String(flat2d))
 for(const el of $('menu').children)el.classList.toggle('selected',el.dataset.view===name)
 $('axis').hidden=flat2d
 $('ground').hidden=flat2d
}
function changeView(key){
 if(key==='3D'&&flat2d&&savedCamera){flat2d=false;c=savedCamera;savedCamera=null}
 else if(key==='3D'){flat2d=false;Object.assign(c,initialView(mesh.p,mesh.reference),{x:0,y:0,zoom:1,q:null})}
 else if(key==='2D déplié à plat'){if(!flat2d)savedCamera=structuredClone(c);flat2d=true;Object.assign(c,{az:0,el:Math.PI/2,roll:0,perspective:false,x:0,y:0,zoom:1,q:null})}
 else{flat2d=false;Object.assign(c,views[key],{x:0,y:0,zoom:1,q:null})}
 setLabel(key);refresh()
}
function toggleMenu(show){$('menu').hidden=!show;$('viewBtn').setAttribute('aria-expanded',show)}
for(const name of Object.keys(views)){
 const btn=document.createElement('button')
 btn.dataset.view=name;btn.textContent=name;btn.onclick=()=>{changeView(name);toggleMenu(false)};$('menu').append(btn)
}
$('viewBtn').onclick=()=>changeView('3D')
$('unfold').onclick=()=>{if(mesh.review)return;changeView('2D déplié à plat')}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.drop'))toggleMenu(false)})
$('axis').onclick=e=>{
 const ax=e.target.closest('g')?.dataset.ax
 if(ax)changeView(({X:'Profil',Y:'Face',Z:'Dessus'})[ax])
}
function zoom(f){c.zoom=clamp(f,.3,4);refresh()}
$('plus').onclick=()=>zoom(c.zoom+.15)
$('minus').onclick=()=>zoom(c.zoom-.15)
$('zoom').onclick=()=>{c.x=c.y=0;zoom(1)}
$('center').onclick=()=>changeView(flat2d?'2D déplié à plat':'3D')
function expand(){
 const large=scene.classList.toggle('large')
 $('expand').innerHTML=icon(large?'closeview':'expand')
 $('expand').title=large?'Réduire l’aperçu (Échap)':'Agrandir l’aperçu'
 $('expand').setAttribute('aria-label',$('expand').title)
}
$('expand').onclick=expand
document.addEventListener('keydown',e=>{if(e.key==='Escape'){
 if(!$('menu').hidden)toggleMenu(false)
 else if(scene.classList.contains('large'))expand()
}})
function orbit(x,y,twist=0){
 orbitCamera(c,x,y,twist)
 setLabel(c.perspective?'3D':'Orthographique')
 refresh()
}
const pts=new Map()
view.oncontextmenu=e=>e.preventDefault()
view.ondblclick=()=>changeView(flat2d?'2D déplié à plat':'3D')
view.onpointerdown=e=>{
 view.setPointerCapture(e.pointerId)
 pts.set(e.pointerId,{fromX:e.clientX,fromY:e.clientY,x:e.clientX,y:e.clientY,pan:flat2d||e.button===2||e.button===1||e.shiftKey})
}
view.onpointermove=e=>{
 const a=pts.get(e.pointerId);if(!a)return
 const x=e.clientX,y=e.clientY
 if(pts.size===2){
  const b=[...pts.values()].find(p=>p!==a)
  const dist=Math.hypot(a.x-b.x,a.y-b.y)
  if(dist>1)zoom(c.zoom*Math.hypot(x-b.x,y-b.y)/dist)
 }else if(a.pan){
  c.x=clamp(c.x+(x-a.x)/view.clientWidth,-.55,.55)
  c.y=clamp(c.y+(y-a.y)/view.clientHeight,-.55,.55)
  refresh()
 }else{
  const r=view.getBoundingClientRect(),u=(a.x-r.left-r.width/2)/r.width,v=(a.y-r.top-r.height/2)/r.height
  const dx=x-a.x,dy=y-a.y,turn=(v*dx-u*dy)*.014
  orbit(e.altKey?0:dx,e.altKey?0:dy,e.altKey?dx*.01:turn)
 }
 a.x=x;a.y=y
}
view.onpointercancel=view.onlostpointercapture=e=>pts.delete(e.pointerId)
view.onpointerup=e=>{
 const a=pts.get(e.pointerId)
 if(a&&(flat2d||!a.pan)&&pts.size===1&&selectionMap?.hit&&Math.hypot(e.clientX-a.fromX,e.clientY-a.fromY)<4){
  const r=view.getBoundingClientRect(),m=selectionMap
  const idx=m.hit[Math.floor((e.clientY-r.top)*m.height/r.height)*m.width+Math.floor((e.clientX-r.left)*m.width/r.width)]
  if(idx>=7)view.dispatchEvent(new CustomEvent('selectlayer',{detail:mesh.p.layers[idx-7].id}))
 }
 pts.delete(e.pointerId)
}
view.addEventListener('wheel',e=>{e.preventDefault();zoom(c.zoom*Math.exp(-e.deltaY*(e.deltaMode?.035:.00135)))},{passive:false})
view.onkeydown=e=>{
 const dirs={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,10],ArrowDown:[0,-10]}
 if(dirs[e.key]){
  e.preventDefault()
  if(flat2d){c.x=clamp(c.x+dirs[e.key][0]/view.clientWidth,-.55,.55);c.y=clamp(c.y+dirs[e.key][1]/view.clientHeight,-.55,.55);refresh()}
  else orbit(...dirs[e.key])
 }
 if(e.key==='+'||e.key==='=')zoom(c.zoom+.15)
 if(e.key==='-')zoom(c.zoom-.15)
 if(e.key==='Home')changeView('3D')
}
new ResizeObserver(()=>refresh()).observe(scene)
