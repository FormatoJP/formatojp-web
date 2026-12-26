import algarroboNaturalDetailImg from '../assets/images/algarrobo_natural_detail_1796872538959.jpg';
import algarroboOscuroDetailImg from '../assets/images/algarrobo_oscuro_detail_1796872547898.jpg';
import tallerAlgarroboCraftImg from '../assets/images/taller_algarrobo_craft_1796872540171.jpg';
import marcoDorsoSelladoImg from '../assets/images/marco_dorso_sellado_1796872541430.jpg';
import autorRetratoSantiagoImg from '../assets/images/autor_retrato_santiago_1796872541823.jpg';
import roomLivingClaroImg from '../assets/images/room_living_claro_4x5_1797291067780.jpg';
import roomLivingOscuroImg from '../assets/images/room_living_oscuro_4x5_1797291069455.jpg';
import roomDormitorioImg from '../assets/images/room_dormitorio_4x5_1797291068523.jpg';
import roomEstudioImg from '../assets/images/room_estudio_4x5_1797291070281.jpg';
import roomSalonAmplioImg from '../assets/images/room_salon_amplio_1797632597911.jpg';
import roomPasilloGaleriaImg from '../assets/images/room_pasillo_galeria_1797632598594.jpg';
import roomEscaleraImg from '../assets/images/room_escalera_arquitectonica_1797632597999.jpg';
import roomLivingClaro4x3Img from '../assets/images/room_living_claro_1796916924565.jpg';
import roomDormitorio4x3Img from '../assets/images/room_dormitorio_1796916928005.jpg';
import ciudadSecretaPortalImg from '../assets/images/ciudad_secreta_puente_portal.jpg';
import locomotora9090RoomImg from '../assets/images/locomotora_9090_room_v2.jpg';
import locomotora9090PureImg from '../assets/images/locomotora_9090_pure_v2.jpg';
import heroPortadaWebp from '../assets/images/hero_1_portada_v2.webp';
import heroPortadaJpg from '../assets/images/hero_1_portada_v2.jpg';
import type { RoomEnvKey } from '../types';

const BUNDLED_CATALOG_IMAGE_MAP: Record<string, string> = {
  '/assets/catalog/hero-1.webp': heroPortadaWebp,
  '/assets/catalog/hero-1.jpg': heroPortadaJpg,
  '/assets/catalog/locomotora-9090-room.jpg': locomotora9090RoomImg,
  '/assets/catalog/locomotora-9090-pure.jpg': locomotora9090PureImg,
  '/assets/catalog/ciudad-secreta-portal.jpg': ciudadSecretaPortalImg,
};

export function resolveArtworkImageUrl(url: string): string {
  return BUNDLED_CATALOG_IMAGE_MAP[url] ?? url;
}

export type WallSampleSceneId =
  | 'living-claro'
  | 'living-oscuro'
  | 'dormitorio'
  | 'estudio'
  | 'salon-amplio'
  | 'pasillo-galeria'
  | 'escalera';

export interface WallSampleSceneSpec {
  id: WallSampleSceneId;
  label: string;
  image: string;
  alt: string;
  isDark: boolean;
  /** Relación ancho/alto del contenedor del ambiente listo */
  aspectRatio: number;
  /** Encuadre CSS de la fotografía del ambiente */
  imgClass: string;
  /** Zona segura sobre la pared libre del ambiente donde se cuelga la plantilla (% del visor) */
  hangBox: {
    leftPct: number;
    topPct: number;
    widthPct: number;
    heightPct: number;
  };
  /** Sombra realista proyectada por los marcos según la dirección de luz del ambiente */
  frameShadow: string;
  /** Referencia aproximada del ancho del mueble principal en el ambiente (para la calculadora 2/3) */
  furnitureWidthCm: number;
}

export const WALL_SAMPLE_SCENES: Record<WallSampleSceneId, WallSampleSceneSpec> = {
  'living-claro': {
    id: 'living-claro',
    label: 'Living claro · Sofá de lino',
    image: roomLivingClaroImg,
    alt: 'Living luminoso de yeso claro con sofá de lino beige',
    isDark: false,
    aspectRatio: 5 / 4,
    imgClass: 'object-cover object-[50%_88%]',
    hangBox: { leftPct: 12, topPct: 7, widthPct: 82, heightPct: 48 },
    frameShadow: '6px 12px 22px rgba(24, 19, 14, 0.30), 2px 4px 8px rgba(24, 19, 14, 0.18)',
    furnitureWidthCm: 200,
  },
  'living-oscuro': {
    id: 'living-oscuro',
    label: 'Living carbón · Sofá de cuero',
    image: roomLivingOscuroImg,
    alt: 'Living contemporáneo oscuro con sofá de cuero coñac y luz cenital',
    isDark: true,
    aspectRatio: 5 / 4,
    imgClass: 'object-cover object-[50%_82%]',
    hangBox: { leftPct: 8, topPct: 8, widthPct: 84, heightPct: 50 },
    frameShadow: '0 14px 28px rgba(0, 0, 0, 0.62), 0 4px 10px rgba(0, 0, 0, 0.42)',
    furnitureWidthCm: 220,
  },
  dormitorio: {
    id: 'dormitorio',
    label: 'Dormitorio · Cabecera en roble',
    image: roomDormitorioImg,
    alt: 'Dormitorio arena mate con respaldo de roble natural y lino',
    isDark: false,
    aspectRatio: 5 / 4,
    imgClass: 'object-cover object-[50%_62%]',
    hangBox: { leftPct: 15, topPct: 9, widthPct: 74, heightPct: 40 },
    frameShadow: '5px 10px 20px rgba(28, 22, 16, 0.28), 2px 3px 6px rgba(28, 22, 16, 0.16)',
    furnitureWidthCm: 160,
  },
  estudio: {
    id: 'estudio',
    label: 'Estudio · Escritorio de madera',
    image: roomEstudioImg,
    alt: 'Estudio minimalista con pared mineral gris y escritorio de madera maciza',
    isDark: false,
    aspectRatio: 5 / 4,
    imgClass: 'object-cover object-[50%_86%]',
    hangBox: { leftPct: 12, topPct: 7, widthPct: 82, heightPct: 50 },
    frameShadow: '6px 12px 22px rgba(24, 20, 16, 0.28), 2px 4px 8px rgba(24, 20, 16, 0.16)',
    furnitureWidthCm: 170,
  },
  'salon-amplio': {
    id: 'salon-amplio',
    label: 'Living galería · Credenza de roble',
    image: roomSalonAmplioImg,
    alt: 'Living amplio de paredes claras con credenza baja de roble natural',
    isDark: false,
    aspectRatio: 4 / 3,
    imgClass: 'object-cover object-center',
    hangBox: { leftPct: 11, topPct: 9, widthPct: 80, heightPct: 56 },
    frameShadow: '6px 12px 22px rgba(24, 19, 14, 0.26), 2px 4px 8px rgba(24, 19, 14, 0.15)',
    furnitureWidthCm: 220,
  },
  'pasillo-galeria': {
    id: 'pasillo-galeria',
    label: 'Pasillo galería · Muro arena',
    image: roomPasilloGaleriaImg,
    alt: 'Pasillo de galería minimalista con muro arena cálido y piso de roble',
    isDark: false,
    aspectRatio: 4 / 3,
    imgClass: 'object-cover object-center',
    hangBox: { leftPct: 11, topPct: 9, widthPct: 78, heightPct: 64 },
    frameShadow: '6px 12px 22px rgba(28, 22, 16, 0.28), 2px 4px 8px rgba(28, 22, 16, 0.16)',
    furnitureWidthCm: 0,
  },
  escalera: {
    id: 'escalera',
    label: 'Caja de escalera · Roble y hierro',
    image: roomEscaleraImg,
    alt: 'Escalera arquitectónica de roble y baranda negra contra pared gris mineral',
    isDark: false,
    aspectRatio: 4 / 3,
    imgClass: 'object-cover object-center',
    hangBox: { leftPct: 8, topPct: 6, widthPct: 71, heightPct: 50 },
    frameShadow: '6px 12px 22px rgba(24, 20, 16, 0.28), 2px 4px 8px rgba(24, 20, 16, 0.16)',
    furnitureWidthCm: 0,
  },
};

export const EDITORIAL_ASSETS = {
  algarroboNaturalDetail: algarroboNaturalDetailImg,
  algarroboOscuroDetail: algarroboOscuroDetailImg,
  tallerAlgarroboCraft: tallerAlgarroboCraftImg,
  marcoDorsoSellado: marcoDorsoSelladoImg,
  autorRetratoSantiago: autorRetratoSantiagoImg,
  ciudadSecretaPortal: ciudadSecretaPortalImg,
  heroPortadaWebp,
  heroPortadaJpg,
} as const;

export const WALL_BUILDER_PHOTO_ASSETS = {
  sofa: roomLivingClaro4x3Img,
  cama: roomDormitorio4x3Img,
  aparador: roomSalonAmplioImg,
  pared: roomPasilloGaleriaImg,
} as const;

export interface SimulatorRoomScene {
  image: string;
  alt: string;
  /** Ancho físico real visible de la pared completa en centímetros tras el encuadre y zoom de cámara */
  wallWidthCm: number;
  /** Ancho físico real del mueble de referencia en centímetros (sofá, respaldo de cama o escritorio) */
  furnitureWidthCm: number;
  /** Porcentaje exacto del ancho del visor que ocupa el mueble de referencia tras el zoom */
  sofaWidthPct: number;
  hangTopPct: number;
  hangBottomPct: number;
  hangCenterXPct: number;
  bgImgClass: string;
  frameShadow: string;
}

export const SIMULATOR_ROOM_SCENES: Record<RoomEnvKey, SimulatorRoomScene> = {
  'living-claro': {
    image: roomLivingClaroImg,
    alt: 'Living luminoso con pared clara de yeso mate y sofá de lino beige de 170 cm',
    // Sofá crudo = 69.6% del ancho × scale 1.24 = 86.3% del visor → 170 cm / 0.863 = 197 cm de muro visible
    wallWidthCm: 197,
    furnitureWidthCm: 170,
    sofaWidthPct: 86.3,
    hangTopPct: 6,
    hangBottomPct: 36,
    hangCenterXPct: 51,
    bgImgClass: 'object-cover object-[50%_62%] scale-[1.24] origin-[51%_92%]',
    frameShadow:
      '8px 16px 28px rgba(24, 19, 14, 0.34), 2px 5px 10px rgba(24, 19, 14, 0.22)',
  },
  'living-oscuro': {
    image: roomLivingOscuroImg,
    alt: 'Living contemporáneo con pared oscura carbón mate y sofá de cuero coñac de 175 cm',
    // Sofá crudo = 80.4% del ancho × scale 1.12 = 90.0% del visor → 175 cm / 0.900 = 194 cm de muro visible
    wallWidthCm: 194,
    furnitureWidthCm: 175,
    sofaWidthPct: 90.0,
    hangTopPct: 6,
    hangBottomPct: 34,
    hangCenterXPct: 50,
    bgImgClass: 'object-cover object-[50%_64%] scale-[1.12] origin-[50%_94%]',
    frameShadow:
      '0 18px 36px rgba(0, 0, 0, 0.68), 0 4px 12px rgba(0, 0, 0, 0.46)',
  },
  dormitorio: {
    image: roomDormitorioImg,
    alt: 'Dormitorio con pared arena mate y respaldo minimalista en roble natural y lino de 160 cm',
    // Respaldo crudo = 45.1% del ancho × scale 1.55 = 69.9% del visor → 160 cm / 0.699 = 229 cm de muro visible
    wallWidthCm: 229,
    furnitureWidthCm: 160,
    sofaWidthPct: 69.9,
    hangTopPct: 6,
    hangBottomPct: 44,
    hangCenterXPct: 53,
    bgImgClass: 'object-cover object-[50%_30%] scale-[1.55] origin-[53%_71%]',
    frameShadow:
      '7px 14px 26px rgba(28, 22, 16, 0.32), 2px 4px 8px rgba(28, 22, 16, 0.20)',
  },
  estudio: {
    image: roomEstudioImg,
    alt: 'Estudio luminoso con pared mineral gris claro y escritorio de madera maciza de 170 cm',
    // Escritorio crudo = 77.9% del ancho × scale 1.16 = 90.4% del visor → 170 cm / 0.904 = 188 cm de muro visible
    wallWidthCm: 188,
    furnitureWidthCm: 170,
    sofaWidthPct: 90.4,
    hangTopPct: 6,
    hangBottomPct: 34,
    hangCenterXPct: 50.5,
    bgImgClass: 'object-cover object-[50%_62%] scale-[1.16] origin-[50.5%_92%]',
    frameShadow:
      '7px 14px 26px rgba(24, 20, 16, 0.32), 2px 4px 8px rgba(24, 20, 16, 0.20)',
  },
};

export interface WorkshopGalleryItem {
  id: string;
  tag: string;
  title: string;
  caption: string;
  image: string;
  alt: string;
}

export const WORKSHOP_GALLERY_ITEMS: WorkshopGalleryItem[] = [
  {
    id: 'natural-corner',
    tag: 'Madera maciza de algarrobo',
    title: 'Algarrobo Natural & Paspartú',
    caption:
      'Encuentro a 45° lijado a mano donde la veta cálida del algarrobo enmarca el paspartú libre de ácido y el vidrio protector.',
    image: algarroboNaturalDetailImg,
    alt: 'Detalle macro de esquina a 45 grados en marco de algarrobo natural con paspartú blanco y vidrio',
  },
  {
    id: 'oscuro-corner',
    tag: 'Tratamiento profundo',
    title: 'Algarrobo Oscuro',
    caption:
      'Teñido artesanal que profundiza la veta sin ocultarla, ideal para fotografía de alto contraste y paredes luminosas.',
    image: algarroboOscuroDetailImg,
    alt: 'Detalle macro de esquina en marco de algarrobo oscuro con paspartú blanco y vidrio',
  },
  {
    id: 'taller-oficio',
    tag: 'Oficio en Santiago del Estero',
    title: 'Pulido y Armado en Taller',
    caption:
      'Cada cuadro se corta, escuadra y termina uno a uno bajo demanda, respetando el peso y la nobleza de la madera del monte.',
    image: tallerAlgarroboCraftImg,
    alt: 'Artesano lijando y escuadrando un marco de algarrobo macizo en mesa de carpintería',
  },
  {
    id: 'dorso-sellado',
    tag: 'Conservación & Colgado',
    title: 'Dorso Sellado y Herraje Listo',
    caption:
      'Contratapa rígida de fibrofácil 3 mm con sellado perimetral contra humedad y polvo, más herraje metálico instalado.',
    image: marcoDorsoSelladoImg,
    alt: 'Parte trasera terminada de un cuadro con fibrofácil, cinta de sellado perimetral y herraje metálico',
  },
];
