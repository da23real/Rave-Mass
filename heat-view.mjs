import {grades,colors} from './severity.mjs'
import {pocketViewer} from './pocket-view.mjs'
const $=id=>document.getElementById(id)
export function largeHeat(m,filters,selected=0){
 const dialog=$('heatDialog'),list=$('heatList'),solo=$('heatSolo')
 list.replaceChildren()
 const {ids,zones,levels}=grades(m)
 const render=pocketViewer($('heatMap'),solo)
 const frame={origin:[0,0,0],u:[1,0,0],v:[0,0,1],normal:[0,-1,0]}
 function show(id){
  const outline=[],tints=new Uint8Array(ids.length)
  for(let i=0;i<ids.length;i++){
   if(id&&ids[i]===id)outline.push(m.faces[i].map(j=>{const [x,y,z]=m.verts[j];return [x,z,-y]}))
   if((!id||id===ids[i])&&filters[levels[i]])tints[i]=levels[i]
  }
  solo.disabled=!id
  if(!id)solo.checked=false
  for(const b of list.children)b.setAttribute('aria-pressed',String(+b.dataset.zone===id))
  render.resetView()
  render({frame,focus:!!id,outline,before:[],seat:0,tints},false,{body:m})
 }
 function add(id,label,color){
  const b=document.createElement('button')
  b.type='button';b.dataset.zone=id;b.textContent=label;b.style.color=color
  b.onclick=()=>show(id);list.append(b)
 }
 add(0,'Vue complète','#fff')
 for(const z of zones.filter(z=>filters[z.k]&&z.area>.05).slice(0,100)){
  const name=m.p.layers[z.role-7]?.name||'Corps'
  add(z.id,name+' · '+z.area.toFixed(2)+' mm² · portée '+z.span.toFixed(1)+' mm',colors[z.k])
 }
 dialog.onclose=()=>{render.dispose();list.replaceChildren()}
 $('heatClose').onclick=()=>dialog.close()
 dialog.showModal();show(selected)
}
