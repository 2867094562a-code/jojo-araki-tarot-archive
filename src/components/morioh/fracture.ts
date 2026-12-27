import { gauntlet } from './gauntlet'
import type { Frame } from './frame'

const tau = Math.PI*2
const clamp=(x:number)=>Math.max(0,Math.min(1,x))
const ramp=(t:number,a:number,b:number)=>clamp((t-a)/(b-a))
const ease=(t:number)=>1-(1-t)**3
const seed=(i:number)=>{const q=Math.sin(i*85.84+1.331)*43758.545;return q-Math.floor(q)}
type XY=[number,number]
type Piece={shape:Path2D}

// Independent glass surface. The character art is never clipped or fragmented.
function breakGlass():Piece[]{
  const n=13
  const ring=(i:number,d:number):XY=>{
    const a=(i+seed(i%n)*.42+seed((i%n)*373+d*17)*.38)*tau/n
    const length=[0,53+seed(i%n+19)*108,217+seed(i%n+40)*273,1780][d]
    return [475+length*Math.cos(a),491+length*Math.sin(a)]
  }
  const pieces:Piece[]=[]
  for(let i=0;i<n;i++)for(let j=0;j<3;j++){
    const points=[ring(i,j),ring(i,j+1),ring(i+1,j+1),ring(i+1,j)]
    const shape=new Path2D()
    for(const [x,y] of points)shape.lineTo(x,y)
    shape.closePath()
    pieces.push({shape})
  }
  return pieces
}
const pieces=breakGlass()

function crystal(c:CanvasRenderingContext2D,x:number,y:number,r:number,angle:number){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r)
  c.lineWidth=.048;c.strokeStyle='#fff6fe'
  const face=(col:string,...v:number[])=>{
    c.beginPath()
    for(let i=0;i<v.length;i+=2)c.lineTo(v[i],v[i+1])
    c.closePath();c.fillStyle=col;c.fill();c.stroke()
  }
  face('#9efeff',-1,-.15,-.56,-.65,.56,-.65,1,-.15)
  face('#4288ef',-1,-.15,0,1,-.45,-.15)
  face('#f762ba',1,-.15,0,1,.45,-.15)
  face('#51ebfe',-.45,-.15,0,1,.45,-.15)
  face('#fff',-.45,-.15,0,-.65,.45,-.15)
  c.restore()
}
function nova(c:CanvasRenderingContext2D,x:number,y:number,r:number){
  c.save();c.translate(x,y)
  const bloom=c.createRadialGradient(0,0,1,0,0,Math.max(2,r))
  bloom.addColorStop(0,'white');bloom.addColorStop(.21,'#b0fcffb0');bloom.addColorStop(1,'#5afaff00')
  c.fillStyle=bloom;c.fillRect(-r,-r,2*r,2*r)
  c.fillStyle='white';c.beginPath()
  for(let i=0;i<8;i++){
    const d=r*(i%2?.076:i%4?.85:1.65)
    c.lineTo(Math.cos(tau*i/8)*d,Math.sin(tau*i/8)*d)
  }
  c.fill();c.restore()
}
export function repair(f:Frame){
  const {ctx:c,t}=f
  const split=ease(ramp(t,.31,.67))*(1-ramp(t,1.04,1.53)**2)
  const reach=split*Math.max(910,1.05*Math.hypot(f.left-475,f.top-491))
  const crack=ramp(t,.30,.38)*(1-ramp(t,1.51,1.68))
  const windup=ramp(t,.04,.30)**3
  if(t<.59){
    gauntlet(c,150+325*windup,240+263*windup,6.7*windup*(1-ramp(t,.32,.59)**1.6),-.25+.39*windup)
  }
  // Fine, branched fractures catch the blue rim light. Rewinding the
  // reveal radius welds the glass inwards; the caster remains intact.
  if(crack>0){
    c.save()
    c.beginPath();c.arc(475,491,Math.max(1,reach),0,tau);c.clip()
    for(const [i,p] of pieces.entries()){
      c.save()
      c.globalAlpha*=crack
      c.fillStyle=i%3===0?'#e8ffff29':i%3===1?'#59e2ff17':'#12082e42'
      c.fill(p.shape)
      c.strokeStyle='#112448';c.lineWidth=4;c.stroke(p.shape)
      c.strokeStyle=t>1.07?'#74fff9':'#efffff';c.lineWidth=2.6;c.stroke(p.shape)
      c.clip(p.shape)
      c.transform(1,0,-.38,1,0,0)
      c.fillStyle='#f0ffff38'
      c.fillRect(t*1370-i*41+Math.sin(i)*350,-1100,32,3200)
      c.restore()
    }
    for(let i=0;i<33;i++){
      const a=i*tau/33
      const line=new Path2D()
      line.moveTo(475,491)
      for(let j=1;j<=10;j++){
        const d=j*(11+seed(i)*31),b=a+seed(i*9+j)*.112
        const x=475+d*Math.cos(b),y=491+d*Math.sin(b)
        line.lineTo(x,y)
        if(j===3||j===7){
          line.lineTo(x+48*Math.cos(b+.7),y+48*Math.sin(b+.7))
          line.lineTo(x+85*Math.cos(b+.36),y+85*Math.sin(b+.36))
          line.moveTo(x,y)
        }
      }
      c.strokeStyle='#efffff';c.lineWidth=seed(i*57)*3+.65;c.stroke(line)
    }
    c.restore()
    if(t<.48)nova(c,475,491,215*(1-ramp(t,.30,.48)))
    if(t>1.05){
      for(let i=0;i<21;i++){
        const a=tau*i/21+t*.28
        nova(c,475+reach*Math.cos(a),491+reach*Math.sin(a),13+seed(i*37)*50)
      }
      c.strokeStyle='#7dfefb';c.lineWidth=13
      c.beginPath();c.arc(475,491,Math.max(1,reach),0,tau);c.stroke()
    }
  }
  for(let i=0;i<46;i++){
    const a=i*2.4+split*.26
    const d=split*(218+seed(i+4)*600)
    if(d<12)continue
    const x=475+Math.cos(a)*d,y=491+Math.sin(a)*d
    if(i%4)crystal(c,x,y,split*(9+22*seed(i*5)),a+split*6)
    else nova(c,x,y,(14+seed(i)*68)*split)
  }
  const restore=ramp(t,1.49,2.61)
  if(restore>0 && restore<1){
    c.save();c.translate(475,491)
    c.globalAlpha*=1-restore
    c.strokeStyle='#96fffc';c.lineWidth=24*(1-restore);c.beginPath()
    c.arc(0,0,ease(restore)*730,0,tau);c.stroke()
    nova(c,0,0,270*(1-restore)**4)
    c.save()
    c.scale(.28+.85*ease(restore*4),.28+.85*ease(restore*4))
    const heart=new Path2D("M0 157L-153 9C-273 -127 -79 -211 0 -104C79 -211 273 -127 153 9Z")
    c.fillStyle='#45faff22';c.fill(heart)
    for(const [col,w] of [['#0a616d',27],['#78ffff',17],['#fff',4]] as const){
      c.strokeStyle=col;c.lineWidth=w;c.stroke(heart)
    }
    nova(c,126,-138,69)
    c.restore()
    for(let i=0;i<24;i++){
      const a=i*tau/24,d=ease(restore)*(420+seed(i)*240)
      nova(c,Math.cos(a)*d,Math.sin(a)*d,16+seed(i)*42)
    }
    c.restore()
  }
}

export function erase(f:Frame){
  const {ctx:c,t,top,bottom}=f
  const gap=ease(ramp(t,.29,.64))*(1-ramp(t,1.04,1.29)**3)
  const slash=ease(ramp(t,.13,.66))
  const close=ramp(t,1.24,1.87)
  if(t<.13||close===1)return
  function seam(y:number,side:number){
    const w=gap*(168+24*Math.sin(y*.011+t*6)+Math.sin(y*.037+t*13)*6)
    return 511-(y-490)*.29+side*w
  }
  c.save()
  const tear=new Path2D()
  const limit=top+(bottom-top+40)*slash
  for(let y=top-20;y<=limit;y+=10)tear.lineTo(seam(y,-1),y)
  for(let y=limit;y>=top-20;y-=10)tear.lineTo(seam(y,1),y)
  tear.closePath()
  c.globalAlpha*=1-close
  c.fillStyle='#080720';c.fill(tear)
  for(const [color,width] of [['#6159ff80',34],['#31efffa0',16],['#ffffff',6]] as const){
    c.strokeStyle=color;c.lineWidth=width;c.stroke(tear)
  }
  c.save();c.clip(tear)
  for(let i=0;i<95;i++){
    const y=top+(bottom-top)*((i*.618+t*.83)%1)
    const x=seam(y,seed(i*12)*2-1)
    c.fillStyle=i%3?'#5885ff':'#b7f6ff'
    c.beginPath();c.ellipse(x,y,1+i%3,5+i%9,.28,0,tau);c.fill()
  }
  c.restore()
  if(t<.73){
    const arc=ramp(t,.11,.73)
    gauntlet(c,920-arc*811,109+arc*746,3.4*Math.sin(arc*Math.PI)**.66,-.85+arc*1.65,true)
  }
  if(slash<1)nova(c,seam(limit,0),limit,125)
  for(let i=0;i<38;i++){
    const y=top+((seed(i*4)+t*.31)%1)*(bottom-top)
    if(y>=limit) continue
    const side=i%2?1:-1
    const d=gap*(((i*.693-t*1.9)%1+1)%1)**2
    const x=seam(y,side)
    c.strokeStyle=i%3?'#acf7ff':'#297eff';c.lineWidth=3+i%4
    c.beginPath();c.moveTo(x+d*side*440,y+75*d);c.lineTo(x+d*side*220,y+38*d);c.stroke()
    if(i%4===1)nova(c,x,y,29+55*d)
  }
  c.restore()
  if(close>0){
    nova(c,496,486,208*(1-close)**3)
    c.save()
    c.translate(500,495);c.globalAlpha=1-close
    for(let i=0;i<3;i++){
      c.strokeStyle=i%2?'white':'#68fffb';c.lineWidth=5
      c.beginPath();c.ellipse(0,0,(73+i*214)*ease(close),478*ease(close),.29,0,tau);c.stroke()
    }
    c.restore()
  }
}
