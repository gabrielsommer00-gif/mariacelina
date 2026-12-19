import { ArrowRight, Tag } from 'lucide-react';
import React from 'react';
import type { Product } from '../types';
import {
  formatBRL,
  getEffectivePrice,
  hasDefinedPrice,
  hasPromoPrice,
} from '../utils/format';
import { OrnamentalDivider } from './OrnamentalDivider';
import { SafeImage } from './SafeImage';

interface OffersSectionProps {
  products: Product[];
  onViewDetails: (product: Product) => void;
  onExploreAllOffers: () => void;
}

export const OffersSection: React.FC<OffersSectionProps> = ({
  products,
  onViewDetails,
  onExploreAllOffers,
}) => {
  const offerProducts = products
    .filter((p) => p.status === 'Disponível' && (p.isFeaturedOffer || hasPromoPrice(p)))
    .slice(0, 3);

  return (
    <section
      id="ofertas"
      className="py-12 sm:py-16 border-b border-[#B08A45]/35 bg-satin-dark text-[#F7F1E7]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#D6B879] mb-1.5">
              Oportunidades &amp; preços especiais
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F7F1E7]">
              Ofertas e Achadinhos
            </h2>
          </div>

          <button
            type="button"
            onClick={onExploreAllOffers}
            className="btn-gold-primary inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-sm text-xs sm:text-sm font-semibold tracking-[0.12em] uppercase whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Ver todas as ofertas</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <OrnamentalDivider variant="dark" className="mb-8 mx-0 max-w-sm" />

        {offerProducts.length === 0 ? (
          <div className="p-8 rounded-xl bg-[#1C1712]/80 border border-[#B08A45]/35 text-center">
            <Tag className="w-7 h-7 mx-auto mb-3 text-[#D6B879]" />
            <p className="font-serif text-2xl text-[#F7F1E7] mb-1">Novas oportunidades em breve</p>
            <p className="text-sm text-[#E8DCC5]/80">
              Acompanhe nosso catálogo completo ou fale com a loja para conferir as novidades das
              araras.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {offerProducts.map((item) => {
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
                        {item.department === 'masculino' ? 'Masculino' : 'Feminino'} · {item.categoryName}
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
                        Ver achadinho
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
