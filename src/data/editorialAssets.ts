import algarroboNaturalDetailImg from '../assets/images/algarrobo_natural_detail_1796872538959.jpg';
import algarroboOscuroDetailImg from '../assets/images/algarrobo_oscuro_detail_1796872547898.jpg';
import tallerAlgarroboCraftImg from '../assets/images/taller_algarrobo_craft_1796872540171.jpg';
import marcoDorsoSelladoImg from '../assets/images/marco_dorso_sellado_1796872541430.jpg';
import autorRetratoSantiagoImg from '../assets/images/autor_retrato_santiago_1796872541823.jpg';
import ciudadSecretaPortalImg from '../assets/images/ciudad_secreta_portal_1796872541150.jpg';

export const EDITORIAL_ASSETS = {
  algarroboNaturalDetail: algarroboNaturalDetailImg,
  algarroboOscuroDetail: algarroboOscuroDetailImg,
  tallerAlgarroboCraft: tallerAlgarroboCraftImg,
  marcoDorsoSellado: marcoDorsoSelladoImg,
  autorRetratoSantiago: autorRetratoSantiagoImg,
  ciudadSecretaPortal: ciudadSecretaPortalImg,
} as const;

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
    tag: 'Madera maciza · 25 / 30 mm',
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
