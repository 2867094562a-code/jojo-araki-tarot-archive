import type { Frame } from './frame'

type Pen = CanvasRenderingContext2D
type Paint = string | CanvasGradient
const { sin, cos, PI, pow, hypot } = Math
const TAU = 2 * PI
const ink = '#180e29'
const clamp = (x: number) => Math.max(0, Math.min(1, x))
const ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v))
const enter = (v: number) => 1 - pow(1 - clamp(v), 3)
const grain = (n: number) => (sin(n * 137.57 + 2.78) + 1) * .5

function at(c: Pen, x: number, y: number, angle: number, scale: number, draw: () => void, sy = scale) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(scale, sy)
  draw()
  c.restore()
}
function ramp(c: Pen, x: number, y: number, dx: number, dy: number, ...colors: string[]) {
  const g = c.createLinearGradient(x, y, dx, dy)
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
  return g
}
function shape(c: Pen, d: string, paint: Paint | null, w = 0, stroke: Paint = ink) {
  const path = new Path2D(d)
  if (paint) { c.fillStyle = paint; c.fill(path) }
  if (w) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(path) }
}
function glint(c: Pen, x: number, y: number, size: number, angle: number, tint: string) {
  at(c, x, y, angle, size / 40, () => {
    shape(c, 'M0 -44Q3 -3 32 0Q3 3 0 44Q-3 3 -32 0Q-3 -3 0 -44', '#fffdeb', 2, tint)
  })
}

function echoes({ctx:c, t, pass, count, quick, left, top, right, bottom}: Frame) {
  const opacity = c.globalAlpha
  const start = enter(t / .42)
  const pulse = (v: number) => Math.exp(-Math.abs(t - v) * 9)
  const beat = pulse(.62) + pulse(1.2) + pulse(1.85)
  if (pass === 'back') {
    at(c, 507, 487, -.18, .65 + start * .35, () => {
      const halo = c.createRadialGradient(0, 0, 155, 0, 0, 586)
      halo.addColorStop(0, '#05452a00')
      halo.addColorStop(.64, '#26ff937a')
      halo.addColorStop(1, '#15ac6f00')
      c.fillStyle = halo
      c.fillRect(-600,-600,1200,1200)
      for (const d of [.06, .42, .62, 1.2, 1.85]) {
        const p = clamp((t - d) / 1.02)
        if (p <= 0 || p >= 1) continue
        c.globalAlpha = opacity * (1 - p) ** 1.4
        c.beginPath()
        c.arc(0, 0, 192 + p * 650, 0, TAU)
        c.strokeStyle = '#03ffc9'; c.lineWidth = 38 * (1 - p); c.stroke()
        c.strokeStyle = '#fff88a'; c.lineWidth = 8 * (1 - p); c.stroke()
      }
      c.globalAlpha = opacity * start
      const n = quick ? 84 : 152
      for (let i = 0; i < n; i++) {
        const angle = TAU * i / n
        const a = .56 + .22 * sin(angle * 17 + t * 12) + .22 * cos(angle * 29 - t * 19)
        const size = (22 + 136 * a + beat * 85) * (.48 + grain(i) * .7)
        const u = cos(angle), v = sin(angle)
        c.beginPath()
        c.moveTo(u * 353, v * 353)
        c.lineTo(u * (353 + size), v * (353 + size))
        c.strokeStyle = i % 5 === 0 ? '#fff487' : '#66ffcd'
        c.lineWidth = i % 5 === 0 ? 9 : 5; c.stroke()
        c.fillStyle = '#fffce3'
        c.fillRect(u * (361 + size) - 3, v * (361 + size) - 3, 7, 7)
      }
      c.setLineDash([26, 11]); c.lineDashOffset = -t * 110
      c.strokeStyle = '#efffcf'; c.lineWidth = 3
      c.beginPath(); c.arc(0,0,338,0,TAU); c.stroke()
    })
    return
  }
  // The lettering lands on the viewer's plane. Its sound spreads across
  // the glass independently of the actor's position and the rear spectrum.
  const strike = ease((t - .39) / .21)
  if (strike) {
    c.save()
    c.globalAlpha *= strike
    const pane = ramp(c,left,top,right,bottom,'#ccfff736','#4cdabc04','#fffbe300','#acfff23a')
    c.fillStyle = pane; c.fillRect(left,top,right-left,bottom-top)
    const span = bottom - top
    for (const side of [-1, 1]) at(c,500 + 300*side,500,.49,1,()=>{
      c.fillStyle='#faffff12'
      c.fillRect(-41,-span,53,span*2)
      c.fillRect(27,-span,10,span*2)
    })
    const reach = hypot(right-left,bottom-top)*.61
    for (const hit of [.42,.52,.62,1.2,1.85]) {
      const age = t-hit
      if(age<0 || age>.91) continue
      const p = age / .91
      const x = hit < .64 ? 500 + Math.round((hit-.52)*10)*232 : 500
      const r = 38 + (reach-38)*(1-(1-p)**1.6)
      c.globalAlpha = opacity * (1-p)**2
      c.beginPath(); c.arc(x,495,r,0,TAU)
      c.strokeStyle='#06483d99';c.lineWidth=28;c.stroke()
      c.strokeStyle='#7fffd8ab';c.lineWidth=18;c.stroke()
      c.strokeStyle='#fffce3';c.lineWidth=4;c.stroke()
      c.beginPath();c.arc(x,495,r*.81,0,TAU)
      c.strokeStyle='#bbfff5';c.lineWidth=3;c.stroke()
    }
    c.globalAlpha = opacity * (.55 + beat*.3)
    for(let i=0;i<18;i++){
      const a = i*TAU/18 + .13*grain(i)
      at(c,500,495,a,1,()=>{
        const h=298+grain(i+11)*166
        shape(c,'M107 0L193 -6L221 6L'+h+' -5L220 11L192 0Z','#9dfedf9e')
        shape(c,'M206 -1L243 32L275 34M193 -6L242 -29',null,1.8,'#f3ffefab')
      })
    }
    c.restore()
  }
  c.textAlign = 'center'; c.textBaseline = 'middle'
  for (const side of [-1, 1]) {
    at(c, 500, 487, -.125, side * start, () => {
      for (let j = 0; j < 4; j++) {
        c.beginPath()
        c.ellipse(215,0,94 + j * 45 + 11 * beat,86 + j * 24,0,-1.16,1.16)
        c.strokeStyle = j % 2 ? '#fff898' : '#74ffe9'; c.lineWidth = 10 - j * 2; c.stroke()
      }
    }, start)
    const p = ease((t - .17) / .42)
    at(c, 500 + side * (301 + p * 103), side > 0 ? 248 : 733, .27 * side, p + .15 * beat, () => {
      c.font = '1000 68px "Microsoft YaHei",sans-serif'
      c.lineWidth = 10; c.strokeStyle = ink; c.fillStyle = '#b6ffd2'
      c.strokeText('嗡',0,0); c.fillText('嗡',0,0)
      c.font = '1000 39px "Microsoft YaHei",sans-serif'
      c.strokeText('嗡', -20,70); c.fillText('嗡',-20,70)
    })
  }
  at(c, 500, 495 + 7 * beat * sin(t * 77), -.09, 1.22 + .041 * beat, () => {
    c.font = '1000 172px "Microsoft YaHei", "PingFang SC", sans-serif'
    Array.from('相信我').forEach((glyph, i) => {
      const u = (t - .26 - i * .1) / .16
      if (u <= 0) return
      const hit = .07 + .93 * clamp(u)**2.6
      const size = hit * (1 + .22 * Math.exp(-Math.abs(u - 1) * 3))
      at(c, (i - 1) * 190*hit, (1 - hit) * -46 + (i === 1 ? 12 : -3), (i - 1) * .09, size, () => {
        c.transform(1,0,-.12,1,0,0)
        for (const [x,y,width,color] of [[-10,19,28,'#ffde54'],[-9,15,25,ink],[-6,11,14,'#02625a'],[0,0,19,ink],[0,0,8,'#eaffca']] as const) {
          c.strokeStyle = color; c.lineWidth = width; c.strokeText(glyph,x,y)
        }
        c.fillStyle = ramp(c, 0,-78,0,90,'#ffffff','#fff37d','#78ff94','#00c294')
        c.fillText(glyph,0,0)
      })
    })
  })
  for (let i=0;i<15;i++) {
    const u = clamp((t - .41 - grain(i) * .3) / 1.85)
    const a = i * 2.4 + count * .6
    glint(c, 510 + cos(a) * (196 + 245 * enter(u)), 492 + sin(a) * 209, 30 * sin(u * PI), a - t,'#fff364')
  }
}

// The main page reflects the viewer’s eye. Loose pages carry manga panels.
function panel(c: Pen, alley: boolean) {
  c.fillStyle = ink; c.fillRect(-132,-77,264,154)
  c.save()
  c.beginPath(); c.rect(-127,-72,254,144); c.clip()
  if (alley) {
    shape(c,'M-64 -72H72L33 5L109 72H-123L-26 6Z','#ffeaba')
    for(let i=0;i<2;i++) at(c,0,0,0,i?-1:1,()=>{
      shape(c,'M24 -25L132 -114V72L24 5Z','#96637e',4)
      shape(c,'M18 -22L130 -116V-87L24 -16Z M36 -3L126 -35V-21L36 1Z',ink)
      for(let j=0;j<5;j++) c.fillRect(31+j*j*4,-65,2+j,130)
      shape(c,'M11 4L36 6L99 66Z',ink)
    },1)
    shape(c,'M-9 4Q-22 -4 -12 -17Q-10 -33 4 -20L13 -4L4 0L14 30H4V57H-1L-3 30H-8L-11 55L-16 54L-12 30H-20Z',ink)
  } else {
    shape(c,'M-145 23Q-63 -91 115 -24L160 5Q37 35 -43 56Z','#fff7de')
    shape(c,'M-129 12Q-44 -53 131 -24L120 -65Q-35 -100 -129 12Z','#aa87ae')
    c.beginPath(); c.arc(12,-6,45,0,TAU); c.fillStyle='#55aa98'; c.fill(); c.strokeStyle=ink;c.lineWidth=6;c.stroke()
    c.beginPath(); c.arc(11,-4,24,0,TAU); c.fillStyle=ink;c.fill()
    shape(c,'M-131 27Q-20 -77 137 -4L128 -25Q-22 -95 -131 27Z',ink)
    glint(c, -5,-18,23,.12,ink)
    shape(c,'M-109 28L-64 57L-26 47 M58 32L134 3',null,5)
  }
  c.restore()
}

function manuscript({ctx:c, t, count, pass, memory, quick}:Frame) {
  const odd = count % 2 === 1
  if(pass==='back') {
    for(let i=0;i<(quick?7:13);i++){
      const p = clamp((t-.06-i*.031)/2.48)
      if (!p) continue
      const side = i%2?1:-1
      const x=500+side*(337+grain(i)*208)*enter(p*2.8)
      const y=650-(135+514*grain(i+7))*enter(p*2.35)+67*sin(7*p+i)
      const k=(.43+.43*grain(i+3))*ease(6*p)
      at(c,x,y,side*(p*2.1+i*1.03),k,()=>{
        shape(c,'M-89 -115Q0 -143 87 -114L77 111Q13 90 -91 122Z', '#f7edd3',4)
        at(c,-1,-49,.02,.53,()=>panel(c,i%3===0))
        c.fillStyle=ink
        for(let j=0;j<8;j++)c.fillRect(-69,4+j*11,76+56*grain(i+j),3)
      },k*(.2+.8*Math.abs(cos(8*p+i))))
    }
    return
  }
  const appear=enter((t-.09)/.39)
  if (!appear) return
  const flip=ease((t-.27)/.5)+ease((t-1.62)/.42)
  const curl=flip%1
  at(c,502,480+135*(1-appear),-.062+.014*sin(4*t),appear*(1.32+.06*ease(t/1.75)),()=>{
    for(const side of [-1,1])at(c,0,0,0,side,()=>{
      shape(c,'M-5 -103Q130 -174 343 -96L354 151Q164 105 0 171Z','#00665c',9)
      for(let n=4;n>=0;n--)at(c,0,n*5,0,1,()=>{
        shape(c,'M0 -111Q134 -166 328 -111L337 114Q149 65 0 133Z', n?'#ffe4b1':ramp(c,0,0,332,0,'#b29288','#fff2d0','#fffde9','#ffe8b4'),n?2:4,'#482034')
      })
    },1)
    c.textAlign='center';c.textBaseline='middle'
    at(c,-172,-23,-.05,.83,()=>panel(c,false))
    shape(c,'M-286 54H-51V96L-281 101Z',ink)
    c.fillStyle='#ffe6a5'; c.font='900 27px "Microsoft YaHei",sans-serif'
    c.fillText('读 者 档 案',-169,77)
    c.fillStyle=ink
    c.font='900 22px "Microsoft YaHei",sans-serif'
    c.fillText('你的阅读记忆',168,-92)
    shape(c,'M42 -75H293 M47 33H293',null,2)
    const chars=Array.from(memory || '你翻开了这本图鉴')
    const rows=Math.max(1,Math.ceil(chars.length / 8))
    const rowLength=rows===2 && memory?.startsWith('你翻开了') && chars.length<=12 ? 4 : Math.ceil(chars.length / rows)
    c.font='900 '+Math.min(35,Math.floor(91/rows))+'px "Microsoft YaHei",sans-serif'
    for(let i=0;i<rows;i++)c.fillText(chars.slice(i*rowLength,i===rows-1?undefined:(i+1)*rowLength).join(''),169,-21+(i-(rows-1)/2)*92/rows,255)
    // A handwritten imperative appears as the reader's page turns. No identity data.
    const reveal=ease((t-.78)/.59)
    at(c,166,61,-.024,1,()=>{
      const nib=-128+reveal*256
      c.save(); c.beginPath(); c.rect(-130,-35,nib+130,72); c.clip()
      c.fillStyle='#b51b3e'
      c.font='italic 900 27px KaiTi,"Microsoft YaHei",serif'
      c.fillText(odd?'继续翻下去！':'记住这一页！',0,2)
      shape(c,'M-99 23Q0 13 100 22L65 24',null,2.7,'#c13648')
      c.restore()
      if(reveal>0 && reveal<1) at(c,nib,9+6*sin(reveal*48),2.05,1,()=>{
        shape(c,'M0 0L-14 -38L-6 -54L8 -54L14 -38Z','#ffc658',2)
        shape(c,'M0 0V-28',null,2)
        shape(c,'M-10 -46H10L12 -121L0 -163L-11 -121Z',ink,2)
        shape(c,'M-8 -57H9M-8 -63H9',null,3,'#f6d17d')
      })
    })
    // A flexible leaf projected around the sewn edge. Each ruled line follows the curl.
    if(curl>0 || (flip===0 && t<.27)){
      const x=Math.cos(curl*PI)*332, h=sin(curl*PI)
      const arc=(v:number)=>'M0 '+v+' Q'+(x*.41+137*h)+' '+(v-41-110*h)+' '+x+' '+(v-13-84*h)
      const page=arc(-104)+' l0 229 Q'+(x*.41+80*h)+' '+(84-110*h)+' 0 125Z'
      shape(c,page,ramp(c,0,0,x||1,-100*h,'#8e6c75','#fff4d2','#fffdf1','#e5bf99'),3)
      for(let j=0;j<14;j++)shape(c,arc(-79+j*13),null,j%4?1.8:3,'#6f4859a8')
    }
    glint(c, 10,-111,20+25*Math.abs(sin(flip*PI)),.21,'#f3a138')
  })
}

function rose(c:Pen,x:number,y:number,bloom:number,r:number){
  if(!bloom)return
  at(c,x,y,r,bloom,()=>{
    for(let j=0;j<3;j++){
      const n=7-j*2
      for(let k=0;k<n;k++)at(c,0,0,k*TAU/n+j*.7,1-j*.31,()=>{
        shape(c,'M-22 -23Q-38 -50 -15 -57Q-2 -66 9 -55Q38 -57 31 -26Q23 -5 0 0Z',
          ramp(c,0,-62,4,-4,'#ffbdbd','#e9346a','#930138','#3d083c'),2.5,'#410c35')
        shape(c,'M-20 -48Q-10 -59 4 -52L-9 -51Z','#ffd4d5')
      })
    }
    shape(c,'M-10 7Q6 -11 9 0Q8 9 0 4',null,2,'#ff949e')
  })
}

function tresses({ctx:c,pass,t,quick,count,left,right,top,bottom}:Frame){
  const front=pass==='front'
  const open = ease((t-2.06)/.67)
  const grip = (ease((t-.44)/.46)*.8 + .2*Math.exp(-Math.abs(t-1.82)*6))*(1-open)
  const rx=(right-left)*.5
  const ry=(bottom-top)*.5
  const sections=quick?35:66
  const sway=sin(5*t+count)*17+26*sin(9*t)*Math.exp(-3*Math.abs(t-1.8))
  // Locks approach from outside the viewport, sweeping an elliptical aperture
  // inward. The nearest ribbons thicken toward the lens, then slide off-screen.
  for(let j=0;j<(front?4:5);j++)for(const side of [-1,1]){
    const growth=enter((t-(front ? .33 : .025)-j*.052)/(front ? .77 : 1.12))*(1-open)
    if(growth<.005) continue
    const points:{x:number;y:number;nx:number;ny:number}[]=[]
    for(let i=0;i<=sections;i++){
      const u=i*growth/sections
      const phase=j*1.9+u*10+t*2.9+side*.67
      const a=j*1.44+side*.38 + (j%2?1:-1)*(u*(front?3.43:4.25)+.42*grip) + .09*sin(phase)
      const sweep=1-ease(u/.52)
      const twist=sin(phase*.96)*47 + 21*cos(phase*1.6)
      const radius=front
        ? 478 - grip*(175+36*j) + twist + 101*(1-u)
        : 476 - grip*(59+j*29) + twist + 93*(1-u)
      const x=500+side*cos(a)*(radius+(rx-500)*(.41+sweep)+sweep*rx*1.5+open*rx)+u*sway
      const y=500+side*sin(a)*(radius*.87+(ry-500)*(.45+sweep)+sweep*ry*1.5+open*ry)
      const prev=points[i-1]
      const dx=prev?x-prev.x:0,dy=prev?y-prev.y:1
      const depth=front ? 21+62*ease(u*.98)*(.53+.47*grip) : 9+17*u
      const w=depth*(1-j*.082)*Math.min(1,4*(1-i/sections))*(.84+.14*sin(phase))
      const k=w/Math.max(.01,hypot(dx,dy))
      points.push({x,y,nx:-dy*k,ny:dx*k})
    }
    const band=(a:number,b:number,paint:Paint,stroke=0)=>{
      c.beginPath()
      for(const p of points)c.lineTo(p.x+p.nx*a,p.y+p.ny*a)
      for(let i=sections;i>=0;i--){
        const p=points[i]
        c.lineTo(p.x+p.nx*b,p.y+p.ny*b)
      }
      c.closePath();c.fillStyle=paint;c.fill()
      if(stroke){c.strokeStyle='#0e081a';c.lineWidth=stroke;c.stroke()}
    }
    band(-1,1,'#100a21',5)
    const z=265+170*sin(t*2.4+j)
    band(-.82,.54,ramp(c,125,z,855,z+589,'#291137','#56316e','#190f2c','#613982','#1c132f'))
    band(-.79,-.66,'#ce89ff')
    band(-.48,-.38,'#27122e')
    band(.18,.26,'#a774cb88')
    band(.57,.61,'#c587ff')
    band(.9,.97,'#bd4786')
  }
  if(front) for(const side of [-1,1]) {
    const bloom=enter((t-.73)/.41)*(1-open)
    rose(c,500+side*(417-129*grip+open*rx),665+side*77+sway,1.36*bloom,side*.48+t*.1)
    rose(c,500+side*(358-135*grip+open*rx),731+side*57+sway*.5,.71*bloom,side*.18-t*.19)
  }
  for(let i=front?1:0;i<44;i+=2){
    const p=clamp((t-.34-.39*grain(i)) / 2.33)
    if(!p)continue
    const a=i*2.37+count*.3
    const side=i%4<2?1:-1
    const x=500+side*(front?375-168*grip+140*grain(i+15)+open*rx:140+402*grain(i+15))+50*sin(a+7*p)
    const y=723-620*enter(p*1.36)*grain(i+19)+294*p*p
    const k=(.44+.72*grain(i))*ease(4*p)
    at(c,x,y,a+t*2,k,()=>{
      shape(c,'M-19 -13Q-2 -24 2 -18Q18 -25 23 -2Q15 13 -11 20Q-6 0 -19 -13Z',
        ramp(c,0,-18,0,18,'#ffd5dd','#ee4785','#a7044f'),1.6,'#7d2251')
      shape(c,'M-10 -11Q-3 -16 6 -14',null,2,'#ffc2bc')
    },k*cos(a+7*p))
    if(front&&i%5===1)glint(c,x-33,y+21,26*k,t+a,'#fab7ff')
  }
}

export function resonance(f:Frame):void {
  const c=f.ctx
  c.save()
  c.lineJoin='round'
  c.lineCap='round'
  if(f.id==='koichi') echoes(f)
  else if(f.id==='rohan') manuscript(f)
  else if(f.id==='yukako') tresses(f)
  c.restore()
}
