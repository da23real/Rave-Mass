import {grades,colors} from './severity.mjs'
// Orthogonal camera axes with optional perspective. The rasterizer needs no GPU,
// remote resources or driver extension. Angles are in radians.
import {renderColor,plateau} from './geometry.mjs'
export function initialView(p,ref){
 if(ref?.on&&p.type==='bracelet')return {...home,az:.49,el:.34,roll:-.88}
 if(ref?.on&&p.type==='collier')return {...home,az:.49,el:.34,roll:0}
 if(p.pose!=='flat')return {...home,az:.47,el:.255,roll:0}
 return {...home}
}
export const home={az:.81,el:.568,roll:.115,perspective:true,zoom:1,x:0,y:0,q:null}
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
const dot=(a,v)=>a[0]*v[0]+a[1]*v[1]+a[2]*v[2]
function eulerAxes(az,el,roll){
 const u=Math.cos(az),v=Math.sin(az),a=Math.sin(el),b=Math.cos(el)
 const r=Math.cos(roll),s=Math.sin(roll)
 return {X:[r*u+s*v*a,r*v-s*u*a,-s*b],Y:[s*u-r*v*a,s*v+r*u*a,r*b],Z:[b*v,-b*u,a]}
}
export function quatMultiply(a,b){
 return normalizeQuat([
  a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],
  a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],
  a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],
  a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]
 ])
}
function normalizeQuat(q){
 const l=Math.hypot(q[0],q[1],q[2],q[3])||1
 return q.map(v=>v/l)
}
function axisAngleQuat(axis,angle){
 const s=Math.sin(angle/2)
 return [axis[0]*s,axis[1]*s,axis[2]*s,Math.cos(angle/2)]
}
export function quatFromEuler(az,el,roll){
 const {X,Y,Z}=eulerAxes(az,el,roll)
 const m00=X[0],m01=X[1],m02=X[2],m10=Y[0],m11=Y[1],m12=Y[2],m20=Z[0],m21=Z[1],m22=Z[2]
 const trace=m00+m11+m22
 if(trace>0){
  const s=Math.sqrt(trace+1)*2
  return normalizeQuat([(m21-m12)/s,(m02-m20)/s,(m10-m01)/s,.25*s])
 }
 if(m00>m11&&m00>m22){
  const s=Math.sqrt(1+m00-m11-m22)*2
  return normalizeQuat([.25*s,(m01+m10)/s,(m02+m20)/s,(m21-m12)/s])
 }
 if(m11>m22){
  const s=Math.sqrt(1+m11-m00-m22)*2
  return normalizeQuat([(m01+m10)/s,.25*s,(m12+m21)/s,(m02-m20)/s])
 }
 const s=Math.sqrt(1+m22-m00-m11)*2
 return normalizeQuat([(m02+m20)/s,(m12+m21)/s,.25*s,(m10-m01)/s])
}
function axesFromQuat(q){
 const [x,y,z,w]=normalizeQuat(q)
 return {
  X:[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],
  Y:[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],
  Z:[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]
 }
}
export function cameraAxes(c){
 return c.q?axesFromQuat(c.q):eulerAxes(c.az,c.el,c.roll)
}
export function orbitCamera(c,dx,dy,twist=0){
 const base=c.q||quatFromEuler(c.az,c.el,c.roll)
 const horizontal=axisAngleQuat([0,1,0],dx*.009)
 const vertical=axisAngleQuat([1,0,0],dy*.008)
 c.q=quatMultiply(axisAngleQuat([0,0,1],twist),quatMultiply(horizontal,quatMultiply(vertical,base)))
 return c.q
}
// Déplie l'anneau dans le plan pour lire les motifs, le texte et les macros.
// Le maillage source n'est jamais modifié : seuls des sommets dupliqués par
// face sont créés pour ce rendu visuel, sans effet sur les exports.
export function unroll(mesh){
 if(mesh.unrolled||mesh.review)return mesh
 const p=mesh.p,flat=p.pose==='flat',stand=p.pose==='stand'&&(!p.open||p.standStyle==='cradle'&&!p.endsOn),feet=p.pose==='feet'&&!p.endsOn
 const r=p.d/2,R=r+p.t,angle=2*Math.asin(Math.min(1,Math.max(0,p.open/p.d))),span=Math.PI*2-angle
 const start=Math.PI/2+angle/2,length=span*R,TAU=Math.PI*2,top=plateau(p)
 const polar=mesh.verts.map(v=>{
  const x=v[0],y=v[1],z=v[2]
  let lx,ly,along
  if(flat){lx=x;ly=y;along=z}
  else if(stand){lx=-x;ly=z-top;along=y+p.w/2}
  else if(feet){
   along=y+p.w/2
   const radial=top-z
   if(radial>0){
    const sin=clamp(radial/r,-1,1),cos=(x>=0?1:-1)*Math.sqrt(Math.max(0,1-sin*sin))
    lx=cos*r;ly=sin*r
   }else{lx=x;ly=radial}
  }else{lx=x;ly=y;along=z}
  const theta=Math.atan2(ly,lx)
  let rel=(theta-start)%TAU;if(rel<0)rel+=TAU
  if(!p.open&&rel>TAU-1e-5)rel=0
  if(p.open&&rel>span)rel=TAU-rel<rel-span?0:span
  return {u:rel*R,along,depth:Math.hypot(x,flat?y:z-top)-R}
 })
 const verts=[],faces=[],normals=[],roles=[]
 const nearest=(u,ref)=>{let best=u;if(Math.abs(u+length-ref)<Math.abs(best-ref))best=u+length;if(Math.abs(u-length-ref)<Math.abs(best-ref))best=u-length;return best}
 for(let i=0;i<mesh.faces.length;i++){
  const role=mesh.roles?.[i]??0
  if([3,4,5].includes(role))continue
  const f=mesh.faces[i],A=polar[f[0]],B=polar[f[1]],C=polar[f[2]]
  const us=[A.u,nearest(B.u,A.u),nearest(C.u,A.u)]
  const center=(us[0]+us[1]+us[2])/3
  const correction=center<0?length:center>length?-length:0
  const points=[A,B,C].map((q,j)=>[us[j]+correction-length/2,q.along-p.w/2,q.depth,mesh.verts[f[j]][3]??1])
  const [a,b,c]=points
  const nx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1])
  const ny=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])
  const nz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
  if(nz<=1e-10)continue
  const base=verts.length,len=Math.hypot(nx,ny,nz)
  verts.push(a,b,c);faces.push([base,base+1,base+2])
  normals.push([nx/len,ny/len,nz/len]);roles.push(role)
 }
 let min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity]
 for(const v of verts)for(let k=0;k<3;k++){min[k]=Math.min(min[k],v[k]);max[k]=Math.max(max[k],v[k])}
 if(!verts.length){min=[0,0,0];max=[1,1,0]}
 const size=max.map((v,k)=>v-min[k])
 return {...mesh,verts,faces,normals,roles,min,max,size,volume:mesh.volume,rad:Math.max(size[0],size[1],1)/2,coreEnd:0,unrolled:true}
}
function camera(c){
 return cameraAxes(c)
}
export function frame(mesh,c,width,height,frac=.78){
 const {X,Y,Z}=camera(c),r=mesh.rad
 const z0=mesh.unrolled?0:mesh.p.pose==='flat'?mesh.p.w/2:plateau(mesh.p)
 const f=c.perspective?Math.max(5.8*r,mesh.size[2]*2.2):1e10
 const pts=new Array(mesh.verts.length)
 let x0=1e10,x1=-1e10,y0=1e10,y1=-1e10
 for(let i=0;i<pts.length;i++){
  const p=mesh.verts[i],z=dot(Z,p)-Z[2]*z0,k=f/(f-z)
  const x=k*(dot(X,p)-X[2]*z0),y=-k*(dot(Y,p)-Y[2]*z0)
  x0=Math.min(x,x0);x1=Math.max(x,x1)
  y0=Math.min(y,y0);y1=Math.max(y,y1)
  pts[i]=[x,y,z*k,p[3]]
 }
 // Keep the scale steady over the normal orbit and reserve space for controls.
 const inset=c.fit??.82
 const sc=mesh.unrolled
  ? c.zoom*Math.min(width*.92/(x1-x0||1),height*inset/(y1-y0||1))
  : c.zoom*Math.min(frac*width/(2*r),mesh.p.pose==='flat'?height*inset/(r*1.115+mesh.p.w*.84):Infinity,
   height*inset/(y1-y0),width*(frac+.04)/(x1-x0))
 const dx=width*(.5+c.x)-(x1+x0)*sc*.5,dy=height*(.5+c.y)-(y1+y0)*sc*.5
 for(const p of pts){p[0]=p[0]*sc+dx;p[1]=p[1]*sc+dy;p[2]*=sc}
 function project(x,y,z){
  const pos=[x,y,z-z0],k=f/(f-dot(Z,pos))
  return [dx+sc*k*dot(X,pos),dy-sc*k*dot(Y,pos)]
 }
 return {X,Y,Z,sc,dx,dy,pts,project,diam:mesh.unrolled?Math.max(x1-x0,y1-y0)*sc:2*r*sc,width,height}
}
// Studio softboxes reflected in a satin metal finish, stored as a matcap.
const cache=new Map()
function soft(v,w){const a=v/w;return Math.exp(-a*a)}
function material(id){
 const channels=[1,3,5].map(j=>parseInt(id.slice(j,j+2),16)/255)
 if(cache.has(id))return cache.get(id)
 const data=new Uint8ClampedArray(512*512*4)
 for(let j=0;j<512;j++)for(let i=0;i<512;i++){
  const x=(i-255.5)/256,y=(j-255.5)/256
  const z=Math.sqrt(Math.max(0,1-x*x-y*y))
  const s=x*2*z,t=y*2*z,q=z*z*2-1
  const ceiling=soft(y-.62,.36)
  const left=soft(s+.73+.22*t,.31)*(.65+.35*z)
  const strip=soft(x+.295-.16*y,.117)
  const right=soft(s-.86+.03*t,.16)*(.88+.12*t)
  const low=soft(y+.74,.23)
  const front=soft(x-.45+.21*y,.30)*soft(y-.27,.51)
  const white=soft(t-.76+.11*s,.14)
  const rim=Math.pow(1-z,3)
  const spec=left*.53+strip*.51+right*.57+low*.34+white*.42+front*.32
  let L=.265+.34*ceiling+.09*t-.085*q+.12*soft(y+.25,.32)+spec+.35*rim
  L-=.148*soft(y+.16*x+.32,.106)+.16*soft(x+.01-.16*y,.145)
  L=clamp(L+.25*soft(x,.15)*soft(y,.14),.095,1.22)
  const tint=soft(x-.96,.22)*(.32+.68*soft(y,.4))+.35*soft(x+.84,.11)*soft(y+.38,.25)
  const surface=L*.945+.09
  const glint=Math.max(0,L-.68)**2*.67+.075*rim
  const o=(j*512+i)*4
  for(let k=0;k<3;k++){
   const C=channels[k]
   const m=surface*C+glint*(1-C*.35)+.021+(.055+.09*C)*tint*(k===0?1:k===1?-.42:.16)
   data[o+k]=255*m
  }
 }
 if(cache.size>=14)cache.delete(cache.keys().next().value)
 cache.set(id,data);return data
}
export function raster(mesh,view,id,quick=false,wire=false){
 const {X,Y,Z,pts,width:W,height:H,dx,dy,diam}=view
 const size=W*H, pixels=new Uint8ClampedArray(size*4)
 const depth=new Float32Array(size).fill(-1e8),norm=new Int32Array(size), ambient=new Float32Array(size)
 const colorIndex=new Uint8Array(size),risk=new Uint8Array(size)
 const level=mesh.warn?grades(mesh).levels:null
 const ghost=mesh.p.baseView===1||mesh.p.standView===1||mesh.p.layers?.some(a=>a.view===1)
 const ghostZ=ghost?new Float32Array(size).fill(-1e10):null,ghostRole=ghost?new Uint8Array(size):null
 const xray=mesh.p.layers?.some(a=>a.kind==='bores'&&a.bores?.transparent&&a.bores.enabled&&!a.view)||!!(mesh.p.scoubidou?.enabled&&mesh.p.scoubidou?.transparent&&mesh.p.shape===6&&mesh.p.section==='round')
 const skin=(mesh.reference?.skin||'#b59384').slice(1).match(/../g).map(c=>parseInt(c,16))
 const palettes=[],flatColors=[]
 if(mesh.unrolled)for(const k of new Set(mesh.roles)){
  const hex=renderColor(mesh.p,k)
  flatColors[k]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
 }
 for(const k of new Set(mesh.roles))if(k!==5)palettes[k]=material(renderColor(mesh.p,k))
 const orientation=mesh.p.placementMap&&!mesh.unrolled?new Uint8Array(size):null
 const alert=mesh.warn?-Math.cos(mesh.p.angle*Math.PI/180)-1e-5:-2
 for(let i=0;i<mesh.faces.length;i++){
  const f=mesh.faces[i],a=pts[f[0]],b=pts[f[1]],c=pts[f[2]],n=mesh.normals[i]
  const part=mesh.roles[i]
  const state=part<3?mesh.p.baseView:part===3||part===4?mesh.p.standView:part>=7?mesh.p.layers[part-7]?.view:0
  if(state===2)continue
  const role=part,grade=level?.[i]||0
  const ux=b[0]-a[0],uy=b[1]-a[1],vx=c[0]-a[0],vy=c[1]-a[1]
  const det=ux*vy-uy*vx
  if(det>=-1e-8)continue
  const left=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0]))),right=Math.min(W-1,Math.floor(Math.max(a[0],b[0],c[0])))
  const top=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1]))),bot=Math.min(H-1,Math.floor(Math.max(a[1],b[1],c[1])))
  const ds=vy/det,dt=-uy/det,hs=-vx/det,ht=ux/det
  const nx=Math.round(255+251*dot(X,n)),ny=Math.round(255+251*dot(Y,n))
  const lookup=(ny<<10)+nx
  const bore=!mesh.unrolled&&mesh.p.pose==='flat'&&mesh.p.shape<5&&f[0]<mesh.coreEnd&&f[1]<mesh.coreEnd&&f[2]<mesh.coreEnd&&(f[0]&1)&&(f[1]&1)&&(f[2]&1)&&Math.abs(n[2])<.27
  let ix=0,iy=0,sdx=0,sdy=0,tdx=0,tdy=0
  if(bore){
   const radius=mesh.p.d/2
   const xy=f.map(q=>{const [x,y]=mesh.verts[q];return [255-251*(X[0]*x+X[1]*y)/radius,255-251*(Y[0]*x+Y[1]*y)/radius]})
   ix=xy[0][0];iy=xy[0][1]
   sdx=xy[1][0]-ix;sdy=xy[1][1]-iy;tdx=xy[2][0]-ix;tdy=xy[2][1]-iy
  }
  const bias=.5+.5*clamp(.65+dot(Z,n)*.65,.3,1)
  const light=wire?Math.max(.25,280/diam):0
  for(let y=top;y<=bot;y++){
   let k=y*W+left,s=(left-a[0])*ds+(y-a[1])*hs,t=(left-a[0])*dt+(y-a[1])*ht
   for(let x=left;x<=right;x++,k++,s+=ds,t+=dt){
    if(s< -1e-7||t< -1e-7||s+t>1.0000001)continue
    const l=1-s-t, z=l*a[2]+s*b[2]+t*c[2]
    if(state===1){if(z>ghostZ[k]){ghostZ[k]=z;ghostRole[k]=role}continue}
    if(z<depth[k]&&!(xray&&part===6))continue
    depth[k]=z;norm[k]=bore?((Math.round(iy+s*sdy+t*tdy)<<10)+Math.round(ix+s*sdx+t*tdx)):lookup
    let ao=(a[3]*l+b[3]*s+c[3]*t)*bias
    if(wire&&(s<light*Math.hypot(ds,hs)||t<light*Math.hypot(dt,ht)||l<light*Math.hypot(ds+dt,hs+ht)))ao*=.23
    ambient[k]=ao; colorIndex[k]=role;risk[k]=grade
    if(orientation)orientation[k]=part<3||part>=7?n[2]<-Math.cos(mesh.p.angle*Math.PI/180)?3:n[2]<.05?2:1:0
   }
  }
 }
 if(quick)view.hit=colorIndex
 const taps=[]
 if(!quick)for(let k=0;k<16;k++){
  const r=diam*(.0028+.052*((k+.2)/16)**2),q=k*2.399963
  taps.push([Math.round(Math.cos(q)*r),Math.round(Math.sin(q)*r),r])
 }
 const gsize=Math.max(1,Math.round(diam/780))
 for(let y=0;y<H;y++)for(let x=0,k=y*W;x<W;x++,k++){
  const z=depth[k];if(z< -1e7)continue
  const code=norm[k], nx=(code&1023)-255,ny=(code>>10)-255
  const nz=Math.sqrt(Math.max(0,251*251-nx*nx-ny*ny))
  const xx=clamp(Math.round(255+nx*.975+44*(x-dx)/diam),0,511)
  const yy=clamp(Math.round(255+ny*.975-44*(y-dy)/diam),0,511)
  const ix=4*(yy*512+xx)
  let occ=0,glint=0
  if(!quick){
   for(let i=0;i<taps.length;i++){
    const tap=taps[(i+(k&7))&15],vx=tap[0],vy=tap[1]
    if(x+vx<0||x+vx>=W||y+vy<0||y+vy>=H)continue
    const dz=depth[k+vx+vy*W]-z
    if(Math.abs(dz)>diam*.23)continue
    const diffuse=(nx*vx-ny*vy+nz*dz)/(251*Math.sqrt(vx*vx+vy*vy+dz*dz+.01))
    if(diffuse>.06)occ+=(diffuse-.06)*Math.max(0,1-Math.abs(dz)/(diam*.23))
   }
   for(let i=0;i<4;i++){
    const offset=i===0?-gsize:i===1?gsize:i===2?-gsize*W:gsize*W
    const nb=norm[k+offset]
    if(nb===code||depth[k+offset]>z+gsize*1.8)continue
    const jump=Math.abs((nb&1023)-nx-255)+Math.abs((nb>>10)-ny-255)
    if(jump>43)glint=Math.max(glint,clamp((jump-43)/180,0,1)*(i%2===0?.37:.16))
   }
  }
  const grain=quick?0:((Math.imul(k^k>>>12,1597334677)>>>24)/255-.50)*6
  const m=mesh.unrolled?Math.max(.88,ambient[k]):ambient[k]*Math.max(.36,1-occ*.079)
  const add=glint*119*m+grain
  const j=k*4,idx=colorIndex[k]
  if(risk[k]&&mesh.p.filters?.[risk[k]]!==false){
   const col=colors[risk[k]]
   for(let q=0;q<3;q++)pixels[j+q]=parseInt(col.slice(q*2+1,q*2+3),16)*m
   pixels[j+3]=255;continue
  }
  if(orientation?.[k]){
   const rank=orientation[k]
   pixels[j]=(rank===1?52:248)*m;pixels[j+1]=(rank===1?214:rank===2?161:57)*m;pixels[j+2]=(rank===1?146:68)*m;pixels[j+3]=255;continue
  }
  if(idx===5){
   const tone=m*(.69+.38*ny/251-.18*nx/251+.27*nz/251)
   pixels[j]=skin[0]*tone+grain;pixels[j+1]=skin[1]*tone+grain;pixels[j+2]=skin[2]*tone+grain
   pixels[j+3]=255;continue
  }
  if(idx===6){
   pixels[j]=255*m;pixels[j+1]=98*m;pixels[j+2]=20*m;pixels[j+3]=255
   continue
  }
  if(idx>=7&&['mask','cut'].includes(mesh.p.layers[idx-7].use)&&((x+y)%Math.max(7,Math.round(diam/34)))<Math.max(2,diam/160)){
   pixels[j]=255;pixels[j+1]=230;pixels[j+2]=240;pixels[j+3]=255;continue
  }
  if(mesh.unrolled){
   const col=flatColors[idx]
   const light=.78+.22*nz/251
   for(let q=0;q<3;q++)pixels[j+q]=Math.min(255,col[q]*light+glint*65+grain)
   pixels[j+3]=255
   continue
  }
  const pal=palettes[idx]
  pixels[j]=pal[ix]*m+add
  pixels[j+1]=pal[ix+1]*m+add
  pixels[j+2]=pal[ix+2]*m+add
  pixels[j+3]=xray&&idx===0?72:255
 }
 if(ghost)for(let k=0;k<size;k++)if(ghostZ[k]>-1e9&&ghostZ[k]>=depth[k]){
  const j=k*4,col=renderColor(mesh.p,ghostRole[k]),alpha=pixels[j+3]?0.32:1
  for(let q=0;q<3;q++)pixels[j+q]=pixels[j+q]*(1-alpha)+parseInt(col.slice(1+2*q,3+2*q),16)*alpha
  pixels[j+3]=Math.max(92,pixels[j+3])
 }
 return pixels
}
export function paintModel(canvas,mesh,c,quick=false,wire=false,frac=.78){
 const view=frame(mesh,c,canvas.width,canvas.height,frac)
 const pixels=raster(mesh,view,mesh.p.color,quick,wire)
 canvas.getContext('2d').putImageData(new ImageData(pixels,canvas.width,canvas.height),0,0)
 return view
}
