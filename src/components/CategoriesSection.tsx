import { ArrowRight, ArrowUpRight } from 'lucide-react';
import React from 'react';
import type { Category, DemoShowcaseImage, Department, Product } from '../types';
import { DEPARTMENT_LABELS, groupCategoriesByDepartment } from '../utils/departments';
import { OrnamentalDivider } from './OrnamentalDivider';
import { SafeImage } from './SafeImage';

interface CategoriesSectionProps {
  categories: Category[];
  products: Product[];
  demoImages: DemoShowcaseImage[];
  onSelectDepartment: (department: Department, categorySlug?: string) => void;
}

export const CategoriesSection: React.FC<CategoriesSectionProps> = ({
  categories,
  products,
  demoImages,
  onSelectDepartment,
}) => {
  return (
    <section
      id="categorias"
      className="py-12 sm:py-16 border-b border-[#80613B]/25 bg-[#EDE3D1]/70"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#80613B] mb-1.5">
            Organização do acervo
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1712] mb-2">
            Departamentos &amp; Categorias
          </h2>
          <OrnamentalDivider className="my-4 mx-0 max-w-xs" />
          <p className="text-sm sm:text-base text-[#493729]/85">
            Explore os departamentos por fotografias reais das nossas araras (referências visuais
            não comercializáveis) e navegue pelas categorias de Moda Feminina e Moda Masculina.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {(['feminino', 'masculino'] as Department[]).map((dept) => {
            const label = DEPARTMENT_LABELS[dept];
            const groups = groupCategoriesByDepartment(categories, dept);
            const deptAvailableCount = products.filter(
              (p) => p.department === dept && p.status === 'Disponível'
            ).length;

            // Group real demonstrative category showcase photos (1 per category card, max 6)
            const deptDemoPhotos = demoImages.filter(
              (img) =>
                img.active &&
                img.department === dept &&
                img.placements.includes('category_showcase')
            );
            const categoryShowcaseMap = new Map<string, DemoShowcaseImage>();
            for (const photo of deptDemoPhotos) {
              if (!categoryShowcaseMap.has(photo.categoryId)) {
                categoryShowcaseMap.set(photo.categoryId, photo);
              }
            }
            const showcaseEntries = Array.from(categoryShowcaseMap.values()).slice(0, 6);

            return (
              <div
                key={dept}
                className="rounded-xl bg-[#FCF9F4] border border-[#80613B]/35 p-6 sm:p-7 flex flex-col justify-between shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b border-[#80613B]/20">
                    <div>
                      <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#80613B]">
                        {deptAvailableCount > 0
                          ? deptAvailableCount === 1
                            ? '1 peça cadastrada disponível'
                            : `${deptAvailableCount} peças cadastradas disponíveis`
                          : 'Acervo visual demonstrativo'}
                      </p>
                      <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1712] mt-0.5">
                        {label.title}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectDepartment(dept)}
                      className="btn-gold-primary inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-sm text-xs font-semibold tracking-[0.08em] uppercase whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Abrir vitrine</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Real Store Demonstrative Category Photos (Strict Non-Commercial Navigation) */}
                  {showcaseEntries.length > 0 && (
                    <div className="mb-6">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#80613B] mb-2.5">
                        Destaques visuais das araras · Referência demonstrativa
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {showcaseEntries.map((photo) => {
                          const cat = categories.find((c) => c.id === photo.categoryId);
                          return (
                            <button
                              key={photo.id}
                              type="button"
                              onClick={() => onSelectDepartment(dept, cat?.slug)}
                              className="group relative aspect-[4/3] rounded-lg overflow-hidden bg-[#1C1712] border border-[#80613B]/30 text-left cursor-pointer"
                            >
                              <SafeImage
                                src={photo.imageUrl}
                                alt={`${photo.categoryName} — ${photo.title}`}
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-[#100D0A]/85 via-[#100D0A]/15 to-transparent pointer-events-none" />
                              <div className="absolute bottom-2 left-2.5 right-2.5 text-[#F7F1E7]">
                                <p className="font-serif text-sm font-semibold leading-tight line-clamp-1">
                                  {photo.categoryName}
                                </p>
                                <p className="text-[10px] text-[#E8DCC5]/80">
                                  Imagem demonstrativa
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="space-y-4">
                    {groups.map(({ group, items }) => (
                      <div key={group}>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#80613B] mb-2">
                          {group}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {items.map((cat) => {
                            const count = products.filter(
                              (p) => p.categoryId === cat.id && p.status === 'Disponível'
                            ).length;
                            return (
                              <button
                                key={cat.id}
                                type="button"
                                onClick={() => onSelectDepartment(dept, cat.slug)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm bg-[#F7F1E7] border border-[#80613B]/25 text-xs text-[#1C1712] hover:border-[#B08A45] hover:bg-[#EDE3D1] transition-colors cursor-pointer"
                              >
                                <span>{cat.name}</span>
                                {count > 0 && (
                                  <span className="text-[11px] text-[#80613B] tabular-nums font-medium">
                                    ({count})
                                  </span>
                                )}
                                <ArrowUpRight className="w-3 h-3 text-[#80613B]/70" />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
