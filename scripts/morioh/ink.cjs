// Vector-only sink for the cel rigs. Transforms and clips remain editable groups.
const fs = require('node:fs'), path = require('node:path')
const fmt=n=>+(+n).toFixed(3)
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')
class Ink {
 constructor(id) {
  this.id=id; this.def=[];this.buf=[];this.index=0;this.stack=[]
  this.state={ fillStyle:'#000',strokeStyle:'#000',lineWidth:1,group:0,dash:[],font:'20px serif',textAlign:'center',lineJoin:'round',lineCap:'round' }
  for (let k in this.state)Object.defineProperty(this,k,{get:()=>this.state[k],set:v=>{this.state[k]=v}})
 }
 put(s){this.buf.push(s)}
 tag(a){this.put('<g '+a+'>');this.group++}
 save(){this.stack.push({...this.state});this.group=0}
 restore(){this.put('</g>'.repeat(this.group));this.state=this.stack.pop()}
 translate(x,y){if(x||y)this.tag('transform="translate('+fmt(x)+' '+fmt(y)+')"')}
 scale(x,y){if(x!=1||y!=1)this.tag('transform="scale('+fmt(x)+' '+fmt(y)+')"')}
 rotate(x){if(x)this.tag('transform="rotate('+fmt(x*180/Math.PI)+')"')}
 uid(){return this.id+'_'+(++this.index)}
 gradient(tag,attrs){
  let id=this.uid(),stops=[]
  this.def.push(()=>'<'+tag+' id="'+id+'" gradientUnits="userSpaceOnUse" '+attrs+'>'+stops.join('')+'</'+tag+'>')
  return {addColorStop:(u,f)=>stops.push('<stop offset="'+fmt(u)+'" stop-color="'+f+'"/>'),toString:()=>'url(#'+id+')'}
 }
 createLinearGradient(...a){return this.gradient('linearGradient',['x1','y1','x2','y2'].map((n,i)=>n+'="'+fmt(a[i])+'"').join(' '))}
 createRadialGradient(...a){return this.gradient('radialGradient',['fx','fy','fr','cx','cy','r'].map((n,i)=>n+'="'+fmt(a[i])+'"').join(' '))}
 beginPath(){this.d=''}
 moveTo(x,y){this.d+='M'+fmt(x)+' '+fmt(y)}
 lineTo(x,y){this.d+='L'+fmt(x)+' '+fmt(y)}
 ellipse(x,y,a,b,r){
  let u=fmt(a*Math.cos(r)),v=fmt(a*Math.sin(r)),arc='A'+[a,b,180*r/Math.PI].map(fmt).join(' ')+' 0 1 '
  this.d+='M'+fmt(x+u)+' '+fmt(y+v)+arc+fmt(x-u)+' '+fmt(y-v)+arc+fmt(x+u)+' '+fmt(y+v)+'Z'
 }
 setLineDash(d){this.dash=d}
 get outline(){return 'fill="none" stroke="'+this.strokeStyle+'" stroke-width="'+fmt(this.lineWidth)+'" stroke-linejoin="'+this.lineJoin+'" stroke-linecap="'+this.lineCap+'"'+(this.dash.length?' stroke-dasharray="'+this.dash.join(' ')+'"':'')}
 get paint(){return 'fill="'+this.fillStyle+'"'}
 shape(p,a){if(!p && !this.d)return;this.put('<path d="'+(p?.d||this.d).replace(/-?\d+\.\d{4,}(?:e[-+]\d+)?/gi,fmt)+'" '+a+'/>')}
 fill(p){this.shape(p,this.paint)}
 stroke(p){this.shape(p,this.outline)}
 clip(p){let id=this.uid(),d=p?.d||this.d;this.def.push(()=>'<clipPath id="'+id+'"><path d="'+d+'"/></clipPath>');this.tag('clip-path="url(#'+id+')"')}
 box(x,y,w,h,a){this.put('<rect x="'+fmt(x)+'" y="'+fmt(y)+'" width="'+fmt(w)+'" height="'+fmt(h)+'" '+a+'/>')}
 fillRect(...a){this.box(...a,this.paint)}
 strokeRect(...a){this.box(...a,this.outline)}
 label(text,x,y,a){this.put('<text x="'+x+'" y="'+y+'" text-anchor="middle" dominant-baseline="central" style="font:'+esc(this.font)+'" '+a+'>'+esc(text)+'</text>')}
 fillText(t,x,y){this.label(t,x,y,this.paint)}
 strokeText(t,x,y){this.label(t,x,y,this.outline)}
 export(){
  if(this.stack.length)throw Error('unbalanced group: '+this.id)
  let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 720" stroke-linejoin="round" stroke-linecap="round">\n<defs>'+this.def.map(f=>f()).join('\n')+'</defs>\n'+this.buf.join('\n')+'</svg>\n'
  if(/NaN|undefined/.test(svg))throw Error('invalid data '+this.id)
  fs.writeFileSync(path.resolve(__dirname,'../../src/assets/svg/',this.id+'.svg'),svg)
 }
}
global.window=global
global.Path2D=class {constructor(d){this.d=d||""} ellipse(...v){Ink.prototype.ellipse.call(this,...v)}}
module.exports=Ink
