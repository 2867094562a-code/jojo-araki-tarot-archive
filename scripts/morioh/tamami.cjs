/* 小林玉美 • 第六集
   整身足底 (0,0)，眼线 y = -1499。short 压低肩、脚缩至 y=-882 的眼线。
   bust 锚在眼线，flip 只校正衣饰，画面镜像由上层执行。
   pose: rest, ask, act, beg, ache, guard, cup；mood: smug, shock, pain, firm, grin。
   wristNear / wristFar 皆为眼睛的局部坐标 [x,y]；handNear / handFar: point, open, take, fist。
*/
(()=>{
'use strict';
const paths=new Map();
function path(d){
 if(!paths.has(d)){
  if(paths.size>640)paths.clear();
  paths.set(d,new Path2D(d))
 }
 return paths.get(d)
}
window.Tamami=function(c,t=0,opt={}){
 const ink='#170e22',skin='#f6bb92',bone='#ffe1b3',warm='#c77560',shade='#753b49',shirt='#c6c7ff',silk='#f1f0ff',fold='#8581c0',blue='#4b4e8b',tie='#d4e758';
 const {PI,cos,sin,hypot,atan2,acos,min,max}=Math,clamp=(v)=>max(0,min(1,v));
 const pose=opt.pose||'rest',mood=opt.mood||'smug',dwarf=!!opt.short&&!opt.bust;
 const shock=mood==='shock',pain=mood==='pain',smug=mood==='smug';
 const talk=clamp(opt.speech??(shock?.67:pain?.76:0)),blink=clamp(opt.blink??0),aim=opt.aim||0;
 const wave=sin(t*3.68+.34),flip=!!opt.flip;
 function at(x,y,a,sx,sy,fn){c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);fn();c.restore()}
 function clip(d,fn){c.save();c.clip(path(d));fn();c.restore()}
 function D(d,f,s=ink,w=3.25){let q=path(d);if(f){c.fillStyle=f;c.fill(q)}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(q)}}
 const F=(d,f)=>D(d,f,null),L=(d,s=ink,w=1.8)=>D(d,null,s,w);
 function E(x,y,w,h,f,s,l=1.75,a=0){c.beginPath();c.ellipse(x,y,w,h,a,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}}
 function R(x,y,w,h,f,s,l=2){if(f){c.fillStyle=f;c.fillRect(x,y,w,h)}if(s){c.lineWidth=l;c.strokeStyle=s;c.strokeRect(x,y,w,h)}}
 function G(x,y,X,Y,...cs){let q=c.createLinearGradient(x,y,X,Y);cs.forEach((f,i)=>q.addColorStop(i/(cs.length-1),f));return q}

 const metal=()=>G(-16,-13,10,20,'#653628','#e2992c','#fff6a2','#df8a27','#ffed91');
 function glint(x,y,s){
  at(x,y,.22,s,s,()=>F('M0 17Q-1 1 -13 0Q-1 -1 0 -17Q1 -1 13 0Q1 1 0 17','#fffbe3'))
 }
 function eye(far){
  const x=far?94:14,y=far?-5:1, sc=far?.57:1;
  const openness=1-blink;
  at(x,y,far?.01:-.106,far?-sc:sc,1,()=>{
   // A distant, pin-dot pupil, a raised lid crease and a second arc above the eyebrow.
   F('M-44 -20Q-24 -43 2 -37Q28 -30 34 -11L27 14L-13 23L-34 15L-43 3Z','#a857462f');
   F('M-36 -15Q-20 -29 2 -20L20 -10L30 5L17 13L-17 18L-31 11Z','#f9caa9');
   L('M-43 -14L-47 -8L-46 1M-36 -24Q-20 -40 4 -32M22 -31L31 -25',shade,1.6);
   const atRest=smug?(far?.68:.45):pain?.67:shock?1.19:1;
   const ep=shock?'M-34 3Q-20 -32 9 -21Q25 -16 32 5Q6 26 -20 17Q-33 14 -34 3Z':'M-35 8Q-21 -20 -2 -17Q16 -16 32 5L28 11Q-7 18 -19 16Z';
   if(openness>.06)at(0,2,0,1,max(.025,openness*atRest),()=>{
    D(ep,G(-2,-18,0,14,'#957f92','#f6eddf','#fffbe2'),ink,2);
    clip(ep,()=>{
     let px=(far?-4:8)+(far?-1:1)*aim*7;
     E(px,(smug?-3:1),3.5,3.6,ink);E(px+.8,-.5,1.1,1,'#f5f6ff');
     F('M-34 -10Q7 -6 31 4L34 -19L-33 -29Z','#5f466b3c')
    });
    L(shock?'M-39 1L-33 2Q-14 -42 23 -15L34 3':'M-40 3L-35 7Q-22 -17 -7 -17Q11 -19 30 4',ink,2.4)
   });
   if(blink>.66)L('M-37 -3Q-24 12 11 5L31 6',ink,3.4);
   F('M-31 14L-14 23L10 23L-4 29L-22 25Z','#ca7862');
   L('M-26 18L-16 22L-4 22M-39 8L-44 4M-36 13L-42 12','#5f2c3e',1.5);
   at(0,-35-(smug?far?4:13:shock?16:0),pain?.18:smug?(far?-.03:.10):shock?-.27:0,1,1,()=>{
    D(pain?'M-45 -9Q-38 -22 -19 -18Q-5 -13 14 6Q23 14 33 12Q26 21 17 19L-14 -2Q-25 -14 -45 -9Z':smug?
    'M-46 -5Q-34 -19 -12 -7Q2 0 18 -4Q24 -4 31 -9Q28 4 15 5Q-3 7 -15 1Q-35 -8 -46 -5Z':
    'M-45 -4L-28 -5Q-15 -21 6 -9L23 1L32 -1Q30 5 21 7Q7 -1 -7 -1Q-27 13 -45 -4Z','#191523',ink,1.25);
    F('M-38 -21Q-30 -46 3 -30Q-23 -33 -38 -21Z','#79413f');
    L('M-35 -19Q-21 -35 -4 -32M-29 -19L-18 -26M-32 -22L-21 -28','#914f47',1.25)
   })
  })
 }
 function lips(){
  // Crooked lower lip and visible upper teeth are independent of the voiced mouth opening.
  const height=37*talk;
  at(51,86,pain?.16:smug?-.07:-.053,shock?.88:1,1,()=>{
   if(!shock&&!pain){
    F('M-61 -8Q-42 7 -15 -1L5 -4L26 -3L57 -10L44 17L19 25H-19L-43 13Z','#bc6e63');
    at(0,-4,0,1,.58+talk*1.36,()=>{
      const d='M-61 -8Q-6 8 54 -6L44 12Q28 30 -11 24Q-40 19 -61 -8Z';
      D(d,'#4d1c32',ink,2.2);clip(d,()=>{
       F('M-68 -14H58L46 1L18 7L-4 6L-7 4L-10 6L-47 4Z','#fffbe5');
       F('M-54 11Q7 20 47 9L36 29H-22Z',talk>.23?'#e58485':'#fff9e3');
       if(talk>.47)F('M-44 15Q5 26 45 15L27 38L-12 36Z','#fff5d6');
       if(talk<.28)F('M-48 4Q5 11 52 -1L48 3Q7 15 -42 8Z','#755460')
      })
    });
    L('M-60 -15L-63 -5L-50 9M54 -14L57 -5L51 3','#72303b',2.3)
   }else{
    at(0,0,0,1,.48+talk*.84,()=>{
     const d='M-51 -11Q-28 -22 32 -13L48 -7Q54 2 41 28L19 37Q2 29 -26 34Q-47 32 -51 -11Z';
     D(d,'#49162d',ink,3);clip(d,()=>{
      F('M-56 -17L48 -16L43 -2L18 -2L9 -5L1 -3L-36 -3Z','#fffce9');
      F('M-42 25Q-17 0 -11 10Q17 2 47 12L45 31L-23 39Z','#d66f70');
      F('M-40 23Q-27 19 3 26L42 18L39 31L-8 40L-40 31Z','#fff9df')
     })
    })
   }
   at(0,15+height*.51,0,1,1,()=>{
    F('M-42 -4Q-14 5 25 0Q12 13 -6 11L-31 8Z','#b9705b');
    L('M-23 6L7 5M26 3L36 -1','#ffe2af',2.4);
    F('M-23 13L2 11L18 14Q-5 17 -14 25Z','#3b2232')
   })
  })
 }
 function face(){
  const outline='M-78 -46L-83 -107Q-3 -133 86 -120L114 -55L110 -23L118 9L117 46L109 83L100 126L71 155L23 153L-43 117L-71 70L-84 32Z';
  D(outline,G(-87,5,103,45,'#cd8573','#f1ad86','#ffcc9f','#ffd9af'),ink,4.1);
  clip(outline,()=>{
   F('M-83 30Q-47 97 40 143L82 148L10 168L-67 125Z','#b5614640');
   L('M-34 45Q-12 57 -9 80M99 56L90 71','#a35349',1.9);
   F('M36 42L53 -6L67 21L81 42Z','#cb785965');
   eye(false);eye(true);
   F('M39 24Q55 13 71 15L91 29L105 31Q115 36 110 44Q107 52 79 58L56 58L28 47Z','#ffcb96');
   F('M36 35L61 30L78 26L95 33L107 33L96 39L71 50L39 44Z','#ffe6b5');
   F('M43 49L61 50L82 55L107 46L98 57L73 62L66 59L48 59L32 52Z','#d58a73');
   L('M74 10L77 23L89 31L103 31Q121 43 93 51L87 57M53 64L55 69L75 63M31 45Q26 53 38 57M56 57Q47 51 43 56M79 57L86 52',shade,2);
   L('M29 -66L39 -60Q47 -54 51 -65M31 -52L46 -45L48 -38M49 -35L58 -49L60 -60M42 -31L37 -38',shade,2.2);
   lips();
   if(pain||shock){
    D('M-36 -23Q-46 -2 -39 7Q-30 9 -31 -4Z','#ffefcbab','#743947',1.1);
    L('M-37 -10L-38 0','#fff6d4',2);
    if(pain)D('M14 20Q7 35 -12 53L-12 68Q-3 74 -5 59L17 36L28 18Z','#aceaff87','#fff4eb',.9)
   }
   L(outline,'#ffdfad',3.6)
  })
 }

 function hair(){
  const d='M-83 57Q-140 22 -198 -122Q-204 -139 -167 -160Q-42 -230 88 -208Q138 -200 175 -136Q163 -83 117 -39L104 -107Q68 -84 -12 -100L-55 -115L-41 -68L-59 -51L-53 5L-60 27Z';
  D(d,G(-65,-193,17,42,'#171025','#414675','#16172e','#2e2945','#0f0f1d'),ink,4.5);
  clip(d,()=>{
   F('M-204 -147Q-76 -190 42 -160Q123 -171 161 -144L118 -108Q98 -106 41 -125Q-40 -109 -104 -129L-62 -113L-127 -102L-189 -132Z','#797bb545');
   F('M-194 -128L-168 -105L-162 -111Q-147 -74 -48 -38L-56 25L-94 67Z','#0e112498');
   for(let j=0;j<6;j++){
    let x=-207+j*27;
    L('M'+x+' -176Q'+(x+14)+' -71 '+(x+99)+' -14','#121325',1.8);
    L('M'+(x+3)+' -173Q'+(x+19)+' -92 '+(x+55)+' -64','#8888c0a2',.78)
   }
   for(let j=0;j<5;j++)L('M'+(j*18+105)+' -159Q'+(105+j*14)+' -120 '+(105+j*5)+' -61','#171328',1.7);
   const cap='M-191 -154Q-59 -232 81 -215Q137 -195 154 -164Q40 -128 -51 -136Q-116 -133 -191 -154Z';
   D(cap,'#080d20',ink,3.7);
   clip(cap,()=>{
    for(let j=0;j<5;j++)for(let i=0;i<13;i++){
      let x=-183+i*31+j%2*14;
      let y=-216+17*j+x*.054;
      F('M'+x+' '+y+'l17 -4l8 8l-18 5Z',j===3?'#444567':'#282842')
    }
   });
   L('M-191 -133Q-123 -96 -61 -119M-24 -129Q64 -110 126 -144','#9392cc',2.1);
   L('M-174 -160Q-106 -205 32 -207M167 -143L143 -92','#87adf1',5);
   L('M-194 -128Q-191 -99 -142 -25','#f1daf6',3.6)
  });
  D('M-62 5Q-89 -20 -103 -8Q-117 14 -99 39L-78 60Q-63 73 -52 54L-55 23Z',G(-100,-5,-51,29,'#ffd6a3','#b96557','#f9b384'),ink,2.6);
  F('M-96 12Q-90 -11 -73 5L-66 20L-80 32L-72 45L-87 40L-89 22L-80 15Z','#743747');
  L('M-96 14Q-86 -3 -72 10L-69 17M-89 18L-84 16L-79 23L-86 29','#392033',1.8);
  at(-66,53,-.15+.1*wave,1,1,()=>{
    E(0,9,9.5,15,null,ink,8.5);E(0,9,9.5,15,null,metal(),5.6);E(-6,-2,3,4,'#fff8af');glint(-6,-2,.51)
  })
 }
 function flag(type){
  R(-50,-55,100,110,'#33376c',ink,3);
  if(type==='uk'){
   clip('M-49 -53H49V53H-49Z',()=>{
    L('M-53 -57L53 57M-53 57L53 -57','#fff9eb',19);L('M-53 -57L53 57M-53 57L53 -57','#da3151',7);
    L('M0 -59V59M-54 0H54','#fff9eb',29);L('M0 -59V59M-54 0H54','#d82b44',17);
    F('M-44 -55L49 35L46 54L-47 -12Z','#fff6da32')
   })
  }else if(type==='swiss'){
   R(-49,-54,98,108,'#d83150');L('M-34 0H34M0 -36V36','#fff7e6',24)
  }else{R(-49,-54,98,36,'#e34453');R(-49,-18,98,36,'#fff4ed');R(-49,18,98,36,'#4275c3')}
 }
 function suit(){
  const d='M-76 134L-175 169Q-214 181 -203 255L-181 328L-160 429L-206 507L-237 671Q-194 667 -119 642L-21 659L68 623L156 649L205 621L192 550L152 463L181 333L203 216Q195 183 107 163L55 144Z';
  D(d,G(-114,160,99,652,'#9ba0de','#e0e3ff','#a9abe3','#e8eaff','#7478bd'),ink,4.3);
  clip(d,()=>{
   F('M-206 223Q-162 316 -93 336L-120 294L-105 266L-128 187L-95 146L-208 181Z M-170 363L-118 387L-52 409L-100 419L-30 448L-140 421L-192 466Z M192 339L145 400L135 457L56 507L163 484L184 512L110 531L-98 595L66 580L119 609L161 637L204 584Z','#5751919e');
   F('M-118 163L-72 143L-12 151L-89 190L-69 208L-144 240Z M192 191L200 263L174 304L101 256L79 213Z M-179 483L-81 524L-53 502L-24 536L-191 518Z M-22 574L125 535L168 549L93 555Z',silk);
   L('M-183 357L-155 381L-135 375L-82 410M180 347Q136 411 154 467L98 481M172 510L33 551L78 555M-186 509L-69 533','#4a3d67',2.4);
   L('M31 180L55 317Q59 435 37 638','#635495',2.4);
   for(let y=366;y<=600;y+=77){E(49,y,6,6,'#faf3ff','#71648d',1.1);E(51,y,1,2,'#77629b')}
   at(flip?-92:112,349,flip?.095:-.105,.99,1,()=>flag('uk'));
   L('M75 430L121 456L141 432','#58548a',2.4)
  });
  D('M-78 76L-71 152L-103 172L25 254L93 182L57 151L55 103Z',G(-51,101,54,215,'#773850','#af5755','#f0a479'),ink,3.8);
  F('M-73 81L36 148L76 123L45 204L12 238L0 168Z','#461f34');L('M-61 124L-42 154L-7 206M50 166L30 202',shade,3);
  D('M-112 138L-78 111L-46 164L23 235L-64 203L-125 247Z',G(-126,191,-57,163,fold,shirt,silk),ink,3.1);
  D('M56 154L82 128L123 157L126 244L70 209L26 238Z',G(50,181,128,205,blue,shirt,silk),ink,3.1);
  at(-88,169,-.29,.32,.42,()=>flag(flip?'dutch':'swiss'));
  at(95,176,.19,.35,.39,()=>flag(flip?'swiss':'dutch'));
  D('M-63 203L26 231L70 209L72 222L47 259L11 253Z','#bbc941',ink,2.4);
  at(30,246,(opt.tie??0)+.041*wave,1,1,()=>{
    D('M-9 11C-25 86 9 115 -28 207L-46 283L-15 343L37 302Q42 209 17 105L12 15Z',G(-45,260,33,263,'#8b9c28',tie,'#f6fc87','#a9be3e'),ink,3.1);
    F('M0 29Q5 80 -4 115L-14 102L-13 57Z M-35 252L-24 312L-38 284Z','#7c9530');
    L('M6 57Q11 108 22 130M-27 249L-12 316','#ffffba',3.4);
    D('M-27 -6Q-4 -22 19 -14L25 6L6 29L-14 26Z',G(-33,-8,31,16,'#899c28','#f5ff8a',tie),ink,2.5)
  })
 }
 function watch(){
  const m=G(-50,0,51,0,'#874225','#e29731','#ffef77','#c28025','#65282d');
  R(-44,-13,88,29,m,ink,3);
  for(let x=-38;x<42;x+=8)R(x,-12,5,26,m,ink,1);
  L('M-43 -4H42M-43 4H42','#612c25',1.35);
  E(14,0,25,24,m,ink,3);E(14,0,18,18,'#fff49b','#ad6b21',1.8);
  L('M5 -7L15 1L23 -14','#703526',2.65);E(14,0,2.8,2.8,ink);glint(1,-17,.79)
 }
 function hand(style){
  const palm=G(5,-47,26,48,bone,skin,'#cd795e','#8e4851');
  if(style==='point'||style==='fist'){
   D('M-27 -27L19 -52L67 -47L87 -19L83 27L54 47L6 42L-26 33Z',palm,ink,3.7);
   for(let j=0;j<3;j++)at(55-j*5,24-j*17,.08,1,1,()=>{
     D('M-15 6L-11 -4L18 -12Q33 -15 28 2L8 13Z',palm,ink,2);
     L('M7 -8L9 -2L13 6M-3 -1L-1 3',shade,1.35)
   });
   if(style==='point'){
    D('M21 -38L46 -58L112 -62L179 -59Q195 -51 184 -41L117 -31L68 -19L43 -6Z',palm,ink,3);
    L('M73 -52L164 -54',bone,5);L('M103 -60L105 -50L108 -37M148 -55L147 -46M163 -52L179 -51','#874142',1.8)
   }
   D('M-1 -39L24 -48L48 -35L68 -11Q61 -1 48 -4L22 -20L6 -5',skin,ink,2.8);
   L('M21 -39L36 -31M47 -17L54 -13L59 -19',bone,3)
  }else{
   let take=style==='take';
   D('M-32 -31L28 -51L78 -30L73 29L21 48L-28 30Z',palm,ink,3);
   for(let j=3;j>=0;j--)at(54-j*2,-32+j*19,(take?-.1:-.24)+j*(take?.021:.145),1-.065*j,1,()=>{
    const end=take?'M-17 -12L37 -18L80 -37Q100 -44 88 -24L59 -3L22 10L-2 11':'M-20 -9L38 -13L89 -8Q102 -3 91 8L45 10L-8 12';
    D(end,G(4,-22,14,11,bone,skin,'#ce7a61'),ink,2.35);
    L(take?'M45 -18L50 -9M61 -24L68 -15M80 -29L85 -34':'M36 -9L36 0M68 -6L68 3M77 -5L90 -2',shade,1.8)
   });
   D('M-23 -27L13 -64L44 -76Q57 -70 47 -60L30 -47L26 -30L18 -22L5 -14',palm,ink,3);
   L('M4 -39L19 -54M-17 4L18 -6L32 4M-9 19L30 26',shade,2.3);
   L('M-15 -25L18 -61',bone,3)
  }
 }

 function arm(far){
   const s=far?[154,241]:[-159,238];
   const cfg={
    rest:[[-95,687,'fist',1.27],[248,673,'fist',1.21]],
    act:[[60,519,'take',-.15],[596,258,'point',-.05]],
    ask:[[142,410,'take',-.20],[488,334,'take',-.25]],
    guard:[[-286,406,'open',-.82],[526,198,'open',-.71]],
    beg:[[134,332,'open',-.31],[394,280,'take',-.44]],
    ache:[[-113,56,'open',-1.25],[138,36,'open',-1.73]],
    cup:[[-32,401,'fist',.1],[303,221,'fist',-.78]]
   };
   let [wx,wy,type,angle]=(cfg[pose]||cfg.rest)[far?1:0];
   const end=far?opt.wristFar:opt.wristNear;
   if(end){wx=end[0];wy=end[1]}else{wy+=wave*(pose==='act'?5:3)}
   type=(far?opt.handFar:opt.handNear)??type;
   angle=(far?opt.angleFar:opt.angleNear)??angle;
   const x=wx-s[0],y=wy-s[1],len=hypot(x,y),armL=max(235,len*.506);
   const bend=(far?opt.bendFar:opt.bendNear)??(far?(y>334?-1:1):(y<0?-1:1));
   const a=atan2(y,x)+bend*acos(min(1,len/(2*armL))),jx=s[0]+armL*cos(a),jy=s[1]+armL*sin(a);
   const b=atan2(wy-jy,wx-jx);

   function segment(x,y,ang,fn){at(x,y,ang-PI/2,1,armL/235,fn)}
   segment(s[0],s[1],a,()=>{
    D('M-45 57L-39 230Q-29 276 33 254L41 226L48 72Z',G(-45,3,51,4,shade,warm,skin,bone),ink,3.6);
    F('M-42 132L37 127L21 167L-11 163L-37 198Z','#71334299');
    const d='M-72 110Q-86 44 -60 -31Q-31 -95 39 -58Q70 -42 70 54L61 121Z';
    D(d,G(-61,-22,69,65,fold,'#eceaff',shirt,'#706ca9'),ink,3.7);
    F('M-66 75L-42 25L-14 61L18 12L-8 74L26 83L-42 93Z','#65659e');
    L('M-52 -27Q-35 -77 17 -61',silk,4);
    D('M-75 101Q-13 87 66 103L73 143Q-8 136 -71 148Z',G(-73,111,72,119,blue,shirt,silk,fold),ink,3);
    L('M-41 101L-44 139M-34 99L-36 142M19 103L16 137M58 112L57 135','#605885',1.7);
    if(far)F(d,'#27143838')
   });
   segment(jx,jy,b,()=>{
    D('M-28 -27Q-42 -18 -47 9L-45 94L-30 197L-34 240L34 240L33 205L54 71L40 -6Q24 -36 -28 -27Z',G(-45,4,42,5,shade,warm,skin,bone),ink,3.5);
    F('M-44 33L-33 46L-17 16L-19 95L-9 210L-27 205Z','#a65853');
    L('M7 -19L25 -4L25 14M33 58L18 163','#ffedba',3.5);
    L('M-12 2L5 17L23 21M-23 39L-15 75','#673040',1.8);
    if(far!==flip)at(0,191,.06,1,1,watch)
   });
   at(wx,wy,angle,1,1,()=>hand(type));
 }
 function kneel(){
   for(let k of [1,-1]){
    at(k*89,427,0,1,1,()=>{
      D('M-168 108L-269 67L-303 47L-323 66L-315 126L-293 158L-180 194Z',G(-288,44,-269,156,'#574b6e','#181022'),ink,5);
      D('M-75 -20Q-121 -4 -123 56L-245 54L-260 158L-201 185L9 206L112 189Q191 151 122 74L65 -23Z',G(-65,15,83,198,'#62495c','#3a2b3c','#201524'),ink,5);
      F('M-139 38L-89 102L98 102L8 134L50 148L-152 156L-79 133L-131 95Z','#241a2b');
      L('M-238 67L-217 130M-146 70L-106 129M31 25L112 108L116 131','#a68b7a',4)
    })
   }
 }
 function legs(){
  let spread=pose==='act'?51:pose==='guard'?86:0;
  for(let dir of [1,-1]){
   const sx=dir*85,kx=dir*(112+spread*.75)+(dir<0?-19:7),fx=dir*(134+spread);
   const d='M'+(sx-96)+' 556H'+(sx+89)+'L'+(kx+81)+' 879L'+(kx+68)+' 1021L'+(fx+69)+' 1351L'+(fx+85)+' 1422L'+(fx-68)+' 1441L'+(fx-86)+' 1344L'+(kx-72)+' 1070L'+(kx-79)+' 994Z';
   D(d,G(kx-92,880,kx+99,880,'#281a28','#655044','#342633','#171625'),ink,4.2);
   clip(d,()=>{
    at(kx,978,0,1,1,()=>{
     F('M-103 -332L-62 -102L-46 -14L13 -65L-32 28L-79 103L-12 416L-99 406Z','#17141f');
     F('M-67 23L47 -28L-23 24L-3 69L77 93L25 104L-7 122L-72 84Z','#221729');
     L('M-27 -183L-43 -24L41 -54M-38 35L14 45L53 28M26 68L58 114M-46 344L31 395L-10 391','#a08266',3)
    });L(d,'#8f7459',5)
   });
   at(fx,1418,dir<0?.03:0,1,1,()=>{
    D('M-69 -28Q2 -18 42 -36L75 1L134 18Q164 26 164 65L120 79L3 78L-29 69L-34 79L-83 79Z',G(-31,8,91,62,'#1b142b','#514270','#333565','#191831'),ink,4.4);
    L('M-73 54L4 61L109 63L157 55','#8a84a6',5);L('M44 -9L84 25L145 38M70 39L124 44','#9d9ac9',3.6)
   })
  }
 }
 c.save();try{
  c.lineJoin='round';c.lineCap='round';
  if(!opt.bust){
   c.translate(0,dwarf?(opt.kneel?-635:-882):-1499);
   if(dwarf&&opt.kneel)kneel();else if(dwarf)at(0,428,0,.82,454/(1499-632),()=>{c.translate(0,-632);legs()});else legs()
  }
  at(0,dwarf?410:580,opt.lean??0,dwarf?.83:1,dwarf?.71:1,()=>{
   c.translate(0,dwarf?-577.46:-580);
   arm(true);suit();
   if(pose!=='ache')arm(false);
   at(-10,dwarf?146.59:107,(opt.tilt??0),dwarf?1.18:1,dwarf?1.37:1,()=>{
    c.translate(10,-107);face();hair()
   });
   if(pose==='ache')arm(false)
  });
 }finally{c.restore()}
};
})();
