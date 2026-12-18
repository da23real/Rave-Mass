import {printRisks,resolve as resolveForRisk} from './layers.mjs'
import {build as riskBase} from './geometry.mjs'
import {migrate} from './migration.mjs'
function upgrade(raw,v){
 const {model,notes,repairs}=migrate(raw,v)
 if(notes.length)toast('Profondeurs adaptées · '+notes.join(', '))
 for(const a of repairs)if(confirm(a.name+' · profondeur nulle dans cet ancien projet. Aucun logement ne sera creusé. Créer un logement de '+a.seat+' mm ? Annuler conserve le zéro.'))model.layers[a.i].seat=a.seat
 return model
}
import {community} from './community.mjs'
import {collection} from './collection.mjs'
import {presets,motifs,normalize,limits,isSmooth,multi} from './geometry.mjs'
import {initialView,paintModel} from './studio.mjs'
import {sceneFor,wristSection,neckSection} from './accessories.mjs'
import {makeFile,zip} from './export.mjs'
import {refresh} from './viewer.mjs'
import {editor} from './editor.mjs'
import {normalizeLayers,example,starExample,echoExample} from './layers.mjs'
import {restoreLocalFonts,serializeLocalFonts} from './profiles.mjs'
import {icon} from './icons.mjs'
import {NONLINEAR_BASE,valueToTravel,travelToValue,snapProgressive} from './slider.mjs'
import {metrics} from './metrics.mjs'
const $=id=>document.getElementById(id)
for(const el of document.querySelectorAll('[data-icon]'))el.outerHTML=icon(el.dataset.icon)
const fmt=(n,d=1)=>n.toLocaleString('fr-FR',{maximumFractionDigits:d})
const nameOf=p=>p.custom||((p.type==='bracelet'?'Bras ':'Cou ')+p.name)
function read(key,fallback){
 try{return JSON.parse(localStorage.getItem('facette.'+key))??fallback}catch{return fallback}
}
function write(key,data){
 try{localStorage.setItem('facette.'+key,JSON.stringify(data));return true}catch{return false}
}
restoreLocalFonts(read('localFonts',[]))
let toastTimer
function toast(message){
 clearTimeout(toastTimer)
 $('toast').textContent=message;$('toast').hidden=false
 toastTimer=setTimeout(()=>$('toast').hidden=true,3400)
}
let library=read('library',[]), shelfTab='presets'
presets.push(example(presets[6]),starExample(presets[6]),echoExample(presets[6]))
let masks=true,studio,previewSeq=0,previewTimer,previewWorker
const eyes=new Set()
function visibleModel(){return {...p,layers:p.layers.map(a=>({...a,enabled:!eyes.has(a.id)}))}}
function toggleEye(id){
 if(eyes.has(id))eyes.delete(id);else eyes.add(id)
 sync()
}
presets.push(...collection(presets[6]))
const order=[13,14,15,16,22,23,24,17,18,19,20,21,12,11,6,7,1,8,10,9,0,2,3,4,5].filter(i=>presets[i].shape!==5)
let p=normalize(presets[13]),base=structuredClone(p),selected='p13'
let cutTimer,mesh,back=[],forward=[],previous=null
let savedRef=null,autoUnzip=read('autoUnzip',false)===true
const savedBed=read('bed',{})
const bedPrefs={limit:savedBed?.limit===true,size:Number(savedBed?.size)||256,depth:Number(savedBed?.depth)||Number(savedBed?.size)||256,margin:Number.isFinite(Number(savedBed?.margin))?Math.max(0,Math.min(60,Number(savedBed.margin))):3}
const bodyRange=type=>type==='collier'?[25,50]:[10,30]
const defaultCm=type=>type==='collier'?{m:39,f:34}:{m:17,f:15.5}
const clampCm=(type,value)=>{
 const [min,max]=bodyRange(type)
 return Math.round(Math.max(min,Math.min(max,Number(value)||min))*10)/10
}
const savedBody=read('body',{})
const bodyRefs={
 bracelet:{on:false,cm:17,manual:false},
 collier:{on:false,cm:39,manual:false}
}
for(const type of ['bracelet','collier']){
 const saved=savedBody?.refs?.[type]
 if(saved&&Number.isFinite(saved.cm))bodyRefs[type]={on:saved.on===true,cm:clampCm(type,saved.cm),manual:saved.manual===true}
}
let bodyProfiles=Array.isArray(read('bodyProfiles',[]))?read('bodyProfiles',[]):[]
const baseKeys=['d','open','n','w','t','h','edge','shape','profile','g','angle','tipWidth','tipRound','rail','pose','pins','gap','neck','alternate']
const dimensions=model=>Object.fromEntries(baseKeys.filter(k=>typeof model[k]==='string'||Number.isFinite(model[k])).map(k=>[k,model[k]]))
function useBody(type){
 Object.assign(wrist,bodyRefs[type])
 $('skin').value=wrist.skin
}
let wrist={...bodyRefs.bracelet,sex:savedBody?.sex==='f'?'f':'m',skin:/^#[0-9a-f]{6}$/i.test(savedBody?.skin||'')?savedBody.skin:'#b59384'}, showHeat=false, chosen='body'
function saveBody(){
 bodyRefs[p.type]={on:wrist.on,cm:wrist.cm,manual:wrist.manual}
 write('body',{sex:wrist.sex,skin:wrist.skin,refs:bodyRefs})
}
function updateBodyProfiles(select=null){
 const menu=$('bodyProfile'),keep=select??menu.value
 menu.replaceChildren(new Option(bodyProfiles.length?'Choisir un profil':'Aucun profil enregistré',''))
 for(const [i,profile] of bodyProfiles.entries())menu.add(new Option(profile.name,String(i)))
 menu.value=keep&&bodyProfiles[Number(keep)]?String(keep):''
 $('deleteBodyProfile').hidden=!menu.value
}
function press(id,state){$(id).setAttribute('aria-pressed',String(!!state))}
function page(key){
 for(const tab of ['design','layer','color','print']){
  $(tab+'Page').hidden=tab!==key
  press(tab+'Tab',key===tab)
 }
 if(mesh&&bedPrefs.limit)refresh(mesh.exactScene||mesh)
 document.querySelector('.settings').scrollTop=0
 if(window.innerWidth<=800)window.scrollTo(0,0)
}
for(const t of ['design','layer','color','print'])$(t+'Tab').onclick=()=>page(t)
$('swatches').onclick=()=>page('color')
function snapshot(){return structuredClone({p,base,selected})}
function start(){if(!previous)previous=snapshot()}
function end(){
 if(!previous)return
 if(JSON.stringify(previous)!==JSON.stringify(snapshot())){
  back.push(previous)
  if(back.length>2)back.shift()
  forward=[];undoButtons()
 }
 previous=null
}
function edit(fn){
 end();start();fn();sync();end()
}
function markSaved(){savedRef=JSON.stringify(p)}
function isDirty(){return savedRef!==null&&JSON.stringify(p)!==savedRef}
function saveCreation(onSaved=()=>{},onCancel=()=>{}){
 let finished=false
 const finish=ok=>{if(finished)return;finished=true;ok?onSaved():onCancel()}
 const modal=$('modal')
 ask('Enregistrer une création','Enregistrer',true,'Chaque enregistrement ajoute une copie dans « Mes créations », sur ce navigateur.',name=>{
  const saved={...p,custom:name,revision:8}
  const entry={id:'s'+Date.now(),p:saved,image:thumb(saved)}
  if(!write('library',[entry,...library])){toast('Stockage local indisponible ou plein. Exporte ton STL.');finish(false);return}
  library.unshift(entry)
  selected=entry.id;p=saved;base={...p};sync();markSaved();showShelf('mine')
  toast('Création enregistrée dans ce navigateur')
  finish(true)
 })
 modal.addEventListener('close',()=>{if(!finished){finished=true;onCancel()}},{once:true})
}
function guardDiscard(){
 if(!isDirty())return Promise.resolve(true)
 const dialog=$('dirtyDialog')
 return new Promise(resolve=>{
  let settled=false
  const done=value=>{
   if(settled)return
   settled=true
   dialog.oncancel=null
   $('dirtySave').onclick=$('dirtyDiscard').onclick=$('dirtyCancel').onclick=null
   if(dialog.open)dialog.close()
   resolve(value)
  }
  dialog.oncancel=e=>{e.preventDefault();done(false)}
  $('dirtyCancel').onclick=()=>done(false)
  $('dirtyDiscard').onclick=()=>done(true)
  $('dirtySave').onclick=()=>{dialog.close();saveCreation(()=>done(true),()=>done(false))}
  dialog.showModal()
 })
}
window.addEventListener('beforeunload',e=>{if(isDirty()){e.preventDefault();e.returnValue=''}})
function restore(from,to){
 end()
 if(!from.length)return
 to.push(snapshot())
 const entry=from.pop()
 const reset=p.pose!==entry.p.pose||p.type!==entry.p.type
 p=entry.p;base=entry.base;selected=entry.selected;useBody(p.type)
 sync(reset);undoButtons()
}
function undoButtons(){$('undo').disabled=!back.length;$('redo').disabled=!forward.length}
$('undo').onclick=()=>restore(back,forward)
$('redo').onclick=()=>restore(forward,back)
document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||e.target.matches('input:not([type=range])'))return
 if(e.metaKey||e.ctrlKey){
  const k=e.key.toLowerCase()
  if(k==='z'||k==='y'||k==='s'){
   e.preventDefault()
   if(k==='s')$('save').click()
   else if(k==='y'||e.shiftKey)$('redo').click()
   else $('undo').click()
  }
 }
})
const fields={
 d:['Diamètre intérieur','Diamètre libre à l’intérieur du bijou. Sur un bras fermé, prévois le passage de la main.'],
 open:['Ouverture','Passage libre entre les deux extrémités, mesuré en ligne droite au bord intérieur.'],
 t:['Épaisseur','Épaisseur radiale de l’anneau de base, hors relief.'],
 rail:['Bordure','Largeur de la bordure du maillage. 0 pour le réglage automatique.'],
 tipRound:['Arrondi des bouts','Rayon du contour aux deux extrémités du torque.'],
 edge:['Chanfrein','Rayon ou chanfrein sur les quatre bords de la section.'],
 w:['Largeur','Largeur du bijou dans l’axe de l’anneau.'],
 n:['Répétitions','Nombre de motifs sur la partie pleine du tour.'],
 g:['Espacement','Largeur de la séparation mesurée le long de la surface extérieure de la base.'],
 h:['Relief','Hauteur du motif au-dessus de la base, vers l’extérieur.'],
 tipWidth:['Base de la pointe','Largeur le long de la courbe au sommet.'],
 angle:['Pente minimale','Angle depuis le plan du plateau. Les surplombs plus horizontaux sont signalés.'],
 pins:['Colonnes de picots','Nombre de colonnes de soutien sous l’anneau.'],
 neck:['Diamètre de rupture','Diamètre des zones amincies. À valider par un essai matière.'],
 gap:['Écart du berceau','Distance entre l’enveloppe extérieure et le berceau.'],
 alternate:['Un motif sur','Intervalle de répétition de la couleur secondaire.']
}
const controls={}
const units=k=>['n','pins','alternate'].includes(k)?'':k==='angle'?'°':' mm'
const zones={rail:'rails',tipRound:'tips',edge:'dims',d:'dims',open:'dims',t:'dims',w:'dims',angle:'angleBox',pins:'pinFields',neck:'pinFields',gap:'pinFields',alternate:'sequence'}
function announceChanged(old,key,requested){
 const adjusted=Object.keys(fields).filter(k=>k!==key&&old[k]!==p[k])
 if(key&&Math.abs(requested-p[key])>.001)adjusted.unshift(key)
 if(adjusted.length)toast('Ajustement aux limites du modèle · '+adjusted.map(k=>fields[k][0]+' '+fmt(p[k])+units(k)).join(' · '))
}
for(const [key,[label,info]] of Object.entries(fields)){
 const row=document.createElement('div')
 row.className='row'
 row.innerHTML='<label for="num-'+key+'" title="'+info+'">'+label+'</label><div class="val"><input id="num-'+key+'" type="number" inputmode="decimal" aria-label="'+label+'">'+(units(key)?'<span>'+units(key).trim()+'</span>':'')+'</div><input type="range" aria-label="Régler · '+label+'" title="'+info+'">'
 const [num,range]=row.querySelectorAll('input')
 const nonlinear=NONLINEAR_BASE.has(key)
 controls[key]={row,num,range}
 range.oninput=()=>{
  start()
  const v=nonlinear?snapProgressive(travelToValue(+range.value/1000,range.dataset.min,range.dataset.max,key),.01):+range.value
  range.dataset.requested=v
  p=normalize({...p,[key]:v})
  sync()
 }
 range.onchange=range.onblur=()=>{
  if(previous)announceChanged(previous.p,key,Number(range.dataset.requested??p[key]))
  end()
 }
 num.onfocus=()=>num.select()
 num.onchange=()=>{
  const requested=num.valueAsNumber,old={...p}
  if(p.expert&&['d','t'].includes(key)&&requested+(key==='d'?2*p.t:p.d/2)>16000){num.value=p[key];toast('Circonférence excessive pour le maillage.');return}
  if(!Number.isFinite(requested)){num.value=p[key];return}
  edit(()=>p=normalize({...p,[key]:requested}))
  announceChanged(old,key,requested)
 }
 num.onkeydown=e=>{
  if(e.key==='Escape'){num.value=p[key];num.blur()}
  if(e.key==='Enter')num.blur()
 }
 $(zones[key]||'repeat').append(row)
}
$('dims').prepend(controls.w.row)
controls.edge.row.after($('baseSlope'))
controls.d.row.after($('passage'))
// Measurement stays on this device and never changes the geometry or project history.
const hand=$('handSize')
const savedHand=read('handSize',null)
if(Number.isFinite(savedHand)&&savedHand>0)hand.value=savedHand
function updatePassage(){
 const box=$('passage'),status=$('handStatus')
 box.hidden=p.type!=='bracelet'||!!p.open
 if(box.hidden)return
 const size=hand.valueAsNumber,circ=Math.PI*p.d
 const mm=n=>n.toLocaleString(document.documentElement.lang,{maximumFractionDigits:1})+' mm'
 $('innerSize').textContent=mm(circ)
 const diff=Math.round((circ-size)*10)/10
 box.dataset.fit=!(size>0)?'empty':diff<0?'negative':diff===0?'zero':'positive'
 status.textContent=!(size>0)?'Mesurer':(diff>0?'+':'')+mm(diff)
}
hand.oninput=()=>{
 write('handSize',hand.valueAsNumber>0?hand.valueAsNumber:null)
 updatePassage()
}
hand.onkeydown=e=>{if(e.key==='Enter')hand.blur()}
$('lang').addEventListener('change',()=>queueMicrotask(updatePassage))
for(const b of $('baseSlope').children)b.onclick=()=>edit(()=>{p.profile=b.dataset.slope})
for(const [i,name] of motifs.entries()){
 if(i===5)continue
 const b=document.createElement('button')
 b.dataset.shape=String(i);b.title=name;b.setAttribute('aria-label',name);b.innerHTML=icon('p'+i)
 b.onclick=()=>{
  const old={...p}
  edit(()=>{
   p=normalize({...p,shape:i,profile:i>=5?'round':p.profile,h:i===5&&p.shape!==5?14:p.h})
  })
  announceChanged(old,null)
 }
 $('patterns').append(b)
}
for(const v of ['chamfer','round'])$(v).onclick=()=>edit(()=>{p.profile=v})
for(const v of ['flat','feet','stand'])$(v).onclick=()=>{
 if(v===p.pose)return
 const old={...p}
 edit(()=>{p=normalize({...p,pose:v,open:v==='feet'&&!p.open?Math.round(p.d*.55):p.open})})
 refresh(mesh.exactScene||mesh,true)
 if(old.open!==p.open)toast('Ouverture adaptée à la pose · '+p.open+' mm')
}
for(const v of ['series','each'])$(v).onclick=()=>edit(()=>{p.partMode=v})
$('alternate').onclick=()=>edit(()=>{p.alternate=p.alternate>=2?0:3;if(!p.alternate&&chosen==='accent')chosen='decoration'})
$('heat').onclick=()=>{showHeat=!showHeat;sync()}
const colorNames={body:'Corps du bijou',decoration:'Motifs',accent:'Motifs alternés',standColor:'Présentoir'}
const list=['#24252d','#535461','#a9a9b5','#e7e8ee','#fff5dc','#daa65b','#ff4ca4','#9d71ee','#9d9cdb','#468cff','#32d3de','#52d0a2']
for(const [key,name]of Object.entries(colorNames)){
 const holder=document.createElement('div')
 holder.className='paint'
 const btn=document.createElement('button')
 btn.textContent=name;btn.onclick=()=>{chosen=key;syncColors()}
 const chip=document.createElement('input')
 chip.type='color';chip.setAttribute('aria-label','Couleur · '+name)
 chip.oninput=()=>{start();chosen=key;p[key]=chip.value;sync()}
 chip.onchange=chip.onblur=end
 holder.append(btn,chip);holder.id='part-'+key;$('partsChooser').append(holder)
}
for(const color of list){
 const b=document.createElement('button')
 b.style.setProperty('--tone',color);b.title=color;b.setAttribute('aria-label','Appliquer '+color)
 b.onclick=()=>edit(()=>{p[chosen]=color})
 $('palette').append(b)
}
function syncColors(){
 const keys=['body']
 if(p.shape!==6)keys.push('decoration')
 if(multi(p)&&p.alternate>=2)keys.push('accent')
 if(p.pose==='stand')keys.push('standColor')
 if(!keys.includes(chosen))chosen='body'
 $('colorsMini').replaceChildren()
 for(const key of Object.keys(colorNames)){
  const holder=$('part-'+key)
  holder.hidden=!keys.includes(key)
  holder.classList.toggle('picked',chosen===key)
  holder.firstChild.setAttribute('aria-pressed',chosen===key)
  if(key==='decoration')holder.firstChild.textContent=p.shape===5?'Pointe':'Motifs'
  holder.lastChild.value=p[key]
  if(keys.includes(key)){
   const dot=document.createElement('i');dot.style.setProperty('--tone',p[key]);$('colorsMini').append(dot)
  }
 }
 for(const [i,el] of [...$('palette').children].entries())el.setAttribute('aria-pressed',p[chosen]===list[i])
 $('alternateBox').hidden=!multi(p)
 press('alternate',p.alternate>=2)
 $('alternate').firstChild.textContent=p.alternate>=2?'Activée':'Activer'
 $('sequence').hidden=p.alternate<2
 $('example').textContent=p.alternate>=2?Math.ceil(p.n/p.alternate)+' sur '+p.n+' motifs dans la teinte secondaire.':'Choisis une deuxième couleur pour rythmer la série.'
 press('each',p.partMode==='each');press('series',p.partMode==='series')
 for(const id of ['each','series'])$(id).disabled=!multi(p)
 $('piecesHint').textContent=!multi(p)?(p.shape===6?'Cette forme est monobloc.':'La pointe est une pièce distincte en 3MF et en ZIP.'):(p.partMode==='each'?'Chaque relief aura sa propre pièce pour le trancheur.':'Les reliefs de même série forment une pièce commune.')
}
function fitWrist(){
 const loop=p.type==='collier'?neckSection(wrist):wristSection(wrist)
 const width=Math.max(...loop.map(a=>a[0]))-Math.min(...loop.map(a=>a[0]))
 const extra=p.d-2*Math.max(...loop.map(([x,y])=>Math.hypot(x,y)))
 $('wristInfo').textContent='Largeur estimée '+fmt(width)+' mm · '+(extra<0?'Contact possible au centre':'Marge radiale au centre ≈ '+fmt(extra/2)+' mm')
 $('wristInfo').classList.toggle('warning',extra<0)
}
function updateWrist(){
 const collar=p.type==='collier',on=wrist.on
 const part=collar?'Cou':'Bras',which=collar?'cou':'bras'
 $('tryGroup').hidden=false
 $('bodyZone').value=p.type
 $('tune').hidden=!on
 if(!on)$('wristPanel').hidden=true
 $('try').querySelector('span').textContent=part
  const glyph=$('try').querySelector('svg')
  if(glyph)glyph.outerHTML=icon(collar?'neck':'wrist')
 $('try').setAttribute('aria-label','Mannequin du '+which)
 $('try').title='Afficher ou retirer le mannequin du '+which
 $('tune').title='Régler le tour de '+which
 $('tune').setAttribute('aria-label','Régler le tour de '+which)
 $('wristTitle').textContent='Repère de '+which
 $('cmLabel').textContent=collar?'Tour de cou':'Tour de poignet'
 $('skin').value=wrist.skin
 $('circumference').setAttribute('aria-label','Régler le tour de '+which)
 const [min,max]=bodyRange(p.type)
 $('cm').min=min;$('cm').max=max;$('circumference').min=min;$('circumference').max=max
 press('try',on);press('male',wrist.sex==='m');press('female',wrist.sex==='f')
 $('cm').value=wrist.cm;$('circumference').value=wrist.cm
 $('circumference').style.setProperty('--fill',(100*(wrist.cm-min)/(max-min))+'%')
 if(on)fitWrist()
}
$('bodyZone').onchange=e=>$(e.target.value).click()
$('try').onclick=()=>{
 wrist.on=!wrist.on
 saveBody()
 $('wristPanel').hidden=true
 if(narrow.matches)window.scrollTo(0,0)
 sync(true)
}
$('tune').onclick=()=>{$('wristPanel').hidden=!$('wristPanel').hidden;if(narrow.matches)window.scrollTo(0,0)}
$('closeWrist').onclick=()=>{$('wristPanel').hidden=true}
for(const id of ['male','female'])$(id).onclick=()=>{
 wrist.sex=id==='male'?'m':'f'
 if(!wrist.manual)wrist.cm=defaultCm(p.type)[wrist.sex]
 saveBody()
 sync()
}
function adjustWrist(e){
 if(e.target.value)wrist.cm=clampCm(p.type,+e.target.value)
 wrist.manual=true;saveBody();sync()
}
$('skin').oninput=e=>{wrist.skin=e.target.value;saveBody();sync()}
$('circumference').oninput=adjustWrist;$('cm').onchange=adjustWrist
$('cm').onkeydown=e=>{if(e.key==='Enter')$('cm').blur()}
$('bodyProfile').onchange=()=>{
 const raw=$('bodyProfile').value,index=Number(raw),profile=raw?bodyProfiles[index]:null
 $('deleteBodyProfile').hidden=!profile
 if(!profile)return
 wrist.sex=profile.sex==='f'?'f':'m'
 wrist.skin=/^#[0-9a-f]{6}$/i.test(profile.skin||'')?profile.skin:wrist.skin
 bodyRefs.bracelet.cm=clampCm('bracelet',profile.bracelet)
 bodyRefs.collier.cm=clampCm('collier',profile.collier)
 bodyRefs.bracelet.manual=bodyRefs.collier.manual=true
 wrist.cm=bodyRefs[p.type].cm;wrist.manual=true
 hand.value=profile.hand||''
 write('handSize',profile.hand||null);updatePassage()
 saveBody();sync()
}
$('saveBodyProfile').onclick=()=>{
 const input=$('bodyProfileName'),name=(input.value.trim()||'Profil '+(bodyProfiles.length+1)).slice(0,32)
 bodyRefs[p.type]={on:wrist.on,cm:wrist.cm,manual:wrist.manual}
 const profile={name,hand:hand.valueAsNumber>0?hand.valueAsNumber:null,sex:wrist.sex,skin:wrist.skin,bracelet:bodyRefs.bracelet.cm,collier:bodyRefs.collier.cm}
 const existing=bodyProfiles.findIndex(item=>String(item.name).toLowerCase()===name.toLowerCase())
 if(existing>=0&&!confirm('Remplacer le profil « '+name+' » ?'))return
 const next=bodyProfiles.slice()
 if(existing>=0)next[existing]=profile;else next.push(profile)
 if(!write('bodyProfiles',next))return
 bodyProfiles=next
 input.value=''
 updateBodyProfiles(String(existing>=0?existing:bodyProfiles.length-1))
 toast('Profil corporel enregistré · '+name)
}
$('deleteBodyProfile').onclick=()=>{
 const index=Number($('bodyProfile').value)
 if(!$('bodyProfile').value||!bodyProfiles[index]||!confirm('Supprimer ce profil corporel ?'))return
 const next=bodyProfiles.slice(),[removed]=next.splice(index,1)
 if(!write('bodyProfiles',next))return
 bodyProfiles=next;updateBodyProfiles()
 toast('Profil corporel supprimé · '+removed.name)
}
updateBodyProfiles()
for(const type of ['bracelet','collier'])$(type).onclick=()=>{
 if(p.type===type)return
 bodyRefs[p.type]={on:wrist.on,cm:wrist.cm,manual:wrist.manual}
 const previous=dimensions(p)
 const coll=type==='collier',next=p.otherBase||{d:coll?146:64,open:coll?110:0,n:p.n}
 useBody(type)
 edit(()=>{
  p=normalize({...p,...next,type,otherBase:previous})
 })
 saveBody()
 refresh(mesh.exactScene||mesh,true)
}
$('isOpen').onclick=()=>edit(()=>p=normalize({...p,open:p.open?0:Math.round(p.d*.55)}))
$('reset').onclick=()=>{
 useBody(base.type);edit(()=>{p={...base}})
 refresh(mesh.exactScene||mesh,true)
 toast('Modèle initial rétabli')
}
function bedOverflow(){
 const [x,y]=mesh?.printSize||[0,0],usable=bedPrefs.size-2*bedPrefs.margin,depth=bedPrefs.depth-2*bedPrefs.margin
 return {over:bedPrefs.limit&&(x>usable+.001||y>depth+.001),x,y,usable,depth}
}
function updateBedUI(){
 const limit=$('bedLimit')
 if(!limit)return
 limit.checked=!!bedPrefs.limit
 $('bedSize').value=String(bedPrefs.size)
 $('bedDepth').value=bedPrefs.depth
 $('bed').textContent=bedPrefs.size+' × '+bedPrefs.depth
 if(document.activeElement!==$('bedMargin'))$('bedMargin').value=bedPrefs.margin
 $('bedLimitLabel').textContent='Limiter au plateau · '+bedPrefs.size+' × '+bedPrefs.depth+' mm'
 const box=$('bedNotice'),o=bedOverflow()
 if(o.over){
  if(box.hidden)toast('Dépassement du plateau · '+fmt(Math.max(0,o.x-o.usable))+' × '+fmt(Math.max(0,o.y-o.depth))+' mm')
  box.hidden=false
  box.textContent='Encombrement orienté · '+fmt(o.x)+' × '+fmt(o.y)+' mm · Plateau utile dépassé · '+fmt(o.usable)+' × '+fmt(o.depth)+' mm · Marge par bord · '+fmt(bedPrefs.margin)+' mm · L’export reste possible.'
 }else{box.hidden=true;box.textContent=''}
}
function persistBed(redraw=false){
 bedPrefs.margin=Math.min(bedPrefs.margin,Math.max(0,Math.min(bedPrefs.size,bedPrefs.depth)/2-.5))
 $('bedMargin').value=bedPrefs.margin
 write('bed',bedPrefs);updateBedUI();if(redraw&&mesh)refresh(mesh.exactScene||mesh)}
$('bedLimit').onchange=()=>{bedPrefs.limit=$('bedLimit').checked;persistBed(true)}
for(const [id,key] of [['bedSize','size'],['bedDepth','depth']])$(id).onchange=()=>{
 bedPrefs[key]=Math.max(10,Math.min(5000,Number($(id).value)||256));persistBed(true)
}
$('bedMargin').onchange=()=>{bedPrefs.margin=Math.max(0,Math.min(60,Number($('bedMargin').value)||0));$('bedMargin').value=bedPrefs.margin;persistBed(true)}

$('autoUnzip').onchange=()=>{autoUnzip=$('autoUnzip').checked;write('autoUnzip',autoUnzip)}
$('unzipLine').hidden=!(window.raveSystemFont&&window.showDirectoryPicker)
$('autoUnzip').checked=autoUnzip
function sync(resetView=false){
 p=normalize(p)
 p.layers=normalizeLayers(p.layers||[])
 const bounds=limits(p)
 $('structure').value=[3,4,6].includes(p.shape)?p.shape:-1
 $('rails').hidden=![3,4].includes(p.shape)
 $('tips').hidden=!p.open
 bounds.rail=[0,Math.floor(p.w*32)/100,.01];bounds.tipRound=[0,p.w/2,.01]
 $('riskList').replaceChildren();$('riskSummary').replaceChildren()
 const simple=p.shape===6&&studio.advanced
 $('pattern').hidden=simple
 $('profile').hidden=p.shape===6
 $('baseSlope').hidden=p.shape!==6
 for(const b of $('baseSlope').children)b.setAttribute('aria-pressed',String(b.dataset.slope===p.profile))
 $('patterns').hidden=simple
 $('basePatternTitle').querySelector('h2').textContent=simple?'Bordures':'Motif'
 $('edgeWarning').hidden=!(p.pose==='flat'&&p.shape===6&&p.edge>0)
 $('edgeWarning').textContent=p.profile==='round'?'Bord arrondi côté plateau. Vérifie la première couche et les surplombs, même avec une bordure d’adhérence.':'Chanfrein sur le plateau. Contrôle la largeur de contact dans le trancheur.'
 bounds.alternate=[2,Math.min(p.n,8),1]
 if(p.alternate>=2)p.alternate=Math.min(p.alternate,p.n)
 for(const [key,{row,num,range}]of Object.entries(controls)){
  row.hidden=(key==='edge'&&p.shape!==6)||(key==='open'&&p.open===0)||(key==='tipWidth'&&p.shape!==5)||(['n','g'].includes(key)&&!multi(p))||(key==='h'&&isSmooth(p))
  if(key==='h')row.firstChild.textContent=p.shape===5?'Hauteur de pointe':'Relief'
  let [min,max,step]=bounds[key]
  if(p.expert&&['d','t','w','h','n','g','pins','gap'].includes(key)){
   min=Math.max(1,min*.7);max*=1.5
   if(step===1){min=Math.ceil(min);max=Math.floor(max)}
  }
  for(const input of [num,range]){
   input.min=min;input.max=max;input.step=step;input.value=p[key]
  }
  if(NONLINEAR_BASE.has(key)){
   Object.assign(range.dataset,{min,max})
   range.min=0;range.max=1000;range.step=1;range.value=valueToTravel(p[key],min,max,key)*1000
  }
  if(p.expert){num.removeAttribute('min');num.removeAttribute('max');num.step='any'}
  range.style.setProperty('--fill',100*(Number(range.value)-range.min)/(range.max-range.min||1)+'%')
  range.setAttribute('aria-valuetext',fmt(p[key])+units(key))
 }
 updatePassage()
 $('isOpen').hidden=p.type==='collier'||p.pose==='feet'
 $('isOpen').firstChild.textContent=p.open?'Torque':'Torque ouvert'
 $('isOpen').setAttribute('aria-pressed',!!p.open)
 $('isOpen').title=p.open?'Fermer l’anneau du bras':'Ajouter une ouverture au bras'
 for(const type of ['bracelet','collier'])$(type).setAttribute('aria-pressed',p.type===type)
 $('motifName').textContent=motifs[p.shape]
 for(const el of $('patterns').children)el.setAttribute('aria-pressed',Number(el.dataset.shape)===p.shape)
 press('round',p.profile==='round');press('chamfer',p.profile==='chamfer')
 $('legacy').hidden=p.profile!=='legacy'
 syncColors();updateWrist()
 for(const key of ['flat','feet','stand'])press(key,key===p.pose)
 $('supports').hidden=p.pose!=='stand'
 $('poseInfo').textContent=({flat:'L’anneau repose sur un bord. La largeur donne la hauteur imprimée.',feet:'Les deux extrémités touchent le plateau. Contrôle le sommet intérieur de la voûte avant impression.',stand:'Le bijou et son berceau sont reliés par des picots. Fais un essai avant une grande impression.'})[p.pose]
 $('heatKey').hidden=!showHeat
 $('heatKey').textContent='Surplombs sous '+p.angle+'°'
 press('heat',showHeat)
 for(const el of $('shelf').querySelectorAll('.card[data-id]')){
  const active=selected===el.dataset.id
  el.classList.toggle('active',active)
  el.firstChild.setAttribute('aria-pressed',active)
 }
 $('pieceName').textContent=nameOf(p)
 mesh=sceneFor(visibleModel(),wrist,masks);mesh.warn=showHeat
 studio.draw(mesh.layout)
 schedulePreview()
 scheduleCutReview()
 if(p.layers.length)$('piecesHint').textContent='Ce réglage concerne les reliefs de base du 3MF. Pour les couches Studio, choisis leur rôle dans Motif et exporte en ZIP.'

 $('clamp').hidden=mesh.actualH===p.h||isSmooth(p)
 $('clamp').textContent='Relief limité à '+fmt(mesh.actualH)+' mm pour la pente choisie. Augmente la largeur ou réduis l’angle.'
 updateBedUI()

 $('pinInfo').textContent=mesh.pinCount+' picots, couleur du corps. Teste le diamètre de rupture selon le filament.'
 $('overhangInfo').textContent=mesh.separateRoles?.length?'Corps après découpe et inserts à plat contrôlés lors de la fabrication.':mesh.overhang?'Des surfaces sont sous le seuil. Contrôle les appuis dans le trancheur.':'Aucune face du bijou sous le seuil hors plateau.'
 refresh(mesh,resetView)

}
async function choose(data,id){
 if(!await guardDiscard())return false
 selectRange(null)
 end();start()
 eyes.clear();const legacyHidden=data.layers?.some(a=>a.enabled===false)
 selected=id;p=normalize(data);useBody(p.type);p.layers=normalizeLayers(p.layers||[]);base=structuredClone(p);studio.open()
 sync(true);end();markSaved()
 if(legacyHidden)toast('Anciennes couches désactivées · toutes sont maintenant actives à l’export. Vérifie le modèle.')
 return true
}
function scrollButtons(){
 const el=$('shelf')
 $('prev').disabled=el.scrollLeft<2
 $('next').disabled=el.scrollWidth-el.scrollLeft-el.clientWidth<3
}
$('prev').onclick=()=>$('shelf').scrollBy({left:-$('shelf').clientWidth*.75,behavior:'smooth'})
$('next').onclick=()=>$('shelf').scrollBy({left:$('shelf').clientWidth*.75,behavior:'smooth'})
$('shelf').onscroll=scrollButtons
new ResizeObserver(scrollButtons).observe($('shelf'))
function thumb(p){
 const canvas=document.createElement('canvas')
 canvas.width=300;canvas.height=195
 const geo=sceneFor(p);paintModel(canvas,geo,initialView(geo.p),false,false,.92)
 return canvas.toDataURL('image/webp',.94)
}
const sharing=community({get:()=>p,name:nameOf,open:choose,toast,download,load:loadProject})
function showShelf(which){
 shelfTab=which
 const list=$(which),shelf=$('shelf'),mine=which==='mine'
 $('gallery').classList.toggle('active',which==='gallery');$('presets').classList.toggle('active',which==='presets');$('mine').classList.toggle('active',mine)
 shelf.replaceChildren()
 $('count').textContent=library.length||''
 if(which==='gallery'){sharing.gallery(shelf);shelf.scrollLeft=0;requestAnimationFrame(scrollButtons);return}
 if(mine){
  const fresh=document.createElement('button')
  fresh.className='card starter';fresh.textContent='+ Nouveau'
  fresh.onclick=()=>choose({...p,otherBase:undefined,edge:0,tipRound:0,shape:6,profile:'chamfer',layers:[],custom:'',name:'Base',alternate:0},'')
  shelf.append(fresh)
 }
 const items=mine?library:[...sharing.models,...order.map(i=>({p:presets[i],id:'p'+i,image:'thumb/'+i+'.webp'}))]
 for(const entry of items){
  const card=document.createElement('div')
  card.className='card';card.dataset.id=entry.id
  const btn=document.createElement('button')
  btn.className='select';btn.title=nameOf(entry.p)+' · Ø '+fmt(entry.p.d)+' mm'
  const img=new Image()
  img.alt='';img.src=entry.image||thumb(entry.p);img.draggable=false
  const txt=document.createElement('span')
  txt.textContent=mine?nameOf(entry.p):entry.title||entry.p.name
  btn.append(img,txt)
  if(!mine&&entry.p.category){
   const badge=document.createElement('small')
   badge.className='seriesTag';badge.textContent=entry.p.category
   btn.title+=' · '+({Multi:'Plusieurs filaments',Mono:'Un filament',Kit:'Pièces à coller'})[entry.p.category]
   btn.append(badge)
  }
  btn.onclick=()=>{
   const q=entry.p
   if(mine&&q.revision>8)return toast('Création plus récente que Rave Mass V8')
   choose(mine?upgrade(q,q.revision):q,entry.id)
  }
  card.append(btn)
  const tick=document.createElement('div')
  tick.className='tick';tick.innerHTML=icon('check')
  card.append(tick)
  if(mine){
   const del=document.createElement('button')
   del.className='delete';del.setAttribute('aria-label','Supprimer '+nameOf(entry.p));del.innerHTML=icon('trash')
   del.onclick=()=>ask('Supprimer la création','Supprimer',false,'Ce modèle sera supprimé de ce navigateur.',()=>{
    const result=library.filter(e=>e.id!==entry.id)
    if(!write('library',result))return toast('Suppression impossible dans ce navigateur.')
    library=result
    if(selected===entry.id)selected=''
    showShelf('mine')
   })
   card.append(del)
  }
  card.classList.toggle('active',selected===entry.id)
  btn.setAttribute('aria-pressed',selected===entry.id)
  shelf.append(card)
 }
 shelf.scrollLeft=0;requestAnimationFrame(scrollButtons)
}
function fold(on){
 document.body.classList.toggle('folded',on)
 $('foldShelf').setAttribute('aria-expanded',!on)
 $('foldShelf').setAttribute('aria-label',on?'Afficher les modèles':'Replier les modèles')
 write('folded',on)
}
$('foldShelf').onclick=()=>fold(!document.body.classList.contains('folded'))
fold(read('folded',false))
$('presets').onclick=()=>{fold(false);showShelf('presets')}
$('gallery').onclick=()=>{fold(false);showShelf('gallery')}
$('mine').onclick=()=>{fold(false);showShelf('mine')}
function ask(title,action,naming,description,submit){
 $('cancel').hidden=false
 $('modalTitle').textContent=title
 $('body').replaceChildren()
 const field=document.createElement('input')
 if(naming){
  const label=document.createElement('label')
  label.textContent='Nom de la création'
  field.value=nameOf(p);field.required=true;field.maxLength=42
  label.append(field);$('body').append(label)
 }
 if(description){
  const txt=document.createElement('p');txt.textContent=description;$('body').append(txt)
 }
 $('ok').textContent=action
 $('form').onsubmit=e=>{
  e.preventDefault()
  const name=field.value.trim()
  if(naming&&!name){field.focus();return}
  $('modal').close();submit(name)
 }
 $('modal').showModal()
 if(naming){field.focus();field.select()}
}
$('close').onclick=$('cancel').onclick=()=>$('modal').close()
$('title').onclick=()=>ask('Renommer la création','Renommer',true,'',name=>edit(()=>{p.custom=name}))
$('save').onclick=()=>saveCreation()
async function saveZipWindows(bytes,name,root,entries){
 const names=new Set()
 for await(const key of root.keys())names.add(key.toLowerCase())
 const stem=name.slice(0,-4)
 let folder=stem,i=1
 while(names.has(folder.toLowerCase())||names.has(folder.toLowerCase()+'.zip'))folder=stem+' ('+(++i)+')'
 async function writeFile(dir,file,data){
  const handle=await dir.getFileHandle(file,{create:true}),out=await handle.createWritable()
  try{await out.write(data);await out.close()}catch(e){await out.abort().catch(()=>{});throw e}
 }
 await writeFile(root,folder+'.zip',bytes)
 const dir=await root.getDirectoryHandle(folder,{create:true})
 for(const [file,data] of entries){
  if(!/^[^\\/:*?"<>|]+$/.test(file)||file==='.'||file==='..')throw Error('Nom de fichier invalide')
  await writeFile(dir,file,data)
 }
 return {folder,unzipped:true}
}
async function download(bytes,format,model,fileName='',root=null,entries=[]){
 const slug=nameOf(model).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9-]+/g,'-').replace(/^-|-$/g,'')||'Rave-Mass'
 const suffix=format==='kit'?'-kit-a-plat':format==='zip'?'-assemblage':''
 if(format==='kit')format='zip'
 const name=fileName||slug+'-'+model.d+'mm'+suffix+'.'+format
 if(format==='zip'&&root){
  const data=await saveZipWindows(bytes,name,root,entries)
  metrics.exported(format,model.type)
  toast(data.unzipped?'ZIP conservé et décompressé · '+data.folder:'ZIP enregistré · '+data.path)
  return data
 }
 const a=document.createElement('a')
 a.download=name
 const type=({stl:'model/stl',zip:'application/zip','3mf':'model/3mf',json:'application/json'})[format]
 a.href=URL.createObjectURL(new Blob([bytes],{type}))
 document.body.append(a);a.click();a.remove();metrics.exported(format,model.type)
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 return null
}
let kitPromise
function prepareKit(){
 if(!kitPromise){
  const model=structuredClone(p)
  kitPromise=import('./manufacture.mjs').then(({fabricate})=>fabricate(model,'zip',{apply:false,angle:45})).catch(e=>{kitPromise=null;throw e})
 }
 return kitPromise
}
$('outputs').onclose=()=>{kitPromise=null;$('variants').replaceChildren()}
$('listSTL').onclick=async()=>{
 if(busy)return
 const panel=$('variants')
 if(panel.childElementCount){panel.replaceChildren();return}
 busy=true;$('endExport').disabled=true;$('exportStatus').textContent='Préparation du fichier…'
 try{
  await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
  const kit=await prepareKit()
  const pieces=kit.entries.filter(([file])=>/^\d+_.*_x\d+\.stl$/i.test(file))
  pieces.forEach(([file,bytes],i)=>{
   const m=kit.masters[i],b=document.createElement('button')
   const risk=kit.report.parts[i+1];b.className='btn';b.textContent=m.name+' · × '+m.qty+' ↓ STL'+(risk?.area>.001?' · ⚠ Surplomb à plat '+fmt(risk.area,2)+' mm²':'')
   b.style.setProperty('--swatch',p.layers[m.role-7]?.color||p.body);b.title=file;b.onclick=()=>download(bytes,'stl',p,file.split('/').pop())
   panel.append(b)
  })
  $('exportStatus').textContent='Un exemplaire par fichier. Duplique-le selon la quantité indiquée.'
 }catch(e){$('exportStatus').textContent=e.message}
 finally{busy=false;$('endExport').disabled=false}
}
$('export').onclick=$('printExport').onclick=()=>{
 $('summary').textContent=nameOf(p)
 updateBedUI()
 const layered=p.layers.length>0,active=mesh.layout.groups.filter(g=>g.items.length)
 const count=role=>active.filter(g=>g.a.use===role).length
 const kit=count('part')>0,mask=count('mask')>0
 $('formats').classList.toggle('layered',layered)
 const title=(f,name,sub)=>{
  const span=$('formats').querySelector('[data-format="'+f+'"] span')
  span.firstChild.textContent=name;span.lastChild.textContent=sub
 }
 title('stl',kit?'STL du corps':'STL monobloc',kit?'Logements inclus, sans inserts ni modificateurs':'Un seul solide, sans couleurs ni modificateurs')
 title('3mf','3MF assemblé','Pièces et couleurs en position, sans modificateurs')
 title('zip','ZIP assemblé · STL',mask?'Toutes les pièces et les modificateurs en position':'Toutes les répétitions en position, un STL par groupe')
 $('formats').querySelector('[data-format="kit"]').hidden=!kit
 $('formatInfo').textContent='Bambu Studio · Décompresse le ZIP assemblé, sélectionne tous les STL ensemble et importe-les comme un objet à plusieurs pièces.'+(mask?' Dans Objets, clic droit sur chaque volume MODIFICATEUR, puis Changer le type → Modificateur avant de trancher.':'')+(p.pose==='stand'?' Présentoir inclus.':'')
 const info=$('formatInfo').textContent
 function mode(flat){
  press('detached',flat);press('mounted',!flat)
  $('individual').hidden=$('bedLine').hidden=!flat
  for(const b of formats)b.hidden=flat?['zip','3mf'].includes(b.dataset.format):['kit','plates'].includes(b.dataset.format)
  $('formatInfo').textContent=flat?'Le 3MF multiplateau utilise les repères Bambu Studio. Vérifie le plateau, les filaments et les positions. Utilise le ZIP pour les modificateurs.':info
  $('exportStatus').textContent=''
 }
 $('flatOptions').hidden=!kit
 $('detached').onclick=()=>mode(true)
 $('mounted').onclick=()=>mode(false)
 mode(kit)
 $('outputs').showModal();showRisks();
 if($('cutReview').textContent)$('riskList').append($('cutReview').textContent.replace('Proposer une correction',''))
 $('outputs').scrollTop=0
}
let busy=false
$('endExport').onclick=()=>{if(!busy)$('outputs').close()}
$('outputs').oncancel=e=>{if(busy)e.preventDefault()}
const formats=document.querySelectorAll('#formats button')
for(const btn of formats)btn.onclick=async()=>{
 if(busy)return
 busy=true
 const model={...p},f=btn.dataset.format
 for(const b of formats)b.disabled=true
 $('endExport').disabled=true
 $('exportStatus').textContent='Préparation du fichier…'
 try{
  const root=autoUnzip&&window.raveSystemFont&&window.showDirectoryPicker&&['kit','zip'].includes(f)?await window.showDirectoryPicker({id:'raveZip',mode:'readwrite'}):null
  await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
  let prepared,options=null
  if(f!=='json'&&mesh.layout.groups.some(g=>g.a.use==='part'&&g.items.length)){
   $('exportStatus').textContent='Contrôle du corps et des inserts à plat…'
   const {chooseRelief}=await import('./pocket-dialog.mjs')
   const choice=await chooseRelief(model,await prepareKit(),id=>studio.editSeat(id))
   if(!choice){$('exportStatus').textContent='';return}
   prepared=choice.kit;options=choice.options
   $('exportStatus').textContent='Préparation du fichier…'
  }
  if(f==='plates'){
   const {platesFile}=await import('./plates.mjs')
   const margin=bedPrefs.margin
   const result=platesFile(prepared??await prepareKit(),bedPrefs.size,zip,margin,bedPrefs.depth)
   await download(result.bytes,'3mf',model,'Rave-Mass-'+result.count+'-plateaux.3mf')
   $('outputs').close();toast('3MF · '+result.count+' plateaux');return
  }
  const result=f==='stl'&&prepared?{bytes:prepared.entries[0][1],count:1}:f==='kit'?{bytes:zip(prepared.entries),count:prepared.entries.length-1}:f==='json'?{bytes:JSON.stringify({application:'Rave Mass',version:8,software:"8.06",model},null,2)}:await makeFile(model,f,options)
  const saved=await download(result.bytes,f,model,'',root,result.entries??prepared?.entries)
  $('outputs').close()
  toast(saved?[(saved.unzipped?'ZIP conservé et décompressé · ':'ZIP enregistré · ')+(saved.folder||saved.path)]:f==='json'?'Projet prêt à rouvrir dans Rave Mass':['zip','kit'].includes(f)?'ZIP · '+result.count+' fichier'+(result.count>1?'s':'')+' STL · mm':f.toUpperCase()+' · '+result.count+(result.count===1?' pièce':' pièces')+' · mm')
 }catch(e){
  if(e.name==='AbortError'){$('exportStatus').textContent='Export annulé';return}
  console.error(e)
  $('exportStatus').textContent='Export interrompu. '+e.message
 }finally{busy=false;$('endExport').disabled=false;for(const b of formats)b.disabled=false}
}
$('import').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 try{
  if(file.size>250000)throw Error('size')
  await loadProject(JSON.parse(await file.text()))
 }catch{toast('Choisis un projet JSON exporté depuis Rave Mass.')}
 e.target.value=''
}
async function loadProject({application,version,model}){
 try{
  if(application!=='Rave Mass'||!model||typeof model.name!=='string')throw Error('format')
  if(version>8)return toast('Projet plus récent que Rave Mass V8')
  const data={}
  for(const key of [...Object.keys(normalize(presets[6])),'custom']){
   if(Object.hasOwn(model,key)&&['string','number'].includes(typeof model[key]))data[key]=model[key]
  }
  if(!['d','w','t','n','h','g','open'].every(key=>Number.isFinite(data[key])))throw Error('data')
  if(model.otherBase&&typeof model.otherBase==='object')data.otherBase=dimensions(model.otherBase)
  if(model.revision===8)data.revision=8
  data.expert=model.expert===true
  data.layers=normalizeLayers(upgrade(model,version).layers)
  if(await choose(normalize(data),'')&&!data.layers.some(a=>a.enabled===false))toast('Projet ouvert · Ctrl + Z pour revenir')
 }catch{toast('Choisis un projet JSON exporté depuis Rave Mass.')}
}
function schedulePreview(){
 const seq=++previewSeq
 clearTimeout(previewTimer)
 $('view').dataset.preview='direct'
 if(!p.layers.some(a=>['part','cut','piece','join'].includes(a.use)))return
 $('view').dataset.preview='pending'
 previewTimer=setTimeout(()=>{
  if(!previewWorker){
   previewWorker=new Worker(new URL('./preview-worker.mjs',import.meta.url),{type:'module'})
   previewWorker.onmessage=({data})=>{
    if(data.seq!==previewSeq)return
    if(data.error){$('view').dataset.preview='error';toast('Aperçu simplifié · '+data.error);return}
    const result=data.result
    result.warn=showHeat;mesh.exactScene=result
    $('view').dataset.preview='exact';refresh(result)
   }
   previewWorker.onerror=()=>{$('view').dataset.preview='error';toast('Aperçu simplifié · calcul 3D indisponible')}
  }
  previewWorker.postMessage({seq,p:visibleModel(),reference:wrist,fonts:serializeLocalFonts().filter(f=>p.layers.some(a=>a.font===f.id))})
 },220)
}
let activeRange=null
function selectRange(input){
 activeRange?.classList.remove('lastRange')
 activeRange=input
 input?.classList.add('lastRange')
}
for(const ev of ['pointerdown','focusin'])document.addEventListener(ev,e=>{
 if(e.target.matches('input[type=range]'))selectRange(e.target)
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')selectRange(null)
 const k=e.key.toLowerCase(),range=activeRange
 if(!range||!range.getClientRects().length||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input:not([type=range]),textarea,select')||document.querySelector('dialog[open]'))return
 if(!['i','j','o','k','p','l'].includes(k))return
 e.preventDefault()
 const step=Number(range.step)||1
 const whole=step>=1,sign=['i','o','p'].includes(k)?1:-1
 const amount=['i','j'].includes(k)?(whole?5:1):['o','k'].includes(k)?step:Math.max(step,.1)
 range.value=Number(range.value)+sign*amount
 range.dispatchEvent(new Event('input',{bubbles:true}))
 range.dispatchEvent(new Event('change',{bubbles:true}))
})
function highlightLayer(layerId,field){
 if(!layerId)return
 const preview=sceneFor(p,wrist,masks)
 const main=riskBase(p)
 const ids=new Set(printRisks(main,preview.layout).filter(r=>r.a.id===layerId).flatMap(r=>r.ids))
 let offset=main.faces.length
 for(const g of preview.layout.groups){
  if(['mask','cut'].includes(g.a.use))continue
  for(const item of g.items){
   const end=offset+item.mesh.faces.length
   if(g.a.id===layerId&&(!ids.size||ids.has(item.index+1)))preview.roles.fill(6,offset,end)
   offset=end
  }
 }
 refresh(preview)
}
studio=editor({get:()=>p,replace:value=>{p=value},update:layers=>{p={...p,layers}},edit,start,end,sync,page,toast,toggleEye,highlight:highlightLayer,
 clear:()=>choose({...p,otherBase:undefined,edge:0,tipRound:0,shape:6,profile:'chamfer',layers:[],custom:'',name:'Base',alternate:0},'')})
studio.open()
showShelf(library.some(e=>e.id===selected)?'mine':'presets')
sync(true)
markSaved()
metrics.start()
$('help').onclick=()=>{
 const el=document.createElement('div')
 el.className='guide'
 const intro=document.createElement('p')
 intro.className='data'
 intro.textContent='Ø intérieur '+fmt(p.d)+' mm · '+(p.open?'Ouverture '+p.open+' mm':(p.type==='collier'?'Cou toujours ouvert':'Bras fermé'))+' · Largeur '+fmt(p.w)+' mm'
 el.append(intro)
 const notes=[
  ['Logement des filles','La mère détermine les positions. Dans Insert séparé, Creuser dans choisit la pièce à usiner. En automatique, le centre de la fille détermine son support. À profondeur zéro il n’y a pas de logement. Le STL du corps montre les creux du bijou. Vérifie le fichier individuel pour les creux d’une mère imprimée à part.'],
  ['À clipser · bêta','Essaie Déclic. Les deux languettes latérales et les encoches correspondantes sont prévues pour des hexagones ou rectangles sur une base lisse. Teste un insert avant toute la série. Laisse au moins 0,8 mm au fond et ajuste le jeu par côté.'],
  ['Créer un lettrage','Dans Motif, sélectionne Aa. La taille indique la hauteur des capitales. Pour une inscription affleurante, choisis Pièce intégrée puis Toute la paroi. Pour graver, choisis Découpe puis Surface du bijou. Vérifie les accents et les petites parties détachées.'],
  ['Encastrer à plat','Choisis Insert séparé pour une pièce à coller ou à clipser. Chaque lettre possède son propre fond plat. La face visible peut suivre la courbe. Vérifie les logements avec Aperçu 3D. Le ZIP des pièces séparées fournit les pièces et leurs quantités.'],
  ['Fond et jeu','Le fond est la paroi laissée sous le logement, hors trou volontaire. Pour descendre sous 0,6 mm, active le réglage de fond fin. Le jeu par côté agrandit le logement sur chaque bord. Le jeu au fond remonte la pièce. Un trou permet de la repousser de l’intérieur. Teste les tolérances sur ton imprimante.'],
  ['Ajuster au clavier','Touche un curseur. P et L augmentent et diminuent la valeur, O et K règlent finement, I et J par grands crans. Échap désactive les touches.'],
  ['Entre deux motifs','Sélectionne la couche mère puis + Fille. Dans Répartition, choisis Intercalé. L’intervalle de 50 % place une fille au milieu de deux mères successives. Choisis 1 sur N pour en sauter. Sur un torque, la répartition s’arrête à l’ouverture.'],
  ['Symétrie axiale','Décale le motif vers un bord et active la symétrie axiale. Miroir retourne la forme et ses filles. Copie liée garde leur orientation. Les deux côtés se règlent avec la même couche.'],
  ['Contact du motif','Utilise Relief pour augmenter la saillie et Décalage radial pour enfoncer le motif. Le décalage est limité au contact du support. La continuité du solide est aussi contrôlée à l’export.'],
  ['Composer dans Studio','Clique sur + Mère pour créer une répétition sur la base. Sélectionne une couche dans la liste ou sur le bijou et clique sur + Fille. Dans Répartition, choisis toutes les mères, une sur N ou une seule. Le rayon permet de répartir plusieurs filles autour de chaque mère. Sur une base à motifs, Corps du bijou puis + Fille suit ses répétitions.'],
  ['Gérer les couches','L’œil masque seulement la couche dans la vue. Les flèches changent l’ordre des couches sœurs. Le menu Mère déplace une branche. Une découpe retire la matière de toutes les pièces traversées. Masque les rayures avec l’œil pour inspecter les trous. La suppression et le changement de modèle sont annulables.'],
  ['Fabriquer','Le résultat des découpes et logements apparaît automatiquement. Le ZIP assemblé conserve toutes les positions. Le ZIP des pièces séparées fournit un exemplaire par variante à coller. Dans Bambu, convertis les volumes MODIFICATEUR en modificateurs avant de trancher. Vérifie le jeu et les appuis par un essai.'],
  ['Choisir la taille',p.open?'L’ouverture correspond à la distance en ligne droite entre les deux extrémités intérieures. Vérifie le passage avec un gabarit à taille réelle avant d’imprimer une pièce rigide.':'Prévois le passage de la main pour un bras fermé. Tu peux aussi activer « Ouvert » pour régler le passage du bras.'],
  ['Lire les dimensions','L’épaisseur est celle de la base. Le relief s’ajoute à l’extérieur. Le panneau Impression permet de régler les dimensions du plateau. L’espacement se mesure en suivant la courbure de la base.'],
  ['Manipuler l’aperçu','Glisse pour tourner, fais un clic droit maintenu pour déplacer et utilise la molette ou deux doigts pour zoomer. Glisse avec Alt pour tourner autour de l’axe de vision. Un double-clic rétablit la perspective.'],
  ['Préparer l’impression','Règle la pose et les surplombs dans Impression. Importe à 100 % en millimètres et respecte la position choisie. Vérifie la voûte, les ponts et la stabilité. Les picots du présentoir sont expérimentaux.'],
  ['Garder une création','Enregistrer ajoute une copie locale. Exporter → Projet modifiable conserve les réglages dans un fichier que tu peux rouvrir et partager. Le gabarit corporel reste privé et hors du fichier.']
 ]
 if(document.documentElement.lang!=='fr')intro.textContent='Ø '+fmt(p.d)+' mm · ↔ '+fmt(p.w)+' mm'
 for(const [title,content] of guide(notes)){
  const a=document.createElement('strong'),b=document.createElement('p')
  a.textContent=title;b.textContent=content;el.append(a,b)
 }
 $('modalTitle').textContent='Repères de conception'
 $('body').replaceChildren(el)
 $('ok').textContent='Compris';$('cancel').hidden=true
 $('modal').onclose=()=>{$('cancel').hidden=false}
 $('form').onsubmit=e=>{e.preventDefault();$('modal').close()}
 $('modal').showModal()
}

const narrow=window.matchMedia('(max-width: 800px)')
function dockWrist(){
 const el=$('wristPanel')
 if(narrow.matches&&!$('scene').classList.contains('large'))document.querySelector('.tabs').after(el)
 else $('scene').append(el)
}
narrow.addEventListener('change',dockWrist)
new MutationObserver(dockWrist).observe($('scene'),{attributes:true,attributeFilter:['class']})
dockWrist()

import {languages,guide} from './lang.mjs'
languages()
updatePassage()

$('structure').onchange=e=>edit(()=>{p=normalize({...p,shape:+e.target.value,profile:'chamfer'})})

const riskNames=['Porte-à-faux sous 45°','Motif sans appui détecté','Contact fragile ou dépassement','Motif enterré']
const riskText=['Une face descendante sous 45° ou une partie du contour peut manquer de support. Vérifie le tranchage et les chanfreins.','Les points examinés ne touchent pas le support. Rapproche le motif ou décale-le vers un brin.','Moins de la moitié des points examinés sont en contact, ou le motif dépasse du bord ou de l’ouverture. Augmente la liaison ou réduis le dépassement.','Le relief recouvre le motif aux points examinés. Augmente sa hauteur ou réduis son enfoncement.']
function riskFacts(k,layer){
 const name=layer?layer.name:'bijou'
 const common=name+' · Pente · '+p.angle+'° · Relief · '+fmt(layer?.h??p.h)+' mm · Largeur · '+fmt(p.w)+' mm.'
 if(k===0)return [
  'Pente de référence 45° · Seuil actuel · '+p.angle+'°.',
  layer?name+' · Relief · '+fmt(layer.h,2)+' mm · Chanfrein · '+fmt(layer.bevel,2)+' mm.':'Vérifie les reliefs et les bords de la base.',
  'Un petit dépassement peut laisser des fils affaissés. Un support élevé peut marquer la face inférieure et gêner le ponçage.',
  'Paramètres à vérifier : angle, relief, chanfrein, pente du profil, pose à plat ou sur présentoir.'
 ]
 if(k===1)return [
  'Aucun contact fiable sous le motif · « '+name+' ».',
  'Dépassement possible du bord ou de l’ouverture, ou motif trop éloigné du support.',
  'Paramètres à vérifier : taille, décalage radial, décalage axial, phase, distance et point d’ancrage.',
  common
 ]
 if(k===2)return [
  'Support : moins de la moitié des points touchent le support, ou contact fragile.',
  'Dépassement du bord, de l’ouverture ou de la mère ; vérifie la symétrie et le rayon.',
  'Paramètres à vérifier : taille, axial, phase, distance, nombre de répétitions et chevauchement.',
  common
 ]
 return [
  'Motif enterré : le relief recouvre le motif aux points examinés.',
  'Support : le motif peut dépasser sous le plateau ou manquer d’appui vers l’intérieur.',
  'Paramètres à vérifier : relief, décalage radial, point d’ancrage et épaisseur de la base.',
  common
 ]
}
function explain(k,next,layer){
 const box=$('riskHelp')
 $('riskTitle').textContent=riskNames[k]
 const facts=$('riskFacts');facts.replaceChildren()
 for(const [i,text]of riskFacts(k,layer).entries()){
  const line=document.createElement('div')
  line.textContent=text
  if(i===0)line.className=k===1||k===3?'riskDanger':'riskWarn'
  facts.append(line)
 }
 $('riskDetail').textContent=riskText[k]+' · Estimation géométrique à vérifier dans le trancheur.'
 $('skipRisk').checked=read('skipRisk'+k,false)
 box.onclose=()=>{write('skipRisk'+k,$('skipRisk').checked);next?.()}
 box.showModal()
}
function scheduleCutReview(){
 clearTimeout(cutTimer)
 const source=mesh,ids=new Set(mesh.layout.groups.filter(g=>g.borderCut).map(g=>g.a.id))
 const panel=$('cutReview')
 panel.replaceChildren()
 if(!ids.size)return
 cutTimer=setTimeout(async()=>{
  try{
   const {assess}=await import('./cut-review.mjs')
   if(mesh!==source)return
   const result=await assess(p)
   if(mesh!==source)return
   mesh.printSize=result.size;mesh.printCenter=result.center;updateBedUI();refresh(mesh.exactScene||mesh)
   if(!result.warnings.length)return
   const fix=document.createElement('button')
   fix.type='button';fix.className='btn';fix.textContent='Proposer une correction'
   panel.append('Coupe de bordure · '+result.warnings.join(' · ')+' ',fix)
   $('alertOverlay').hidden=$('alertHead').hidden=false
   fix.onclick=async()=>{
    fix.disabled=true
    try{
     for(const ratio of [.9,.75,.5]){
      const layers=normalizeLayers(p.layers.map(a=>ids.has(a.id)?{...a,size:a.size*ratio}:a))
      const trial=await assess({...p,layers})
      if(mesh!==source)return
      if(trial.score>=result.score)continue
      if(confirm('Réduire les découpes de '+Math.round(100*(1-ratio))+' % ? '+(trial.warnings.join(' · ')||'Aucun risque résiduel détecté.')))edit(()=>{p={...p,layers}})
      return
     }
     toast('Aucune amélioration trouvée. Vérifie les supports dans le trancheur.')
    }catch(e){toast(e.message)}finally{fix.disabled=false}
   }
  }catch(e){if(source===mesh){panel.textContent='Contrôle de coupe indisponible · '+e.message;$('alertOverlay').hidden=false}}
 },360)
}
function showRisks(){
 $('riskSummary').replaceChildren()
 const list=$('riskList'),seen=new Set(),adapted=new Set()
 list.replaceChildren()
 const risks=printRisks(riskBase(p),mesh.layout)
 if(!mesh.separateRoles?.length&&mesh.overhang>0&&!risks.some(r=>r.k===0)){
  const line=document.createElement('button')
  line.type='button';line.style.color='#ffb358'
  line.textContent='Paramètres du bijou · Faces à vérifier · '+mesh.overhang+' · Pente · '+p.angle+'°'
  line.title='Surplombs estimés sous la pente choisie'
  line.onclick=()=>explain(0)
  list.append(line)
  const locate=line.cloneNode(true);locate.title=line.title;locate.onclick=()=>explain(0)
  $('riskSummary').append(locate)
  if(!read('skipRisk0',false))seen.add(0)
 }
 for(const {k,a,ids,total} of risks){
  const line=document.createElement('button')
  line.type='button';line.style.color=k===1||k===3?'#ff646f':'#ffb358'
  line.textContent=a.name+' · '+riskNames[k]+' · '+ids.length+'/'+total
  line.title='Occurrences '+ids.join(', ')
  line.onclick=()=>explain(k,null,a)
  list.append(line)
  const locate=line.cloneNode(true)
  locate.title='Afficher les occurrences '+ids.join(', ')
  locate.onclick=()=>{
   const preview=sceneFor(p,wrist,masks)
   let offset=riskBase(p).faces.length
   for(const g of preview.layout.groups){
    if(['mask','cut'].includes(g.a.use))continue
    for(const [j,item] of g.items.entries()){
     const end=offset+item.mesh.faces.length
     if(g.a.id===a.id&&ids.includes(j+1))preview.roles.fill(6,offset,end)
     offset=end
    }
   }
   refresh(preview)
   explain(k,null,a)
  }
  $('riskSummary').append(locate)
  if(!read('skipRisk'+k,false))seen.add(k)
  if(adapted.has(a.id)||['inside','through'].includes(a.anchor))continue
  adapted.add(a.id)
  const fix=document.createElement('button')
  fix.className='btn'
  fix.textContent='Proposer une adaptation · '+a.name
  fix.onclick=async()=>{
   const current=mesh
   fix.disabled=true;fix.textContent='Recherche d’un meilleur appui…'
   const before=risks.reduce((n,r)=>n+r.ids.length,0)
   let best=before,choice
   for(const anchor of ['surface','body','envelope'])for(const radial of [0,-.3,-.6,-1]){
    if(radial<=-a.h+.1)continue
    await new Promise(done=>requestAnimationFrame(done))
    if(current!==mesh||!$('outputs').open||!fix.isConnected)return
    const candidate={...p,layers:p.layers.map(l=>l.id===a.id?{...l,anchor,radial}:l)}
    const base=riskBase(candidate),layout=resolveForRisk(base)
    if(layout.error||layout.issue)continue
    const score=printRisks(base,layout).reduce((n,r)=>n+r.ids.length,0)
    if(score<best){best=score;choice=candidate}
   }
   fix.disabled=false;fix.textContent='Proposer une adaptation · '+a.name
   if(!choice){fix.textContent='Aucun gain détecté · vérifie la position et les supports';return}
   const l=choice.layers.find(l=>l.id===a.id)
   if(confirm(a.name+' · '+({body:'Corps',envelope:'Enveloppe',surface:'Surface'})[l.anchor]+' · '+l.radial+' mm pour toute la couche. Alertes estimées '+before+' → '+best+'. Appliquer et revoir le bijou ?')){
    $('outputs').close();edit(()=>{p=choice})
   }
  }
  list.append(fix)
 }
 if($('riskSummary').childElementCount){$('alertOverlay').hidden=false;$('alertHead').hidden=false}
 const queue=[...seen]
 function next(){if(queue.length&&$('outputs').open){const k=queue.shift();explain(k,next,risks.find(r=>r.k===k)?.a)}}
 next()
}
