import {personal} from './preferences.mjs'
import {structureFields} from './structure-ui.mjs'
import {holePattern} from './scoubidou.mjs'
import {rank,colors as alertColors} from './severity.mjs'
import {surroundKinds} from './surround.mjs'
import {normalize as normalBase,build as normalBaseMesh} from './geometry.mjs'
import {fonts,glyphReport,validText,importLocalFont,serializeLocalFonts,removeLocalFont} from './profiles.mjs'
import {reliefLimit,normalizeLayers,tree,fitLayers,resolve,supported,radialLimits,macroLimits,blank,ranges,shapes,uses,path,dissociate} from './layers.mjs'
import {screwSizes} from './hardware.mjs'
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
 plugFields:{plugWidth:'Largeur des brins',plugPitch:'Espacement',plugHeight:'Épaisseur',plugContact:'Attache'},

 thickness:{start:'Départ intérieur',h:'Épaisseur',bevel:'Chanfrein',bevelBottom:'Bas (ancien)'},
 seating:{seat:'Profondeur',catchDepth:'Saillie du cran',play:'Jeu par côté',bottomGap:'Jeu au fond'},
 holeSize:{bore:'Ø du trou'},
 axialPlacement:{drillTilt:'Inclinaison du trou',tubeAngle:'Angle sur le tube',axial:'Décalage axial'},
 distribution:{fraction:'Intervalle',n:'Répétitions',stride:'Une mère sur',first:'Première mère',count:'Filles par mère',distance:'Rayon autour',angle:'Angle de départ'},
 geometry:{size:'Taille',ratio:'Allongement',fold:'Pli (%)',distortion:'Distorsion · vague (%)',slant:'Inclinaison (%)',flare:'Évasement (%)',tracking:'Espacement',sepGap:'Distance à la mère',sides:'Côtés',spin:'Rotation propre'},
 offsets:{phase:'Décalage sur le tour',radial:'Décalage radial'},

 screwAdjust:{screwClearance:'Ø passage',screwHead:'Ø tête fraisée',screwHeadDepth:'Profondeur fraisage'},
 threadAdjust:{threadDepth:'Longueur du trou (mm)',threadPlacement:'Placement sur squelette',threadScale:'Échelle du tracé'},
 macroFields:{macroDistortion:'Évolution distorsion',macroSteps:'Étapes',macroDistance:'Distance initiale',macroSpread:'Éloignement',macroSize:'Évolution taille',macroRelief:'Évolution relief',macroRotation:'Rotation par étape',macroAxial:'Décalage axial',macroWave:'Amplitude vague',macroWaveLength:'Longueur vague',macroIrregularity:'Irrégularité',macroSeed:'Graine'}
}
const hints={
 piece:'Une pièce par couche, toutes les répétitions en position. Les couches du bas sont prioritaires à l’export multipièce.',
 join:'Même pièce et même filament que son support, y compris dans le ZIP et le 3MF.',
 mask:'Zone hachurée pour modifier le remplissage sans changer le bijou. Utilise le ZIP assemblé.',
 cut:'La zone rayée est soustraite à tous les solides qu’elle intersecte, y compris les inserts séparés. Vérifie l’aperçu réel automatique.',
 part:'Pièce imprimée à part. Choisis son logement et son mode de fixation.'
}
function mark(a){
 if(surroundKinds.has(a.kind)){
  const profile={band:'M3 16V7H21V16',bead:'M4 16C-2 0 26 0 20 16',dome:'M2 16Q12 -4 22 16',groove:'M2 7H6Q12 25 18 7H22',bump:'M2 16H6Q12 1 18 16H22'}
  return '<svg viewBox="0 0 24 24"><path style="fill:none;stroke:currentColor;stroke-width:2" d="'+profile[a.kind]+'"/><path d="M2 19h20v2H2z"/></svg>'
 }
 if(a.kind==='bores')return '<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="3"/><circle cx="12" cy="19" r="3"/><circle cx="5" cy="12" r="3"/><circle cx="19" cy="12" r="3"/></svg>'
 if(a.kind==='text')return '<svg viewBox="0 0 24 24" aria-hidden="true"><text x="0" y="18" stroke="none" style="font: bold 18px sans-serif">Aa</text></svg>'
 const poly=path({...blank,...a,size:18,ratio:a.kind==='oval'?.58:a.kind==='block'?.7:1})
 return '<svg viewBox="-12 -12 24 24" aria-hidden="true"><polygon points="'+poly.map(([x,y])=>x+','+(-y)).join(' ')+'" /></svg>'
}
const eye='<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="slash" d="M3 3L21 21"/></svg>'
export function editor({pickTint,visibility,filters,standVisible,toggleStand,get,update,edit,start,end,sync,page,toast,toggleEye,highlight,replace}){
 let key=null,mode='studio'
 const layers=()=>get().layers||[],selected=()=>layers().find(a=>a.id===key)
 const nodes={},collapsed=new Set()
 $('newMacro').onclick=()=>{
  const choices=layers().filter(a=>a.kind!=='bores')
  if(!choices.length)return toast('Crée d’abord un motif à répéter.')
  const dlg=el('dialog','macroPicker'),form=el('form')
  form.method='dialog';dlg.append(form)
  form.append(el('h2','','Créer une macro'),el('p','hint','Sélectionne les motifs à répéter ensemble. Les filles suivent leur mère.'))
  for(const a of choices){
   const line=el('label'),check=el('input')
   check.type='checkbox';check.value=a.id;check.checked=a.id===key
   line.append(check,document.createTextNode(a.name));form.append(line)
  }
  const ok=el('button','btn','Créer'),cancel=el('button','btn','Annuler')
  cancel.type='button';cancel.onclick=()=>dlg.close()
  form.append(ok,cancel);dlg.onclose=()=>dlg.remove()
  form.onsubmit=e=>{
   e.preventDefault()
   const ids=new Set([...form.querySelectorAll(':checked')].map(t=>t.value))
   const roots=choices.filter(a=>ids.has(a.id)&&!choices.some(b=>ids.has(b.id)&&tree(layers(),b.id).includes(a)))
   if(!roots.length)return
   const macroGroup=id(),leader=roots[0],R=get().d/2+get().t
   const bounds=roots.map(a=>{
    const angle=a.spin*Math.PI/180
    const xs=path(a).map(([x,y])=>a.phase*Math.PI*R/180+x*Math.cos(angle)-y*Math.sin(angle))
    return [Math.min(...xs),Math.max(...xs)]
   })
   const width=Math.max(...bounds.map(x=>x[1]))-Math.min(...bounds.map(x=>x[0]))+.5
   const shared=Object.fromEntries(Object.keys(fields.macroFields).map(k=>[k,leader.macroOn?leader[k]:blank[k]]))
   if(!leader.macroOn)Object.assign(shared,{macroDistance:Math.round(width*10)/10,macroSteps:personal('layer-').macroSteps??2})
   dlg.close()
   save(layers().map(a=>roots.includes(a)?{...a,...shared,macroGroup,macroOn:true,waveTarget:leader.waveTarget}:a),leader.id)
   $('macroPanel').scrollIntoView({block:'nearest'})
  }
  document.body.append(dlg);dlg.showModal()
 }
 function syncRange(range,k,value,min,max,travel){
  if(travel){
   range.value=Math.round(valueToTravel(value,min,max,k)*1000)
   range.style.setProperty('--fill',(100*Number(range.value)/1000)+'%')
  }else{
   range.value=value
   value=Number(range.value)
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
  const coloring=!$('colorPage').hidden
  if(!coloring)page(k?'layer':'design')
  draw()
  if(coloring)pickTint(selected())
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
  if(obj.bodyType==='contour'&&a.use==='part')Object.assign(obj,{anchor:'through',seat:Math.max(.2,a.seat),eject:false})
  if(obj.anchor==='through')obj.bottomGap=0
  if(obj.bodyType&&obj.bodyType!=='contour'&&a.use==='part')obj.anchor='surface'
  if(obj.bodyType==='contour'&&a.parent)obj.followFrame=true
  if(obj.kind&&a.followFrame)obj.followFrame=false
  if(expert&&obj.expert===undefined)obj={...obj,expert:true}
  if(obj.disposition==='around'&&a.parent){
   const p=get(),R=p.d/2+p.t,L=R*(2*Math.PI-2*Math.asin(p.open/p.d))
   const hosts=layout.groups.find(g=>g.a.id===a.parent)?.items||[]
   const skip=new Set([a,...tree(layers(),a.id)].map(x=>x.id))
   const radius=b=>Math.max(...path(b).map(([x,y])=>Math.hypot(x,y)))+(b.use==='part'?b.play:0)
   const busy=layout.groups.filter(g=>!skip.has(g.a.id)).flatMap(g=>g.items.map(t=>[t.s,t.y,radius(t.variant||g.a)]))
   const r=radius(a),m=r+(p.marginZone||0)
   let found=false
   search:for(let i=1;i<=Math.ceil(5*L);i++){
    const d=i/10
    for(const delta of [0,180,90,-90]){
     const angle=a.angle+delta
     const points=[]
     for(const h of hosts)for(let k=0;k<a.count;k++){
      const t=angle*Math.PI/180+2*Math.PI*k/a.count
      const x=h.s+d*Math.cos(t),y=h.y+d*Math.sin(t)
      if(Math.abs(y)+m>p.w/2||p.open&&(x<m||x>L-m))break
      const hit=([u,v,b])=>Math.hypot(p.open?x-u:x-u-L*Math.round((x-u)/L),y-v)<r+b+.15
      if(busy.some(hit)||points.some(hit))break
      points.push([x,y,r])
     }
     if(points.length&&points.length===hosts.length*a.count){
      Object.assign(obj,{distance:d,angle:(angle+540)%360-180,phase:0,axial:0,followFrame:false,carrier:'body'})
      found=true;break search
     }
    }
   }
   if(!found)return toast('Aucun emplacement libre. Réduis le nombre ou la taille des motifs.')
  }
  if(obj.disposition==='on')Object.assign(obj,{distance:0,phase:0,axial:0,carrier:'auto',followFrame:a.bodyType==='contour'})
  if(obj.disposition==='sides'&&!a.distance){
   const mother=layers().find(x=>x.id===a.parent)
   obj.distance=Math.ceil(((mother?.size||a.size)+a.size)*5+5)/10
  }
  if(obj.count>1&&a.count===1&&!a.distance)obj.distance=Math.round(a.size*8)/10

  if(obj.policy)obj.first=1
  if(!expert&&live&&'h' in obj){
   const max=reliefLimit(get(),a)
   if(obj.h>Math.max(max,a.h)){obj.h=max;toast('Limite de relief · '+max.toLocaleString('fr-FR')+' mm pour cette pente.')}
  }
  if(!expert&&a.bodyType!=='contour'&&!layers().some(b=>b.id===a.parent&&b.bodyType==='contour')&&obj.seat!=null&&!a.pierce&&(obj.anchor??a.anchor)!=='through'){
   const max=layout.groups.find(g=>g.a.id===key)?.available
   if(Number.isFinite(max))obj.seat=Math.max(0,Math.min(obj.seat,Math.floor((max-.6)*10+.00001)/10))
  }
  const shared=Object.fromEntries(Object.entries(obj).filter(([k])=>k.startsWith('macro')||k==='waveTarget'||k==='symmetry'))
  const next=normalizeLayers(layers().map(x=>x.id===key?{...x,...obj}:a.macroGroup&&x.macroGroup===a.macroGroup?{...x,...shared}:x))
  if(expert&&Object.entries(obj).some(([k,v])=>typeof v==='number'&&Math.abs(next.find(x=>x.id===key)[k]-v)>.001))toast('Valeur ajustée à la limite géométrique ou au nombre d’occurrences.')
  const index=next.findIndex(x=>x.id===key)
  const limited=supported(get(),next[index])
  if(!expert){
   for(const field of ['radial','start'])if(field in obj&&limited[field]!==next[index][field]){
    toast('Limite de contact · '+limited[field].toLocaleString('fr-FR')+' mm')
   }
   next[index]=limited
  }
  const changing=obj.kind!=='text'&&Object.keys(obj).some(k=>['fold','flare','slant','distortion','size','n','spin','axial','phase','ratio','sides','angle','distance','count','kind','fraction','disposition','sepGap','sepLayout','macroOn','macroSteps','macroDistance','macroSpread','macroSize','macroRelief','macroRotation','macroAxial','macroWave','macroWaveLength','macroIrregularity','macroSeed'].includes(k))
  if(changing){
   const tried=resolve({p:{...get(),layers:next}},false)
   const prev=layout.groups.find(g=>g.a.id===key),group=tried.groups.find(g=>g.a.id===key)
   if(group?.fittedSize&&!expert)next[index].size=Math.floor(group.fittedSize*1000)/1000
   if(tried.error||(!expert&&!live&&!['count','size','n','h'].some(k=>k in obj)&&!a.macroOn&&!obj.macroOn&&!obj.disposition&&(!prev.outside&&group.outside||!prev.crowded&&group.crowded))){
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
  const n=1
  const item={id:id(),disposition:'on',front:'curved',use:get().printer==='mono'?'part':'piece',kind:'poly',sides:6,name:nextName(false),n,h:Math.min(2,w*.2),bevel:Math.min(2.5,w*.25),size:Math.min(18,.76*w),phase:0,color:m.length%2?'#8f88ee':blank.color}
  if(item.use==='part'){
   const r=d/2+t,half=item.size/2+.2
   item.seat=Math.max(.2,Math.min(t-.6,Math.ceil(10*(r-Math.sqrt(Math.max(0,r*r-half*half))+.3))/10))
  }
  Object.assign(item,personal('layer-'))
  save([...layers(),item],item.id)
 }
 $('newChild').onclick=()=>{
  const a=selected(),p=get()
  if(!a&&p.shape>=5)return
  const size=a?Math.max(1,a.size*.48):Math.max(1,Math.min(p.w*.45,(Math.PI-Math.asin(p.open/p.d))*(p.d+2*p.t)/p.n*.58))
  const item={id:id(),front:'curved',use:get().printer==='mono'?'part':'piece',parent:a?.id||null,onBase:!a,name:nextName(true),kind:'disk',color:a?.color==='#d7d9ec'?'#ff61ae':'#d7d9ec',size,h:Math.min(1.5,size*.3),bevel:Math.min(1.8,size*.36)}
  Object.assign(item,personal('layer-'))
  if(a?.bodyType==='contour'&&['part','piece','join'].includes(a.use)&&!isExpert())Object.assign(item,{kind:a.kind,use:'part',bodyType:'solid',front:a.front,seat:a.seat,h:a.h,followFrame:true,bevel:0,carrier:'body'})
  else if(a?.kind==='text'&&a.use==='part')item.disposition='between'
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
  else clone[0].phase=(a.phase+180/Math.max(1,a.n)+540)%360-180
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
 $('copyAllLayers').onclick=()=>copyText('Rave Mass V8.17 · Paramètres complets\n'+JSON.stringify(get(),null,2))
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
 $('bodyOnly').onchange=e=>patch({bodyOnly:e.target.checked})
 $('anchor').onchange=e=>patch({anchor:e.target.value})
 for(const b of $('placeMode').children)b.onclick=()=>patch({disposition:b.dataset.mode,...(b.dataset.mode==='between'?{carrier:'auto'}:{})})
 let automaticOffset=null
 $('symmetry').onclick=()=>{
  const a=selected()
  if(a.symmetry!=='none'){patch({symmetry:'none'});return}
  const q=outlineForSize(a)
  const offset=a.axial===0&&q<get().w*.49&&!a.macroGroup?{axial:Math.round(get().w*25)/100}:{}
  automaticOffset=offset.axial===undefined?null:a.id
  patch({symmetry:'mirror',...offset})
 }
 for(const b of $('symOptions').children)b.onclick=()=>{
  const a=selected()
  const back=automaticOffset===a.id&&b.dataset.sym==='total'&&a.symmetry==='mirror'&&a.axial===Math.round(get().w*25)/100
  patch({symmetry:b.dataset.sym,...(back?{axial:0}:{})})
 }
 $('overlap').onclick=()=>patch({overlap:!selected().overlap})
 $('adaptiveBevel').onclick=()=>{const a=selected();if(a)patch({adaptiveBevel:!a.adaptiveBevel})}
  $('waveTarget').onchange=e=>patch({waveTarget:e.target.value})
  $('macroOn').onclick=()=>{const a=selected();if(a)patch({macroOn:!a.macroOn,...(!a.macroOn&&!a.macroSize&&!a.macroWave&&a.macroDistance===2?{macroDistance:Math.min(24,a.size+.5)}:{})})}
  $('splitBores').onclick=()=>{
   const p=get(),a=selected(),{holes,L}=holePattern(p,a.bores)
   if(!holes.length||holes.length+layers().length-1>48)return toast('Conversion limitée à 48 couches par projet.')
   const next=holes.map((h,i)=>({...a,id:i?id():a.id,kind:'disk',name:'Fil '+(1+Math.floor(i/(a.bores.layout==='pair'?2:1)))+(a.bores.layout==='pair'?(i%2?' arrivée':' départ'):''),
    use:'cut',anchor:a.bores.internalLength?'surface':'through',bevel:0,ratio:1,n:1,axial:0,size:2*h.radius,
    h:a.bores.internalLength||p.t,phase:(h.s-L/2)*360/(Math.PI*(p.d+p.t)),
    tubeAngle:((h.phi%360+540)%360)-180,drillTilt:h.tilt,roundDrill:true}))
   save(layers().flatMap(b=>b===a?next:[b]),a.id)
  }
  $('dissociate').onclick=()=>{
   const a=selected();if(!a)return
   if(a.macroGroup){
    save(layers().map(x=>x.macroGroup===a.macroGroup?{...x,macroGroup:'',macroOn:false}:x),key)
    return
   }
   if(a.macroOn&&a.macroSteps+layers().length-1>48)return toast('Dissociation impossible · 48 couches au maximum.')
   if(layers().some(x=>x.parent===a.id))return toast('Dissocie après avoir détaché les couches enfants.')
   const oldIds=new Set(layers().map(x=>x.id))
   const fresh=dissociate(layers(),key,()=>id(),get())
   if(fresh.length>48)return toast('Dissociation impossible · 48 couches au maximum.')
   const first=fresh.find(x=>!oldIds.has(x.id))?.id||key
   const count=fresh.length-layers().length+1
   save(fresh,first)
   if(count>0)toast('Dissocié en '+count+' pièces indépendantes')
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
   if(a.use!=='cut'&&Number.isFinite(g.actualBevel)&&target.bevel>g.actualBevel)target.bevel=Math.floor(g.actualBevel*100+1e-6)/100
   return target
  })
 }
 $('alertHead').onclick=()=>{
  const mini=$('alertOverlay').classList.toggle('mini')
  $('alertHead').setAttribute('aria-expanded',String(!mini))
 }
 function applyAdapt(){
  const project=get(),fit=corrected(project)
  const base=normalBaseMesh({...project,layers:fit})
  const check=()=>resolve({...base,p:{...base.p,layers:fit}})
  for(const g of check().groups){
   if(!g.flatInvalid||g.a.use!=='part')continue
   const i=fit.findIndex(x=>x.id===g.a.id),old=fit[i]
   const max=Math.min(12,g.available-.6)
   if(!(max>old.seat))continue
   let lo=old.seat,hi=max,valid=false
   for(let j=0;j<9;j++){
    const seat=Math.floor((j?(lo+hi)/2:hi)*100)/100
    fit[i]={...old,seat}
    const result=check(),candidate=result.groups.find(x=>x.a.id===old.id)
    if(result.error||!candidate||candidate.flatInvalid||candidate.problem||candidate.thin){
     if(!j)break
     lo=seat
    }else{valid=true;hi=seat}
   }
   fit[i]=valid?{...old,seat:hi}:old
  }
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
   patch({use,anchor:a.bodyType==='contour'?'through':'surface',seat:a.seat===0?0:Math.max(a.seat,seat),front:'curved'})
  }else patch({use,...(use==='cut'?{anchor:a.kind==='text'?'surface':'through'}:{})})
 }
 for(const k of ['edgeOverride','tubeMode','rimMode','plug'])$(k).onchange=e=>patch({[k]:e.target.value})
 for(const button of $('placement').children)button.onclick=()=>patch({policy:button.dataset.policy})
 for(const b of $('slope').children)b.onclick=()=>patch({slope:b.dataset.slope})
 for(const b of $('insertFront').children)b.onclick=()=>patch({front:b.dataset.front})
 $('followFrame').onchange=e=>patch({followFrame:e.target.value==='true'})
 $('innerKind').onchange=e=>patch({innerKind:e.target.value})
 $('spreadPct').onchange=e=>patch({spreadPct:+e.target.value})
 $('spreadSlide').oninput=e=>{
  $('spreadPct').value=e.target.value
  $('spreadMM').value=(+$('spreadMM').max*e.target.value/100).toFixed(2)
 }
 $('spreadSlide').onchange=e=>patch({spreadPct:+e.target.value})
 $('spreadMM').onchange=e=>patch({spreadPct:100*e.target.value/Math.max(.001,+e.target.max)})
 $('carrier').onchange=e=>patch({carrier:e.target.value})
 $('pierce').onclick=()=>{
  const a=selected(),g=layout.groups.find(g=>g.a.id===a.id)
  patch({pierce:!a.pierce})
 }
 for(const b of $('fix').children)b.onclick=()=>{
  const a=selected()
  if(b.dataset.fix==='glue')return patch({fix:'glue'})
  if(b.dataset.fix==='screw')return patch({fix:'screw',eject:false})
 }
 $('screwSize').onchange=e=>{
  const preset=screwSizes[e.target.value]||screwSizes.M3
  patch({screwSize:e.target.value,screwClearance:preset.clearance,screwHead:preset.head,screwHeadDepth:preset.headDepth})
 }
 $('centerBase').onchange=e=>patch({centerBase:Number(e.target.value)})
 $('hardwareThread').onchange=e=>patch({thread:e.target.checked})
 $('threadMode').onchange=e=>patch({threadMode:e.target.value})
 $('eject').onclick=()=>patch({eject:!selected().eject})
 function persistFonts(){
  try{localStorage.setItem('facette.localFonts',JSON.stringify(serializeLocalFonts()));return true}catch{return false}
 }
 function refreshTypefaces(value){
  const select=$('typeface'),keep=value!==undefined?value:select.value
  select.replaceChildren()
  for(const [key,name]of Object.entries(fonts))select.add(new Option(name,key))
  if(!Object.values(fonts).some(n=>/^impact$/i.test(n)))select.add(new Option('Impact','@impact'))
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
 async function useImpact(){
  const button=$('typeface');button.disabled=true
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
  if(e.target.value==='@impact'){e.target.value=selected()?.font||'bold';return useImpact()}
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
 const syncStructure=structureFields($('structure812'),patch)
 const extraDefaults={eccentric:[-80,80,0],ringInner:[0,200,0],ringOuter:[0,200,0],ringTilt:[-85,85,0],decoSize:[2,5,3],decoDepth:[.4,25,1.5],decoCount:[1,64,5],decoSpacing:[0,100,4],decoOffset:[0,1,.5],roundness:[0,100,100]}
 for(const field of document.querySelectorAll('[data-extra]')){
  const k=field.dataset.extra
  if(extraDefaults[k]){
   const [min,max,value]=extraDefaults[k]
   if(field.type==='number'){
    const r=el('input','auxSlider');r.type='range';r.min=min;r.max=max;r.step=field.step||1
    r.oninput=()=>{field.value=r.value;r.style.setProperty('--fill',100*(+r.value-r.min)/Math.max(.001,r.max-r.min)+'%')}
    r.onchange=()=>field.onchange();field.parentElement.append(r);field.extraRange=r
   }
   const b=el('button','reset11','↺');b.type='button';b.title='Réinitialiser'
   b.onclick=e=>{e.preventDefault();patch({[k]:value})};field.parentElement.append(b)
  }
  field.onchange=()=>patch({[field.dataset.extra]:field.type==='checkbox'?field.checked:+field.value})
 }
 $('motifCurve').onchange=()=>patch({curve:$('motifCurve').value})
 for(const [kind,name] of Object.entries(shapes)){
  const b=el('button');b.title=name;b.setAttribute('aria-label',name)
  b.innerHTML=mark({kind,sides:kind==='poly'?8:5})
  b.dataset.shape=kind;b.onclick=()=>{
   const a=selected()
   if(kind===a.kind)return
   if(kind==='bar')return patch({kind,ratio:1,bevel:0})
   if(kind==='bores'){
    $('scoubidouBox').open=true
    return patch({kind,use:'cut',name:'Perçages pour fils',bores:{enabled:true}})
   }
   if(surroundKinds.has(kind))return patch({kind,use:['mask','cut','piece'].includes(a.use)?a.use:kind==='groove'?'cut':'join',curve:'both',anchor:'surface',bevel:0,ratio:1,radial:0,size:Math.min(5,get().t*.55),h:Math.min(1.5,get().t*.22)})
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
   const unit=k==='fraction'||k==='macroIrregularity'?'%':['drillTilt','tubeAngle','angle','spin','phase','macroRotation'].includes(k)?'°':['first','count','stride','n','sides','ratio','macroSteps','macroSeed','macroWaveLength','clipBeads','threadPlacement','threadScale'].includes(k)?'':'mm'
  name.htmlFor=num.id='layer-'+k
  num.type='number';range.type='range'
  range.setAttribute('aria-label','Ajuster · '+title)
  const [min,max,step]=ranges[k]
  for(const input of [range,num]){input.min=min;input.max=max;input.step=step}
   num.onchange=()=>{
    if(num.value!==''&&Number.isFinite(Number(num.value)))patch({[k]:Number(num.value)})
    const sel=selected();if(!sel)return
    const eff=supported(get(),sel)
    const value=eff[k]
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
     v=Math.max(mn,Math.min(mx,snapProgressive(travelToValue(Number(range.value)/1000,mn,mx,k),step)))
     range.value=Math.round(valueToTravel(v,mn,mx,k)*1000)
    }else v=Number(range.value)
   if(k==='macroSteps'){num.value=v;return}
   patch({[k]:v},true)
  }
  range.onchange=range.onblur=range.onpointercancel=end
  if(k==='macroSteps')range.onchange=()=>{patch({macroSteps:+range.value});end()}
  const reset=el('button','reset11','↺');reset.type='button';reset.title='Réinitialiser · '+title
  reset.onclick=()=>patch({[k]:personal('layer-')[k]??blank[k]??min})
  box.append(num,el('small','',unit),reset)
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
   if(a.rimMode!=='none'&&Number.isFinite(g.actualBevel)&&g.actualBevel<a.bevel-.001&&!['mask','cut'].includes(a.use))push(a.name+' · chanfrein ajusté · '+Number(g.actualBevel.toFixed(2)).toLocaleString('fr-FR')+' mm',a.id,'bevel')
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
  const selectedLayer=selected(),g=groups.find(g=>g.a.id===key)
  const a=g?.a.nested?g.a:selectedLayer
  $('newChild').disabled=!a&&get().shape>=5
  $('newChild').title=a?'Ajouter une fille à '+a.name:get().shape<5?'Suivre les motifs de la base':'Sélectionne d’abord une couche mère'
  $('copyLayer').disabled=$('pasteLayer').disabled=$('dropLayer').disabled=$('cloneLayer').disabled=!a
  const peers=siblings(),i=peers.indexOf(selectedLayer)
  $('moveUp').disabled=i<=0;$('moveDown').disabled=i<0||i===peers.length-1
  const bore=a?.kind==='bores'
  $('layerNone').hidden=!!a;$('inspector').hidden=!a||bore
  $('scoubidouBox').hidden=get().section!=='round'||!(bore||!a&&get().scoubidou?.enabled)

  $('splitBores').hidden=!bore||!a.bores.enabled
  if(bore)$('newChild').disabled=true
  const alerts=alertsFor(layout).filter(e=>filters[rank(e.text)]).sort((a,b)=>rank(b.text)-rank(a.text)),alertBox=$('layerAlert')
  $('alertHead').hidden=!alerts.length&&!$('riskSummary').childElementCount
  $('alertOverlay').hidden=!isExpert()&&!alerts.length&&!$('riskSummary').childElementCount
  $('alertCount').hidden=!alerts.length
  $('alertCount').textContent=alerts.length
  $('alertOverlay').classList.toggle('hasAlerts',!!alerts.length)
  alertBox.hidden=!alerts.length
  alertBox.replaceChildren(...alerts.map(entry=>{
   const btn=el('button','alertLine'+(entry.id&&entry.id===key?' current':''),entry.text)
   btn.type='button';btn.title=entry.id?'Sélectionner '+entry.text:entry.text
   btn.style.color=alertColors[rank(entry.text)]
   btn.onclick=()=>openAlert(entry)
   return btn
  }))
  $('adapt').hidden=true
  $('autoFix').hidden=!alerts.length
  const list=$('layerList'),old=list.scrollTop,colors=$('layerColors')
  list.replaceChildren();colors.replaceChildren()
  const base=el('button','baseRow'+($('designPage').hidden?'':' current'))
  base.innerHTML=icon('bracelet')+(get().shape<5?'Corps du bijou · ×'+get().n:'Corps du bijou');base.onclick=()=>focus(null)
  const eyeState=(btn,id)=>{
   const state=visibility(id)
   btn.innerHTML=eye;press(btn,state!==2)
   btn.style.opacity=state===1?'.5':'1'
   btn.title=['Masquer','Masquer','Afficher'][state]
   btn.setAttribute('aria-label',btn.title+' · '+id)
   btn.onclick=()=>toggleEye(id)
  }
  const rowBase=el('div','layerEntry'),baseEye=el('button','visible')
  rowBase.style.setProperty('--level',0);base.classList.add('pick')
  eyeState(baseEye,'@base');rowBase.append(base,baseEye);list.append(rowBase)
  if(get().shape===6&&get().section==='round'){
   const holes=el('button','baseRow','Perçages · Scoubidous'+(get().scoubidou?.enabled?' × '+get().scoubidou.count:''))
   holes.id='openBores'
   holes.onclick=()=>{
    if(get().scoubidou?.enabled){key=null;page('layer');draw()}
    else{
     const existing=layers().find(b=>b.kind==='bores')
     if(existing)focus(existing.id)
     else{const k=id();save([...layers(),{id:k,kind:'bores',name:'Perçages pour fils',use:'cut',bores:{enabled:false}}],k)}
    }
    $('scoubidouBox').open=true
   }
   list.append(holes)
  }
  if(get().pose==='stand'||get().flatStand){
   const row=el('div','layerEntry'),pick=el('button','pick'),visible=el('button','visible')
   row.style.setProperty('--level',0)
   pick.innerHTML=icon('stand')+'<strong>Présentoir</strong>'
   visible.innerHTML=eye
   visible.title=(standVisible()?'Masquer':'Afficher')+' le présentoir et les picots'
   visible.setAttribute('aria-label',visible.title);press(visible,standVisible())
   eyeState(visible,'@stand');pick.onclick=toggleStand
   row.append(pick,visible);list.append(row)
  }
  const seenMacros=new Set(),owners=new Map(),blocks=new Map()
  for(const g of groups){
   const b=g.a,group=b.macroGroup||owners.get(b.parent)
   owners.set(b.id,group)
   if(!blocks.has(group||b.id))blocks.set(group||b.id,[])
   blocks.get(group||b.id).push(g)
  }
  for(const {a:b,items,level}of [...blocks.values()].flat()){
   const owner=b.macroGroup||owners.get(b.parent)
   owners.set(b.id,owner)
   if(owner&&!seenMacros.has(owner)){
    seenMacros.add(owner)
    const header=el('button','baseRow',(collapsed.has(owner)?'▸ ':'▾ ')+'Macro '+seenMacros.size+' · ×'+b.macroSteps)
    header.onclick=()=>{if(collapsed.has(owner))collapsed.delete(owner);else collapsed.add(owner);draw()}
    list.append(header)
   }
   if(owner&&collapsed.has(owner))continue
   const row=el('div','layerEntry'+(b.id===key&&!$('layerPage').hidden?' current':'')+(!items.length?' off':''))
   row.style.setProperty('--level',Math.min(4,level+(owner?1:0)))
   const pick=el('button','pick'),badge=el('i'),text=el('span')
   badge.innerHTML=mark(b);badge.style.color=b.color
   text.append(el('strong','',b.name),el('small','',uses[b.use]+' · ×'+items.length))
   pick.append(badge,text);pick.title=(level?'Fille · ':'Mère · ')+b.name;pick.onclick=()=>focus(b.id)
   const visible=el('button','visible');visible.innerHTML=eye
   visible.title=(b.enabled?'Masquer':'Afficher')+' la couche · '+b.name+' (◉)'
   visible.setAttribute('aria-label',visible.title);press(visible,b.enabled)
   eyeState(visible,b.id)
   row.append(pick,visible);list.append(row)
   const c=el('button','tint',b.name);c.style.setProperty('--swatch',b.color);c.dataset.id=b.id;c.onclick=()=>focus(b.id);colors.append(c)
  }
  list.scrollTop=old
  if(!groups.length)list.append(el('p','hint',get().shape<5?'Ajoute une fille pour suivre les motifs de la base, ou une mère pour une répétition indépendante.':'Ajoute une mère pour placer les premiers motifs. Sélectionne-la pour ajouter une fille.'))
  if(bore)document.dispatchEvent(new Event('boreSelected'))
  if(!a||!g||a.kind==='bores')return
  const child=!!a.parent||a.onBase
  if(document.activeElement!==$('layerName'))$('layerName').value=a.name
  $('layerColor').hidden=a.use==='join'
  $('layerColor').value=a.color
  $('shapeName').textContent=a.bodyType==='contour'&&a.parent&&a.followFrame?'Mère · '+shapes[g.a.kind]:shapes[a.kind]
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
  $('edgeOverride').parentElement.hidden=a.use==='cut'
  $('symHint').textContent=a.symmetry==='central'?'Demi-tour autour du centre.':a.symmetry==='total'?'Miroir gauche et droite de toute la série autour du centre.':!a.axial?'Règle le décalage axial. Au centre, un seul motif suffit.':a.symmetry==='mirror'?'La forme et ses filles sont réfléchies de l’autre côté du bijou.':'La copie suit les réglages et garde la même orientation.'
  $('anchor').options[0].textContent=between||!child?'Surface du bijou':'Surface du support'
  $('anchor').options[1].hidden=(!child||between)&&a.anchor!=='body'
  $('onlyLine').hidden=a.use!=='cut';$('bodyOnly').checked=a.bodyOnly
  $('usage').textContent=a.use==='cut'&&a.bodyOnly?'La découpe épargne les inserts séparés.':hints[a.use]
  const isPart=a.use==='part',isText=a.kind==='text'
  $('macroPanel').hidden=!a.macroOn&&!a.macroGroup
  $('macroOn').textContent=a.macroOn?'Suspendre la répétition':'Activer la répétition'
  press($('macroOn'),a.macroOn)
  $('waveLabel').hidden=!a.macroOn
  $('waveTarget').value=a.waveTarget
  $('macroTotal').textContent=a.macroOn?'× '+g.items.length:''
  nodes.distance.name.textContent=sides?'Distance à la mère':'Rayon autour'
  nodes.angle.name.textContent=sides?'Axe':'Angle de départ'
  $('macroFields').hidden=!a.macroOn
  $('dissociate').textContent=a.macroGroup?'Dégrouper la macro':'Dissocier'
  $('dissociate').hidden=!(a.macroGroup||a.macroOn&&a.macroSteps>1||g.items.length>1||a.kind==='text'&&a.text.trim().length>1)
  for(const k of ['edgeOverride','tubeMode','rimMode','plug'])$(k).value=a[k]
  $('tubeMode').parentElement.hidden=child||get().section!=='round'
  $('rimMode').parentElement.hidden=!['part','cut'].includes(a.use)
  $('plug').parentElement.hidden=a.use!=='cut'
  $('plugFields').hidden=a.use!=='cut'||a.plug==='none'
  $('macroHint').textContent=a.macroOn?'Répète la sélection en '+Math.max(0,Math.min(512,Math.round(a.macroSteps)))+' variantes. Distance initiale règle le premier écart, Éloignement ajoute sa progression. La graine fixe l’irrégularité.':'Active le déploiement pour créer une vague de variantes à partir de cette sélection.'
  $('seatPanel').hidden=!isPart
  const separate=child&&!between&&!!a.parent
  $('carrierRow').hidden=!separate
  $('carrier').value=a.carrier
  $('targetHint').textContent=[g.onBody?'Corps du bijou × '+g.onBody:'',g.onMother?'Pièce mère × '+g.onMother:''].filter(Boolean).join(' · ')
  $('targetHint').hidden=!child
  for(const b of $('fix').children)press(b,b.dataset.fix===a.fix)
  const isClip=false,isScrew=a.fix==='screw'
  if(isScrew&&$('screwFields').hidden)$('screwFields').open=true
  $('screwFields').hidden=!isScrew
  $('decoMade').textContent=a.deco?' · '+(g.decoMade||0)+' trous':''
  $('thicken').hidden=!g.missingWall
  if(g.missingWall){
   const t=Math.ceil((get().t+g.missingWall+.01)*100)/100
   $('thicken').textContent='Épaissir la base à '+t+' mm'
   $('thicken').onclick=()=>edit(()=>replace({...get(),t,expert:get().expert||t>(get().section==='round'?30:22)}))
  }
  $('screwSize').value=a.screwSize
  $('centerBase').value=String(a.centerBase)
  $('hardwareThread').checked=a.thread
  $('threadMode').value=a.threadMode
  $('threadModeLine').hidden=true
  $('threadAdjust').hidden=!isExpert()
  if(isScrew){
   const spec=screwSizes[a.screwSize]||screwSizes.M3
   $('screwHint').textContent='Vis '+a.screwSize+' · filetage femelle centré dans le motif · '+(isExpert()?'longueur libre, trou traversant possible':'longueur automatique, fond conservé')
  }
  press($('pierce'),a.pierce)
  $('pierceInfo').hidden=!a.pierce
  nodes.catchDepth.row.hidden=true
  $('typePanel').hidden=!isText
  if(document.activeElement!==input)input.value=a.text
  if(Array.from($('typeface').options).every(o=>o.value!==a.font))refreshTypefaces(a.font)
  $('typeface').value=a.font
  if(a.kind==='text'){
   const report=$('glyphReport'),sig=JSON.stringify([a.text,a.size,a.font,a.use,a.ratio,a.italic,a.strokeMM,a.roundMM])
   if(report.dataset.sig!==sig){
    report.dataset.sig=sig
    report.textContent=glyphReport(a).join('\n')||'Aucune alerte de contour · test indicatif à 0,6 mm'
   }
  }
  $('fontRemove').hidden=!a.font.startsWith('local_')||!Object.hasOwn(fonts,a.font)
  press($('fontItalic'),a.italic)
  for(const b of $('slope').children)press(b,b.dataset.slope===a.slope)
  for(const b of $('insertFront').children)press(b,b.dataset.front===a.front)
  press($('eject'),a.eject)
  $('holeSize').hidden=$('holeHint').hidden=!a.eject||isScrew
  $('eject').hidden=!a.seat&&!a.eject||isScrew
  const flat=a.use==='part'||g.items.some(t=>t.mount)
  const contour=a.bodyType==='contour'&&!['mask','cut'].includes(a.use)&&!surroundKinds.has(a.kind)
  const locked=!!g.a.nested
  const linked=!locked&&contour&&a.parent&&a.followFrame
  for(const id of ['shapes','roles','placement','carrier','rimMode','fix','motifCurve','edgeOverride','exteriorRelief','childLayout','macroOn','symmetry','followFrame','insertFront','innerKind']){
   const el=$(id);el.inert=locked;el.style.opacity=locked?'.42':''
  }
  for(const opt of $('bodyType').options)opt.disabled=locked&&!['solid','contour'].includes(opt.value)
  if(locked)$('shapeName').textContent='Ouverture de la mère · '+shapes[g.a.kind]
  $('contourLink').hidden=!contour
  $('followFrame').parentElement.hidden=!a.parent
  $('followFrame').value=String(a.followFrame)
  $('innerKind').value=a.innerKind
  $('spreadBlock').hidden=child||a.n<2||!g.maxSpread
  $('spreadPct').value=$('spreadSlide').value=a.spreadPct
  $('spreadMM').max=g.maxSpread||0
  $('spreadMM').value=((g.maxSpread||0)*a.spreadPct/100).toFixed(2)
  const windowInsert=contour&&isPart||locked
  $('pierce').hidden=windowInsert
  $('pierceInfo').hidden=windowInsert||!a.pierce
  $('anchorLine').hidden=flat&&(!contour||isPart)
  $('insertFront').hidden=false
  $('anchor').value=a.anchor
  press($('overlap'),a.overlap)
  const through=!flat&&a.anchor==='through',inside=!flat&&a.anchor==='inside'
  $('rangeInfo').hidden=!(through||inside)
  const fmt=x=>x.toLocaleString('fr-FR',{maximumFractionDigits:2})
  const finite=x=>Number.isFinite(x)?fmt(Math.max(0,x))+' mm':'—'
  $('playInfo').hidden=!a.seat
  $('playInfo').textContent='Jeu total sur la largeur · '+fmt(2*a.play)+' mm'
  $('holeHint').textContent='Pour repousser la pièce depuis l’intérieur. '+(isText?'Un trou par lettre. ':'')+(Number.isFinite(g.boreMax)?'Ø conseillé au maximum '+finite(g.boreMax)+'.':'')
  const requested=g.a?.seat??a.seat
  $('seatInfo').textContent=(g.depth??requested)?'Profondeur demandée · '+finite(requested)+(g.depth!=null&&Math.abs(g.depth-requested)>1e-4?' · effective · '+finite(g.depth):'')+'   /   Fond hors trou · '+finite(g.floor)+'   /   Insert au plus fin · '+finite(g.minInsert):'Sans logement · pièce à coller'
  if(g.seatMin>0)$('seatInfo').textContent+=' · Profondeur maximale depuis la crête '+finite(g.maxDepth)
  if(windowInsert)$('seatInfo').textContent=(locked?'Emboîtement dans la mère':'Ouverture traversante')+' · épaisseur au centre '+finite(a.seat+a.h)+' · jeu par côté '+finite(a.play)
  $('seatInfo').classList.toggle('caution',g.floor<.6-1e-6||g.flatInvalid||!!g.problem||g.minInsert<.45)
  if(g.problem||g.flatInvalid)$('seatInfo').textContent+=' · '+(g.problem||'Fond hors matière. Vérifie les vides, la largeur et la limite de profondeur.')
  $('rangeInfo').textContent=through?'De 0 à '+fmt(get().t)+' mm · toute l’épaisseur de la base.':'De '+fmt(a.start)+' à '+fmt(a.start+a.h)+' mm · paroi de '+fmt(get().t)+' mm.'

  const tube=get().shape===6&&get().section==='round'
  for(const b of $('shapes').children){
   const kind=b.dataset.shape
   b.hidden=kind==='bores'&&(!tube||a.use!=='cut'||child)||['hex','triangle','block','diamond','oval'].includes(kind)||surroundKinds.has(kind)&&(!tube||isPart)
   press(b,a.kind===b.dataset.shape)
  }
  $('spiralForm').hidden=a.kind!=='spiral'
  $('ringForm').hidden=!surroundKinds.has(a.kind)||a.kind==='bump'
  $('ornament').hidden=['cut','mask'].includes(a.use)||surroundKinds.has(a.kind)
  syncStructure(a,$('ornament').hidden)
  for(const field of document.querySelectorAll('[data-extra]')){
   const v=a[field.dataset.extra]
   if(field.dataset.extra==='decoDepth'){
    const cap=isExpert()?500:a.h
    field.min=field.extraRange.min=Math.min(.1,cap)
    field.max=field.extraRange.max=cap
    field.parentElement.title=isExpert()?'Traverse aussi les couches et la base':'Limité au relief de la couche'
   }
   if(field.type==='checkbox')field.checked=v
   else field.value=v
   if(field.extraRange){field.extraRange.value=v;field.extraRange.oninput()}
  }
  $('curveLabel').hidden=isPart||surroundKinds.has(a.kind)
  $('motifCurve').options[2].disabled=!tube
  $('motifCurve').value=a.curve
  for(const b of $('roles').children){b.hidden=b.dataset.use==='part'&&surroundKinds.has(a.kind);press(b,a.use===b.dataset.use)}
  for(const b of $('placement').children)press(b,a.policy===b.dataset.policy)
  const parent=$('parentLayer'),banned=new Set([selectedLayer,...tree(layers(),a.id)])
  parent.replaceChildren(new Option('Aucune · sur le bijou',''))
  if(a.onBase||get().shape<5)parent.add(new Option('Motifs de la base · ×'+(get().shape<5?get().n:1),'@base'))
  for(const b of layers())if(!banned.has(b))parent.add(new Option(b.name,b.id))
  parent.value=a.onBase?'@base':a.parent||''
  const split=a.kind==='text'&&a.text.includes('*')
  $('alignment').hidden=!split
  for(const b of $('alignment').children)b.setAttribute('aria-pressed',String(b.dataset.align===a.sepLayout))
  const visible={drillTilt:tube&&a.use==='cut'&&a.kind==='disk',tubeAngle:get().section==='round'&&!child,sepGap:split,catchDepth:isClip,clipBeads:isClip,screwClearance:isScrew,screwHead:isScrew,screwHeadDepth:isScrew,threadDepth:isScrew&&a.thread,threadPlacement:false,threadScale:false,fraction:between,phase:!between,start:inside,h:!through,n:!child,count:around,distance:around||sides,angle:around||sides,stride:child&&a.policy==='every',first:child&&a.policy!=='all',radial:a.use!=='part'&&!through&&!inside,play:a.seat>0,bottomGap:a.seat>0,tracking:isText,sides:['star','poly'].includes(a.kind),ratio:true,bevelBottom:false,bevel:a.use==='cut'||a.use!=='mask'&&!through&&(!inside||a.start+a.h>get().t)}
  if(windowInsert)Object.assign(visible,{bottomGap:false,h:true,play:true})
  if(linked)Object.assign(visible,{size:false,ratio:false,spin:false,phase:false,axial:false,count:false,distance:false,angle:false,sides:false})
  if(surroundKinds.has(a.kind))Object.assign(visible,{spin:false,bevel:false,ratio:a.kind==='bump',axial:a.kind==='bump'})
  $('adaptiveRow').hidden=!visible.bevel||a.use==='mask'||a.use==='cut'||a.bevel<=0
  $('adaptiveRow').classList.toggle('on',a.adaptiveBevel===true)
  $('adaptiveBevel').checked=a.adaptiveBevel===true
  for(const k of Object.keys(fields.macroFields))visible[k]=a.macroOn
  nodes.bevel.name.textContent=isPart?'Chanfrein de l’insert':'Chanfrein'
  nodes.axial.name.textContent=tube&&!child?'Décalage depuis le centre':'Décalage axial'
  if(['part','cut'].includes(a.use)&&a.rimMode==='none')visible.bevel=false
  if(a.use==='cut'&&a.plug==='film')visible.plugPitch=visible.plugWidth=false
  nodes.size.name.textContent=surroundKinds.has(a.kind)?'Largeur':isText?'Hauteur des lettres':'Taille'
  nodes.ratio.name.textContent=isText?'Largeur relative':'Allongement'
  $('slope').hidden=!visible.bevel||(!a.bevel&&!a.bevelBottom)
  const adjusted=a.use!=='cut'&&a.rimMode!=='none'&&g.actualBevel<a.bevel-.001&&visible.bevel
  $('reliefHint').hidden=!(adjusted||g.limit<30)||g.items.every(t=>t.mount)
  $('reliefHint').textContent=[adjusted?'Chanfrein effectif · '+finite(g.actualBevel):'',g.limit<30?(a.h>g.limit+.001?'⚠ Surplomb · ':'')+'Relief conseillé jusqu’à '+finite(g.limit)+' · '+get().angle+'°':''].filter(Boolean).join(' · ')
  nodes.h.name.textContent=inside?'Épaisseur':['mask','cut'].includes(a.use)?'Profondeur':'Relief'
  nodes.first.name.textContent=a.policy==='single'?(between?'Intervalle n°':'Mère n°'):'À partir de'
  nodes.stride.name.textContent=between?'Un intervalle sur':'Une mère sur'
  nodes.sides.name.textContent=a.kind==='star'?'Branches':'Côtés'
  const limits=radialLimits(get(),a)
  limits.axial=[-80,80]
  if(tube&&!child){const half=(Math.PI-Math.asin(get().open/get().d))*(get().d+get().t)/2;limits.axial=[-half,half]}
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
  if(windowInsert)limits.seat=[.2,Math.min(50,get().d/2+get().t-.2)]
  if(isPart&&!windowInsert&&!a.pierce&&Number.isFinite(g.available))limits.seat=[0,Math.max(0,Math.floor((g.available-.6)*10+.00001)/10)]
  const effective=locked?g.a:supported(get(),a)
  if(g.fittedSize)effective.size=g.fittedSize
  const free=isExpert()||a.expert
  for(const [k,{row,num,range}]of Object.entries(nodes)){
   row.hidden=visible[k]===false
   num.disabled=range.disabled=locked&&!['seat','h','play','contourWidth'].includes(k)
   row.style.opacity=num.disabled?'.42':''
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
   if(k==='macroSteps'){min=0;max=5;num.max=512;num.min=0;num.step=1}
   if(k==='n'){min=0;max=10;num.max=512}
   if(k==='count'){min=1;max=10;num.max=free?512:32}
   if(k==='size'){
    const base=get(),available=a.use==="cut"?base.w*2:Math.max(.01,base.w-2*Math.abs(a.axial))
    max=Math.max(min,+(available/Math.max(1,a.ratio)).toFixed(3))
    num.max=free?1e8:500
   }
   if(k==='h'){max=Math.max(min,Math.min(get().w,g.limit));num.max=free?1e8:30}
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
 $('colorTab').onclick=()=>{page('color');draw();pickTint(selected())}
 return {draw,pickBody(){key=null;draw()},selectedBore(){return selected()?.kind==='bores'?selected():null},editSeat(id){
  focus(id)
  requestAnimationFrame(()=>revealField('seat'))
 },open(){key=layers()[0]?.id||null;setModeVisual(get().expert||layers().some(a=>a.expert)?'expert':'studio');page(mode!=='express'&&key?'layer':'design')},get advanced(){return mode!=='express'},get mode(){return mode}}
}
