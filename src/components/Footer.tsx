import { Instagram, Lock, MapPin, MessageCircle } from 'lucide-react';
import React from 'react';
import type { StoreSettings } from '../types';
import { buildGoogleMapsUrl, buildWhatsAppUrl, sanitizeExternalHref } from '../utils/format';
import { LogoMark } from './Logo';

interface FooterProps {
  settings: StoreSettings;
  onOpenPrivacy: () => void;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ settings, onOpenPrivacy, onOpenAdmin }) => {
  const mapsUrl = buildGoogleMapsUrl(settings);
  const instagramHref = sanitizeExternalHref(settings.instagramUrl);
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Olá, ${settings.storeName}! Vim pelo site.`
  );

  return (
    <footer className="bg-[#100D0A] text-[#E8DCC5] border-t border-[#B08A45]/40 pb-20 md:pb-10 pt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#80613B]/35">
          {/* Brand */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-4">
              <LogoMark
                className="h-14 w-auto rounded-sm border border-[#B08A45]/35 shrink-0"
                logoUrl={settings.logoUrl}
                variant="light"
              />
              <div>
                <p className="font-serif text-2xl font-semibold tracking-wide text-[#D6B879]">
                  {settings.storeName}
                </p>
                <p className="text-[11px] tracking-[0.18em] uppercase text-[#E8DCC5]/70 mt-0.5">
                  {settings.tagline}
                </p>
              </div>
            </div>
            <p className="text-sm text-[#E8DCC5]/75 max-w-sm leading-relaxed">
              Boutique vintage de moda feminina, bijuterias e achadinhos especiais em São Caetano do Sul.
            </p>
          </div>

          {/* Address & Hours */}
          <div className="md:col-span-4 space-y-2.5 text-sm">
            <p className="font-serif text-lg font-semibold text-[#D6B879]">Endereço &amp; Horário</p>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-2.5 text-[#E8DCC5]/85 hover:text-[#D6B879] transition-colors"
            >
              <MapPin className="w-4 h-4 text-[#B08A45] shrink-0 mt-0.5" />
              <span>
                {settings.address}
                <br />
                {settings.neighborhood} — {settings.cityState}
              </span>
            </a>
            <p className="text-xs text-[#E8DCC5]/65 pt-1">{settings.hours}</p>
          </div>

          {/* Channels & Legal */}
          <div className="md:col-span-3 space-y-2.5 text-sm">
            <p className="font-serif text-lg font-semibold text-[#D6B879]">Canais</p>
            <div className="flex flex-col gap-2.5">
              <a
                href={instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[#E8DCC5]/85 hover:text-[#D6B879] transition-colors"
              >
                <Instagram className="w-4 h-4 text-[#B08A45]" />
                <span>{settings.instagramHandle}</span>
              </a>

              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#E8DCC5]/85 hover:text-[#D6B879] transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#D6B879]" />
                  <span>{settings.whatsappNumber}</span>
                </a>
              ) : (
                <span className="inline-flex items-center gap-2 text-xs text-[#E8DCC5]/60">
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp configurável no painel</span>
                </span>
              )}

              <button
                type="button"
                onClick={onOpenPrivacy}
                className="text-left text-[#E8DCC5]/75 hover:text-[#D6B879] underline underline-offset-4 cursor-pointer pt-1"
              >
                Política de Privacidade (LGPD)
              </button>

              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 text-left text-xs text-[#E8DCC5]/60 hover:text-[#D6B879] cursor-pointer pt-1"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Painel Administrativo</span>
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#E8DCC5]/60">
          <p>
            © {new Date().getFullYear()} {settings.storeName}. Todos os direitos reservados.
          </p>
          <p>Santa Paula · São Caetano do Sul — SP</p>
        </div>
      </div>
    </footer>
  );
};
