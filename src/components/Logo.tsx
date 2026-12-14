import React, { useEffect, useState } from 'react';
import { sanitizeImageSrc } from '../utils/format';

export const OFFICIAL_LOGO_URL = '/images/logo-maria-celina.png';

interface LogoMarkProps {
  className?: string;
  logoUrl?: string;
  variant?: 'dark' | 'light';
}

export const LogoMark: React.FC<LogoMarkProps> = ({
  className = 'h-10 w-auto',
  logoUrl,
}) => {
  const customLogo = sanitizeImageSrc(logoUrl);
  const initialSrc = customLogo || OFFICIAL_LOGO_URL;
  const [src, setSrc] = useState(initialSrc);

  useEffect(() => {
    setSrc(customLogo || OFFICIAL_LOGO_URL);
  }, [customLogo]);

  return (
    <img
      src={src}
      alt="Maria Celina — Moda Feminina"
      referrerPolicy="no-referrer"
      onError={() => {
        if (src !== OFFICIAL_LOGO_URL) {
          setSrc(OFFICIAL_LOGO_URL);
        }
      }}
      className={`${className} object-contain select-none`}
    />
  );
};
