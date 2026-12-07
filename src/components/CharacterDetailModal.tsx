import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coffee,
  Film,
  Flame,
  Maximize2,
  Palette,
  RotateCcw,
  Share2,
  Sparkles,
  Swords,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import type { AnimeStill, CharacterEntry, EasterEggType } from '../data/characters';
import { getSvgMarkup } from '../data/svgRegistry';
import { StandRadarChart } from './StandRadarChart';
import { HamonSkillPanel } from './HamonSkillPanel';
import { ToBeContinuedArrow } from './ToBeContinuedArrow';
import { SandFoolOverlay } from './effects/SandFoolOverlay';
import type { OraBurst } from './effects/OraBarrageOverlay';
import type { HamonWave } from './effects/HamonRippleOverlay';
import type { TimeStopMode } from './effects/TimeStopOverlay';
import { jojoSound } from '../utils/jojoSoundEngine';

interface CharacterDetailModalProps {
  character: CharacterEntry;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onPlayVoice: (src?: string) => void;
  onStopVoice: () => void;
  playingVoiceSrc: string | null;
  loadingVoiceSrc?: string | null;
  onTriggerTimeStop: (mode: TimeStopMode) => void;
  onOraHit: (burst: OraBurst, nextCombo: number) => void;
  oraCombo: number;
  oraShaking: boolean;
  hermitActive: boolean;
  onToggleHermit: () => void;
  emeraldActive: boolean;
  onToggleEmerald: () => void;
  onCherryClick: (xPct: number, yPct: number) => void;
  chariotActive: boolean;
  onToggleChariot: () => void;
  crossfireActive: boolean;
  onToggleCrossfire: () => void;
  bubblesActive: boolean;
  onToggleBubbles: () => void;
  onSpawnHamonWave: (wave: HamonWave) => void;
  expandedEgg: EasterEggType | null;
  onToggleExpandedEgg: (egg: EasterEggType) => void;
  onResetAllEffects: () => void;
}

type StageMode = 'user' | 'stand' | 'duo';

export const CharacterDetailModal: React.FC<CharacterDetailModalProps> = ({
  character,
  onClose,
  onPrev,
  onNext,
  onPlayVoice,
  onStopVoice,
  playingVoiceSrc,
  loadingVoiceSrc,
  onTriggerTimeStop,
  onOraHit,
  oraCombo,
  oraShaking,
  hermitActive,
  onToggleHermit,
  emeraldActive,
  onToggleEmerald,
  onCherryClick,
  chariotActive,
  onToggleChariot,
  crossfireActive,
  onToggleCrossfire,
  bubblesActive,
  onToggleBubbles,
  onSpawnHamonWave,
  expandedEgg,
  onToggleExpandedEgg,
  onResetAllEffects,
}) => {
  const [stageMode, setStageMode] = useState<StageMode>('user');
  const [localShift, setLocalShift] = useState(false);
  const [sandActive, setSandActive] = useState(false);
  const [reroCount, setReroCount] = useState(0);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [lightboxStill, setLightboxStill] = useState<AnimeStill | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const holdTimerRef = useRef<number | null>(null);
  const prevCharIdRef = useRef<string>(character.id);

  const userSvg = getSvgMarkup(character.svgId);
  const secondarySvgId = character.stand?.standSvgId ?? character.altSvgId;
  const secondarySvg = getSvgMarkup(secondarySvgId);
  const secondaryLabel = character.stand?.standSvgId
    ? `替身 · ${character.stand.name}`
    : character.altFormLabel ?? '第二形态';

  useEffect(() => {
    setStageMode(secondarySvg ? 'duo' : 'user');
    setLocalShift(false);
    setSandActive(false);
    setReroCount(0);
    setQuoteIdx(0);
    setLightboxStill(null);
    if (prevCharIdRef.current !== character.id) {
      prevCharIdRef.current = character.id;
      onStopVoice();
      onResetAllEffects();
    }
  }, [character.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxStill) {
          setLightboxStill(null);
        } else {
          onResetAllEffects();
          onClose();
        }
      } else if (e.key === 'ArrowLeft' && !lightboxStill) {
        onPrev();
      } else if (e.key === 'ArrowRight' && !lightboxStill) {
        onNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, onPrev, onNext, onResetAllEffects, lightboxStill]);

  const fireOraAt = useCallback(
    (clientX?: number, clientY?: number) => {
      const words = ['オラオラオラ!!', 'ORA!!', 'オラァッ!', '欧拉欧拉!!'];
      const xPct =
        clientX !== undefined ? (clientX / window.innerWidth) * 100 : 22 + Math.random() * 52;
      const yPct =
        clientY !== undefined ? (clientY / window.innerHeight) * 100 : 22 + Math.random() * 52;
      const nextCombo = oraCombo + 1;
      if (nextCombo === 1 || nextCombo % 6 === 0) onPlayVoice('./voices/jotaro_q2_ora.mp3');
      onOraHit(
        {
          id: Date.now() + Math.floor(Math.random() * 10000),
          x: xPct,
          y: yPct,
          text: words[nextCombo % words.length],
          angle: -18 + Math.random() * 36,
          scale: 0.9 + Math.random() * 0.45,
        },
        nextCombo
      );
    },
    [oraCombo, onOraHit, onPlayVoice]
  );

  const runEgg = (egg?: EasterEggType, voiceSrc?: string) => {
    if (!egg) return;
    if (egg === 'dio_timestop') {
      onStopVoice();
      onTriggerTimeStop('dio');
      return;
    }
    if (egg === 'jotaro_timestop') {
      onStopVoice();
      onTriggerTimeStop('jotaro');
      return;
    }
    if (voiceSrc) onPlayVoice(voiceSrc);
    if (egg === 'jotaro_ora') {
      fireOraAt();
    } else if (egg === 'old_joseph_hermit') {
      onToggleHermit();
    } else if (egg === 'kakyoin_emerald') {
      onToggleEmerald();
    } else if (egg === 'polnareff_chariot') {
      jojoSound.playMetallicSlash();
      onToggleChariot();
    } else if (egg === 'avdol_crossfire') {
      onToggleCrossfire();
    } else if (egg === 'iggy_sand') {
      setSandActive(true);
    } else if (egg === 'caesar_bubbles') {
      jojoSound.playHamonCrackle();
      onToggleBubbles();
      onSpawnHamonWave({ id: Date.now(), x: window.innerWidth * 0.34, y: window.innerHeight * 0.48 });
    } else if (egg === 'hamon_ripple') {
      jojoSound.playHamonCrackle();
      onSpawnHamonWave({ id: Date.now(), x: window.innerWidth * 0.34, y: window.innerHeight * 0.48 });
    } else {
      if (egg === 'kars_ultimate' && secondarySvg) {
        setStageMode('stand');
      }
      onToggleExpandedEgg(egg);
    }
  };

  const handlePortraitClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const egg = character.easterEgg?.type;
    if (egg === 'jotaro_ora') {
      fireOraAt(e.clientX, e.clientY);
    } else if (egg === 'hamon_ripple' || egg === 'caesar_bubbles') {
      onSpawnHamonWave({ id: Date.now() + Math.random(), x: e.clientX, y: e.clientY });
    }
  };

  const handlePortraitMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const egg = character.easterEgg?.type;
    if (egg === 'hamon_ripple' || egg === 'caesar_bubbles') {
      const cx = e.clientX;
      const cy = e.clientY;
      holdTimerRef.current = window.setInterval(() => {
        onSpawnHamonWave({
          id: Date.now() + Math.random(),
          x: cx + (Math.random() - 0.5) * 40,
          y: cy + (Math.random() - 0.5) * 40,
        });
      }, 280);
    }
  };

  const handlePortraitTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    const egg = character.easterEgg?.type;
    if (egg === 'jotaro_ora') {
      fireOraAt(touch.clientX, touch.clientY);
    } else if (egg === 'hamon_ripple' || egg === 'caesar_bubbles') {
      const cx = touch.clientX;
      const cy = touch.clientY;
      onSpawnHamonWave({ id: Date.now() + Math.random(), x: cx, y: cy });
      holdTimerRef.current = window.setInterval(() => {
        onSpawnHamonWave({
          id: Date.now() + Math.random(),
          x: cx + (Math.random() - 0.5) * 40,
          y: cy + (Math.random() - 0.5) * 40,
        });
      }, 280);
    }
  };

  const clearHold = () => {
    if (holdTimerRef.current !== null) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const activeQuote = character.quotes[quoteIdx] ?? { zh: character.quote, jp: character.quoteJp };
  const isPrimaryActive =
    (character.easterEgg?.type === 'old_joseph_hermit' && hermitActive) ||
    (character.easterEgg?.type === 'kakyoin_emerald' && emeraldActive) ||
    (character.easterEgg?.type === 'polnareff_chariot' && chariotActive) ||
    (character.easterEgg?.type === 'avdol_crossfire' && crossfireActive) ||
    (character.easterEgg?.type === 'caesar_bubbles' && bubblesActive) ||
    (character.easterEgg?.type === 'iggy_sand' && sandActive) ||
    (character.easterEgg?.type !== undefined && expandedEgg === character.easterEgg.type);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-1.5 sm:p-5 backdrop-blur-[3px]"
      onClick={() => {
        onResetAllEffects();
        onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, rotate: -1 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.22 }}
        onClick={(e) => e.stopPropagation()}
        className={`manga-box-lg relative flex max-h-[95dvh] w-full max-w-6xl flex-col overflow-hidden bg-[#FFFDF6] text-[#12091F] ${
          oraShaking ? 'animate-ora-shake' : ''
        }`}
      >
        {/* Top Sunlit Exhibition Spread Header (Pinned on Desktop & Mobile) */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-b-4 border-black bg-[#160B2A] px-3 py-2 text-white sm:px-6 sm:py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="border-2 border-black bg-[#FFD23F] px-2.5 py-0.5 font-serif text-xs font-black tracking-widest text-black shadow-[2px_2px_0_#000]">
              {character.tarotNumeral} · {character.tarotName}
            </span>
            <span
              className="border-2 border-black px-2.5 py-0.5 text-xs font-black text-white shadow-[2px_2px_0_#000]"
              style={{ backgroundColor: character.accentColor }}
            >
              PART {character.part} · {character.partTitle}
            </span>
            <span className="hidden text-xs font-bold text-purple-200 sm:inline">
              {character.campLabel}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => {
                const url = `${window.location.origin}${window.location.pathname}#/char/${character.id}`;
                if (navigator.clipboard?.writeText) {
                  void navigator.clipboard.writeText(url).catch(() => {});
                }
                setCopiedLink(true);
                window.setTimeout(() => setCopiedLink(false), 1800);
              }}
              title="复制此角色直达链接"
              className={`manga-btn inline-flex items-center gap-1 px-2.5 py-1 text-xs font-black ${
                copiedLink ? 'bg-[#00F59B] text-black' : 'bg-[#FFFDF6] text-black'
              }`}
            >
              {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{copiedLink ? '已复制链接!' : '分享'}</span>
            </button>
            <button
              type="button"
              onClick={() => setLocalShift((v) => !v)}
              className={`manga-btn inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 text-xs font-black ${
                localShift ? 'bg-[#00F59B] text-black' : 'bg-[#FFD23F] text-black'
              }`}
            >
              <Palette className="h-3.5 w-3.5" />
              {localShift ? '荒木变色：开启' : '配色突变'}
            </button>
            <button
              type="button"
              onClick={onPrev}
              className="manga-btn bg-white p-1.5 text-black hover:bg-[#FFD23F]"
              title="上一张塔罗牌 (←)"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onNext}
              className="manga-btn bg-white p-1.5 text-black hover:bg-[#FFD23F]"
              title="下一张塔罗牌 (→)"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                onResetAllEffects();
                onClose();
              }}
              className="manga-btn bg-[#FF1F7A] p-1.5 text-white hover:bg-white hover:text-black"
              title="关闭档案 (ESC)"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Main Bright Double-Page Manga Spread */}
        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[0.88fr_1.22fr] lg:overflow-hidden">
          {/* LEFT PAGE: Bright Sunlit Tarot Vector Portrait Stage + Easter Egg Controls */}
          <div
            className="relative flex flex-col justify-between border-b-4 border-black p-4 sm:p-5 lg:overflow-y-auto lg:border-r-4 lg:border-b-0 halftone-card"
            style={{
              background: `radial-gradient(circle at 50% 42%, #FFFFFF 0%, ${character.cardTint} 68%, ${character.accentColor}44 100%)`,
              filter: localShift ? character.paletteShiftFilter : 'none',
            }}
          >
            <div className="manga-speedlines pointer-events-none absolute inset-0 opacity-65" />

            <div
              className="katakana-glyph animate-menacing pointer-events-none absolute top-4 left-4 text-3xl opacity-85"
              style={{ color: character.accentColor, writingMode: 'vertical-rl' }}
            >
              {character.katakana}
            </div>

            {secondarySvg && (
              <div className="relative z-20 mb-2 flex flex-wrap justify-end gap-1.5">
                {(['duo', 'user', 'stand'] as StageMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setStageMode(m)}
                    className={`border-2 border-black px-2.5 py-1 text-xs font-black shadow-[2px_2px_0_#000] transition-colors ${
                      stageMode === m
                        ? 'bg-[#FFD23F] text-black'
                        : 'bg-white text-black hover:bg-[#EDE4FF]'
                    }`}
                  >
                    {m === 'duo' ? '本体＋替身' : m === 'user' ? '仅本体' : secondaryLabel}
                  </button>
                ))}
              </div>
            )}

            {/* Central Portrait SVG Container (Desktop Click + Mobile Touch Ready!) */}
            <div
              onClick={handlePortraitClick}
              onMouseDown={handlePortraitMouseDown}
              onMouseUp={clearHold}
              onMouseLeave={clearHold}
              onTouchStart={handlePortraitTouchStart}
              onTouchEnd={clearHold}
              onTouchCancel={clearHold}
              className={`relative z-10 flex min-h-[260px] flex-1 items-center justify-center sm:min-h-[380px] ${
                character.easterEgg?.type === 'jotaro_ora' ||
                character.easterEgg?.type === 'hamon_ripple' ||
                character.easterEgg?.type === 'caesar_bubbles'
                  ? 'cursor-pointer'
                  : ''
              }`}
            >
              {character.id === 'iggy' && (
                <SandFoolOverlay
                  active={sandActive}
                  onComplete={() => {
                    setSandActive(false);
                    setStageMode((prev) => (prev === 'stand' ? 'duo' : 'stand'));
                  }}
                />
              )}

              {/* Polnareff 3x Armor-Off High-Speed Translucent Afterimages */}
              {chariotActive && userSvg && (
                <>
                  {[-64, -32, 42].map((offset, idx) => (
                    <div
                      key={idx}
                      className="jojo-svg-host pointer-events-none absolute h-[320px] w-[240px] sm:h-[370px] sm:w-[270px]"
                      style={{
                        transform: `translateX(${offset}px)`,
                        opacity: 0.44 - idx * 0.08,
                        filter: 'hue-rotate(150deg) brightness(1.4) drop-shadow(0 0 10px #0284C7)',
                        animation: `afterimageJitter ${0.14 + idx * 0.04}s linear infinite`,
                      }}
                      dangerouslySetInnerHTML={{ __html: userSvg }}
                    />
                  ))}
                  <style>{`@keyframes afterimageJitter { 0%,100%{margin-left:-8px} 50%{margin-left:10px} }`}</style>
                </>
              )}

              {secondarySvg && (stageMode === 'stand' || stageMode === 'duo') && (
                <div
                  className={`jojo-svg-host animate-hero-breath transition-all duration-300 ${
                    stageMode === 'duo'
                      ? 'absolute right-2 bottom-2 h-[285px] w-[225px] sm:h-[340px] sm:w-[265px] opacity-90'
                      : 'relative h-[325px] w-[275px] sm:h-[385px] sm:w-[320px]'
                  }`}
                  style={{
                    filter: `drop-shadow(0 0 14px ${character.accentColor}) drop-shadow(5px 5px 0 rgba(0,0,0,0.75))`,
                    opacity: sandActive ? 0.14 : undefined,
                    animationDelay: '0.45s',
                  }}
                  dangerouslySetInnerHTML={{ __html: secondarySvg }}
                />
              )}

              {userSvg && (stageMode === 'user' || stageMode === 'duo') && (
                <div
                  className={`jojo-svg-host animate-hero-breath relative z-10 transition-all duration-300 ${
                    stageMode === 'duo'
                      ? '-translate-x-10 h-[310px] w-[235px] sm:h-[370px] sm:w-[270px]'
                      : 'h-[325px] w-[265px] sm:h-[385px] sm:w-[310px]'
                  }`}
                  style={{
                    filter: sandActive
                      ? 'blur(5px) sepia(0.9)'
                      : 'drop-shadow(6px 6px 0 rgba(0,0,0,0.78))',
                    opacity: sandActive ? 0.12 : 1,
                  }}
                  dangerouslySetInnerHTML={{ __html: userSvg }}
                />
              )}

              {/* Kakyoin Secret Cherry Button (Plays REAL Original Anime Rero-Rero MP3!) */}
              {character.id === 'kakyoin' && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setReroCount((c) => c + 1);
                    jojoSound.playBubblePop();
                    onCherryClick(
                      (e.clientX / window.innerWidth) * 100,
                      (e.clientY / window.innerHeight) * 100
                    );
                  }}
                  className="manga-btn absolute right-2 bottom-2 z-30 flex items-center gap-1.5 bg-[#FF1F7A] px-2.5 py-1.5 text-xs font-black text-white hover:scale-110"
                >
                  <span className="text-base leading-none">🍒</span>
                  <span>{reroCount > 0 ? `レロ×${reroCount}` : '隐藏樱桃'}</span>
                </button>
              )}

              {/* Iggy Secret Coffee Gum Icon */}
              {character.id === 'iggy' && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSandActive(true);
                  }}
                  className="manga-btn absolute right-2 bottom-2 z-30 flex items-center gap-1.5 bg-[#F5B700] px-3 py-1.5 text-xs font-black text-black"
                >
                  <Coffee className="h-4 w-4" />
                  <span>咖啡口香糖</span>
                </button>
              )}
            </div>

            {/* Easter Egg Action Panel (Supports Primary + Secondary Egg like Jotaro 5s Time Stop!) */}
            {(character.easterEgg || character.secondaryEgg) && (
              <div className="relative z-20 mt-3 border-[3px] border-black bg-[#FFF9E8] p-3 shadow-[5px_5px_0_#000]">
                <div className="flex flex-wrap items-center gap-2">
                  {character.easterEgg && (
                    <button
                      type="button"
                      onClick={() => runEgg(character.easterEgg?.type, character.easterEgg?.voiceSrc)}
                      className="manga-btn inline-flex flex-1 items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-black text-white"
                      style={{
                        backgroundColor: isPrimaryActive ? '#00B876' : character.accentColor,
                      }}
                    >
                      {character.easterEgg.type === 'polnareff_chariot' ? (
                        <Swords className="h-4 w-4" />
                      ) : character.easterEgg.type === 'avdol_crossfire' ? (
                        <Flame className="h-4 w-4" />
                      ) : character.easterEgg.type === 'iggy_sand' ? (
                        <Coffee className="h-4 w-4" />
                      ) : character.easterEgg.type === 'dio_timestop' ? (
                        <Clock className="h-4 w-4" />
                      ) : (
                        <Zap className="h-4 w-4 fill-white" />
                      )}
                      <span>{character.easterEgg.buttonLabel}</span>
                    </button>
                  )}

                  {character.secondaryEgg && (
                    <button
                      type="button"
                      onClick={() => runEgg(character.secondaryEgg?.type, character.secondaryEgg?.voiceSrc)}
                      className="manga-btn inline-flex items-center justify-center gap-1.5 bg-[#160B2A] px-3.5 py-2.5 text-xs sm:text-sm font-black text-[#FFD23F]"
                    >
                      <Clock className="h-4 w-4" />
                      <span>{character.secondaryEgg.buttonLabel}</span>
                    </button>
                  )}

                  {isPrimaryActive && (
                    <button
                      type="button"
                      onClick={() => {
                        setSandActive(false);
                        onResetAllEffects();
                      }}
                      className="manga-btn inline-flex items-center gap-1 bg-[#FFD23F] px-3 py-2.5 text-xs font-black text-black"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      重置
                    </button>
                  )}
                </div>
                {character.easterEgg && (
                  <p className="mt-2 text-xs font-bold text-[#4B3963]">
                    ★ 彩蛋提示：{character.easterEgg.hint}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* RIGHT PAGE: Name, Multi-Quote Wall + Voice, HD Anime Stills, Bio, Stand Radar / Hamon */}
          <div className="flex flex-col justify-between bg-[#FFFDF6] p-5 sm:p-6 lg:overflow-y-auto">
            <div className="space-y-4">
              {/* Nameplate */}
              <div className="border-b-[3px] border-black pb-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-[#12091F]">
                    {character.name}
                  </h2>
                  <span className="text-sm font-black tracking-widest text-[#7C3AED]">
                    {character.jpName}
                  </span>
                </div>
                <div className="mt-0.5 text-xs font-black tracking-[0.2em] text-[#FF1F7A]">
                  {character.enName}
                </div>
              </div>

              {/* Iconic Multi-Quote Wall with 1-to-1 Verified Original Japanese Voice Playback! */}
              <div className="manga-box bg-[#FFD23F] p-3.5 text-black">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-black tracking-widest text-[#5E0A35]">
                      原剧对应台词（{quoteIdx + 1} / {character.quotes.length}）
                    </span>
                    {character.quotes.length > 1 && (
                      <div className="flex items-center gap-1">
                        {character.quotes.map((q, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              onStopVoice();
                              setQuoteIdx(idx);
                              if (q.voiceSrc) onPlayVoice(q.voiceSrc);
                            }}
                            title={q.voiceSrc ? `切换并播放第 ${idx + 1} 句原声` : `切换至第 ${idx + 1} 句台词`}
                            className={`h-5 min-w-5 border-2 border-black px-1 text-[10px] font-black transition-colors ${
                              idx === quoteIdx
                                ? 'bg-[#160B2A] text-[#FFD23F]'
                                : 'bg-white text-black hover:bg-[#00F59B]'
                            }`}
                          >
                            {idx + 1}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {activeQuote.voiceSrc ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (playingVoiceSrc === activeQuote.voiceSrc) {
                            onStopVoice();
                          } else {
                            onPlayVoice(activeQuote.voiceSrc);
                          }
                        }}
                        className={`inline-flex items-center gap-1 border-2 border-black px-2.5 py-0.5 text-[11px] font-black shadow-[2px_2px_0_#000] transition-colors ${
                          playingVoiceSrc === activeQuote.voiceSrc
                            ? 'bg-[#FF1F7A] text-white'
                            : loadingVoiceSrc === activeQuote.voiceSrc
                            ? 'bg-amber-200 text-black'
                            : 'bg-[#00F59B] text-black hover:bg-white'
                        }`}
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        {loadingVoiceSrc === activeQuote.voiceSrc
                          ? '缓冲中…'
                          : playingVoiceSrc === activeQuote.voiceSrc
                          ? '播放中…点击停止'
                          : '播放对应原声'}
                      </button>
                    ) : (
                      <span className="border border-black/40 bg-black/10 px-2 py-0.5 text-[10px] font-bold text-[#5E0A35]">
                        文字台词
                      </span>
                    )}
                    {character.quotes.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          onStopVoice();
                          const next = (quoteIdx + 1) % character.quotes.length;
                          setQuoteIdx(next);
                          const nextQ = character.quotes[next];
                          if (nextQ?.voiceSrc) onPlayVoice(nextQ.voiceSrc);
                        }}
                        className="border-2 border-black bg-white px-2.5 py-0.5 text-[11px] font-black text-black shadow-[2px_2px_0_#000] hover:bg-[#160B2A] hover:text-white"
                      >
                        换一句并播原声 ↻
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-base font-black leading-snug">「{activeQuote.zh}」</p>
                <p className="mt-1 text-xs font-bold text-[#5E0A35]">{activeQuote.jp}</p>
              </div>

              {/* Real HD Anime Original Stills Gallery (Click to Enlarge!) */}
              {character.animeStills.length > 0 && (
                <div className="manga-box bg-[#FFF9E8] p-3.5">
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-black tracking-widest text-[#FF1F7A]">
                      <Film className="h-4 w-4" />
                      <span>动画原图 · 经典名场面剧照（点击放大）</span>
                    </div>
                    <span className="text-[11px] font-bold text-[#523F6B]">
                      提取自原版高清动画
                    </span>
                  </div>
                  <div className={`grid gap-3 ${character.animeStills.length > 1 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}>
                    {character.animeStills.map((st, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setLightboxStill(st)}
                        className="group relative overflow-hidden border-[3px] border-black bg-black text-left shadow-[4px_4px_0_#000] transition-transform hover:-translate-y-0.5"
                      >
                        <div className="relative aspect-video w-full overflow-hidden">
                          <img
                            src={st.src}
                            alt={st.caption}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          <span className="absolute top-1.5 left-1.5 border border-black bg-[#FFD23F] px-1.5 py-0.5 text-[10px] font-black text-black">
                            {st.episode}
                          </span>
                          <span className="absolute right-1.5 bottom-1.5 border border-black bg-black/80 p-1 text-white opacity-85 group-hover:bg-[#FF1F7A]">
                            <Maximize2 className="h-3 w-3" />
                          </span>
                        </div>
                        <div className="bg-white px-2.5 py-1.5 text-xs font-bold text-[#12091F]">
                          {st.caption}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Biography & Iconic Scenes */}
              <div className="manga-box bg-white p-4">
                <div className="mb-1.5 flex items-center gap-1.5 text-xs font-black tracking-widest text-[#059669]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>人物生平与名场面档案</span>
                </div>
                <p className="text-sm leading-relaxed text-[#2C1E40]">{character.bio}</p>
                <ul className="mt-3 space-y-1.5 border-t-2 border-black/15 pt-2.5">
                  {character.famousScenes.map((scene, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs font-medium leading-relaxed text-[#2C1E40]">
                      <span
                        className="mt-1 inline-block h-2.5 w-2.5 shrink-0 rotate-45 border border-black"
                        style={{ backgroundColor: character.accentColor }}
                      />
                      <span>{scene}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Stand 6-Axis Radar OR Hamon Techniques */}
              {character.stand && (
                <div
                  onClick={() => {
                    if (character.id === 'dio_p3') {
                      onPlayVoice('./voices/dio_q1_zawarudo.mp3');
                      onTriggerTimeStop('dio');
                    } else if (character.id === 'jotaro') {
                      onTriggerTimeStop('jotaro');
                    }
                  }}
                  className={character.id === 'dio_p3' || character.id === 'jotaro' ? 'cursor-pointer' : ''}
                  title={
                    character.id === 'dio_p3'
                      ? '点击替身面板触发 DIO 9秒时停！'
                      : character.id === 'jotaro'
                      ? '点击替身面板触发白金之星 5秒时停！'
                      : undefined
                  }
                >
                  <StandRadarChart stand={character.stand} accentColor={character.accentColor} />
                </div>
              )}

              {character.hamonOrMode && <HamonSkillPanel profile={character.hamonOrMode} />}
            </div>

            {/* Bottom To Be Continued Return Bar */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t-[3px] border-black pt-4">
              <span className="text-xs font-bold text-[#523F6B]">
                快捷键：← / → 切换塔罗牌 · ESC 返回图鉴
              </span>
              <ToBeContinuedArrow
                label="返回图鉴 · Back"
                onClick={() => {
                  onResetAllEffects();
                  onClose();
                }}
              />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Fullscreen HD Anime Still Lightbox */}
      {lightboxStill && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/88 p-4"
          onClick={(e) => {
            e.stopPropagation();
            setLightboxStill(null);
          }}
        >
          <div
            className="manga-box-lg max-w-4xl overflow-hidden bg-[#FFF9E8] p-3 text-black"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={lightboxStill.src}
              alt={lightboxStill.caption}
              className="max-h-[74vh] w-full border-[3px] border-black object-contain bg-black"
            />
            <div className="mt-3 flex items-center justify-between gap-3">
              <div>
                <span className="border-2 border-black bg-[#FFD23F] px-2 py-0.5 text-xs font-black">
                  {lightboxStill.episode}
                </span>
                <span className="ml-2 text-sm font-black">{lightboxStill.caption}</span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxStill(null)}
                className="manga-btn bg-[#FF1F7A] px-3 py-1 text-xs font-black text-white"
              >
                关闭剧照
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
