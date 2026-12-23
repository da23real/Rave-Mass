import {fabricate} from './manufacture.mjs'
const $=id=>document.getElementById(id)
const area=(rows=[])=>rows.reduce((s,t)=>s+t.area,0)
const mm=n=>(n<.01&&n>0?'< 0,01':n.toLocaleString('fr-FR',{maximumFractionDigits:2}))+' mm²'
const sum=(list,side)=>list.reduce((v,p)=>v+area(p[side]),0)
const delay=()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
import {pocketViewer} from './pocket-view.mjs'
export async function chooseRelief(model,original,edit){
 const dialog=$('pocketDialog'),base=original.report
 const insertRisks=base.parts.slice(1).filter(t=>t.area>.001)
 if(!model.expert&&!base.pockets.length&&!insertRisks.length&&base.parts[0].area<.001)return {kit:original,options:null}
 const render=pocketViewer($('pocketMap'),$('isolate'))
 const adjustable=base.pockets.some(t=>t.editable)
 let current=original,options=null,after=false,index=0,busy=false
 const mode=$('exportMode14');mode.value=model.reliefMode||'smart'
 const select=$('pocketSelect'),angle=$('flareAngle'),extent=$('flareDepth'),profile=$('flareProfile')
 select.replaceChildren()
 base.pockets.forEach((p,i)=>select.add(new Option((i+1)+' · '+p.name+(p.letter?' — '+p.letter:'')+' · '+p.seat+' mm',i)))
 profile.value='straight';angle.value=Math.min(75,Math.max(10,Math.round(base.angle||45)))
 function recommend(){
  const limit=19.99/Math.tan((Number(angle.value)+.02)*Math.PI/180)
  const mm=Math.min(model.pocketDepth||5,20,limit,Math.max(0,...base.pockets.filter(p=>p.editable).map(p=>p.depth)))
  const result=Math.max(.01,Math.round(mm*100)/100)
  $('recommendedDepth').textContent='↺ Recommandé · '+result.toLocaleString('fr-FR')+' mm'
  return result
 }
 extent.value=adjustable?recommend():''
 $('recommendedDepth').onclick=()=>{if(!busy){extent.value=recommend();invalidate()}}
 $('pocketTitle').textContent=base.pockets.length?'Surplombs des logements':'Surfaces à vérifier'
 $('pocketView').hidden=!base.pockets.length
 $('pocketControls').hidden=$('flareApply').hidden=!adjustable
 $('pocketIntro').textContent=base.pockets.length?
  base.pockets.length+(base.pockets.length===1?' · Logement concerné · Seuil actuel · ':' · Logements concernés · Seuil actuel · ')+base.angle+'° · L’évasement retire de la matière au support, sans changer les inserts ni le projet.':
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
  $('pocketTotals').textContent='Corps · '+mm(report.parts[0].area)+' · À vérifier   /   Inserts à plat · '+(insertRisks.length?insertRisks.length+' · À vérifier':'aucun surplomb détecté')
  $('partReport').textContent=insertRisks.map(t=>t.name+' · '+mm(t.area)).join('  /  ')
  if(!p)return
  $('pocketMetric').textContent='Logements · '+mm(sum(base.pockets,'before'))+(options?' → '+mm(sum(report.pockets,'after')):'')
  $('pocketLegend').textContent=(after?'Vert · pente corrigée   /   Orange · surplomb restant':'Orange · surplomb détecté')+'  ·  Vue locale'
  $('pocketDetail').textContent=p.locked?'Fond incliné ou logement protégé. Aucune correction locale.':('Sélection · '+mm(area(p.before))+(options?' → '+mm(area(p.after)):''))
  render(p,after,after?current:original)
 }
 function invalidate(){
  current=original;options=null;after=false
  for(const field of [angle,profile,extent,$('previewFlare'),$('recommendedDepth')])field.disabled=mode.value==='none'
  $('pocketMessage').textContent=mode.value==='none'?'Aucune correction des logements.':(mode.value==='smart'&&base.sliceInfo?base.sliceInfo+' · ':'')+'Lance l’aperçu pour contrôler les nouvelles pentes.'
  refresh()
 }
 mode.onchange=invalidate
 select.onchange=()=>{index=+select.value;render.resetView();refresh()}
 $('beforePocket').onclick=()=>{after=false;refresh()}
 $('afterPocket').onclick=()=>{after=true;refresh()}
 for(const x of [angle,profile,extent])x.oninput=()=>{if(x===angle&&angle.validity.valid)extent.value=recommend();invalidate()}
 $('previewFlare').onclick=async()=>{
  if(busy)return
  if(!angle.reportValidity()||!extent.reportValidity())return
  busy=true;refresh()
  for(const el of [profile,angle,extent,mode,$('previewFlare'),$('recommendedDepth')])el.disabled=true
  $('pocketMessage').textContent='Découpe et contrôle du maillage…'
  await delay()
  try{
   const choice={mode:mode.value,force:!!original.forced,apply:true,profile:profile.value,angle:+angle.value,extent:+extent.value}
   const updated=await fabricate(model,'zip',choice)
   if(updated.report.pockets.length!==base.pockets.length)throw Error('Comparaison des logements impossible.')
   current=updated;options=choice;after=true
   if(current.body.volume>=original.body.volume-.000001){
    $('pocketMessage').textContent=updated.report.rejected||(updated.report.preserved?updated.report.sliceInfo:'Chanfrein impossible avec ces réglages. Aucune matière retirée.')
    return
   }
   const r=current.report,residual=sum(r.pockets,'after')
   const left=r.pockets.reduce((best,p,i)=>area(p.after)>(best<0?.001:area(r.pockets[best].after))?i:best,-1)
   if(left>=0){index=left;select.value=String(left)}
   $('pocketMessage').textContent=[
    r.sliceInfo||'',
    r.shortened?'Évasement limité localement pour préserver la matière.':'',
    r.skipped?r.skipped+' · Sections protégées':'',
    residual>.001?'Des surplombs subsistent. Vérifie les supports dans le trancheur.':'Aucun surplomb résiduel détecté sur les logements. Vérifie le tranchage.'
   ].filter(Boolean).join(' ')
  }catch(e){current=original;options=null;after=false;$('pocketMessage').textContent='Correction indisponible · '+e.message}
  finally{busy=false;for(const el of [profile,angle,extent,mode,$('previewFlare'),$('recommendedDepth')])el.disabled=false;refresh()}
 }
 invalidate()
 if(!adjustable)$('pocketMessage').textContent=base.pockets.length?'Chanfrein impossible sur ces logements. Vérifie les appuis.':'Contrôle les appuis avant impression.'
 dialog.showModal();dialog.scrollTop=0
 return new Promise(done=>{
  function finish(result){render.dispose();dialog.close();done(result)}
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
