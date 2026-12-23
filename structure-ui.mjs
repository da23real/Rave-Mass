import {BODY_TYPES,TEXTURE_PATTERNS,EXTERIOR_RELIEFS,INNER_PROFILES,V12_DEFAULTS,V12_RANGES} from './v12.mjs'
export function structureFields(root,patch){
 const rows=[]
 function field(key,title,choices,visible=()=>true){
  const row=document.createElement('label')
  row.append(title)
  const input=document.createElement(choices?'select':'input')
  input.id=key
  row.append(input)
  let range
  if(choices){
   for(const [id,name]of Object.entries(choices))input.add(new Option(name,id))
  }else if(V12_RANGES[key]){
   const [min,max,step]=V12_RANGES[key]
   Object.assign(input,{type:'number',min,max,step})
   range=document.createElement('input')
   Object.assign(range,{type:'range',min,max,step})
   if(key==='contourWidth'){Object.assign(range,{min:.1,max:3,step:.01});input.removeAttribute('max')}
   range.setAttribute('aria-label',title)
   range.oninput=()=>{input.value=range.value;fill()}
   range.onchange=()=>input.onchange()
   row.append(range)
   const reset=document.createElement('button')
   reset.type='button';reset.textContent='↺';reset.className='reset11';reset.title='Réinitialiser'
   reset.onclick=e=>{e.preventDefault();patch({[key]:V12_DEFAULTS[key]})}
   row.append(reset)
   row.className='numeric812'
  }else{input.maxLength=512;input.title='Distance depuis le bord et hauteur de 0 à 1. Exemple 0,0;0.4,0.7;1,1'}
  function fill(){range.style.setProperty('--fill',100*(range.value-range.min)/(range.max-range.min)+'%')}
  input.onchange=()=>patch({[key]:range?Number(input.value):input.value})
  rows.push(a=>{
   row.hidden=!visible(a)
   input.value=a[key]??V12_DEFAULTS[key]
   if(range){range.value=input.value;fill()}
  })
  root.append(row)
 }
 const type=t=>a=>a.bodyType===t,texture=type('texture'),bubble=type('bubble'),raised=a=>a.exteriorRelief!=='none'
 field('bodyType','Type',BODY_TYPES)
 field('contourWidth','Largeur (mm)',null,type('contour'))
 field('texturePattern','Réseau',TEXTURE_PATTERNS,texture)
 field('textureDensity','Densité (%)',null,texture)
 field('textureThickness','Épaisseur (mm)',null,texture)
 field('textureOrientation','Orientation (°)',null,texture)
 field('innerProfile','Profil intérieur',INNER_PROFILES,bubble)
 field('innerProfileData','Bord → centre',null,a=>bubble(a)&&a.innerProfile==='custom')
 field('bubbleThickness','Coque (mm)',null,bubble)
 field('bubbleHeight','Hauteur intérieure (mm)',null,bubble)
 field('bubbleWidth','Appui (mm)',null,bubble)
 field('exteriorRelief','Surface',EXTERIOR_RELIEFS)
 field('exteriorReliefHeight','Amplitude (mm)',null,raised)
 field('exteriorReliefScale','Période (mm)',null,raised)
 field('exteriorReliefSeed','Graine',null,a=>a.exteriorRelief==='irregular')
 return (a,hidden)=>{root.hidden=hidden;for(const sync of rows)sync(a)}
}
