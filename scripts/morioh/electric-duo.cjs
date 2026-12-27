// Purple stage coat, six-string guitar, and the yellow Stand. Eye-level portrait origins.
'use strict'
const paths=new Map(),{sin,cos,PI,atan2,hypot,min,max}=Math
const clamp=x=>min(1,max(0,x)), lerp=(a,b,t)=>a+(b-a)*t
module.exports = function drawRock(c,id,t=0,o={}){
 const stand=id===10,akira=id===9
 const pose=o.pose||'rest', isHit=pose==='hit', strum=pose==='play'||pose==='solo', axe=akira&&(strum||pose==='guitar'||pose==='collapse')
 const a=clamp(o.action??1),hurt=clamp(o.hurt??(isHit?.6:0)),power=clamp(o.charge??.35)
 const mood=o.mood||(isHit?'hurt':o.pose==='punch'?'angry':akira?'smug':'neutral')
 const mad=mood==='angry'||mood==='shout',wince=mood==='hurt',shock=mood==='shock',smile=mood==='joy'||mood==='smug'
 const blink=clamp(o.blink??(wince?.91:0)),speak=clamp(o.speech??0),look=max(-1,min(1,o.aim??.53))
 const walk=o.walk===undefined?0:sin(o.walk),sway=sin(t*2.7),beat=t*PI*2/.4261
 const ink='#150f25',ivory='#fffae8',w='#fff'
 const group=(x,y,r,s,f,sy=s)=>{c.save();c.translate(x,y);if(r)c.rotate(r);if(s!==1||sy!==1)c.scale(s,sy);f();c.restore()}
 const path=d=>{let v=paths.get(d);if(!v){v=new Path2D(d);if(paths.size<1800&&!d.match(/\.\d{4}/))paths.set(d,v)}return v}
 const mask=(d,f)=>{c.save();c.clip(path(d));f();c.restore()}
 const P=(d,f,n=3.8,col=ink)=>{const z=path(d);if(f){c.fillStyle=f;c.fill(z)}if(n){c.lineWidth=n;c.strokeStyle=col;c.stroke(z)}}
 const F=(d,f)=>P(d,f,0), L=(d,n=2.1,col=ink)=>P(d,null,n,col)
 const E=(x,y,rx,ry,f,n=0,s=ink,r=0)=>{c.beginPath();c.ellipse(x,y,rx,ry,r,0,PI*2);if(f){c.fillStyle=f;c.fill()}if(n){c.lineWidth=n;c.strokeStyle=s;c.stroke()}}
 const stops=(g,colors)=>{colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 const G=(x,y,u,v,...cs)=>stops(c.createLinearGradient(x,y,u,v),cs)
 const R=(x,y,r,...cs)=>stops(c.createRadialGradient(x,y,0,x,y,r),cs)
 const gold=(x,y,u,v)=>G(x,y,u,v,'#71381f','#d7902c','#ffef91','#fffac5','#e2a545','#81452d')
 const steel=(x,y,u,v)=>G(x,y,u,v,'#303455','#8fa5b1','#f2fdff','#9eafbc','#42435a')
 const sun=(x,y,u,v)=>G(x,y,u,v,'#ad5221','#ffd52b','#fff786','#fffaa7','#ffcf1c','#b95b12')
 const glint=(x,y,r)=>group(x,y,0,r,()=>{E(0,0,22,22,R(0,0,22,'#fffcc4cc','#fff6ce00'));F('M0 -21L2 -2L20 0L2 2L0 22L-2 2L-20 0L-2 -2Z',w)})
 const stud=(x,y,r=11)=>{E(x,y,r,r,gold(x-r,y-r,x+r,y+r),2.6);E(x-.28*r,y-.41*r,.37*r,.22*r,ivory);E(x+1,y+1,.18*r,.18*r,'#6d3921')}
 const skin='#ffcb9e',lit='#ffe0b4',sd='#bd7157',sd2='#864242'
 const hair=G(-162,-101,94,212,'#302055','#6e569a','#ac97df','#5d5093','#34275d')
 const plum='#2f2157',mauve='#8f79c2',lilac='#ddcbff'
 const cloth=['#101029','#211c43','#3c326f','#66609f']
 const [black,base,mid,light]=cloth
 const coat=(x=-197,y=155,u=162,v=318)=>G(x,y,u,v,black,mid,base,black,mid)
 function eye(x,y,k){
  group(x,y,-.025,k,()=>{
   const d=shock?'M-39 3Q-23 -26 8 -20Q24 -17 34 -1Q16 19 -12 19Q-32 16 -39 3Z':
    'M-43 -10Q-24 -13 0 -7L33 -2Q18 12 -8 12Q-27 12 -43 -10Z'
   const color='#d83463'
   const lift=shock?-13:wince?5:smile?1:0
   group(0,0,0,1,()=>{
    P(d,'#fffaf0',2.1)
    mask(d,()=>{
     const h=look*(k>0?10:-10),r=(shock?6:8.7)
     E(h,-1,r,r*1.19,G(0,-12,1,12,ink,color,color,ivory),1.5)
     E(h,-1,r*.46,r*.78,ink);E(h+(k<0?3:-3),-4,2.7,2.6,w);E(h+3,3,1.1,1.1,ivory)
     F('M-43 -13L32 -2L1 -3L-35 -6L-22 9Z','#2b194746')
    })
   },max(.02,1-blink))
   const upper=shock?'M-42 1Q-22 -25 1 -21Q21 -20 33 -1L21 -12Q-10 -31 -34 5Z':
    'M-51 -15L-35 -13Q-28 -16 5 -10L36 -2L24 1L-6 -6L-34 -7L-23 7Z'
   if(blink<.79)group(0,0,0,1,()=>F(upper,ink),1-blink*.79)
   else L('M-39 -2Q-7 3 31 0',4)
   L(shock?'M-41 -13Q-16 -38 14 -25':'M-38 -16Q-12 -23 13 -12',1.8,sd2)
   group(0,lift,0,1,()=>{
    F('M-56 -40L-42 -56Q-36 -62 -29 -58Q-4 -38 11 -28Q24 -18 34 -20Q29 -10 15 -17L-32 -46Q-38 -49 -56 -40Z',plum)
    L('M-40 -51L-31 -52L-11 -37',2.6,mauve)
   })
   L('M-30 13L-17 17M-24 16L-14 20',1.4,sd2)
  },1)
 }
 function mouth(x,y,k){
  group(x,y,0,k,()=>{
   const jaw=max(speak,wince?.33:shock?.58:mad&&mood==='shout'?.54:0)
   if(jaw>.08){
    const h=8+36*jaw,b=smile?-9:5
    const d='M-46 '+b+'Q-27 -9 1 -6Q24 -8 41 '+b+'L35 '+(h-5)+'Q-10 '+(h+8)+' -38 '+(h-1)+'Z'
    P(d,'#411526',3)
    mask(d,()=>{
     F('M-53 -12H46L37 9L17 5L-17 6L-43 9Z',ivory)
     E(7,h+4,34,14,'#d86777')
     if(!smile)F('M-43 '+(h-5)+'q36 -3 86 -1v12h-86Z',ivory)
    })
    L('M-18 '+(h+8)+'l23 1',2.1,sd2)
   }else if(smile){
    P('M-48 -8Q-10 7 43 -6Q24 13 6 13Q-24 14 -48 -8Z',ivory,2.3)
    L('M-52 -17L-54 -6M-18 19L12 20',2,sd2)
   }else{
    L('M-35 3L-8 -2L13 0L32 -3',3)
    L('M-16 11L7 12L17 9',2.7,sd2)
   }
  })
 }
 function head(){
  const skinFace=G(-128,21,116,58,sd,skin,lit,skin)
  const face=
   'M-114 -97L-57 -148L72 -139L118 -72L115 -30L108 -3L118 36L110 87L70 146L36 154L-48 112L-84 65L-119 -13Z'
  P(face,skinFace,4)
  mask(face,()=>{
   F('M-127 -41L-91 -33L-64 51L-70 65L-39 96L70 154L47 166L-85 121L-128 44Z',sd)
   F('M-50 95L38 144L66 139L35 157Z',sd2)
   F('M-72 -117L126 -120L119 -42L81 -59L23 -55L-48 -64L-78 -19Z','#92444d32')
   F('M-59 -94L-41 -45L-37 -17L-29 -10L-25 12L-39 35L-43 59L-47 80L-53 40L-74 15L-50 29L-34 9L-37 -5L-46 -15L-48 -41Z',plum)
  })
   P('M-93 -13Q-136 -46 -140 -5Q-139 21 -116 41Q-101 58 -82 41',skinFace,3.6)
   F('M-123 -1Q-127 -14 -114 -14L-97 1L-108 7L-99 27L-119 16Z',sd)
   L('M-132 -5Q-124 -31 -105 -11L-96 1L-108 8L-99 28',2,sd2)
  eye(-17,-2,1);eye(85,0,-.73)
  L('M23 -14L33 -8L38 2M72 -17L65 -13M-57 -19L-68 -20',2.4)
  if(mad||shock||wince)L('M30 -42L37 -20M51 -32L44 -16M73 -32L60 -22',2.8,sd2)
  F('M62 -2L70 31L84 48L64 62L39 51L61 47Z',sd)
  F('M62 -4L76 29L85 46L62 48Z',lit)
  L('M65 5L71 26L85 47L77 53L64 57M35 51L42 48L51 55',2.6)
  mouth(49,88,1.03)
  fringe()
 }
 function mane(){
  const q=sin(t*3.1)*7
  group(-77,51,.02*q,1,()=>{
   P('M-45 -85Q-91 -1 -70 27Q-48 76 -137 111C-216 162 -156 203 -237 244Q-179 259 -151 234C-190 310 -103 315 -160 393Q-78 364 -95 317Q-25 352 9 267L120 197Q206 251 218 298Q251 219 199 192C140 156 234 135 174 55Q149 29 142 -47Z',hair,4)
   F('M-32 -66C-79 -30 -33 67 -142 119Q-186 152 -168 178Q-140 129 -88 126Q-50 119 -22 47Q-33 123 -118 154Q-144 194 -155 216Q-88 189 -49 168L39 71L9 193L-77 249Q-108 261 -129 297Q-107 248 -138 243C-128 167 -75 139 -38 133L48 77L38 -1Z',mauve)
   F('M-53 43Q-69 106 -122 125L-161 145Q-76 89 -53 43M-156 190Q-140 152 -96 149Q-134 170 -156 190Z',lilac)
   L('M-23 -5Q-34 99 -80 118M-156 223Q-199 255 -225 245M-131 278Q-107 331 -124 348M168 64Q196 107 168 135',2.1,plum)
  },1)
 }
 function fringe(){
  const sweep=.04*sin(t*4)
  P('M-128 -8C-161 -69 -121 -150 -94 -162Q-72 -218 -9 -198Q28 -227 59 -192Q103 -192 105 -164Q159 -154 135 -82Q111 -34 147 -35Q113 -20 107 -57L86 -105L44 -113L28 -112L15 -124L-42 -111L-62 -72L-87 -55L-93 -12L-117 -23Z',hair,4.1)
  F('M-96 -45Q-113 -103 -82 -152Q-78 -121 -47 -117L-35 -138Q12 -164 -2 -188Q30 -168 28 -117L51 -173L39 -114L62 -125L78 -135L92 -97L70 -106L31 -111L12 -119L-59 -99L-71 -54Z',plum)
  F('M25 -129Q20 -196 -16 -189Q-90 -211 -101 -118L-73 -166Q-51 -196 -18 -179Q12 -171 25 -129M47 -184Q55 -150 34 -125Q65 -147 57 -175Q79 -191 96 -163L83 -184Z',lilac)
  L('M36 -116Q49 -189 13 -195M40 -125Q81 -178 102 -153M48 -120Q102 -169 127 -111M8 -130L-18 -156M-2 -127L-31 -149M-12 -122L-44 -140M-65 -159Q-89 -166 -114 -125',2,plum)
  group(-92,-34,sweep,1,()=>{
   P('M49 -144Q-30 -144 -10 -75C18 -22 -10 0 -36 40Q-59 66 -14 101C48 152 -77 186 -38 234Q-99 208 -56 164C-13 121 -113 96 -82 32C-72 10 -46 0 -49 -44Q-61 -113 4 -158L31 -162',hair,3.3)
   F('M30 -152Q-55 -137 -33 -55Q-17 -5 -62 48Q-72 76 -42 102Q-8 130 -59 174Q-38 149 -49 128Q-92 73 -64 29Q-37 4 -49 -62Q-65 -117 4 -156Z',mauve)
   F('M-40 -86Q-52 -113 -25 -139Q-45 -104 -40 -86M-32 -54Q-11 -13 -51 16Q-31 -16 -32 -54Z',lilac)
   L('M9 -130Q-34 -108 -23 -58M-5 -36Q-11 -3 -21 7M-70 58Q-80 91 -38 118M-33 155Q-54 191 -45 209',2.4,plum)
  })
  if(pose==='collapse'){
   P('M-112 -94Q-62 -184 36 -166Q121 -157 125 -45Q139 28 86 124Q42 211 89 312Q32 292 24 262Q14 365 -47 385Q-10 322 -42 254Q-126 88 -112 -94Z',hair,4)
   F('M-27 -140Q39 -66 5 53Q-19 108 26 201C-36 149 -43 81 -23 42Q15 -43 -27 -140M58 -117Q119 -54 59 84Q43 131 53 155Q26 96 53 15Q77 -47 58 -117Z',mauve)
  }
 }
 function torso(){
  const neck='M-83 23L83 14L76 181L129 241L-106 289L-75 204Z'
  P(neck,G(-85,98,98,182,sd2,skin,lit),4)
  F('M-89 55L50 132L77 94L76 151L34 192L-71 145Z',sd2)
   const flame=G(-122,195,99,301,'#89352b','#ee7350','#fc9467','#972720')
   P('M-235 295L-175 208L-84 166L24 187L103 153L215 215L236 351L158 546L200 659L-181 690L-166 506Z',coat(),5)
   P('M-77 164L93 158L145 251L62 332L8 353L-102 266Z',flame,4)
   F('M-64 224L10 230L63 198L110 204L67 216L43 236L34 268L31 239Z','#7f2a2b')
   for(let j=0;j<4;j++)group(0,159+j*17,0,1,()=>P('M-92 -22L-58 -11L58 -8L84 -18L84 0Q4 24 -94 -2Z',gold(-84,-12,80,5),3.1))
   P('M-124 241L32 332L138 249L170 609L-132 621Z',G(-91,344,80,618,'#181745','#3d4186','#292261','#19143d'),3.4)
   F('M-121 325L-59 386L43 367L144 390L40 389L-72 425L-92 511L30 450L142 447L-23 489L-78 540Z','#161234')
   P('M-127 179Q-36 232 -25 369L-56 611L-183 671L-152 508L-194 361L-225 255Z',coat(-197,307,15,355),4)
   P('M95 159L158 175L215 248L172 349L149 495L183 631L83 571L99 371L102 218Z',coat(86,259,191,319),4)
   F('M-205 268L-158 397L-88 437L-145 419L-123 550L-67 490L-102 573L-141 608L-155 549L-157 456Z',black)
   L('M-189 332L-146 376L-134 412M-144 536L-124 483M152 342L177 333M-57 356L-68 447',2.8,light)
   for(let [x,y] of [[-173,235],[-135,306],[-125,382],[-19,300],[-6,369],[11,447],[138,246],[162,349]])stud(x,y,9)
   for(let [x,y] of [[-69,274],[-78,373],[-91,502],[117,228],[121,361],[121,499]])cross(x,y)
 }
 function cross(x,y,r=1){
  group(x,y,-.28,r,()=>P('M-11 -31H9V-9H29V10H9V31H-11V10H-31V-9H-11Z',gold(-28,-25,32,28),2.8))
 }
 function hand(kind,metal=false){
  const base=metal?sun(-12,-31,20,36):G(0,-34,18,43,sd,lit,skin,sd)
  const dark=metal?'#ad5115':sd
  const ridge=metal?'#fffcb2':lit
  if(kind==='open'){
   P('M-17 -29L27 -42L68 -86Q80 -91 82 -82L76 -69L55 -43L115 -62Q131 -65 132 -54Q133 -45 122 -42L69 -23L137 -29Q151 -28 152 -18Q153 -7 139 -6L74 -2L128 6Q142 11 138 20L133 26L69 20L108 40Q120 48 116 54Q112 63 97 57L52 41L-11 29Z',base,3.4)
   F('M5 -28L33 -32L63 -75L29 -19L47 -4L27 -8L19 10L26 24L11 12L-6 27L-8 14L4 -7Z',dark)
   L('M57 -41L44 -28L34 -8M70 -24L53 -13M74 -3L53 0M69 20L49 13M96 -52L102 -44M117 -27L115 -10M106 7L105 20M89 38L85 47',1.8,dark)
   L('M41 -31Q50 -15 35 14M49 29L56 21',2.3,dark)
   return
  }
  if(kind==='point'){
   P('M-13 -33L52 -45L153 -45L164 -35Q166 -24 146 -22L91 -20L96 27L71 47L27 43L-13 30Z',base,3.8)
   F('M65 -21L83 -23L133 -29L154 -27L87 -19L90 15L47 32L28 42L14 29L58 5Z',dark)
   for(let i=0;i<3;i++)group(69-i*6,-11+20*i,.12,1,()=>{
    P('M-24 -7L12 -8Q25 0 14 11L-16 12L-25 7Z',base,2.6)
    L('M4 -6L5 5',1.7,dark)
   })
   P('M12 -22L25 -35L65 -31L75 -18L74 5L60 8L49 -11L25 -6',base,2.7)
   L('M102 -40L105 -31M132 -42L132 -33M141 -42L153 -41',2,dark)
   return
  }
  if(kind==='pinky'){
   // Palm facing the lens, three bent fingers underneath the thumb. The little finger
   // emerges on the opposite edge of the hand and has its own narrower final joint.
   P('M-15 -29L30 -48L68 -45Q81 -42 85 -32L86 18L64 46L26 43L-14 28Z',base,3.7)
   F('M-7 6L13 -19L37 -26L71 -3L41 12L59 35L14 27L-3 19Z',dark)
   P('M24 16L64 17L104 28L149 29Q164 30 163 40Q163 49 148 49L105 50L70 44L40 45L15 31',metal?sun(116,25,116,51):G(114,26,115,51,skin,lit,skin,sd),3.5)
   F('M40 42L66 40L105 46L153 44L143 48L106 49L69 44Z',dark)
   L('M99 29L97 41M104 35L102 43M128 32L128 39M142 33L154 34',1.9,dark)
   L('M117 31L125 32M135 34L149 35',2.6,ridge)
   for(let j=0;j<3;j++)group(59+sin(j*1.3)*6,9-22*j,-.11+.08*j,1-j*.025,()=>{
    P('M10 -11L24 -10L33 0L25 13L3 15L-25 12Q-38 0 -24 -9Z',base,2.75)
    L('M12 -9L17 1L10 13M-17 -6L-8 -3L-9 8L-20 8L-23 1',1.8,dark)
    L('M2 -7L12 -7M23 -7L28 -1',2.1,ridge)
   })
   P('M-1 -21Q8 -47 24 -51L46 -47L63 -14Q66 -4 54 2L44 0L28 -19L18 -10L14 1',base,3.3)
   L('M39 -23L51 -29L59 -15L51 -9L43 -15ZM17 -34L31 -42L37 -42M16 4L30 11M4 19L9 23',1.75,dark)
   if(metal){
    L('M91 27L89 44M130 30L129 46',2.4,burn)
    if(power>.16)glint(162,39,.68+power*(.63+.28*sin(18*t)))
   }
   return
  }
  if(kind==='pick'){
   P('M-15 -31L31 -49L64 -38L102 -52Q119 -55 119 -40L84 -9L95 21L62 45L19 46L-14 31Z',base)
   for(let i=0;i<3;i++)group(65-i*8,-5+21*i,.01,1,()=>{
    P('M-28 -7L18 -11Q27 -6 29 1L20 13L-23 13',base,2.7)
    L('M11 -6L14 7',1.6,dark)
   })
   P('M89 -67Q94 -74 111 -68L137 -43Q144 -34 120 -30L90 -29Z',G(93,-67,115,-30,'#ffb0db','#e848a3','#980f5c'),2.6)
   L('M93 -65L109 -63L132 -41',2.3,w)
   P('M10 -23L42 -43L75 -42L95 -53Q109 -64 113 -49Q115 -38 81 -23L60 -7L42 -3',base,3.2)
   L('M95 -43L91 -48L103 -54L109 -46M65 -40L62 -32',1.85,sd2)
   return
  }
  P('M-12 -34L28 -49L72 -44L98 -21L94 26L67 45L18 41L-14 31Z',base,3.8)
  F('M8 10L41 20L50 7L69 39L24 39L-12 24Z',dark)
  for(let i=0;i<4;i++)group(69-1.55*i,-36+22*i,-.07,1-i*.03,()=>{
   P('M-11 -8L17 -9L31 1L25 13L-10 12L-23 5Z',base,2.8)
   L('M11 -5L13 6',1.3,dark);L('M20 -3L24 1',2,ridge)
  })
  P('M-4 -21L28 -54L51 -48L63 -22L54 -5L39 -9L35 -24L17 -13',base,3.2)
  L('M33 -46L48 -39M43 -22L53 -23',2,dark)
 }
 function sleeve(x,y,u,v,upper,far){
  const d=hypot(u-x,v-y)
  group(x,y,atan2(v-y,u-x)-PI/2,far?.93:1,()=>{
   if(upper){
    const edge='M-70 20Q-81 -34 -35 -58Q25 -86 68 -35L77 84L64 126L52 176Q42 206 -42 193Q-69 171 -57 125L-73 101Z'
     P(edge,coat(-83,18,78,0),4.4)
     F('M-67 -12L-51 80L-59 94L-33 145L7 179L-52 166L-39 191L41 174L25 105L31 150L0 131L-13 56Z',black+'ab')
     L('M-39 -43Q-9 -64 31 -37M58 -21L64 60M-39 80L-15 122',3,light)
     if(akira&&!far){stud(3,25,10);stud(48,79,10);stud(-33,96,10)}
   }else{
    P('M-38 -30Q-77 -24 -62 56L-49 180L43 183L58 87L51 14Q34 -41 -38 -30Z',coat(-50,17,58,36),4.5)
    F('M-57 7L-31 51L-8 96L-49 66L-19 152L-39 150L-23 180L23 176L6 107L44 141L13 38Z',black+'90')
    L('M-30 -7L-3 16L36 31M51 35L30 73',3,light)
     P('M-65 104Q2 84 62 111L49 187L-48 188Z',gold(-66,77,67,172),3.7)
     P('M-58 108L-48 81L-34 89L-21 82L-16 102L-28 117L-45 113Z',gold(-50,80,-22,106),2.8)
     stud(-39,124,7);stud(-34,151,7)
   }
  },d/180)
 }
 // The six strings, bridge, frets, and both hands use the same pivot and angle.
 const solo=pose==='solo',collapse=pose==='collapse'
 const neckAngle=collapse?.3:solo?-1.08+.045*sin(beat/2):-.397+(strum?.032*sin(beat/2):.009*sway)
 const guitarX=collapse?-53:solo?-51:-92
 const guitarY=collapse?677:531+3*sway+(strum?5*sin(beat):0)
 const fret=(solo?423:415)+(strum?(37*sin(beat*.5)+14*sin(beat)):0)
 const px=28+(strum?9*sin(beat*2.01):0),py=25+(strum?27*sin(beat*2)*a:0)
 const gu=(x,y)=>[guitarX+cos(neckAngle)*x-sin(neckAngle)*y,guitarY+sin(neckAngle)*x+cos(neckAngle)*y]
 const holdR=gu(fret+22,82),holdL=gu(px-76,py+4)
 function strap(){
  const r=gu(121,-66),s=gu(-127,53)
  const d='M125 192Q205 213 '+r.join(' ')
  L(d,46,ink);L(d,37,G(125,190,142,402,'#26553f','#538958','#193934'))
  L('M119 188L157 220',4,'#96b474')
  P('M128 292L177 285L183 307L133 313Z',steel(132,296,180,298),2.8)
  P('M138 293L171 290L175 304L140 308Z','#306046',1.9)
  const cord='M'+s.join(' ')+'Q-245 1081 -279 721T-133 676'
  L(cord,10,ink);L(cord,5,'#52985d')
 }
 function guitar(){
  group(guitarX,guitarY,neckAngle,1,()=>{
   const body='M-222 15C-206 -120 -139 -148 -62 -117Q-6 -90 54 -114C152 -145 203 -96 191 -83Q184 -78 158 -80C78 -84 89 -16 152 -16L150 0C46 39 73 102 132 100Q178 103 141 124Q78 151 2 100C-85 57 -117 170 -196 99Q-225 73 -222 15Z'
   group(1,14,0,1,()=>P(body,steel(-125,81,149,93),5))
   P(body,G(-161,-126,135,125,'#a0a2ae','#fffefa','#fcffff','#d8dada','#a2a6b5'),4.5)
   F('M-183 -56Q-142 -125 -40 -100L-84 -103Q-152 -99 -183 -56M110 -103Q129 -125 166 -93Z',w)
   L('M-207 24Q-225 88 -152 106M-67 84Q-4 56 78 119',3.1,'#9398ae')
   P('M-77 -30Q-79 -63 2 -50L102 -71L85 -38L102 -15L98 11Q44 41 73 71L123 107Q67 118 -12 65L-87 56L-98 50Z',G(-82,-33,54,83,'#38465a','#131722','#2f3444'),2.5)
   for(let [x,y] of [[-61,-39],[75,-45],[-79,39],[3,57],[87,98]])E(x,y,3.2,3.2,'#dfecec')
   P('M79 -37H663V32H79Z',steel(0,-39,0,35),3.1)
   P('M86 -34H669V24H86Z',G(0,-34,0,27,'#281f25','#82533d','#593e35','#38242d'),2.7)
   for(let i=0;i<=22;i++){
    let x=654-556*(1-Math.pow(2,-i/12))/(1-Math.pow(2,-22/12))
    L('M'+x+' -33V23',4,'#242528')
    L('M'+x+' -33V23',2,ivory)
    if([3,5,7,9,12,15,17,19,21].includes(i))E(x+11,-4,3.8,4.3,'#e6fff1')
   }
   P('M657 -35L696 -59L759 -51L812 -38Q844 -27 839 -4Q839 10 810 8L762 10L712 26L657 25Z',G(672,-43,790,24,'#fffefa','#ececeb','#fffdf0','#bfc8d9'),3.8)
   for(let j=0;j<6;j++)group(701+j*22,-53+j*3.46,.15,1,()=>{
    P('M-4 -5V-20H4V-5Z',steel(-4,0,4,0),1.7)
    E(0,-19,9,8,steel(-5,-23,8,-14),2)
    E(0,17,7,7,steel(-8,8,8,14),2)
   })
   P('M-153 -43H-94V36H-153Z',steel(-151,-37,-92,17),3.6)
   for(let x of [-68,-7,53]){
    const h=x===-7?19:35
    P('M'+(x-h/2)+' -39h'+h+'v73h-'+h+'Z','#fff7cf',2.9)
    for(let k=0;k<6;k++){
     const y=k*8.4-25
     E(x-(h>20?6:0),y,2.9,3.1,'#514038',1.1)
     if(h>20)E(x+6,y,2.9,3.1,'#514038',1.1)
    }
   }
   for(let j=0;j<6;j++){
    const y=-25+j*8.4
    P('M-144 '+(y-4)+'h36v7h-36Z',steel(-145,y-5,-112,y+4),1.3)
    const d='M-122 '+y+'H656L'+(701+j*22)+' '+(-36+j*3.46)
    L(d,2.8,'#47341c');L(d,1.35,'#ffffd3')
   }
   P('M-134 47L-118 40L-157 102L-170 104Z',steel(-167,60,-147,79),2.6)
   for(let x of [-85,-34]){
    E(x,67,13,12,'#161626',2.7)
    E(x-2,64,13,12,'#e4e6d7',3.2)
    L('M'+x+' 57l-3 6',2.8,ink)
   }
   glint(160,-99,.84+.25*sway)
   glint(-176,-69,.9)
  })
 }
 function grip(){
  group(...gu(fret,0),neckAngle,1,()=>{
   P('M-36 12L-49 -24Q-48 -39 -36 -40Q-23 -44 -14 -32L-2 -45Q13 -50 15 -33Q21 -49 35 -44Q42 -40 42 -28Q51 -37 60 -26L67 26L54 63L46 88L-7 91L-17 73L-42 59L-75 20Q-80 6 -69 4L-57 14L-42 29Z',G(-33,-41,9,78,lit,skin,sd),3.2)
   F('M-46 25L-24 54L10 60L38 76L45 89L-8 88L-16 73L-47 54Z',skin)
   for(let i=0;i<4;i++)group(i*25-33,-20+sin(beat*4+i)*3*a,-.09,1,()=>{
    const u=[-18,-25,-19,-10][i]
    P('M-10 57L-12 4L-8 '+u+'Q0 '+(u-8)+' 11 '+u+'L13 23L17 49',G(-10,0,12,0,skin,lit,skin),2.6)
    L('M-8 0L5 -2M-7 5L0 3M-5 27L9 26',1.65,sd)
    if(hurt>.21||o.bandage)L('M-9 -6H10M-11 -12H8M-9 0H11',4.7,'#d8e1eb')
   })
   L('M3 63L24 49M-34 55L-39 38',2,sd2)
  })
 }
 function strumming(){
  group(...gu(px,py),neckAngle+.37,1,()=>{
   P('M-82 -30L-45 -40L-4 -50L49 -35L63 -21L57 -12L62 4L55 15L47 32L22 45L-18 45L-78 29Z',G(-66,-39,-37,44,lit,skin,sd),3.5)
   for(let i=0;i<3;i++)group(0,-9+i*18,.15+i*.09,1-.06*i,()=>{
    P('M-18 -2L9 -10L56 -10Q78 -8 64 8L40 12L13 11L-18 8',G(-8,-12,1,10,skin,lit,skin),2.1)
    L('M43 -7L47 -2M9 -6L14 1',1.5,sd)
   })
   P('M24 -34L62 -30L76 -14L29 -14Z','#ed3195',2.6)
   L('M54 -27L70 -17',2,ivory)
   P('M-58 -27L-14 -47L21 -46L56 -33Q66 -22 54 -20L28 -21L3 -17L-12 -9',G(-56,-32,-42,-3,lit,skin),3.2)
   L('M41 -36L56 -32L53 -23L41 -23ZM-1 -25L23 -27M-48 18L-34 20',1.9,sd2)
   if(strum){
    c.save();c.globalAlpha*=.55*a
    L('M60 -57Q110 -43 90 -9M58 49Q100 38 103 13',3.6,'#ffeba8')
    c.restore()
   }
  })
 }
 function arm(far){
  const side=far?1:-1,alpha=stand?.84:1
  const start=[side*(stand?145:181),stand?170:249]
  let b=[side*(stand?200:236)+(walk*125*side),stand?515:705-Math.abs(walk)*35],joint=null,kind='fist',rot=null
  if(axe){
   b=far?holdR:holdL;kind='strings'
   joint=far?(solo?[342,361]:[426,471]):[-269,407+sway*5]
   if(collapse)joint=far?[396,507]:[-265,537]
  }else if(akira&&!far&&pose==='pinky'){
   b=[142+32*(1-a),157+107*(1-a)+2*sway];kind='pinky';joint=[-94,421];rot=-1.54+.29*(1-a)+.024*sway
  }else if(!far&&pose==='pick'){
   b=[106,156];kind='pick';joint=[-126,445];rot=-.87
  }else if(!far&&pose==='listen'){
   b=[-180,164];kind='open';rot=-1.76;joint=[-338,378]
  }else if(far&&(['point','punch','reach'].includes(pose)||stand&&pose==='pinky')){
   const jab=pose==='punch',index=pose==='point'||pose==='pinky'
   const target=stand?(jab?[445,121]:index?[414,149]:[458,165]):(jab?[416,222]:index?[374,239]:[424,249])
   b=[lerp(260,target[0],a),lerp(stand?264:317,target[1],a)]
   joint=[lerp(222,(start[0]+b[0])*.5,a),lerp(stand?353:469,(start[1]+b[1])*.5,a)+30*sin(a*PI)]
   kind=index?pose:jab?'fist':'open';rot=0
  }else if(pose==='guard'||(!far&&['punch','reach','point','pinky'].includes(pose))){
   b=far?[191,stand?171:174]:[-82,stand?283:366]
   joint=far?[229,stand?324:440]:[-242,stand?359:497];rot=far?-1.59:-.88
  }
  const override=far?o.arm:o.left
  if(override&&!axe){b=override;rot=null;joint=null;kind=o.open?'open':'fist'}
  if(o.open&&!axe)kind='open'
  const dx=b[0]-start[0],dy=b[1]-start[1],span=max(1,hypot(dx,dy))
  if(!joint){
   const bend=min(145,Math.sqrt(max(0,(stand?184:239)**2-span**2/4)))*side
   joint=[start[0]+dx*.47+dy/span*bend,start[1]+dy*.47-dx/span*bend]
  }
  const ang=atan2(b[1]-joint[1],b[0]-joint[0])
  const limb=stand?pepperLimb:sleeve
  limb(...start,...joint,true,far)
  limb(...joint,...b,false,far)
  if(kind!=='strings'){
   const k=stand&&pose==='punch'&&far?1.05:stand&&(kind==='point'||kind==='pinky')?.88:alpha
   group(...b,rot??ang,k,()=>hand(kind,stand),stand&&kind==='pinky'?-k:k)
  }
 }
 const rust='#933711',burn='#602013',beam='#fff9bb'
 function bolt(d,k=1){
  c.save();c.globalAlpha*=k
  L(d,18,'#fcac1a35');L(d,9,'#ffff8077');L(d,4,'#fffde2');c.restore()
 }
 function pepperHead(){
  const open=max(speak,mad?.33:shock?.62:.06)
  const f='M-124 -64L-97 -112L79 -118L132 -69L133 -4L116 72L72 111L25 121L-53 95L-94 63Z'
  P(f,sun(-132,2,115,-52),4.2,burn)
  mask(f,()=>{
   F('M-117 -36L-57 -21L-9 -47L10 -22L32 -2L40 11L71 -5L103 -37L144 -43L148 -81L-114 -83ZM-86 -10L-92 65L15 116L-3 79L-39 50L-29 37Z','#da7419')
   F('M45 11L62 -2L95 -41L115 -33L99 0L82 15L55 29L42 23M-76 -19L-21 -31L15 15L-11 44L-49 25Z',rust)
   L('M-82 -16L-86 33L-52 62L-39 98M-71 -13L-71 26L-39 53L-21 91M99 28L107 51L91 77M113 15L122 41',2.65,burn)
   F('M-31 44L-20 53L-5 82L-33 59ZM106 20L124 5L111 49Z',beam)
  })
  for(let [x,k] of [[-15,1],[93,-.79]])group(x,4,0,k,()=>{
   const socket=shock?'M-41 -9Q-17 -31 33 3Q25 42 -15 31Q-38 22 -41 -9Z':'M-42 -13Q-21 -27 29 7Q27 33 -5 26Q-34 22 -42 -13Z'
   group(0,0,0,1,()=>{
    P(socket,G(-12,-19,-2,29,'#ffcb41','#fffbd6','#fffefa'),3,burn)
    mask(socket,()=>{
     let u=look*(k>0?11:-10),s=shock?6:9
     E(u,6,s,s+1,G(u-5,-2,u+6,13,'#9a1242','#fd3253','#e56f63'),2.4,burn)
     E(u,6,.57*s,.58*s,'#400e34',1.4,'#ffc4b2')
     E(u+(k<0?3:-3),4,2.6,2.5,w)
    })
   },max(.05,1-blink))
   if(blink>.6)L('M-35 -4L9 6L29 2',4.2,burn)
   else F('M-46 -19Q-14 -23 12 -4L37 10L27 12Q-22 -18 -40 -10Z',burn)
   P('M-39 -18Q-28 -40 -5 -36Q27 -16 38 -4L41 8Q32 13 17 2L-8 -18Z',sun(-15,-48,-37,9),2.2,rust)
   F('M-16 -31Q7 -29 33 0L13 -7Z',beam)
   L('M-34 20L-14 31L-1 31M-31 25L-19 32',1.9,rust)
  },1)
  const dome='M-130 -39Q-139 -102 -101 -152Q-67 -197 4 -200Q80 -201 115 -147Q139 -110 142 -48Q133 -39 125 -40Q103 -59 83 -49Q64 -23 46 -29Q26 -45 11 -34Q-12 -18 -37 -40Q-50 -55 -72 -39Q-97 -23 -130 -39Z'
  P(dome,G(-129,-23,89,-156,'#783313','#be5b10','#f6ae13','#ffe52e','#fff068','#fff9b1'),4,burn)
  mask(dome,()=>{
   F('M-89 -94Q-75 -163 0 -178L55 -177Q-29 -198 -58 -155ZM-62 -151Q-43 -187 5 -186L49 -180Q-11 -177 -62 -151Z',ivory)
   F('M-136 -79Q-92 -54 -59 -72T-9 -58Q15 -43 35 -67Q55 -84 74 -78Q105 -70 133 -81L140 -105L153 -16L-128 -22Z','#f7a20977')
   for(let y of [-149,-89])group(0,y,.02,1,()=>{
    L('M-135 -8Q-120 -22 -99 -10T-57 -7Q-39 -21 -22 -9Q-3 5 17 -7Q39 -24 55 -5Q72 12 90 -3Q111 -17 128 -4L152 -7',2.85,'#a76016')
    L('M-115 -12Q-97 -9 -89 0M-37 -13L-13 -2M58 0Q73 12 87 1',2.1,beam)
   })
  })
  for(let [x,y,k] of [[-123,-52,-1],[-79,-44,-.8],[-36,-39,-.4],[67,-41,.2],[109,-45,.7],[130,-57,1]])group(x,y,.22,.9,()=>{
   const v=k*23
   P('M-13 0Q-13 -17 1 -14L'+v+' -7L'+(v+4)+' 8L0 13Q-12 13 -13 0Z',gold(-15,7,13,-8),2.4,rust)
   E(v,0,10,10,sun(v-6,-8,v+9,3),1.8,rust)
  })
  // Lower mandible swings about the hinge, exposing the inside of the beak.
  group(13,76,.6*open,1,()=>{
   P('M-24 -14L69 -27L80 -1Q66 53 41 54L-9 21Z',G(-18,-3,69,26,burn,'#be5a1d','#ffb12a'),4,burn)
   P('M-13 0L74 -21L65 10L41 37L-2 18Z','#4f182d',2.5,burn)
   F('M-1 10Q23 3 48 25L40 32L4 18Z','#c94d57')
  })
  P('M-20 55L34 29L77 32L107 54L87 82L68 114L49 109L19 87L-13 82Z',G(-18,51,95,69,'#632416','#aa4514','#ffbc43','#ef7d1b','#fbd353'),4.3,burn)
  F('M39 31L65 111L47 104L22 63L9 58L-7 68L-4 44Z','#8d3418')
  L('M-6 78L27 55L46 43L81 49L96 60M13 85L35 66L53 59L91 71M33 94L56 76L81 84M47 103L64 91L77 96M45 34L66 110',2.6,burn)
  L('M50 35L65 41M55 55L66 73M65 78L69 89',2.5,'#fff09d')
  if(hurt>.16){
   c.save();c.globalAlpha*=hurt
   F('M-61 -184L10 -206L-15 -188L9 -172L-2 -151L-12 -158L-40 -100L-50 -131L-64 -119L-76 -154Z',burn)
   F('M-52 -160L-37 -145L-40 -174L-12 -179L-28 -150L-13 -158L-37 -128Z',ink)
   L('M-59 -87L-49 -68L-67 -25L-51 9L-75 57M85 27L103 39L90 64',5,'#6c3019')
   c.restore()
  }
 }
 function pepperBody(){
  for(let j=0;j<4;j++)group(-102,163+j*75,-1.21+j*.08,1,()=>P('M-26 16Q-13 -30 2 -53L25 19Z',sun(-23,11,19,-24),3,burn))
  P('M-68 36L67 39L87 122L158 148L177 225L100 302L95 425L124 464L117 497L42 569L-94 537L-123 462L-98 419L-97 330L-166 221L-166 147L-82 111Z',sun(-130,152,124,173),5,burn)
  F('M-127 232L-25 298L19 283L87 314L-60 375L-89 435L-106 491L-55 528L-111 467Z',rust)
  for(let j=0;j<3;j++)group(0,408-j*48,0,1,()=>{
   P('M-102 -26L-38 6L39 12L95 -9L102 25L34 57L-21 54L-99 21Z',sun(-92,-22,98,16),3,burn)
   F('M-93 -9L-9 35L34 25L80 15L33 33L33 47L-15 46Z','#bd641a')
   L('M-34 10L14 20L64 13',2.7,beam)
  })
  P('M-152 207Q-117 160 -65 165L2 180L75 161Q133 149 158 187L139 263L95 303L28 293L-12 302L-101 287L-150 242Z',G(7,143,-22,304,'#efae1b','#fff889','#ffed48','#ffde15','#a64813'),4,burn)
  F('M-130 214Q-116 165 -81 179L-24 190L-94 190ZM31 255L34 192L44 184L40 221L52 252ZM88 174L121 172L140 192L103 184Z',beam)
  L('M-69 153L-19 166L31 184L71 161M-46 272Q-7 268 31 285L90 286M-104 362L-39 404',3.2,rust)
  P('M-113 430Q-18 464 42 458L104 437L112 469L45 491Q67 520 43 557L14 571Q32 534 13 493L-110 469Z',gold(-110,423,84,407),3.6,burn)
  for(let j=0;j<10;j++)L('M'+(-98+j*21)+' '+(438+sin(j*.32)*19)+'l-2 31',2.4,rust)
 }
 function pepperLimb(x,y,u,v,upper,far){
  const d=hypot(u-x,v-y)
  group(x,y,atan2(y-v,x-u)+PI/2,far?.88:1,()=>{
   P(upper?'M-53 -9L49 -33L57 65L44 156L17 187L-33 183L-52 121L-62 58Z':'M-32 -30Q-60 -11 -54 58L-32 179H39L54 53Q53 -23 23 -35Z',sun(-63,17,56,20),3.8,burn)
   F('M-42 8L-26 39L-14 129L32 154L9 171L-30 162Z','#b7581796')
   L('M14 15Q32 51 22 103L16 114M18 124L13 137',4,beam)
   if(upper){
    P('M-76 13Q-85 -52 -48 -69Q17 -100 65 -35Q75 -2 57 34L53 65Q-13 85 -65 57Z',G(-47,-65,23,80,'#fff7af','#ffef43','#ffcc0d','#8a3815'),4,burn)
    F('M-54 -37Q-8 -94 32 -47L-13 -55L-35 -32Z',w)
    L('M-67 20L-50 43Q5 65 50 42',3.5,beam)
   }else{
    P('M-45 141L45 141L42 182L-40 181Z',sun(-46,147,46,154),3,burn)
    E(0,0,47,37,sun(-29,-24,27,34),3,burn)
    L('M-40 2L16 11L35 -6M-33 166L33 162',2.4,rust)
   }
  },d/180)
 }
 function flash(front){
  if(power<.02)return
  if(!front){
   c.save();c.globalAlpha*=power
   E(2,140,278,421,R(2,140,278,'#fffba3c4','#ffd4495d','#f1ff3300'))
   c.restore()
  }
  // Branches stay clear of the eyes and beak even at thumbnail size.
  const arcs=front?[
   'M-209 355L-193 307L-219 310L-190 283L-196 263L-159 266L-177 256L-143 253',
   'M156 91L178 62L177 76L201 55L199 87L229 74L217 100',
   'M-108 337L-122 347L-99 355L-131 396L-128 375L-160 393L-156 409L-182 432'
  ]:[
   'M-169 170L-242 94L-211 102L-230 57L-176 70L-209 -33L-181 -21L-191 -109L-160 -84L-154 -144L-137 -129L-111 -199L-95 -163L-70 -173',
   'M-214 117L-250 149L-228 146L-254 183L-226 176L-220 217',
   'M105 -133L147 -177L142 -136L196 -151L178 -103L215 -85L201 -82L245 -49L201 -37L230 -5L216 -9L241 33L202 19L217 70',
   'M180 -107L171 -64L191 -63L165 -27L179 -30L158 4',
   'M-194 -54L-222 -109L-224 -77L-236 -104'
  ]
  for(const d of arcs)bolt(d,power*(front?.86:.94))
  if(front){
   for(const [x,y,s] of [[-159,266,.84],[198,75,1.1],[-129,393,.79],[86,-137,.81]])glint(x,y,s*power)
  }
 }
 c.save()
 c.lineCap='round';c.lineJoin='round'
 if(o.flip)c.scale(-1,1)
 if(stand)flash(false)
 const baseY=stand?482:590
 const leaning=o.lean??(isHit?-.23*a:collapse?.25:0)
 group(0,baseY,leaning,1,()=>{
  c.translate(0,-baseY+sin(t*2.83)*2.7)
  if(akira)mane()
  if(!o.noArms)arm(true)
  if(stand)pepperBody();else torso()
  if(axe){strap();guitar();if(!o.noArms)grip()}
  const nose=o.tilt??(isHit?-.35*a:collapse?.33:solo?-.21:mad?.037:0)
  group(0,87,nose,1,()=>{
   c.translate(0,-87)
   if(stand)pepperHead();else head()
  })
  if(!o.noArms)arm(false)
  if(axe&&!o.noArms)strumming()
 })
 if(stand)flash(true)
 c.restore()
}
