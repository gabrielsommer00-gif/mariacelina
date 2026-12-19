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

export function hasDefinedPrice(product: Pick<Product, 'price' | 'promoPrice'>): boolean {
  return (
    (typeof product.price === 'number' && Number.isFinite(product.price) && product.price > 0) ||
    (typeof product.promoPrice === 'number' &&
      Number.isFinite(product.promoPrice) &&
      product.promoPrice > 0)
  );
}

export function formatPriceOrConsult(value: number): string {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
    ? formatBRL(value)
    : 'Valor sob consulta';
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

const SAFE_IMAGE_DATA_URL_REGEX =
  /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/;

export function sanitizeImageSrc(src: string | undefined | null): string {
  if (!src || typeof src !== 'string') return '';
  const trimmed = src.trim();
  if (
    trimmed.startsWith('/images/') ||
    trimmed.startsWith('/uploads/') ||
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('/src/assets/')
  ) {
    return trimmed;
  }
  if (SAFE_IMAGE_DATA_URL_REGEX.test(trimmed) && trimmed.length <= 2_500_000) {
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

export async function compressImageFileToDataUrl(
  file: File,
  maxDimension = 1400,
  quality = 0.85
): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Falha ao ler arquivo'));
    reader.readAsDataURL(file);
  });

  if (file.size <= 350 * 1024) {
    return rawDataUrl;
  }

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Falha ao decodificar imagem'));
      el.src = rawDataUrl;
    });

    const largest = Math.max(img.width || 1, img.height || 1);
    const scale = Math.min(1, maxDimension / largest);
    const width = Math.max(1, Math.round((img.width || 1) * scale));
    const height = Math.max(1, Math.round((img.height || 1) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return rawDataUrl;

    ctx.drawImage(img, 0, 0, width, height);
    const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
    const compressed = canvas.toDataURL(mime, quality);
    return compressed.length < rawDataUrl.length ? compressed : rawDataUrl;
  } catch {
    return rawDataUrl;
  }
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
