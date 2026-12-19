import { ArrowLeft, Check, MessageCircle, ShoppingBag } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import type { Department, Product, StoreSettings } from '../types';
import { DEPARTMENT_LABELS } from '../utils/departments';
import {
  buildWhatsAppUrl,
  formatBRL,
  formatDateBR,
  getEffectivePrice,
  hasDefinedPrice,
  hasPromoPrice,
} from '../utils/format';
import { OrnamentalDivider } from './OrnamentalDivider';
import { SafeImage } from './SafeImage';

interface ProductDetailViewProps {
  product: Product;
  settings: StoreSettings;
  inBag: boolean;
  onBackToDepartment: (department: Department) => void;
  onToggleBag: (product: Product) => void;
  onRequestSingleInquiry: (product: Product) => void;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  settings,
  inBag,
  onBackToDepartment,
  onToggleBag,
  onRequestSingleInquiry,
}) => {
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  useEffect(() => {
    setActiveImageIdx(0);
  }, [product.id]);

  const isAvailable = product.status === 'Disponível';
  const effectivePrice = getEffectivePrice(product);
  const hasPrice = hasDefinedPrice(product);
  const isPromo = hasPromoPrice(product);
  const showCondition = product.condition && product.condition !== 'Não especificado';
  const trimmedDescription = product.description?.trim() ?? '';
  const deptLabel = DEPARTMENT_LABELS[product.department] ?? DEPARTMENT_LABELS.feminino;

  const sizePart = product.size ? `Tam. ${product.size} — ` : '';
  const priceLabel = hasPrice ? formatBRL(effectivePrice) : 'Valor sob consulta';
  const whatsappText = `Olá, ${settings.storeName}! Tenho interesse na peça [${product.id}] ${product.name} (${sizePart}${priceLabel}). Ela ainda está disponível?`;
  const directWhatsappUrl = buildWhatsAppUrl(settings.whatsappNumber, whatsappText);

  return (
    <main className="py-8 sm:py-12 bg-[#F7F1E7] min-h-[70vh]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onBackToDepartment(product.department)}
          className="inline-flex items-center gap-2 min-h-[40px] text-sm font-medium text-[#493729] hover:text-[#B08A45] mb-6 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#B08A45]" />
          <span>Voltar para {deptLabel.title}</span>
        </button>

        {product.isDemo && (
          <div className="mb-6 px-4 py-3 rounded-lg bg-[#E8DCC5]/80 border border-[#B08A45]/45 text-xs sm:text-sm text-[#1C1712]">
            <strong className="text-[#80613B]">PEÇA EXEMPLO (DEMONSTRATIVA):</strong> Este item
            faz parte do catálogo demonstrativo inicial e não representa estoque físico real.
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Gallery — 3:4 portrait framing preserving full piece */}
          <div className="lg:col-span-6 space-y-3">
            <div className="aspect-[3/4] w-full max-w-lg mx-auto lg:max-w-none rounded-xl overflow-hidden bg-[#EDE3D1] border border-[#80613B]/35 shadow-sm">
              <SafeImage
                src={product.images[activeImageIdx] ?? product.images[0]}
                alt={product.name}
                fallbackTitle={product.name}
                eager
                className="w-full h-full object-cover"
              />
            </div>

            {product.images.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5 max-w-lg mx-auto lg:max-w-none">
                {product.images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    aria-label={`Ver foto ${idx + 1} de ${product.name}`}
                    className={`aspect-[3/4] rounded-md overflow-hidden border-2 transition-all cursor-pointer ${
                      activeImageIdx === idx
                        ? 'border-[#B08A45] shadow-sm'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <SafeImage
                      src={img}
                      alt={`${product.name} — foto ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Contiguous Purchase Module */}
          <div className="lg:col-span-6 bg-[#FCF9F4] rounded-xl border border-[#80613B]/35 p-6 sm:p-8 lg:sticky lg:top-24 shadow-sm">
            <div className="flex items-center justify-between gap-2 text-xs text-[#493729]/75 mb-2">
              <div className="flex items-center gap-1.5 uppercase tracking-[0.14em] font-semibold text-[#80613B]">
                <button
                  type="button"
                  onClick={() => onBackToDepartment(product.department)}
                  className="hover:underline cursor-pointer"
                >
                  {deptLabel.short}
                </button>
                <span aria-hidden="true">·</span>
                <span>{product.categoryName}</span>
                {product.subcategory && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{product.subcategory}</span>
                  </>
                )}
              </div>
              <span className="font-mono tabular-nums text-[#493729]/70 shrink-0">
                ID: {product.id}
              </span>
            </div>

            <h1 className="font-serif text-3xl font-semibold text-[#1C1712] mb-3 leading-tight">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-3 mb-4">
              {hasPrice ? (
                <>
                  <span className="text-3xl font-bold text-[#1C1712] tabular-nums">
                    {formatBRL(effectivePrice)}
                  </span>
                  {isPromo && (
                    <span className="text-base text-[#493729]/55 line-through tabular-nums">
                      {formatBRL(product.price)}
                    </span>
                  )}
                </>
              ) : (
                <span className="text-xl font-semibold text-[#80613B]">
                  Valor sob consulta
                </span>
              )}
            </div>

            <OrnamentalDivider className="my-4" />

            {/* Structured Attributes — Only shows fields applicable to the piece */}
            <dl className="grid grid-cols-2 gap-y-3 gap-x-4 py-4 border-b border-[#80613B]/20 text-sm mb-5">
              <div>
                <dt className="text-xs text-[#493729]/70">Departamento</dt>
                <dd className="font-medium text-[#1C1712] mt-0.5">{deptLabel.title}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#493729]/70">Disponibilidade</dt>
                <dd
                  className={`font-semibold mt-0.5 ${
                    isAvailable ? 'text-[#493729]' : 'text-[#80613B]'
                  }`}
                >
                  {product.status}
                  {typeof product.stockQuantity === 'number' && product.stockQuantity > 1
                    ? ` (${product.stockQuantity} un.)`
                    : ''}
                </dd>
              </div>
              {product.size && (
                <div>
                  <dt className="text-xs text-[#493729]/70">Tamanho</dt>
                  <dd className="font-medium text-[#1C1712] mt-0.5">{product.size}</dd>
                </div>
              )}
              {product.color && product.color !== 'Não informada' && (
                <div>
                  <dt className="text-xs text-[#493729]/70">Cor</dt>
                  <dd className="font-medium text-[#1C1712] mt-0.5">{product.color}</dd>
                </div>
              )}
              {product.brand && (
                <div>
                  <dt className="text-xs text-[#493729]/70">Marca</dt>
                  <dd className="font-medium text-[#1C1712] mt-0.5">{product.brand}</dd>
                </div>
              )}
              {showCondition && (
                <div>
                  <dt className="text-xs text-[#493729]/70">Conservação</dt>
                  <dd className="font-medium text-[#1C1712] mt-0.5">{product.condition}</dd>
                </div>
              )}
              <div className="col-span-2">
                <dt className="text-xs text-[#493729]/70">Cadastro na vitrine</dt>
                <dd className="font-medium text-[#1C1712] mt-0.5 tabular-nums">
                  {formatDateBR(product.createdAt)}
                </dd>
              </div>
            </dl>

            {trimmedDescription && (
              <p className="text-sm text-[#1C1712]/85 leading-relaxed mb-6">
                {trimmedDescription}
              </p>
            )}

            {/* Primary Actions */}
            <div className="space-y-3">
              <button
                type="button"
                disabled={!isAvailable}
                onClick={() => onToggleBag(product)}
                className={`w-full min-h-[46px] px-5 py-3 rounded-sm text-xs sm:text-sm font-semibold tracking-wider uppercase inline-flex items-center justify-center gap-2 transition-all ${
                  !isAvailable
                    ? 'bg-[#EDE3D1] text-[#493729]/45 border border-[#80613B]/20 cursor-not-allowed'
                    : inBag
                      ? 'bg-[#1C1712] text-[#D6B879] border border-[#B08A45] hover:bg-[#100D0A] cursor-pointer'
                      : 'btn-gold-primary cursor-pointer'
                }`}
              >
                {inBag ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
                <span>
                  {!isAvailable
                    ? `Peça ${product.status.toLowerCase()}`
                    : inBag
                      ? 'Remover da sacola de interesse'
                      : 'Adicionar à sacola de interesse'}
                </span>
              </button>

              {isAvailable && (
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={() => onRequestSingleInquiry(product)}
                    className="btn-gold-secondary-light w-full min-h-[44px] px-5 py-2.5 rounded-sm text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4 text-[#B08A45]" />
                    <span>Consultar ou reservar pelo WhatsApp</span>
                  </button>
                  {directWhatsappUrl && (
                    <a
                      href={directWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-center text-xs text-[#80613B] underline hover:text-[#1C1712] py-1"
                    >
                      Ou abrir conversa direta no WhatsApp da loja
                    </a>
                  )}
                </div>
              )}

              <p className="text-xs text-[#493729]/75 leading-relaxed pt-2">
                Como cada peça é única, a reserva é confirmada somente após o retorno do nosso
                atendimento.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};
