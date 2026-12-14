import React, { useEffect, useState } from 'react';
import { sanitizeImageSrc } from '../utils/format';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  eager?: boolean;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
  eager = false,
}) => {
  const [failed, setFailed] = useState(false);
  const safeSrc = sanitizeImageSrc(src);

  useEffect(() => {
    setFailed(false);
  }, [safeSrc]);

  if (!safeSrc || failed) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center bg-[#E8DCC5]/80 text-[#80613B] p-4 text-center select-none"
        role="img"
        aria-label={alt}
      >
        <svg
          viewBox="0 0 48 48"
          fill="none"
          className="w-10 h-10 mb-2 opacity-70"
          aria-hidden="true"
        >
          <path
            d="M24 10c-2.5 0-4.2 1.7-4.2 3.8 0 1.6 1 2.8 2.6 3.4L8.5 27c-1.4 1-.7 3.2 1 3.2h29c1.7 0 2.4-2.2 1-3.2L25.6 17.2c1.6-.6 2.6-1.8 2.6-3.4 0-2.1-1.7-3.8-4.2-3.8z"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="text-xs font-medium tracking-wide text-[#1C1712]/75 line-clamp-2">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
