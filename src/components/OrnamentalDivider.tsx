import React from 'react';

interface OrnamentalDividerProps {
  variant?: 'light' | 'dark';
  className?: string;
}

export const OrnamentalDivider: React.FC<OrnamentalDividerProps> = ({
  variant = 'light',
  className = '',
}) => {
  const lineColor =
    variant === 'dark'
      ? 'from-transparent via-[#B08A45]/60 to-transparent'
      : 'from-transparent via-[#80613B]/45 to-transparent';
  const diamondColor = variant === 'dark' ? 'border-[#D6B879]/80' : 'border-[#80613B]/65';
  const dotColor = variant === 'dark' ? 'bg-[#D6B879]' : 'bg-[#B08A45]';

  return (
    <div
      className={`flex items-center justify-center gap-3 w-full max-w-md mx-auto ${className}`}
      aria-hidden="true"
    >
      <div className={`h-px flex-1 bg-gradient-to-r ${lineColor}`} />
      <div className="flex items-center gap-1.5">
        <span className={`w-1 h-1 rounded-full ${dotColor} opacity-75`} />
        <span className={`w-2 h-2 rotate-45 border ${diamondColor}`} />
        <span className={`w-1 h-1 rounded-full ${dotColor} opacity-75`} />
      </div>
      <div className={`h-px flex-1 bg-gradient-to-r ${lineColor}`} />
    </div>
  );
};
