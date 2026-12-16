import algarroboNaturalDetailImg from '../assets/images/algarrobo_natural_detail_1796872538959.jpg';
import algarroboOscuroDetailImg from '../assets/images/algarrobo_oscuro_detail_1796872547898.jpg';
import tallerAlgarroboCraftImg from '../assets/images/taller_algarrobo_craft_1796872540171.jpg';
import marcoDorsoSelladoImg from '../assets/images/marco_dorso_sellado_1796872541430.jpg';
import autorRetratoSantiagoImg from '../assets/images/autor_retrato_santiago_1796872541823.jpg';
import roomLivingClaroImg from '../assets/images/room_living_claro_4x5_1797291067780.jpg';
import roomLivingOscuroImg from '../assets/images/room_living_oscuro_4x5_1797291069455.jpg';
import roomDormitorioImg from '../assets/images/room_dormitorio_4x5_1797291068523.jpg';
import roomEstudioImg from '../assets/images/room_estudio_4x5_1797291070281.jpg';
import type { RoomEnvKey } from '../types';

export const EDITORIAL_ASSETS = {
  algarroboNaturalDetail: algarroboNaturalDetailImg,
  algarroboOscuroDetail: algarroboOscuroDetailImg,
  tallerAlgarroboCraft: tallerAlgarroboCraftImg,
  marcoDorsoSellado: marcoDorsoSelladoImg,
  autorRetratoSantiago: autorRetratoSantiagoImg,
  ciudadSecretaPortal: '/assets/aistudio/_DSC8657__1__c534e7b5.jpg',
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
