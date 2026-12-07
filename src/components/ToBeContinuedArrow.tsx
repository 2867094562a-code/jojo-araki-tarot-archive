import React from 'react';

interface ToBeContinuedArrowProps {
  label?: string;
  compact?: boolean;
  onClick?: () => void;
  className?: string;
}

export const ToBeContinuedArrow: React.FC<ToBeContinuedArrowProps> = ({
  label = 'To Be Continued',
  compact = false,
  onClick,
  className = '',
}) => {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`group relative inline-flex items-center select-none ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      <svg
        viewBox="0 0 260 56"
        className={`${compact ? 'h-8 w-36' : 'h-12 w-56'} drop-shadow-[4px_4px_0_#000] transition-transform duration-150 group-hover:translate-x-1`}
      >
        {/* Classic JoJo Arrow Body */}
        <polygon
          points="8,28 52,5 52,16 250,16 238,44 52,44 52,51"
          fill="#E8D86B"
          stroke="#000000"
          strokeWidth="4"
          strokeLinejoin="miter"
        />
        <polygon
          points="15,28 50,10 50,19 243,19 240,25 50,25"
          fill="#FFF4A8"
          opacity="0.55"
        />
        <text
          x="146"
          y="36"
          textAnchor="middle"
          fill="#0B0617"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontWeight="900"
          fontStyle="italic"
          fontSize="19"
          letterSpacing="0.4"
        >
          {label}
        </text>
      </svg>
    </Tag>
  );
};
