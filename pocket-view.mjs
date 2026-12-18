import {inverse,point} from './layers.mjs'

// Orthographic view in the selected pocket's coordinates. Depth testing keeps
// the highlighted facets behind the actual walls when the camera turns.
export function pocketViewer(canvas,isolate){
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height
 const image=ctx.createImageData(w,h),depth=new Float32Array(w*h)
 let yaw=-.32,pitch=.4,zoom=1,drag,frame=0,model,pocket,after,verts,faces,center,extent
 function prepare(){
  const {host,frame:o}=pocket
  const mesh=host?model.masters.find(m=>m.frame===host)?.m:model.body
  if(!mesh)return
  verts=mesh.verts.map(v=>inverse(o,host?point(host,...v):v))
  const points=isolate.checked?pocket.outline.flat().concat(...pocket.before.map(t=>t.pts)):verts
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(()=>-Infinity)
  for(const v of points)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],v[k]);hi[k]=Math.max(hi[k],v[k])}
  center=lo.map((x,k)=>(x+hi[k])/2)
  extent=Math.max(1,...hi.map((x,k)=>x-lo[k]),isolate.checked?pocket.seat*2:0)
  faces=mesh.faces.map(f=>[...f,0])
  for(const [zones,tint] of [[after?pocket.after:pocket.before,1],[after?pocket.bevel:[],2]]){
   for(const tri of zones){
    const i=verts.length
    verts.push(...tri.pts);faces.push([i,i+1,i+2,tint])
   }
  }
  schedule()
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
 function draw(){
  frame=0
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch),s=.78*h*zoom/extent
  const pts=verts.map(v=>{
   const x=v[0]-center[0],y=v[1]-center[1],z=v[2]-center[2],d=z*cy-x*sy
   return [w/2+s*(x*cy+z*sy),h/2-s*(y*cx-d*sx),s*(y*sx+d*cx),Math.max(Math.abs(x),Math.abs(y),Math.abs(z))]
  })
  depth.fill(-Infinity);image.data.fill(0)
  for(const [ia,ib,ic,tint] of faces){
   const a=pts[ia],b=pts[ib],c=pts[ic]
   const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),x1=Math.min(w-1,Math.ceil(Math.max(a[0],b[0],c[0])))
   const y0=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),y1=Math.min(h-1,Math.ceil(Math.max(a[1],b[1],c[1])))
   if(x1<x0||y1<y0)continue
   const u=b[0]-a[0],v=b[1]-a[1],q=c[0]-a[0],r=c[1]-a[1],det=u*r-v*q
   if(Math.abs(det)<1e-7)continue
   const dz=b[2]-a[2],ez=c[2]-a[2],nx=v*ez-dz*r,ny=dz*q-u*ez
   const light=.20+.80*Math.abs((det+.58*nx+.32*ny)/Math.hypot(nx,ny,det))/1.2
   const rgb=tint===1?[255,137,45]:tint===2?[53,255,158]:[155,174,205]
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const dx=x-a[0],dy=y-a[1],j=(dx*r-dy*q)/det,k=(dy*u-dx*v)/det
    if(j<0||k<0||j+k>1)continue
    const z=a[2]+j*dz+k*ez,i=y*w+x
    if(isolate.checked&&Math.hypot(dx+a[0]-w/2,dy+a[1]-h/2,z)>s*extent*.89)continue
    if(z+(tint?.08:0)<depth[i])continue
    depth[i]=z
    for(let n=0;n<3;n++)image.data[4*i+n]=rgb[n]*(tint?.52+light*.48:light)
    image.data[4*i+3]=255
   }
  }
  ctx.putImageData(image,0,0)
 }
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(drag){yaw+=(e.clientX-drag[0])*.012;pitch+=(e.clientY-drag[1])*.012;drag=[e.clientX,e.clientY];schedule()}}
 canvas.onlostpointercapture=()=>drag=null
 canvas.onwheel=e=>{e.preventDefault();zoom=Math.max(.2,Math.min(20,zoom*Math.exp(-e.deltaY*.0015)));schedule()}
 canvas.ondblclick=()=>{yaw=-.32;pitch=.4;zoom=1;schedule()}
 isolate.onchange=()=>{zoom=1;prepare()}
 function render(p,state,kit){pocket=p;after=state;model=kit;prepare()}
 render.dispose=()=>{cancelAnimationFrame(frame);canvas.onpointerdown=canvas.onpointermove=canvas.onlostpointercapture=canvas.onwheel=canvas.ondblclick=isolate.onchange=null}
 return render
}
