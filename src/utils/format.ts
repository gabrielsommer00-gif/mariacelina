import type { Product, StoreSettings } from '../types';

export const FIXED_OWNER_WHATSAPP = '+55 11 98634-7627';
export const FIXED_OWNER_WHATSAPP_DIGITS = '5511986347627';

export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function formatDateBR(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

export function formatDateTimeBR(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function getEffectivePrice(product: Product): number {
  if (
    typeof product.promoPrice === 'number' &&
    product.promoPrice > 0 &&
    product.promoPrice < product.price
  ) {
    return product.promoPrice;
  }
  return product.price;
}

export function hasPromoPrice(product: Product): boolean {
  return (
    typeof product.promoPrice === 'number' &&
    product.promoPrice > 0 &&
    product.promoPrice < product.price
  );
}

export function buildGoogleMapsUrl(settings: StoreSettings): string {
  const query = `${settings.address}, ${settings.neighborhood}, ${settings.cityState}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string | null {
  const digits = (whatsappNumber || FIXED_OWNER_WHATSAPP_DIGITS).replace(/\D/g, '');
  if (digits.length < 8) return null;
  const normalized = digits.startsWith('55') ? digits : `55${digits}`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function buildOwnerPurchaseWhatsAppMessage(params: {
  protocol: string;
  customerName: string;
  totalQuantity: number;
  subtotal: number;
}): string {
  const valorEstimado =
    params.subtotal > 0 ? formatBRL(params.subtotal) : 'A confirmar no atendimento';

  return [
    'Olá! Estou enviando uma nova solicitação de compra do Brechó Maria Celina.',
    '',
    `Número da solicitação: ${params.protocol}`,
    `Cliente: ${params.customerName}`,
    `Produtos selecionados: ${params.totalQuantity}`,
    `Valor estimado: ${valorEstimado}`,
    '',
    'Estou encaminhando o documento PDF com as fotos, descrições e observações do meu pedido.',
    '',
    'Aguardo a confirmação da disponibilidade das peças.',
  ].join('\n');
}

export function sanitizeImageSrc(src: string | undefined | null): string {
  if (!src || typeof src !== 'string') return '';
  const trimmed = src.trim();
  if (
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('/uploads/') ||
    trimmed.startsWith('/assets/')
  ) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
  } catch {
    return '';
  }
  return '';
}

export function sanitizeExternalHref(url: string | undefined | null): string {
  if (!url || typeof url !== 'string') return '#';
  const trimmed = url.trim();
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
  } catch {
    return '#';
  }
  return '#';
}
