import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  PackageCheck,
  Search,
  XCircle,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import type {
  OrderRequest,
  Product,
  ProductStatus,
  RequestStatus,
  StoreSettings,
} from '../types';
import { formatBRL, formatDateTimeBR } from '../utils/format';
import { generatePurchaseRequestPdf } from '../utils/pdfGenerator';
import { SafeImage } from './SafeImage';

export const REQUEST_STATUSES: RequestStatus[] = [
  'Aguardando verificação de estoque',
  'Produto disponível',
  'Produto indisponível',
  'Necessita de alternativa',
  'Aguardando confirmação do cliente',
  'Pedido confirmado',
  'Recusado',
];

interface CentralSolicitacoesTabProps {
  requests: OrderRequest[];
  products: Product[];
  settings: StoreSettings;
  onUpdateRequest: (
    reqItem: OrderRequest,
    updates: {
      status?: RequestStatus;
      adminNotes?: string;
      stockNote?: string;
      suggestedProductIds?: string[];
      syncProductStatus?: ProductStatus;
    }
  ) => Promise<void>;
}

export const CentralSolicitacoesTab: React.FC<CentralSolicitacoesTabProps> = ({
  requests,
  products,
  settings,
  onUpdateRequest,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | RequestStatus>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [generatingPdfId, setGeneratingPdfId] = useState<string | null>(null);

  const availableSuggestionsPool = useMemo(
    () => products.filter((p) => p.status === 'Disponível'),
    [products]
  );

  const filteredRequests = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return requests.filter((reqItem) => {
      if (statusFilter !== 'all' && reqItem.status !== statusFilter) {
        return false;
      }
      if (dateFrom) {
        const itemDate = reqItem.createdAt.slice(0, 10);
        if (itemDate < dateFrom) return false;
      }
      if (dateTo) {
        const itemDate = reqItem.createdAt.slice(0, 10);
        if (itemDate > dateTo) return false;
      }
      if (q) {
        const haystack =
          `${reqItem.protocol} ${reqItem.customerName} ${reqItem.customerWhatsapp} ${reqItem.customerCityNeighborhood}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [requests, searchTerm, statusFilter, dateFrom, dateTo]);

  async function handlePdfAction(reqItem: OrderRequest, mode: 'preview' | 'download') {
    setGeneratingPdfId(reqItem.id);
    try {
      const pdf = await generatePurchaseRequestPdf(reqItem, settings, products);
      if (mode === 'preview') {
        pdf.openInNewTab();
      } else {
        pdf.download();
      }
    } finally {
      setGeneratingPdfId(null);
    }
  }

  function buildCustomerWhatsAppHref(reqItem: OrderRequest): string | null {
    const digits = reqItem.customerWhatsapp.replace(/\D/g, '');
    if (digits.length < 8) return null;
    const normalized = digits.startsWith('55') ? digits : `55${digits}`;
    const msg = `Olá, ${reqItem.customerName}! Aqui é do ${settings.storeName} sobre a sua solicitação ${reqItem.protocol}.`;
    return `https://wa.me/${normalized}?text=${encodeURIComponent(msg)}`;
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#80613B] mb-1">
          Atendimento e controle de estoque
        </p>
        <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1712]">
          CENTRAL DE SOLICITAÇÕES
        </h2>
        <p className="text-xs sm:text-sm text-[#493729]/85 mt-1">
          Consulte pedidos recebidos, abra os PDFs com fotos, verifique o estoque real e confirme ou
          recuse cada solicitação manualmente.
        </p>
      </div>

      {/* Filters Bar */}
      <div className="p-4 rounded-xl bg-[#FCF9F4] border border-[#80613B]/30 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
        <div className="lg:col-span-4">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#493729]/75 mb-1">
            Buscar cliente ou protocolo
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-[#80613B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Nome, telefone ou BMC-..."
              className="w-full min-h-[40px] pl-9 pr-3 py-1.5 rounded-sm bg-[#F7F1E7] border border-[#80613B]/35 text-xs sm:text-sm focus:outline-none focus:border-[#B08A45]"
            />
          </div>
        </div>

        <div className="lg:col-span-3">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#493729]/75 mb-1">
            Situação
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | RequestStatus)}
            className="w-full min-h-[40px] px-3 py-1.5 rounded-sm bg-[#F7F1E7] border border-[#80613B]/35 text-xs sm:text-sm cursor-pointer focus:outline-none focus:border-[#B08A45]"
          >
            <option value="all">Todas as situações</option>
            {REQUEST_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#493729]/75 mb-1">
            Data inicial
          </label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="w-full min-h-[40px] px-2.5 py-1.5 rounded-sm bg-[#F7F1E7] border border-[#80613B]/35 text-xs sm:text-sm focus:outline-none focus:border-[#B08A45]"
          />
        </div>

        <div className="lg:col-span-2">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#493729]/75 mb-1">
            Data final
          </label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="w-full min-h-[40px] px-2.5 py-1.5 rounded-sm bg-[#F7F1E7] border border-[#80613B]/35 text-xs sm:text-sm focus:outline-none focus:border-[#B08A45]"
          />
        </div>

        <div className="lg:col-span-1">
          <button
            type="button"
            onClick={() => {
              setSearchTerm('');
              setStatusFilter('all');
              setDateFrom('');
              setDateTo('');
            }}
            className="btn-gold-secondary-light w-full min-h-[40px] px-2.5 py-1.5 rounded-sm text-xs font-semibold cursor-pointer"
          >
            Limpar
          </button>
        </div>
      </div>

      {/* Results List */}
      {filteredRequests.length === 0 ? (
        <div className="p-10 rounded-xl bg-[#FCF9F4] border border-[#80613B]/30 text-center text-sm text-[#493729]/80">
          {requests.length === 0
            ? 'Nenhuma solicitação de compra recebida até o momento.'
            : 'Nenhuma solicitação corresponde aos filtros aplicados.'}
        </div>
      ) : (
        <div className="space-y-5">
          {filteredRequests.map((reqItem) => {
            const customerWaHref = buildCustomerWhatsAppHref(reqItem);
            const suggestedProducts = (reqItem.suggestedProductIds || [])
              .map((id) => products.find((p) => p.id === id))
              .filter((p): p is Product => Boolean(p));

            const addableSuggestions = availableSuggestionsPool.filter(
              (p) =>
                !reqItem.items.some((item) => item.productId === p.id) &&
                !(reqItem.suggestedProductIds || []).includes(p.id)
            );

            return (
              <article
                key={reqItem.id}
                className="p-5 sm:p-6 rounded-xl bg-[#FCF9F4] border border-[#80613B]/35 space-y-5"
              >
                {/* Header Row */}
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-[#80613B]/20 pb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-[#80613B] tabular-nums">
                        {reqItem.protocol}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#493729]/75 tabular-nums">
                        {formatDateTimeBR(reqItem.createdAt)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-[#1C1712]">
                        {reqItem.deliveryPreference}
                      </span>
                    </div>

                    <h3 className="font-serif text-xl font-semibold text-[#1C1712]">
                      {reqItem.customerName}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#493729]/90">
                      <span>
                        Tel./WhatsApp: <strong className="text-[#1C1712]">{reqItem.customerWhatsapp}</strong>
                      </span>
                      {reqItem.customerCityNeighborhood && (
                        <span>
                          Local: <strong className="text-[#1C1712]">{reqItem.customerCityNeighborhood}</strong>
                        </span>
                      )}
                      {customerWaHref && (
                        <a
                          href={customerWaHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#80613B] underline hover:text-[#1C1712]"
                        >
                          <span>Responder cliente</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* PDF & Status Controls */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={generatingPdfId === reqItem.id}
                      onClick={() => handlePdfAction(reqItem, 'preview')}
                      className="btn-gold-secondary-light inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-sm text-xs font-semibold cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 text-[#B08A45]" />
                      <span>{generatingPdfId === reqItem.id ? 'Gerando...' : 'Visualizar PDF'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={generatingPdfId === reqItem.id}
                      onClick={() => handlePdfAction(reqItem, 'download')}
                      className="btn-gold-secondary-light inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-sm text-xs font-semibold cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-[#80613B]" />
                      <span>Baixar PDF</span>
                    </button>

                    <select
                      aria-label={`Status da solicitação ${reqItem.protocol}`}
                      value={reqItem.status}
                      onChange={(e) =>
                        onUpdateRequest(reqItem, {
                          status: e.target.value as RequestStatus,
                        })
                      }
                      className="min-h-[38px] px-3 py-1.5 rounded-sm border border-[#80613B]/45 bg-[#F7F1E7] text-xs font-semibold text-[#1C1712] cursor-pointer"
                    >
                      {REQUEST_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>

                    <span className="text-base font-bold text-[#1C1712] tabular-nums pl-1">
                      {formatBRL(reqItem.subtotal)}
                    </span>
                  </div>
                </div>

                {/* Customer Notes & Questions */}
                {(reqItem.notes || reqItem.questions) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    {reqItem.notes && (
                      <div className="p-3 rounded-lg bg-[#E8DCC5]/55 border border-[#80613B]/25">
                        <p className="font-semibold text-[#80613B] mb-1">Observações do cliente</p>
                        <p className="text-[#1C1712]/90 whitespace-pre-wrap break-words">
                          {reqItem.notes}
                        </p>
                      </div>
                    )}
                    {reqItem.questions && (
                      <div className="p-3 rounded-lg bg-[#E8DCC5]/55 border border-[#80613B]/25">
                        <p className="font-semibold text-[#80613B] mb-1">
                          Dúvidas / Solicitações especiais
                        </p>
                        <p className="text-[#1C1712]/90 whitespace-pre-wrap break-words">
                          {reqItem.questions}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Itemized Products with Photos & Live Stock Check */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#493729]/75">
                    Peças solicitadas ({reqItem.totalQuantity}) e consulta ao estoque atual
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {reqItem.items.map((item) => {
                      const liveProduct = products.find((p) => p.id === item.productId);
                      const liveStatus = liveProduct?.status ?? 'Removido do catálogo';
                      const isLiveAvailable = liveStatus === 'Disponível';

                      return (
                        <div
                          key={item.productId}
                          className="flex gap-3 p-3 rounded-lg bg-[#F7F1E7] border border-[#80613B]/25"
                        >
                          <div className="w-16 h-16 rounded-sm overflow-hidden bg-[#EDE3D1] shrink-0">
                            <SafeImage
                              src={liveProduct?.images[0] || item.image}
                              alt={item.name}
                              fallbackTitle={item.name}
                              className="w-full h-full object-cover"
                            />
                          </div>

                          <div className="flex-1 min-w-0 text-xs">
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-semibold text-[#1C1712] line-clamp-1">
                                {item.name}
                              </p>
                              <span className="font-bold text-[#1C1712] tabular-nums shrink-0">
                                {formatBRL(item.price * item.quantity)}
                              </span>
                            </div>
                            <p className="text-[#493729]/75 font-mono mt-0.5">
                              {item.productId} · Tam. {item.size} · Qtd. {item.quantity}
                            </p>
                            <p className="mt-1">
                              Estoque atual:{' '}
                              <strong
                                className={
                                  isLiveAvailable ? 'text-[#493729]' : 'text-[#80613B]'
                                }
                              >
                                {liveStatus}
                              </strong>
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Owner Verification, Alternatives & Internal Notes */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-2 border-t border-[#80613B]/20">
                  <div className="lg:col-span-4 space-y-1">
                    <label className="block text-[11px] font-semibold text-[#1C1712]">
                      Informação de estoque
                    </label>
                    <input
                      type="text"
                      defaultValue={reqItem.stockNote || ''}
                      placeholder="Ex.: Todas disponíveis na arara / 1 peça já vendida..."
                      onBlur={(e) => {
                        if (e.target.value !== (reqItem.stockNote || '')) {
                          void onUpdateRequest(reqItem, { stockNote: e.target.value });
                        }
                      }}
                      className="w-full min-h-[38px] px-3 py-1.5 rounded-sm bg-[#F7F1E7] border border-[#80613B]/35 text-xs focus:outline-none focus:border-[#B08A45]"
                    />
                  </div>

                  <div className="lg:col-span-4 space-y-1">
                    <label className="block text-[11px] font-semibold text-[#1C1712]">
                      Observações internas da proprietária
                    </label>
                    <input
                      type="text"
                      defaultValue={reqItem.adminNotes || ''}
                      placeholder="Anotações internas de atendimento..."
                      onBlur={(e) => {
                        if (e.target.value !== (reqItem.adminNotes || '')) {
                          void onUpdateRequest(reqItem, { adminNotes: e.target.value });
                        }
                      }}
                      className="w-full min-h-[38px] px-3 py-1.5 rounded-sm bg-[#F7F1E7] border border-[#80613B]/35 text-xs focus:outline-none focus:border-[#B08A45]"
                    />
                  </div>

                  <div className="lg:col-span-4 space-y-1">
                    <label className="block text-[11px] font-semibold text-[#1C1712]">
                      Sugerir peça semelhante (somente disponíveis)
                    </label>
                    <select
                      value=""
                      onChange={(e) => {
                        if (!e.target.value) return;
                        const nextIds = Array.from(
                          new Set([...(reqItem.suggestedProductIds || []), e.target.value])
                        );
                        void onUpdateRequest(reqItem, { suggestedProductIds: nextIds });
                      }}
                      className="w-full min-h-[38px] px-3 py-1.5 rounded-sm bg-[#F7F1E7] border border-[#80613B]/35 text-xs cursor-pointer"
                    >
                      <option value="">Selecionar peça do catálogo...</option>
                      {addableSuggestions.map((prod) => (
                        <option key={prod.id} value={prod.id}>
                          [{prod.id}] {prod.name} — Tam. {prod.size}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Suggested Alternatives List */}
                {suggestedProducts.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-[#80613B]">Alternativas sugeridas:</span>
                    {suggestedProducts.map((sp) => (
                      <span
                        key={sp.id}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#E8DCC5]/80 border border-[#80613B]/35 text-[#1C1712]"
                      >
                        <span>
                          [{sp.id}] {sp.name}
                        </span>
                        <button
                          type="button"
                          aria-label={`Remover sugestão ${sp.name}`}
                          onClick={() =>
                            onUpdateRequest(reqItem, {
                              suggestedProductIds: (reqItem.suggestedProductIds || []).filter(
                                (id) => id !== sp.id
                              ),
                            })
                          }
                          className="text-[#80613B] hover:text-[#1C1712] font-bold cursor-pointer"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                {/* Explicit Owner Decision Actions */}
                <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-[#80613B]/20">
                  <button
                    type="button"
                    onClick={() => onUpdateRequest(reqItem, { status: 'Recusado' })}
                    className="btn-gold-secondary-light inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-sm text-xs font-semibold cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5 text-[#80613B]" />
                    <span>Recusar pedido</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onUpdateRequest(reqItem, { status: 'Pedido confirmado' })}
                    className="btn-gold-secondary-light inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-sm text-xs font-semibold cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#B08A45]" />
                    <span>Confirmar pedido</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateRequest(reqItem, {
                        status: 'Pedido confirmado',
                        syncProductStatus: 'Reservado',
                      })
                    }
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-sm bg-[#1C1712] text-[#D6B879] border border-[#B08A45]/50 text-xs font-semibold hover:bg-[#100D0A] cursor-pointer"
                  >
                    <PackageCheck className="w-3.5 h-3.5" />
                    <span>Confirmar e reservar peças</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateRequest(reqItem, {
                        status: 'Pedido confirmado',
                        syncProductStatus: 'Vendido',
                      })
                    }
                    className="btn-gold-primary inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-sm text-xs font-semibold cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Confirmar e baixar estoque (Vendido)</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
