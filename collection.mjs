import {normalizeLayers} from './layers.mjs'
import {normalize} from './geometry.mjs'

// Presets are regular editable documents, with no special-case export path.
export function collection(base){
 const model=(name,category,color,w,layers,opts={})=>normalize({...base,name,category,body:color,w,d:66,t:3.8,shape:6,edge:0,profile:'chamfer',alternate:0,...opts,layers:normalizeLayers(layers)})
 return [
  model('Basse','Multi','#262634',31,[
   {id:'word',name:'Lettrage',kind:'text',text:'RAVE',font:'bold',use:'piece',size:11.5,h:3.8,n:3,anchor:'through',color:'#ff5fa6'},
   {id:'signal',name:'Ondes',kind:'wave',parent:'word',disposition:'between',use:'piece',size:18,h:3.8,anchor:'through',color:'#82eadd'},
   {id:'line',name:'Tirets',kind:'block',use:'piece',n:24,ratio:.25,size:7.4,h:3.8,anchor:'through',color:'#e4e6f4',symmetry:'mirror',axial:11.4}
  ]),
  model('Sillage','Mono','#b6acdd',29,[
   {id:'vortex',name:'Spirales',kind:'spiral',size:22,n:9,h:1.55,bevel:.65,slope:'convex',use:'join'}
  ]),
  model('Totem','Kit','#282734',26,[
   {id:'plug',name:'Cabochons',kind:'hex',size:17,n:9,use:'part',seat:1.6,h:1.2,play:.18,eject:true,bore:2.4,front:'curved',bevel:1,slope:'double',color:'#fe64a1'}
  ]),
  model('Turbine','Multi','#282739',32,[
   {id:'fan',name:'Turbines',kind:'rotor',size:25,n:8,use:'piece',h:1.4,bevel:.65,color:'#66e4ce'},
   {id:'core',name:'Noyaux',kind:'disk',parent:'fan',disposition:'on',size:5.6,h:.95,bevel:.5,use:'piece',slope:'convex',color:'#eadeff'}
  ]),
  model('Diesel','Mono','#c0c6d6',30,[
   {id:'gear',name:'Rouages',kind:'gear',size:23,n:9,h:1.6,bevel:.48,slope:'double',use:'join'},
   {id:'bolt',name:'Vis hexagonales',kind:'hex',parent:'gear',disposition:'on',size:11,h:1.1,bevel:.85,use:'join'},
   {id:'centre',name:'Empreintes',kind:'hex',parent:'bolt',disposition:'on',size:6.5,h:1.45,use:'cut',anchor:'surface'}
  ]),
  model('Alias','Kit','#323144',24,[
   {id:'type',name:'Lettres',kind:'text',text:'BASS',font:'bold',size:14,n:2,use:'part',seat:1.55,tracking:1.4,front:'curved',h:.45,play:.16,bevel:.24,color:'#c4afff'},
   {id:'separator',name:'Séparateurs',parent:'type',kind:'diamond',disposition:'between',use:'part',front:'curved',size:13,ratio:1.2,h:1.3,seat:1.45,play:.16,color:'#f976a6'}
  ]),
  model('Dahlia','Mono','#e384ae',25,[
   {id:'flower',name:'Rosaces',kind:'bloom',size:21,n:14,use:'join',h:1.3,bevel:.55},
   {id:'disc',name:'Cœurs',kind:'disk',parent:'flower',disposition:'on',size:9,h:1.1,use:'join',bevel:.8,slope:'convex'}
  ],{d:144,t:4.5,type:'collier',open:102}),
  model('Tunnel','Mono','#91d6cc',29,[
   {id:'windows',name:'Fenêtres',kind:'diamond',size:14,ratio:1.35,n:12,anchor:'through',use:'cut'}
  ]),
  model('Collage','Kit','#333441',24,[
   {id:'snap',name:'Inserts collés',kind:'hex',size:16,n:9,use:'part',seat:3,play:.2,eject:true,bore:2.5,h:1,bevel:.3,front:'curved',color:'#f9a45f',fix:'glue'}
  ],{t:4.5}),
  model('Ondes Macro','Mono','#232836',31,[
   {id:'waves',name:'Ondes mères',kind:'wave',size:16,n:5,use:'piece',h:.28,bevel:.28,color:'#ff5fa6'},
   {id:'drops',name:'Gouttes macro',kind:'disk',parent:'waves',disposition:'on',use:'piece',size:4.2,h:.9,bevel:1.5,phase:-16.5,axial:-8,macroOn:true,macroSteps:4,macroDistance:7,macroSize:.4,macroRelief:.15,macroRotation:14,macroAxial:5.5,macroWave:1.2,macroWaveLength:4,macroIrregularity:28,macroSeed:7,color:'#82eadd'}
  ]),
  model('Macro Ailes','Multi','#2a293a',30,[
   {id:'wings',name:'Ailes mères',kind:'diamond',size:14,n:6,use:'piece',h:1.35,bevel:1.8,color:'#c4afff'},
   {id:'scales',name:'Écailles macro',kind:'hex',parent:'wings',disposition:'on',use:'piece',size:5.2,h:.8,bevel:1.65,phase:-13.5,axial:-6,macroOn:true,macroSteps:4,macroDistance:5.8,macroSize:-.2,macroRelief:.18,macroRotation:-12,macroAxial:5.6,waveTarget:"size",macroWave:.5,macroWaveLength:3,macroIrregularity:40,macroSeed:19,color:'#f976a6'}
  ],{w:29})
 ]
}
