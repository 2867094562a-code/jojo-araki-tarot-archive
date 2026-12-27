/* 虹村宅 / 人物绘制。局部单位为眼平线到下颌 154。脚点为世界原点。
   所有部件独立绘制。表情、瞳孔、头部、前后臂可单独驱动。 */
(()=>{
"use strict"
const tau=Math.PI*2
const palette={
 keicho:['#0c0b1a','#221e36','#3b354d','#766379','#fbd27d','#ffc75d'],
 okuyasu:['#040f1d','#0e233e','#294767','#69859e','#8ad9ff','#7fcdfa'],
 josuke:['#0a0b21','#1b1a38','#39376a','#73699a','#f9a1d5','#bdacf9'],
 koichi:['#041518','#0b302e','#275650','#5d8869','#c9ffd2','#87ecc5']
}
function paint(c,id,t=0,opt={}){
 const K=id==='keicho',O=id==='okuyasu',J=id==='josuke',C=id==='koichi'
 const [black,deep,mid,shine,,rim]=palette[id]
 const ink='#160f22', skin=O?'#dd9569':K?'#e1a476':C?'#ffc38e':'#f4af86'
 const brow=K?'#a66325':O?'#2d1b20':'#19152a'
 const stance=opt.pose||'rest', attack=stance==='act', sad=opt.mood==='sad', cry=opt.mood==='shout'||(attack&&O&&opt.mood==null), blink=opt.blink??0
 const z=opt.aim??0, joy=opt.mood==='joy',taste=opt.mood==='taste', step=opt.walk, stride=step==null?0:Math.sin(step)
 const grp=(x,y,ang,a,b,f)=>{c.save();c.translate(x,y);c.rotate(ang);c.scale(a,b);f();c.restore()}
 const mask=(d,f)=>{c.save();c.clip(new Path2D(d));f();c.restore()}
 const p=(d,f,w=0,s=ink)=>{const a=new Path2D(d);if(f){c.fillStyle=f;c.fill(a)}if(w){c.lineWidth=w;c.strokeStyle=s;c.stroke(a)}}
 const l=(d,s,w=1)=>p(d,null,w,s)
 const e=(x,y,r,h,f,w=0,s=ink,a=0)=>{c.beginPath();c.ellipse(x,y,r,h,a,0,tau);c.fillStyle=f;c.fill();if(w){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
 const stops=(g,cols)=>{cols.forEach((s,i)=>g.addColorStop(i/(cols.length-1),s));return g}
 const G=(a,b,d,f,...cols)=>stops(c.createLinearGradient(a,b,d,f),cols)
 const R=(a,b,r,...cols)=>stops(c.createRadialGradient(a,b,0,a,b,r),cols)
 const gold=G(-22,-5,8,46,'#fff0a4','#c3893a','#f0be49','#fff6ad','#985028')
 function glint(x,y,r,col='#ffebaa'){e(x,y,r,r,R(x,y,r,col+'ae',col+'00'));e(x,y,r*.34,1,'#fff9cb');e(x,y,1,r*.16,'#fffce5')}
 function stone(x,y,r){e(x,y,r,r,G(x-r,y-r,x+r,y+r,'#89572a','#fff6ab','#f1b340','#864123'),2.4);e(x-r*.25,y-r*.39,r*.45,r*.22,'#ffffd4')}
 function foil(text,x,y,size,angle=0){
  grp(x,y,angle,opt.flip?-1:1,1,()=>{
    c.font='900 '+size+'px "Noto Sans JP","Microsoft YaHei",sans-serif'; c.textAlign='center';c.textBaseline='middle'
    c.fillStyle=G(-16,-size*.44,12,size*.5,'#c17b2a','#fffbb3','#e9a74d','#fff7ac')
    c.lineWidth=4;c.strokeStyle='#3f2123';c.strokeText(text,0,0);c.fillText(text,0,0)
  })
 }
 function hatch(x,y,dx,dy,step,count,col,w=1){
  for(let i=0;i<count;i++)l('M'+(x+i*step)+' '+y+'l'+dx+' '+(dy*(1-i/count*.6)),col,w)
 }
 function eye(X,Y,k,round=false){
  grp(X,Y,sad?.15:O?-.08:.025,k,round?(opt.awake?1.04:1.47):1,()=>{
   const shape=round?'M-37 4Q-22 -31 9 -23Q26 -19 31 -1Q17 23 -11 17Q-25 14 -37 4Z':O?'M-37 5Q-15 -11 26 -9L33 0Q18 20 -9 16Q-27 11 -37 5Z':'M-41 -3Q-16 -15 26 -6L33 -3Q16 17 -8 14Q-27 11 -41 -3Z'
   const iris=O?'#accad0':K?'#6dc7ba':C?(opt.smirk?'#b24472':'#5196bd'):'#5bbbea'
   if(!round){
    p('M-52 -3L-29 -22L29 -12L44 0L10 21L-18 16Z','#a553453d')
    l('M-41 -9Q-19 -24 18 -13','#683037',2.4)
    p('M-32 12L-10 20L18 15L-12 26Z','#ad564449')
   }
   grp(0,0,0,1,Math.max(.045,1-blink),()=>{
    p(shape,G(-15,-10,0,15,'#7e7186','#eee2dc','#fffadf'),1.6,'#341423')
    mask(shape,()=>{
     let rx=(O?5.7:round?16:12.6),cx=O?14:12
     cx+=z*6
     e(cx,-2,rx,rx*1.09,G(cx,-6,cx,15,'#0c1027',iris,'#b9ffec'),1.8,ink)
     e(cx,-2,rx*.57,rx*.72,'#0c0f20')
     e(cx+rx*.44,-5,rx*.21,rx*.22,'#fff')
     if(!O)e(cx-rx*.52,4.6,1.1,1.1,'white')
     p('M-42 -26H42V1Q-4 -8 -44 5Z','#35122a44')
    })
    p(round?'M-42 5Q-23 -37 10 -26Q25 -21 32 0Q18 -23 2 -21Q-16 -23 -33 6Z':O?'M-46 1L-34 2Q-8 -17 24 -11L34 -2Q13 -11 -12 -2L-36 7Z':'M-49 -11L-34 -8Q-11 -18 19 -11L36 -4Q9 -8 -29 1L-38 -2Z',ink)
    l('M-24 10Q-10 19 7 14','#4e2130',1.6)
   })
   if(blink>.78)l(joy||taste?'M-36 3Q-9 -22 31 0':'M-37 -2Q-6 8 30 -2',ink,4)
   if(joy||taste)hatch(-42,17,4,12,6,6,'#c8574d',1.9)
   grp(0,(C&&opt.awake?-19:-24)-(sad?11:0),sad?-.28:(C?(opt.awake?.325:0):O?.14:.07),1,(C&&opt.awake?1.31:1),()=>{
     p(C?'M-47 6Q-18 -27 28 -6L32 2Q-13 -11 -47 6Z':K?'M-52 -6L-44 -19L-34 -23L4 -5L36 0L43 10L4 7L-34 -9Z':O?'M-46 -10Q-30 -8 -24 -13Q-4 -21 27 4L36 2Q28 14 8 1Q-12 -12 -27 -6Z':'M-58 -12L-38 -25L-26 -21L24 0L43 8L29 13L0 4L-31 -12Z',brow,K?2.6:1.6)
     if(K)l('M-48 -9L-35 -19L6 0L34 3','#ffd971',3)
   })
  })
 }
 function ear(){
  p('M-61 8C-70 -10 -89 -25 -102 -8Q-118 20 -95 47L-77 65Q-64 77 -51 64L-47 43Z',G(-112,0,-53,2,'#84454a','#f8b987','#bd6255'),2.7)
  p('M-95 12Q-99 -10 -83 -1L-66 25L-75 35L-65 53L-84 40L-86 22L-80 16Z','#613345')
  p('M-95 15L-91 30L-75 46L-82 26L-77 14L-88 2Z','#b26658')
  l('M-64 36Q-90 -9 -97 2M-85 15L-78 25L-83 31','#632537',2)
  l('M-104 8Q-108 36 -88 49L-74 61',rim,1.85)
  if(J)stone(-67,56,5.5)
 }
 function mouth(){
  const y=C?79:97
  grp(C?64:O?82:J?83:85,y+(J?-2:0),sad?.035:cry?-.07:J?.038:-.04,C?.77:O?1.12:J?.85:1,J?.76:1,()=>{
   if(C&&opt.smile){
     grp(0,0,opt.smirk?-.1:0,opt.smirk?1.21:1,1+(opt.speech??0)*.92,()=>{
     p('M-42 -6Q-6 3 34 -7Q13 26 -17 15Z','#62273a',2.7)
     p('M-36 -4Q-4 3 32 -6L22 2Q2 7 -24 2Z','#fffbe8')
     l('M-20 19L7 20','#af5a47',1.7)
     })
   }else if(taste){
     const v=.78+.17*Math.sin(18*t)
     grp(-11,2,0,v,v,()=>{
      p('M-76 -31Q-100 10 -71 30Q-46 40 -16 9L12 11L17 -11L-34 -14',G(-64,-18,-24,30,'#f1b47a','#d1855b','#995042'))
      l('M-69 -20Q-91 -2 -71 21M-61 -8l12 16M-51 -11l12 14M-42 -12l12 11','#ae5e51',2.2)
      p('M-16 0Q-4 -15 12 -11L19 -14Q27 -5 21 1L25 6L18 11L0 7Z','#89353c',2)
      l('M-5 1L22 -2','#271534',2.4)
     })
   }else if(joy){
     grp(-5,-2,-.02,1.08,.58+.56*(opt.speech??.75),()=>{
      p('M-48 -13Q-13 -3 29 -13Q24 24 -1 26Q-25 25 -48 -13Z','#4e1629',3)
      p('M-42 -10Q-10 -2 26 -11L19 -1Q-5 9 -34 0Z','#fffbe7')
      p('M-21 14Q-9 9 12 13Q3 31 -21 14Z','#f29785')
      l('M-17 31L10 31','#9f4c3e',2)
     })
   }else if(O&&!cry&&!opt.speech&&!sad&&opt.mood!=='firm'){
    p('M-44 -7L-13 -3L31 -7Q11 18 -22 10Z','#fff5d9',2.5);l('M-43 -9L-46 -4M-36 4L-13 4L22 1M-18 15L7 16','#873b39',2)
   }else if(cry||opt.speech>0){
     const v=opt.speech??.9
     grp(0,0,0,1,.28+v*.8,()=>{
       p('M-44 -6Q-28 -14 11 -15L27 -17L30 -10Q37 -3 28 21L19 23Q-1 14 -33 23Q-43 17 -44 -6Z','#46122c',3)
       p('M-36 -6L25 -13L29 -6L23 -1L-31 3Z','#fff4d8')
       p('M-28 14Q-11 0 13 11L22 18L-29 20Z','#c56270')
       p('M-32 16Q-3 9 24 17L20 21Q-7 16 -31 21Z','#fff1d2')
       l('M-30 29Q4 20 19 27','#ab534e',4)
     })
   }else{
     p('M-43 1Q-29 -6 -5 -6L3 -3L16 -6L26 0L20 7Q8 14 -11 10L-23 6Z','#ab5857')
     p('M-45 1L-14 -3L1 -2L13 -4L27 -1L16 1L-1 4L-16 2Z','#30192d')
     l('M-11 6L7 6','#ffd8ad',2)
     p('M-31 9L-14 14L15 15L3 20L-12 20Z','#65333e')
   }
  })
 }

 function profile(){
  const d=C?'M-96 25L-112 -53Q-106 -144 4 -137Q113 -135 113 -33L111 -5L120 14L114 21L114 62Q109 118 53 140L31 140Q-51 117 -77 59Z':
    O?'M-90 46L-100 -109L83 -126L112 -30L106 -1L132 49L119 57L128 99L120 134Q109 157 86 160L24 149L-50 111L-69 62Z':
    J?'M-88 54L-112 -150L89 -135L107 -29L101 -8L108 7L135 47L114 55L115 81L112 105L112 120L93 149L62 146L-9 119L-57 85L-69 60Z':'M-88 54L-112 -150L89 -135L110 -32L104 -8L111 2L139 45Q135 51 115 56L119 84L115 102L118 120L105 149Q99 159 77 155L32 146L-54 96L-69 60Z'
  p(d,G(-96,6,100,-33,'#c97b64',O?'#e7a476':'#f3ad82',skin,'#ffdaa9'),4)
  mask(d,()=>{
   e(73,-24,160,180,R(73,-24,172,'#ffe9c966','#ffddac55','#efad7900'))
   p('M-107 -160Q-63 -34 -62 32Q-46 78 26 127L116 175L-106 125Z','#a85a493f')
   if(!C){
    p('M62 7L75 2L83 36L67 50L55 48Q70 32 62 7Z','#bf6b5170')
    p('M95 4L117 30L134 46L113 48Z','#ffe2b3')
    p('M71 47L91 49L104 54L126 48L109 59L89 58Z','#cc8469')
    l('M98 0L106 21L120 37M80 51Q88 47 93 54L105 57L118 54','#70363a',2.4)
    if(O)l('M61 11Q30 56 8 131M33 -63L48 -44L52 -32','#995543',1.9)
   }else{
    p('M61 20L95 30L110 29L92 39L82 39Z','#d47a58')
    l('M88 41L98 43L105 41','#9b4e41',2)
    e(12,43,42,19,R(12,43,40,'#e5725c80','#e5725c00'))
   }
   mouth()
   if(C){eye(28,2,1.14,true);eye(106,-2,.57,true)}
   else{eye(O?37:J?41:39,J?0:-1,O?1.12:J?1.07:1.01);if(O||K){
      p('M103 -4L111 -9L117 -7L117 9L110 11Z','#fff2db')
      l('M99 -4L112 -9',ink,3.2)
      p('M95 -12L106 -30L114 -34L114 -21Z',brow,1)
   }}
   if(opt.sweat){p('M-40 -4Q-28 24 -29 32Q-38 48 -44 32Z','#9fd3ef99',1.8,'#88655e');l('M-38 11L-34 28','#fdfaff',2)}
   if(sad){p('M25 15Q16 33 23 65L16 83Q8 87 14 95Q28 96 24 74L22 29L37 14Z','#aee9ff88');l('M22 21L20 38M16 84L15 88','#f3ffff',2)}
   l(d,'#ffe4a5',4)
  })
  ear()
  if(K){grp(-69,58,.08*Math.sin(t*2),1,1,()=>{
    p('M-8 0H9V24H23L0 55L-25 24H-8Z',gold,2)
    l('M-5 4V28H-17L-1 48','#fff4aa',3)
    glint(-7,27,11)
   })}
 }
 function backHair(){
  if(K){
   const pts=[[0,0],[-34,27],[-69,48],[-95,78],[-119,113],[-125,147],[-129,183],[-122,221]]
   grp(-113,22,.035*Math.sin(1.9*t),1,1,()=>{
    for(let i=pts.length-1;i>0;i--){
     const [x,y]=pts[i], [bx,by]=pts[i-1]
     grp(x,y,Math.atan2(by-y,bx-x)+.18*(i%2-.5),1,1,()=>{
       p('M-14 0Q9 -32 50 0Q19 32 -14 0Z',G(0,-16,0,19,'#472336','#dd8731','#fff084','#6b3529'),3.6)
       l('M-5 0Q12 -11 37 0M9 7L22 9','#ffdb75',1)
     })
    }
   })
  }else if(J||O)p('M-120 -56Q-120 40 -149 92L-121 82L-144 116L-97 95L-73 60L-82 -18Z',deep,3)
 }
 function hair(){
   if(C&&opt.awake&&window.KHair){KHair(c,opt.awake,t);return}
  if(K){
   const d='M-57 11L-72 -11L-104 -8L-133 -74L-150 -205L-131 -191L-136 -215L-69 -198L-39 -206L-12 -197L25 -206L61 -199L134 -219L115 -113L101 -78L58 -84L67 -55L41 -80L26 -114L-25 -102L-7 -60L-35 -83L-46 -113L-56 -73L-51 -42Z'
   p(d,G(-148,-59,101,-110,'#6a3a29','#db8330','#ffe477','#fcbd50','#ffed92'),4)
   mask(d,()=>{
    p('M-160 -186L-83 -103L-20 -132L47 -109L133 -148L105 -44L-55 6L-106 22Z','#873f265d')
    for(let i=0;i<16;i++){
     let x=-153+i*19,b=-84+i*12
     p('M'+x+' -213Q'+(b-18)+' -143 '+b+' '+(-94+Math.sin(i)*15)+'L'+(b+7)+' -118Z',i%2?'#99511f94':'#fff49caa')
     l('M'+(x+7)+' -204Q'+(b-11)+' -135 '+(b+6)+' -97','#63342277',1.2)
    }
    p('M-150 -211L-112 -106L-64 -59L-51 23L-105 -4Z','#5b2b31a6')
    l('M-134 -173L-86 -88L-64 -57M-138 -136L-78 -45M-108 -59L-81 -30','#ffb349',2.2)
    l('M-134 -200L-58 -186L-79 -179L14 -192L20 -183L111 -200','#fff9af',4)
    l(d,'#fff198',5.5)
   })
   p('M-64 -123L-39 -104L-29 -128L-1 -111L-25 -105L-11 -61L-42 -85Z',G(-33,-104,-25,-66,'#ffc644','#ffea80','#93461b'),2)
   l('M-48 -107L-26 -78M37 -97L57 -72','#ffffb0',3)
  }
  if(O){
   const d='M-114 -5L-130 -81Q-134 -155 -63 -166L60 -151L96 -116L81 -99Q28 -94 -45 -87L-53 -56L-44 2L-64 -13L-86 -16Z'
   p(d,G(-121,-118,-62,-3,'#28304a','#7b8093','#48576a','#152539'),4)
   mask(d,()=>{
    for(let i=0;i<8;i++){
     let y=-130+i*15
     l('M-145 '+(y-19)+'Q-114 '+y+' -42 '+(y+18),i%2?'#101426':'#b2bcd7',i%2?4:1.5)
    }
    l('M-113 -5L-130 -81Q-133 -141 -70 -135',rim,5)
   })
   const crop='M-108 -130Q-115 -177 -51 -184L49 -189Q117 -187 111 -138Q109 -83 -25 -89Q-105 -90 -108 -130Z'
   p(crop,G(0,-186,18,-83,'#0e1323','#191933','#393461','#0b1224'),4)
   mask(crop,()=>{
    for(let y=-200;y<-110;y+=16)for(let x=-124;x<124;x+=24){
     let a=x+(y+200)%32*.75
     p('M'+a+' '+(y-.12*x)+'l14 -7l7 5l-13 8Z','#7375aa66')
    }
    l('M-101 -146Q-102 -179 0 -182L60 -182M-48 -101Q71 -93 103 -133','#8f99c6',2)
    l('M-102 -141L-94 -168L-55 -188',rim,6)
   })
  }
  if(J){
   p('M-65 12L-79 -12L-105 -6Q-146 -69 -118 -145L-44 -166L67 -109L91 -66Q23 -57 -55 -89Z',G(-134,-84,-43,-39,'#181937','#444578','#17162a'),4)
   for(let i=0;i<6;i++)p('M-117 '+(-126+i*16)+'l50 42l-41 -23Z','#101028')
   const pom='M-80 -110C-65 -205 42 -222 144 -212Q211 -208 197 -129Q189 -69 112 -48Q22 -27 -80 -110Z'
   p(pom,G(21,-206,41,-46,'#14162e','#272247','#514a90','#161634','#090b22'),4.5)
   mask(pom,()=>{
    p('M-68 -178Q88 -114 210 -175Q179 -212 126 -215H-43Z','#101024')
    for(let i=-4;i<12;i++){
     let x=i*24
     l('M'+x+' -234Q'+(x-40)+' -143 '+(x+7)+' -42','#05091b77',2)
     for(let j=0;j<5;j++)p('M'+(x+j%2*12)+' '+(-222+j*16-Math.pow(x/45-1,2)*2)+'l16 -6l6 9l-15 7Z','#3d406b')
    }
    p('M-66 -143Q110 -88 199 -149L192 -125Q121 -70 -66 -143Z','#adaeff82')
    l('M-71 -173Q41 -213 162 -207L193 -192M-34 -95Q110 -36 176 -96','#8987c8',2.4)
    l(pom,'#a8b7fd',5)
   })
  }
  if(C){
   const d='M-121 1C-174 -109 -127 -155 -51 -162Q-17 -175 28 -159Q71 -178 79 -144Q120 -127 126 -75L111 -53L87 -95Q99 -42 49 -44Q75 -64 45 -94Q19 -59 39 -43Q-3 -43 -33 -87L-61 -49L-58 2L-83 -13Z'
   p(d,G(-81,-164,-32,-12,'#faf7d0','#acab9f','#747b88','#414051'),4)
   mask(d,()=>{
    for(let j=0;j<6;j++){
     const v=-66+j*16
     p('M-167 '+v+'Q-90 '+(v-10)+' 40 -139Q-31 '+(v+4)+' -167 '+(v+12)+'Z','#41384c8c')
    }
    l('M-131 -103Q-54 -112 -31 -139M78 -140Q42 -140 15 -87Q9 -74 21 -50M55 -127Q94 -110 89 -68','#fff1c7',5)
    l('M-40 -151Q-12 -145 6 -111L27 -134M-114 -31L-54 -64','#665565',3)
   })
  }
 }

 function suit(){
   const coat='M-97 148L-204 188Q-243 194 -245 244L-192 384L-139 527L-156 608L-63 642L44 630L106 609L152 620L160 539L207 382L225 264Q222 216 182 198L114 177L77 154Z'
   p(coat,G(-208,180,139,581,mid,black,deep,mid,black),4)
   mask(coat,()=>{
    p('M-91 151L-209 232L-167 411L-83 507L25 536L120 519L182 408L137 447L57 409L-38 420L-112 340L-91 237L25 239Z',black)
    p('M194 207L155 209L97 272L166 311L217 304L222 245ZM-104 416L-52 457L124 472L60 459Z',mid)
    p('M-149 496L-31 541L-99 538L-148 567L-78 569L77 549L-18 550L-100 506L-111 493Z',mid)
    p('M-197 193L-78 157L-24 199L-50 217L-60 206L-141 231Z',shine)
    l('M-224 198L-98 149L16 168L137 178L208 205',rim,9)
    l('M-81 390Q-14 446 67 418Q125 438 176 398M-135 480L-89 510L-108 489M-121 578L-4 560M70 478L122 469',black,3)
    l('M-71 426Q-6 457 52 447M-30 563L88 553',shine,1.8)
    l('M72 259L75 592',black,5)
    l('M76 259L79 590',mid,2)
    if(K||O){
      const panel='M-71 234Q50 240 156 226L218 287L184 312L158 249Q78 269 -58 256L-95 427L-134 384Z'
      p(panel,G(-82,230,200,268,'#608699','#ced6eb','#f3f2df','#9bb6c4'),3)
      for(let x of [-25,66,143])grp(x,268,-x*.001,1,1,()=>{p('M-13 -6H10L15 3L9 6H-15Z',gold,1.6)})
      if(O)foil('$',65,332,112,.02)
      if(O)p('M-151 567Q-45 588 171 549L172 576Q-14 619 -160 593Z','#71b34a',3)
    }
    if(J){
     p('M-77 186L124 183L185 242Q192 335 80 421Q-73 378 -96 251Z',G(-44,183,140,380,'#bfb4d4','#fcfcf4','#c0bdda'),3)
     p('M-40 249L151 239L157 279Q165 339 77 397Q-16 346 -40 249Z',G(0,230,93,371,'#b87328','#ffe379','#eaac48'),2.6)
     for(let i=0;i<4;i++)l('M'+(41+i*4)+' 264l-11 77M'+(96+i*4)+' 259l11 74','#8b5525',2)
     grp(-54,249,0,1,1,()=>{
       e(0,0,39,39,gold,3);e(0,0,28,28,mid,2);l('M0 -29V30M-24 13L0 -5L24 13',gold,8);glint(-24,-26,18)
     })
     grp(158,235,0,1,1,()=>p('M0 -12C-21 -45 -65 -5 0 39C58 -16 21 -46 0 -12Z',gold,3))
    }
    if(C){l('M-132 377L-30 381M-114 388L-47 392',shine,3);stone(-79,398,6)}
    for(let y=C?307:440;y<589;y+=61)stone(62,y,11)
   })
   p('M-116 148L-124 71L-52 67L37 91L102 146L109 211L-64 213Z',black,3)
   p('M-88 45L-11 31L45 82L54 154L95 218L143 235L131 261L16 265L-103 200L-82 149Z'.replace('L143 235L131 261L16 265L-103 200',J?'L143 235L131 261L16 265L-103 200':'L86 211L60 219L-76 180'),G(-78,151,88,239,'#613146','#a0554d',skin,'#ffc999'),3)
   p('M-87 56L56 123L55 153L81 197L50 188L24 232L-26 164L-85 120Z','#451e36')
   p('M-71 98L-24 183L-24 226L-52 177Z','#df8d6a')
   l('M-75 119L-58 179L-41 199',rim,2)
   if(!J){
    p('M-125 102Q-58 151 80 168L104 162L126 231L44 250Q-70 250 -129 182Z',G(-110,97,133,229,shine,deep,black,mid),3.2)
    l('M-121 112Q-54 159 80 175L101 170L117 226','#c4d3dc',7)
    l('M-118 131Q-76 154 17 175',black,3)
    if(K){foil('C',12,202,68,.11);foil('O',83,204,53,-.08)}
    if(O){foil('¥',17,204,67,.17);foil('$',88,204,57,-.14)}
    if(C)stone(68,205,13)
   }else{
    p('M-95 59Q-151 76 -143 168L-69 223L-40 224L-53 115Z',G(-128,96,-67,167,mid,black,deep),4)
    l('M-93 69Q-133 85 -134 156L-76 207','#bbbccf',6)
    grp(-91,147,-.2,1,1,()=>p('M0 -7Q-17 -29 -27 -9Q-29 7 0 33Q27 12 24 -5Q18 -28 0 -7Z',gold,1.8))
    p('M66 168L117 132L153 203L96 232Z',deep,3)
    foil('⚓',113,184,44,-.12)
   }
 }
 function legs(){
  const spread=attack?62:0
  for(let far of [1,0]){
    let k=step==null?0:(far?1:-1)*stride
      const lift=step==null?0:Math.max(0,(far?1:-1)*Math.cos(step))*108
      grp(0,580,0,1,1-lift/920,()=>{c.translate(0,-580)
      const end=step==null?(far?156:-139)+(far?spread:-spread):25+239*k
    const x=far?68:-68
    const bend=step==null?(far?x+58+spread:x-42):x*.46+108*k+lift*1.36
    const q='M'+(x-77)+' 580L'+(x+85)+' 581L'+(bend+75)+' 1000L'+(bend+62)+' 1040L'+(end+64)+' 1430L'+(end+36)+' 1450L'+(end-75)+' 1422L'+(end-51)+' 1353L'+(bend-68)+' 1090L'+(bend-56)+' 995Z'
    p(q,G(x-70,901,x+119,950,black,mid,deep,black),4.5)
    mask(q,()=>{
     p('M'+(x-97)+' 635l167 31l-98 125l62 260l-86 8l61 73l-17 182l-73 131Z',black)
     grp(bend,1022,0,1,1,()=>{
      p('M-68 -59L46 -11L-33 -14L44 12L-19 26L55 95L-81 42Z',deep)
      l('M-34 -38L49 -10L63 -17M-34 11L51 67M-41 27L-34 98',shine,3)
     })
     l(q,shine,7)
    })
    grp(end,1425,lift*.0027,1,1,()=>{
     p('M-63 -41Q6 -55 53 -24L79 10L135 34Q151 39 149 67L70 75L-9 68L-16 75H-73Z',G(-55,-22,35,77,'#1a1121','#4b2931','#1a1220'),4)
     l('M-70 58L52 65L147 56','#8e6042',5)
     p('M22 -17L66 -10L86 18L57 17Z','#805145')
     l('M78 29L121 38M20 -10L56 0M38 5L67 12','#d09e6f',3)
     stone(109,32,6)
      })
    })
  }
  p('M-149 563L-13 611L-110 793L-218 815L-178 699Z',deep,4)
  p('M-174 653L-70 635L-174 765Z',mid)
 }
 function fist(point,_hand){
  const d='M-32 -32L21 -56L55 -48L78 -35Q87 -28 78 -12L82 0L77 13L73 31L59 45L27 57L-8 46L-28 30Z'
  p(d,G(18,-55,24,52,'#ffd597',skin,'#ae5447','#653045'),4)
  p('M-12 -21L35 -45L64 -40L70 -27L30 -24L16 -3Z','#ffe5a2')
  if(point){
    p('M3 -42L33 -62L80 -65L179 -58Q197 -50 179 -39L80 -29L49 -14Z',skin,3)
    l('M64 -59L172 -53M19 -40L53 -55','#ffe5ad',5)
    l('M90 -58L92 -46M137 -51L133 -43','#834143',2)
  }
  l('M78 -13L49 -11L36 1L28 -3M78 11L52 12L36 21M72 29L43 35','#643040',3)
  p('M-14 -27Q-9 -51 11 -49L40 -38L61 -13Q58 0 47 2L15 -11L0 -5Z',skin,3)
  l('M1 -39L17 -38L34 -28M58 -15L43 -20L38 -10','#fff2b4',2.2)
 }
 function limb(upper,len,shade){
  const d=upper?'M-61 15Q-53 -83 26 -63Q74 -56 65 11L67 95L53 133L49 198L57 244Q31 281 -38 270L-63 246L-50 199L-76 133Z':'M-46 -15Q-9 -40 49 -13L68 51L47 152L47 228L-45 222L-51 155L-62 50Z'
  grp(0,0,0,1,len/(upper?242:216),()=>{
   p(d,G(-77,82,68,76,black,deep,mid,black),4)
   mask(d,()=>{
    if(upper){
     p('M-68 66Q-52 -62 25 -66L67 -55L-4 -7Z',shine)
     p('M-54 24L-22 103L18 59L-14 130L17 189L-17 158L-53 224L-85 120Z',black)
     p('M-52 207L-5 175L-28 221L48 197L-33 253Z',deep)
     l('M-63 47Q-47 -60 35 -59M8 76L29 58M-32 218L14 198',shine,3.2)
    }else{
     p('M-64 24L-32 70L-40 26L17 54L-25 106L-38 171Z',black)
     l('M-55 35L-2 51L-29 74M33 114L38 174',shine,3.2)
     p('M-62 159L56 166V220L-57 215Z',deep,3)
     l('M-55 213L52 218',O?'#f29135':K?'#dbeafa':shine,O?12:6)
     for(let j=0;j<3;j++)stone(25,172+j*16,5)
    }
    if(shade)p(d,'#0c092363')
    l(d,rim,3)
   })
  })
 }
 function arm(far){
  let a=far?[166,261]:[-179,253]
  let end=far?(attack?[637,211]:[226,721]):(attack?[-122,625]:[-155,722])
  if(!far&&attack&&J)end=[196,372]
  if(!far&&attack&&O)end=[-28,545]
  if(!far&&attack&&C)end=[51,442]
  if(!far&&!attack&&K)end=[-47,553]
  if(!far&&!attack&&J)end=[-110,641]
  if(far&&C&&attack)end=[436,80]
  if(step!=null)end=[(far?156:-138)+(far?-1:1)*stride*212,688-47*Math.abs(stride)]
  if(opt[far?'wristFar':'wristNear'])end=opt[far?'wristFar':'wristNear']
  const vx=end[0]-a[0],vy=end[1]-a[1],r=Math.hypot(vx,vy),base=Math.atan2(vy,vx)
  const len=Math.max(245,r*.505),m=base+(far?(attack?1:-1):1)*Math.acos(Math.min(1,r/(2*len)))
  const joint=[a[0]+len*Math.cos(m),a[1]+len*Math.sin(m)]
  const aim=Math.atan2(end[1]-joint[1],end[0]-joint[0])
  grp(...a,m-Math.PI/2,1,1,()=>{
    limb(true,len,far)
    if(!far&&K)foil('兆',-3,37,67,.14)
    if(!far&&O){if(opt.flip)foil('億',0,26,68);else grp(0,76,Math.PI/2,1,1,()=>foil('BILLION',0,0,27))}
  })
  grp(...joint,aim-Math.PI/2,1,1,()=>limb(false,len,far))
  if(opt.openFar&&far)grp(...end,opt.handAngle??-1.57,1,1,()=>window.OkuPalm(c,opt.fingers??1))
  else grp(...end,aim,1,1,()=>fist(attack&&far&&(K||C),far))
 }
 c.save()
 c.lineJoin='round';c.lineCap='round'
 const compact=C&&!opt.bust
 const y0=opt.bust?0:compact?-1248:-1499
 // 统一足底，康一与其他人共用舞台尺寸，不用身高表上的厘米数代替镜头比例。
 if(!opt.bust){const heightScale=compact?.682:O?.991:1;c.scale(heightScale,heightScale)}
 let xscale=compact?1.07:C?.89:O?1.04:1
 let sway=opt.lean??(attack?0.085:0)
 grp(0,y0,0,xscale,1,()=>{
  if(!opt.bust&&!opt.noLegs){if(compact)grp(0,580,0,1,668/919,()=>{c.translate(0,-580);legs()});else legs()}
  grp(0,580,sway,1,1,()=>{
   c.translate(0,-580)
   if(!opt.bust&&!opt.noArms)arm(true)
   suit()
   if(!opt.bust){if(!opt.noArms)arm(false)}
   else grp(-179,253,.3,1,1,()=>{limb(true,308,false);if(K)foil('兆',-2,42,68);if(O){if(opt.flip)foil('億',0,26,68);else grp(0,63,Math.PI/2,1,1,()=>foil('BILLION',0,0,25))}})
   grp(-22,102,(opt.tilt??0)+(sad?.12:0),compact?1.34:C?1.18:1,compact?1.32:C?1.1:1,()=>{
    c.translate(22,-102);backHair(); profile(); hair()
   })
  })
 })
 c.restore()
}
window.NijiPortrait=paint
})()
