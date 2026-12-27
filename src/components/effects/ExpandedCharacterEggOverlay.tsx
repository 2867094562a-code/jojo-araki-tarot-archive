import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './ExpandedCharacterEggOverlay.css';
import { Pause, Play, RotateCcw, X } from 'lucide-react';
import type { EasterEggType } from '../../data/characters';
import { jojoSound } from '../../utils/jojoSoundEngine';
import { CasterTag } from '../morioh/CasterTag';

interface ExpandedCharacterEggOverlayProps {
  activeEgg: EasterEggType | null;
  onPlayVoice: (src?: string) => void;
  onClose: () => void;
}

const SPEEDWAGON_LINES = [
  '他是个真正的绅士！竟然毫无畏惧地迎击吸血鬼！',
  '那招波纹的威力简直超乎想象——快看乔纳森的拳头！',
  '史比特瓦根在此郑重解说：这股黄金精神绝对不会熄灭！',
  '不愧是乔斯达家的血脉！SPW 财团将永远为你提供一切支援！',
  '我的胸膛滚烫滚烫的，快把齐贝林先生冻僵的手臂暖回来！',
  '史比特瓦根就此潇洒离场！（スピードワゴンはクールに去るぜ！）',
  '那个眼神绝对不会骗人——乔纳森·乔斯达拥有比钻石更纯洁的灵魂！',
  '竟然连冰霜都被炽热波纹彻底蒸发了？！这简直是奇迹啊！！',
];

const RECEIPT_LINES = [
  '收件人　你　　　　　卡拉奇分店',
  '向乔瑟夫植入「恋人」　　　　　× 1',
  '逼承太郎当人肉踏板　　　　　× 1',
  '偷走首饰，再把罪名推给承太郎 × 1',
  '─────────────────────',
  '应付　白金之星 · 三页半欧拉',
  '签发人　空条承太郎',
  '「收好你的收据。不用找零了！」',
];

const THOTH_PAGES = [
  {
    page: 'PAGE 1 / 3 · 绝对预言',
    title: '你手里的橘子在笑？',
    caption: '「你刚把它递给戴帽子的男人，书里就画出了爆炸。可车上那顶帽子底下，真是承太郎吗？」',
    stamp: '100% 必中！',
    accent: '#FF8A1F',
  },
  {
    page: 'PAGE 2 / 3 · 绝对预言',
    title: '你看表了？正午开枪！',
    caption: '「把枪口伸进水管，等你手表走到十二点整就扣扳机。可你的表，快了几分钟……」',
    stamp: '绝无差错！',
    accent: '#E11D48',
  },
  {
    page: 'PAGE 3 / 3 · 绝对预言',
    title: '翻到最后，炸的是谁？',
    caption: '「你再看一眼那张脸。戴帽子的男人正变回欧因哥！托托神画对了，你却猜错了！」',
    stamp: '托托神 100%',
    accent: '#7C3AED',
  },
];

const ATUM_QUESTIONS = [
  { q: '你要用右直拳揍我吗？', answer: 'NO' as const, sub: '你的灵魂摇了摇头。不是右拳。' },
  { q: '刚才那局，你出千了？', answer: 'NO' as const, sub: '读到了……你根本没出千！' },
  { q: '难道你要左右开弓？', answer: 'YES' as const, sub: '你还没开口，灵魂就抢着说了「是」！' },
];

interface EffectLabel {
  name: string;
  title: string;
  action: string;
  ink: string;
}

const labels: Partial<Record<EasterEggType, EffectLabel>> = {
  vanilla_void: { name: '亚空瘴气', title: '你的视野在消失！', action: '拖动黑洞，点按吸进碎片', ink: '#ddbbff' },
  mariah_magnet: { name: '巴斯提女神', title: '你成了磁铁！', action: '拖动磁极，点按释放电弧', ink: '#59efff' },
  dio_freeze: { name: '气化冷冻法', title: 'WRYYYYYY!!', action: '点按或拖动，在画面上凝结冰晶', ink: '#99efff' },
  wamuu_sandstorm: { name: '风之流法', title: '神砂岚卷向你！', action: '拖动双旋风，点按聚拢风眼', ink: '#88f3ff' },
  kars_ultimate: { name: '究极生物', title: '辉彩滑刀！', action: '拖动红石，点按挥出光刃', ink: '#fff495' },
  jgeil_mirror: { name: '倒吊男', title: '它在你的倒影里！', action: '拖动硬币，改变光线落点', ink: '#ffdc60' },
  esidisi_flame: { name: '怪焰王流法', title: '怪焰王大车轮！！', action: '拖动沸血，等他哭完再看', ink: '#ff907e' },
  stroheim_uv: { name: '紫外线照射装置', title: '你被紫外线锁定了！', action: '拖动瞄准镜，点按锁定照射', ink: '#9bdfff' },
  hol_horse_bullet: { name: '皇帝', title: '子弹追上你了！', action: '移动引导子弹，点按再开一枪', ink: '#ffce5b' },
  ndoul_geb: { name: '盖布神', title: '听见你的脚步了！', action: '点按出声，把水刃引开', ink: '#5bdeff' },
  pet_shop_icicles: { name: '荷鲁斯神', title: '冰锥迎面袭来！', action: '点按击碎，滑动扫开冰雨', ink: '#a5efff' },
  enyaba_fog: { name: '正义', title: '雾在牵你的手！', action: '滑动驱散雾气，引开骷髅', ink: '#76f7be' },
};

// The camera plane is 800 units on the short side. Timelines are evaluated
// from the current gesture so that input restarts the attack without new RAFs.
const attacks: Partial<Record<EasterEggType, [string, string, string]>> = {
  wamuu_sandstorm: ['#97ffef', '#007580', 'ゴオッ'],
  kars_ultimate: ['#ffe97b', '#702292', 'シュッ'],
  esidisi_flame: ['#ffbe56', '#a82738', 'ボウッ'],
  stroheim_uv: ['#9bf9ff', '#42248c', 'ビーム'],
  vanilla_void: ['#c382ff', '#5c196f', 'ガオン'],
  mariah_magnet: ['#7ff9ff', '#126781', 'ビリッ'],
  jgeil_mirror: ['#ffd572', '#5c416b', 'キラッ'],
  hol_horse_bullet: ['#ffce5b', '#98442e', 'ズキュン'],
  ndoul_geb: ['#5ce8ff', '#0c5774', 'ザバッ'],
  pet_shop_icicles: ['#9ef8ff', '#154aa3', 'バキッ'],
  enyaba_fog: ['#80ffbf', '#15443d', 'ゴゴゴ'],
  alessi_sethan: ['#fff87a', '#6327a8', 'ニヤリ'],
  darby_chips: ['#ffdc6a', '#047156', 'グッド'],
  darby_younger_yesno: ['#72ffd0', '#0c5068', 'ピッ'],
  steely_receipt: ['#ffbb5e', '#922644', 'オラッ'],
  boingo_thoth: ['#ffd559', '#853a76', 'ドンッ'],
};

type Mark = {x:number; y:number; born:number};
const tau = Math.PI * 2;
const unit = (u:number) => Math.min(1, Math.max(0,u));
const ease = (u:number) => 1 - (1-unit(u)) ** 3;
const {sin,cos} = Math;

function audienceStage(c: CanvasRenderingContext2D, egg:EasterEggType, reduced:boolean) {
  const [accent] = attacks[egg]!;
  const ink = '#160a27', white = '#fffdf1';
  const paths = new Map<string,Path2D>();
  type Pigment = string | CanvasGradient;
  function gradient(x:number,y:number,...colors:string[]) {
    const g = c.createLinearGradient(-x,-y,x,y);
    colors.forEach((color,i) => g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function edge(color:Pigment,width:number,p?:Path2D) {
    c.lineWidth=width; c.strokeStyle=color;
    if (p) c.stroke(p); else c.stroke();
  }
  function path(d:string,fill?:Pigment,stroke?:Pigment,width=3) {
    let p=paths.get(d);
    if (!p) { p=new Path2D(d); paths.set(d,p); }
    if (fill) { c.fillStyle=fill; c.fill(p); }
    if (stroke) edge(stroke,width,p);
  }
  function oval(x:number,y:number,rx:number,ry:number,fill?:Pigment,stroke?:Pigment,width=3) {
    c.beginPath(); c.ellipse(x,y,rx,ry,0,0,tau);
    if (fill) { c.fillStyle=fill; c.fill(); }
    if (stroke) edge(stroke,width);
  }
  function place(x:number,y:number,size=1,angle=0) {
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(size,size);
  }
  function halo(x:number,y:number,r:number,color:string) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(1,color.slice(0,7)+'00');
    c.fillStyle=g; c.fillRect(x-r,y-r,r*2,r*2);
  }
  function sparkle(x:number,y:number,r:number,angle=0) {
    place(x,y,r/52,angle);
    path('M-4 -5L0 -62L5 -5L42 0L4 4L0 62L-4 4L-42 0Z',white);
    c.restore();
  }
  // A permanent contact point on the lens; zooming shards and rays are transient.
  function strike(x:number,y:number,time:number,r=1,hole=false) {
    if(time<0 || time>1.7) return;
    const a=unit(1-time/.46);
    place(x,y,r*(.45+.55*ease(time*13)),x*3);
    c.globalAlpha*=unit((1.7-time)*1.5);
    c.beginPath();
    for(let i=0;i<12;i++) {
      c.rotate(2.4);
      const reach=76+32*cos(i*7+x);
      c.moveTo(0,0); c.lineTo(23,5); c.lineTo(37,-1);
      c.lineTo(reach,6); c.lineTo(reach*1.68,-5);
      if(i%3) { c.moveTo(37,-1); c.lineTo(47,-13); c.lineTo(58,-15); }
      else { c.moveTo(23,5); c.lineTo(38,21); c.lineTo(45,42); }
    }
    edge('#251334aa',3); edge('#e5fcff',1.4);
    if(hole) {
      path('M-24 -14L-12 -34L-5 -25L12 -28L28 -11L23 9L35 18L11 22L0 28L-17 19L-30 20Z', '#8dc4df',white,2);
      oval(0,0,20,20,ink,'#49394b',4);
    }
    if(a>0) {
      c.globalAlpha*=a;
      halo(0,0,155*a,accent+'bb');
      oval(0,0,160-121*a,160-121*a,undefined,white,3*a);
      for(let i=0;i<14;i++) {
        place((1-a)*235,0,.4+sin(i*8)**2);
        path('M-20 0L8 -9L35 8Z',i%2?accent:white,ink,1.3);
        c.restore(); c.rotate(2.4);
      }
      sparkle(0,0,175*a);
    }
    c.restore();
  }

  function abyss(x:number,y:number,t:number,u:number) {
    const birth=.09+.91*ease(t*1.8);
    const rush=unit((u-.15)*2.5);
    const r=(185+8*sin(4*t)+57*sin(rush*Math.PI))*birth;
    place(x,y,r/180,-.24);
    halo(0,0,437,'#e40d9f');
    for(let layer=0;layer<2;layer++) {
      if(layer) {
        oval(0,0,187,187,'#381052','#ff97fa',6);
        oval(0,0,179,179,'#05010f',white,4);
      }
      c.save();
      if(layer) { c.beginPath(); c.rect(-480,0,960,265); c.clip(); }
      c.scale(1,.31); c.rotate(t*2);
      for(let i=0;i<21;i++) {
        c.rotate(2.4); c.beginPath(); c.arc(0,0,182+i*10,0,1+i%4);
        edge(['#e38aff','#fff0f5','#ac49ff','#ef1387','#ffcbf6'][i%5],4+8*cos(i)**2);
      }
      c.restore();
    }
    for(let i=0;i<53;i++) {
      const z=1-(t*(.32+i%5*.037)+i*.618)%1;
      const a=i*2.4+t*.88+4*(1-z)**3;
      const dist=183+z*690;
      place(cos(a)*dist,sin(a)*dist,z*(.62+i%6*.12),a+t*2);
      if(i%4===0) {
        path('M-26 -33L33 -14L7 32L-24 23Z','#fbdfff',ink,3);
        path('M-19 -25L24 -12L15 3L-19 -3Z','#a43690');
        path('M-16 5L7 11M-16 14L4 19',undefined,ink,3);
      } else path('M0 0L-12 34L8 16Z',i%2?white:accent);
      c.restore();
    }
    for(let i=0;i<10;i++) {
      const a=t*.67+i*2.4;
      sparkle(183*cos(a),183*sin(a),10+i*2+10*sin(t*4+i),a);
    }
    c.restore();
  }

  function magnet(x:number,y:number,t:number,u:number) {
    const hit=unit((u-.24)*2.6);
    place(x,y,.17+.83*ease(t*2)+.22*sin(Math.PI*hit),-.12+.04*sin(5*t));
    halo(0,0,375,'#36f0ff');
    for(let i=0;i<4;i++) {
      const r=130+(1-(t*.72+i*.25)%1)*360;
      oval(0,0,r,r,undefined,'#83fffd9e',3);
    }
    for(let i=0;i<7;i++) {
      c.save(); c.rotate(i*tau/7+t*.42);
      c.beginPath(); c.moveTo(64,0);
      for(let j=0;j<8;j++) c.lineTo(112+j*42,32*sin(j*17+i*56+t*16));
      edge(i%2?'#ff2585':'#4087fd',11); edge(white,3);
      c.restore();
    }
    const steel=gradient(45,78,'#a1bcdf',white,'#80c9ee','#494878','#d2faff');
    // Bastet's outlet is fixed to this side of the glass.
    path('M-89 -123L82 -123L99 -103V123L-71 132L-90 118Z','#3e4671',ink,6);
    path('M-89 -123H82V113L-89 118Z',steel,ink,5);
    for(const dy of [-52,45]) {
      place(-3,dy);
      path('M-54 -36Q0 -47 54 -36L63 -20V20L54 36Q0 47 -54 36L-63 21V-20Z','#f2fff7',ink,4);
      path('M-29 -15H-17V17H-29ZM17 -15H29V17H17Z',ink);
      path('M-26 -13V9M20 -13V9',undefined,'#5e6297',2);
      c.restore();
    }
    for(const dy of [0,105,-107]) {
      oval(-3,dy,6,6,'#565778',ink,2); c.fillStyle=white; c.fillRect(-7,dy,8,2);
    }
    for(let i=0;i<11;i++) {
      const z=(u*.66+i*.618)%1;
      const r=644-493*ease(z), angle=t*.4+i*tau/11;
      place(cos(angle)*r,sin(angle)*r,.36+1.4*z*z,angle+z*5);
      c.globalAlpha*=unit((1-z)*6);
      if(i%3===0) {
        path('M-62 -29Q-29 -32 -24 -10L38 -11Q72 -33 77 0Q69 34 38 11L-24 9Q-42 39 -74 19L-46 6L-49 -10L-76 -17Z',steel,ink,4);
        oval(57,0,9,9,ink,white,2);
        path('M-26 -4L30 -4',undefined,white,4);
      } else if(i%3===1) {
        path('M-35 -4L-14 -29H19L35 -4V12L16 33H-15L-35 12Z','#555584',ink,4);
        path('M-35 -4L-14 -29H19L35 -4L17 21H-16Z',steel,ink,3);
        oval(0,-4,15,14,ink,white,2);
      } else {
        path('M-68 0L-24 -10L28 -8V-21H46V21H28V8L-24 10Z',steel,ink,4);
        path('M-25 8L-15 -9M-11 8L-1 -9M4 8L14 -9M19 8L27 -8',undefined,'#524f7c',3);
      }
      c.restore();
    }
    c.restore();
    strike(x+66,y+96,u-.53,.82);
  }

  function mirror(x:number,y:number,w:number,h:number,t:number,u:number) {
    const route=[[.19*w,.32*h],[.79*w,.71*h],[.81*w,.29*h],[.2*w,.69*h],[x,y]];
    const phase=unit(u/.82)*4;
    for(const [i,[px,py]] of route.entries()) {
      if(i===4) break;
      place(px,py,.28+.72*ease(t*3-i*.15),.25*sin(t+i*12));
      const crystal=gradient(20,76,'#c4f6ff','#7269ce','#b6f4ff','#3b4776');
      path('M-84 -37L41 -88L91 -14L46 66L-68 90Z',crystal,ink,8);
      path('M-84 -37L41 -88L91 -14L46 66L-68 90Z',undefined,white,3);
      path('M-64 74L-70 16L11 -72L31 -78ZM-41 78L73 -25L81 -14L-30 75Z','#ffffff88');
      path('M-64 -2Q-11 -45 64 -24L38 2Q-13 53 -64 -2Z','#ffed90',ink,5);
      oval(0,-5,20,22,'#be3449',ink,3); oval(0,-4,6,20,ink);
      oval(-7,-14,6,6,white);
      path('M-66 -7L-33 -30L29 -41M-46 23L-32 36L14 25',undefined,ink,4);
      c.restore();
    }
    c.beginPath(); c.moveTo(...route[0] as [number,number]);
    let px=route[0][0],py=route[0][1];
    for(let i=1;i<=4;i++) {
      const a=unit(phase-i+1);
      px+=(route[i][0]-px)*a; py+=(route[i][1]-py)*a;
      c.lineTo(px,py);
    }
    c.save(); c.globalAlpha*=unit((1.84-u)*2);
    edge('#ffae3e52',28); edge('#ffa729',9); edge('#fffde3',4);
    c.restore();
    const zoom=unit((u-.72)*3.3);
    place(x,y,.58+.84*ease(zoom),-.32);
    c.scale(.34+.66*Math.abs(cos(4*t)*(1-zoom)+zoom),1);
    oval(0,7,79,79,'#a65218',ink,7);
    oval(0,0,79,79,gradient(26,75,'#ffe668','#d98017',white,'#ffa829','#b85a16'),ink,5);
    oval(0,0,66,66,undefined,'#fff4a2',5);
    path('M-15 -12L4 -31H18V40H-3V-5L-15 6Z','#d67c22',white,3);
    for(let i=0;i<36;i++) {c.rotate(tau/36);c.fillStyle='#9f551c';c.fillRect(71,-1,5,3);}
    c.restore();
    halo(px,py,95,'#fff9a6'); sparkle(px,py,66,t);
    strike(x,y,u-.88,1.7);
  }

  // Once the bullet strikes, the hole stays in the glass as the pointer moves.
  let contact: {x:number;y:number;shot:number} | undefined;
  function emperor(x:number,y:number,w:number,h:number,t:number,u:number,shot:number) {
    if (u>=.81) {
      if (!contact || contact.shot!==shot) contact={x:x/w,y:y/h,shot};
      x=contact.x*w;
      y=contact.y*h;
    }
    const launchX=(x>w/2?.08:.92)*w;
    const a=unit(u/.83);
    const bend=(v:number)=>({
      x: launchX+(x-launchX)*v+sin(tau*v)*(x>w/2?1:-1)*w*.24,
      y: .83*h+(y-.83*h)*v-sin(v*Math.PI)*h*.4
    });
    const now=bend(a);
    if(a<1) {
      place(x,y,1.3-a*.5,t*1.6);
      oval(0,0,50,50,undefined,'#ff416e',4);
      oval(0,0,37,37,undefined,white,1.5);
      for(let i=0;i<4;i++) { c.rotate(tau/4); c.fillStyle=white;c.fillRect(30,-3,37,6); }
      c.restore();
    }
    if(u<1.19) {
      c.save(); c.globalAlpha*=unit((1.19-u)*3);
      c.beginPath();
      for(let i=0;i<=48;i++) {
        const p=bend(a*i/48);
        c.lineTo(p.x,p.y);
      }
      edge('#83e4ff77',21); edge('#ff8e26',10); edge('#ffffc9',4);
      c.restore();
    }
    if(a<1) {
      const prev=bend(a-.02);
      place(now.x,now.y,.2+a**3*1.86,Math.atan2(now.y-prev.y,now.x-prev.x));
      halo(0,0,165,'#ffb224');
      const copper=gradient(0,53,'#fa6e27','#ffd24a',white,'#fe9937','#963544','#ffcf65');
      path('M-114 -49H0Q73 -40 73 0Q73 40 0 49H-114Z',copper,ink,5);
      path('M-98 -47Q-136 0 -98 47M-85 -47Q-121 0 -85 47',undefined,ink,5);
      oval(15,0,50*a+7,50,copper,ink,4);
      oval(15,0,40*a,41,undefined,'#ffea7b',3);
      sparkle(36,-23,32);
      c.restore();
    }
    strike(x,y,u-.81,1.95,true);
    if(u>.84) {
      place(x,y,1,-.13);
      for(let i=0;i<8;i++) {
        c.rotate(2.4);
        const r=230*ease((u-.84)*3)+i*17;
        c.save(); c.globalAlpha*=unit(1.62-u);
        c.translate(r,0); path('M-44 0L15 -9L5 0L53 5L5 9Z','#ffe350',ink,2); c.restore();
      }
      c.restore();
    }
  }

  function water(x:number,y:number,w:number,h:number,t:number,u:number) {
    const wave=unit((u-.12)*1.65);
    const up=ease(wave), hit=unit((u-.64)*3.4);
    const sx=w*.51, sy=h*.88;
    for(let i=0;i<4;i++) {
      const r=58+((i*.25+t*.76)%1)*442;
      oval(sx,sy,r,r*.14,undefined,'#96faffab',4);
    }
    const ax=sx+(x-sx)*up, ay=sy+(y-sy)*up;
    const deep=gradient(0,h*.55,'#e8fcff','#19e2ff','#0971d0','#a2fcff');
    c.beginPath(); c.moveTo(sx-135,h+80); c.bezierCurveTo(sx+24,sy-210,ax-245,ay+131,ax-96,ay);
    c.lineTo(ax+95,ay); c.bezierCurveTo(ax+102,ay+221,sx+235,sy-190,sx+90,h+80);
    c.fillStyle=deep; c.fill(); edge('#1b2868',6); edge('#a9feff',3);
    place(ax,ay,.18+.82*up+.2*sin(hit*Math.PI),-.31+.04*sin(4*t));
    const aqua=gradient(45,108,'#fffdf9','#78faff','#1fa1dc','#284eb7');
    path('M-98 174Q-112 66 -157 12Q-216 -30 -206 -90Q-160 -31 -109 -30L-125 -184Q-93 -163 -69 -75Q-76 -189 -45 -241L-11 -82Q3 -223 50 -258L38 -83Q70 -178 141 -196L94 -46Q147 -125 203 -116Q132 -33 131 21Q123 86 55 160L-16 221Z',aqua,'#072668',7);
    path('M-110 36L-156 10L-96 87L-57 171L-73 55L-75 -33L-118 -142L-94 -14ZM-49 -209L-37 -13L-18 38L-13 -50ZM45 -204L5 -63L-7 25L24 -31ZM162 -97L85 -8L51 89L86 65Z','#c4feff');
    path('M-58 58L9 -4L59 4L121 -89L68 24L7 42L-12 143Z','#2144a288');
    path('M-97 68Q-102 164 -23 248M48 89Q12 147 9 228M-139 7L-187 -51M66 -42L120 -173',undefined,white,6);
    c.restore();
    for(let i=0;i<29;i++) {
      const z=(t*.85+i*.618)%1, a=i*2.4, r=126+z*348;
      place(ax+r*cos(a),ay+sin(a)*r+z*z*180,.12+z*.86,a+Math.PI/2);
      path('M0 -32Q32 26 0 26Q-32 23 0 -32Z','#46d9fa',white,2); oval(-6,6,4,8,white);
      c.restore();
    }
    if(u>.57 && u<1.66) {
      place(x,y,1,-.43); c.globalAlpha*=unit((1.66-u)*2);
      for(let i=0;i<3;i++) {
        c.translate(56,16); c.beginPath();
        c.moveTo(-17,420); c.quadraticCurveTo(-57,0,75,420-880*ease(hit));
        c.quadraticCurveTo(-25,0,-17,420); c.fillStyle=white; c.fill(); edge('#85eaff',3);
      }
      c.restore();
    }
  }

  function ice(w:number,h:number,t:number,age:number,marks:Mark[],scale:number) {
    for(let i=0;i<16;i++) {
      const p=(t*.64+i*.618)%1, z=p**2.7;
      const a=i*2.4+Math.PI;
      const x=w*(.5+.44*cos(a)*z), y=h*(.24+(.33+.39*sin(a))*z);
      if(marks.some(m=>age-m.born<.34 && Math.hypot(x-m.x/scale,y-m.y/scale)<145)) continue;
      place(x,y,.07+z*1.72,-.46*cos(a)-.37);
      c.globalAlpha*=unit((1-p)*10);
      path('M-75 -144L0 -194L72 -120L46 13L0 115L-55 32Z','#66dfff','#1e2168',5);
      path('M-75 -144L-14 -93L0 115L-53 31Z','#3583ef');
      path('M-14 -93L72 -120L0 115Z','#aff7ff');
      path('M-75 -144L0 -194L72 -120L-14 -93Z','#ecffff');
      path('M-75 -144L-14 -93L72 -120M-14 -93L0 115M-41 -126L-20 24',undefined,white,4);
      path('M16 47L57 -113L45 -103Z','#1983e5');
      sparkle(-18,-97,45);
      c.restore();
    }
    const u=t%2.23;
    const impactX=w*.51, impactY=h*.66;
    if (u<.74) {
      const v=unit(u/.74)**2;
      place(impactX,h*.05+v*h*.5,.19+1.82*v,-.26);
      path('M-90 -142L-37 -198L64 -181L105 -77L0 101Z','#1987df',ink,6);
      path('M-90 -142L14 -101L105 -77L0 101Z','#95fbff',white,4);
      path('M0 101L14 -101L-37 -198L66 -176L105 -77Z','#e7ffff');
      path('M0 101L72 -118L105 -77Z','#4964c9');
      sparkle(16,-107,78); c.restore();
    }
    strike(impactX,impactY,u-.74,1.87);
    for(const m of marks) {
      const dt=age-m.born;
      if(dt<.55) { c.save(); c.globalAlpha*=unit((.55-dt)*4); strike(m.x/scale,m.y/scale,dt,1.1); c.restore(); }
    }
  }

  function justice(x:number,y:number,t:number,u:number,w:number,h:number) {
    for(let i=0;i<7;i++) {
      const px=((i*.382+t*.056)%1)*w;
      const py=h*((i%2?.78:.25)+.18*sin(t*1.2+i));
      halo(px,py,354,i%2?'#14ad806e':'#9867ff6e');
      const end=i*w/6;
      c.beginPath(); c.moveTo(x,y);
      c.bezierCurveTo(px,py,end+77*sin(i+t),h*.78,end,h);
      edge('#95ffdd54',16); edge('#aeffdf',2);
    }
    place(x,y+36+14*sin(t*2),(.28+.94*ease(t*1.42))*(1+.21*sin(unit((u-.4)*2.5)*Math.PI)),sin(t)*.09);
    halo(0,0,302,'#58ffb3');
    const bone=gradient(105,154,'#fff9c5','#c1ffe8','#74b5ad','#494579');
    path('M-113 -14Q-170 -149 0 -153Q170 -149 113 -14L137 29L111 56L83 62L67 123Q0 161 -67 123L-83 62L-111 56L-137 29Z',bone,ink,8);
    path('M-81 54L-47 67L0 55L50 67L82 54L59 104Q0 124 -60 104Z',ink);
    for(const side of [-1,1]) {
      c.save(); c.scale(side,1);
      path('M11 -17Q45 -38 96 -53Q123 29 39 24Q18 26 11 -17ZM7 11L23 48L3 39Z',ink);
      path('M20 -40L90 -64L45 -43ZM68 33L112 12L97 41L70 49Z','#4f5886');
      oval(53,-7,9,13,'#46ffab'); sparkle(53,-7,25);
      path('M89 32L117 23L84 46M72 -82L48 -73L51 -64L26 -58',undefined,ink,3);
      c.restore();
    }
    for(let i=-3;i<=3;i++) {
      place(i*18,77-Math.abs(i)*2,1,-i*.1);
      path('M-9 -9H9V5Q8 19 -9 12Z',bone,ink,2); c.restore();
    }
    path('M-110 -79L-140 -203L-60 -129L0 -236L60 -129L140 -203L110 -79Q0 -106 -110 -79Z',gradient(150,0,'#b05a27','#ffe278','#fffad5','#e88e28','#fff49c'),ink,8);
    path('M0 -195L29 -144L0 -107L-29 -144Z','#b12377',ink,4);
    path('M0 -195L0 -143L-29 -144Z','#ffb5ef');
    path('M-108 -90Q0 -121 108 -90',undefined,ink,5); sparkle(-3,-162,29);
    c.restore();
  }

  function shadow(x:number,w:number,h:number,t:number,u:number,small:boolean) {
    const progress=small ? ease(u*1.4) : 1-ease(u*1.6);
    const horizon=h*(.72-.33*progress);
    c.beginPath();
    for(let i=-7;i<=7;i++) { c.moveTo(w*.5,horizon); c.lineTo(w*.5+w*i*.2,h); }
    for(let i=1;i<=8;i++) {
      const yy=horizon+(h-horizon)*(i/8)**2;
      c.moveTo(0,yy); c.lineTo(w,yy);
    }
    edge('#c696ff73',3);
    for(let i=0;i<30;i++) {
      c.fillStyle=i%5===0?'#fff687':'#e6bef3';
      c.fillRect(0,h*(.06+i*.03),i%5===0?65:36,4);
    }
    const top=h*(.17+.54*(1-progress)) + 10*sin(3*t);
    c.beginPath(); c.moveTo(w*.04,h);
    c.quadraticCurveTo(x+6,h*.4+top,x-173,top);
    c.lineTo(x-97,top+44); c.lineTo(x+25,top-65); c.lineTo(x+61,top+35); c.lineTo(x+176,top-3);
    c.quadraticCurveTo(x+47,h*.4+top,w*.96,h);
    c.fillStyle='#110920'; c.fill(); edge('#d097ff',6);
    place(x,top+121+5*sin(t*4),.92+.23*progress);
    path('M-113 -43L-25 0Q-106 33 -113 -43ZM113 -43L25 0Q106 33 113 -43ZM-99 28Q0 66 99 28Q-14 137 -99 28Z','#fff658');
    oval(-55,-7,9,11,ink); oval(55,-7,9,11,ink);
    c.restore();
    for(const side of [-1,1]) {
      place(w*.5+side*w*(.34-.035*progress),h*.96,1.75-progress,side*.25); c.scale(side,1);
      path('M-70 130L-66 0L-155 -90Q-163 -125 -136 -115L-71 -75L-94 -201Q-92 -226 -66 -212L-24 -108L-32 -249Q-15 -270 0 -249L18 -106L43 -227Q73 -241 73 -207L60 -88L101 -167Q133 -180 130 -143L100 -11L46 49L53 127Z',gradient(-118,116,'#feeacf','#ed9278','#af5172'),ink,7);
      path('M-71 -75L-42 -29L-49 11M-31 -58L17 -38L62 -65M-37 23L21 4M-72 -153L-53 -161M-23 -187L-1 -190M49 -141L70 -140',undefined,'#70344f',4); c.restore();
    }
  }

  // Two helical winds seen down their axes. A tap brings both eyes together.
  function sandstorm(x:number,y:number,t:number,u:number) {
    const hit=sin(unit((u-.28)*1.55)*Math.PI);
    const size=.19+.81*ease(t*1.7);
    for(const side of [-1,1]) {
      place(x+side*(184-136*hit),y+side*(48+18*sin(t*3)),size,-.21);
      c.scale(side,1);
      const light=side<0 ? '#ccffff':'#ffef94', mid=side<0?'#3fe3ed':'#efa92e';
      halo(0,0,305,mid+'b0');
      // Receding funnel behind the sharply lit leading edges.
      for(let i=0;i<16;i++) {
        const r=186-i*10;
        oval(-i*4,-i*2,r,r*.78,i%2?'#07153040':'#0b274b55',mid+'aa',2);
      }
      for(let i=0;i<11;i++) {
        const depth=(i/11+t*.68)%1;
        place(-52+depth*66,0,.21+1.12*depth+hit*.5,i*2.4+4.7*t);
        c.globalAlpha*=unit((1-depth)*6);
        path('M-189 84Q-267 -38 -124 -159Q8 -258 158 -100Q27 -192 -104 -100Q-202 -22 -189 84Z',mid,ink,4);
        path('M-200 27Q-182 -205 84 -153Q-46 -176 -124 -101Q-170 -67 -200 27Z',light);
        path('M-213 82Q-276 -99 -89 -186M-184 71Q-139 -99 16 -102',undefined,white,3);
        c.restore();
      }
      for(let i=0;i<18;i++) {
        const z=(i*.618+t*.94)%1;
        const a=i*2.4+t*2;
        const r=80+360*z*z;
        place(r*cos(a),r*sin(a),.13+z*z*1.54,a+t*3);
        path('M-25 -23L11 -28L32 1L15 27L-20 10Z','#ad6354',ink,3);
        path('M-25 -23L11 -28L-1 -5L-20 10Z','#ffce7d');
        path('M11 -28L32 1L-1 -5Z','#e69054');
        c.restore();
      }
      c.restore();
    }
    strike(x-23,y+78,u-.62,1.22);
    strike(x+161,y-73,u-.82,.73);
  }

  function ultimate(x:number,y:number,t:number,u:number) {
    const spread=ease(t*1.65);
    place(x,y,.21+spread*.79);
    halo(0,0,442,'#ffe16eec');
    c.save(); c.rotate(t*.28);
    for(let i=0;i<24;i++) {
      c.rotate(tau/24);
      path('M0 0L1400 -68L1400 85Z', ['#ffe47a55','#ff50dc50','#67fff641'][i%3]);
    }
    c.restore();
    for(const side of [-1,1]) {
      place(0,0,1,side*(.1*cos(t*2)+(1-spread)*1.26)); c.scale(side,1);
      for(let i=0;i<13;i++){
        place(40+i*3,32+i*7,1-i*.044,-.7+i*.091);
        const feather=gradient(160,-69, '#5e4095','#cba6e3','#fff9d5',white);
        path('M0 -8Q114 -143 233 -101Q324 -40 481 -79Q419 -15 323 -18L337 -30L290 -17Q195 -47 151 6L113 23L124 8L44 65Z',feather,ink,5);
        path('M70 0Q168 -109 296 -60Q372 -34 444 -61Q382 -23 296 -48Q182 -84 70 0Z','#b98dd3');
        c.restore();
      }
      c.restore();
    }
    // Facets of the red stone throw the sun back at the viewer.
    place(0,-23,.99+.045*sin(6*t),.11);
    path('M0 -174L108 -85L126 69L0 184L-126 69L-108 -85Z',gradient(92,111,white,'#f8c93e','#a05b23','#fffbb6'),ink,8);
    path('M0 -150L91 -74L107 57L0 158L-107 57L-91 -74Z','#bc0c43',ink,5);
    path('M0 -150L-38 -42L-91 -74ZM-38 -42L-55 47L-107 57ZM0 158L-55 47L55 47ZM91 -74L55 47L107 57Z','#ff5c58');
    path('M0 -150L-38 -42L38 -42L91 -74ZM0 158L55 47L107 57ZM-91 -74L-55 47L-107 57Z','#650837');
    path('M-38 -42H38L55 47H-55Z',gradient(34,44,'#fffb9f','#ff373c','#95093f'));
    sparkle(-37,-43,63+10*cos(t*6)); sparkle(90,50,31);
    c.restore();
    c.restore();
    const v=unit((u-.22)*1.85);
    if(u<1.82) {
      place(x+480*(1-ease(v)),y-171*(1-ease(v)),.2+ease(v)*1.28,-.84+.38*ease(v));
      c.globalAlpha*=unit((1.82-u)*1.7);
      const blade=gradient(2,60,'#210936','#7cf6ff',white,'#91abee','#4e327a','#f8edff');
      path('M-695 83Q-164 -46 534 -104Q254 -28 -22 49L-13 31L-91 58L-76 38L-222 77L-183 51L-355 99L-312 72Z',blade,ink,6);
      path('M-600 69Q-69 -46 534 -104Q-15 -25 -600 69Z',white);
      path('M-448 72L411 -77L-95 29L-175 34Z','#7856b3');
      sparkle(318-570*v,-68+96*v,119); c.restore();
    }
    for(let i=0;i<14;i++) {
      const z=(t*.35+i*.618)%1,a=i*2.4+t*.31;
      place(x+(236+344*z)*cos(a),y+(242+292*z)*sin(a),.22+z,a+t);
      path('M-56 0Q-39 -25 -4 -20L-17 -10L9 -19L55 0L21 17L12 8L14 18Q-25 23 -56 0Z',white,'#975395',2);
      path('M-64 0L37 1',undefined,'#ae7dac',3); c.restore();
    }
  }

  // The first spray hits the lens, the tears wash over it, and the last
  // drops settle. This clock intentionally survives pointer gestures.
  function blood(x:number,y:number,w:number,h:number,t:number,age:number) {
    if(age<1.6) {
      const v=.12+.88*ease(t*1.45);
      place(x,y,v,t*1.53);
      halo(0,0,468,'#ff721d');
      for(let i=0;i<9;i++) {
        c.rotate(tau/9);
        const r=169+40*sin(7*t+i);
        c.beginPath(); c.moveTo(0,0);
        c.bezierCurveTo(-32,-72,145,-64,r,0);
        c.bezierCurveTo(r+45,91,320,77,350,46*cos(i+t));
        edge(ink,31); edge('#b61733',24); edge('#f84d2a',14); edge('#ffe69a',4);
        place(r,0,.44+.73*(.5+.5*sin(6*t+i)),.84);
        path('M-40 28Q-123 -10 -62 -98L-66 -48Q-12 -65 9 -150L35 -46L46 -74Q113 -2 48 36Z','#ff6225',ink,5);
        path('M-26 31Q-81 -15 -36 -47L-29 -22L5 -93L26 -16L48 -35Q62 13 31 31Z','#ffdb46');
        oval(0,0,52,48,gradient(5,47,'#ffdc71','#fd3734','#990b3e'),ink,5);
        oval(-14,-21,17,9,white); c.restore();
      }
      oval(0,0,78,78,'#ec1d36',ink,7);
      for(let i=0;i<7;i++) {
        c.rotate(tau/7);
        path('M-32 -49Q6 -78 41 -32L18 -33Q12 -58 -32 -49Z','#ffc44c');
      }
      halo(0,0,62,'#ffe484'); c.restore();
      for(let i=0;i<27;i++) {
        const z=(t*1.1+i*.618)%1, a=i*2.4;
        place(x+z*438*cos(a),y+z*420*sin(a),.08+z*z*1.3,a-1.57);
        path('M0 -59Q50 11 0 20Q-49 14 0 -59Z','#ee2933',ink,3);
        oval(-6,-11,4,8,'#fff29d'); c.restore();
      }
      return;
    }
    const settle=unit((age-3.75)/.55);
    const eyeY=y-65;
    place(x,eyeY,.43+.57*(reduced?1:ease((age-1.6)*4)),-.08);
    path('M-382 -90L328 -170L381 31L-327 139Z',gradient(18,108,'#802952','#ed9371','#ffcca3'),ink,10);
    for(const side of [-1,1]) {
      c.save(); c.scale(side,1);
      if(settle<1) {
        path('M38 4Q160 -182 294 0Q191 77 38 4Z',white,ink,9);
        oval(161,-12,46,52,'#d89324',ink,8); oval(161,-12,20,29,ink); oval(149,-30,9,9,white);
        path('M33 -7Q143 -151 284 -38L230 -109L244 -83Q118 -116 33 -7Z',ink);
        path('M80 32Q153 8 229 26M259 28L288 34M260 38L281 51',undefined,ink,4);
      } else {
        path('M41 -23Q127 57 276 -32Q181 11 41 -23ZM41 -60Q125 -114 261 -70Q152 -78 41 -60Z',ink);
      }
      c.restore();
    }
    c.restore();
    if(settle<1) {
      c.save(); c.globalAlpha=1-settle;
      for(const side of [-1,1]) {
        const start=x+side*157;
        const end=start+side*104;
        c.beginPath(); c.moveTo(start,eyeY+28-side*14);
        c.bezierCurveTo(start+side*113,eyeY+26,end-side*97,h*.74,end,h+100);
        edge(ink,103); edge('#239bcf',95); edge('#6bf1fe',77); edge('#dbffff',23);
        for(let i=0;i<16;i++) {
          const z=(t*.86+i*.618)%1;
          place(start+side*(66+sin(i*12)*80+z*81),eyeY+21+z*(h-eyeY),.45+z,-side*.36);
          path('M0 -31Q29 17 0 21Q-26 18 0 -31Z','#9ffcff',white,3); c.restore();
        }
      }
      c.restore();
    } else {
      halo(w*.5,eyeY+203,190,'#8ff9ee6f');
      sparkle(x-237,eyeY-90,55); sparkle(x+297,eyeY+29,39);
    }
  }

  function ultraviolet(x:number,y:number,w:number,h:number,t:number,u:number) {
    const lock=unit(u/.48), fire=sin(Math.PI*unit((u-.42)/1.53));
    const sweep=y+(1-lock)*h*.32*sin(8*t);
    const steel=gradient(130,132,'#243454','#8793aa','#f8f7e8','#668ea7','#25325a','#bcf5ff');
    place(x,sweep,.45+.55*ease(t*2)+fire*.2);
    // A ring of shutters on the UV projector folds away from the lens.
    oval(0,0,203,203,steel,ink,9);
    oval(0,0,179,179,'#241d43',ink,7);
    for(let i=0;i<12;i++) {
      c.rotate(tau/12);
      path('M-36 -203H36L32 -174H-32Z','#839aae',ink,4);
      oval(0,-189,8,8,'#353655',ink,2);
      path('M-4 -191L4 -187',undefined,white,2);
      place(0,0,1,t*.35);
      path('M-21 -168L56 -161L111 -42L52 -92Z',steel,ink,4);
      c.restore();
    }
    oval(0,0,110,110,'#462586',ink,8);
    oval(0,0,99,99,gradient(18,100,'#401158','#7d48ff','#85faff','#771ff8'),'#affbff',5);
    oval(0,-23,68,38,'#ddf9ff61');
    oval(-34,-51,20,9,white);
    halo(0,0,76+fire*237,'#b58aff');
    const radius=335-104*ease(lock);
    oval(0,0,radius,radius,undefined,'#96f3ff',3);
    for(let i=0;i<48;i++) {
      c.rotate(tau/48); c.fillStyle=i%12===0?'#fff76d':'#86f8ff';
      c.fillRect(radius-5,-2,i%12===0?57:i%3===0?19:9,4);
    }
    c.save(); c.rotate(t*.79);
    for(let i=0;i<8;i++) {
      c.rotate(tau/8);
      if(i%2) path('M200 -39L241 0L200 39L219 0Z','#fff76d',ink,3);
      if(fire>0) {
        c.save(); c.globalAlpha*=fire*.78;
        path('M0 0L1290 -126L1290 94Z','#aa78ff80');
        path('M0 0L1290 -21L1290 16Z','#b3f7ff'); c.restore();
      }
    }
    c.restore();
    sparkle(0,0,39+fire*202,t*.2);
    c.restore();
    c.save();
    c.globalAlpha*=.34+fire*.56;
    c.fillStyle='#87fcff'; c.fillRect(0,sweep-3,w,6);
    for(let i=0;i<5;i++) {
      const z=(t*1.4+i*.2)%1;
      c.fillStyle='#9766ff2b'; c.fillRect(0,sweep-41*z,w,82*z);
    }
    c.restore();
    for(let i=0;i<12;i++) {
      const z=(.618*i+t*.48)%1;
      const side=i%2?1:-1;
      place(x+side*(183+z*355),y+z*z*h*.6-157*sin(z*Math.PI)-86*cos(i*4),.29+z*1.26,z*6+i);
      path('M-59 -19H24L39 -13H53V13H39L24 19H-59Z',gradient(0,20,'#5d3032','#eb8b33','#fff19e','#c57228','#622532'),ink,4);
      path('M-48 -18V18M-41 -17V17',undefined,ink,3);
      oval(53,0,7,13,'#5f263e','#ffdf72',3); c.restore();
    }
    if(u>.55 && u<1.59) {
      c.save(); c.globalAlpha*=unit(1.59-u);
      const radius=62+ease(u-.55)*Math.max(w,h)*.58;
      oval(x,y,radius,radius,undefined,'#b1eeff',8);
      oval(x,y,radius*.98,radius*.98,undefined,'#ba9aff',4);
      c.restore();
    }
  }

  function cardBurst(w:number,h:number,t:number,u:number,index:number) {
    const hit=ease(u*2.1);
    const yes=index===2;
    if(egg==='darby_younger_yesno') {
      for(let i=0;i<6;i++) {
        const r=((i/6+t*.19)%1)*w*.77;
        oval(w*.5,h*.5,r,r*.77,undefined,yes?'#67ffd1a7':'#ff296cba',2);
      }
      c.beginPath();
      for(let i=0;i<w;i+=8) c.lineTo(i,h*.5+sin(i*4+t*9)*(17+125*Math.pow(cos(i*.016+t),8)));
      edge('#1e143b',12); edge(yes?'#80ffe1':'#ff556c',6);
    }
    for(let i=0;i<12;i++) {
      const a=(i+.35)*tau/12, z=(.08+.48*hit+.055*sin(t*1.4+i));
      const px=w*(.5+cos(a)*z), py=h*(.5+sin(a)*z);
      place(px,py,(.28+.79*hit)*(.58+.5*sin(i*8)**2),a+sin(t*1.5+i)*.37);
      if(egg==='darby_chips') {
        c.scale(.62+.37*cos(t+i),1);
        oval(0,13,87,87,'#8e4128',ink,7);
        oval(0,0,87,87,i%2?'#ad1a4e':'#1c3364',ink,7);
        for(let n=0;n<12;n++){ c.rotate(tau/12); c.fillStyle='#fff7d3'; c.fillRect(-9,63,18,20); }
        oval(0,0,56,56,gradient(10,63,'#ad612a','#fdea73',white,'#ffb42d'),ink,4);
        path('M-29 -8Q-31 -42 0 -40Q33 -39 24 -11L19 2L26 4L17 12L13 25L-6 21L-4 39L-29 23L-17 9Z',ink);
        sparkle(-32,-28,26);
      } else if(egg==='steely_receipt') {
        c.rotate(Math.PI/2);
        path('M-68 12L-72 -79L61 -79L68 13L44 63L-36 66Z','#504385',ink,6);
        path('M-68 -32H62L57 -4H-64Z','#ec9a36',ink,5);
        for(let k=-2;k<2;k++) {
          place(k*37+15,22,1,k*.09);
          path('M-18 -20Q0 -32 18 -21V27L12 39H-16Z',gradient(0,37,white,'#89bcff','#6453ba'),ink,4); c.restore();
        }
        path('M-64 -18L1 1L7 18L-15 31L-62 20Z','#adc4fd',ink,5);
      } else if(egg==='darby_younger_yesno') {
        c.rotate(-a-.2);
        c.textAlign='center'; c.font='italic 1000 80px Arial'; c.strokeStyle=ink; c.lineWidth=13;
        c.fillStyle=yes?'#9cffdc':'#ff6565'; c.strokeText(yes?'YES!':'NO!',0,0); c.fillText(yes?'YES!':'NO!',0,0);
      } else {
        path('M-64 -93L56 -92Q36 -13 78 82L-48 94Q-81 42 -64 -93Z','#fff3c3',ink,5);
        path('M-55 -77H43V-7H-53ZM-44 23L-7 22L2 73L-38 78ZM9 20L39 18L50 68L16 73Z',i%2?'#fb9143':'#ac76ff',ink,4);
        path('M-32 -65L-9 -49L24 -67L8 -38L29 -18L-28 -22L-16 -36Z','#ffe739',ink,3);
      }
      c.restore();
    }
  }

  return (w:number,h:number,age:number,cx:number,cy:number,marks:Mark[],action:{at:number; index:number}) => {
    const scale=Math.min(w,h)/800;
    c.scale(scale,scale);
    w/=scale; h/=scale;
    const x=cx/scale,y=cy/scale;
    const t=reduced ? 1.03 : age;
    const elapsed=reduced ? 1.03 : Math.max(0,age-(marks.at(-1)?.born ?? 0));
    const cycle=elapsed%2.45;
    const u=reduced ? 1.03 : Math.max(0,age-action.at);
    const force=1+ease(t*3)*.4+sin(unit(cycle*1.7)*Math.PI);
    c.save(); c.translate(w*.5,h*.5); c.beginPath();
    for(let i=0;i<64;i++) {
      c.rotate(2.4);
      const r=205+sin(i*12+t*2)*94;
      const far=Math.max(w,h);
      c.moveTo(r,0); c.lineTo(far,force*9); c.lineTo(far,-force*9);
    }
    c.fillStyle=accent+'29'; c.fill(); c.restore();
    switch (egg) {
      case 'wamuu_sandstorm': sandstorm(x,y,t,cycle); break;
      case 'kars_ultimate': ultimate(x,y,t,cycle); break;
      case 'esidisi_flame': blood(x,y,w,h,t,age); break;
      case 'stroheim_uv': ultraviolet(x,y,w,h,t,cycle); break;
      case 'vanilla_void': abyss(x,y,t,elapsed); break;
      case 'mariah_magnet': magnet(x,y,t,elapsed); break;
      case 'jgeil_mirror': mirror(x,y,w,h,t,cycle); break;
      case 'hol_horse_bullet': emperor(x,y,w,h,t,cycle,(marks.at(-1)?.born ?? 0) + Math.floor(elapsed/2.45)*2.45); break;
      case 'ndoul_geb': water(x,y,w,h,t,cycle); break;
      case 'pet_shop_icicles': ice(w,h,t,age,marks,scale); break;
      case 'enyaba_fog': justice(x,y,t,cycle,w,h); break;
      case 'alessi_sethan': shadow(x,w,h,t,u,!!action.index); break;
      default: cardBurst(w,h,t,u,action.index);
    }
  };
}


export const ExpandedCharacterEggOverlay: React.FC<ExpandedCharacterEggOverlayProps> = ({
  activeEgg, onPlayVoice, onClose,
}) => {
  const [play, setPlay] = useState(0);
  // The restoring animation must outlive the dialog but never another effect.
  useEffect(() => {
    const html = document.documentElement;
    if (activeEgg || !html.classList.contains('void-restoring')) return;
    const finish = () => html.classList.remove('void-restoring');
    const timer = window.setTimeout(finish, 760);
    return () => { window.clearTimeout(timer); finish(); };
  }, [activeEgg]);
  if (!activeEgg || (!labels[activeEgg] && ![
    'darby_chips', 'steely_receipt', 'speedwagon_commentary',
    'alessi_sethan', 'darby_younger_yesno', 'boingo_thoth',
  ].includes(activeEgg))) return null;
  return <EffectScene key={activeEgg + play} activeEgg={activeEgg} onPlayVoice={onPlayVoice}
    onClose={onClose} onReplay={() => setPlay(n => n + 1)} />;
};

type SceneProps = ExpandedCharacterEggOverlayProps & { activeEgg: EasterEggType; onReplay: () => void };

function EffectScene({activeEgg, onPlayVoice, onClose, onReplay}: SceneProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const label = labels[activeEgg];
  const [paused, setPaused] = useState(false);
  const [stamped, setStamped] = useState(false);
  const [press, setPress] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 480, y: 320 });
  const [voidSwallowed, setVoidSwallowed] = useState(false);
  const [raiseCount, setRaiseCount] = useState(1);
  const [receiptStep, setReceiptStep] = useState(0);
  const [esidisiPhase, setEsidisiPhase] = useState<'boil' | 'cry' | 'calm'>('boil');
  const [atumIdx, setAtumIdx] = useState(2);
  const [thothIdx, setThothIdx] = useState(0);
  const [alessiShrunk, setAlessiShrunk] = useState(true);
  const attack = attacks[activeEgg];
  const showTag = attack || activeEgg==='dio_freeze' || activeEgg==='speedwagon_commentary';
  const gameRef = useRef({time:0,index:0});
  const gameStage = activeEgg==='darby_chips' ? raiseCount :
    activeEgg==='alessi_sethan' ? Number(alessiShrunk) :
    activeEgg==='darby_younger_yesno' ? atumIdx :
    activeEgg==='boingo_thoth' ? thothIdx : Number(stamped);
  useLayoutEffect(() => {
    gameRef.current = {time:performance.now(),index:gameStage};
  },[gameStage,press]);

  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    dialog.showModal();
    const blockNav = (event: KeyboardEvent) => {
      // Escape closes the effect only. Keep the character modal open behind it.
      if (['Escape', 'ArrowLeft', 'ArrowRight'].includes(event.key)) event.stopPropagation();
    };
    dialog.addEventListener('keydown', blockNav);
    return () => { dialog.removeEventListener('keydown', blockNav); dialog.close(); };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const timers: number[] = [];

    if (activeEgg === 'vanilla_void') {
      jojoSound.playBlackHoleDevour();
      root.classList.add('void-devouring');
      timers.push(window.setTimeout(() => setVoidSwallowed(true), 2150));
    } else if (activeEgg === 'mariah_magnet') {
      jojoSound.playHamonCrackle();
      root.classList.add('magnet-chaos');
    } else if (activeEgg === 'kars_ultimate' || activeEgg === 'jgeil_mirror') {
      jojoSound.playMetallicSlash();
    } else if (activeEgg === 'hol_horse_bullet') {
      jojoSound.playGunshot();
    } else if (activeEgg === 'ndoul_geb') {
      jojoSound.playWaterSlash();
    } else if (activeEgg === 'pet_shop_icicles') {
      jojoSound.playIceShatter();
    } else if (activeEgg === 'darby_younger_yesno') {
      jojoSound.playArcadeYesNo(true);
    } else if (activeEgg === 'enyaba_fog' || activeEgg === 'alessi_sethan') {
      jojoSound.playTarotSpin();
    } else if (activeEgg === 'steely_receipt') {
      // A manual stamp can beat the printer. Passive viewers still see the ending.
      timers.push(window.setTimeout(() => setStamped(true), RECEIPT_LINES.length * 240 + 2100));
      for (let i = 1; i <= RECEIPT_LINES.length; i++) {
        timers.push(
          window.setTimeout(() => {
            setReceiptStep(i);
            jojoSound.playCameraFlash();
          }, i * 240)
        );
      }
    } else if (activeEgg === 'esidisi_flame') {
      timers.push(window.setTimeout(() => setEsidisiPhase('cry'), 1600));
      timers.push(window.setTimeout(() => setEsidisiPhase('calm'), 4300));
    }

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      root.classList.remove('void-devouring', 'magnet-chaos');
    };
  }, [activeEgg]);

  useEffect(() => {
    if (!label && !attack) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const frost = activeEgg === 'dio_freeze';
    let W = 0, H = 0, scale = 1;
    let raf = 0, last = 0;
    const tStart = performance.now();
    let touched = false;
    let centerX = 0, centerY = 0;
    const marks: Mark[] = [];
    const stage=attack && audienceStage(ctx,activeEgg,reduced);
    function resize() {
      if (!canvas || !ctx) return;
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      const ratio = Math.min(window.devicePixelRatio, 1.8, Math.sqrt(3000000 / Math.max(W * H, 1)));
      canvas.width = Math.round(W * ratio);
      canvas.height = Math.round(H * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      scale = Math.min(1, W / 620, H / 550);
      centerX = W * .5;
      centerY = H * .5;
      pointerRef.current = {x: W * .65, y: H * .42};
      marks.length = 0;
      touched = false;
      invalidate();
    }
    const now = () => (performance.now() - tStart) / 1000;
    function input(e: PointerEvent) {
      if (!e.isPrimary || e.button > 0) return;
      const {clientX: x, clientY: y} = e;
      pointerRef.current = {x, y};
      touched = true;
      const prev = marks.at(-1);
      const tap = e.type === 'pointerdown';
      if (tap || ((frost || activeEgg === 'pet_shop_icicles') && e.buttons && (!prev || Math.hypot(x-prev.x, y-prev.y) > 58))) {
        if (tap && e.isTrusted) canvas?.setPointerCapture(e.pointerId);
        marks.push({x,y,born: now()});
        if (marks.length > 8) marks.shift();
        if (activeEgg === 'hol_horse_bullet') {

          jojoSound.playGunshot();
        } else if (tap && (!prev || now() - prev.born > .18)) {
          if (activeEgg === 'kars_ultimate' || activeEgg === 'jgeil_mirror') jojoSound.playMetallicSlash();
          if (activeEgg === 'mariah_magnet') jojoSound.playHamonCrackle();
          if (activeEgg === 'stroheim_uv') jojoSound.playHamonCrackle();
          if (activeEgg === 'wamuu_sandstorm') jojoSound.playTarotSpin();
          if (activeEgg === 'ndoul_geb') jojoSound.playWaterSlash();
          if (activeEgg === 'pet_shop_icicles') jojoSound.playIceShatter();
        }
      }
      invalidate();
    }
    function invalidate() {
      if (!raf && !document.hidden) raf = window.requestAnimationFrame(draw);
    }
    const visibility = () => {
      if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
      else invalidate();
    };

    // Fractal Frost recursive branch helper
    const drawFrostBranch = (x: number, y: number, len: number, ang: number, depth: number) => {
      if (depth <= 0 || len < 4) return;
      const nx = x + Math.cos(ang) * len;
      const ny = y + Math.sin(ang) * len;
      ctx.moveTo(x, y);
      ctx.lineTo(nx, ny);
      drawFrostBranch(nx, ny, len * 0.68, ang + 0.48, depth - 1);
      drawFrostBranch(nx, ny, len * 0.68, ang - 0.48, depth - 1);
    };

    const steer = ['vanilla_void','mariah_magnet','wamuu_sandstorm','kars_ultimate','stroheim_uv','ndoul_geb','enyaba_fog','esidisi_flame','alessi_sethan','jgeil_mirror','hol_horse_bullet'].includes(activeEgg);

    const draw = (time: number) => {
      raf = 0;
      if (!W || !H || document.hidden) return;
      if (time - last < (reduced ? 100 : 15)) { invalidate(); return; }
      const frames = reduced ? .55 : Math.min(2.8, Math.max(.1, (time-last) * .06));
      last = time;
      const age = Math.max(0,(time - tStart) / 1000);
      const t = reduced && !frost && activeEgg !== 'esidisi_flame' ? age * .1 : age;
      const dest = pointerRef.current;
      const tracking = touched && steer;
      const chase = reduced ? 1 : 1 - Math.pow(.78, frames);
      const offset = activeEgg==='enyaba_fog' ? (dest.x>W*.5 ? -95 : 95)*scale : 0;
      centerX += ((tracking ? dest.x + offset : W * .5) - centerX) * chase;
      centerY += ((tracking ? dest.y : H * .5) - centerY) * chase;
      const cx = centerX, cy = centerY;
      const pulse = Math.max(0, 1 - (age - (marks.at(-1)?.born ?? -2)) * 1.6);
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      if (stage) {
        const {time: changed,index} = gameRef.current;
        stage(W,H,age,cx,cy,marks,{at:Math.max(0,(changed-tStart)/1000),index});
      }

      // 3. DIO PART 1 — RECURSIVE FRACTAL FROST GROWTH FROM ALL 4 CORNERS!
      else if (activeEgg === 'dio_freeze') {
        const growth = Math.min(1, t / 1.15);
        ctx.fillStyle = `rgba(14, 165, 233, ${(0.22 * growth).toFixed(3)})`;
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(224, 247, 255, 0.92)';
        ctx.shadowColor = '#38E8FF';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        const corners = [
          [0, 0, 0.65],
          [W, 0, Math.PI - 0.65],
          [0, H, -0.65],
          [W, H, Math.PI + 0.65],
        ];
        for (const [x0, y0, baseAng] of corners) {
          drawFrostBranch(x0, y0, 145 * growth * scale, baseAng, 5);
          drawFrostBranch(x0, y0, 125 * growth * scale, baseAng + 0.32, 4);
          drawFrostBranch(x0, y0, 125 * growth * scale, baseAng - 0.32, 4);
        }
        for (const m of marks) {
          const spread = Math.min(1,Math.max(0,age-m.born) * 4);
          for (let i = 0; i < 6; i++) drawFrostBranch(m.x, m.y, 40*spread, i*Math.PI/3, 4);
        }
        ctx.lineWidth = 6; ctx.shadowBlur = 0; ctx.strokeStyle = '#0898bd99'; ctx.stroke();
        ctx.lineWidth = 2; ctx.strokeStyle = '#e4feff'; ctx.stroke();
      }


      ctx.restore();

      // Local, short-lived tap accents stay out of the page layout.
      for (const mark of marks) {
        const u = Math.max(0, age-mark.born) / .62;
        if (u>=1) continue;
        ctx.save();
        ctx.translate(mark.x,mark.y);
        ctx.globalAlpha = 1-u;
        ctx.strokeStyle = label?.ink ?? '#ffe687';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0,0,14+76*u,0,Math.PI*2);
        ctx.stroke();
        if (activeEgg === 'kars_ultimate') {
          ctx.rotate(-.6+u*.16);
          ctx.fillStyle = '#fff9b5';
          ctx.beginPath();
          ctx.moveTo(-W,24);ctx.lineTo(W,0);ctx.lineTo(4,-12);ctx.closePath();ctx.fill();
          ctx.strokeStyle = '#f8d2ff';ctx.stroke();
        } else {
          for(let i=0;i<10;i++){
            ctx.rotate(Math.PI/5);
            ctx.fillStyle = i%2 ? '#fff' : label?.ink ?? '#ffe687';
            const r=14+u*(64+i%3*34);
            ctx.beginPath();ctx.moveTo(r,-4);ctx.lineTo(r+14,0);ctx.lineTo(r,4);ctx.closePath();ctx.fill();
          }
        }
        ctx.restore();
      }
      if (activeEgg === 'enyaba_fog' && touched) {
        const clear = ctx.createRadialGradient(dest.x,dest.y,4,dest.x,dest.y,95);
        clear.addColorStop(0,'#ffffffa1');
        clear.addColorStop(1,'#ffffff00');
        ctx.save();
        ctx.globalCompositeOperation='destination-out';
        ctx.fillStyle=clear;
        ctx.fillRect(dest.x-96,dest.y-96,192,192);
        ctx.restore();
      }
      const waiting = frost ? age>=1.15 : activeEgg==='esidisi_flame' ? age>=4.3 : reduced && age>=2;
      if (!waiting || pulse>0) invalidate();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    canvas.addEventListener('pointermove', input);
    canvas.addEventListener('pointerdown', input);
    document.addEventListener('visibilitychange', visibility);
    resize();
    return () => {
      window.cancelAnimationFrame(raf);
      observer.disconnect();
      canvas.removeEventListener('pointermove', input);
      canvas.removeEventListener('pointerdown', input);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [activeEgg, label, attack]);

  const handleClose = () => {
    if (activeEgg === 'vanilla_void') {
      document.documentElement.classList.remove('void-devouring');
      document.documentElement.classList.add('void-restoring');
      jojoSound.playTimeResume();
    }
    onClose();
  };

  const title = activeEgg==='esidisi_flame'
    ? {boil:'沸血扑向你！',cry:'呜哇哇哇气死我了！！',calm:'呼……冷静下来了！'}[esidisiPhase]
    : voidSwallowed ? '你被吞进暗黑空间！' : label?.title;
  const commentary = activeEgg === 'speedwagon_commentary';
  return (
    <dialog ref={dialogRef} data-egg={activeEgg} data-phase={activeEgg==='esidisi_flame'?esidisiPhase:undefined} data-audience={attack ? '' : undefined}
      className={`legacy-egg ${label ? 'legacy-egg--field' : 'legacy-egg--card'}`}
      aria-label={label?.name ?? '角色彩蛋'}
      onCancel={event => { event.preventDefault(); handleClose(); }}
      style={{'--egg-accent':attack?.[0] ?? label?.ink ?? '#ffd23f','--egg-paint':attack?.[1]} as React.CSSProperties}>
      {(label || attack) && <canvas aria-hidden ref={canvasRef} />}
      {attack && <div className="egg-sfx" key={`${gameStage}-${press}`} aria-hidden>
        {activeEgg==='esidisi_flame'?{boil:attack[2],cry:'エーン',calm:'スッ'}[esidisiPhase]:attack[2]}
      </div>}
      {label && (
        <div className="egg-sign" aria-live="polite">
          <span>{label.name}</span>
          <strong key={title}>{title}</strong>
          <p>{activeEgg==='esidisi_flame' && esidisiPhase!=='boil'
            ? esidisiPhase==='cry' ? '泪水正冲刷你的视野！' : '重播，再见识一次沸血'
            : label.action}</p>
        </div>
      )}
      {!label && <section className="egg-content">
      {/* D'ARBY INTERACTIVE 3D SOUL POKER CHIPS PSYCHOLOGICAL DUEL */}
      {activeEgg === 'darby_chips' && (
        <div className="flex h-full w-full items-center justify-center">
          <div className="pointer-events-auto manga-box-lg w-full rotate-[-2deg] bg-[#FFF9E8] p-5 text-center text-black">
            <img
              src={raiseCount>=4 ? './stills/darby_elder_hd2.webp' : './stills/darby_elder_hd1.webp'}
              alt="D'Arby"
              className="mx-auto mb-3 w-full border-[3px] border-black object-cover"
            />
            <div className="egg-ledge">你的灵魂筹码</div>
            <div className="egg-stakes" key={raiseCount} aria-hidden>
              {[1,2,3,4].map(n=><i key={n} data-bet={n<=raiseCount}>魂</i>)}
            </div>
            <div key={'raise'+raiseCount} className="egg-verdict araki-title text-4xl text-[#a90a44]">
              {raiseCount >= 4 ? '我……我弃牌！' : ['','GOOD!','再加一枚？','还要加注？！'][raiseCount]}
            </div>
            <p aria-live="polite" className="mt-1.5 text-sm font-black">
              {raiseCount >= 4
                ? '你没翻牌，达比的手却抖得连牌都握不住了。'
                : `你押上了 ${raiseCount} 枚筹码。敢押到最后一枚吗？`}
            </p>
            <button
              type="button"
              onClick={() => {
                setRaiseCount((c) => c >= 4 ? 1 : c + 1);
                jojoSound.playCameraFlash();
                if (raiseCount === 3) onPlayVoice('./voices/darby_q2_jotaro_raise.mp3');
              }}
              className="manga-btn mt-3 bg-[#FF1F7A] px-5 py-2 text-sm font-black text-white"
            >
              {raiseCount>=4 ? '再赌一轮' : '再押一枚灵魂筹码'}
            </button>
          </div>
        </div>
      )}

      {/* STEELY DAN LIVE THERMAL RECEIPT PRINTER + FIST STAMPS */}
      {activeEgg === 'steely_receipt' && (
        <div className="flex h-full w-full items-center justify-center">
          <div className="pointer-events-auto manga-box-lg relative w-88 rotate-[2deg] egg-paper bg-[#FFFDF6] p-5 font-mono text-black">
            <div className="mb-2 border-b-4 border-dashed border-black pb-2 text-center">
              <div className="egg-ledge">STAR PLATINUM</div>
              <div className="text-xl font-black">你的欧拉收据</div>
              <div className="egg-barcode" aria-hidden/>
            </div>
            <div className="space-y-1.5 text-xs font-bold">
              {RECEIPT_LINES.map((line, idx) => (
                <div key={idx} className="egg-print" style={{visibility:idx<receiptStep?'visible':'hidden'}}>
                  {idx<receiptStep ? <span>{line}</span> : line}
                </div>
              ))}
            </div>
            {receiptStep >= RECEIPT_LINES.length && (
              <button type="button" className="egg-stamp" data-stamped={stamped}
                onClick={() => { setStamped(true); jojoSound.playCameraFlash(); }}
                disabled={stamped}>
                {stamped ? '欧拉！已结清' : '点按签收 · 盖上拳印'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* SPEEDWAGON HIGH-DENSITY COMMENTARY DANMAKU + SPOTLIGHT EXIT */}
      {activeEgg === 'speedwagon_commentary' && (
        <div className="h-full w-full">
          {SPEEDWAGON_LINES.map((line, i) => (
            <div
              key={i}
              className="egg-danmaku manga-box absolute whitespace-nowrap px-4 py-1.5 text-base sm:text-xl font-black text-black"
              style={{
                top: `${2 + i * 12.25}%`,
                left: '100%',
                backgroundColor: i % 3 === 0 ? '#FFD23F' : i % 3 === 1 ? '#00F59B' : '#FFFDF6',
                animation: `eggScroll ${8.5 + (i % 3) * 0.9}s ${-(i % 3) * 1.2-1}s linear infinite`,
                animationPlayState: paused ? 'paused' : 'running',
              }}
            >
              史比特瓦根「{line}」
            </div>
          ))}
        </div>
      )}

      {/* TERENCE T. D'ARBY — ATUM INTERACTIVE YES! / NO! SOUL READER */}
      {activeEgg === 'darby_younger_yesno' && (
        <div className="flex h-full w-full items-center justify-center p-4">
          <div className="pointer-events-auto manga-box-lg w-full max-w-md bg-[#ECFDF5] p-4 sm:p-5 text-center text-black">
            <img
              src={atumIdx===2 ? './stills/darby_younger_hd1.webp' : './stills/darby_younger_hd2.webp'}
              alt="Terence D'Arby Atum"
              className="mx-auto mb-3 h-36 sm:h-40 w-full border-[3px] border-black object-cover"
            />
            <div className="egg-ledge">亚图姆神正在读你的灵魂</div>
            <div className="egg-wave" aria-hidden key={'wave'+press}
               style={{color:atumIdx===2 ? '#05774f':'#d61943'}}>
               {Array.from({length:54},(_,i)=><i key={i} style={{height:(16+Math.abs(sin(i*4+atumIdx))**4*83)+'%',animationDelay:i*-.032+'s'}}/>)}
            </div>
            <div
              key={press} aria-live="polite" className={`egg-verdict araki-title mt-1 text-4xl sm:text-5xl ${
                ATUM_QUESTIONS[atumIdx].answer === 'YES' ? 'text-[#059669]' : 'text-[#E11D48]'
              }`}
            >
              {ATUM_QUESTIONS[atumIdx].answer === 'YES' ? 'YES! YES! YES!' : 'NO! NO! NO!'}
            </div>
            <p className="mt-1 text-xs sm:text-sm font-black text-[#12091F]">{ATUM_QUESTIONS[atumIdx].sub}</p>
            <div className="mt-3 flex flex-col gap-1.5">
              {ATUM_QUESTIONS.map((item, idx) => (
                <button
                  key={idx}
                  aria-pressed={atumIdx===idx}
                  type="button"
                  onClick={() => {
                    setAtumIdx(idx);
                    setPress(n=>n+1);
                    jojoSound.playArcadeYesNo(item.answer === 'YES');
                    if (item.answer === 'NO') onPlayVoice('./voices/darby_younger_q2_nonono.mp3');
                  }}
                  className={`manga-btn px-3 py-2 text-xs font-black ${
                    atumIdx === idx ? 'bg-[#FFD23F] text-black' : 'bg-white text-black hover:bg-[#D1FAE5]'
                  }`}
                >
                  {idx+1}　{item.q}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* OINGO & BOINGO — THOTH PROPHECY COMIC BOOK FLIPPER */}
      {activeEgg === 'boingo_thoth' && (
        <div className="flex h-full w-full items-center justify-center p-4">
          <div className="pointer-events-auto manga-box-lg w-full max-w-md rotate-[-1deg] bg-[#FFFDF2] p-4 sm:p-5 text-black">
            <div className="mb-2 flex items-center justify-between border-b-[3px] border-black pb-2">
              <span className="border-2 border-black bg-[#FFD23F] px-2 py-0.5 text-[11px] font-black">
                {THOTH_PAGES[thothIdx].page}
              </span>
              <span
                className="rotate-[6deg] border-2 border-black px-2 py-0.5 text-[11px] font-black text-white"
                style={{ backgroundColor: THOTH_PAGES[thothIdx].accent }}
              >
                {THOTH_PAGES[thothIdx].stamp}
              </span>
            </div>
            <div className="egg-scene" key={'art'+thothIdx}>
              <img src={thothIdx===1 ? './stills/hol_horse_hd1.webp' : thothIdx===0 ? './stills/boingo_oingo_hd2.webp' : './stills/boingo_oingo_hd1.webp'}
                alt="" className="w-full object-cover"/>
              <svg viewBox="0 0 150 150" aria-hidden stroke="#1d0e2d" strokeWidth="5" strokeLinejoin="round">
                {thothIdx===0 ? <>
                  <circle cx="76" cy="88" r="47" fill="#ff9418"/>
                  <path d="M75 43Q23 40 34 20Q62 13 75 43Q85 4 114 17Q115 39 75 43Z" fill="#75de73"/>
                  <path d="M48 79L68 87M104 79L84 87M49 101Q76 135 102 101Q78 114 49 101Z" fill="white"/>
                </> : thothIdx===1 ? <>
                  <circle cx="79" cy="76" r="51" fill="#61dcea"/>
                  <circle cx="79" cy="76" r="43" fill="#fffcdb"/>
                  <path d="M68 46L79 76L93 42M79 34V40M79 112V118M42 76H49M111 76H118" fill="none"/>
                </> : <path d="M80 16L91 58L130 22L112 66L145 80L114 91L131 134L88 112L77 145L61 106L22 127L37 88L7 73L46 62L27 17L67 56Z" fill="#ffdb3f"/>}
              </svg>
            </div>
            <div key={thothIdx} aria-live="polite" className="egg-flip araki-title text-2xl sm:text-3xl text-[#12091F]">{THOTH_PAGES[thothIdx].title}</div>
            <p className="mt-1.5 text-xs sm:text-sm font-bold leading-relaxed text-[#3B2C52]">
              {THOTH_PAGES[thothIdx].caption}
            </p>
            <button
              type="button"
              onClick={() => {
                setThothIdx((i) => (i + 1) % THOTH_PAGES.length);
                jojoSound.playTarotSpin();
              }}
              className="manga-btn mt-4 w-full bg-[#FF8A1F] py-2.5 text-sm font-black text-black"
            >
              {thothIdx===2 ? '再看一遍你的预言' : '翻开下一页预言　→'}
            </button>
          </div>
        </div>
      )}

      {/* ALESSI — SETHAN SHADOW CHIBI-SHRINK CARD */}
      {activeEgg === 'alessi_sethan' && (
        <div className="flex h-full w-full items-center justify-center p-4">
          <div
            className="pointer-events-auto manga-box-lg egg-shadow bg-[#2E1065] p-5 text-center text-white"
            data-small={alessiShrunk}
          >
            <div className="egg-ledge">赛特神 · 你的视线高度</div>
            <div key={String(alessiShrunk)} className="egg-verdict araki-title mt-1 text-[#FFF470]">
              {alessiShrunk ? '你缩回了 7 岁！' : '你恢复原样了！'}
            </div>
            <button
              type="button"
              onClick={() => {
                setAlessiShrunk((v) => !v);
                jojoSound.playHamonCrackle();
              }}
              className="manga-btn mt-3 bg-[#FFD23F] px-5 py-2 text-xs sm:text-sm font-black text-black"
            >
              {alessiShrunk ? '挣脱脚下的暗影！' : '再踩一次暗影'}
            </button>
          </div>
        </div>
      )}

      </section>}
      <footer className="egg-controls">
        {commentary ? (
          <button type="button" onClick={()=>setPaused(v=>!v)} aria-pressed={paused}>
            {paused ? <Play/> : <Pause/>}{paused ? '继续解说' : '暂停解说'}
          </button>
        ) : (
          <button type="button" onClick={onReplay}>
            <RotateCcw/>重播
          </button>
        )}
        <button type="button" onClick={handleClose}>
          <X/>{activeEgg==='vanilla_void' ? '吐出网页' : '关闭彩蛋特效'}
        </button>
      </footer>
      {showTag && <CasterTag egg={activeEgg}/>}
    </dialog>
  );
}
