import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Clock, Dices, Lock, Palette, Search, Sparkles, Volume2, VolumeX, Zap } from 'lucide-react';
import { jojoSound } from './utils/jojoSoundEngine';
import {
  getImmediateCachedUrl,
  preloadAudioUrl,
  preloadAudioUrls,
  preloadCharacterAudio,
} from './utils/audioCache';
import {
  CHARACTERS,
  PART_META,
  type Camp,
  type CharacterEntry,
  type EasterEggType,
  type JojoPart,
} from './data/characters';
import { hasSvgAsset, listDiscoveredSvgIds } from './data/svgRegistry';
import { MangaBackdrop } from './components/MangaBackdrop';
import { CharacterCard } from './components/CharacterCard';
import { SealedTarotCard } from './components/SealedTarotCard';
import { TarotFlipOverlay } from './components/TarotFlipOverlay';
import { CharacterDetailModal } from './components/CharacterDetailModal';
import { TimeStopOverlay, type TimeStopMode } from './components/effects/TimeStopOverlay';
import { OraBarrageOverlay, type OraBurst } from './components/effects/OraBarrageOverlay';
import { HermitRippleOverlay } from './components/effects/HermitRippleOverlay';
import { EmeraldSplashOverlay } from './components/effects/EmeraldSplashOverlay';
import { ChariotSlashOverlay } from './components/effects/ChariotSlashOverlay';
import { CrossfireOverlay } from './components/effects/CrossfireOverlay';
import { HamonRippleOverlay, type HamonWave } from './components/effects/HamonRippleOverlay';
import { ExpandedCharacterEggOverlay } from './components/effects/ExpandedCharacterEggOverlay';

type PartFilter = 'all' | JojoPart | 'sealed' | 'eggs';
type CampFilter = 'all' | Camp;
type PaletteTheme = 'palette-daylight' | 'palette-classic' | 'palette-bizarre' | 'palette-crimson';

const PALETTE_CYCLE: { id: PaletteTheme; label: string; dot: string }[] = [
  { id: 'palette-daylight', label: '象牙昼光（荒木画展）', dot: '#F5B700' },
  { id: 'palette-bizarre', label: '薄荷品红（色彩突变）', dot: '#00D48A' },
  { id: 'palette-crimson', label: '樱绯鎏金（暖色撞击）', dot: '#E6004C' },
  { id: 'palette-classic', label: '暗紫夜战（星尘午夜）', dot: '#9333EA' },
];

export default function App() {
  const [partFilter, setPartFilter] = useState<PartFilter>('all');
  const [campFilter, setCampFilter] = useState<CampFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [paletteIdx, setPaletteIdx] = useState(0); // Default = Bright Daylight Exhibition!
  const [muted, setMuted] = useState(false);

  // 3D Tarot Double-Spin state -> transitions seamlessly into selectedChar Modal!
  const [spinningChar, setSpinningChar] = useState<CharacterEntry | null>(null);
  const [selectedChar, setSelectedChar] = useState<CharacterEntry | null>(null);

  // Audio player ref & live playing/loading state for zero-latency original Japanese voice lines
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playReqSeqRef = useRef(0);
  const [playingVoiceSrc, setPlayingVoiceSrc] = useState<string | null>(null);
  const [loadingVoiceSrc, setLoadingVoiceSrc] = useState<string | null>(null);

  // Warm core high-frequency Time Stop, MUDA & ORA SFX into RAM on first page idle -> 0ms online latency!
  useEffect(() => {
    const id = window.setTimeout(() => {
      preloadAudioUrls([
        './voices/timestop_dio_enter.mp3',
        './voices/timestop_jotaro_enter.mp3',
        './voices/timestop_dio_muda.mp3',
        './voices/jotaro_q2_ora.mp3',
        './voices/dio_q1_zawarudo.mp3',
      ]);
    }, 350);
    return () => window.clearTimeout(id);
  }, []);

  // Unlock Web Audio API on first user tap/key so iOS Safari & desktop browsers play clock ticks & SFX instantly
  useEffect(() => {
    const unlockOnce = () => jojoSound.unlock();
    window.addEventListener('pointerdown', unlockOnce, { once: true, passive: true });
    window.addEventListener('keydown', unlockOnce, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
  }, []);

  // All 19+ Easter Egg States
  const [timeStopMode, setTimeStopMode] = useState<TimeStopMode>(null);
  const [oraBursts, setOraBursts] = useState<OraBurst[]>([]);
  const [oraCombo, setOraCombo] = useState(0);
  const [oraShaking, setOraShaking] = useState(false);
  const [showYareYare, setShowYareYare] = useState(false);
  const [hermitActive, setHermitActive] = useState(false);
  const [emeraldActive, setEmeraldActive] = useState(false);
  const [reroBursts, setReroBursts] = useState<{ id: number; x: number; y: number }[]>([]);
  const [chariotActive, setChariotActive] = useState(false);
  const [crossfireActive, setCrossfireActive] = useState(false);
  const [hamonWaves, setHamonWaves] = useState<HamonWave[]>([]);
  const [bubblesActive, setBubblesActive] = useState(false);
  const [expandedEgg, setExpandedEgg] = useState<EasterEggType | null>(null);

  const discoveredSvgs = useMemo(() => listDiscoveredSvgIds(), []);
  const unlockedCharacters = useMemo(
    () => CHARACTERS.filter((c) => hasSvgAsset(c.svgId)),
    []
  );
  const totalStillsCount = useMemo(
    () => CHARACTERS.reduce((acc, c) => acc + c.animeStills.length, 0),
    []
  );
  const sealedCount = CHARACTERS.length - unlockedCharacters.length;

  // URL Hash Sync (#/char/<id>) — Full-stack shareable deep-link support!
  useEffect(() => {
    const syncFromHash = () => {
      const m = window.location.hash.match(/^#\/char\/([a-z0-9_]+)$/i);
      if (m) {
        const found = unlockedCharacters.find((c) => c.id === m[1]);
        if (found) setSelectedChar(found);
      }
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [unlockedCharacters]);

  const openCharacterDirect = useCallback((char: CharacterEntry) => {
    preloadCharacterAudio(char);
    setSelectedChar(char);
    window.history.replaceState(null, '', `#/char/${char.id}`);
  }, []);

  const stopVoice = useCallback(() => {
    playReqSeqRef.current += 1;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setPlayingVoiceSrc(null);
    setLoadingVoiceSrc(null);
  }, []);

  const closeCharacterModal = useCallback(() => {
    stopVoice();
    setSelectedChar(null);
    if (window.location.hash.startsWith('#/char/')) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, [stopVoice]);

  const playVoice = useCallback(
    (src?: string) => {
      if (muted || !src) {
        stopVoice();
        return;
      }
      const seq = ++playReqSeqRef.current;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current = null;
      }

      const startPlayback = (playableUrl: string) => {
        if (seq !== playReqSeqRef.current) return;
        setLoadingVoiceSrc(null);
        try {
          const audio = new Audio(playableUrl);
          audio.volume = 0.9;
          audioRef.current = audio;
          setPlayingVoiceSrc(src);
          audio.onended = () => setPlayingVoiceSrc((cur) => (cur === src ? null : cur));
          audio.onerror = () => setPlayingVoiceSrc((cur) => (cur === src ? null : cur));
          void audio.play().catch(() => setPlayingVoiceSrc(null));
        } catch {
          setPlayingVoiceSrc(null);
        }
      };

      const cached = getImmediateCachedUrl(src);
      if (cached) {
        startPlayback(cached);
      } else {
        setPlayingVoiceSrc(null);
        setLoadingVoiceSrc(src);
        void preloadAudioUrl(src).then((url) => {
          if (url) startPlayback(url);
          else if (seq === playReqSeqRef.current) setLoadingVoiceSrc(null);
        });
      }
    },
    [muted, stopVoice]
  );

  const filteredCharacters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CHARACTERS.filter((c) => {
      const unlocked = hasSvgAsset(c.svgId);
      if (partFilter === 'sealed') {
        if (unlocked) return false;
      } else if (partFilter === 'eggs') {
        if (!unlocked || !c.easterEgg) return false;
      } else if (partFilter !== 'all' && c.part !== partFilter) {
        return false;
      }
      if (campFilter !== 'all' && c.camp !== campFilter) return false;
      if (q) {
        const hay = `${c.name} ${c.enName} ${c.jpName} ${c.tarotName} ${c.stand?.name ?? ''} ${c.stand?.enName ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [partFilter, campFilter, searchQuery]);

  const resetAllEffects = useCallback(() => {
    setTimeStopMode(null);
    setOraBursts([]);
    setOraCombo(0);
    setOraShaking(false);
    setShowYareYare(false);
    setHermitActive(false);
    setEmeraldActive(false);
    setReroBursts([]);
    setChariotActive(false);
    setCrossfireActive(false);
    setHamonWaves([]);
    setBubblesActive(false);
    setExpandedEgg(null);
    document.documentElement.classList.remove('time-stopped-dio', 'time-stopped-jotaro', 'void-devouring', 'void-restoring', 'magnet-chaos');
  }, []);

  const drawFortuneTarot = useCallback(() => {
    if (unlockedCharacters.length === 0) return;
    const pool = unlockedCharacters.filter((c) => c.id !== selectedChar?.id);
    const pick = pool[Math.floor(Math.random() * pool.length)] ?? unlockedCharacters[0];
    preloadCharacterAudio(pick);
    setSelectedChar(null);
    setSpinningChar(pick);
    const firstVoice = pick.quotes.find((q) => q.voiceSrc)?.voiceSrc;
    if (firstVoice) {
      window.setTimeout(() => playVoice(firstVoice), 860);
    }
  }, [unlockedCharacters, selectedChar, playVoice]);

  const handleOraHit = useCallback((burst: OraBurst, nextCombo: number) => {
    setOraCombo(nextCombo);
    setOraBursts((prev) => [...prev.slice(-14), burst]);
    setOraShaking(true);
    if (nextCombo >= 8) setShowYareYare(true);
    window.setTimeout(() => {
      setOraBursts((prev) => prev.filter((item) => item.id !== burst.id));
    }, 560);
    window.setTimeout(() => setOraShaking(false), 220);
  }, []);

  const handleCherryClick = useCallback((xPct: number, yPct: number) => {
    const item = { id: Date.now() + Math.floor(Math.random() * 10000), x: xPct, y: yPct };
    setReroBursts((prev) => [...prev.slice(-10), item]);
    window.setTimeout(() => {
      setReroBursts((prev) => prev.filter((r) => r.id !== item.id));
    }, 960);
  }, []);

  const handleSpawnHamonWave = useCallback((wave: HamonWave) => {
    setHamonWaves((prev) => [...prev.slice(-8), wave]);
    window.setTimeout(() => {
      setHamonWaves((prev) => prev.filter((w) => w.id !== wave.id));
    }, 1050);
  }, []);

  const navigateUnlocked = useCallback(
    (delta: number) => {
      if (!selectedChar || unlockedCharacters.length === 0) return;
      const idx = unlockedCharacters.findIndex((c) => c.id === selectedChar.id);
      if (idx === -1) return;
      const nextChar = unlockedCharacters[(idx + delta + unlockedCharacters.length) % unlockedCharacters.length];
      openCharacterDirect(nextChar);
    },
    [selectedChar, unlockedCharacters, openCharacterDirect]
  );

  const handleFinishTimeStop = useCallback(() => {
    setTimeStopMode(null);
  }, []);

  const currentPalette = PALETTE_CYCLE[paletteIdx];
  const isDarkTheme = currentPalette.id === 'palette-classic';

  return (
    <div className={`${currentPalette.id} min-h-screen bg-[var(--surface-bg)] text-[var(--ink-primary)]`}>
      <div className="world-freezable relative min-h-screen">
        <MangaBackdrop />

        {/* ================================================================= */}
        {/* BRIGHT ARAKI ART EXHIBITION MASTHEAD (DESKTOP + MOBILE READY!)    */}
        {/* ================================================================= */}
        <header className="relative z-10 border-b-4 border-black bg-[var(--surface-header)] shadow-[0_6px_0_#000]">
          <div className="mx-auto max-w-7xl px-3 py-3.5 sm:px-6 sm:py-5 lg:px-8">
            <div className="flex flex-col gap-3 sm:gap-4 xl:flex-row xl:items-center xl:justify-between">
              {/* Left Editorial Title Block */}
              <div className="min-w-0">
                <div className="mb-1.5 flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <span className="border-2 border-black bg-[#FF1F7A] px-2 py-0.5 text-[10px] sm:text-[11px] font-black tracking-widest text-white shadow-[2px_2px_0_#000]">
                    ARAKI TAROT ARCHIVE · V5
                  </span>
                  <span className="border-2 border-black bg-[#FFD23F] px-2 py-0.5 text-[10px] sm:text-[11px] font-black text-black shadow-[2px_2px_0_#000]">
                    {discoveredSvgs.length} 份矢量 SVG · {totalStillsCount} 张原图 · {unlockedCharacters.length}/{CHARACTERS.length} 塔罗觉醒
                  </span>
                </div>

                <h1 className="araki-title text-[clamp(1.38rem,5.4vw,2.55rem)] sm:whitespace-nowrap italic leading-tight text-white">
                  JOJO 奇妙冒险{' '}
                  <span className="text-[#FFD23F]">塔罗牌荒木图鉴</span>
                </h1>
                <p className="mt-1 text-xs sm:text-sm font-bold text-[var(--ink-muted)]">
                  第三部 38/38 全员觉醒！2:3 复古塔罗牌 3D 翻牌、剧集原图、原声台词、DIO 9秒/承太郎 5秒时停与 26+ 位专属互动彩蛋（全端触屏兼容）。
                </p>
              </div>

              {/* Right Action Controls (Clean 2-Col Grid on Phones, Flex on Desktop!) */}
              <div className="grid shrink-0 grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:items-center sm:gap-2 xl:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setMuted((m) => {
                      const next = !m;
                      jojoSound.setMuted(next);
                      return next;
                    });
                  }}
                  className={`manga-btn inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-[11px] sm:px-3 sm:text-xs font-black ${
                    muted ? 'bg-zinc-200 text-black' : 'bg-[#00F59B] text-black'
                  }`}
                  title="切换原声日语台词与时停音效开关"
                >
                  {muted ? <VolumeX className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> : <Volume2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
                  <span>{muted ? '音效：静音' : '声效：开启'}</span>
                </button>

                <button
                  type="button"
                  onClick={drawFortuneTarot}
                  className="manga-btn inline-flex items-center justify-center gap-1.5 bg-[#0284C7] px-2.5 py-2 text-[11px] sm:px-3.5 sm:text-xs font-black text-white"
                  title="随机抽取今日守护塔罗牌，触发 3D 旋转翻牌并播放原声！"
                >
                  <Dices className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  <span>命运抽牌</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaletteIdx((i) => (i + 1) % PALETTE_CYCLE.length)}
                  className="manga-btn col-span-2 inline-flex items-center justify-center gap-1.5 bg-[#FFD23F] px-3 py-2 text-[11px] sm:col-span-1 sm:px-3.5 sm:text-xs font-black text-black"
                >
                  <Palette className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  <span className="truncate">{currentPalette.label}</span>
                  <span
                    className="h-3 w-3 shrink-0 rounded-full border-2 border-black"
                    style={{ backgroundColor: currentPalette.dot }}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    stopVoice();
                    const dio = unlockedCharacters.find((c) => c.id === 'dio_p3');
                    if (dio) openCharacterDirect(dio);
                    setTimeStopMode('dio');
                  }}
                  className="manga-btn inline-flex items-center justify-center gap-1.5 bg-[#FF1F7A] px-2.5 py-2 text-[11px] sm:px-3.5 sm:text-xs font-black text-white"
                >
                  <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  <span>DIO 9秒时停</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    stopVoice();
                    const jotaro = unlockedCharacters.find((c) => c.id === 'jotaro');
                    if (jotaro) openCharacterDirect(jotaro);
                    setTimeStopMode('jotaro');
                  }}
                  className="manga-btn inline-flex items-center justify-center gap-1.5 bg-[#7C3AED] px-2.5 py-2 text-[11px] sm:px-3.5 sm:text-xs font-black text-white"
                >
                  <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  <span>承太郎 5秒时停</span>
                </button>
              </div>
            </div>

            {/* Filter & Search Bar (Horizontally Scrollable Tabs on Phones!) */}
            <div className="mt-3.5 flex flex-col gap-2.5 border-t-[3px] border-black pt-3 md:flex-row md:items-center md:justify-between">
              <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:gap-2 sm:overflow-visible sm:pb-0">
                {(
                  [
                    { id: 'all', label: `全部塔罗 (${CHARACTERS.length})` },
                    { id: 'eggs', label: `专属彩蛋 (${unlockedCharacters.filter((c) => c.easterEgg).length})` },
                    { id: 3, label: `${PART_META[3].title}` },
                    { id: 2, label: `${PART_META[2].title}` },
                    { id: 1, label: `${PART_META[1].title}` },
                    { id: 4, label: `${PART_META[4].title}` },
                    { id: 'sealed', label: `黑影封印 (${sealedCount})` },
                  ] as { id: PartFilter; label: string }[]
                ).map((tab) => {
                  const active = partFilter === tab.id;
                  return (
                    <button
                      key={String(tab.id)}
                      type="button"
                      onClick={() => setPartFilter(tab.id)}
                      className={`manga-btn inline-flex shrink-0 items-center gap-1.5 px-2.5 py-1.5 text-[11px] sm:px-3 sm:text-xs font-black ${
                        active
                          ? 'bg-[#00C882] text-black'
                          : isDarkTheme
                          ? 'bg-[#251347] text-purple-100 hover:bg-[#381C6B]'
                          : 'bg-white text-[#12091F] hover:bg-[#FFF0B8]'
                      }`}
                    >
                      {tab.id === 'sealed' && <Lock className="h-3.5 w-3.5" />}
                      {tab.id === 'eggs' && <Zap className="h-3.5 w-3.5 fill-current" />}
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex shrink-0 overflow-hidden border-[3px] border-black bg-white shadow-[3px_3px_0_#000]">
                  {(
                    [
                      { id: 'all', label: '全阵营' },
                      { id: 'crusaders', label: '主角团' },
                      { id: 'ally', label: '盟友' },
                      { id: 'villain', label: '宿敌' },
                    ] as { id: CampFilter; label: string }[]
                  ).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCampFilter(c.id)}
                      className={`px-2 py-1.5 text-[11px] sm:px-2.5 sm:text-xs font-black transition-colors ${
                        campFilter === c.id
                          ? 'bg-[#FFD23F] text-black'
                          : 'text-[#12091F] hover:bg-[#F4EAD0]'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>

                <div className="relative min-w-[140px] flex-1 sm:w-52 sm:flex-initial">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-[#7C3AED]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="搜索角色 / 塔罗 / 替身…"
                    className="w-full border-[3px] border-black bg-white py-1.5 pr-3 pl-8 text-xs font-bold text-black placeholder-zinc-500 shadow-[3px_3px_0_#000] focus:border-[#FF1F7A] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* ================================================================= */}
        {/* 2:3 TAROT DECK GALLERY (CRISP 2-COL MOBILE -> 4-COL DESKTOP!)     */}
        {/* ================================================================= */}
        <main className="relative z-10 mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-7 lg:px-8">
          <div className="manga-box mb-4 sm:mb-6 flex flex-wrap items-center justify-between gap-2 bg-[var(--surface-panel)] px-3 py-2 sm:px-4 sm:py-2.5 halftone-card">
            <div className="flex items-center gap-2 text-[11px] font-black sm:text-sm">
              <Sparkles className="h-4 w-4 shrink-0 text-[#FF1F7A]" />
              <span>
                点击任意已觉醒塔罗牌触发 <span className="border border-black bg-[#FFD23F] px-1.5 py-0.5 text-[10px] sm:text-[11px] text-black">3D 旋转翻牌</span> 展开动画原图、台词墙与专属能力彩蛋！
              </span>
            </div>
            <span className="text-[11px] sm:text-xs font-black text-[#7C3AED]">
              当前显示：{filteredCharacters.length} 张塔罗牌
            </span>
          </div>

          {filteredCharacters.length === 0 ? (
            <div className="manga-box mx-auto max-w-md bg-[var(--surface-panel)] p-8 text-center">
              <div className="text-2xl font-black text-[#FF1F7A]">ゴゴゴ……未找到匹配塔罗牌</div>
              <button
                type="button"
                onClick={() => {
                  setPartFilter('all');
                  setCampFilter('all');
                  setSearchQuery('');
                }}
                className="manga-btn mt-4 bg-[#FFD23F] px-4 py-2 text-xs font-black text-black"
              >
                重置全部筛选
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {filteredCharacters.map((char) =>
                hasSvgAsset(char.svgId) ? (
                  <CharacterCard
                    key={char.id}
                    character={char}
                    onSelect={(c) => {
                      preloadCharacterAudio(c);
                      setSpinningChar(c);
                    }}
                  />
                ) : (
                  <SealedTarotCard key={char.id} character={char} />
                )
              )}
            </div>
          )}

          <footer className="manga-box mt-10 bg-[var(--surface-panel)] p-4 text-xs sm:flex sm:items-center sm:justify-between">
            <div>
              <div className="font-black text-[#FF1F7A]">
                无缝扩展机制 · Drop-in SVG Auto-Unlock
              </div>
              <p className="mt-1 font-medium text-[var(--ink-muted)]">
                将新绘制好的矢量文件（如 <code className="border border-black bg-[#FFD23F] px-1 text-black">hol_horse.svg</code>）放入{' '}
                <code className="border border-black bg-white px-1 text-black">src/assets/svg/</code>，系统会自动解除黑影封印并升级为彩绘塔罗牌！
              </p>
            </div>
            <div className="mt-2 shrink-0 font-serif font-black tracking-widest text-[#7C3AED] sm:mt-0">
              TO BE CONTINUED ➡ PART 4
            </div>
          </footer>
        </main>

        {/* 3D Double-Spin Tarot Flip Transition */}
        <TarotFlipOverlay
          character={spinningChar}
          onSpinComplete={(char) => {
            setSpinningChar(null);
            openCharacterDirect(char);
          }}
        />

        {/* Character Double-Page Exhibition Modal */}
        <AnimatePresence>
          {selectedChar && (
            <CharacterDetailModal
              character={selectedChar}
              onClose={closeCharacterModal}
              onPrev={() => navigateUnlocked(-1)}
              onNext={() => navigateUnlocked(1)}
              onPlayVoice={playVoice}
              onStopVoice={stopVoice}
              playingVoiceSrc={playingVoiceSrc}
              loadingVoiceSrc={loadingVoiceSrc}
              onTriggerTimeStop={(mode) => setTimeStopMode(mode)}
              onOraHit={handleOraHit}
              oraCombo={oraCombo}
              oraShaking={oraShaking}
              hermitActive={hermitActive}
              onToggleHermit={() => setHermitActive((v) => !v)}
              emeraldActive={emeraldActive}
              onToggleEmerald={() => setEmeraldActive((v) => !v)}
              onCherryClick={handleCherryClick}
              chariotActive={chariotActive}
              onToggleChariot={() => setChariotActive((v) => !v)}
              crossfireActive={crossfireActive}
              onToggleCrossfire={() => setCrossfireActive((v) => !v)}
              bubblesActive={bubblesActive}
              onToggleBubbles={() => setBubblesActive((v) => !v)}
              onSpawnHamonWave={handleSpawnHamonWave}
              expandedEgg={expandedEgg}
              onToggleExpandedEgg={(egg) =>
                setExpandedEgg((prev) => (prev === egg ? null : egg))
              }
              onResetAllEffects={resetAllEffects}
            />
          )}
        </AnimatePresence>
      </div>

      {/* =================================================================== */}
      {/* FULL-VIEWPORT EASTER EGG OVERLAYS                                   */}
      {/* =================================================================== */}
      <TimeStopOverlay
        mode={timeStopMode}
        muted={muted}
        onFinish={handleFinishTimeStop}
      />

      <OraBarrageOverlay
        bursts={oraBursts}
        combo={oraCombo}
        showYareYare={showYareYare}
        onReset={() => {
          setOraBursts([]);
          setOraCombo(0);
          setOraShaking(false);
          setShowYareYare(false);
        }}
      />

      <HermitRippleOverlay active={hermitActive} onClose={() => setHermitActive(false)} />

      <EmeraldSplashOverlay
        active={emeraldActive}
        reroBursts={reroBursts}
        onClose={() => setEmeraldActive(false)}
      />

      <ChariotSlashOverlay active={chariotActive} onClose={() => setChariotActive(false)} />

      <CrossfireOverlay active={crossfireActive} onClose={() => setCrossfireActive(false)} />

      <HamonRippleOverlay
        waves={hamonWaves}
        bubblesActive={bubblesActive}
        onCloseBubbles={() => setBubblesActive(false)}
        onBubblePopped={(x, y) =>
          handleSpawnHamonWave({ id: Date.now() + Math.random(), x, y })
        }
      />

      <ExpandedCharacterEggOverlay
        activeEgg={expandedEgg}
        onPlayVoice={playVoice}
        onClose={() => setExpandedEgg(null)}
      />
    </div>
  );
}
