import {sceneFor} from './accessories.mjs'
import {frame,raster,unroll} from './studio.mjs'
import {replaceLocalFonts} from './profiles.mjs'
onmessage=({data:{seq,p,c,w,h,frac,wire,reference,warn,masks,review,flat2d,fonts}})=>{
 replaceLocalFonts(fonts)
 let m=review||sceneFor(p,reference,masks)
 if(flat2d&&!m.unrolled)m=unroll(m)
 m.warn=warn
 const pixels=raster(m,frame(m,c,w,h,frac),p.color,false,wire)
 postMessage({seq,pixels,w,h},[pixels.buffer])
}
