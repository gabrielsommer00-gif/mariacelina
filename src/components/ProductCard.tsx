import { Check, Eye, ShoppingBag } from 'lucide-react';
import React from 'react';
import type { Product } from '../types';
import { DEPARTMENT_LABELS } from '../utils/departments';
import {
  formatBRL,
  getEffectivePrice,
  hasDefinedPrice,
  hasPromoPrice,
} from '../utils/format';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
  inBag: boolean;
  showDepartmentBadge?: boolean;
  onViewDetails: (product: Product) => void;
  onToggleBag: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  inBag,
  showDepartmentBadge = false,
  onViewDetails,
  onToggleBag,
}) => {
  const isAvailable = product.status === 'Disponível';
  const effectivePrice = getEffectivePrice(product);
  const hasPrice = hasDefinedPrice(product);
  const isPromo = hasPromoPrice(product);
  const showCondition = product.condition && product.condition !== 'Não especificado';
  const deptShort = DEPARTMENT_LABELS[product.department]?.short ?? 'Feminino';

  const statusTextClass =
    product.status === 'Disponível'
      ? 'text-[#493729]'
      : product.status === 'Reservado'
        ? 'text-[#80613B]'
        : 'text-[#1C1712]/45';

  return (
    <article className="group flex flex-col bg-[#FCF9F4] rounded-xl border border-[#80613B]/30 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B08A45] hover:shadow-[0_12px_30px_rgba(28,23,18,0.08)]">
      {/* Image Frame — 3:4 portrait framing preserving entire piece */}
      <button
        type="button"
        onClick={() => onViewDetails(product)}
        className="relative aspect-[3/4] w-full bg-[#EDE3D1] overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#B08A45]"
        aria-label={`Ver detalhes de ${product.name}`}
      >
        <SafeImage
          src={product.images[0]}
          alt={product.name}
          fallbackTitle={product.name}
          className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
            !isAvailable ? 'opacity-65 grayscale-[25%]' : ''
          }`}
        />
        {!isAvailable && (
          <div className="absolute inset-0 bg-[#100D0A]/45 flex items-center justify-center p-4">
            <span className="px-3.5 py-1.5 rounded-sm bg-[#100D0A]/90 border border-[#B08A45]/60 text-[#D6B879] text-xs font-semibold tracking-[0.14em] uppercase">
              {product.status}
            </span>
          </div>
        )}
      </button>

      {/* Card Content */}
      <div className="flex flex-col flex-1 p-4 sm:p-5">
        {/* Quiet Unboxed Metadata */}
        <div className="flex items-center justify-between gap-2 text-xs text-[#493729]/75 mb-1.5">
          <div className="flex items-center gap-1.5 truncate">
            {showDepartmentBadge && (
              <>
                <span className="font-semibold text-[#1C1712] uppercase tracking-[0.1em]">
                  {deptShort}
                </span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span className="font-semibold text-[#80613B] uppercase tracking-[0.1em] truncate">
              {product.categoryName}
            </span>
            {product.size && (
              <>
                <span aria-hidden="true">·</span>
                <span className="shrink-0">Tam. {product.size}</span>
              </>
            )}
          </div>
          <span className="font-mono text-[11px] text-[#493729]/60 shrink-0 tabular-nums">
            {product.id}
          </span>
        </div>

        {/* Title */}
        <h3 className="font-serif text-xl font-semibold text-[#1C1712] leading-snug line-clamp-2 mb-1.5">
          <button
            type="button"
            onClick={() => onViewDetails(product)}
            className="text-left hover:text-[#80613B] transition-colors cursor-pointer"
          >
            {product.name}
          </button>
        </h3>

        {/* Condition, Brand & Availability */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#493729]/80 mb-4">
          {showCondition && (
            <>
              <span>{product.condition}</span>
              <span aria-hidden="true">·</span>
            </>
          )}
          {product.brand && (
            <>
              <span>{product.brand}</span>
              <span aria-hidden="true">·</span>
            </>
          )}
          <span className={`font-semibold ${statusTextClass}`}>{product.status}</span>
          {product.isDemo && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-semibold tracking-wider text-[#80613B]">EXEMPLO</span>
            </>
          )}
        </div>

        {/* Price + Actions pushed to bottom */}
        <div className="mt-auto pt-3.5 border-t border-[#80613B]/20 flex items-center justify-between gap-3">
          <div className="flex flex-col">
            {hasPrice ? (
              <>
                {isPromo && (
                  <span className="text-xs text-[#493729]/55 line-through tabular-nums">
                    {formatBRL(product.price)}
                  </span>
                )}
                <span className="text-lg font-bold text-[#1C1712] tabular-nums">
                  {formatBRL(effectivePrice)}
                </span>
              </>
            ) : (
              <span className="text-xs sm:text-sm font-semibold text-[#80613B]">
                Valor sob consulta
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onViewDetails(product)}
              className="btn-gold-secondary-light inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 rounded-sm text-xs font-medium whitespace-nowrap cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-[#80613B]" />
              <span>Detalhes</span>
            </button>

            <button
              type="button"
              disabled={!isAvailable}
              onClick={() => onToggleBag(product)}
              aria-label={
                inBag
                  ? `Remover ${product.name} da sacola`
                  : `Adicionar ${product.name} à sacola`
              }
              className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-sm text-xs font-semibold tracking-wide transition-all whitespace-nowrap ${
                !isAvailable
                  ? 'bg-[#EDE3D1] text-[#493729]/45 border border-[#80613B]/15 cursor-not-allowed'
                  : inBag
                    ? 'bg-[#1C1712] text-[#D6B879] border border-[#B08A45] hover:bg-[#100D0A] cursor-pointer'
                    : 'btn-gold-primary cursor-pointer'
              }`}
            >
              {inBag ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Na sacola</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>{isAvailable ? 'Separar' : product.status}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
