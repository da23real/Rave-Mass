// Progressive sliders: precise near zero, coarser on long courses.
// Numeric entry keeps millimetre precision through normalize/normalizeLayers.
export const NONLINEAR_LAYER=new Set(['h','bevel','bevelBottom','start','distance','radial','axial','size','seat','tracking','sepGap','macroDistance','macroSpread','macroSize','macroRelief','macroAxial','macroWave','macroWaveLength'])
export const NONLINEAR_BASE=new Set(['h','edge','g'])
const BREAKS=[1,3,10,20,30], STEPS=[.01,.05,.1,.25,.5], TAIL=.5
export function progressiveStep(value,fallback=.01){
 const a=Math.abs(Number(value)||0)
 if(a<1)return Math.min(fallback||.01,.01)
 if(a<3)return .05
 if(a<10)return .1
 if(a<20)return .25
 return .5
}
export function snapProgressive(value,fallback=.01){
 const v=Number(value)||0,step=progressiveStep(v,fallback)
 return +(Math.round(v/step)*step).toFixed(3)
}
function ticksOf(value){
 const v=Number(value)||0,sign=v<0?-1:1,a=Math.abs(v)
 let ticks=0,prev=0
 for(let i=0;i<BREAKS.length;i++){
  const step=STEPS[i],cap=BREAKS[i]
  if(a<=cap)return sign*(ticks+(a-prev)/step)
  ticks+=(cap-prev)/step;prev=cap
 }
 return sign*(ticks+(a-prev)/TAIL)
}
function valueOfTicks(ticks){
 const sign=ticks<0?-1:1,a=Math.abs(ticks)
 let used=0,prev=0
 for(let i=0;i<BREAKS.length;i++){
  const step=STEPS[i],cap=BREAKS[i],span=(cap-prev)/step
  if(a<=used+span)return sign*(prev+(a-used)*step)
  used+=span;prev=cap
 }
 return sign*(prev+(a-used)*TAIL)
}
export function valueToTravel(value,min,max,key=''){
 const lo=Number(min)||0,hi=Number(max)||0
 if(hi===lo)return 0
 if(key==='h'&&lo>=0&&hi>3){
  const v=Math.max(lo,Math.min(hi,Number(value)||lo))
  return v<=3?.5*(v-lo)/(3-lo||1):.5+.5*(v-3)/(hi-3||1)
 }
 const t0=ticksOf(lo),t1=ticksOf(hi)
 return Math.max(0,Math.min(1,(ticksOf(value)-t0)/((t1-t0)||1)))
}
export function travelToValue(travel,min,max,key=''){
 const lo=Number(min)||0,hi=Number(max)||0
 const t=Math.max(0,Math.min(1,Number(travel)||0))
 if(hi===lo)return lo
 if(key==='h'&&lo>=0&&hi>3)return t<=.5?lo+(3-lo)*(t/.5):3+(hi-3)*((t-.5)/.5)
 const t0=ticksOf(lo),t1=ticksOf(hi)
 return valueOfTicks(t0+(t1-t0)*t)
}
