(()=>{
'use strict'
const {sin,PI}=Math
// 头部局部坐标，眼线 y=0。发尖在蛋壳破裂时先向外散开，再弹回。
window.KHair=function(c,a,t){
 c.save()
 const pen=(d,f,s='#19152e',w=3.7)=>{let q=new Path2D(d);if(f){c.fillStyle=f;c.fill(q)}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(q)}}
 const g=c.createLinearGradient(-48,-272,33,0)
 ;['#fffee0','#e2e4ca','#8993a2','#424d6a','#323654'].forEach((v,i)=>g.addColorStop(i*.25,v))
 c.scale(1+(1-a)*.11,.62+.38*a)
 const base='M-110 -21Q-158 -43 -165 -120L-131 -104Q-175 -171 -140 -245Q-129 -211 -80 -191L-63 -169Q-104 -209 -88 -281L-26 -222L0 -162Q12 -222 69 -252L89 -298L94 -197L75 -148Q127 -177 151 -221Q157 -157 115 -128L158 -150L140 -98L155 -103L115 -36L83 -66L66 -85L54 -59L39 -85L-5 -62L-28 -47L-65 -16L-85 -20Z'
 pen(base,g)
 c.save();c.clip(new Path2D(base))
 for(let j=-4;j<=4;j++){
  let x=j*39-25,v=j*21
  pen('M'+x+' -267Q'+(x-22)+' -199 '+v+' -170T'+(v*.55)+' -62Q'+(v+18)+' -138 '+(x+3)+' -169Z','#3e4b69aa',null)
 }
 pen('M-160 -154Q-109 -118 -68 -129L-32 -99Q-110 -107 -143 -127L-90 -84L-48 -74L-100 -72L-62 -3L-200 -50Z','#2b304e',null)
 pen('M-129 -194Q-118 -178 -67 -153M-81 -245L-14 -168M35 -161Q69 -182 74 -229M95 -133Q108 -135 136 -166M-163 -90L-98 -57',null,'#fef8d8',6)
 c.restore()
 for(let j=0;j<3;j++){
  c.save();c.translate(58-j*58,-81);c.rotate(.14-.44*j+.036*sin(5*t+2*j));c.scale(j===0?1:-1,1)
  pen('M6 15Q-13 -1 -12 -42Q-11 -81 32 -105Q75 -126 77 -157Q112 -83 49 -63Q-4 -45 6 15Z',g,'#252039',3)
  pen('M-4 -25Q-9 -85 47 -99L72 -122Q61 -89 45 -85Q12 -75 -4 -25Z','#fff9d5',null)
  pen('M21 -44L12 -77L2 -50L-2 -24L8 17Z','#404668',null)
  c.restore()
 }
 pen('M-103 -48Q-67 -88 -38 -57Q-58 -18 -36 -8L-67 -15L-85 -55Z','#657288',null)
 c.restore()
}
window.KPrism=(c)=>{
 const at=(x,y,s,r,fn,sy=s)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,sy);fn();c.restore()}
 const P=(d,f,n=0,col='#171323')=>{const q=new Path2D(d);if(f){c.fillStyle=f;c.fill(q)}if(n){c.lineWidth=n;c.strokeStyle=col;c.stroke(q)}}
 const G=(x,y,u,v,...colors)=>{const g=c.createLinearGradient(x,y,u,v);colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g}
 const E=(x,y,a,b,f,n=0,s='#161025',r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(n){c.lineWidth=n;c.strokeStyle=s;c.stroke()}}
 const L=(x,y,u,v,w,f)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=f;c.stroke()}
 const R=(x,y,a,b,f,n=0,s='#22152e')=>{c.fillStyle=f;c.fillRect(x,y,a,b);if(n){c.lineWidth=n;c.strokeStyle=s;c.strokeRect(x,y,a,b)}}
 return {at,P,G,E,L,R}
}
window.KEcho=function(c,t,opt={}){
 const {at,P,G,E,L}=KPrism(c)
 const deep='#163c36',lime='#c8ff96',armor='#236454'
 const {punch=0,curl=0,yell=.15}=opt
 const green=G(-200,-50,97,-279,'#133534','#3a9562','#82d7a0','#abffb6')
 const metal=G(-8,-51,20,52,'#704224','#ffdf71','#ffe59b','#a16b17','#fff196')
 c.save()
 // 锥形分节尾，根部跟随身体，尾尖能独立卷起。
 let pts=[]
 for(let j=0;j<=48;j++){
  const u=j/48,z=u*(2.3+1.85*curl)
  pts.push([-47-567*u+205*u*curl+168*sin(z+.42),40+220*sin(u*3.9)-131*u*curl+36*u*sin(t*4+u*5)])
 }
 for(let j=47;j>=0;j--){
  let [x,y]=pts[j],[a,b]=pts[j+1],r=60-52*j/48
  L(x,y,a,b,r*2+5,deep);L(x,y,a,b,r*2,j<11?'#79bf51':'#36b688')
  L(x,y-r*.52,a,b-r*.52,r*.37,'#abef88')
  if(j%3===0&&j>5)at(x,y,r/55,1.2*j,()=>P('M-37 -5Q-22 -33 -3 -22L31 -34L21 -11L38 7L2 22L-12 7L-31 23Z','#153b35'))
 }
 for(let i=0;i<6;i++){
  let [x,y]=pts[i*2];at(x,y,1-i*.045,.4+i*.13,()=>P('M-39 -64Q-56 5 -43 45L-7 67L27 55Q62 9 40 -56L3 -72Z',green,4,deep))
 }
 function fist(x,y,scale,r,open=false){
  at(x,y,scale,r,()=>{
   E(-13,0,43,50,green,4,deep)
   for(let j=0;j<4;j++)at(10,-31+22*j,1,(j-1.5)*.11,()=>{
    let a=open?75-6*j:27
    P('M-16 -13Q4 -17 '+a+' -9Q'+(a+17)+' -1 '+a+' 11L-17 13L-22 2Z',green,3,deep)
    L(6,-11,4,7,2,deep);L(18,-7,a-4,-6,3,lime)
   })
   P('M-42 -23Q-34 -58 -4 -46L22 -12Q15 7 -5 -5L-18 -17Z',green,4,deep)
  })
 }
 function arm(far){
  let x=far?53:-72,y=-35
  let q=far?0:punch
  let a=far?142:-147+178*q,b=far?37:49-82*q,m=far?192:12+279*q,n=far?2:-47-14*q
  for(let [x0,y0,x1,y1]of [[x,y,a,b],[a,b,m,n]]){
    L(x0,y0,x1,y1,69,deep);L(x0,y0,x1,y1,61,armor)
    for(let j=0;j<5;j++){
     let u=j*.2
     at(x0+(x1-x0)*u,y0+(y1-y0)*u,1,Math.atan2(y1-y0,x1-x0),()=>{
      E(7,0,20,34,green,3,deep);E(8,-19,9,6,'#bcfabe')
     })
    }
  }
  fist(m,n,far?.68:.93+q*.26,-.18,far)
 }
 arm(true)
 P('M-97 -88L36 -101L88 -50L81 42L52 106L7 130L-48 100L-89 36Z',G(-69,96,31,-76,'#1b5136','#83b847','#456d24'),6,deep)
 for(let j=0;j<4;j++){let y=j*36-24;P('M-49 '+y+'q50 32 105 -6l-10 30q-62 35 -91 -4Z',j%2?'#77aa46':'#98c753',3,deep)}
 P('M-21 -104Q-20 -2 79 22L94 -41L99 -95Z','#223531',5,deep)
 P('M27 -53Q48 -30 85 -43Q60 0 27 -53Z','#e9898b',3,deep)
 for(let i=0;i<3;i++)E(31+20*i,-42+yell*4,7,9,'#fff1a1')
 for(let j of [-1,1]){
   at(40+j*85,-103,j===-1?1.2:.83,.07-j*.31,()=>{
    E(0,0,66,44,metal,5,'#3a241e')
    for(let a=-36;a<56;a+=19)P('M'+a+' -35q14 34 1 72',null,3,'#81572c')
    E(-3,-15,40,7,'#fff7a89e')
    L(29,-4,42,-2,7,'#281d20')
   })
 }
 // 圆盔、金色通风格栅、头尖铆钉。
 P('M-150 -63C-169 -143 -125 -299 -4 -307Q123 -313 165 -186Q197 -133 167 -94L121 -100Q79 -119 42 -85Q17 -63 -7 -96Q-73 -130 -107 -72Z',green,6,deep)
 P('M-144 -97Q-116 -243 -57 -204Q-80 -103 -3 -102Q-69 -144 -107 -80Z','#256b4c')
 P('M-114 -185Q-80 -341 66 -281Q-75 -286 -114 -185Z','#d3ffd1')
 P('M-159 -73Q-119 -126 -80 -156M-155 -64Q-115 -101 -68 -103Q-35 -107 -11 -92Q19 -66 46 -98Q121 -125 164 -99',null,4,'#c5ffc6')
 E(89,-221,23,45,'#f0ffe489',0,null,-.52)
 P('M-33 -296L-4 -341L24 -300Z',metal,4,'#6c4d2c')
 E(-102,-59,51,48,green,5,deep)
 E(-106,-57,31,26,metal,3,deep)
 P('M-125 -51L-114 -67L-104 -54L-92 -67L-86 -52L-101 -41Z','#664d20',3)
 arm(false)
 c.restore()
}
})()
