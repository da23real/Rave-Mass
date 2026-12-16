import {fabricate} from './manufacture.mjs'
const $=id=>document.getElementById(id)
const area=(rows=[])=>rows.reduce((s,t)=>s+t.area,0)
const mm=n=>(n<.01&&n>0?'< 0,01':n.toLocaleString('fr-FR',{maximumFractionDigits:2}))+' mm²'
const sum=(list,side)=>list.reduce((v,p)=>v+area(p[side]),0)
const delay=()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
function render(p,after){
 const canvas=$('pocketMap'),ctx=canvas.getContext('2d')
 const [w,h]=[canvas.width,canvas.height]
 ctx.clearRect(0,0,w,h)
 if(!p)return
 const xy=([x,y,z])=>[x+z*.44,-y+z*.68]
 const pts=p.outline.flat().concat(...[...p.before,...p.after,...p.bevel].map(t=>t.pts)).map(xy)
 const bounds=[0,1].map(i=>[Math.min(...pts.map(v=>v[i])),Math.max(...pts.map(v=>v[i]))])
 const [[x0,x1],[y0,y1]]=bounds,scale=Math.min((w-54)/(x1-x0||1),(h-42)/(y1-y0||1))
 const pt=v=>{const [x,y]=xy(v);return [w/2+scale*(x-(x0+x1)/2),h/2+scale*(y-(y0+y1)/2)]}
 ctx.lineJoin='round'
 function draw(vertices,color,fill=false){
  ctx.beginPath();ctx.moveTo(...pt(vertices[0]))
  for(const v of vertices.slice(1))ctx.lineTo(...pt(v))
  if(fill){ctx.closePath();ctx.fillStyle=color;ctx.fill()}
  ctx.strokeStyle=color;ctx.lineWidth=fill?1.2:2.6;ctx.stroke()
 }
 for(const edge of p.outline){
  const front=edge.map(([x,y,z])=>[x,y,z+p.seat])
  draw([...edge,...front.reverse()],'#353649',true)
 }
 for(const edge of p.outline)draw(edge,'#bbbaca')
 if(after)for(const z of p.bevel)draw(z.pts,'#43daa0',true)
 for(const z of after?p.after:p.before)draw(z.pts,'#ff9947',true)
}
// This dialog owns a transient manufacturing choice. No setting is written to the project.
export async function chooseRelief(model,original,edit){
 const dialog=$('pocketDialog'),base=original.report
 const insertRisks=base.parts.slice(1).filter(t=>t.area>.001)
 if(!base.pockets.length&&!insertRisks.length&&base.parts[0].area<.001)return {kit:original,options:null}
 const adjustable=base.pockets.some(t=>!t.locked)
 let current=original,options=null,after=false,index=0,busy=false
 const select=$('pocketSelect'),angle=$('flareAngle'),extent=$('flareDepth'),profile=$('flareProfile')
 select.replaceChildren()
 base.pockets.forEach((p,i)=>select.add(new Option((i+1)+' · '+p.name+(p.letter?' — '+p.letter:'')+' · '+p.seat+' mm',i)))
 profile.value='straight';angle.value=45;extent.value=0
 $('pocketTitle').textContent=base.pockets.length?'Surplombs des logements':'Surfaces à vérifier'
 $('pocketView').hidden=!base.pockets.length
 $('pocketControls').hidden=$('flareApply').hidden=!adjustable
 $('pocketIntro').textContent=base.pockets.length?
  base.pockets.length+(base.pockets.length===1?' logement concerné · seuil ':' logements concernés · seuil ')+base.angle+'°. L’évasement retire de la matière au support, sans changer les inserts ni le projet.':
  'Aucun plafond de logement à évaser. Vérifie les surfaces signalées dans le trancheur.'
 function refresh(){
  const report=current.report,p=report.pockets[index]
  $('pocketTotals').title='Surface des faces à contrôler dans le trancheur.'
  report.pockets.forEach((v,i)=>{select.options[i].text=(options&&area(v.after)>.001?'⚠ ':'')+(i+1)+' · '+v.name+(v.letter?' — '+v.letter:'')+' · '+v.seat.toLocaleString('fr-FR')+' mm'})
  $('beforePocket').setAttribute('aria-pressed',String(!after))
  $('afterPocket').setAttribute('aria-pressed',String(after))
  $('afterPocket').disabled=!options
  $('flareApply').disabled=busy||!options||!after||current.body.volume>=original.body.volume-.000001
  $('pocketContinue').disabled=$('pocketEdit').disabled=busy
  $('pocketTotals').textContent='Corps · '+mm(report.parts[0].area)+' à vérifier  /  Inserts à plat · '+(insertRisks.length?insertRisks.length+' à vérifier':'aucun surplomb détecté')
  $('partReport').textContent=insertRisks.map(t=>t.name+' · '+mm(t.area)).join('  /  ')
  if(!p)return
  $('pocketMetric').textContent='Logements · '+mm(sum(base.pockets,'before'))+(options?' → '+mm(sum(report.pockets,'after')):'')
  $('pocketLegend').textContent=(after?'Vert · pente corrigée   /   Orange · surplomb restant':'Orange · surplomb détecté')+'  ·  Vue locale'
  $('pocketDetail').textContent=p.locked?'Fond incliné ou logement protégé. Aucune correction locale.':('Sélection · '+mm(area(p.before))+(options?' → '+mm(area(p.after)):''))
  render(p,after)
 }
 function invalidate(){
  current=original;options=null;after=false
  $('pocketMessage').textContent='Lance l’aperçu pour contrôler les nouvelles pentes.'
  refresh()
 }
 select.onchange=()=>{index=+select.value;refresh()}
 $('beforePocket').onclick=()=>{after=false;refresh()}
 $('afterPocket').onclick=()=>{after=true;refresh()}
 for(const x of [angle,profile,extent])x.oninput=invalidate
 $('previewFlare').onclick=async()=>{
  if(busy)return
  if(!angle.reportValidity()||!extent.reportValidity())return
  busy=true;refresh()
  for(const el of [profile,angle,extent,$('previewFlare')])el.disabled=true
  $('pocketMessage').textContent='Découpe et contrôle du maillage…'
  await delay()
  try{
   const choice={apply:true,profile:profile.value,angle:+angle.value,extent:+extent.value}
   const updated=await fabricate(model,'zip',choice)
   if(updated.report.pockets.length!==base.pockets.length)throw Error('Comparaison des logements impossible.')
   current=updated;options=choice;after=true
   const r=current.report,residual=sum(r.pockets,'after')
   const left=r.pockets.reduce((best,p,i)=>area(p.after)>(best<0?.001:area(r.pockets[best].after))?i:best,-1)
   if(left>=0){index=left;select.value=String(left)}
   $('pocketMessage').textContent=[
    r.shortened?'Évasement limité localement pour préserver la matière.':'',
    r.skipped?r.skipped+' section(s) protégée(s).':'',
    residual>.001?'Des surplombs subsistent. Vérifie les supports dans le trancheur.':'Aucun surplomb résiduel détecté sur les logements. Vérifie le tranchage.'
   ].filter(Boolean).join(' ')
  }catch(e){current=original;options=null;after=false;$('pocketMessage').textContent='Correction indisponible · '+e.message}
  finally{busy=false;for(const el of [profile,angle,extent,$('previewFlare')])el.disabled=false;refresh()}
 }
 invalidate()
 if(!adjustable)$('pocketMessage').textContent='Contrôle les appuis avant impression.'
 dialog.showModal();dialog.scrollTop=0
 return new Promise(done=>{
  function finish(result){dialog.close();done(result)}
  $('pocketEdit').onclick=()=>{
   const p=base.pockets[index]
   finish(null);$('outputs').close()
   if(p)edit(p.id)
  }
  $('pocketContinue').onclick=()=>finish({kit:original,options:null})
  $('flareApply').onclick=()=>finish({kit:current,options})
  dialog.oncancel=e=>{e.preventDefault();if(!busy)finish(null)}
 })
}
