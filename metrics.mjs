import {endpoint} from './stats-config.mjs'
// No persistent visitor ID. Only a local date and a day marker per browser.
export function counters(send,storage,day,source){
 let active=0,converted=false,finished=false
 const seen=new Set()
 const once=k=>{if(!seen.has(k)){seen.add(k);send(k)}}
 try{if(storage.getItem('rm.day')!==day){storage.setItem('rm.day',day);send('visitor')}}catch{}
 send('session');send('source.'+source)
 return {
  tick:delta=>{if(!finished)active+=delta},
  mode:m=>once('mode.'+m),
  exported:(fmt,type)=>{
   if(!converted){converted=true;send('conversion')}
   send('export.'+(fmt==='plates'?'3mf':fmt))
   once('creation.'+type)
  },
  finish:()=>{if(!finished){finished=true;send('duration.'+[10,30,120,300,900,Infinity].findIndex(n=>active<n))}}
 }
}
export function originGroup(ref){
 if(!ref)return 'direct'
 try{
  const host=new URL(ref).hostname
  for(const [name,domains] of Object.entries({youtube:['youtube.com','youtu.be'],printables:['printables.com'],makerworld:['makerworld.com'],thingiverse:['thingiverse.com'],cults:['cults3d.com'],social:['facebook.com','instagram.com','discord.com','reddit.com','t.co','tiktok.com','linkedin.com'],search:['bing.com','duckduckgo.com','google.com','google.fr']}))
   if(domains.some(d=>host===d||host.endsWith('.'+d)))return name
 }catch{}
 return 'other'
}
let stats
export const metrics={
 start(){
  if(!endpoint||window.raveSystemFont||location.protocol!=='https:'||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return
  const send=event=>fetch(endpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,body:event}).catch(()=>{})
  let last=performance.now(),input=last
  const tick=()=>{const now=performance.now();stats.tick(Math.max(0,Math.min(now,input+30000)-last)/1000);last=now}
  function begin(){
   const mode=document.querySelector('#express[aria-pressed=true],#expert[aria-pressed=true]')?.id||'studio'
   stats=counters(send,localStorage,new Date().toISOString().slice(0,10),originGroup(document.referrer))
   stats.mode(mode);last=input=performance.now()
  }
  begin()
  for(const name of ['express','studio','expert'])document.getElementById(name).addEventListener('click',()=>stats.mode(name))
  for(const ev of ['pointerdown','pointermove','keydown','wheel','scroll'])addEventListener(ev,()=>{
   if(!document.hidden){tick();if(last-input>1800000){stats.finish();begin()}input=last}
  },{passive:true})
  document.addEventListener('visibilitychange',()=>{if(document.hidden){tick();input=-Infinity}else{last=input=performance.now()}})
  addEventListener('pagehide',()=>{tick();stats.finish()})
  addEventListener('pageshow',e=>{if(e.persisted)begin()})
 },
 exported:(fmt,type)=>stats?.exported(fmt,type)
}
