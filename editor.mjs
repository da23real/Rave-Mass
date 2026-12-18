import {normalize as normalBase,build as normalBaseMesh} from './geometry.mjs'
import {fonts,validText,importLocalFont,serializeLocalFonts,removeLocalFont} from './profiles.mjs'
import {reliefLimit,normalizeLayers,tree,fitLayers,resolve,supported,radialLimits,macroLimits,blank,ranges,shapes,uses,path,dissociate} from './layers.mjs'
import {icon} from './icons.mjs'
import {NONLINEAR_LAYER,progressiveStep,snapProgressive,valueToTravel,travelToValue} from './slider.mjs'
const $=id=>document.getElementById(id)
const id=()=>crypto.randomUUID()
const press=(el,on)=>el.setAttribute('aria-pressed',String(!!on))
const el=(tag,c,txt)=>{const a=document.createElement(tag);if(c)a.className=c;if(txt)a.textContent=txt;return a}
function outlineForSize(a){
 const radians=Math.PI*a.spin/180
 return 2*Math.max(...path(a).map(([x,y])=>Math.abs(x*Math.sin(radians)+y*Math.cos(radians))))
}
const fields={
 thickness:{start:'Départ intérieur',h:'Épaisseur',bevel:'Chanfrein',bevelBottom:'Bas (ancien)'},
 seating:{seat:'Profondeur',catchDepth:'Saillie du cran',play:'Jeu par côté',bottomGap:'Jeu au fond'},
 holeSize:{bore:'Ø du trou'},
 axialPlacement:{axial:'Décalage axial'},
 distribution:{fraction:'Intervalle',n:'Répétitions',stride:'Une mère sur',first:'Première mère',count:'Filles par mère',distance:'Rayon autour',angle:'Angle de départ'},
 geometry:{size:'Taille',ratio:'Allongement',tracking:'Espacement',sepGap:'Distance à la mère',sides:'Côtés',spin:'Rotation propre'},
 offsets:{phase:'Décalage sur le tour',radial:'Décalage radial'},
 macroFields:{macroSteps:'Étapes',macroDistance:'Distance initiale',macroSpread:'Éloignement',macroSize:'Évolution taille',macroRelief:'Évolution relief',macroRotation:'Rotation par étape',macroAxial:'Décalage axial',macroWave:'Amplitude vague',macroWaveLength:'Longueur vague',macroIrregularity:'Irrégularité',macroSeed:'Graine'}
}
const hints={
 piece:'Une pièce par couche, toutes les répétitions en position. Les couches du bas sont prioritaires à l’export multipièce.',
 join:'Même pièce et même filament que son support, y compris dans le ZIP et le 3MF.',
 mask:'Zone hachurée pour modifier le remplissage sans changer le bijou. Utilise le ZIP assemblé.',
 cut:'La zone rayée est soustraite à tous les solides qu’elle intersecte, y compris les inserts séparés. Vérifie l’aperçu réel automatique.',
 part:'Pièce imprimée à part. Choisis son logement et son mode de fixation.'
}
function mark(a){
 if(a.kind==='text')return '<svg viewBox="0 0 24 24" aria-hidden="true"><text x="0" y="18" stroke="none" style="font: bold 18px sans-serif">Aa</text></svg>'
 const poly=path({...blank,...a,size:18,ratio:a.kind==='oval'?.58:a.kind==='block'?.7:1})
 return '<svg viewBox="-12 -12 24 24" aria-hidden="true"><polygon points="'+poly.map(([x,y])=>x+','+(-y)).join(' ')+'" /></svg>'
}
const eye='<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="slash" d="M3 3L21 21"/></svg>'
export function editor({get,update,edit,start,end,sync,page,toast,toggleEye,highlight,replace}){
 let key=null,mode='studio'
 const layers=()=>get().layers||[],selected=()=>layers().find(a=>a.id===key)
 const nodes={}
 function syncRange(range,k,value,min,max,travel){
  if(travel){
   range.value=Math.round(valueToTravel(value,min,max,k)*1000)
   range.style.setProperty('--fill',(100*Number(range.value)/1000)+'%')
  }else{
   range.value=value
   range.style.setProperty('--fill',100*(value-min)/(max-min||1)+'%')
  }
 }
 const isExpert=()=>mode==='expert'
 function setModeVisual(next){
  mode=next
  const on=mode!=='express'
  document.body.classList.toggle('advanced',on)
  document.body.classList.toggle('expert',isExpert())
  press($('studio'),mode==='studio');press($('express'),mode==='express');press($('expert'),isExpert())
  $('expertWarning').hidden=!isExpert()
  $('designName').textContent=on?'Base':'Création'
 }
 function show(on,focus=false){
  const next=typeof on==='string'?on:on?'studio':'express'
  if(next!=='expert'&&get().expert){
   const original=get()
   const proposal=normalBase({...original,expert:false,layers:normalizeLayers(layers().map(a=>({...a,expert:false})))})
   proposal.layers=corrected(proposal)
   const baseline={...original,expert:false,layers:layers().map(a=>({...a,expert:false}))}
   if(JSON.stringify(baseline)!==JSON.stringify(proposal)){
    if(!confirm('Adapter le bijou aux limites du Studio ? OK applique les corrections. Annuler conserve le mode Expert et toutes les valeurs.'))return
    setModeVisual(next)
    edit(()=>replace(proposal))
    toast('Adaptation effectuée · Ctrl + Z pour annuler')
   }else replace(proposal)
  }
  if(next==='expert')replace({...get(),expert:true,layers:layers().map(a=>({...a,expert:true}))})
  setModeVisual(next)
  if(focus)page(mode!=='express'&&selected()?'layer':'design')
 }
 function focus(k,scroll=true){
  key=k
  if(mode==='express')show('studio')
  page(k?'layer':'design')
  draw()
  if(scroll){
   const list=$('layerList'),row=list.querySelector('.current')
   if(row)list.scrollTop=Math.max(0,row.offsetTop-list.clientHeight/2+row.clientHeight/2)
  }
  if(innerWidth<=800&&scroll)document.querySelector('aside').scrollIntoView({block:'start'})
 }
 function save(arr,next,select=true){
  try{
   const tagged=mode==='expert'?arr.map(a=>({...a,expert:true})):arr
   const fresh=normalizeLayers(tagged)
   edit(()=>{key=next;update(fresh)})
   if(select)focus(next)
  }catch(e){toast(e.message)}
 }
 function patch(obj,live=false){
  const a=selected();if(!a)return
  const expert=isExpert()||a.expert
  if(expert&&Object.values(obj).some(x=>typeof x==='number'&&Math.abs(x)>1e8)){
   toast('Valeur trop grande pour la précision du maillage.')
   return
  }
  if(expert&&obj.expert===undefined)obj={...obj,expert:true}
  if(obj.disposition==='sides'&&!a.distance){
   const mother=layers().find(x=>x.id===a.parent)
   obj.distance=Math.ceil(((mother?.size||a.size)+a.size)*5+5)/10
  }
  if(obj.count>1&&a.count===1&&!a.distance)obj.distance=Math.round(a.size*8)/10

  if(obj.policy)obj.first=1
  if(!expert&&'h' in obj){
   const max=reliefLimit(get(),a)
   if(obj.h>Math.max(max,a.h)){obj.h=max;toast('Limite de relief · '+max.toLocaleString('fr-FR')+' mm pour cette pente.')}
  }
  if(!expert&&obj.seat!=null&&!a.pierce){
   const max=layout.groups.find(g=>g.a.id===key)?.available
   if(Number.isFinite(max))obj.seat=Math.max(0,Math.min(obj.seat,Math.floor((max-.6)*10+.00001)/10))
  }
  const next=normalizeLayers(layers().map(x=>x.id===key?{...x,...obj}:x))
  if(expert&&Object.entries(obj).some(([k,v])=>typeof v==='number'&&Math.abs(next.find(x=>x.id===key)[k]-v)>.001))toast('Valeur ajustée à la limite géométrique ou au nombre d’occurrences.')
  const index=next.findIndex(x=>x.id===key)
  const limited=supported(get(),next[index])
  if(!expert){
   for(const field of ['radial','start'])if(field in obj&&limited[field]!==next[index][field]){
    toast('Limite de contact · '+limited[field].toLocaleString('fr-FR')+' mm')
   }
   next[index]=limited
  }
  const changing=obj.kind!=='text'&&Object.keys(obj).some(k=>['size','n','spin','axial','phase','ratio','sides','angle','distance','count','kind','fraction','disposition','sepGap','sepLayout','macroOn','macroSteps','macroDistance','macroSpread','macroSize','macroRelief','macroRotation','macroAxial','macroWave','macroWaveLength','macroIrregularity','macroSeed'].includes(k))
  if(changing){
   const tried=resolve({p:{...get(),layers:next}},false)
   const prev=layout.groups.find(g=>g.a.id===key),group=tried.groups.find(g=>g.a.id===key)
   if(tried.error||(!expert&&!live&&!('count' in obj)&&!a.macroOn&&!obj.macroOn&&!obj.disposition&&(!prev.outside&&group.outside||!prev.crowded&&group.crowded))){
    draw()
    toast(tried.error||(group.crowded?'Limite de répétition · autorise la superposition pour continuer.':'Limite du bijou · réduis la taille ou le décalage.'))
    return
   }
  }
  if(live){start();update(next);sync()}else edit(()=>update(next))
 }
 $('studio').onclick=()=>{show('studio',true);sync()}
 $('expert').onclick=()=>{show('expert',true);sync();toast('Mode Expert · nombres libres, écrêtage désactivé')}
 $('express').onclick=()=>{show('express',true);sync();if(layers().length)toast('Couches conservées · retrouve-les dans Studio')}
 $('view').addEventListener('selectlayer',e=>{if(mode!=='express')focus(e.detail)})
 $('newMother').onclick=$('firstLayer').onclick=()=>{
  const {w,d,t,open}=get(),m=layers().filter(a=>!a.parent)
  const n=Math.max(1,Math.round((Math.PI-Math.asin(open/d))*(d+2*t)/23))
  const item={id:id(),front:'curved',use:'piece',name:nextName(false),n,h:Math.min(2,w*.2),bevel:Math.min(2.5,w*.25),size:Math.min(18,.76*w),phase:m.length?180/n:0,color:m.length%2?'#8f88ee':blank.color}
  save([...layers(),item],item.id)
 }
 $('newChild').onclick=()=>{
  const a=selected(),p=get()
  if(!a&&p.shape>=5)return
  const size=a?Math.max(1,a.size*.48):Math.max(1,Math.min(p.w*.45,(Math.PI-Math.asin(p.open/p.d))*(p.d+2*p.t)/p.n*.58))
  const item={id:id(),front:'curved',use:'piece',parent:a?.id||null,onBase:!a,name:nextName(true),kind:'disk',color:a?.color==='#d7d9ec'?'#ff61ae':'#d7d9ec',size,h:Math.min(1.5,size*.3),bevel:Math.min(1.8,size*.36)}
  if(a?.kind==='text'&&a.use==='part')item.disposition='between'
  save([...layers(),item],item.id)
 }
 $('dropLayer').onclick=()=>{
  const a=selected();if(!a)return
  const branch=new Set([a,...tree(layers(),key)])
  const fresh=layers().filter(b=>!branch.has(b))
  save(fresh,a.parent||fresh[0]?.id||null)
  toast('Suppression · Ctrl + Z pour rétablir')
 }
 $('cloneLayer').onclick=()=>{
  const a=selected();if(!a)return
  const branch=[a,...tree(layers(),key)],keys=new Map(branch.map(x=>[x.id,id()]))
  const clone=branch.map(x=>({...x,id:keys.get(x.id),parent:keys.get(x.parent)||x.parent}))
  clone[0].name=a.name.slice(0,34)+' · copie'
  if(a.parent||a.onBase)clone[0].axial=a.axial+a.size*.6
  else clone[0].phase=(a.phase+180/a.n+540)%360-180
  save([...layers(),...clone],clone[0].id)
 }
 function nextName(child,except){
  const prefix=child?'Fille ':'Mère ',names=new Set(layers().filter(a=>a.id!==except).map(a=>a.name))
  let i=1
  while(names.has(prefix+i))i++
  return prefix+i
 }
 function layerText(a){
  const title='Rave Mass · '+a.name+' · '+uses[a.use]+' · '+shapes[a.kind]
  const parent=layers().find(b=>b.id===a.parent)?.name||'Corps du bijou'
  return title+'\nMère : '+parent+'\nTaille : '+a.size+' mm · Relief / profondeur : '+a.h+' mm\n'+JSON.stringify(a,null,2)
 }
 function parseLayerText(text){
  const data=JSON.parse(text.slice(text.indexOf('{')))
  if(!Object.hasOwn(shapes,data.kind)||!Object.hasOwn(uses,data.use))throw Error('Copie d’abord les paramètres d’une couche.')
  return data
 }
 function copyText(text,ok='Paramètres copiés dans le presse-papiers'){
  const fallback=()=>{
   const area=document.createElement('textarea')
   area.value=text;area.style.position='fixed';area.style.opacity='0'
   document.body.append(area);area.select()
   try{if(!document.execCommand('copy'))return toast('Presse-papiers inaccessible')}finally{area.remove()}
   toast(ok)
  }
  if(navigator.clipboard?.writeText)return navigator.clipboard.writeText(text).then(()=>toast(ok),fallback)
  fallback();return Promise.resolve()
 }
 $('copyLayer').onclick=()=>{const a=selected();if(a)copyText(layerText(a),'Paramètres copiés · « '+a.name+' »')}
 $('pasteLayer').onclick=async()=>{
  const a=selected();if(!a)return
  try{
   let text
   if(navigator.clipboard?.readText)text=await navigator.clipboard.readText()
   else throw Error('Presse-papiers inaccessible')
   const data=parseLayerText(text)
   if(selected()?.id!==a.id)return
   const merged={...a,...data,id:a.id,name:a.name,parent:a.parent,onBase:a.onBase,enabled:a.enabled}
   const next=normalizeLayers(layers().map(x=>x.id===key?merged:x))
   edit(()=>update(next));focus(key)
   toast('Paramètres collés · « '+next.find(x=>x.id===key).name+' »')
  }catch(e){toast('Collage impossible · '+e.message)}
 }
 $('copyAllLayers').onclick=()=>copyText('Rave Mass V8.06 · Paramètres complets\n'+JSON.stringify(get(),null,2))
 function siblings(){return layers().filter(x=>x.parent===selected()?.parent)}
 for(const [delta,button]of [[-1,'moveUp'],[1,'moveDown']])$(button).onclick=()=>{
  const peers=siblings(),arr=[...layers()],a=selected(),b=peers[peers.indexOf(a)+delta]
  if(!b)return
  const i=arr.indexOf(a),j=arr.indexOf(b)
  arr[i]=b;arr[j]=a;save(arr,key,false)
 }
 $('layerName').onchange=e=>patch({name:e.target.value})
 $('layerName').onkeydown=e=>{if(e.key==='Enter')e.target.blur()}
 $('layerColor').oninput=e=>patch({color:e.target.value},true)
 $('layerColor').onblur=$('layerColor').onchange=end
 $('parentLayer').onchange=e=>{
  const v=e.target.value
  const a=selected(),parent=v==='@base'?null:v||null,onBase=v==='@base'
  const change={parent,onBase,policy:'all',first:1}
  if(a&&/^(Mère|Fille)\s+\d+$/.test(a.name)){
   const prefix=parent||onBase?'Fille':'Mère'
   change.name=nextName(parent||onBase,a.id)
  }
  patch(change)
 }
 $('anchor').onchange=e=>patch({anchor:e.target.value})
 for(const b of $('placeMode').children)b.onclick=()=>patch({disposition:b.dataset.mode,...(b.dataset.mode==='between'?{carrier:'auto'}:{})})
 $('symmetry').onclick=()=>{
  const a=selected()
  if(a.symmetry!=='none'){patch({symmetry:'none'});return}
  const q=outlineForSize(a)
  const offset=a.axial===0&&q<get().w*.49?{axial:Math.round(get().w*25)/100}:{}
  patch({symmetry:'mirror',...offset})
 }
 for(const b of $('symOptions').children)b.onclick=()=>patch({symmetry:b.dataset.sym})
 $('overlap').onclick=()=>patch({overlap:!selected().overlap})
 $('adaptiveBevel').onclick=()=>{const a=selected();if(a)patch({adaptiveBevel:!a.adaptiveBevel})}
  $('waveTarget').onchange=e=>patch({waveTarget:e.target.value})
  $('macroOn').onclick=()=>{const a=selected();if(a)patch({macroOn:!a.macroOn,...(!a.macroOn&&!a.macroSize&&!a.macroWave&&a.macroDistance===2?{macroDistance:Math.min(24,a.size+.5)}:{})})}
  $('dissociate').onclick=()=>{
   const a=selected();if(!a||!a.macroOn)return
   if(a.macroSteps+layers().length-1>48)return toast('Dissociation impossible · 48 couches au maximum.')
   if(layers().some(x=>x.parent===a.id))return toast('Dissocie après avoir détaché les couches enfants.')
   const oldIds=new Set(layers().map(x=>x.id))
   const fresh=dissociate(layers(),key,()=>id(),get())
   const first=fresh.find(x=>!oldIds.has(x.id))?.id||key
   const count=fresh.length-layers().length+1
   save(fresh,first)
   if(count>0)toast('Dissocié en '+count+' filles indépendantes')
  }
 function corrected(project){
  const keep=project.expert
  const basis=normalizeLayers(project.layers.map(a=>({...a,expert:false})))
  const initial=resolve({p:{...project,layers:basis}},false)
  const fit=initial.error?basis:fitLayers({...project,layers:basis})
  const result=resolve(normalBaseMesh({...project,layers:fit}))
  return fit.map((a,i)=>{
   const g=result.groups[i]
   if(!g)return keep?project.layers[i]:a
   const target=keep?{...project.layers[i]}:{...supported(project,a)}
   if(initial.groups[i]?.crowded||initial.groups[i]?.outside){
    for(const k of ['size','axial','phase','distance'])target[k]=a[k]
   }
   if(['piece','join'].includes(a.use)&&target.h>g.limit)target.h=g.limit
   if(a.use==='part'&&Number.isFinite(g.available)&&target.seat>g.available-.6){
    target.seat=Math.max(0,Math.floor((g.available-.6)*10)/10)
    if(target.seat<=target.bottomGap)target.bottomGap=0
   }
   if(Number.isFinite(g.actualBevel)&&target.bevel>g.actualBevel)target.bevel=Math.floor(g.actualBevel*100+1e-6)/100
   return target
  })
 }
 $('alertHead').onclick=()=>{
  const mini=$('alertOverlay').classList.toggle('mini')
  $('alertHead').setAttribute('aria-expanded',String(!mini))
 }
 function applyAdapt(){
  const fit=corrected(get())
  if(JSON.stringify(fit)===JSON.stringify(layers()))return toast('Ajuste les décalages ou le nombre de répétitions.')
  edit(()=>update(fit))
  const nextLayout=resolve(normalBaseMesh(get()))
  const remaining=alertsFor(nextLayout).length
  toast(nextLayout.issue||remaining?'Correction partielle · '+Math.max(1,remaining)+' alerte'+(remaining>1?'s':'')+' restante'+(remaining>1?'s':'')+' · risques résiduels conservés':'Correction automatique appliquée · Ctrl + Z pour annuler')
 }
 $('adapt').onclick=applyAdapt
 $('autoFix').onclick=applyAdapt
 for(const button of $('roles').children)button.onclick=()=>{
  const use=button.dataset.use
  const a=selected()
  if(use==='part'&&a.use!=='part'){
   const width=a.size*Math.max(1,a.ratio)
   const R=get().d/2+get().t
   const seat=Math.min(get().t,Math.ceil(10*(R-Math.sqrt(Math.max(0,R*R-(width/2+a.play)**2))+.28))/10)
   patch({use,anchor:'surface',seat:a.seat===0?0:Math.max(a.seat,seat),front:'curved'})
  }else patch({use,...(use==='cut'?{anchor:a.kind==='text'?'surface':'through'}:{})})
 }
 for(const button of $('placement').children)button.onclick=()=>patch({policy:button.dataset.policy})
 for(const b of $('slope').children)b.onclick=()=>patch({slope:b.dataset.slope})
 for(const b of $('insertFront').children)b.onclick=()=>patch({front:b.dataset.front})
 $('carrier').onchange=e=>patch({carrier:e.target.value})
 $('pierce').onclick=()=>{
  const a=selected(),g=layout.groups.find(g=>g.a.id===a.id)
  patch({pierce:!a.pierce,seat:g.depth??a.seat})
 }
 for(const b of $('fix').children)b.onclick=()=>{
  const a=selected()
  if(b.dataset.fix==='glue')return patch({fix:'glue'})
  patch({fix:'clip',play:Math.min(.3,Math.max(.08,a.play)),bottomGap:0,bevel:Math.min(.6,a.bevel),seat:Math.max(a.seat,Math.min(3,get().t-.8))})
 }
 $('eject').onclick=()=>patch({eject:!selected().eject})
 function persistFonts(){
  try{localStorage.setItem('facette.localFonts',JSON.stringify(serializeLocalFonts()));return true}catch{return false}
 }
 function refreshTypefaces(value){
  const select=$('typeface'),keep=value!==undefined?value:select.value
  select.replaceChildren()
  for(const [key,name]of Object.entries(fonts))select.add(new Option(name,key))
  if(keep&&!Object.hasOwn(fonts,keep))select.add(new Option(keep+' · police locale manquante',keep))
  select.value=keep||'bold'
 }
 refreshTypefaces()
 $('fontImport').onclick=()=>$('fontFile').click()
 async function addFontBytes(bytes,filename,label='Police locale importée'){
  const result=importLocalFont(bytes,filename)
  const saved=persistFonts()
  refreshTypefaces(result.id)
  if(selected()?.kind==='text'&&validText(selected().text,result.id))patch({font:result.id})
  toast(label+' · '+result.name+(saved?'':' · mémoire de session seulement'))
 }
 $('fontImpact').onclick=async()=>{
  const button=$('fontImpact');button.disabled=true
  try{
   let bytes=null,source=''
   const endpoint=window.raveSystemFont
   if(endpoint&&endpoint.path==='/__font/impact'&&typeof endpoint.token==='string'){
    try{
     const response=await fetch(endpoint.path,{headers:{'X-Rave-Font':endpoint.token},cache:'no-store'})
     if(response.ok){bytes=await response.arrayBuffer();source='Windows'}
    }catch{}
   }
   if(!bytes&&typeof window.queryLocalFonts==='function'){
    try{
     const found=await window.queryLocalFonts()
     const hit=found.find(entry=>/^impact$/i.test(entry.family))||found.find(entry=>/impact/i.test(entry.fullName||''))
     if(hit){bytes=await (await hit.blob()).arrayBuffer();source='locale'}
    }catch{}
   }
   if(bytes){await addFontBytes(bytes,'Impact.ttf','Police Impact importée · '+source);return}
   toast('Impact introuvable · sélectionne impact.ttf dans la fenêtre de fichier')
   $('fontFile').click()
  }catch(err){toast('Police Impact illisible · '+err.message);$('fontFile').click()}
  finally{button.disabled=false}
 }
 $('fontItalic').onclick=()=>{
  const a=selected()
  if(!a||a.kind!=='text')return
  patch({italic:!a.italic})
 }
 $('fontFile').onchange=async e=>{
  const file=e.target.files[0];e.target.value=''
  if(!file)return
  if(file.size>12*1024*1024)return toast('Police trop lourde · maximum 12 Mo.')
  try{await addFontBytes(await file.arrayBuffer(),file.name)}
  catch(err){toast('Police locale illisible · '+err.message)}
 }
 $('fontRemove').onclick=()=>{
  const a=selected(),fontId=a?.font||$('typeface').value
  if(!fontId||!fontId.startsWith('local_')||!Object.hasOwn(fonts,fontId))return
  if(layers().some(x=>x.id!==key&&x.font===fontId&&x.kind==='text'))return toast('Cette police est utilisée sur une autre couche.')
  removeLocalFont(fontId)
  persistFonts()
  if(a?.kind==='text'&&a.font===fontId)patch({font:'bold'})
  refreshTypefaces(selected()?.font||'bold')
  toast('Police locale retirée')
 }
 $('typeface').onchange=e=>{
  if(!validText(selected().text,e.target.value)){e.target.value=selected().font;toast('Un caractère manque dans cette police.');return}
  patch({font:e.target.value})
 }
 const input=$('lettering')
 for(const b of $('alignment').children)b.onclick=()=>patch({sepLayout:b.dataset.align})
 input.oninput=()=>{
  const text=input.value.trim().normalize('NFC')
  if(!text||!text.replaceAll("*","").trim())return
  if(!validText(text,selected().font)){toast('Caractère indisponible dans cette police.');return}
  patch({text},true)
 }
 input.onblur=()=>{end();if(selected())input.value=selected().text}
 input.onkeydown=e=>{if(e.key==='Enter')input.blur()}
 for(const [kind,name] of Object.entries(shapes)){
  const b=el('button');b.title=name;b.setAttribute('aria-label',name)
  b.innerHTML=mark({kind,sides:kind==='poly'?8:5})
  b.dataset.shape=kind;b.onclick=()=>{
   const a=selected()
   if(kind===a.kind)return
   if(kind==='text'){
    patch({kind,n:1,size:Math.min(get().w*.48,12),ratio:1,h:1,bevel:.22,phase:0,tracking:1,seat:1.55,spin:0,axial:0,symmetry:'none',...(a.use==='part'?{front:'curved'}:{})})
    input.focus({preventScroll:true});input.select();return
   }
   patch({kind,ratio:kind==='oval'?.55:kind==='block'?.7:1,...(kind==='star'?{sides:5}:kind==='poly'?{sides:8}:{})})
  }
  $('shapes').append(b)
 }
 for(const [group,keys]of Object.entries(fields))for(const [k,title]of Object.entries(keys)){
  const row=el('div','adjust'),name=el('label','',title),range=el('input'),num=el('input'),box=el('div','numeric')
   const unit=k==='fraction'||k==='macroIrregularity'?'%':['angle','spin','phase','macroRotation'].includes(k)?'°':['first','count','stride','n','sides','ratio','macroSteps','macroSeed','macroWaveLength'].includes(k)?'':'mm'
  name.htmlFor=num.id='layer-'+k
  num.type='number';range.type='range'
  range.setAttribute('aria-label','Ajuster · '+title)
  const [min,max,step]=ranges[k]
  for(const input of [range,num]){input.min=min;input.max=max;input.step=step}
   num.onchange=()=>{
    if(num.value!==''&&Number.isFinite(Number(num.value)))patch({[k]:Number(num.value)})
    const sel=selected();if(!sel)return
    const eff=supported(get(),sel)
    const value=k==='seat'?layout.groups.find(g=>g.a.id===key)?.depth??eff.seat:eff[k]
    const node=nodes[k]
    num.value=value
    const travel=node.range.dataset.travel==='1'
    const mn=travel?Number(node.range.dataset.min):Number(node.range.min),mx=travel?Number(node.range.dataset.max):Number(node.range.max)
    syncRange(node.range,k,value,mn,mx,travel)
   }
  num.onkeydown=e=>{if(e.key==='Enter')num.blur()}
  range.dataset.field=k
  range.oninput=()=>{
    let v
    if(range.dataset.travel==='1'){
     const mn=Number(range.dataset.min),mx=Number(range.dataset.max)
     v=snapProgressive(travelToValue(Number(range.value)/1000,mn,mx,k),step)
     range.value=Math.round(valueToTravel(v,mn,mx,k)*1000)
    }else v=Number(range.value)
   patch({[k]:v},true)
  }
  range.onchange=range.onblur=range.onpointercancel=end
  box.append(num,el('small','',unit))
  row.append(name,range,box);$(group).append(row)
  nodes[k]={row,name,range,num}
 }
 function guessField(text){
  const t=text.toLowerCase()
  if(/trou|perçage|bore/.test(t))return 'bore'
  if(/chanfrein/.test(t))return 'bevel'
  if(/pente|surplomb|relief|insert très fin/.test(t))return 'h'
  if(/radial|contact|appui/.test(t))return 'radial'
  if(/fond|profondeur|logement|jeu|coller|extraction/.test(t))return 'seat'
  if(/superpos|répét|chevauchement/.test(t))return 'size'
  if(/texte|lettre|espace/.test(t))return 'tracking'
  if(/position n°/.test(t))return 'first'
  return 'size'
 }
 function alertsFor(layout){
  const out=[],seen=new Set()
  const push=(text,id,field)=>{if(!text||seen.has(text))return;seen.add(text);out.push({text,id,field})}
  if(layout.error)push(layout.error,layout.groups.find(g=>layout.error.startsWith(g.a.name+' · '))?.a.id||null,null)
  for(const g of layout.groups){
   const a=g.a
   if(g.outside)push(a.name+' · dépassement du bord ou de l’ouverture',a.id,'size')
   if(g.crowded)push(a.name+' · répétitions superposées',a.id,'size')
   if(g.flatInvalid)push(a.name+' · fond plat hors du support',a.id,'seat')
   if(g.problem)push(g.problem,a.id,guessField(g.problem))
   if(g.adjusted)push(a.name+' · position radiale ramenée au contact',a.id,'radial')
   if(a.h>g.limit+.001&&g.items.some(t=>!t.mount))push(a.name+' · surplomb, relief conseillé · ≤ '+g.limit.toLocaleString('fr-FR')+' mm',a.id,'h')
   if(Number.isFinite(g.floor)&&g.floor<.6-1e-6)push(a.name+' · fond fin sous 0,6 mm',a.id,'seat')
   if(Number.isFinite(g.minInsert)&&g.minInsert<.45&&a.use==='part')push(a.name+' · insert très fin',a.id,'h')
   if(Number.isFinite(g.actualBevel)&&g.actualBevel<a.bevel-.001&&!['mask','cut'].includes(a.use))push(a.name+' · chanfrein ajusté · '+Number(g.actualBevel.toFixed(2)).toLocaleString('fr-FR')+' mm',a.id,'bevel')
  }
  for(const w of layout.warnings||[]){
   if(out.some(entry=>entry.id&&w.startsWith(layout.groups.find(g=>g.a.id===entry.id)?.a.name+' · ')&&entry.field===guessField(w)))continue
   if(seen.has(w))continue
   const layer=layout.groups.find(g=>w.startsWith(g.a.name+' · '))?.a
   push(w,layer?.id||null,guessField(w))
  }
  return out
 }
 function revealField(field){
  const node=nodes[field]
  if(!node)return
  node.row.classList.remove('alertHit');node.row.classList.add('alertHit')
  if(!node.row.hidden){
   node.row.scrollIntoView({block:'center',behavior:'smooth'})
   node.num.focus({preventScroll:true})
  }
  setTimeout(()=>node.row.classList.remove('alertHit'),2600)
 }
 function openAlert(entry){
  if(entry.id)focus(entry.id,false)
  if(entry.field)revealField(entry.field)
  if(entry.id)highlight?.(entry.id,entry.field)
 }
 let layout
 function draw(newLayout){
  if(newLayout){layout=newLayout;if(get().expert!==isExpert())setModeVisual(get().expert?'expert':'studio')}
  if(!layout)return
  const {groups,error,warnings}=layout
  if(key&&!selected())key=layers()[0]?.id||null
  const a=selected(),g=groups.find(g=>g.a.id===key)
  $('newChild').disabled=!a&&get().shape>=5
  $('newChild').title=a?'Ajouter une fille à '+a.name:get().shape<5?'Suivre les motifs de la base':'Sélectionne d’abord une couche mère'
  $('copyLayer').disabled=$('pasteLayer').disabled=$('dropLayer').disabled=$('cloneLayer').disabled=!a
  const peers=siblings(),i=peers.indexOf(a)
  $('moveUp').disabled=i<=0;$('moveDown').disabled=i<0||i===peers.length-1
  $('layerNone').hidden=!!a;$('inspector').hidden=!a
  const alerts=alertsFor(layout),alertBox=$('layerAlert')
  $('alertHead').hidden=!alerts.length&&!$('riskSummary').childElementCount
  $('alertOverlay').hidden=!isExpert()&&!alerts.length&&!$('riskSummary').childElementCount
  $('alertCount').hidden=!alerts.length
  $('alertCount').textContent=alerts.length
  $('alertOverlay').classList.toggle('hasAlerts',!!alerts.length)
  alertBox.hidden=!alerts.length
  alertBox.replaceChildren(...alerts.map(entry=>{
   const btn=el('button','alertLine'+(entry.id&&entry.id===key?' current':''),entry.text)
   btn.type='button';btn.title=entry.id?'Sélectionner '+entry.text:entry.text
   btn.onclick=()=>openAlert(entry)
   return btn
  }))
  $('adapt').hidden=true
  $('autoFix').hidden=!alerts.length
  const list=$('layerList'),old=list.scrollTop,colors=$('layerColors')
  list.replaceChildren();colors.replaceChildren()
  const base=el('button','baseRow'+($('designPage').hidden?'':' current'))
  base.innerHTML=icon('bracelet')+(get().shape<5?'Corps du bijou · ×'+get().n:'Corps du bijou');base.onclick=()=>focus(null)
  list.append(base)
  for(const {a:b,items,level}of groups){
   const row=el('div','layerEntry'+(b.id===key&&!$('layerPage').hidden?' current':'')+(!items.length?' off':''))
   row.style.setProperty('--level',Math.min(4,level))
   const pick=el('button','pick'),badge=el('i'),text=el('span')
   badge.innerHTML=mark(b);badge.style.color=b.color
   text.append(el('strong','',b.name),el('small','',uses[b.use]+' · ×'+items.length))
   pick.append(badge,text);pick.title=(level?'Fille · ':'Mère · ')+b.name;pick.onclick=()=>focus(b.id)
   const visible=el('button','visible');visible.innerHTML=eye
   visible.title=(b.enabled?'Masquer':'Afficher')+' la couche · '+b.name+' (◉)'
   visible.setAttribute('aria-label',visible.title);press(visible,b.enabled)
   visible.onclick=()=>toggleEye(b.id)
   row.append(pick,visible);list.append(row)
   const c=el('button','tint',b.name);c.style.setProperty('--swatch',b.color);c.onclick=()=>focus(b.id);colors.append(c)
  }
  list.scrollTop=old
  if(!groups.length)list.append(el('p','hint',get().shape<5?'Ajoute une fille pour suivre les motifs de la base, ou une mère pour une répétition indépendante.':'Ajoute une mère pour placer les premiers motifs. Sélectionne-la pour ajouter une fille.'))
  if(!a||!g)return
  const child=!!a.parent||a.onBase
  if(document.activeElement!==$('layerName'))$('layerName').value=a.name
  $('layerColor').hidden=a.use==='join'
  $('layerColor').value=a.color
  $('shapeName').textContent=shapes[a.kind]
  $('total').textContent='× '+g.items.length
  $('placement').hidden=$('childLayout').hidden=!child
  const between=child&&a.disposition==='between',around=child&&a.disposition==='around',sides=child&&a.disposition==='sides'
  for(const b of $('placeMode').children)press(b,a.disposition===b.dataset.mode)
  $('placeHint').textContent=between?'À 50 %, le motif est à mi-chemin entre deux mères et repose sur le bijou.':sides?'Deux filles opposées. À 0°, elles suivent le tour. À 90°, elles suivent la largeur.':around?'Le rayon place une ou plusieurs filles autour du centre de la mère.':'Une fille par mère sélectionnée. Les décalages restent réglables.'
  $('placement').children[0].textContent=between?'Tous':'Toutes'
  $('placement').children[2].textContent=between?'Un seul':'Une seule'
  press($('symmetry'),a.symmetry!=='none')
  $('symOptions').hidden=$('symHint').hidden=a.symmetry==='none'
  for(const b of $('symOptions').children)press(b,a.symmetry===b.dataset.sym)
  $('symHint').textContent=!a.axial?'Règle le décalage axial. Au centre, un seul motif suffit.':a.symmetry==='mirror'?'La forme et ses filles sont réfléchies de l’autre côté du bijou.':'La copie suit les réglages et garde la même orientation.'
  $('anchor').options[0].textContent=between||!child?'Surface du bijou':'Surface du support'
  $('anchor').options[1].hidden=(!child||between)&&a.anchor!=='body'
  $('usage').textContent=hints[a.use]
  const isPart=a.use==='part',isText=a.kind==='text'
  $('macroPanel').hidden=!child
  press($('macroOn'),a.macroOn)
  $('waveLabel').hidden=!a.macroOn
  $('waveTarget').value=a.waveTarget
  $('macroTotal').textContent=a.macroOn?'× '+g.items.length:''
  nodes.distance.name.textContent=sides?'Distance à la mère':'Rayon autour'
  nodes.angle.name.textContent=sides?'Axe':'Angle de départ'
  $('macroFields').hidden=!a.macroOn
  $('dissociate').hidden=!a.macroOn
  $('macroHint').textContent=a.macroOn?'Déploie la fille en '+Math.max(1,Math.min(512,Math.round(a.macroSteps)))+' variantes. Distance initiale règle le premier écart, Éloignement ajoute sa progression. La graine fixe l’irrégularité.':'Active le déploiement pour créer une vague de variantes à partir de cette fille.'
  $('seatPanel').hidden=!isPart
  const separate=child&&!between&&!!a.parent
  $('carrierRow').hidden=!separate
  $('carrier').value=a.carrier
  $('targetHint').textContent=[g.onBody?'Corps du bijou × '+g.onBody:'',g.onMother?'Pièce mère × '+g.onMother:''].filter(Boolean).join(' · ')
  $('targetHint').hidden=!child
  for(const b of $('fix').children)press(b,b.dataset.fix===a.fix)
  $('clipHint').hidden=a.fix!=='clip'
  press($('pierce'),a.pierce)
  $('pierceInfo').hidden=!a.pierce
  nodes.catchDepth.row.hidden=a.fix!=='clip'
  $('typePanel').hidden=!isText
  if(document.activeElement!==input)input.value=a.text
  if(Array.from($('typeface').options).every(o=>o.value!==a.font))refreshTypefaces(a.font)
  $('typeface').value=a.font
  $('fontRemove').hidden=!a.font.startsWith('local_')||!Object.hasOwn(fonts,a.font)
  press($('fontItalic'),a.italic)
  for(const b of $('slope').children)press(b,b.dataset.slope===a.slope)
  for(const b of $('insertFront').children)press(b,b.dataset.front===a.front)
  press($('eject'),a.eject)
  $('holeSize').hidden=$('holeHint').hidden=!a.eject
  $('eject').hidden=!a.seat&&!a.eject
  const flat=a.use==='part'||g.items.some(t=>t.mount)
  $('anchorLine').hidden=flat
  $('anchor').value=a.anchor
  press($('overlap'),a.overlap)
  const through=!flat&&a.anchor==='through',inside=!flat&&a.anchor==='inside'
  $('rangeInfo').hidden=!(through||inside)
  const fmt=x=>x.toLocaleString('fr-FR',{maximumFractionDigits:2})
  const finite=x=>Number.isFinite(x)?fmt(Math.max(0,x))+' mm':'—'
  $('playInfo').hidden=!a.seat
  $('playInfo').textContent='Jeu total sur la largeur · '+fmt(2*a.play)+' mm'
  $('holeHint').textContent='Pour repousser la pièce depuis l’intérieur. '+(isText?'Un trou par lettre. ':'')+(Number.isFinite(g.boreMax)?'Ø conseillé au maximum '+finite(g.boreMax)+'.':'')
  $('seatInfo').textContent=(g.depth??a.seat)?'Fond hors trou · '+finite(g.floor)+'   /   Insert au plus fin · '+finite(g.minInsert):'Sans logement · pièce à coller'
  $('seatInfo').classList.toggle('caution',g.floor<.6-1e-6||g.flatInvalid||!!g.problem||g.minInsert<.45)
  if(g.problem||g.flatInvalid)$('seatInfo').textContent+=' · '+(g.problem||'Fond hors du support. Augmente la profondeur.')
  $('rangeInfo').textContent=through?'De 0 à '+fmt(get().t)+' mm · toute l’épaisseur de la base.':'De '+fmt(a.start)+' à '+fmt(a.start+a.h)+' mm · paroi de '+fmt(get().t)+' mm.'

  for(const b of $('shapes').children)press(b,a.kind===b.dataset.shape)
  for(const b of $('roles').children)press(b,a.use===b.dataset.use)
  for(const b of $('placement').children)press(b,a.policy===b.dataset.policy)
  const parent=$('parentLayer'),banned=new Set([a,...tree(layers(),a.id)])
  parent.replaceChildren(new Option('Aucune · sur le bijou',''))
  if(a.onBase||get().shape<5)parent.add(new Option('Motifs de la base · ×'+(get().shape<5?get().n:1),'@base'))
  for(const b of layers())if(!banned.has(b))parent.add(new Option(b.name,b.id))
  parent.value=a.onBase?'@base':a.parent||''
  const split=a.kind==='text'&&a.text.includes('*')
  $('alignment').hidden=!split
  for(const b of $('alignment').children)b.setAttribute('aria-pressed',String(b.dataset.align===a.sepLayout))
  const visible={sepGap:split,catchDepth:a.fix==='clip',fraction:between,phase:!between,start:inside,h:!through,n:!child,count:around,distance:around||sides,angle:around||sides,stride:child&&a.policy==='every',first:child&&a.policy!=='all',radial:a.use!=='part'&&!through&&!inside,play:a.seat>0,bottomGap:a.seat>0,tracking:isText,sides:['star','poly'].includes(a.kind),ratio:true,bevelBottom:false,bevel:!['cut','mask'].includes(a.use)&&!through&&(!inside||a.start+a.h>get().t)}
  $('adaptiveRow').hidden=!visible.bevel||a.use==='mask'||a.use==='cut'||a.bevel<=0
  $('adaptiveRow').classList.toggle('on',a.adaptiveBevel===true)
  $('adaptiveBevel').checked=a.adaptiveBevel===true
  for(const k of Object.keys(fields.macroFields))visible[k]=child&&a.macroOn
  nodes.bevel.name.textContent=isPart?'Chanfrein haut':'Chanfrein'
  nodes.size.name.textContent=isText?'Hauteur des lettres':'Taille'
  nodes.ratio.name.textContent=isText?'Largeur relative':'Allongement'
  $('slope').hidden=!visible.bevel||(!a.bevel&&!a.bevelBottom)
  const adjusted=g.actualBevel<a.bevel-.001&&visible.bevel
  $('reliefHint').hidden=!(adjusted||g.limit<30)||g.items.every(t=>t.mount)
  $('reliefHint').textContent=[adjusted?'Chanfrein effectif · '+finite(g.actualBevel):'',g.limit<30?(a.h>g.limit+.001?'⚠ Surplomb · ':'')+'Relief conseillé jusqu’à '+finite(g.limit)+' · '+get().angle+'°':''].filter(Boolean).join(' · ')
  nodes.h.name.textContent=inside?'Épaisseur':['mask','cut'].includes(a.use)?'Profondeur':'Relief'
  nodes.first.name.textContent=a.policy==='single'?(between?'Intervalle n°':'Mère n°'):'À partir de'
  nodes.stride.name.textContent=between?'Un intervalle sur':'Une mère sur'
  nodes.sides.name.textContent=a.kind==='star'?'Branches':'Côtés'
  const limits=radialLimits(get(),a)
  limits.distance=[0,Math.ceil(Math.PI*(get().d/2+get().t))]
  limits.macroAxial=[-get().w,get().w]
  limits.macroWave=[0,get().w]
  limits.macroSize=[-Math.max(8,a.size),Math.max(8,a.size)]
  limits.macroRelief=[-Math.max(5,a.h),Math.max(5,a.h)]
  const dyn=macroLimits(get(),a)
  limits.macroDistance=dyn.macroDistance
  limits.macroSpread=dyn.macroSpread
  limits.bevel=[0,Math.max(a.size/2,a.bevel)]
  limits.bevelBottom=[0,Math.max(a.bevelBottom,Math.min(5,a.size*.48))]
  limits.h=[isPart&&a.seat>0?0:.2,Math.max(a.h,g.limit)]
  if(isPart&&!a.pierce&&Number.isFinite(g.available))limits.seat=[0,Math.max(0,Math.floor((g.available-.6)*10+.00001)/10)]
  const effective=supported(get(),a)
  if(g.depth!=null&&isPart)effective.seat=g.depth
  const free=isExpert()||a.expert
  for(const [k,{row,num,range}]of Object.entries(nodes)){
   row.hidden=visible[k]===false
   let min=ranges[k][0],max=ranges[k][1]
   if(limits[k]){min=limits[k][0];max=limits[k][1]}
   if(k==='first')max=Math.max(1,g.sources,a.first)
   if(free){
    if(!['fraction','macroIrregularity','first','macroSeed'].includes(k)){
     if(min<0)min*=1.5
     max=Math.min(['n','count','macroSteps','sides'].includes(k)?512:Infinity,Math.max(max*1.5,k==='h'?get().t*2:0))
    }
    num.step='any'
    num.removeAttribute('min');num.removeAttribute('max')
  }else{
   num.min=min;num.max=max;num.step=ranges[k][2]
  }
   const travel=NONLINEAR_LAYER.has(k)&&max>min
   Object.assign(range.dataset,{travel:travel?'1':'0',min,max})
   range.min=travel?0:min;range.max=travel?1000:max;range.step=travel?1:ranges[k][2]
   if(document.activeElement!==num)num.value=effective[k]
   range.setAttribute('aria-valuetext',String(effective[k]))
   syncRange(range,k,effective[k],min,max,travel)
  }
 }
 $('designTab').onclick=()=>{page('design');draw()}
 $('layerTab').onclick=()=>{if(!selected())key=layers()[0]?.id||null;page('layer');draw()}
 return {draw,editSeat(id){
  focus(id)
  requestAnimationFrame(()=>revealField('seat'))
 },open(){key=layers()[0]?.id||null;setModeVisual(get().expert||layers().some(a=>a.expert)?'expert':'studio');page(mode!=='express'&&key?'layer':'design')},get advanced(){return mode!=='express'},get mode(){return mode}}
}
