import type { Frame } from './frame'

const full=2*Math.PI
const ease=(t:number)=>1-(1-Math.max(0,Math.min(1,t)))**3
const grain=(i:number)=>.5+.5*Math.sin(i*19.7635+Math.cos(i*3))
const ink='#260f35'
type Brush=CanvasRenderingContext2D
function draw(g:Brush,path:string,fill:string|CanvasGradient,stroke=ink,width=3){
  const p=new Path2D(path)
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(width){g.lineWidth=width;g.strokeStyle=stroke;g.stroke(p)}
}
function rose(g:Brush,x:number,y:number,r:number,t:number){
  if(r<.01)return
  g.save();g.translate(x,y);g.scale(r,r);g.rotate(t)
  const blush=g.createLinearGradient(0,-61,0,6)
  blush.addColorStop(0,'#ffdec0');blush.addColorStop(.41,'#ff71af');blush.addColorStop(1,'#aa0646')
  for(let i=0;i<15;i++){
    g.rotate(2.4)
    if(i===5||i===10)g.scale(.68,.68)
    draw(g,'M0 8 Q-19 6 -32 -32 C-42 -58 -19 -64 0 -53 Q46 -69 29 -27Z',blush)
    draw(g,'M-29 -38Q-26 -55 -6 -51Q-24 -49 -29 -38','#fff9df',ink,0)
  }
  g.restore()
}
function thorns(f:Frame){
  const {ctx:g,t,left,top,bottom,right}=f
  const front=f.pass==='front'
  const radiusX=(right-left)*.51,radiusY=(bottom-top)*.51
  for(let k=0;k<4;k++){
    const start=k*full/4, end=ease((t-k*.075-(front?.22:0))/1.33)*(1-ease((t-2.23)/.63))
    if(!end)continue
    const path=new Path2D()
    const points=[]
    for(let j=0;j<=88*end;j++){
      const p=j/88
      const a=start+2.2*p+(front?.22:0)
      const r=1.3-p*(front?.94:.59)+.084*Math.sin(10*p+t*3)
      const x=500+radiusX*r*Math.cos(a),y=500+radiusY*r*Math.sin(a)
      path.lineTo(x,y);points.push({x,y,a,p})
    }
    g.save()
    for(const [w,color] of [[24,ink],[17,front?'#147662':'#174644'],[5,'#9bde73']] as const){
      g.lineWidth=w;g.strokeStyle=color;g.stroke(path);g.translate(-2,-2)
    }
    points.forEach(({x,y,a,p},i)=>{
      if(i%6)return
      g.save();g.translate(x,y);g.rotate(a-Math.PI/2)
      const s=ease((end-p)*12)
      g.scale(s*(i%12?-1:1),s)
      draw(g,'M-7 6Q-16 -14 1 -38Q0 -17 16 -7Z','#c5ec65')
      if(i%24===0)draw(g,'M-8 0Q-72 -18 -70 -66Q-34 -62 -8 0','#48bd76')
      g.restore()
    })
    for(const j of [23,61,80]){
      if(j>=points.length)continue
      const {x,y,p}=points[j]
      rose(g,x,y,ease((end-p)*15)*(front?1.1:.65),t*.17+j)
    }
    g.restore()
  }
  if(front)for(let k=0;k<49;k++){
    const depth=(grain(k)+.44*t)%1
    const a=2.4*k+t*.48
    const d=190+depth*depth*985
    const s=Math.sin(Math.PI*depth)*1.55
    g.save();g.translate(500+d*Math.cos(a),500+d*Math.sin(a))
    g.rotate(k+depth*9);g.scale(s,s*Math.cos(k+t*4))
    draw(g,'M-9 -11 Q14 -25 11 0Q8 13 -19 14Q-22 -6 -9 -11','#ffb1ca','#b83670',1.7)
    g.restore()
  }
}
function parasite(f:Frame){
  const {ctx:g,pass,t,count,left,top,right,bottom}=f
  const stage=Math.min(count,6), strength=.79+.109*stage
  const k=ease(t/.39)*(1-ease((t-2.45)/.45))
  const throb=.96+.04*Math.sin(10*t)
  g.save();g.translate(500,508);g.scale(strength*k*throb,strength*k*throb)
  if(pass==='back'){
    const reach=Math.hypot(right-left,bottom-top)
    for(let i=0;i<25;i++){
      g.rotate(full/25)
      const q=164*Math.sin(i+t*2)
      const thread='M0 0Q'+q+' -211 0 -312T'+q+' -'+reach
      draw(g,thread,'','#230d2f',18)
      draw(g,thread,'','#df4e80',9)
      draw(g,'M-10 -306L-77 -451 -52 -561L-66 -452Z','#a9255c')
    }
    g.restore()
    return
  }
  const skin=g.createRadialGradient(-45,-62,22,0,0,234)
  skin.addColorStop(0,'#ffab92');skin.addColorStop(.57,'#e14e72');skin.addColorStop(1,'#631547')
  draw(g,'M-219 21Q-216 -212 0 -186Q196 -194 215 0Q236 175 0 218Q-183 186 -219 21',skin,ink,11)
  for(let i=0;i<12;i++){
    g.save();g.rotate((i-6)*.23)
    const r=175+grain(i)*35
    g.translate(0,-r)
    draw(g,'M-30 24 Q-51 -39 0 -44Q41 -35 25 35L-5 46Z',i%2?'#471533':'#892450',ink,7)
    draw(g,'M-21 -28L7 -36 -3 -9 -18 6Z','#ff829b',ink,0);g.restore()
  }
  for(const side of [-1,1]){
    g.save();g.scale(side,1)
    draw(g,'M19 -31Q39 -66 133 -90Q111 -20 60 -3Z','#fff9ca',ink,7)
    draw(g,'M55 -39Q73 -68 85 -48Q101 -24 67 -18Z','#241027')
    draw(g,'M26 -67L143 -119 133 -94 32 -50Z',ink)
    g.restore()
  }
  g.save();g.translate(0,76)
  g.scale(1,.62+.5*Math.sin(6*t)**2+.32*ease((t-.32)*6)*(1-ease(t-.65)))
  draw(g,'M-174 -64Q0 -6 174 -64Q146 110 0 110Q-148 111 -174 -64Z','#230923',ink,9)
  draw(g,'M-100 59 Q-35 23 0 55Q47 20 95 60Q0 151 -100 59','#ed417c',ink,5)
  for(let j=-4;j<=4;j++){
    const x=36*j,y=-35-.001*x*x
    draw(g,'M'+(x-19)+' '+y+'l19 '+(j%3?38:54)+' 19 -38Z','#fff9d2',ink,3)
  }
  g.restore();g.restore()
  g.save();g.textAlign='center';g.font='1000 italic 40px Arial, sans-serif'
  g.lineWidth=11;g.strokeStyle=ink;g.fillStyle='#ffec96'
  const msg=stage===6?'寄生完成！':'寄生　'+stage+' / 6'
  g.strokeText(msg,500,890,370);g.fillText(msg,500,890,370);g.restore()
}
export function stardust(f:Frame){
  if(f.id==='holly') thorns(f)
  else parasite(f)
}
