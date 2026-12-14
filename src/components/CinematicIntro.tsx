import React, { useCallback, useEffect, useState } from 'react';
import { OFFICIAL_LOGO_URL } from './Logo';
import { OrnamentalDivider } from './OrnamentalDivider';

const INTRO_SESSION_KEY = 'maria_celina_intro_seen_v1';

export const CinematicIntro: React.FC = () => {
  const [visible, setVisible] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(INTRO_SESSION_KEY) !== '1';
    } catch {
      return false;
    }
  });
  const [fadingOut, setFadingOut] = useState(false);

  const dismiss = useCallback(() => {
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // Ignore storage failures
    }
    setFadingOut(true);
    setTimeout(() => {
      setVisible(false);
    }, 380);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const timer = setTimeout(() => {
      dismiss();
    }, prefersReduced ? 1200 : 2800);

    return () => clearTimeout(timer);
  }, [visible, dismiss]);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Apresentação Maria Celina"
      className={`fixed inset-0 z-[70] bg-satin-dark flex flex-col items-center justify-center px-6 py-8 transition-opacity duration-400 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Top Skip Action */}
      <div className="absolute top-5 right-5 sm:top-7 sm:right-8">
        <button
          type="button"
          onClick={dismiss}
          className="text-xs font-medium tracking-[0.18em] uppercase text-[#E8DCC5]/70 hover:text-[#D6B879] transition-colors px-3 py-2 cursor-pointer"
        >
          Pular
        </button>
      </div>

      {/* Centered Emblem with Discreet Golden Sweep */}
      <div className="w-full max-w-md flex flex-col items-center text-center space-y-6">
        <div className="relative w-full max-w-[340px] sm:max-w-[430px] rounded-xl overflow-hidden border border-[#B08A45]/35 shadow-2xl bg-[#100D0A]">
          <img
            src={OFFICIAL_LOGO_URL}
            alt="Maria Celina — Moda Feminina"
            className="w-full h-auto block object-contain"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#D6B879]/25 to-transparent animate-gold-sweep"
          />
        </div>

        <OrnamentalDivider variant="dark" className="max-w-xs" />

        <p className="font-serif text-lg sm:text-2xl tracking-[0.12em] text-[#E8DCC5] uppercase leading-relaxed">
          ELEGÂNCIA, CHARME E ESTILO EM CADA DETALHE.
        </p>

        <button
          type="button"
          onClick={dismiss}
          className="btn-gold-primary min-h-[48px] px-8 py-3 rounded-sm text-xs sm:text-sm font-semibold tracking-[0.2em] uppercase cursor-pointer"
        >
          ENTRAR NA LOJA
        </button>
      </div>
    </div>
  );
};
