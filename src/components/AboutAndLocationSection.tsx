import { ExternalLink, Instagram, MapPin } from 'lucide-react';
import React from 'react';
import type { StoreSettings } from '../types';
import { buildGoogleMapsUrl, sanitizeExternalHref } from '../utils/format';
import { OrnamentalDivider } from './OrnamentalDivider';

interface AboutAndLocationSectionProps {
  settings: StoreSettings;
}

export const AboutAndLocationSection: React.FC<AboutAndLocationSectionProps> = ({
  settings,
}) => {
  const mapsUrl = buildGoogleMapsUrl(settings);
  const instagramHref = sanitizeExternalHref(settings.instagramUrl);

  return (
    <section id="sobre" className="py-12 sm:py-16 bg-[#F7F1E7] border-b border-[#80613B]/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* About */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#80613B] mb-2">
              Moda circular &amp; curadoria vintage
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1712]">
              Sobre o Brechó Maria Celina
            </h2>
            <OrnamentalDivider className="mt-5 mx-0 max-w-xs" />
          </div>

          <div className="lg:col-span-7 space-y-4">
            <p className="text-base sm:text-lg text-[#1C1712]/85 leading-relaxed">
              {settings.aboutText}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-[#80613B]/25 text-sm">
              <div>
                <p className="font-serif text-lg font-semibold text-[#1C1712]">
                  Garimpo de verdade
                </p>
                <p className="text-[#493729]/80 mt-1">
                  Peças selecionadas para quem gosta de descobrir achadinhos com personalidade.
                </p>
              </div>
              <div>
                <p className="font-serif text-lg font-semibold text-[#1C1712]">
                  Economia inteligente
                </p>
                <p className="text-[#493729]/80 mt-1">
                  Renovar o guarda-roupa com preços acessíveis e boas oportunidades.
                </p>
              </div>
              <div>
                <p className="font-serif text-lg font-semibold text-[#1C1712]">
                  Novas histórias
                </p>
                <p className="text-[#493729]/80 mt-1">
                  Reaproveitamento consciente que prolonga o ciclo de vida de cada roupa.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Location + Instagram Split */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Location Card */}
          <div className="p-6 sm:p-8 rounded-xl bg-[#E8DCC5]/65 border border-[#80613B]/35 flex flex-col justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#80613B] mb-2">
                <MapPin className="w-4 h-4 text-[#B08A45]" />
                <span>Onde estamos</span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1712] mb-3">
                Visite nossa loja física
              </h3>
              <p className="text-base font-medium text-[#1C1712]">{settings.address}</p>
              <p className="text-sm text-[#493729]/85 mt-0.5">
                {settings.neighborhood} — {settings.cityState}
              </p>
              <p className="text-xs sm:text-sm text-[#493729]/80 mt-4 pt-4 border-t border-[#80613B]/25">
                <strong className="text-[#1C1712]">Horário de funcionamento:</strong>{' '}
                {settings.hours}
              </p>
            </div>

            <div>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold-primary inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-sm text-xs sm:text-sm font-semibold tracking-wide whitespace-nowrap"
              >
                <MapPin className="w-4 h-4" />
                <span>Abrir localização no Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80" />
              </a>
            </div>
          </div>

          {/* Instagram Card */}
          <div className="p-6 sm:p-8 rounded-xl bg-[#FCF9F4] border border-[#80613B]/35 flex flex-col justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#80613B] mb-2">
                <Instagram className="w-4 h-4 text-[#B08A45]" />
                <span>Novidades nas redes</span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1712] mb-2">
                Acompanhe o dia a dia no Instagram
              </h3>
              <p className="text-sm sm:text-base text-[#493729]/85 leading-relaxed mb-4">
                Compartilhamos novidades das araras, garimpos recém-chegados e achadinhos especiais
                diretamente no nosso perfil oficial.
              </p>
              <p className="font-mono text-sm font-semibold text-[#80613B]">
                {settings.instagramHandle}
              </p>
            </div>

            <div>
              <a
                href={instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold-secondary-light inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-sm text-xs sm:text-sm font-semibold tracking-wide whitespace-nowrap"
              >
                <Instagram className="w-4 h-4 text-[#B08A45]" />
                <span>Acompanhar no Instagram</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
