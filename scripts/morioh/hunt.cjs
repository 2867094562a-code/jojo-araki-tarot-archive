// S04E16. Rebuild the archival plates from the vector poses in 狩猎/js/ratt.js.
// Run node scripts/morioh/hunt.cjs at the root of the site.
'use strict'
const Ink=require('./ink.cjs')
const {sin,cos,PI,hypot,atan2,min,max,pow}=Math
const sat=v=>max(0,min(1,+v||0))
const ink='#14111e'
window.KPrism=(c)=>{
 const at=(x,y,s,r,fn,sy=s)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,sy);fn();c.restore()}
 const P=(d,f,n=0,col='#171323')=>{const q=new Path2D(d);if(f){c.fillStyle=f;c.fill(q)}if(n){c.lineWidth=n;c.strokeStyle=col;c.stroke(q)}}
 const G=(x,y,u,v,...colors)=>{const g=c.createLinearGradient(x,y,u,v);colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g}
 const E=(x,y,a,b,f,n=0,s='#161025',r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(n){c.lineWidth=n;c.strokeStyle=s;c.stroke()}}
 const L=(x,y,u,v,w,f)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=f;c.stroke()}
 const R=(x,y,a,b,f,n=0,s='#22152e')=>{c.fillStyle=f;c.fillRect(x,y,a,b);if(n){c.lineWidth=n;c.strokeStyle=s;c.strokeRect(x,y,a,b)}}
 return {at,P,G,E,L,R}
}
function kit(c){
 const {at,P,G,E,L,R}=window.KPrism(c)
 c.lineJoin=c.lineCap='round'
 const p=(d,f,w=2.6,s=ink)=>P(d,f,w,s), l=(d,w=1.4,s=ink)=>P(d,null,w,s)
 const flip=(side,f)=>at(0,0,side,0,f,1)
 return {at,P,G,E,L,R,p,l,flip}
}
window.HuntRat=function(c,t=0,o={}){
 c.save()
 const {at,P,G,E,L,p,l,flip}=kit(c)
 const bug=o.bug!==false, run=sat(o.run), hit=sat(o.hit), low=sat(o.low), phase=t*19,
  chomp=sat(o.mouth), wave=sin(phase), bob=run*(cos(phase*2)*3-4)-1.9*sin(t*4.5), tilt=+o.tilt||0, blink=max(sat(o.blink),pow(max(0,cos(t*2.25+2)),290)*.97)
 const D=bug?'#231722':'#161721',S=bug?'#39262b':'#282731', M=bug?'#5d4038':'#404147', H=bug?'#93684d':'#696963',
  B=bug?'#c19466':'#958f79', V=bug?'#f3c88b':'#e7dbc1', F=bug?'#7b5050':'#6d4952'
 // 分节的圆尾。用三次贝塞尔轨迹采样横截线，每一截的高光沿法线走。
 function tail(){
  // Curl the tail up and over the shoulders so the missing ear reads on a small card.
  const knots=[[-29,-86],[-99,-46],[-175,-103],[-158,-206],[-143,-296],[19,-334],[58,-272],[79,-239],[23,-221],[21,-260]]
  const rows=[]
  for(let j=0;j<3;j++){
   const [a,b,d,e]=knots.slice(j*3,j*3+4)
   for(let i=0;i<=(j===2?16:15);i++){
    const z=i/16,w=1-z,m=(k)=>a[k]*w*w*w+b[k]*3*w*w*z+d[k]*3*w*z*z+e[k]*z*z*z,
     g=(k)=>(b[k]-a[k])*w*w+2*w*z*(d[k]-b[k])+z*z*(e[k]-d[k]),gx=g(0),gy=g(1),u=(j+z)/3,
     r=(17*pow(1-u,1.34)+2.4)/hypot(gx,gy),x=m(0),y=m(1)
    rows.push((k,z=0)=>[x-gy*r*k+gx*r*z,y+gx*r*k+gy*r*z].join(' '))
   }
  }
  function ribbon(a,b,f,w=0){p('M'+rows.map(q=>q(a)).join('L')+'L'+rows.map(q=>q(b)).reverse().join('L')+'Z',f,w)}
  ribbon(1,-1,G(-140,-92,-112,-291,F,'#b18271','#745458','#b9846b'),3.1)
  ribbon(-.34,-1,'#321f35a8');ribbon(.34,.66,'#ffc99199')
  for(let i=1;i<rows.length;i++){const q=rows[i];l('M'+q(-1)+'Q'+q(0,-.44)+' '+q(1),i<29?1.3:.84,'#241426d4')}
 }
 function ear(notch){
  // 断口露出粉色软骨，外缘有两个裂齿，与另一只完整耳分开绘制
  const d=notch?'M-12 9C-36 3 -44 -27 -48 -85L-34 -67L-31 -50L-24 -53Q-9 -41 5 -53L12 -62L13 -48L17 -52C28 -32 20 -7 9 6Z':
   'M-12 9C-42 -5 -39 -43 -43 -87C-32 -70 -8 -68 8 -53C26 -35 21 -6 9 6Z'
  p(d,G(-42,-53,3,-6,H,M,D),3.7)
  if(notch){
   p('M-39 -72L-34 -47L-28 -37Q-18 -24 -10 -21Q-18 -35 4 -37L12 -52L6 -48Q-13 -39 -24 -53L-31 -50Z','#c78072',1.6)
   l('M-45 -78L-33 -62L-32 -49L-24 -51Q-8 -38 5 -51L10 -56',2.5,'#ffbc97')
   P('M-6 -36Q19 -45 10 -20L4 -13L3 -28Z','#9a5e57')
  } else {
   p('M-38 -77C-32 -37 -25 -12 -9 -8Q-26 -40 3 -30Q15 -33 6 -46C-5 -58 -24 -59 -38 -77Z',G(-39,-62,5,-19,'#eeab8c','#a96262','#48283d'),1.5)
   P('M-33 -66Q-31 -48 -16 -33Q-18 -56 6 -41Q-11 -57 -33 -66','#6d3d4c')
   l('M-40 -78Q-19 -57 -3 -57L6 -51',2.1,V)
  }
  P('M7 -4Q15 -16 4 -31Q15 -23 14 -35Q25 -11 7 -4M-12 -7Q-21 -23 -8 -28Q-13 -15 -12 -7',D)
  l('M-15 -5L-21 -14M-18 -5L-24 -12M-12 -12L-14 -21M3 -4Q15 -14 2 -23')
 }
 function eye(){
  p('M-27 -15L-13 -18L23 -6L11 14L-9 16L-21 8Z',D,1.6)
  at(0,0,1,0,()=>{
   p('M-19 -12Q1 -15 17 -4Q15 14 -5 13Q-19 11 -19 -12Z',G(0,-12,0,13,'#191420','#050b14','#294039'),2.1,'#080813')
   E(1,0,10.5,11,bug?'#446445':'#375a58')
   E(2,-1,8.5,10,'#030512')
   P('M-16 -10Q-4 -12 10 -5Q-1 -7 -6 -3L-12 -1Z','#afb8d0')
   P('M-7 7Q-2 13 10 7Q-2 16 -7 7',bug?'#ade773':'#adfbff')
   l('M-8 7Q1 13 9 5',1.5,'#badb83');E(8,-4,4,3.5,'#fffde7');E(-9,5,1.5,1.5,'#c3effd')
  },max(.03,1-max(blink,hit*.96)))
  p('M-30 -21L-15 -24L14 -12L25 -7L13 -6L-20 -13Z',G(-10,-23,-8,-11,B,M),1.6)
  l('M-25 -13L-16 -10M-22 -8L-17 -7M-18 14Q-7 19 4 16M-17 17L-11 20')
 }
 function foot(x,y,r,far=false,sz=1){
  at(x,y,sz,r,()=>{
   p('M-9 -12L-3 -18L12 -13L24 -10L32 -3L24 0L-6 0Q-13 -2 -9 -12',far?D:S,2.3)
   for(let i=3;i>=0;i--)at(10+i*4.6,-5-i*1.15,1,0,()=>{
    p('M-4 -6Q4 -9 10 -4L15 2L-1 4Z',far?D:M,1.3)
    p('M7 -3Q15 -5 17 4Q13 1 8 2Z',far?S:G(10,-4,15,4,'#edc8a4','#955f53','#42313a'),1.15)
   })
   if(!far)P('M-6 -13L4 -14L17 -10L11 -7L2 -10L-8 -6Z',H)
  })
 }
 function cheek(){
  for(let s of [-1,1])for(let i=0;i<3;i++){
   const q=i*6+sin(6*t+i)*1.8
   l('M'+(s*14)+' '+i*5+' Q'+s*(49+i*4)+' '+(q-15)+' '+s*(87-6*i)+' '+(q*2-2),1.4,'#100e19db')
   if(i===1)l('M'+s*20+' 6Q'+s*51+' -7 '+s*75+' 7',.8,'#fce2b699')
  }
 }
 function frontHead(){
  for(let s of [-1,1])flip(s,()=>at(-57,-52,1,-.34+.05*sin(t*4+s)-run*.24,()=>ear(s===1&&bug),.97))
  p('M0 -86Q34 -88 54 -64L63 -38L71 -45L66 -17L71 -22L64 14L68 11L49 42L42 49L29 67L10 82L-10 82L-29 67L-42 49L-49 42L-68 11L-64 14L-71 -22L-66 -17L-71 -45L-63 -38L-54 -64Q-34 -88 0 -86Z',G(0,-87,0,58,H,M,S,D),3.7)
  for(let s of [-1,1])flip(s,()=>{
   P('M-66 -32L-48 -47L-53 -37L-32 -49L-19 -15L-29 -7L-32 -19L-44 -24L-57 -18L-52 -25L-63 -21L-59 -1Z',H)
   P('M-57 3L-63 -16L-58 -13L-56 -25L-49 -29L-55 -5L-46 14L-27 19L-31 30L-19 49L-42 37L-36 29L-53 24L-49 32L-64 11Z',M)
   P('M-60 -16L-58 -33L-47 -40L-51 -29Z',B)
   l('M-60 1L-55 14M-58 12L-54 19M-36 21L-26 25M-31 26L-27 31M-61 -36L-52 -44')
   P('M-64 -35L-53 -54L-46 -56L-48 -48L-40 -53L-28 -48L-44 -43L-42 -47L-55 -41Z',H)
   P('M-62 -22L-51 -38L-53 -32L-43 -37L-54 -26Z',B)
   P('M-66 -5L-55 10L-59 9L-49 20L-40 16L-40 22L-31 20L-36 27L-50 24L-46 29L-58 21Z',H)
   l('M-58 -47L-55 -50M-55 -44L-51 -49M-59 4L-52 10M-47 14L-39 18M-60 20L-53 25M-49 31L-43 34',1.1,S)
   at(-40,-1,.92,-.07,eye)
   p('M-10 7L-21 34L-33 53Q-41 66 -16 73L-1 67Z',G(-29,34,-9,60,S,M,'#a56f59'),1.55)
   P('M-18 44L-14 21L-27 47L-23 44L-33 59L-18 52Z',H)
   l('M-50 38L-45 41M-46 36L-40 40M-42 33L-39 35M-17 24L-13 14M-24 44L-19 38',1.15)
   for(let [x,y] of [[-28,55],[-20,51],[-21,61],[-15,54]])E(x,y,1.45,1.45,ink)
  })
  p('M-30 -57L-13 -74L11 -74L29 -59L23 -26L8 -6L0 9L-25 -22Z',G(0,-77,0,-9,B,H,M),2)
  P('M-27 -56L-14 -71L12 -71L22 -61L4 -66L-11 -62L-25 -41Z',V)
  p('M-21 -36L-14 -43H13L22 -37L17 -18L0 0L-18 -18Z',G(-9,-40,3,0,B,M),1.5)
  p('M-8 8L-2 1L10 9L14 47L6 61L-13 57Z',G(-12,4,11,5,H,M,D),1.5)
  P('M-5 10L-2 4L0 35L-5 53L-8 48Z',B)
  at(0,72,1,0,()=>{
   p('M-18 -4Q-11 13 0 12Q11 13 18 -4L0 -13Z',D,2)
   p('M-8 -3L-6 6H-1V-3M1 -3V7H6L9 -3Z','#ffe3b9',1.2)
  },.45+chomp*1.5)
  at(0,54+sin(13*t)*1.2,1,0,()=>{
   cheek()
   p('M-16 3Q-14 -2 -5 -1H6Q16 -2 16 5L9 13L0 17L-11 13Z',G(0,0,0,16,'#df998a','#7f4554','#36212d'),2)
   for(let s of [-1,1]){E(s*9,7,4,2.5,ink,0,ink,-s*.6);L(s*3,2,s*10,2,1.3,'#ffcfac')}
  })
 }


 function frontRat(){
  tail()
  const d=low*20+bob
  at(0,d,1,0,()=>{
   p('M-105 -44L-101 -113Q-104 -220 0 -224Q104 -220 101 -113L105 -44L76 -26L0 -34L-76 -26Z',G(0,-227,0,-55,H,S,D),3)
   P('M-90 -149Q-56 -233 22 -218L18 -212L43 -208Q-35 -213 -90 -149Z',B)
   P('M-49 -203L-16 -218L-22 -213L1 -220L-5 -215L13 -215L5 -210L25 -209L8 -207L-2 -203L-6 -208L-25 -202L-21 -207Z',H)
   l('M-35 -202L-19 -209M-24 -202L-15 -205M16 -207L30 -204M23 -209L31 -206',1.1,M)
   for(const s of [-1,1])flip(s,()=>{
    const out=8*run*s*wave
    at(-99,-54,1,out*.025,()=>{
     p('M6 -94Q-29 -80 -21 -57L-23 -47L-18 -48L-27 -14L-17 14L-1 16L15 6L13 -16L29 -45Z',G(-24,-49,14,-37,H,S,D),2.6)
     P('M-11 -76L-18 -54L-12 -60L-16 -38L-5 -42L3 -71Z',B)
     P('M-15 -59L-10 -69L-5 -67L-4 -54L-12 -41L-10 -52L-17 -43Z',H)
     l('M-18 -28L-9 -39M-16 -23L-11 -28M-2 -54L4 -68M-11 -3L-18 -4',1.2)
     foot(-16,17-d,0,true,.76)
     l('M-17 10L-7 9L4 12M-14 13L-6 13M1 14L9 14',1,'#81574a')
    })
    const q=run*max(0,s*wave)*19
    at(-65,-15-d-q,1,0,()=>{
     p('M-8 -104Q-28 -89 -29 -64L-23 -42L-20 5L3 6L5 -38L23 -70L19 -91Z',G(-24,-54,10,-51,M,D),2.8)
     P('M-19 -86L-25 -63L-20 -51L-17 -33L-13 -51L-7 -55L-11 -71L0 -86Z',H)
     P('M-17 -30L-13 -37L-12 -28L-5 -35L-9 -17L-14 -24L-15 -17Z',M)
     l('M-17 -47L-11 -55M-16 -42L-11 -48M-9 -65L-1 -78',1.05)
     for(let j=-2;j<=1;j++){
      at(j*8-5,0,1,-.2*j,()=>{
       p('M-4 -12L-5 1L-3 8L3 9L4 0L3 -11',M,1.9)
       p('M-3 5L1 15L3 5Z',V,1.15)
       P('M-3 -8L0 -10L1 -1L-2 2Z',H)
      })
     }
    })
   })
  })
  at(0,-109+d+(hit*6),1,tilt,frontHead)
 }
 frontRat()
 c.restore()
}

window.HuntRatt=function(c,o={}){
 c.save()
 const {at,P,G,E,L,R,p,l}=kit(c)
 const front=!!o.front, fire=sat(o.fire), aim=+o.aim||0
 const D='#131421',S='#242932',M='#42493e',H='#777e59',B='#bdc585',V='#fffad6'
 const olive=(x,y,u,v)=>G(x,y,u,v,S,H,B,H,M,D), gold=(x,y,u,v)=>G(x,y,u,v,'#fffbad','#e2bb4c','#aa782c','#70411d')
 function rivet(x,y,r=3){
  E(x,y,r,r,olive(x,y-r,x+r*.2,y+r),1.2,D)
  L(x-r*.42,y+r*.42,x+r*.42,y-r*.42,max(.76,r*.26),D)
 }
 function band(x,y,w,h){
  at(x,y,w/40,0,()=>{
   p('M-20 -8Q-1 -11 20 -8V7Q0 11 -20 7Z',olive(-20,0,20,0),1.85)
   l('M-15 -5Q-7 -8 5 -6',1.4,V)
   rivet(-13,0,2.1);rivet(9,1,2)
  },h/18)
 }
 function leg(x,y,u,v,back){
  const rot=atan2(x-u,v-y),len=hypot(u-x,v-y)
  at(x,y,1,rot,()=>{
   R(-13,19,26,len-19,olive(-14,0,14,0),2.4,ink)
   L(-4,101,-4,len-13,1.7,V)
   band(0,len-19,36,13)
   const d=len*.62
   p('M-19 1V'+d+'Q0 '+(d+23)+' 19 '+d+'V1Z',olive(-19,0,19,0),2.9)
   p('M-12 24H9V'+(d-7)+'Q0 '+(d+9)+' -12 '+(d-7)+'Z',G(-12,0,11,0,H,B,H),1.5,M)
   L(-9,35,-9,d-16,1.35,V);band(0,27,43,14)
   at(0,0,1,0,()=>{
    p('M-32 -8Q-31 -34 -6 -36L14 -34Q42 -25 34 4L27 24L-25 25Z',olive(0,-35,0,24),3)
    E(-7,0,28,32,G(-14,-31,7,33,H,S,D),2.5)
    E(-7,0,22,25,olive(-18,-26,1,24),2)
    E(-6,1,14,16,S,1.8)
    E(-6,0,10,12,G(-6,-12,-6,12,B,M,D),1.1)
    L(-12,4,0,-4,3,D);L(-11,6,0,-2,1,B)
    for(let j=0;j<6;j++)rivet(-7+24*cos(j*PI/3),28*sin(j*PI/3),2)
   })
  })
  at(u,v-5,1,0,()=>{
   for(let j=-2;j<=2;j++)at(j*14,1-j*j,1,-j*.14,()=>{
    p('M-6 0L3 -3L6 4L2 14Q0 8 -6 5Z',G(-5,0,2,13,H,'#513926',ink),1.5)
   })
   p('M-37 -8L-28 -17Q0 -26 28 -17L37 -7L37 3Q4 17 -37 3Z',olive(-39,0,39,0),2.8)
   E(0,-8,37,11,G(-6,-17,4,5,B,H,M),1.6)
   E(0,-11,17,6,S,1.5)
   band(0,-15,32,10)
   if(back)E(0,-4,35,11,'#130e2448')
  })
 }
 function hull(){
  p('M-102 -259Q-107 -229 -101 -172Q-88 -86 -42 -68Q-18 -56 21 -65Q78 -77 87 -158L90 -247Z',G(-99,-202,85,-135,S,M,H,M,S,D),4)
  P('M-98 -185L-78 -182L-67 -116L-51 -89L-36 -73L-57 -84L-81 -115Z',H)
  p('M-54 -202L21 -208L27 -143L9 -79L-3 -66L-32 -68L-54 -85L-62 -118Z',G(-65,-126,20,-115,S,H,M),2.3)
  P('M-49 -174L-26 -174L-30 -74L-45 -86L-52 -126Z',M)
  l('M-44 -164L-42 -101L-32 -70M4 -160L-4 -88L-10 -67',1.6)
  for(let i=0;i<5;i++){rivet(-53+i*2,-142+14*i,2.8);rivet(17-i*2,-143+14*i,2.8)}
  p('M-53 -73Q-80 -50 -57 -31Q-24 -11 12 -35Q39 -58 4 -73Z',G(-65,-50,17,-68,D,M,H,M,S),3)
  l('M-51 -73Q-32 -70 -32 -25M1 -71Q15 -45 -2 -30',1.7)
  for(let i=0;i<3;i++){rivet(-46+i*3,-62+i*13,2.3);rivet(0+i,-62+i*11,2.4)}
  p('M-107 -265L-103 -194L-76 -186L62 -196L89 -214L93 -261Z',G(-100,-230,85,-242,D,M,H,S,D),3)
  for(let x=-86;x<=77;x+=26){rivet(x,-214);rivet(x,-233)}
  p('M-106 -233L-126 -228V-177L-104 -171L-80 -183L-77 -222Z',olive(-129,0,-79,0),2.7)
  p('M-126 -228L-104 -239L-77 -222L-101 -209Z',H,1.75)
  for(let i=0;i<3;i++)rivet(-114,-212+i*12,2.4)
 }
 function crown(){
  // 斗状外壳和散热槽
  p('M-106 -258L-122 -340L-78 -371Q-55 -363 -32 -355L45 -330Q84 -313 79 -276L58 -237Z',G(-117,-347,66,-243,M,S,D),3.8)
  p('M-116 -336L-77 -363Q-54 -353 -38 -348L31 -325Q73 -313 73 -279L46 -240L-88 -257Z',G(-19,-358,-13,-243,S,'#121220','#303322'),2)
  for(let j=0;j<7;j++)at(-102+j*24,-333+(j===0?6:(j-1)*7),1,-.12,()=>{
   p('M-4 2Q0 -5 4 2V44Q0 52 -4 44Z','#10121b',1,'#4b4c3d')
  })
  // 凸轮、金色回转支架及单孔击锤
  for(let k of [1,-1])at(-14+k*41,-273+k*7,1,-.15,()=>{
   E(0,0,28,39,gold(-21,-38,14,22),2.5)
   p('M-22 18L-19 -12L-10 -36L5 -44L19 -30L23 14Z',gold(-8,-35,9,10),2.3)
   P('M-18 -15L-10 -35L3 -42L13 -32L3 -29L-9 -16Z','#fffab4')
   p('M-10 -16L4 -29L16 -32L14 14L-4 21Z','#a58535',1.7)
   rivet(8,-14,3.7)
  })
  at(-15,-274,1,-.13-.31*fire,()=>{
   p('M-24 20L-26 -11L-10 -34L-10 -65L10 -69L17 -36L25 -30L31 5Z',gold(-6,-58,1,14),2.6)
   p('M-15 -54V-79L7 -87L24 -80V-51L6 -44Z',gold(-13,-81,24,-52),2.7)
   p('M-15 -79L8 -88L24 -80L2 -73Z','#fff7a6',1.9)
   p('M2 -73L24 -80V-51L2 -45Z',gold(11,-76,16,-42),1.85)
   E(12,-60,6,6.6,S,1.45);E(13,-61,3.9,4.1,'#5eeac6')
   p('M10 -59L14 -65L27 -60L15 -56Z',G(10,-64,22,-58,B,'#7e8968',S),1.3)
   p('M-22 -15L-12 -34L9 -37L26 -30L10 -20Z','#ffe886',2.1)
   l('M10 -20V4M-12 -34L4 -42L11 -37')
  })
  p('M-122 -340Q-113 -285 -77 -272Q-42 -256 8 -260Q59 -265 76 -299L80 -256Q62 -209 0 -205Q-82 -199 -106 -245Z',G(-113,-250,76,-254,S,M,H,B,H,M,S),3.6)
  l('M-120 -330Q-103 -266 -44 -259Q38 -243 75 -289',2.3,B)
  l('M-94 -275Q-70 -251 -25 -252Q27 -248 61 -269',1.3)
  for(let j=0;j<7;j++)at(-91+j*25,-267+max(0,1-pow((j-3.45)/3,2))*19,1,-.18+j*.033,()=>{
   if(j===5) return
   p('M-4 2Q0 -5 4 2L4 28Q0 38 -4 28Z',D,1.5)
   L(-2,3,-2,26,1.3,'#080814')
   l('M6 5V28L3 34',1,'#d9d69a')
  })
  p('M19 -261L47 -267L47 -217L22 -207Z',olive(17,0,47,0),2.2)
  p('M19 -262L7 -275L34 -279L47 -267Z',H,2)
  E(26,-272,6,3,D);rivet(33,-247);rivet(34,-229)
 }


 function mount(){
  for(let s of [-1,1])at(30+s*54,-178,1,-.11,()=>{
   p('M-19 -5V22L16 22L23 11V-16Z',G(-20,-4,24,17,M,S,D),2.6)
   p('M-19 -5L-13 -17H23L16 -4Z',G(-5,-16,15,-2,B,H),1.9)
   for(let i=0;i<2;i++)rivet(-11+i*17,9,2)
  })
  E(30,-186,39,60,G(0,-234,38,-131,H,M,S,D),3.6)
  E(34,-193,33,48,olive(7,-203,65,-204),2.6)
  p('M6 -192Q7 -160 28 -154L56 -165L51 -140L26 -130L7 -140L-2 -179Z',G(-2,-179,58,-136,M,H,M,S),2)
  rivet(12,-152);rivet(32,-141)
  E(38,-201,28,38,G(13,-229,54,-181,B,M,S,D),2.2)
 }
 function barrel(){
  const len=front ? 99 : 169, q=front ? 65 : 38
  const x=len*.58
  // 上管、束环、下方锁扣
  const h=18,yy=front?-53:-49
  p('M-1 -14L1 -35L'+x+' '+(yy-h)+'V'+(2*h)+'L3 15Z',G(0,yy-h,0,yy+h,M,B,H,M,D),2.4)
  p('M1 -14L4 -35L'+x+' '+(yy-h)+'V'+(yy+h)+'Z',G(0,yy-h,0,yy+h,H,B,H,M,D),1.8)
  E(x,yy,front?14:12,h,B,2.2)
  E(x+1,yy,front?11:9,h-3,D,1.6)
  if(!front){
   E(x+2,yy,8,13,G(x-5,yy-11,x+7,yy+11,'#eaffd8','#71ccc0','#224556','#161426','#418084'),1.5)
   E(x+1,yy,4,8,'#132737')
   E(x-1,yy-6,2,4,'#ffffd4')
   E(x+6,yy+6,1,2,'#97ffcb')
  }
  const w=front?35:21
  p('M0 -18L'+x+' '+(-w)+'V'+(w+2)+'L0 20Z',olive(0,-w,0,w),2.6)
  L(3,-9,x,-w*.6,2.3,V)
  at(x-15,0,1,0,()=>{
   p('M-4 -37L5 -37L12 7L6 26L-3 28L-6 16Z',olive(-6,0,12,0),2.4)
   rivet(0,-24);rivet(3,18)
   p('M-12 25H8L12 32H-14Z',H,1.7)
  })
  E(x,0,front?15:6,w+2,M,1.8)
  if(front){
   p('M9 -15L'+len+' '+(-q)+'V'+q+'L8 17Z',G(0,-q+3,0,q,H,B,H,M,S,D),2.8)
   P('M17 0L'+len+' -7V'+(q-3)+'L16 14Z','#18182880')
   P('M28 -19L'+len+' '+(-q+9)+'V'+(-q+16)+'Z','#fff799')
  }else{
   p('M'+x+' -16L'+len+' '+(-q)+'V'+q+'L'+x+' 17Z',G(x,-q,x,q,H,B,H,M,S,D),2.4)
   P('M101 -13L166 -31L165 -23L105 -9Z',V)
   P('M102 2L169 8L169 36L101 15Z','#13112280')
   l('M103 3L167 8M136 19L149 23',1.3,S)
   for(const [xx,h] of [[110,20],[119,23]]){
    p('M'+xx+' -'+h+'l6 -2q-14 20 0 '+(2*h+4)+'l-6 -2q-13 -18 0 -'+(2*h)+'Z',olive(0,-h,0,h),1.7)
   }
  }
  const rx=front?q*.94:q*.62
  E(len,0,rx,q,G(len-rx,-q,len+rx,q,B,H,S,M,B),2.6)
  E(len+1,0,rx*.79,q*.84,G(len,-q*.75,len,q*.75,'#060716','#120d17','#080b19'),1.2)
  if(!front){
   E(len-1,0,rx*.62,q*.65,'#121720',1.5,S)
   E(len-5,1,rx*.32,q*.39,'#020810',1.3,'#4d5c46')
   for(let j=0;j<8;j++)rivet(len+rx*.9*cos(j*PI/4),q*.92*sin(j*PI/4),1.65)
   l('M166 -35Q177 -36 185 -22',1.8,V)
   l('M173 23Q183 19 184 -6',1.1,'#6abea5')
  }
  if(front){
   E(len-2,0,rx*.69,q*.72,null,1.5,S);E(len-8,-1,rx*.46,q*.52,null,1.1,S)
   E(len-14,0,rx*.25,q*.28,'#07070d',1.2,S)
   for(let j=0;j<8;j++)rivet(len+rx*.89*cos(j*PI/4),q*.92*sin(j*PI/4),2.3)

   l('M69 -14Q73 -39 95 -44M83 26Q96 39 110 30',1.3,'#74bbae72')
   l('M'+(len+7)+' '+(-q+4)+'q27 3 39 23',2.1,V)
  }
 }
 if(!front)leg(68,-228,131,-21,true)
 hull()
 crown()
 leg(-113,-207,-147,-16,false)
 mount()
 if(front)leg(90,-199,152,-16,false)
 at(35,-200,1,aim,()=>at(0,front?10:0,1,0,barrel))
 c.restore()
}

function plate(id,x,y,scale,fn){
 const c=new Ink(id)
 KPrism(c).at(x,y,scale,0,()=>fn(c))
 c.export()
}
plate('bug_eaten',331,633,1.795,c=>HuntRat(c,1.11,{bug:true,front:true,tilt:-.062,mouth:.58}))
plate('ratt',272,617,1.33,c=>HuntRatt(c,{front:false,aim:-.129}))
// Muzzle centre (134,-190) maps to (477.58,347.70) in the 600 x 720 viewBox.
plate('ratt_front',294,608,1.37,c=>HuntRatt(c,{front:true,aim:0}))
