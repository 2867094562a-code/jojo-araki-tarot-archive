import type { Frame } from './frame'

type Pen = CanvasRenderingContext2D
const tau = Math.PI * 2
const lime = '#d7ff68'
const ink = '#120f20'
const clamp = (v:number) => Math.min(1,Math.max(0,v))
const smooth = (v:number) => { const x=clamp(v); return x*x*(3-2*x) }
const noise = (i:number) => .5 + .5*Math.sin(83.43*i + Math.sin(i*4.8)*28)
function stroke(g:Pen, path:Path2D, paint:string, width:number) {
  g.lineWidth=width;g.strokeStyle=paint;g.stroke(path)
}
function glow(g:Pen, x:number,y:number,r:number,col:string) {
  const m=g.createRadialGradient(x,y,0,x,y,r)
  m.addColorStop(0,col);m.addColorStop(1,col.slice(0,7)+'00')
  g.fillStyle=m;g.fillRect(x-r,y-r,r*2,r*2)
}
function sight(g:Pen,x:number,y:number,k:number) {
  g.save();g.translate(x,y)
  const r=209-135*k
  g.rotate((1-k)*.92)
  const p=new Path2D()
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2
    p.moveTo(r*Math.cos(a+.14),r*Math.sin(a+.14))
    p.arc(0,0,r,a+.14,a+1.43)
    p.moveTo(Math.cos(a)*(r+33),Math.sin(a)*(r+33))
    p.lineTo(Math.cos(a)*(r-32),Math.sin(a)*(r-32))
  }
  stroke(g,p,ink,10);stroke(g,p,lime,4)
  g.setLineDash([2,9]);g.beginPath();g.arc(0,0,r+13,0,tau)
  g.strokeStyle='#ffffe9';g.lineWidth=5;g.stroke()
  g.fillStyle=lime;g.beginPath();g.arc(0,0,6,0,tau);g.fill()
  g.restore()
}
const needle=new Path2D('M0 0L-90 -6L-98 -17L-152 -20L-159 -12L-166 -19L-174 -16V16L-166 19L-159 12L-152 20L-98 17L-90 6Z')
function dart(g:Pen,x:number,y:number,angle:number,z:number){
  g.save();g.translate(x,y);g.rotate(angle);g.scale(z,z)
  const gold=g.createLinearGradient(0,-18,0,19)
  ;['#2d162a','#dc525b','#fff5c9','#d87371','#743147','#210d23'].forEach((c,i)=>gold.addColorStop(i/5,c))
  g.fillStyle=gold;g.fill(needle);stroke(g,needle,ink,3)
  for(const u of [-154,-145,-114,-100]){
    g.fillStyle=ink;g.fillRect(u,-16,3,32)
    g.fillStyle='#fff7b9';g.fillRect(u+3,-14,2,20)
  }
  g.fillStyle='white';g.fillRect(-90,-1,80,1.7);g.restore()
}
function splash(g:Pen,x:number,y:number,age:number){
  if(age<=0)return
  const hit=smooth(age/.24),size=88*hit+108*smooth(age/1.45)
  g.save();g.translate(x,y)
  glow(g,0,0,340*(.58+hit), '#9bff56b3')
  g.save();g.globalAlpha=1-smooth((age-.19)/.74)
  for(let i=0;i<32;i++){
    g.rotate(2.4)
    const d=(.6+noise(i))*(68+360*smooth(age/.85))
    g.fillStyle=i%3===0?lime:'#fffad5'
    g.beginPath();g.moveTo(d,-4);g.lineTo(d+157*noise(i+3),1);g.lineTo(d,6);g.fill()
  }
  g.restore()
  // The outside rim runs down the glass. Each drop starts on the same
  // circular boundary as the splash, then stretches vertically under gravity.
  const acid=g.createLinearGradient(0,-size,0,size+248)
  acid.addColorStop(0,'#e7ff96');acid.addColorStop(.24,'#6cba55')
  acid.addColorStop(.58,'#27544b');acid.addColorStop(1,'#82ee70')
  // Trace the rim and drops in the same direction so the fill covers their seams.
  const pool=new Path2D()
  for(let i=0;i<128;i++){
    const a=-tau*i/128
    const r=size*(1+.075*Math.sin(9*a+age)+.054*Math.sin(17*a-2*age)+.09*Math.sin(5*a))
    pool.lineTo(r*Math.cos(a),r*Math.sin(a)*.86)
  }
  pool.closePath()
  for(let i=-3;i<=3;i++){
    const x0=i*size*.246,y0=size*(.72-i*i*.03)
    const u=smooth((age-.05-.62*noise(14+i))/1.3)
    const y1=y0+u*(121+368*noise(i+4)),w=(.054+noise(27+i)*.073)*size
    if(u<.01)continue
    pool.moveTo(x0-w*1.65,y0-20)
    pool.quadraticCurveTo(x0-w*.4,y0+5,x0-w,y1)
    pool.bezierCurveTo(x0-w*1.35,y1+2*w,x0+w*1.35,y1+2*w,x0+w,y1)
    pool.quadraticCurveTo(x0+w*.66,y0+8,x0+w*1.8,y0-20);pool.closePath()
  }
  stroke(g,pool,ink,11);stroke(g,pool,'#dfff91',5)
  g.fillStyle=acid;g.fill(pool)
  g.save();g.clip(pool)
  // Specular cells are cut by the rim rather than spilling outside the glass.
  for(let i=0;i<37;i++){
    const x0=size*(noise(51+i)*2-1),y0=size*(noise(67+i)*2-.96)+age*31
    const r=(.04+noise(i+7)*.17)*size
    g.beginPath();g.arc(x0,y0,r,0,tau);g.fillStyle='#11253e66';g.fill()
    g.beginPath();g.arc(x0,y0,r*.81,3.47,4.9);g.lineWidth=3.3;g.strokeStyle='#edffafad';g.stroke()
  }
  g.restore()
  for(let i=0;i<12;i++){
    const u=clamp(age/(.6+.97*noise(i))),a=i*2.39,d=size+u*160
    g.beginPath();g.arc(Math.cos(a)*d,Math.sin(a)*d+u*u*190,(1-u)*18,0,tau)
    g.fillStyle=lime;g.fill()
  }
  // A small angular puncture and short fractures at the point of contact.
  g.save();g.globalAlpha=1-smooth((age-.21)/1.27)
  const chip=new Path2D()
  for(let i=0;i<18;i++){
    const a=tau*i/18, r=hit*(i%2?28:54+noise(i)*65)
    chip.lineTo(Math.cos(a)*r,Math.sin(a)*r)
  }
  chip.closePath()
  g.fillStyle='#15262e';g.fill(chip);stroke(g,chip,'#edffb8',3)
  g.restore()
  glow(g,0,0,264*(1.1-hit*.83),'#ffffe4')
  g.restore()
}
export function ambush(f:Frame){
  if(f.pass!=='front'||!f.barrel)return
  const {ctx:g,t,origin,left,right,top,bottom}=f
  const bounce=f.count>1
  const tx=origin?left+(right-left)*origin.u:772
  const ty=origin?top+(bottom-top)*origin.v:576
  const fly=clamp((t-1.08)/.56)
  const kick=Math.sin(Math.PI*clamp((t-1.08)/.24))
  const fade=smooth((t-1.22)/.63)
  const width=640+80*smooth(t/.85)-36*kick
  const x=567-435*(1-smooth(t/.39))-38*kick-155*fade
  const y=449+9*kick+44*fade
  g.lineJoin='round';g.lineCap='round'
  g.save();g.globalAlpha=1-.86*fade
  g.drawImage(f.barrel,x-width*.796,y-width*1.2*.4829,width,width*1.2)
  glow(g,x,y,80+109*smooth(t/1.08),'#a3ff5bad')
  glow(g,x,y,16+121*kick,'#fff6c1')
  g.restore()
  const bx=tx>500?left+47:right-47,by=ty>500?269:693
  if(t<1.64){
    g.save();g.globalAlpha=smooth((t-.21)/.25)*(1-smooth((t-1.44)/.2))
    sight(g,tx,ty,smooth((t-.26)/.71))
    g.restore()
  }
  if(t>1.08){
    const u=bounce?(fly<.48?fly/.48:(fly-.48)/.52):fly
    const second=bounce&&fly>=.48
    const x0=second?bx:x,y0=second?by:y
    const x1=bounce&&!second?bx:tx,y1=bounce&&!second?by:ty
    const path=new Path2D()
    path.moveTo(x,y)
    if(second)path.lineTo(bx,by)
    path.lineTo(x0+(x1-x0)*u,y0+(y1-y0)*u)
    g.save();g.globalAlpha=1-smooth((t-1.63)/.57)
    stroke(g,path,'#c2ff4770',23);stroke(g,path,'#f8ffac',5)
    if(second)glow(g,bx,by,176,'#ffef64')
    g.restore()
    if(t<2.06){
      g.save();g.globalAlpha=1-smooth((t-1.65)/.41)
      dart(g,x0+(x1-x0)*u,y0+(y1-y0)*u,Math.atan2(y1-y0,x1-x0),.4+fly*fly*1.57)
      g.restore()
    }
  }
  splash(g,tx,ty,t-1.64)
}
