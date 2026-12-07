import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import type { CharacterEntry } from '../data/characters';
import { ToBeContinuedArrow } from './ToBeContinuedArrow';

interface SealedTarotCardProps {
  character: CharacterEntry;
}

/**
 * 2:3 Sealed Tarot Card (Matches unlocked Tarot cards in exact proportions!)
 * High-contrast black silhouette + gilded Tarot seal + To Be Continued arrow.
 */
export const SealedTarotCard: React.FC<SealedTarotCardProps> = ({ character }) => {
  const [shaking, setShaking] = useState(false);
  const [showTip, setShowTip] = useState(false);

  const handleSealedClick = () => {
    setShaking(false);
    setShowTip(true);
    window.requestAnimationFrame(() => setShaking(true));
    window.setTimeout(() => setShaking(false), 450);
    window.setTimeout(() => setShowTip(false), 3200);
  };

  return (
    <button
      type="button"
      onClick={handleSealedClick}
      className={`tarot-perspective manga-box relative flex aspect-[2/3.18] w-full flex-col overflow-hidden bg-[#191124] p-1.5 sm:p-2.5 text-left cursor-not-allowed focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FF1F7A] ${
        shaking ? 'animate-sealed-shake' : ''
      }`}
    >
      <div className="relative flex h-full w-full flex-col overflow-hidden border-[2.5px] sm:border-[3px] border-[#FFD23F] bg-[#0B0614]">
        {/* Top Tarot Arcana Header */}
        <div className="flex items-center justify-between border-b-2 border-[#FFD23F]/60 bg-[#180E2A] px-1.5 py-1 sm:px-2.5 sm:py-1.5">
          <span className="border border-[#FFD23F] bg-black px-1 sm:px-1.5 py-0.5 text-[8px] sm:text-[10px] font-black text-[#FFD23F]">
            P{character.part} 预告
          </span>
          <span className="truncate px-1 font-serif text-xs sm:text-sm font-black tracking-[0.12em] sm:tracking-[0.18em] text-[#FFD23F]">
            {character.tarotNumeral}
          </span>
          <Lock className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0 text-[#FF1F7A]" />
        </div>

        {/* High-Contrast Black Silhouette inside Ornate Tarot Back */}
        <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden p-2 sm:p-3">
          <div className="pointer-events-none absolute inset-1.5 sm:inset-2 border border-[#FFD23F]/45" />
          <div className="pointer-events-none absolute inset-2.5 sm:inset-3 border border-dashed border-[#FF1F7A]/45" />

          <svg viewBox="0 0 180 205" className="h-28 w-24 sm:h-40 sm:w-36 drop-shadow-[0_0_12px_rgba(255,210,63,0.35)]">
            {/* Tarot Sacred Starburst */}
            <circle cx="90" cy="82" r="58" fill="none" stroke="#FFD23F" strokeWidth="2.5" strokeDasharray="6 4" />
            <polygon
              points="90,14 97,36 120,36 101,50 108,72 90,58 72,72 79,50 60,36 83,36"
              fill="#FFD23F"
              opacity="0.18"
            />
            {/* Pure Black Mysterious Character Silhouette */}
            <path
              d="M90 36 C105 36 115 47 114 63 C113 76 103 86 90 86 C77 86 67 76 66 63 C65 47 75 36 90 36 Z M50 116 C56 96 72 91 90 91 C108 91 124 96 130 116 L142 184 L38 184 Z"
              fill="#000000"
              stroke="#FFD23F"
              strokeWidth="3.2"
            />
            <text
              x="90"
              y="150"
              textAnchor="middle"
              fill="#FFD23F"
              fontSize="36"
              fontWeight="900"
              fontFamily="Georgia, serif"
            >
              ?
            </text>
          </svg>

          <div className="mt-1">
            <ToBeContinuedArrow compact label="To Be Continued" />
          </div>

          {showTip && (
            <div className="absolute inset-x-2.5 top-2.5 z-30 border-[3px] border-black bg-[#FFD23F] px-2.5 py-2 text-center text-xs font-black text-black shadow-[4px_4px_0_#000]">
              <div>该角色尚未登场！</div>
              <div className="mt-0.5 text-[10px] font-bold text-[#7A0B3B]">
                放入 src/assets/svg/{character.svgId}.svg 即自动觉醒
              </div>
            </div>
          )}
        </div>

        {/* Bottom Sealed Tarot Nameplate */}
        <div className="border-t-2 border-[#FFD23F]/60 bg-[#140B24] px-1.5 py-1.5 sm:px-2.5 sm:py-2 text-center">
          <div className="truncate font-serif text-[8px] sm:text-[10px] font-black tracking-[0.12em] sm:tracking-[0.16em] text-[#FFD23F]/85">
            {character.tarotName}
          </div>
          <h3 className="mt-0.5 sm:mt-1 truncate text-xs sm:text-base font-black text-purple-100/85">
            {character.name}
          </h3>
          <div className="mt-0.5 truncate text-[9px] sm:text-[10px] font-bold text-[#FF85B3]">
            第四部预告 · 敬请期待
          </div>
        </div>
      </div>
    </button>
  );
};
