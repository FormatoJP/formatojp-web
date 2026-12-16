import { FINISH_OPTIONS, WHATSAPP_NUMBER } from './catalog';
import { calculateOuterDimensions } from '../utils/pricing';
import type { Artwork, FinishId, SizeKey } from '../types';

export type ShippingZoneKey =
  | 'local'
  | 'santiago-interior'
  | 'noa'
  | 'centro-litoral'
  | 'patagonia'
  | 'exterior';

export interface ShippingDestination {
  id: string;
  label: string;
  zone: ShippingZoneKey;
  transitEstimate: string;
  dispatchNote: string;
}

export const WORKSHOP_PREP_TIME = '5 a 7 días hábiles';

export const SHIPPING_DESTINATIONS: ShippingDestination[] = [
  {
    id: 'sgo-capital',
    label: 'Santiago del Estero (Capital / La Banda)',
    zone: 'local',
    transitEstimate: 'Coordinación directa en el día',
    dispatchNote: 'Retiro en taller o entrega local coordinada sin costo en Capital y La Banda.',
  },
  {
    id: 'sgo-interior',
    label: 'Santiago del Estero (Interior)',
    zone: 'santiago-interior',
    transitEstimate: '2 a 4 días hábiles',
    dispatchNote: 'Despacho por encomienda o transporte local con embalaje reforzado.',
  },
  {
    id: 'caba',
    label: 'Ciudad Autónoma de Buenos Aires (CABA)',
    zone: 'centro-litoral',
    transitEstimate: '4 a 6 días hábiles',
    dispatchNote: 'Embalaje rígido con esquineros y vidrio protegido a domicilio o sucursal.',
  },
  {
    id: 'buenos-aires',
    label: 'Buenos Aires (GBA e Interior)',
    zone: 'centro-litoral',
    transitEstimate: '4 a 7 días hábiles',
    dispatchNote: 'Embalaje rígido reforzado con seguimiento desde Santiago del Estero.',
  },
  {
    id: 'cordoba',
    label: 'Córdoba',
    zone: 'centro-litoral',
    transitEstimate: '3 a 5 días hábiles',
    dispatchNote: 'Embalaje rígido con protección de esquinas y frente resguardado.',
  },
  {
    id: 'tucuman',
    label: 'Tucumán',
    zone: 'noa',
    transitEstimate: '2 a 4 días hábiles',
    dispatchNote: 'Envío regional ágil con embalaje reforzado para cuadros.',
  },
  {
    id: 'salta',
    label: 'Salta',
    zone: 'noa',
    transitEstimate: '3 a 5 días hábiles',
    dispatchNote: 'Envío regional con embalaje rígido y protección de vidrio.',
  },
  {
    id: 'jujuy',
    label: 'Jujuy',
    zone: 'noa',
    transitEstimate: '3 a 5 días hábiles',
    dispatchNote: 'Envío regional con embalaje rígido y protección de vidrio.',
  },
  {
    id: 'catamarca',
    label: 'Catamarca',
    zone: 'noa',
    transitEstimate: '2 a 4 días hábiles',
    dispatchNote: 'Envío regional con embalaje rígido y seguimiento.',
  },
  {
    id: 'la-rioja',
    label: 'La Rioja',
    zone: 'noa',
    transitEstimate: '3 a 5 días hábiles',
    dispatchNote: 'Envío regional con embalaje rígido y protección de esquinas.',
  },
  {
    id: 'santa-fe',
    label: 'Santa Fe',
    zone: 'centro-litoral',
    transitEstimate: '3 a 6 días hábiles',
    dispatchNote: 'Embalaje rígido reforzado con seguimiento a todo el litoral.',
  },
  {
    id: 'mendoza',
    label: 'Mendoza',
    zone: 'centro-litoral',
    transitEstimate: '4 a 7 días hábiles',
    dispatchNote: 'Embalaje rígido reforzado con protección de esquinas y vidrio.',
  },
  {
    id: 'entre-rios',
    label: 'Entre Ríos',
    zone: 'centro-litoral',
    transitEstimate: '4 a 7 días hábiles',
    dispatchNote: 'Embalaje rígido reforzado con seguimiento.',
  },
  {
    id: 'corrientes',
    label: 'Corrientes',
    zone: 'centro-litoral',
    transitEstimate: '4 a 6 días hábiles',
    dispatchNote: 'Embalaje rígido reforzado con seguimiento.',
  },
  {
    id: 'chaco',
    label: 'Chaco',
    zone: 'noa',
    transitEstimate: '3 a 5 días hábiles',
    dispatchNote: 'Envío regional con embalaje reforzado para cuadros.',
  },
  {
    id: 'misiones',
    label: 'Misiones',
    zone: 'centro-litoral',
    transitEstimate: '4 a 7 días hábiles',
    dispatchNote: 'Embalaje rígido reforzado con protección de esquinas y vidrio.',
  },
  {
    id: 'formosa',
    label: 'Formosa',
    zone: 'noa',
    transitEstimate: '4 a 6 días hábiles',
    dispatchNote: 'Embalaje rígido reforzado con seguimiento.',
  },
  {
    id: 'san-juan',
    label: 'San Juan',
    zone: 'centro-litoral',
    transitEstimate: '4 a 7 días hábiles',
    dispatchNote: 'Embalaje rígido reforzado con seguimiento.',
  },
  {
    id: 'san-luis',
    label: 'San Luis',
    zone: 'centro-litoral',
    transitEstimate: '4 a 7 días hábiles',
    dispatchNote: 'Embalaje rígido reforzado con seguimiento.',
  },
  {
    id: 'la-pampa',
    label: 'La Pampa',
    zone: 'centro-litoral',
    transitEstimate: '4 a 7 días hábiles',
    dispatchNote: 'Embalaje rígido reforzado con seguimiento.',
  },
  {
    id: 'neuquen',
    label: 'Neuquén',
    zone: 'patagonia',
    transitEstimate: '5 a 8 días hábiles',
    dispatchNote: 'Embalaje de alta resistencia con refuerzo especial para larga distancia.',
  },
  {
    id: 'rio-negro',
    label: 'Río Negro',
    zone: 'patagonia',
    transitEstimate: '5 a 8 días hábiles',
    dispatchNote: 'Embalaje de alta resistencia con refuerzo especial para larga distancia.',
  },
  {
    id: 'chubut',
    label: 'Chubut',
    zone: 'patagonia',
    transitEstimate: '5 a 9 días hábiles',
    dispatchNote: 'Embalaje de alta resistencia con refuerzo especial para larga distancia.',
  },
  {
    id: 'santa-cruz',
    label: 'Santa Cruz',
    zone: 'patagonia',
    transitEstimate: '6 a 9 días hábiles',
    dispatchNote: 'Embalaje de alta resistencia con refuerzo especial para larga distancia.',
  },
  {
    id: 'tierra-del-fuego',
    label: 'Tierra del Fuego',
    zone: 'patagonia',
    transitEstimate: '6 a 10 días hábiles',
    dispatchNote: 'Coordinamos correo o transporte aéreo según medida y terminación.',
  },
  {
    id: 'exterior',
    label: 'Exterior / Envío internacional',
    zone: 'exterior',
    transitEstimate: 'Courier internacional · según país',
    dispatchNote:
      'Para envíos fuera de Argentina recomendamos fotografía sin marco en tubo rígido protector.',
  },
];

export function isLargeFormatSize(sizeKey: SizeKey): boolean {
  return sizeKey === '50x70' || sizeKey === '60x80';
}

export function getShippingDestinationById(id: string): ShippingDestination {
  return (
    SHIPPING_DESTINATIONS.find((dest) => dest.id === id) || SHIPPING_DESTINATIONS[0]
  );
}

export function getShippingSafetyAdvisory(
  sizeKey: SizeKey,
  finishId: FinishId,
  destination: ShippingDestination,
): string | null {
  const isLamina = finishId === 'lamina-tubo';
  const isLarge = isLargeFormatSize(sizeKey);

  if (destination.zone === 'exterior') {
    return isLamina
      ? 'Envío internacional en tubo protector de alta resistencia: la forma más segura para que tu obra llegue intacta y lista para enmarcar en destino.'
      : 'Para envíos al exterior recomendamos la fotografía de autor en tubo protector de alta resistencia para enmarcar en destino sin riesgos de tránsito aéreo.';
  }

  if (isLarge && !isLamina && destination.zone !== 'local') {
    return 'Cuidado de gran formato: para proteger tu obra al resto del país, se despacha armada en algarrobo macizo + fotografía + paspartú (sin vidrio, lista para colocar vidrio local sin riesgo de rotura ni sobrepeso volumétrico) o por transporte especial a coordinar.';
  }

  return null;
}

export interface ShippingQuoteParams {
  artwork?: Artwork;
  sizeKey: SizeKey;
  finishId: FinishId;
  destination: ShippingDestination;
  cityDetail?: string;
}

export function buildShippingQuoteWhatsAppUrl({
  artwork,
  sizeKey,
  finishId,
  destination,
  cityDetail,
}: ShippingQuoteParams): string {
  const finishObj =
    FINISH_OPTIONS.find((f) => f.id === finishId) || FINISH_OPTIONS[0];
  const dims = calculateOuterDimensions(
    sizeKey,
    finishId,
    artwork?.orientation || 'portrait',
  );
  const measureSummary = dims.isLamina
    ? `${dims.innerLabel} (lámina sin marco)`
    : `${dims.innerLabel} (medida final con marco: ${dims.framedLabel})`;

  const trimmedCity = cityDetail?.trim();
  const destinationLine = trimmedCity
    ? `${destination.label} — ${trimmedCity}`
    : destination.label;

  const isLargeInterior =
    isLargeFormatSize(sizeKey) &&
    !dims.isLamina &&
    destination.zone !== 'local' &&
    destination.zone !== 'exterior';

  const lines = [
    artwork
      ? `Hola José, quiero coordinar el envío para la obra "${artwork.title}" (${artwork.seriesLabel}).`
      : 'Hola José, quiero cotizar el envío de un cuadro de FORMATO JP.',
    `• Medida: ${measureSummary}`,
    `• Terminación: ${finishObj.name}`,
    `• Destino: ${destinationLine}`,
    isLargeInterior
      ? 'Al ser gran formato, quiero consultar por despacho armado sin vidrio o transporte especial a medida.'
      : '¿Me pasás el costo y modalidad recomendada para este envío?',
  ];

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildLargeFormatInteriorWhatsAppUrl({
  artwork,
  sizeKey,
  finishId,
  destinationText,
}: {
  artwork: Artwork;
  sizeKey: SizeKey;
  finishId: FinishId;
  destinationText?: string;
}): string {
  const finishObj =
    FINISH_OPTIONS.find((f) => f.id === finishId) || FINISH_OPTIONS[0];
  const dims = calculateOuterDimensions(
    sizeKey,
    finishId,
    artwork.orientation || 'portrait',
  );
  const cleanDest = destinationText?.trim();

  const lines = [
    `Hola José, quiero coordinar el envío al interior para la obra "${artwork.title}" (${artwork.seriesLabel}) en gran formato.`,
    `• Medida elegida: ${dims.innerLabel} (final con marco: ${dims.framedLabel})`,
    `• Terminación: ${finishObj.name}`,
    cleanDest
      ? `• Localidad de destino: ${cleanDest}`
      : '• Localidad de destino: (te la indico por acá)',
    'Quisiera ver las opciones de despacho armado sin vidrio o transporte especial a medida.',
  ];

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}
