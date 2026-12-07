import React, { useEffect } from 'react';
import type { CharacterEntry } from '../data/characters';
import { getSvgMarkup } from '../data/svgRegistry';
import { jojoSound } from '../utils/jojoSoundEngine';

interface TarotFlipOverlayProps {
  character: CharacterEntry | null;
  onSpinComplete: (character: CharacterEntry) => void;
}

export const TarotFlipOverlay: React.FC<TarotFlipOverlayProps> = ({
  character,
  onSpinComplete,
}) => {
  useEffect(() => {
    if (!character) return;
    jojoSound.playTarotSpin();
    const t = window.setTimeout(() => {
      onSpinComplete(character);
    }, 840);
    return () => window.clearTimeout(t);
  }, [character, onSpinComplete]);

  if (!character) return null;
  const svgMarkup = getSvgMarkup(character.svgId);

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 backdrop-blur-[2px]">
      {/* Golden Manga Speedline Radial Burst */}
      <div className="manga-speedlines pointer-events-none absolute inset-0 opacity-85" />

      {/* Katakana Dramatic Sound */}
      <div className="katakana-glyph pointer-events-none absolute top-12 left-12 text-5xl text-[#FFD23F]">
        ドドドド!!
      </div>
      <div className="katakana-glyph pointer-events-none absolute right-12 bottom-12 text-5xl text-[#FF1F7A]">
        ゴゴゴゴ!!
      </div>

      {/* 3D Spinning Tarot Card */}
      <div className="tarot-perspective animate-tarot-fade h-[440px] w-[280px] sm:h-[500px] sm:w-[320px]">
        <div className="tarot-3d-inner animate-tarot-spin">
          {/* FRONT FACE: Sunlit Character Tarot Face */}
          <div className="tarot-face manga-box-lg flex flex-col bg-[#FFFDF5] p-3">
            <div className="flex h-full w-full flex-col overflow-hidden border-[3px] border-black bg-[#FFF9E8]">
              <div className="flex items-center justify-between border-b-[3px] border-black bg-[#160B2A] px-3 py-2 text-[#FFD23F]">
                <span className="text-xs font-black">PART {character.part}</span>
                <span className="font-serif text-lg font-black tracking-[0.2em]">
                  {character.tarotNumeral}
                </span>
                <span className="text-xs font-black text-[#00F59B]">✦</span>
              </div>

              <div
                className="relative flex flex-1 items-center justify-center overflow-hidden p-3"
                style={{
                  background: `radial-gradient(circle at 50% 45%, #FFFFFF 0%, ${character.cardTint} 65%, ${character.accentColor}66 100%)`,
                }}
              >
                {svgMarkup && (
                  <div
                    className="jojo-svg-host h-72 w-56"
                    style={{ filter: 'drop-shadow(5px 5px 0 rgba(0,0,0,0.75))' }}
                    dangerouslySetInnerHTML={{ __html: svgMarkup }}
                  />
                )}
              </div>

              <div className="border-t-[3px] border-black bg-[#FFD23F] px-3 py-2.5 text-center text-black">
                <div className="font-serif text-xs font-black tracking-[0.2em]">
                  {character.tarotName}
                </div>
                <div className="mt-0.5 text-lg font-black">{character.name}</div>
              </div>
            </div>
          </div>

          {/* BACK FACE: Ornate Classical Gilded JoJo Tarot Card Back */}
          <div className="tarot-back manga-box-lg flex flex-col items-center justify-center bg-[#180A2E] p-4">
            <div className="relative flex h-full w-full flex-col items-center justify-center border-4 border-[#FFD23F] bg-[#0F061F] p-4">
              <div className="pointer-events-none absolute inset-2.5 border-2 border-dashed border-[#FF1F7A]/70" />
              <svg viewBox="0 0 200 300" className="h-full w-full">
                <rect x="8" y="8" width="184" height="284" fill="none" stroke="#FFD23F" strokeWidth="3" />
                <circle cx="100" cy="150" r="64" fill="none" stroke="#FFD23F" strokeWidth="4" />
                <circle cx="100" cy="150" r="48" fill="none" stroke="#FF1F7A" strokeWidth="2.5" strokeDasharray="6 4" />
                {/* Classic Joestar 5-Pointed Star */}
                <polygon
                  points="100,98 112,134 150,134 119,156 131,192 100,170 69,192 81,156 50,134 88,134"
                  fill="#FFD23F"
                  stroke="#000"
                  strokeWidth="3"
                />
                <text x="100" y="54" textAnchor="middle" fill="#FFD23F" fontFamily="Georgia, serif" fontWeight="900" fontSize="18" letterSpacing="4">
                  ARCANA
                </text>
                <text x="100" y="262" textAnchor="middle" fill="#FFD23F" fontFamily="Georgia, serif" fontWeight="900" fontSize="18" letterSpacing="4">
                  JOJO
                </text>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
