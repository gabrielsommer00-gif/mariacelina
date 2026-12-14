import { ArrowRight, Image as ImageIcon, MapPin, MessageCircle, Search } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import type { DemoShowcaseImage, Department, StoreSettings } from '../types';
import { OFFICIAL_LOGO_URL } from './Logo';
import { OrnamentalDivider } from './OrnamentalDivider';
import { SafeImage } from './SafeImage';

interface HeroSectionProps {
  settings: StoreSettings;
  demoImages: DemoShowcaseImage[];
  onExploreDepartment: (department: Department) => void;
  onGlobalSearch: (query: string) => void;
  onOpenContact: () => void;
}

function pickDepartmentHeroPhoto(
  demoImages: DemoShowcaseImage[],
  department: Department
): DemoShowcaseImage | undefined {
  const deptPhotos = demoImages.filter((d) => d.active && d.department === department);
  return (
    deptPhotos.find((d) => d.placements.includes('department_banner')) ??
    deptPhotos.find((d) => d.placements.includes('department_showcase')) ??
    deptPhotos[0]
  );
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  settings,
  demoImages,
  onExploreDepartment,
  onGlobalSearch,
  onOpenContact,
}) => {
  const [heroSearch, setHeroSearch] = useState('');

  const femHeroPhoto = useMemo(() => pickDepartmentHeroPhoto(demoImages, 'feminino'), [demoImages]);
  const mascHeroPhoto = useMemo(() => pickDepartmentHeroPhoto(demoImages, 'masculino'), [demoImages]);

  return (
    <section id="inicio" className="bg-satin-dark text-[#F7F1E7] border-b border-[#B08A45]/35">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Luxury Vintage Brand Presentation & Dual Department Entry */}
          <div className="lg:col-span-6 flex flex-col justify-between py-1 lg:py-3">
            <div>
              {/* Official Brand Emblem in Hero */}
              <div className="mb-6 flex items-center gap-4">
                <div className="w-28 sm:w-36 rounded-md overflow-hidden border border-[#B08A45]/45 bg-[#100D0A] shadow-lg shrink-0">
                  <img
                    src={settings.logoUrl || OFFICIAL_LOGO_URL}
                    alt="Maria Celina — Moda Feminina e Masculina"
                    referrerPolicy="no-referrer"
                    className="w-full h-auto block object-contain"
                  />
                </div>
                <div className="space-y-1">
                  <p className="text-[11px] font-medium tracking-[0.22em] text-[#D6B879] uppercase">
                    Boutique Vintage · Moda Feminina &amp; Masculina
                  </p>
                  <p className="text-xs tracking-[0.16em] uppercase text-[#E8DCC5]/70">
                    {settings.tagline}
                  </p>
                </div>
              </div>

              <h1 className="font-serif text-[clamp(2.2rem,4vw,3.5rem)] leading-[1.08] font-semibold text-[#F7F1E7] tracking-tight mb-4">
                SEU PRÓXIMO <span className="text-[#D6B879]">ACHADINHO</span> ESTÁ AQUI.
              </h1>

              <OrnamentalDivider variant="dark" className="my-5 mx-0 max-w-xs" />

              <p className="text-base sm:text-lg text-[#E8DCC5]/85 leading-relaxed max-w-xl mb-6">
                Moda feminina e masculina selecionada com olhar atento, calçados, acessórios e
                bijuterias esperando por uma nova história.
              </p>

              {/* Department Entry CTAs */}
              <div className="flex flex-wrap items-center gap-3 mb-5">
                <button
                  type="button"
                  onClick={() => onExploreDepartment('feminino')}
                  className="btn-gold-primary inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-3 rounded-sm text-xs sm:text-sm font-semibold tracking-[0.12em] uppercase whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>MODA FEMININA</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onExploreDepartment('masculino')}
                  className="btn-gold-secondary-dark inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-3 rounded-sm text-xs sm:text-sm font-semibold tracking-[0.12em] uppercase whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>MODA MASCULINA</span>
                  <ArrowRight className="w-4 h-4 text-[#D6B879]" />
                </button>
              </div>

              {/* Quick Storewide Search */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onGlobalSearch(heroSearch.trim());
                }}
                className="flex flex-col sm:flex-row gap-2.5 max-w-xl"
              >
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#D6B879]/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder="Buscar em toda a loja (ex.: vestido, camisa, bolsa, tamanho)..."
                    aria-label="Buscar peças em toda a loja"
                    className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-sm bg-[#1C1712] border border-[#B08A45]/45 text-sm text-[#F7F1E7] placeholder:text-[#E8DCC5]/50 focus:outline-none focus:border-[#D6B879]"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-gold-secondary-dark min-h-[44px] px-4 py-2 rounded-sm text-xs font-semibold uppercase tracking-[0.1em] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Buscar
                </button>
              </form>
            </div>

            <div className="mt-8 pt-6 border-t border-[#B08A45]/25 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 text-xs sm:text-sm text-[#E8DCC5]/80">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#D6B879]">
                  <MapPin className="w-4 h-4 text-[#B08A45] shrink-0" />
                  {settings.address}, {settings.neighborhood}
                </span>
                <span aria-hidden="true" className="text-[#B08A45]/45">
                  ·
                </span>
                <span>{settings.cityState}</span>
              </div>
              <button
                type="button"
                onClick={onOpenContact}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D6B879] hover:text-[#F7F1E7] cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Falar com a loja</span>
              </button>
            </div>
          </div>

          {/* Right Column: Real Demonstrative Photography Preview (Natural Original Colors, Non-Commercial) */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(
              [
                {
                  dept: 'feminino' as Department,
                  title: 'Moda Feminina',
                  photo: femHeroPhoto,
                },
                {
                  dept: 'masculino' as Department,
                  title: 'Moda Masculina',
                  photo: mascHeroPhoto,
                },
              ] as const
            ).map((card) => (
              <button
                key={card.dept}
                type="button"
                onClick={() => onExploreDepartment(card.dept)}
                className="group relative h-64 sm:h-full lg:min-h-[450px] rounded-xl overflow-hidden bg-[#1C1712] border border-[#B08A45]/45 shadow-[0_20px_50px_rgba(0,0,0,0.45)] text-left cursor-pointer"
              >
                {card.photo ? (
                  <SafeImage
                    src={card.photo.imageUrl}
                    alt={`${card.title} — ${card.photo.title}`}
                    eager
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#1C1712] text-[#D6B879]/80">
                    <ImageIcon className="w-10 h-10 mb-3 opacity-60" />
                    <span className="font-serif text-xl text-[#F7F1E7]">{card.title}</span>
                    <span className="text-xs text-[#E8DCC5]/65 mt-1">
                      Vitrine demonstrativa do departamento
                    </span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#100D0A]/88 via-[#100D0A]/25 to-transparent pointer-events-none" />
                <div className="absolute bottom-4 left-4 right-4 text-[#F7F1E7]">
                  <p className="text-[11px] tracking-[0.16em] uppercase text-[#D6B879]">
                    Imagem demonstrativa · {card.photo?.categoryName || 'Departamento'}
                  </p>
                  <p className="font-serif text-2xl font-semibold mt-0.5">{card.title}</p>
                  <p className="text-xs text-[#E8DCC5]/80 mt-1 inline-flex items-center gap-1 group-hover:text-[#D6B879] transition-colors">
                    <span>Explorar categorias</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Full-Width Boutique Value Strip */}
        <div className="mt-10 pt-7 border-t border-[#B08A45]/25 grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-8 text-sm">
          <div>
            <p className="font-serif text-lg font-semibold text-[#D6B879]">
              Dois departamentos independentes
            </p>
            <p className="text-[#E8DCC5]/75 mt-1 leading-relaxed">
              Vitrines exclusivas de Moda Feminina e Moda Masculina com categorias e filtros dedicados.
            </p>
          </div>
          <div>
            <p className="font-serif text-lg font-semibold text-[#D6B879]">
              Elegância acessível e consciente
            </p>
            <p className="text-[#E8DCC5]/75 mt-1 leading-relaxed">
              Renove seu guarda-roupa com charme vintage, economia e peças cheias de história.
            </p>
          </div>
          <div>
            <p className="font-serif text-lg font-semibold text-[#D6B879]">
              Atendimento exclusivo pelo WhatsApp
            </p>
            <p className="text-[#E8DCC5]/75 mt-1 leading-relaxed">
              Monte sua sacola, gere a solicitação em PDF e fale diretamente com nossa equipe.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
