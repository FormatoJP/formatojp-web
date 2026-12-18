import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { CATALOG, FINISH_OPTIONS, SIZE_KEYS, SIZE_PRICES, WHATSAPP_NUMBER } from '../data/catalog';
import {
  SET_DISCOUNT_PCT,
  calculateItemPrice,
  calculateOuterDimensions,
  calculateTransferPrice,
  createCartItemFromConfig,
  formatARS,
  getPreferredSizeForArtwork,
  isSizeAvailableForArtwork,
} from '../utils/pricing';
import {
  WALL_FURNITURES,
  WALL_LIMITS,
  WALL_TONES,
  calculateWallProposalPricing,
  getWallFurnitureSpec,
  getWallToneSpec,
  type PlacedWallFrame,
  type WallCompositionMetrics,
  type WallFurnitureId,
  type WallToneId,
} from '../utils/wallBuilder';
import type { Artwork, CartItem, FinishId, SeriesKey, SizeKey } from '../types';

interface WallBuilderViewProps {
  onAddManyToCart: (items: CartItem[]) => void;
  onShowToast?: (message: string) => void;
}

type BuilderAutoLayout = 'row' | 'grid';
type MobilePanelTab = 'plantillas' | 'cuadros' | 'resumen';
type DesktopPanelTab = 'plantillas' | 'cuadros';
type TemplateCountFilter = 'todas' | '2' | '3' | '4' | '5-6';
type PickerSeriesFilter = 'todas' | SeriesKey;

interface SimplifiedWallConfig {
  widthCm: number;
  heightCm: number;
  hangingHeightCm: number;
  gapCm: number;
  tone: WallToneId;
  furniture: WallFurnitureId;
  autoLayout: BuilderAutoLayout;
}

interface BuilderFrameItem {
  uid: string;
  artworkId: string;
  size: SizeKey;
  finish: FinishId;
}

interface PickerModalState {
  mode: 'add' | 'replace';
  targetUid?: string;
  artworkId: string;
  size: SizeKey;
  finish: FinishId;
}

type TemplateGeometryKind =
  | 'row'
  | 'step-diptych'
  | 'editorial-left'
  | 'editorial-right'
  | 'grid-2x2'
  | 'diagonal-2x2'
  | 'modular-4'
  | 'gallery-5-center'
  | 'grid-3x2'
  | 'collector-6';

interface TemplateSlotSpec {
  size: SizeKey;
  preferredOrientation?: 'portrait' | 'landscape';
}

interface WallTemplateSpec {
  id: string;
  name: string;
  usageLabel: string;
  countGroup: '2' | '3' | '4' | '5-6';
  recommendedFurniture: WallFurnitureId;
  geometry: TemplateGeometryKind;
  slots: TemplateSlotSpec[];
  catalogOffset: number;
}

const DEFAULT_SIMPLIFIED_CONFIG: SimplifiedWallConfig = {
  widthCm: 260,
  heightCm: 250,
  hangingHeightCm: 145,
  gapCm: 7,
  tone: 'blanco-calido',
  furniture: 'sillon',
  autoLayout: 'row',
};

const WALL_TEMPLATES: WallTemplateSpec[] = [
  // 2 CUADROS
  {
    id: 'diptico-minimalista',
    name: 'Díptico Minimalista',
    usageLabel: 'Ideal sobre cama o escritorio',
    countGroup: '2',
    recommendedFurniture: 'cama',
    geometry: 'row',
    slots: [{ size: '40x60' }, { size: '40x60' }],
    catalogOffset: 0,
  },
  {
    id: 'diptico-monumental',
    name: 'Díptico Monumental',
    usageLabel: 'Ideal sobre sillón',
    countGroup: '2',
    recommendedFurniture: 'sillon',
    geometry: 'row',
    slots: [{ size: '50x70' }, { size: '50x70' }],
    catalogOffset: 2,
  },
  {
    id: 'diptico-asimetrico',
    name: 'Díptico Asimétrico',
    usageLabel: 'Equilibrio asimétrico',
    countGroup: '2',
    recommendedFurniture: 'escritorio',
    geometry: 'row',
    slots: [{ size: '50x70' }, { size: '30x40' }],
    catalogOffset: 4,
  },
  {
    id: 'diptico-escalon-moderno',
    name: 'Díptico Escalón Moderno',
    usageLabel: 'Dinamismo sutil (8 cm)',
    countGroup: '2',
    recommendedFurniture: 'cama',
    geometry: 'step-diptych',
    slots: [{ size: '40x60' }, { size: '40x60' }],
    catalogOffset: 6,
  },
  // 3 CUADROS
  {
    id: 'triptico-clasico-galeria',
    name: 'Tríptico Clásico de Galería',
    usageLabel: 'Ideal sobre sillón',
    countGroup: '3',
    recommendedFurniture: 'sillon',
    geometry: 'row',
    slots: [{ size: '40x60' }, { size: '40x60' }, { size: '40x60' }],
    catalogOffset: 8,
  },
  {
    id: 'triptico-intimo',
    name: 'Tríptico Íntimo',
    usageLabel: 'Ideal sobre cama o escritorio',
    countGroup: '3',
    recommendedFurniture: 'cama',
    geometry: 'row',
    slots: [{ size: '30x40' }, { size: '30x40' }, { size: '30x40' }],
    catalogOffset: 11,
  },
  {
    id: 'triptico-impacto',
    name: 'Tríptico de Impacto',
    usageLabel: 'Pared protagonista',
    countGroup: '3',
    recommendedFurniture: 'sillon',
    geometry: 'row',
    slots: [{ size: '50x70' }, { size: '50x70' }, { size: '50x70' }],
    catalogOffset: 14,
  },
  {
    id: 'triptico-protagonico',
    name: 'Tríptico Protagónico',
    usageLabel: 'Ideal sobre sillón',
    countGroup: '3',
    recommendedFurniture: 'sillon',
    geometry: 'row',
    slots: [{ size: '30x40' }, { size: '50x70' }, { size: '30x40' }],
    catalogOffset: 17,
  },
  {
    id: 'triptico-piramide-suave',
    name: 'Tríptico Pirámide Suave',
    usageLabel: 'Ideal sobre cama o escritorio',
    countGroup: '3',
    recommendedFurniture: 'escritorio',
    geometry: 'row',
    slots: [{ size: '20x30' }, { size: '40x60' }, { size: '20x30' }],
    catalogOffset: 20,
  },
  {
    id: 'triptico-editorial-izquierdo',
    name: 'Tríptico Editorial Izquierdo',
    usageLabel: 'Bloque editorial alineado',
    countGroup: '3',
    recommendedFurniture: 'escritorio',
    geometry: 'editorial-left',
    slots: [{ size: '50x70' }, { size: '20x30' }, { size: '20x30' }],
    catalogOffset: 23,
  },
  {
    id: 'triptico-editorial-derecho',
    name: 'Tríptico Editorial Derecho',
    usageLabel: 'Bloque editorial alineado',
    countGroup: '3',
    recommendedFurniture: 'escritorio',
    geometry: 'editorial-right',
    slots: [{ size: '20x30' }, { size: '20x30' }, { size: '50x70' }],
    catalogOffset: 26,
  },
  // 4 CUADROS
  {
    id: 'cuarteto-simetrico-2x2',
    name: 'Cuarteto Simétrico 2×2',
    usageLabel: 'Ideal sobre cama o escritorio',
    countGroup: '4',
    recommendedFurniture: 'cama',
    geometry: 'grid-2x2',
    slots: [{ size: '30x40' }, { size: '30x40' }, { size: '30x40' }, { size: '30x40' }],
    catalogOffset: 29,
  },
  {
    id: 'cuarteto-gran-formato-2x2',
    name: 'Cuarteto Gran Formato 2×2',
    usageLabel: 'Sillón o pared amplia',
    countGroup: '4',
    recommendedFurniture: 'sillon',
    geometry: 'grid-2x2',
    slots: [{ size: '40x60' }, { size: '40x60' }, { size: '40x60' }, { size: '40x60' }],
    catalogOffset: 3,
  },
  {
    id: 'cuarteto-panoramico',
    name: 'Cuarteto Panorámico',
    usageLabel: 'Ideal sobre sillón',
    countGroup: '4',
    recommendedFurniture: 'sillon',
    geometry: 'row',
    slots: [{ size: '30x40' }, { size: '30x40' }, { size: '30x40' }, { size: '30x40' }],
    catalogOffset: 7,
  },
  {
    id: 'cuarteto-diagonal-equilibrado',
    name: 'Cuarteto Diagonal Equilibrado',
    usageLabel: 'Bloque 2×2 alternado',
    countGroup: '4',
    recommendedFurniture: 'sillon',
    geometry: 'diagonal-2x2',
    slots: [{ size: '40x60' }, { size: '30x40' }, { size: '30x40' }, { size: '40x60' }],
    catalogOffset: 12,
  },
  {
    id: 'cuarteto-modular',
    name: 'Cuarteto Modular',
    usageLabel: 'Rectángulo limpio de galería',
    countGroup: '4',
    recommendedFurniture: 'sillon',
    geometry: 'modular-4',
    slots: [
      { size: '50x70', preferredOrientation: 'portrait' },
      { size: '30x40', preferredOrientation: 'landscape' },
      { size: '20x30', preferredOrientation: 'portrait' },
      { size: '20x30', preferredOrientation: 'portrait' },
    ],
    catalogOffset: 16,
  },
  // 5-6 CUADROS
  {
    id: 'galeria-5-centro-protagonico',
    name: 'Galería 5 — Centro Protagónico',
    usageLabel: 'Simetría sobre sillón',
    countGroup: '5-6',
    recommendedFurniture: 'sillon',
    geometry: 'gallery-5-center',
    slots: [
      { size: '20x30' },
      { size: '20x30' },
      { size: '50x70' },
      { size: '20x30' },
      { size: '20x30' },
    ],
    catalogOffset: 19,
  },
  {
    id: 'galeria-5-horizonte-autor',
    name: 'Galería 5 — Horizonte de Autor',
    usageLabel: 'Pared protagonista',
    countGroup: '5-6',
    recommendedFurniture: 'sillon',
    geometry: 'row',
    slots: [
      { size: '30x40' },
      { size: '40x60' },
      { size: '50x70' },
      { size: '40x60' },
      { size: '30x40' },
    ],
    catalogOffset: 24,
  },
  {
    id: 'grilla-museo-3x2',
    name: 'Grilla Museo 3×2',
    usageLabel: 'Sillón o pared protagonista',
    countGroup: '5-6',
    recommendedFurniture: 'sillon',
    geometry: 'grid-3x2',
    slots: [
      { size: '30x40' },
      { size: '30x40' },
      { size: '30x40' },
      { size: '30x40' },
      { size: '30x40' },
      { size: '30x40' },
    ],
    catalogOffset: 1,
  },
  {
    id: 'muro-coleccionista',
    name: 'Muro de Coleccionista',
    usageLabel: 'Pared protagonista',
    countGroup: '5-6',
    recommendedFurniture: 'sillon',
    geometry: 'collector-6',
    slots: [
      { size: '30x40' },
      { size: '20x30' },
      { size: '40x60' },
      { size: '40x60' },
      { size: '20x30' },
      { size: '30x40' },
    ],
    catalogOffset: 9,
  },
];

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function roundHalfCm(val: number): number {
  return Math.round(val * 10) / 10;
}

function getTemplateById(id: string | null): WallTemplateSpec | null {
  if (!id) return null;
  return WALL_TEMPLATES.find((t) => t.id === id) || null;
}

function pickArtworksForTemplate(template: WallTemplateSpec): Artwork[] {
  const portraitPool = CATALOG.filter((a) => (a.orientation || 'portrait') === 'portrait');
  const landscapePool = CATALOG.filter((a) => a.orientation === 'landscape');
  const usedIds = new Set<string>();

  return template.slots.map((slot, idx) => {
    const wantLandscape = slot.preferredOrientation === 'landscape';
    const primaryPool = wantLandscape && landscapePool.length > 0 ? landscapePool : portraitPool;
    const pool = primaryPool.length > 0 ? primaryPool : CATALOG;

    for (let attempt = 0; attempt < pool.length; attempt += 1) {
      const candidate = pool[(template.catalogOffset + idx * 3 + attempt) % pool.length];
      if (!usedIds.has(candidate.id) && isSizeAvailableForArtwork(candidate, slot.size)) {
        usedIds.add(candidate.id);
        return candidate;
      }
    }
    const fallback = pool[(template.catalogOffset + idx) % pool.length] || CATALOG[0];
    usedIds.add(fallback.id);
    return fallback;
  });
}

function buildFramesFromTemplate(
  template: WallTemplateSpec,
  finish: FinishId = 'algarrobo-paspartu',
): BuilderFrameItem[] {
  const artworks = pickArtworksForTemplate(template);
  const stamp = Date.now();
  return template.slots.map((slot, idx) => {
    const art = artworks[idx] || CATALOG[idx % CATALOG.length];
    return {
      uid: `tpl-${template.id}-${idx}-${stamp}`,
      artworkId: art.id,
      size: getPreferredSizeForArtwork(art, slot.size),
      finish,
    };
  });
}

interface RectBoxCm {
  w: number;
  h: number;
}

interface PlacedRectCm {
  cx: number;
  cy: number;
  w: number;
  h: number;
}

/**
 * Calcula las coordenadas exactas (cx desde izquierda, cy desde piso) en cm
 * para cualquier plantilla curada o disposición automática (En fila / En grilla).
 * Garantiza separación uniforme `gapCm` y centrado perfecto en el muro.
 */
function computeLayoutCenters(
  boxes: RectBoxCm[],
  geometry: TemplateGeometryKind | BuilderAutoLayout,
  wallWidthCm: number,
  hangingHeightCm: number,
  gapCm: number,
): PlacedRectCm[] {
  const n = boxes.length;
  if (n === 0) return [];

  // Helper: normaliza cualquier conjunto de cajas (con sus cx, cy relativos)
  // centrándolo exactamente en (wallWidthCm / 2, hangingHeightCm).
  const centerGroup = (raw: PlacedRectCm[]): PlacedRectCm[] => {
    const minL = Math.min(...raw.map((r) => r.cx - r.w / 2));
    const maxR = Math.max(...raw.map((r) => r.cx + r.w / 2));
    const minB = Math.min(...raw.map((r) => r.cy - r.h / 2));
    const maxT = Math.max(...raw.map((r) => r.cy + r.h / 2));
    const groupCenterX = (minL + maxR) / 2;
    const groupCenterY = (minB + maxT) / 2;
    const dx = wallWidthCm / 2 - groupCenterX;
    const dy = hangingHeightCm - groupCenterY;
    return raw.map((r) => ({
      ...r,
      cx: roundHalfCm(r.cx + dx),
      cy: roundHalfCm(r.cy + dy),
    }));
  };

  if (geometry === 'step-diptych' && n === 2) {
    const [b0, b1] = boxes;
    const raw: PlacedRectCm[] = [
      { cx: -gapCm / 2 - b0.w / 2, cy: 4, w: b0.w, h: b0.h },
      { cx: gapCm / 2 + b1.w / 2, cy: -4, w: b1.w, h: b1.h },
    ];
    return centerGroup(raw);
  }

  if (geometry === 'editorial-left' && n === 3) {
    const [leftBig, rTop, rBot] = boxes;
    const rightColW = Math.max(rTop.w, rBot.w);
    const rightColH = rTop.h + gapCm + rBot.h;
    const rightX = leftBig.w + gapCm + rightColW / 2;
    const raw: PlacedRectCm[] = [
      { cx: leftBig.w / 2, cy: 0, w: leftBig.w, h: leftBig.h },
      { cx: rightX, cy: rightColH / 2 - rTop.h / 2, w: rTop.w, h: rTop.h },
      { cx: rightX, cy: -rightColH / 2 + rBot.h / 2, w: rBot.w, h: rBot.h },
    ];
    return centerGroup(raw);
  }

  if (geometry === 'editorial-right' && n === 3) {
    const [lTop, lBot, rightBig] = boxes;
    const leftColW = Math.max(lTop.w, lBot.w);
    const leftColH = lTop.h + gapCm + lBot.h;
    const leftX = leftColW / 2;
    const rightX = leftColW + gapCm + rightBig.w / 2;
    const raw: PlacedRectCm[] = [
      { cx: leftX, cy: leftColH / 2 - lTop.h / 2, w: lTop.w, h: lTop.h },
      { cx: leftX, cy: -leftColH / 2 + lBot.h / 2, w: lBot.w, h: lBot.h },
      { cx: rightX, cy: 0, w: rightBig.w, h: rightBig.h },
    ];
    return centerGroup(raw);
  }

  if (geometry === 'diagonal-2x2' && n === 4) {
    // [0: top-left (40x60), 1: top-right (30x40), 2: bottom-left (30x40), 3: bottom-right (40x60)]
    // Dos columnas con idéntica altura total y eje vertical interior de separación exacta `gapCm`
    const [tl, tr, bl, br] = boxes;
    const leftH = tl.h + gapCm + bl.h;
    const rightH = tr.h + gapCm + br.h;
    const raw: PlacedRectCm[] = [
      // Columna izquierda (alineada al eje central -gap/2)
      { cx: -gapCm / 2 - tl.w / 2, cy: leftH / 2 - tl.h / 2, w: tl.w, h: tl.h },
      // Columna derecha (alineada al eje central +gap/2)
      { cx: gapCm / 2 + tr.w / 2, cy: rightH / 2 - tr.h / 2, w: tr.w, h: tr.h },
      { cx: -gapCm / 2 - bl.w / 2, cy: -leftH / 2 + bl.h / 2, w: bl.w, h: bl.h },
      { cx: gapCm / 2 + br.w / 2, cy: -rightH / 2 + br.h / 2, w: br.w, h: br.h },
    ];
    return centerGroup(raw);
  }

  if (geometry === 'modular-4' && n === 4) {
    // [0: left 50x70, 1: right-top 30x40, 2: right-bottom-left 20x30, 3: right-bottom-right 20x30]
    const [leftBig, rTop, rBl, rBr] = boxes;
    const bottomPairW = rBl.w + gapCm + rBr.w;
    const bottomPairH = Math.max(rBl.h, rBr.h);
    const rightZoneW = Math.max(rTop.w, bottomPairW);
    const rightZoneH = rTop.h + gapCm + bottomPairH;
    const rightOriginX = leftBig.w + gapCm;
    const pairStartX = rightOriginX + (rightZoneW - bottomPairW) / 2;

    const raw: PlacedRectCm[] = [
      { cx: leftBig.w / 2, cy: 0, w: leftBig.w, h: leftBig.h },
      {
        cx: rightOriginX + rightZoneW / 2,
        cy: rightZoneH / 2 - rTop.h / 2,
        w: rTop.w,
        h: rTop.h,
      },
      {
        cx: pairStartX + rBl.w / 2,
        cy: -rightZoneH / 2 + rBl.h / 2,
        w: rBl.w,
        h: rBl.h,
      },
      {
        cx: pairStartX + rBl.w + gapCm + rBr.w / 2,
        cy: -rightZoneH / 2 + rBr.h / 2,
        w: rBr.w,
        h: rBr.h,
      },
    ];
    return centerGroup(raw);
  }

  if (geometry === 'gallery-5-center' && n === 5) {
    // [0: left-top, 1: left-bot, 2: center big, 3: right-top, 4: right-bot]
    const [lt, lb, center, rt, rb] = boxes;
    const leftW = Math.max(lt.w, lb.w);
    const leftH = lt.h + gapCm + lb.h;
    const rightW = Math.max(rt.w, rb.w);
    const rightH = rt.h + gapCm + rb.h;

    const leftCx = -center.w / 2 - gapCm - leftW / 2;
    const rightCx = center.w / 2 + gapCm + rightW / 2;

    const raw: PlacedRectCm[] = [
      { cx: leftCx, cy: leftH / 2 - lt.h / 2, w: lt.w, h: lt.h },
      { cx: leftCx, cy: -leftH / 2 + lb.h / 2, w: lb.w, h: lb.h },
      { cx: 0, cy: 0, w: center.w, h: center.h },
      { cx: rightCx, cy: rightH / 2 - rt.h / 2, w: rt.w, h: rt.h },
      { cx: rightCx, cy: -rightH / 2 + rb.h / 2, w: rb.w, h: rb.h },
    ];
    return centerGroup(raw);
  }

  if (geometry === 'collector-6' && n === 6) {
    // [0: left-top 30x40, 1: left-bot 20x30, 2: center-left 40x60, 3: center-right 40x60, 4: right-top 20x30, 5: right-bot 30x40]
    const [lt, lb, cl, cr, rt, rb] = boxes;
    const centerW = cl.w + gapCm + cr.w;
    const leftH = lt.h + gapCm + lb.h;
    const rightH = rt.h + gapCm + rb.h;

    const centerLeftEdge = -centerW / 2;
    const centerRightEdge = centerW / 2;

    const raw: PlacedRectCm[] = [
      // Columna izquierda alineada contra el bloque central
      { cx: centerLeftEdge - gapCm - lt.w / 2, cy: leftH / 2 - lt.h / 2, w: lt.w, h: lt.h },
      { cx: centerLeftEdge - gapCm - lb.w / 2, cy: -leftH / 2 + lb.h / 2, w: lb.w, h: lb.h },
      // Par central 40x60
      { cx: centerLeftEdge + cl.w / 2, cy: 0, w: cl.w, h: cl.h },
      { cx: centerRightEdge - cr.w / 2, cy: 0, w: cr.w, h: cr.h },
      // Columna derecha alineada contra el bloque central (contrapeso diagonal)
      { cx: centerRightEdge + gapCm + rt.w / 2, cy: rightH / 2 - rt.h / 2, w: rt.w, h: rt.h },
      { cx: centerRightEdge + gapCm + rb.w / 2, cy: -rightH / 2 + rb.h / 2, w: rb.w, h: rb.h },
    ];
    return centerGroup(raw);
  }

  if (
    (geometry === 'grid' || geometry === 'grid-2x2' || geometry === 'grid-3x2') &&
    n >= 4
  ) {
    const topCount = Math.ceil(n / 2);
    const topRow = boxes.slice(0, topCount);
    const bottomRow = boxes.slice(topCount);
    const topMaxH = Math.max(...topRow.map((b) => b.h));
    const botMaxH = Math.max(...bottomRow.map((b) => b.h));
    const totalH = topMaxH + gapCm + botMaxH;
    const topCy = totalH / 2 - topMaxH / 2;
    const botCy = -totalH / 2 + botMaxH / 2;

    const raw: PlacedRectCm[] = [];
    const pushRow = (row: RectBoxCm[], cy: number) => {
      const rowW = row.reduce((s, b) => s + b.w, 0) + gapCm * Math.max(0, row.length - 1);
      let cursor = -rowW / 2;
      for (const b of row) {
        raw.push({ cx: cursor + b.w / 2, cy, w: b.w, h: b.h });
        cursor += b.w + gapCm;
      }
    };
    pushRow(topRow, topCy);
    pushRow(bottomRow, botCy);
    return centerGroup(raw);
  }

  // Fila centrada ('row' o menos de 4 cuadros en grilla)
  const totalW = boxes.reduce((s, b) => s + b.w, 0) + gapCm * Math.max(0, n - 1);
  let cursor = -totalW / 2;
  const raw: PlacedRectCm[] = boxes.map((b) => {
    const placed = { cx: cursor + b.w / 2, cy: 0, w: b.w, h: b.h };
    cursor += b.w + gapCm;
    return placed;
  });
  return centerGroup(raw);
}

function computeSimplifiedComposition(
  frames: BuilderFrameItem[],
  config: SimplifiedWallConfig,
  activeTemplate: WallTemplateSpec | null,
): WallCompositionMetrics {
  if (frames.length === 0) {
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

  const boxes: RectBoxCm[] = resolved.map((r) => ({
    w: r.dims.outerWidthCm,
    h: r.dims.outerHeightCm,
  }));

  const geometryMode: TemplateGeometryKind | BuilderAutoLayout =
    activeTemplate && activeTemplate.slots.length === frames.length
      ? activeTemplate.geometry
      : config.autoLayout;

  const centers = computeLayoutCenters(
    boxes,
    geometryMode,
    config.widthCm,
    config.hangingHeightCm,
    config.gapCm,
  );

  const placedFrames: PlacedWallFrame[] = resolved.map((entry, idx) => {
    const pos = centers[idx];
    return {
      item: {
        ...entry.item,
        xCm: pos.cx,
        yFromFloorCm: pos.cy,
      },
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
      centerXCm: pos.cx,
      centerYFromFloorCm: pos.cy,
      leftCm: roundHalfCm(pos.cx - entry.dims.outerWidthCm / 2),
      rightCm: roundHalfCm(pos.cx + entry.dims.outerWidthCm / 2),
      bottomCm: roundHalfCm(pos.cy - entry.dims.outerHeightCm / 2),
      topCm: roundHalfCm(pos.cy + entry.dims.outerHeightCm / 2),
      unitPrice: entry.unitPrice,
    };
  });

  const minLeftCm = Math.min(...placedFrames.map((f) => f.leftCm));
  const maxRightCm = Math.max(...placedFrames.map((f) => f.rightCm));
  const minBottomCm = Math.min(...placedFrames.map((f) => f.bottomCm));
  const maxTopCm = Math.max(...placedFrames.map((f) => f.topCm));

  const compositionWidthCm = roundHalfCm(maxRightCm - minLeftCm);
  const compositionHeightCm = roundHalfCm(maxTopCm - minBottomCm);

  const leftExcess = Math.max(0, -minLeftCm);
  const rightExcess = Math.max(0, maxRightCm - config.widthCm);
  const rawWidthOverflow = Math.max(
    compositionWidthCm - config.widthCm,
    leftExcess + rightExcess,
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

function buildTemplateAwareWhatsAppUrl(
  config: SimplifiedWallConfig,
  metrics: WallCompositionMetrics,
  activeTemplate: WallTemplateSpec | null,
): string {
  const pricing = calculateWallProposalPricing(metrics.placedFrames);
  const toneLabel = getWallToneSpec(config.tone).label;
  const furnitureLabel = getWallFurnitureSpec(config.furniture).label;

  const lines: string[] = [
    'Hola José, armé esta propuesta en "Armá tu pared" de FORMATO JP:',
    '',
  ];

  if (activeTemplate) {
    lines.push(`Plantilla elegida: ${activeTemplate.name} (${activeTemplate.slots.length} cuadros)`);
  }

  lines.push(`Pared de referencia: ${config.widthCm} × ${config.heightCm} cm (tono ${toneLabel})`);
  lines.push(
    `Altura al centro: ${config.hangingHeightCm} cm · Separación: ${config.gapCm} cm${
      config.furniture !== 'ninguno' ? ` · Mueble: ${furnitureLabel}` : ''
    }`,
  );
  lines.push(
    `Espacio ocupado: ${Math.round(metrics.compositionWidthCm)} × ${Math.round(
      metrics.compositionHeightCm,
    )} cm`,
  );
  lines.push('');
  lines.push(`Cuadros seleccionados (${pricing.count}):`);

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
  lines.push('¿Me confirmás disponibilidad y tiempos de armado para este conjunto?');

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}

/** Miniatura geométrica proporcional para cada tarjeta de Plantilla */
function TemplateSchematicPreview({
  template,
  isActive,
}: {
  template: WallTemplateSpec;
  isActive: boolean;
}) {
  const rects = useMemo(() => {
    const boxes: RectBoxCm[] = template.slots.map((slot) => {
      const dims = calculateOuterDimensions(
        slot.size,
        'algarrobo-paspartu',
        slot.preferredOrientation || 'portrait',
      );
      return { w: dims.outerWidthCm, h: dims.outerHeightCm };
    });
    const placed = computeLayoutCenters(boxes, template.geometry, 260, 145, 7);
    const minL = Math.min(...placed.map((p) => p.cx - p.w / 2));
    const maxR = Math.max(...placed.map((p) => p.cx + p.w / 2));
    const minB = Math.min(...placed.map((p) => p.cy - p.h / 2));
    const maxT = Math.max(...placed.map((p) => p.cy + p.h / 2));
    const compW = Math.max(1, maxR - minL);
    const compH = Math.max(1, maxT - minB);

    const viewW = 120;
    const viewH = 62;
    const padX = 12;
    const padY = 8;
    const scale = Math.min((viewW - padX * 2) / compW, (viewH - padY * 2) / compH);
    const offsetX = (viewW - compW * scale) / 2;
    const offsetY = (viewH - compH * scale) / 2;

    return placed.map((p) => ({
      x: offsetX + (p.cx - p.w / 2 - minL) * scale,
      y: offsetY + (maxT - (p.cy + p.h / 2)) * scale,
      w: p.w * scale,
      h: p.h * scale,
    }));
  }, [template]);

  return (
    <div
      className={`w-full h-[64px] rounded-lg border flex items-center justify-center overflow-hidden transition-colors ${
        isActive
          ? 'bg-alabaster border-algarrobo/40'
          : 'bg-linen/70 border-hairline group-hover:bg-alabaster'
      }`}
    >
      <svg
        viewBox="0 0 120 62"
        className="w-full h-full"
        aria-hidden="true"
      >
        {rects.map((r, i) => (
          <g key={i}>
            <rect
              x={r.x}
              y={r.y}
              width={r.w}
              height={r.h}
              rx="1"
              fill={isActive ? '#7A4B2A' : '#3B2313'}
              fillOpacity={isActive ? 0.92 : 0.78}
            />
            <rect
              x={r.x + 1.5}
              y={r.y + 1.5}
              width={Math.max(1, r.w - 3)}
              height={Math.max(1, r.h - 3)}
              fill="#F7F6F2"
            />
            <rect
              x={r.x + 3}
              y={r.y + 3}
              width={Math.max(0.5, r.w - 6)}
              height={Math.max(0.5, r.h - 6)}
              fill={isActive ? '#7A4B2A' : '#44403C'}
              fillOpacity={isActive ? 0.25 : 0.16}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

function FurnitureSilhouette({
  furnitureId,
  isDarkWall,
}: {
  furnitureId: WallFurnitureId;
  isDarkWall: boolean;
}) {
  if (furnitureId === 'ninguno') return null;

  const fillMain = isDarkWall ? 'rgba(247, 246, 242, 0.12)' : 'rgba(68, 64, 60, 0.11)';
  const fillAccent = isDarkWall ? 'rgba(247, 246, 242, 0.18)' : 'rgba(68, 64, 60, 0.17)';
  const strokeColor = isDarkWall ? 'rgba(247, 246, 242, 0.28)' : 'rgba(68, 64, 60, 0.26)';

  if (furnitureId === 'sillon') {
    return (
      <svg
        viewBox="0 0 200 78"
        preserveAspectRatio="none"
        className="w-full h-full block"
        aria-hidden="true"
      >
        <rect
          x="14"
          y="4"
          width="172"
          height="42"
          rx="6"
          fill={fillMain}
          stroke={strokeColor}
          strokeWidth="1.2"
        />
        <line x1="72" y1="6" x2="72" y2="44" stroke={strokeColor} strokeWidth="0.9" />
        <line x1="128" y1="6" x2="128" y2="44" stroke={strokeColor} strokeWidth="0.9" />
        <rect
          x="2"
          y="24"
          width="16"
          height="44"
          rx="4"
          fill={fillAccent}
          stroke={strokeColor}
          strokeWidth="1.2"
        />
        <rect
          x="182"
          y="24"
          width="16"
          height="44"
          rx="4"
          fill={fillAccent}
          stroke={strokeColor}
          strokeWidth="1.2"
        />
        <rect
          x="16"
          y="42"
          width="168"
          height="26"
          rx="3"
          fill={fillAccent}
          stroke={strokeColor}
          strokeWidth="1.2"
        />
        <rect x="10" y="68" width="5" height="10" fill={strokeColor} />
        <rect x="185" y="68" width="5" height="10" fill={strokeColor} />
      </svg>
    );
  }

  if (furnitureId === 'cama') {
    return (
      <svg
        viewBox="0 0 160 105"
        preserveAspectRatio="none"
        className="w-full h-full block"
        aria-hidden="true"
      >
        <rect
          x="4"
          y="3"
          width="152"
          height="64"
          rx="4"
          fill={fillMain}
          stroke={strokeColor}
          strokeWidth="1.2"
        />
        <rect
          x="16"
          y="40"
          width="58"
          height="22"
          rx="5"
          fill={fillAccent}
          stroke={strokeColor}
          strokeWidth="1"
        />
        <rect
          x="86"
          y="40"
          width="58"
          height="22"
          rx="5"
          fill={fillAccent}
          stroke={strokeColor}
          strokeWidth="1"
        />
        <rect
          x="2"
          y="58"
          width="156"
          height="36"
          rx="3"
          fill={fillAccent}
          stroke={strokeColor}
          strokeWidth="1.2"
        />
        <rect x="8" y="94" width="5" height="11" fill={strokeColor} />
        <rect x="147" y="94" width="5" height="11" fill={strokeColor} />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 150 75"
      preserveAspectRatio="none"
      className="w-full h-full block"
      aria-hidden="true"
    >
      <rect
        x="2"
        y="4"
        width="146"
        height="8"
        rx="2"
        fill={fillAccent}
        stroke={strokeColor}
        strokeWidth="1.2"
      />
      <rect
        x="108"
        y="12"
        width="34"
        height="52"
        rx="1.5"
        fill={fillMain}
        stroke={strokeColor}
        strokeWidth="1.1"
      />
      <line x1="112" y1="29" x2="138" y2="29" stroke={strokeColor} strokeWidth="0.9" />
      <line x1="112" y1="46" x2="138" y2="46" stroke={strokeColor} strokeWidth="0.9" />
      <rect x="8" y="12" width="5" height="63" fill={strokeColor} />
      <rect x="137" y="64" width="5" height="11" fill={strokeColor} />
      <rect x="108" y="64" width="5" height="11" fill={strokeColor} />
    </svg>
  );
}

function DimensionStepper({
  label,
  value,
  min,
  max,
  step,
  hint,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  hint?: string;
  onChange: (nextValue: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="text-xs sm:text-sm font-semibold text-ink">{label}</span>
          {hint && <span className="text-xs text-muted ml-1.5">{hint}</span>}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onChange(clamp(value - step, min, max))}
            disabled={value <= min}
            aria-label={`Disminuir ${label}`}
            className="w-8 h-8 rounded-lg border border-hairline bg-alabaster hover:bg-linen disabled:opacity-35 text-ink font-semibold text-base flex items-center justify-center transition-colors"
          >
            −
          </button>
          <span className="min-w-[58px] text-center text-xs sm:text-sm font-semibold text-ink tabular-nums">
            {value} cm
          </span>
          <button
            type="button"
            onClick={() => onChange(clamp(value + step, min, max))}
            disabled={value >= max}
            aria-label={`Aumentar ${label}`}
            className="w-8 h-8 rounded-lg border border-hairline bg-alabaster hover:bg-linen disabled:opacity-35 text-ink font-semibold text-base flex items-center justify-center transition-colors"
          >
            +
          </button>
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-algarrobo h-1.5 bg-hairline rounded-lg cursor-pointer"
      />
    </div>
  );
}

export function WallBuilderView({ onAddManyToCart, onShowToast }: WallBuilderViewProps) {
  const initialTemplate = WALL_TEMPLATES[4]; // Tríptico Clásico de Galería (3 × 40×60 sobre sillón)
  const [config, setConfig] = useState<SimplifiedWallConfig>(DEFAULT_SIMPLIFIED_CONFIG);
  const [userChoseFurniture, setUserChoseFurniture] = useState<boolean>(false);
  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(initialTemplate.id);
  const [frames, setFrames] = useState<BuilderFrameItem[]>(() =>
    buildFramesFromTemplate(initialTemplate),
  );
  const [selectedUid, setSelectedUid] = useState<string | null>(null);

  // Prioridad invertida: abre directamente en Plantillas
  const [mobileTab, setMobileTab] = useState<MobilePanelTab>('plantillas');
  const [desktopTab, setDesktopTab] = useState<DesktopPanelTab>('plantillas');
  const [templateFilter, setTemplateFilter] = useState<TemplateCountFilter>('todas');

  const [pickerState, setPickerState] = useState<PickerModalState | null>(null);
  const [pickerSeries, setPickerSeries] = useState<PickerSeriesFilter>('todas');

  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const [stageAvailWidth, setStageAvailWidth] = useState<number>(840);
  const [isNarrowViewport, setIsNarrowViewport] = useState<boolean>(false);
  const [viewportHeight, setViewportHeight] = useState<number>(900);

  // Medir contenedor disponible para mantener escala 1:1 en centímetros aprovechando todo el espacio
  useLayoutEffect(() => {
    const el = stageContainerRef.current;
    if (!el) return;

    const updateMetrics = () => {
      if (el.clientWidth > 0) {
        setStageAvailWidth(el.clientWidth);
      }
      if (typeof window !== 'undefined') {
        setIsNarrowViewport(window.innerWidth < 1024);
        setViewportHeight(window.innerHeight);
      }
    };

    updateMetrics();
    const rafId = requestAnimationFrame(updateMetrics);
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateMetrics) : null;
    observer?.observe(el);
    window.addEventListener('resize', updateMetrics);

    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('resize', updateMetrics);
    };
  }, []);

  // Cerrar el selector de obras con Escape
  useEffect(() => {
    if (!pickerState) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPickerState(null);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [pickerState]);

  const activeTemplate = useMemo(() => getTemplateById(activeTemplateId), [activeTemplateId]);

  const metrics = useMemo(
    () => computeSimplifiedComposition(frames, config, activeTemplate),
    [frames, config, activeTemplate],
  );
  const pricing = useMemo(
    () => calculateWallProposalPricing(metrics.placedFrames),
    [metrics.placedFrames],
  );

  const toneSpec = getWallToneSpec(config.tone);
  const furnitureSpec = getWallFurnitureSpec(config.furniture);

  // Escala matemática exacta en px/cm con escenario amplio para lucir composiciones múltiples
  const maxWallHeightPx = isNarrowViewport
    ? Math.min(460, Math.max(340, Math.round(viewportHeight * 0.52)))
    : Math.min(760, Math.max(580, Math.round(viewportHeight * 0.78)));
  const pxPerCm = useMemo(() => {
    const safeAvailW = Math.max(240, stageAvailWidth);
    return Math.min(safeAvailW / config.widthCm, maxWallHeightPx / config.heightCm);
  }, [stageAvailWidth, config.widthCm, config.heightCm, maxWallHeightPx]);

  const wallPixelWidth = Math.round(config.widthCm * pxPerCm);
  const wallPixelHeight = Math.round(config.heightCm * pxPerCm);

  const selectedPlacedFrame: PlacedWallFrame | null = useMemo(
    () => metrics.placedFrames.find((pf) => pf.item.uid === selectedUid) ?? null,
    [metrics.placedFrames, selectedUid],
  );

  const filteredTemplates = useMemo(() => {
    if (templateFilter === 'todas') return WALL_TEMPLATES;
    return WALL_TEMPLATES.filter((t) => t.countGroup === templateFilter);
  }, [templateFilter]);

  const handleApplyTemplate = (template: WallTemplateSpec) => {
    const preferredFinish: FinishId =
      selectedPlacedFrame?.item.finish ?? frames[0]?.finish ?? 'algarrobo-paspartu';
    const nextFrames = buildFramesFromTemplate(template, preferredFinish);

    setFrames(nextFrames);
    setActiveTemplateId(template.id);
    setSelectedUid(null);

    // Mantener tono actual; sugerir mueble ideal solo si el cliente aún no eligió uno manualmente
    setConfig((prev) => {
      const nextFurniture = userChoseFurniture ? prev.furniture : template.recommendedFurniture;
      const furnHeight = getWallFurnitureSpec(nextFurniture).heightCm;

      // Calcular despeje sobre el mueble para asegurar centro visual equilibrado (~145 cm)
      // y borde inferior despejado (15 a 25 cm) sobre el mueble de referencia
      const sampleMetrics = computeSimplifiedComposition(
        nextFrames,
        { ...prev, furniture: nextFurniture, hangingHeightCm: 145 },
        template,
      );
      let idealHangingHeight = 145;
      if (furnHeight > 0 && sampleMetrics.minBottomCm < furnHeight + 16) {
        const neededLift = Math.ceil((furnHeight + 18 - sampleMetrics.minBottomCm) / 5) * 5;
        idealHangingHeight = clamp(145 + neededLift, 145, 175);
      }

      return {
        ...prev,
        furniture: nextFurniture,
        hangingHeightCm: idealHangingHeight,
        autoLayout:
          template.geometry === 'grid-2x2' || template.geometry === 'grid-3x2' ? 'grid' : 'row',
      };
    });

    onShowToast?.(`Plantilla "${template.name}" aplicada`);
  };

  const openAddPicker = () => {
    const defaultArt = CATALOG[frames.length % CATALOG.length] || CATALOG[0];
    const inheritedSize: SizeKey = selectedPlacedFrame?.item.size ?? '40x60';
    const inheritedFinish: FinishId =
      selectedPlacedFrame?.item.finish ?? frames[0]?.finish ?? 'algarrobo-paspartu';
    setPickerSeries('todas');
    setPickerState({
      mode: 'add',
      artworkId: defaultArt.id,
      size: getPreferredSizeForArtwork(defaultArt, inheritedSize),
      finish: inheritedFinish,
    });
  };

  const openReplacePicker = (pf: PlacedWallFrame) => {
    setPickerSeries('todas');
    setPickerState({
      mode: 'replace',
      targetUid: pf.item.uid,
      artworkId: pf.item.artworkId,
      size: pf.item.size,
      finish: pf.item.finish,
    });
  };

  const handleConfirmPicker = () => {
    if (!pickerState) return;
    const art = CATALOG.find((a) => a.id === pickerState.artworkId) || CATALOG[0];
    const validSize = getPreferredSizeForArtwork(art, pickerState.size);

    if (pickerState.mode === 'replace' && pickerState.targetUid) {
      setFrames((prev) =>
        prev.map((item) =>
          item.uid === pickerState.targetUid
            ? { ...item, artworkId: art.id, size: validSize, finish: pickerState.finish }
            : item,
        ),
      );
      setSelectedUid(pickerState.targetUid);
      setPickerState(null);
      return;
    }

    const newUid = `wf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const nextItem: BuilderFrameItem = {
      uid: newUid,
      artworkId: art.id,
      size: validSize,
      finish: pickerState.finish,
    };

    const nextCount = frames.length + 1;
    setFrames((prev) => [...prev, nextItem]);
    setActiveTemplateId(null);
    if (nextCount >= 4) {
      setConfig((prev) => ({ ...prev, autoLayout: 'grid' }));
    }
    setSelectedUid(newUid);
    setPickerState(null);
    onShowToast?.(`"${art.title}" sumado a tu pared`);
  };

  const handleUpdateSelectedFrame = (
    patch: Partial<Pick<BuilderFrameItem, 'size' | 'finish'>>,
  ) => {
    if (!selectedUid) return;
    setFrames((prev) =>
      prev.map((item) => (item.uid === selectedUid ? { ...item, ...patch } : item)),
    );
  };

  const handleDuplicateFrame = (uid: string) => {
    const source = frames.find((f) => f.uid === uid);
    if (!source) return;
    const newUid = `wf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const clone: BuilderFrameItem = { ...source, uid: newUid };
    const nextCount = frames.length + 1;

    setFrames((prev) => {
      const idx = prev.findIndex((i) => i.uid === uid);
      if (idx < 0) return [...prev, clone];
      const copy = [...prev];
      copy.splice(idx + 1, 0, clone);
      return copy;
    });
    setActiveTemplateId(null);
    if (nextCount >= 4) {
      setConfig((prev) => ({ ...prev, autoLayout: 'grid' }));
    }
    setSelectedUid(newUid);
  };

  const handleDeleteFrame = (uid: string) => {
    setFrames((prev) => {
      const next = prev.filter((item) => item.uid !== uid);
      if (selectedUid === uid) {
        setSelectedUid(next[0]?.uid ?? null);
      }
      return next;
    });
    setActiveTemplateId(null);
  };

  const handleAddAllToCart = () => {
    if (metrics.placedFrames.length === 0) return;
    const itemsToAdd = metrics.placedFrames.map((pf) =>
      createCartItemFromConfig(pf.artwork, pf.item.size, pf.item.finish, 1),
    );
    onAddManyToCart(itemsToAdd);
  };

  const whatsAppProposalUrl = useMemo(
    () => buildTemplateAwareWhatsAppUrl(config, metrics, activeTemplate),
    [config, metrics, activeTemplate],
  );

  const pickerFilteredCatalog: Artwork[] = useMemo(() => {
    if (pickerSeries === 'todas') return CATALOG;
    return CATALOG.filter((item) => item.series === pickerSeries);
  }, [pickerSeries]);

  const pickerSelectedArtwork = useMemo(
    () =>
      pickerState
        ? CATALOG.find((a) => a.id === pickerState.artworkId) || CATALOG[0]
        : CATALOG[0],
    [pickerState],
  );

  const pickerDims = useMemo(
    () =>
      pickerState
        ? calculateOuterDimensions(
            getPreferredSizeForArtwork(pickerSelectedArtwork, pickerState.size),
            pickerState.finish,
            pickerSelectedArtwork.orientation || 'portrait',
          )
        : null,
    [pickerState, pickerSelectedArtwork],
  );

  const pickerUnitPrice = pickerState
    ? calculateItemPrice(
        getPreferredSizeForArtwork(pickerSelectedArtwork, pickerState.size),
        pickerState.finish,
      )
    : 0;

  // Bloque reutilizable: Sección de 20 Plantillas Curadas
  const renderTemplatesPanel = () => (
    <div data-testid="wall-templates-panel" className="space-y-3.5">
      {/* Filtro rápido por cantidad */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {(
          [
            { id: 'todas', label: `Todas (${WALL_TEMPLATES.length})` },
            { id: '2', label: '2 cuadros' },
            { id: '3', label: '3 cuadros' },
            { id: '4', label: '4 cuadros' },
            { id: '5-6', label: '5–6 cuadros' },
          ] as const
        ).map((item) => {
          const active = templateFilter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTemplateFilter(item.id)}
              className={`min-h-[36px] px-3 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-ink text-alabaster'
                  : 'bg-linen/70 border border-hairline text-muted hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Grilla de tarjetas de plantillas con preview geométrico */}
      <div className="grid grid-cols-2 gap-2.5 max-h-[390px] lg:max-h-[430px] overflow-y-auto pr-0.5">
        {filteredTemplates.map((tpl) => {
          const isActive = activeTemplateId === tpl.id;
          return (
            <button
              key={tpl.id}
              type="button"
              data-testid={`wall-template-${tpl.id}`}
              onClick={() => handleApplyTemplate(tpl)}
              className={`group text-left rounded-xl border p-2.5 transition-all flex flex-col gap-2 ${
                isActive
                  ? 'border-algarrobo bg-linen/90 ring-1 ring-algarrobo/35'
                  : 'border-hairline bg-alabaster hover:border-ink/35 hover:bg-linen/45'
              }`}
            >
              <TemplateSchematicPreview template={tpl} isActive={isActive} />
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs font-semibold text-ink leading-snug line-clamp-2">
                  {tpl.name}
                </p>
                <p className="text-[11px] text-muted leading-snug">
                  <span className="font-medium text-algarrobo tabular-nums">
                    {tpl.slots.length} cuadros
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span>{tpl.usageLabel}</span>
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  // Bloque reutilizable: Lista de Cuadros en la pared
  const renderFramesList = () => (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted">
          {metrics.placedFrames.length === 0
            ? 'Todavía no colocaste obras en la pared.'
            : `${metrics.placedFrames.length} ${
                metrics.placedFrames.length === 1 ? 'cuadro en la pared' : 'cuadros en la pared'
              }`}
        </p>
        <button
          type="button"
          onClick={openAddPicker}
          data-testid="wall-add-frame-list-btn"
          className="min-h-[38px] px-3.5 py-2 rounded-full bg-ink text-alabaster hover:bg-algarrobo text-xs font-semibold transition-colors whitespace-nowrap"
        >
          + Agregar cuadro
        </button>
      </div>

      {/* Selector simple En fila / En grilla cuando se personaliza sin plantilla o con 4+ cuadros */}
      {metrics.placedFrames.length >= 4 && !activeTemplate && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-hairline bg-linen/45 px-3 py-2">
          <span className="text-xs font-semibold text-muted">Disposición</span>
          <div className="inline-flex items-center gap-1">
            {(
              [
                { id: 'row', label: 'En fila' },
                { id: 'grid', label: 'En grilla' },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setConfig((prev) => ({ ...prev, autoLayout: mode.id }))}
                className={`min-h-[32px] px-3 rounded-lg text-xs font-semibold transition-colors ${
                  config.autoLayout === mode.id
                    ? 'bg-ink text-alabaster'
                    : 'bg-alabaster border border-hairline text-muted hover:text-ink'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {metrics.placedFrames.length === 0 ? (
        <div className="rounded-xl border border-dashed border-hairline bg-linen/40 p-5 text-center space-y-3">
          <p className="text-sm text-muted">
            Elegí una plantilla o sumá cuadros individuales para armar tu pared.
          </p>
          <button
            type="button"
            onClick={() => handleApplyTemplate(WALL_TEMPLATES[4])}
            className="text-xs font-semibold text-algarrobo hover:underline"
          >
            Cargar Tríptico Clásico de Galería
          </button>
        </div>
      ) : (
        <div className="space-y-2 max-h-[360px] overflow-y-auto pr-0.5">
          {metrics.placedFrames.map((pf, idx) => {
            const isSelected = pf.item.uid === selectedUid;
            const finishObj = FINISH_OPTIONS.find((f) => f.id === pf.item.finish);
            return (
              <div
                key={pf.item.uid}
                className={`rounded-xl border p-2.5 flex items-center gap-3 transition-colors ${
                  isSelected
                    ? 'border-algarrobo bg-linen/80'
                    : 'border-hairline bg-alabaster hover:bg-linen/40'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedUid(pf.item.uid)}
                  className="flex items-center gap-3 min-w-0 flex-1 text-left"
                >
                  <div className="relative w-11 h-14 rounded-md overflow-hidden bg-linen shrink-0 border border-hairline">
                    <img
                      src={pf.artwork.pureImage || pf.artwork.image}
                      alt={pf.artwork.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-0.5 left-0.5 w-4 h-4 rounded-sm bg-ink/85 text-alabaster text-[10px] font-semibold flex items-center justify-center tabular-nums">
                      {idx + 1}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-ink truncate">{pf.artwork.title}</p>
                    <p className="text-xs text-muted truncate tabular-nums">
                      {pf.outerLabel} · {finishObj?.name || pf.item.finish}
                    </p>
                    <p className="text-xs font-semibold text-ink tabular-nums mt-0.5">
                      {formatARS(pf.unitPrice)}
                    </p>
                  </div>
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleDuplicateFrame(pf.item.uid)}
                    aria-label={`Duplicar ${pf.artwork.title}`}
                    title="Duplicar"
                    className="w-9 h-9 rounded-lg border border-hairline bg-alabaster hover:bg-linen text-ink flex items-center justify-center transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
                      <rect x="9" y="9" width="11" height="11" rx="2" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteFrame(pf.item.uid)}
                    aria-label={`Eliminar ${pf.artwork.title}`}
                    title="Eliminar"
                    className="w-9 h-9 rounded-lg border border-hairline bg-alabaster hover:bg-red-50 hover:text-red-700 hover:border-red-200 text-muted flex items-center justify-center transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}
          {metrics.placedFrames.length > 0 && (
            <div className="pt-1 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setFrames([]);
                  setSelectedUid(null);
                  setActiveTemplateId(null);
                }}
                className="text-xs text-muted hover:text-ink underline underline-offset-2"
              >
                Vaciar pared
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );

  // Bloque reutilizable: Resumen Comercial + CTAs
  const renderCommercialSummary = () => (
    <div data-testid="wall-commercial-summary" className="space-y-4">
      <div className="grid grid-cols-2 gap-3 pb-3.5 border-b border-hairline text-sm">
        <div>
          <span className="text-xs text-muted block">Propuesta</span>
          <span className="font-semibold text-ink tabular-nums">
            {pricing.count} {pricing.count === 1 ? 'cuadro' : 'cuadros'}
          </span>
          {activeTemplate && (
            <span className="text-xs text-algarrobo block truncate mt-0.5">
              {activeTemplate.name}
            </span>
          )}
        </div>
        <div className="text-right">
          <span className="text-xs text-muted block">Ancho ocupado</span>
          <span className="font-semibold text-ink tabular-nums">
            {Math.round(metrics.compositionWidthCm)} cm{' '}
            <span className="font-normal text-muted">/ {config.widthCm} cm</span>
          </span>
        </div>
      </div>

      <div className="space-y-1.5 text-sm">
        <div className="flex items-center justify-between text-muted">
          <span>Subtotal</span>
          <span className="tabular-nums font-medium text-ink">{formatARS(pricing.subtotal)}</span>
        </div>

        {pricing.qualifiesForSet && pricing.setDiscount > 0 ? (
          <div className="flex items-center justify-between text-algarrobo font-semibold">
            <span>Descuento por conjunto ({Math.round(SET_DISCOUNT_PCT * 100)}% OFF)</span>
            <span className="tabular-nums">−{formatARS(pricing.setDiscount)}</span>
          </div>
        ) : (
          pricing.count === 1 && (
            <p className="text-xs text-muted pt-0.5">
              Sumá un segundo cuadro para activar {Math.round(SET_DISCOUNT_PCT * 100)}% OFF por conjunto.
            </p>
          )
        )}

        <div className="pt-2.5 mt-2 border-t border-hairline flex items-baseline justify-between">
          <span className="font-semibold text-ink text-base">Total final</span>
          <span className="font-serif text-2xl font-semibold text-ink tabular-nums">
            {formatARS(pricing.finalTotal)}
          </span>
        </div>

        {pricing.count > 0 && (
          <div className="flex flex-col gap-0.5 text-xs text-muted pt-0.5 tabular-nums">
            <span>
              Hasta 3 cuotas sin interés de{' '}
              <strong className="text-ink font-semibold">
                {formatARS(pricing.installmentAmount)}
              </strong>
            </span>
            {!pricing.qualifiesForSet && (
              <span>
                Transferencia (10% OFF):{' '}
                <strong className="text-ink font-semibold">
                  {formatARS(calculateTransferPrice(pricing.subtotal))}
                </strong>
              </span>
            )}
          </div>
        )}
      </div>

      <div className="space-y-2.5 pt-1">
        <button
          type="button"
          onClick={handleAddAllToCart}
          disabled={pricing.count === 0}
          data-testid="wall-add-all-cart-btn"
          className="w-full min-h-[48px] px-5 py-3 rounded-full bg-ink text-alabaster hover:bg-algarrobo disabled:opacity-40 disabled:hover:bg-ink text-sm font-semibold transition-colors shadow-sm"
        >
          {pricing.count === 0
            ? 'Elegí una plantilla o agregá un cuadro'
            : pricing.count === 1
              ? 'Agregar 1 cuadro al carrito'
              : `Agregar los ${pricing.count} cuadros al carrito`}
        </button>

        <a
          href={pricing.count > 0 ? whatsAppProposalUrl : undefined}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={pricing.count === 0}
          onClick={(e) => {
            if (pricing.count === 0) e.preventDefault();
          }}
          data-testid="wall-whatsapp-proposal-btn"
          className={`w-full min-h-[46px] px-5 py-3 rounded-full border border-algarrobo/40 bg-linen/70 hover:bg-linen text-ink text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 ${
            pricing.count === 0 ? 'opacity-40 pointer-events-none' : ''
          }`}
        >
          <span>Enviar esta propuesta por WhatsApp</span>
          <span aria-hidden="true">→</span>
        </a>
      </div>
    </div>
  );

  return (
    <section
      id="view-arma-tu-pared"
      data-testid="view-arma-tu-pared"
      className="view-section pt-20 sm:pt-24 pb-16 sm:pb-24 bg-alabaster min-h-screen"
    >
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8">
        {/* Encabezado editorial limpio */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4 sm:mb-5">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm uppercase tracking-[0.16em] text-algarrobo font-semibold mb-1">
              Simulador de Galería a Escala Real
            </p>
            <h1 className="font-serif text-2xl sm:text-4xl font-medium text-ink leading-tight text-balance">
              Armá tu pared
            </h1>
            <p className="text-sm sm:text-[15px] text-muted mt-1.5 leading-relaxed">
              Elegí una de nuestras 20 plantillas profesionales o combiná las obras que quieras. Llevando 2 o más cuadros accedés a 10% OFF en conjunto.
            </p>
          </div>
        </div>

        {/* Layout principal: Lienzo amplio protagonista arriba en celular / 8 columnas en escritorio */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start">
          {/* COLUMNA IZQUIERDA: LIENZO + BARRA VISUAL COMPACTA + EDITOR DEL CUADRO */}
          <div className="lg:col-span-8 space-y-3.5">
            {/* Barra compacta superior: Tono de pared + Referencia de mueble + Agregar cuadro */}
            <div className="rounded-2xl border border-hairline bg-linen/45 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                {/* Tono de pared a 1 clic */}
                <div className="flex items-center gap-1.5" role="group" aria-label="Tono de pared">
                  <span className="text-[11px] uppercase tracking-[0.12em] font-semibold text-muted mr-0.5">
                    Pared
                  </span>
                  {WALL_TONES.map((tone) => {
                    const active = config.tone === tone.id;
                    return (
                      <button
                        key={tone.id}
                        type="button"
                        onClick={() => setConfig((prev) => ({ ...prev, tone: tone.id }))}
                        title={tone.label}
                        aria-label={`Tono ${tone.label}`}
                        aria-pressed={active}
                        className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                          active
                            ? 'ring-2 ring-algarrobo ring-offset-2 ring-offset-alabaster'
                            : 'hover:scale-105'
                        }`}
                      >
                        <span
                          style={{ backgroundColor: tone.swatchHex }}
                          className="w-5 h-5 rounded-full border border-black/25 block"
                        />
                      </button>
                    );
                  })}
                </div>

                {/* Referencia de mueble a 1 clic */}
                <div
                  className="flex flex-wrap items-center gap-1"
                  role="group"
                  aria-label="Referencia de mueble"
                >
                  {WALL_FURNITURES.map((furn) => {
                    const active = config.furniture === furn.id;
                    return (
                      <button
                        key={furn.id}
                        type="button"
                        onClick={() => {
                          setUserChoseFurniture(true);
                          setConfig((prev) => ({ ...prev, furniture: furn.id }));
                        }}
                        className={`min-h-[32px] px-2.5 rounded-lg border text-xs font-medium whitespace-nowrap transition-colors ${
                          active
                            ? 'border-ink bg-ink text-alabaster'
                            : 'border-hairline bg-alabaster hover:bg-linen text-ink'
                        }`}
                      >
                        {furn.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={openAddPicker}
                data-testid="wall-add-frame-btn"
                className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-algarrobo text-alabaster hover:bg-algarroboDark text-xs font-semibold transition-colors whitespace-nowrap inline-flex items-center gap-1.5 shadow-xs"
              >
                <span aria-hidden="true" className="text-sm leading-none">
                  +
                </span>
                <span>Agregar cuadro</span>
              </button>
            </div>

            {/* Lienzo de pared a escala matemática real */}
            <div className="rounded-2xl border border-hairline bg-linen/50 p-2 sm:p-3.5">
              {/* Guías discretas en texto limpio */}
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-muted mb-2.5 tabular-nums">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="font-semibold text-ink">
                    {activeTemplate ? activeTemplate.name : 'Composición personalizada'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Pared {config.widthCm} × {config.heightCm} cm</span>
                </div>
                <div>
                  {metrics.placedFrames.length > 0 ? (
                    <span>
                      Ocupa{' '}
                      <strong className="text-ink font-semibold">
                        {Math.round(metrics.compositionWidthCm)} ×{' '}
                        {Math.round(metrics.compositionHeightCm)} cm
                      </strong>
                    </span>
                  ) : (
                    <span>Pared vacía</span>
                  )}
                </div>
              </div>

              <div
                ref={stageContainerRef}
                className="w-full flex items-center justify-center py-1"
              >
                <div
                  id="wall-builder-stage"
                  data-testid="wall-builder-stage"
                  data-protected-photo="true"
                  onClick={() => setSelectedUid(null)}
                  style={{
                    width: `${wallPixelWidth}px`,
                    height: `${wallPixelHeight}px`,
                    background: toneSpec.wallBgStyle,
                  }}
                  className="relative overflow-hidden rounded-lg border border-black/15 shadow-inner select-none"
                >
                  {/* Guía de ancho total de la pared */}
                  <div
                    aria-hidden="true"
                    className={`absolute top-1.5 inset-x-3 flex items-center justify-between text-[10px] font-medium tabular-nums pointer-events-none ${
                      toneSpec.isDark ? 'text-white/45' : 'text-ink/45'
                    }`}
                  >
                    <span>0 cm</span>
                    <span>{config.widthCm} cm</span>
                  </div>

                  {/* Línea sutil de centro visual */}
                  <div
                    aria-hidden="true"
                    style={{
                      bottom: `${clamp((config.hangingHeightCm / config.heightCm) * 100, 4, 96)}%`,
                    }}
                    className={`absolute inset-x-0 border-t border-dashed pointer-events-none ${
                      toneSpec.isDark ? 'border-white/15' : 'border-ink/12'
                    }`}
                  >
                    <span
                      className={`absolute right-1.5 -top-3.5 text-[9.5px] tabular-nums font-medium ${
                        toneSpec.isDark ? 'text-white/45' : 'text-ink/40'
                      }`}
                    >
                      {config.hangingHeightCm} cm
                    </span>
                  </div>

                  {/* Guía de ancho total ocupado por la composición */}
                  {metrics.placedFrames.length > 0 && (
                    <div
                      aria-hidden="true"
                      style={{
                        left: `${clamp((metrics.minLeftCm / config.widthCm) * 100, 0, 100)}%`,
                        width: `${clamp(
                          ((Math.min(config.widthCm, metrics.maxRightCm) -
                            Math.max(0, metrics.minLeftCm)) /
                            config.widthCm) *
                            100,
                          4,
                          100,
                        )}%`,
                        top: `${clamp(
                          ((config.heightCm - metrics.maxTopCm) / config.heightCm) * 100 - 6.5,
                          6,
                          86,
                        )}%`,
                      }}
                      className={`absolute flex items-center pointer-events-none ${
                        metrics.exceedsWidth
                          ? 'text-red-600'
                          : toneSpec.isDark
                            ? 'text-amber-200/85'
                            : 'text-algarrobo'
                      }`}
                    >
                      <span className="w-[1px] h-2 bg-current shrink-0" />
                      <span className="flex-1 h-[1px] bg-current/60" />
                      <span
                        className={`px-1.5 text-[10px] font-semibold tabular-nums whitespace-nowrap rounded ${
                          toneSpec.isDark ? 'bg-[#272624]/85' : 'bg-white/75'
                        }`}
                      >
                        {Math.round(metrics.compositionWidthCm)} cm
                      </span>
                      <span className="flex-1 h-[1px] bg-current/60" />
                      <span className="w-[1px] h-2 bg-current shrink-0" />
                    </div>
                  )}

                  {/* Referencia de mueble al piso a escala real */}
                  {furnitureSpec.id !== 'ninguno' && (
                    <div
                      aria-hidden="true"
                      style={{
                        width: `${(furnitureSpec.widthCm / config.widthCm) * 100}%`,
                        height: `${(furnitureSpec.heightCm / config.heightCm) * 100}%`,
                      }}
                      className="absolute bottom-0 left-1/2 -translate-x-1/2 pointer-events-none flex flex-col items-center justify-end"
                    >
                      <div className="w-full h-full relative">
                        <FurnitureSilhouette
                          furnitureId={furnitureSpec.id}
                          isDarkWall={toneSpec.isDark}
                        />
                        <span
                          className={`absolute bottom-1.5 left-1/2 -translate-x-1/2 text-[9.5px] font-medium whitespace-nowrap tabular-nums ${
                            toneSpec.isDark ? 'text-white/55' : 'text-ink/55'
                          }`}
                        >
                          {furnitureSpec.label}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Línea de zócalo */}
                  <div
                    aria-hidden="true"
                    style={{ backgroundColor: toneSpec.baseboardBg }}
                    className="absolute inset-x-0 bottom-0 h-[5px] pointer-events-none opacity-80"
                  />

                  {/* Cuadros renderizados a escala real exterior */}
                  {metrics.placedFrames.map((pf, idx) => {
                    const isSelected = pf.item.uid === selectedUid;
                    const widthPct = (pf.outerWidthCm / config.widthCm) * 100;
                    const heightPct = (pf.outerHeightCm / config.heightCm) * 100;
                    const leftPct = (pf.leftCm / config.widthCm) * 100;
                    const topPct =
                      ((config.heightCm - pf.topCm) / config.heightCm) * 100;

                    const frameThicknessPx = pf.isLamina
                      ? 0
                      : Math.max(2, Math.min(10, 1.5 * pxPerCm));
                    const matCm =
                      !pf.isLamina && pf.hasPaspartu
                        ? pf.innerWidthCm <= 30
                          ? 2.2
                          : 3.2
                        : 0;
                    const matPx =
                      matCm > 0 ? Math.max(2.5, Math.min(16, matCm * pxPerCm)) : 0;

                    const imgSrc =
                      pf.artwork.pureImage || pf.artwork.images[1] || pf.artwork.image;

                    return (
                      <div
                        key={pf.item.uid}
                        role="button"
                        tabIndex={0}
                        aria-label={`Cuadro ${idx + 1}: ${pf.artwork.title}, ${pf.outerLabel}`}
                        data-testid={`wall-frame-${idx}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedUid(pf.item.uid);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedUid(pf.item.uid);
                          }
                        }}
                        style={{
                          left: `${leftPct}%`,
                          top: `${topPct}%`,
                          width: `${widthPct}%`,
                          height: `${heightPct}%`,
                          padding: `${frameThicknessPx}px`,
                        }}
                        className={`absolute box-border cursor-pointer transition-all duration-200 ${
                          pf.isLamina
                            ? 'bg-transparent shadow-[0_4px_10px_rgba(20,18,15,0.28)]'
                            : `${pf.isSmoked ? 'wood-smoked' : 'wood-natural'} rounded-[1.5px]`
                        } ${
                          isSelected
                            ? toneSpec.isDark
                              ? 'ring-2 ring-amber-200 ring-offset-2 ring-offset-[#272624] z-20'
                              : 'ring-2 ring-algarrobo ring-offset-2 ring-offset-[#F1ECE3] z-20'
                            : 'z-10 hover:ring-1 hover:ring-algarrobo/60'
                        }`}
                      >
                        <div
                          style={{
                            padding: `${matPx}px`,
                            backgroundColor:
                              !pf.isLamina && pf.hasPaspartu ? '#F8F6F1' : 'transparent',
                          }}
                          className="w-full h-full box-border overflow-hidden flex items-center justify-center"
                        >
                          <img
                            src={imgSrc}
                            alt={pf.artwork.title}
                            draggable={false}
                            className="w-full h-full object-cover block"
                          />
                        </div>

                        {isSelected && (
                          <span
                            aria-hidden="true"
                            className="absolute -top-2.5 -left-2.5 w-5 h-5 rounded-full bg-algarrobo text-alabaster text-[10px] font-semibold flex items-center justify-center shadow-sm tabular-nums pointer-events-none"
                          >
                            {idx + 1}
                          </span>
                        )}
                      </div>
                    );
                  })}

                  {/* Estado vacío del lienzo */}
                  {metrics.placedFrames.length === 0 && (
                    <div className="absolute inset-0 flex items-center justify-center p-4">
                      <button
                        type="button"
                        onClick={openAddPicker}
                        className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold border transition-colors ${
                          toneSpec.isDark
                            ? 'bg-white/12 border-white/25 text-white hover:bg-white/20'
                            : 'bg-alabaster/90 border-hairline text-ink hover:bg-alabaster shadow-sm'
                        }`}
                      >
                        + Agregar tu primer cuadro
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Indicación discreta de uso */}
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                <span>
                  Tocá cualquier cuadro en la pared para cambiar su obra, medida o marco.
                </span>
                {metrics.placedFrames.length > 0 && (
                  <span className="tabular-nums">
                    Separación: {config.gapCm} cm
                  </span>
                )}
              </div>

              {/* Aviso claro si la composición supera el ancho o alto disponible */}
              {(metrics.exceedsWidth || metrics.exceedsHeight) && (
                <div
                  role="alert"
                  data-testid="wall-overflow-alert"
                  className="mt-3 rounded-xl border border-amber-700/30 bg-amber-50 px-3.5 py-2.5 text-xs sm:text-sm text-amber-950 flex items-start gap-2.5"
                >
                  <svg
                    className="w-4 h-4 text-amber-700 shrink-0 mt-0.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
                    />
                  </svg>
                  <div className="space-y-0.5 tabular-nums">
                    {metrics.exceedsWidth && (
                      <p className="font-semibold">
                        La composición supera el ancho disponible de tu pared por{' '}
                        {metrics.widthOverflowCm} cm.
                      </p>
                    )}
                    {metrics.exceedsHeight && (
                      <p className="font-semibold">
                        La composición supera el alto disponible de tu pared por{' '}
                        {metrics.heightOverflowCm} cm.
                      </p>
                    )}
                    <p className="text-xs text-amber-900/85">
                      Podés elegir una plantilla más compacta, reducir la medida de un cuadro o ajustar el ancho real de tu pared abajo.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* BARRA COMPACTA DE EDICIÓN DEL CUADRO SELECCIONADO */}
            {selectedPlacedFrame && (
              <div
                data-testid="wall-selected-editor"
                className="rounded-2xl border border-hairline bg-alabaster p-3.5 sm:p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={selectedPlacedFrame.artwork.pureImage || selectedPlacedFrame.artwork.image}
                      alt={selectedPlacedFrame.artwork.title}
                      className="w-10 h-12 rounded-md object-cover border border-hairline shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink truncate">
                        {selectedPlacedFrame.artwork.title}
                      </p>
                      <p className="text-xs text-muted tabular-nums">
                        Exterior real: {selectedPlacedFrame.outerLabel} ·{' '}
                        <strong className="text-ink font-semibold">
                          {formatARS(selectedPlacedFrame.unitPrice)}
                        </strong>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openReplacePicker(selectedPlacedFrame)}
                      data-testid="wall-edit-change-artwork"
                      className="min-h-[38px] px-3 rounded-lg border border-hairline bg-linen/70 hover:bg-linen text-xs font-semibold text-ink transition-colors whitespace-nowrap"
                    >
                      Cambiar obra
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDuplicateFrame(selectedPlacedFrame.item.uid)}
                      aria-label="Duplicar cuadro seleccionado"
                      title="Duplicar"
                      className="min-h-[38px] w-9 rounded-lg border border-hairline bg-alabaster hover:bg-linen text-ink flex items-center justify-center transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
                        <rect x="9" y="9" width="11" height="11" rx="2" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteFrame(selectedPlacedFrame.item.uid)}
                      aria-label="Eliminar cuadro seleccionado"
                      title="Eliminar"
                      className="min-h-[38px] w-9 rounded-lg border border-hairline bg-alabaster hover:bg-red-50 hover:text-red-700 hover:border-red-200 text-muted flex items-center justify-center transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Selector rápido de medida */}
                <div className="space-y-1.5">
                  <span className="text-[11px] uppercase tracking-[0.12em] font-semibold text-muted block">
                    Medida
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {SIZE_KEYS.map((sizeKey) => {
                      const available = isSizeAvailableForArtwork(
                        selectedPlacedFrame.artwork,
                        sizeKey,
                      );
                      if (!available) return null;
                      const active = selectedPlacedFrame.item.size === sizeKey;
                      return (
                        <button
                          key={sizeKey}
                          type="button"
                          onClick={() => handleUpdateSelectedFrame({ size: sizeKey })}
                          className={`min-h-[36px] px-3 rounded-lg border text-xs font-semibold tabular-nums whitespace-nowrap transition-colors ${
                            active
                              ? 'border-ink bg-ink text-alabaster'
                              : 'border-hairline bg-linen/50 hover:bg-linen text-ink'
                          }`}
                        >
                          {SIZE_PRICES[sizeKey].label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Selector rápido de marco / terminación con flex-wrap para que nunca se corte */}
                <div className="space-y-1.5">
                  <span className="text-[11px] uppercase tracking-[0.12em] font-semibold text-muted block">
                    Marco y terminación
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {FINISH_OPTIONS.map((fin) => {
                      const active = selectedPlacedFrame.item.finish === fin.id;
                      return (
                        <button
                          key={fin.id}
                          type="button"
                          onClick={() => handleUpdateSelectedFrame({ finish: fin.id })}
                          className={`min-h-[36px] px-3 rounded-lg border text-xs font-medium whitespace-nowrap transition-colors ${
                            active
                              ? 'border-algarrobo bg-algarrobo text-alabaster font-semibold'
                              : 'border-hairline bg-linen/50 hover:bg-linen text-ink'
                          }`}
                        >
                          {fin.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Acordeón plegable (cerrado por defecto) para ajustar medidas exactas de la pared */}
            <details
              data-testid="wall-exact-dimensions-accordion"
              className="group rounded-2xl border border-hairline bg-alabaster overflow-hidden"
            >
              <summary className="px-4 py-3 flex items-center justify-between gap-3 cursor-pointer list-none select-none hover:bg-linen/45 transition-colors">
                <div className="min-w-0">
                  <span className="text-sm font-semibold text-ink block">
                    Ajustar medidas exactas de mi pared (opcional)
                  </span>
                  <span className="text-xs text-muted tabular-nums">
                    Actual: {config.widthCm} × {config.heightCm} cm · Centro {config.hangingHeightCm} cm · Separación {config.gapCm} cm
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  className="text-muted text-sm transition-transform duration-200 group-open:rotate-180 shrink-0"
                >
                  ▾
                </span>
              </summary>
              <div className="px-4 pb-4 pt-3 border-t border-hairline grid grid-cols-1 sm:grid-cols-2 gap-4 bg-linen/25">
                <DimensionStepper
                  label="Ancho de pared"
                  value={config.widthCm}
                  min={WALL_LIMITS.width.min}
                  max={WALL_LIMITS.width.max}
                  step={WALL_LIMITS.width.step}
                  onChange={(widthCm) => setConfig((prev) => ({ ...prev, widthCm }))}
                />
                <DimensionStepper
                  label="Alto de pared"
                  value={config.heightCm}
                  min={WALL_LIMITS.height.min}
                  max={WALL_LIMITS.height.max}
                  step={WALL_LIMITS.height.step}
                  onChange={(heightCm) => setConfig((prev) => ({ ...prev, heightCm }))}
                />
                <DimensionStepper
                  label="Altura al centro"
                  hint="desde el piso"
                  value={config.hangingHeightCm}
                  min={WALL_LIMITS.hangingHeight.min}
                  max={WALL_LIMITS.hangingHeight.max}
                  step={WALL_LIMITS.hangingHeight.step}
                  onChange={(hangingHeightCm) =>
                    setConfig((prev) => ({ ...prev, hangingHeightCm }))
                  }
                />
                <DimensionStepper
                  label="Separación entre cuadros"
                  value={config.gapCm}
                  min={WALL_LIMITS.gap.min}
                  max={WALL_LIMITS.gap.max}
                  step={WALL_LIMITS.gap.step}
                  onChange={(gapCm) => setConfig((prev) => ({ ...prev, gapCm }))}
                />
              </div>
            </details>
          </div>

          {/* COLUMNA DERECHA: PLANTILLAS / CUADROS + CIERRE COMERCIAL */}
          <div className="lg:col-span-4 space-y-5">
            {/* MÓVIL (< lg): Pestañas cortas abriendo en Plantillas */}
            <div className="lg:hidden rounded-2xl border border-hairline bg-alabaster overflow-hidden">
              <div
                role="tablist"
                aria-label="Secciones del simulador"
                className="grid grid-cols-3 border-b border-hairline bg-linen/50 p-1 gap-1"
              >
                {(
                  [
                    { id: 'plantillas', label: 'Plantillas' },
                    { id: 'cuadros', label: `Cuadros (${pricing.count})` },
                    { id: 'resumen', label: 'Resumen' },
                  ] as const
                ).map((tab) => {
                  const active = mobileTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setMobileTab(tab.id)}
                      className={`min-h-[42px] px-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-ink text-alabaster shadow-xs'
                          : 'text-muted hover:text-ink'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="p-4">
                {mobileTab === 'plantillas' && renderTemplatesPanel()}
                {mobileTab === 'cuadros' && renderFramesList()}
                {mobileTab === 'resumen' && renderCommercialSummary()}
              </div>

              {/* Pie rápido de cierre visible desde Plantillas y Cuadros */}
              {mobileTab !== 'resumen' && pricing.count > 0 && (
                <div className="border-t border-hairline bg-linen/45 px-4 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-muted tabular-nums">
                      {pricing.count} {pricing.count === 1 ? 'cuadro' : 'cuadros'} ·{' '}
                      {Math.round(metrics.compositionWidthCm)} cm
                    </p>
                    <p className="text-base font-serif font-semibold text-ink tabular-nums">
                      {formatARS(pricing.finalTotal)}
                      {pricing.qualifiesForSet && (
                        <span className="font-sans text-[11px] font-semibold text-algarrobo ml-1.5">
                          10% OFF
                        </span>
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileTab('resumen')}
                    className="min-h-[40px] px-4 rounded-full bg-ink text-alabaster text-xs font-semibold whitespace-nowrap shrink-0"
                  >
                    Ver resumen →
                  </button>
                </div>
              )}
            </div>

            {/* ESCRITORIO (>= lg): Plantillas / Cuadros + Resumen Comercial siempre visible */}
            <div className="hidden lg:block space-y-5">
              <div className="rounded-2xl border border-hairline bg-alabaster overflow-hidden">
                <div
                  role="tablist"
                  aria-label="Plantillas y cuadros"
                  className="grid grid-cols-2 border-b border-hairline bg-linen/50 p-1 gap-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={desktopTab === 'plantillas'}
                    onClick={() => setDesktopTab('plantillas')}
                    className={`min-h-[40px] rounded-xl text-sm font-semibold transition-colors ${
                      desktopTab === 'plantillas'
                        ? 'bg-ink text-alabaster'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    Plantillas (20)
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={desktopTab === 'cuadros'}
                    onClick={() => setDesktopTab('cuadros')}
                    className={`min-h-[40px] rounded-xl text-sm font-semibold transition-colors ${
                      desktopTab === 'cuadros'
                        ? 'bg-ink text-alabaster'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    Cuadros ({pricing.count})
                  </button>
                </div>
                <div className="p-4">
                  {desktopTab === 'plantillas' ? renderTemplatesPanel() : renderFramesList()}
                </div>
              </div>

              <div className="rounded-2xl border border-hairline bg-linen/45 p-5">
                <h2 className="font-serif text-xl font-medium text-ink mb-3.5">
                  Resumen de tu pared
                </h2>
                {renderCommercialSummary()}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL SELECTOR DE OBRA, MEDIDA Y TERMINACIÓN */}
      {pickerState && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={
            pickerState.mode === 'add' ? 'Agregar cuadro a la pared' : 'Cambiar obra del cuadro'
          }
          onClick={(e) => {
            if (e.target === e.currentTarget) setPickerState(null);
          }}
          className="fixed inset-0 z-50 bg-ink/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="bg-alabaster text-ink w-full sm:max-w-2xl max-h-[92dvh] rounded-t-3xl sm:rounded-2xl border border-hairline shadow-2xl flex flex-col overflow-hidden">
            {/* Cabecera del selector */}
            <div className="px-4 sm:px-6 py-3.5 border-b border-hairline flex items-center justify-between gap-3 shrink-0">
              <div>
                <h2 className="font-serif text-lg sm:text-xl font-medium text-ink">
                  {pickerState.mode === 'add' ? 'Agregar cuadro a tu pared' : 'Cambiar obra'}
                </h2>
                <p className="text-xs text-muted">
                  Elegí la fotografía, la medida real y la terminación en algarrobo.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPickerState(null)}
                aria-label="Cerrar selector"
                className="w-10 h-10 rounded-full border border-hairline bg-linen/60 hover:bg-linen text-ink flex items-center justify-center shrink-0"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Filtro por colección */}
            <div className="px-4 sm:px-6 py-2.5 border-b border-hairline bg-linen/35 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
              {(
                [
                  { id: 'todas', label: `Todas (${CATALOG.length})` },
                  {
                    id: 'autoctono',
                    label: `Autóctono (${CATALOG.filter((a) => a.series === 'autoctono').length})`,
                  },
                  {
                    id: 'ciudad-secreta',
                    label: `Ciudad Secreta (${
                      CATALOG.filter((a) => a.series === 'ciudad-secreta').length
                    })`,
                  },
                ] as const
              ).map((tab) => {
                const active = pickerSeries === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPickerSeries(tab.id)}
                    className={`min-h-[36px] px-3.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-ink text-alabaster'
                        : 'bg-alabaster border border-hairline text-muted hover:text-ink'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Grilla scrollable de obras */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
                {pickerFilteredCatalog.map((art) => {
                  const active = pickerState.artworkId === art.id;
                  return (
                    <button
                      key={art.id}
                      type="button"
                      onClick={() =>
                        setPickerState((prev) =>
                          prev
                            ? {
                                ...prev,
                                artworkId: art.id,
                                size: getPreferredSizeForArtwork(art, prev.size),
                              }
                            : prev,
                        )
                      }
                      className={`group text-left rounded-xl border overflow-hidden transition-all ${
                        active
                          ? 'border-algarrobo ring-2 ring-algarrobo/35 bg-linen/60'
                          : 'border-hairline bg-alabaster hover:border-ink/35'
                      }`}
                    >
                      <div className="aspect-[4/3] w-full bg-linen overflow-hidden relative">
                        <img
                          src={art.pureImage || art.image}
                          alt={art.title}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                        {active && (
                          <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-algarrobo text-alabaster text-[11px] font-bold flex items-center justify-center shadow-xs">
                            ✓
                          </span>
                        )}
                      </div>
                      <div className="p-2">
                        <p className="text-xs font-semibold text-ink truncate">{art.title}</p>
                        <p className="text-[11px] text-muted truncate">
                          {art.seriesLabel} ·{' '}
                          {art.orientation === 'landscape' ? 'Horizontal' : 'Vertical'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Configuración de medida + terminación + Confirmar */}
            <div className="px-4 sm:px-6 py-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-hairline bg-linen/55 space-y-3 shrink-0">
              <div className="space-y-1.5">
                <span className="text-[11px] uppercase tracking-[0.12em] font-semibold text-muted block">
                  Medida
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {SIZE_KEYS.map((sizeKey) => {
                    if (!isSizeAvailableForArtwork(pickerSelectedArtwork, sizeKey)) return null;
                    const active =
                      getPreferredSizeForArtwork(pickerSelectedArtwork, pickerState.size) ===
                      sizeKey;
                    return (
                      <button
                        key={sizeKey}
                        type="button"
                        onClick={() =>
                          setPickerState((prev) => (prev ? { ...prev, size: sizeKey } : prev))
                        }
                        className={`min-h-[36px] px-3 rounded-lg border text-xs font-semibold tabular-nums whitespace-nowrap transition-colors ${
                          active
                            ? 'border-ink bg-ink text-alabaster'
                            : 'border-hairline bg-alabaster text-ink hover:bg-linen'
                        }`}
                      >
                        {SIZE_PRICES[sizeKey].label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] uppercase tracking-[0.12em] font-semibold text-muted block">
                  Terminación
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {FINISH_OPTIONS.map((fin) => {
                    const active = pickerState.finish === fin.id;
                    return (
                      <button
                        key={fin.id}
                        type="button"
                        onClick={() =>
                          setPickerState((prev) => (prev ? { ...prev, finish: fin.id } : prev))
                        }
                        className={`min-h-[36px] px-3 rounded-lg border text-xs font-medium whitespace-nowrap transition-colors ${
                          active
                            ? 'border-algarrobo bg-algarrobo text-alabaster font-semibold'
                            : 'border-hairline bg-alabaster text-ink hover:bg-linen'
                        }`}
                      >
                        {fin.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <div className="min-w-0">
                  <p className="text-xs text-muted truncate tabular-nums">
                    {pickerSelectedArtwork.title} · {pickerDims?.outerLabel}
                  </p>
                  <p className="text-base font-serif font-semibold text-ink tabular-nums">
                    {formatARS(pickerUnitPrice)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleConfirmPicker}
                  data-testid="wall-picker-confirm-btn"
                  className="min-h-[44px] px-5 rounded-full bg-ink text-alabaster hover:bg-algarrobo text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  {pickerState.mode === 'add' ? 'Agregar a la pared' : 'Aplicar cambio'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
