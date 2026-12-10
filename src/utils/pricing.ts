import { FINISH_OPTIONS, SIZE_PRICES, WHATSAPP_NUMBER } from '../data/catalog';
import type {
  Artwork,
  CartItem,
  CartTotals,
  FinishId,
  PaymentMode,
  SeriesKey,
  ShippingMode,
  SimulatorGeometry,
  SizeKey,
  WallArrangement,
} from '../types';

export const WALL_ARRANGEMENT_META: Record<
  WallArrangement,
  { label: string; shortLabel: string; count: number; gapCm: number }
> = {
  single: { label: 'Individual', shortLabel: 'Individual', count: 1, gapCm: 0 },
  diptych: { label: 'Díptico (×2)', shortLabel: 'Díptico ×2', count: 2, gapCm: 8 },
  triptych: { label: 'Tríptico (×3)', shortLabel: 'Tríptico ×3', count: 3, gapCm: 8 },
};

export function formatARS(amount: number): string {
  return '$' + Math.round(amount).toLocaleString('es-AR');
}

export function calculateTransferPrice(listPrice: number): number {
  return Math.round((listPrice * 0.9) / 100) * 100;
}

export function calculateItemPrice(sizeKey: SizeKey, finishId: FinishId): number {
  const basePrice = SIZE_PRICES[sizeKey] ? SIZE_PRICES[sizeKey].price : 135000;
  const finish = FINISH_OPTIONS.find((f) => f.id === finishId);
  if (!finish || finish.type === 'base') return basePrice;
  if (finish.type === 'multiplier') return Math.round(basePrice * finish.value);
  if (finish.type === 'addon') return basePrice + finish.value;
  return basePrice;
}

export function isSizeAvailableForArtwork(artwork: Artwork, sizeKey: SizeKey): boolean {
  if (!Array.isArray(artwork.availableSizes) || artwork.availableSizes.length === 0) {
    return true;
  }
  return artwork.availableSizes.includes(sizeKey);
}

export function getPreferredSizeForArtwork(artwork: Artwork, requestedSize?: SizeKey): SizeKey {
  if (requestedSize && isSizeAvailableForArtwork(artwork, requestedSize)) {
    return requestedSize;
  }
  if (isSizeAvailableForArtwork(artwork, '40x60')) {
    return '40x60';
  }
  return artwork.availableSizes[0] || '40x60';
}

export function calculateCartTotals(cart: CartItem[], paymentMode: PaymentMode): CartTotals {
  const subtotal = cart.reduce((acc, item) => acc + item.unitPrice * item.qty, 0);
  const isTransfer = paymentMode === 'transferencia';
  const total = isTransfer ? calculateTransferPrice(subtotal) : subtotal;
  const discount = isTransfer ? subtotal - total : 0;
  const totalCount = cart.reduce((acc, item) => acc + item.qty, 0);
  return { subtotal, discount, total, totalCount };
}

/**
 * Cálculo matemático de escala real sobre muro de referencia (260 cm de ancho).
 * Moldura: 25 mm (2.5 cm) en 20x30, 30x40 y 40x60; 30 mm (3.0 cm) en 50x70 y 60x80.
 * Paspartú: 2.5 cm en anchos <= 30 cm, 4.0 cm en formatos mayores, 0 cm sin paspartú o sin marco.
 * En díptico/tríptico se suma una separación arquitectónica estándar de 8 cm entre cuadros.
 */
export function calculateSimulatorGeometry(
  sizeKey: SizeKey,
  finishId: FinishId,
  stageWidthPx: number = 560,
  arrangement: WallArrangement = 'single',
  orientation: 'portrait' | 'landscape' = 'portrait',
): SimulatorGeometry {
  const wallWidthCm = 260;
  const safeStageWidth = stageWidthPx > 0 ? stageWidthPx : 560;
  const pxPerCm = safeStageWidth / wallWidthCm;
  const sizeObj = SIZE_PRICES[sizeKey] || SIZE_PRICES['40x60'];
  const arrangementInfo = WALL_ARRANGEMENT_META[arrangement] || WALL_ARRANGEMENT_META.single;

  const isLamina = finishId === 'lamina-tubo';
  const isSmoked = finishId === 'algarrobo-ahumado';
  const hasPaspartu = finishId === 'algarrobo-paspartu' || finishId === 'algarrobo-ahumado';
  const isLargeFormat = sizeKey === '50x70' || sizeKey === '60x80';

  const frameThicknessCm = isLamina ? 0 : isLargeFormat ? 3.0 : 2.5;
  const frameThicknessMm = Math.round(frameThicknessCm * 10);
  const matCm = !isLamina && hasPaspartu ? (sizeObj.wCm <= 30 ? 2.5 : 4.0) : 0;

  const photoWidthCm = orientation === 'landscape' ? sizeObj.hCm : sizeObj.wCm;
  const photoHeightCm = orientation === 'landscape' ? sizeObj.wCm : sizeObj.hCm;

  const totalWidthCm = photoWidthCm + matCm * 2 + frameThicknessCm * 2;
  const totalHeightCm = photoHeightCm + matCm * 2 + frameThicknessCm * 2;
  const panelCount = arrangementInfo.count;
  const gapCm = panelCount > 1 ? arrangementInfo.gapCm : 0;
  const combinedWidthCm = totalWidthCm * panelCount + gapCm * (panelCount - 1);

  const widthPercent = (totalWidthCm / wallWidthCm) * 100;
  const combinedWidthPercent = (combinedWidthCm / wallWidthCm) * 100;

  const framePx = isLamina ? 0 : Math.max(3, Math.round(frameThicknessCm * pxPerCm * 10) / 10);
  const matPaddingPx = matCm > 0 ? Math.max(4, Math.round(matCm * pxPerCm * 10) / 10) : 0;
  const gapPx = gapCm > 0 ? Math.max(8, Math.round(gapCm * pxPerCm * 10) / 10) : 0;

  return {
    wallWidthCm,
    arrangement,
    panelCount,
    gapCm,
    gapPx,
    isLamina,
    isSmoked,
    hasPaspartu,
    isLargeFormat,
    frameThicknessCm,
    frameThicknessMm,
    matCm,
    totalWidthCm,
    totalHeightCm,
    combinedWidthCm,
    widthPercent,
    combinedWidthPercent,
    framePx,
    matPaddingPx,
  };
}

export function getFilterOptionsForSeries(seriesKey: SeriesKey): string[] {
  return seriesKey === 'ciudad-secreta'
    ? [
        'Todas',
        'Plaza Libertad',
        'Calidez y Tierra',
        'Contraste y Sombra',
        'Calma y Horizonte',
        'Edición Limitada',
      ]
    : ['Todas', 'Calidez y Tierra', 'Contraste y Sombra', 'Calma y Horizonte', 'Edición Limitada'];
}

export function filterArtworks(
  catalog: Artwork[],
  seriesKey: SeriesKey,
  activeFilter: string,
): Artwork[] {
  let works = catalog.filter((item) => item.series === seriesKey);
  if (activeFilter === 'Plaza Libertad') {
    works = works.filter((w) => w.subcollection === 'Plaza Libertad');
  } else if (activeFilter === 'Edición Limitada') {
    works = works.filter((w) => w.isLimitedEdition);
  } else if (activeFilter !== 'Todas') {
    works = works.filter((w) => w.atmosphere === activeFilter);
  }
  return works;
}

export function buildOrderSummaryText(
  cart: CartItem[],
  cartShipping: ShippingMode,
  cartPayment: PaymentMode,
  orderCode: string | null = null,
): string {
  const { subtotal, discount, total } = calculateCartTotals(cart, cartPayment);
  const lines = [
    orderCode
      ? `Hola José, te envío mi orden ${orderCode} de FORMATO JP:`
      : 'Hola José, quiero coordinar este pedido de FORMATO JP:',
    '',
  ];

  cart.forEach((item, idx) => {
    lines.push(
      `${idx + 1}. ${item.title} (${item.seriesLabel}) — ${item.sizeLabel} · ${item.finishName} x${item.qty}: ${formatARS(item.unitPrice * item.qty)}`,
    );
  });

  lines.push('');
  lines.push(
    `Destino: ${cartShipping === 'argentina' ? 'Argentina (Embalaje rígido asegurado)' : 'Exterior / Internacional (Sin marco, envío protegido)'}`,
  );
  lines.push(
    `Forma de pago: ${cartPayment === 'transferencia' ? 'Transferencia Bancaria (10% OFF)' : '3 Cuotas sin interés (Mercado Pago)'}`,
  );
  lines.push(`Subtotal: ${formatARS(subtotal)}`);
  if (discount > 0) {
    lines.push(`Descuento 10% OFF: -${formatARS(discount)}`);
  }
  lines.push(`Total estimado: ${formatARS(total)}`);

  return lines.join('\n');
}

export function buildOrderWhatsAppUrl(
  cart: CartItem[],
  cartShipping: ShippingMode,
  cartPayment: PaymentMode,
  orderCode: string | null = null,
): string {
  const summary = buildOrderSummaryText(cart, cartShipping, cartPayment, orderCode);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(summary)}`;
}

export function buildConsultWhatsAppUrl(
  artwork: Artwork,
  sizeKey: SizeKey,
  finishId: FinishId,
  arrangement: WallArrangement = 'single',
): string {
  const sizeObj = SIZE_PRICES[sizeKey] || SIZE_PRICES['40x60'];
  const finishObj = FINISH_OPTIONS.find((f) => f.id === finishId) || FINISH_OPTIONS[0];
  const arrangementSuffix =
    arrangement === 'diptych'
      ? ' en formato Díptico (×2)'
      : arrangement === 'triptych'
        ? ' en formato Tríptico (×3)'
        : '';
  const text = [
    `Hola José, te consulto por la obra "${artwork.title}" (${artwork.seriesLabel}).`,
    `Estuve probándola en ${sizeObj.label}${arrangementSuffix} con terminación "${finishObj.name}".`,
    'Te comparto una foto de mi pared para ver cómo quedaría.',
  ].join('\n');

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
