import {sceneFor} from './accessories.mjs'
import {frame,raster} from './studio.mjs'
onmessage=({data:{seq,p,c,w,h,frac,wire,reference,warn,masks,review}})=>{
 const m=review||sceneFor(p,reference,masks);m.warn=warn
 const pixels=raster(m,frame(m,c,w,h,frac),p.color,false,wire)
 postMessage({seq,pixels,w,h},[pixels.buffer])
}
