import {zip} from './export.mjs'
import {approved} from './catalog.mjs'
const $=id=>document.getElementById(id)
const site='https://da23real.github.io/Rave-Mass/'
const enc=s=>new TextEncoder().encode(s)
 const project=model=>JSON.stringify({application:'Rave Mass',version:8,software:'8.17',model})
function element(tag,text,cls){
 const node=document.createElement(tag)
 if(text)node.textContent=text
 if(cls)node.className=cls
 return node
}
async function encode(model){
 if(model.layers.some(a=>a.kind==='text'&&a.font?.startsWith('local_')))throw Error('Choisis une police intégrée pour partager un lien reproductible.')
 const compressed=new Response(new Blob([project(model)]).stream().pipeThrough(new CompressionStream('gzip')))
 const data=new Uint8Array(await compressed.arrayBuffer())
 if(data.length>5500)throw Error('Lien trop long. Partage le fichier JSON.')
 return site+'#creation='+btoa(String.fromCharCode(...data)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
async function decode(hash){
 if(hash.length>8000)throw Error('Lien trop long')
 const data=Uint8Array.from(atob(hash.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
 const reader=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip')).getReader()
 let size=0,chunks=[]
 for(;;){
  const {done,value}=await reader.read()
  if(done)break
  size+=value.length
  if(size>250000){await reader.cancel();throw Error('Création trop volumineuse')}
  chunks.push(value)
 }
 return JSON.parse(await new Blob(chunks).text())
}
export function community({get,name,open,toast,download,load}){
 const dialog=$('community'),menu=$('exportMenu')
 const button=(label,action,cls='btn')=>{
  const b=element('button',label,cls)
  b.onclick=async()=>{try{await action()}catch(e){if(e.name!=='AbortError')toast(e.message)}}
  return b
 }
 function start(title){
  const h=element('div',null,'heading')
  h.append(element('h2',title),button('×',()=>dialog.close(),'close'))
  dialog.replaceChildren(h)
  if(!dialog.open)dialog.showModal()
 }
 const external=(text,url)=>{
  const a=element('a',text,'btn');a.target='_blank';a.rel='noopener noreferrer';a.href=url;return a
 }
 const copy=async value=>{await navigator.clipboard.writeText(value);toast('Copié dans le presse-papiers')}
 function share(){
  start('Partager sur un site 3D')
  const description=element('textarea')
  description.value=[name(get()),'', 'Réalisé avec Rave Mass',site,'','#ravemass #ers115'].join('\n')
  description.rows=7
  const sites=element('div',null,'choices')
  for(const [title,url] of Object.entries({Printables:'https://www.printables.com/',MakerWorld:'https://makerworld.com/',Thingiverse:'https://www.thingiverse.com/',Cults3D:'https://cults3d.com/'}))sites.append(external(title,url))
  dialog.append(element('p','Modifie la description, copie-la puis colle-la sur la plateforme de ton choix avec les fichiers exportés.'),description,
   button('Copier la description',()=>copy(description.value),'btn primary'),
   button('Ajouter le lien personnalisable',async()=>{description.value+='\n'+await encode(get())}),sites)
  if(navigator.share)dialog.append(button('Autres applications',()=>navigator.share({text:description.value})))
 }
 function submit(){
  start('Proposer une réalisation')
  const author=element('input'),note=element('textarea'),photo=element('input'),preview=element('img')
  author.placeholder='Pseudonyme facultatif';author.maxLength=48
  note.placeholder='Description, matériaux, conseils…';note.maxLength=1200
  photo.type='file';photo.accept='image/jpeg,image/png,image/webp';preview.hidden=true
  function check(text){
   const label=element('label'),input=element('input');input.type='checkbox'
   label.append(input,document.createTextNode(text));dialog.append(label);return input
  }
  dialog.append(author,note,element('p','Photo facultative · JPEG, PNG ou WebP, 12 Mo maximum'),photo,preview)
  const include=check(' Joindre le projet modifiable avec ses textes et réglages · « '+name(get())+' »')
  const agree=check(' J’autorise da23real à publier les éléments joints dans la galerie après validation.')
  let image=null,ready=null
  const status=element('p'),delivery=element('div',null,'choices')
  const clear=()=>{delivery.replaceChildren();ready=null;status.textContent=''}
  for(const n of [author,note,include,agree])n.oninput=clear
  photo.onchange=async()=>{
   clear();image=null;preview.hidden=true
   const file=photo.files[0];if(!file)return
   if(file.size>12000000||!['image/jpeg','image/webp','image/png'].includes(file.type)){status.textContent='Photo non prise en charge';return}
   try{
    const bmp=await createImageBitmap(file),canvas=document.createElement('canvas'),scale=Math.min(1,1800/Math.max(bmp.width,bmp.height))
    canvas.width=bmp.width*scale;canvas.height=bmp.height*scale
    canvas.getContext('2d').drawImage(bmp,0,0,canvas.width,canvas.height);bmp.close()
    const blob=await new Promise(r=>canvas.toBlob(r,'image/webp',.9))
    if(photo.files[0]!==file)return
    clear();image=new Uint8Array(await blob.arrayBuffer());preview.src=canvas.toDataURL('image/webp',.8);preview.hidden=false
   }catch{status.textContent='Photo illisible'}
  }
  dialog.append(button('Préparer la proposition',()=>{
   clear()
   if(!agree.checked||(!include.checked&&!image)){status.textContent='Choisis une photo ou le projet, puis confirme ton autorisation.';return}
   if(photo.files.length&&!image){status.textContent='Vérifie la photo.';return}
   const info={auteur:author.value,description:note.value,autorisation:agree.parentNode.textContent}
   const entries=[['contribution.json',enc(JSON.stringify(info,null,2))]]
   if(image)entries.push(['photo.webp',image])
   if(include.checked)entries.push(['projet.json',enc(project(get()))])
   ready=new File([zip(entries)],'Rave-Mass-galerie.zip',{type:'application/zip'})
   status.textContent='Contenu du ZIP · '+entries.map(([n])=>n).join(', ')+' · Rien n’est envoyé automatiquement. Télécharge le ZIP et joins-le à ton e-mail ou à ton message privé.'
   delivery.append(button('Télécharger le ZIP',()=>{const a=element('a');a.href=URL.createObjectURL(ready);a.download=ready.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}),external('E-mail','mailto:?subject=Rave%20Mass'),external('Facebook · 3Dgirl','https://www.facebook.com/profile.php?id=61597239821663'),external('Ouvrir Discord','https://discord.gg/yuyNPKDZv'))
   if(navigator.canShare?.({files:[ready]}))delivery.append(button('Envoyer…',()=>navigator.share({files:[ready]})))
  },'btn primary'),status,delivery)
 }
 function gallery(shelf){
  shelf.append(button('+ Soumettre',submit,'card starter'))
  for(const item of approved.filter(x=>x.photo)){
   const tile=button('',()=>{
    start(item.title)
    const photo=element('img');photo.src=item.photo;photo.alt=item.title
    dialog.append(photo,element('p',[item.author,item.description].filter(Boolean).join(' · ')))
    if(item.model)dialog.append(button('Personnaliser',()=>{dialog.close();open(item.model,'')}))
   },'card photoCard')
   const img=element('img');img.src=item.photo;img.alt=item.title;tile.append(img,element('span',item.title));shelf.append(tile)
  }
  if(!approved.some(x=>x.photo))shelf.append(element('p','Les photos validées apparaîtront ici.','empty'))
 }
 function expand(on){menu.hidden=!on;$('moreExport').setAttribute('aria-expanded',String(on))}
 $('moreExport').onclick=()=>expand(menu.hidden)
 document.addEventListener('click',e=>{if(!e.target.closest('#moreExport'))expand(false)})
 document.addEventListener('keydown',e=>{if(e.key==='Escape')expand(false)})
 $('export3d').onclick=()=>$('export').click()
 $('exportProject').onclick=()=>download(project(get()),'json',get())
 $('publishCard').onclick=share
 $('offer').onclick=submit
 $('shareLink').onclick=async()=>{
  try{
   const url=await encode(get())
   try{await copy(url)}catch{
    start('Lien personnalisable')
    const field=element('textarea');field.value=url;field.readOnly=true
    dialog.append(field,button('Copier',()=>copy(url)));field.select()
   }
  }catch(e){toast(e.message)}
 }
 async function shared(){
  if(!location.hash.startsWith('#creation='))return
  try{
   const data=await decode(location.hash.slice(10))
   start('Création partagée')
   dialog.append(element('p',String(data.model.name).slice(0,100)),button('Ouvrir dans l’atelier',async()=>{dialog.close();await load(data)},'btn primary'))
  }catch{toast('Lien de création invalide')}
 }
 window.addEventListener('hashchange',shared)
 queueMicrotask(shared)
 return {gallery,models:approved.filter(x=>x.preset&&x.model).map((x,i)=>({p:x.model,title:x.title,image:x.photo||x.image,id:'custom'+i}))}
}
