import type {
  Artwork,
  CraftLayer,
  FaqItem,
  FinishOption,
  RawArtworkData,
  RoomEnvKey,
  RoomStyle,
  SizeKey,
  SizeSpec,
} from '../types';

export const WHATSAPP_NUMBER = '5493855799313';
export const BANK_ALIAS = 'FORMATOJP.ARTE';

export const HERO_IMAGE_URL = 'https://i.postimg.cc/WzSsbWz0/1.png';
export const HERO_FALLBACK_URL =
  'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=2000&q=85';

export const AUTOCTONO_PORTAL_IMAGE_URL = 'https://i.postimg.cc/h45pMM71/3-1.jpg';
export const CIUDAD_SECRETA_PORTAL_IMAGE_URL =
  'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?auto=format&fit=crop&w=1200&q=80';
export const AUTHOR_PORTRAIT_IMAGE_URL =
  'https://images.unsplash.com/photo-1554048612-b6a482bc67e5?auto=format&fit=crop&w=900&q=85';

// Precios y dimensiones reales por formato (Lista + 10% OFF Transferencia)
export const TRANSFER_DISCOUNT_PERCENT = 10;
export const SIZE_KEYS: SizeKey[] = ['20x30', '30x40', '40x60', '50x70', '60x80'];

export const SIZE_PRICES: Record<SizeKey, SizeSpec> = {
  '20x30': {
    label: '20 × 30 cm',
    wCm: 20,
    hCm: 30,
    price: 64900,
    transferPrice: 58400,
    decorGuide: 'Ideal para mesa de luz, estante o escritorio',
  },
  '30x40': {
    label: '30 × 40 cm',
    wCm: 30,
    hCm: 40,
    price: 92000,
    transferPrice: 82800,
    decorGuide: 'Perfecto para rincones íntimos o composiciones en pared',
  },
  '40x60': {
    label: '40 × 60 cm',
    wCm: 40,
    hCm: 60,
    price: 135000,
    transferPrice: 121500,
    decorGuide: 'Equilibrio ideal para paredes medianas o en díptico',
  },
  '50x70': {
    label: '50 × 70 cm',
    wCm: 50,
    hCm: 70,
    price: 179000,
    transferPrice: 161100,
    decorGuide: 'Protagonista sobre sillón de 1,80 a 2,20 m o respaldo de cama',
  },
  '60x80': {
    label: '60 × 80 cm',
    wCm: 60,
    hCm: 80,
    price: 229000,
    transferPrice: 206100,
    decorGuide: 'Escala de galería para muros amplios y livings principales',
  },
};

// Opciones de terminación en taller y envío internacional
export const FINISH_OPTIONS: FinishOption[] = [
  {
    id: 'algarrobo-paspartu',
    name: 'Algarrobo Natural + Paspartú Blanco',
    desc: 'Listón macizo pulido a mano con aire museográfico libre de ácido.',
    type: 'base',
    value: 0,
  },
  {
    id: 'algarrobo-sangre',
    name: 'Algarrobo Natural Sin Paspartú',
    desc: 'La fotografía ocupa todo el marco para un impacto contemporáneo (-5%).',
    type: 'multiplier',
    value: 0.95,
  },
  {
    id: 'algarrobo-ahumado',
    name: 'Algarrobo Oscuro + Paspartú',
    desc: 'Tratamiento profundo que realza contrastes y luces (+$6.000).',
    type: 'addon',
    value: 6000,
  },
  {
    id: 'lamina-tubo',
    name: 'Fotografía sin marco',
    desc: 'Ideal para envíos internacionales sin riesgo de rotura (-35%).',
    type: 'multiplier',
    value: 0.65,
  },
];

export const ROOM_STYLES: Record<RoomEnvKey, RoomStyle> = {
  'living-claro': {
    key: 'living-claro',
    buttonLabel: 'Living Pared Clara',
    wallBg: '#EAE5DC',
    furnBg: '#D2CBC0',
    furnText: 'rgba(24, 24, 22, 0.48)',
    label: 'Referencia sofá lino 200 cm',
  },
  'living-oscuro': {
    key: 'living-oscuro',
    buttonLabel: 'Living Pared Oscura',
    wallBg: '#2C2A27',
    furnBg: '#46413A',
    furnText: 'rgba(247, 246, 242, 0.55)',
    label: 'Referencia sofá cuero 200 cm',
  },
  dormitorio: {
    key: 'dormitorio',
    buttonLabel: 'Dormitorio',
    wallBg: '#E3DDD3',
    furnBg: '#B8A894',
    furnText: 'rgba(24, 24, 22, 0.5)',
    label: 'Referencia respaldo cama 200 cm',
  },
  estudio: {
    key: 'estudio',
    buttonLabel: 'Estudio / Escritorio',
    wallBg: '#DDE0DC',
    furnBg: '#7A5438',
    furnText: 'rgba(247, 246, 242, 0.65)',
    label: 'Referencia escritorio madera 180 cm',
  },
};

export const ROOM_LIST: RoomStyle[] = [
  ROOM_STYLES['living-claro'],
  ROOM_STYLES['living-oscuro'],
  ROOM_STYLES.dormitorio,
  ROOM_STYLES.estudio,
];

// Banco curado de obras de Autóctono (carrusel de 2 imágenes)
export const AUTOCTONO_DATA: RawArtworkData[] = [
  {
    title: 'Rey de los cielos',
    location: 'Santiago del Estero',
    atmosphere: 'Contraste y Sombra',
    featured: true,
    isLimitedEdition: true,
    editionText: 'Edición Limitada · 10 ejemplares numerados y firmados con certificado',
    availableSizes: ['40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story: 'Presencia imponente sobre el cielo del norte, capturada en su entorno natural.',
    logNote: 'Enmarcada con listón de algarrobo y paspartú libre de ácido.',
    images: ['https://i.postimg.cc/2jK2TTB3/1-3.jpg', 'https://i.postimg.cc/RCDXGGnn/1-1.jpg'],
  },
  {
    title: 'Quebracho del canal',
    location: 'Santiago del Estero',
    atmosphere: 'Calidez y Tierra',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story: 'La nobleza y resistencia del quebracho junto al curso de agua.',
    logNote: 'Tonos orgánicos calibrados para destacar en ambientes cálidos.',
    images: ['https://i.postimg.cc/8k0twwrf/2-3.jpg', 'https://i.postimg.cc/v8N3XX61/2-1.jpg'],
  },
  {
    title: 'Sauce Solo',
    location: 'Sauce Solo, Santiago del Estero',
    coordinates: { lat: -27.951, lng: -64.185, placeLabel: 'Sauce Solo, Santiago del Estero' },
    atmosphere: 'Calma y Horizonte',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story: 'Quietud y memoria en el paisaje de Sauce Solo.',
    logNote: 'Ideal para espacios serenos y paredes con luz natural.',
    images: ['https://i.postimg.cc/05BcZZJc/3-3.jpg', 'https://i.postimg.cc/h45pMM71/3-1.jpg'],
  },
  {
    title: 'Curiosas del monte',
    location: 'Monte santiagueño',
    atmosphere: 'Calidez y Tierra',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story: 'Miradas atentas y espontáneas descubiertas en el corazón del monte.',
    logNote: 'Fotografía documental sin manipulación.',
    images: ['https://i.postimg.cc/PfR2KK83/4-3.jpg', 'https://i.postimg.cc/66mYzzG1/4-1.jpg'],
  },
  {
    title: 'Charata de casa',
    location: 'Santiago del Estero',
    atmosphere: 'Calidez y Tierra',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story: 'La familiaridad de un ave emblemática del monte santiagueño.',
    logNote: 'Impresión de alta fidelidad con marco de algarrobo.',
    images: ['https://i.postimg.cc/7YJXR7gR/5-3.jpg', 'https://i.postimg.cc/qM6QFn8W/5-1.jpg'],
  },
  {
    title: 'Techo natural',
    location: 'Santiago del Estero',
    atmosphere: 'Calma y Horizonte',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story: 'Ramas, hojas y luz filtrada que cobijan como un techo vivo.',
    logNote: 'Composición natural de gran equilibrio visual.',
    images: ['https://i.postimg.cc/13pBmQ7f/6-3.jpg', 'https://i.postimg.cc/PrvK7ZWd/6-1.jpg'],
  },
  {
    title: 'Cocina del monte',
    location: 'Interior de Santiago del Estero',
    atmosphere: 'Calidez y Tierra',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story: 'El fuego, el encuentro y la cotidianidad de las cocinas del interior.',
    logNote: 'Tonos cálidos que armonizan con madera y espacios de reunión.',
    images: ['https://i.postimg.cc/dV86sYNG/7-3.jpg', 'https://i.postimg.cc/52wg4VKm/7-1.jpg'],
  },
  {
    title: 'Galería',
    location: 'Santiago del Estero',
    atmosphere: 'Calma y Horizonte',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story: 'Transición entre el interior y el aire libre donde transcurre la vida cotidiana.',
    logNote: 'Líneas y luz suave pensadas para galerías, livings o estudios.',
    images: ['https://i.postimg.cc/0NPfrBht/8-3.jpg', 'https://i.postimg.cc/3xg18TfV/8-1.jpg'],
  },
  {
    title: 'Locomotora 9090',
    location: 'Garza, Santiago del Estero',
    coordinates: { lat: -28.1512, lng: -63.5399, placeLabel: 'Estación Garza, Santiago del Estero' },
    atmosphere: 'Calidez y Tierra',
    featured: true,
    isLimitedEdition: true,
    editionText: 'Edición Limitada · 10 ejemplares numerados y firmados con certificado',
    availableSizes: ['40x60', '50x70', '60x80'],
    productionTime: 'Stock listo para entrega inmediata (24/48 hs)',
    story: 'La Bestia reposando para volver a repetir su eterno viaje de día a día.',
    logNote: 'Toma realizada en invierno en la ciudad de Garza.',
    images: ['https://i.postimg.cc/Xv48XzTM/9-3.jpg', 'https://i.postimg.cc/VNmR5V38/9-1.jpg'],
  },
  {
    title: 'Casero',
    location: 'Santiago del Estero',
    atmosphere: 'Calidez y Tierra',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story: 'Oficio silencioso y arraigo en el cuidado cotidiano del lugar.',
    logNote: 'Retrato documental con estética sobria y atemporal.',
    images: ['https://i.postimg.cc/LsDVPVps/10-3.jpg', 'https://i.postimg.cc/JhMqt29R/10-1.jpg'],
  },
  {
    title: 'Brea',
    location: 'Santiago del Estero',
    atmosphere: 'Calidez y Tierra',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story: 'Textura, color y carácter del monte en una escena auténtica.',
    logNote: 'Acabado con vidrio protector y respaldo de fibrofácil.',
    images: ['https://i.postimg.cc/wB2kNkpp/11-3.jpg', 'https://i.postimg.cc/Dz6cGcTn/11-1.jpg'],
  },
  {
    title: 'El guardián del recreo',
    location: 'Santiago del Estero',
    atmosphere: 'Contraste y Sombra',
    featured: false,
    isLimitedEdition: true,
    editionText: 'Edición Limitada · 12 ejemplares numerados y firmados',
    availableSizes: ['40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story: 'Presencia firme que vigila el paisaje con carácter y serenidad.',
    logNote: 'Destaca especialmente en formatos medianos y grandes.',
    images: ['https://i.postimg.cc/7L9NzNkz/12-3.jpg', 'https://i.postimg.cc/8C4bvbSJ/12-1.jpg'],
  },
  {
    title: 'Puente ancestral',
    location: 'Santiago del Estero',
    atmosphere: 'Calma y Horizonte',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story: 'Cruce de caminos y memoria histórica tendida sobre el territorio.',
    logNote: 'Composición equilibrada con paspartú blanco.',
    images: ['https://i.postimg.cc/7L9NzNkN/13-3.jpg', 'https://i.postimg.cc/SKdG9Gh6/13-1.jpg'],
  },
  {
    title: 'Quebrachos gigantes',
    location: 'Santiago del Estero',
    atmosphere: 'Contraste y Sombra',
    featured: false,
    isLimitedEdition: true,
    editionText: 'Edición Limitada · 10 ejemplares numerados y firmados',
    availableSizes: ['40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story: 'Portes monumentales que cuentan siglos de historia en el monte.',
    logNote: 'Ideal para lucirse en gran formato en paredes amplias.',
    images: ['https://i.postimg.cc/V6NWWbfn/14-3.jpg', 'https://i.postimg.cc/bvgRnRhg/14-1.jpg'],
  },
  {
    title: 'Otra vida',
    location: 'Santiago del Estero',
    atmosphere: 'Calidez y Tierra',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story: 'Lo que vuelve a brotar o se transforma cuando parece haber quedado atrás.',
    logNote: 'Lectura poética y documental del entorno.',
    images: ['https://i.postimg.cc/tTmtSCJ8/15-3.jpg', 'https://i.postimg.cc/wvbcfTMZ/15-1.jpg'],
  },
  {
    title: 'Viejo corral',
    location: 'Santiago del Estero',
    atmosphere: 'Calidez y Tierra',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story: 'Madera curtida y cercos que guardan la historia del trabajo rural.',
    logNote: 'El marco de algarrobo potencia la textura natural de la escena.',
    images: ['https://i.postimg.cc/rmYCnFzm/16-3.jpg', 'https://i.postimg.cc/gJBqSkrG/16-1.jpg'],
  },
  {
    title: 'Sombra de vinal',
    location: 'Santiago del Estero',
    atmosphere: 'Calma y Horizonte',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story: 'Un respiro fresco y natural bajo la copa del vinal en pleno día.',
    logNote: 'Enmarcada a mano en madera maciza de algarrobo con paspartú libre de ácido.',
    images: ['https://i.postimg.cc/RFbQsVqh/17-3.jpg', 'https://i.postimg.cc/tTmtSC7Y/17-1.jpg'],
  },
  {
    title: 'Guardián del Naranjal',
    location: 'Interior de Santiago del Estero',
    atmosphere: 'Calidez y Tierra',
    orientation: 'landscape',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story:
      'Entre postes curtidos y la copa cargada de naranjas, la mirada atenta del campo santiagueño.',
    logNote:
      'Formato horizontal. Enmarcada a mano en madera maciza de algarrobo.',
    images: [
      '/assets/aistudio/guardian_naranjal_algarrobo.jpg',
      '/assets/aistudio/1__2__80ccbffd.jpg',
    ],
  },
  {
    title: 'Tierra Quebrada',
    location: 'Monte santiagueño',
    atmosphere: 'Contraste y Sombra',
    orientation: 'portrait',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story:
      'La textura viva del suelo reseco se abre paso hacia un tronco antiguo bajo el azul pleno del norte.',
    logNote:
      'El grano natural de la madera de algarrobo acompaña el relieve orgánico del suelo.',
    images: [
      '/assets/aistudio/tierra_quebrada_algarrobo.jpg',
      '/assets/aistudio/1__13__babcdc4c.jpg',
    ],
  },
  {
    title: 'Sendero del Monte',
    location: 'Santiago del Estero',
    atmosphere: 'Calma y Horizonte',
    orientation: 'portrait',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story:
      'Una huella de tierra que se interna bajo un túnel natural de ramas y sombra fresca.',
    logNote:
      'Profundidad visual pensada para recibidores, livings o espacios de lectura.',
    images: [
      '/assets/aistudio/sendero_monte_algarrobo.jpg',
      '/assets/aistudio/1__3__b0664ec3.jpg',
    ],
  },
  {
    title: 'Alameda de Eucaliptos',
    location: 'Santiago del Estero',
    atmosphere: 'Calidez y Tierra',
    orientation: 'portrait',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story:
      'Troncos esbeltos y luz rasante que dibujan un pasillo dorado en la quietud de la tarde.',
    logNote:
      'Verticalidad serena que estiliza paredes amplias en marco de algarrobo natural.',
    images: [
      '/assets/aistudio/alameda_eucaliptos_algarrobo.jpg',
      '/assets/aistudio/1__9__18359516.jpg',
    ],
  },
  {
    title: 'Manos del Telar',
    location: 'Interior de Santiago del Estero',
    atmosphere: 'Contraste y Sombra',
    orientation: 'portrait',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story:
      'Luz rasante sobre el ladrillo y las manos en oficio: el ritmo ancestral del tejido en el interior santiagueño.',
    logNote:
      'Retrato documental con luz natural enmarcado en madera maciza de algarrobo.',
    images: [
      '/assets/aistudio/manos_telar_algarrobo.jpg',
      '/assets/aistudio/1__29__3869f8fa.jpg',
    ],
  },
  {
    title: 'Flor del Monte',
    location: 'Monte santiagueño',
    atmosphere: 'Calidez y Tierra',
    orientation: 'portrait',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story:
      'Pequeñas flores celestes brotando entre ramas secas y hojarasca: la delicadeza que resiste en el suelo del monte.',
    logNote:
      'Tonos tierra y celeste natural realzados por la calidez del marco de algarrobo.',
    images: [
      '/assets/aistudio/flor_monte_algarrobo.jpg',
      '/assets/aistudio/1__42__5ebc2414.jpg',
    ],
  },
  {
    title: 'Pirca y Monte',
    location: 'Sierras de Santiago del Estero',
    atmosphere: 'Calma y Horizonte',
    orientation: 'landscape',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story:
      'Muro antiguo de piedra, árboles retorcidos y cielo limpio en la quietud luminosa de las sierras.',
    logNote:
      'Formato horizontal. Enmarcada a mano en madera maciza de algarrobo.',
    images: [
      '/assets/aistudio/pirca_monte_algarrobo.jpg',
      '/assets/aistudio/1__47__f90963cb.jpg',
    ],
  },
  {
    title: 'Tranquera del Monte',
    location: 'Santiago del Estero',
    atmosphere: 'Calidez y Tierra',
    orientation: 'portrait',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story:
      'Palos curtidos por el sol custodiando el sendero de tierra colorada que se interna en el monte.',
    logNote:
      'Textura orgánica de madera y tierra armonizada con nuestro marco de algarrobo.',
    images: [
      '/assets/aistudio/tranquera_monte_algarrobo.jpg',
      '/assets/aistudio/1__41__f05a840c.jpg',
    ],
  },
  {
    title: 'Brote en la Salina',
    location: 'Salinas de Santiago del Estero',
    atmosphere: 'Calma y Horizonte',
    orientation: 'landscape',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story:
      'Un jume solitario resiste y reverdece sobre la costra blanca de la salina bajo el cielo abierto del norte.',
    logNote:
      'Formato horizontal. Enmarcada a mano en madera maciza de algarrobo.',
    images: [
      '/assets/aistudio/brote_salina_algarrobo.jpg',
      '/assets/aistudio/1__68__fd437f7e.jpg',
    ],
  },
  {
    title: 'Puente de Palos',
    location: 'Interior de Santiago del Estero',
    atmosphere: 'Calma y Horizonte',
    orientation: 'portrait',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story:
      'Pasarela artesanal de troncos y alambre tendida sobre el agua quieta que une orillas y memoria rural.',
    logNote:
      'Composición vertical con reflejo sereno enmarcado en madera maciza de algarrobo.',
    images: [
      '/assets/aistudio/puente_palos_algarrobo.jpg',
      '/assets/aistudio/1__69__fec84fb2.jpg',
    ],
  },
  {
    title: 'Vías hacia el Horizonte',
    location: 'Santiago del Estero',
    atmosphere: 'Calma y Horizonte',
    orientation: 'portrait',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story:
      'Durmientes curtidos y rieles oxidados que atraviesan el monte santiagueño en línea recta hacia el infinito.',
    logNote:
      'Perspectiva simétrica de gran profundidad enmarcada en madera maciza de algarrobo.',
    images: [
      '/assets/aistudio/vias_horizonte_algarrobo.jpg',
      '/assets/aistudio/1__54__000526c8.jpg',
    ],
  },
  {
    title: 'Cielo entre Mimbre',
    location: 'Santiago del Estero',
    atmosphere: 'Contraste y Sombra',
    orientation: 'portrait',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story:
      'La trama artesanal de fibra tejida abre una ventana circular hacia la copa de la palmera y el cielo luminoso.',
    logNote:
      'Textura orgánica y geometría natural realzadas por la veta del algarrobo.',
    images: [
      '/assets/aistudio/cielo_mimbre_algarrobo.jpg',
      '/assets/aistudio/1__80__720ddd8a.jpg',
    ],
  },
  {
    title: 'Cardón Escultórico',
    location: 'Monte santiagueño',
    atmosphere: 'Contraste y Sombra',
    orientation: 'portrait',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story:
      'Formación crestada de cactácea nativa: un dibujo orgánico de espinas y pliegues esculpido por el sol del monte.',
    logNote:
      'Estudio botánico de autor enmarcado a mano en madera maciza de algarrobo.',
    images: [
      '/assets/aistudio/cardon_escultorico_algarrobo.jpg',
      '/assets/aistudio/1__51__91b06b20.jpg',
    ],
  },
  {
    title: 'Rancho bajo el Monte',
    location: 'Monte santiagueño',
    atmosphere: 'Calidez y Tierra',
    orientation: 'portrait',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story:
      'Un rancho de adobe resguardado en el claro de tierra ocre bajo la sombra centenaria de ramas de algarrobo.',
    logNote:
      'Paleta cálida de monte y tierra en armonía directa con nuestro marco de algarrobo.',
    images: [
      '/assets/aistudio/rancho_monte_algarrobo.jpg',
      '/assets/aistudio/1__77__2ac35c4e.jpg',
    ],
  },
];

// Banco curado de Ciudad Secreta
export const CIUDAD_SECRETA_DATA: RawArtworkData[] = [
  {
    title: 'Catedral Basílica',
    location: 'Plaza Libertad · Santiago del Estero',
    coordinates: {
      lat: -27.7874,
      lng: -64.2598,
      placeLabel: 'Catedral Basílica, Plaza Libertad, Santiago del Estero',
    },
    subcollection: 'Plaza Libertad',
    atmosphere: 'Calidez y Tierra',
    orientation: 'landscape',
    featured: true,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story:
      'La fachada histórica de la Catedral Basílica recortada contra el azul limpio del mediodía santiagueño.',
    logNote:
      'Serie Plaza Libertad. Enmarcada a mano en madera maciza de algarrobo con paspartú libre de ácido.',
    images: [
      '/assets/aistudio/catedral_basilica_mockup.jpg',
      '/assets/aistudio/20260821_131137_56456863.jpeg',
    ],
  },
  {
    title: 'Atardecer en el Puente',
    location: 'Puente Carretero · Santiago del Estero',
    coordinates: {
      lat: -27.7714,
      lng: -64.2506,
      placeLabel: 'Puente Carretero, Santiago del Estero',
    },
    atmosphere: 'Calidez y Tierra',
    orientation: 'portrait',
    featured: true,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story:
      'El último sol cae detrás de los arcos de hierro del Puente Carretero mientras el cielo santiagueño arde en ámbar y azul profundo.',
    logNote:
      'Fotografía urbana de autor enmarcada a mano en madera maciza de algarrobo.',
    images: [
      '/assets/aistudio/atardecer_puente_algarrobo.jpg',
      '/assets/aistudio/20250403_190131_cc23c739.jpg',
    ],
  },
  {
    title: 'Paso en Bicicleta',
    location: 'Centro · Santiago del Estero',
    atmosphere: 'Calidez y Tierra',
    orientation: 'portrait',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story:
      'Encuadre geométrico de hormigón que recorta un instante cotidiano de oficio y luz dorada en las calles de la ciudad.',
    logNote:
      'Fotografía callejera documental enmarcada a mano en madera maciza de algarrobo.',
    images: [
      '/assets/aistudio/paso_bicicleta_algarrobo.jpg',
      '/assets/aistudio/20250402_183055_ad1a032e.jpg',
    ],
  },
  {
    title: 'Cruce al Ocaso',
    location: 'Puente Carretero · Santiago del Estero',
    coordinates: {
      lat: -27.7714,
      lng: -64.2506,
      placeLabel: 'Puente Carretero, Río Dulce',
    },
    atmosphere: 'Contraste y Sombra',
    orientation: 'portrait',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story:
      'La trama monumental de vigas en equis y una silueta solitaria caminando contra el resplandor cálido del atardecer.',
    logNote:
      'Alto contraste arquitectónico realzado por la veta cálida del algarrobo.',
    images: [
      '/assets/aistudio/cruce_ocaso_algarrobo.jpg',
      '/assets/aistudio/_DSC8657__1__c534e7b5.jpg',
    ],
  },
  {
    title: 'Tejas y Torre Ibarra',
    location: 'Centro · Santiago del Estero',
    coordinates: {
      lat: -27.7852,
      lng: -64.2584,
      placeLabel: 'Complejo Juan Felipe Ibarra, Santiago del Estero',
    },
    atmosphere: 'Contraste y Sombra',
    orientation: 'portrait',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story:
      'Dos tiempos de la ciudad en una misma mirada: los techos de tejas coloniales en diálogo con la silueta vidriada de la torre.',
    logNote:
      'Perspectiva urbana desde las alturas enmarcada en madera maciza de algarrobo.',
    images: [
      '/assets/aistudio/tejas_torre_algarrobo.jpg',
      '/assets/aistudio/20240821_080410_a35bfa9d.jpg',
    ],
  },
  {
    title: 'Copos de Noche',
    location: 'Centro · Santiago del Estero',
    atmosphere: 'Calidez y Tierra',
    orientation: 'portrait',
    featured: false,
    isLimitedEdition: false,
    availableSizes: ['20x30', '30x40', '40x60', '50x70', '60x80'],
    productionTime: 'Fabricación artesanal bajo demanda: 5 a 7 días hábiles',
    story:
      'Una columna luminosa de copos de azúcar resplandece sobre el adoquín húmedo entre las vidrieras nocturnas del centro santiagueño.',
    logNote:
      'Fotografía callejera nocturna de autor enmarcada a mano en madera maciza de algarrobo.',
    images: [
      '/assets/aistudio/copos_noche_algarrobo.jpg',
      '/assets/aistudio/_DSC2509_9644c203.jpg',
    ],
  },
];

function normalizeTwoImages(images: string[]): [string, string] {
  if (Array.isArray(images) && images.length >= 2) {
    return [images[0], images[1]];
  }
  const fallback = images[0] || '';
  return [fallback, fallback];
}

export const CATALOG: Artwork[] = [
  ...AUTOCTONO_DATA.map((item, idx) => {
    const slides = normalizeTwoImages(item.images);
    return {
      ...item,
      id: `aut-${String(idx + 1).padStart(2, '0')}`,
      seriesIndex: idx,
      series: 'autoctono' as const,
      seriesLabel: 'Autóctono',
      images: slides,
      image: slides[0],
      pureImage: slides[1] || slides[0],
    };
  }),
  ...CIUDAD_SECRETA_DATA.map((item, idx) => {
    const slides = normalizeTwoImages(item.images);
    return {
      ...item,
      id: `ciu-${String(idx + 1).padStart(2, '0')}`,
      seriesIndex: idx,
      series: 'ciudad-secreta' as const,
      seriesLabel: 'Ciudad Secreta',
      images: slides,
      image: slides[0],
      pureImage: slides[1] || slides[0],
    };
  }),
];

export const AUTOCTONO_COUNT = CATALOG.filter((item) => item.series === 'autoctono').length;
export const CIUDAD_SECRETA_COUNT = CATALOG.filter((item) => item.series === 'ciudad-secreta').length;
export const FEATURED_ARTWORKS = CATALOG.filter((item) => item.featured).slice(0, 4);

// Datos de las 6 capas constructivas
export const CRAFT_LAYERS: CraftLayer[] = [
  {
    num: 1,
    title: 'Marco de Algarrobo Macizo',
    desc: 'Seleccionado por su nobleza, veta única y calidez natural. Cada listón es escuadrado, pulido y tratado a mano en nuestro taller.',
  },
  {
    num: 2,
    title: 'Vidrio Protector de Alta Claridad',
    desc: 'Resguarda la superficie impresa contra el polvo, los cambios de ambiente y el roce cotidiano sin alterar los tonos reales.',
  },
  {
    num: 3,
    title: 'Paspartú Libre de Ácido',
    desc: 'Aporta aire visual de galería, evita que la fotografía toque el vidrio y previene el amarilleo con el paso de los años.',
  },
  {
    num: 4,
    title: 'Fotografía de Autor',
    desc: 'Obra original impresa con tintas pigmentarias de alta estabilidad, colores fieles y acabado mate sin reflejos molestos.',
  },
  {
    num: 5,
    title: 'Contratapa Fibrofácil 3 mm',
    desc: 'Respaldo rígido de alta densidad que brinda estabilidad estructural y evita ondulaciones tanto en climas secos como húmedos.',
  },
  {
    num: 6,
    title: 'Sellado Posterior & Listo para Colgar',
    desc: 'Sellado perimetral con cinta de papel contra polvo y humedad, más herraje metálico instalado para colgar apenas llega.',
  },
];

// Preguntas Frecuentes
export const FAQS: FaqItem[] = [
  {
    q: '¿Cómo se realizan las fotografías de Formato JP?',
    a: 'Todas las obras son fotografías de autor tomadas en terreno por José Pavoni en el monte y la ciudad de Santiago del Estero. Cada imagen nace del encuadre real en cámara y un revelado respetuoso de la luz y los colores del lugar.',
  },
  {
    q: '¿Los cuadros vienen listos para colgar?',
    a: 'Sí. Todas las obras enmarcadas incluyen vidrio, paspartú libre de ácido (según variante elegida), contratapa sellada y herraje trasero listo para instalar en pared.',
  },
  {
    q: '¿Cómo funcionan los envíos a todo el país y al exterior?',
    a: 'Dentro de Argentina enviamos el cuadro completamente armado con marco de algarrobo en embalaje rígido asegurado contra roturas. Para envíos internacionales, ofrecemos la fotografía de autor sin marco en empaque protector de alta resistencia (-35%), evitando riesgos de rotura de vidrio y costos elevados de flete aéreo.',
  },
  {
    q: '¿Cuál es el tiempo de entrega del taller?',
    a: 'Las piezas marcadas con stock inmediato se despachan en 24/48 hs. Las obras producidas bajo demanda tienen un plazo artesanal de 5 a 7 días hábiles.',
  },
  {
    q: '¿Qué incluyen las Ediciones Limitadas?',
    a: 'Son tiradas acotadas (10 a 15 ejemplares) disponibles en formatos de colección (40×60, 50×70 y 60×80 cm), numeradas a mano y acompañadas por un certificado de autenticidad firmado por José Pavoni.',
  },
];
