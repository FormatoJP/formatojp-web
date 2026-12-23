import { AUTOCTONO_SEGMENTS, FINISH_OPTIONS, SIZE_PRICES, WHATSAPP_NUMBER } from '../data/catalog';
import type {
  Artwork,
  AutoctonoSegmentSpec,
  CartItem,
  CartTotals,
  CustomerInfo,
  FinishId,
  GiftOptions,
  PaymentMode,
  SeriesKey,
  ShippingMode,
  SimulatorGeometry,
  SizeKey,
  WallArrangement,
} from '../types';

export const LIMITED_EDITION_MAX = 15;
export const SET_DISCOUNT_PCT = 0.1;
export const PRINT_SPEC_TEXT =
  'Impresión fotográfica de calidad profesional con tintas de alta permanencia';

export function getEditionInfoForSize(sizeKey: SizeKey): {
  isLimited: boolean;
  maxCopies: number | null;
  label: string;
} {
  if (sizeKey === '50x70' || sizeKey === '60x80') {
    return {
      isLimited: true,
      maxCopies: LIMITED_EDITION_MAX,
      label: `Edición limitada numerada y firmada · Tirada de ${LIMITED_EDITION_MAX} ejemplares`,
    };
  }
  return {
    isLimited: false,
    maxCopies: null,
    label: 'Edición abierta de taller',
  };
}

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
  const basePrice = SIZE_PRICES[sizeKey] ? SIZE_PRICES[sizeKey].price : 149000;
  const finish = FINISH_OPTIONS.find((f) => f.id === finishId);
  if (!finish || finish.type === 'base') return basePrice;
  if (finish.type === 'multiplier') return Math.round(basePrice * finish.value);
  if (finish.type === 'addon') return basePrice + finish.value;
  if (finish.type === 'multiplier-addon') {
    return Math.round(basePrice * finish.value) + (finish.addon ?? 0);
  }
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

export function getArtworkCardPricingMeta(artwork: Artwork): {
  minPrice: number;
  formattedMinPrice: string;
  sizeCount: number;
  summaryText: string;
  price30x40: number | null;
  formattedPrice30x40: string | null;
  wallPreviewPriceText: string | null;
} {
  const fallbackSizes = Object.keys(SIZE_PRICES) as SizeKey[];
  const requestedSizes =
    Array.isArray(artwork.availableSizes) && artwork.availableSizes.length > 0
      ? artwork.availableSizes.filter((key) => Boolean(SIZE_PRICES[key]))
      : fallbackSizes;
  const sizes = requestedSizes.length > 0 ? requestedSizes : fallbackSizes;
  const minPrice = Math.min(...sizes.map((key) => SIZE_PRICES[key].price));
  const formattedMinPrice = formatARS(minPrice);
  const sizeCount = sizes.length;
  const sizeLabel = sizeCount === 1 ? 'medida disponible' : 'medidas disponibles';

  const has30x40 = sizes.includes('30x40') && Boolean(SIZE_PRICES['30x40']);
  const price30x40 = has30x40 ? SIZE_PRICES['30x40'].price : null;
  const formattedPrice30x40 = price30x40 !== null ? formatARS(price30x40) : null;
  const wallPreviewPriceText =
    formattedPrice30x40 !== null ? `30 × 40 cm · ${formattedPrice30x40}` : null;

  return {
    minPrice,
    formattedMinPrice,
    sizeCount,
    summaryText: `Desde ${formattedMinPrice} · ${sizeCount} ${sizeLabel}`,
    price30x40,
    formattedPrice30x40,
    wallPreviewPriceText,
  };
}

export function calculateCartTotals(cart: CartItem[], paymentMode: PaymentMode): CartTotals {
  const subtotal = cart.reduce((acc, item) => acc + item.unitPrice * item.qty, 0);
  const totalCount = cart.reduce((acc, item) => acc + item.qty, 0);
  const isTransfer = paymentMode === 'transferencia';
  const qualifiesForSet = SET_DISCOUNT_PCT > 0 && totalCount >= 2;
  const transferRate = isTransfer ? 0.1 : 0;
  const setRate = qualifiesForSet ? SET_DISCOUNT_PCT : 0;

  let discount = 0;
  let setDiscount = 0;
  let transferDiscount = 0;
  let appliedDiscountSource: CartTotals['appliedDiscountSource'] = 'none';

  // No acumulable: aplica un único beneficio (prioriza Beneficio por conjunto desde 2 obras)
  if (setRate >= transferRate && setRate > 0) {
    const totalAfterSet = Math.round((subtotal * (1 - setRate)) / 100) * 100;
    setDiscount = subtotal - totalAfterSet;
    discount = setDiscount;
    appliedDiscountSource = 'conjunto';
  } else if (transferRate > 0) {
    const totalAfterTransfer = calculateTransferPrice(subtotal);
    transferDiscount = subtotal - totalAfterTransfer;
    discount = transferDiscount;
    appliedDiscountSource = 'transferencia';
  }

  const total = subtotal - discount;
  return {
    subtotal,
    setDiscount,
    transferDiscount,
    discount,
    total,
    totalCount,
    qualifiesForSet,
    appliedDiscountSource,
  };
}

export const FRAME_MOLDING_PER_SIDE_CM = 1.5; // +1,5 cm por lado para calcular guías reales del cuadro
export const FRAME_TOTAL_EXTRA_CM = FRAME_MOLDING_PER_SIDE_CM * 2; // +3 cm totales en ancho y alto

export function isSmokedFinish(finishId: FinishId): boolean {
  return finishId === 'algarrobo-ahumado' || finishId === 'algarrobo-ahumado-sangre';
}

export function hasPaspartuFinish(finishId: FinishId): boolean {
  return finishId === 'algarrobo-paspartu' || finishId === 'algarrobo-ahumado';
}

/**
 * Calcula la medida estándar de la propuesta y la medida exterior final del cuadro:
 * - Cualquier opción enmarcada: medida estándar + 1,5 cm por lado (+3 cm totales en ancho y alto).
 * - Lámina sola: medida exacta de la fotografía (+0 cm).
 */
export function calculateOuterDimensions(
  sizeKey: SizeKey,
  finishId: FinishId = 'algarrobo-paspartu',
  orientation: 'portrait' | 'landscape' = 'portrait',
): {
  innerWidthCm: number;
  innerHeightCm: number;
  framedWidthCm: number;
  framedHeightCm: number;
  outerWidthCm: number;
  outerHeightCm: number;
  extraPerSideCm: number;
  extraTotalCm: number;
  innerLabel: string;
  framedLabel: string;
  outerLabel: string;
  isLamina: boolean;
  hasPaspartu: boolean;
  isSmoked: boolean;
} {
  const sizeObj = SIZE_PRICES[sizeKey] || SIZE_PRICES['40x60'];
  const isLamina = finishId === 'lamina-tubo';
  const hasPaspartu = hasPaspartuFinish(finishId);
  const isSmoked = isSmokedFinish(finishId);
  const innerWidthCm = orientation === 'landscape' ? sizeObj.hCm : sizeObj.wCm;
  const innerHeightCm = orientation === 'landscape' ? sizeObj.wCm : sizeObj.hCm;

  const extraPerSideCm = isLamina ? 0 : FRAME_MOLDING_PER_SIDE_CM;
  const extraTotalCm = extraPerSideCm * 2;

  const framedWidthCm = innerWidthCm + FRAME_TOTAL_EXTRA_CM;
  const framedHeightCm = innerHeightCm + FRAME_TOTAL_EXTRA_CM;
  const outerWidthCm = isLamina ? innerWidthCm : framedWidthCm;
  const outerHeightCm = isLamina ? innerHeightCm : framedHeightCm;

  return {
    innerWidthCm,
    innerHeightCm,
    framedWidthCm,
    framedHeightCm,
    outerWidthCm,
    outerHeightCm,
    extraPerSideCm,
    extraTotalCm,
    innerLabel: `${innerWidthCm} × ${innerHeightCm} cm`,
    framedLabel: `${framedWidthCm} × ${framedHeightCm} cm`,
    outerLabel: `${outerWidthCm} × ${outerHeightCm} cm`,
    isLamina,
    hasPaspartu,
    isSmoked,
  };
}

/**
 * Cálculo matemático de escala real sobre muro de referencia (260 cm por defecto).
 * - Opciones enmarcadas: medida estándar + 1,5 cm por lado (+3 cm totales en ancho y alto).
 * - El paspartú se representa proporcionalmente dentro del cuadro sin alterar la medida exterior.
 * - Lámina sola: medida exacta de la fotografía (+0 cm).
 */
export function calculateSimulatorGeometry(
  sizeKey: SizeKey,
  finishId: FinishId,
  stageWidthPx: number = 560,
  arrangement: WallArrangement = 'single',
  orientation: 'portrait' | 'landscape' = 'portrait',
  wallWidthCm: number = 260,
): SimulatorGeometry {
  const safeWallWidthCm = wallWidthCm > 0 ? wallWidthCm : 260;
  const safeStageWidth = stageWidthPx > 0 ? stageWidthPx : 560;
  const pxPerCm = safeStageWidth / safeWallWidthCm;
  const sizeObj = SIZE_PRICES[sizeKey] || SIZE_PRICES['40x60'];
  const arrangementInfo = WALL_ARRANGEMENT_META[arrangement] || WALL_ARRANGEMENT_META.single;

  const dims = calculateOuterDimensions(sizeKey, finishId, orientation);
  const isLamina = dims.isLamina;
  const isSmoked = dims.isSmoked;
  const hasPaspartu = dims.hasPaspartu;
  const isLargeFormat = sizeKey === '50x70' || sizeKey === '60x80';

  const frameThicknessCm = isLamina ? 0 : FRAME_MOLDING_PER_SIDE_CM;
  const frameThicknessMm = Math.round(frameThicknessCm * 10);
  // Margen visual interno de paspartú dentro de la propuesta estándar (no altera los +1,5 cm/lado exteriores)
  const matCm = !isLamina && hasPaspartu ? (sizeObj.wCm <= 30 ? 2.2 : 3.2) : 0;

  const totalWidthCm = dims.outerWidthCm;
  const totalHeightCm = dims.outerHeightCm;
  const panelCount = arrangementInfo.count;
  const gapCm = panelCount > 1 ? arrangementInfo.gapCm : 0;
  const combinedWidthCm = totalWidthCm * panelCount + gapCm * (panelCount - 1);

  const widthPercent = (totalWidthCm / safeWallWidthCm) * 100;
  const combinedWidthPercent = (combinedWidthCm / safeWallWidthCm) * 100;

  const framePx = isLamina ? 0 : Math.max(2.5, Math.round(frameThicknessCm * pxPerCm * 10) / 10);
  const matPaddingPx = matCm > 0 ? Math.max(3.5, Math.round(matCm * pxPerCm * 10) / 10) : 0;
  const gapPx = gapCm > 0 ? Math.max(8, Math.round(gapCm * pxPerCm * 10) / 10) : 0;

  return {
    wallWidthCm: safeWallWidthCm,
    arrangement,
    panelCount,
    gapCm,
    gapPx,
    isLamina,
    isSmoked,
    hasPaspartu,
    isLargeFormat,
    innerWidthCm: dims.innerWidthCm,
    innerHeightCm: dims.innerHeightCm,
    framedWidthCm: dims.framedWidthCm,
    framedHeightCm: dims.framedHeightCm,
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

export const AUTOCTONO_ATMOSPHERE_FILTERS = [
  'Todas',
  'Calidez y Tierra',
  'Contraste y Sombra',
  'Calma y Horizonte',
] as const;

export function getFilterOptionsForSeries(seriesKey: SeriesKey): string[] {
  return seriesKey === 'ciudad-secreta'
    ? [
        'Todas',
        'Plaza Libertad',
        'Calidez y Tierra',
        'Contraste y Sombra',
        'Calma y Horizonte',
      ]
    : ['Todas', ...AUTOCTONO_SEGMENTS.map((segment) => segment.label)];
}

export function getAutoctonoSegmentByLabel(label: string): AutoctonoSegmentSpec | undefined {
  return AUTOCTONO_SEGMENTS.find((segment) => segment.label === label);
}

export function filterArtworks(
  catalog: Artwork[],
  seriesKey: SeriesKey,
  activeFilter: string,
  atmosphereFilter: string = 'Todas',
): Artwork[] {
  let works = catalog.filter((item) => item.series === seriesKey);
  if (activeFilter === 'Plaza Libertad') {
    works = works.filter((w) => w.subcollection === 'Plaza Libertad');
  } else if (activeFilter === 'Edición Limitada') {
    works = works.filter((w) => w.isLimitedEdition);
  } else if (activeFilter !== 'Todas') {
    const matchedSegment = getAutoctonoSegmentByLabel(activeFilter);
    if (matchedSegment) {
      works = works.filter((w) => w.segment === matchedSegment.key);
    } else {
      works = works.filter((w) => w.atmosphere === activeFilter);
    }
  }

  if (atmosphereFilter && atmosphereFilter !== 'Todas') {
    works = works.filter((w) => w.atmosphere === atmosphereFilter);
  }

  return works;
}

export function groupAutoctonoBySegment(
  works: Artwork[],
): Array<{ segment: AutoctonoSegmentSpec; artworks: Artwork[] }> {
  return AUTOCTONO_SEGMENTS.map((segment) => ({
    segment,
    artworks: works.filter((art) => art.segment === segment.key),
  })).filter((group) => group.artworks.length > 0);
}

export function createCartItemFromConfig(
  artwork: Artwork,
  requestedSize: SizeKey,
  finishId: FinishId,
  qty: number = 1,
): CartItem {
  const safeQty = Math.max(1, Math.floor(qty));
  const sizeKey = getPreferredSizeForArtwork(artwork, requestedSize);
  const sizeObj = SIZE_PRICES[sizeKey] || SIZE_PRICES['50x70'];
  const finishObj = FINISH_OPTIONS.find((f) => f.id === finishId) || FINISH_OPTIONS[0];
  const unitPrice = calculateItemPrice(sizeKey, finishId);

  return {
    artworkId: artwork.id,
    title: artwork.title,
    seriesLabel: artwork.seriesLabel,
    image: artwork.image,
    size: sizeKey,
    sizeLabel: sizeObj.label,
    finish: finishId,
    finishName: finishObj.name,
    unitPrice,
    qty: safeQty,
  };
}

export function buildOrderSummaryText(
  cart: CartItem[],
  cartShipping: ShippingMode,
  cartPayment: PaymentMode,
  orderCode: string | null = null,
  gift?: GiftOptions,
  customer?: CustomerInfo,
): string {
  const {
    subtotal,
    discount,
    total,
    totalCount,
    qualifiesForSet,
    appliedDiscountSource,
  } = calculateCartTotals(cart, cartPayment);
  const installmentAmount = Math.round(total / 3);
  const isTransfer = cartPayment === 'transferencia';
  const isExterior = cartShipping === 'exterior';
  const setPctLabel = Math.round(SET_DISCOUNT_PCT * 100);

  const headerLine = orderCode
    ? isExterior
      ? `Hola José, te envío mi orden internacional ${orderCode} de FORMATO JP para coordinar envío y pago:`
      : isTransfer
        ? `Hola José, te envío el comprobante de mi orden ${orderCode} de FORMATO JP:`
        : `Hola José, te envío mi orden ${orderCode} de FORMATO JP para solicitar el link oficial de pago de Mercado Pago en 3 cuotas sin interés:`
    : 'Hola José, quiero coordinar este pedido de FORMATO JP:';

  const lines = [headerLine, ''];

  cart.forEach((item, idx) => {
    const dims = calculateOuterDimensions(item.size, item.finish);
    const dimDetail = dims.isLamina
      ? `${item.sizeLabel} (lámina sin marco)`
      : `Lámina ${item.sizeLabel} / Final c/ marco ${dims.framedLabel}`;
    lines.push(
      `${idx + 1}. ${item.title} (${item.seriesLabel}) — ${dimDetail} · ${item.finishName} x${item.qty}: ${formatARS(item.unitPrice * item.qty)}`,
    );
  });

  const hasFramedItems = cart.some((item) => item.finish !== 'lamina-tubo');
  lines.push('');
  if (customer && (customer.name.trim() || customer.phone.trim() || customer.province.trim() || customer.city.trim())) {
    lines.push('Datos del comprador:');
    if (customer.name.trim()) lines.push(`• Nombre: ${customer.name.trim()}`);
    if (customer.phone.trim()) lines.push(`• WhatsApp / Tel.: ${customer.phone.trim()}`);
    const locationParts = [customer.city.trim(), customer.province.trim()].filter(Boolean);
    if (locationParts.length > 0) lines.push(`• Ubicación: ${locationParts.join(', ')}`);
    lines.push('');
  }
  lines.push(
    `Destino: ${
      cartShipping === 'argentina'
        ? 'Argentina (Embalaje rígido asegurado)'
        : hasFramedItems
          ? 'Exterior / Internacional (a coordinar — recomendado en Lámina sola)'
          : 'Exterior / Internacional (Lámina sola en tubo protector)'
    }`,
  );
  lines.push(
    `Modalidad de pago: ${
      isExterior
        ? 'A coordinar de forma personalizada por WhatsApp (envío internacional)'
        : isTransfer
          ? 'Transferencia (10% OFF)'
          : `3 cuotas sin interés (3 × ${formatARS(installmentAmount)} vía link de Mercado Pago por WhatsApp)`
    }`,
  );
  if (totalCount >= 2) {
    if (qualifiesForSet) {
      lines.push(
        isExterior
          ? `Beneficio por conjunto (${totalCount} obras): ${setPctLabel}% OFF en conjunto`
          : appliedDiscountSource === 'conjunto'
            ? `Beneficio por conjunto (${totalCount} obras): ${setPctLabel}% OFF aplicado (no acumulable con transferencia)`
            : `Pedido en conjunto (${totalCount} obras): 10% OFF aplicado (no acumulable con transferencia)`,
      );
    }
    lines.push('Sugerencia de montaje: 6 a 8 cm de separación entre cuadros.');
  }
  if (gift?.isGift) {
    lines.push('Regalo: Sí (incluir tarjeta con dedicatoria escrita a mano)');
    const trimmedNote = gift.note?.trim();
    if (trimmedNote) {
      lines.push(`Dedicatoria: "${trimmedNote}"`);
    }
  }
  if (!isExterior && discount > 0) {
    lines.push(`Subtotal: ${formatARS(subtotal)}`);
    lines.push(
      appliedDiscountSource === 'conjunto'
        ? `Beneficio por conjunto (${setPctLabel}%): -${formatARS(discount)}`
        : `Descuento transferencia (${setPctLabel}%): -${formatARS(discount)}`,
    );
  }
  const exteriorTotal =
    isExterior && qualifiesForSet
      ? Math.round((subtotal * (1 - SET_DISCOUNT_PCT)) / 100) * 100
      : subtotal;
  lines.push(
    isExterior
      ? `Referencia en ARS: ${formatARS(exteriorTotal)}`
      : `Monto final: ${formatARS(total)}`,
  );

  return lines.join('\n');
}

export function buildOrderWhatsAppUrl(
  cart: CartItem[],
  cartShipping: ShippingMode,
  cartPayment: PaymentMode,
  orderCode: string | null = null,
  gift?: GiftOptions,
  customer?: CustomerInfo,
): string {
  const summary = buildOrderSummaryText(cart, cartShipping, cartPayment, orderCode, gift, customer);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(summary)}`;
}

export function buildConsultWhatsAppUrl(
  artwork: Artwork,
  sizeKey: SizeKey,
  finishId: FinishId,
  arrangement: WallArrangement = 'single',
): string {
  const finishObj = FINISH_OPTIONS.find((f) => f.id === finishId) || FINISH_OPTIONS[0];
  const dims = calculateOuterDimensions(sizeKey, finishId, artwork.orientation || 'portrait');
  const dimText = dims.isLamina
    ? `${dims.innerLabel} (lámina sin marco)`
    : `${dims.innerLabel} (final con marco: ${dims.framedLabel})`;
  const arrangementSuffix =
    arrangement === 'diptych'
      ? ' en formato Díptico (×2)'
      : arrangement === 'triptych'
        ? ' en formato Tríptico (×3)'
        : '';
  const text = [
    `Hola José, te consulto por la obra "${artwork.title}" (${artwork.seriesLabel}).`,
    `Estuve probándola en ${dimText}${arrangementSuffix} con terminación "${finishObj.name}".`,
    'Te comparto una foto de mi pared para ver cómo quedaría.',
  ].join('\n');

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
