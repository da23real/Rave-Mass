import {plateau} from './geometry.mjs'
import {home,paintModel,frame,initialView,unroll} from './studio.mjs'
import {serializeLocalFonts} from './profiles.mjs'
import {icon} from './icons.mjs'
const $=id=>document.getElementById(id)
const view=$('view'), canvas=$('model'), floor=$('ground'), scene=$('scene')
let measure=null,selectionMap
let c={...home},mesh,grid=true,wire=false,timer,raf,version=0,worker,pending,waiting=false,flat2d=false,unrolled,unrolledSource
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
function viewMesh(){
 if(!flat2d||mesh.review)return mesh
 if(unrolledSource!==mesh){unrolled=unroll(mesh);unrolledSource=mesh}
 return unrolled
}
function precise(seq,w,h,frac){
 const scale=Math.min(2.2,Math.sqrt(2350000/(w*h)))
 const task={seq,p:mesh.p,masks:mesh.masks,review:mesh.review?mesh:null,reference:mesh.reference,warn:mesh.warn,c:{...c},w:Math.round(w*scale),h:Math.round(h*scale),frac,wire,flat2d:flat2d&&!mesh.review,fonts:serializeLocalFonts().filter(f=>mesh.p.layers?.some(a=>a.font===f.id))}
 if(!worker){
  canvas.width=task.w;canvas.height=task.h
  paintModel(canvas,viewMesh(),c,false,wire,frac)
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
 if(grid&&Math.abs(c.el)>.04){
  ctx.strokeStyle='rgba(185,183,212,'+Math.min(.113,Math.abs(c.el)*.32)+')'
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
 const [x,y]=project(0,0,z)
 ctx.save()
 ctx.translate(x,y)
 ctx.rotate(-c.roll)
 ctx.scale(mesh.p.pose==='flat'?1:.86,Math.max(.085,Math.abs(Math.sin(c.el))*(mesh.p.pose==='flat'?.9:.4)))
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
function measurements(w,h,frac){
 const overlay=$('rulerOverlay')
 overlay.hidden=!measure
 if(!measure)return
 const ratio=2
 overlay.width=w*ratio;overlay.height=h*ratio
 const ctx=overlay.getContext('2d')
 ctx.scale(ratio,ratio)
 const {project}=frame(mesh,c,w,h,frac)
 function dimension(left,right,label){
  const [x,y]=left,r=right[0],mid=(x+r)/2
  ctx.lineWidth=1.5;ctx.strokeStyle='#ff87c1';ctx.fillStyle='#ff87c1'
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(r,y)
  ctx.moveTo(x,y-8);ctx.lineTo(x,y+8);ctx.moveTo(r,y-8);ctx.lineTo(r,y+8);ctx.stroke()
  for(const z of [x,r]){
   ctx.beginPath();ctx.arc(z,y,3,0,Math.PI*2);ctx.fill()
  }
  ctx.font='700 '+(w<500?'12px':'14px')+' Manrope, sans-serif'
  const tw=ctx.measureText(label).width+18
  const cy=tw>r-x-15?y+20:y
  ctx.fillStyle='#301c2c';ctx.strokeStyle='#b05983';ctx.lineWidth=1
  ctx.beginPath();ctx.roundRect(mid-tw/2,cy-14,tw,28,6);ctx.fill();ctx.stroke()
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillStyle='#ffa4d2';ctx.fillText(label,mid,cy+.5)
 }
 const p=mesh.p
 const map=(x,y)=>p.pose==='flat'?project(x,y,0):project(p.pose==='stand'?-x:x,0,plateau(p)+(p.pose==='stand'?y:-y))
 const r=mesh.p.d/2,g=mesh.p.open/2
 dimension(map(-r,0),map(r,0),'Ø '+mesh.p.d.toLocaleString('fr-FR')+' mm')
 if(g){
  const y=Math.sqrt(r*r-g*g)
  dimension(map(p.pose==='stand'?g:-g,y),map(p.pose==='stand'?-g:g,y),mesh.p.open+' mm')
 }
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
 selectionMap=paintModel(canvas,viewMesh(),c,true,wire,frac);underlay(w,h,frac);measurements(w,h,frac)
 $('zoom').textContent=Math.round(c.zoom*100)+' %'
 $('minus').disabled=c.zoom<=.3;$('plus').disabled=c.zoom>=4
 const seq=version
 timer=setTimeout(()=>precise(seq,w,h,frac),140)
}
export function refresh(m,reset=false){
 if(m)mesh=m
 $('unfold').disabled=!!mesh?.review
 if(mesh?.review&&flat2d)reset=true
 if(reset){stopMeasure();flat2d=false;c=initialView(mesh.p,mesh.reference);setLabel('3D')}
 version++;clearTimeout(timer)
 if(!raf)raf=requestAnimationFrame(draw)
}
const views={
 '3D':{...home},
 '2D déplié à plat':{az:0,el:0,roll:0,perspective:false},
 'Dessus':{az:0,el:Math.PI/2,roll:0,perspective:false},
 'Face':{az:0,el:0,roll:0,perspective:false},
 'Profil':{az:Math.PI/2,el:0,roll:0,perspective:false},
 'Isométrique':{az:.7854,el:.61548,roll:0,perspective:false},
 'Dessous':{az:0,el:-Math.PI/2,roll:0,perspective:false}
}
let viewLabel='3D'
function setLabel(name){
 viewLabel=name
 $('viewBtn').setAttribute('aria-pressed',String(!flat2d))
 $('unfold').setAttribute('aria-pressed',String(flat2d))
 $('grid').disabled=flat2d
 for(const el of $('menu').children)el.classList.toggle('selected',el.dataset.view===name)
 $('axis').hidden=flat2d
 $('ground').hidden=flat2d
 $('ruler').disabled=flat2d
 if(flat2d)$('rulerOverlay').hidden=true
}
function stopMeasure(){
 measure=null;$('ruler').setAttribute('aria-pressed',false)
}
$('ruler').onclick=()=>{
 if(flat2d)return
 if(measure){
  c=measure.c;setLabel(measure.label);stopMeasure()
 }else{
  const memo={c:{...c},label:viewLabel}
  changeView(mesh.p.pose==='flat'?'Dessus':'Face');measure=memo
  $('ruler').setAttribute('aria-pressed',true)
 }
 refresh()
}
function changeView(key){
 stopMeasure()
 if(key==='3D'){flat2d=false;Object.assign(c,initialView(mesh.p,mesh.reference),{x:0,y:0,zoom:1})}
 else if(key==='2D déplié à plat'){flat2d=true;Object.assign(c,{az:0,el:Math.PI/2,roll:0,perspective:false,x:0,y:0,zoom:1})}
 else{flat2d=false;Object.assign(c,views[key],{x:0,y:0,zoom:1})}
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
$('grid').onclick=()=>{$('grid').setAttribute('aria-pressed',grid=!grid);refresh()}
$('wire').onclick=()=>{$('wire').setAttribute('aria-pressed',wire=!wire);refresh()}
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
function orbit(x,y){
 stopMeasure()
 c.az-=x*.009;c.el=clamp(c.el+y*.008,-Math.PI/2,Math.PI/2)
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
 }else orbit(x-a.x,y-a.y)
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
