import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  MessageCircle,
  Minus,
  Plus,
  Share2,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import type { DeliveryPreference, OrderRequest, Product, StoreSettings } from '../types';
import {
  FIXED_OWNER_WHATSAPP,
  FIXED_OWNER_WHATSAPP_DIGITS,
  formatBRL,
  getEffectivePrice,
  hasDefinedPrice,
} from '../utils/format';
import { GeneratedPdfResult, generatePurchaseRequestPdf } from '../utils/pdfGenerator';
import { SafeImage } from './SafeImage';

export interface BagProductItem {
  product: Product;
  quantity: number;
}

interface BagDrawerProps {
  isOpen: boolean;
  items: BagProductItem[];
  settings: StoreSettings;
  onClose: () => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearBag: () => void;
  onOpenPrivacy: () => void;
}

type DrawerStep = 'bag' | 'form' | 'review' | 'done';

interface SubmissionResult {
  request: OrderRequest;
  whatsappMessage: string;
  whatsappUrl: string;
  pdf: GeneratedPdfResult;
}

function createIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `req-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export const BagDrawer: React.FC<BagDrawerProps> = ({
  isOpen,
  items,
  settings,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearBag,
  onOpenPrivacy,
}) => {
  const [step, setStep] = useState<DrawerStep>('bag');
  const [customerName, setCustomerName] = useState('');
  const [customerWhatsapp, setCustomerWhatsapp] = useState('');
  const [customerCityNeighborhood, setCustomerCityNeighborhood] = useState('');
  const [deliveryPreference, setDeliveryPreference] =
    useState<DeliveryPreference>('Retirada na loja');
  const [notes, setNotes] = useState('');
  const [questions, setQuestions] = useState('');
  const [lgpdAccepted, setLgpdAccepted] = useState(false);

  const [idempotencyKey, setIdempotencyKey] = useState<string>(() => createIdempotencyKey());
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [copied, setCopied] = useState(false);

  const totalUnits = useMemo(
    () => items.reduce((acc, entry) => acc + entry.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () =>
      items.reduce(
        (acc, entry) => acc + getEffectivePrice(entry.product) * entry.quantity,
        0
      ),
    [items]
  );

  const unavailableEntries = useMemo(
    () => items.filter((entry) => entry.product.status !== 'Disponível'),
    [items]
  );

  if (!isOpen) return null;

  function validateCustomerForm(): boolean {
    setError('');
    if (items.length === 0) {
      setError('Adicione ao menos uma peça antes de solicitar compra.');
      return false;
    }
    if (customerName.trim().length < 2) {
      setError('Informe seu nome completo.');
      return false;
    }
    if (customerWhatsapp.replace(/\D/g, '').length < 8) {
      setError('Informe um telefone/WhatsApp válido com DDD.');
      return false;
    }
    if (customerCityNeighborhood.trim().length < 2) {
      setError('Informe sua cidade e bairro.');
      return false;
    }
    if (!lgpdAccepted) {
      setError('Aceite a Política de Privacidade para prosseguir.');
      return false;
    }
    return true;
  }

  function handleProceedToReview(e: React.FormEvent) {
    e.preventDefault();
    if (!validateCustomerForm()) return;
    setStep('review');
  }

  async function handleConfirmAndSend() {
    if (submitting) return;
    if (!validateCustomerForm()) return;

    setSubmitting(true);
    setError('');

    try {
      const response = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idempotencyKey,
          customerName: customerName.trim(),
          customerWhatsapp: customerWhatsapp.trim(),
          customerCityNeighborhood: customerCityNeighborhood.trim(),
          deliveryPreference,
          notes: notes.trim(),
          questions: questions.trim(),
          items: items.map((entry) => ({
            productId: entry.product.id,
            quantity: entry.quantity,
          })),
          lgpdAccepted,
        }),
      });

      const data = (await response.json()) as {
        error?: string;
        request?: OrderRequest;
        whatsappMessage?: string;
        whatsappUrl?: string;
      };

      if (!response.ok || !data.request) {
        setError(data.error || 'Não foi possível registrar sua solicitação.');
        setSubmitting(false);
        return;
      }

      const pdfResult = await generatePurchaseRequestPdf(data.request, settings);
      pdfResult.download();

      const whatsappMsg = data.whatsappMessage || '';
      const whatsappHref =
        data.whatsappUrl ||
        `https://wa.me/${FIXED_OWNER_WHATSAPP_DIGITS}?text=${encodeURIComponent(whatsappMsg)}`;

      setResult({
        request: data.request,
        whatsappMessage: whatsappMsg,
        whatsappUrl: whatsappHref,
        pdf: pdfResult,
      });
      setStep('done');

      // Reset form & bag for next order, generating a fresh idempotency key
      onClearBag();
      setIdempotencyKey(createIdempotencyKey());
      setCustomerName('');
      setCustomerWhatsapp('');
      setCustomerCityNeighborhood('');
      setNotes('');
      setQuestions('');
      setLgpdAccepted(false);

      // Open WhatsApp conversation directly via anchor click (avoids window.open blockers)
      const waLink = document.createElement('a');
      waLink.href = whatsappHref;
      waLink.target = '_blank';
      waLink.rel = 'noopener noreferrer';
      document.body.appendChild(waLink);
      waLink.click();
      document.body.removeChild(waLink);
    } catch {
      setError('Erro ao gerar a solicitação e o PDF. Verifique sua conexão e tente novamente.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSharePdf() {
    if (!result) return;
    const nav = navigator as Navigator & {
      canShare?: (data: ShareData) => boolean;
    };
    const file = new File([result.pdf.blob], result.pdf.filename, {
      type: 'application/pdf',
    });
    if (typeof nav.share === 'function' && (!nav.canShare || nav.canShare({ files: [file] }))) {
      try {
        await nav.share({
          title: `Solicitação ${result.request.protocol} — ${settings.storeName}`,
          text: result.whatsappMessage,
          files: [file],
        });
      } catch {
        // User canceled share sheet
      }
    } else {
      result.pdf.download();
    }
  }

  async function handleCopyMessage() {
    if (!result?.whatsappMessage) return;
    try {
      await navigator.clipboard.writeText(result.whatsappMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  function handleResetAndClose() {
    if (result?.pdf.objectUrl) {
      URL.revokeObjectURL(result.pdf.objectUrl);
    }
    setResult(null);
    setError('');
    setStep('bag');
    onClose();
  }

  const canShareFiles =
    typeof navigator !== 'undefined' && typeof (navigator as Navigator).share === 'function';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#100D0A]/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Sacola e Solicitação de Compra"
    >
      <div className="w-full max-w-xl bg-[#F7F1E7] h-full flex flex-col shadow-2xl border-l border-[#B08A45]/45">
        {/* Top Drawer Header */}
        <div className="px-5 py-4 border-b border-[#B08A45]/40 flex items-center justify-between bg-[#100D0A] text-[#F7F1E7] shrink-0">
          <div className="flex items-center gap-2.5">
            {step === 'form' || step === 'review' ? (
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setStep(step === 'review' ? 'form' : 'bag');
                }}
                aria-label="Voltar etapa"
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-sm hover:bg-[#1C1712] text-[#D6B879] cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            ) : (
              <ShoppingBag className="w-5 h-5 text-[#D6B879]" />
            )}
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#F7F1E7]">
                {step === 'bag'
                  ? 'Sacola de Interesse'
                  : step === 'form'
                    ? 'Dados da Solicitação'
                    : step === 'review'
                      ? 'Revisar Solicitação'
                      : 'Solicitação Emitida'}
              </h2>
              <p className="text-xs text-[#E8DCC5]/75 tabular-nums">
                {step === 'done' && result
                  ? `Protocolo ${result.request.protocol}`
                  : `${totalUnits} ${totalUnits === 1 ? 'unidade' : 'unidades'} selecionada(s)`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Fechar sacola"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-sm hover:bg-[#1C1712] text-[#D6B879] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-[#1C1712]">
          {/* STEP 1: BAG */}
          {step === 'bag' && (
            <>
              {items.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <ShoppingBag className="w-10 h-10 mx-auto text-[#B08A45]/60" />
                  <p className="font-serif text-2xl text-[#1C1712]">Sua sacola está vazia</p>
                  <p className="text-sm text-[#493729]/80 max-w-xs mx-auto">
                    Explore os garimpos e separe suas peças para gerar sua solicitação de compra em
                    PDF e enviar pelo WhatsApp.
                  </p>
                </div>
              ) : (
                <>
                  {unavailableEntries.length > 0 && (
                    <div className="p-3.5 rounded-lg bg-[#80613B]/15 border border-[#B08A45]/45 text-xs text-[#1C1712]">
                      <strong className="text-[#80613B]">Aviso de estoque:</strong>{' '}
                      {unavailableEntries.length === 1
                        ? 'Uma peça selecionada consta atualmente como reservada ou vendida.'
                        : `${unavailableEntries.length} peças selecionadas constam como reservadas ou vendidas.`}{' '}
                      Ao solicitar, a loja poderá verificar ou sugerir alternativas.
                    </div>
                  )}

                  <ul className="space-y-3">
                    {items.map(({ product, quantity }) => {
                      const price = getEffectivePrice(product);
                      const isAvailable = product.status === 'Disponível';
                      return (
                        <li
                          key={product.id}
                          className="flex gap-3.5 p-3.5 rounded-lg bg-[#FCF9F4] border border-[#80613B]/30"
                        >
                          <div className="w-20 h-20 rounded-md overflow-hidden bg-[#EDE3D1] shrink-0">
                            <SafeImage
                              src={product.images[0]}
                              alt={product.name}
                              fallbackTitle={product.name}
                              className="w-full h-full object-cover"
                            />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-serif text-base font-semibold text-[#1C1712] line-clamp-2">
                                {product.name}
                              </p>
                              <button
                                type="button"
                                onClick={() => onRemoveItem(product.id)}
                                aria-label={`Remover ${product.name}`}
                                className="p-1.5 text-[#493729]/60 hover:text-[#80613B] cursor-pointer shrink-0"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>

                            <p className="text-xs text-[#493729]/75 mt-0.5 font-mono">
                              {product.id}
                              {product.size ? ` · Tam. ${product.size}` : ''}
                              {product.isDemo ? ' · EXEMPLO' : ''}
                            </p>

                            <div className="flex flex-wrap items-center justify-between gap-2 mt-2.5">
                              {/* Quantity Stepper */}
                              <div className="inline-flex items-center border border-[#80613B]/35 rounded-sm bg-[#F7F1E7]">
                                <button
                                  type="button"
                                  aria-label={`Diminuir quantidade de ${product.name}`}
                                  onClick={() => onUpdateQuantity(product.id, quantity - 1)}
                                  disabled={quantity <= 1}
                                  className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center text-[#1C1712] disabled:opacity-35 cursor-pointer"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="px-2.5 text-xs font-semibold tabular-nums">
                                  {quantity}
                                </span>
                                <button
                                  type="button"
                                  aria-label={`Aumentar quantidade de ${product.name}`}
                                  onClick={() => onUpdateQuantity(product.id, quantity + 1)}
                                  className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center text-[#1C1712] cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <div className="text-right">
                                <span className="text-sm font-bold text-[#1C1712] tabular-nums block">
                                  {hasDefinedPrice(product)
                                    ? formatBRL(price * quantity)
                                    : 'Sob consulta'}
                                </span>
                                {!isAvailable && (
                                  <span className="text-[11px] font-semibold text-[#80613B]">
                                    {product.status}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="p-4 rounded-lg bg-[#E8DCC5]/70 border border-[#80613B]/35 space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-[#493729]">
                        Total estimado ({totalUnits} {totalUnits === 1 ? 'peça' : 'peças'})
                      </span>
                      <span className="text-base sm:text-xl font-bold text-[#1C1712] tabular-nums">
                        {subtotal > 0 ? formatBRL(subtotal) : 'A confirmar no atendimento'}
                      </span>
                    </div>
                    <p className="text-xs text-[#493729]/85 leading-relaxed">
                      Esta etapa gera sua solicitação oficial em PDF para verificação de
                      disponibilidade. Nenhum pagamento é cobrado no site.
                    </p>
                  </div>
                </>
              )}
            </>
          )}

          {/* STEP 2: CUSTOMER FORM */}
          {step === 'form' && (
            <form id="purchase-request-form" onSubmit={handleProceedToReview} className="space-y-4">
              <div className="p-3.5 rounded-lg bg-[#E8DCC5]/70 border border-[#80613B]/30 text-xs text-[#1C1712]/90">
                Preencha seus dados abaixo. Em seguida você poderá revisar toda a solicitação antes
                de gerar o PDF e encaminhar pelo WhatsApp.
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1712] mb-1">
                  Nome completo *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ex.: Maria Clara de Oliveira"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-sm bg-[#FCF9F4] border border-[#80613B]/35 text-sm text-[#1C1712] focus:outline-none focus:border-[#B08A45]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#1C1712] mb-1">
                    Telefone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerWhatsapp}
                    onChange={(e) => setCustomerWhatsapp(e.target.value)}
                    placeholder="(11) 99999-9999"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-sm bg-[#FCF9F4] border border-[#80613B]/35 text-sm text-[#1C1712] focus:outline-none focus:border-[#B08A45]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1C1712] mb-1">
                    Cidade e bairro *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerCityNeighborhood}
                    onChange={(e) => setCustomerCityNeighborhood(e.target.value)}
                    placeholder="Ex.: São Caetano do Sul — Santa Paula"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-sm bg-[#FCF9F4] border border-[#80613B]/35 text-sm text-[#1C1712] focus:outline-none focus:border-[#B08A45]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1712] mb-1">
                  Preferência de entrega ou retirada *
                </label>
                <select
                  value={deliveryPreference}
                  onChange={(e) => setDeliveryPreference(e.target.value as DeliveryPreference)}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-sm bg-[#FCF9F4] border border-[#80613B]/35 text-sm text-[#1C1712] focus:outline-none focus:border-[#B08A45]"
                >
                  <option value="Retirada na loja">
                    Retirada na loja (Av. Presidente Kennedy, 3196)
                  </option>
                  <option value="Entrega a combinar">Entrega a combinar pelo WhatsApp</option>
                  <option value="A definir no atendimento">A definir no atendimento</option>
                </select>
              </div>

              {/* Pre-filled selected products summary with quantity */}
              <div className="p-3.5 rounded-lg bg-[#FCF9F4] border border-[#80613B]/30 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#80613B]">
                  Produtos selecionados ({totalUnits})
                </p>
                <div className="divide-y divide-[#80613B]/15">
                  {items.map(({ product, quantity }) => (
                    <div
                      key={product.id}
                      className="py-2 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-[#1C1712] truncate">{product.name}</p>
                        <p className="text-[#493729]/70 font-mono">
                          {product.id}
                          {product.size ? ` · Tam. ${product.size}` : ''} ·{' '}
                          {hasDefinedPrice(product)
                            ? formatBRL(getEffectivePrice(product))
                            : 'Sob consulta'}
                        </p>
                      </div>
                      <div className="inline-flex items-center gap-1.5 shrink-0">
                        <label className="text-[#493729]/75" htmlFor={`qty-${product.id}`}>
                          Qtd:
                        </label>
                        <input
                          id={`qty-${product.id}`}
                          type="number"
                          min={1}
                          max={20}
                          value={quantity}
                          onChange={(e) =>
                            onUpdateQuantity(product.id, Number(e.target.value) || 1)
                          }
                          className="w-14 min-h-[34px] px-2 py-1 rounded-sm border border-[#80613B]/35 bg-[#F7F1E7] text-center font-semibold tabular-nums"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1712] mb-1">
                  Observações do cliente
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ex.: Melhor horário para retirada, preferências de contato..."
                  className="w-full px-3.5 py-2 rounded-sm bg-[#FCF9F4] border border-[#80613B]/35 text-sm text-[#1C1712] focus:outline-none focus:border-[#B08A45]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1712] mb-1">
                  Dúvidas ou solicitações especiais
                </label>
                <textarea
                  rows={2}
                  value={questions}
                  onChange={(e) => setQuestions(e.target.value)}
                  placeholder="Ex.: Gostaria de confirmar medidas do busto/comprimento ou saber se há peças parecidas..."
                  className="w-full px-3.5 py-2 rounded-sm bg-[#FCF9F4] border border-[#80613B]/35 text-sm text-[#1C1712] focus:outline-none focus:border-[#B08A45]"
                />
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[#493729] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={lgpdAccepted}
                  onChange={(e) => setLgpdAccepted(e.target.checked)}
                  className="mt-0.5 accent-[#B08A45] w-4 h-4 shrink-0"
                />
                <span>
                  Autorizo o uso destes dados apenas para atendimento da minha solicitação de
                  compra, conforme a{' '}
                  <button
                    type="button"
                    onClick={onOpenPrivacy}
                    className="underline font-semibold text-[#80613B] hover:text-[#1C1712] cursor-pointer"
                  >
                    Política de Privacidade (LGPD)
                  </button>
                  .
                </span>
              </label>

              {error && (
                <p className="text-xs font-medium text-[#80613B] bg-[#B08A45]/15 border border-[#B08A45]/40 px-3 py-2 rounded-sm">
                  {error}
                </p>
              )}
            </form>
          )}

          {/* STEP 3: REVIEW BEFORE CONFIRMING */}
          {step === 'review' && (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-[#FCF9F4] border border-[#80613B]/30 space-y-2 text-xs sm:text-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#80613B]">
                  Resumo dos dados informados
                </p>
                <p>
                  <strong>Cliente:</strong> {customerName}
                </p>
                <p>
                  <strong>Telefone / WhatsApp:</strong> {customerWhatsapp}
                </p>
                <p>
                  <strong>Cidade / Bairro:</strong> {customerCityNeighborhood}
                </p>
                <p>
                  <strong>Entrega / Retirada:</strong> {deliveryPreference}
                </p>
                {notes.trim() && (
                  <p className="whitespace-pre-wrap break-words">
                    <strong>Observações:</strong> {notes}
                  </p>
                )}
                {questions.trim() && (
                  <p className="whitespace-pre-wrap break-words">
                    <strong>Dúvidas / Solicitações especiais:</strong> {questions}
                  </p>
                )}
              </div>

              <div className="p-4 rounded-lg bg-[#FCF9F4] border border-[#80613B]/30 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#80613B]">
                    Itens da solicitação ({totalUnits})
                  </p>
                  <span className="text-sm sm:text-base font-bold text-[#1C1712] tabular-nums">
                    {subtotal > 0 ? formatBRL(subtotal) : 'A confirmar no atendimento'}
                  </span>
                </div>
                <ul className="space-y-2.5">
                  {items.map(({ product, quantity }) => (
                    <li
                      key={product.id}
                      className="flex items-center gap-3 text-xs border-t border-[#80613B]/15 pt-2.5"
                    >
                      <div className="w-12 h-12 rounded-sm overflow-hidden bg-[#EDE3D1] shrink-0">
                        <SafeImage
                          src={product.images[0]}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-[#1C1712] truncate">{product.name}</p>
                        <p className="text-[#493729]/75 font-mono">
                          {product.id}
                          {product.size ? ` · Tam. ${product.size}` : ''} · Qtd. {quantity}
                        </p>
                      </div>
                      <span className="font-bold text-[#1C1712] tabular-nums shrink-0">
                        {hasDefinedPrice(product)
                          ? formatBRL(getEffectivePrice(product) * quantity)
                          : 'Sob consulta'}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 rounded-lg bg-[#E8DCC5]/70 border border-[#80613B]/30 text-xs text-[#1C1712]/90 leading-relaxed">
                Ao clicar em <strong>ENVIAR SOLICITAÇÃO PELO WHATSAPP</strong>, o sistema irá
                registrar seu pedido, baixar automaticamente o documento PDF com fotos no seu
                dispositivo e abrir a conversa com o WhatsApp da proprietária ({FIXED_OWNER_WHATSAPP}
                ).
              </div>

              {error && (
                <p className="text-xs font-medium text-[#80613B] bg-[#B08A45]/15 border border-[#B08A45]/40 px-3 py-2 rounded-sm">
                  {error}
                </p>
              )}
            </div>
          )}

          {/* STEP 4: DONE + ATTACHMENT GUIDE */}
          {step === 'done' && result && (
            <div className="space-y-4">
              <div className="p-5 rounded-lg bg-[#FCF9F4] border border-[#B08A45]/55 space-y-2">
                <div className="flex items-center gap-2 text-[#80613B] font-semibold text-sm">
                  <Check className="w-5 h-5 text-[#B08A45]" />
                  <span>Solicitação registrada e PDF gerado!</span>
                </div>
                <p className="font-serif text-2xl font-semibold text-[#1C1712] tabular-nums">
                  Solicitação {result.request.protocol}
                </p>
                <p className="text-xs sm:text-sm text-[#493729] leading-relaxed">
                  O arquivo <strong>{result.pdf.filename}</strong> foi salvo no seu dispositivo e a
                  solicitação já consta na Central de Solicitações da loja.
                </p>
              </div>

              {/* Clear manual attachment notice */}
              <div className="p-4 rounded-lg bg-[#E8DCC5]/75 border border-[#B08A45]/45 space-y-1.5 text-xs sm:text-sm text-[#1C1712]">
                <p className="font-semibold text-[#80613B]">
                  Como enviar o PDF na conversa do WhatsApp:
                </p>
                <p className="leading-relaxed">
                  O WhatsApp comum não permite anexar automaticamente arquivos locais por meio de
                  link. Na janela do WhatsApp que abriu (para <strong>{FIXED_OWNER_WHATSAPP}</strong>
                  ), toque no ícone de clipe/anexo e selecione o arquivo{' '}
                  <strong>{result.pdf.filename}</strong> salvo em Downloads antes de enviar a
                  mensagem.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  href={result.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gold-primary sm:col-span-2 min-h-[46px] px-4 py-3 rounded-sm text-xs sm:text-sm font-semibold tracking-wider uppercase inline-flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Abrir WhatsApp ({FIXED_OWNER_WHATSAPP})</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <button
                  type="button"
                  onClick={() => result.pdf.download()}
                  className="min-h-[44px] px-4 py-2 rounded-sm bg-[#1C1712] text-[#D6B879] border border-[#B08A45]/50 text-xs font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#100D0A] cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Baixar PDF novamente</span>
                </button>

                <button
                  type="button"
                  onClick={() => result.pdf.openInNewTab()}
                  className="btn-gold-secondary-light min-h-[44px] px-4 py-2 rounded-sm text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-[#B08A45]" />
                  <span>Visualizar PDF</span>
                </button>

                {canShareFiles && (
                  <button
                    type="button"
                    onClick={handleSharePdf}
                    className="btn-gold-secondary-light sm:col-span-2 min-h-[44px] px-4 py-2 rounded-sm text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Share2 className="w-4 h-4 text-[#B08A45]" />
                    <span>Compartilhar arquivo PDF pelo celular</span>
                  </button>
                )}
              </div>

              {/* Message Preview + Copy */}
              <div className="p-4 rounded-lg bg-[#E8DCC5]/65 border border-[#80613B]/30 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1C1712]">
                    Mensagem preenchida para WhatsApp
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyMessage}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#80613B] hover:text-[#1C1712] cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copiado' : 'Copiar texto'}</span>
                  </button>
                </div>
                <pre className="text-xs text-[#1C1712]/90 whitespace-pre-wrap font-sans leading-relaxed bg-[#FCF9F4] p-3 rounded-sm border border-[#80613B]/25">
                  {result.whatsappMessage}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer CTA per Step */}
        {step === 'bag' && items.length > 0 && (
          <div className="p-4 sm:p-5 bg-[#FCF9F4] border-t border-[#80613B]/30 shrink-0">
            <button
              type="button"
              onClick={() => {
                setError('');
                setStep('form');
              }}
              className="btn-gold-primary w-full min-h-[54px] px-5 py-3 rounded-sm flex flex-col items-center justify-center text-center cursor-pointer shadow-sm"
            >
              <span className="text-sm sm:text-base font-bold tracking-[0.12em] uppercase flex items-center gap-2">
                <span>SOLICITAR COMPRA</span>
                <ArrowRight className="w-4 h-4" />
              </span>
              <span className="text-[11px] font-medium text-[#100D0A]/85 mt-0.5">
                Envie seu pedido para verificarmos a disponibilidade das peças.
              </span>
            </button>
          </div>
        )}

        {step === 'form' && (
          <div className="p-4 sm:p-5 bg-[#FCF9F4] border-t border-[#80613B]/30 flex gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setError('');
                setStep('bag');
              }}
              className="btn-gold-secondary-light min-h-[46px] px-4 py-2.5 rounded-sm text-sm font-medium cursor-pointer"
            >
              Voltar
            </button>
            <button
              type="submit"
              form="purchase-request-form"
              className="btn-gold-primary flex-1 min-h-[46px] px-5 py-2.5 rounded-sm text-xs sm:text-sm font-semibold tracking-wider uppercase inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Revisar solicitação</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {step === 'review' && (
          <div className="p-4 sm:p-5 bg-[#FCF9F4] border-t border-[#80613B]/30 space-y-2.5 shrink-0">
            <button
              type="button"
              disabled={submitting}
              onClick={handleConfirmAndSend}
              className="btn-gold-primary w-full min-h-[50px] px-5 py-3 rounded-sm text-xs sm:text-sm font-bold tracking-[0.1em] uppercase disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>
                {submitting
                  ? 'Gerando PDF e registrando...'
                  : 'ENVIAR SOLICITAÇÃO PELO WHATSAPP'}
              </span>
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => setStep('form')}
              className="w-full min-h-[40px] px-4 py-2 rounded-sm text-xs font-semibold text-[#493729] hover:bg-[#EDE3D1] cursor-pointer"
            >
              Editar dados da solicitação
            </button>
          </div>
        )}

        {step === 'done' && (
          <div className="p-4 sm:p-5 bg-[#FCF9F4] border-t border-[#80613B]/30 shrink-0">
            <button
              type="button"
              onClick={handleResetAndClose}
              className="btn-gold-secondary-light w-full min-h-[44px] px-4 py-2.5 rounded-sm text-sm font-semibold cursor-pointer"
            >
              Voltar para a loja
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
