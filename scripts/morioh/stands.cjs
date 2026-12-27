/* 虹村兄弟之战 • 替身原画
   Local coordinates in production units. The floor lies on y = 0.
   All silhouettes and internal marks below are independent Canvas paths. */
(function () {
'use strict'
const lines=new Map()
function linework(data) {
  if (!lines.has(data)) lines.set(data,new Path2D(data))
  return lines.get(data)
}
window.NijiStand=function NijiStand(ctx,id,t=0,pose='guard',act={}) {
  const c=ctx, CD=id==='diamond', attack=pose==='strike'
  const {PI,sin,cos,hypot,atan2}=Math
  const pulse=sin(t*3.96+(CD?1.2:0)), tilt=cos(t*3.96)
  const ink='#10132d', dim='#323455', W='#ffffff', aqua='#9bf9ff'
  const wine='#682643', bubble='#ffaec3'
  const skin=CD?['#7c2943','#d34e6b','#ff99a8','#fc7c91','#dd4b72','#91294f']:['#424872','#a0abc8','#fff','#eef4ff','#bfcce3','#536084']
  const ice=['#3c568b','#98d4ea','#f5ffff','#c5f6ff','#87cedf','#47679a']
  const snow=['#66719c','#cad2e6','#fff','#f8fbff','#c6d2e8','#646e97']
  const blue=['#0d1c70','#183dbb','#3976ff','#204bec','#1537c6','#0b1768']
  const gold=['#65331c','#cc761f','#ffef9f','#f9c143','#b26518']
  const iron=['#101321','#384253','#d2e7ec','#6e8598','#273043']
  const armor=CD?ice:blue
  const faint=CD?'#ffcee7':'#c3f5ff'
  const shadow=CD?'#57183f99':'#26326288'
  function grad(x,y,a,b,col) {
    const o=c.createLinearGradient(x,y,a,b)
    col.forEach((s,i)=>o.addColorStop(i/(col.length-1),s))
    return o
  }
  const g=(a,b,col=armor)=>grad(a,0,b,0,col)
  const v=(a,b,col=armor)=>grad(0,a,0,b,col)
  function part(x,y,rot,sx,sy,f) {
    c.save(); c.translate(x,y); c.rotate(rot);c.scale(sx,sy);f();c.restore()
  }
  function shape(path,color,w=3.5,edge=ink) {
    if(color){c.fillStyle=color;c.fill(path)}
    if(w){c.lineWidth=w;c.strokeStyle=edge;c.stroke(path)}
  }
  const P=(d,col,w=3.5,edge=ink)=>shape(linework(d),col,w,edge)
  const F=(d,col)=>P(d,col,0)
  const L=(d,w=2,color=ink)=>P(d,null,w,color)
  const O=(x,y,rx,ry,col,w=0,edge=ink,a=0)=>{
    const h=new Path2D(); h.ellipse(x,y,rx,ry,a,0,PI*2);shape(h,col,w,edge)
  }
  function cell(out,col,shade,sd,light,lt=W,w=4) {
    P(out,col,0)
    c.save(); c.clip(linework(out))
    if(shade)F(shade,sd)
    if(light)F(light,lt)
    c.restore()
    L(out,w)
  }
  function jewel(x,y,s,col=ice,edge=ink){
    part(x,y,0,s,s,()=>{
      cell('M0 -15 C15 -34 37 -20 31 -3 Q29 8 0 31 Q-29 9 -31 -3 C-38 -20 -14 -34 0 -15 Z',g(-31,31,col),
        'M-32 -18Q-25 4 0 21Q22 5 35 -16L34 22L0 37L-32 20Z','#19325f99',
        'M-25 -5Q-29 -21 -12 -18L-2 -11Q-16 -17 -25 -5M3 -9Q19 -25 25 -9Q16 -16 3 -9',W,3.2)
      L('M-17 8L0 23 11 14',1.5,edge)
    })
  }
  function spike(x,y,rot,s=1) {
    part(x,y,rot,s,s,()=>{
      O(0,1,16,7,'#151632a0')
      P('M-14 0Q-7 -28 1 -48Q8 -33 15 0Q5 12 -14 0Z',g(-14,15,CD?iron:gold),2.8)
      F('M0 -42L-2 5Q-7 5 -11 2Z',CD?'#ebffff':'#ffeaa2')
      F('M4 -38L13 0L7 2Z','#1c163b66')
    })
  }
  function coin(x,y,r,yen,face=false) {
    part(x,y,-.05,r/30,r/30,()=>{
      O(0,0,30,31,g(-30,30,face?blue:snow),3.1)
      O(1,-1,25,26,null,1.6,face?aqua:'#6d739e')
      const d=yen?'M-14 -18L0 -1L14 -18M-13 1H13M0 0V20M-12 10H12':'M14 -11Q7 -18 -4 -16C-19 -15 -19 -1 -6 0L5 1C18 2 18 16 4 16Q-7 17 -14 11M-5 -21V21M4 -21V21'
      L(d,7,'#422546');L(d,4.8,g(-14,16,gold));L(d,1.4,'#fff6a7')
      L('M-20 -18Q-10 -29 8 -27',2.4,W)
    })
  }
  function limb(a,b,f,scale=1,side=1){
    const x=b[0]-a[0], y=b[1]-a[1]
    part(a[0],a[1],atan2(-x,y),side*scale,hypot(x,y)/180,f)
  }
  function thigh() {
    cell('M-40 -15Q-12 -58 35 -26Q66 5 59 70Q62 105 43 144L32 181Q4 203 -34 179L-49 133Q-72 84 -57 34Z',g(-62,60,skin),
      'M-66 8L-31 90Q-9 148 3 151L33 155Q23 138 35 110Q58 71 54 20L77 101L41 199H-39L-73 86Z',shadow,
      'M-42 7Q-21 -18 3 4Q-34 18 -26 67Z M22 71Q42 36 35 6Q55 38 22 71Z',faint)
    P('M-48 -8Q-60 21 -58 59Q-49 101 -29 138Q-23 145 -22 134Q-44 44 -8 3Q-20 -29 -48 -8Z',g(-60,-12),3)
    F('M-47 0Q-58 42 -50 70L-43 86Q-52 27 -32 5Z',CD?W:'#7feaff')
    P('M26 4C58 37 35 70 7 108Q-15 134 2 154Q25 145 33 114Q60 69 49 28L38 5Z',g(-2,52),2.7)
    F('M2 141Q1 132 15 115Q42 78 43 66Q32 106 2 141',CD?'#fbffff':'#6de8ff')
    L('M-38 136L-29 159M-34 132L-24 153M24 143L18 156',1.8,dim)
  }
  function shin(){
    cell('M-32 -12L28 -13Q45 36 35 85L23 162Q18 185 3 193L-22 181Q-17 154 -29 125C-54 90 -61 47 -32 -12Z',g(-52,33,skin),
      'M-51 49Q-29 117 -13 116L12 159L28 135L28 192H-69Z',shadow,'M-34 18Q-47 37 -41 67L-26 36L-18 18Z',faint)
    cell('M-35 5Q-12 29 23 15L31 -1Q49 29 30 106L25 174L-21 177L-15 119Q-7 84 -22 64Z',g(-31,39),
      'M-25 4L41 4L39 19L5 44L-13 34Z M-20 94L0 104L-3 184L-22 188Z','#11194462',
      'M9 40L20 38L12 107L4 149L4 74Z',CD?W:'#93efff',3)
    L('M31 34Q22 106 21 160M-10 92L-4 75',1.8,dim)
    P('M-24 157L1 161L25 150L28 168L2 181L-26 172Z',g(-27,28,CD?iron:gold),3)
    L('M-17 163L1 168L15 160',1.6,CD?aqua:'#fff4ae')
  }
  function knee(x,y,far){
    part(x,y,far?-.35:.15,far?.91:1,far?.94:1,()=>{
      O(0,1,39,44,g(-36,43,iron),3)
      cell('M-35 -21L-5 -40Q14 -44 34 -27L36 5L21 33L2 43L-25 26L-39 0Z',g(-35,36,CD?ice:snow),
        'M-40 -17L-16 14L4 25L39 1L20 39L0 47L-38 24Z','#29386988',
        'M-27 -18L-7 -34L12 -34L0 -31Z',W,3.2)
      if(CD) jewel(2,-3,.65,iron,aqua)
      else coin(1,0,21,far,true)
    })
  }
  function boot(x,y,far) {
    part(x,y,0,far?1:.92,1,()=>{
      P('M-35 -9Q-41 11 -35 39L-30 46L12 47L24 40L32 47L87 47Q94 42 92 30Q75 17 42 15L13 -3Z',g(-35,91,iron),4)
      cell('M-35 -13L23 -14L34 2L58 12Q90 13 93 33Q71 41 39 38Q22 37 7 32L-36 33Q-42 17 -35 -13Z',g(-40,90,skin),
        'M-47 -15L-3 4L22 24L61 27L97 24L99 50H-46Z',shadow,
        'M-34 -10L-30 17L-24 20L-25 -9Z',faint)
      P('M34 5L46 6L57 11Q86 10 94 32L59 35L25 30Q38 21 34 5Z',v(6,40),3)
      P('M-31 -13L8 -1L27 -16L32 2L15 20Q-8 18 -32 3Z',g(-35,34),3)
      L('M38 12L26 24M46 14L36 28M56 16L49 30',2,dim)
      L('M-26 -9L7 3L14 0M57 15Q70 14 78 19',2.6,W)
      O(-21,5,7,7,g(-29,-12,CD?iron:gold),2)
    })
  }
  function leg(far){
    const a=far?[45,-423]:[-43,-418]
    const k=far?(attack?[202,-229]:[154,-222]):(attack?[-125,-214]:[-106,-216])
    const b=far?(attack?[170,-48]:[128,-48]):(attack?[-238,-48]:[-186,-48])
    boot(...b,far)
    limb(k,b,shin,far?.93:1,far?-1:1)
    limb(a,k,thigh,far?.95:1,far?-1:1)
    knee(...k,far)
  }


  // Front plane offset exposes the near rib cage and side of the neck.
  function torso(){
    cell('M-24 -369L56 -371Q85 -333 129 -323L142 -274Q137 -177 87 -141L73 -70Q98 2 41 30L-24 23Q-79 -3 -77 -76L-91 -137Q-143 -186 -148 -243Q-163 -306 -103 -328Z',g(-130,118,skin),
      'M-133 -339L-93 -309L-63 -267L-64 -228L-30 -199L48 -178L119 -202L86 -144L61 -149L45 -132L56 -98L35 -73L35 -34L10 -19L-15 -85L-30 -146L-63 -149L-58 -129L-39 -87L-52 -111L-47 -62L-28 -8L-80 -23L-166 -212Z',shadow,
      'M-90 -146Q-63 -126 -63 -97L-45 -68Q-70 -78 -90 -146M61 -132Q81 -148 83 -158L63 -84Z',faint)
    P('M-8 -427L62 -411L65 -370L80 -330Q60 -301 21 -284L-44 -305L-67 -331Q-41 -378 -41 -441Z',g(-67,66,CD?skin:blue),3)
    F('M-8 -410L55 -411L58 -354L20 -305L-24 -332Z',CD?wine:'#111544')
    F('M-15 -390L55 -390L48 -361L31 -355L11 -331L-33 -365Z',CD?'#3a152f':ink)
    L('M-44 -337L5 -305M-31 -341L-6 -324M52 -339L37 -313',3)
    if(CD) {
      for(let i=0;i<3;i++){
        let d=i===0?'M-109 -298Q-145 -439 17 -411':'M-78 -305Q-94 -439 4 -402'
        if(i===2)d='M77 -310Q109 -397 60 -396'
        L(d,17,ink); L(d,12,'#48536a'); L(d,5,'#819197')
        c.save();c.setLineDash([2,14]);L(d,14,'#171d33');c.restore()
      }
      P('M-46 -349Q-59 -314 -13 -302L24 -275Q50 -299 67 -304Q88 -310 76 -347L96 -327Q104 -300 68 -289L25 -255Q3 -278 -37 -288Q-97 -302 -62 -343Z',g(-70,83),3)
      const pec=(far)=>{
        part(24,-264,0,far?-.77:1,1,()=>{
          cell('M-9 9Q-42 -12 -93 -14Q-132 -4 -129 39L-122 68L-86 95Q-41 97 -6 68L0 39Z',grad(-90,0,-40,91,ice),
            'M-126 16L-105 54L-91 62Q-58 71 -21 46L-7 21L-5 58L-15 82L-99 103L-141 56Z','#24577f9c',
            'M-109 6Q-86 -25 -16 17L-15 32Q-57 -4 -109 6M-117 20L-111 12L-90 48Z',W)
          L('M-125 48L-89 79Q-44 78 -9 52',2.4,'#26476e')
          L('M-97 84L-89 89Q-69 91 -60 86',2.4,aqua)
        })
      }
      pec(true);pec(false)
      P('M-109 -187L-57 -170Q-33 -153 -50 -120L-80 -129L-103 -157ZM112 -189L72 -170Q47 -150 69 -126L87 -132L107 -160Z',v(-180,-116),3)
      F('M-103 -178L-53 -161L-53 -146ZM108 -175L67 -153L62 -143Z',W)
      for(let i=0;i<2;i++){
        part(9-i*6,-100+i*41,0,1,1,()=>{
          cell('M-33 -21Q-17 -28 -3 -16Q22 -29 38 -20Q46 0 31 16Q8 23 0 15Q-19 27 -36 18Q-45 1 -33 -21Z',g(-40,40,skin),
          'M-43 -22L-18 -10L-21 6L0 13L19 7L30 -21L44 -12L37 23H-43Z',shadow,'M-19 -15L-9 -11L-4 6ZM7 -11L22 -16L12 -6Z',bubble,2.2)
          L('M0 -15L-2 -5L0 14',2.2)
        })
      }
      jewel(16,-144,1.13,ice)
    } else {
      P('M-70 -349L-59 -373L-35 -355Q-49 -317 -24 -294L-5 -273L-68 -300ZM72 -377L87 -337L66 -293L38 -269L40 -301Z',g(-73,90,snow),3)
      L('M-56 -355L-55 -322L-31 -295M65 -354L73 -321L56 -302',2,dim)
      P('M-138 -289Q-123 -351 -61 -343Q-24 -295 21 -293Q87 -315 86 -339Q121 -345 138 -303L122 -235L-101 -244Z',g(-143,137,snow),4)
      for(let i=0;i<3;i++){
        part(1,-143+i*46,-.14,1,1,()=>{
          P('M-71 -27L-13 -33L11 -18L38 -29L66 -26L55 12L8 29L-42 31L-65 12Z',g(-64,68,snow),2.8)
          F('M-67 -25L-22 7L-11 -23L13 -12L36 -26L24 11L52 0L46 11L2 25L-41 25L-63 9Z','#68739180')
          L('M9 -16L4 25M-52 -13L-39 9L-29 14',1.5,dim)
        })
      }
      cell('M-132 -303Q-32 -297 23 -275Q94 -292 127 -310L133 -216L111 -181L60 -167L48 -119L9 -101L-39 -112L-55 -151L-119 -174L-141 -237Z',g(-148,133,blue),
        'M-131 -248L-96 -214L-30 -206L15 -222L21 -268L31 -215L89 -211L129 -251L116 -178L50 -160L42 -119L6 -104L-31 -116L-55 -162L-127 -180Z','#0d124fce',
        'M-102 -287L-77 -286L-21 -280L-1 -271L15 -254Q-12 -275 -73 -274ZM42 -269Q90 -295 112 -293L86 -277Z','#70baef')
      P('M-131 -213L-66 -190L-11 -176L19 -192L50 -178L122 -213L115 -185L62 -158L44 -155L17 -168L-8 -155L-74 -168L-124 -184Z','#7bd7fd',3)
      F('M-125 -209L-19 -176L-7 -172L21 -189L-4 -166ZM43 -170L116 -205L91 -188L52 -172Z','#efffff')
      L('M23 -271L18 -203M-44 -142L-13 -125L33 -139',2.4,ink)
      coin(-39,-258,27,true);coin(54,-261,26,false)
    }
  }
  function pelvis(){
    P('M-79 -66Q-29 -28 9 -33Q53 -36 76 -62L85 -32L54 11L21 47L-9 51L-66 10L-90 -24Z',g(-89,82,CD?ice:snow),4)
    P('M-80 -59Q-24 -28 13 -37L78 -62L76 -26Q28 -1 14 32Q-11 10 -46 -1L-87 -30Z',g(-79,81,CD?skin:blue),3)
    F('M-77 -41L-24 -23L10 -22L12 22L-10 6L-54 -11Z',shadow)
    P('M-85 -72Q-14 -29 5 -41Q48 -51 76 -73L84 -51Q34 -16 0 -12Q-56 -24 -90 -51Z',g(-87,76,CD?ice:snow),3.4)
    if(CD)jewel(11,-34,1.05,iron,aqua)
    else{
      P('M-19 -41L45 -49L45 -26L10 9L-26 -19Z',g(-29,43,snow),3)
      L('M-12 -35L37 -40L34 -29L10 -4L-12 -22Z',2.5,'#647099')
    }
  }


  function helmet(){
    if(CD){
      P('M-44 -90L44 -109L57 -57L47 -20L32 -4L7 -1L-19 -22L-37 -36Z',g(-35,59,skin),3.4)
      F('M-32 -58L41 -54L25 -41L6 -36L-4 -22L-16 -22Z',wine)
      P('M-46 -115L59 -114L55 -69L21 -42L-22 -48L-43 -82Z',g(-10,34,iron),3)
      F('M-43 -111L57 -114L54 -77L22 -54L-19 -69Z','#05091b')
      // Both irises look forward. The far socket is narrower in three-quarter view.
      for(const far of [false,true]){
        part(far?40.3:-2.0,far?-79:-74.6,far?-.26:.21,far?-.83:1,1,()=>{
          const socket='M-16 -8Q0 -7 15 -4Q11 8 2 9Q-12 11 -16 -8Z'
          P(socket,'#edffff',1.35)
          c.save()
          c.clip(linework(socket))
          O(1.2,.7,6.5,8.35,v(-7,10,['#132247','#315890','#7fc8ef']),1.1)
          O(1.5,1,3.5,6,ink)
          O(far?-1.8:3.1,-2.1,1.95,1.95,W)
          O(far?3.9:-1.3,4.6,.93,.8,aqua)
          c.restore()
          L('M-16 -8L14 -4',1.7)
        })
      }
      L('M-15 -65L20 -53L52 -72M22 -43L22 -53',1.5,'#b6bcdc')
      for(let j=0;j<5;j++)part(21-4*j,-53-1.5*j,-.3,1,1,()=>L('M0 -1V5',1,'#c7e6f0'))
      cell('M-59 -73L-66 -109Q-63 -149 -25 -157Q3 -167 39 -154L59 -141L66 -87L57 -34L43 -13L39 -57Q55 -70 54 -94L21 -75L-24 -93Q-27 -69 -6 -57L-7 -13L-26 -26L-42 -65Z',g(-60,64,ice),
        'M-62 -119L-39 -102L-20 -91L-12 -137L11 -103L21 -76L-24 -93L-10 -65L-3 -37L-8 -13L-27 -26L-44 -63L-61 -67ZM41 -57L52 -82L45 -25L39 -11Z','#2b589db5',
        'M-54 -130Q-39 -166 12 -154Q-37 -151 -29 -107ZM-9 -140L12 -151L41 -146L18 -127L15 -103ZM44 -111L55 -132L60 -95L54 -100Z',W)
      L('M-46 -143Q-37 -121 17 -109Q41 -120 54 -142M17 -109L21 -75M-18 -110L-8 -96L-6 -86M40 -118L33 -104L32 -83M-16 -62L-18 -26M47 -70L50 -35',2,'#35527a')
      P('M-51 -74L-73 -59L-52 -48L-40 -62Z',g(-71,-40,ice),2)
      F('M-71 -59L-51 -62L-47 -52L-56 -51Z','#415378')
      L('M7 -27L15 -31L27 -29L34 -32M14 -24L28 -24',2.4)
      jewel(20,-11,.43,ice)
    } else {
      P('M-48 -129Q12 -157 55 -139L60 -39L40 -4L11 1L-26 -19L-49 -51Z',g(-44,62,snow),4)
      F('M-46 -60L14 -24L33 -19L55 -34L43 -4L10 -1L-34 -14Z','#8188ab')
      P('M-50 -139Q7 -155 53 -137L52 -99Q27 -86 20 -62Q6 -86 -23 -80Z',g(-38,55,['#27315f','#050823','#384981','#12132e','#030618']),2.6)
      F('M-16 -143L17 -136L22 -68L26 -139L38 -142L14 -147Z','#829acf88')
      for(let i=0;i<2;i++){
        part(i?38:-1,i?-81:-78,i?-.25:.26,i?.86:1,1,()=>{
          O(0,0,13,14,'#162038',1.8);O(1,0,11,11,g(-9,11,gold),1.7)
          L('M-5 -8V8M1 -11V9M7 -7V8',1.4,'#6b3213')
          O(-2,-3,5,2.4,'#ffffbb')
        })
      }
      P('M3 -37L14 -48L32 -49L44 -40L20 -41Z',dim,2.3)
      P('M11 -29L39 -31L34 -20L20 -18L13 -21Z',g(8,39,snow),1.9)
      P('M-58 -88L-79 -71L-50 -60ZM62 -90L79 -80L61 -69Z',v(-90,-59,snow),2.2)
      for(const right of [false,true]){
        part(right?72:-65,right?-4:0,0,right?-.5:1,1,()=>{
          cell('M0 -128Q9 -150 46 -154L44 -12L29 -8L-2 -26Z',g(-8,50,snow),
            'M0 -140Q15 -67 46 -34L50 -10L33 -4L-9 -29Z','#27306473',
            'M10 -136L34 -149L18 -121L12 -54Z',W,3.5)
          L('M34 -150L32 -11M18 -144L16 -19M5 -124L4 -56',1.7,'#494d75')
        })
      }
      P('M-64 -128Q-38 -169 26 -164Q59 -161 70 -132L43 -142L17 -140L-20 -143Z',v(-164,-126,snow),3)
      F('M-54 -135Q-24 -160 23 -159L51 -149L14 -155Z',W)
    }
  }
  function shoulder(far) {
    part(0,0,far?.31:-.45,far?-.87:1,far?.87:1,()=>{
      if(CD) {
        cell('M-79 23Q-76 -20 -57 -47Q-25 -84 13 -68Q54 -64 66 -14L58 26Q27 52 -23 29Q-49 19 -79 23Z',grad(-35,-73,7,37,ice),
          'M-82 8Q-43 -9 -12 10Q36 26 66 -16L70 48L13 55L-44 38L-85 31Z','#325a9c86',
          'M-64 -16Q-21 -83 28 -56Q-25 -60 -64 -16M13 -53Q39 -50 45 -20Q36 -36 24 -34Z',W)
        L('M-62 12Q-32 8 -16 18Q28 40 56 8',1.5,'#3c6399')
        spike(-27,-26,-.45,1.05);spike(23,-9,.52,.88)
      } else {
        for(let i=3;i>=0;i--){
          const sc=1-.04*i
          part(0,-48+33*i,-.1*i,sc,1,()=>{
            cell('M-77 -7Q-59 -42 -10 -39Q37 -40 65 -14L70 9Q57 27 25 22Q-16 12 -52 30Q-82 24 -77 -7Z',g(-77,66,blue),
              'M-79 -1Q-82 13 -39 1Q29 -12 76 6L67 28L-82 38Z','#09144e9e',
              'M-68 2Q-53 -45 43 -23Q-40 -31 -68 2','#8ce6ff',3.3)
          })
        }
        spike(-33,-61,-.36,.98);spike(39,-45,.43,.85);spike(-8,-9,-.42,.9)
      }
    })
  }
  function biceps(){
    cell('M-40 -7L38 -2Q68 71 47 111Q39 159 24 183L-32 179Q-60 141 -54 109Q-67 63 -40 -7Z',g(-57,55,skin),
      'M-61 22Q-46 72 -29 112L-14 142L-13 92L19 153L53 106L31 190L-46 184Z',shadow,
      'M-26 8Q-47 43 -29 85L-27 63L-12 16Z',faint)
    if(CD) {
      P('M-30 25Q-47 59 -30 112L-11 154Q-45 146 -54 108Q-65 49 -30 25Z',g(-59,-13),3)
      cell('M27 46Q51 59 46 95Q44 127 26 145Q7 159 -3 135Q-16 112 -6 75Q3 44 27 46Z',g(-17,51),
      'M-4 79L0 117L16 134L39 122L29 146L3 150L-16 139Z','#30468377',
      'M5 84Q20 30 33 66L12 101Z',W,3)
    }else{
      F('M-43 47Q-40 95 -8 124L-15 63L3 127Q30 147 47 88L35 148L7 165L-45 123Z','#65729d8c')
      L('M-17 79Q-9 128 11 139Q30 133 41 114M-36 120L-23 139',2)
    }
    O(0,177,39,31,g(-43,33,iron),3)
  }
  function forearm(){
    cell('M-31 -1Q-55 31 -49 79Q-42 136 -26 186L27 185Q31 131 43 110Q62 51 28 7L19 -6Z',g(-52,47,skin),
      'M-53 27L-33 57L-4 150L11 149L35 106L26 169L-27 181Z',shadow,
      'M-28 16L-17 62L9 140L-27 81L-39 44Z',faint)
    cell('M-16 34Q-9 -6 24 2Q52 17 49 68Q47 102 18 149Q2 105 -16 81Q-24 51 -16 34Z',g(-19,51),
      'M-17 12Q-10 79 23 118L43 92L17 157L-20 100Z','#10164666',
      'M-10 36Q-5 3 21 8Q8 25 -1 75Z',CD?W:'#90f8ff',2.8)
    L('M29 113L40 66L36 32M-26 82L-11 135',1.6,dim)
    if(!CD)P('M-42 28Q-30 48 -14 101L-17 143Z',g(-44,-15),2.7)
  }
  function cuff(){
    P('M-36 -16Q2 -6 34 -15L36 12Q1 23 -37 12Z',g(-37,36,CD?ice:gold),3)
    if(CD){
      L('M-27 -13V14M-14 -10V16M2 -10V16M18 -11V16M30 -13V14',2)
      L('M-34 -11L-14 -7L8 -6L27 -9',2,W)
    }else{
      spike(-28,0,-1.55,.44);spike(28,0,1.55,.44);spike(1,3,.07,.39)
    }
  }


  function orb(x,y,r) {
    part(x,y,0,r/23,r/23,()=>{
      O(0,0,24,24,grad(-13,-24,10,26,['#fcffff','#b4cedd','#7191b5','#344476']),2.5)
      for(let i=0;i<5;i++)part(0,0,i*PI/5,1,1,()=>L('M-23 0H23',1.45,'#2c4165'))
      for(let k of [6,11,18])O(0,0,k,k,null,1.2,'#203355')
      O(-4,-4,5,4,'#bbfffc')
      O(-9,-15,8,2,'#fff',0,W,-.39)
    })
  }
  function finger(x,y,a,s,bend) {
    part(x,y,a,s,s,()=>{
      cell('M-11 4L-12 -23L-8 -64C-6 -84 10 -85 11 -64L12 -30L11 3Q1 14 -11 4Z',g(-12,11,snow),
        'M-10 -68L-4 -45L-5 -8L10 -2L3 13L-17 3Z','#3242756b',
        'M3 -69L7 -60L5 -28Z',W,2.2)
      for(let j=0;j<6;j++)part(0,-7-j*10.6,0,1-j*.025,1,()=>L('M-11 0Q0 6 11 0',1.4,'#3c4972'))
      if(bend) {
        P('M-10 -65Q-2 -85 11 -69Q18 -64 19 -46Q16 -34 5 -39L-5 -55Z',g(-7,19,snow),2)
        L('M-4 -54Q1 -61 13 -62',1.5,dim)
      }
    })
  }
  function palm(){
    const a=attack?.13:0
    finger(-34,-27,-.89-a,.78,true)
    finger(-18,-43,-.41-a,.94,false)
    finger(4,-49,-.02,1.07,false)
    finger(29,-42,.52+a,.97,!attack)
    finger(45,4,1.01,.91,true)
    cell('M-28 49Q-30 26 -48 -4L-48 -24L-27 -50L-7 -56L12 -57L36 -49L47 -34L46 -7L66 -20Q72 -14 69 -3Q66 9 43 27L33 48Z',g(-55,53,snow),
      'M-49 -24L-12 -12L17 -36L31 -7L62 -14L53 10L33 28L30 46L-32 48L-42 14Z','#3d548074',
      'M-43 -26L-26 -33L-10 -29L-27 -22ZM-11 2L25 -19L19 -6ZM34 15L55 0L35 29Z',W,3.3)
    L('M-43 -21L-14 -28L5 -44M-31 -9L-8 -19L11 -36M-19 21L8 1L14 29M23 6L28 34M31 4L40 20M5 -50L7 -37',1.8,dim)
    L('M-32 32Q4 50 36 38',2,dim)
    orb(-13,13,24);orb(19,-27,23)
  }
  function fist(){
    cell('M-33 42L-47 -3L-45 -39L-6 -59L36 -47L51 -11L32 41Q10 51 -33 42Z',g(-47,51,skin),
      'M-45 -19L-13 -2L33 3L51 -17L33 41L10 46L-39 46Z',shadow,
      'M-36 -28L-19 -15L-28 20L-34 1Z',faint,3.8)
    P('M-38 -32Q-57 -28 -54 -7L-36 18L-21 7L-22 -30Z',g(-55,-18,CD?ice:snow),3)
    for(let i=3;i>=0;i--){
      part(-35+i*23,-34+Math.abs(i-1)*5,.03*i,1,1-.05*i,()=>{
        cell('M-12 -3L-11 -27L-6 -34L8 -33L13 -25L11 3Q-1 9 -12 -3Z',g(-14,13,CD?ice:snow),
          'M-13 -19L0 -10L11 -14L10 5L-12 8Z','#45518370','M-9 -25L-6 -31L7 -30L8 -24Z',W,2.4)
        O(0,-1,11,9,v(-13,11,CD?iron:snow),2.4)
        O(-2,-4,5,2,'#fcffffb0')
        if(CD) {
          L('M-5 13L-3 34',5,ink); L('M-5 13L-3 34',3,'#b9edf6')
        }else L('M-11 -16L10 -19',1.5,dim)
      })
    }
    if(!CD)coin(4,16,24,false,true)
    P('M-48 -9Q-51 -16 -37 -21L-16 -19L-9 -6L-17 3L-34 0L-42 7Z',g(-47,-10,CD?ice:snow),2.6)
    L('M-35 -18L-33 -1M-21 -18L-19 -2',1.7,dim)
  }
  function arm(far) {
    const A=attack
    const s=far?[126,-268]:[A?-98:-133,-268]
    const e=far?(A?[143,-112]:[221,-133]):(A?[80,-283]:[CD?-186:-166,CD?-92:-84])
    const w=far?(A?[231,-147]:[250,-278+pulse*5]):(A?[276+tilt*2,-329+pulse*2]:[CD?-74:-62,(CD?-150:-102)+pulse*4])
    const k=act.extension??1, arc=act.swing??0
    if(!far&&A){
      let curl=1-k
      w[0]-=285*curl;w[1]+=arc+52*curl
      const dx=w[0]-s[0],dy=w[1]-s[1],r=hypot(dx,dy)
      const ang=atan2(dy,dx)+Math.acos(Math.min(1,r/382))
      e[0]=s[0]+Math.max(r/2,191)*cos(ang);e[1]=s[1]+Math.max(r/2,191)*sin(ang)
    }
    const size=far?.93:A?1.23:1.07
    limb(s,e,biceps,far?.9:1.02,far?-1:1)
    part(...s,A&&!far?.3:0,1,1,()=>shoulder(far))
    limb(e,w,forearm,size,far?-1:1)
    const direction=atan2(w[0]-e[0],e[1]-w[1])
    const flip=far?-1:1
    const open=!far&&!CD
    const turn=(open?(A?.77:1.08):(A?(far?.95:1.21):(far?.07:1.03)))+(far?0:act.pitch||0)
    const grip=size*(A&&!far?1.17:1)
    // Wrist ring bridges the two independently articulated axes.
    part(...w,turn,grip,grip,()=>P('M-22 -32H22L20 9L-22 9Z',g(-23,23,skin),2))
    part(...w,turn,flip*grip,grip,()=>part(0,open?-58:-51,0,1,1,open?palm:fist))
    part(...w,far&&A?turn:direction+(turn-direction)*.32,size,size,cuff)
  }
  c.save()
  try {
    c.lineCap='round'; c.lineJoin='round'
    leg(true);leg(false)
    const roll=attack?.18-.13*(1-(act.extension??1)):.023
    part(0,-407+2.2*pulse,roll+.007*tilt,1,1,()=>{
      if(attack)arm(true)
      torso();pelvis()
      if(!attack)arm(true)
      part(attack?43:24,-368+1.8*tilt,-.10+.018*tilt,1,1,helmet)
      arm(false)
    })
  } finally {c.restore()}
}
})()
