export function migrate(raw,version){
 if(version!=null&&(!Number.isInteger(version)||version>8||version<0))throw Error('Version de projet incompatible')
 const old=(version??0)<8, notes=[], repairs=[]
 const model={...raw,layers:(raw.layers??[]).map((layer,i)=>{
  const a={...layer}
  if(version!=null&&version<3&&a.use==='join')a.use='piece'
  if(!old||a.use!=='part')return a
  const max=Math.max(0,Math.floor((raw.t-.6)*100)/100)
  const r=raw.d/2+raw.t,x=Math.min(r,(a.size||8)/2+(a.play??.2))
  const suggested=Math.min(max,Math.ceil(10*(r-Math.sqrt(r*r-x*x)+.3+(a.bottomGap||0)))/10)
  if(a.seat===0){
   if(suggested>0)repairs.push({i,seat:suggested,name:a.name})
  }else if(!Number.isFinite(a.seat)||a.seat<0||(!a.pierce&&a.carrier!=='mother'&&a.seat>raw.t)){
   a.seat=suggested
   notes.push(a.name+' → '+suggested+' mm')
  }
  return a
 })}
 return {model,notes,repairs}
}
export function convertLegacyToTube(raw){
 const wasRound=raw?.shape===6&&raw?.section==='round'
 const thickness=Number.isFinite(+raw?.t)?Math.max(1.5,Math.min(22,+raw.t)):4
 const model={...raw,shape:6,section:'round',w:thickness,profile:raw?.profile==='legacy'?'chamfer':raw?.profile||'chamfer'}
 return {model,changed:!wasRound,notes:wasRound?[]:['Ancienne création convertie en tube plein rond · section Ø'+thickness+' mm · couches conservées, ancien relief remplacé.']}
}
