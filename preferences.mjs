const key='facette.numericDefaults'
function read(){try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}}
export function personal(prefix){
 return Object.fromEntries(Object.entries(read()).filter(([k,v])=>k.startsWith(prefix)&&Number.isFinite(v)).map(([k,v])=>[k.slice(prefix.length),v]))
}
export function setupDefaults(toast,base,layer){
 const menu=document.createElement('dialog')
 menu.id='valueMenu';document.body.append(menu)
 document.addEventListener('contextmenu',e=>{
  const target=e.target.closest('input[type=number],input[type=range]')
  if(!target)return
  const field=target.type==='number'?target:target.closest('.row,.adjust')?.querySelector('input[type=number]')
  if(!field||!field.id||field.disabled||!Number.isFinite(field.valueAsNumber))return
  const id=field.id,data=read(),current=field.valueAsNumber
  e.preventDefault();menu.replaceChildren()
  function action(label,fn){
   const b=document.createElement('button');b.type='button';b.className='btn';b.textContent=label
   b.onclick=()=>{menu.close();fn()};menu.append(b)
  }
  function save(){try{localStorage.setItem(key,JSON.stringify(data));toast('Préférence mise à jour')}catch{toast('Stockage local indisponible')}}
  action('Fixer comme valeur par défaut',()=>{data[id]=current;save()})
  if(id in data){
   action('Rétablir ma valeur par défaut · '+data[id],()=>{field.value=data[id];field.dispatchEvent(new Event('input',{bubbles:true}));field.dispatchEvent(new Event('change',{bubbles:true}))})
   action('Oublier ma valeur par défaut',()=>{delete data[id];save()})
  }
  const original=id.startsWith('layer-')?layer[id.slice(6)]:base[id.replace(/^num-/,'')]
  if(Number.isFinite(original))action('Rétablir la valeur d’origine',()=>{
   delete data[id];save();field.value=original
   field.dispatchEvent(new Event('input',{bubbles:true}));field.dispatchEvent(new Event('change',{bubbles:true}))
  })
  action('Annuler',()=>{})
  menu.showModal()
  menu.style.left=Math.max(0,Math.min(e.clientX,innerWidth-menu.offsetWidth))+'px'
  menu.style.top=Math.max(0,Math.min(e.clientY,innerHeight-menu.offsetHeight))+'px'
 })
}
