import { CATALOG, FINISH_OPTIONS, SIZE_PRICES, WHATSAPP_NUMBER } from '../data/catalog';
import {
  SET_DISCOUNT_PCT,
  calculateItemPrice,
  calculateOuterDimensions,
  calculateTransferPrice,
  formatARS,
} from './pricing';
import type { Artwork, FinishId, SizeKey } from '../types';

export type WallToneId = 'blanco-calido' | 'arena' | 'gris-mineral' | 'carbon-oscuro';
export type WallFurnitureId = 'ninguno' | 'sillon' | 'cama' | 'escritorio';
export type WallLayoutMode = 'row' | 'grid' | 'free';

export interface WallConfig {
  widthCm: number;
  heightCm: number;
  hangingHeightCm: number;
  gapCm: number;
  tone: WallToneId;
  furniture: WallFurnitureId;
  layoutMode: WallLayoutMode;
}

export interface WallFrameItem {
  uid: string;
  artworkId: string;
  size: SizeKey;
  finish: FinishId;
  /** Horizontal center in cm from the left edge of the wall (used in 'free' mode) */
  xCm: number;
  /** Vertical center in cm from the floor (used in 'free' mode) */
  yFromFloorCm: number;
}

export interface PlacedWallFrame {
  item: WallFrameItem;
  artwork: Artwork;
  outerWidthCm: number;
  outerHeightCm: number;
  innerWidthCm: number;
  innerHeightCm: number;
  outerLabel: string;
  innerLabel: string;
  isLamina: boolean;
  hasPaspartu: boolean;
  isSmoked: boolean;
  centerXCm: number;
  centerYFromFloorCm: number;
  leftCm: number;
  rightCm: number;
  bottomCm: number;
  topCm: number;
  unitPrice: number;
}

export interface WallCompositionMetrics {
  placedFrames: PlacedWallFrame[];
  compositionWidthCm: number;
  compositionHeightCm: number;
  minLeftCm: number;
  maxRightCm: number;
  minBottomCm: number;
  maxTopCm: number;
  widthOverflowCm: number;
  heightOverflowCm: number;
  exceedsWidth: boolean;
  exceedsHeight: boolean;
  overlapsFurniture: boolean;
  furnitureClearanceCm: number | null;
}

export interface WallToneSpec {
  id: WallToneId;
  label: string;
  swatchHex: string;
  wallBgStyle: string;
  isDark: boolean;
  baseboardBg: string;
}

export interface WallFurnitureSpec {
  id: WallFurnitureId;
  label: string;
  shortLabel: string;
  widthCm: number;
  heightCm: number;
}

export const WALL_LIMITS = {
  width: { min: 120, max: 500, default: 260, step: 10 },
  height: { min: 200, max: 350, default: 260, step: 5 },
  hangingHeight: { min: 100, max: 200, default: 150, step: 5 },
  gap: { min: 4, max: 15, default: 7, step: 1 },
} as const;

export const DEFAULT_WALL_CONFIG: WallConfig = {
  widthCm: WALL_LIMITS.width.default,
  heightCm: WALL_LIMITS.height.default,
  hangingHeightCm: WALL_LIMITS.hangingHeight.default,
  gapCm: WALL_LIMITS.gap.default,
  tone: 'blanco-calido',
  furniture: 'sillon',
  layoutMode: 'row',
};

export const WALL_TONES: WallToneSpec[] = [
  {
    id: 'blanco-calido',
    label: 'Blanco cálido',
    swatchHex: '#F3EFE7',
    wallBgStyle:
      'radial-gradient(110% 85% at 50% 15%, #FAF8F3 0%, #F1ECE3 62%, #E8E2D7 100%)',
    isDark: false,
    baseboardBg: '#DDD6CA',
  },
  {
    id: 'arena',
    label: 'Arena',
    swatchHex: '#DED3C2',
    wallBgStyle:
      'radial-gradient(110% 85% at 50% 15%, #EAE0D1 0%, #DCD0BE 62%, #CFC1AC 100%)',
    isDark: false,
    baseboardBg: '#C4B59E',
  },
  {
    id: 'gris-mineral',
    label: 'Gris mineral',
    swatchHex: '#C7C6C1',
    wallBgStyle:
      'radial-gradient(110% 85% at 50% 15%, #D5D4D0 0%, #C5C4BF 62%, #B5B4AE 100%)',
    isDark: false,
    baseboardBg: '#A6A59F',
  },
  {
    id: 'carbon-oscuro',
    label: 'Carbón oscuro',
    swatchHex: '#2A2927',
    wallBgStyle:
      'radial-gradient(110% 85% at 50% 15%, #373532 0%, #272624 62%, #1D1C1A 100%)',
    isDark: true,
    baseboardBg: '#161513',
  },
];

export const WALL_FURNITURES: WallFurnitureSpec[] = [
  { id: 'ninguno', label: 'Sin mueble', shortLabel: 'Sin mueble', widthCm: 0, heightCm: 0 },
  { id: 'sillon', label: 'Sillón 200 cm', shortLabel: 'Sillón 200', widthCm: 200, heightCm: 78 },
  { id: 'cama', label: 'Cama 160 cm', shortLabel: 'Cama 160', widthCm: 160, heightCm: 105 },
  {
    id: 'escritorio',
    label: 'Escritorio 150 cm',
    shortLabel: 'Escritorio 150',
    widthCm: 150,
    heightCm: 75,
  },
];

export function getWallToneSpec(toneId: WallToneId): WallToneSpec {
  return WALL_TONES.find((t) => t.id === toneId) || WALL_TONES[0];
}

export function getWallFurnitureSpec(furnitureId: WallFurnitureId): WallFurnitureSpec {
  return WALL_FURNITURES.find((f) => f.id === furnitureId) || WALL_FURNITURES[0];
}

export function createInitialWallFrames(): WallFrameItem[] {
  const first = CATALOG[0];
  const second = CATALOG[1] || CATALOG[0];
  return [
    {
      uid: 'wf-init-1',
      artworkId: first.id,
      size: '40x60',
      finish: 'algarrobo-paspartu',
      xCm: 105,
      yFromFloorCm: DEFAULT_WALL_CONFIG.hangingHeightCm,
    },
    {
      uid: 'wf-init-2',
      artworkId: second.id,
      size: '40x60',
      finish: 'algarrobo-paspartu',
      xCm: 155,
      yFromFloorCm: DEFAULT_WALL_CONFIG.hangingHeightCm,
    },
  ];
}

function roundHalfCm(value: number): number {
  return Math.round(value * 10) / 10;
}

export function computeWallComposition(
  frames: WallFrameItem[],
  config: WallConfig,
): WallCompositionMetrics {
  const resolved = frames.map((item) => {
    const artwork = CATALOG.find((a) => a.id === item.artworkId) || CATALOG[0];
    const dims = calculateOuterDimensions(
      item.size,
      item.finish,
      artwork.orientation || 'portrait',
    );
    const unitPrice = calculateItemPrice(item.size, item.finish);
    return { item, artwork, dims, unitPrice };
  });

  const placedFrames: PlacedWallFrame[] = [];

  if (resolved.length > 0) {
    if (config.layoutMode === 'row' || (config.layoutMode === 'grid' && resolved.length < 4)) {
      const totalWidth =
        resolved.reduce((sum, r) => sum + r.dims.outerWidthCm, 0) +
        config.gapCm * Math.max(0, resolved.length - 1);
      let cursorX = (config.widthCm - totalWidth) / 2;

      for (const entry of resolved) {
        const centerXCm = roundHalfCm(cursorX + entry.dims.outerWidthCm / 2);
        const centerYFromFloorCm = roundHalfCm(config.hangingHeightCm);
        placedFrames.push({
          item: entry.item,
          artwork: entry.artwork,
          outerWidthCm: entry.dims.outerWidthCm,
          outerHeightCm: entry.dims.outerHeightCm,
          innerWidthCm: entry.dims.innerWidthCm,
          innerHeightCm: entry.dims.innerHeightCm,
          outerLabel: entry.dims.outerLabel,
          innerLabel: entry.dims.innerLabel,
          isLamina: entry.dims.isLamina,
          hasPaspartu: entry.dims.hasPaspartu,
          isSmoked: entry.dims.isSmoked,
          centerXCm,
          centerYFromFloorCm,
          leftCm: roundHalfCm(centerXCm - entry.dims.outerWidthCm / 2),
          rightCm: roundHalfCm(centerXCm + entry.dims.outerWidthCm / 2),
          bottomCm: roundHalfCm(centerYFromFloorCm - entry.dims.outerHeightCm / 2),
          topCm: roundHalfCm(centerYFromFloorCm + entry.dims.outerHeightCm / 2),
          unitPrice: entry.unitPrice,
        });
        cursorX += entry.dims.outerWidthCm + config.gapCm;
      }
    } else if (config.layoutMode === 'grid') {
      const topCount = Math.ceil(resolved.length / 2);
      const topRow = resolved.slice(0, topCount);
      const bottomRow = resolved.slice(topCount);

      const topRowMaxH = Math.max(...topRow.map((r) => r.dims.outerHeightCm));
      const bottomRowMaxH = Math.max(...bottomRow.map((r) => r.dims.outerHeightCm));
      const totalGridH = topRowMaxH + config.gapCm + bottomRowMaxH;

      const topRowCenterY = config.hangingHeightCm + totalGridH / 2 - topRowMaxH / 2;
      const bottomRowCenterY = config.hangingHeightCm - totalGridH / 2 + bottomRowMaxH / 2;

      const placeRow = (rowEntries: typeof resolved, rowCenterY: number) => {
        const rowW =
          rowEntries.reduce((sum, r) => sum + r.dims.outerWidthCm, 0) +
          config.gapCm * Math.max(0, rowEntries.length - 1);
        let cursorX = (config.widthCm - rowW) / 2;

        for (const entry of rowEntries) {
          const centerXCm = roundHalfCm(cursorX + entry.dims.outerWidthCm / 2);
          const centerYFromFloorCm = roundHalfCm(rowCenterY);
          placedFrames.push({
            item: entry.item,
            artwork: entry.artwork,
            outerWidthCm: entry.dims.outerWidthCm,
            outerHeightCm: entry.dims.outerHeightCm,
            innerWidthCm: entry.dims.innerWidthCm,
            innerHeightCm: entry.dims.innerHeightCm,
            outerLabel: entry.dims.outerLabel,
            innerLabel: entry.dims.innerLabel,
            isLamina: entry.dims.isLamina,
            hasPaspartu: entry.dims.hasPaspartu,
            isSmoked: entry.dims.isSmoked,
            centerXCm,
            centerYFromFloorCm,
            leftCm: roundHalfCm(centerXCm - entry.dims.outerWidthCm / 2),
            rightCm: roundHalfCm(centerXCm + entry.dims.outerWidthCm / 2),
            bottomCm: roundHalfCm(centerYFromFloorCm - entry.dims.outerHeightCm / 2),
            topCm: roundHalfCm(centerYFromFloorCm + entry.dims.outerHeightCm / 2),
            unitPrice: entry.unitPrice,
          });
          cursorX += entry.dims.outerWidthCm + config.gapCm;
        }
      };

      placeRow(topRow, topRowCenterY);
      placeRow(bottomRow, bottomRowCenterY);
    } else {
      // 'free' mode: respect each frame's individual xCm and yFromFloorCm
      for (const entry of resolved) {
        const centerXCm = roundHalfCm(entry.item.xCm);
        const centerYFromFloorCm = roundHalfCm(entry.item.yFromFloorCm);
        placedFrames.push({
          item: entry.item,
          artwork: entry.artwork,
          outerWidthCm: entry.dims.outerWidthCm,
          outerHeightCm: entry.dims.outerHeightCm,
          innerWidthCm: entry.dims.innerWidthCm,
          innerHeightCm: entry.dims.innerHeightCm,
          outerLabel: entry.dims.outerLabel,
          innerLabel: entry.dims.innerLabel,
          isLamina: entry.dims.isLamina,
          hasPaspartu: entry.dims.hasPaspartu,
          isSmoked: entry.dims.isSmoked,
          centerXCm,
          centerYFromFloorCm,
          leftCm: roundHalfCm(centerXCm - entry.dims.outerWidthCm / 2),
          rightCm: roundHalfCm(centerXCm + entry.dims.outerWidthCm / 2),
          bottomCm: roundHalfCm(centerYFromFloorCm - entry.dims.outerHeightCm / 2),
          topCm: roundHalfCm(centerYFromFloorCm + entry.dims.outerHeightCm / 2),
          unitPrice: entry.unitPrice,
        });
      }
    }
  }

  if (placedFrames.length === 0) {
    return {
      placedFrames: [],
      compositionWidthCm: 0,
      compositionHeightCm: 0,
      minLeftCm: 0,
      maxRightCm: 0,
      minBottomCm: 0,
      maxTopCm: 0,
      widthOverflowCm: 0,
      heightOverflowCm: 0,
      exceedsWidth: false,
      exceedsHeight: false,
      overlapsFurniture: false,
      furnitureClearanceCm: null,
    };
  }

  const minLeftCm = Math.min(...placedFrames.map((f) => f.leftCm));
  const maxRightCm = Math.max(...placedFrames.map((f) => f.rightCm));
  const minBottomCm = Math.min(...placedFrames.map((f) => f.bottomCm));
  const maxTopCm = Math.max(...placedFrames.map((f) => f.topCm));

  const compositionWidthCm = roundHalfCm(maxRightCm - minLeftCm);
  const compositionHeightCm = roundHalfCm(maxTopCm - minBottomCm);

  const leftEdgeExcess = Math.max(0, -minLeftCm);
  const rightEdgeExcess = Math.max(0, maxRightCm - config.widthCm);
  const rawWidthOverflow = Math.max(
    compositionWidthCm - config.widthCm,
    leftEdgeExcess + rightEdgeExcess,
  );
  const widthOverflowCm = rawWidthOverflow > 0.2 ? Math.ceil(rawWidthOverflow) : 0;

  const floorExcess = Math.max(0, -minBottomCm);
  const ceilingExcess = Math.max(0, maxTopCm - config.heightCm);
  const rawHeightOverflow = Math.max(
    compositionHeightCm - config.heightCm,
    floorExcess + ceilingExcess,
  );
  const heightOverflowCm = rawHeightOverflow > 0.2 ? Math.ceil(rawHeightOverflow) : 0;

  const furnitureSpec = getWallFurnitureSpec(config.furniture);
  const hasFurniture = furnitureSpec.id !== 'ninguno' && furnitureSpec.heightCm > 0;
  const furnitureClearanceCm = hasFurniture
    ? Math.round(minBottomCm - furnitureSpec.heightCm)
    : null;
  const overlapsFurniture = hasFurniture && minBottomCm < furnitureSpec.heightCm;

  return {
    placedFrames,
    compositionWidthCm,
    compositionHeightCm,
    minLeftCm,
    maxRightCm,
    minBottomCm,
    maxTopCm,
    widthOverflowCm,
    heightOverflowCm,
    exceedsWidth: widthOverflowCm > 0,
    exceedsHeight: heightOverflowCm > 0,
    overlapsFurniture,
    furnitureClearanceCm,
  };
}

export function calculateWallProposalPricing(placedFrames: PlacedWallFrame[]): {
  count: number;
  subtotal: number;
  qualifiesForSet: boolean;
  setDiscountPctLabel: number;
  setDiscount: number;
  finalTotal: number;
  installmentAmount: number;
  transferTotal: number;
} {
  const count = placedFrames.length;
  const subtotal = placedFrames.reduce((sum, f) => sum + f.unitPrice, 0);
  const qualifiesForSet = SET_DISCOUNT_PCT > 0 && count >= 2;
  const setDiscountPctLabel = Math.round(SET_DISCOUNT_PCT * 100);
  const finalTotal = qualifiesForSet
    ? Math.round((subtotal * (1 - SET_DISCOUNT_PCT)) / 100) * 100
    : subtotal;
  const setDiscount = subtotal - finalTotal;
  const installmentAmount = Math.round(finalTotal / 3);
  const transferTotal = qualifiesForSet ? finalTotal : calculateTransferPrice(subtotal);

  return {
    count,
    subtotal,
    qualifiesForSet,
    setDiscountPctLabel,
    setDiscount,
    finalTotal,
    installmentAmount,
    transferTotal,
  };
}

export function buildWallProposalWhatsAppUrl(
  config: WallConfig,
  metrics: WallCompositionMetrics,
): string {
  const pricing = calculateWallProposalPricing(metrics.placedFrames);
  const toneLabel = getWallToneSpec(config.tone).label;
  const furnitureLabel = getWallFurnitureSpec(config.furniture).label;
  const modeLabel =
    config.layoutMode === 'row'
      ? 'En fila'
      : config.layoutMode === 'grid'
        ? 'En grilla'
        : 'Distribución libre';

  const lines: string[] = [
    'Hola José, armé esta propuesta en "Armá tu pared" de FORMATO JP:',
    '',
    `Pared del ambiente: ${config.widthCm} × ${config.heightCm} cm (tono ${toneLabel})`,
    `Altura de colgado al centro: ${config.hangingHeightCm} cm desde el piso`,
    `Disposición: ${modeLabel} · Separación: ${config.gapCm} cm${
      config.furniture !== 'ninguno' ? ` · Referencia: ${furnitureLabel}` : ''
    }`,
    `Espacio ocupado por la composición: ${Math.round(metrics.compositionWidthCm)} × ${Math.round(
      metrics.compositionHeightCm,
    )} cm`,
    '',
    `Cuadros seleccionados (${pricing.count}):`,
  ];

  metrics.placedFrames.forEach((pf, idx) => {
    const finishName =
      FINISH_OPTIONS.find((f) => f.id === pf.item.finish)?.name || pf.item.finish;
    const sizeLabel = SIZE_PRICES[pf.item.size]?.label || pf.item.size;
    const dimDetail = pf.isLamina
      ? `${sizeLabel} (lámina sin marco)`
      : `Lámina ${sizeLabel} / Final c/ marco ${pf.outerLabel}`;
    lines.push(
      `${idx + 1}. ${pf.artwork.title} (${pf.artwork.seriesLabel}) — ${dimDetail} · ${finishName}: ${formatARS(pf.unitPrice)}`,
    );
  });

  lines.push('');
  if (pricing.qualifiesForSet && pricing.setDiscount > 0) {
    lines.push(`Subtotal: ${formatARS(pricing.subtotal)}`);
    lines.push(
      `Descuento por conjunto (${pricing.setDiscountPctLabel}% OFF): -${formatARS(pricing.setDiscount)}`,
    );
  }
  lines.push(`Total estimado: ${formatARS(pricing.finalTotal)}`);
  lines.push(`Referencia en 3 cuotas sin interés: 3 × ${formatARS(pricing.installmentAmount)}`);
  lines.push('');
  lines.push('¿Me confirmás disponibilidad y tiempos de armado para esta composición?');

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}
