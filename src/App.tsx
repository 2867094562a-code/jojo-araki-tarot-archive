import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { Dices, Palette, Search, Volume2, VolumeX } from 'lucide-react';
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
import { getSvgUrl, hasSvgAsset, listDiscoveredSvgIds } from './data/svgRegistry';
import './archive.css'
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

type PartFilter = 'all' | JojoPart;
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
    const q = searchQuery.trim().toLowerCase().replace(/[·\s-]+/g,'');
    return CHARACTERS.filter((c) => {
      if (partFilter !== 'all' && c.part !== partFilter) return false;
      if (campFilter !== 'all' && c.camp !== campFilter) return false;
      if (q) {
        const hay = `${c.name} ${c.enName} ${c.jpName} ${c.tarotName} ${c.stand?.name ?? ''} ${c.stand?.jpName ?? ''} ${c.stand?.enName ?? ''}`.toLowerCase();
        if (!hay.replace(/[·\s-]+/g,'').includes(q)) return false;
      }
      return true;
    });
  }, [partFilter, campFilter, searchQuery]);

  const resetAllEffects = useCallback(() => {
    setTimeStopMode(null);
    setOraBursts([]);
    setReroBursts([]);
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

  useEffect(() => {
    const syncFromHash = () => {
      const id = window.location.hash.match(/^#\/char\/([a-z0-9_]+)$/i)?.[1];
      const next = unlockedCharacters.find(c => c.id === id) ?? null;
      resetAllEffects();
      stopVoice();
      setSelectedChar(next);
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [resetAllEffects, stopVoice, unlockedCharacters]);

  const drawFortuneTarot = useCallback(() => {
    if (unlockedCharacters.length === 0) return;
    const choices = filteredCharacters.filter(c=>hasSvgAsset(c.svgId));
    const pool = (choices.length ? choices : unlockedCharacters).filter((c) => c.id !== selectedChar?.id);
    const pick = pool[Math.floor(Math.random() * pool.length)] ?? choices[0] ?? unlockedCharacters[0];
    preloadCharacterAudio(pick);
    setSelectedChar(null);
    setSpinningChar(pick);
    const firstVoice = pick.quotes.find((q) => q.voiceSrc)?.voiceSrc;
    if (firstVoice) {
      window.setTimeout(() => playVoice(firstVoice), 860);
    }
  }, [unlockedCharacters, filteredCharacters, selectedChar, playVoice]);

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
      const view = filteredCharacters.some(c=>c.id===selectedChar.id) ? filteredCharacters.filter(c=>hasSvgAsset(c.svgId)) : unlockedCharacters;
      const idx = view.findIndex((c) => c.id === selectedChar.id);
      if (idx === -1) return;
      const nextChar = view[(idx+delta+view.length)%view.length];
      stopVoice();
      resetAllEffects();
      openCharacterDirect(nextChar);
    },
    [selectedChar, filteredCharacters, unlockedCharacters, openCharacterDirect, resetAllEffects, stopVoice]
  );

  const finishFlip=useCallback((char:CharacterEntry)=>{
    setSpinningChar(null)
    openCharacterDirect(char)
  },[openCharacterDirect])
  const handleFinishTimeStop = useCallback(() => {
    setTimeStopMode(null);
  }, []);

  const currentPalette = PALETTE_CYCLE[paletteIdx];


  return (
    <div className={`${currentPalette.id} min-h-screen bg-[var(--surface-bg)] text-[var(--ink-primary)]`}>
      <div className="world-freezable relative min-h-screen">
        <header className="press-shell">
          <div className="press-top">
            <span className="press-brand"><b>★</b> ARAKI <span>TAROT ARCHIVE</span></span>
            <div className="press-tools">
              <button type="button" aria-label={muted?'打开声音':'关闭声音'} aria-pressed={!muted} onClick={()=>{
                if(!muted)stopVoice()
                jojoSound.setMuted(!muted);setMuted(!muted)
              }}>{muted?<VolumeX/>:<Volume2/>}<span>{muted?'静音':'声音'}</span></button>
              <button type="button" title="切换图鉴配色" onClick={()=>setPaletteIdx(i=>(i+1)%PALETTE_CYCLE.length)}>
                <Palette/><span>{currentPalette.label.split('（')[0]}</span><i style={{background:currentPalette.dot}}/>
              </button>
              <button type="button" onClick={drawFortuneTarot}><Dices/>命运抽牌</button>
            </div>
          </div>
          <div className="press-head">
            <div className="press-copy">
              <h1><span>JOJO</span>奇妙冒险</h1>
              <div>塔罗人物图鉴 <b>✦</b> VOL. 01 — 04</div>
            </div>
            <div className="press-scenes" aria-label="各部主角">
              {['jonathan','joseph_p2','jotaro','josuke_p4'].map((id,i)=>{
                const hero=CHARACTERS.find(c=>c.id===id)!
                return <button type="button" key={id} title={hero.partTitle+' · '+hero.name} aria-label={'查看'+hero.name}
                  onClick={()=>setSpinningChar(hero)}><img src={getSvgUrl(hero.svgId)} alt=""/><b>0{i+1}</b></button>
              })}
            </div>
          </div>
        </header>
        <main className="press-main">
          <div className="press-filters">
            <nav aria-label="篇章">
              {(['all',1,2,3,4] as PartFilter[]).map(key=><button key={key} type="button"
                aria-pressed={partFilter===key} onClick={()=>{setPartFilter(key);setCampFilter('all');setSearchQuery('')}}>
                {typeof key==='number'? <><em>0{key}</em>{PART_META[key].title.split(' · ')[1]}</>:'全部人物'}
              </button>)}
            </nav>
            <label className="press-search"><Search size={17}/><input type="search" aria-label="搜索人物、替身、塔罗" placeholder="搜索人物、替身、塔罗" value={searchQuery} onChange={e=>setSearchQuery(e.target.value)}/></label>
          </div>
          <div className="press-index">
            <div><strong>{String(filteredCharacters.length).padStart(2,'0')}</strong> 位角色 <i/> {filteredCharacters.reduce((n,c)=>n+c.animeStills.length,0)} 张剧照</div>
            <div className="press-camps">
              {([['all','全阵营'],['crusaders','主角团'],['ally','盟友'],['villain','宿敌']] as const).map(([key,label])=>
                <button type="button" key={key} aria-pressed={campFilter===key} onClick={()=>setCampFilter(key)}>{label}</button>)}
            </div>
          </div>
          {filteredCharacters.length===0?
            <div className="press-empty">没有符合条件的人物。<button type="button" onClick={()=>{setSearchQuery('');setCampFilter('all');setPartFilter('all')}}>清除筛选</button></div>:
            <div className="press-grid">
            {filteredCharacters.map(c=>hasSvgAsset(c.svgId)?<CharacterCard key={c.id} character={c}
              onSelect={hero=>{preloadCharacterAudio(hero);setSpinningChar(hero)}}/>:<SealedTarotCard key={c.id} character={c}/>)}
            </div>}
          <footer className="press-footer">
            <span>★ JOJO　/　{discoveredSvgs.length} 幅矢量画　·　{totalStillsCount} 张剧照</span>
            <button type="button" onClick={()=>window.scrollTo({top:0,behavior:'smooth'})}>回到顶部 ↑</button>
          </footer>
        </main>


        {/* 3D Double-Spin Tarot Flip Transition */}
        <TarotFlipOverlay
          character={spinningChar}
          onSpinComplete={finishFlip}
        />

        {/* Character Double-Page Exhibition Modal */}
        <>
          {selectedChar && (
            <CharacterDetailModal
              key={selectedChar.id}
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
        </>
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
    setReroBursts([]);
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
