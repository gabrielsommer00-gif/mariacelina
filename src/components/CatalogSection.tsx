import { ArrowRight, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import type { Category, Department, Product, ProductStatus } from '../types';
import {
  DEPARTMENT_LABELS,
  groupCategoriesByDepartment,
} from '../utils/departments';
import { getEffectivePrice, hasDefinedPrice, hasPromoPrice } from '../utils/format';
import { OrnamentalDivider } from './OrnamentalDivider';
import { ProductCard } from './ProductCard';

type PriceRangeKey = 'all' | 'up-50' | '50-100' | '100-180' | 'over-180';

interface CatalogSectionProps {
  products: Product[];
  categories: Category[];
  bagIds: string[];
  department?: Department;
  selectedCategorySlug: string;
  onlyOffers: boolean;
  initialSearchQuery?: string;
  isFullCatalogView?: boolean;
  showDepartmentOnCards?: boolean;
  sectionId?: string;
  onSelectCategorySlug: (slug: string) => void;
  onToggleOnlyOffers: (val: boolean) => void;
  onViewDetails: (product: Product) => void;
  onToggleBag: (product: Product) => void;
  onOpenFullCatalog?: () => void;
}

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  products,
  categories,
  bagIds,
  department,
  selectedCategorySlug,
  onlyOffers,
  initialSearchQuery = '',
  isFullCatalogView = false,
  showDepartmentOnCards,
  sectionId = 'garimpos',
  onSelectCategorySlug,
  onToggleOnlyOffers,
  onViewDetails,
  onToggleBag,
  onOpenFullCatalog,
}) => {
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [globalDeptFilter, setGlobalDeptFilter] = useState<'all' | Department>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ProductStatus>('all');
  const [sizeFilter, setSizeFilter] = useState('all');
  const [colorFilter, setColorFilter] = useState('all');
  const [brandFilter, setBrandFilter] = useState('all');
  const [conditionFilter, setConditionFilter] = useState('all');
  const [priceRange, setPriceRange] = useState<PriceRangeKey>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'price-asc' | 'price-desc'>('recent');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(true);

  useEffect(() => {
    setSearchQuery(initialSearchQuery);
  }, [initialSearchQuery]);

  // Reset sub-filters when switching between Feminino and Masculino
  useEffect(() => {
    setSizeFilter('all');
    setColorFilter('all');
    setBrandFilter('all');
    setConditionFilter('all');
    setPriceRange('all');
    setStatusFilter('all');
    if (department) {
      setGlobalDeptFilter('all');
    }
  }, [department]);

  const effectiveDeptScope: Department | undefined =
    department ?? (globalDeptFilter !== 'all' ? globalDeptFilter : undefined);

  const scopedProducts = useMemo(() => {
    if (!effectiveDeptScope) return products;
    return products.filter((p) => p.department === effectiveDeptScope);
  }, [products, effectiveDeptScope]);

  const scopedCategories = useMemo(() => {
    if (!effectiveDeptScope) return categories;
    return categories.filter((c) => c.department === effectiveDeptScope);
  }, [categories, effectiveDeptScope]);

  const groupedCategories = useMemo(() => {
    if (effectiveDeptScope) {
      return groupCategoriesByDepartment(scopedCategories, effectiveDeptScope);
    }
    return [];
  }, [scopedCategories, effectiveDeptScope]);

  // Build real dynamic filter options from scopedProducts
  const availableSizes = useMemo(() => {
    const set = new Set<string>();
    for (const p of scopedProducts) {
      if (p.size && p.size.trim()) set.add(p.size.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [scopedProducts]);

  const availableColors = useMemo(() => {
    const set = new Set<string>();
    for (const p of scopedProducts) {
      if (p.color && p.color.trim() && p.color !== 'Não informada') {
        set.add(p.color.trim());
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [scopedProducts]);

  const availableBrands = useMemo(() => {
    const set = new Set<string>();
    for (const p of scopedProducts) {
      if (p.brand && p.brand.trim()) set.add(p.brand.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [scopedProducts]);

  const availableConditions = useMemo(() => {
    const set = new Set<string>();
    for (const p of scopedProducts) {
      if (p.condition && p.condition !== 'Não especificado') set.add(p.condition);
    }
    return Array.from(set);
  }, [scopedProducts]);

  const hasDemoItems = scopedProducts.some((p) => p.isDemo);
  const hasRealItems = scopedProducts.some((p) => !p.isDemo);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = scopedProducts.filter((p) => {
      if (onlyOffers && !p.isFeaturedOffer && !hasPromoPrice(p)) {
        return false;
      }
      if (selectedCategorySlug !== 'all') {
        const matchingCats = scopedCategories.filter((c) => c.slug === selectedCategorySlug);
        if (matchingCats.length > 0 && !matchingCats.some((c) => c.id === p.categoryId)) {
          return false;
        }
      }
      if (statusFilter !== 'all' && p.status !== statusFilter) {
        return false;
      }
      if (sizeFilter !== 'all' && p.size.trim() !== sizeFilter) {
        return false;
      }
      if (colorFilter !== 'all' && p.color.trim() !== colorFilter) {
        return false;
      }
      if (brandFilter !== 'all' && (p.brand || '').trim() !== brandFilter) {
        return false;
      }
      if (conditionFilter !== 'all' && p.condition !== conditionFilter) {
        return false;
      }
      if (priceRange !== 'all') {
        if (!hasDefinedPrice(p)) return false;
        const eff = getEffectivePrice(p);
        if (priceRange === 'up-50' && eff > 50) return false;
        if (priceRange === '50-100' && (eff < 50 || eff > 100)) return false;
        if (priceRange === '100-180' && (eff < 100 || eff > 180)) return false;
        if (priceRange === 'over-180' && eff <= 180) return false;
      }
      if (query) {
        const deptName = p.department === 'masculino' ? 'masculino masculina' : 'feminino feminina';
        const haystack =
          `${p.id} ${p.name} ${p.description} ${p.categoryName} ${p.subcategory || ''} ${p.brand || ''} ${p.size} ${p.color} ${p.condition} ${deptName}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => {
        const aHas = hasDefinedPrice(a);
        const bHas = hasDefinedPrice(b);
        if (aHas !== bHas) return aHas ? -1 : 1;
        if (!aHas && !bHas) {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        return getEffectivePrice(a) - getEffectivePrice(b);
      });
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => {
        const aHas = hasDefinedPrice(a);
        const bHas = hasDefinedPrice(b);
        if (aHas !== bHas) return aHas ? -1 : 1;
        if (!aHas && !bHas) {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        return getEffectivePrice(b) - getEffectivePrice(a);
      });
    }
    return [...list].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [
    scopedProducts,
    scopedCategories,
    onlyOffers,
    selectedCategorySlug,
    statusFilter,
    sizeFilter,
    colorFilter,
    brandFilter,
    conditionFilter,
    priceRange,
    searchQuery,
    sortBy,
  ]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    (!department && globalDeptFilter !== 'all') ||
    selectedCategorySlug !== 'all' ||
    onlyOffers ||
    statusFilter !== 'all' ||
    sizeFilter !== 'all' ||
    colorFilter !== 'all' ||
    brandFilter !== 'all' ||
    conditionFilter !== 'all' ||
    priceRange !== 'all';

  const resetAllFilters = () => {
    setSearchQuery('');
    setGlobalDeptFilter('all');
    setStatusFilter('all');
    setSizeFilter('all');
    setColorFilter('all');
    setBrandFilter('all');
    setConditionFilter('all');
    setPriceRange('all');
    onSelectCategorySlug('all');
    onToggleOnlyOffers(false);
  };

  const displayedProducts = isFullCatalogView ? filteredProducts : filteredProducts.slice(0, 9);
  const deptInfo = department ? DEPARTMENT_LABELS[department] : null;
  const shouldShowDeptBadge = showDepartmentOnCards ?? !department;

  // Categories shown in quick tabs: only categories that actually match or all active in scope
  const quickTabCategories = useMemo(() => {
    const seenSlugs = new Set<string>();
    const unique: Category[] = [];
    for (const c of scopedCategories) {
      if (!seenSlugs.has(c.slug)) {
        seenSlugs.add(c.slug);
        unique.push(c);
      }
    }
    return unique;
  }, [scopedCategories]);

  return (
    <section
      id={sectionId}
      className="py-12 sm:py-16 border-b border-[#80613B]/25 bg-[#F7F1E7]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#80613B] mb-1.5">
              {deptInfo
                ? `Catálogo exclusivo · ${deptInfo.title}`
                : onlyOffers
                  ? 'Seleção especial em toda a loja'
                  : 'Busca & vitrine geral'}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1712]">
              {deptInfo
                ? onlyOffers
                  ? `Ofertas — ${deptInfo.short}`
                  : `Acervo ${deptInfo.short}`
                : onlyOffers
                  ? 'Ofertas e Achadinhos'
                  : isFullCatalogView
                    ? 'Buscar em Toda a Loja'
                    : 'Destaques Recentes'}
            </h2>
          </div>

          {!isFullCatalogView && onOpenFullCatalog && (
            <button
              type="button"
              onClick={onOpenFullCatalog}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#493729] hover:text-[#B08A45] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Ver catálogo completo ({products.length})</span>
              <ArrowRight className="w-4 h-4 text-[#B08A45]" />
            </button>
          )}
        </div>

        <OrnamentalDivider className="mb-8 mx-0 max-w-sm" />

        {/* Clear Demo Notice when example pieces are present */}
        {hasDemoItems && (
          <div className="mb-6 px-4 py-3 rounded-lg bg-[#E8DCC5]/70 border border-[#B08A45]/40 text-xs sm:text-sm text-[#1C1712]/90 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <strong className="text-[#1C1712]">Modo Demonstrativo:</strong> As peças marcadas
              como <span className="font-semibold text-[#80613B]">EXEMPLO</span> ilustram o
              funcionamento do catálogo. Preços e estoque reais da loja são gerenciados no Painel
              Administrativo.
            </div>
            {hasRealItems && (
              <span className="text-xs font-medium text-[#493729] shrink-0">
                Peças reais e exemplos identificados separadamente
              </span>
            )}
          </div>
        )}

        {/* Search & Department Bar */}
        <div className="mb-6 space-y-4">
          {!department && isFullCatalogView && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#80613B] mr-1">
                Departamento:
              </span>
              {(
                [
                  { id: 'all', label: 'Toda a loja' },
                  { id: 'feminino', label: 'Moda Feminina' },
                  { id: 'masculino', label: 'Moda Masculina' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setGlobalDeptFilter(opt.id);
                    onSelectCategorySlug('all');
                  }}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-sm text-xs font-semibold transition-colors cursor-pointer border ${
                    globalDeptFilter === opt.id
                      ? 'bg-[#1C1712] text-[#D6B879] border-[#B08A45]'
                      : 'bg-[#FCF9F4] text-[#493729] border-[#80613B]/30 hover:border-[#B08A45]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-col lg:flex-row gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#80613B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  deptInfo
                    ? `Buscar em ${deptInfo.title} (nome, marca, cor, tamanho ou código)...`
                    : 'Buscar por peça, marca, cor, tamanho ou código em toda a loja...'
                }
                aria-label="Buscar peças no catálogo"
                className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-sm bg-[#FCF9F4] border border-[#80613B]/35 text-sm text-[#1C1712] placeholder:text-[#493729]/45 focus:outline-none focus:border-[#B08A45]"
              />
            </div>

            {/* Sort, Offers & Filter Toggle */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowAdvancedFilters((prev) => !prev)}
                className={`inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-sm text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                  showAdvancedFilters
                    ? 'bg-[#EDE3D1] text-[#1C1712] border-[#B08A45]'
                    : 'bg-[#FCF9F4] text-[#493729] border-[#80613B]/35'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4 text-[#80613B]" />
                <span>Filtros</span>
              </button>

              <select
                aria-label="Ordenar peças"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'recent' | 'price-asc' | 'price-desc')}
                className="min-h-[44px] px-3 py-2 rounded-sm bg-[#FCF9F4] border border-[#80613B]/35 text-sm text-[#1C1712] focus:outline-none focus:border-[#B08A45] cursor-pointer"
              >
                <option value="recent">Mais recentes</option>
                <option value="price-asc">Menor preço</option>
                <option value="price-desc">Maior preço</option>
              </select>

              <button
                type="button"
                onClick={() => onToggleOnlyOffers(!onlyOffers)}
                className={`min-h-[44px] px-4 py-2 rounded-sm text-xs sm:text-sm font-semibold tracking-wide border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  onlyOffers
                    ? 'btn-gold-primary'
                    : 'bg-[#FCF9F4] text-[#493729] border-[#80613B]/35 hover:border-[#B08A45] hover:bg-[#EDE3D1]/60'
                }`}
              >
                Apenas Ofertas
              </button>
            </div>
          </div>

          {/* Multi-Filter Controls Bar */}
          {showAdvancedFilters && (
            <div className="p-4 rounded-xl bg-[#FCF9F4] border border-[#80613B]/25 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
              {/* Categoria */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#80613B] mb-1">
                  Categoria
                </label>
                <select
                  aria-label="Filtrar por categoria"
                  value={selectedCategorySlug}
                  onChange={(e) => onSelectCategorySlug(e.target.value)}
                  className="w-full min-h-[40px] px-2.5 py-1.5 rounded-sm bg-[#F7F1E7] border border-[#80613B]/30 text-xs sm:text-sm text-[#1C1712] focus:outline-none focus:border-[#B08A45] cursor-pointer"
                >
                  <option value="all">Todas as categorias</option>
                  {groupedCategories.length > 0
                    ? groupedCategories.map(({ group, items }) => (
                        <optgroup key={group} label={group}>
                          {items.map((cat) => (
                            <option key={cat.id} value={cat.slug}>
                              {cat.name}
                            </option>
                          ))}
                        </optgroup>
                      ))
                    : quickTabCategories.map((cat) => (
                        <option key={cat.id} value={cat.slug}>
                          {cat.name}
                        </option>
                      ))}
                </select>
              </div>

              {/* Tamanho */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#80613B] mb-1">
                  Tamanho
                </label>
                <select
                  aria-label="Filtrar por tamanho"
                  value={sizeFilter}
                  onChange={(e) => setSizeFilter(e.target.value)}
                  className="w-full min-h-[40px] px-2.5 py-1.5 rounded-sm bg-[#F7F1E7] border border-[#80613B]/30 text-xs sm:text-sm text-[#1C1712] focus:outline-none focus:border-[#B08A45] cursor-pointer"
                >
                  <option value="all">Todos os tamanhos</option>
                  {availableSizes.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </div>

              {/* Faixa de preço */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#80613B] mb-1">
                  Faixa de preço
                </label>
                <select
                  aria-label="Filtrar por faixa de preço"
                  value={priceRange}
                  onChange={(e) => setPriceRange(e.target.value as PriceRangeKey)}
                  className="w-full min-h-[40px] px-2.5 py-1.5 rounded-sm bg-[#F7F1E7] border border-[#80613B]/30 text-xs sm:text-sm text-[#1C1712] focus:outline-none focus:border-[#B08A45] cursor-pointer"
                >
                  <option value="all">Qualquer preço</option>
                  <option value="up-50">Até R$ 50</option>
                  <option value="50-100">R$ 50 a R$ 100</option>
                  <option value="100-180">R$ 100 a R$ 180</option>
                  <option value="over-180">Acima de R$ 180</option>
                </select>
              </div>

              {/* Cor */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#80613B] mb-1">
                  Cor
                </label>
                <select
                  aria-label="Filtrar por cor"
                  value={colorFilter}
                  onChange={(e) => setColorFilter(e.target.value)}
                  className="w-full min-h-[40px] px-2.5 py-1.5 rounded-sm bg-[#F7F1E7] border border-[#80613B]/30 text-xs sm:text-sm text-[#1C1712] focus:outline-none focus:border-[#B08A45] cursor-pointer"
                >
                  <option value="all">Todas as cores</option>
                  {availableColors.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Marca / Conservação */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#80613B] mb-1">
                  Estado de conservação
                </label>
                <select
                  aria-label="Filtrar por estado de conservação"
                  value={conditionFilter}
                  onChange={(e) => setConditionFilter(e.target.value)}
                  className="w-full min-h-[40px] px-2.5 py-1.5 rounded-sm bg-[#F7F1E7] border border-[#80613B]/30 text-xs sm:text-sm text-[#1C1712] focus:outline-none focus:border-[#B08A45] cursor-pointer"
                >
                  <option value="all">Todos os estados</option>
                  {availableConditions.map((cond) => (
                    <option key={cond} value={cond}>
                      {cond}
                    </option>
                  ))}
                </select>
              </div>

              {/* Marca & Disponibilidade */}
              <div className="grid grid-cols-2 sm:grid-cols-1 gap-2">
                {availableBrands.length > 0 ? (
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#80613B] mb-1">
                      Marca
                    </label>
                    <select
                      aria-label="Filtrar por marca"
                      value={brandFilter}
                      onChange={(e) => setBrandFilter(e.target.value)}
                      className="w-full min-h-[40px] px-2.5 py-1.5 rounded-sm bg-[#F7F1E7] border border-[#80613B]/30 text-xs sm:text-sm text-[#1C1712] focus:outline-none focus:border-[#B08A45] cursor-pointer"
                    >
                      <option value="all">Todas as marcas</option>
                      {availableBrands.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#80613B] mb-1">
                      Disponibilidade
                    </label>
                    <select
                      aria-label="Filtrar por disponibilidade"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value as 'all' | ProductStatus)}
                      className="w-full min-h-[40px] px-2.5 py-1.5 rounded-sm bg-[#F7F1E7] border border-[#80613B]/30 text-xs sm:text-sm text-[#1C1712] focus:outline-none focus:border-[#B08A45] cursor-pointer"
                    >
                      <option value="all">Todas</option>
                      <option value="Disponível">Disponíveis</option>
                      <option value="Reservado">Reservadas</option>
                      <option value="Vendido">Vendidas</option>
                    </select>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Category Interactive Tabs + Active Results Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Atalhos de categoria"
              className="flex items-center gap-1.5 overflow-x-auto pb-1 flex-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategorySlug === 'all'}
                onClick={() => onSelectCategorySlug('all')}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-sm text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  selectedCategorySlug === 'all'
                    ? 'bg-[#1C1712] text-[#D6B879] border-[#B08A45]'
                    : 'bg-[#EDE3D1]/80 text-[#493729] border-[#80613B]/20 hover:bg-[#E8DCC5] hover:border-[#80613B]/45'
                }`}
              >
                Todas
              </button>
              {quickTabCategories
                .filter((cat) =>
                  scopedProducts.some((p) => p.categoryId === cat.id) ||
                  selectedCategorySlug === cat.slug
                )
                .map((cat) => {
                  const active = selectedCategorySlug === cat.slug;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => onSelectCategorySlug(cat.slug)}
                      className={`min-h-[36px] px-3.5 py-1.5 rounded-sm text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                        active
                          ? 'bg-[#1C1712] text-[#D6B879] border-[#B08A45]'
                          : 'bg-[#EDE3D1]/80 text-[#493729] border-[#80613B]/20 hover:bg-[#E8DCC5] hover:border-[#80613B]/45'
                      }`}
                    >
                      {cat.name}
                    </button>
                  );
                })}
            </div>

            <div className="flex items-center gap-3 text-xs text-[#493729]/80 shrink-0">
              <span className="tabular-nums font-medium">
                {filteredProducts.length === 1
                  ? '1 peça encontrada'
                  : `${filteredProducts.length} peças encontradas`}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-1 font-semibold text-[#80613B] hover:text-[#1C1712] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Limpar</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Product Grid or Empty State */}
        {displayedProducts.length === 0 ? (
          <div className="py-16 px-6 text-center rounded-xl bg-[#FCF9F4] border border-[#80613B]/30">
            <p className="font-serif text-2xl text-[#1C1712] mb-2">
              {scopedProducts.length === 0
                ? 'Novas peças reais chegando às araras'
                : 'Nenhuma peça encontrada com esses filtros'}
            </p>
            <p className="text-sm text-[#493729]/75 mb-5 max-w-lg mx-auto">
              {scopedProducts.length === 0
                ? 'As fotografias exibidas nas categorias acima fazem parte do acervo visual demonstrativo da loja. Peças reais com preço e disponibilidade são cadastradas pela equipe no Painel Administrativo.'
                : 'Tente limpar os filtros aplicados ou explorar outras categorias do departamento.'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="btn-gold-primary min-h-[42px] px-6 py-2 rounded-sm text-xs sm:text-sm font-semibold tracking-wider uppercase cursor-pointer"
              >
                Limpar filtros
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                inBag={bagIds.includes(product.id)}
                showDepartmentBadge={shouldShowDeptBadge}
                onViewDetails={onViewDetails}
                onToggleBag={onToggleBag}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
