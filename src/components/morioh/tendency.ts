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

export function tendency(f: Frame): void {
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

  function arcBolt(x:number,y:number,xx:number,yy:number,phase:number) {
    const bolt=new Path2D()
    bolt.moveTo(x,y)
    for(let i=1;i<15;i++){
      const u=i/15,w=Math.sin(u*Math.PI)
      const k=Math.sin(i*16+phase+t*18)*21*w
      const a=x+(xx-x)*u+k, b=y+(yy-y)*u+Math.sin(i*11+t*24+phase)*32*w
      bolt.lineTo(a,b)
      if(i%5===0){bolt.lineTo(a+22,b+13);bolt.lineTo(a+33,b+35);bolt.moveTo(a,b)}
    }
    bolt.lineTo(xx,yy)
    p(bolt,null,'#ff73295f',22);p(bolt,null,sun,8);p(bolt,null,light,3.2)
  }
  function clacker(x:number,y:number,s:number,a:number) {
    at(x,y,a,s,()=>{
      glow(0,0,140,'#ffbf2d')
      const sphere=c.createRadialGradient(-22,-27,3,3,3,92)
      ;['#fffff9','#a7ffff','#668dba','#24364d','#151d39','#6077ad','#f5f1db'].forEach((v,i)=>sphere.addColorStop(i/6,v))
      dot(0,0,80,ink);dot(0,0,74,sphere)
      p('M-68 -17Q-42 -58 22 -54Q-17 -78 -51 -45Z','#fff')
      p('M-53 24Q-16 81 52 30Q37 63 -7 64Z','#81cffa99')
      p('M-33 63Q-90 -8 -34 -61M-21 67Q-74 -8 -23 -67',null,'#2c3056',3.5)
      p('M-28 66Q-83 -8 -29 -65',null,'#fff5aa',3)
      at(24,14,.03,1,()=>{
        const star5='M0 -38L9 -12 36 -11 14 6 21 31 0 16 -22 31 -14 5 -36 -12 -9 -12Z'
        p(star5,gilt(34),ink,3)
        p('M0 -32V0L10 -10Z M-31 -10L0 0 -13 3Z M0 0L19 27 1 14Z','#fffbba')
      })
      at(-2,-67,0,1,()=>{
        oval(0,0,16,10,ink);oval(0,0,12,7,gilt(7),5)
      })
      glint(-44,-45,29)
    })
  }
  function joseph() {
    const age=t-.88, wind=unit(t/.88), sling=wind**3
    const hit=Math.exp(-((age*6)**2))
    const arrive=out((age-.04)/.42)
    const angle=-7.13+6.88*wind+arrive*.08+.14*Math.sin(3*t)
    if(!front) {
      at(0,0,angle,1,()=>{
        glow(0,0,408,'#ff9836')
        for(let i=0;i<10;i++){
          const r=160+12*i+100*sling
          c.beginPath();c.ellipse(0,0,r,r*.76,.26,.04+i*.21,2.17+i*.21)
          c.lineWidth=i%3?2:8;c.strokeStyle=i%2?'#ffb430aa':'#fff9c5';c.stroke()
        }
        pair(()=>{
          const rope=new Path2D('M-382 -41Q-227 198 0 -58Q252 -292 391 5')
          p(rope,null,ink,15);p(rope,null,gilt(122),8)
          arcBolt(-365,-39,373,20,2)
        })
      })
      return
    }
    at(0,0,angle,1,()=>{
      pair(sign=>{
        const x=167+114*sling+72*arrive,y=49+43*Math.sin(t*6)*sign
        const scale=.41+.54*wind+1.24*hit
        const ring=new Path2D()
        ring.moveTo(-36,-134);ring.quadraticCurveTo(77,-200+92*arrive,x,y)
        ring.quadraticCurveTo(x+102,y+88,x-81,y+151)
        p(ring,null,ink,16);p(ring,null,'#a45732',10);p(ring,null,light,2)
        c.save();c.setLineDash([3,8]);p(ring,null,sun,8);c.restore()
        arcBolt(-36,-134,x,y,sign)
        clacker(x-79,y+150,.67*scale,3-t*5)
        clacker(x,y,scale,sign*.43+t*4)
      })
    })
    wave(age,sun,.94);wave(age-.11,sky,.42);sparks(age,sun)
    const next=['「你怎么知道的？！」','「我偏不说这句话！」','「再点一下试试？」','「这也在你的计划中吗？」','「这次我可没出声！」']
    const v=out((t-1.10)/.19)
    at(0,-18,-.059,v+.11*Math.sin(v*Math.PI),()=>{
      const speech='M-353 -82L-210 -101 -228 -136 24 -114 237 -141 215 -107 378 -79 325 -23 361 56 174 70 202 123 57 82 -284 111 -261 74 -380 46 -308 5Z'
      p(speech,grad(126,'#fffeac','#fffef2','#ffda69'),ink,13)
      p('M-221 -124H203L183 -52H-203Z',ink)
      c.textAlign='center';c.textBaseline='middle'
      c.font='900 43px "Microsoft YaHei",sans-serif'
      c.fillStyle=light;c.fillText('你的下一句话是',-4,-87)
      c.font='italic 1000 59px "Microsoft YaHei",sans-serif'
      c.fillStyle='#ff8724';c.fillText(next[(count-1)%next.length],4,17,607)
      c.fillStyle=ink;c.fillText(next[(count-1)%next.length],0,11,607)
      glint(287,-93,46)
    })
  }

  // Build a ribbon from a centreline and its local normal. The two selvages,
  // weave and warp threads follow the same curve all the way to the camera.
  function scarf(curve:(u:number)=>[number,number],width:number,n:number,side:number) {
    const cross: Array<(k:number)=>[number,number]> = []
    for(let i=0;i<=n;i++){
      const v=i/n, [x,y]=curve(v), [dx,dy]=curve(v+.001)
      const a=Math.atan2(dy-y,dx-x)
      const r=width*(.78+.2*Math.cos(7*v+side*t*2))
      cross.push(k=>[x-r*k*Math.sin(a),y+r*k*Math.cos(a)])
    }
    function band(a:number,b:number) {
      const line=new Path2D()
      for(let i=0;i<=n;i++)line.lineTo(...cross[i](a))
      for(let i=n;i>=0;i--)line.lineTo(...cross[i](b))
      line.closePath();return line
    }
    p(band(-1,1),grad(230,'#362753','#82436e','#ef8eaa','#713978','#271d52'),ink,8)
    for(const e of [-1,1]){
      p(band(.94*e,.87*e),'#fff4cc')
      p(band(.77*e,.69*e),'#e5ad6d')
      p(band(.51*e,.43*e),'#380e4d')
    }
    const weave=new Path2D()
    for(let i=1;i<n-1;i+=2) {
      weave.moveTo(...cross[i-1](0));weave.lineTo(...cross[i](-.58))
      weave.lineTo(...cross[i+1](0));weave.lineTo(...cross[i](.58));weave.closePath()
    }
    p(weave,'#f5d7a46b','#ffdfa0',2)
    for(let i=1;i<n;i+=2) {
      const [x,y]=cross[i](0);dot(x,y,3,light)
    }
    const ends = n===28 ? [0,n] : [0]
    for (const end of ends) {
      const sign=end===0?-1:1
      const [x0,y0]=curve(end/n), [x1,y1]=curve(end/n+sign*.005)
      const a=Math.atan2(y1-y0,x1-x0)
      for(let j=-6;j<=6;j++){
        const [x,y]=cross[end](j/7)
        at(x,y,a+j*.026+.09*Math.sin(6*t+j),1,()=>{
          const l=16+4*Math.cos(j)+.32*width
          p('M0 -3Q18 -1 '+l+' 0L1 3Z',j%2?'#ffd698':'#df88bb',ink,1.3)
          dot(l,0,3,light)
        })
      }
    }
  }
  function lisa() {
    const age=t-1.13, v=out(t/.75), grip=out((t-.36)/.77)
    const pulse=Math.exp(-((age*5)**2))
    if(!front) {
      glow(0,0,573,'#ff3164')
      at(0,0,.52*t,1,()=>radial(12,i=>{
        at(0,0,0,.79+.18*Math.cos(i+t),()=>p('M0 -136L-13 -325 0 -794 11 -325Z','#fff0ac83'))
      }))
      pair(sign=>{
        const shift=(1-grip)*(span+239)
        scarf(q=>{
          const a=q*3.85-1.89
          return [shift+Math.cos(a)*(361+68*Math.sin(t*3+sign))+58, Math.sin(a)*356+sign*43*Math.sin(6*q+t*3)]
        },81+31*grip,28,sign)
      })
      return
    }
    at(0,0,-.32*(1-v)+.058*Math.sin(t*4),v*(1+.22*pulse),()=>{
      const gold=gilt(196)
      const d='M0 -207L104 -148 158 -73 141 79 61 164 0 199 -78 146 -146 77 -155 -54 -108 -149Z'
      p(d,null,ink,32);p(d,grad(184,'#ff7a78','#f70f52','#8c082d','#ff2442'),gold,20)
      p('M0 -199L-67 -86 -102 -143Z M-145 -43L-64 -85 -53 51 -145 72Z M98 -138L53 -96 148 -67Z','#ffafb0')
      p('M0 -192L61 -87 -62 -87Z M-142 72L-50 58 0 181Z M56 -85L144 -64 130 75 54 52Z','#820733')
      p('M-52 57L53 53 0 186Z M-63 -84L54 -84 1 -23Z','#f90038')
      p('M-67 -83L53 -88 58 58 -51 60Z',grad(83,'#fff3cf','#ff5172','#c30038','#ff421f'), '#ffc192',3)
      p('M-67 -83L-15 -82 -54 37Z M57 61L25 65 57 2Z','#ffddbf')
      glint(-65,-76,48+56*pulse,'#ffeecc')
      at(0,-198,0,1,()=>{
        dot(0,0,24,ink);dot(0,0,18,gold);dot(0,0,9,'#df2c49')
      })
    })
    pair(sign=>{
      const lift=(1-grip)*(span+186)
      scarf(q=>[q*(span+418)-205,sign*(lift+129+93*q+94*Math.sin(q*6+t+sign))],56,36,sign)
    })
    alpha(1-out((age-.07)/.39),()=>at(0,0,.24,1,()=>{
      const r=282-73*grip
      dot(0,0,r,'#fffba7',3)
      radial(4,()=>p('M0 -346V-199M-18 -276H18',null,light,5))
    }))
    wave(age,'#ff4267');sparks(age,'#ffecba')
    alpha(pulse,()=>at(0,0,-.47,1,()=>{
      p('M-1900 -55L0 -13 1900 -58V54L0 15 -1900 47Z','#ffc7a6ac')
      p('M-1900 -11H1900V11H-1900Z',light)
      glint(0,0,211,'#ff5677')
    }))
  }

  // Eight pairs of articulated ribs extend past the viewport. On the second
  // activation their hooked tips spring back out from the same locked pose.
  function santana() {
    const opened=count%2===0, age=t-.98
    const retreat=opened?out(age/.76):0
    const squeeze=opened?1:unit(t/.98)**2
    const lock=out((t-.51)/.47)
    const recoil=age<0?0:Math.sin(age*24)*Math.exp(-age*4)
    if(!front) {
      const r=312-215*squeeze+402*retreat
      const aperture=c.createRadialGradient(0,0,r*.42,0,0,r+371)
      aperture.addColorStop(0,'#a5103e00');aperture.addColorStop(.52,'#6b123b96');aperture.addColorStop(1,'#190d23ed')
      c.fillStyle=aperture;c.fillRect(left-500,top-500,right-left,bottom-top)
      pair(sign=>{
        for(let i=-6;i<=6;i++){
          const drift=21*Math.sin(3*t+.5*i)
          const gap=(1-squeeze)*281+retreat*328
          at(366+gap+drift,101*i,-.14*Math.sin(i+sign),.95,()=>{
            p('M-81 -50Q-20 -81 22 -33L114 -64 142 3 82 64 13 43 -21 71 -96 15Z',grad(66,'#e8ac7e','#ba4c4b','#6b2353','#df7849'),ink,8)
            p('M-59 -23Q-33 -59 14 -13L64 -16 45 15 -16 38 -67 12Z','#32162a',ink,4)
            p('M-60 -34L-26 -55 51 -27 14 -28Z','#ffe3a2')
          })
        }
      })
      return
    }
    function rib(i:number,sign:number,vertical=false){
      const flank=Math.abs(i), s=hash(i+15+sign*11)
      const grip=squeeze*(.56+.44*lock)
      const d=1-grip+retreat
      const offset=(vertical?bottom-500:Math.max(500-left,right-500))*.53
      const reach=27+flank*17+d*(offset+60*s)+18*recoil
      const pitch=(i*-.066-.15*sign)+.54*d+sign*.036*Math.sin(4*t+s)
      at(reach,i*128+sign*33+9*Math.sin(5*t+i),pitch,1.03-.039*flank,()=>{
        const bone=grad(122,'#a7363a','#e3a16b','#fff4c5','#e5ad86','#843040','#3c1735')
        const hull='M0 0C71 -80 166 -101 243 -97Q322 -90 367 -72L425 -89 485 -56Q619 -87 711 -55L1650 -97V61L737 42Q626 59 493 27L426 52 365 31Q274 7 192 -11Q133 -23 0 0Z'
        p(hull,bone,ink,8)
        p('M17 -6Q168 -129 352 -74C222 -96 192 -59 166 -47Q113 -59 17 -6Z','#fff3cd')
        p('M239 -13Q270 -42 399 -26L460 -42 418 4 473 10 425 36 367 21Z','#7b3444')
        p('M101 -32Q213 -42 258 -18M161 -57Q284 -71 342 -44M403 -35L440 -54 457 -40M262 -41L299 -34',null,'#ab5c52',3)
        p('M86 -33Q45 -9 0 0L86 -12 117 -21Z','#f78c61')
        p('M322 -72L357 -97 418 -90 383 -66 371 -28 388 37 342 14 354 -13Z',grad(102,'#ffeab1','#b6745b','#742a41'),ink,5)
        p('M362 -74L373 -53 367 -21 358 -44Z','#fff0b7')
        for(let k=0;k<8;k++){
          const x=180+k*9
          p('M'+x+' -15l11 -16',null,'#843e46',2)
        }
        p('M431 -72Q458 -51 504 -53L842 -86 1400 -65 534 -35Z','#fff1c5')
        p('M500 2Q641 12 718 -8L1100 24 619 36Z','#80415b')
        if(i===0||i===-1)glint(78,-28,22+9*Math.sin(t*9),'#ff9166')
      })
    }
    // Behind the near ribs, another two sets fold in from the top and bottom.
    at(0,0,Math.PI/2,.91,()=>pair(sign=>{
      for(let i=-1;i<=1;i++)at(134,0,0,1,()=>rib(i,sign,true))
    }))
    pair(sign=>{
      for(let k=4;k>=0;k--){
        rib(k,sign);if(k)rib(-k,sign)
      }
    })
    wave(age,'#ff735d',.91)
    if(opened) {
      sparks(age,'#ffbf73',true)
      alpha(1-out((age-.15)/.93),()=>{
        if(age<0)return
        at(0,0,.13,out(age/.16),()=>radial(9,i=>{
          at(0,0,.17,.66+.51*hash(i),()=>p('M0 0L142 -15 193 10 301 -38 355 -22 660 -58 349 -14 302 -24 200 24 146 -7Z',light,ink,2))
        }))
      })
    } else {
      alpha(out(age/.18),()=>pair(()=>{
        for(let k=-2;k<=2;k++){
          at(48+Math.abs(k)*14,128*k-36,.17*k,.86,()=>{
            p('M-17 -16Q-55 -68 -61 -115M-11 -18L8 -81 -19 -117M-20 -20L-76 -74',null,'#2a091d',5)
            p('M-15 -17L-34 -70 -32 -26Z','#ff824f')
          })
        }
      }))
      sparks(age,'#ff7559')
    }
  }
  c.save()
  try {
    c.translate(500,500);c.lineJoin='round';c.lineCap='round'
    if(id==='joseph_p2')joseph()
    else if(id==='lisalisa')lisa()
    else if(id==='santana')santana()
  } finally { c.restore() }
}
