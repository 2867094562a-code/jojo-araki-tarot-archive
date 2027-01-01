import type { Frame } from './frame'
import type { CharacterEntry } from '../../data/characters'
import { ambush } from './ratt'
import { supper, blackout } from './trattoria-port'
import { postcard } from './postcard'
import { tendency } from './tendency'
import { phantom } from './phantom'
import { stardust } from './stardust'
import { arsenal } from './arsenal'
import { chrono } from './chrono'
import { resonance } from './resonance'
import { repair, erase } from './fracture'

const colors: Record<string, [string,string,string]> = {
  jonathan:['#240d23','#bc1d34','#ffdf66'],zeppeli:['#0b2136','#285370','#97fff4'],
  tonpetty:['#170b37','#743869','#ffeba5'], erina:['#0b1935','#11749d','#ffd1e2'],
  bruford:['#120a21','#502e84','#d2fff9'],tarkus:['#280d21','#942d21','#ffc453'],
  joseph_p2:['#12113b','#593886','#ffd963'], lisalisa:['#130f38','#262879','#94f9fa'],
  santana:['#251025','#a33d2b','#ffbc5c'], suzi_q:['#261239','#c33666','#ffdc92'],
  holly:['#101a29','#17574d','#ffcdcd'], empress:['#15091d','#771344','#ffa2c2'],
  josuke_p4:['#1d0b37','#b7147d','#64fff7'], okuyasu:['#080d2c','#183fb4','#8cfbff'],
  keicho:['#141225','#75372b','#ffc254'], koichi:['#041d26','#007454','#b3ff3f'],
  bug_eaten:['#071923','#214738','#cbff63'],
  tonio:['#2b0f1d','#bc4725','#ffdf86'], akira:['#090d25','#561790','#ffe439'],
  tamami:['#210d27','#931633','#ffc853'], rohan:['#101334','#107361','#e9ff7f'],
  shigechi:['#28143a','#ac481b','#ffe454'], yukako:['#100e2f','#60176f','#ff7dc7'],
  jotaro_p4:['#090d2e','#143f8a','#72eeff'], kira_p4:['#200d24','#981454','#ffa452'],
}

const tau=Math.PI*2
const unit=(v:number)=>Math.min(1,Math.max(0,v))
const seed=(i:number)=>Math.sin(i*883.6347)*.5+.5
export const palette=(id:string)=>colors[id]

function buffer(w:number,h:number) {
  const layer=document.createElement('canvas')
  layer.width=w;layer.height=h
  return layer.getContext('2d')!
}

// Rasterize each provided SVG once per activation, including its ink contour.
export function plate(id:string,hero:HTMLImageElement,stand?:HTMLImageElement){
  const c=buffer(1280,1280)
  c.scale(1.28,1.28)
  const sticker=(source:HTMLImageElement,x:number,y:number,w:number,reverse=false)=>{
    const h=w*1.2
    const l=buffer(970,1164)
    l.drawImage(source,0,0,970,1164)
    l.globalCompositeOperation='source-in';l.fillStyle='#fff9db'
    l.fillRect(0,0,970,1164)
    c.save();c.translate(x+(reverse?w:0),y);c.scale(reverse?-1:1,1)
    for(let k=0;k<8;k++)c.drawImage(l.canvas,Math.sin(k*tau/8)*6,Math.cos(k*tau/8)*6,w,h)
    c.drawImage(source,0,0,w,h)
    c.restore()
  }
  const solo= !stand || id==='tamami' || id==='bug_eaten'
  if (stand && !solo) {
    if (id==='koichi')sticker(stand,404,111,530)
    else if (id==='shigechi')sticker(stand,434,119,502)
    else sticker(stand,337,85,642)
  }
  const mirror = id==='okuyasu'||id==='keicho'||id==='kira_p4'
  if(id==='bug_eaten') sticker(hero,126,-87,790)
  else if(solo) sticker(hero,143,102,712)
  else sticker(hero,5,id==='koichi'?123:160,id==='koichi'?625:607,mirror)
  // The cross-hatched foot of the print dissolves into the speed lines.
  const mask=c.createLinearGradient(0,580,0,solo?886:855)
  mask.addColorStop(0,'#000');mask.addColorStop(.49,'#000e');mask.addColorStop(1,'#0000')
  c.globalCompositeOperation='destination-in';c.fillStyle=mask;c.fillRect(0,0,1000,1000)
  return c.canvas
}

export function background(f:Frame, name:string){
  const {id,left,right,top,bottom,ctx}=f
  const c=buffer(ctx.canvas.width,ctx.canvas.height)
  c.setTransform(ctx.getTransform())
  const [dark,middle,accent]=palette(id)
  const g=c.createRadialGradient(455,470,90,455,470,865)
  g.addColorStop(0,accent);g.addColorStop(.47,middle);g.addColorStop(1,dark)
  c.fillStyle=g;c.fillRect(left-1,top-1,right-left+2,bottom-top+2)
  const dots=buffer(20,20)
  dots.fillStyle='#07072177'
  for(const k of [5,15]){dots.beginPath();dots.arc(k,k,3.6,0,tau);dots.fill()}
  c.fillStyle=c.createPattern(dots.canvas,'repeat')!
  c.fillRect(left-1,top-1,right-left+2,bottom-top+2)
  c.save();c.translate(500,480)
  for(let i=0;i<112;i++){
    c.rotate(tau/112)
    c.globalAlpha=.12+.15*seed(i)
    c.fillStyle=i%4===0?accent:dark
    c.beginPath();c.moveTo(0,145+seed(43*i)*265)
    c.lineTo(-28,1820);c.lineTo(20+seed(i*5)*45,1820);c.fill()
  }
  c.restore()
  c.save();c.translate(500,475);c.transform(1,-.14,-.15,1,0,0)
  c.font='1000 234px Arial Black,Arial,sans-serif';c.textAlign='center'
  c.strokeStyle=accent;c.lineWidth=3;c.globalAlpha=.28
  for(let k=-3;k<4;k++)c.strokeText(name,0,k*220+62,Math.max(right-left+150,1350))
  c.restore()
  return c.canvas
}
function actionLines(f:Frame,age:number,charge:number){
  const {ctx:c,id}=f
  const accent=palette(id)[2]
  c.save();c.translate(500,464)
  for(let k=0;k<134;k++){
    const a=tau*seed(k*32)
    const d=(age*(.6+seed(k))+.88*seed(k*45))%1
    const length=80+seed(k*37)*376
    const radius=292+d*d*855
    const x=Math.cos(a),y=Math.sin(a)
    c.fillStyle=k%4?'#fff':accent
    c.globalAlpha=(.19+.78*charge)*Math.sin(Math.PI*d)
    const w=k%6?1.4:4
    c.beginPath();c.moveTo(x*radius,y*radius)
    c.lineTo(x*(radius+length)-y*w,y*(radius+length)+x*w)
    c.lineTo(x*(radius+length)+y*w,y*(radius+length)-x*w)
    c.fill()
  }
  c.restore()
}
const focus:Record<string,number>={
  jonathan:.81,zeppeli:1.02,tonpetty:1.2,erina:1.08,bruford:1.15,tarkus:.74,holly:1.12,empress:.4,
  joseph_p2:.88,lisalisa:1.13,santana:.98,suzi_q:1.02,
  bug_eaten:1.64,tonio:1.18,akira:1.39,
  josuke_p4:1.51,okuyasu:1.27,keicho:.74,koichi:.57,tamami:.8,rohan:.61,shigechi:1.87,yukako:1.1,jotaro_p4:1.9,kira_p4:1.65}

export function render(f:Frame,hero:HTMLCanvasElement,bg:HTMLCanvasElement,c:CharacterEntry){
  const {ctx:g,id,t,left,top,bottom,right}=f
  const stopped=id==='jotaro_p4'
  const age=stopped ? t-Math.min(1.3,Math.max(0,t-.60)) : t
  const beat=t+(f.quick?1.65:0)-(id==='tarkus'&&f.count%2===0?1.07:focus[id])
  const punch=beat<0?0:Math.exp(-beat*7)
  const [,shade,accent]=palette(id)
  g.save()
  g.globalAlpha=id==='jotaro_p4'?.30:id==='josuke_p4'||id==='okuyasu'?.48:.68
  g.drawImage(bg,left,top,right-left,bottom-top)
  g.globalAlpha=1
  const vfx=id==='bug_eaten'?ambush:id==='tonio'?supper:id==='akira'?blackout:c.part===1?phantom:c.part===2?(id==='suzi_q'?postcard:tendency):c.part===3?stardust:id==='keicho'||id==='tamami'||id==='shigechi'?arsenal:
    id==='jotaro_p4'||id==='kira_p4'?chrono:
    id==='yukako'||id==='koichi'||id==='rohan'?resonance:null
  if(id==='kira_p4' && f.origin){
    // The charge attaches where the reader tapped, then moves into focus.
    const drift=1-unit((age-.22)/.71)
    const px=(f.origin.u-.5)*(right-left)
    const py=(f.origin.v-.5)*(bottom-top)
    const dx=px*(.19+.81*drift**2)
    const dy=py*(.19+.81*drift**2)
    g.translate(dx,dy)
    if(drift>0&&!f.quick){
      g.save();g.globalAlpha=drift;g.strokeStyle='#ffe9c1';g.lineWidth=4
      g.setLineDash([55,14]);g.beginPath();g.arc(500,500,209+53*drift,0,Math.PI*2);g.stroke()
      g.restore()
    }
  }
  const layer=(pass:Frame['pass'])=>{
    if(!vfx)return
    g.save();f.pass=pass;vfx(f);g.restore()
  }
  const jolt=(id==='kira_p4'?19:9)*punch
  g.translate(jolt*Math.sin(beat*62),jolt*Math.cos(beat*85))
  actionLines(f,age,punch)
  layer('back')
  if(id==='josuke_p4')repair(f)
  if(id==='okuyasu')erase(f)
  layer('front')
  g.restore()

  // The intact caster appears in an angled panel at the edge of the screen.
  // Attack geometry is painted separately in the viewer's coordinate space.
  const wide=right-left>1310
  const tall=bottom-top>1260
  const edge=wide?left+294:tall?left+312:left+218
  const cap=tall?top+226:top+112
  g.save()
  const intro=(1-unit(age/.18))**3
  const compact=wide?.84:tall?.88:.58
  g.translate(edge-760*intro,cap);g.scale(compact,compact);g.rotate(-.08)
  g.lineJoin='round'
  const strip=new Path2D('M-630 33L330 -16 222 284 -630 315Z')
  g.fillStyle=shade;g.fill(strip)
  g.strokeStyle='#110b22';g.lineWidth=27;g.stroke(strip)
  g.strokeStyle=accent;g.lineWidth=12;g.stroke(strip)
  g.clip(strip)
  for(let j=0;j<30;j++){
    g.fillStyle=j%2?'#fff3':'#200c4155'
    g.beginPath();g.moveTo(0,144);g.lineTo(680*Math.sin(j*2.4),144+680*Math.cos(j*2.4))
    g.lineTo(680*Math.sin(j*2.4+.07),144+680*Math.cos(j*2.4+.07));g.fill()
  }
  g.drawImage(hero,-377,-147,685,685)
  g.restore()
  g.save()
  g.textAlign='center';g.textBaseline='middle';g.lineJoin='round'
  const mark=id==='josuke_p4'&&t>1.5?'ピカッ':id==='kira_p4'&&beat>=0?'ドォン':c.katakana
  g.save()
  const drop=unit((age-.09)/.18)
  g.translate(right-(wide?116:86),tall?top+425:top+200)
  g.rotate(.15);g.scale(drop,drop)
  const font=Math.min(wide?91:57,483/mark.length)
  g.font='italic 1000 '+font+'px "Yu Gothic","Microsoft YaHei",sans-serif'
  for (const [i,char] of Array.from(mark).entries()){
    const x=-13*i,y=i*font*.88
    g.lineWidth=15;g.strokeStyle='#100924';g.strokeText(char,x+6,y+8)
    g.lineWidth=9;g.strokeStyle='#fff6cf';g.strokeText(char,x,y)
    g.fillStyle=shade;g.fillText(char,x,y)
  }
  g.restore()
  const rise=(1-unit(age/.31))**3
  const foot=bottom-(tall?313:wide?131:158)
  g.translate((wide?left+322:500)+rise*690,foot);g.scale(tall?1:wide?.66:.58,tall?1:wide?.66:.58);g.rotate(-.063);g.transform(1,0,-.11,1,0,0)
  const title=c.stand?.name ?? ({
    jonathan:'绯红波纹疾走', zeppeli:'仙道波纹', tonpetty:'宿命之眼', erina:'河畔清流',
    joseph_p2:'波纹钢球飞旋', lisalisa:'波纹围巾', santana:'肋骨刀刃', suzi_q:'远方来信',
    bruford:'头发剑',tarkus:'双首龙锁链',holly:'荆棘蔷薇',
  } as Record<string,string>)[id] ?? c.tarotName
  const size=title.length>6?97:120
  g.font='1000 '+size+'px "Microsoft YaHei","PingFang SC",sans-serif'
  const w=Math.min(820,g.measureText(title).width)
  const band=g.createLinearGradient(0,-60,0,58)
  band.addColorStop(0,'#fff');band.addColorStop(.48,'#fff6d2');band.addColorStop(.5,accent);band.addColorStop(1,accent)
  for(const [color,dy,l] of [['#0c0719',12,25],[shade,9,18],['#0e091f',0,14]] as const){
    g.strokeStyle=color;g.lineWidth=l;g.strokeText(title,0,dy,820)
  }
  g.fillStyle=band;g.fillText(title,0,0,820)
  g.fillStyle=accent;g.beginPath();g.moveTo(-w*.55-105,75);g.lineTo(w*.51+147,56);g.lineTo(w*.42,73);g.fill()
  g.restore()
}
