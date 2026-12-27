import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './ExpandedCharacterEggOverlay.css';
import { Pause, Play, RotateCcw, X } from 'lucide-react';
import type { EasterEggType } from '../../data/characters';
import { jojoSound } from '../../utils/jojoSoundEngine';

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
  'STAR PLATINUM EXPRESS · 结算凭证',
  '--------------------------------',
  '项目：卡拉奇街头人肉踏板羞辱',
  '项目：强行敲诈勒索乔瑟夫',
  '项目：嘲讽星尘斗士全员',
  '结算方式：三页半欧拉连打 (×128)',
  '主判官签名：空条 承太郎',
  '备注：不用找零了！(釣はいらねーぜ)',
];

const THOTH_PAGES = [
  {
    page: 'PAGE 1 / 3 · 绝对预言',
    title: '承太郎误食橘子炸弹！？',
    caption: '「在车厢里，戴帽子的男人正要剥开一颗画着笑脸的橘子……下一秒轰然炸裂！」',
    stamp: '100% 必中！',
    accent: '#FF8A1F',
  },
  {
    page: 'PAGE 2 / 3 · 绝对预言',
    title: '正午 12 点整 · 水管穿膛！',
    caption: '「把枪口伸进墙壁水管里开火吧——子弹会精准拐弯贯穿目标！」（荷尔·荷斯：你确定？！）',
    stamp: '绝无差错！',
    accent: '#E11D48',
  },
  {
    page: 'PAGE 3 / 3 · 绝对预言',
    title: '欧因哥＆波因哥兄弟命运逆转！',
    caption: '「波因哥！托托神的预言果然百分百应验了——等等，怎么炸的是我自己啊？！」',
    stamp: '托托神 100%',
    accent: '#7C3AED',
  },
];

const ATUM_QUESTIONS = [
  { q: '「你是打算用右直拳揍我吗？」', answer: 'NO' as const, sub: '亚图姆神读心结果：你的灵魂回答了 NO! NO! NO!' },
  { q: '「难道你刚才在电玩里出千作弊了？」', answer: 'NO' as const, sub: 'NO! NO! NO! NO! —— 根本没有作弊？！' },
  { q: '「莫非……左右双拳一起欧拉？！」', answer: 'YES' as const, sub: 'YES! YES! YES! YES! —— YES!!' },
];

interface EffectLabel {
  name: string;
  title: string;
  action: string;
  ink: string;
}

const labels: Partial<Record<EasterEggType, EffectLabel>> = {
  vanilla_void: { name: '亚空瘴气', title: '正在吞噬网页！', action: '拖动黑洞，点击吸入星屑', ink: '#ddbbff' },
  mariah_magnet: { name: '巴斯提女神', title: 'ビビビッ！！强磁吸扯！', action: '拖动磁极，点击释放电弧', ink: '#59efff' },
  dio_freeze: { name: '气化冷冻法', title: 'WRYYYYYY!!', action: '点按或拖动，在画面上凝结冰晶', ink: '#99efff' },
  wamuu_sandstorm: { name: '风之流法', title: '神砂岚！！', action: '拖动双旋风，点按聚拢风眼', ink: '#88f3ff' },
  kars_ultimate: { name: '究极生物', title: '辉彩滑刀！', action: '拖动光源，点击挥出光刃', ink: '#fff495' },
  jgeil_mirror: { name: '倒吊男', title: '镜面光轨', action: '拖动硬币，改变最后一次折射', ink: '#ffdc60' },
  esidisi_flame: { name: '怪焰王流法', title: '怪焰王大车轮！！', action: '拖动沸血，看艾斯迪斯如何冷静下来', ink: '#ff907e' },
  stroheim_uv: { name: '紫外线照射装置', title: '德意志科学技术世界第一！！', action: '拖动瞄准镜，点击锁定照射', ink: '#9bdfff' },
  hol_horse_bullet: { name: '皇帝', title: '枪比剑更强！', action: '移动手指引导子弹，点击再次开火', ink: '#ffce5b' },
  ndoul_geb: { name: '盖布神', title: '四公里听声水刃！', action: '点按画面制造声响，引导水刃', ink: '#5bdeff' },
  pet_shop_icicles: { name: '荷鲁斯神', title: '极寒冰锥雨！', action: '点击击碎冰锥，滑动扫开冰雨', ink: '#a5efff' },
  enyaba_fog: { name: '正义', title: '浓雾已笼罩全镇！', action: '移动手指驱散雾气，引开骷髅', ink: '#76f7be' },
};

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
    if (!label && activeEgg !== 'alessi_sethan') return;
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
    const marks: {x: number; y: number; born: number}[] = [];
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
          bullet.x = x > W / 2 ? 28 : W - 28;
          bullet.y = .8 * H;
          bulletTrail.length = 0;
          jojoSound.playGunshot();
        } else if (tap && (!prev || now() - prev.born > .18)) {
          if (activeEgg === 'kars_ultimate') jojoSound.playMetallicSlash();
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
    const count = (n: number) => Math.round(n * (window.innerWidth < 600 ? .56 : 1));
    // Seed particles once per activation.
    const bullet = { x: 80, y: window.innerHeight * 0.5, vx: 8, vy: -2 };
    const bulletTrail: { x: number; y: number }[] = [];
    const icicles = Array.from({ length: activeEgg === "pet_shop_icicles" ? 18 : 0 }, (_, i) => ({
      x: (i / 18) * window.innerWidth + Math.random() * 140,
      y: -Math.random() * window.innerHeight,
      len: 75 + Math.random() * 95,
      w: 14 + Math.random() * 14,
      speed: 11 + Math.random() * 10,
    }));

    const stars = Array.from({ length: activeEgg === "vanilla_void" ? count(220) : 0 }, () => ({
      ang: Math.random() * Math.PI * 2,
      rad: 80 + Math.random() * Math.max(window.innerWidth, window.innerHeight) * 0.72,
      spd: 0.018 + Math.random() * 0.04,
      size: 2 + Math.random() * 4.5,
      col: ['#C084FC', '#FFFFFF', '#FF1F7A', '#FFD23F', '#7C3AED'][Math.floor(Math.random() * 5)],
    }));

    const feathers = Array.from({ length: activeEgg === "kars_ultimate" ? count(42) : 0 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: -0.8 + Math.random() * 1.6,
      vy: 1.2 + Math.random() * 2.2,
      rot: Math.random() * Math.PI * 2,
      size: 14 + Math.random() * 20,
    }));

    const shells = Array.from({ length: activeEgg === "stroheim_uv" ? count(38) : 0 }, () => ({
      x: Math.random() * window.innerWidth,
      y: -Math.random() * window.innerHeight,
      vy: 5 + Math.random() * 8,
      vx: (Math.random() - 0.5) * 3,
      rot: Math.random() * Math.PI * 2,
    }));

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

    const steer = ['vanilla_void','mariah_magnet','wamuu_sandstorm','kars_ultimate','stroheim_uv','ndoul_geb','enyaba_fog','esidisi_flame','alessi_sethan'].includes(activeEgg);
    const shard = new Path2D('M-26 -34L28 -18L22 34L-28 22Z');
    const feather = new Path2D('M-30 0Q-16 -17 26 -3L13 -1L21 3L11 3L14 8Q-8 12 -30 0Z');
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

      // 1. VANILLA ICE — CREAM BLACK HOLE ACCRETION DISK & MATTER SWALLOW!
      if (activeEgg === 'vanilla_void') {
        const bgAlpha = Math.min(0.94, t * 0.45);
        ctx.fillStyle = `rgba(4, 1, 10, ${bgAlpha.toFixed(3)})`;
        ctx.fillRect(0, 0, W, H);

        // Spiraling sucked matter particles
        for (const s of stars) {
          s.ang += frames * s.spd * (1 + 240 / Math.max(40, s.rad));
          s.rad -= frames * (3.4 + 320 / Math.max(50, s.rad) + pulse*14);
          if (s.rad < 58) {
            s.rad = Math.max(W, H) * 0.68;
            s.ang = Math.random() * Math.PI * 2;
          }
          const px = cx + Math.cos(s.ang) * s.rad;
          const py = cy + Math.sin(s.ang) * s.rad;
          const tailX = cx + Math.cos(s.ang - 0.14) * (s.rad + 22);
          const tailY = cy + Math.sin(s.ang - 0.14) * (s.rad + 22);
          ctx.strokeStyle = s.col;
          ctx.lineWidth = s.size * 0.7;
          ctx.globalAlpha = Math.min(1, s.rad / 160);
          ctx.beginPath();
          ctx.moveTo(tailX, tailY);
          ctx.lineTo(px, py);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;

        // Glowing Purple-Magenta Accretion Halo
        const haloR = (115 + Math.sin(t * 6) * 8 + pulse*32) * scale;
        const rg = ctx.createRadialGradient(cx, cy, haloR * 0.7, cx, cy, haloR * 2.4);
        rg.addColorStop(0, '#000000');
        rg.addColorStop(0.32, 'rgba(168, 85, 247, 0.92)');
        rg.addColorStop(0.58, 'rgba(255, 31, 122, 0.45)');
        rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(cx, cy, haloR * 2.4, 0, Math.PI * 2);
        ctx.fill();

        // Pitch-Black Event Horizon Sphere
        ctx.fillStyle = '#000000';
        ctx.strokeStyle = '#E9D5FF';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, haloR * 0.86, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // 2. MARIAH — BASTET ELECTRIC ARCS + DRAWN FLYING METAL OBJECTS!
      else if (activeEgg === 'mariah_magnet') {
        // Electric Cyan Magnetic Field Rings
        ctx.translate(cx, cy); ctx.scale(scale, scale); ctx.translate(-cx, -cy);
        for (let r = 1; r <= 4; r++) {
          const rad = ((r * 130 - t * 190) % 520 + 520) % 520;
          ctx.strokeStyle = `rgba(56, 232, 255, ${(1 - rad / 520) * 0.75})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.stroke();
        }
        // High-Voltage Jagged Lightning Arcs snapping to center
        for (let a = 0; a < 8; a++) {
          const ang = (a / 8) * Math.PI * 2 + t * 0.9;
          ctx.strokeStyle = a % 2 === 0 ? '#38E8FF' : '#FF1F7A';
          ctx.lineWidth = 3;
          ctx.shadowColor = '#38E8FF';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          for (let step = 1; step <= 6; step++) {
            const dist = step * (58 + pulse*28);
            const j = Math.sin(a*11 + step*5 + Math.floor(t*15)) * (16 + pulse*21);
            ctx.lineTo(cx + Math.cos(ang) * dist + j, cy + Math.sin(ang) * dist + j);
          }
          ctx.stroke();
        }
        ctx.shadowBlur = 0;

        // Drawn Vector Metallic Bolts / Wrenches / Gears pulled inward!
        for (let i = 0; i < 14; i++) {
          const ang = (i / 14) * Math.PI * 2 + t * 1.4;
          const dist = 120 + ((i * 53 - t * 160) % 360 + 360) % 360;
          const mx = cx + Math.cos(ang) * dist;
          const my = cy + Math.sin(ang) * dist;
          ctx.save();
          ctx.translate(mx, my);
          ctx.rotate(ang + t * 3);
          ctx.fillStyle = '#CBD5E1';
          ctx.strokeStyle = '#000';
          ctx.lineWidth = 2.5;
          if (i % 3 === 0) {
            // Wrench
            ctx.fillRect(-20, -4, 40, 8);
            ctx.strokeRect(-20, -4, 40, 8);
            ctx.beginPath();
            ctx.arc(-20, 0, 10, 0.5, Math.PI * 2 - 0.5);
            ctx.fill();
            ctx.stroke();
          } else if (i % 3 === 1) {
            // Hex Nut
            ctx.beginPath();
            for (let k = 0; k < 6; k++) {
              const ka = (k / 6) * Math.PI * 2;
              const px = Math.cos(ka) * 13;
              const py = Math.sin(ka) * 13;
              if (k === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else {
            // Steel Magnet U-bar
            ctx.fillStyle = '#EF4444';
            ctx.beginPath();
            ctx.moveTo(-14,-15); ctx.lineTo(-14,1); ctx.arc(0,1,14,Math.PI,0,true);
            ctx.lineTo(14,-15); ctx.lineTo(5,-15); ctx.arc(0,1,5,0,Math.PI);
            ctx.lineTo(-5,-15); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#f1f4ff';
            ctx.fillRect(-13,-14,7,7); ctx.fillRect(6,-14,7,7);
          }
          ctx.restore();
        }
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

      // 4. WAMUU — DIVINE SANDSTORM TWIN FLUID CYCLONES!
      else if (activeEgg === 'wamuu_sandstorm') {
        const centers = [
          [cx - W * (.2 - pulse*.19), cy, 1],
          [cx + W * (.2 - pulse*.19), cy, -1],
        ];
        for (const [vx, vy, dir] of centers) {
          for (let ring = 0; ring < 24; ring++) {
            const r = (35 + ring * 11) * scale;
            const sa = t * 6.5 * dir + ring * 0.45;
            ctx.strokeStyle = ring % 2 === 0 ? 'rgba(56, 232, 255, 0.65)' : 'rgba(255, 210, 63, 0.55)';
            ctx.lineWidth = 3 + (ring % 3);
            ctx.beginPath();
            ctx.ellipse(vx, vy + (ring-12)*5*scale, r, r*.80, dir*.45, sa, sa + 1.45);
            ctx.stroke();
          }
        }
      }

      // 5. KARS — ULTIMATE PRISM SUNBEAMS + LIGHT BLADE + DRIFTING WHITE FEATHERS!
      else if (activeEgg === 'kars_ultimate') {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.35);
        const colors = ['#FF1F7A', '#FFD23F', '#00F59B', '#38E8FF', '#A855F7'];
        for (let i = 0; i < 15; i++) {
          ctx.fillStyle = colors[i % colors.length];
          ctx.globalAlpha = 0.14;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          const a0 = (i / 15) * Math.PI * 2;
          ctx.arc(0, 0, Math.max(W, H), a0, a0 + 0.14);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
        ctx.globalAlpha = 1;

        // Luminous drifting white Ultimate Wings feathers
        for (const f of feathers) {
          f.x += frames * (f.vx + Math.sin(t * 2 + f.rot) * .9);
          f.y += frames * f.vy;
          f.rot += frames * .025;
          if (f.y > H + 30) {
            f.y = -30;
            f.x = Math.random() * W;
          }
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rot);
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#FFD23F';
          ctx.lineWidth = 1.5;
          ctx.shadowColor = '#FFFFFF';
          ctx.scale(f.size/30,f.size/30);
          ctx.fill(feather);
          ctx.stroke(feather);
          ctx.beginPath(); ctx.moveTo(-32,1);ctx.lineTo(9,-2);ctx.stroke();
          ctx.restore();
        }
      }

      // 6. J. GEIL — FLOATING MIRROR SHARDS + LASER RICOCHET + GOLD COIN!
      else if (activeEgg === 'jgeil_mirror') {
        const mirrors = [
          [W * 0.14, H * 0.25],
          [W * 0.84, H * 0.18],
          [W * 0.22, H * 0.78],
          [W * 0.82, H * 0.76],
          [W * 0.5, H * 0.16],
          [touched ? dest.x : W * .5, touched ? dest.y : H * .52],
        ];
        // Draw floating mirror shards
        for (const [mx, my] of mirrors) {
          ctx.save();
          ctx.translate(mx, my);
          ctx.rotate(0.35);
          ctx.fillStyle = 'rgba(224, 247, 255, 0.85)';
          ctx.strokeStyle = '#000';
          ctx.lineWidth = 3;
          ctx.scale(scale,scale);ctx.fill(shard);ctx.stroke(shard);
          ctx.clip(shard); ctx.fillStyle = '#ffffff';
          ctx.rotate(.4);ctx.fillRect(-10,-44,10,90);ctx.fillRect(8,-44,3,90);
          ctx.restore();
        }
        // High-speed golden light beam ricocheting between mirrors!
        const phase = (t * 4) % (mirrors.length - 1);
        const segIdx = Math.floor(phase);
        ctx.strokeStyle = '#FFD23F';
        ctx.shadowColor = '#FFD23F';
        ctx.shadowBlur = 18;
        ctx.lineWidth = 6;
        ctx.beginPath();
        for (let i = 0; i <= segIdx + 1; i++) {
          const [mx, my] = mirrors[i];
          if (i === 0) ctx.moveTo(mx, my);
          else if (i===segIdx+1) {
            const [x0,y0]=mirrors[i-1];
            ctx.lineTo(x0+(mx-x0)*(phase-segIdx),y0+(my-y0)*(phase-segIdx));
          } else ctx.lineTo(mx,my);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.lineWidth=2;ctx.strokeStyle='#fffde2';ctx.stroke();
        const [x,y]=mirrors[mirrors.length-1];
        ctx.translate(x,y);ctx.rotate(.24);ctx.scale(.22+.78*Math.abs(Math.cos(4*t)),1);
        ctx.fillStyle='#ffa522';ctx.strokeStyle='#23152a';ctx.lineWidth=3;
        ctx.beginPath();ctx.arc(0,0,26,0,2*Math.PI);ctx.fill();ctx.stroke();
        ctx.strokeStyle='#fff797';ctx.beginPath();ctx.arc(0,0,19,0,2*Math.PI);ctx.stroke();
        ctx.fillStyle='#fff797';ctx.fillRect(-3,-13,6,26);
      }

      // 7. ESIDISI — 500°C BOILING BLOOD -> WATERFALL TEARS!
      else if (activeEgg === 'esidisi_flame') {
        if (t < 1.6) {
          ctx.fillStyle = 'rgba(220, 38, 38, 0.22)';
          ctx.fillRect(0, 0, W, H);
          for (let i = 0; i < 24; i++) {
            const bx = (i * 97 + t * 60 + cx) % W;
            const by = H - ((t * 220 + i * 73) % (H + 80));
            ctx.fillStyle = 'rgba(255, 90, 50, 0.72)';
            ctx.beginPath();
            ctx.arc(bx, by, 10 + (i % 4) * 5, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (t < 4.3) {
          // Twin Comic Crybaby Waterfalls!
          ctx.fillStyle = 'rgba(56, 232, 255, 0.72)';
          for (const wx of [cx - W * .26, cx + W * .26]) {
            ctx.fillRect(wx - 28, 0, 56, H);
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 4;
            for (let k = 0; k < 8; k++) {
              const ly = (t * 620 + k * 120) % H;
              ctx.beginPath();
              ctx.moveTo(wx - 14 + (k % 3) * 14, ly);
              ctx.lineTo(wx - 14 + (k % 3) * 14, ly + 48);
              ctx.stroke();
            }
          }
        }
      }

      // 8. STROHEIM — UV SWEEP LASER + TACTICAL HUD + SHELL CASING RAIN!
      else if (activeEgg === 'stroheim_uv') {
        const beamY = touched ? cy : ((Math.sin(t * 2.4) + 1) * 0.5) * H;
        const lg = ctx.createLinearGradient(0, beamY - 90, 0, beamY + 90);
        lg.addColorStop(0, 'rgba(37, 99, 235, 0)');
        lg.addColorStop(0.5, 'rgba(56, 232, 255, 0.65)');
        lg.addColorStop(1, 'rgba(37, 99, 235, 0)');
        ctx.fillStyle = lg;
        ctx.fillRect(0, beamY - 90, W, 180);

        // Tactical Reticle HUD
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.8);
        ctx.strokeStyle = '#38E8FF';
        ctx.lineWidth = 3;
        ctx.beginPath();
        const radius = (148-77*pulse)*scale;
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        for (let i=0; i<48; i++) {
          const angle=i*Math.PI/24;
          const len=i%12===0 ? 40 : i%3===0 ? 13 : 6;
          ctx.moveTo(Math.cos(angle)*radius,Math.sin(angle)*radius);
          ctx.lineTo(Math.cos(angle)*(radius-len),Math.sin(angle)*(radius-len));
        }
        ctx.stroke();
        ctx.restore();

        // Falling Golden Brass Machine-Gun Shells
        for (const sh of shells) {
          sh.y += frames * sh.vy;
          sh.x += frames * sh.vx;
          sh.rot += frames * .14;
          if (sh.y > H + 20) {
            sh.y = -20;
            sh.x = Math.random() * W;
          }
          ctx.save();
          ctx.translate(sh.x, sh.y);
          ctx.rotate(sh.rot);
          ctx.fillStyle = '#FFD23F';
          ctx.strokeStyle = '#000';
          ctx.lineWidth = 1.5;
          ctx.fillRect(-8, -3, 16, 6);
          ctx.strokeRect(-8, -3, 16, 6);
          ctx.restore();
        }
      }

      // 9. HOL HORSE — THE EMPEROR CURVING TRACKING BULLET (Tracks Mouse/Touch!)
      else if (activeEgg === 'hol_horse_bullet') {
        const tx = pointerRef.current.x;
        const ty = pointerRef.current.y;
        const dx = tx - bullet.x;
        const dy = ty - bullet.y;
        const dist = Math.hypot(dx, dy) || 1;
        const desiredVx = (dx / dist) * 14;
        const desiredVy = (dy / dist) * 14;
        bullet.vx += (desiredVx - bullet.vx) * (1-Math.pow(.9,frames));
        bullet.vy += (desiredVy - bullet.vy) * (1-Math.pow(.9,frames));
        bullet.x += frames*bullet.vx;
        bullet.y += frames*bullet.vy;
        bulletTrail.push({ x: bullet.x, y: bullet.y });
        if (bulletTrail.length > 42) bulletTrail.shift();

        // Target reticle at cursor
        ctx.save();
        ctx.strokeStyle = '#FF1F7A';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(tx, ty, 22 + Math.sin(t * 8) * 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(tx - 30, ty); ctx.lineTo(tx + 30, ty);
        ctx.moveTo(tx, ty - 30); ctx.lineTo(tx, ty + 30);
        ctx.stroke();
        ctx.restore();

        // Golden-Cyan Spiral Energy Ribbon Trail
        if (bulletTrail.length > 2) {
          ctx.save();
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.strokeStyle = 'rgba(56, 224, 255, 0.55)';
          ctx.lineWidth = 12;
          ctx.beginPath();
          bulletTrail.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
          ctx.stroke();
          ctx.strokeStyle = '#FFD23F';
          ctx.lineWidth = 5;
          ctx.stroke();
          ctx.restore();
        }

        // Rotating Emperor Brass Bullet
        const ang = Math.atan2(bullet.vy, bullet.vx);
        ctx.save();
        ctx.translate(bullet.x, bullet.y);
        ctx.rotate(ang);
        ctx.fillStyle = '#FFF099';
        ctx.strokeStyle = '#12101A';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, 22, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(-18, 0, 6, 18, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 10. N'DOUL — GEB DESERT SONAR & HIGH-PRESSURE WATER CLAW SLASH!
      else if (activeEgg === 'ndoul_geb') {
        // Golden Sahara sand horizon haze
        const sandG = ctx.createLinearGradient(0, H * 0.65, 0, H);
        sandG.addColorStop(0, 'rgba(234, 179, 8, 0)');
        sandG.addColorStop(1, 'rgba(217, 119, 6, 0.45)');
        ctx.fillStyle = sandG;
        ctx.fillRect(0, H * 0.65, W, H * 0.35);

        // Expanding Desert Sound-Detection Sonar Rings
        for (let i = 0; i < 4; i++) {
          const r = ((t * 180 + i * 110) % 440) + 20;
          const a = Math.max(0, 1 - r / 460);
          ctx.strokeStyle = `rgba(56, 224, 255, ${(a * 0.7).toFixed(3)})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(cx, H * 0.86, r * 1.4, r * 0.25, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Surging Aquamarine Geb Water-Claw Arc slashing across viewport!
        const sweepX = touched ? cx+Math.sin(t*4)*16 : ((t*420)%(W+300))-150;
        const gGrad = ctx.createLinearGradient(sweepX - 80, H * 0.25, sweepX + 120, H);
        gGrad.addColorStop(0, '#FFFFFF');
        gGrad.addColorStop(0.4, '#42E8FF');
        gGrad.addColorStop(1, '#0284C7');
        ctx.save();
        ctx.fillStyle = gGrad;
        ctx.strokeStyle = '#075985';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(sweepX - 90, H);
        ctx.bezierCurveTo(sweepX - 40, H * 0.62, sweepX + 60, H * 0.48, sweepX + 10, H * 0.28);
        ctx.lineTo(sweepX + 55, H * 0.16);
        ctx.lineTo(sweepX + 42, H * 0.28);
        ctx.lineTo(sweepX + 95, H * 0.20);
        ctx.lineTo(sweepX + 62, H * 0.34);
        ctx.lineTo(sweepX + 110, H * 0.32);
        ctx.lineTo(sweepX + 65, H * 0.42);
        ctx.bezierCurveTo(sweepX + 105, H * 0.64, sweepX + 35, H * 0.84, sweepX + 30, H);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // 11. PET SHOP — HORUS GIANT FACETED ICICLE RAIN & BLIZZARD!
      else if (activeEgg === 'pet_shop_icicles') {
        ctx.fillStyle = 'rgba(14, 116, 178, 0.22)';
        ctx.fillRect(0, 0, W, H);
        for (const ic of icicles) {
          ic.y += ic.speed * frames;
          ic.x += ic.speed * .28 * frames;
          if (marks.some(m => age-m.born<.35 && Math.hypot(ic.x-m.x,ic.y-m.y)<96)) ic.y = H + ic.len + 1;
          if (ic.y > H + ic.len) {
            ic.y = -ic.len - Math.random() * 120;
            ic.x = Math.random() * (W + 200) - 180;
          }
          ctx.save();
          ctx.translate(ic.x, ic.y);
          ctx.rotate(-0.26);
          const ig = ctx.createLinearGradient(-ic.w, 0, ic.w, 0);
          ig.addColorStop(0, '#FFFFFF');
          ig.addColorStop(0.5, '#7DE8FF');
          ig.addColorStop(1, '#0284C7');
          ctx.fillStyle = ig;
          ctx.strokeStyle = '#082F49';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(0, -ic.len * 0.38);
          ctx.lineTo(ic.w, 0);
          ctx.lineTo(0, ic.len * 0.65);
          ctx.lineTo(-ic.w, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }

      // 12. ENYABA — JUSTICE TOXIC VIOLET-EMERALD FOG & CROWNED SKULL!
      else if (activeEgg === 'enyaba_fog') {
        ctx.fillStyle = 'rgba(26, 10, 42, 0.48)';
        ctx.fillRect(0, 0, W, H);
        for (let i = 0; i < 12; i++) {
          const fx = ((i * 210 + t * (28 + (i % 3) * 14)) % (W + 360)) - 180;
          const fy = (i % 2 === 0 ? H * 0.22 : H * 0.78) + Math.sin(t * 1.4 + i) * 45;
          const fr = 150 + (i % 4) * 45;
          const fg = ctx.createRadialGradient(fx, fy, 10, fx, fy, fr);
          fg.addColorStop(0, i % 2 === 0 ? 'rgba(94, 42, 132, 0.58)' : 'rgba(16, 128, 96, 0.52)');
          fg.addColorStop(1, 'rgba(16, 8, 28, 0)');
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(fx, fy, fr, 0, Math.PI * 2);
          ctx.fill();
        }
        // Looming Justice Crowned Fog Skull at center-top!
        ctx.save();
        ctx.translate(cx, cy - 10 + Math.sin(t * 2.2) * 14);
        ctx.scale(scale,scale);
        ctx.globalAlpha = 0.75;
        ctx.fillStyle = '#B4F2D4';
        ctx.strokeStyle = '#12081F';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 74, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillRect(-38, 42, 76, 38);
        ctx.strokeRect(-38, 42, 76, 38);
        // Spiked Gothic Crown
        ctx.fillStyle = '#F5D05A';
        ctx.beginPath();
        ctx.moveTo(-64, -54); ctx.lineTo(-74, -124); ctx.lineTo(-28, -74);
        ctx.lineTo(0, -142); ctx.lineTo(28, -74); ctx.lineTo(74, -124); ctx.lineTo(64, -54);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Glowing emerald eyes
        ctx.fillStyle = '#12081F';
        ctx.beginPath(); ctx.ellipse(-28, -4, 20, 15, 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(28, -4, 20, 15, -0.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#00FF9D';
        ctx.beginPath(); ctx.arc(-28, -4, 7, 0, Math.PI * 2); ctx.moveTo(35,-4);ctx.arc(28, -4, 7, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // 13. ALESSI — SETHAN CREEPING LIVING SHADOW WITH GLOWING EYES!
      else if (activeEgg === 'alessi_sethan') {
        const rise = Math.min(H * 0.42, H * 0.14 + (t * 95));
        ctx.save();
        ctx.fillStyle = 'rgba(10, 6, 20, 0.92)';
        ctx.strokeStyle = '#A855F7';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, H);
        ctx.lineTo(0, H - rise * 0.6);
        for (let x = 0; x <= W; x += 65) {
          const spike = Math.sin(x * 0.02 + t * 4) * 32 + (x % 130 === 0 ? -48 : 0);
          ctx.lineTo(x, H - rise + spike);
        }
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Giant Sinister Glowing Sethan Eyes & Grin inside rising shadow!
        const sy = H - rise * .57 - 18;
        ctx.fillStyle = '#FFF470';
        ctx.beginPath(); ctx.ellipse(cx - 58, sy - 18, 28, 16, 0.24, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx + 58, sy - 18, 28, 16, -0.24, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0D061A';
        ctx.beginPath(); ctx.arc(cx - 52, sy - 18, 7, 0, Math.PI * 2); ctx.moveTo(cx+59,sy-18);ctx.arc(cx + 52, sy - 18, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFF470';
        ctx.beginPath();
        ctx.moveTo(cx - 75, sy + 20);
        ctx.quadraticCurveTo(cx, sy + 72, cx + 75, sy + 20);
        ctx.quadraticCurveTo(cx, sy + 36, cx - 75, sy + 20);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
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
  }, [activeEgg, label]);

  const handleClose = () => {
    if (activeEgg === 'vanilla_void') {
      document.documentElement.classList.remove('void-devouring');
      document.documentElement.classList.add('void-restoring');
      jojoSound.playTimeResume();
    }
    onClose();
  };

  const title = activeEgg==='esidisi_flame'
    ? {boil:'怪焰王大车轮！！',cry:'呜哇哇哇气死我了！！',calm:'呼……冷静下来了！'}[esidisiPhase]
    : voidSwallowed ? '整个网页已被吞入暗黑空间！' : label?.title;
  const commentary = activeEgg === 'speedwagon_commentary';
  return (
    <dialog ref={dialogRef} data-egg={activeEgg}
      className={`legacy-egg ${label ? 'legacy-egg--field' : 'legacy-egg--card'}`}
      aria-label={label?.name ?? '角色彩蛋'}
      onCancel={event => { event.preventDefault(); handleClose(); }}
      style={{'--egg-accent':label?.ink ?? '#ffd23f'} as React.CSSProperties}>
      {(label || activeEgg==='alessi_sethan') && <canvas aria-hidden ref={canvasRef} />}
      {label && (
        <div className="egg-sign" aria-live="polite">
          <span>{label.name}</span>
          <strong key={title}>{title}</strong>
          <p>{label.action}</p>
        </div>
      )}
      {!label && <section className="egg-content">
      {/* D'ARBY INTERACTIVE 3D SOUL POKER CHIPS PSYCHOLOGICAL DUEL */}
      {activeEgg === 'darby_chips' && (
        <div className="flex h-full w-full items-center justify-center">
          {Array.from({ length: 14 }).map((_, i) => (
            <div
              key={i}
              aria-hidden className="egg-chip absolute flex h-16 w-16 items-center justify-center rounded-full border-4 border-black bg-[#FFD23F] font-serif text-xs font-black text-black shadow-[4px_4px_0_#000]"
              style={{
                left: `${7 + ((i * 7.2) % 86)}%`,
                top: `${10 + ((i * 21) % 72)}%`,
                animation: `eggChipSpin ${1.6 + (i % 3) * 0.5}s linear infinite`,
              }}
            >
              SOUL
            </div>
          ))}
          <div className="pointer-events-auto manga-box-lg max-w-md rotate-[-2deg] bg-[#FFF9E8] p-5 text-center text-black">
            <img
              src="./stills/darby_elder_1.webp"
              alt="D'Arby"
              className={`mx-auto mb-3 h-36 w-full border-[3px] border-black object-cover ${raiseCount >= 4 ? 'animate-ora-shake' : ''}`}
            />
            <div className="text-xs font-black tracking-widest text-[#9333EA]">OSIRIS · 终极心理梭哈</div>
            <div className="araki-title mt-1 text-4xl text-[#FFD23F]">
              {raiseCount >= 4 ? 'R-R-R-RAISE?!' : 'GOOD!'}
            </div>
            <p aria-live="polite" className="mt-1.5 text-sm font-black">
              {raiseCount >= 4
                ? '「连你母亲的灵魂都要加注？！达比心理防线彻底崩溃！」'
                : `已加注 ${raiseCount} 枚灵魂筹码 — 继续施压击溃达比！`}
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
              {raiseCount>=4 ? '再赌一轮' : `再加注！ RAISE (×${raiseCount})`}
            </button>
          </div>
        </div>
      )}

      {/* STEELY DAN LIVE THERMAL RECEIPT PRINTER + FIST STAMPS */}
      {activeEgg === 'steely_receipt' && (
        <div className="flex h-full w-full items-center justify-center">
          <div className="pointer-events-auto manga-box-lg relative w-88 rotate-[2deg] egg-paper bg-[#FFFDF6] p-5 font-mono text-black">
            <div className="mb-2 border-b-4 border-dashed border-black pb-2 text-center">
              <div className="text-xl font-black">三页半欧拉 · 实时小票</div>
            </div>
            <div className="space-y-1.5 text-xs font-bold">
              {RECEIPT_LINES.slice(0, receiptStep).map((line, idx) => (
                <div key={idx} className="border-b border-black/10 pb-1">
                  {line}
                </div>
              ))}
            </div>
            {receiptStep >= RECEIPT_LINES.length && (
              <button type="button" className="egg-stamp" data-stamped={stamped}
                onClick={() => { setStamped(true); jojoSound.playCameraFlash(); }}
                disabled={stamped}>
                {stamped ? '欧拉！欠账结清' : '点按盖上欧拉拳印'}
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
              src="./stills/darby_younger_2.webp"
              alt="Terence D'Arby Atum"
              className="mx-auto mb-3 h-36 sm:h-40 w-full border-[3px] border-black object-cover"
            />
            <div className="text-xs font-black tracking-widest text-[#059669]">ATUM · 亚图姆神灵魂问答</div>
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
                  发问 {idx + 1}：{item.q}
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
            <img
              src={thothIdx === 0 ? './stills/boingo_oingo_2.webp' : './stills/boingo_oingo_1.webp'}
              alt="Thoth Manga"
              className="mb-3 h-40 w-full border-[3px] border-black object-cover"
            />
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
              翻阅下一页「托托神」绝对预言！({thothIdx + 1}/{THOTH_PAGES.length})
            </button>
          </div>
        </div>
      )}

      {/* ALESSI — SETHAN SHADOW CHIBI-SHRINK CARD */}
      {activeEgg === 'alessi_sethan' && (
        <div className="flex h-full w-full items-center justify-center p-4">
          <div
            className="pointer-events-auto manga-box-lg bg-[#2E1065] p-5 text-center text-white transition-transform duration-500"
            style={{ transform: alessiShrunk ? 'scale(0.8) rotate(-3deg)' : 'scale(1) rotate(0deg)' }}
          >
            <div className="text-xs font-black tracking-widest text-[#FFF470]">SETHAN · 赛特神暗影幼化</div>
            <div className="araki-title mt-1 text-3xl sm:text-4xl text-[#FFF470]">
              {alessiShrunk ? 'えらいね〜！已幼化至 7 岁！' : '已挣脱赛特神暗影！'}
            </div>
            <p className="mt-1.5 text-xs sm:text-sm font-bold text-purple-200">
              {alessiShrunk
                ? '一旦踩入阿雷西的暗影，短短数秒就会瞬间退化成稚嫩幼童！'
                : '「白金之星哪怕变成小孩也能一拳把你揍飞！」'}
            </p>
            <button
              type="button"
              onClick={() => {
                setAlessiShrunk((v) => !v);
                jojoSound.playHamonCrackle();
              }}
              className="manga-btn mt-3 bg-[#FFD23F] px-5 py-2 text-xs sm:text-sm font-black text-black"
            >
              {alessiShrunk ? '挣脱暗影 · 恢复原本大小！' : '再次踩入赛特神暗影！'}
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
    </dialog>
  );
}
