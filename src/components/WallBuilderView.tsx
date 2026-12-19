import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  CATALOG,
  FINISH_OPTIONS,
  SIZE_KEYS,
  SIZE_PRICES,
  WHATSAPP_NUMBER,
} from '../data/catalog';
import { WALL_BUILDER_PHOTO_ASSETS } from '../data/editorialAssets';
import {
  SET_DISCOUNT_PCT,
  calculateItemPrice,
  calculateOuterDimensions,
  createCartItemFromConfig,
  formatARS,
  getPreferredSizeForArtwork,
  isSizeAvailableForArtwork,
} from '../utils/pricing';
import type { PlacedWallFrame, WallCompositionMetrics } from '../utils/wallBuilder';
import type { Artwork, CartItem, FinishId, RoomEnvKey, SeriesKey, SizeKey } from '../types';

export interface WallBuilderSeed {
  artworks: Array<{
    artworkId: string;
    size: SizeKey;
    finish: FinishId;
  }>;
  presetHint?: 'single' | 'diptych';
}

interface WallBuilderViewProps {
  seed?: WallBuilderSeed | null;
  onConsumeSeed?: () => void;
  onAddManyToCart: (items: CartItem[]) => void;
  onShowToast?: (message: string) => void;
}

const MAX_WALL_FRAMES = 12;
const FURNITURE_CLEARANCE_CM = 18; // Margen automático de 15–20 cm sobre el respaldo del mueble
const NUDGE_STEP_CM = 2;
const SNAP_THRESHOLD_CM = 2.5;

const WALL_LIMITS = {
  width: { min: 120, max: 460, step: 10 },
  height: { min: 200, max: 350, step: 10 },
  hangingHeight: { min: 110, max: 210, step: 5 },
  gap: { min: 2, max: 36, step: 1 },
} as const;

type BuilderLayoutMode = 'auto' | 'free';
type BuilderAutoLayout = 'row' | 'grid';
type BuilderPanelTab = 'diseno' | 'pared';
type PickerSeriesFilter = 'todas' | SeriesKey;
type PickerOrientationFilter = 'todas' | 'portrait' | 'landscape';

type GalleryGeometryKind =
  | 'diptico-espejo'
  | 'triptico-clasico'
  | 'grilla-2x2'
  | 'grilla-museo-3x2'
  | 'friso-lineal'
  | 'eje-central'
  | 'horizonte-base'
  | 'linea-superior'
  | 'contraste-1-2'
  | 'escuadra-l'
  | 'repisa-flotante'
  | 'bloque-organico'
  | 'equilibrio-en-cruz'
  | 'piramide-inversa'
  | 'muro-de-autor'
  | 'columna-vertical'
  | 'doble-horizonte'
  | 'ritmo-alterno';

interface TemplateSlotSpec {
  size: SizeKey;
  preferredOrientation: 'portrait' | 'landscape';
}

export interface GalleryTemplateSpec {
  id: string;
  name: string;
  shortName: string;
  concept: string;
  idealFor: string;
  environment: RoomEnvKey;
  showFurniture: boolean;
  wallWidthCm: number;
  wallHeightCm: number;
  hangingHeightCm: number;
  gapCm: number;
  defaultFinish: FinishId;
  geometry: GalleryGeometryKind;
  slots: TemplateSlotSpec[];
  catalogOffset: number;
  alignBottomToFurniture?: boolean;
}

const DEFAULT_SCENARIO = {
  environment: 'living-claro' as RoomEnvKey,
  showFurniture: true,
  wallWidthCm: 340,
  wallHeightCm: 280,
};

/**
 * 10 plantillas curadas oficiales de FORMATO JP (Forma 01 a Forma 10).
 * Usan exclusivamente las 5 medidas reales (20×30, 30×40, 40×60, 50×70, 60×80 cm)
 * y respetan orientación vertical (V) / horizontal (H) con separación dinámica en cm reales.
 */
export const GALLERY_TEMPLATES: GalleryTemplateSpec[] = [
  {
    id: 'diptico-espejo',
    name: 'Forma 01 · Díptico Espejo',
    shortName: 'Díptico Espejo',
    concept: 'Simetría pura de gran presencia',
    idealFor: 'Sofás, cabeceras, comedores',
    environment: 'living-claro',
    showFurniture: true,
    wallWidthCm: 260,
    wallHeightCm: 250,
    hangingHeightCm: 145,
    gapCm: 5,
    defaultFinish: 'algarrobo-paspartu',
    geometry: 'diptico-espejo',
    slots: [
      { size: '50x70', preferredOrientation: 'portrait' },
      { size: '50x70', preferredOrientation: 'portrait' },
    ],
    catalogOffset: 0,
  },
  {
    id: 'triptico-clasico',
    name: 'Forma 02 · Tríptico Clásico',
    shortName: 'Tríptico Clásico',
    concept: 'Secuencia armónica de tres piezas',
    idealFor: 'Living amplio, respaldo de cama',
    environment: 'living-claro',
    showFurniture: true,
    wallWidthCm: 280,
    wallHeightCm: 250,
    hangingHeightCm: 145,
    gapCm: 5,
    defaultFinish: 'algarrobo-paspartu',
    geometry: 'triptico-clasico',
    slots: [
      { size: '40x60', preferredOrientation: 'portrait' },
      { size: '40x60', preferredOrientation: 'portrait' },
      { size: '40x60', preferredOrientation: 'portrait' },
    ],
    catalogOffset: 2,
  },
  {
    id: 'grilla-2x2',
    name: 'Forma 03 · Grilla 2×2',
    shortName: 'Grilla 2×2',
    concept: 'Equilibrio compacto en cuatro',
    idealFor: 'Estudios, rincones, pasillos',
    environment: 'estudio',
    showFurniture: true,
    wallWidthCm: 220,
    wallHeightCm: 250,
    hangingHeightCm: 145,
    gapCm: 5,
    defaultFinish: 'algarrobo-paspartu',
    geometry: 'grilla-2x2',
    slots: [
      { size: '30x40', preferredOrientation: 'portrait' },
      { size: '30x40', preferredOrientation: 'portrait' },
      { size: '30x40', preferredOrientation: 'portrait' },
      { size: '30x40', preferredOrientation: 'portrait' },
    ],
    catalogOffset: 4,
  },
  {
    id: 'grilla-museo-3x2',
    name: 'Forma 04 · Grilla Museo 3×2',
    shortName: 'Grilla Museo',
    concept: 'Rigor curatorial de galería',
    idealFor: 'Comedores modernos, oficinas',
    environment: 'estudio',
    showFurniture: true,
    wallWidthCm: 260,
    wallHeightCm: 260,
    hangingHeightCm: 150,
    gapCm: 5,
    defaultFinish: 'algarrobo-paspartu',
    geometry: 'grilla-museo-3x2',
    slots: [
      { size: '30x40', preferredOrientation: 'portrait' },
      { size: '30x40', preferredOrientation: 'portrait' },
      { size: '30x40', preferredOrientation: 'portrait' },
      { size: '30x40', preferredOrientation: 'portrait' },
      { size: '30x40', preferredOrientation: 'portrait' },
      { size: '30x40', preferredOrientation: 'portrait' },
    ],
    catalogOffset: 6,
  },
  {
    id: 'eje-central',
    name: 'Forma 05 · Eje Central',
    shortName: 'Eje Central',
    concept: 'Pieza ancla flanqueada en pares',
    idealFor: 'Sofás, credenzas, chimeneas',
    environment: 'living-oscuro',
    showFurniture: true,
    wallWidthCm: 280,
    wallHeightCm: 250,
    hangingHeightCm: 145,
    gapCm: 5,
    defaultFinish: 'algarrobo-paspartu',
    geometry: 'eje-central',
    slots: [
      { size: '20x30', preferredOrientation: 'portrait' },
      { size: '20x30', preferredOrientation: 'portrait' },
      { size: '50x70', preferredOrientation: 'portrait' },
      { size: '20x30', preferredOrientation: 'portrait' },
      { size: '20x30', preferredOrientation: 'portrait' },
    ],
    catalogOffset: 10,
  },
  {
    id: 'horizonte-base',
    name: 'Forma 06 · Horizonte Base',
    shortName: 'Horizonte Base',
    concept: 'Base alineada con escala central',
    idealFor: 'Sobre sillones y muebles bajos',
    environment: 'living-claro',
    showFurniture: true,
    wallWidthCm: 300,
    wallHeightCm: 250,
    hangingHeightCm: 145,
    gapCm: 5,
    defaultFinish: 'algarrobo-paspartu',
    geometry: 'horizonte-base',
    alignBottomToFurniture: true,
    slots: [
      { size: '30x40', preferredOrientation: 'portrait' },
      { size: '40x60', preferredOrientation: 'portrait' },
      { size: '40x60', preferredOrientation: 'portrait' },
      { size: '30x40', preferredOrientation: 'portrait' },
    ],
    catalogOffset: 12,
  },
  {
    id: 'escuadra-l',
    name: 'Forma 07 · Escuadra L',
    shortName: 'Escuadra L',
    concept: 'Envolvente en L sobre pieza ancla',
    idealFor: 'Paredes amplias y livings modernos',
    environment: 'living-claro',
    showFurniture: true,
    wallWidthCm: 300,
    wallHeightCm: 270,
    hangingHeightCm: 155,
    gapCm: 5,
    defaultFinish: 'algarrobo-paspartu',
    geometry: 'escuadra-l',
    slots: [
      { size: '20x30', preferredOrientation: 'portrait' },
      { size: '60x80', preferredOrientation: 'landscape' },
      { size: '20x30', preferredOrientation: 'landscape' },
      { size: '20x30', preferredOrientation: 'landscape' },
    ],
    catalogOffset: 18,
  },
  {
    id: 'repisa-flotante',
    name: 'Forma 08 · Repisa Flotante',
    shortName: 'Repisa Flotante',
    concept: 'Apoyo visual sobre listón de madera',
    idealFor: 'Estudios, livings cálidos, pasillos',
    environment: 'living-claro',
    showFurniture: true,
    wallWidthCm: 280,
    wallHeightCm: 250,
    hangingHeightCm: 145,
    gapCm: 5,
    defaultFinish: 'algarrobo-paspartu',
    geometry: 'repisa-flotante',
    alignBottomToFurniture: true,
    slots: [
      { size: '50x70', preferredOrientation: 'portrait' },
      { size: '20x30', preferredOrientation: 'portrait' },
      { size: '40x60', preferredOrientation: 'portrait' },
      { size: '20x30', preferredOrientation: 'landscape' },
    ],
    catalogOffset: 20,
  },
  {
    id: 'bloque-organico',
    name: 'Forma 09 · Bloque Orgánico',
    shortName: 'Bloque Orgánico',
    concept: 'Dos bandas equilibradas de salón',
    idealFor: 'Paredes protagonistas de living',
    environment: 'living-claro',
    showFurniture: true,
    wallWidthCm: 320,
    wallHeightCm: 270,
    hangingHeightCm: 155,
    gapCm: 5,
    defaultFinish: 'algarrobo-paspartu',
    geometry: 'bloque-organico',
    slots: [
      { size: '40x60', preferredOrientation: 'landscape' },
      { size: '30x40', preferredOrientation: 'portrait' },
      { size: '20x30', preferredOrientation: 'landscape' },
      { size: '20x30', preferredOrientation: 'portrait' },
      { size: '30x40', preferredOrientation: 'landscape' },
      { size: '40x60', preferredOrientation: 'portrait' },
    ],
    catalogOffset: 1,
  },
  {
    id: 'muro-de-autor',
    name: 'Forma 10 · Muro de Autor',
    shortName: 'Muro de Autor',
    concept: 'Composición curada de ocho obras',
    idealFor: 'Paredes grandes de salón o galería',
    environment: 'living-claro',
    showFurniture: true,
    wallWidthCm: 360,
    wallHeightCm: 300,
    hangingHeightCm: 170,
    gapCm: 5,
    defaultFinish: 'algarrobo-paspartu',
    geometry: 'muro-de-autor',
    slots: [
      { size: '20x30', preferredOrientation: 'portrait' },
      { size: '30x40', preferredOrientation: 'portrait' },
      { size: '40x60', preferredOrientation: 'landscape' },
      { size: '30x40', preferredOrientation: 'portrait' },
      { size: '30x40', preferredOrientation: 'landscape' },
      { size: '40x60', preferredOrientation: 'portrait' },
      { size: '60x80', preferredOrientation: 'portrait' },
      { size: '20x30', preferredOrientation: 'portrait' },
    ],
    catalogOffset: 7,
  },
];

interface RoomFurnitureSpec {
  widthCm: number;
  heightCm: number;
  shortLabel: string;
  label: string;
  isDark: boolean;
  wallBgStyle: string;
  baseboardBg: string;
  fillMain: string;
  fillAccent: string;
  strokeColor: string;
  frameShadow: string;
}

const NATIVE_ROOM_SPECS: Record<RoomEnvKey, RoomFurnitureSpec> = {
  'living-claro': {
    widthCm: 200,
    heightCm: 78,
    shortLabel: 'Living Claro',
    label: 'Sofá lino 200 cm',
    isDark: false,
    wallBgStyle:
      'radial-gradient(108% 82% at 50% 10%, #F7F3EC 0%, #EAE5DC 58%, #DDD6C9 100%)',
    baseboardBg: '#D1C9BC',
    fillMain: 'rgba(130, 118, 102, 0.20)',
    fillAccent: 'rgba(130, 118, 102, 0.28)',
    strokeColor: 'rgba(84, 74, 62, 0.36)',
    frameShadow:
      '6px 12px 22px rgba(24, 19, 14, 0.26), 2px 4px 8px rgba(24, 19, 14, 0.14)',
  },
  'living-oscuro': {
    widthCm: 200,
    heightCm: 78,
    shortLabel: 'Living Oscuro',
    label: 'Sofá cuero 200 cm',
    isDark: true,
    wallBgStyle:
      'radial-gradient(108% 76% at 50% 8%, #3B3833 0%, #2C2A27 56%, #1D1C1A 100%)',
    baseboardBg: '#161513',
    fillMain: 'rgba(166, 112, 72, 0.26)',
    fillAccent: 'rgba(166, 112, 72, 0.36)',
    strokeColor: 'rgba(232, 200, 170, 0.32)',
    frameShadow:
      '0 14px 30px rgba(0, 0, 0, 0.62), 0 4px 10px rgba(0, 0, 0, 0.42)',
  },
  dormitorio: {
    widthCm: 160,
    heightCm: 105,
    shortLabel: 'Dormitorio',
    label: 'Respaldo cama 160 cm',
    isDark: false,
    wallBgStyle:
      'radial-gradient(108% 82% at 50% 10%, #EFEAE1 0%, #E3DDD3 58%, #D4CCC0 100%)',
    baseboardBg: '#C4BAAE',
    fillMain: 'rgba(128, 108, 86, 0.22)',
    fillAccent: 'rgba(248, 245, 240, 0.56)',
    strokeColor: 'rgba(88, 72, 54, 0.36)',
    frameShadow:
      '6px 12px 22px rgba(28, 22, 16, 0.26), 2px 4px 8px rgba(28, 22, 16, 0.14)',
  },
  estudio: {
    widthCm: 180,
    heightCm: 75,
    shortLabel: 'Estudio',
    label: 'Consola / Estudio 180 cm',
    isDark: false,
    wallBgStyle:
      'radial-gradient(108% 82% at 50% 10%, #EAEDE9 0%, #DDE0DC 58%, #CDD1CC 100%)',
    baseboardBg: '#BCBFBA',
    fillMain: 'rgba(122, 84, 56, 0.22)',
    fillAccent: 'rgba(122, 84, 56, 0.34)',
    strokeColor: 'rgba(82, 54, 34, 0.40)',
    frameShadow:
      '6px 12px 22px rgba(24, 20, 16, 0.26), 2px 4px 8px rgba(24, 20, 16, 0.14)',
  },
};

interface WallColorPreset {
  id: string;
  label: string;
  hex: string;
}

const WALL_COLOR_PRESETS: WallColorPreset[] = [
  { id: 'blanco', label: 'Blanco', hex: '#F5F3EE' },
  { id: 'arena', label: 'Arena', hex: '#E8E1D5' },
  { id: 'gris-cemento', label: 'Gris cemento', hex: '#D6D5D0' },
  { id: 'terracota-suave', label: 'Terracota suave', hex: '#D4B5A5' },
  { id: 'verde-oliva', label: 'Verde oliva', hex: '#C7CCB9' },
  { id: 'grafito-oscuro', label: 'Grafito oscuro', hex: '#2F2E2B' },
];

const DEFAULT_WALL_COLOR_HEX = '#E8E1D5';

interface WallFurnitureOption {
  id: 'sofa' | 'cama' | 'consola' | 'none';
  label: string;
  environment: RoomEnvKey;
  showFurniture: boolean;
}

const WALL_FURNITURE_CYCLE: WallFurnitureOption[] = [
  { id: 'sofa', label: 'Sofá lino 200 cm', environment: 'living-claro', showFurniture: true },
  { id: 'cama', label: 'Cama 160 cm', environment: 'dormitorio', showFurniture: true },
  { id: 'consola', label: 'Aparador 150 cm', environment: 'estudio', showFurniture: true },
  { id: 'none', label: 'Sin mueble', environment: 'living-claro', showFurniture: false },
];

type WallPhotoSceneId = 'sofa' | 'cama' | 'aparador' | 'pared';

interface WallPhotoSceneSpec {
  id: WallPhotoSceneId;
  image: string;
  alt: string;
  badgeLabel: string;
  /** Ancho físico real visible del encuadre de la foto en cm (escala 1:1) */
  frameWidthCm: number;
  /** Alto físico real visible del encuadre en cm (proporción natural 1200×896) */
  frameHeightCm: number;
  /** Zona libre superior de la pared donde se centran los cuadros (% desde arriba) */
  safeTopPct: number;
  safeBottomPct: number;
  /** Centro horizontal del mueble de referencia (% desde la izquierda) */
  centerXPct: number;
  /** Zoom simétrico para encuadrar la proporción real exacta del mueble */
  imgScale: number;
  imgOrigin: string;
  /** Máscara exacta de la pared (excluye ventana, cortina, mueble, zócalo y piso) */
  wallMaskClipPath: string;
  /** Sombra proyectada realista detrás de cada cuadro según la luz natural de la foto */
  frameShadowLight: string;
  frameShadowDark: string;
}

const PHOTO_NATIVE_ASPECT = 1200 / 896;

const WALL_PHOTO_SCENES: Record<WallPhotoSceneId, WallPhotoSceneSpec> = {
  sofa: {
    id: 'sofa',
    image: WALL_BUILDER_PHOTO_ASSETS.sofa,
    alt: 'Living luminoso con pared clara y sofá de lino de 200 cm',
    badgeLabel: 'Sofá lino 200 cm',
    // Sofá ocupa ~70% del ancho de la imagen = 200 cm → ancho visible total = 286 cm
    frameWidthCm: 286,
    frameHeightCm: Math.round((286 / PHOTO_NATIVE_ASPECT) * 10) / 10,
    safeTopPct: 4,
    safeBottomPct: 62,
    centerXPct: 51,
    imgScale: 1,
    imgOrigin: '50% 50%',
    wallMaskClipPath:
      'polygon(8.2% 4.5%, 100% 4.5%, 100% 95.5%, 85.5% 95.5%, 85.5% 69.2%, 16.5% 69.2%, 16.5% 95.5%, 8.2% 95.5%)',
    frameShadowLight:
      '7px 13px 26px rgba(24, 19, 14, 0.34), 2px 5px 10px rgba(24, 19, 14, 0.20)',
    frameShadowDark:
      '0 16px 32px rgba(0, 0, 0, 0.60), 0 4px 10px rgba(0, 0, 0, 0.38)',
  },
  cama: {
    id: 'cama',
    image: WALL_BUILDER_PHOTO_ASSETS.cama,
    alt: 'Dormitorio con pared arena y respaldo de cama de 160 cm',
    badgeLabel: 'Cama 160 cm',
    // Respaldo ocupa 50% del encuadre tras zoom 1.25 = 160 cm → ancho visible total = 320 cm
    frameWidthCm: 320,
    frameHeightCm: Math.round((320 / PHOTO_NATIVE_ASPECT) * 10) / 10,
    safeTopPct: 4,
    safeBottomPct: 50,
    centerXPct: 50,
    imgScale: 1.25,
    imgOrigin: '50.5% 62%',
    wallMaskClipPath:
      'polygon(10% 0%, 94% 0%, 94% 83%, 70.5% 83%, 70.5% 52%, 30.5% 52%, 30.5% 72%, 18% 72%, 18% 83%, 10% 83%)',
    frameShadowLight:
      '6px 12px 24px rgba(28, 22, 16, 0.34), 2px 4px 10px rgba(28, 22, 16, 0.20)',
    frameShadowDark:
      '0 16px 32px rgba(0, 0, 0, 0.60), 0 4px 10px rgba(0, 0, 0, 0.38)',
  },
  aparador: {
    id: 'aparador',
    image: WALL_BUILDER_PHOTO_ASSETS.aparador,
    alt: 'Ambiente luminoso con aparador bajo de madera de 150 cm',
    badgeLabel: 'Aparador 150 cm',
    // Aparador ocupa ~58-59% del ancho de la imagen = 150 cm → ancho visible total = 258 cm
    frameWidthCm: 258,
    frameHeightCm: Math.round((258 / PHOTO_NATIVE_ASPECT) * 10) / 10,
    safeTopPct: 5,
    safeBottomPct: 61,
    centerXPct: 51,
    imgScale: 1,
    imgOrigin: '50% 50%',
    wallMaskClipPath:
      'polygon(7.4% 5.5%, 95.3% 5.5%, 95.3% 82.5%, 79% 82.5%, 79% 74.5%, 74.8% 74.5%, 74.8% 69.2%, 70.6% 69.2%, 70.6% 74.5%, 23% 74.5%, 23% 82.5%, 7.4% 82.5%)',
    frameShadowLight:
      '6px 12px 24px rgba(24, 20, 16, 0.32), 2px 4px 10px rgba(24, 20, 16, 0.18)',
    frameShadowDark:
      '0 16px 32px rgba(0, 0, 0, 0.58), 0 4px 10px rgba(0, 0, 0, 0.36)',
  },
  pared: {
    id: 'pared',
    image: WALL_BUILDER_PHOTO_ASSETS.pared,
    alt: 'Pared libre de galería de 280 cm de ancho con piso de madera',
    badgeLabel: 'Pared libre 280 cm',
    // Ancho total de la imagen = 280 cm; zona libre superior = 85%
    frameWidthCm: 280,
    frameHeightCm: Math.round((280 / PHOTO_NATIVE_ASPECT) * 10) / 10,
    safeTopPct: 6,
    safeBottomPct: 81,
    centerXPct: 50,
    imgScale: 1,
    imgOrigin: '50% 50%',
    wallMaskClipPath: 'polygon(6% 0%, 94% 0%, 94% 83%, 6% 83%)',
    frameShadowLight:
      '7px 14px 28px rgba(24, 19, 14, 0.36), 2px 5px 10px rgba(24, 19, 14, 0.22)',
    frameShadowDark:
      '0 16px 34px rgba(0, 0, 0, 0.62), 0 4px 10px rgba(0, 0, 0, 0.40)',
  },
};

function resolveWallPhotoSceneId(
  environment: RoomEnvKey,
  showFurniture: boolean,
): WallPhotoSceneId {
  if (!showFurniture) return 'pared';
  if (environment === 'dormitorio') return 'cama';
  if (environment === 'estudio') return 'aparador';
  return 'sofa';
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return { r: 232, g: 225, b: 213 };
  }
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function isWallColorDark(hex: string): boolean {
  return getRelativeLuminance(hex) < 0.36;
}

function computePhotoWallTint(
  hex: string,
  isDark: boolean,
): { backgroundColor: string; opacity: number; mixBlendMode: 'multiply' | 'soft-light' } | null {
  const normalized = hex.toLowerCase();
  if (normalized === '#f5f3ee') {
    return { backgroundColor: '#FFFFFF', opacity: 0.28, mixBlendMode: 'soft-light' };
  }
  if (normalized === '#e8e1d5') {
    return { backgroundColor: '#E8E1D5', opacity: 0.16, mixBlendMode: 'multiply' };
  }
  if (normalized === '#d6d5d0') {
    return { backgroundColor: '#BFC0BB', opacity: 0.44, mixBlendMode: 'multiply' };
  }
  if (normalized === '#d4b5a5') {
    return { backgroundColor: '#D4B5A5', opacity: 0.56, mixBlendMode: 'multiply' };
  }
  if (normalized === '#c7ccb9') {
    return { backgroundColor: '#B8C0A6', opacity: 0.54, mixBlendMode: 'multiply' };
  }
  if (normalized === '#2f2e2b') {
    return { backgroundColor: '#2F2E2B', opacity: 0.80, mixBlendMode: 'multiply' };
  }
  const lum = getRelativeLuminance(hex);
  return {
    backgroundColor: hex,
    opacity: isDark ? 0.78 : clamp(0.68 - lum * 0.42, 0.22, 0.62),
    mixBlendMode: 'multiply',
  };
}

interface WallConfigState {
  widthCm: number;
  heightCm: number;
  hangingHeightCm: number;
  gapCm: number;
  environment: RoomEnvKey;
  showFurniture: boolean;
  autoLayout: BuilderAutoLayout;
}

interface BuilderFrameItem {
  uid: string;
  artworkId: string;
  size: SizeKey;
  finish: FinishId;
  orientationOverride?: 'portrait' | 'landscape';
  xCm?: number;
  yFromFloorCm?: number;
}

interface PickerModalState {
  mode: 'add' | 'replace';
  targetUid?: string;
  artworkId: string;
  size: SizeKey;
  finish: FinishId;
}

interface SnapGuides {
  xCm: number[];
  yCm: number[];
}

interface DragState {
  mode: 'move' | 'swap';
  uid: string;
  pointerId: number;
  pointerType: string;
  isFullscreen: boolean;
  scalePxPerCm: number;
  viewLeftCm: number;
  viewTopCm: number;
  viewWidthCm: number;
  viewHeightCm: number;
  startClientX: number;
  startClientY: number;
  startXCm: number;
  startYCm: number;
  outerWidthCm: number;
  outerHeightCm: number;
  moved: boolean;
}

interface PlacedRectCm {
  cx: number;
  cy: number;
  w: number;
  h: number;
}

interface Mixed3DObjectRef {
  id: string;
  label: string;
  shape: 'circle' | 'sconce' | 'shelf';
  cx: number;
  cy: number;
  w: number;
  h: number;
}

interface RectBoxCm {
  w: number;
  h: number;
}

interface LayoutComputationResult {
  frames: PlacedRectCm[];
  objects3d: Mixed3DObjectRef[];
  floatingShelf?: PlacedRectCm | null;
}

interface ExtendedWallMetrics extends WallCompositionMetrics {
  objects3d: Mixed3DObjectRef[];
  floatingShelf: PlacedRectCm | null;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function roundHalfCm(val: number): number {
  return Math.round(val * 10) / 10;
}

function normalizeSearch(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function isLimitedSize(size: SizeKey): boolean {
  return size === '50x70' || size === '60x80';
}

function getGalleryTemplateById(id: string | null): GalleryTemplateSpec | null {
  if (!id) return null;
  return GALLERY_TEMPLATES.find((t) => t.id === id) || null;
}

function createInitialConfig(template: GalleryTemplateSpec): WallConfigState {
  return {
    widthCm: DEFAULT_SCENARIO.wallWidthCm,
    heightCm: DEFAULT_SCENARIO.wallHeightCm,
    hangingHeightCm: template.hangingHeightCm,
    gapCm: template.gapCm,
    environment: DEFAULT_SCENARIO.environment,
    showFurniture: DEFAULT_SCENARIO.showFurniture,
    autoLayout:
      template.geometry === 'grilla-2x2' || template.geometry === 'grilla-museo-3x2'
        ? 'grid'
        : 'row',
  };
}

function getMinimumWallForTemplate(
  template: GalleryTemplateSpec,
  finish: FinishId,
  showFurniture: boolean,
  environment: RoomEnvKey,
): { minWidthCm: number; minHeightCm: number } {
  const boxes: RectBoxCm[] = template.slots.map((slot) => {
    const dims = calculateOuterDimensions(slot.size, finish, slot.preferredOrientation);
    return { w: dims.outerWidthCm, h: dims.outerHeightCm };
  });
  const computed = computeGalleryGeometry(
    boxes,
    template.geometry,
    template.wallWidthCm,
    template.hangingHeightCm,
    template.gapCm,
    null,
    Boolean(template.alignBottomToFurniture),
  );
  const allL = [
    ...computed.frames.map((f) => f.cx - f.w / 2),
    ...computed.objects3d.map((o) => o.cx - o.w / 2),
    ...(computed.floatingShelf ? [computed.floatingShelf.cx - computed.floatingShelf.w / 2] : []),
  ];
  const allR = [
    ...computed.frames.map((f) => f.cx + f.w / 2),
    ...computed.objects3d.map((o) => o.cx + o.w / 2),
    ...(computed.floatingShelf ? [computed.floatingShelf.cx + computed.floatingShelf.w / 2] : []),
  ];
  const allB = [
    ...computed.frames.map((f) => f.cy - f.h / 2),
    ...(computed.floatingShelf ? [computed.floatingShelf.cy - computed.floatingShelf.h / 2] : []),
  ];
  const allT = computed.frames.map((f) => f.cy + f.h / 2);
  const compW = Math.max(...allR) - Math.min(...allL);
  const compH = Math.max(...allT) - Math.min(...allB);
  const furnitureTop = showFurniture ? NATIVE_ROOM_SPECS[environment].heightCm + FURNITURE_CLEARANCE_CM : 0;

  return {
    minWidthCm: clamp(Math.ceil((compW + 24) / 10) * 10, WALL_LIMITS.width.min, WALL_LIMITS.width.max),
    minHeightCm: clamp(
      Math.ceil((Math.max(compH + furnitureTop + 28, compH + 46)) / 10) * 10,
      WALL_LIMITS.height.min,
      WALL_LIMITS.height.max,
    ),
  };
}

function pickArtworksForTemplate(template: GalleryTemplateSpec): Artwork[] {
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
  template: GalleryTemplateSpec,
  finishOverride?: FinishId,
): BuilderFrameItem[] {
  const artworks = pickArtworksForTemplate(template);
  const stamp = Date.now();
  const finish = finishOverride || template.defaultFinish;
  return template.slots.map((slot, idx) => {
    const art = artworks[idx] || CATALOG[idx % CATALOG.length];
    return {
      uid: `gt-${template.id}-${idx}-${stamp}`,
      artworkId: art.id,
      size: getPreferredSizeForArtwork(art, slot.size),
      finish,
      orientationOverride: slot.preferredOrientation,
    };
  });
}

function computeGalleryGeometry(
  boxes: RectBoxCm[],
  geometry: GalleryGeometryKind | BuilderAutoLayout,
  wallWidthCm: number,
  hangingHeightCm: number,
  gapCm: number,
  anchorBottomCm: number | null,
  alignBottomEdges = false,
): LayoutComputationResult {
  const n = boxes.length;
  if (n === 0) return { frames: [], objects3d: [] };

  const placeGroup = (
    raw: PlacedRectCm[],
    rawObjects: Mixed3DObjectRef[] = [],
    rawShelf: PlacedRectCm | null = null,
  ): LayoutComputationResult => {
    const allRects = [
      ...raw.map((r) => ({
        l: r.cx - r.w / 2,
        r: r.cx + r.w / 2,
        b: r.cy - r.h / 2,
        t: r.cy + r.h / 2,
      })),
      ...rawObjects.map((o) => ({
        l: o.cx - o.w / 2,
        r: o.cx + o.w / 2,
        b: o.cy - o.h / 2,
        t: o.cy + o.h / 2,
      })),
      ...(rawShelf
        ? [
            {
              l: rawShelf.cx - rawShelf.w / 2,
              r: rawShelf.cx + rawShelf.w / 2,
              b: rawShelf.cy - rawShelf.h / 2,
              t: rawShelf.cy + rawShelf.h / 2,
            },
          ]
        : []),
    ];

    const minL = Math.min(...allRects.map((x) => x.l));
    const maxR = Math.max(...allRects.map((x) => x.r));
    const minB = Math.min(...raw.map((r) => r.cy - r.h / 2));
    const maxT = Math.max(...raw.map((r) => r.cy + r.h / 2));
    const groupCenterX = (minL + maxR) / 2;
    const groupCenterY = (minB + maxT) / 2;

    const dx = wallWidthCm / 2 - groupCenterX;
    const dy =
      anchorBottomCm !== null ? anchorBottomCm - minB : hangingHeightCm - groupCenterY;

    return {
      frames: raw.map((r) => ({
        cx: roundHalfCm(r.cx + dx),
        cy: roundHalfCm(r.cy + dy),
        w: r.w,
        h: r.h,
      })),
      objects3d: rawObjects.map((o) => ({
        ...o,
        cx: roundHalfCm(o.cx + dx),
        cy: roundHalfCm(o.cy + dy),
      })),
      floatingShelf: rawShelf
        ? {
            cx: roundHalfCm(rawShelf.cx + dx),
            cy: roundHalfCm(rawShelf.cy + dy),
            w: roundHalfCm(rawShelf.w),
            h: rawShelf.h,
          }
        : null,
    };
  };

  const buildRow = (
    rowBoxes: RectBoxCm[],
    rowGap: number,
    align: 'center' | 'bottom' | 'top',
    yRef: number,
  ): PlacedRectCm[] => {
    const rowW = rowBoxes.reduce((s, b) => s + b.w, 0) + rowGap * Math.max(0, rowBoxes.length - 1);
    let cursor = -rowW / 2;
    return rowBoxes.map((b) => {
      const cy =
        align === 'bottom' ? yRef + b.h / 2 : align === 'top' ? yRef - b.h / 2 : yRef;
      const placed = { cx: cursor + b.w / 2, cy, w: b.w, h: b.h };
      cursor += b.w + rowGap;
      return placed;
    });
  };

  // 16. Columna Vertical (3x 30x40 H)
  if (geometry === 'columna-vertical') {
    const totalH = boxes.reduce((s, b) => s + b.h, 0) + gapCm * Math.max(0, n - 1);
    let topCursor = totalH / 2;
    const raw: PlacedRectCm[] = boxes.map((b) => {
      const placed = { cx: 0, cy: topCursor - b.h / 2, w: b.w, h: b.h };
      topCursor -= b.h + gapCm;
      return placed;
    });
    return placeGroup(raw);
  }

  // 6. Eje Central & 13. Equilibrio en Cruz ([lTop, lBot, center, rTop, rBot])
  if (geometry === 'eje-central' && n === 5) {
    const [lTop, lBot, center, rTop, rBot] = boxes;
    const leftColW = Math.max(lTop.w, lBot.w);
    const leftColH = lTop.h + gapCm + lBot.h;
    const rightColW = Math.max(rTop.w, rBot.w);
    const rightColH = rTop.h + gapCm + rBot.h;
    const leftCx = -center.w / 2 - gapCm - leftColW / 2;
    const rightCx = center.w / 2 + gapCm + rightColW / 2;

    return placeGroup([
      { cx: leftCx, cy: leftColH / 2 - lTop.h / 2, w: lTop.w, h: lTop.h },
      { cx: leftCx, cy: -leftColH / 2 + lBot.h / 2, w: lBot.w, h: lBot.h },
      { cx: 0, cy: 0, w: center.w, h: center.h },
      { cx: rightCx, cy: rightColH / 2 - rTop.h / 2, w: rTop.w, h: rTop.h },
      { cx: rightCx, cy: -rightColH / 2 + rBot.h / 2, w: rBot.w, h: rBot.h },
    ]);
  }

  if (geometry === 'equilibrio-en-cruz' && n === 5) {
    const [lTop, lBot, center, rTop, rBot] = boxes;
    const leftColW = Math.max(lTop.w, lBot.w);
    const rightColW = Math.max(rTop.w, rBot.w);
    const leftCx = -center.w / 2 - gapCm - leftColW / 2;
    const rightCx = center.w / 2 + gapCm + rightColW / 2;

    return placeGroup([
      { cx: leftCx, cy: center.h / 2 - lTop.h / 2, w: lTop.w, h: lTop.h },
      { cx: leftCx, cy: -center.h / 2 + lBot.h / 2, w: lBot.w, h: lBot.h },
      { cx: 0, cy: 0, w: center.w, h: center.h },
      { cx: rightCx, cy: center.h / 2 - rTop.h / 2, w: rTop.w, h: rTop.h },
      { cx: rightCx, cy: -center.h / 2 + rBot.h / 2, w: rBot.w, h: rBot.h },
    ]);
  }

  // 7. Horizonte Base (alineado por borde inferior)
  if (geometry === 'horizonte-base') {
    return placeGroup(buildRow(boxes, gapCm, 'bottom', 0));
  }

  // 8. Línea Superior (alineado por borde superior)
  if (geometry === 'linea-superior') {
    return placeGroup(buildRow(boxes, gapCm, 'top', 0));
  }

  // 9. Contraste 1+2 (50x70 V izq + 2x 20x30 V apilados der centrados)
  if (geometry === 'contraste-1-2' && n === 3) {
    const [main, rTop, rBot] = boxes;
    const rightW = Math.max(rTop.w, rBot.w);
    const rightH = rTop.h + gapCm + rBot.h;
    const rightCx = main.w / 2 + gapCm + rightW / 2;

    return placeGroup([
      { cx: 0, cy: 0, w: main.w, h: main.h },
      { cx: rightCx, cy: rightH / 2 - rTop.h / 2, w: rTop.w, h: rTop.h },
      { cx: rightCx, cy: -rightH / 2 + rBot.h / 2, w: rBot.w, h: rBot.h },
    ]);
  }

  // 10. Escuadra L ([leftVert 20x30 V, mainHoriz 60x80 H, botLeft 20x30 H, botRight 20x30 H])
  if (geometry === 'escuadra-l' && n === 4) {
    const [leftVert, mainHoriz, botLeft, botRight] = boxes;
    const outerLeft = -gapCm - leftVert.w;
    const botTopY = -mainHoriz.h - gapCm;

    return placeGroup([
      { cx: -gapCm - leftVert.w / 2, cy: -leftVert.h / 2, w: leftVert.w, h: leftVert.h },
      { cx: mainHoriz.w / 2, cy: -mainHoriz.h / 2, w: mainHoriz.w, h: mainHoriz.h },
      { cx: outerLeft + botLeft.w / 2, cy: botTopY - botLeft.h / 2, w: botLeft.w, h: botLeft.h },
      {
        cx: outerLeft + botLeft.w + gapCm + botRight.w / 2,
        cy: botTopY - botRight.h / 2,
        w: botRight.w,
        h: botRight.h,
      },
    ]);
  }

  // 11. Repisa Flotante (alineado abajo, separación compacta + listón de madera)
  if (geometry === 'repisa-flotante') {
    const compactGap = Math.max(2, gapCm * 0.5);
    const raw = buildRow(boxes, compactGap, 'bottom', 0);
    const minL = Math.min(...raw.map((r) => r.cx - r.w / 2));
    const maxR = Math.max(...raw.map((r) => r.cx + r.w / 2));
    const shelfH = 3.5;
    const shelfOverhang = 8;
    const shelf: PlacedRectCm = {
      cx: (minL + maxR) / 2,
      cy: -shelfH / 2,
      w: maxR - minL + shelfOverhang * 2,
      h: shelfH,
    };
    return placeGroup(raw, [], shelf);
  }

  // 12. Bloque Orgánico (6 cuadros en 2 bandas horizontales alrededor del eje y=0)
  if (geometry === 'bloque-organico' && n === 6) {
    const topBand = buildRow(boxes.slice(0, 3), gapCm, 'bottom', gapCm / 2);
    const bottomBand = buildRow(boxes.slice(3, 6), gapCm, 'top', -gapCm / 2);
    return placeGroup([...topBand, ...bottomBand]);
  }

  // 14. Pirámide Inversa (3x arriba + 2x abajo centrados)
  if (geometry === 'piramide-inversa' && n === 5) {
    const topBand = buildRow(boxes.slice(0, 3), gapCm, 'bottom', gapCm / 2);
    const bottomBand = buildRow(boxes.slice(3, 5), gapCm, 'top', -gapCm / 2);
    return placeGroup([...topBand, ...bottomBand]);
  }

  // 15. Muro de Autor (8 cuadros en 2 bandas equilibradas alrededor de y=0)
  if (geometry === 'muro-de-autor' && n === 8) {
    const topBand = buildRow(boxes.slice(0, 4), gapCm, 'bottom', gapCm / 2);
    const bottomBand = buildRow(boxes.slice(4, 8), gapCm, 'top', -gapCm / 2);
    return placeGroup([...topBand, ...bottomBand]);
  }

  // 17. Doble Horizonte (2x arriba + 3x abajo centrados)
  if (geometry === 'doble-horizonte' && n === 5) {
    const topBand = buildRow(boxes.slice(0, 2), gapCm, 'bottom', gapCm / 2);
    const bottomBand = buildRow(boxes.slice(2, 5), gapCm, 'top', -gapCm / 2);
    return placeGroup([...topBand, ...bottomBand]);
  }

  // 18. Ritmo Alterno (1 fila horizontal con onda vertical +6 / -6 cm)
  if (geometry === 'ritmo-alterno') {
    const row = buildRow(boxes, gapCm, 'center', 0).map((r, idx) => ({
      ...r,
      cy: idx % 2 === 0 ? 6 : -6,
    }));
    return placeGroup(row);
  }

  // 3. Grilla 2×2, 4. Grilla Museo 3×2 o grilla automática con 4+ cuadros
  if (
    (geometry === 'grid' || geometry === 'grilla-2x2' || geometry === 'grilla-museo-3x2') &&
    n >= 4
  ) {
    const topCount = Math.ceil(n / 2);
    const topRow = boxes.slice(0, topCount);
    const botRow = boxes.slice(topCount);
    const topMaxH = Math.max(...topRow.map((b) => b.h));
    const botMaxH = Math.max(...botRow.map((b) => b.h));
    const totalH = topMaxH + gapCm + botMaxH;
    const topCy = totalH / 2 - topMaxH / 2;
    const botCy = -totalH / 2 + botMaxH / 2;

    return placeGroup([
      ...buildRow(topRow, gapCm, 'center', topCy),
      ...buildRow(botRow, gapCm, 'center', botCy),
    ]);
  }

  // 1. Díptico Espejo, 2. Tríptico Clásico, 5. Friso Lineal y filas automáticas
  return placeGroup(buildRow(boxes, gapCm, alignBottomEdges ? 'bottom' : 'center', 0));
}

function computeCompositionMetrics(
  frames: BuilderFrameItem[],
  config: WallConfigState,
  activeTemplate: GalleryTemplateSpec | null,
  layoutMode: BuilderLayoutMode,
  userAdjustedHeight: boolean,
): ExtendedWallMetrics {
  if (frames.length === 0) {
    return {
      placedFrames: [],
      objects3d: [],
      floatingShelf: null,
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
      item.orientationOverride || artwork.orientation || 'portrait',
    );
    const unitPrice = calculateItemPrice(item.size, item.finish);
    return { item, artwork, dims, unitPrice };
  });

  const boxes: RectBoxCm[] = resolved.map((r) => ({
    w: r.dims.outerWidthCm,
    h: r.dims.outerHeightCm,
  }));

  const isExactTemplate = Boolean(activeTemplate && activeTemplate.slots.length === frames.length);
  const geometryMode: GalleryGeometryKind | BuilderAutoLayout = isExactTemplate
    ? activeTemplate!.geometry
    : config.autoLayout;

  const roomSpec = NATIVE_ROOM_SPECS[config.environment];
  const hasFurniture = config.showFurniture && roomSpec.heightCm > 0;
  const forceFurnitureAnchor =
    hasFurniture &&
    !userAdjustedHeight &&
    (activeTemplate?.alignBottomToFurniture === true ||
      geometryMode === 'grilla-museo-3x2' ||
      geometryMode === 'bloque-organico' ||
      geometryMode === 'muro-de-autor' ||
      geometryMode === 'piramide-inversa');

  let autoAnchorBottomCm: number | null = forceFurnitureAnchor
    ? roomSpec.heightCm + FURNITURE_CLEARANCE_CM
    : null;

  // Nunca permitir que en modo automático un cuadro pise el borde superior del mueble
  if (hasFurniture && !userAdjustedHeight && autoAnchorBottomCm === null) {
    const testResult = computeGalleryGeometry(
      boxes,
      geometryMode,
      config.widthCm,
      config.hangingHeightCm,
      config.gapCm,
      null,
      isExactTemplate && Boolean(activeTemplate?.alignBottomToFurniture),
    );
    const testMinBottom = Math.min(...testResult.frames.map((f) => f.cy - f.h / 2));
    if (testMinBottom < roomSpec.heightCm + 15) {
      autoAnchorBottomCm = roomSpec.heightCm + FURNITURE_CLEARANCE_CM;
    }
  }

  const autoResult = computeGalleryGeometry(
    boxes,
    geometryMode,
    config.widthCm,
    config.hangingHeightCm,
    config.gapCm,
    autoAnchorBottomCm,
    isExactTemplate && Boolean(activeTemplate?.alignBottomToFurniture),
  );

  const placedFrames: PlacedWallFrame[] = resolved.map((entry, idx) => {
    const fallback = autoResult.frames[idx];
    const cx =
      layoutMode === 'free' && typeof entry.item.xCm === 'number'
        ? roundHalfCm(entry.item.xCm)
        : fallback.cx;
    const cy =
      layoutMode === 'free' && typeof entry.item.yFromFloorCm === 'number'
        ? roundHalfCm(entry.item.yFromFloorCm)
        : fallback.cy;

    return {
      item: {
        ...entry.item,
        xCm: cx,
        yFromFloorCm: cy,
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
      centerXCm: cx,
      centerYFromFloorCm: cy,
      leftCm: roundHalfCm(cx - entry.dims.outerWidthCm / 2),
      rightCm: roundHalfCm(cx + entry.dims.outerWidthCm / 2),
      bottomCm: roundHalfCm(cy - entry.dims.outerHeightCm / 2),
      topCm: roundHalfCm(cy + entry.dims.outerHeightCm / 2),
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

  const furnitureClearanceCm = hasFurniture
    ? Math.round(minBottomCm - roomSpec.heightCm)
    : null;
  const overlapsFurniture = hasFurniture && minBottomCm < roomSpec.heightCm;

  return {
    placedFrames,
    objects3d: layoutMode === 'auto' ? autoResult.objects3d : [],
    floatingShelf: layoutMode === 'auto' ? autoResult.floatingShelf ?? null : null,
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

/** Redondeo exacto del 10% OFF desde 2 cuadros (no acumulable con otros descuentos) */
function computeExactWallPricing(placedFrames: PlacedWallFrame[]) {
  const count = placedFrames.length;
  const subtotal = placedFrames.reduce((sum, f) => sum + f.unitPrice, 0);
  const qualifiesForSet = SET_DISCOUNT_PCT > 0 && count >= 2;
  const setDiscount = qualifiesForSet ? Math.round(subtotal * SET_DISCOUNT_PCT) : 0;
  const finalTotal = subtotal - setDiscount;
  const installmentAmount = Math.round(finalTotal / 3);
  const transferDiscount = Math.round(subtotal * 0.1);
  const transferTotal = qualifiesForSet ? finalTotal : subtotal - transferDiscount;

  return {
    count,
    subtotal,
    qualifiesForSet,
    setDiscountPctLabel: Math.round(SET_DISCOUNT_PCT * 100),
    setDiscount,
    finalTotal,
    installmentAmount,
    transferTotal,
  };
}

function buildTemplateAwareWhatsAppUrl(
  config: WallConfigState,
  metrics: WallCompositionMetrics,
  activeTemplate: GalleryTemplateSpec | null,
  layoutMode: BuilderLayoutMode,
): string {
  const pricing = computeExactWallPricing(metrics.placedFrames);
  const roomSpec = NATIVE_ROOM_SPECS[config.environment];

  const lines: string[] = [
    'Hola José, armé esta propuesta en "Armá tu pared" de FORMATO JP:',
    '',
  ];

  if (activeTemplate) {
    lines.push(
      `Plantilla elegida: ${activeTemplate.name} (${activeTemplate.slots.length} cuadros${
        layoutMode === 'free' ? ' · ajustado en modo libre' : ''
      })`,
    );
  }

  lines.push(
    `Ambiente: ${roomSpec.shortLabel}${
      config.showFurniture ? ` (${roomSpec.label})` : ' (pared libre)'
    }`,
  );
  lines.push(
    `Pared configurada: ${config.widthCm} × ${config.heightCm} cm · Separación: ${config.gapCm} cm`,
  );
  lines.push(
    `Espacio ocupado por la composición: ${Math.round(metrics.compositionWidthCm)} × ${Math.round(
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
      `Descuento por conjunto (${pricing.setDiscountPctLabel}% OFF, no acumulable): -${formatARS(pricing.setDiscount)}`,
    );
  }
  lines.push(`Total estimado: ${formatARS(pricing.finalTotal)}`);
  lines.push(`Referencia en 3 cuotas sin interés: 3 × ${formatARS(pricing.installmentAmount)}`);
  lines.push('');
  lines.push('¿Me confirmás disponibilidad y tiempos de armado para este conjunto?');

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}

/** Miniatura SVG geométrica proporcional al plano real de cada plantilla */
function TemplateSchematicSvg({
  template,
  isActive,
}: {
  template: GalleryTemplateSpec;
  isActive: boolean;
}) {
  const viewW = 140;
  const viewH = 74;

  const schematic = useMemo(() => {
    const boxes: RectBoxCm[] = template.slots.map((slot) => {
      const dims = calculateOuterDimensions(
        slot.size,
        template.defaultFinish,
        slot.preferredOrientation,
      );
      return { w: dims.outerWidthCm, h: dims.outerHeightCm };
    });

    const computed = computeGalleryGeometry(
      boxes,
      template.geometry,
      template.wallWidthCm,
      template.hangingHeightCm,
      template.gapCm,
      template.alignBottomToFurniture ? NATIVE_ROOM_SPECS[template.environment].heightCm + 18 : null,
      Boolean(template.alignBottomToFurniture),
    );

    const allBounds = [
      ...computed.frames.map((p) => ({
        l: p.cx - p.w / 2,
        r: p.cx + p.w / 2,
        b: p.cy - p.h / 2,
        t: p.cy + p.h / 2,
      })),
      ...computed.objects3d.map((o) => ({
        l: o.cx - o.w / 2,
        r: o.cx + o.w / 2,
        b: o.cy - o.h / 2,
        t: o.cy + o.h / 2,
      })),
      ...(computed.floatingShelf
        ? [
            {
              l: computed.floatingShelf.cx - computed.floatingShelf.w / 2,
              r: computed.floatingShelf.cx + computed.floatingShelf.w / 2,
              b: computed.floatingShelf.cy - computed.floatingShelf.h / 2,
              t: computed.floatingShelf.cy + computed.floatingShelf.h / 2,
            },
          ]
        : []),
    ];

    const minL = Math.min(...allBounds.map((x) => x.l));
    const maxR = Math.max(...allBounds.map((x) => x.r));
    const minB = Math.min(...allBounds.map((x) => x.b));
    const maxT = Math.max(...allBounds.map((x) => x.t));
    const compW = Math.max(1, maxR - minL);
    const compH = Math.max(1, maxT - minB);

    const padX = 12;
    const padY = 9;
    const scale = Math.min((viewW - padX * 2) / compW, (viewH - padY * 2) / compH);
    const offsetX = (viewW - compW * scale) / 2;
    const offsetY = (viewH - compH * scale) / 2;

    const mapX = (cm: number) => offsetX + (cm - minL) * scale;
    const mapY = (cm: number) => offsetY + (maxT - cm) * scale;

    const rects = computed.frames.map((p, idx) => ({
      idx,
      x: mapX(p.cx - p.w / 2),
      y: mapY(p.cy + p.h / 2),
      w: p.w * scale,
      h: p.h * scale,
    }));

    const objects3d = computed.objects3d.map((o) => ({
      id: o.id,
      shape: o.shape,
      x: mapX(o.cx - o.w / 2),
      y: mapY(o.cy + o.h / 2),
      w: o.w * scale,
      h: o.h * scale,
    }));

    const shelfRect = computed.floatingShelf
      ? {
          x: mapX(computed.floatingShelf.cx - computed.floatingShelf.w / 2),
          y: mapY(computed.floatingShelf.cy + computed.floatingShelf.h / 2),
          w: computed.floatingShelf.w * scale,
          h: Math.max(2, computed.floatingShelf.h * scale),
        }
      : null;

    return { rects, objects3d, shelfRect };
  }, [template]);

  const frameColor = isActive ? '#7A4B2A' : '#3B2313';

  return (
    <div
      className={`w-full h-[58px] rounded-lg border flex items-center justify-center overflow-hidden transition-colors ${
        isActive
          ? 'bg-alabaster border-algarrobo/45'
          : 'bg-linen/70 border-hairline group-hover:bg-alabaster'
      }`}
    >
      <svg
        viewBox={`0 0 ${viewW} ${viewH}`}
        className="w-full h-full block"
        role="img"
        aria-label={`Diagrama de ${template.name}`}
      >
        {schematic.objects3d.map((o) =>
          o.shape === 'circle' ? (
            <circle
              key={o.id}
              cx={o.x + o.w / 2}
              cy={o.y + o.h / 2}
              r={Math.min(o.w, o.h) / 2}
              fill="#7A4B2A"
              fillOpacity="0.06"
              stroke="#8A5A3B"
              strokeWidth="0.9"
              strokeDasharray="2.5 2"
            />
          ) : (
            <rect
              key={o.id}
              x={o.x}
              y={o.y}
              width={o.w}
              height={o.h}
              rx={o.shape === 'sconce' ? Math.min(o.w, o.h) / 2 : 1.5}
              fill="#7A4B2A"
              fillOpacity="0.06"
              stroke="#8A5A3B"
              strokeWidth="0.9"
              strokeDasharray="2.5 2"
            />
          ),
        )}
        {schematic.rects.map((r) => (
          <g key={r.idx}>
            <rect
              x={r.x}
              y={r.y}
              width={r.w}
              height={r.h}
              rx="1"
              fill={frameColor}
              fillOpacity={isActive ? 0.94 : 0.85}
            />
            <rect
              x={r.x + 1.2}
              y={r.y + 1.2}
              width={Math.max(1, r.w - 2.4)}
              height={Math.max(1, r.h - 2.4)}
              fill="#F8F6F1"
            />
            <rect
              x={r.x + 2.2}
              y={r.y + 2.2}
              width={Math.max(0.5, r.w - 4.4)}
              height={Math.max(0.5, r.h - 4.4)}
              fill={isActive ? '#7A4B2A' : '#44403C'}
              fillOpacity={isActive ? 0.24 : 0.16}
            />
          </g>
        ))}
        {schematic.shelfRect && (
          <rect
            x={schematic.shelfRect.x}
            y={schematic.shelfRect.y}
            width={schematic.shelfRect.w}
            height={schematic.shelfRect.h}
            rx="1"
            fill="#8F633E"
            fillOpacity={isActive ? 0.95 : 0.8}
          />
        )}
      </svg>
    </div>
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
    <div className="space-y-0.5">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="text-[11px] sm:text-xs font-semibold text-ink">{label}</span>
          {hint && <span className="text-[10px] text-muted ml-1">{hint}</span>}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onChange(clamp(value - step, min, max))}
            disabled={value <= min}
            aria-label={`Disminuir ${label}`}
            className="w-6 h-6 rounded-md border border-hairline bg-alabaster hover:bg-linen disabled:opacity-35 text-ink font-semibold text-sm flex items-center justify-center transition-colors cursor-pointer"
          >
            −
          </button>
          <span className="min-w-[48px] text-center text-[11px] sm:text-xs font-semibold text-ink tabular-nums">
            {value} cm
          </span>
          <button
            type="button"
            onClick={() => onChange(clamp(value + step, min, max))}
            disabled={value >= max}
            aria-label={`Aumentar ${label}`}
            className="w-6 h-6 rounded-md border border-hairline bg-alabaster hover:bg-linen disabled:opacity-35 text-ink font-semibold text-sm flex items-center justify-center transition-colors cursor-pointer"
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
        className="w-full accent-algarrobo h-1 bg-hairline rounded-lg cursor-pointer block"
      />
    </div>
  );
}

/** Mini muestra visual que diferencia madera clara, madera oscura, paspartú y lámina sin marco */
function FinishSwatch({ finishId }: { finishId: FinishId }) {
  if (finishId === 'lamina-tubo') {
    return (
      <span
        aria-hidden="true"
        className="w-7 h-8 rounded-[3px] border border-dashed border-ink/40 bg-white flex items-center justify-center shrink-0 p-[3px]"
      >
        <span className="w-full h-full rounded-[1px] bg-gradient-to-br from-[#C8B9A6] via-[#8F7A65] to-[#5C4B3B] block" />
      </span>
    );
  }

  const isSmoked =
    finishId === 'algarrobo-ahumado' || finishId === 'algarrobo-ahumado-sangre';
  const hasPaspartu =
    finishId === 'algarrobo-paspartu' || finishId === 'algarrobo-ahumado';

  return (
    <span
      aria-hidden="true"
      className={`w-7 h-8 rounded-[2px] p-[3px] flex items-center justify-center shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.18)] ${
        isSmoked ? 'wood-smoked' : 'wood-natural'
      }`}
    >
      <span
        className={`w-full h-full flex items-center justify-center overflow-hidden ${
          hasPaspartu ? 'bg-[#F8F6F1] p-[2.5px]' : 'bg-transparent'
        }`}
      >
        <span className="w-full h-full block bg-gradient-to-br from-[#C8B9A6] via-[#8F7A65] to-[#5C4B3B]" />
      </span>
    </span>
  );
}

const FINISH_GRID_ORDER: FinishId[] = [
  'algarrobo-paspartu',
  'algarrobo-sangre',
  'algarrobo-ahumado',
  'algarrobo-ahumado-sangre',
  'lamina-tubo',
];

const COMPACT_FINISH_LABELS: Record<FinishId, string> = {
  'algarrobo-paspartu': 'Claro + pasp.',
  'algarrobo-sangre': 'Claro',
  'algarrobo-ahumado': 'Oscuro + pasp.',
  'algarrobo-ahumado-sangre': 'Oscuro',
  'lamina-tubo': 'Lámina',
};

function CompactFinishSwatch({ finishId }: { finishId: FinishId }) {
  if (finishId === 'lamina-tubo') {
    return (
      <span
        aria-hidden="true"
        className="w-6 h-7 rounded-[2px] border border-dashed border-ink/45 bg-white flex items-center justify-center shrink-0 p-[2px]"
      >
        <span className="w-full h-full rounded-[1px] bg-gradient-to-br from-[#C8B9A6] via-[#8F7A65] to-[#5C4B3B] block" />
      </span>
    );
  }

  const isSmoked =
    finishId === 'algarrobo-ahumado' || finishId === 'algarrobo-ahumado-sangre';
  const hasPaspartu =
    finishId === 'algarrobo-paspartu' || finishId === 'algarrobo-ahumado';

  return (
    <span
      aria-hidden="true"
      className={`w-6 h-7 rounded-[2px] p-[2.5px] flex items-center justify-center shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.18)] ${
        isSmoked ? 'wood-smoked' : 'wood-natural'
      }`}
    >
      <span
        className={`w-full h-full flex items-center justify-center overflow-hidden ${
          hasPaspartu ? 'bg-[#F8F6F1] p-[2px]' : 'bg-transparent'
        }`}
      >
        <span className="w-full h-full block bg-gradient-to-br from-[#C8B9A6] via-[#8F7A65] to-[#5C4B3B]" />
      </span>
    </span>
  );
}

function CompactFinishRow({
  selectedFinish,
  onSelect,
  testIdPrefix,
}: {
  selectedFinish: FinishId | null;
  onSelect: (finishId: FinishId) => void;
  testIdPrefix?: string;
}) {
  const ordered = FINISH_GRID_ORDER.map((id) =>
    FINISH_OPTIONS.find((f) => f.id === id),
  ).filter((f): f is NonNullable<typeof f> => Boolean(f));

  return (
    <div className="grid grid-cols-5 gap-1">
      {ordered.map((fin) => {
        const active = selectedFinish === fin.id;
        return (
          <button
            key={fin.id}
            type="button"
            data-testid={testIdPrefix ? `${testIdPrefix}-${fin.id}` : undefined}
            aria-label={fin.name}
            aria-pressed={active}
            title={fin.name}
            onClick={() => onSelect(fin.id)}
            className={`min-w-0 px-0.5 py-1.5 rounded-lg flex flex-col items-center justify-start gap-1 transition-all cursor-pointer ${
              active
                ? 'border-[1.5px] border-ink bg-linen text-ink shadow-2xs'
                : 'border border-hairline bg-alabaster hover:border-ink/40 hover:bg-linen/40 text-ink/85'
            }`}
          >
            <CompactFinishSwatch finishId={fin.id} />
            <span
              className={`text-[9.5px] sm:text-[10px] leading-[1.15] text-center tracking-[-0.01em] line-clamp-2 ${
                active ? 'font-semibold text-ink' : 'font-medium text-muted'
              }`}
            >
              {COMPACT_FINISH_LABELS[fin.id]}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function FinishOptionGrid({
  selectedFinish,
  onSelect,
  testIdPrefix,
}: {
  selectedFinish: FinishId | null;
  onSelect: (finishId: FinishId) => void;
  testIdPrefix?: string;
}) {
  const ordered = FINISH_GRID_ORDER.map((id) =>
    FINISH_OPTIONS.find((f) => f.id === id),
  ).filter((f): f is NonNullable<typeof f> => Boolean(f));

  return (
    <div className="grid grid-cols-2 gap-1.5">
      {ordered.map((fin) => {
        const active = selectedFinish === fin.id;
        const isLamina = fin.id === 'lamina-tubo';
        return (
          <button
            key={fin.id}
            type="button"
            data-testid={testIdPrefix ? `${testIdPrefix}-${fin.id}` : undefined}
            aria-pressed={active}
            onClick={() => onSelect(fin.id)}
            className={`min-h-[42px] h-full px-2 py-1.5 rounded-lg text-left transition-all flex items-center gap-1.5 cursor-pointer ${
              isLamina ? 'col-span-2' : ''
            } ${
              active
                ? 'border-[1.5px] border-ink bg-linen text-ink shadow-2xs'
                : 'border border-hairline bg-alabaster hover:border-ink/40 hover:bg-linen/35 text-ink'
            }`}
          >
            <FinishSwatch finishId={fin.id} />
            <div className="min-w-0 flex-1">
              <p
                className={`text-[11px] sm:text-xs leading-tight line-clamp-2 ${
                  active ? 'font-semibold text-ink' : 'font-medium text-ink/90'
                }`}
              >
                {fin.name}
              </p>
              {isLamina && (
                <p className="text-[10px] text-muted leading-tight truncate">
                  Sin marco · Ideal para envíos largos
                </p>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}

export function WallBuilderView({
  seed,
  onConsumeSeed,
  onAddManyToCart,
  onShowToast,
}: WallBuilderViewProps) {
  const initialTemplate = GALLERY_TEMPLATES[0];

  const [config, setConfig] = useState<WallConfigState>(() =>
    createInitialConfig(initialTemplate),
  );
  const [wallColorHex, setWallColorHex] = useState<string>(DEFAULT_WALL_COLOR_HEX);
  const [preferredFinish, setPreferredFinish] = useState<FinishId | null>(null);
  const [layoutMode, setLayoutMode] = useState<BuilderLayoutMode>('auto');
  const [userAdjustedHeight, setUserAdjustedHeight] = useState<boolean>(false);
  const [userAdjustedWall, setUserAdjustedWall] = useState<boolean>(false);
  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(initialTemplate.id);
  const [frames, setFrames] = useState<BuilderFrameItem[]>(() =>
    buildFramesFromTemplate(initialTemplate),
  );
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [isFullscreenOpen, setIsFullscreenOpen] = useState<boolean>(false);
  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false);
  const [showHintBar, setShowHintBar] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('fjp_wall_hint_dismissed') !== '1';
    } catch {
      return true;
    }
  });
  const [hasChanges, setHasChanges] = useState<boolean>(false);

  const dismissHintBar = () => {
    setShowHintBar(false);
    try {
      sessionStorage.setItem('fjp_wall_hint_dismissed', '1');
    } catch {
      // ignore storage errors
    }
  };

  const [activeTab, setActiveTab] = useState<BuilderPanelTab>('diseno');
  const [finishScope, setFinishScope] = useState<'all' | 'single'>('all');

  const [pickerState, setPickerState] = useState<PickerModalState | null>(null);
  const [pickerSeries, setPickerSeries] = useState<PickerSeriesFilter>('todas');
  const [pickerOrientation, setPickerOrientation] =
    useState<PickerOrientationFilter>('todas');
  const [pickerQuery, setPickerQuery] = useState<string>('');

  const [draggingUid, setDraggingUid] = useState<string | null>(null);
  const [swapSourceUid, setSwapSourceUid] = useState<string | null>(null);
  const [swapHoverUid, setSwapHoverUid] = useState<string | null>(null);
  const [snapGuides, setSnapGuides] = useState<SnapGuides>({ xCm: [], yCm: [] });
  const dragRef = useRef<DragState | null>(null);
  const swapHoverUidRef = useRef<string | null>(null);
  const suppressNextClickRef = useRef<boolean>(false);

  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const stageCanvasRef = useRef<HTMLDivElement | null>(null);
  const fullscreenCanvasRef = useRef<HTMLDivElement | null>(null);
  const fullscreenContainerRef = useRef<HTMLDivElement | null>(null);
  const inlineEditorRef = useRef<HTMLDivElement | null>(null);
  const templatesStripRef = useRef<HTMLDivElement | null>(null);
  const stripDragRef = useRef<{
    pointerId: number;
    startX: number;
    startScrollLeft: number;
    moved: boolean;
  } | null>(null);
  const suppressStripClickRef = useRef<boolean>(false);
  const [stripScroll, setStripScroll] = useState<{
    canLeft: boolean;
    canRight: boolean;
    progress: number;
    thumbPct: number;
  }>({ canLeft: false, canRight: true, progress: 0, thumbPct: 35 });
  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({
    width: 840,
    height: 540,
  });
  const [fullscreenSize, setFullscreenSize] = useState<{ width: number; height: number }>({
    width: 960,
    height: 640,
  });
  const [isNarrowViewport, setIsNarrowViewport] = useState<boolean>(false);

  // Precarga cuando el usuario llega desde la ficha de una obra (individual o dupla)
  useEffect(() => {
    if (!seed || seed.artworks.length === 0) return;

    const stamp = Date.now();
    const loadedFrames: BuilderFrameItem[] = seed.artworks
      .slice(0, MAX_WALL_FRAMES)
      .map((entry, idx) => ({
        uid: `seed-${stamp}-${idx}`,
        artworkId: entry.artworkId,
        size: entry.size,
        finish: entry.finish,
      }));

    setFrames(loadedFrames);
    setActiveTemplateId(null);
    setLayoutMode('auto');
    setUserAdjustedHeight(false);
    setSelectedUid(loadedFrames[0]?.uid ?? null);
    setConfig({
      widthCm: 280,
      heightCm: 250,
      hangingHeightCm: 145,
      gapCm: 5,
      environment: 'living-claro',
      showFurniture: true,
      autoLayout:
        seed.presetHint === 'single' || seed.presetHint === 'diptych'
          ? 'row'
          : loadedFrames.length >= 4
            ? 'grid'
            : 'row',
    });
    onConsumeSeed?.();
  }, [seed, onConsumeSeed]);

  // Medir contenedor disponible (adaptativo móvil/tablet/PC) para mantener escala exacta en cm
  useLayoutEffect(() => {
    const el = stageContainerRef.current;
    if (!el) return;

    const updateMetrics = () => {
      if (el.clientWidth > 0 && el.clientHeight > 0) {
        setStageSize({ width: el.clientWidth, height: el.clientHeight });
      }
      if (typeof window !== 'undefined') {
        setIsNarrowViewport(window.innerWidth < 1024);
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

  // Bloquear scroll externo (html/body) en móvil/tablet y siempre que haya un modal abierto (incl. "Cambiar obra")
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const overlayOpen = Boolean(pickerState) || isFullscreenOpen || isHelpOpen;

    const applyLock = () => {
      if (overlayOpen || window.innerWidth < 1024) {
        html.style.overflow = 'hidden';
        body.style.overflow = 'hidden';
      } else {
        html.style.overflow = prevHtmlOverflow;
        body.style.overflow = prevBodyOverflow;
      }
    };

    applyLock();
    window.addEventListener('resize', applyLock);
    return () => {
      window.removeEventListener('resize', applyLock);
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
    };
  }, [pickerState, isFullscreenOpen, isHelpOpen]);

  // Medir contenedor de vista en grande para respetar escala real sin deformar
  useLayoutEffect(() => {
    if (!isFullscreenOpen) return;
    const el = fullscreenContainerRef.current;
    if (!el) return;

    const updateFs = () => {
      if (el.clientWidth > 0 && el.clientHeight > 0) {
        setFullscreenSize({ width: el.clientWidth, height: el.clientHeight });
      }
    };

    updateFs();
    const rafId = requestAnimationFrame(updateFs);
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateFs) : null;
    observer?.observe(el);
    window.addEventListener('resize', updateFs);

    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('resize', updateFs);
    };
  }, [isFullscreenOpen]);

  // Sincronizar estado visual de desplazamiento en la tira de plantillas
  const updateStripScrollState = () => {
    const el = templatesStripRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const thumbPct =
      el.scrollWidth > 0 ? Math.min(100, Math.max(20, (el.clientWidth / el.scrollWidth) * 100)) : 100;
    setStripScroll({
      canLeft: el.scrollLeft > 4,
      canRight: maxScroll - el.scrollLeft > 4,
      progress: maxScroll > 0 ? Math.min(1, Math.max(0, el.scrollLeft / maxScroll)) : 0,
      thumbPct,
    });
  };

  useEffect(() => {
    if (activeTab !== 'diseno') return;
    const el = templatesStripRef.current;
    if (!el) return;

    updateStripScrollState();
    const rafId = requestAnimationFrame(updateStripScrollState);
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateStripScrollState) : null;
    observer?.observe(el);
    el.addEventListener('scroll', updateStripScrollState, { passive: true });
    window.addEventListener('resize', updateStripScrollState);

    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
      el.removeEventListener('scroll', updateStripScrollState);
      window.removeEventListener('resize', updateStripScrollState);
    };
  }, [activeTab]);

  // Cerrar selector de obras, vista en grande, guía o modo intercambio con Escape
  useEffect(() => {
    if (!pickerState && !isFullscreenOpen && !isHelpOpen && !swapSourceUid) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (pickerState) {
          setPickerState(null);
        } else if (isHelpOpen) {
          setIsHelpOpen(false);
        } else if (isFullscreenOpen) {
          setIsFullscreenOpen(false);
        } else if (swapSourceUid) {
          setSwapSourceUid(null);
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [pickerState, isFullscreenOpen, isHelpOpen, swapSourceUid]);

  const activeTemplate = useMemo(
    () => getGalleryTemplateById(activeTemplateId),
    [activeTemplateId],
  );

  const metrics = useMemo(
    () =>
      computeCompositionMetrics(
        frames,
        config,
        activeTemplate,
        layoutMode,
        userAdjustedHeight,
      ),
    [frames, config, activeTemplate, layoutMode, userAdjustedHeight],
  );

  const pricing = useMemo(
    () => computeExactWallPricing(metrics.placedFrames),
    [metrics.placedFrames],
  );

  const activePhotoSceneId = resolveWallPhotoSceneId(config.environment, config.showFurniture);
  const activePhotoScene = WALL_PHOTO_SCENES[activePhotoSceneId];
  const activeWallPreset = useMemo(
    () =>
      WALL_COLOR_PRESETS.find(
        (preset) => preset.hex.toLowerCase() === wallColorHex.toLowerCase(),
      ) ?? null,
    [wallColorHex],
  );
  const effectiveIsDark = useMemo(() => isWallColorDark(wallColorHex), [wallColorHex]);
  const photoWallTint = useMemo(
    () => computePhotoWallTint(wallColorHex, effectiveIsDark),
    [wallColorHex, effectiveIsDark],
  );
  const effectiveFrameShadow = effectiveIsDark
    ? activePhotoScene.frameShadowDark
    : activePhotoScene.frameShadowLight;

  const lastAutoOffsetRef = useRef<{ sceneId: WallPhotoSceneId; offsetYCm: number }>({
    sceneId: activePhotoSceneId,
    offsetYCm: 0,
  });

  // Escala real 1:1 acoplada exactamente al encuadre 4:3 de la foto real del ambiente
  const computeWallView = (targetW: number, targetH: number) => {
    const rawW = Math.max(200, targetW);
    const rawH = Math.max(150, targetH);
    const fitScale = Math.min(rawW / PHOTO_NATIVE_ASPECT, rawH);
    const boxWidthPx = fitScale * PHOTO_NATIVE_ASPECT;
    const boxHeightPx = fitScale;

    const viewWidthCm = activePhotoScene.frameWidthCm;
    const viewHeightCm = activePhotoScene.frameHeightCm;
    const scalePxPerCm = boxWidthPx / viewWidthCm;

    const safeTopCm = viewHeightCm * (1 - activePhotoScene.safeTopPct / 100);
    const safeBottomCm = viewHeightCm * (1 - activePhotoScene.safeBottomPct / 100);
    const safeCenterYCm = (safeTopCm + safeBottomCm) / 2;

    const baseHangingY = activeTemplate?.hangingHeightCm ?? 145;
    const userHeightDelta = userAdjustedHeight ? config.hangingHeightCm - baseHangingY : 0;

    let originOffsetYCm: number;
    if (layoutMode === 'auto' && metrics.placedFrames.length > 0) {
      const compCenterY = (metrics.minBottomCm + metrics.maxTopCm) / 2;
      originOffsetYCm = safeCenterYCm - compCenterY + userHeightDelta;
      // Garantizar aire limpio sobre el respaldo del mueble cuando la plantilla es muy alta
      if (metrics.minBottomCm + originOffsetYCm < safeBottomCm + 2) {
        originOffsetYCm = safeBottomCm + 2 - metrics.minBottomCm;
      }
      if (metrics.maxTopCm + originOffsetYCm > viewHeightCm - 3) {
        originOffsetYCm = viewHeightCm - 3 - metrics.maxTopCm;
      }
      lastAutoOffsetRef.current = {
        sceneId: activePhotoSceneId,
        offsetYCm: originOffsetYCm,
      };
    } else if (lastAutoOffsetRef.current.sceneId === activePhotoSceneId) {
      originOffsetYCm = lastAutoOffsetRef.current.offsetYCm;
    } else {
      originOffsetYCm = safeCenterYCm - baseHangingY + userHeightDelta;
      lastAutoOffsetRef.current = {
        sceneId: activePhotoSceneId,
        offsetYCm: originOffsetYCm,
      };
    }

    const leftCm =
      config.widthCm / 2 - viewWidthCm * (activePhotoScene.centerXPct / 100);
    const topCm = viewHeightCm - originOffsetYCm;

    return {
      scalePxPerCm,
      leftCm,
      widthCm: viewWidthCm,
      bottomCm: -originOffsetYCm,
      heightCm: viewHeightCm,
      topCm,
      boxWidthPx,
      boxHeightPx,
    };
  };

  const wallView = useMemo(
    () => computeWallView(stageSize.width, stageSize.height),
    [
      stageSize.width,
      stageSize.height,
      activePhotoScene,
      activePhotoSceneId,
      activeTemplate?.hangingHeightCm,
      config.widthCm,
      config.hangingHeightCm,
      userAdjustedHeight,
      layoutMode,
      metrics.placedFrames.length,
      metrics.minBottomCm,
      metrics.maxTopCm,
    ],
  );

  const fullscreenWallView = useMemo(
    () =>
      isFullscreenOpen
        ? computeWallView(fullscreenSize.width, fullscreenSize.height)
        : wallView,
    [isFullscreenOpen, fullscreenSize.width, fullscreenSize.height, wallView],
  );

  const pxPerCm = wallView.scalePxPerCm;

  const selectedPlacedFrame: PlacedWallFrame | null = useMemo(
    () =>
      metrics.placedFrames.find((pf) => pf.item.uid === selectedUid) ??
      metrics.placedFrames[0] ??
      null,
    [metrics.placedFrames, selectedUid],
  );

  const handleSetLayoutMode = (nextMode: BuilderLayoutMode) => {
    if (nextMode === layoutMode) return;
    if (nextMode === 'free') {
      const posByUid = new Map(
        metrics.placedFrames.map((pf) => [
          pf.item.uid,
          { xCm: pf.centerXCm, yFromFloorCm: pf.centerYFromFloorCm },
        ]),
      );
      setFrames((prev) =>
        prev.map((item) => {
          const pos = posByUid.get(item.uid);
          return pos ? { ...item, xCm: pos.xCm, yFromFloorCm: pos.yFromFloorCm } : item;
        }),
      );
      setLayoutMode('free');
      setHasChanges(true);
      setSwapSourceUid(null);
      setSwapHoverUid(null);
      swapHoverUidRef.current = null;
      if (!selectedUid && metrics.placedFrames[0]) {
        setSelectedUid(metrics.placedFrames[0].item.uid);
      }
      onShowToast?.('Modo libre: arrastrá cada cuadro');
    } else {
      setLayoutMode('auto');
      setSnapGuides({ xCm: [], yCm: [] });
      setDraggingUid(null);
      setSwapSourceUid(null);
      setSwapHoverUid(null);
      swapHoverUidRef.current = null;
      dragRef.current = null;
      setFrames((prev) => prev.map(({ xCm: _x, yFromFloorCm: _y, ...rest }) => rest));
    }
  };

  const handleApplyTemplate = (template: GalleryTemplateSpec) => {
    const chosenFinish = preferredFinish || template.defaultFinish;
    setFrames(buildFramesFromTemplate(template, chosenFinish));
    setActiveTemplateId(template.id);
    setLayoutMode('auto');
    setUserAdjustedHeight(false);
    setUserAdjustedWall(false);
    setHasChanges(false);
    setSelectedUid(null);
    setSnapGuides({ xCm: [], yCm: [] });
    setDraggingUid(null);
    setSwapSourceUid(null);
    setSwapHoverUid(null);
    swapHoverUidRef.current = null;
    dragRef.current = null;
    // Mantiene el ambiente y el mueble elegidos por el cliente; solo expande la pared si la plantilla no entraría.
    setConfig((prev) => {
      const { minWidthCm, minHeightCm } = getMinimumWallForTemplate(
        template,
        chosenFinish,
        prev.showFurniture,
        prev.environment,
      );
      return {
        ...prev,
        widthCm: Math.max(prev.widthCm, minWidthCm),
        heightCm: Math.max(prev.heightCm, minHeightCm),
        hangingHeightCm: template.hangingHeightCm,
        gapCm: template.gapCm,
        autoLayout:
          template.geometry === 'grilla-2x2' || template.geometry === 'grilla-museo-3x2'
            ? 'grid'
            : 'row',
      };
    });
  };

  const handleApplyFinishToAll = (finishId: FinishId) => {
    setPreferredFinish(finishId);
    setHasChanges(true);
    setFrames((prev) => prev.map((item) => ({ ...item, finish: finishId })));
  };

  const handleResetTemplate = () => {
    const target = activeTemplate || initialTemplate;
    const chosenFinish = target.defaultFinish;
    setPreferredFinish(null);
    setLayoutMode('auto');
    setUserAdjustedHeight(false);
    setUserAdjustedWall(false);
    setHasChanges(false);
    setSnapGuides({ xCm: [], yCm: [] });
    setDraggingUid(null);
    dragRef.current = null;
    setConfig((prev) => {
      const { minWidthCm, minHeightCm } = getMinimumWallForTemplate(
        target,
        chosenFinish,
        prev.showFurniture,
        prev.environment,
      );
      return {
        ...prev,
        widthCm: Math.max(DEFAULT_SCENARIO.wallWidthCm, minWidthCm),
        heightCm: Math.max(DEFAULT_SCENARIO.wallHeightCm, minHeightCm),
        hangingHeightCm: target.hangingHeightCm,
        gapCm: target.gapCm,
        autoLayout:
          target.geometry === 'grilla-2x2' || target.geometry === 'grilla-museo-3x2'
            ? 'grid'
            : 'row',
      };
    });
    setActiveTemplateId(target.id);
    setFrames(buildFramesFromTemplate(target, chosenFinish));
    setSelectedUid(null);
    setSwapSourceUid(null);
    setSwapHoverUid(null);
    swapHoverUidRef.current = null;
  };

  const swapFrameArtworks = (uidA: string, uidB: string) => {
    if (uidA === uidB) return;
    setHasChanges(true);
    setFrames((prev) => {
      const idxA = prev.findIndex((f) => f.uid === uidA);
      const idxB = prev.findIndex((f) => f.uid === uidB);
      if (idxA < 0 || idxB < 0) return prev;
      const copy = [...prev];
      const artA = copy[idxA].artworkId;
      const artB = copy[idxB].artworkId;
      copy[idxA] = { ...copy[idxA], artworkId: artB };
      copy[idxB] = { ...copy[idxB], artworkId: artA };
      return copy;
    });
  };

  const handleSelectFrame = (uid: string, scrollToEditor = false) => {
    if (showHintBar) {
      dismissHintBar();
    }
    if (swapSourceUid) {
      if (swapSourceUid !== uid) {
        swapFrameArtworks(swapSourceUid, uid);
      }
      setSwapSourceUid(null);
      setSelectedUid(uid);
      return;
    }
    setSelectedUid(uid);
    if (scrollToEditor) {
      setActiveTab('diseno');
      if (isNarrowViewport && inlineEditorRef.current) {
        window.requestAnimationFrame(() => {
          inlineEditorRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
          });
        });
      }
    }
  };

  // Arrastre directo con puntero: en modo libre mueve el cuadro con fluidez; en plantilla intercambia la foto entre cuadros
  const handleFramePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    pf: PlacedWallFrame,
    isFullscreen: boolean,
    activeView: {
      scalePxPerCm: number;
      leftCm: number;
      topCm: number;
      widthCm: number;
      heightCm: number;
    },
  ) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const isSwapMode = layoutMode === 'auto';
    if (isSwapMode && (metrics.placedFrames.length < 2 || swapSourceUid)) return;

    e.stopPropagation();
    if (!isSwapMode && e.cancelable) {
      e.preventDefault();
    }
    if (!isSwapMode || e.pointerType === 'mouse') {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Fallback para navegadores táctiles que no permiten pointer capture
      }
    }
    setDraggingUid(isSwapMode ? null : pf.item.uid);
    suppressNextClickRef.current = false;

    dragRef.current = {
      mode: isSwapMode ? 'swap' : 'move',
      uid: pf.item.uid,
      pointerId: e.pointerId,
      pointerType: e.pointerType,
      isFullscreen,
      scalePxPerCm: activeView.scalePxPerCm,
      viewLeftCm: activeView.leftCm,
      viewTopCm: activeView.topCm,
      viewWidthCm: activeView.widthCm,
      viewHeightCm: activeView.heightCm,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startXCm: pf.centerXCm,
      startYCm: pf.centerYFromFloorCm,
      outerWidthCm: pf.outerWidthCm,
      outerHeightCm: pf.outerHeightCm,
      moved: false,
    };
    if (!isSwapMode) {
      setSelectedUid(pf.item.uid);
    }
  };

  const handleFramePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const activeScale = drag?.scalePxPerCm || pxPerCm;
    if (!drag || drag.pointerId !== e.pointerId || activeScale <= 0) return;

    const dxPx = e.clientX - drag.startClientX;
    const dyPx = e.clientY - drag.startClientY;

    if (drag.mode === 'swap') {
      if (!drag.moved && Math.hypot(dxPx, dyPx) < 6) return;
      if (!drag.moved) {
        drag.moved = true;
        suppressNextClickRef.current = true;
        setDraggingUid(drag.uid);
        try {
          if (!e.currentTarget.hasPointerCapture?.(e.pointerId)) {
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        } catch {
          // Pointer capture fallback on older touch engines
        }
      }
      const canvasEl = drag.isFullscreen ? fullscreenCanvasRef.current : stageCanvasRef.current;
      const rect = canvasEl?.getBoundingClientRect();
      if (!rect || rect.width === 0 || rect.height === 0) return;
      const xCm = drag.viewLeftCm + ((e.clientX - rect.left) / rect.width) * drag.viewWidthCm;
      const yCm = drag.viewTopCm - ((e.clientY - rect.top) / rect.height) * drag.viewHeightCm;
      const hit = metrics.placedFrames.find(
        (f) =>
          f.item.uid !== drag.uid &&
          xCm >= f.leftCm &&
          xCm <= f.rightCm &&
          yCm >= f.bottomCm &&
          yCm <= f.topCm,
      );
      const nextHover = hit ? hit.item.uid : null;
      if (nextHover !== swapHoverUidRef.current) {
        swapHoverUidRef.current = nextHover;
        setSwapHoverUid(nextHover);
      }
      return;
    }

    if (e.cancelable) {
      e.preventDefault();
    }
    if (!drag.moved && Math.hypot(dxPx, dyPx) < 2) return;
    drag.moved = true;
    suppressNextClickRef.current = true;

    const halfW = drag.outerWidthCm / 2;
    const halfH = drag.outerHeightCm / 2;
    const minCx = Math.min(halfW, config.widthCm / 2);
    const maxCx = Math.max(config.widthCm - halfW, config.widthCm / 2);
    const minCy = Math.min(halfH, config.heightCm / 2);
    const maxCy = Math.max(config.heightCm - halfH, config.heightCm / 2);

    let nextCx = clamp(drag.startXCm + dxPx / activeScale, minCx, maxCx);
    let nextCy = clamp(drag.startYCm - dyPx / activeScale, minCy, maxCy);

    // Guías magnéticas (más suaves en táctil para no sentirse trabado al arrastrar)
    const snapThreshold = drag.pointerType === 'touch' ? 1.5 : SNAP_THRESHOLD_CM;
    const otherFrames = metrics.placedFrames.filter((f) => f.item.uid !== drag.uid);
    const xTargets: Array<{ targetCx: number; guideCm: number }> = [
      { targetCx: config.widthCm / 2, guideCm: config.widthCm / 2 },
    ];
    const yTargets: Array<{ targetCy: number; guideCm: number }> = [
      { targetCy: config.heightCm / 2, guideCm: config.heightCm / 2 },
      { targetCy: config.hangingHeightCm, guideCm: config.hangingHeightCm },
    ];

    for (const other of otherFrames) {
      xTargets.push(
        { targetCx: other.centerXCm, guideCm: other.centerXCm },
        { targetCx: other.leftCm + halfW, guideCm: other.leftCm },
        { targetCx: other.rightCm - halfW, guideCm: other.rightCm },
      );
      yTargets.push(
        { targetCy: other.centerYFromFloorCm, guideCm: other.centerYFromFloorCm },
        { targetCy: other.topCm - halfH, guideCm: other.topCm },
        { targetCy: other.bottomCm + halfH, guideCm: other.bottomCm },
      );
    }

    let bestXDist = snapThreshold;
    let snappedXGuide: number | null = null;
    for (const candidate of xTargets) {
      const dist = Math.abs(nextCx - candidate.targetCx);
      if (dist <= bestXDist && candidate.targetCx >= minCx && candidate.targetCx <= maxCx) {
        bestXDist = dist;
        nextCx = candidate.targetCx;
        snappedXGuide = candidate.guideCm;
      }
    }

    let bestYDist = snapThreshold;
    let snappedYGuide: number | null = null;
    for (const candidate of yTargets) {
      const dist = Math.abs(nextCy - candidate.targetCy);
      if (dist <= bestYDist && candidate.targetCy >= minCy && candidate.targetCy <= maxCy) {
        bestYDist = dist;
        nextCy = candidate.targetCy;
        snappedYGuide = candidate.guideCm;
      }
    }

    setSnapGuides({
      xCm: snappedXGuide !== null ? [roundHalfCm(snappedXGuide)] : [],
      yCm: snappedYGuide !== null ? [roundHalfCm(snappedYGuide)] : [],
    });

    const smoothCx = Math.round(nextCx * 10) / 10;
    const smoothCy = Math.round(nextCy * 10) / 10;
    setFrames((prev) =>
      prev.map((item) =>
        item.uid === drag.uid ? { ...item, xCm: smoothCx, yFromFloorCm: smoothCy } : item,
      ),
    );
  };

  const handleFramePointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    try {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors when pointer was already lost
    }
    if (drag.mode === 'swap' && drag.moved && swapHoverUidRef.current) {
      const targetUid = swapHoverUidRef.current;
      swapFrameArtworks(drag.uid, targetUid);
      setSelectedUid(targetUid);
    }
    dragRef.current = null;
    swapHoverUidRef.current = null;
    setSwapHoverUid(null);
    setDraggingUid(null);
    setSnapGuides({ xCm: [], yCm: [] });
  };

  // Bloquear touchmove nativo del navegador sobre la pared mientras se está en Mover libre o arrastrando
  useEffect(() => {
    const preventNativeTouchScroll = (e: TouchEvent) => {
      if (dragRef.current && (dragRef.current.mode === 'move' || dragRef.current.moved)) {
        if (e.cancelable) e.preventDefault();
      }
    };

    const stageEl = stageCanvasRef.current;
    const fsEl = fullscreenCanvasRef.current;
    stageEl?.addEventListener('touchmove', preventNativeTouchScroll, { passive: false });
    fsEl?.addEventListener('touchmove', preventNativeTouchScroll, { passive: false });
    return () => {
      stageEl?.removeEventListener('touchmove', preventNativeTouchScroll);
      fsEl?.removeEventListener('touchmove', preventNativeTouchScroll);
    };
  }, [isFullscreenOpen, layoutMode]);

  // Ajuste fino en pasos de 2 cm y centrado rápido
  const handleNudgeSelectedFrame = (dxCm: number, dyCm: number) => {
    if (!selectedPlacedFrame) return;
    const halfW = selectedPlacedFrame.outerWidthCm / 2;
    const halfH = selectedPlacedFrame.outerHeightCm / 2;
    const minCx = Math.min(halfW, config.widthCm / 2);
    const maxCx = Math.max(config.widthCm - halfW, config.widthCm / 2);
    const minCy = Math.min(halfH, config.heightCm / 2);
    const maxCy = Math.max(config.heightCm - halfH, config.heightCm / 2);

    const nextCx = roundHalfCm(clamp(selectedPlacedFrame.centerXCm + dxCm, minCx, maxCx));
    const nextCy = roundHalfCm(clamp(selectedPlacedFrame.centerYFromFloorCm + dyCm, minCy, maxCy));

    if (layoutMode !== 'free') {
      const posByUid = new Map(
        metrics.placedFrames.map((pf) => [
          pf.item.uid,
          { xCm: pf.centerXCm, yFromFloorCm: pf.centerYFromFloorCm },
        ]),
      );
      setLayoutMode('free');
      setHasChanges(true);
      setFrames((prev) =>
        prev.map((item) => {
          if (item.uid === selectedPlacedFrame.item.uid) {
            return { ...item, xCm: nextCx, yFromFloorCm: nextCy };
          }
          const pos = posByUid.get(item.uid);
          return pos ? { ...item, xCm: pos.xCm, yFromFloorCm: pos.yFromFloorCm } : item;
        }),
      );
      return;
    }

    setHasChanges(true);
    setFrames((prev) =>
      prev.map((item) =>
        item.uid === selectedPlacedFrame.item.uid
          ? { ...item, xCm: nextCx, yFromFloorCm: nextCy }
          : item,
      ),
    );
  };

  const handleCenterSelectedFrame = () => {
    if (!selectedPlacedFrame) return;
    const roomSpec = NATIVE_ROOM_SPECS[config.environment];
    const targetCx = roundHalfCm(config.widthCm / 2);
    const targetCy = roundHalfCm(
      config.showFurniture
        ? Math.min(
            config.heightCm - selectedPlacedFrame.outerHeightCm / 2,
            roomSpec.heightCm + FURNITURE_CLEARANCE_CM + selectedPlacedFrame.outerHeightCm / 2,
          )
        : config.hangingHeightCm,
    );

    setHasChanges(true);
    setFrames((prev) =>
      prev.map((item) =>
        item.uid === selectedPlacedFrame.item.uid
          ? { ...item, xCm: targetCx, yFromFloorCm: targetCy }
          : item,
      ),
    );
    onShowToast?.('Cuadro centrado en la pared');
  };

  const openAddPicker = () => {
    if (frames.length >= MAX_WALL_FRAMES) {
      onShowToast?.(`Máximo ${MAX_WALL_FRAMES} cuadros por pared`);
      return;
    }
    const defaultArt = CATALOG[frames.length % CATALOG.length] || CATALOG[0];
    const inheritedSize: SizeKey = selectedPlacedFrame?.item.size ?? '40x60';
    const inheritedFinish: FinishId =
      selectedPlacedFrame?.item.finish ?? frames[0]?.finish ?? 'algarrobo-paspartu';
    setPickerSeries('todas');
    setPickerOrientation('todas');
    setPickerQuery('');
    setPickerState({
      mode: 'add',
      artworkId: defaultArt.id,
      size: getPreferredSizeForArtwork(defaultArt, inheritedSize),
      finish: inheritedFinish,
    });
  };

  const openReplacePicker = (pf: PlacedWallFrame) => {
    setPickerSeries('todas');
    setPickerOrientation('todas');
    setPickerQuery('');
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
            ? {
                ...item,
                artworkId: art.id,
                size: validSize,
                finish: pickerState.finish,
                orientationOverride: undefined,
              }
            : item,
        ),
      );
      setHasChanges(true);
      setSelectedUid(pickerState.targetUid);
      setPickerState(null);
      return;
    }

    if (frames.length >= MAX_WALL_FRAMES) {
      onShowToast?.(`Máximo ${MAX_WALL_FRAMES} cuadros por pared`);
      setPickerState(null);
      return;
    }

    const newUid = `wf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const nextItem: BuilderFrameItem = {
      uid: newUid,
      artworkId: art.id,
      size: validSize,
      finish: pickerState.finish,
      ...(layoutMode === 'free'
        ? { xCm: roundHalfCm(config.widthCm / 2), yFromFloorCm: config.hangingHeightCm }
        : {}),
    };

    const nextCount = frames.length + 1;
    setFrames((prev) => [...prev, nextItem]);
    setActiveTemplateId(null);
    setHasChanges(true);
    if (nextCount >= 4 && layoutMode === 'auto') {
      setConfig((prev) => ({ ...prev, autoLayout: 'grid' }));
    }
    setSelectedUid(newUid);
    setPickerState(null);
    onShowToast?.(`"${art.title}" sumado a tu pared`);
  };

  const handleUpdateSelectedFrame = (
    patch: Partial<Pick<BuilderFrameItem, 'size' | 'finish'>>,
  ) => {
    const targetUid = selectedUid ?? metrics.placedFrames[0]?.item.uid ?? null;
    if (!targetUid) return;
    setSelectedUid(targetUid);
    setHasChanges(true);
    setFrames((prev) =>
      prev.map((item) => (item.uid === targetUid ? { ...item, ...patch } : item)),
    );
  };

  const handleDuplicateFrame = (uid: string) => {
    if (frames.length >= MAX_WALL_FRAMES) {
      onShowToast?.(`Máximo ${MAX_WALL_FRAMES} cuadros por pared`);
      return;
    }
    const source = frames.find((f) => f.uid === uid);
    if (!source) return;
    const placedSource = metrics.placedFrames.find((pf) => pf.item.uid === uid);
    const newUid = `wf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const clone: BuilderFrameItem = {
      ...source,
      uid: newUid,
      ...(layoutMode === 'free' && placedSource
        ? {
            xCm: roundHalfCm(
              clamp(
                placedSource.centerXCm + 12,
                placedSource.outerWidthCm / 2,
                config.widthCm - placedSource.outerWidthCm / 2,
              ),
            ),
            yFromFloorCm: roundHalfCm(
              clamp(
                placedSource.centerYFromFloorCm - 8,
                placedSource.outerHeightCm / 2,
                config.heightCm - placedSource.outerHeightCm / 2,
              ),
            ),
          }
        : {}),
    };
    const nextCount = frames.length + 1;

    setFrames((prev) => {
      const idx = prev.findIndex((i) => i.uid === uid);
      if (idx < 0) return [...prev, clone];
      const copy = [...prev];
      copy.splice(idx + 1, 0, clone);
      return copy;
    });
    setActiveTemplateId(null);
    setHasChanges(true);
    if (nextCount >= 4 && layoutMode === 'auto') {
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
    if (swapSourceUid === uid) setSwapSourceUid(null);
    setActiveTemplateId(null);
    setHasChanges(true);
  };

  const handleAddAllToCart = () => {
    if (metrics.placedFrames.length === 0) return;
    const itemsToAdd = metrics.placedFrames.map((pf) =>
      createCartItemFromConfig(pf.artwork, pf.item.size, pf.item.finish, 1),
    );
    onAddManyToCart(itemsToAdd);
  };

  const whatsAppProposalUrl = useMemo(
    () => buildTemplateAwareWhatsAppUrl(config, metrics, activeTemplate, layoutMode),
    [config, metrics, activeTemplate, layoutMode],
  );

  // Filtrado de catálogo en el modal "Cambiar obra"
  const pickerFilteredCatalog: Artwork[] = useMemo(() => {
    const q = normalizeSearch(pickerQuery.trim());
    return CATALOG.filter((item) => {
      if (pickerSeries !== 'todas' && item.series !== pickerSeries) return false;
      const itemOrient = item.orientation || 'portrait';
      if (pickerOrientation !== 'todas' && itemOrient !== pickerOrientation) return false;
      if (q) {
        const hay = normalizeSearch(`${item.title} ${item.location} ${item.seriesLabel}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [pickerSeries, pickerOrientation, pickerQuery]);

  const pickerSelectedArtwork = useMemo(
    () =>
      pickerState
        ? CATALOG.find((a) => a.id === pickerState.artworkId) || CATALOG[0]
        : CATALOG[0],
    [pickerState],
  );

  const pickerEffectiveSize: SizeKey = pickerState
    ? getPreferredSizeForArtwork(pickerSelectedArtwork, pickerState.size)
    : '40x60';

  const pickerDims = useMemo(
    () =>
      pickerState
        ? calculateOuterDimensions(
            pickerEffectiveSize,
            pickerState.finish,
            pickerSelectedArtwork.orientation || 'portrait',
          )
        : null,
    [pickerState, pickerEffectiveSize, pickerSelectedArtwork],
  );

  const pickerUnitPrice = pickerState
    ? calculateItemPrice(pickerEffectiveSize, pickerState.finish)
    : 0;

  // Editor inline siempre visible debajo de las plantillas en "Diseño" (nunca tapa la vista previa)
  const renderSelectedEditorBody = (pf: PlacedWallFrame) => {
    const allSameFinish =
      frames.length > 0 && frames.every((f) => f.finish === frames[0].finish);
    const activeFinishForScope: FinishId | null =
      finishScope === 'all' ? (allSameFinish ? frames[0].finish : null) : pf.item.finish;
    const activeFinishLabel = activeFinishForScope
      ? FINISH_OPTIONS.find((f) => f.id === activeFinishForScope)?.name || activeFinishForScope
      : 'Mixto';
    const limited = isLimitedSize(pf.item.size);
    const isSwappingThis = swapSourceUid === pf.item.uid;

    return (
      <div className="space-y-3">
        {/* Selector rápido de cuadros cuando hay 2 o más en la pared */}
        {metrics.placedFrames.length >= 2 && (
          <div
            role="tablist"
            aria-label="Elegir cuadro para editar"
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
          >
            {metrics.placedFrames.map((itemPf, idx) => {
              const isCurrent = itemPf.item.uid === pf.item.uid;
              return (
                <button
                  key={itemPf.item.uid}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  data-testid={`wall-editor-select-${idx}`}
                  onClick={() => handleSelectFrame(itemPf.item.uid, false)}
                  className={`h-7 px-2.5 rounded-full text-[11.5px] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-ink text-alabaster font-semibold'
                      : 'border border-hairline bg-alabaster text-ink hover:border-ink/40 font-medium'
                  }`}
                >
                  Cuadro {idx + 1}
                </button>
              );
            })}
          </div>
        )}

        {/* Encabezado limpio en dos filas: obra/medida/precio arriba + acciones compactas en 1 fila */}
        <div className="space-y-2">
          {/* Fila 1: Miniatura + nombre completo (sin recortar), medida exterior en 1 línea y precio */}
          <div className="flex items-start gap-2.5">
            <img
              src={pf.artwork.pureImage || pf.artwork.image}
              alt={pf.artwork.title}
              className="w-12 h-14 rounded-lg object-cover border border-hairline shrink-0"
            />
            <div className="min-w-0 flex-1 space-y-0.5">
              <p className="text-[14px] sm:text-[15px] font-semibold text-ink leading-snug">
                {pf.artwork.title}
              </p>
              <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                <p className="text-[11.5px] text-muted tabular-nums whitespace-nowrap">
                  Exterior: {pf.outerLabel}
                </p>
                <p className="text-[14.5px] font-serif font-semibold text-ink tabular-nums leading-tight">
                  {formatARS(pf.unitPrice)}
                </p>
              </div>
            </div>
          </div>

          {/* Fila 2: Cambiar obra + Intercambiar + Duplicar + Eliminar en una sola fila compacta */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => openReplacePicker(pf)}
              data-testid="wall-edit-change-artwork"
              className="flex-1 min-w-0 h-9 px-2.5 rounded-lg border border-hairline bg-linen/80 hover:bg-linen text-xs font-semibold text-ink transition-colors whitespace-nowrap truncate cursor-pointer"
            >
              Cambiar obra
            </button>
            {metrics.placedFrames.length >= 2 && (
              <button
                type="button"
                data-testid="wall-swap-photo-btn"
                onClick={() => {
                  setSwapSourceUid(isSwappingThis ? null : pf.item.uid);
                }}
                aria-pressed={isSwappingThis}
                className={`h-9 px-2.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isSwappingThis
                    ? 'bg-ink text-alabaster'
                    : 'border border-algarrobo/45 bg-alabaster text-algarrobo hover:bg-algarrobo hover:text-alabaster'
                }`}
              >
                {isSwappingThis ? 'Cancelar' : 'Intercambiar'}
              </button>
            )}
            <button
              type="button"
              onClick={() => handleDuplicateFrame(pf.item.uid)}
              disabled={frames.length >= MAX_WALL_FRAMES}
              aria-label="Duplicar cuadro seleccionado"
              title="Duplicar"
              className="h-9 w-9 rounded-lg border border-hairline bg-alabaster hover:bg-linen disabled:opacity-40 text-ink flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
                <rect x="9" y="9" width="11" height="11" rx="2" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => handleDeleteFrame(pf.item.uid)}
              aria-label="Eliminar cuadro seleccionado"
              title="Eliminar"
              className="h-9 w-9 rounded-lg border border-hairline bg-alabaster hover:bg-red-50 hover:text-red-700 hover:border-red-200 text-muted flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
          {isSwappingThis && (
            <p className="text-[11px] font-medium text-algarrobo leading-tight">
              Tocá otro cuadro en la pared para intercambiar las fotos.
            </p>
          )}
        </div>

        {/* Selector único y compacto de marco (Toda la pared | Solo este cuadro) */}
        <div className="space-y-1.5 pt-2 border-t border-hairline/75">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11.5px] text-muted min-w-0 truncate">
              Marco:{' '}
              <span className="text-ink font-medium">{activeFinishLabel}</span>
            </p>
            <div
              role="group"
              aria-label="Aplicar marco a"
              className="inline-flex items-center rounded-full border border-hairline bg-alabaster p-0.5 shrink-0"
            >
              <button
                type="button"
                data-testid="wall-finish-scope-all"
                aria-pressed={finishScope === 'all'}
                onClick={() => setFinishScope('all')}
                className={`h-6 px-2 rounded-full text-[10.5px] whitespace-nowrap transition-colors cursor-pointer ${
                  finishScope === 'all'
                    ? 'bg-ink text-alabaster font-semibold'
                    : 'text-muted hover:text-ink font-medium'
                }`}
              >
                Toda la pared
              </button>
              <button
                type="button"
                data-testid="wall-finish-scope-single"
                aria-pressed={finishScope === 'single'}
                onClick={() => setFinishScope('single')}
                className={`h-6 px-2 rounded-full text-[10.5px] whitespace-nowrap transition-colors cursor-pointer ${
                  finishScope === 'single'
                    ? 'bg-ink text-alabaster font-semibold'
                    : 'text-muted hover:text-ink font-medium'
                }`}
              >
                Solo este cuadro
              </button>
            </div>
          </div>
          <CompactFinishRow
            selectedFinish={activeFinishForScope}
            testIdPrefix="wall-finish"
            onSelect={(finishId) => {
              if (finishScope === 'all') {
                handleApplyFinishToAll(finishId);
              } else {
                handleUpdateSelectedFrame({ finish: finishId });
              }
            }}
          />
        </div>

        {/* Selector compacto de las 5 medidas reales en una sola fila */}
        <div className="space-y-1.5 pt-2 border-t border-hairline/75">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[11.5px]">
            <p className="text-muted tabular-nums">
              Medida:{' '}
              <strong className="text-ink font-semibold">
                {SIZE_PRICES[pf.item.size]?.label}
              </strong>
            </p>
            {limited && (
              <span className="text-[10.5px] font-semibold text-algarrobo">
                Edición limitada · 15 ejemplares
              </span>
            )}
          </div>
          <div className="grid grid-cols-5 gap-1">
            {SIZE_KEYS.map((sizeKey) => {
              const available = isSizeAvailableForArtwork(pf.artwork, sizeKey);
              const active = pf.item.size === sizeKey;
              const shortLabel = SIZE_PRICES[sizeKey].label
                .replace(/\s*cm$/i, '')
                .replace(/\s*×\s*/g, '×');
              return (
                <button
                  key={sizeKey}
                  type="button"
                  disabled={!available}
                  onClick={() => handleUpdateSelectedFrame({ size: sizeKey })}
                  className={`h-8 px-1 rounded-lg text-[11px] tabular-nums whitespace-nowrap transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                    active
                      ? 'border-[1.5px] border-ink bg-linen text-ink font-semibold'
                      : 'border border-hairline bg-alabaster hover:border-ink/45 text-ink font-normal'
                  }`}
                >
                  {shortLabel}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // Control deslizante horizontal (táctil, mouse drag y flechas) para las 10 plantillas
  const scrollTemplatesStripBy = (deltaPx: number) => {
    const el = templatesStripRef.current;
    if (!el) return;
    el.scrollBy({ left: deltaPx, behavior: 'smooth' });
  };

  const handleStripPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const el = templatesStripRef.current;
    if (!el) return;
    suppressStripClickRef.current = false;
    stripDragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const handleStripPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const drag = stripDragRef.current;
    const el = templatesStripRef.current;
    if (!drag || !el || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    if (!drag.moved && Math.abs(dx) > 6) {
      drag.moved = true;
      suppressStripClickRef.current = true;
      el.setPointerCapture?.(e.pointerId);
    }
    if (drag.moved) {
      e.preventDefault();
      el.scrollLeft = drag.startScrollLeft - dx;
    }
  };

  const handleStripPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = stripDragRef.current;
    const el = templatesStripRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    if (el?.hasPointerCapture?.(e.pointerId)) {
      el.releasePointerCapture(e.pointerId);
    }
    stripDragRef.current = null;
    if (drag.moved) {
      window.setTimeout(() => {
        suppressStripClickRef.current = false;
      }, 0);
    }
  };

  // PESTAÑA 1: "Diseño" (Plantillas en tira horizontal deslizable; el editor único de cuadro y marco va debajo)
  const renderDesignTab = () => {
    return (
      <div data-testid="wall-design-panel" className="space-y-1.5">
        {/* Tira horizontal deslizable (touch, mouse drag y flechas) de las 10 plantillas */}
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-1.5 min-w-0">
              <p className="text-xs font-semibold text-ink">Plantillas</p>
              <span className="text-[10.5px] text-muted truncate">10 plantillas · Deslizá</span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                aria-label="Ver plantillas anteriores"
                data-testid="wall-templates-prev"
                disabled={!stripScroll.canLeft}
                onClick={() => scrollTemplatesStripBy(-240)}
                className="w-6 h-6 rounded-md border border-hairline bg-alabaster hover:bg-linen hover:border-ink/35 disabled:opacity-30 disabled:hover:bg-alabaster text-ink flex items-center justify-center transition-colors cursor-pointer disabled:cursor-default"
              >
                <span aria-hidden="true" className="text-sm leading-none">‹</span>
              </button>
              <button
                type="button"
                aria-label="Ver más plantillas"
                data-testid="wall-templates-next"
                disabled={!stripScroll.canRight}
                onClick={() => scrollTemplatesStripBy(240)}
                className="w-6 h-6 rounded-md border border-hairline bg-alabaster hover:bg-linen hover:border-ink/35 disabled:opacity-30 disabled:hover:bg-alabaster text-ink flex items-center justify-center transition-colors cursor-pointer disabled:cursor-default"
              >
                <span aria-hidden="true" className="text-sm leading-none">›</span>
              </button>
            </div>
          </div>

          <div className="relative">
            {stripScroll.canLeft && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-5 z-10 bg-gradient-to-r from-alabaster to-transparent"
              />
            )}
            {stripScroll.canRight && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-6 z-10 bg-gradient-to-l from-alabaster to-transparent"
              />
            )}

            <div
              ref={templatesStripRef}
              data-testid="wall-templates-panel"
              onPointerDown={handleStripPointerDown}
              onPointerMove={handleStripPointerMove}
              onPointerUp={handleStripPointerUp}
              onPointerCancel={handleStripPointerUp}
              style={{ touchAction: 'pan-x pan-y', overscrollBehaviorY: 'auto' }}
              className="flex flex-nowrap overflow-x-auto overflow-y-visible overscroll-y-auto no-scrollbar snap-x snap-proximity gap-1.5 pb-1 px-0.5 cursor-grab active:cursor-grabbing select-none"
            >
              {GALLERY_TEMPLATES.map((tpl, idx) => {
                const isActive = activeTemplateId === tpl.id;
                const formaLabel = `Forma ${String(idx + 1).padStart(2, '0')}`;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    data-testid={`wall-template-${tpl.id}`}
                    aria-label={`${tpl.name} (${tpl.slots.length} cuadros)`}
                    style={{ touchAction: 'pan-x pan-y', overscrollBehaviorY: 'auto' }}
                    onDragStart={(e) => e.preventDefault()}
                    onClick={(e) => {
                      if (suppressStripClickRef.current) {
                        e.preventDefault();
                        return;
                      }
                      handleApplyTemplate(tpl);
                      e.currentTarget.scrollIntoView({
                        behavior: 'smooth',
                        inline: 'nearest',
                        block: 'nearest',
                      });
                    }}
                    className={`group shrink-0 snap-start w-[108px] sm:w-[118px] text-left rounded-lg border p-1 transition-all flex flex-col gap-0.5 cursor-pointer ${
                      isActive
                        ? 'border-algarrobo bg-linen ring-1 ring-algarrobo/35'
                        : 'border-hairline bg-alabaster hover:border-ink/35 hover:bg-linen/45'
                    }`}
                  >
                    <TemplateSchematicSvg template={tpl} isActive={isActive} />
                    <div className="min-w-0 px-0.5">
                      <p className="text-[9.5px] text-muted leading-none tabular-nums">
                        {formaLabel}
                      </p>
                      <div className="flex items-baseline justify-between gap-1 mt-0.5">
                        <p className="text-[10.5px] font-semibold text-ink leading-tight truncate">
                          {tpl.shortName}
                        </p>
                        <span className="text-[9.5px] font-semibold text-algarrobo tabular-nums shrink-0">
                          {tpl.slots.length}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Indicador visual sutil de posición de desplazamiento */}
            <div
              aria-hidden="true"
              className="mt-0.5 h-1 w-full rounded-full bg-hairline/65 overflow-hidden relative"
            >
              <div
                className="h-full rounded-full bg-algarrobo/75 transition-[left] duration-150 absolute top-0"
                style={{
                  width: `${stripScroll.thumbPct}%`,
                  left: `${stripScroll.progress * (100 - stripScroll.thumbPct)}%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  };

  // PESTAÑA 2: "Tu pared" (Color de pared arquitectónico + mueble + Medidas compactas + Tus cuadros)
  const renderWallTab = () => {
    const activeFurnitureIdx = WALL_FURNITURE_CYCLE.findIndex((opt) => {
      if (!config.showFurniture) return !opt.showFurniture;
      if (config.environment === 'living-oscuro') return opt.id === 'sofa';
      return opt.showFurniture && opt.environment === config.environment;
    });
    const safeFurnitureIdx = activeFurnitureIdx >= 0 ? activeFurnitureIdx : 0;
    const currentFurniture = WALL_FURNITURE_CYCLE[safeFurnitureIdx];
    const nextFurniture =
      WALL_FURNITURE_CYCLE[(safeFurnitureIdx + 1) % WALL_FURNITURE_CYCLE.length];

    const isCustomColor = !activeWallPreset;
    const activeColorLabel = activeWallPreset ? activeWallPreset.label : 'Personalizado';

    return (
      <div data-testid="wall-environment-panel" className="space-y-2.5">
        {/* Bloque A: 6 tonos arquitectónicos reales + color libre + pill selector de mueble */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-1.5 min-w-0">
              <p className="text-xs font-semibold text-ink shrink-0">Color de pared</p>
              <span className="text-[11px] text-muted truncate">· {activeColorLabel}</span>
            </div>
            <button
              type="button"
              data-testid="wall-furniture-cycle-btn"
              aria-label={`Mueble actual: ${currentFurniture.label}. Tocá para cambiar a ${nextFurniture.label}`}
              onClick={() => {
                setUserAdjustedHeight(false);
                setHasChanges(true);
                setConfig((prev) => ({
                  ...prev,
                  environment: nextFurniture.environment,
                  showFurniture: nextFurniture.showFurniture,
                }));
              }}
              className={`h-7 px-2.5 rounded-full text-[11px] font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1 transition-colors cursor-pointer ${
                config.showFurniture
                  ? 'border border-ink/30 bg-linen/90 text-ink font-semibold hover:border-ink/55 hover:bg-linen'
                  : 'border border-hairline bg-alabaster text-muted hover:text-ink hover:border-ink/40'
              }`}
            >
              <span>Mueble: {currentFurniture.label}</span>
              <svg
                className="w-3 h-3 opacity-75 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
              </svg>
            </button>
          </div>

          <div
            className="flex items-center justify-between sm:justify-start gap-2 pt-0.5"
            role="group"
            aria-label="Color de pared"
          >
            {WALL_COLOR_PRESETS.map((preset) => {
              const active =
                wallColorHex.toLowerCase() === preset.hex.toLowerCase();
              const isDarkSwatch = isWallColorDark(preset.hex);
              return (
                <button
                  key={preset.id}
                  type="button"
                  data-testid={`wall-color-${preset.id}`}
                  aria-label={preset.label}
                  aria-pressed={active}
                  title={preset.label}
                  onClick={() => {
                    setWallColorHex(preset.hex);
                    setHasChanges(true);
                  }}
                  style={{ backgroundColor: preset.hex }}
                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full shrink-0 transition-all cursor-pointer relative ${
                    active
                      ? 'ring-2 ring-ink ring-offset-2 ring-offset-alabaster border border-black/15 scale-[1.03]'
                      : isDarkSwatch
                        ? 'border border-black/30 hover:scale-105'
                        : 'border border-black/18 hover:scale-105 hover:border-ink/45'
                  }`}
                />
              );
            })}

            <label
              data-testid="wall-color-custom-label"
              title="Color libre"
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full shrink-0 flex items-center justify-center cursor-pointer relative overflow-hidden transition-all ${
                isCustomColor
                  ? 'ring-2 ring-ink ring-offset-2 ring-offset-alabaster border border-black/20 scale-[1.03]'
                  : 'border border-dashed border-ink/40 bg-alabaster text-ink hover:border-ink hover:bg-linen'
              }`}
              style={isCustomColor ? { backgroundColor: wallColorHex } : undefined}
            >
              <input
                type="color"
                data-testid="wall-color-custom-input"
                aria-label="Elegir color de pared personalizado"
                value={wallColorHex}
                onChange={(e) => {
                  setWallColorHex(e.target.value);
                  setHasChanges(true);
                }}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <span
                aria-hidden="true"
                className={`text-base font-medium leading-none pointer-events-none ${
                  isCustomColor
                    ? effectiveIsDark
                      ? 'text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.65)]'
                      : 'text-ink drop-shadow-[0_1px_1px_rgba(255,255,255,0.8)]'
                    : 'text-ink/75'
                }`}
              >
                +
              </span>
            </label>
          </div>
        </div>

        {/* Bloque B: Medidas de pared y separación */}
        <div
          data-testid="wall-exact-dimensions-panel"
          className="space-y-1.5 pt-2 border-t border-hairline"
        >
          <p className="text-xs font-semibold text-ink">Medidas de pared y separación</p>
          <DimensionStepper
            label="Ancho"
            value={config.widthCm}
            min={WALL_LIMITS.width.min}
            max={WALL_LIMITS.width.max}
            step={WALL_LIMITS.width.step}
            onChange={(widthCm) => {
              setUserAdjustedWall(true);
              setHasChanges(true);
              setConfig((prev) => ({ ...prev, widthCm }));
            }}
          />
          <DimensionStepper
            label="Alto"
            value={config.heightCm}
            min={WALL_LIMITS.height.min}
            max={WALL_LIMITS.height.max}
            step={WALL_LIMITS.height.step}
            onChange={(heightCm) => {
              setUserAdjustedWall(true);
              setHasChanges(true);
              setConfig((prev) => ({ ...prev, heightCm }));
            }}
          />
          <DimensionStepper
            label="Altura al centro"
            value={config.hangingHeightCm}
            min={WALL_LIMITS.hangingHeight.min}
            max={WALL_LIMITS.hangingHeight.max}
            step={WALL_LIMITS.hangingHeight.step}
            onChange={(hangingHeightCm) => {
              const deltaY = hangingHeightCm - config.hangingHeightCm;
              setUserAdjustedHeight(true);
              setHasChanges(true);
              if (layoutMode === 'free' && deltaY !== 0) {
                setFrames((prev) =>
                  prev.map((item) =>
                    typeof item.yFromFloorCm === 'number'
                      ? { ...item, yFromFloorCm: roundHalfCm(item.yFromFloorCm + deltaY) }
                      : item,
                  ),
                );
              }
              setConfig((prev) => ({ ...prev, hangingHeightCm }));
            }}
          />
          <DimensionStepper
            label="Separación"
            value={config.gapCm}
            min={WALL_LIMITS.gap.min}
            max={WALL_LIMITS.gap.max}
            step={WALL_LIMITS.gap.step}
            onChange={(gapCm) => {
              setHasChanges(true);
              if (layoutMode === 'free') {
                setLayoutMode('auto');
                setFrames((prev) => prev.map(({ xCm: _x, yFromFloorCm: _y, ...rest }) => rest));
              }
              setConfig((prev) => ({ ...prev, gapCm }));
            }}
          />
        </div>
      </div>
    );
  };

  // Render del escenario principal de pared con foto real del ambiente a escala 1:1
  const renderWallStageCanvas = (isFullscreen = false) => {
    const activeView = isFullscreen ? fullscreenWallView : wallView;
    const scalePxPerCm = activeView.scalePxPerCm;
    const toLeftPct = (xCm: number) => ((xCm - activeView.leftCm) / activeView.widthCm) * 100;
    const toTopPct = (yFromFloorCm: number) =>
      ((activeView.topCm - yFromFloorCm) / activeView.heightCm) * 100;
    const toWidthPct = (wCm: number) => (wCm / activeView.widthCm) * 100;
    const toHeightPct = (hCm: number) => (hCm / activeView.heightCm) * 100;

    const topFrameEdgePct =
      metrics.placedFrames.length > 0 ? toTopPct(metrics.maxTopCm) : 0;
    const topClearancePx = (topFrameEdgePct / 100) * activeView.boxHeightPx;
    const dimBarHeightPx = 16;
    const dimGapAboveFramesPx = isFullscreen ? 46 : 30;
    const dimensionTopPx = Math.max(
      8,
      Math.round(topClearancePx - (dimGapAboveFramesPx + dimBarHeightPx)),
    );
    const showTopDimension =
      metrics.placedFrames.length > 0 && topClearancePx >= dimBarHeightPx + 18;

    return (
      <div
        className="w-full h-full flex items-center justify-center bg-[#ECE8E0]"
      >
        <div
          ref={isFullscreen ? fullscreenCanvasRef : stageCanvasRef}
          id={isFullscreen ? 'wall-builder-stage-fullscreen' : 'wall-builder-stage'}
          data-testid={isFullscreen ? 'wall-builder-stage-fullscreen' : 'wall-builder-stage'}
          data-protected-photo="true"
          data-photo-scene={activePhotoScene.id}
          onClick={() => {
            setSelectedUid(null);
            setSwapSourceUid(null);
          }}
          style={{
            width: `${activeView.boxWidthPx}px`,
            height: `${activeView.boxHeightPx}px`,
            touchAction: layoutMode === 'free' ? 'none' : undefined,
          }}
          className={`relative shrink-0 overflow-hidden select-none bg-[#E8E2D8] ${
            layoutMode === 'free' ? 'touch-none overscroll-none' : ''
          }`}
        >
          {/* Fotografía real del ambiente + teñido multiply solo sobre la pared */}
          <div
            aria-hidden="true"
            style={{
              transform:
                activePhotoScene.imgScale !== 1
                  ? `scale(${activePhotoScene.imgScale})`
                  : undefined,
              transformOrigin: activePhotoScene.imgOrigin,
            }}
            className="absolute inset-0 pointer-events-none"
          >
            <img
              src={activePhotoScene.image}
              alt={activePhotoScene.alt}
              draggable={false}
              className="w-full h-full object-fill select-none block"
            />
            {photoWallTint && (
              <div
                data-testid="wall-color-tint-overlay"
                style={{
                  backgroundColor: photoWallTint.backgroundColor,
                  opacity: photoWallTint.opacity,
                  mixBlendMode: photoWallTint.mixBlendMode,
                  clipPath: activePhotoScene.wallMaskClipPath,
                }}
                className="absolute inset-0 transition-[background-color,opacity] duration-300 pointer-events-none"
              />
            )}
          </div>

          {/* Guías magnéticas al centrar/alinear en modo Mover libre */}
          {snapGuides.xCm.map((xPos, idx) => (
            <div
              key={`snap-x-${idx}`}
              aria-hidden="true"
              style={{ left: `${toLeftPct(xPos)}%` }}
              className={`absolute inset-y-0 w-0 border-l border-dashed pointer-events-none z-30 ${
                effectiveIsDark ? 'border-amber-200/85' : 'border-algarrobo/80'
              }`}
            />
          ))}
          {snapGuides.yCm.map((yPos, idx) => (
            <div
              key={`snap-y-${idx}`}
              aria-hidden="true"
              style={{ top: `${toTopPct(yPos)}%` }}
              className={`absolute inset-x-0 h-0 border-t border-dashed pointer-events-none z-30 ${
                effectiveIsDark ? 'border-amber-200/85' : 'border-algarrobo/80'
              }`}
            />
          ))}

          {/* Cota superior de ancho total separada del borde superior de los marcos */}
          {showTopDimension && (
            <div
              aria-hidden="true"
              style={{
                left: `${clamp(toLeftPct(metrics.minLeftCm), 2, 96)}%`,
                width: `${clamp(toWidthPct(metrics.compositionWidthCm), 14, 96)}%`,
                top: `${dimensionTopPx}px`,
              }}
              className={`absolute flex items-center pointer-events-none z-[12] opacity-85 ${
                metrics.exceedsWidth
                  ? 'text-red-500 opacity-100'
                  : effectiveIsDark
                    ? 'text-amber-200'
                    : 'text-algarrobo'
              }`}
            >
              <span className="w-[1px] h-2 bg-current shrink-0" />
              <span className="flex-1 h-[1px] bg-current/60" />
              <span
                className={`px-1.5 text-[9.5px] sm:text-[10px] font-semibold tabular-nums whitespace-nowrap rounded backdrop-blur-[2px] ${
                  effectiveIsDark ? 'bg-[#1E1C1A]/75' : 'bg-white/78'
                }`}
              >
                {Math.round(metrics.compositionWidthCm)} cm
              </span>
              <span className="flex-1 h-[1px] bg-current/60" />
              <span className="w-[1px] h-2 bg-current shrink-0" />
            </div>
          )}

          {/* Etiqueta discreta de referencia de escala abajo */}
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-1/2 -translate-x-1/2 z-[15] pointer-events-none"
          >
            <span
              data-testid="wall-scene-reference-label"
              className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-white/78 backdrop-blur-xs border border-black/10 text-[10px] sm:text-[10.5px] font-medium text-ink/85 whitespace-nowrap tabular-nums shadow-2xs"
            >
              {activePhotoScene.badgeLabel}
            </span>
          </div>

        {/* Cuadros renderizados según medidas exteriores reales */}
        {metrics.placedFrames.map((pf, idx) => {
          const isSelected = pf.item.uid === selectedPlacedFrame?.item.uid;
          const isSwapSource = swapSourceUid === pf.item.uid;
          const isSwapTarget = swapHoverUid === pf.item.uid;
          const isBeingDragged = draggingUid === pf.item.uid;
          const canDragSwap = layoutMode === 'auto' && metrics.placedFrames.length >= 2;
          const widthPct = toWidthPct(pf.outerWidthCm);
          const heightPct = toHeightPct(pf.outerHeightCm);
          const leftPct = toLeftPct(pf.leftCm);
          const topPct = toTopPct(pf.topCm);

          const frameThicknessPx = pf.isLamina
            ? 0
            : Math.max(2, Math.min(13, 1.5 * scalePxPerCm));
          const matCm =
            !pf.isLamina && pf.hasPaspartu
              ? pf.innerWidthCm <= 30
                ? 2.2
                : 3.2
              : 0;
          const matPx =
            matCm > 0 ? Math.max(2.5, Math.min(20, matCm * scalePxPerCm)) : 0;

          const imgSrc =
            pf.artwork.pureImage || pf.artwork.images[1] || pf.artwork.image;

          return (
            <div
              key={pf.item.uid}
              role="button"
              tabIndex={0}
              aria-label={`Cuadro ${idx + 1}: ${pf.artwork.title}, ${pf.outerLabel}`}
              data-testid={`wall-frame-${idx}`}
              onPointerDown={(e) => handleFramePointerDown(e, pf, isFullscreen, activeView)}
              onPointerMove={handleFramePointerMove}
              onPointerUp={handleFramePointerUpOrCancel}
              onPointerCancel={handleFramePointerUpOrCancel}
              onClick={(e) => {
                e.stopPropagation();
                if (suppressNextClickRef.current) {
                  suppressNextClickRef.current = false;
                  return;
                }
                handleSelectFrame(pf.item.uid, true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleSelectFrame(pf.item.uid, true);
                }
              }}
              style={{
                left: `${leftPct}%`,
                top: `${topPct}%`,
                width: `${widthPct}%`,
                height: `${heightPct}%`,
                padding: `${frameThicknessPx}px`,
                boxShadow: isBeingDragged
                  ? '0 18px 34px rgba(18, 15, 12, 0.45)'
                  : effectiveFrameShadow,
                touchAction: layoutMode === 'free' || canDragSwap ? 'none' : undefined,
                zIndex: isBeingDragged ? 35 : isSwapTarget ? 30 : isSelected ? 25 : 10,
              }}
              className={`absolute box-border ${
                isBeingDragged
                  ? 'cursor-grabbing opacity-90 scale-[1.03] transition-none'
                  : layoutMode === 'free' || canDragSwap
                    ? 'cursor-grab touch-none transition-shadow duration-150'
                    : 'cursor-pointer transition-all duration-200'
              } ${
                pf.isLamina
                  ? 'bg-transparent'
                  : `${pf.isSmoked ? 'wood-smoked' : 'wood-natural'} rounded-[1.5px]`
              } ${
                isSwapTarget
                  ? 'ring-2 ring-algarrobo ring-offset-2 ring-offset-amber-100 scale-[1.03]'
                  : isSwapSource
                    ? 'ring-2 ring-dashed ring-algarrobo ring-offset-2 ring-offset-[#EAE5DC] opacity-85'
                    : isSelected
                      ? effectiveIsDark
                        ? 'ring-2 ring-amber-200 ring-offset-2 ring-offset-[#2C2A27]'
                        : 'ring-2 ring-algarrobo ring-offset-2 ring-offset-[#EAE5DC]'
                      : swapSourceUid && swapSourceUid !== pf.item.uid
                        ? 'ring-1 ring-algarrobo/60 hover:ring-2 hover:ring-algarrobo'
                        : 'hover:ring-1 hover:ring-algarrobo/65'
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
                  className="w-full h-full object-cover block pointer-events-none"
                />
              </div>

              {/* Etiqueta sutil cuando se arrastra o está listo para intercambiar */}
              {isSwapTarget && (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-algarrobo/18 flex items-center justify-center pointer-events-none"
                >
                  <span className="px-1.5 py-0.5 rounded bg-ink/85 text-alabaster text-[9px] font-semibold">
                    Soltar aquí
                  </span>
                </span>
              )}

              {/* Badge discreto solo en el cuadro activo */}
              {isSelected && !isSwapTarget && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-algarrobo/92 text-alabaster text-[9px] font-semibold flex items-center justify-center shadow-xs tabular-nums pointer-events-none"
                >
                  {idx + 1}
                </span>
              )}
            </div>
          );
        })}

        {/* Repisa flotante de madera para la plantilla Repisa Flotante */}
        {metrics.floatingShelf && (
          <div
            aria-hidden="true"
            data-testid="wall-floating-shelf"
            style={{
              left: `${toLeftPct(metrics.floatingShelf.cx - metrics.floatingShelf.w / 2)}%`,
              top: `${toTopPct(metrics.floatingShelf.cy + metrics.floatingShelf.h / 2)}%`,
              width: `${toWidthPct(metrics.floatingShelf.w)}%`,
              height: `${Math.max(5, metrics.floatingShelf.h * scalePxPerCm)}px`,
              boxShadow: effectiveIsDark
                ? '0 8px 16px rgba(0, 0, 0, 0.55)'
                : '0 5px 10px rgba(24, 18, 12, 0.24), 0 1px 2px rgba(24, 18, 12, 0.16)',
            }}
            className="absolute wood-natural rounded-[2px] pointer-events-none z-[12]"
          />
        )}

        {/* Banner liviano mientras el usuario elige el cuadro destino para intercambiar */}
        {swapSourceUid && (
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-40 px-3 py-1.5 rounded-full bg-ink/90 text-alabaster text-[11px] font-medium flex items-center gap-2 shadow-md whitespace-nowrap">
            <span>Tocá otro cuadro para cambiar la foto</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSwapSourceUid(null);
              }}
              className="underline underline-offset-2 text-amber-200 font-semibold cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        )}

        {metrics.placedFrames.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <button
              type="button"
              onClick={openAddPicker}
              className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                effectiveIsDark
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
    );
  };

  const showFreeControlsBar = layoutMode === 'free' && Boolean(selectedPlacedFrame);
  const showOverflowAlert =
    metrics.exceedsWidth || metrics.exceedsHeight || metrics.overlapsFurniture;

  const renderFreeControlsAndAlerts = () => {
    if (!showFreeControlsBar && !showOverflowAlert) return null;

    return (
      <div className="space-y-2 lg:mt-2">
        {/* Barra compacta de ajuste fino (paso 2 cm) en modo "Mover libre" */}
        {showFreeControlsBar && selectedPlacedFrame && (
          <div
            data-testid="wall-free-controls-bar"
            className="rounded-xl border border-algarrobo/35 bg-alabaster px-3 py-2 space-y-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-ink truncate">
                  {selectedPlacedFrame.artwork.title}
                </p>
                <p className="text-[11px] text-muted tabular-nums">
                  {Math.round(selectedPlacedFrame.centerXCm)} cm izq ·{' '}
                  {Math.round(selectedPlacedFrame.centerYFromFloorCm)} cm piso
                </p>
              </div>
              <div
                className="flex items-center gap-1 shrink-0"
                role="group"
                aria-label="Mover cuadro seleccionado de a 2 cm"
              >
                <button
                  type="button"
                  data-testid="wall-nudge-left"
                  aria-label="Mover 2 cm a la izquierda"
                  onClick={() => handleNudgeSelectedFrame(-NUDGE_STEP_CM, 0)}
                  className="w-8 h-8 rounded-lg border border-hairline bg-linen/70 hover:bg-ink hover:text-alabaster text-ink font-semibold text-sm flex items-center justify-center transition-colors cursor-pointer"
                >
                  ←
                </button>
                <button
                  type="button"
                  data-testid="wall-nudge-up"
                  aria-label="Subir 2 cm"
                  onClick={() => handleNudgeSelectedFrame(0, NUDGE_STEP_CM)}
                  className="w-8 h-8 rounded-lg border border-hairline bg-linen/70 hover:bg-ink hover:text-alabaster text-ink font-semibold text-sm flex items-center justify-center transition-colors cursor-pointer"
                >
                  ↑
                </button>
                <button
                  type="button"
                  data-testid="wall-nudge-down"
                  aria-label="Bajar 2 cm"
                  onClick={() => handleNudgeSelectedFrame(0, -NUDGE_STEP_CM)}
                  className="w-8 h-8 rounded-lg border border-hairline bg-linen/70 hover:bg-ink hover:text-alabaster text-ink font-semibold text-sm flex items-center justify-center transition-colors cursor-pointer"
                >
                  ↓
                </button>
                <button
                  type="button"
                  data-testid="wall-nudge-right"
                  aria-label="Mover 2 cm a la derecha"
                  onClick={() => handleNudgeSelectedFrame(NUDGE_STEP_CM, 0)}
                  className="w-8 h-8 rounded-lg border border-hairline bg-linen/70 hover:bg-ink hover:text-alabaster text-ink font-semibold text-sm flex items-center justify-center transition-colors cursor-pointer"
                >
                  →
                </button>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-hairline/75">
              <button
                type="button"
                onClick={() => openReplacePicker(selectedPlacedFrame)}
                className="h-7 px-2.5 rounded-lg border border-hairline bg-linen/70 hover:bg-linen text-[11px] font-semibold text-ink cursor-pointer"
              >
                Cambiar obra
              </button>
              <button
                type="button"
                data-testid="wall-free-center-btn"
                onClick={handleCenterSelectedFrame}
                className="h-7 px-2.5 rounded-lg border border-hairline bg-alabaster hover:bg-linen text-[11px] font-semibold text-ink cursor-pointer"
              >
                Centrar
              </button>
              <button
                type="button"
                onClick={() => handleDuplicateFrame(selectedPlacedFrame.item.uid)}
                disabled={frames.length >= MAX_WALL_FRAMES}
                className="h-7 px-2.5 rounded-lg border border-hairline bg-alabaster hover:bg-linen disabled:opacity-40 text-[11px] font-semibold text-ink cursor-pointer"
              >
                Duplicar
              </button>
              <button
                type="button"
                onClick={() => handleDeleteFrame(selectedPlacedFrame.item.uid)}
                className="h-7 px-2.5 rounded-lg border border-hairline bg-alabaster hover:bg-red-50 hover:text-red-700 text-[11px] font-semibold text-muted cursor-pointer"
              >
                Quitar
              </button>
            </div>
          </div>
        )}

        {/* Aviso si la composición supera el ancho/alto o pisa el mueble */}
        {showOverflowAlert && (
          <div
            role="alert"
            data-testid="wall-overflow-alert"
            className="rounded-xl border border-amber-700/30 bg-amber-50 px-3 py-2 text-xs text-amber-950 flex items-start gap-2"
          >
            <span className="font-semibold shrink-0">Aviso:</span>
            <div className="space-y-0.5 tabular-nums">
              {metrics.exceedsWidth && (
                <p>Supera el ancho de tu pared por {metrics.widthOverflowCm} cm.</p>
              )}
              {metrics.exceedsHeight && (
                <p>Supera el alto de tu pared por {metrics.heightOverflowCm} cm.</p>
              )}
              {metrics.overlapsFurniture && (
                <p>Un cuadro toca el mueble. Subilo o volvé a "Plantilla".</p>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <section
      id="view-arma-tu-pared"
      data-testid="view-arma-tu-pared"
      className="view-section h-[calc(100dvh-65px)] mt-[65px] overflow-hidden flex flex-col bg-alabaster lg:h-auto lg:min-h-0 lg:mt-0 lg:pt-[76px] lg:pb-0 lg:block lg:overflow-x-clip"
    >
      <div className="flex-1 min-h-0 flex flex-col w-full max-w-[1400px] mx-auto px-0 lg:px-6 lg:pb-6 lg:block">
        {/* Cabecera móvil y escritorio con acceso discreto a "? Cómo funciona" */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-2.5 py-1.5 border-b border-hairline/70 lg:border-b-0 lg:px-0 lg:py-0 lg:mb-2">
          <h1 className="font-serif text-[17px] lg:text-2xl font-medium text-ink leading-tight">
            Armá tu pared
          </h1>
          <button
            type="button"
            data-testid="wall-help-trigger"
            onClick={() => setIsHelpOpen(true)}
            className="h-6 lg:h-7 px-2.5 rounded-full border border-hairline bg-alabaster hover:bg-linen hover:border-ink/35 text-xs font-medium text-muted hover:text-ink inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <span aria-hidden="true" className="text-algarrobo font-semibold">?</span>
            <span>Cómo funciona</span>
          </button>
        </div>

        <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_390px] xl:grid-cols-[minmax(0,1fr)_420px] lg:gap-6 lg:items-start">
          {/* ZONA SUPERIOR FIJA (móvil/tablet) · COLUMNA STICKY IZQUIERDA (PC): SIMULADOR BORDE A BORDE */}
          <div className="shrink-0 w-full bg-alabaster border-b border-hairline/80 lg:border-b-0 lg:sticky lg:top-20 lg:self-start lg:bg-transparent">
            <div className="bg-linen/45 p-0 lg:p-2.5 lg:rounded-2xl lg:border lg:border-hairline/80">
              {/* Barra fina pegada al lienzo */}
              <div className="flex items-center justify-between gap-1.5 px-2 py-1.5 lg:px-0 lg:pt-0 lg:pb-1.5 text-xs tabular-nums">
                <div className="flex items-center gap-1.5 min-w-0">
                  <button
                    type="button"
                    onClick={openAddPicker}
                    disabled={frames.length >= MAX_WALL_FRAMES}
                    data-testid="wall-add-frame-btn"
                    className="h-6 px-2 rounded-md border border-hairline bg-alabaster hover:border-ink/40 hover:bg-linen disabled:opacity-45 text-[11px] font-medium text-ink transition-colors whitespace-nowrap inline-flex items-center gap-0.5 shrink-0 cursor-pointer"
                  >
                    <span aria-hidden="true" className="text-xs leading-none">+</span>
                    <span>Cuadro</span>
                  </button>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <div
                    role="group"
                    aria-label="Modo de ubicación de cuadros"
                    className="inline-flex items-center p-0.5 rounded-lg bg-alabaster border border-hairline"
                  >
                    <button
                      type="button"
                      data-testid="wall-mode-auto"
                      aria-pressed={layoutMode === 'auto'}
                      onClick={() => handleSetLayoutMode('auto')}
                      className={`h-6 px-2 rounded-md text-[11px] whitespace-nowrap transition-colors cursor-pointer ${
                        layoutMode === 'auto'
                          ? 'bg-ink text-alabaster font-semibold'
                          : 'text-muted hover:text-ink font-medium'
                      }`}
                    >
                      Plantilla
                    </button>
                    <button
                      type="button"
                      data-testid="wall-mode-free"
                      aria-pressed={layoutMode === 'free'}
                      onClick={() => handleSetLayoutMode('free')}
                      className={`h-6 px-2 rounded-md text-[11px] whitespace-nowrap transition-colors cursor-pointer ${
                        layoutMode === 'free'
                          ? 'bg-algarrobo text-alabaster font-semibold'
                          : 'text-muted hover:text-ink font-medium'
                      }`}
                    >
                      Mover libre
                    </button>
                  </div>

                  <button
                    type="button"
                    data-testid="wall-fullscreen-btn"
                    onClick={() => setIsFullscreenOpen(true)}
                    aria-label="Ver en grande"
                    title="Ver en grande"
                    className="w-7 h-7 rounded-lg border border-hairline bg-alabaster hover:bg-linen text-ink flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                  >
                    <svg
                      className="w-3.5 h-3.5 text-algarrobo"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M4 8V4h4m8 0h4v4M4 16v4h4m8 0h4v-4"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Simulador fotográfico real a proporción 4:3 (sin recorte ni deformación) */}
              <div
                ref={stageContainerRef}
                className="w-full aspect-[4/3] max-h-[43dvh] lg:max-h-none lg:max-w-[min(100%,calc((100dvh-230px)*1.3333))] mx-auto overflow-hidden border-y border-black/10 lg:border lg:border-black/15 lg:rounded-xl shadow-inner bg-[#ECE8E0]"
              >
                {renderWallStageCanvas()}
              </div>

              {/* Micro-barra informativa de 1 línea (una sola vez por sesión) */}
              {showHintBar && (
                <div
                  data-testid="wall-hint-bar"
                  className="flex items-center justify-between gap-2 px-2.5 py-1 bg-linen/70 border-b border-hairline/70 lg:border-b-0 lg:rounded-lg lg:mt-1.5 text-[10px] sm:text-[11px] tracking-[-0.01em] sm:tracking-normal text-muted"
                >
                  <p className="min-w-0 truncate">
                    Tocá un cuadro para editarlo · Escala real según tu pared y mueble
                  </p>
                  <button
                    type="button"
                    data-testid="wall-hint-dismiss"
                    onClick={dismissHintBar}
                    aria-label="Cerrar sugerencia"
                    className="w-5 h-5 rounded-full hover:bg-black/10 text-ink/70 hover:text-ink flex items-center justify-center shrink-0 cursor-pointer leading-none text-sm"
                  >
                    ×
                  </button>
                </div>
              )}

              <div className="hidden lg:block">{renderFreeControlsAndAlerts()}</div>
            </div>
          </div>

          {/* ZONA CENTRAL SCROLLEABLE (móvil/tablet) · COLUMNA DERECHA (PC): 2 PESTAÑAS [ Diseño | Tu pared ] */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain lg:overflow-visible px-1.5 pt-1.5 pb-10 sm:pb-12 lg:p-0 lg:pb-4">
            <div className="lg:hidden mb-1.5 empty:hidden">{renderFreeControlsAndAlerts()}</div>

            <div className="rounded-xl lg:rounded-2xl border border-hairline bg-alabaster overflow-hidden">
              <div
                role="tablist"
                aria-label="Opciones de Armá tu pared"
                className="grid grid-cols-2 border-b border-hairline bg-linen/50 p-1 gap-1"
              >
                {(
                  [
                    { id: 'diseno', label: 'Diseño' },
                    { id: 'pared', label: 'Tu pared' },
                  ] as const
                ).map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      data-testid={`wall-tab-${tab.id}`}
                      onClick={() => setActiveTab(tab.id)}
                      className={`min-h-[34px] px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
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

              <div className="p-2.5 sm:p-3">
                {activeTab === 'diseno' && renderDesignTab()}
                {activeTab === 'pared' && renderWallTab()}
              </div>
            </div>

            {/* Editor único de cuadro y marco, solo en "Diseño" (nunca repetido en "Tu pared") */}
            {activeTab === 'diseno' && selectedPlacedFrame && (
              <div
                ref={inlineEditorRef}
                data-testid="wall-selected-editor"
                className="mt-2 rounded-xl lg:rounded-2xl border border-algarrobo/35 bg-linen/45 p-2.5 sm:p-3"
              >
                {renderSelectedEditorBody(selectedPlacedFrame)}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ZONA INFERIOR FIJA: BARRA DE COMPRA (sticky en escritorio para no tapar el footer) */}
      <div
        data-testid="wall-sticky-buy-bar"
        className="shrink-0 z-30 bg-alabaster/98 backdrop-blur-md border-t border-hairline shadow-[0_-2px_14px_rgba(28,24,20,0.08)] py-2.5 px-3 sm:px-6 pb-[max(0.625rem,env(safe-area-inset-bottom))] lg:sticky lg:bottom-0 lg:inset-x-0"
      >
        <div className="max-w-[1400px] mx-auto flex items-center justify-between gap-2.5">
          <div className="min-w-0 flex-1 tabular-nums">
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className="font-serif text-lg sm:text-xl font-semibold text-ink leading-tight whitespace-nowrap">
                {formatARS(pricing.finalTotal)}
              </span>
              {pricing.qualifiesForSet && pricing.setDiscount > 0 && (
                <span className="text-[11px] font-semibold text-algarrobo leading-tight whitespace-nowrap">
                  {pricing.setDiscountPctLabel}% OFF
                </span>
              )}
            </div>
            <p className="text-[11px] sm:text-xs text-muted leading-snug mt-0.5">
              {pricing.count > 0
                ? `3 cuotas sin interés de ${formatARS(pricing.installmentAmount)}`
                : 'Elegí una plantilla para calcular el total'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <a
              href={pricing.count > 0 ? whatsAppProposalUrl : undefined}
              target="_blank"
              rel="noopener noreferrer"
              aria-disabled={pricing.count === 0}
              aria-label="Enviar propuesta por WhatsApp"
              title="Enviar por WhatsApp"
              data-testid="wall-whatsapp-proposal-btn"
              onClick={(e) => {
                if (pricing.count === 0) e.preventDefault();
              }}
              className={`h-9 w-9 sm:h-10 sm:w-10 rounded-lg border border-hairline bg-linen/70 hover:bg-ink hover:text-alabaster text-ink flex items-center justify-center transition-colors shrink-0 ${
                pricing.count === 0 ? 'opacity-40 pointer-events-none' : ''
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" />
              </svg>
            </a>

            <button
              type="button"
              onClick={handleAddAllToCart}
              disabled={pricing.count === 0}
              data-testid="wall-add-all-cart-btn"
              className="h-9 sm:h-10 px-3 sm:px-4 rounded-lg bg-algarrobo text-alabaster hover:bg-algarroboDark disabled:opacity-40 text-xs font-semibold whitespace-nowrap transition-colors shadow-xs cursor-pointer"
            >
              <span className="sm:hidden">Agregar al carrito</span>
              <span className="hidden sm:inline">
                {pricing.count === 0
                  ? 'Agregar al carrito'
                  : pricing.count === 1
                    ? 'Agregar 1 cuadro'
                    : `Agregar ${pricing.count} cuadros al carrito`}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Modal de pantalla completa "Ver en grande" en proporción 5×7 móvil / 4:3 PC */}
      {isFullscreenOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Vista en grande de tu pared"
          data-testid="wall-fullscreen-modal"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsFullscreenOpen(false);
          }}
          className="fixed inset-0 z-50 bg-ink/88 backdrop-blur-sm flex flex-col p-3 sm:p-6"
        >
          <div className="flex items-center justify-between gap-3 pb-3 text-white shrink-0">
            <p className="font-serif text-lg sm:text-xl font-medium truncate">
              {activeTemplate ? activeTemplate.name : 'Composición personalizada'}
            </p>
            <button
              type="button"
              onClick={() => setIsFullscreenOpen(false)}
              data-testid="wall-fullscreen-close-btn"
              className="h-9 px-4 rounded-full bg-alabaster text-ink hover:bg-linen text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Cerrar
            </button>
          </div>
          <div className="flex-1 min-h-0 flex items-center justify-center">
            <div
              ref={fullscreenContainerRef}
              className="w-full h-full max-h-[82dvh] lg:h-auto lg:aspect-[4/3] lg:max-w-[min(100%,calc(82dvh*1.3333),1160px)] overflow-hidden rounded-xl border border-white/15 shadow-2xl"
            >
              {renderWallStageCanvas(true)}
            </div>
          </div>
        </div>
      )}

      {/* Modal "Cambiar obra" / "Agregar cuadro" con UN SOLO scroll fluido */}
      {pickerState && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={pickerState.mode === 'add' ? 'Agregar cuadro a la pared' : 'Cambiar obra'}
          data-testid="wall-picker-modal"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPickerState(null);
          }}
          className="fixed inset-0 z-50 bg-ink/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="bg-alabaster text-ink w-full sm:max-w-2xl max-h-[92dvh] rounded-t-3xl sm:rounded-2xl border border-hairline shadow-2xl flex flex-col overflow-hidden">
            {/* Header fijo compacto */}
            <div className="py-3 px-4 sm:px-6 border-b border-hairline flex items-center justify-between gap-3 shrink-0 bg-alabaster">
              <div className="min-w-0">
                <h2 className="font-serif text-lg sm:text-xl font-medium text-ink leading-tight">
                  {pickerState.mode === 'add' ? 'Agregar cuadro' : 'Cambiar obra'}
                </h2>
                <p className="text-xs text-muted mt-0.5">
                  Elegí entre las 55 obras del catálogo.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPickerState(null)}
                aria-label="Cerrar selector"
                className="w-9 h-9 rounded-full border border-hairline bg-linen/60 hover:bg-linen text-ink flex items-center justify-center shrink-0 cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Cuerpo central con UN SOLO scroll fluido */}
            <div
              data-testid="wall-picker-scroll-body"
              className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-3 space-y-3"
            >
              <div className="relative">
                <svg
                  className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-3.35z"
                  />
                </svg>
                <input
                  type="search"
                  value={pickerQuery}
                  onChange={(e) => setPickerQuery(e.target.value)}
                  placeholder="Buscar por título o lugar..."
                  data-testid="wall-picker-search"
                  className="w-full h-10 pl-9 pr-3 rounded-lg border border-hairline bg-white text-sm text-ink placeholder:text-muted/75 focus:outline-none focus:border-algarrobo"
                />
              </div>

              {/* 2 tiras de filtros horizontales deslizables */}
              <div className="space-y-1.5">
                <div
                  className="flex flex-nowrap overflow-x-auto no-scrollbar gap-1.5 pb-1"
                  role="group"
                  aria-label="Filtrar por colección"
                >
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
                        className={`h-8 px-3 rounded-md text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                          active
                            ? 'border-[1.5px] border-ink bg-linen text-ink font-semibold'
                            : 'border border-hairline bg-alabaster text-muted hover:text-ink font-medium'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div
                  className="flex flex-nowrap overflow-x-auto no-scrollbar gap-1.5 pb-1"
                  role="group"
                  aria-label="Filtrar por orientación"
                >
                  {(
                    [
                      { id: 'todas', label: 'Todas' },
                      { id: 'portrait', label: 'Verticales' },
                      { id: 'landscape', label: 'Horizontales' },
                    ] as const
                  ).map((orient) => {
                    const active = pickerOrientation === orient.id;
                    return (
                      <button
                        key={orient.id}
                        type="button"
                        data-testid={`wall-picker-orient-${orient.id}`}
                        onClick={() => setPickerOrientation(orient.id)}
                        className={`h-8 px-3 rounded-md text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                          active
                            ? 'bg-ink text-alabaster font-semibold'
                            : 'border border-hairline bg-alabaster text-muted hover:text-ink font-medium'
                        }`}
                      >
                        {orient.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Grilla grande de fotos sin scroll anidado */}
              {pickerFilteredCatalog.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <p className="text-sm text-muted">No encontramos obras con esos filtros.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setPickerQuery('');
                      setPickerSeries('todas');
                      setPickerOrientation('todas');
                    }}
                    className="text-xs font-semibold text-algarrobo hover:underline cursor-pointer"
                  >
                    Ver todas las obras
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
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
                        className={`group text-left rounded-xl border overflow-hidden transition-all cursor-pointer ${
                          active
                            ? 'border-algarrobo ring-2 ring-algarrobo/35 bg-linen/60'
                            : 'border-hairline bg-alabaster hover:border-ink/35'
                        }`}
                      >
                        <div className="aspect-[4/3] w-full bg-linen overflow-hidden relative animate-pulse">
                          <img
                            src={art.pureImage || art.image}
                            alt={art.title}
                            loading="lazy"
                            onLoad={(e) => {
                              e.currentTarget.parentElement?.classList.remove('animate-pulse');
                              e.currentTarget.classList.remove('opacity-0');
                            }}
                            onError={(e) => {
                              e.currentTarget.parentElement?.classList.remove('animate-pulse');
                              e.currentTarget.classList.remove('opacity-0');
                            }}
                            className="w-full h-full object-cover opacity-0 transition-opacity duration-300"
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
                            {art.location} ·{' '}
                            {art.orientation === 'landscape' ? 'Horizontal' : 'Vertical'}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Selectores de Medidas y Marco dentro del flujo scrollable */}
              <div className="pt-4 mt-2 border-t border-hairline space-y-3">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-muted">
                      Medidas:{' '}
                      <strong className="text-ink font-semibold">
                        {SIZE_PRICES[pickerEffectiveSize]?.label}
                      </strong>
                    </span>
                    {isLimitedSize(pickerEffectiveSize) && (
                      <span className="text-[11.5px] font-semibold text-algarrobo">
                        Edición limitada numerada · 15 ejemplares
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {SIZE_KEYS.map((sizeKey) => {
                      if (!isSizeAvailableForArtwork(pickerSelectedArtwork, sizeKey)) return null;
                      const active = pickerEffectiveSize === sizeKey;
                      return (
                        <button
                          key={sizeKey}
                          type="button"
                          onClick={() =>
                            setPickerState((prev) => (prev ? { ...prev, size: sizeKey } : prev))
                          }
                          className={`h-8 px-2.5 rounded-md text-xs tabular-nums whitespace-nowrap transition-colors cursor-pointer ${
                            active
                              ? 'border-[1.5px] border-ink bg-linen text-ink font-semibold'
                              : 'border border-hairline bg-alabaster text-ink hover:border-ink/45'
                          }`}
                        >
                          {SIZE_PRICES[sizeKey].label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5 pb-1">
                  <p className="text-xs text-muted">
                    Marco y terminación:{' '}
                    <strong className="text-ink font-semibold">
                      {FINISH_OPTIONS.find((f) => f.id === pickerState.finish)?.name}
                    </strong>
                  </p>
                  <FinishOptionGrid
                    selectedFinish={pickerState.finish}
                    onSelect={(finishId) =>
                      setPickerState((prev) => (prev ? { ...prev, finish: finishId } : prev))
                    }
                  />
                </div>
              </div>
            </div>

            {/* Footer fijo de 1 fila con "Aplicar cambio" */}
            <div className="py-3 px-4 sm:px-6 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-hairline bg-linen/70 flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <p className="text-xs text-muted truncate tabular-nums">
                  {pickerSelectedArtwork.title} · {pickerDims?.outerLabel}
                </p>
                <p className="text-base font-serif font-semibold text-ink tabular-nums leading-tight">
                  {formatARS(pickerUnitPrice)}
                </p>
              </div>
              <button
                type="button"
                onClick={handleConfirmPicker}
                data-testid="wall-picker-confirm-btn"
                className="min-h-[42px] px-4 sm:px-5 rounded-xl bg-algarrobo text-alabaster hover:bg-algarroboDark text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {pickerState.mode === 'add' ? 'Agregar a la pared' : 'Aplicar cambio'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal breve "? Cómo funciona" con 4 pasos visuales */}
      {isHelpOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Cómo funciona Armá tu pared"
          data-testid="wall-help-modal"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsHelpOpen(false);
          }}
          className="fixed inset-0 z-50 bg-ink/65 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-alabaster text-ink w-full max-w-md rounded-2xl border border-hairline p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-algarrobo font-semibold">
                  Guía rápida
                </p>
                <h2 className="font-serif text-2xl font-medium text-ink leading-tight mt-0.5">
                  Cómo funciona Armá tu pared
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsHelpOpen(false)}
                aria-label="Cerrar guía"
                className="w-8 h-8 rounded-full hover:bg-black/5 flex items-center justify-center text-ink shrink-0 cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <ol className="space-y-3 text-sm leading-relaxed">
              {[
                {
                  n: '1',
                  title: 'Elegí una plantilla base',
                  desc: '10 composiciones a escala real pensadas para livings, dormitorios y estudios.',
                },
                {
                  n: '2',
                  title: 'Tocá cualquier cuadro en la pared',
                  desc: 'Cambiá la foto, la medida o el tipo de marco en segundos.',
                },
                {
                  n: '3',
                  title: 'Activá "Mover libre"',
                  desc: 'Arrastrá y reorganizá los cuadros a tu gusto (y volvé a "Plantilla" cuando quieras alinearlos automáticamente).',
                },
                {
                  n: '4',
                  title: 'Entrá a "Tu pared"',
                  desc: 'Elegí el color de tu pared, sus medidas en cm y el mueble de referencia para ver la escala real exacta.',
                },
              ].map((step) => (
                <li key={step.n} className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-linen border border-algarrobo/35 text-algarrobo text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    {step.n}
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold text-ink leading-snug">{step.title}</p>
                    <p className="text-muted text-[13px] leading-snug mt-0.5">{step.desc}</p>
                  </div>
                </li>
              ))}
            </ol>

            <button
              type="button"
              onClick={() => setIsHelpOpen(false)}
              className="w-full py-2.5 px-4 rounded-full bg-ink text-alabaster hover:bg-algarrobo text-sm font-semibold transition-colors cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
