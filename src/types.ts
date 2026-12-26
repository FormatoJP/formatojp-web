export type TabKey =
  | 'inicio'
  | 'autoctono'
  | 'ciudad-secreta'
  | 'arma-tu-pared'
  | 'taller'
  | 'sobre';

export type SeriesKey = 'autoctono' | 'ciudad-secreta';

export type AutoctonoSegmentKey =
  | 'monte-tierra-y-flora'
  | 'oficios'
  | 'arquitectura-y-caminos'
  | 'animales';

export interface AutoctonoSegmentSpec {
  key: AutoctonoSegmentKey;
  indexLabel: string;
  label: string;
  subtitle: string;
}

export type SizeKey = '20x30' | '30x40' | '40x60' | '50x70' | '60x80';

export type FinishId =
  | 'algarrobo-paspartu'
  | 'algarrobo-sangre'
  | 'algarrobo-ahumado'
  | 'algarrobo-ahumado-sangre'
  | 'lamina-tubo';

export type RoomEnvKey = 'living-claro' | 'living-oscuro' | 'dormitorio' | 'estudio';

export type WallArrangement = 'single' | 'diptych' | 'triptych';

export type ShippingMode = 'argentina' | 'exterior';

export type PaymentMode = 'transferencia' | 'mercadopago';

export interface SizeSpec {
  label: string;
  wCm: number;
  hCm: number;
  price: number;
  transferPrice: number;
  decorGuide: string;
}

export interface FinishOption {
  id: FinishId;
  name: string;
  shortDesc: string;
  desc: string;
  type: 'base' | 'multiplier' | 'addon' | 'multiplier-addon';
  value: number;
  addon?: number;
}

export interface RoomStyle {
  key: RoomEnvKey;
  buttonLabel: string;
  wallBg: string;
  furnBg: string;
  furnText: string;
  label: string;
}

export interface ArtworkCoordinates {
  lat: number;
  lng: number;
  placeLabel?: string;
  display?: string;
}

export interface RawArtworkData {
  title: string;
  location: string;
  coordinates?: ArtworkCoordinates;
  catalogNumber?: number;
  category?: string;
  subcollection?: string | null;
  segment?: AutoctonoSegmentKey;
  atmosphere: string;
  orientation?: 'portrait' | 'landscape';
  featured: boolean;
  isLimitedEdition: boolean;
  editionText?: string;
  availableSizes: SizeKey[];
  productionTime: string;
  story?: string;
  logNote: string;
  images: string[];
}

export interface Artwork extends RawArtworkData {
  id: string;
  seriesIndex: number;
  series: SeriesKey;
  seriesLabel: string;
  images: [string, string];
  image: string;
  pureImage: string;
}

export interface CartItem {
  artworkId: string;
  title: string;
  seriesLabel: string;
  image: string;
  size: SizeKey;
  sizeLabel: string;
  finish: FinishId;
  finishName: string;
  unitPrice: number;
  qty: number;
}

export interface CartTotals {
  subtotal: number;
  setDiscount: number;
  transferDiscount: number;
  discount: number;
  total: number;
  totalCount: number;
  qualifiesForSet: boolean;
  appliedDiscountSource: 'none' | 'transferencia' | 'conjunto';
}

export interface GiftOptions {
  isGift: boolean;
  note?: string;
}

export interface CustomerInfo {
  name: string;
  phone: string;
  province: string;
  city: string;
}

export interface SimulatorGeometry {
  wallWidthCm: number;
  arrangement: WallArrangement;
  panelCount: number;
  gapCm: number;
  gapPx: number;
  isLamina: boolean;
  isSmoked: boolean;
  hasPaspartu: boolean;
  isLargeFormat: boolean;
  innerWidthCm: number;
  innerHeightCm: number;
  framedWidthCm: number;
  framedHeightCm: number;
  frameThicknessCm: number;
  frameThicknessMm: number;
  matCm: number;
  totalWidthCm: number;
  totalHeightCm: number;
  combinedWidthCm: number;
  widthPercent: number;
  combinedWidthPercent: number;
  framePx: number;
  matPaddingPx: number;
}

export interface CraftLayer {
  num: number;
  title: string;
  desc: string;
  imageUrl: string;
  imageAlt: string;
}

export interface FaqItem {
  q: string;
  a: string;
}
