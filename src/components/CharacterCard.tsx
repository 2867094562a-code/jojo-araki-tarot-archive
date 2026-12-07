import React, { useState } from 'react';
import { Film, Volume2, Zap } from 'lucide-react';
import type { CharacterEntry } from '../data/characters';
import { getSvgMarkup } from '../data/svgRegistry';
import { preloadCharacterAudio } from '../utils/audioCache';

interface CharacterCardProps {
  character: CharacterEntry;
  onSelect: (character: CharacterEntry) => void;
}

/**
 * 2:3 Golden-Ratio Vintage JoJo Tarot Card!
 * - Bright sunlit ivory-parchment outer Tarot border + vibrant character tint stage
 * - Top Roman Numeral / Arcana emblem, bottom classic serif Tarot title + Chinese name
 * - Hover triggers Araki Palette Shift + Stand silhouette peek + comic elevation
 */
export const CharacterCard: React.FC<CharacterCardProps> = ({ character, onSelect }) => {
  const [hovered, setHovered] = useState(false);
  const svgMarkup = getSvgMarkup(character.svgId);
  const standSvgMarkup = character.stand?.standSvgId
    ? getSvgMarkup(character.stand.standSvgId)
    : null;
  const hasVoice = character.quotes.some((q) => Boolean(q.voiceSrc));

  const partRibbonBg =
    character.part === 4
      ? '#EC4899'
      : character.part === 3
      ? '#F5B700'
      : character.part === 2
      ? '#00C882'
      : '#FF1F7A';
  const partRibbonText = character.part === 1 || character.part === 4 ? '#FFFFFF' : '#000000';

  return (
    <button
      type="button"
      onClick={() => onSelect(character)}
      onMouseEnter={() => {
        setHovered(true);
        preloadCharacterAudio(character);
      }}
      onTouchStart={() => preloadCharacterAudio(character)}
      onMouseLeave={() => setHovered(false)}
      className="group manga-box relative flex aspect-[2/3.18] w-full flex-col overflow-hidden bg-[#FFFDF5] p-1.5 sm:p-2.5 text-left text-[#12091F] transition-all duration-200 hover:-translate-x-1 hover:-translate-y-2 hover:rotate-[-1deg] hover:shadow-[10px_10px_0_#000] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FF1F7A]"
    >
      {/* Ornate Inner Tarot Border Frame */}
      <div className="relative flex h-full w-full flex-col overflow-hidden border-[2.5px] sm:border-[3px] border-black bg-[#FFF9E8]">
        {/* Top Tarot Roman Numeral Header */}
        <div className="relative flex items-center justify-between border-b-[2px] sm:border-b-[2.5px] border-black bg-[#160B2A] px-1.5 py-1 sm:px-2.5 sm:py-1.5 text-white">
          <span
            className="border border-black sm:border-2 px-1 sm:px-1.5 py-0.5 text-[9px] sm:text-[10px] font-black tracking-wider shadow-[1.5px_1.5px_0_#000]"
            style={{ backgroundColor: partRibbonBg, color: partRibbonText }}
          >
            P{character.part}
          </span>

          <span className="truncate px-1 font-serif text-xs sm:text-base font-black tracking-[0.12em] sm:tracking-[0.18em] text-[#FFD23F]">
            {character.tarotNumeral}
          </span>

          <div className="flex items-center gap-1">
            {character.easterEgg && (
              <span
                className="flex h-4 sm:h-5 items-center gap-0.5 border border-black bg-[#FFD23F] px-1 text-[8px] sm:text-[9px] font-black text-black"
                title="内置专属能力彩蛋"
              >
                <Zap className="h-2.5 w-2.5 fill-black" />
                <span className="hidden sm:inline">彩蛋</span>
              </span>
            )}
          </div>
        </div>

        {/* Central Sunlit Tarot Illustration Stage (Bright & High-Contrast!) */}
        <div
          className="relative flex flex-1 items-center justify-center overflow-hidden border-b-[2px] sm:border-b-[2.5px] border-black px-1.5 py-1.5 sm:px-2 sm:py-2 transition-all duration-200 halftone-card"
          style={{
            background: hovered
              ? `radial-gradient(circle at 50% 44%, #FFFFFF 0%, ${character.cardTint} 56%, ${character.accentColor}66 100%)`
              : `radial-gradient(circle at 50% 42%, #FFFFFF 0%, ${character.cardTint} 68%, ${character.accentColor}38 100%)`,
            filter: hovered ? character.paletteShiftFilter : 'none',
          }}
        >
          {/* Decorative Tarot Inner Corner Flourishes */}
          <div className="pointer-events-none absolute inset-1.5 border border-black/35" />
          <span className="pointer-events-none absolute top-2 left-2.5 text-[10px] font-black text-black/60">✦</span>
          <span className="pointer-events-none absolute top-2 right-2.5 text-[10px] font-black text-black/60">✦</span>
          <span className="pointer-events-none absolute bottom-2 left-2.5 text-[10px] font-black text-black/60">✦</span>
          <span className="pointer-events-none absolute bottom-2 right-2.5 text-[10px] font-black text-black/60">✦</span>

          {/* Sunburst Manga Speedlines */}
          <div
            className={`manga-speedlines pointer-events-none absolute inset-0 transition-opacity duration-200 ${
              hovered ? 'opacity-95' : 'opacity-40'
            }`}
          />

          {/* Floating Katakana Accent */}
          <span
            className="katakana-glyph pointer-events-none absolute top-3 left-2.5 text-base leading-none transition-transform duration-200 group-hover:scale-110"
            style={{ color: character.accentColor, writingMode: 'vertical-rl' }}
          >
            {character.katakana}
          </span>

          {/* Stand Silhouette Ghost Peek on Hover */}
          {standSvgMarkup && (
            <div
              className="jojo-svg-host pointer-events-none absolute right-1 bottom-2 h-44 w-32 transition-all duration-200"
              style={{
                opacity: hovered ? 0.65 : 0.22,
                transform: hovered ? 'translateX(0px) scale(1.06)' : 'translateX(12px) scale(0.95)',
                filter: `drop-shadow(0 0 8px ${character.accentColor})`,
              }}
              dangerouslySetInnerHTML={{ __html: standSvgMarkup }}
            />
          )}

          {/* Crisp Inline Vector SVG Character */}
          {svgMarkup && (
            <div
              className="jojo-svg-host relative z-10 h-36 w-28 sm:h-52 sm:w-44 transition-transform duration-200 group-hover:scale-105"
              style={{
                filter: 'drop-shadow(3px 3px 0 rgba(0,0,0,0.65))',
              }}
              dangerouslySetInnerHTML={{ __html: svgMarkup }}
            />
          )}

          {/* Media Badges (Anime Stills + Original JP Voice) */}
          <div className="absolute right-1.5 bottom-1.5 sm:right-2 sm:bottom-2 z-20 flex items-center gap-1">
            {character.animeStills.length > 0 && (
              <span className="inline-flex items-center gap-0.5 border border-black bg-white/95 px-1 sm:px-1.5 py-0.5 text-[8px] sm:text-[9px] font-black text-black shadow-[1.5px_1.5px_0_#000]">
                <Film className="h-2.5 w-2.5 text-[#FF1F7A]" />
                {character.animeStills.length}剧照
              </span>
            )}
            {hasVoice && (
              <span
                className="inline-flex items-center border border-black bg-[#00F59B] p-0.5 text-black shadow-[1.5px_1.5px_0_#000]"
                title="含原版日语动画台词语音"
              >
                <Volume2 className="h-2.5 w-2.5" />
              </span>
            )}
          </div>
        </div>

        {/* Bottom Classic Tarot Plaque */}
        <div className="bg-[#FFF9E8] px-1.5 py-1.5 sm:px-2.5 sm:py-2 text-center">
          <div
            className="mx-auto inline-block max-w-full truncate border border-black sm:border-2 px-1.5 sm:px-2 py-0.5 font-serif text-[8px] sm:text-[10px] font-black tracking-[0.10em] sm:tracking-[0.16em] text-black shadow-[1.5px_1.5px_0_#000]"
            style={{ backgroundColor: character.cardTint }}
          >
            {character.tarotName}
          </div>
          <h3 className="mt-1 sm:mt-1.5 truncate text-xs sm:text-base font-black text-[#12091F] group-hover:text-[#FF1F7A]">
            {character.name}
          </h3>
          <div className="mt-0.5 flex items-center justify-center gap-1 text-[9px] sm:text-[10px] font-bold text-[#523F6B]">
            <span className="truncate">{character.stand ? `替身·${character.stand.name}` : character.campLabel}</span>
            <span className="hidden text-[#FF1F7A] sm:inline">✦ 点击翻牌</span>
          </div>
        </div>
      </div>
    </button>
  );
};
