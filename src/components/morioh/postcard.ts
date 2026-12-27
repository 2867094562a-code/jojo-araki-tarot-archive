import type { Frame } from './frame'

const destinations = [
  ['VENEZIA', '威尼斯的晚霞，寄你一半。', '#ff876f', '#ffdc84', '#286578'],
  ['NEW YORK', '这次，电报真的寄出去了！', '#5345ac', '#f69296', '#322a5b'],
  ['ROMA', '猜猜这张邮票是谁挑的？', '#11a8aa', '#ffe0a1', '#8c3d41'],
]
const ink = '#281637'
const paper = '#fff3d3'
const ease = (x:number)=>1-(1-Math.max(0,Math.min(1,x)))**3

function vignette(g:CanvasRenderingContext2D, index:number, t:number) {
  const [,,sky,light,city]=destinations[index]
  const fill=(p:string,color:string)=>{g.fillStyle=color;g.fill(new Path2D(p))}
  const disc=(x:number,y:number,r:number,color:string)=>{
    g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill()
  }
  g.save()
  g.beginPath();g.rect(-314,-156,313,308);g.clip()
  const sunset=g.createLinearGradient(0,-156,0,95)
  sunset.addColorStop(0,sky);sunset.addColorStop(1,light)
  g.fillStyle=sunset;g.fillRect(-314,-156,313,308)
  disc(-105,-59,52,'#fff1bf')
  g.fillStyle=city
  for(let k=0;k<17;k++){
    const h=27+18*Math.cos(k*12.5+5*k)+(index===1?45+35*Math.sin(k*79):0)
    g.fillRect(-314+k*19,40-h,20,h+12)
    g.fillStyle=light
    for(let j=0;j<h-10;j+=12)g.fillRect(-310+k*19,44-h+j,5,7)
    g.fillStyle=city
  }
  if(index===0) {
    fill('M-267 53V-50H-212V53M-201 50V-18Q-187 -59 -157 -67Q-126 -54 -117 -18V52',ink)
    fill('M-273 -50L-239 -129 -208 -50ZM-199 -20Q-180 -87 -157 -75Q-128 -67 -116 -20Z',city)
    for(let j=0;j<3;j++){
      g.fillStyle=light;g.fillRect(-261+16*j,-44,10,22)
    }
    disc(-157,-77,6,ink)
    g.fillStyle='#1c989d';g.fillRect(-315,46,315,108)
    for(let k=0;k<16;k++){
      g.fillStyle=k%2?'#fff8c5':'#8de2ce'
      g.fillRect(-241+88*Math.sin(k*362+t*.7),49+k*6,13+55*(1+Math.cos(k*.87)),3)
    }
    g.translate(0,3*Math.sin(t*4))
    fill('M-275 72Q-237 121 -47 77L-32 58L-39 89Q-177 148 -256 104ZM-199 92L-191 24H-180L-168 100Z',ink)
    disc(-185,18,10,ink)
    fill('M-211 40L-165 26 -171 31 -202 43ZM-232 16L-135 134 -141 134Z',ink)
  } else if(index===1) {
    fill('M-251 148V-15H-237V-52H-224V-86H-213L-206 -136 -199 -86H-188V-52H-175V-15H-158V148Z',ink)
    fill('M-315 151V68L-9 37 0 156Z',ink)
    g.fillStyle=light
    for(let k=0;k<5;k++)g.fillRect(-236+k*14,-6,5,79)
    for(let k=0;k<5;k++)g.fillRect(-282,66+18*k,250,3)
    g.strokeStyle=paper;g.lineWidth=4;g.beginPath();g.moveTo(-287,17);g.quadraticCurveTo(-200,122,0,-27);g.stroke()
  } else {
    fill('M-306 146L-298 -45Q-204 -98 -146 -80V-48Q-41 -66 -1 -20V146Z',city)
    for(let j=0;j<3;j++){
      for(let k=0;k<8;k++){
        const x=-283+k*36,y=11+j*59+Math.cos(k*.77)*12
        g.fillStyle=ink;g.beginPath();g.arc(x,y,12,Math.PI,2*Math.PI);g.lineTo(x+12,y+23);g.lineTo(x-12,y+23);g.fill()
      }
    }
    g.fillStyle=ink;g.fillRect(-314,130,313,24)
  }
  g.restore()
}

export function postcard(f:Frame) {
  const {ctx:g,t}=f
  const index=(f.count-1)%3
  const [place,line,sky,,city]=destinations[index]
  const fly=ease(t/.84)
  if(f.pass==='back') {
    g.save()
    g.translate(500,480)
    g.rotate(-.07)
    g.lineWidth=7
    g.setLineDash([12,20]);g.lineDashOffset=-110*t
    g.strokeStyle='#ffefd9'
    g.stroke(new Path2D('M-1600 430Q-633 562 -521 81 C-394 -448 -26 -271 -206 -116 Q-270 -84 -266 -266 Q-154 -671 338 -243 Q578 31 1465 -667'))
    g.restore()
    return
  }
  g.save()
  g.translate(484+637*(1-fly),480-288*(1-fly)+5*Math.cos(t*2))
  g.rotate(-.09+(1-fly)*1.35)
  const z=.11+.89*fly+.06*Math.sin(fly*Math.PI)
  g.scale(z,z)
  const box=(x:number,y:number,w:number,h:number,c:string)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  box(-340,-182,713,407,ink)
  box(-356,-203,710,404,paper)
  g.strokeStyle=ink;g.lineWidth=7;g.strokeRect(-356,-203,710,404)
  for(let n=0;n<2;n++){
    g.save()
    g.rotate(n*Math.PI)
    for(let k=0;k<23;k++){
      g.save();g.translate(-330+k*29.2,-186);g.transform(1,0,-.6,1,0,0)
      box(0,0,17,11,k%2?'#237498':'#d13750');g.restore()
    }
    g.restore()
  }
  vignette(g,index,t)
  g.strokeStyle=ink;g.lineWidth=4;g.strokeRect(-314,-156,313,308)
  g.font='italic 1000 41px Georgia';g.fillStyle=paper
  g.textAlign='left';g.lineWidth=6
  g.strokeText(place,-297,130,278);g.fillText(place,-297,130,278)
  g.fillStyle=city;g.font='bold 22px Georgia';g.fillText('PAR AVION',23,-116)
  box(23,-102,133,3,city)
  for(let k=0;k<4;k++)box(24,15+k*45,287,2,'#a08a86')
  g.fillStyle=ink;g.font='bold 29px "Microsoft YaHei",sans-serif'
  g.fillText('致屏幕前的你',23,5)
  g.font='bold 27px "Microsoft YaHei",sans-serif';g.fillText(line,23,54,287)
  g.fillStyle='#b32250';g.font='bold italic 37px Georgia';g.fillText('Suzi Q  ♥',151,137)
  box(212,-154,93,108,sky)
  g.strokeStyle=city;g.setLineDash([6,5]);g.lineWidth=4;g.strokeRect(207,-159,103,118);g.setLineDash([])
  g.fillStyle=paper;g.font='bold 58px Georgia';g.fillText('♥',232,-83)
  g.font='bold 17px Georgia';g.fillText('POSTE  02',216,-57)
  if(t>.84){
    const a=ease((t-.84)/.18)
    g.save();g.translate(208,-99);g.rotate(.27);g.scale(3-2*a,3-2*a);g.globalAlpha=.84*a
    g.strokeStyle='#a62242';g.lineWidth=5
    for(const r of [60,51]){g.beginPath();g.arc(0,0,r,0,2*Math.PI);g.stroke()}
    g.fillStyle=g.strokeStyle;g.textAlign='center';g.font='1000 22px Arial'
    g.fillText(place,0,5,88);g.font='bold 16px Georgia';g.fillText('★  0'+(index+1)+'  ★',0,31)
    g.fillText('AIR MAIL',0,-19)
    g.restore()
  }
  g.restore()
  for(let k=0;k<13;k++){
    const wave=(t*.33+k*.41)%1
    const x=480+Math.sin(52*k+wave*.6)*(356+79*Math.sin(k*29)),y=920-wave*954
    g.save();g.translate(x,y);g.rotate(Math.sin(t+k)*.5);g.globalAlpha=fly*Math.sin(wave*Math.PI)
    g.fillStyle=k%2?'#fff3c4':'#ff648e';g.font='bold '+(35+15*Math.sin(k*578))+'px Georgia';g.fillText(k%3?'♥':'✦',0,0)
    g.restore()
  }
}
