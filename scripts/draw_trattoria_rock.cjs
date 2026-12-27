// Rebuild the two portraits, their Stands and the interactive dish with Node.js.
// Geometry lives in morioh. The shared Ink backend converts strokes, gradients and
// clips to SVG nodes. All gradient IDs inherit the asset name.
'use strict'
const fs=require('node:fs'),path=require('node:path')
const Ink=require('./morioh/ink.cjs')
const {TableInk,Tonio,TonioDishes}=require('./morioh/trattoria.cjs')
const rock=require('./morioh/electric-duo.cjs')

class ArchiveInk extends Ink {
 constructor(id){
  super(id)
  this.state.opacity=1
 }
 get globalAlpha(){return this.state.opacity}
 set globalAlpha(v){this.state.opacity=v}
 shape(p,a){
  if(this.globalAlpha<=0)return
  super.shape(p,this.globalAlpha<1?a+' opacity="'+this.globalAlpha.toFixed(3)+'"':a)
 }
 export(h=720){
  if(this.stack.length||this.group)throw Error('Unbalanced drawing groups: '+this.id)
  const svg=[
   '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 '+h+'" stroke-linejoin="round" stroke-linecap="round">',
   '<defs>',...this.def.map(f=>f()),'</defs>',...this.buf,'</svg>',''
  ].join('\n')
  if(/NaN|undefined|Infinity|<image/.test(svg)) throw Error('Invalid vector geometry: '+this.id)
  fs.writeFileSync(path.join(__dirname,'../src/assets/svg',this.id+'.svg'),svg)
 }
}
function draw(id,fn,height){
 const c=new ArchiveInk(id)
 fn(c,TableInk(c))
 c.export(height)
}
draw('tonio',(c,{at,spark})=>{
 const {spaghetti,steam}=TonioDishes(c,3.68)
 at(339,308,.997,()=>Tonio(c,1.27,{mood:'joy',aim:-.43,tilt:-.044,speech:.11}),.05)
 // The chef supports the near edge with his palm.
 at(136,661,.93,()=>{
  const {P,G,L}=TableInk(c)
  P('M-97 84L-82 8Q-71 -43 -35 -64L133 -17L152 -37Q173 -55 182 -29Q183 -10 135 17L57 35L-16 104Z',G(-37,21,87,-12,'#9f5143','#ec9664','#ffc294','#e69369'),3)
  L('M-42 54L-25 29M-21 58L-8 30M93 19L89 5','#90463d',2)
 })
 at(224,591,.56,()=>{spaghetti();steam(42,-84,.72)},-.077)
 spark(115,504,.46)
})
draw('pearl_jam',(c,{at,spark})=>{
 const {pearl}=TonioDishes(c,1.41)
 at(301,376,1.42,()=>pearl(0),.1)
 at(141,621,.58,()=>pearl(2),-.51)
 at(451,613,.65,()=>pearl(1),.35)
 spark(110,225,.67)
 spark(433,518,.3)
})
draw('akira',(c,{at})=>at(245,197,.841,()=>rock(c,9,4.37,{pose:'solo',mood:'smug',aim:-.27,tilt:-.12,action:.85}),-.018))
draw('red_hot_chili_pepper',(c,{at})=>at(289,252,1.024,()=>rock(c,10,2.67,{mood:'angry',aim:.68,charge:.93,tilt:-.04,pose:'guard'}),-.065))
draw('tonio_pasta',(c,{at,spark})=>{
 const {spaghetti,steam}=TonioDishes(c,3.43)
 at(300,388,.776,()=>{spaghetti();steam(21,-64,1)})
 spark(82,294,.49);spark(475,217,.61)
},580)
