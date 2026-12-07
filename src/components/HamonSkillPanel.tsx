import React from 'react';
import { Flame, Sparkles } from 'lucide-react';
import type { HamonOrModeProfile } from '../data/characters';

interface HamonSkillPanelProps {
  profile: HamonOrModeProfile;
}

export const HamonSkillPanel: React.FC<HamonSkillPanelProps> = ({ profile }) => {
  return (
    <div className="manga-box relative overflow-hidden bg-[#FFF9E8] p-4 text-[#12091F] halftone-card">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b-[3px] border-black pb-2">
        <div className="flex items-center gap-2">
          <span
            className="flex h-8 w-8 items-center justify-center border-2 border-black text-black shadow-[2px_2px_0_#000]"
            style={{ backgroundColor: profile.energyColor }}
          >
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <div className="text-[11px] font-black tracking-widest text-[#7C3AED]">
              HAMON / MODE ARCHIVE
            </div>
            <h4 className="text-lg font-black text-[#12091F]">{profile.systemTitle}</h4>
          </div>
        </div>
        <span className="border-2 border-black bg-[#FFD23F] px-2.5 py-0.5 text-xs font-black text-black shadow-[2px_2px_0_#000]">
          {profile.masteryLabel}
        </span>
      </div>

      <div className="space-y-2.5">
        {profile.techniques.map((tech, idx) => (
          <div
            key={idx}
            className="border-2 border-black bg-white p-3 shadow-[4px_4px_0_#000]"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-center gap-1.5 text-base font-black text-[#12091F]">
                <Flame className="h-4 w-4 shrink-0" style={{ color: profile.energyColor }} />
                <span>{tech.name}</span>
              </div>
              <span className="text-xs font-bold text-[#FF1F7A]">{tech.jpName}</span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-[#34244A]">{tech.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
