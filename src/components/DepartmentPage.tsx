import { ArrowRight, ArrowUpRight, Camera, Image as ImageIcon, Search, Sparkles, Tag } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import type { Category, DemoShowcaseImage, Department, Product } from '../types';
import { DEPARTMENT_LABELS, groupCategoriesByDepartment } from '../utils/departments';
import {
  formatBRL,
  getEffectivePrice,
  hasDefinedPrice,
  hasPromoPrice,
} from '../utils/format';
import { CatalogSection } from './CatalogSection';
import { OrnamentalDivider } from './OrnamentalDivider';
import { ProductCard } from './ProductCard';
import { SafeImage } from './SafeImage';

interface DepartmentPageProps {
  department: Department;
  products: Product[];
  categories: Category[];
  demoImages: DemoShowcaseImage[];
  bagIds: string[];
  selectedCategorySlug: string;
  onlyOffers: boolean;
  onSelectCategorySlug: (slug: string) => void;
  onToggleOnlyOffers: (val: boolean) => void;
  onSwitchDepartment: (department: Department) => void;
  onViewDetails: (product: Product) => void;
  onToggleBag: (product: Product) => void;
}

export const DepartmentPage: React.FC<DepartmentPageProps> = ({
  department,
  products,
  categories,
  demoImages,
  bagIds,
  selectedCategorySlug,
  onlyOffers,
  onSelectCategorySlug,
  onToggleOnlyOffers,
  onSwitchDepartment,
  onViewDetails,
  onToggleBag,
}) => {
  const [bannerSearch, setBannerSearch] = useState('');
  const [catalogSearchQuery, setCatalogSearchQuery] = useState('');

  const info = DEPARTMENT_LABELS[department];
  const otherDepartment: Department = department === 'feminino' ? 'masculino' : 'feminino';
  const otherInfo = DEPARTMENT_LABELS[otherDepartment];

  // Strictly isolate products, categories, and demonstrative images to ONLY this department
  const deptProducts = useMemo(
    () =>
      products
        .filter((p) => p.department === department)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [products, department]
  );

  const deptCategories = useMemo(
    () => categories.filter((c) => c.department === department),
    [categories, department]
  );

  const deptDemoImages = useMemo(
    () => demoImages.filter((d) => d.active && d.department === department),
    [demoImages, department]
  );

  const bannerDemoPhoto = useMemo(
    () =>
      deptDemoImages.find((d) => d.placements.includes('department_banner')) ??
      deptDemoImages.find((d) => d.placements.includes('department_showcase')) ??
      deptDemoImages[0] ??
      null,
    [deptDemoImages]
  );

  const selectedCategory = useMemo(
    () =>
      selectedCategorySlug !== 'all'
        ? deptCategories.find((c) => c.slug === selectedCategorySlug) ?? null
        : null,
    [deptCategories, selectedCategorySlug]
  );

  const visibleShowcasePhotos = useMemo(() => {
    const showcaseList = deptDemoImages.filter(
      (d) =>
        d.placements.includes('department_showcase') ||
        d.placements.includes('category_showcase')
    );
    if (!selectedCategory) return showcaseList;
    const matching = showcaseList.filter((d) => d.categoryId === selectedCategory.id);
    return matching;
  }, [deptDemoImages, selectedCategory]);

  const groupedCategories = useMemo(
    () => groupCategoriesByDepartment(deptCategories, department),
    [deptCategories, department]
  );

  // Recent arrivals showcase (newest 3 available items in this department)
  const recentAdditions = useMemo(
    () => deptProducts.filter((p) => p.status === 'Disponível').slice(0, 3),
    [deptProducts]
  );

  // Featured & Special Offers showcase (strictly from this department)
  const featuredOffers = useMemo(
    () =>
      deptProducts
        .filter((p) => p.status === 'Disponível' && (p.isFeaturedOffer || hasPromoPrice(p)))
        .slice(0, 3),
    [deptProducts]
  );

  const scrollToDepartmentCatalog = () => {
    setTimeout(() => {
      document.getElementById('catalogo-departamento')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const handleShortcutCategory = (slug: string) => {
    onToggleOnlyOffers(false);
    onSelectCategorySlug(slug);
    scrollToDepartmentCatalog();
  };

  return (
    <main className="flex-1 bg-[#F7F1E7]">
      {/* 1. Department Hero Banner */}
      <section className="relative bg-[#100D0A] text-[#F7F1E7] border-b border-[#B08A45]/40 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between py-1">
              <div>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <span className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#D6B879]">
                    Departamento Exclusivo
                  </span>
                  <button
                    type="button"
                    onClick={() => onSwitchDepartment(otherDepartment)}
                    className="text-xs font-medium text-[#E8DCC5]/75 hover:text-[#D6B879] underline underline-offset-4 cursor-pointer"
                  >
                    Ir para {otherInfo.title} →
                  </button>
                </div>

                <h1 className="font-serif text-[clamp(2.3rem,4.5vw,3.75rem)] leading-[1.06] font-semibold text-[#F7F1E7] tracking-tight mb-4">
                  {info.title}
                </h1>

                <OrnamentalDivider variant="dark" className="my-5 mx-0 max-w-xs" />

                <p className="text-base text-[#E8DCC5]/85 leading-relaxed max-w-xl mb-6">
                  {info.subtitle}
                </p>

                {/* Department-Scoped Search Bar */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setCatalogSearchQuery(bannerSearch.trim());
                    scrollToDepartmentCatalog();
                  }}
                  className="flex flex-col sm:flex-row gap-2.5 max-w-lg mb-6"
                >
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[#D6B879]/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={bannerSearch}
                      onChange={(e) => setBannerSearch(e.target.value)}
                      placeholder={`Buscar em ${info.title} (peça, tamanho, marca)...`}
                      className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-sm bg-[#1C1712] border border-[#B08A45]/45 text-sm text-[#F7F1E7] placeholder:text-[#E8DCC5]/50 focus:outline-none focus:border-[#D6B879]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn-gold-primary min-h-[44px] px-5 py-2 rounded-sm text-xs font-semibold uppercase tracking-[0.12em] whitespace-nowrap cursor-pointer"
                  >
                    Buscar
                  </button>
                </form>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onToggleOnlyOffers(false);
                      onSelectCategorySlug('all');
                      scrollToDepartmentCatalog();
                    }}
                    className="btn-gold-secondary-dark inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-sm text-xs font-semibold uppercase tracking-[0.1em] cursor-pointer"
                  >
                    <span>Ver todo o catálogo ({deptProducts.length})</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCategorySlug('all');
                      onToggleOnlyOffers(true);
                      scrollToDepartmentCatalog();
                    }}
                    className="inline-flex items-center gap-1.5 min-h-[42px] px-3 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#D6B879] hover:text-[#F7F1E7] cursor-pointer"
                  >
                    <Tag className="w-3.5 h-3.5" />
                    <span>Ofertas de {info.short}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-64 sm:h-80 lg:h-full lg:min-h-[360px] rounded-xl overflow-hidden bg-[#1C1712] border border-[#B08A45]/40 shadow-2xl">
                {bannerDemoPhoto ? (
                  <>
                    <SafeImage
                      src={bannerDemoPhoto.imageUrl}
                      alt={`${info.title} — ${bannerDemoPhoto.title}`}
                      eager
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#100D0A]/80 via-[#100D0A]/15 to-transparent pointer-events-none" />
                    <div className="absolute bottom-4 left-4 right-4 text-[#F7F1E7]">
                      <p className="text-[11px] uppercase tracking-[0.16em] text-[#D6B879]">
                        Imagem demonstrativa · {bannerDemoPhoto.categoryName} · Não comercializável
                      </p>
                      <p className="font-serif text-lg font-medium mt-0.5 line-clamp-1">
                        {bannerDemoPhoto.title}
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center text-[#D6B879]/80">
                    <ImageIcon className="w-10 h-10 mb-3 opacity-60" />
                    <p className="font-serif text-2xl text-[#F7F1E7]">{info.title}</p>
                    <p className="text-xs text-[#E8DCC5]/70 mt-1 max-w-xs">
                      Nenhuma imagem demonstrativa destacada para o banner deste departamento.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shortcuts to ALL Department Categories */}
      <section className="py-10 sm:py-12 border-b border-[#80613B]/25 bg-[#EDE3D1]/65">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#80613B] mb-1">
                Atalhos do departamento
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1712]">
                Categorias de {info.short}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => handleShortcutCategory('all')}
              className="text-xs font-semibold uppercase tracking-wider text-[#80613B] hover:text-[#1C1712] cursor-pointer self-start sm:self-auto"
            >
              Ver todas as categorias ({deptCategories.length}) →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {groupedCategories.map(({ group, items }) => (
              <div
                key={group}
                className="rounded-xl bg-[#FCF9F4] border border-[#80613B]/30 p-5"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#80613B] pb-2.5 mb-3 border-b border-[#80613B]/20">
                  {group}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {items.map((cat) => {
                    const availableCount = deptProducts.filter(
                      (p) => p.categoryId === cat.id && p.status === 'Disponível'
                    ).length;
                    const active = selectedCategorySlug === cat.slug;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleShortcutCategory(cat.slug)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm text-xs transition-colors cursor-pointer border ${
                          active
                            ? 'bg-[#1C1712] text-[#D6B879] border-[#B08A45] font-semibold'
                            : 'bg-[#F7F1E7] text-[#1C1712] border-[#80613B]/25 hover:border-[#B08A45] hover:bg-[#EDE3D1]'
                        }`}
                      >
                        <span>{cat.name}</span>
                        {availableCount > 0 && (
                          <span className="text-[11px] opacity-80 tabular-nums">
                            ({availableCount})
                          </span>
                        )}
                        <ArrowUpRight className="w-3 h-3 opacity-70" />
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2.5. Vitrine Visual Demonstrativa das Araras (Strictly Non-Commercial) */}
      <section className="py-10 sm:py-12 border-b border-[#80613B]/25 bg-[#F7F1E7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.2em] uppercase text-[#80613B] mb-1">
                <Camera className="w-3.5 h-3.5 text-[#B08A45]" />
                <span>Acervo Visual Demonstrativo · Sem venda direta</span>
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1712]">
                {selectedCategory
                  ? `Referências visuais — ${selectedCategory.name}`
                  : `Fotografias reais da loja — ${info.short}`}
              </h2>
            </div>

            {selectedCategory && (
              <button
                type="button"
                onClick={() => onSelectCategorySlug('all')}
                className="text-xs font-semibold uppercase tracking-wider text-[#80613B] hover:text-[#1C1712] cursor-pointer self-start sm:self-auto"
              >
                Ver todas as referências de {info.short} →
              </button>
            )}
          </div>

          {visibleShowcasePhotos.length === 0 ? (
            <div className="p-8 rounded-xl bg-[#FCF9F4] border border-[#80613B]/25 text-center">
              <ImageIcon className="w-8 h-8 mx-auto mb-2.5 text-[#80613B]/60" />
              <p className="font-serif text-xl text-[#1C1712]">
                Nenhuma fotografia demonstrativa associada{' '}
                {selectedCategory ? `a ${selectedCategory.name}` : `a ${info.short}`} ainda.
              </p>
              <p className="text-xs sm:text-sm text-[#493729]/75 mt-1">
                Novas imagens reais das categorias podem ser enviadas pelo Painel Administrativo.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {visibleShowcasePhotos.map((photo) => {
                const cat = deptCategories.find((c) => c.id === photo.categoryId);
                return (
                  <article
                    key={photo.id}
                    className="flex flex-col rounded-xl bg-[#FCF9F4] border border-[#80613B]/30 overflow-hidden shadow-xs"
                  >
                    <button
                      type="button"
                      onClick={() => cat && handleShortcutCategory(cat.slug)}
                      className="aspect-[3/4] w-full bg-[#EDE3D1] overflow-hidden cursor-pointer"
                    >
                      <SafeImage
                        src={photo.imageUrl}
                        alt={`${photo.categoryName} — ${photo.title}`}
                        className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                      />
                    </button>
                    <div className="p-4 flex flex-col flex-1 justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#80613B]">
                          {photo.categoryName} · Referência demonstrativa
                        </p>
                        <h3 className="font-serif text-lg font-semibold text-[#1C1712] mt-0.5 line-clamp-1">
                          {photo.title}
                        </h3>
                        {photo.visualNotes && (
                          <p className="text-xs text-[#493729]/80 mt-1 line-clamp-2">
                            {photo.visualNotes}
                          </p>
                        )}
                      </div>
                      <div className="pt-2.5 border-t border-[#80613B]/15 flex items-center justify-between gap-2 text-[11px] text-[#493729]/70">
                        <span>Imagem ilustrativa · Não comercializável</span>
                        {cat && (
                          <button
                            type="button"
                            onClick={() => handleShortcutCategory(cat.slug)}
                            className="font-semibold text-[#80613B] hover:text-[#1C1712] inline-flex items-center gap-0.5 shrink-0 cursor-pointer"
                          >
                            <span>Explorar categoria</span>
                            <ArrowUpRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 3. Vitrine de Novidades & Produtos Recém-Adicionados */}
      {recentAdditions.length > 0 && (
        <section className="py-12 border-b border-[#80613B]/25 bg-[#F7F1E7]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.2em] uppercase text-[#80613B] mb-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#B08A45]" />
                  <span>Vitrine de novidades</span>
                </p>
                <h2 className="font-serif text-3xl font-semibold text-[#1C1712]">
                  Recém-adicionados em {info.short}
                </h2>
              </div>
              <button
                type="button"
                onClick={scrollToDepartmentCatalog}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#493729] hover:text-[#B08A45] cursor-pointer"
              >
                <span>Filtrar todo o acervo</span>
                <ArrowRight className="w-4 h-4 text-[#B08A45]" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentAdditions.map((prod) => (
                <ProductCard
                  key={prod.id}
                  product={prod}
                  inBag={bagIds.includes(prod.id)}
                  showDepartmentBadge={false}
                  onViewDetails={onViewDetails}
                  onToggleBag={onToggleBag}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Produtos em Destaque & Ofertas Especiais do Departamento */}
      {featuredOffers.length > 0 && (
        <section className="py-12 border-b border-[#B08A45]/35 bg-satin-dark text-[#F7F1E7]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#D6B879] mb-1">
                  Produtos em destaque · {info.title}
                </p>
                <h2 className="font-serif text-3xl font-semibold text-[#F7F1E7]">
                  Ofertas Especiais — {info.short}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSelectCategorySlug('all');
                  onToggleOnlyOffers(true);
                  scrollToDepartmentCatalog();
                }}
                className="btn-gold-primary inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-sm text-xs font-semibold tracking-[0.1em] uppercase whitespace-nowrap cursor-pointer"
              >
                <span>Ver todas as ofertas</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredOffers.map((item) => {
                const effectivePrice = getEffectivePrice(item);
                const hasPrice = hasDefinedPrice(item);
                const promo = hasPromoPrice(item);
                return (
                  <article
                    key={item.id}
                    className="flex flex-col rounded-xl bg-[#F7F1E7] text-[#1C1712] overflow-hidden border border-[#B08A45]/50 shadow-xl"
                  >
                    <button
                      type="button"
                      onClick={() => onViewDetails(item)}
                      className="aspect-[3/4] w-full bg-[#EDE3D1] overflow-hidden cursor-pointer"
                    >
                      <SafeImage
                        src={item.images[0]}
                        alt={item.name}
                        fallbackTitle={item.name}
                        className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                      />
                    </button>
                    <div className="p-5 flex flex-col flex-1">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#493729]/75 mb-1">
                        <span className="font-medium text-[#80613B]">
                          {item.categoryName}
                          {item.size ? ` · Tam. ${item.size}` : ''}
                        </span>
                        {item.isDemo && (
                          <span className="font-semibold tracking-wider text-[#80613B]">EXEMPLO</span>
                        )}
                      </div>
                      <h3 className="font-serif text-xl font-semibold text-[#1C1712] mb-3 line-clamp-2">
                        {item.name}
                      </h3>
                      <div className="mt-auto pt-3 border-t border-[#80613B]/20 flex items-center justify-between gap-3">
                        <div>
                          {hasPrice ? (
                            <>
                              {promo && (
                                <span className="block text-xs text-[#493729]/55 line-through tabular-nums">
                                  {formatBRL(item.price)}
                                </span>
                              )}
                              <span className="text-lg font-bold text-[#80613B] tabular-nums">
                                {formatBRL(effectivePrice)}
                              </span>
                            </>
                          ) : (
                            <span className="text-sm font-semibold text-[#80613B]">
                              Valor sob consulta
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onViewDetails(item)}
                          className="btn-gold-primary min-h-[40px] px-4 py-2 rounded-sm text-xs font-semibold tracking-wide whitespace-nowrap cursor-pointer"
                        >
                          Ver peça
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 5. Complete Department Catalog & Working Multi-Filters */}
      <CatalogSection
        products={products}
        categories={categories}
        bagIds={bagIds}
        department={department}
        selectedCategorySlug={selectedCategorySlug}
        onlyOffers={onlyOffers}
        initialSearchQuery={catalogSearchQuery}
        isFullCatalogView
        showDepartmentOnCards={false}
        sectionId="catalogo-departamento"
        onSelectCategorySlug={onSelectCategorySlug}
        onToggleOnlyOffers={onToggleOnlyOffers}
        onViewDetails={onViewDetails}
        onToggleBag={onToggleBag}
      />
    </main>
  );
};
