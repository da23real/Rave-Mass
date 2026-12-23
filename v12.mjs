// Rave Mass V8.12 — types de corps, reliefs extérieurs et profil intérieur.
// Les valeurs restent séparées de la forme du motif pour être persistées et
// réutilisées par l'aperçu, la fabrication et l'interface.
export const BODY_TYPES=Object.freeze({
 solid:'Plein',
 contour:'Contour',
 texture:'Texture ajourée',
 bubble:'Bulle'
})
export const TEXTURE_PATTERNS=Object.freeze({
 honeycomb:'Nid d’abeille',
 straight:'Grille droite',
 diagonal:'Diagonale',
 triangle:'Triangles',
 slots:'Fentes',
 organic:'Organique'
})
export const EXTERIOR_RELIEFS=Object.freeze({
 none:'Aucun',
 facets:'Facettes',
 peaks:'Pointes',
 waves:'Ondulations',
 grooves:'Stries',
 irregular:'Irrégulier',
 diamond:'Diamant'
})
export const INNER_PROFILES=Object.freeze({
 round:'Arrondi',
 ogive:'Ogive',
 trapezoid:'Trapèze',
 custom:'Personnalisé'
})
export const V12_DEFAULTS=Object.freeze({
 bodyType:'solid',
 contourWidth:1.5,
 texturePattern:'honeycomb',
 textureDensity:50,
 textureThickness:1.2,
 textureOrientation:0,
 bubbleThickness:1.2,
 bubbleHeight:2,
 bubbleWidth:1.5,

 exteriorRelief:'none',
 exteriorReliefHeight:1.2,
 exteriorReliefScale:8,
 exteriorReliefSeed:7,
 innerProfile:'ogive',

 innerProfileData:'0,0;0.4,0.7;1,1'
})
export const V12_RANGES=Object.freeze({
 contourWidth:[.01,100000,.01],
 textureDensity:[5,100,1],
 textureThickness:[.4,6,.1],
 textureOrientation:[-180,180,1],
 bubbleThickness:[.4,10,.1],
 bubbleHeight:[1,80,.1],
 bubbleWidth:[.4,85,.1],

 exteriorReliefHeight:[.1,10,.1],
 exteriorReliefScale:[1,50,.1],
 exteriorReliefSeed:[1,9999,1],

})
export const DEFAULT_INNER_PROFILE='0,0;0.4,0.7;1,1'
const frac=x=>x-Math.floor(x)
function hash2(x,y,seed){
 const n=Math.sin(x*127.1+y*311.7+seed*74.7)*43758.5453123
 return n-Math.floor(n)
}
// Profil intérieur normalisé : x = position dans la largeur, y = enfoncement.
export function parseInnerProfile(data){
 if(Array.isArray(data)){
  const pts=data.map(p=>Array.isArray(p)?p.slice(0,2):null).filter(p=>p&&p.every(Number.isFinite))
   .map(([x,y])=>[Math.max(0,Math.min(1,x)),Math.max(0,Math.min(1,y))])
  if(pts.length>=2){pts.sort((a,b)=>a[0]-b[0]);return pts}
 }
 if(typeof data==='string'){
  const pts=[]
  for(const chunk of data.replace(/\r?\n/g,';').split(/[;\s]+/).filter(Boolean)){
   const values=chunk.split(/[,:]/).map(Number)
   if(values.length===2&&values.every(Number.isFinite))pts.push([Math.max(0,Math.min(1,values[0])),Math.max(0,Math.min(1,values[1]))])
  }
  if(pts.length>=2){pts.sort((a,b)=>a[0]-b[0]);return pts}
 }
 return DEFAULT_INNER_PROFILE.split(';').map(s=>s.split(',').map(Number))
}
// Relief extérieur indépendant, exprimé en hauteur réelle (mm).
export function exteriorReliefValue(p,u,v){
 const type=p.exteriorRelief
 if(!type||type==='none')return 0
 const height=Math.max(0,Number(p.exteriorReliefHeight)||0)
 if(!height)return 0
 const scale=Math.max(.2,Number(p.exteriorReliefScale)||8)
 const U=u/scale,V=v/scale,seed=Number(p.exteriorReliefSeed)||1
 let value=0
 if(type==='facets'){
  const a=frac(U),b=frac(V)
  value=Math.max(0,1-Math.abs(a-.5)*2)*Math.max(0,1-Math.abs(b-.5)*2)
  value=Math.max(value,.58*(1-Math.abs(a+b-1)))
 }else if(type==='peaks'){
  const a=1-Math.abs(frac(U)-.5)*2,b=1-Math.abs(frac(V)-.5)*2
  value=Math.pow(Math.max(0,a*b),.55)
 }else if(type==='waves'){
  value=.5+.5*Math.sin(U*Math.PI*2+Math.sin(V*Math.PI)*.8)
 }else if(type==='grooves'){
  value=Math.pow(Math.abs(Math.sin(V*Math.PI*2)),.35)
 }else if(type==='irregular'){
  const a=.5+.5*Math.sin(U*1.9+seed*.7)
  const b=.5+.5*Math.sin(V*2.3+seed*.31)
  const c=hash2(Math.floor(U*1.7)+seed,Math.floor(V*1.7)+seed*.5,seed)
  value=a*.44+b*.28+c*.28
 }else if(type==='diamond'){
  const a=Math.abs(frac(U)-.5),b=Math.abs(frac(V+.5)-.5)
  value=Math.max(0,1-(a+b)*2)
 }
 return height*Math.max(0,Math.min(1,value))
}
