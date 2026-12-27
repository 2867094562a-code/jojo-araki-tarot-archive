import type { Frame } from './frame'

const { sin, cos, PI } = Math
const turn=2*PI
const ink='#230f29'
const clamp=(v:number)=>Math.min(1,Math.max(0,v))
const ease=(x:number)=>x*x*(3-2*x)
const hash=(k:number)=>.5+.5*sin(k*1981.37)
const bitmap=new WeakMap<HTMLImageElement,HTMLCanvasElement>()
function stamp(img:HTMLImageElement,softEdge=false){
  let tile=bitmap.get(img)
  if(!tile){
    tile=document.createElement('canvas')
    tile.width=1000
    tile.height=Math.round(1000*img.naturalHeight/img.naturalWidth)
    const c=tile.getContext('2d')!
    c.drawImage(img,0,0,tile.width,tile.height)
    if(softEdge){
      const fade=c.createLinearGradient(0,tile.height*.78,0,tile.height)
      fade.addColorStop(0,'#000');fade.addColorStop(.92,'#0000')
      c.globalCompositeOperation='destination-in'
      c.fillStyle=fade;c.fillRect(0,0,tile.width,tile.height)
    }
    bitmap.set(img,tile)
  }
  return tile
}

function studio({ctx:c,t}:Frame){
  const between=(a:number,b:number)=>ease(clamp((t-a)/(b-a)))
  function at(x:number,y:number,s:number,draw:()=>void,r=0,sy=s){
    c.save();c.translate(x,y);c.rotate(r);c.scale(s,sy);draw();c.restore()
  }
  function pen(d:Path2D|string,color:string|CanvasGradient,width=0,stroke=ink){
    const path=typeof d==='string'?new Path2D(d):d
    if(color){c.fillStyle=color;c.fill(path)}
    if(width){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(path)}
  }
  function oval(x:number,y:number,w:number,h:number,color:string|CanvasGradient,width=0,line=ink){
    const p=new Path2D()
    p.ellipse(x,y,w,h,0,0,turn)
    pen(p,color,width,line)
  }
  function gradient(x:number,y:number,x1:number,y1:number,...colors:string[]){
    const g=c.createLinearGradient(x,y,x1,y1)
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
    return g
  }
  function glow(x:number,y:number,w:number,color:string){
    const g=c.createRadialGradient(x,y,0,x,y,w)
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
    c.fillStyle=g;c.fillRect(x-w,y-w,2*w,2*w)
  }
  function glint(x:number,y:number,k:number){
    if(k<.02)return
    at(x,y,k,()=>{
      glow(0,0,66,'#ffea75aa')
      pen('M0 -53L5 -5L38 0L5 6L0 53L-5 5L-39 0L-5 -5Z','#ffffe8')
    },.18*sin(t*3+x))
  }
  return {between,at,pen,oval,gradient,glow,glint}
}

// Lift the cloche, reveal the chosen course, then let Pearl Jam leap at the diner.
export function supper(f:Frame){
  const {ctx:c,t,left,right,bottom,top,pass}=f
  const {between:u,at,pen,oval,gradient,glow,glint}=studio(f)
  c.lineJoin='round';c.lineCap='round'
  const dessert=f.count%2===0
  const enter=u(0,.58),lift=u(.64,1.22),spring=Math.sin(PI*u(.54,.86))
  const size=(.32+.68*enter+.042*spring)*(1+.07*u(1.32,3.4))
  const y=624-195*(1-enter)+5*sin(t*3)
  const silver=()=>gradient(-368,-80,326,8,'#382745','#b6bfd0','#fff8cf','#93869d','#56627e','#fff8df','#6c5f7c')
  if(pass==='back'){
    c.fillStyle=gradient(0,top,0,bottom,'#350e21bd','#fa752129','#4a0f1dc2')
    c.fillRect(left,top,right-left,bottom-top)
    glow(500,434,709,'#ffb745bd')
    // Gingham tablecloth in perspective
    const horizon=547
    c.fillStyle='#aa2628';c.fillRect(left,horizon,right-left,bottom-horizon)
    const stretch=1+(bottom-horizon)/804
    for(let i=-40;i<=40;i+=2){
      const x=i*69
      pen('M'+(500+x)+' '+horizon+'h69L'+(500+(x+69)*stretch)+' '+bottom+'H'+(500+x*stretch)+'Z','#fff1c05e')
    }
    for(let d=0;d<bottom-horizon;d+=44+d*.19){
      c.fillStyle='#ffead559';c.fillRect(left,horizon+d,right-left,21+d*.09)
    }
    c.fillStyle=gradient(0,horizon,0,bottom,'#580e237c','#7b153800','#351127e6')
    c.fillRect(left,horizon,right-left,bottom-horizon)
    return
  }
  // Cutlery travels in with the plate. The teeth form a single joined outline.
  at(500,y,size,()=>{
    oval(0,104,435,139,'#23091e76')
    for(const side of [-1,1])at(side*402,53,.79,()=>{
      const shape=side<0?
        'M-24 -240L-19 -240L-15 -149L-9 -149L-5 -240H1L5 -149H12L17 -240H22L27 -142Q27 -100 9 -95L16 164Q1 194 -16 164L-8 -95Q-28 -105 -27 -137Z':
        'M-4 -94Q-114 -221 0 -250Q111 -222 5 -94L17 163Q5 195 -16 163Z'
      pen(shape,gradient(-20,0,22,0,'#867f85','#fff9e6','#cdcbcd','#846977','#fff7c1'),4)
    },side*-.125)
    if(!dessert&&f.food)c.drawImage(stamp(f.food),-410,-531,820,793)
    else{
      oval(0,45,366,159,silver(),6)
      oval(0,26,369,162,'#fff9e9',5)
      oval(0,24,340,147,'',4,'#ce994d')
      oval(0,29,279,115,gradient(0,-85,0,129,'#98899b','#fffff7'))
      oval(0,31,232,91,'#b84215',4,'#853322')
      oval(0,24,220,77,'#f88532')
      pen('M-183 8L-119 -175L120 -175L184 7Q177 86 0 84Q-167 82 -183 8Z',
        gradient(-183,0,180,0,'#ac4622','#ffbd49','#fff397','#f4ab39','#ad3a0e'),5)
      pen('M-133 -120L-119 -172Q-114 -217 0 -219Q106 -217 120 -172L137 -120Q89 -80 62 -95Q54 -21 31 -54L23 -86Q-9 -70 -35 -91Q-59 -113 -83 -85Q-127 -61 -133 -120Z',
        gradient(0,-216,0,-55,'#e79636','#a7260c','#651525'),4)
      oval(0,-178,111,36,'#ac3920');oval(-37,-186,45,9,'#fff1bc')
      pen('M2 -201Q-16 -291 58 -316','',6,'#5e8636')
      oval(2,-206,37,35,gradient(-20,-231,20,-176,'#ff7351','#e0092c','#610b26'),3)
      oval(-9,-222,10,6,'#ffffd6')
    }
    if(lift<1)at(-190*lift,-28-1090*lift,1,()=>{
      pen('M-356 0C-321 -380 319 -380 356 0Q4 163 -356 0Z',silver(),6)
      pen('M-274 -115Q-219 -238 -56 -250L-82 -203Q-160 -209 -274 -115Z','#fff9dcb3')
      oval(0,-274,48,13,'#f3e0ad',3)
      oval(0,-292,37,25,silver(),4)
      pen('M-362 -10Q0 -117 362 -10V22Q0 169 -362 22Z',silver(),6)
      pen('M-330 17Q18 131 334 17','',6,'#fffad6')
      glint(-118,-179,1.04)
    },-.32*lift)
  })
  if(lift<.13)return
  for(let i=-2;i<=2;i++){
    const a=(t*.74+i*.228+4)%1
    const x=500+94*i+38*sin(6*a+i),yp=y-46-253*a
    c.save();c.globalAlpha=.55*Math.sin(a*PI)
    pen('M'+x+' '+yp+'q46 -33 5 -89t17 -88','',9,'#fff8e2ba');c.restore()
  }
  if(f.spirit){
    const sprite=stamp(f.spirit)
    const rise=u(.89,1.55),leap=u(1.83,2.52),glide=u(2.53,3.49)
    const angle=.14*sin(t*4)
    const x=500+138*sin(t*3.6)*leap*(1-glide),yp=540-rise*243+leap*154-glide*203
    at(x,yp,rise*(.56+.79*leap-1.04*glide),()=>{
      glow(0,-6,363,'#fef791cc')
      c.drawImage(sprite,-258,-242,516,619)
    },angle)
  }
  for(let i=0;i<33;i++){
    const q=(t*.77+hash(i))%1
    const a=i*2.4,r=164+482*q
    glint(500+cos(a)*r,523+sin(a)*r*.7,Math.sin(q*PI)*(.25+hash(i*2))*.83)
  }
  // Condensation on the viewer's side of the glass
  for(let i=0;i<19;i++){
    const q=clamp((t-1.84-.84*hash(i))/.89)
    if(q===0||q===1)continue
    const x=500+(i%2?1:-1)*(231+hash(i*9)*(right-left)*.34)
    at(x,194+hash(8*i)*278+626*q*q,Math.sin(q*PI)*(.3+hash(3*i)),()=>{
      pen('M0 -72Q43 -9 32 8C18 39 -31 38 -32 4Q-30 -13 0 -72Z',
        gradient(0,-60,0,32,'#f7ffff35','#c3faff80','#4dbddb80'),3,'#fffbe0bd')
      oval(-10,-4,6,13,'#ffffffd9')
    })
  }
}


// The charge travels from the city into the reader's glass. The most recent
// pointer position is the exact exit point, including landscape side areas.
export function blackout(f:Frame){
  const {ctx:c,pass,t,top,bottom,left,right}=f
  const {between:u,at,pen,oval,gradient,glow,glint}=studio(f)
  const w=right-left,h=bottom-top
  const tx=f.origin ? left+f.origin.u*w : 650
  const ty=f.origin ? top+f.origin.v*h : 620
  const lock=u(.47,1.38),drain=u(2.25,2.98)
  const x=500+(tx-500)*lock,y=448+(ty-448)*lock
  const tick=Math.floor(t*19),spark='#ffe539'
  c.lineJoin='round';c.lineCap='round'
  function bolt(x0:number,y0:number,x1:number,y1:number,seed:number,width:number,cold=false){
    const dx=x1-x0,dy=y1-y0,len=Math.max(1,Math.hypot(dx,dy))
    const n=Math.max(6,Math.min(28,Math.floor(len/32)))
    const p=new Path2D();p.moveTo(x0,y0)
    const forks=new Path2D()
    for(let i=1;i<n;i++){
      const q=i/n,v=hash(seed+tick*.45+i*7.29)
      const wing=(v-.5)*Math.min(137,len*.21)*Math.sin(PI*q)
      const a=x0+q*dx+dy*wing/len,b=y0+q*dy-dx*wing/len
      p.lineTo(a,b)
      if(i%5===1){
        const off=wing>0?1:-1
        forks.moveTo(a,b)
        forks.lineTo(a+(58*dy*off+39*dx)/len,b+(-58*dx*off+39*dy)/len)
        forks.lineTo(a+(46*dy*off+53*dx)/len,b+(-46*dx*off+53*dy)/len)
        forks.lineTo(a+(103*dy*off+82*dx)/len,b+(-103*dx*off+82*dy)/len)
      }
    }
    p.lineTo(x1,y1)
    const color=cold?'#65f8ff':spark
    pen(forks,'',width*.41,color)
    pen(p,'',width*4.1,color+'26')
    pen(p,'',width*2.3,color+'66')
    pen(p,'',width*1.36,color)
    pen(p,'',width*.63,'#fffef4')
  }
  if(pass==='back'){
    c.fillStyle=gradient(0,top,0,bottom,'#060b29bf','#5424976b','#101830ce')
    c.fillRect(left,top,w,h)
    // Rows of buildings go dark sequentially from the skyline inwards.
    const distance=bottom-top
    for(let row=0;row<=1;row++){
      for(let i=0;i<w/96+1;i++){
        const l=left+i*96-row*31
        const roof=bottom-distance*(.28-.16*row+hash(i+23*row)*.29)
        const outage=clamp((t-.22-.45*hash(i*23+row))*6)*(1-u(2.72+i*.009,3.12+i*.007))
        c.fillStyle=row?'#070a25':'#17183a'
        c.fillRect(l,roof,94,bottom-roof)
        c.fillRect(l+21,roof-23,42,23)
        c.fillStyle='#8084cf';c.fillRect(l,roof,94,2)
        for(let j=0;j<Math.min(36,(bottom-roof)/29);j++)for(let k=0;k<4;k++){
          c.fillStyle=hash(i*50+j*4+k)>.27+outage?'#ffd377':row?'#17204e':'#303165'
          c.fillRect(l+6+21*k,roof+14+29*j,14,12)
        }
        if(outage>.25&&outage<1&&i%2===0)bolt(l+52,roof,500,445,i,3.5)
      }
    }
    const dark=.76*u(.37,.92)*(1-drain)
    c.fillStyle='rgba(5,4,26,'+dark+')';c.fillRect(left,top,w,h)
    const twang=u(.04,.46)
    if(t<.87){
      c.globalAlpha=1-u(.41,.86)
      at(500,470,1,()=>{
        for(let j=0;j<6;j++){
          const level=j*36-90
          const wave=sin(t*51+j*.37)*(1-twang)*49
          pen('M'+(-w)+' '+level+'Q-600 '+(level+wave)+' 0 '+(level+wave)+'T'+w+' '+level,'',3+j*.65,'#fff4ce')
        }
        at(-169+327*twang,-250+487*twang,1.04,()=>{
          pen('M-66 -64Q-25 -94 65 -67Q95 -24 5 71Q-55 79 -66 -64Z',gradient(-56,-75,51,56,'#ffefc8','#f63894','#41155d'),7)
          pen('M-46 -49Q-18 -66 49 -47','',5,'#fff5d2')
        },.31-.73*twang)
      },-.22)
    }
    return
  }
  if(t<.32)return
  const show=u(.39,.88)*(1-u(2.36,2.95))
  const charge=u(.72,1.39)
  const surge=Math.exp(-Math.max(0,t-1.39)*6)*Number(t>=1.39)
  const size=show*(.74+.52*charge+.29*surge)
  const cx=500+(tx-500)*.13,cy=452+(ty-450)*.09
  if(f.spirit&&show>0){
    glow(cx,cy,520*show,'#ffb80bba')
    const picture=stamp(f.spirit,true)
    at(cx,cy,size,()=>{
      c.drawImage(picture,-246,-254,492,590)
    },-.14+.14*charge)
  }
  if(t<2.87){
    c.globalAlpha=(1-drain)*u(.34,.8)
    for(let i=0;i<10;i++){
      const angle=i*turn/10+t*.25
      const r=222+63*sin(i+t*6)+84*charge
      const rad=.37+hash(i)*.45
      bolt(cx+r*cos(angle),cy+r*sin(angle),cx+(r+31)*cos(angle+rad),cy+(r+28)*sin(angle+rad),i,3.3+2*charge,i%3===0)
    }
    if(t>=.83){
      for(let i=0;i<6;i++){
        const a=i*turn/6+.27
        const edge=Math.hypot(w,h)*.82
        const r=edge*(1-u(.84,1.39))
        const reach=49+231*surge+r
        bolt(x+cos(a)*edge,y+sin(a)*edge,x+cos(a)*reach,y+sin(a)*reach,i+53,3+4*charge,i%4===0)
      }
      if(t>=1.39){
        c.globalAlpha=1-drain
        bolt(cx-67*size,cy+76*size,x,y,29,13,true)
        const q=u(1.39,2.21)
        glow(x,y,154+362*surge,'#ffdd3cd4')
        oval(x,y,35+340*q,35+340*q,'',2+11*(1-q),'#fff89aa0')
        for(let i=0;i<44;i++){
          const a=2.4*i, k=(hash(i)+t*.97)%1
          const r=37+k*k*803
          at(x+r*cos(a),y+r*sin(a),1,()=>{
            pen('M0 0L'+(33+k*133)+' -6L'+(106+k*167)+' 6Z',i%2?'#fffbea':'#ffae48')
          },a)
        }
        glint(x,y,2.2+4*surge)
      }
    }
  }else{
    for(let i=0;i<16;i++)glint(left+hash(i)*w,bottom-h*(.19+hash(i*13)*.27),.58*sin((t-2.87)*PI*1.64))
  }
}
