export const colors=['','#ffd352','#ff8c35','#ff485d']
export function rank(text){
 if(/insuffisant|trop fin|fond fin|impossible|invalide|collision|traversée|îlot|hors du support|fraisage|perce la paroi/i.test(text))return 3
 return /superpos|dépass|pont|filament|stringing|sans appui|proche|logement|instable/i.test(text)?2:1
}
// Regroupement des faces voisines pour mesurer la portée projetée.
const cache=new WeakMap()
export function grades(m){
 const limit=-Math.cos(m.p.angle*Math.PI/180)-1e-5
 const old=cache.get(m)
 if(old?.limit===limit)return old
 const zones=[],ids=new Uint32Array(m.faces.length),levels=new Uint8Array(m.faces.length),nodes=new Map(),parts=[],counts=[0,0,0,0]
 function root(g){while(g.parent){if(g.parent.parent)g.parent=g.parent.parent;g=g.parent}return g}
 for(let i=0;i<m.faces.length;i++){
  const r=m.roles[i]
  if(r===5||r===6||r>=7&&['mask','cut'].includes(m.p.layers[r-7]?.use)||m.separateRoles?.includes(r)||m.normals[i][2]>=limit)continue
  const f=m.faces[i]
  if(!f.some(j=>m.verts[j][2]>.02))continue
  let g={i,area:0,steep:0,edge:new Map()}
  for(const j of f){
   if(nodes.has(j)){
    const a=root(nodes.get(j))
    if(a!==g){g.parent=a;g=a}
   }
   nodes.set(j,g)
  }
  parts.push([i,g])
 }
 for(const [i,t] of parts){
  const g=root(t),[a,b,c]=m.faces[i].map(j=>m.verts[j])
  g.area+=Math.abs((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))/2
  for(const [u,v] of [[0,1],[1,2],[2,0]]){
   const f=m.faces[i],k=Math.min(f[u],f[v])*m.verts.length+Math.max(f[u],f[v])
   if(!g.edge.delete(k)){
    const A=m.verts[f[u]],B=m.verts[f[v]]
    g.edge.set(k,Math.hypot(A[0]-B[0],A[1]-B[1]))
   }
  }
  g.steep=Math.max(g.steep,-m.normals[i][2])
 }
 for(const [i,t] of parts){
  const g=root(t)
  if(!g.id){
   let boundary=0
   for(const length of g.edge.values())boundary+=length
   const span=2*g.area/Math.max(.01,boundary)
   const k=span>=9&&g.steep>.96?3:span>=2.5&&g.steep>.86?2:1
   counts[k]++;g.id=zones.length+1;g.k=k
   zones.push({id:g.id,k,span,area:g.area,role:m.roles[i]})
  }
  levels[i]=g.k;ids[i]=g.id
 }
 const value={levels,counts,limit,ids,zones:zones.sort((a,b)=>b.k-a.k||b.area-a.area)};cache.set(m,value);return value
}
