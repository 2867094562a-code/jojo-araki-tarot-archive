import type { Frame } from './frame'

type Color = string | CanvasGradient
const tau = Math.PI * 2
const unit = (v:number) => Math.max(0, Math.min(1, v))
const out = (v:number) => 1 - (1 - unit(v)) ** 3
const hash = (i:number) => {
  const a = Math.sin(i * 22.731 + 4.5) * 62533.124
  return a - Math.floor(a)
}
const ink = '#140c25', light = '#fff9cc', sun = '#ffcf48', sky = '#87faff'
const star = 'M0 -1 Q.08 -.04 .78 0 Q.06 .04 0 1 Q-.07 .05 -.78 0 Q-.04 -.08 0 -1Z'
const gem = 'M0 -1L.62 0 0 1 -.62 0Z'

export function phantom(f: Frame): void {
  const {ctx:c, t, count, id, left, top, right, bottom} = f
  const front = f.pass === 'front'
  const span = Math.max(right - 500, 500 - left, bottom - 500, 500 - top)
  const seed = count * 133
  function at(x:number, y:number, a:number, s:number, draw:()=>void) {
    if (Math.abs(s) < .0001) return
    c.save()
    c.translate(x,y)
    c.rotate(a)
    c.scale(s,s)
    draw()
    c.restore()
  }
  function alpha(v:number, draw:()=>void) {
    if (v <= 0) return
    const old = c.globalAlpha
    c.globalAlpha *= unit(v)
    draw()
    c.globalAlpha = old
  }
  function pair(draw:(side:number)=>void) {
    for (const sign of [-1,1]) {
      c.save(); c.scale(sign,1); draw(sign); c.restore()
    }
  }
  function radial(n:number, draw:(k:number)=>void) {
    c.save()
    for (let k=0;k<n;k++) { draw(k); c.rotate(tau/n) }
    c.restore()
  }
  function p(d:string|Path2D, fill:Color|null, edge?:Color, width=3) {
    const path=typeof d==='string'?new Path2D(d):d
    if(fill){c.fillStyle=fill;c.fill(path,'evenodd')}
    if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke(path)}
  }
  function oval(x:number,y:number,w:number,h:number,col:Color,stroke=0) {
    c.beginPath(); c.ellipse(x,y,w,h,0,0,tau)
    if(stroke){c.strokeStyle=col;c.lineWidth=stroke;c.stroke()}
    else{c.fillStyle=col;c.fill()}
  }
  function dot(x:number,y:number,r:number,col:Color,width=0) { oval(x,y,r,r,col,width) }
  function grad(s:number,...colors:string[]) {
    const g=c.createLinearGradient(-s*.39,-s,s*.39,s)
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
    return g
  }
  function glow(x:number,y:number,r:number,color:string) {
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,color); g.addColorStop(.42,color+'69'); g.addColorStop(1,color+'00')
    c.fillStyle=g; c.fillRect(x-r,y-r,2*r,2*r)
  }
  function glint(x:number,y:number,r:number,color=light) {
    at(x,y,.22,r,()=>{glow(0,0,1.46,color);p(star,'#fff')})
  }
  const gilt=(r:number)=>grad(r,'#8b4026','#ffdf69','#fffbc1','#ad5734','#ffc14a','#fff9bb','#9e4325')
  const steel=(r:number)=>grad(r,'#32254b','#9aa4c7','#f4ffff','#433762','#9f91b3','#f9fcff','#3b375b')
  function wave(age:number,col:string,flat=1,speed=.94) {
    if(age<0||age>=speed)return
    const u=age/speed, d=32+1.65*span*(1-(1-u)**1.64)
    alpha((1-u)**1.33,()=>{
      oval(0,0,d,d*flat,col+'77',46*(1-u)+2)
      oval(0,0,d,d*flat,light,6*(1-u)+2)
      oval(0,0,d*.95,d*.95*flat,col,4)
      at(0,0,0,1,()=>{
        c.scale(1,flat);c.rotate(-u)
        radial(9,()=>{c.beginPath();c.arc(0,0,d+22,.07,.39);c.strokeStyle=col;c.lineWidth=7;c.stroke()})
      })
    })
  }
  function sparks(age:number,col:string,stone=false) {
    if(age<0||age>1.87)return
    for(let j=0;j<63;j++){
      const v=unit((age-hash(j+seed)*.19)/(.53+hash(j+6)*1.1))
      if(!v||v===1)continue
      const a=j*2.39996+hash(seed+j)*.35
      const d=(126+span*1.1*hash(j+42))*(1-(1-v)**2.5)
      const shard=stone&&j%3===0
      const x=d*Math.cos(a),y=d*Math.sin(a)+(shard?582:112)*v*v
      alpha(1-out((v-.49)/.51),()=>at(x,y,a+(shard?v*7:0),.36+hash(j+55)+v,()=>{
        if(shard){
          p('M-24 -8L6 -20 21 2 6 19 -17 12Z',steel(22),ink,3)
          p('M-22 -8L5 -18 14 -5 -1 -9Z',col)
        }else if(j%5===0)glint(0,0,17,col)
        else p('M-52 0L0 -3 14 0 0 3Z',j%2?col:light)
      }))
    }
  }
  function rift(age:number,col:string) {
    if(age<0)return
    at(0,0,.15,out(age/.21),()=>radial(14,i=>{
      at(0,0,hash(i)*.23,.52+hash(i+seed),()=>{
        const path='M0 0L104 -23 143 -2 181 -8 245 20 284 9 438 31 655 -13M143 -2L154 39 239 112M245 20L263 62 330 103M438 31L493 107'
        p(path,null,ink,7);p(path,null,col,2.6)
        p('M0 0L121 -20 71 3 95 11Z',light)
      })
    }))
  }
  function lightning(size:number,age:number,col:string) {
    at(0,0,age*1.73,size,()=>radial(9,i=>{
      at(0,0,.21*hash(i),.84+.2*Math.sin(age*12+i),()=>{
        const bolt='M61 -9L135 3 116 -17 181 -20 169 -29 275 -8 196 -11 210 -2 154 -2 172 16Z'
        p(bolt,col,'#c5322a',1.6)
        p('M100 -5L145 7 132 -10 185 -14 178 -23 249 -10 184 -18 193 -9 142 -7 154 12Z',light)
      })
    }))
  }

  // The crimson fist is drawn front-on. Its four knuckles, curling thumb and
  // the smaller wrist are foreshortened independently from the energy ring.
  function fist(red:boolean) {
    const skin=red?grad(90,'#ffed87','#ff9d31','#e8153c','#850c3c','#f74e21'):grad(90,'#fff3bd','#f5b770','#ac5263','#ffc27f')
    const shadow=red?'#751336':'#8f454d'
    p('M-104 23L-89 -38 -25 -73 74 -46 99 -8 77 49 12 84 -75 61Z',skin,ink,6)
    p('M-76 22L-61 55 17 73 65 37 91 10 66 -5Z',shadow,ink,3)
    for(let i=3;i>=0;i--){
      at(-66+45*i,[-22,-32,-26,-12][i],.04+i*.06,[1,1.11,.96,.82][i],()=>{
        p('M-25 -19Q-26 -39 -8 -42L10 -40Q22 -37 23 -20L25 14 18 42Q9 55 -13 48L-24 28Z',skin,ink,4)
        p('M-20 -22Q-18 -38 -5 -38L9 -36 17 -26 -3 -24 -17 -10Z','#fff3ae')
        p('M13 -17L22 4 16 36Q5 47 -11 40L5 25Z',shadow)
        p('M-21 15Q-8 7 13 14M-14 19L0 17M-12 32L13 30',null,ink,1.7)
        p('M-17 -10L-10 5M-10 -12L-5 1M-4 -13L0 -4',null,shadow,1.3)
      })
    }
    p('M-88 -22Q-119 -13 -99 29L-63 68 1 75Q34 70 27 45L13 34 -30 30 -57 16Z',skin,ink,5)
    p('M-95 -7L-79 -5 -54 24 -32 35 -56 33Z',light)
    p('M-97 21L-61 48 -11 62 16 54 11 67 -57 64Z',shadow)
    p('M-39 32L-49 49 -45 60M-30 37L-34 46M-13 39L6 40Q21 46 16 58L-8 58Z',null,ink,2)
    if(red)glint(-69,-48,24)
  }
  function jonathan() {
    const u=t-.81, k=unit(t/.81), size=.44+2.66*k**3
    if(!front) {
      at(0,0,-t*.35,.73+.27*k,()=>{
        glow(0,0,603,'#fa1838')
        radial(32,i=>{
          at(0,0,0,.7+.3*hash(i),()=>{
            p('M-61 -33L-33 -288 -61 -252 -8 -630 4 -334 32 -432 57 -131Z','#e11b28b8','#a20a3b',2)
            p('M-44 -73L-12 -274 -24 -265 -6 -408 9 -206 22 -255 25 -41Z',i%2?'#ffbd27':'#ff7430')
          })
        })
      })
      return
    }
    alpha(1-out((u-.71)/1.21),()=>{
      lightning(.51+1.12*k,t,sun)
      at(154*(1-k),-84*(1-k),-.37+.46*k+Math.sin(t*5)*.04,size-.52*out(u/.42),()=>fist(true))
      at(0,0,t*.84,size,()=>radial(5,()=>p('M-58 -73Q1 -123 87 -49Q-5 -110 -58 -73Z',light)))
    })
    wave(u,'#ff324a');wave(u-.16,sun,.53);wave(u-.38,'#ff5031')
    alpha(1-out((u-.1)/.61),()=>rift(u,sun))
    sparks(u,sun);sparks(u-.48,'#ff4527')
  }
  function zeppeli() {
    const u=t-1.02, press=Math.sin(Math.PI*unit((t-.80)/.22)), soar=Math.sin(Math.PI*unit(u/1.18))
    if(!front) {
      at(0,116,0,out(t/.28),()=>{
        for(let i=0;i<8;i++) {
          const x=i*86-344, side=i<4?-1:1, v=unit(u/(1.29-.4*hash(i)))
          const dy=(j:number)=>Math.sin(j*2.69)*28
          at(x+side*(184+hash(i)*119)*out(v),975*v*v-165*v,side*v*(.37+hash(i)),1,()=>{
            const z=dy(i),w=dy(i+1)
            p('M0 0H86L'+(100+w)+' 52 86 114 98 166H12L0 114 '+(14+z)+' 52Z',grad(189,'#bfd7cc','#77899b','#525275','#292944'),ink,4)
            p('M0 0H86L'+(100+w)+' 52 86 25 45 55 '+(14+z)+' 52Z','#c3ddd3')
            p('M0 0L22 -31H108L86 0Z','#e3ebc9',ink,3)
            p('M25 77L52 53 36 97 74 146 34 121Z','#24244666')
          })
        }
        wave(u,sun,.37)
        alpha(1-out((u-.3)/.83),()=>rift(u,'#bbffec'))
        sparks(u,sun,true)
      })
      return
    }
    alpha(1-out((t-2.02)/.89),()=>at(0,23-161*soar,soar*.13,out(t/.23)*(1+.34*soar),()=>{
      c.translate(0,72*press);c.scale(1+.18*press,1-.82*press)
      const leaf=grad(102,'#f4ff9e','#b6e945','#48a953','#13675b')
      pair(()=>{
        at(113,25,-.34-.8*soar,1,()=>{
          p('M-42 -4Q54 -96 79 -32Q108 16 33 40L12 59 60 66 -25 69Z',leaf,ink,6)
          p('M11 12L56 -24 23 15 10 47',null,'#18604e',6)
          dot(45,-31,9,'#39764a')
        })
      })
      p('M-116 -14Q-164 -78 -104 -108Q-56 -123 -32 -94Q0 -100 32 -94Q56 -123 104 -108Q164 -78 116 -14Q132 58 57 82Q0 94 -57 82Q-132 58 -116 -14Z',leaf,ink,6)
      p('M-101 -2Q0 21 101 -2Q92 89 0 82Q-92 89 -101 -2Z','#fff2af',ink,4)
      pair(()=>{
        dot(79,-71,36,ink);dot(79,-71,30,sun)
        oval(75,-71,25,13,ink);dot(65,-79,7,'#fff');dot(21,-27,4,ink)
        p('M81 11Q60 55 82 74L68 88 88 84 105 93 108 82 127 81 105 67 112 18Z',leaf,ink,4)
        dot(68,89,6,'#dbfb76');dot(105,93,6,'#dbfb76')
        p('M40 -48L27 -61 14 -50Z','#3c9448')
      })
      p('M-64 5Q0 29 64 5Q0 55 -64 5Z','#c86658')
    }))
    if(t<1.19)at(0,-535+485*unit((t-.35)/.51)**3-478*out((t-.93)/.26),.04,1.52,()=>{
      p('M-53 -285L-93 0H76L49 -285Z',grad(135,'#4a2843','#fcf6b9','#fff'),ink,5)
      p('M-88 -81L78 -76 74 -35 -89 -49Z',gilt(66),ink,4)
      fist(false)
    })
    at(0,117,0,1,()=>{
      wave(t-.86,'#aaffcd',.45)
    })
    alpha(out(u/.14)*(1-out((u-.74)/.64)),()=>at(4,276-75*out(u/.35),-.12,1.16-.16*out(u/.29),()=>{
      c.font='italic 1000 86px "Yu Gothic","Microsoft YaHei",sans-serif'; c.textAlign='center'
      c.lineWidth=14;c.strokeStyle=ink;c.strokeText('メメタァ',0,0)
      c.fillStyle=light;c.fillText('メメタァ',0,0)
    }))
  }
  function tonpetty() {
    const u=t-1.2, open=out((t-.25)/.91)
    if(!front) {
      at(0,0,t*.23,.68+.32*open,()=>{
        glow(0,0,615,'#7739ff')
        const brass=gilt(365)
        dot(0,0,335,'#27104fb8')
        for(const r of [237,245,319,335,415])dot(0,0,r,brass,r===335?8:3)
        radial(24,i=>{
          p('M0 -410Q47 -303 0 -260Q-47 -303 0 -410Z',i%2?'#7920a2':'#46247f',brass,4)
          p('M0 -390L12 -345 0 -312 -12 -345Z',sky)
          dot(0,-286,6,light)
        })
        at(0,0,-t*.58,1,()=>radial(48,i=>{
          c.fillStyle=light;c.fillRect(-1,-231,3,i%4?11:25)
        }))
      })
      return
    }
    wave(u,'#dc95ff');wave(u-.16,sun)
    at(0,0,0,.85+.15*open,()=>{
      const eye='M-297 0Q-3 -256 297 0Q15 266 -297 0Z'
      const brass=gilt(197)
      c.save(); c.scale(1,.04+.96*open)
      p(eye,null,ink,34);p(eye,grad(128,'#8d6dad','#fffbe9','#f0d4ff'),brass,17)
      c.clip(new Path2D(eye))
      at(82*Math.sin(4*t)*(1-open),0,t*.22,.81+.19*open+.09*Math.sin(u*4),()=>{
        dot(0,0,122,ink); dot(0,0,114,grad(103,'#392571','#4246d7','#42edff'))
        radial(64,i=>p('M-2 -110L3 -104 1 -57Z',i%3?'#8ffaff':'#fddc8d'))
        dot(0,0,82,brass,5);dot(0,0,74,ink)
        at(0,0,-t*.22,39+32*out(u/.32),()=>{
          p(gem,brass);p('M0 -.62L.32 0 0 .62 -.32 0Z','#41114e')
          p(star,light)
        })
        dot(-54,-53,18,'#fff');dot(-28,-71,6,'#fff')
      })
      c.restore()
      pair(()=>{
        p('M32 -143Q212 -149 357 -39L284 -60 300 -45Z',brass,ink,3)
        at(312,0,0,31,()=>p(gem,sky,ink,.13))
      })
      glint(204,-75,39+13*Math.cos(t*5))
    })
    alpha(out(u/.28),()=>{
      const fortune=['你会跨过这道门','勇气会先于恐惧抵达','新的旅伴正在靠近'][(count-1)%3]
      at(0,168+36*out(u/.37),-.038,1,()=>{
        p('M-278 -37L287 -42 254 1 277 39 -286 34 -260 -4Z','#1c1238',gilt(50),5)
        c.font='900 44px "Microsoft YaHei",sans-serif';c.textAlign='center';c.textBaseline='middle'
        c.fillStyle=light;c.fillText(fortune,0,0,465)
      })
    })
    sparks(u,sky)
  }
  function erina() {
    const u=t-1.08
    const petal='M0 26C-61 4 -24 -46 -2 -21C16 -51 40 4 0 26Z'
    const pink=grad(31,'#fff7f1','#ffc4da','#df568f')
    function flower(){
      radial(7,()=>at(0,-24,0,.93,()=>p(petal,pink,'#8d416d',1.6)))
      dot(0,0,14,sun);dot(-4,-4,6,light)
    }
    if(!front){
      at(0,0,.09*(1-out(t/.75)),out(t/.52),()=>{
        const gold=gilt(321)
        glow(0,0,520,'#96faff')
        oval(0,0,271,343,ink,48)
        oval(0,0,271,343,gold,36)
        oval(0,0,271,343,'#713e57',4)
        for(let i=0;i<46;i++){
          const a=i*tau/46
          dot(271*Math.cos(a),343*Math.sin(a),5,light)
        }
        oval(0,0,251,322,grad(310,'#fff7d3','#81f4ed','#419bd5','#144f98','#ebbef2'))
        p('M-206 -67L5 -284 60 -257 -228 20Z M-235 63L91 -254 107 -233 -229 92Z','#ffffff63')
        pair(()=>{
          p('M0 -336Q46 -443 96 -381Q136 -327 68 -314Q241 -343 217 -193L190 -232Q166 -196 130 -240Q207 -212 145 -285L0 -303Z',gold,ink,4)
          at(117,-304,.22,.93,flower);at(201,232,.45,1.22,flower)
          at(144,288,.12,.74,flower)
        })
        at(0,-354,0,1.15,flower)
      })
      return
    }
    for(let i=0;i<4;i++)wave(u-i*.18,i%2?sky:'#ffddfd',.52,1.24)
    for(let i=0;i<46;i++){
      const a=t*.86+i*2.4,d=(115+span*.83*hash(i))*out(t/.7)
      const x=d*Math.cos(a),y=d*Math.sin(a)*.67+53*Math.sin(i+3*t)
      if(i%4===0)glint(x,y,14+9*Math.sin(t*5+i),'#ffeaff')
      else at(x,y,a+t,.36+hash(seed+i)*.93,()=>{
        c.scale(.22+.78*Math.abs(Math.cos(a*2)),1);p(petal,pink,'#fff4ef',1.8)
      })
    }
    const fall=unit(t/1.08)
    at(138*Math.sin(fall*tau)*(1-fall),-378*(1-fall**1.7)+42*out(u/.8),-1.5+t*1.27,1.15+1.48*fall,()=>{
      p(petal,pink,light,1.5)
      p('M-1 22Q-15 3 -16 -16M0 22Q12 2 11 -15',null,'#dc6e95',.8)
    })
    for(let i=0;i<30;i++){
      const v=unit(u/(.78+.56*hash(i)))
      if(v>0&&v<1) {
        const x=(hash(41+i)-.5)*750*v,y=-565*v*(1-v)*(1+hash(i))+159*v*v
        oval(x,y,6,12,sky);dot(x-1,y-5,3,'#fff')
      }
    }
  }
  function bruford() {
    const age=t-1.15, sweep=out((t-.86)/.43)
    if(!front) {
      const silver=steel(134)
      for(let i=0;i<12;i++){
        const a=i*.53+.9*sweep
        at(0,0,a,out((t-.015*i)/.63),()=>{
          const b=81*Math.sin(t*4+i)
          const line='M1130 -325C476 -343 483 '+b+' 264 -10Q136 -38 67 -3'
          p(line,null,ink,38);p(line,null,'#533366',27)
          p(line,null,silver,5)
          p('M899 -360Q652 -355 443 -58',null,'#a763b6',2)
        })
      }
      return
    }
    at(0,0,-.67,1,()=>{
      if(age>=0){
        const gap=out(age/.56)
        at(0,0,0,gap,()=>{
          p('M-2000 0L-260 -52 16 -29 208 -63 2000 0 272 41 106 25 -180 53Z',ink,'#fff',6)
          p('M-1800 0L-197 -10 202 -30 1900 0 143 6 -80 24Z','#ee68fc')
          p('M-1600 0H1570',null,light,5)
          pair(()=>p('M142 0L209 -59 267 -62 387 -203M-107 0L-64 59 63 119 51 154 119 267',null,'#ecbcff',4))
        })
      }
      const reach=out(t/.57)
      alpha(1-out((age-.14)/.46),()=>at(-298+743*sweep,-428*(1-reach)+244*sweep,-.6+1.47*sweep,reach*(1+.52*sweep),()=>{
        const gold=gilt(94)
        // Locks of hair take the weight of the hilt as the blade swings.
        for(let j=-2;j<=2;j++) {
          const w=j*35+Math.sin(6*t+j)*22
          const strand='M-1491 '+(w*4)+' C-801 '+(-w*5)+' -705 '+(560+w)+' -394 '+w+' Q-301 '+(-240+w)+' -102 -11'
          p(strand,null,ink,30)
          p(strand,null,'#622b58',21)
          p(strand,null,'#be7b9b',4)
        }
        p('M-179 -18H-23V18H-179Z','#4c1d41',ink,6)
        for(let i=0;i<7;i++)p('M'+(-169+i*18)+' -15l15 30',null,gold,6)
        for(let i=0;i<3;i++)at(-144+29*i,0,0,1,()=>{
          const grip='M-17 -33Q36 -28 -5 33'
          p(grip,null,ink,23);p(grip,null,'#783565',15);p(grip,null,'#e493ad',3)
        })
        dot(-186,0,28,gold);dot(-186,0,16,'#a1274f')
        p('M0 -37L455 -21 616 0 455 21 0 37Z',steel(50),ink,8)
        p('M0 0H610L464 15 14 31Z','#436384')
        p('M20 -31L450 -16 593 -2 72 -10Z','#f4ffff')
        p('M-62 -119L5 -91 41 -38 36 0 41 38 5 91 -62 119 -12 54 -33 0 -12 -54Z',gold,ink,6)
        dot(0,0,30,ink);dot(0,0,24,gold);dot(0,0,16,'#ee314c')
        c.font='italic bold 27px Georgia';c.fillStyle=ink;c.fillText('PLUCK',65,-2)
        glint(579,0,44+16*Math.sin(t*7),sky)
      }))
      if(age>=-.12)at(-854+1708*unit((age+.12)/.23),0,0,1,()=>glint(0,0,121,sky))
    })
    sparks(age,'#ff9dfe',true)
  }
  function tarkus() {
    const broken=count%2===0, age=t-(broken?1.07:.74)
    const snap=broken?out(age/.62):0
    const lock=broken?1:unit(t/.74)**2
    const steelRim=steel(162),gold=gilt(142)
    const pull=(1-lock)*span*.95+snap*span*.91
    const shake=Math.sin(t*67)*(broken?unit(t/1.07):1-lock)*5
    if(!front){
      pair(()=>at(0,0,.11*lock,1,()=>{
        for(let i=0;i<span/74+3;i++){
          const x=154+i*83+pull
          at(x,shake+Math.sin(i*.42+t*5)*16+(1-lock)*i*24+snap*12*i,i%2?-.14:.18,1,()=>{
            const w=i%2?16:33
            oval(0,0,54,w,ink,30);oval(0,0,54,w,steel(44),20)
            p('M-45 -13Q-20 '+(-w-8)+' 31 '+(-w+1),null,light,3)
          })
        }
      }))
      return
    }
    pair(()=>{
      at(pull,shake+snap*117,-snap*1.13,1,()=>{
        p('M0 -184C259 -189 278 194 0 189V121C157 132 150 -126 0 -119Z',steelRim,ink,9)
        p('M4 -152C197 -160 223 152 5 154',null,ink,7)
        for(let i=-2;i<=2;i++){
          at(0,0,i*.57,1,()=>{
            p('M154 -20L249 0 155 20Z',gold,ink,6)
            p('M160 -14L221 -1 160 3Z',light)
            dot(145,0,18,ink);dot(145,0,12,gold)
          })
        }
        p('M0 -208H65L77 -135 55 -103H0Z M0 104H54L78 156 56 209H0Z',gold,ink,7)
        dot(33,-153,12,ink);dot(30,157,12,ink)
      })
    })
    if(!broken||age<.39) {
      at(0,-390+228*lock-821*snap,snap*3,lock,()=>{
        p('M-33 -90H33V31L0 64 -33 31Z',steel(100),ink,5)
        p('M-58 -103H58V-73H-58Z',gold,ink,5)
        dot(0,0,21,ink);dot(0,0,14,'#ff332a')
      })
    }
    if(age>=0){
      wave(age,sun,1,.68);sparks(age,sun,broken)
      if(broken)alpha(1-out((age-.23)/1.15),()=>rift(age,'#ffae36'))
      else glint(0,-160,58+12*Math.cos(age*5))
    }
  }
  c.save()
  try {
    c.translate(500,500)
    c.lineCap='round';c.lineJoin='round'
    switch(id) {
      case 'jonathan': jonathan(); break
      case 'zeppeli': zeppeli(); break
      case 'tonpetty': tonpetty(); break
      case 'erina': erina(); break
      case 'bruford': bruford(); break
      case 'tarkus': tarkus(); break
    }
  } finally { c.restore() }
}
