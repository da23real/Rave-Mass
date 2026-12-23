// Sample the real solid at adjacent print heights near each pocket ceiling.
// A bridge needs two anchors on the preceding layer, on the same scan line.
const len=v=>Math.hypot(...v)
const diff=(a,b)=>a.map((x,i)=>x-b[i])
export function sliceCheck(body,zones,p){
 const h=p.layerHeight,w=Math.max(.05,Math.min(p.lineWidth,p.nozzle*1.6))
 const allowance=w*(1-p.overlapPct/100)
 const rows=new Map(),risk=new Set(),faces=new Set(),counts=new Map()
 let unsupported=0,bridges=0,total=0
 for(const zone of zones){
  const [a,b,c]=zone.pts,z=zone.pts.map(pt=>pt[2]),low=Math.min(...z),high=Math.max(...z)
  if(high<h*.5)continue
  const n=Math.max(1,Math.ceil((high-low)/h))
  if(n>2000||total>70000)return {limited:true,risk:new Set(zones.map(t=>t.src)),layers:rows.size,unsupported,bridges}
  for(let i=0;i<n;i++){
   const height=low+(i+.5)*(high-low)/n
   const slice=Math.max(1,Math.ceil(height/h-1e-6))
   const hits=[]
   for(const [u,v] of [[a,b],[b,c],[c,a]]){
    const t=(height-u[2])/(v[2]-u[2])
    if(t>=0&&t<=1)hits.push([u[0]+t*(v[0]-u[0]),u[1]+t*(v[1]-u[1])])
   }
   if(hits.length<2)hits.push([0,1].map(k=>(a[k]+b[k]+c[k])/3))
   const start=hits[0],end=hits[1]||start
   const samples=Math.min(32,Math.max(1,Math.ceil(len(diff(start,end))/w)))
   if(!rows.has(slice))rows.set(slice,[])
   const row=rows.get(slice)
   for(let j=0;j<samples;j++){
    const xy=start.map((x,k)=>x+(end[k]-x)*(j+.5)/samples)
    row.push({xy,src:zone.src,zone,area:zone.area/n/samples})
    total++
   }
  }
 }
 for(const [k,row] of rows){
  const z=(k-1)*h-.0001
  if(z<=0)continue
  const prev=body.slice(z),supported=prev.offset(allowance,'Round',2,10)
  try{
   const on=supported.windingNumber(row.map(q=>q.xy))
   const tests=[],anchors=[]
   for(let i=0;i<row.length;i++){
    if(on[i])continue
    const {xy,src}=row[i],N=src.t.o.normal,L=Math.hypot(N[0],N[1])||1
    const dirs=[[N[0]/L,N[1]/L],[-N[1]/L,N[0]/L]]
    const step=Math.max(w*.65,p.bridgeSpan/32)
    const m=Math.floor(p.bridgeSpan/step)
    if(tests.length>100000)return {limited:true,risk,faces,layers:rows.size,unsupported,bridges}
    const at=tests.length
    for(const dir of dirs)for(const sign of [-1,1])for(let j=1;j<=m;j++)
     tests.push(xy.map((x,d)=>x+dir[d]*step*j*sign))
    anchors.push({i,m,at})
   }
   const inside=tests.length?prev.windingNumber(tests):[]
   for(const {i,m,at} of anchors){
    const {src,area}=row[i]
    const first=start=>{for(let j=0;j<m;j++)if(inside[start+j])return j+1;return Infinity}
    if(first(at)+first(at+m)<=m||first(at+2*m)+first(at+3*m)<=m){bridges++;continue}
    faces.add(row[i].zone)
    counts.set(src,(counts.get(src)||0)+area)
    unsupported+=area
   }
  }finally{supported.delete();prev.delete()}
 }
 for(const [src,area]of counts)if(area>w*h*.1)risk.add(src)
 return {risk,faces,layers:rows.size,unsupported,bridges}
}

// Compare the horizontal sections of the two solids at every affected layer.
// Opening by half a bead exposes narrow slivers, including new detached tips.
export function compareWalls(before,after,added,p){
 const h=p.layerHeight,r=Math.min(p.lineWidth,p.nozzle)/2
 const indices=new Set()
 for(const {bounds:b} of added){
  for(let i=Math.max(1,Math.floor(b.min[2]/h));i<=Math.ceil(b.max[2]/h)+1;i++){
   indices.add(i)
   if(indices.size>1200)return 'trop de couches à contrôler'
  }
 }
 const fragments=s=>{
  const parts=s.decompose()
  try{return parts.filter(x=>x.volume()>1e-5).length}finally{parts.forEach(x=>x.delete())}
 }
 if(after.status()!=='NoError'||after.isEmpty()||fragments(after)>fragments(before))return 'fragment détaché'
 function sample(s,z){
  const pool=[],keep=x=>{pool.push(x);return x}
  try{
   const section=keep(s.slice(z)),prev=keep(s.slice(z-h))
   const pieces=section.decompose();pool.push(...pieces)
   let tips=0
   for(const part of pieces)if(part.area()>.0001&&keep(part.intersect(prev)).isEmpty())tips++
   const core=keep(section.offset(-r,'Round',2,10))
   const thin=keep(section.subtract(keep(core.offset(r,'Round',2,10)))).area()
   const islands=core.decompose();pool.push(...islands)
   return {tips,thin,split:islands.length-pieces.length}
  }finally{pool.reverse().forEach(x=>x.delete())}
 }
 for(const i of indices){
  const z=(i+.5)*h,a=sample(before,z),b=sample(after,z)
  if(b.tips>a.tips)return 'nouveau départ sans appui'
  if(b.split>a.split&&b.thin>a.thin+r*r||b.thin>a.thin+8*r*r)return 'paroi trop fine'
 }
 return ''
}
