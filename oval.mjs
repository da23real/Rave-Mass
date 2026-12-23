// Inverse arc length table. The circular reference remains the measurement space.
const cache=new WeakMap(),tau=2*Math.PI,N=1024
export function axes(p){
 const r=p.d/2,e=(p.ellipse||0)*.004
 if(!e)return {x:r,y:r}
 if(cache.has(p))return cache.get(p)
 let x=r*(1-e),y=r*(1+e),s=[0]
 for(let i=1;i<=N;i++){
  const t=(i-.5)*tau/N
  s.push(s[i-1]+Math.hypot(x*Math.sin(t),y*Math.cos(t))*tau/N)
 }
 const k=tau*r/s[N],a={x:x*k,y:y*k,s}
 cache.set(p,a);return a
}
export function ovalPoint(p,x,y){
 if(!p.ellipse)return [x,y]
 const a=axes(p),rho=Math.hypot(x,y),dr=rho-p.d/2
 const q=(Math.atan2(y,x)+tau)%tau/tau*a.s[N]
 let l=0,h=N
 while(h-l>1){let i=(l+h)>>1;if(a.s[i]<=q)l=i;else h=i}
 const u=tau*(l+(q-a.s[l])/(a.s[h]-a.s[l]))/N
 const c=Math.cos(u),v=Math.sin(u),len=Math.hypot(c/a.x,v/a.y)
 return [a.x*c+dr*c/a.x/len,a.y*v+dr*v/a.y/len]
}
export function endpoint(p){
 const r=p.d/2,t=Math.asin(p.open/p.d)
 return ovalPoint(p,(r+p.t/2)*Math.sin(t),(r+p.t/2)*Math.cos(t))
}
