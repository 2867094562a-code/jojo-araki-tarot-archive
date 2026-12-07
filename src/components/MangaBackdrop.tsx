import React from 'react';

const FLOATING_KATAKANA = [
  { text: 'ゴゴゴゴ', top: '10%', left: '1.2%', color: '#FF1F7A', size: '3.0rem', delay: '0s' },
  { text: 'ドドドド', top: '36%', right: '1.4%', color: '#F5B700', size: '2.9rem', delay: '0.7s' },
  { text: 'メメタァ', bottom: '18%', left: '1.6%', color: '#00C882', size: '2.4rem', delay: '1.4s' },
  { text: 'ゴゴゴ', bottom: '8%', right: '2.4%', color: '#7C3AED', size: '3.2rem', delay: '2.1s' },
];

export const MangaBackdrop: React.FC = () => {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Warm sunlit Araki Exhibition ambient washes */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 12% 10%, rgba(255, 31, 122, 0.14), transparent 40%), radial-gradient(circle at 88% 18%, rgba(0, 200, 130, 0.14), transparent 38%), radial-gradient(circle at 52% 96%, rgba(245, 183, 0, 0.18), transparent 45%)',
        }}
      />
      {/* Crisp vintage manga halftone dot sheet */}
      <div className="halftone-bg absolute inset-0 opacity-85" />

      {/* Slanted Araki ink panel framing lines */}
      <svg
        className="absolute inset-0 h-full w-full opacity-18"
        preserveAspectRatio="none"
        viewBox="0 0 1440 900"
      >
        <line x1="0" y1="160" x2="1440" y2="95" stroke="#000" strokeWidth="4" />
        <line x1="0" y1="165" x2="1440" y2="100" stroke="#F5B700" strokeWidth="2" />
        <line x1="0" y1="775" x2="1440" y2="835" stroke="#000" strokeWidth="4" />
        <line x1="0" y1="770" x2="1440" y2="830" stroke="#FF1F7A" strokeWidth="2" />
      </svg>

      {/* Floating Vibrating Katakana Onomatopoeia */}
      {FLOATING_KATAKANA.map((k, idx) => (
        <div
          key={idx}
          className="katakana-glyph animate-menacing absolute hidden xl:block opacity-75"
          style={{
            top: k.top,
            left: k.left,
            right: k.right,
            bottom: k.bottom,
            color: k.color,
            fontSize: k.size,
            animationDelay: k.delay,
            writingMode: idx % 2 === 0 ? 'vertical-rl' : 'horizontal-tb',
            letterSpacing: '0.08em',
          }}
        >
          {k.text}
        </div>
      ))}
    </div>
  );
};
