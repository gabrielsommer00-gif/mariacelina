import { jsPDF } from 'jspdf';
import type { OrderRequest, Product, StoreSettings } from '../types';
import { formatBRL, formatDateTimeBR, sanitizeImageSrc } from './format';

export interface GeneratedPdfResult {
  blob: Blob;
  filename: string;
  objectUrl: string;
  download: () => void;
  openInNewTab: () => void;
}

const COLORS = {
  forest: [28, 23, 18] as const,
  olive: [128, 97, 59] as const,
  terracotta: [176, 138, 69] as const,
  cream: [247, 241, 231] as const,
  beige: [232, 220, 197] as const,
  ink: [28, 23, 18] as const,
  muted: [73, 55, 41] as const,
  border: [176, 138, 69] as const,
  white: [255, 255, 255] as const,
};

async function loadImageAsDataUrl(rawSrc: string): Promise<string | null> {
  const safeSrc = sanitizeImageSrc(rawSrc);
  if (!safeSrc) return null;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = setTimeout(() => resolve(null), 3500);

    img.onload = () => {
      clearTimeout(timer);
      try {
        const maxDim = 420;
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const width = Math.max(1, Math.round((img.width || 300) * scale));
        const height = Math.max(1, Math.round((img.height || 300) * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.fillStyle = '#F7F1E7';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      } catch {
        resolve(null);
      }
    };

    img.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };

    img.src = safeSrc;
  });
}

function drawFooter(doc: jsPDF, pageWidth: number, pageHeight: number, pageNum: number) {
  const marginX = 14;
  const footerY = pageHeight - 17;
  doc.setDrawColor(...COLORS.border);
  doc.setLineWidth(0.3);
  doc.line(marginX, footerY - 3, pageWidth - marginX, footerY - 3);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(...COLORS.muted);
  const disclaimer =
    'Esta solicitação não representa uma venda confirmada. A disponibilidade, o preço final e as condições de entrega serão confirmados pela equipe do Brechó Maria Celina.';
  const lines = doc.splitTextToSize(disclaimer, pageWidth - marginX * 2 - 16) as string[];
  doc.text(lines, marginX, footerY + 1);
  doc.text(`Pág. ${pageNum}`, pageWidth - marginX, footerY + 1, { align: 'right' });
}

export async function generatePurchaseRequestPdf(
  request: OrderRequest,
  settings: StoreSettings,
  catalogProducts: Product[] = []
): Promise<GeneratedPdfResult> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 14;
  const contentWidth = pageWidth - marginX * 2;
  const bottomLimit = pageHeight - 24;

  let pageNum = 1;
  let y = 14;

  const ensureSpace = (neededHeight: number) => {
    if (y + neededHeight > bottomLimit) {
      drawFooter(doc, pageWidth, pageHeight, pageNum);
      doc.addPage();
      pageNum += 1;
      y = 16;
    }
  };

  // Preload all item photos in parallel
  const loadedImages = await Promise.all(
    request.items.map((item) => loadImageAsDataUrl(item.image))
  );

  // --- HEADER BANNER ---
  doc.setFillColor(...COLORS.forest);
  doc.roundedRect(marginX, y, contentWidth, 27, 2.5, 2.5, 'F');

  doc.setTextColor(...COLORS.cream);
  doc.setFont('times', 'bold');
  doc.setFontSize(17);
  doc.text(settings.storeName.toUpperCase(), marginX + 6, y + 9.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(232, 221, 204);
  doc.text('SOLICITAÇÃO DE COMPRA', marginX + 6, y + 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(
    `${settings.address} — ${settings.neighborhood}, ${settings.cityState}`,
    marginX + 6,
    y + 22
  );

  // Right side: Protocol & Date/Time
  doc.setTextColor(...COLORS.cream);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`Nº ${request.protocol}`, pageWidth - marginX - 6, y + 10, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`Emissão: ${formatDateTimeBR(request.createdAt)}`, pageWidth - marginX - 6, y + 16, {
    align: 'right',
  });
  doc.text('WhatsApp Loja: +55 11 98634-7627', pageWidth - marginX - 6, y + 22, {
    align: 'right',
  });

  y += 33;

  // --- CUSTOMER DATA BOX ---
  doc.setFillColor(...COLORS.cream);
  doc.setDrawColor(...COLORS.border);
  doc.setLineWidth(0.35);
  doc.roundedRect(marginX, y, contentWidth, 26, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.olive);
  doc.text('DADOS DO CLIENTE', marginX + 4, y + 5.5);

  doc.setFontSize(9);
  doc.setTextColor(...COLORS.ink);
  doc.setFont('helvetica', 'bold');
  doc.text('Nome:', marginX + 4, y + 11.5);
  doc.setFont('helvetica', 'normal');
  doc.text(request.customerName, marginX + 17, y + 11.5);

  doc.setFont('helvetica', 'bold');
  doc.text('Telefone / WhatsApp:', marginX + contentWidth / 2, y + 11.5);
  doc.setFont('helvetica', 'normal');
  doc.text(request.customerWhatsapp, marginX + contentWidth / 2 + 34, y + 11.5);

  doc.setFont('helvetica', 'bold');
  doc.text('Cidade / Bairro:', marginX + 4, y + 18);
  doc.setFont('helvetica', 'normal');
  doc.text(request.customerCityNeighborhood || 'Não informado', marginX + 31, y + 18);

  doc.setFont('helvetica', 'bold');
  doc.text('Entrega / Retirada:', marginX + contentWidth / 2, y + 18);
  doc.setFont('helvetica', 'normal');
  doc.text(request.deliveryPreference, marginX + contentWidth / 2 + 31, y + 18);

  y += 32;

  // --- PRODUCTS SECTION HEADER ---
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...COLORS.forest);
  doc.text(
    `PRODUTOS SELECIONADOS (${request.totalQuantity} ${request.totalQuantity === 1 ? 'item' : 'itens'})`,
    marginX,
    y
  );
  y += 4;

  // --- PRODUCT ROWS ---
  request.items.forEach((item, index) => {
    const descText = item.description?.trim()
      ? item.description.trim()
      : 'Sem descrição adicional cadastrada.';
    const descLines = doc.splitTextToSize(descText, contentWidth - 40) as string[];
    const trimmedDesc = descLines.slice(0, 3);
    const rowHeight = Math.max(29, 18 + trimmedDesc.length * 4);

    ensureSpace(rowHeight + 4);

    doc.setFillColor(...COLORS.white);
    doc.setDrawColor(...COLORS.border);
    doc.roundedRect(marginX, y, contentWidth, rowHeight, 1.8, 1.8, 'FD');

    // Photo thumbnail
    const imgX = marginX + 3;
    const imgY = y + 3;
    const imgSize = 23;
    const imgData = loadedImages[index];

    if (imgData) {
      doc.addImage(imgData, 'JPEG', imgX, imgY, imgSize, imgSize);
      doc.setDrawColor(...COLORS.border);
      doc.rect(imgX, imgY, imgSize, imgSize);
    } else {
      doc.setFillColor(...COLORS.beige);
      doc.setDrawColor(...COLORS.border);
      doc.rect(imgX, imgY, imgSize, imgSize, 'FD');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(...COLORS.muted);
      doc.text('Sem foto', imgX + imgSize / 2, imgY + imgSize / 2 + 1, { align: 'center' });
    }

    const textX = imgX + imgSize + 4;
    const rightX = marginX + contentWidth - 4;

    // Product Title + ID
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...COLORS.forest);
    const titleStr = `${index + 1}. ${item.name}`;
    const titleLines = doc.splitTextToSize(titleStr, contentWidth - 72) as string[];
    doc.text(titleLines[0] || titleStr, textX, y + 6.5);

    // Price & Subtotal on top right
    const lineSubtotal = item.price * item.quantity;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...COLORS.terracotta);
    doc.text(
      lineSubtotal > 0 ? formatBRL(lineSubtotal) : 'A consultar',
      rightX,
      y + 6.5,
      { align: 'right' }
    );

    // Meta line: Code, Size, Condition, Qty, Unit Price
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(...COLORS.muted);
    const unitLabel = item.price > 0 ? formatBRL(item.price) : 'A consultar';
    const sizeLabel = item.size?.trim() ? `  |  Tam.: ${item.size.trim()}` : '';
    const demoLabel = item.isDemo ? ' · PEÇA EXEMPLO' : '';
    doc.text(
      `Código: ${item.productId}${sizeLabel}  |  Qtd.: ${item.quantity} x ${unitLabel}${demoLabel}`,
      textX,
      y + 11.5
    );

    // Description
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.ink);
    doc.text(trimmedDesc, textX, y + 16.5);

    // Stock status recorded at emission
    doc.setFontSize(7.2);
    doc.setTextColor(...COLORS.olive);
    doc.text(
      `Status no catálogo na emissão: ${item.stockStatusAtRequest}`,
      textX,
      y + rowHeight - 2.8
    );

    y += rowHeight + 3;
  });

  // --- TOTALS SUMMARY ---
  ensureSpace(20);
  doc.setFillColor(...COLORS.beige);
  doc.setDrawColor(...COLORS.border);
  doc.roundedRect(marginX, y, contentWidth, 14, 1.8, 1.8, 'FD');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.ink);
  doc.text(`Quantidade total solicitada: ${request.totalQuantity} peça(s)`, marginX + 4, y + 6);
  doc.text('Subtotal dos itens:', marginX + 4, y + 11);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...COLORS.forest);
  const totalStr = request.subtotal > 0 ? formatBRL(request.subtotal) : 'A confirmar no atendimento';
  doc.text(`Total estimado: ${totalStr}`, marginX + contentWidth - 4, y + 9, { align: 'right' });

  y += 19;

  // --- CUSTOMER NOTES & QUESTIONS ---
  const notesText = request.notes?.trim() || 'Nenhuma observação informada pelo cliente.';
  const questionsText =
    request.questions?.trim() || 'Nenhuma dúvida ou solicitação especial informada.';

  const notesLines = doc.splitTextToSize(notesText, contentWidth - 8) as string[];
  const questionsLines = doc.splitTextToSize(questionsText, contentWidth - 8) as string[];

  const renderTextBlock = (title: string, lines: string[]) => {
    const chunkHeight = Math.max(15, 9 + lines.length * 4.2);
    if (y + chunkHeight > bottomLimit) {
      // Split across pages cleanly if extensive
      ensureSpace(18);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(...COLORS.olive);
      doc.text(title, marginX, y);
      y += 4.5;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(...COLORS.ink);
      for (const line of lines) {
        ensureSpace(5);
        doc.text(line, marginX + 2, y);
        y += 4.2;
      }
      y += 3;
    } else {
      doc.setFillColor(...COLORS.cream);
      doc.setDrawColor(...COLORS.border);
      doc.roundedRect(marginX, y, contentWidth, chunkHeight, 1.8, 1.8, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(...COLORS.olive);
      doc.text(title, marginX + 4, y + 5.5);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(...COLORS.ink);
      doc.text(lines, marginX + 4, y + 10.5);
      y += chunkHeight + 4;
    }
  };

  renderTextBlock('OBSERVAÇÕES DO CLIENTE', notesLines);
  renderTextBlock('DÚVIDAS OU SOLICITAÇÕES ESPECIAIS', questionsLines);

  // --- STORE EXCLUSIVE CONTROL BOX ---
  const checklistStatuses = [
    'Aguardando verificação de estoque',
    'Produto disponível',
    'Produto indisponível',
    'Necessita de alternativa',
    'Aguardando confirmação do cliente',
    'Pedido confirmado',
  ] as const;

  const suggestedProducts = (request.suggestedProductIds || [])
    .map((id) => catalogProducts.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  const ownerNotesText =
    [
      request.stockNote ? `Estoque: ${request.stockNote}` : '',
      request.adminNotes ? `Observações da proprietária: ${request.adminNotes}` : '',
      suggestedProducts.length > 0
        ? `Alternativas sugeridas: ${suggestedProducts.map((p) => `[${p.id}] ${p.name}`).join('; ')}`
        : '',
    ]
      .filter(Boolean)
      .join(' | ') || '';

  const ownerLines = ownerNotesText
    ? (doc.splitTextToSize(ownerNotesText, contentWidth - 8) as string[])
    : [];
  const controlBoxHeight = 46 + (ownerLines.length > 0 ? ownerLines.length * 4 + 4 : 12);

  ensureSpace(controlBoxHeight + 4);

  doc.setFillColor(...COLORS.white);
  doc.setDrawColor(...COLORS.forest);
  doc.setLineWidth(0.5);
  doc.roundedRect(marginX, y, contentWidth, controlBoxHeight, 2, 2, 'FD');

  doc.setFillColor(...COLORS.beige);
  doc.rect(marginX, y, contentWidth, 7.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.forest);
  doc.text('CONTROLE EXCLUSIVO DA LOJA — STATUS DA SOLICITAÇÃO', marginX + 4, y + 5.2);

  let checkY = y + 13;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.ink);

  checklistStatuses.forEach((label, idx) => {
    const colX = idx % 2 === 0 ? marginX + 4 : marginX + contentWidth / 2 + 2;
    if (idx > 0 && idx % 2 === 0) {
      checkY += 6;
    }
    const isChecked = request.status === label;
    const mark = isChecked ? '( X )' : '(   )';
    doc.setFont('helvetica', isChecked ? 'bold' : 'normal');
    doc.text(`${mark} ${label}.`, colX, checkY);
  });

  const ownerAreaY = y + 34;
  doc.setDrawColor(...COLORS.border);
  doc.setLineWidth(0.3);
  doc.line(marginX + 4, ownerAreaY, marginX + contentWidth - 4, ownerAreaY);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.olive);
  doc.text('Observações da proprietária:', marginX + 4, ownerAreaY + 5);

  if (ownerLines.length > 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(...COLORS.ink);
    doc.text(ownerLines, marginX + 4, ownerAreaY + 10);
  } else {
    doc.setDrawColor(...COLORS.border);
    doc.line(marginX + 4, ownerAreaY + 11, marginX + contentWidth - 4, ownerAreaY + 11);
    doc.line(marginX + 4, ownerAreaY + 17, marginX + contentWidth - 4, ownerAreaY + 17);
  }

  drawFooter(doc, pageWidth, pageHeight, pageNum);

  const blob = doc.output('blob');
  const filename = `solicitacao-${request.protocol}.pdf`;
  const objectUrl = URL.createObjectURL(blob);

  return {
    blob,
    filename,
    objectUrl,
    download: () => {
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
    openInNewTab: () => {
      const link = document.createElement('a');
      link.href = objectUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
  };
}
