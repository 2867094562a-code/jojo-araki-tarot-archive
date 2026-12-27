// 托尼欧 · 眼线原点，正面与侧身共用肩线。帽章、围巾、眉梢及口型分层。
'use strict'
const pi=Math.PI,{sin}=Math
const paths=new Map()
function TableInk(c){
 const K='#211629',W='#fffdea'
 const at=(x,y,s,f,a=0,v=s)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(s,v);f();c.restore()}
 const alpha=(x,f)=>{if(x>0){c.save();c.globalAlpha*=Math.min(1,x);f();c.restore()}}
 const path=d=>{if(paths.has(d))return paths.get(d);let i=new Path2D(d);if(paths.size<2600)paths.set(d,i);return i}
 const draw=(q,f,w=0,k=K)=>{
  if(f){
   c.fillStyle=f
   if(q)c.fill(q)
   else c.fill()
  }
  if(w){
   c.lineWidth=w;c.strokeStyle=k
   if(q)c.stroke(q)
   else c.stroke()
  }
 }
 const P=(d,f,w=0,k=K)=>draw(path(d),f,w,k),L=(d,k=K,w=2)=>P(d,null,w,k)
 const B=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
 const E=(x,y,a,b,f,w=0,k=K,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,pi*2);draw(null,f,w,k)}
 const clip=(d,f)=>{c.save();c.clip(path(d));f();c.restore()}
 const G=(x,y,z,b,...cs)=>{const g=c.createLinearGradient(x,y,z,b);cs.forEach((v,i)=>g.addColorStop(i/(cs.length-1),v));return g}
 const R=(x,y,r,...cs)=>{const g=c.createRadialGradient(x,y,0,x,y,r);cs.forEach((v,i)=>g.addColorStop(i/(cs.length-1),v));return g}
 const gold=(x,y,a,b)=>G(x,y,a,b,'#7d3a22','#edb748','#fff4b5','#d7a447','#8a4b1c')
 const spark=(x,y,s,col=W)=>at(x,y,s,()=>{E(0,0,65,65,R(0,0,65,'#fff9b9cd','#ffc05f36','#ff9b5100'));P('M0 -53L5 -5L38 0L5 6L0 55L-5 6L-37 0L-4 -6Z',col)})
 const txt=(s,x,y,n,col,face='Georgia',align='center')=>{c.font='bold '+n+'px '+face;c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)}
 const rag=(d,op=1)=>alpha(op,()=>P(d,'#56334655'))
 return {K,W,at,alpha,path,P,L,B,E,clip,G,R,gold,spark,txt,rag}
}
function Tonio(c,t,q={}){
 const {K,W,at,P,L,E,clip,G,gold,spark}=TableInk(c)
 const skin=G(-112,8,111,23,'#cb8167','#ffc69c','#ffdbb8','#ffd4ac')
 const shirt=G(-232,140,260,310,'#7b91ad','#deebed','#fffcf4','#c2d3e2','#fffef6')
 const red=G(-121,170,95,275,'#811632','#d92e3d','#fb5b4b','#af1839','#631834')
 const s=q.speech??(q.mood==='angry'?.81:0),smile=q.mood==='joy',dark=q.mood==='angry',side=q.side?1:0,gaze=q.aim||0,blink=q.blink||0

 function eye(x,y,z,far=false){
  at(x,y,z,()=>{
   P('M-43 -10Q-24 -33 23 -23L40 -4L29 1L11 -11L-21 -5L-27 4Z','#993e4544')
   L('M-35 -11Q-24 -24 -4 -20M17 -19L28 -11','#753842',1.7)
   at(0,0,1,()=>{
    const d='M-35 2Q-9 -18 25 -8L32 1L23 7Q2 14 -21 11Z'
    P(d,'#fffcf3',1.7)
    clip(d,()=>{
     at((far?-1:1)*(gaze*9+side*4),1,1,()=>{
      E(0,0,12.3,13,G(0,-12,0,14,'#050f27','#1e8caa','#86eeea'),1.8)
      E(0,-2,5.5,8,K);E(-5,-3,3,3.5,W);E(5,5,1.6,1.7,W)
     })
     P('M-41 -28H42V7Q6 -6 -38 3Z','#27143446')
    })
    P('M-42 4L-31 -6Q-10 -17 26 -10L33 0Q24 -7 0 -6L-21 -2L-34 4Z',K)
   },0,Math.max(.03,1-blink))
   if(blink>.7)L(smile?'M-36 2Q-5 -20 28 0':'M-35 -3Q-13 10 30 2',K,3)
   at(1,dark?-17:smile?-33:-28,1,()=>P('M-46 3L-36 -9Q-13 -13 26 -6L40 1L9 0L-34 -2Z','#70532c',2),dark?.21:smile?-.07:.03)
   L('M-24 14L-10 18M-15 15L-7 16','#9e695b',1.3)
  },dark?.16:smile?-.065:0,1)
 }
 function face(){
   P('M-98 14L-111 -119L93 -117L101 -70L82 -17L39 -62L-72 26Z','#695332',4)
   const d=side?'M-83 31L-101 -109L94 -107L106 -30L103 -7L126 40L109 51L108 73L112 100L103 132L74 145L19 123L-46 86Z':'M-93 12L-100 -92L71 -119L99 -62L95 7L84 74L55 124L27 147L-13 147L-66 99L-82 65Z'
   P(d,skin,3.8)
   clip(d,()=>{
    P('M-97 -83L-61 -44L-70 28L-59 82L-16 135L16 151L-108 136Z','#a257514f')
    P('M-105 -95Q-32 -52 103 -74L106 -51Q-24 -58 -103 -47Z','#b2534844')
    P('M-99 -103L-49 -109L-52 -45L-64 -30L-67 2L-94 -5Z',G(-94,-50,-59,-33,'#604828','#ae8b4a','#674123'))
    L('M-83 -47L-62 -43M-86 -38L-61 -35M-83 -30L-71 -27','#443025',2.1)
    if(!side){
     P('M70 -92L95 10L123 -36L113 -104Z','#806438')
     L('M83 -45L96 -41M88 -38L96 -33','#493425')
    }
    if(dark)P('M-102 -78H114L103 4L45 -1L24 10L-12 -8L-89 31Z','#391631bf')
    eye(side?48:-30,1,side?1.02:1.03)
    if(!side)eye(57,0,-.84,true)
    at(side?83:16,5,1,()=>{
      P('M-8 -3L-15 36L-5 48L9 52L21 45L-3 38Z','#c6765c8a')
      L('M-6 4L-10 32M-7 46L0 50L11 50L16 46','#7e3e36',1.8)
      P('M1 6L11 32L22 40L4 42Z','#fff4ce')
    })
    at(side?76:20,86,side?.82:1,()=>{
     if(s>.07||smile){
      at(0,0,1,()=>{
       P('M-46 -10Q-11 -3 44 -9Q36 19 9 19L-10 19Q-38 13 -46 -10Z','#5a1d31',2.8)
       P('M-42 -8Q-4 -2 40 -8L35 0Q10 5 -34 1Z','#fffdf2')
       P('M-23 13Q-9 3 24 11Q13 20 -11 16Z','#e5847d')
      },.025,(smile?.53:.2)+s*.88)
      L('M-22 25Q2 30 21 26','#ad6957',2)
     }else{
      P('M-39 1L-12 -5L-1 -4L11 -6L38 -2L12 9L-10 10Z','#b2645e')
      L('M-40 0Q-2 5 37 -2',K,2.6)
      L('M-12 6H9','#ffe0c4',2.4)
     }
    })
    L('M-68 5L-54 17M-65 2L-57 9','#9e5e53',1.5)
   })
   at(-83,22,1,()=>{
    P('M5 -23Q-30 -66 -33 -26Q-31 10 -7 30Q2 36 8 25',skin,3)
    P('M-9 21L-23 -6Q-20 -35 -3 -17L-12 -11L-4 1Z','#b57058')
    L('M-21 -8L-17 -22L-6 -20M-12 -10L-5 1L-11 10',K,1.8)
   })
   // 主厨高帽
   const hat='M-113 -57L-128 -265Q-83 -295 49 -285L109 -272L110 -62Q15 -87 -113 -57Z'
   P(hat,G(-119,-239,110,-216,'#93adc8','#eef9f9','#ffffff','#f8f9fb','#bccfe2'),4)
   clip(hat,()=>{
    P('M-128 -246L-102 -253L-86 -133L-49 -229L-64 -131L-89 -122L-74 -64L-140 -56ZM90 -273L68 -148L86 -91L106 -99L117 -256Z','#839ab94c')
    P('M-111 -280L-56 -287L-78 -215L-96 -172ZM-39 -270H75L66 -258L-41 -246Z',W)
    const stripe=side?'M-144 -188Q34 -174 81 -127Q97 -148 120 -144':'M-124 -147Q-17 -165 58 -130Q85 -158 119 -154'
    L(stripe,'#61738e',8);L(stripe,W,4)
    L('M-94 -136L-88 -92M77 -229L72 -202M-69 -232L-71 -178','#8c9db8',1.7)
   })
   at(side?83:59,-103,side?.8:1,()=>{
    P('M-30 -15Q-16 -30 0 -18Q17 -29 31 -13L25 5L6 23L-7 25Q-36 13 -30 -15Z',gold(-24,-18,26,25),2.6)
    P('M-5 -21H6V-8H17V2H6V14H-5V2H-18V-8H-5Z','#815327',1.5)
    L('M-24 -13L-17 -18M12 -13L21 -14',W,3)
    if(smile)spark(-21,-14,.27+.09*sin(5*t))
   },.1)
 }
 P('M-64 42L72 51L84 214L-58 237L-99 174Z',skin,4)
 P('M-61 68L64 119L33 167L0 183L-61 139Z','#b36a5b')
 for(let sign of [-1,1])at(sign*236,252,sign,()=>{
  P('M-52 23L59 25L55 112Q68 188 46 266L10 456L-57 457L-46 189Z',skin,3)
  P('M-52 49L48 32L61 94L-19 112L-37 201L-52 157Z','#a2514777')
  L('M23 233L10 285M31 242L19 277','#ae604d',1.6)
 },sign*.034,1)
 const jacket='M-227 736L-249 329L-307 336Q-296 198 -208 179L-99 132L18 208L100 145L225 200Q285 217 302 319L213 348L189 722Z'
 P(jacket,shirt,4)
 clip(jacket,()=>{
  P('M-268 221L-202 232L-167 307L-150 256L-119 377L142 406L-236 454ZM201 219L168 299L206 381L243 218Z','#5a769545')
  L('M-213 209L-177 310M-256 227L-225 249L-198 303M223 218L191 276L216 242','#41516a',2.3)
 })
 P('M-96 119L-80 104L-3 164L11 226L31 153L92 115L97 170L20 248L-8 263L-94 178Z',shirt,3)
 L('M-82 133L-23 176L-14 200M42 174L81 149M36 197L73 175','#7091a6',2)
 P('M-100 136Q-146 188 -38 245L-8 281L36 261Q135 172 100 140L79 180L17 235L-38 203Z',red,4)
 P('M-96 174L-16 234L16 240L82 184L13 261L-41 227Z','#77112f')
 P('M-19 240Q4 233 37 243L17 289H-8Z',red,2.8)
 L('M-113 165L-134 283M134 175L147 285','#667993',15);L('M-113 165L-134 283M134 175L147 285','#ecf5fc',10)
 P('M-191 253Q7 275 196 249L218 719L-210 721Z',G(-206,326,214,540,'#fffff5','#c6d9ec','#f9fffe','#89a5bb'),3)
 L('M-186 265Q-2 288 188 263M-134 400Q-9 442 127 392M-124 436L-10 420','#63728d',2.7)
 for(let x of [-139,145])at(x,284,1,()=>P('M-21 -11H20V0H7V24H-6V0H-21Z',gold(-27,-8,23,19),2.2))
 at(-5,117,1,()=>{c.translate(5,-117);face()},q.tilt||0)
}

// 厨房演员：前菜、意面与主菜的食材、餐具和替身均可单独调用。
function TonioDishes(c,t){
 const {K,W,at,alpha,P,L,E,G,R}=TableInk(c)
 const {sin,cos,PI}=Math,ivory='#fffee6'
 const olive=G(-31,-30,33,38,'#92b84f','#376438','#18362b')
 // Keep the palette order stable for Ink’s gradient IDs in existing exports.
 G(-8,0,20,0,'#4c5267','#f3f7fc','#8996ab','#404354')
 G(-75,-90,46,97,'#ff9751','#ef4124','#c11f27','#681833')
 function leaf(x,y,s,a){
  at(x,y,s,()=>{
    P('M-48 4Q-28 -38 39 -13L65 5Q-1 52 -48 4Z',G(-22,-21,7,29,'#c6e252','#5cac3d','#1a693a','#124b33'),1.5,'#27552d')
    L('M-43 4L38 0M-24 5L-6 -9M-6 4L17 -8M-16 4L10 17M5 4L27 11','#d2e061',1.7)
  },a)
 }
 function plate(){
  E(0,28,368,188,'#35213777')
  E(0,16,367,183,G(0,-166,0,160,'#e9eef7','#dcd4de','#9393b0'),3,'#575671')
  E(0,0,370,182,G(6,-155,30,150,'#ffffff','#cadfea','#fffdf7'),3,'#495175')
  E(0,-10,349,164,null,2.4,'#dfb874')
  E(0,-6,292,125,G(0,-123,40,126,'#acb5c7','#f5f8fa','#ffffff'),2,'#adb1bf')
 }
 function spaghetti(){
  plate()
  E(-7,-14,255,103,'#d05e2e');E(0,-65,224,94,'#b3381d')
  for(let i=0;i<60;i++){
   let z=i/60,a=sin(i*7.69)*.23,x=sin(i*3.34)*34
   at(x,-10-98*z,1,()=>{
    const xx=194-106*z+cos(3.3*i)*21
    E(0,0,xx,47-13*z,null,13,'#a73d1e')
    E(0,0,xx,47-13*z,null,10,i%4===0?'#fc8d34':'#ffaa48')
    E(0,-2,xx,47-13*z,null,3,'#ffd666')
   },a)
  }
  P('M-185 -95Q-180 -161 -113 -155Q-77 -223 11 -195Q83 -197 102 -157Q111 -171 161 -140L194 -74L159 -65L129 -83Q88 -12 46 -55L19 -78L-25 -46Q-58 -52 -80 -88L-98 -43L-128 -59L-151 -114Z',G(-65,-164,-10,-54,'#fa7e34','#ef4a22','#b42a21'))
  for(let i=0;i<52;i++){
   const x=sin(i*5.5)*(i%2?123:164),y=cos(i*3.2)*49-119
   if(i%7===0){
    E(x,y,18,14,'#2c1924',3,'#5a3828',i)
    E(x-3,y-3,12,8,olive);E(x-10,y-8,5,3,W)
   }else if(i%5===0)leaf(x,y,.31,i)
   else E(x,y,4+i%13,4+i%9,['#fa9a40','#fcca56','#bd361e','#94191a'][i%4],0,K,i)
  }
  for(let j=0;j<4;j++)leaf(-24+32*cos(j*1.57),-175+sin(j*1.57)*12,.6,j*1.57-.4)
  for(let i=0;i<20;i++)E(sin(i*5.6)*202,cos(i*3.19)*67,5,3,'#6f822a',0,K,i)
 }
 function steam(x,y,s){
  for(let i=-3;i<=3;i++){
   let u=(i*3.3+t*.53+20)%1
   alpha(.34*sin(u*PI),()=>at(x+i*54*s+16*sin(t*2+i),y-190*u*s,s*(1+u),()=>{
    E(0,0,71,77,R(0,0,76,'#fffff3','#fffbd369','#fffffa00'))
   },.3,.82*s*(1+u)))
  }
 }
 function pearl(k=0){
  const green=G(-16,-180,24,-102,'#1d7240','#99d734','#e9ef61','#3b9247')
  E(0,0,107,97,G(-70,-100,38,85,'#ffee94','#e39944','#b24626','#732030'),3)
  E(22,-32,82,64,R(25,-43,78,'#ffc969','#ffad4700'))
  for(let i=0;i<3;i++)at(i===2?0:i?-95:88,i===2?-67:20,i===1?-1:1,()=>{
   const stalk=G(-26,-48,35,-48,"#275b3b","#95df34","#def275","#78b738","#245620")
   P('M-20 5Q-21 -24 -5 -30L-11 -124L17 -130L21 -26Q52 -10 32 14L14 23Z',stalk,2.2)
   E(0,-126,24,12,'#689a32',2);P('M-17 -125L-23 -161L-1 -145L12 -181L19 -146L39 -156L22 -124Z',green,2)
   L('M2 -30L3 -111','#deff5f',3)
  },(i===2?.26:i?-1.24:1.24)+.13*sin(4*t+i+k),i===2?.89:.47)
  P('M-86 2L-49 -23L-6 12L42 -21L79 -8L92 23L53 62L16 56L-16 64L-66 46Z',G(-71,-41,55,39,'#e6412b','#ba1931','#841434','#a5221a'))
  L("M-70 -31L-48 -36L-17 -13M15 -9L35 -30L48 -29M-18 40L-10 33M16 37L12 32","#a64428",1.8)
  L("M-60 59L-45 71M55 63L50 70","#fb8434",2.1)
  for(let i of [-1,1])at(i*44,17,i,()=>{
   P('M-29 -26Q2 -32 28 1Q8 24 -17 19L-30 11Z',ivory,3,'#77282c')
   E(-2,0,15,13,G(-6,-9,6,10,'#486630','#a1d83f','#f3ff7f'),1.5,'#4e7325')
   E(-4,-3,7,8,'#152c22');E(-6,-6,2.4,2.4,'#fffef3')
   L('M7 -10Q24 -5 25 0M-27 14L-20 19','#961c20',1.7)
   E(-1,-4,2,3,ivory)
  },i*-.75,1)
  P('M-45 54Q3 39 41 58L34 86L-26 90Z','#2c1934',3)
  for(let i=0;i<6;i++)P('M'+(-37+i*12)+' 55l7 13l6 -13M'+(-30+i*10)+' 85l4 -11l6 11',W,1)
  P("M-72 -53Q-47 -84 -17 -79L-29 -74L-82 -35Z","#fff8ae9c")
  L("M56 -54L42 -42M68 -48L59 -38",W,1.6)
  E(58,-47,17,10,'#fff5a8',0,K,.59);E(76,-28,5,6,W)
 }
 return {spaghetti,leaf,steam,pearl}
}

module.exports={TableInk,Tonio,TonioDishes}
