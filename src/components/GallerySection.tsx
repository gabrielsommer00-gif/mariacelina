import { ArrowUpRight, Camera, ChevronLeft, ChevronRight, X } from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import type { DemoShowcaseImage, Department } from '../types';
import { slugifyText } from '../utils/departments';
import { OrnamentalDivider } from './OrnamentalDivider';
import { SafeImage } from './SafeImage';

interface GallerySectionProps {
  demoImages: DemoShowcaseImage[];
  onSelectDepartment: (department: Department, categorySlug?: string) => void;
}

export const GallerySection: React.FC<GallerySectionProps> = ({
  demoImages,
  onSelectDepartment,
}) => {
  const [deptFilter, setDeptFilter] = useState<'all' | Department>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const activeImages = useMemo(
    () =>
      demoImages
        .filter((img) => img.active)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [demoImages]
  );

  const filteredImages = useMemo(() => {
    if (deptFilter === 'all') return activeImages;
    return activeImages.filter((img) => img.department === deptFilter);
  }, [activeImages, deptFilter]);

  const femCount = useMemo(
    () => activeImages.filter((img) => img.department === 'feminino').length,
    [activeImages]
  );
  const mascCount = useMemo(
    () => activeImages.filter((img) => img.department === 'masculino').length,
    [activeImages]
  );

  const activeLightboxItem =
    lightboxIndex !== null && filteredImages[lightboxIndex]
      ? filteredImages[lightboxIndex]
      : null;

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null || filteredImages.length === 0
            ? null
            : (prev + 1) % filteredImages.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null || filteredImages.length === 0
            ? null
            : (prev - 1 + filteredImages.length) % filteredImages.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, filteredImages.length]);

  useEffect(() => {
    setLightboxIndex(null);
  }, [deptFilter]);

  if (activeImages.length === 0) return null;

  return (
    <section
      id="galeria"
      className="py-12 sm:py-16 border-b border-[#80613B]/25 bg-[#EDE3D1]/65"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.2em] uppercase text-[#80613B] mb-1.5">
              <Camera className="w-3.5 h-3.5 text-[#B08A45]" />
              <span>Registros reais da boutique</span>
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1712]">
              Galeria Visual da Loja
            </h2>
            <p className="text-sm text-[#493729]/80 mt-1.5 max-w-2xl">
              Fotografias dos ambientes, manequins, bijuterias e expositores do Brechó Maria
              Celina para ilustrar o acervo presencial.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filtrar galeria visual por departamento"
            className="inline-flex items-center gap-1 p-1 rounded-sm bg-[#FCF9F4] border border-[#80613B]/30 self-start md:self-auto"
          >
            {(
              [
                { id: 'all', label: `Todas (${activeImages.length})` },
                { id: 'feminino', label: `Feminino (${femCount})` },
                { id: 'masculino', label: `Masculino (${mascCount})` },
              ] as const
            ).map((tab) => {
              const active = deptFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setDeptFilter(tab.id)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-sm text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1C1712] text-[#D6B879]'
                      : 'text-[#493729] hover:text-[#1C1712]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <OrnamentalDivider className="mb-8 mx-0 max-w-sm" />

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {filteredImages.map((item, idx) => (
            <article
              key={item.id}
              className="group flex flex-col rounded-xl bg-[#FCF9F4] border border-[#80613B]/25 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B08A45] hover:shadow-[0_10px_24px_rgba(28,23,18,0.08)]"
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(idx)}
                aria-label={`Ampliar fotografia: ${item.title}`}
                className="relative aspect-[3/4] w-full bg-[#EDE3D1] overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-[#B08A45]"
              >
                <SafeImage
                  src={item.imageUrl}
                  alt={item.title}
                  fallbackTitle={item.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </button>

              <div className="p-3 sm:p-3.5 flex flex-col flex-1 justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#80613B] truncate">
                    {item.department === 'masculino' ? 'Masculino' : 'Feminino'} ·{' '}
                    {item.categoryName}
                  </p>
                  <h3 className="font-serif text-sm sm:text-base font-semibold text-[#1C1712] mt-0.5 line-clamp-2 leading-snug">
                    {item.title}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onSelectDepartment(item.department, slugifyText(item.categoryName))
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#493729]/80 hover:text-[#80613B] transition-colors self-start cursor-pointer"
                >
                  <span>Explorar categoria</span>
                  <ArrowUpRight className="w-3 h-3 text-[#B08A45]" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeLightboxItem && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-[#100D0A]/90 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.title}
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative w-full max-w-4xl bg-[#FCF9F4] rounded-xl border border-[#B08A45]/50 overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="md:col-span-7 bg-[#100D0A] flex items-center justify-center max-h-[75vh]">
              <SafeImage
                src={activeLightboxItem.imageUrl}
                alt={activeLightboxItem.title}
                eager
                className="w-full h-full max-h-[75vh] object-contain"
              />
            </div>

            <div className="md:col-span-5 p-6 flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#80613B]">
                    {activeLightboxItem.department === 'masculino' ? 'Masculino' : 'Feminino'} ·{' '}
                    {activeLightboxItem.categoryName}
                  </p>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(null)}
                    aria-label="Fechar visualização"
                    className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-sm text-[#493729] hover:bg-[#EDE3D1] cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <h3 className="font-serif text-2xl font-semibold text-[#1C1712] leading-snug mb-3">
                  {activeLightboxItem.title}
                </h3>

                {activeLightboxItem.visualNotes && (
                  <p className="text-sm text-[#493729]/85 leading-relaxed mb-4">
                    {activeLightboxItem.visualNotes}
                  </p>
                )}

                <p className="text-xs text-[#80613B] font-medium">
                  Imagem demonstrativa do ambiente e acervo da loja · Não comercializável
                  individualmente.
                </p>
              </div>

              <div className="space-y-3 pt-4 border-t border-[#80613B]/20">
                <button
                  type="button"
                  onClick={() => {
                    const dept = activeLightboxItem.department;
                    const slug = slugifyText(activeLightboxItem.categoryName);
                    setLightboxIndex(null);
                    onSelectDepartment(dept, slug);
                  }}
                  className="btn-gold-primary w-full min-h-[42px] px-4 py-2 rounded-sm text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Ver {activeLightboxItem.categoryName} no catálogo</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>

                {filteredImages.length > 1 && (
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex(
                          (lightboxIndex - 1 + filteredImages.length) % filteredImages.length
                        )
                      }
                      className="btn-gold-secondary-light inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 rounded-sm text-xs font-semibold cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Anterior</span>
                    </button>
                    <span className="text-xs text-[#493729]/75 tabular-nums">
                      {lightboxIndex + 1} / {filteredImages.length}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex((lightboxIndex + 1) % filteredImages.length)
                      }
                      className="btn-gold-secondary-light inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 rounded-sm text-xs font-semibold cursor-pointer"
                    >
                      <span>Próxima</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
