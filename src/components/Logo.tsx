import React from 'react';
import { sanitizeImageSrc } from '../utils/format';

export const OFFICIAL_LOGO_URL =
  '/assets/aistudio/ae660136885f99268797a043be2b01a1bddeb3dd518e70712f76effbbd82d513_45a0ad61.png';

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
  const src = customLogo || OFFICIAL_LOGO_URL;

  return (
    <img
      src={src}
      alt="Maria Celina — Moda Feminina"
      referrerPolicy="no-referrer"
      className={`${className} object-contain select-none`}
    />
  );
};
