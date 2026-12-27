import type { Frame } from './frame'

type Paint = string | CanvasGradient
const {sin, cos, PI, pow, abs} = Math
const TAU = 2*PI
const ink = '#190e26', paper = '#fff7d6', fire = '#ffbe32'
const paths = new Map<string,Path2D>()
const clamp = (n:number) => Math.max(0,Math.min(1,n))
const ease = (n:number) => 1-pow(1-clamp(n),3)
const arc = (n:number) => sin(PI*clamp(n))

/** All poses, trajectories and impacts are functions of the scene clock. */
export function arsenal(f:Frame):void {
  const {ctx:c, t, id, count, pass} = f
  const rear = pass === 'back'
  const at = (x:number,y:number,z:number,r:number,draw:()=>void,sy=z) => {
    c.save(); c.translate(x,y); c.rotate(r); c.scale(z,sy); draw(); c.restore()
  }
  function p(d:string,fill:Paint|null,w=0,stroke:Paint=ink) {
    let q=paths.get(d)
    if (!q) { q=new Path2D(d); paths.set(d,q) }
    if(fill){c.fillStyle=fill;c.fill(q)}
    if(w){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(q)}
  }
  function e(x:number,y:number,a:number,b:number,fill:Paint|null,w=0,stroke:Paint=ink){
    c.beginPath(); c.ellipse(x,y,a,b,0,0,TAU)
    if(fill){c.fillStyle=fill;c.fill()}
    if(w){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
  }
  function l(x:number,y:number,u:number,v:number,w:number,col:Paint){
    c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
  }
  function g(size:number,...colors:string[]){
    const q=c.createLinearGradient(-size,-size*.4,size,size*.3)
    colors.forEach((v,i)=>q.addColorStop(i/(colors.length-1),v))
    return q
  }
  const gold=g(53,'#90411e','#ffae1d','#fff8a7','#ffc334','#ad4b19')
  function glint(x:number,y:number,s:number){
    if(s>0)at(x,y,s,.23,()=>p('M-44 0Q-2 -4 0 -56Q2 -3 44 0Q2 2 0 56Q-2 3 -44 0','#fffef1'))
  }
  function burst(x:number,y:number,start:number,z:number,color=fire){
    const u=(t-start)/.47
    if(u<0||u>=1)return
    at(x,y,z,u*.35,()=>{
      c.globalAlpha*=1-u*u
      e(0,0,12+ease(u)*122,12+ease(u)*122,null,6*(1-u),color)
      for(let j=0;j<14;j++){
        const a=j*TAU/14,d=23+(99+29*sin(j*5))*ease(u)
        at(cos(a)*d,sin(a)*d,(1-u)*1.4,a,()=>p('M-23 0L26 -5L36 0L6 3Z',j%3?color:paper))
      }
      glint(0,0,2.3*(1-u))
    })
  }

  function squad(){
    const hull=g(58,'#152d37','#537748','#d1de80','#305448')
    const metal=g(23,'#232338','#9292a3','#e3e2bc','#3b4053')
    function gunship(x:number,y:number,k:number,side:number){
      at(x,y,k*side,.06*side+.08*sin(7*t),()=>{
        p('M-56 -17L-192 -37L-218 -65L-234 -60L-225 -21L-200 -14L-54 15Z',hull,5)
        l(-218,-30,-196,-25,6,fire)
        at(-222,-29,1,25*t,()=>p('M-7 -42H3L10 44H-3Z',metal,3))
        p('M-60 -32L-23 -55L25 -46L52 -33L91 1L102 20L71 44L-36 37L-78 17Z',hull,5)
        p('M41 -29L86 3L97 19L57 23L25 5L23 -30Z','#134156',3)
        p('M33 -21L50 -17L76 7L42 0Z','#8ef4eb')
        p('M-42 -19H10V22H-49Z','#0d172c',4)
        for(let j=0;j<5;j++)l(-39+j*9,-15,-42+j*9,-4,3,'#798358')
        l(-40,12,12,16,6,fire)
        l(-10,-42,-10,-72,10,ink)
        at(-10,-68,.88,.025,()=>{
          e(0,0,218,14,'#c3f9da40',2,'#dfffea85')
          const a=cos(t*28)
          l(-207*a,-7*sin(t*28),207*a,7*sin(t*28),7,ink)
          e(0,0,12,7,metal,3)
        })
        p('M-57 36L-70 58H62L80 49M32 41L41 57',null,7)
        p('M-4 20L90 34V42L-10 34Z',metal,3)
        e(80,30,6,6,'#ff3953',2)
        if(t>.48&&t<1.64)glint(99,40,.6+.18*sin(23*t))
      },k)
    }
    const approach=ease((t-.04)/.53)
    if(rear){
      gunship(164-370*(1-approach),229+23*sin(4*t),.97,1)
      gunship(840+370*(1-approach),332+27*cos(4*t),.88,-1)
      return
    }
    // Three ranks. Stagger the muzzle flashes across each row by 23 ms.
    for(let row=0;row<3;row++){
      const side=row===1?-1:1
      const shot=.55+row*.29
      for(let j=0;j<5;j++){
        const u=t-shot-j*.023
        const recoil=arc(u/.18)
        const x=500+(j-2)*(113+row*41)+side*590*(1-ease((t-.07*row-.026*j)/.45))
        const y=391+row*130+abs(j-2)*22
        at(x,y,side*(.78+.09*row),.02*side,()=>{
          p('M-17 12L-34 57H-5L0 30L21 53L43 48L18 15Z',hull,5)
          p('M-36 54H-10L0 65H-40ZM14 49L37 44L53 53L20 60Z',ink)
          p('M-20 -20L14 -22L24 25L-22 26Z',hull,4)
          p('M-27 -10L-33 18L-14 12L-8 -8ZM-21 7L20 3L22 17H-21Z','#243234',3)
          e(0,11,5,5,fire,1)
          at(-recoil*6,0,1,-.045*recoil,()=>{
            e(4,-34,19,23,'#ae7953',4)
            p('M-19 -29L-19 -48Q-4 -75 21 -52L31 -32Z',hull,4)
            l(-19,-30,30,-32,6,ink);l(10,-27,21,-27,4,paper)
            p('M-17 -17L3 -8L24 -21L38 -11L21 12L-13 11Z',hull,4)
            e(-4,-13,9,7,'#d39557',3);e(25,-7,9,7,'#d39557',3)
            // Foreshortened gun barrel aimed out of the image.
            e(11,-11,16,16,metal,4);e(11,-11,9,9,ink,2,paper)
            if(u>0&&u<.13)at(11,-11,arc(u/.13),j,()=>{
              p('M-47 -36L-5 -13L29 -59L15 -10L74 14L11 10L-14 47L-9 9L-63 23Z',paper,5,fire)
              e(0,0,17,17,'#fff')
            })
          })
        },.78+.09*row)
      }
    }
    // The final two rounds leave the helicopters and hit the same glass plane.
    const hits=[
      [286,247, .75, .96], [647,336,1.04,.78], [421,580,1.33,1.18],
      [793,613,1.64,.79], [517,418,1.84,1.4]
    ]
    for(let i=0;i<hits.length;i++){
      const [tx,ty,impact,weight]=hits[i]
      const u=(t-impact+.2)/.2
      if(u<=0)continue
      const sx=i<3?500+(i-1)*(113+41*i):i===3?241:766
      const sy=i<3?395+i*130:i===3?268:365
      if(u<1){
        // Project a constant-velocity round moving down the optical axis.
        const v=.22*u/(1-.78*u)
        const x=sx+(tx-sx)*v,y=sy+(ty-sy)*v,r=8+96*v*weight
        const heading=Math.atan2(y-sy,x-sx)
        at(x,y,1,heading,()=>{
          const d=Math.hypot(x-sx,y-sy)
          for(const sign of [-1,1]){
            l(-d,0,0,sign*r*.66,8,'#f34d1c')
            l(-d,0,0,sign*r*.62,4,paper)
          }
        })
        at(x,y,r/58,heading,()=>{
          e(0,0,61,61,'#fd692b',6,ink)
          e(0,0,53,53,gold,5,paper)
          e(3,0,46,46,'#934329',3)
          e(8,0,41,41,gold,3,'#ffe09d')
          e(14,-6,31,32,'#ec812a')
          p('M-3 -16Q16 -38 34 -14L8 -19Z',paper)
          glint(34,-32,.6)
        })
        continue
      }
      const age=t-impact, spread=ease(age/.15)
      const scale=weight*(1+.27*arc(age/.15))
      at(tx,ty,scale,.81*i,()=>{
        c.globalAlpha*=1-.30*ease(age/.45)
        for(let j=0;j<9;j++)at(0,0,spread*(.86+.33*sin(7*i+4*j)),j*TAU/9+.13*cos(9*j+i),()=>{
          const crack='M9 -1L35 4L55 -6L76 9L115 2L146 15M53 -5L69 -26L97 -37M36 4L26 25L31 43'
          p(crack,null,5,'#15132a')
          p(crack,null,2.3,'#e4fdff')
          if(j%2===0)p('M37 2L55 -6L69 -26L62 -2L74 7Z','#a4deff95')
        })
        p('M-32 -18L-20 -17L-12 -35L5 -28L24 -37L26 -19L38 -3L26 16L31 32L5 27L-5 38L-18 25L-35 20L-27 3Z','#65a7c6',4,paper)
        e(0,0,24,24,'#070514',4,ink)
        p('M-29 8Q-27 -24 7 -25L-19 -14Z','#fff')
      })
      burst(tx,ty,impact,weight,'#ffbc55')
    }
  }

  function harvest(){
    const yellow=g(34,'#a74b10','#ffda2b','#fffeaf','#fab52c','#ac4917')
    function coin(x:number,y:number,s:number,r:number,phase:number){
      at(x,y,s,r,()=>{
        const w=.26+.74*abs(cos(phase))
        for(let i=2;i>=0;i--)e(-4*i,2*i,w*44,44,i? '#b96718':gold,i===2?4:2,i===2?ink:'#8a440a')
        at(0,0,w,0,()=>{
          e(0,0,36,36,null,3,paper)
          e(0,0,32,32,null,2,'#994414')
          for(let j=0;j<16;j++){
            const a=j*TAU/16
            l(37*cos(a),37*sin(a),41*cos(a),41*sin(a),2,'#984116')
          }
          p('M-19 -11L-11 -15V17M-19 17H-4',null,6,'#a85914')
          e(11,1,9,16,null,6,'#a85914')
          p('M-20 -13L-13 -17V15M-20 15H-6',null,4,paper)
          e(10,-1,9,16,null,4,paper)
        },1)
        glint(22*w,-29,.28+.18*sin(phase))
      })
    }
    function beetle(x:number,y:number,z:number,a:number,phase:number,carry:boolean){
      at(x,y,z,a,()=>{
        for(let side=-1;side<=1;side+=2)at(0,0,side,0,()=>{
          const flutter=sin(phase*2)
          at(18,8,.98,flutter*.35,()=>{
            e(24,-7,31,12,'#bdf5ff94',2,'#fffbcf')
            l(5,-7,46,-12,2,'#ffffff')
          })
          for(let k=0;k<2;k++){
            at(15,17+17*k,1,.45*sin(phase+k*2),()=>{
              p('M0 0L18 9L12 24L24 28',null,13)
              p('M0 0L18 9L12 24L24 28',null,8,yellow)
              e(19,8,6,6,fire,2)
            })
          }
        },1)
        e(0,19,22,36,ink)
        for(let j=0;j<3;j++)e(0,42-j*12,15+3*j,8,yellow,2)
        p('M-32 8Q-36 -39 0 -44Q36 -39 32 8L18 22L-19 22Z',yellow,4)
        p('M-29 -4Q0 -13 29 -4L24 5L7 14H-7L-24 5Z','#21192d')
        l(-19,-1,-9,3,4,paper);l(9,3,19,-1,4,paper)
        p('M-7 -34L-1 -39L6 -34V-20L0 -15L-7 -20Z','#fef0a3',2)
        if(carry){
          coin(0,-69,1.04,.1,phase*.51)
          for(let side=-1;side<=1;side+=2)at(0,0,side,0,()=>{
            p('M23 12L45 -14L34 -52',null,15)
            p('M23 12L45 -14L34 -52',null,9,yellow)
            e(33,-52,11,10,yellow,3)
          },1)
        }
      })
    }
    if(rear){
      // Return convoy recedes to a single point behind the portrait.
      for(let j=0;j<16;j++){
        const side=j%2?1:-1
        const u=clamp((t-.3-j*.052)/1.02)
        if(u<=0||u>=1)continue
        const x=500+side*(599+55*sin(j*4.32))*(1-u)
        const y=313+(325+118*cos(j*8))*(1-u)-68*arc(u)
        beetle(x,y,.58*(1-u),-side*.31,15*t+j,true)
      }
      return
    }
    const pickups=[[164,344],[838,491],[141,700],[748,266],[106,513],[875,676]]
    for(let j=0;j<pickups.length;j++){
      const side=j%2?1:-1,land=.74+.2*j
      const [x,y]=pickups[j]
      const age=t-land
      const incoming=clamp((age+.52)/.52)
      if(age<0){
        const n=ease((t-.03*j)/.28)
        coin(x,y-34*(1-n),1.35*n,-side*.31,.26+sin(3*t+j)*.32)
        if(incoming>0){
          const v=ease(incoming)
          beetle(x+side*398*(1-v),y+102-111*arc(incoming),v*1.4,side*(1-v),18*t+j,false)
        }
      }else if(age<.78){
        const u=age/.78
        const v=1/(1+u*3.7)*(1-u*u)
        const px=500+(x-500)*v+side*42*arc(u)
        const py=308+(y+102-308)*v-78*arc(u)
        const sz=1.4*v+.38*arc(u*3)
        l(x,y,px,py,3*(1-u),'#ffd86b66')
        beetle(px,py,sz,side*.28*arc(u),17*t+j,true)
        at(x,y-27-82*ease(age/.52),1,.05*side,()=>{
          c.globalAlpha*=1-ease((age-.23)/.38)
          c.font='900 50px "Arial Black",sans-serif';c.textAlign='center'
          c.strokeStyle=ink;c.lineWidth=10;c.strokeText('−¥10',0,0)
          c.fillStyle='#fff494';c.fillText('−¥10',0,0)
        })
        burst(x,y,land,.7)
      }
    }
    const received=Math.max(0,Math.min(6,1+Math.floor((t-.74)*5)))
    const k=ease(t/.31)
    if(k===0)return
    at(500,670,k*(1+.075*arc((t-.74-(received-1)*.2)/.2)), -.045,()=>{
      for(let i=0;i<received;i++)coin(-164,77-i*15,.85,.03,0)
      p('M-196 -58L144 -58L185 -16L172 48L-168 59L-203 25Z',ink,7,gold)
      p('M-166 -44L126 -44L144 -29H-184ZM-153 44L155 20L148 35Z','#69411d')
      coin(-169,-5,1.19,-.15,0)
      c.font='1000 63px "Arial Black","Microsoft YaHei",sans-serif'
      c.textAlign='center';c.textBaseline='middle'
      const amount='¥ '+((count-1)*60+received*10).toLocaleString('en-US')
      c.fillStyle='#ac5a19';c.fillText(amount,44,2,209)
      c.fillStyle=g(73,'#ffa528','#fffad9','#ffe05a');c.fillText(amount,44,-3,209)
      p('M-170 -110H192L168 -55H-187Z','#ffda6b',5)
      c.fillStyle=ink;c.font='1000 32px "Microsoft YaHei",sans-serif'
      c.fillText(received ? '你的零钱被捡走了' : '盯上了你的零钱',0,-81,294)
      c.fillStyle=paper;c.font='900 22px "Microsoft YaHei",sans-serif'
      c.fillText('累计',-89,-3)
      glint(148,-31,1.25*arc((t-1.84)/.32))
      glint(-183,-50,.5+.23*sin(t*8))
    })
  }

  function clasp(){
    const unlock=count%2===0
    const brass=g(28,'#8e4526','#ffcb50','#fff5c7','#cc713a','#773825')
    const rose=g(167,'#6f3041','#dd867a','#fff2cf','#b85b63','#773755','#fdbe8a')
    const fireOpal=g(78,'#401032','#a10c48','#ff4549','#b31449','#450932')
    const spring=unlock?ease((t-.62)/.26):1-ease((t-.34)/.32)
    const turn=unlock?ease((t-.21)/.23):1-ease((t-.81)/.15)
    const rush=clamp(t/.66)
    const enter=unlock?1: .1+.90*pow(rush,2.55)
    const shatter=unlock?clamp((t-.84)/.93):0
    const baseY=549-147*(1-enter)+28*arc((t-.64)/.14)
    const kick=arc((t-(unlock?.84:.96))/.26)
    if(rear)return
    const zoom=1.41*enter*(1+.16*arc((t-.62)/.26)+.07*kick)
    function chain(side:number,up:number){
      const xEnd=side<0?f.left:f.right
      const yEnd=up<0?f.top:f.bottom
      const dx=xEnd-500,dy=yEnd-baseY
      const length=Math.hypot(dx,dy)
      const angle=Math.atan2(dy,dx)
      // Successively bigger links extend from the remote lock to our four corners.
      const thrown=unlock?1:ease((t-.05)/.61)
      const first=121*zoom+(1-thrown)*length
      let d=first
      for(let j=0;d<length+120&&j<50;j++){
        const k=.94+.92*d/length
        const bend=(1-shatter)*(18+56*(1-thrown))*sin(.009*d+side*t*4)
        const tumble=sin(j*7.15+side*12+up*2.77)
        const sep=pow(shatter,1.36)
        const fly=1+4.3*sep*(1.2+.47*tumble)
        const x=500+d*cos(angle)-bend*sin(angle)+side*(820+447*tumble)*sep
        const y=baseY+d*sin(angle)+bend*cos(angle)+up*(360+604*cos(j*3+side))*sep+381*sep*sep
        d+=54*k
        if(x<f.left-110*fly||x>f.right+110*fly||y<f.top-110*fly||y>f.bottom+110*fly)continue
        at(x,y,k*fly,angle+.08*sin(j)+shatter*(tumble*7+3),()=>{
          const h=j%2?17:7
          if(j%3===1){
            p('M-18 -17L-42 -54Q-14 -24 9 -18L15 10L46 48L6 28Z',brass,3)
            p('M-26 -35L-8 -19L4 -16Z',paper)
          }
          e(0,0,36,h,null,21,ink)
          e(0,0,36,h,null,14,brass)
          p(j%2?'M-33 -8Q-8 -28 27 -12':'M-28 -7L21 -8',null,3,paper)
          if(j%3===1)glint(-21,-11,.27+.22*sin(t*8+j))
        })
      }
    }
    for(const sx of [-1,1])for(const sy of [-1,1])chain(sx,sy)
    if(unlock){
      burst(312,553,.84,1.10);burst(690,551,.84,1.10)
    } else {
      burst(500,554,.66,2.57,'#ffba43')
      burst(500,568,.96,1.95,'#ff6f5e')
    }
    at(500,baseY,zoom,-.046+.52*(1-enter)+.042*sin(13*t)*kick,()=>{
      // Swing the shackle about the left lug. The raised end clears the enamel.
      at(-105,-61,1,-spring*.29,()=>{
        const q=-56*spring+8*arc((t-.75)/.19)
        c.translate(0,q)
        const d='M0 43V-47C0 -171 209 -171 209 -47V12'
        p(d,null,49,ink);p(d,null,39,rose);p(d,null,22,brass)
        p('M-6 -4V-36Q-3 -126 93 -134M209 -63V-10',null,5,paper)
        l(192,-13,225,-13,5,ink)
      })
      p('M-168 -65L-141 -92H140L172 -63V105L138 136H-140L-169 110Z',rose,8)
      p('M-157 -50L-128 -76H128L160 -48V81L130 114H-131L-157 83Z',brass,5)
      p('M-140 -42L-118 -62H120L143 -39V75L119 98H-118L-140 75Z',fireOpal,5)
      p('M-132 -34L-104 -54H37L-33 -4L-134 16Z','#ff9e8d78')
      p('M-147 82L-126 108L118 109L147 87M-135 -80H136',null,4,paper)
      for(const side of [-1,1])at(0,0,side,0,()=>{
        p('M65 -78L72 -106L128 -109L143 -92V-69Z',rose,5)
        p('M74 -4L113 -42L127 -25L103 12L124 36L94 62L78 51L102 33L82 14Z',gold,3)
        for(const k of [-1,1]){
          e(145,19+k*75,10,10,brass,3)
          l(141,15+k*75,149,22+k*75,2,ink)
        }
      },1)
      e(0,18,82,82,brass,6);e(0,18,70,70,ink,3)
      for(let j=0;j<20;j++){
        const a=j*TAU/20
        l(59*cos(a),18+59*sin(a),65*cos(a),18+65*sin(a),3,paper)
      }
      at(0,18,1,turn*PI/2,()=>{
        e(0,0,54,54,unlock?'#167671':fireOpal,4,brass)
        p('M-10 4A20 20 0 1 1 10 4L19 34H-18Z',ink,3,'#ffdf9e')
        p('M-36 -18Q-32 -42 0 -44L-17 -34Z',paper)
      })
      glint(-145,-56,.65)
      glint(43,-25,.32+1.24*arc((t-1.25)/.34))
      glint(113,101,.6*arc((t-1.48)/.27))
    })
  }
  c.save()
  try {
    c.lineCap='round'; c.lineJoin='round'
    if (id==='keicho') squad()
    else if (id==='shigechi') harvest()
    else if (id==='tamami') clasp()
  } finally { c.restore() }
}
