import {fonts,validText} from './profiles.mjs'
import {reliefLimit,normalizeLayers,tree,fitLayers,resolve,supported,radialLimits,blank,ranges,shapes,uses,path} from './layers.mjs'
import {icon} from './icons.mjs'
const $=id=>document.getElementById(id)
const id=()=>crypto.randomUUID()
const press=(el,on)=>el.setAttribute('aria-pressed',String(!!on))
const el=(tag,c,txt)=>{const a=document.createElement(tag);if(c)a.className=c;if(txt)a.textContent=txt;return a}
function outlineForSize(a){
 const radians=Math.PI*a.spin/180
 return 2*Math.max(...path(a).map(([x,y])=>Math.abs(x*Math.sin(radians)+y*Math.cos(radians))))
}
const fields={
 thickness:{start:'Départ intérieur',h:'Épaisseur',bevel:'Chanfrein'},
 seating:{seat:'Profondeur',catchDepth:'Saillie du cran',play:'Jeu par côté',bottomGap:'Jeu au fond'},
 holeSize:{bore:'Ø du trou'},
 axialPlacement:{axial:'Décalage axial'},
 distribution:{fraction:'Intervalle',n:'Répétitions',stride:'Une mère sur',first:'Première mère',count:'Filles par mère',distance:'Rayon autour',angle:'Angle de départ'},
 geometry:{size:'Taille',ratio:'Allongement',tracking:'Espacement',sides:'Côtés',spin:'Rotation propre'},
 offsets:{phase:'Décalage sur le tour',radial:'Décalage radial'}
}
const hints={
 piece:'Une pièce par couche, toutes les répétitions en position. Les couches du bas sont prioritaires à l’export multipièce.',
 join:'Même pièce et même filament que son support, y compris dans le ZIP et le 3MF.',
 mask:'Zone hachurée pour modifier le remplissage sans changer le bijou. Utilise le ZIP assemblé.',
 cut:'La zone rayée sera soustraite à l’export. Vérifie le résultat avec « Voir le STL du bijou ».',
 part:'Pièce imprimée à part. Choisis son logement et son mode de fixation.'
}
function mark(a){
 if(a.kind==='text')return '<svg viewBox="0 0 24 24" aria-hidden="true"><text x="0" y="18" stroke="none" style="font: bold 18px sans-serif">Aa</text></svg>'
 const poly=path({...blank,...a,size:18,ratio:a.kind==='oval'?.58:a.kind==='block'?.7:1})
 return '<svg viewBox="-12 -12 24 24" aria-hidden="true"><polygon points="'+poly.map(([x,y])=>x+','+(-y)).join(' ')+'" /></svg>'
}
const eye='<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="slash" d="M3 3L21 21"/></svg>'
export function editor({get,update,edit,start,end,sync,page,toast,clear,review}){
 let key=null,advanced=true
 const layers=()=>get().layers||[],selected=()=>layers().find(a=>a.id===key)
 const nodes={}
 function show(on,focus=false){
  advanced=on
  document.body.classList.toggle('advanced',on)
  press($('studio'),on);press($('express'),!on)
  $('designName').textContent=on?'Base':'Création'
  if(focus)page(on&&selected()?'layer':'design')
 }
 function focus(k,scroll=true){
  key=k
  if(!advanced)show(true)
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
   const fresh=normalizeLayers(arr)
   edit(()=>{key=next;update(fresh)})
   if(select)focus(next)
  }catch(e){toast(e.message)}
 }
 function patch(obj,live=false){
  const a=selected();if(!a)return
  if(obj.count>1&&a.count===1&&!a.distance)obj.distance=Math.round(a.size*8)/10

  if(obj.policy)obj.first=1
  if('h' in obj){
   const max=reliefLimit(get(),a)
   if(obj.h>max){obj.h=max;toast('Limite de relief · '+max.toLocaleString('fr-FR')+' mm pour cette pente.')}
  }
  if(obj.seat!=null&&!a.pierce){
   const max=layout.groups.find(g=>g.a.id===key)?.available
   if(Number.isFinite(max))obj.seat=Math.max(0,Math.min(obj.seat,Math.floor((max-.6)*10+.00001)/10))
  }
  const next=normalizeLayers(layers().map(x=>x.id===key?{...x,...obj}:x))
  const index=next.findIndex(x=>x.id===key)
  const limited=supported(get(),next[index])
  for(const field of ['radial','start'])if(field in obj&&limited[field]!==next[index][field]){
   toast('Limite de contact · '+limited[field].toLocaleString('fr-FR')+' mm')
  }
  next[index]=limited
  const changing=obj.kind!=='text'&&Object.keys(obj).some(k=>['size','n','spin','axial','phase','ratio','sides','angle','distance','count','kind','fraction'].includes(k))
  if(changing){
   const tried=resolve({p:{...get(),layers:next}},false)
   const prev=layout.groups.find(g=>g.a.id===key),group=tried.groups.find(g=>g.a.id===key)
   if(tried.error||!prev.outside&&group.outside||!prev.crowded&&group.crowded){
    draw()
    toast(tried.error||(group.crowded?'Limite de répétition · autorise la superposition pour continuer.':'Limite du bijou · réduis la taille ou le décalage.'))
    return
   }
  }
  if(live){start();update(next);sync()}else edit(()=>update(next))
 }
 $('studio').onclick=()=>{show(true,true);sync()}
 $('express').onclick=()=>{show(false,true);sync();if(layers().length)toast('Couches conservées · retrouve-les dans Studio')}
 $('view').addEventListener('selectlayer',e=>{if(advanced)focus(e.detail)})
 $('blankBase').onclick=()=>{key=null;clear();focus(null,false)}
 $('newMother').onclick=$('firstLayer').onclick=()=>{
  const {w,d,t,open}=get(),m=layers().filter(a=>!a.parent)
  const n=Math.max(1,Math.round((Math.PI-Math.asin(open/d))*(d+2*t)/23))
  const item={id:id(),front:'curved',use:'piece',name:'Mère '+(m.length+1),n,size:Math.min(18,.76*w),phase:m.length?180/n:0,color:m.length%2?'#8f88ee':blank.color}
  save([...layers(),item],item.id)
 }
 $('newChild').onclick=()=>{
  const a=selected(),p=get()
  if(!a&&p.shape>=5)return
  const size=a?Math.max(1,a.size*.48):Math.max(1,Math.min(p.w*.45,(Math.PI-Math.asin(p.open/p.d))*(p.d+2*p.t)/p.n*.58))
  const item={id:id(),front:'curved',use:'piece',parent:a?.id||null,onBase:!a,name:'Fille '+(layers().filter(x=>a?x.parent===a.id:x.onBase).length+1),kind:'disk',color:a?.color==='#d7d9ec'?'#ff61ae':'#d7d9ec',size,h:Math.min(2,size*.4),bevel:.3}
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
  patch({parent:v==='@base'?null:v||null,onBase:v==='@base',policy:'all',first:1})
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
 $('adapt').onclick=()=>{
  const fit=fitLayers(get())
  if(JSON.stringify(fit)===JSON.stringify(layers()))return toast('Ajuste les décalages ou le nombre de répétitions.')
  edit(()=>update(fit))
  toast(layout.issue?'Adaptation partielle · vérifie les alertes.':'Motifs adaptés · Ctrl + Z pour annuler')
 }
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
 for(const [key,name]of Object.entries(fonts))$('typeface').add(new Option(name,key))
 $('typeface').onchange=e=>{
  if(!validText(selected().text,e.target.value)){e.target.value=selected().font;toast('Un caractère manque dans cette police.');return}
  patch({font:e.target.value})
 }
 const input=$('lettering')
 input.oninput=()=>{
  const text=input.value.trim().normalize('NFC')
  if(!text)return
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
  const unit=k==='fraction'?'%':['angle','spin','phase'].includes(k)?'°':['first','count','stride','n','sides','ratio'].includes(k)?'':'mm'
  name.htmlFor=num.id='layer-'+k
  num.type='number';range.type='range'
  range.setAttribute('aria-label','Ajuster · '+title)
  const [min,max,step]=ranges[k]
  for(const input of [range,num]){input.min=min;input.max=max;input.step=step}
  num.onchange=()=>{if(num.value!=='')patch({[k]:Number(num.value)});num.value=k==='seat'?layout.groups.find(g=>g.a.id===key)?.depth??selected().seat:supported(get(),selected())[k]}
  num.onkeydown=e=>{if(e.key==='Enter')num.blur()}
  range.dataset.field=k
  range.oninput=()=>patch({[k]:Number(range.value)},true)
  range.onchange=range.onblur=range.onpointercancel=end
  box.append(num,el('small','',unit))
  row.append(name,range,box);$(group).append(row)
  nodes[k]={row,name,range,num}
 }
 let layout
 function draw(newLayout){
  if(newLayout)layout=newLayout
  if(!layout)return
  const {groups,error,warnings}=layout
  if(key&&!selected())key=layers()[0]?.id||null
  const a=selected(),g=groups.find(g=>g.a.id===key)
  $('newChild').disabled=!a&&get().shape>=5
  $('newChild').title=a?'Ajouter une fille à '+a.name:get().shape<5?'Suivre les motifs de la base':'Sélectionne d’abord une couche mère'
  $('dropLayer').disabled=$('cloneLayer').disabled=!a
  const peers=siblings(),i=peers.indexOf(a)
  $('moveUp').disabled=i<=0;$('moveDown').disabled=i<0||i===peers.length-1
  $('layerNone').hidden=!!a;$('inspector').hidden=!a
  $('layerAlert').hidden=!(error||warnings.length)
  $('layerAlert').textContent=error||warnings.join(' ')
  $('adapt').hidden=!groups.some(g=>g.outside||g.crowded)
  $('masks').hidden=!groups.some(g=>['mask','cut'].includes(g.a.use))
  $('masks').firstChild.textContent=groups.some(g=>g.a.use==='cut')?'Zones de travail':'Modificateurs'
  $('stlView').disabled=!!error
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
   visible.title=(b.enabled?'Désactiver':'Activer')+' la branche · '+b.name+' (vue et export)'
   visible.setAttribute('aria-label',visible.title);press(visible,b.enabled)
   visible.onclick=()=>save(layers().map(x=>x.id===b.id?{...x,enabled:!b.enabled}:x),key,false)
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
  const between=child&&a.disposition==='between',around=child&&a.disposition==='around'
  for(const b of $('placeMode').children)press(b,a.disposition===b.dataset.mode)
  $('placeHint').textContent=between?'À 50 %, le motif est à mi-chemin entre deux mères et repose sur le bijou.':around?'Le rayon place une ou plusieurs filles autour du centre de la mère.':'Une fille par mère sélectionnée. Les décalages restent réglables.'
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
  $('typeface').value=a.font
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
  const visible={catchDepth:a.fix==='clip',fraction:between,phase:!between,start:inside,h:!through,n:!child,count:around,distance:around,angle:around,stride:child&&a.policy==='every',first:child&&a.policy!=='all',radial:a.use!=='part'&&!through&&!inside,play:a.seat>0,bottomGap:a.seat>0,tracking:isText,sides:['star','poly'].includes(a.kind),ratio:true,bevel:!['cut','mask'].includes(a.use)&&!through&&(!inside||a.start+a.h>get().t)}
  nodes.size.name.textContent=isText?'Hauteur des lettres':'Taille'
  nodes.ratio.name.textContent=isText?'Largeur relative':'Allongement'
  $('slope').hidden=!visible.bevel||!a.bevel
  const adjusted=g.actualBevel<a.bevel-.001&&visible.bevel
  $('reliefHint').hidden=!(adjusted||g.limit<30)
  $('reliefHint').textContent=[adjusted?'Chanfrein effectif · '+finite(g.actualBevel):'',g.limit<30?'Relief conseillé jusqu’à '+finite(g.limit)+' à '+get().angle+'°':''].filter(Boolean).join(' · ')
  nodes.h.name.textContent=inside?'Épaisseur':['mask','cut'].includes(a.use)?'Profondeur':'Relief'
  nodes.first.name.textContent=a.policy==='single'?(between?'Intervalle n°':'Mère n°'):'À partir de'
  nodes.stride.name.textContent=between?'Un intervalle sur':'Une mère sur'
  nodes.sides.name.textContent=a.kind==='star'?'Branches':'Côtés'
  const limits=radialLimits(get(),a)
  limits.h=[isPart&&a.seat>0?0:.2,Math.max(a.h,g.limit)]
  if(isPart&&!a.pierce&&Number.isFinite(g.available))limits.seat=[0,Math.max(0,Math.floor((g.available-.6)*10+.00001)/10)]
  const effective=supported(get(),a)
  if(g.depth!=null&&isPart)effective.seat=g.depth
  for(const [k,{row,num,range}]of Object.entries(nodes)){
   row.hidden=visible[k]===false
   num.max=ranges[k][1]
   if(limits[k]){
    num.min=range.min=limits[k][0]
    num.max=limits[k][1]
   }
   if(document.activeElement!==num)num.value=effective[k]
   range.max=k==='first'?Math.max(a.first,g.sources,1):(limits[k]?.[1]??ranges[k][1])
   range.value=effective[k]
   range.style.setProperty('--fill',100*(effective[k]-range.min)/(range.max-range.min||1)+'%')
  }
 }
 $('designTab').onclick=()=>{page('design');draw()}
 $('layerTab').onclick=()=>{if(!selected())key=layers()[0]?.id||null;page('layer');draw()}
 $('stlView').onclick=$('backEdit').onclick=review
 return {draw,open(){key=layers()[0]?.id||null;if(key)show(true);page(advanced&&key?'layer':'design')},get advanced(){return advanced}}
}
