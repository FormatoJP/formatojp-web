import type { FinishId, SizeKey } from '../types';
import type { WallSampleSceneId } from './editorialAssets';
import type { WallFurnitureId, WallToneId } from '../utils/wallBuilder';

export type SpaceFilterKey = 'todos' | 'sala' | 'recamara' | 'pasillo' | 'escalera' | 'estudio';
export type SymmetryFilterKey = 'todas' | 'simetrica' | 'asimetrica' | 'modular';
export type CountRangeFilterKey = 'todas' | '2-5' | '6-9' | '10+';

export type TemplateGeometryKind =
  | 'grid-3x2'
  | 'salon-12'
  | 'row'
  | 'diptico-triptico'
  | 'foco-central-7'
  | 'asimetria-offset'
  | 'escalera-5'
  | 'column'
  | 'repisa-2'
  | 'tecnica-mixta-4';

export interface TemplateSlotSpec {
  size: SizeKey;
  preferredOrientation?: 'portrait' | 'landscape';
}

export interface WallTemplateSpec {
  id: string;
  order: number;
  name: string;
  englishName: string;
  shortName: string;
  ultraShortSummary: string;
  sceneId: WallSampleSceneId;
  concept: string;
  structureSummary: string;
  spacingRule: string;
  spacingCalloutLabel: string;
  optimalEnv: string;
  spaces: Exclude<SpaceFilterKey, 'todos'>[];
  symmetry: Exclude<SymmetryFilterKey, 'todas'>;
  symmetryLabel: string;
  countRange: Exclude<CountRangeFilterKey, 'todas'>;
  countSummary: string;
  difficulty: 'Baja' | 'Media' | 'Alta';
  difficultyLevel: 1 | 2 | 3;
  recommendedMeasuresText: string;
  eyeAxisLabel: string;
  framingAdvice: string;
  installationTips: string[];
  idealWallWidthCm: number;
  idealWallHeightCm: number;
  idealHangingHeightCm: number;
  idealTone: WallToneId;
  idealFurniture: WallFurnitureId;
  geometry: TemplateGeometryKind;
  defaultGapCm: number;
  forcedFinish?: FinishId;
  slots: TemplateSlotSpec[];
  catalogOffset: number;
}

export interface PlacedRectCm {
  cx: number;
  cy: number;
  w: number;
  h: number;
  /** Nivel de profundidad para superposición en Repisa de Cuadros (0 = fondo, 1 = frente) */
  zLayer?: number;
}

export interface Mixed3DObjectRef {
  id: string;
  label: string;
  shape: 'circle' | 'sconce' | 'shelf';
  cx: number;
  cy: number;
  w: number;
  h: number;
}

export interface PictureLedgeBarRef {
  id: string;
  label: string;
  cx: number;
  /** Borde superior donde apoyan los marcos (en cm desde el piso) */
  topYCm: number;
  w: number;
  thicknessCm: number;
}

export interface RectBoxCm {
  w: number;
  h: number;
}

export interface LayoutComputationResult {
  frames: PlacedRectCm[];
  objects3d: Mixed3DObjectRef[];
  ledges: PictureLedgeBarRef[];
}

export const SPACE_FILTER_OPTIONS: Array<{ id: SpaceFilterKey; label: string }> = [
  { id: 'todos', label: 'Todos los espacios' },
  { id: 'sala', label: 'Sala' },
  { id: 'recamara', label: 'Recámara' },
  { id: 'pasillo', label: 'Pasillo' },
  { id: 'escalera', label: 'Escalera' },
  { id: 'estudio', label: 'Estudio' },
];

export const SYMMETRY_FILTER_OPTIONS: Array<{ id: SymmetryFilterKey; label: string }> = [
  { id: 'todas', label: 'Toda simetría' },
  { id: 'simetrica', label: 'Simétrica' },
  { id: 'asimetrica', label: 'Asimétrica' },
  { id: 'modular', label: 'Modular' },
];

export const COUNT_FILTER_OPTIONS: Array<{ id: CountRangeFilterKey; label: string }> = [
  { id: 'todas', label: 'Cualquier cantidad' },
  { id: '2-5', label: '2 a 5 cuadros' },
  { id: '6-9', label: '6 a 9 cuadros' },
  { id: '10+', label: '10+ cuadros' },
];

export const MIXED_3D_CLEARANCE_CM = 12; // Espacio negativo extra (10–15 cm) alrededor de objetos 3D

/**
 * Las 10 mejores organizaciones profesionales de cuadros en paredes,
 * con especificaciones museográficas exactas y escenarios ideales en cm reales.
 */
export const WALL_TEMPLATES: WallTemplateSpec[] = [
  {
    id: 'forma-01-rejilla-simetrica',
    order: 1,
    name: '01. Rejilla Simétrica Clásica',
    englishName: 'Classic / Architectural Grid',
    shortName: 'Rejilla Simétrica',
    ultraShortSummary: 'Grilla 3×2 idéntica · Estudio',
    sceneId: 'estudio',
    concept: 'Orden absoluto y ritmo arquitectónico mediante filas y columnas uniformes.',
    structureSummary:
      'Filas y columnas uniformes (2×3, 3×3, 3×4 o 2×5) con marcos idénticos en tamaño, moldura y paspartú.',
    spacingRule:
      '5 a 7.5 cm estándar (2.5 a 5 cm en rejilla rígida; 10 a 12.5 cm en rejilla arquitectónica de gran formato).',
    spacingCalloutLabel: '6 cm',
    optimalEnv: 'Series fotográficas, estudios, oficinas modernas, pasillos',
    spaces: ['estudio', 'pasillo', 'sala'],
    symmetry: 'simetrica',
    symmetryLabel: 'Simétrica',
    countRange: '6-9',
    countSummary: '6 cuadros (3×2)',
    difficulty: 'Media',
    difficultyLevel: 2,
    recommendedMeasuresText: '6 × 40×60 cm (matriz 3×2) · Pared sugerida 260 × 250 cm',
    eyeAxisLabel: '145–152 cm',
    framingAdvice:
      'Usá exactamente la misma moldura (Algarrobo Claro o Ahumado) y el mismo ancho de paspartú en todas las piezas para reforzar la lectura como grilla única.',
    installationTips: [
      'Marcá primero la cruz central con nivel láser a 145–150 cm del piso y replanteá desde el centro hacia afuera.',
      'Usá una plantilla de cartón de 6 cm como separador físico entre marcos para garantizar tolerancia milimétrica.',
      'En formatos 50×70 o 60×80 cm podés abrir la brecha hasta 10 cm sin perder unidad visual.',
    ],
    idealWallWidthCm: 260,
    idealWallHeightCm: 250,
    idealHangingHeightCm: 148,
    idealTone: 'gris-mineral',
    idealFurniture: 'ninguno',
    geometry: 'grid-3x2',
    defaultGapCm: 6,
    slots: [
      { size: '40x60', preferredOrientation: 'portrait' },
      { size: '40x60', preferredOrientation: 'portrait' },
      { size: '40x60', preferredOrientation: 'portrait' },
      { size: '40x60', preferredOrientation: 'portrait' },
      { size: '40x60', preferredOrientation: 'portrait' },
      { size: '40x60', preferredOrientation: 'portrait' },
    ],
    catalogOffset: 0,
  },
  {
    id: 'forma-02-salon-academico',
    order: 2,
    name: '02. Estilo Salón Académico',
    englishName: 'Salon-Style',
    shortName: 'Salón Académico',
    ultraShortSummary: '12 mixtos en bloque · Living',
    sceneId: 'salon-amplio',
    concept: 'Crecimiento orgánico de colección heterogénea contenido en un rectángulo invisible.',
    structureSummary:
      '7 a 15 cuadros de tamaños y orientaciones mixtas dentro de un perímetro rectangular invisible. Obra mayor ligeramente descentrada; obras oscuras/pesadas abajo o al centro y piezas ligeras arriba.',
    spacingRule: 'Constante de 5 a 8 cm entre todos los marcos.',
    spacingCalloutLabel: '6 cm',
    optimalEnv: 'Salas eclécticas, colecciones de arte heterogéneas',
    spaces: ['sala'],
    symmetry: 'asimetrica',
    symmetryLabel: 'Asimétrica',
    countRange: '10+',
    countSummary: '12 cuadros (7–15)',
    difficulty: 'Alta',
    difficultyLevel: 3,
    recommendedMeasuresText:
      '12 piezas mixtas (20×30 a 60×80 cm) · Pared sugerida 340 × 270 cm',
    eyeAxisLabel: '145–152 cm',
    framingAdvice:
      'Unificá la colección alternando solo 2 terminaciones (por ejemplo Algarrobo Claro + Ahumado) y mantené las fotografías más densas o oscuras en la mitad inferior.',
    installationTips: [
      'Presentá toda la composición en el piso antes de perforar, respetando una separación constante de 6 cm.',
      'Colgá primero la obra ancla de 60×80 cm levemente descentrada y expandí el conjunto hacia los bordes del rectángulo invisible.',
      'Verificá que los bordes exteriores alineen con el perímetro imaginario para evitar aspecto desordenado.',
    ],
    idealWallWidthCm: 340,
    idealWallHeightCm: 270,
    idealHangingHeightCm: 148,
    idealTone: 'blanco-calido',
    idealFurniture: 'ninguno',
    geometry: 'salon-12',
    defaultGapCm: 6,
    // 0: centro-izq 60x80 | 1,2: arriba 20x30 (x2) | 3,4: abajo 20x30 (x2)
    // 5: izq arriba 50x70 | 6: izq abajo 40x60 | 7: extremo izq inf 20x30
    // 8: der arriba 50x70 | 9: der abajo 40x60 | 10,11: extremo der 30x40 apilados (x2)
    slots: [
      { size: '60x80', preferredOrientation: 'portrait' },
      { size: '20x30', preferredOrientation: 'portrait' },
      { size: '20x30', preferredOrientation: 'portrait' },
      { size: '20x30', preferredOrientation: 'portrait' },
      { size: '20x30', preferredOrientation: 'portrait' },
      { size: '50x70', preferredOrientation: 'portrait' },
      { size: '40x60', preferredOrientation: 'portrait' },
      { size: '20x30', preferredOrientation: 'portrait' },
      { size: '50x70', preferredOrientation: 'portrait' },
      { size: '40x60', preferredOrientation: 'portrait' },
      { size: '30x40', preferredOrientation: 'portrait' },
      { size: '30x40', preferredOrientation: 'portrait' },
    ],
    catalogOffset: 1,
  },
  {
    id: 'forma-03-linea-horizontal',
    order: 3,
    name: '03. Línea Horizontal',
    englishName: 'Linear / Row Layout',
    shortName: 'Línea Horizontal',
    ultraShortSummary: '3 en fila alineada · Living',
    sceneId: 'living-claro',
    concept: 'Narrativa direccional de izquierda a derecha sobre un eje visual impecable.',
    structureSummary:
      '3 a 7 cuadros en una sola fila alineados estrictamente por su eje central (o borde superior/inferior en series de altura fija).',
    spacingRule: '5 a 8 cm uniformes entre piezas.',
    spacingCalloutLabel: '6 cm',
    optimalEnv: 'Pasillos largos, sobre sofás o aparadores',
    spaces: ['pasillo', 'sala'],
    symmetry: 'simetrica',
    symmetryLabel: 'Simétrica',
    countRange: '2-5',
    countSummary: '3 cuadros (3–7)',
    difficulty: 'Baja',
    difficultyLevel: 1,
    recommendedMeasuresText: '3 × 50×70 cm en fila · Pared sugerida 300 × 250 cm',
    eyeAxisLabel: '145–152 cm',
    framingAdvice:
      'El paspartú amplio genera una pausa respirable entre cada fotograma de la secuencia, ideal para series de un mismo viaje o territorio.',
    installationTips: [
      'Alineá siempre por el eje horizontal central (148 cm del piso) si combinás obras de alturas distintas.',
      'Sobre un sofá o aparador, verificá que el ancho total cubra entre 60% y 75% del mueble.',
      'Mantené la brecha en 6 cm para que el ojo lea un recorrido continuo sin fragmentación.',
    ],
    idealWallWidthCm: 300,
    idealWallHeightCm: 250,
    idealHangingHeightCm: 148,
    idealTone: 'arena',
    idealFurniture: 'ninguno',
    geometry: 'row',
    defaultGapCm: 6,
    slots: [
      { size: '50x70', preferredOrientation: 'portrait' },
      { size: '50x70', preferredOrientation: 'portrait' },
      { size: '50x70', preferredOrientation: 'portrait' },
    ],
    catalogOffset: 8,
  },
  {
    id: 'forma-04-diptico-triptico',
    order: 4,
    name: '04. Díptico y Tríptico',
    englishName: 'Diptych / Triptych',
    shortName: 'Díptico / Tríptico',
    ultraShortSummary: '3 paneles continuos · Dormitorio',
    sceneId: 'dormitorio',
    concept: 'Unidad panorámica de 2 o 3 paneles que respiran como una sola pieza continua.',
    structureSummary:
      '2 o 3 paneles de igual altura que conforman una sola obra o serie visual continua de alto impacto.',
    spacingRule: 'Estrecho, de 2.5 a 5 cm entre paneles para mantener unidad.',
    spacingCalloutLabel: '4 cm',
    optimalEnv: 'Cabeceras de cama, sofás contemporáneos, comedores',
    spaces: ['recamara', 'sala'],
    symmetry: 'simetrica',
    symmetryLabel: 'Simétrica',
    countRange: '2-5',
    countSummary: '3 paneles (2–3)',
    difficulty: 'Baja',
    difficultyLevel: 1,
    recommendedMeasuresText:
      '3 × 40×60 cm (o 2 × 50×70 cm) · Pared sugerida 280 × 250 cm sobre sillón/cama',
    eyeAxisLabel: '145–152 cm (135–145 cm comedor)',
    framingAdvice:
      'Elegí marcos delgados a sangre o con paspartú idéntico para que los paneles dialoguen sin cortes bruscos; nunca superes los 5 cm entre paneles.',
    installationTips: [
      'Dejá 15 a 25 cm desde el borde superior de la cabecera o respaldo del sofá hasta el borde inferior del marco.',
      'Con separación de 4 cm, tres piezas de 40×60 cm ocupan 137 cm (68.5% de un sillón de 200 cm, dentro de la regla 2/3).',
      'En comedores donde se observa sentado, bajá el centro visual a 135–145 cm.',
    ],
    idealWallWidthCm: 280,
    idealWallHeightCm: 250,
    idealHangingHeightCm: 148,
    idealTone: 'blanco-calido',
    idealFurniture: 'sillon',
    geometry: 'diptico-triptico',
    defaultGapCm: 4,
    slots: [
      { size: '40x60', preferredOrientation: 'portrait' },
      { size: '40x60', preferredOrientation: 'portrait' },
      { size: '40x60', preferredOrientation: 'portrait' },
    ],
    catalogOffset: 4,
  },
  {
    id: 'forma-05-anclaje-centralizado',
    order: 5,
    name: '05. Anclaje Centralizado',
    englishName: 'Centered Anchor',
    shortName: 'Anclaje Central',
    ultraShortSummary: '1 central + 6 simétricos · Living',
    sceneId: 'living-oscuro',
    concept: 'Gravedad visual: una obra protagonista dicta la órbita simétrica de las satélites.',
    structureSummary:
      '1 obra protagonista grande (60×80 cm) en el centro flanqueada simétricamente por marcos secundarios más pequeños (flancos apilados y extremos equilibrados).',
    spacingRule: '5 a 8 cm uniformes entre el ancla y los marcos satélites.',
    spacingCalloutLabel: '6 cm',
    optimalEnv: 'Muros principales sobre sofás amplios o chimeneas',
    spaces: ['sala', 'recamara'],
    symmetry: 'simetrica',
    symmetryLabel: 'Simétrica',
    countRange: '6-9',
    countSummary: '7 cuadros simétricos',
    difficulty: 'Media',
    difficultyLevel: 2,
    recommendedMeasuresText:
      '1 × 60×80 cm central + 4 × 20×30 cm + 2 × 30×40 cm · Pared 320 × 260 cm',
    eyeAxisLabel: '145–152 cm',
    framingAdvice:
      'La obra central puede llevar un contraste más dramático o paspartú generoso; los satélites deben compartir paleta tonal para no competir con el foco.',
    installationTips: [
      'Instalé primero la obra protagonista de 60×80 cm centrada en el eje del muro o mueble.',
      'Alineá el punto medio de los pares apilados de 20×30 cm con el centro horizontal del ancla.',
      'Mantené 6 cm exactos tanto en vertical como en horizontal para lograr simetría museográfica.',
    ],
    idealWallWidthCm: 320,
    idealWallHeightCm: 260,
    idealHangingHeightCm: 148,
    idealTone: 'carbon-oscuro',
    idealFurniture: 'ninguno',
    geometry: 'foco-central-7',
    defaultGapCm: 6,
    // 0: extremo izq 30x40 | 1,2: flanco izq 20x30 (x2) | 3: centro 60x80 | 4,5: flanco der 20x30 (x2) | 6: extremo der 30x40
    slots: [
      { size: '30x40', preferredOrientation: 'portrait' },
      { size: '20x30', preferredOrientation: 'portrait' },
      { size: '20x30', preferredOrientation: 'portrait' },
      { size: '60x80', preferredOrientation: 'portrait' },
      { size: '20x30', preferredOrientation: 'portrait' },
      { size: '20x30', preferredOrientation: 'portrait' },
      { size: '30x40', preferredOrientation: 'portrait' },
    ],
    catalogOffset: 15,
  },
  {
    id: 'forma-06-anclaje-asimetrico',
    order: 6,
    name: '06. Anclaje Asimétrico',
    englishName: 'Asymmetric Anchor',
    shortName: 'Anclaje Asimétrico',
    ultraShortSummary: '1 grande + grupo de 3 · Estudio',
    sceneId: 'estudio',
    concept: 'Equilibrio por peso visual: una pieza dominante compensada por un bloque menor.',
    structureSummary:
      '1 obra grande (50×70 cm) desplazada hacia un lado, contrapesada en el lado opuesto por un bloque de 3 piezas menores (20×30 cm) con peso visual equivalente.',
    spacingRule: '4 a 5 cm dentro del grupo menor; 10 a 15 cm respecto al ancla.',
    spacingCalloutLabel: '4.5 / 12 cm',
    optimalEnv: 'Salas modernas, rincones de lectura, junto a ventanas o puertas',
    spaces: ['sala', 'estudio'],
    symmetry: 'asimetrica',
    symmetryLabel: 'Asimétrica',
    countRange: '2-5',
    countSummary: '4 cuadros (1 + 3)',
    difficulty: 'Media',
    difficultyLevel: 2,
    recommendedMeasuresText:
      '1 × 50×70 cm + bloque de 3 × 20×30 cm · Pared sugerida 260 × 250 cm',
    eyeAxisLabel: '145–152 cm',
    framingAdvice:
      'Mantené la misma madera en los 4 marcos para que la separación mayor (10–12 cm) entre el ancla y el grupo menor se lea intencional y armónica.',
    installationTips: [
      'Agrupá las 3 piezas menores muy juntas (4 a 5 cm) para que funcionen como una sola masa visual.',
      'Separá el bloque menor 10 a 12 cm respecto al ancla principal (sin superar el límite de fragmentación de 12 cm).',
      'Equilibrá el conjunto sobre escritorios, poltronas o muebles desplazados hacia un lateral.',
    ],
    idealWallWidthCm: 260,
    idealWallHeightCm: 250,
    idealHangingHeightCm: 148,
    idealTone: 'blanco-calido',
    idealFurniture: 'escritorio',
    geometry: 'asimetria-offset',
    defaultGapCm: 5,
    // 0: ancla izq 50x70 | 1: media-izquierda grupo 20x30 | 2: arriba-derecha 20x30 | 3: abajo-derecha 20x30
    slots: [
      { size: '50x70', preferredOrientation: 'portrait' },
      { size: '20x30', preferredOrientation: 'portrait' },
      { size: '20x30', preferredOrientation: 'portrait' },
      { size: '20x30', preferredOrientation: 'portrait' },
    ],
    catalogOffset: 24,
  },
  {
    id: 'forma-07-escalera-diagonal',
    order: 7,
    name: '07. Escalera Diagonal',
    englishName: 'Staircase Climb',
    shortName: 'Escalera Diagonal',
    ultraShortSummary: '5 en ascenso · Caja de escalera',
    sceneId: 'escalera',
    concept: 'Ascenso dinámico paralelo al pasamanos con cada cuadro nivelado en horizontal.',
    structureSummary:
      'Marcos dispuestos en diagonal paralela al ángulo del pasamanos (progresión 20×30 a 60×80 cm), manteniendo cada cuadro perfectamente nivelado en horizontal.',
    spacingRule:
      'Centro de cada cuadro a 145–152 cm en vertical sobre su escalón correspondiente; 7.5 a 12.5 cm entre piezas.',
    spacingCalloutLabel: '9 cm',
    optimalEnv: 'Cajas de escalera y muros inclinados',
    spaces: ['escalera'],
    symmetry: 'modular',
    symmetryLabel: 'Modular',
    countRange: '2-5',
    countSummary: '5 cuadros en ascenso',
    difficulty: 'Alta',
    difficultyLevel: 3,
    recommendedMeasuresText:
      'Progresión 20×30, 30×40, 40×60, 50×70 y 60×80 cm · Pared 380 × 320 cm',
    eyeAxisLabel: '145–152 cm sobre cada escalón',
    framingAdvice:
      'Usá marcos livianos de perfil uniforme y vidrio anti-reflejo cuando la caja de escalera reciba luz cenital o lateral intensa.',
    installationTips: [
      'Medí 148 cm en vertical desde el borde de cada escalón y trazá con cinta de papel la línea diagonal de centros.',
      'Nivelá cada cuadro en horizontal de forma individual; nunca inclines el marco siguiendo la pendiente.',
      'Conservá entre 8 y 10 cm horizontales entre cuadros para acompañar el ritmo de la marcha.',
    ],
    idealWallWidthCm: 380,
    idealWallHeightCm: 320,
    idealHangingHeightCm: 198,
    idealTone: 'gris-mineral',
    idealFurniture: 'ninguno',
    geometry: 'escalera-5',
    defaultGapCm: 9,
    slots: [
      { size: '20x30', preferredOrientation: 'portrait' },
      { size: '30x40', preferredOrientation: 'portrait' },
      { size: '40x60', preferredOrientation: 'portrait' },
      { size: '50x70', preferredOrientation: 'portrait' },
      { size: '60x80', preferredOrientation: 'portrait' },
    ],
    catalogOffset: 27,
  },
  {
    id: 'forma-08-columna-vertical',
    order: 8,
    name: '08. Columna Vertical',
    englishName: 'Vertical Column',
    shortName: 'Columna Vertical',
    ultraShortSummary: '3 apilados · Pasillo angosto',
    sceneId: 'pasillo-galeria',
    concept: 'Estiliza la altura arquitectónica en paños angostos con máxima sobriedad.',
    structureSummary: '2 a 5 cuadros apilados en una sola columna vertical perfectamente centrada.',
    spacingRule: 'Centro del cuadro medio a 145–152 cm; brechas uniformes de 5 cm.',
    spacingCalloutLabel: '5 cm',
    optimalEnv: 'Paredes estrechas (< 50–60 cm) entre puertas o ventanas',
    spaces: ['pasillo', 'estudio', 'recamara'],
    symmetry: 'simetrica',
    symmetryLabel: 'Simétrica',
    countRange: '2-5',
    countSummary: '3 cuadros (2–5)',
    difficulty: 'Baja',
    difficultyLevel: 1,
    recommendedMeasuresText: '3 × 30×40 cm apilados · Pared angosta sugerida 160 × 260 cm',
    eyeAxisLabel: '145–152 cm (cuadro medio)',
    framingAdvice:
      'Mantené exactamente el mismo ancho exterior en toda la columna; el paspartú claro aporta aire en pilares o rincones con menos luz.',
    installationTips: [
      'Colocá primero el cuadro central con su eje exacto a 148 cm del piso.',
      'Medí 5 cm exactos hacia arriba y hacia abajo para los cuadros superior e inferior.',
      'Dejá al menos 10 cm libres hacia jambas de puertas o marcos de ventana.',
    ],
    idealWallWidthCm: 160,
    idealWallHeightCm: 260,
    idealHangingHeightCm: 148,
    idealTone: 'blanco-calido',
    idealFurniture: 'ninguno',
    geometry: 'column',
    defaultGapCm: 5,
    slots: [
      { size: '30x40', preferredOrientation: 'portrait' },
      { size: '30x40', preferredOrientation: 'portrait' },
      { size: '30x40', preferredOrientation: 'portrait' },
    ],
    catalogOffset: 12,
  },
  {
    id: 'forma-09-repisa-cuadros',
    order: 9,
    name: '09. Repisa de Cuadros',
    englishName: 'Picture Ledge',
    shortName: 'Repisa de Cuadros',
    ultraShortSummary: '2 repisas en capas · Galería',
    sceneId: 'pasillo-galeria',
    concept: 'Capas dinámicas apoyadas en estantes estrechos, sin perforaciones múltiples.',
    structureSummary:
      '1 o 2 repisas estrechas paralelas (separadas ~40 cm en vertical) con marcos apoyados y superpuestos en capas: grandes atrás, pequeños adelante solapados 2.5–5 cm.',
    spacingRule:
      'Repisas separadas ~40 cm en vertical; solape frontal de 2.5 a 5 cm entre capas.',
    spacingCalloutLabel: '40 cm / solape 4 cm',
    optimalEnv: 'Colecciones dinámicas, estudios de artistas y espacios sin perforaciones múltiples',
    spaces: ['estudio', 'sala', 'recamara'],
    symmetry: 'modular',
    symmetryLabel: 'Modular',
    countRange: '6-9',
    countSummary: '6 cuadros en 2 repisas',
    difficulty: 'Baja',
    difficultyLevel: 1,
    recommendedMeasuresText:
      '2 repisas de 180 cm (separación vertical ~40–45 cm) con 6 piezas 20×30 a 40×60 cm',
    eyeAxisLabel: '145–152 cm (centro entre repisas)',
    framingAdvice:
      'Combiná paspartú claro en los cuadros grandes del fondo con marcos a sangre o ahumados en las piezas pequeñas frontales para crear profundidad inmediata.',
    installationTips: [
      'Fijá dos repisas con canaleta frontal a ~40–48 cm de distancia vertical (dejando altura libre para los marcos inferiores).',
      'Apoyá primero los cuadros de mayor altura atrás y superponé adelante las piezas de 20×30 cm con un solape de 3 a 5 cm.',
      'Permite rotar tus fotografías de temporada sin hacer nuevos agujeros en la pared.',
    ],
    idealWallWidthCm: 280,
    idealWallHeightCm: 250,
    idealHangingHeightCm: 148,
    idealTone: 'arena',
    idealFurniture: 'ninguno',
    geometry: 'repisa-2',
    defaultGapCm: 4,
    // Repisa superior: 0 (fondo izq 30x40), 1 (frente izq 20x30 solapado), 2 (fondo der 30x40)
    // Repisa inferior: 3 (fondo izq 40x60), 4 (frente centro-izq 20x30 solapado), 5 (fondo der 30x40)
    slots: [
      { size: '30x40', preferredOrientation: 'portrait' },
      { size: '20x30', preferredOrientation: 'portrait' },
      { size: '30x40', preferredOrientation: 'landscape' },
      { size: '30x40', preferredOrientation: 'portrait' },
      { size: '20x30', preferredOrientation: 'portrait' },
      { size: '30x40', preferredOrientation: 'portrait' },
    ],
    catalogOffset: 10,
  },
  {
    id: 'forma-10-pared-mixta-3d',
    order: 10,
    name: '10. Pared Mixta Tridimensional',
    englishName: 'Mixed-Media Wall',
    shortName: 'Pared Mixta 3D',
    ultraShortSummary: '4 cuadros + objetos 3D · Living',
    sceneId: 'salon-amplio',
    concept: 'Diálogo escultórico entre fotografía enmarcada y objetos de volumen y textura.',
    structureSummary:
      'Cuadros enmarcados (incluyendo box frames) combinados con espejos, relieves, textiles o cerámicas. Piezas de mayor volumen primero, espacio negativo extra alrededor de objetos 3D y máximo 2 a 4 acabados.',
    spacingRule:
      '6 cm entre marcos planos; 10 a 15 cm de espacio negativo extra alrededor de objetos 3D.',
    spacingCalloutLabel: '6 / 12 cm 3D',
    optimalEnv: 'Espacios de autor, recibidores y salas con textura',
    spaces: ['sala', 'pasillo'],
    symmetry: 'modular',
    symmetryLabel: 'Modular',
    countRange: '2-5',
    countSummary: '4 cuadros + 4 objetos 3D',
    difficulty: 'Alta',
    difficultyLevel: 3,
    recommendedMeasuresText:
      '4 × 40×60 cm + espejo, apliques y repisa/relieve · Pared sugerida 320 × 260 cm',
    eyeAxisLabel: '145–152 cm',
    framingAdvice:
      'Limitá la composición a un máximo de 2 a 4 materiales (madera de algarrobo, bronce o hierro mate, cerámica cruda y vidrio) para sostener coherencia de galería.',
    installationTips: [
      'Colocá primero las piezas de mayor volumen o profundidad (espejo circular, apliques y repisa/relieve).',
      'Respetá 10 a 15 cm de respiro alrededor de cada objeto tridimensional para que sus sombras no invadan los marcos.',
      'Solo los 4 cuadros fotográficos se presupuestan en FORMATO JP; las siluetas punteadas actúan como guía de montaje.',
    ],
    idealWallWidthCm: 320,
    idealWallHeightCm: 260,
    idealHangingHeightCm: 148,
    idealTone: 'arena',
    idealFurniture: 'ninguno',
    geometry: 'tecnica-mixta-4',
    defaultGapCm: 6,
    slots: [
      { size: '40x60', preferredOrientation: 'portrait' },
      { size: '40x60', preferredOrientation: 'portrait' },
      { size: '40x60', preferredOrientation: 'portrait' },
      { size: '40x60', preferredOrientation: 'portrait' },
    ],
    catalogOffset: 20,
  },
];

function roundHalfCm(val: number): number {
  return Math.round(val * 10) / 10;
}

export function getTemplateById(id: string | null): WallTemplateSpec | null {
  if (!id) return null;
  return WALL_TEMPLATES.find((t) => t.id === id) || null;
}

/**
 * Calcula coordenadas exactas en cm para cualquiera de las 10 organizaciones profesionales
 * (o filas/grillas personalizadas), devolviendo también siluetas 3D o repisas cuando corresponde.
 */
export function computeWallTemplateGeometry(
  boxes: RectBoxCm[],
  geometry: TemplateGeometryKind | 'grid',
  wallWidthCm: number,
  hangingHeightCm: number,
  gapCm: number,
  autoAnchorBottomCm: number | null,
): LayoutComputationResult {
  const n = boxes.length;
  if (n === 0) return { frames: [], objects3d: [], ledges: [] };

  const placeGroup = (
    raw: PlacedRectCm[],
    rawObjects: Mixed3DObjectRef[] = [],
    rawLedges: PictureLedgeBarRef[] = [],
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
      ...rawLedges.map((ld) => ({
        l: ld.cx - ld.w / 2,
        r: ld.cx + ld.w / 2,
        b: ld.topYCm - ld.thicknessCm,
        t: ld.topYCm,
      })),
    ];

    const minL = Math.min(...allRects.map((x) => x.l));
    const maxR = Math.max(...allRects.map((x) => x.r));
    const minB = Math.min(
      ...raw.map((r) => r.cy - r.h / 2),
      ...rawLedges.map((ld) => ld.topYCm - ld.thicknessCm),
    );
    const maxT = Math.max(...raw.map((r) => r.cy + r.h / 2));
    const groupCenterX = (minL + maxR) / 2;
    const groupCenterY = (minB + maxT) / 2;

    const dx = wallWidthCm / 2 - groupCenterX;
    const dy =
      autoAnchorBottomCm !== null
        ? autoAnchorBottomCm - minB
        : hangingHeightCm - groupCenterY;

    return {
      frames: raw.map((r) => ({
        ...r,
        cx: roundHalfCm(r.cx + dx),
        cy: roundHalfCm(r.cy + dy),
      })),
      objects3d: rawObjects.map((o) => ({
        ...o,
        cx: roundHalfCm(o.cx + dx),
        cy: roundHalfCm(o.cy + dy),
      })),
      ledges: rawLedges.map((ld) => ({
        ...ld,
        cx: roundHalfCm(ld.cx + dx),
        topYCm: roundHalfCm(ld.topYCm + dy),
      })),
    };
  };

  // 08. Columna Vertical
  if (geometry === 'column') {
    const totalH = boxes.reduce((s, b) => s + b.h, 0) + gapCm * Math.max(0, n - 1);
    let topCursor = totalH / 2;
    const raw: PlacedRectCm[] = boxes.map((b) => {
      const placed = { cx: 0, cy: topCursor - b.h / 2, w: b.w, h: b.h };
      topCursor -= b.h + gapCm;
      return placed;
    });
    return placeGroup(raw);
  }

  // 02. Estilo Salón Académico (12 cuadros dentro de rectángulo invisible)
  if (geometry === 'salon-12' && n === 12) {
    const [cMain, cTopL, cTopR, cBotL, cBotR, lTop, lBot, lFarBot, rTop, rBot, rFarTop, rFarBot] =
      boxes;

    const topPairW = cTopL.w + gapCm + cTopR.w;
    const topPairY = cMain.h / 2 + gapCm + Math.max(cTopL.h, cTopR.h) / 2;
    const botPairW = cBotL.w + gapCm + cBotR.w;
    const botPairY = -cMain.h / 2 - gapCm - Math.max(cBotL.h, cBotR.h) / 2;

    const centerLeftEdge = -cMain.w / 2;
    const centerRightEdge = cMain.w / 2;

    const leftWingRightEdge = centerLeftEdge - gapCm;
    const leftWingTotalH = lTop.h + gapCm + lBot.h;
    const lTopCy = leftWingTotalH / 2 - lTop.h / 2;
    const lBotCy = -leftWingTotalH / 2 + lBot.h / 2;
    const lBotLeftEdge = leftWingRightEdge - lBot.w;
    const lFarBotCx = lBotLeftEdge - gapCm - lFarBot.w / 2;
    const lFarBotCy = -leftWingTotalH / 2 + lFarBot.h / 2;

    const rightWingLeftEdge = centerRightEdge + gapCm;
    const rightWingTotalH = rTop.h + gapCm + rBot.h;
    const rTopCy = rightWingTotalH / 2 - rTop.h / 2;
    const rBotCy = -rightWingTotalH / 2 + rBot.h / 2;
    const rightInnerRightEdge = rightWingLeftEdge + Math.max(rTop.w, rBot.w);
    const farRightStackH = rFarTop.h + gapCm + rFarBot.h;
    const rFarCx = rightInnerRightEdge + gapCm + Math.max(rFarTop.w, rFarBot.w) / 2;
    const rFarTopCy = farRightStackH / 2 - rFarTop.h / 2;
    const rFarBotCy = -farRightStackH / 2 + rFarBot.h / 2;

    const raw: PlacedRectCm[] = [
      { cx: 0, cy: 0, w: cMain.w, h: cMain.h },
      { cx: -topPairW / 2 + cTopL.w / 2, cy: topPairY, w: cTopL.w, h: cTopL.h },
      { cx: topPairW / 2 - cTopR.w / 2, cy: topPairY, w: cTopR.w, h: cTopR.h },
      { cx: -botPairW / 2 + cBotL.w / 2, cy: botPairY, w: cBotL.w, h: cBotL.h },
      { cx: botPairW / 2 - cBotR.w / 2, cy: botPairY, w: cBotR.w, h: cBotR.h },
      { cx: leftWingRightEdge - lTop.w / 2, cy: lTopCy, w: lTop.w, h: lTop.h },
      { cx: leftWingRightEdge - lBot.w / 2, cy: lBotCy, w: lBot.w, h: lBot.h },
      { cx: lFarBotCx, cy: lFarBotCy, w: lFarBot.w, h: lFarBot.h },
      { cx: rightWingLeftEdge + rTop.w / 2, cy: rTopCy, w: rTop.w, h: rTop.h },
      { cx: rightWingLeftEdge + rBot.w / 2, cy: rBotCy, w: rBot.w, h: rBot.h },
      { cx: rFarCx, cy: rFarTopCy, w: rFarTop.w, h: rFarTop.h },
      { cx: rFarCx, cy: rFarBotCy, w: rFarBot.w, h: rFarBot.h },
    ];
    return placeGroup(raw);
  }

  // 05. Anclaje Centralizado (7 cuadros simétricos sobre eje horizontal)
  if (geometry === 'foco-central-7' && n === 7) {
    const [outL, inLT, inLB, center, inRT, inRB, outR] = boxes;
    const innerLW = Math.max(inLT.w, inLB.w);
    const innerLH = inLT.h + gapCm + inLB.h;
    const innerRW = Math.max(inRT.w, inRB.w);
    const innerRH = inRT.h + gapCm + inRB.h;

    const innerLCx = -center.w / 2 - gapCm - innerLW / 2;
    const outerLCx = innerLCx - innerLW / 2 - gapCm - outL.w / 2;
    const innerRCx = center.w / 2 + gapCm + innerRW / 2;
    const outerRCx = innerRCx + innerRW / 2 + gapCm + outR.w / 2;

    const raw: PlacedRectCm[] = [
      { cx: outerLCx, cy: 0, w: outL.w, h: outL.h },
      { cx: innerLCx, cy: innerLH / 2 - inLT.h / 2, w: inLT.w, h: inLT.h },
      { cx: innerLCx, cy: -innerLH / 2 + inLB.h / 2, w: inLB.w, h: inLB.h },
      { cx: 0, cy: 0, w: center.w, h: center.h },
      { cx: innerRCx, cy: innerRH / 2 - inRT.h / 2, w: inRT.w, h: inRT.h },
      { cx: innerRCx, cy: -innerRH / 2 + inRB.h / 2, w: inRB.w, h: inRB.h },
      { cx: outerRCx, cy: 0, w: outR.w, h: outR.h },
    ];
    return placeGroup(raw);
  }

  // 06. Anclaje Asimétrico (1 obra grande izq + 3 menores a 4–5 cm entre sí y 10–12 cm respecto al ancla)
  if (geometry === 'asimetria-offset' && n === 4) {
    const [leftBig, rMidLeft, rTopRight, rBotRight] = boxes;
    const clusterGap = Math.max(4, Math.min(6, gapCm));
    const anchorGap = Math.max(10, Math.min(14, clusterGap + 7)); // 10–15 cm respecto al ancla
    const midColLeft = leftBig.w / 2 + anchorGap;
    const farColLeft = midColLeft + rMidLeft.w + clusterGap;
    const rTopCy = rTopRight.h / 2 + clusterGap / 2 + 2;
    const rBotCy = -(rBotRight.h / 2 + clusterGap / 2 + 1);

    const raw: PlacedRectCm[] = [
      { cx: 0, cy: 0, w: leftBig.w, h: leftBig.h },
      { cx: midColLeft + rMidLeft.w / 2, cy: 2, w: rMidLeft.w, h: rMidLeft.h },
      { cx: farColLeft + rTopRight.w / 2, cy: rTopCy, w: rTopRight.w, h: rTopRight.h },
      { cx: farColLeft + rBotRight.w / 2, cy: rBotCy, w: rBotRight.w, h: rBotRight.h },
    ];
    return placeGroup(raw);
  }

  // 07. Escalera Diagonal (5 cuadros en diagonal paralela al pasamanos, nivelados en horizontal)
  if (geometry === 'escalera-5') {
    const stepDeltaYCm = 30;
    const totalW = boxes.reduce((s, b) => s + b.w, 0) + gapCm * Math.max(0, n - 1);
    let cursor = -totalW / 2;
    const raw: PlacedRectCm[] = boxes.map((b, idx) => {
      const placed = {
        cx: cursor + b.w / 2,
        cy: idx * stepDeltaYCm,
        w: b.w,
        h: b.h,
      };
      cursor += b.w + gapCm;
      return placed;
    });
    return placeGroup(raw);
  }

  // 09. Repisa de Cuadros (2 repisas paralelas separadas ~48 cm verticales con marcos solapados 3–5 cm)
  if (geometry === 'repisa-2' && n === 6) {
    const [topBackL, topFrontMid, topBackR, botBackL, botFrontMid, botBackR] = boxes;
    const overlapCm = 4; // Solape frontal de 2.5–5 cm
    const ledgeSpacingCm = Math.max(46, Math.max(botBackL.h, botBackR.h) + 8); // ~48–51 cm vertical
    const ledgeThicknessCm = 3.5;

    const topLedgeY = ledgeSpacingCm / 2;
    const botLedgeY = -ledgeSpacingCm / 2;

    // Fila superior apoyada sobre topLedgeY: fondo izq + pequeño solapado adelante + fondo der
    const topLeftCx = -42;
    const topFrontCx = topLeftCx + topBackL.w / 2 - overlapCm + topFrontMid.w / 2;
    const topRightCx = topFrontCx + topFrontMid.w / 2 + 8 + topBackR.w / 2;

    // Fila inferior apoyada sobre botLedgeY: fondo izq + pequeño solapado adelante + fondo der
    const botLeftCx = -46;
    const botFrontCx = botLeftCx + botBackL.w / 2 - overlapCm + botFrontMid.w / 2;
    const botRightCx = botFrontCx + botFrontMid.w / 2 + 12 + botBackR.w / 2;

    const raw: PlacedRectCm[] = [
      { cx: topLeftCx, cy: topLedgeY + topBackL.h / 2, w: topBackL.w, h: topBackL.h, zLayer: 0 },
      {
        cx: topFrontCx,
        cy: topLedgeY + topFrontMid.h / 2,
        w: topFrontMid.w,
        h: topFrontMid.h,
        zLayer: 1,
      },
      { cx: topRightCx, cy: topLedgeY + topBackR.h / 2, w: topBackR.w, h: topBackR.h, zLayer: 0 },
      { cx: botLeftCx, cy: botLedgeY + botBackL.h / 2, w: botBackL.w, h: botBackL.h, zLayer: 0 },
      {
        cx: botFrontCx,
        cy: botLedgeY + botFrontMid.h / 2,
        w: botFrontMid.w,
        h: botFrontMid.h,
        zLayer: 1,
      },
      { cx: botRightCx, cy: botLedgeY + botBackR.h / 2, w: botBackR.w, h: botBackR.h, zLayer: 0 },
    ];

    const minFrameLeft = Math.min(...raw.map((r) => r.cx - r.w / 2));
    const maxFrameRight = Math.max(...raw.map((r) => r.cx + r.w / 2));
    const ledgeCenterX = (minFrameLeft + maxFrameRight) / 2;
    const ledgeWidth = Math.max(160, Math.round(maxFrameRight - minFrameLeft + 24));

    const ledges: PictureLedgeBarRef[] = [
      {
        id: 'ledge-top',
        label: 'Repisa superior',
        cx: ledgeCenterX,
        topYCm: topLedgeY,
        w: ledgeWidth,
        thicknessCm: ledgeThicknessCm,
      },
      {
        id: 'ledge-bot',
        label: 'Repisa inferior (~45 cm)',
        cx: ledgeCenterX,
        topYCm: botLedgeY,
        w: ledgeWidth,
        thicknessCm: ledgeThicknessCm,
      },
    ];

    return placeGroup(raw, [], ledges);
  }

  // 10. Pared Mixta Tridimensional (4 cuadros 40x60 + 4 siluetas punteadas 3D con 12 cm libres)
  if (geometry === 'tecnica-mixta-4' && n === 4) {
    const [fLT, fLB, fRT, fRB] = boxes;
    const clearance = MIXED_3D_CLEARANCE_CM;
    const mirrorDia = 46;
    const shelfW = 46;
    const shelfH = 14;
    const sconceW = 14;
    const sconceH = 30;

    const leftColW = Math.max(fLT.w, fLB.w);
    const leftColH = fLT.h + gapCm + fLB.h;
    const rightColW = Math.max(fRT.w, fRB.w);
    const rightColH = fRT.h + gapCm + fRB.h;

    const centerZoneW = Math.max(mirrorDia, shelfW);
    const leftColCx = -centerZoneW / 2 - clearance - leftColW / 2;
    const rightColCx = centerZoneW / 2 + clearance + rightColW / 2;

    const leftSconceCx = leftColCx - leftColW / 2 - clearance - sconceW / 2;
    const rightSconceCx = rightColCx + rightColW / 2 + clearance + sconceW / 2;

    const raw: PlacedRectCm[] = [
      { cx: leftColCx, cy: leftColH / 2 - fLT.h / 2, w: fLT.w, h: fLT.h },
      { cx: leftColCx, cy: -leftColH / 2 + fLB.h / 2, w: fLB.w, h: fLB.h },
      { cx: rightColCx, cy: rightColH / 2 - fRT.h / 2, w: fRT.w, h: fRT.h },
      { cx: rightColCx, cy: -rightColH / 2 + fRB.h / 2, w: fRB.w, h: fRB.h },
    ];

    const objects3d: Mixed3DObjectRef[] = [
      {
        id: 'obj-aplique-izq',
        label: 'Aplique luz',
        shape: 'sconce',
        cx: leftSconceCx,
        cy: 22,
        w: sconceW,
        h: sconceH,
      },
      {
        id: 'obj-espejo',
        label: 'Espejo circular',
        shape: 'circle',
        cx: 0,
        cy: 24,
        w: mirrorDia,
        h: mirrorDia,
      },
      {
        id: 'obj-repisa',
        label: 'Relieve / Repisa',
        shape: 'shelf',
        cx: 0,
        cy: -24,
        w: shelfW,
        h: shelfH,
      },
      {
        id: 'obj-aplique-der',
        label: 'Cerámica / Luz',
        shape: 'sconce',
        cx: rightSconceCx,
        cy: 22,
        w: sconceW,
        h: sconceH,
      },
    ];

    return placeGroup(raw, objects3d);
  }

  // 01. Rejilla Simétrica (grid-3x2) o grilla automática
  if ((geometry === 'grid' || geometry === 'grid-3x2') && n >= 4) {
    const topCount = Math.ceil(n / 2);
    const topRow = boxes.slice(0, topCount);
    const botRow = boxes.slice(topCount);
    const topMaxH = Math.max(...topRow.map((b) => b.h));
    const botMaxH = Math.max(...botRow.map((b) => b.h));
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
    pushRow(botRow, botCy);
    return placeGroup(raw);
  }

  // 03. Línea Horizontal & 04. Díptico / Tríptico ('row' | 'diptico-triptico') — alineados por centro visual
  const totalW = boxes.reduce((s, b) => s + b.w, 0) + gapCm * Math.max(0, n - 1);
  let cursor = -totalW / 2;
  const raw: PlacedRectCm[] = boxes.map((b) => {
    const placed = { cx: cursor + b.w / 2, cy: 0, w: b.w, h: b.h };
    cursor += b.w + gapCm;
    return placed;
  });
  return placeGroup(raw);
}
