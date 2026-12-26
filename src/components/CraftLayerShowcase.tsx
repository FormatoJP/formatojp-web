import { useState } from 'react';
import { CRAFT_LAYERS } from '../data/catalog';
import type { CraftLayer } from '../types';

export const CRAFT_EXPLODED_VIEW_URL = '/images/taller/cuadro-5-capas-explotada.jpg';

interface LayerOverlayGeometry {
  num: number;
  /** Polígonos completos de la capa (con calado central si aplica, en regla evenodd) para la máscara */
  maskPaths: Array<{ d: string; fillRule?: 'nonzero' | 'evenodd' }>;
  /** Capas opacas situadas delante que deben sustraerse en la máscara para oclusión 3D real */
  occluders: number[];
  /** Contorno visible de realce (solo aristas no ocultas por capas delanteras) */
  outlinePath: string;
  /** Posición del marcador numérico flotante y su guía hacia la arista superior */
  pin: { cx: number; cy: number; targetX: number; targetY: number };
}

// Coordenadas calibradas sobre viewBox="0 0 1000 750" (4:3 exacto de cuadro-5-capas-explotada.jpg)
const LAYER_OVERLAYS: Record<number, LayerOverlayGeometry> = {
  1: {
    num: 1,
    maskPaths: [
      {
        d: 'M 97 124 L 124 117 L 354 232 L 354 700 L 325 709 L 97 577 Z M 141 194 L 296 273 L 296 634 L 141 545 Z',
        fillRule: 'evenodd',
      },
    ],
    occluders: [],
    outlinePath:
      'M 97 124 L 124 117 L 354 232 L 354 700 L 325 709 L 97 577 Z M 141 194 L 296 273 L 296 634 L 141 545 Z',
    pin: { cx: 112, cy: 74, targetX: 112, targetY: 118 },
  },
  2: {
    num: 2,
    maskPaths: [{ d: 'M 223 113 L 431 217 L 431 662 L 223 546 Z' }],
    occluders: [1],
    outlinePath: 'M 223 166 L 223 113 L 431 217 L 431 662 L 355 620',
    pin: { cx: 223, cy: 66, targetX: 223, targetY: 110 },
  },
  3: {
    num: 3,
    maskPaths: [
      {
        d: 'M 332 102 L 546 205 L 546 665 L 332 540 Z M 373 193 L 501 257 L 501 560 L 373 496 Z',
        fillRule: 'evenodd',
      },
    ],
    occluders: [1],
    outlinePath:
      'M 332 162 L 332 102 L 546 205 L 546 665 L 432 598 M 432 222 L 501 257 L 501 560 L 432 525',
    pin: { cx: 332, cy: 56, targetX: 332, targetY: 99 },
  },
  4: {
    num: 4,
    maskPaths: [{ d: 'M 446 89 L 650 189 L 650 645 L 446 530 Z' }],
    occluders: [1, 3],
    outlinePath:
      'M 446 155 L 446 89 L 650 189 L 650 645 L 547 587 M 446 230 L 501 257 L 501 560 L 446 530 Z',
    pin: { cx: 446, cy: 46, targetX: 446, targetY: 86 },
  },
  5: {
    num: 5,
    maskPaths: [{ d: 'M 550 69 L 556 68 L 764 171 L 764 635 L 758 636 L 550 520 Z' }],
    occluders: [1, 3, 4],
    outlinePath: 'M 550 138 L 550 69 L 764 171 L 764 635 L 651 574',
    pin: { cx: 660, cy: 72, targetX: 660, targetY: 118 },
  },
};

interface CraftLayerShowcaseProps {
  layers?: CraftLayer[];
}

export function CraftLayerShowcase({ layers = CRAFT_LAYERS }: CraftLayerShowcaseProps) {
  const [selectedLayer, setSelectedLayer] = useState<number | null>(layers[0]?.num ?? 1);

  if (layers.length === 0) return null;

  const activeLayer =
    selectedLayer !== null ? layers.find((layer) => layer.num === selectedLayer) ?? null : null;
  const activeOverlay = activeLayer ? LAYER_OVERLAYS[activeLayer.num] ?? null : null;

  return (
    <div
      id="craft-showcase"
      data-testid="craft-showcase"
      className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-center"
    >
      {/* Fotografía única de estudio en vista isométrica explotada centrada y equilibrada con destaque interactivo */}
      <div className="lg:col-span-6 bg-alabaster rounded-2xl border border-hairline overflow-hidden shadow-xs">
        <div
          data-testid="craft-photo-stage"
          data-active-layer={activeLayer ? String(activeLayer.num) : 'overview'}
          className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFEBE4] select-none"
        >
          {/* Contenedor sincronizado que centra ópticamente las 5 capas con márgenes equilibrados */}
          <div className="relative w-full h-full translate-x-[6.95%] -translate-y-[1.2%] scale-[1.03]">
            <img
              src={CRAFT_EXPLODED_VIEW_URL}
              width={1200}
              height={896}
              alt="Fotografía de estudio en vista isométrica explotada de las capas constructivas de un cuadro artesanal Formato JP en madera maciza de algarrobo"
              loading="lazy"
              decoding="async"
              draggable={false}
              data-layer-img="overview"
              className="w-full h-full object-cover [mask-image:linear-gradient(to_right,transparent_0%,black_4%)]"
            />

            {/* Capa SVG sincronizada: atenúa suavemente las capas inactivas y resalta con precisión 3D el elemento seleccionado */}
            <svg
              viewBox="0 0 1000 750"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
              data-testid="craft-highlight-svg"
              className="absolute inset-0 w-full h-full overflow-visible"
            >
              <defs>
                <filter id="craft-mask-soft" x="-4%" y="-4%" width="108%" height="108%">
                  <feGaussianBlur stdDeviation="2" />
                </filter>
                <filter id="craft-rim-glow" x="-10%" y="-10%" width="120%" height="120%">
                  <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#7A4B2A" floodOpacity="0.45" />
                </filter>
                {activeOverlay && (
                  <mask id="craft-spotlight-mask">
                    {/* Blanco = zona atenuada por el velo; Negro = elemento destacado en nitidez 100% */}
                    <rect x="-200" y="-100" width="1400" height="950" fill="white" />
                    <g filter="url(#craft-mask-soft)">
                      {activeOverlay.maskPaths.map((p, idx) => (
                        <path
                          key={`reveal-${idx}`}
                          d={p.d}
                          fill="black"
                          fillRule={p.fillRule || 'nonzero'}
                        />
                      ))}
                      {activeOverlay.occluders.map((occNum) => {
                        const occ = LAYER_OVERLAYS[occNum];
                        if (!occ) return null;
                        return occ.maskPaths.map((p, idx) => (
                          <path
                            key={`occ-${occNum}-${idx}`}
                            d={p.d}
                            fill="white"
                            fillRule={p.fillRule || 'nonzero'}
                          />
                        ));
                      })}
                    </g>
                  </mask>
                )}
              </defs>

              {/* Velo cálido suave que deja en foco total únicamente la capa seleccionada */}
              <rect
                x="-200"
                y="-100"
                width="1400"
                height="950"
                fill="rgba(239, 235, 228, 0.58)"
                mask={activeOverlay ? 'url(#craft-spotlight-mask)' : undefined}
                className="pointer-events-none transition-opacity duration-300 ease-out"
                style={{ opacity: activeOverlay ? 1 : 0 }}
              />

              {/* Contorno luminoso fino sobre las aristas visibles del material activo */}
              {activeOverlay && (
                <g data-testid={`craft-highlight-layer-${activeOverlay.num}`} className="pointer-events-none">
                  <path
                    d={activeOverlay.outlinePath}
                    fill="none"
                    stroke="#8A552F"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    filter="url(#craft-rim-glow)"
                  />
                  {/* Guía fina y distintivo numérico sobre la capa destacada */}
                  <line
                    x1={activeOverlay.pin.cx}
                    y1={activeOverlay.pin.cy + 16}
                    x2={activeOverlay.pin.targetX}
                    y2={activeOverlay.pin.targetY}
                    stroke="#7A4B2A"
                    strokeWidth="1.75"
                    strokeDasharray="3 3"
                  />
                  <circle
                    cx={activeOverlay.pin.targetX}
                    cy={activeOverlay.pin.targetY}
                    r="4"
                    fill="#7A4B2A"
                  />
                  <circle
                    cx={activeOverlay.pin.cx}
                    cy={activeOverlay.pin.cy}
                    r="17"
                    fill="#7A4B2A"
                    stroke="#F7F6F2"
                    strokeWidth="2.5"
                  />
                  <text
                    x={activeOverlay.pin.cx}
                    y={activeOverlay.pin.cy + 5}
                    textAnchor="middle"
                    fill="#F7F6F2"
                    fontSize="14"
                    fontWeight="600"
                    fontFamily="ui-sans-serif, system-ui, sans-serif"
                  >
                    {activeOverlay.num}
                  </text>
                </g>
              )}

              {/* Zonas interactivas en orden de atrás hacia adelante para seleccionar capas directo desde la fotografía */}
              {[5, 4, 3, 2, 1].map((num) => {
                const geom = LAYER_OVERLAYS[num];
                if (!geom) return null;
                return geom.maskPaths.map((p, idx) => (
                  <path
                    key={`hit-${num}-${idx}`}
                    d={p.d}
                    fill="transparent"
                    fillRule={p.fillRule || 'nonzero'}
                    className="cursor-pointer"
                    onClick={() => setSelectedLayer(num)}
                  />
                ));
              })}
            </svg>
          </div>
        </div>

      </div>

      {/* Lista compacta de las 5 capas: solo expande el resumen de la capa activa para mantener la foto siempre visible */}
      <div
        className="lg:col-span-6 flex flex-col gap-2"
        id="craft-layers-list"
      >
        {layers.map((layer) => {
          const active = activeLayer?.num === layer.num;
          return (
            <button
              key={layer.num}
              type="button"
              data-testid={`craft-layer-card-${layer.num}`}
              onClick={() => setSelectedLayer(layer.num)}
              onPointerEnter={(e) => {
                if (e.pointerType !== 'touch') {
                  setSelectedLayer(layer.num);
                }
              }}
              onFocus={() => setSelectedLayer(layer.num)}
              aria-pressed={active}
              className={`cursor-pointer w-full px-3.5 py-2.5 rounded-xl border transition-all duration-200 text-left ${
                active
                  ? 'bg-alabaster border-algarrobo shadow-xs py-3'
                  : 'bg-alabaster/55 border-hairline hover:border-ink/30 hover:bg-alabaster/85'
              }`}
            >
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-6 h-6 rounded-full text-xs font-semibold tabular-nums flex items-center justify-center shrink-0 transition-colors ${
                      active ? 'bg-algarrobo text-alabaster' : 'bg-linen text-ink'
                    }`}
                  >
                    {layer.num}
                  </span>
                  <h3
                    className={`text-[14.5px] sm:text-[15px] leading-snug truncate transition-colors ${
                      active ? 'font-semibold text-ink' : 'font-medium text-ink/90'
                    }`}
                  >
                    {layer.title}
                  </h3>
                </div>
                <span
                  aria-hidden="true"
                  className={`text-xs shrink-0 transition-transform duration-200 ${
                    active ? 'text-algarrobo rotate-180' : 'text-muted/70'
                  }`}
                >
                  ▾
                </span>
              </div>
              {active && (
                <p className="text-[13.5px] sm:text-sm text-muted leading-snug pl-[34px] pt-1.5">
                  {layer.desc}
                </p>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
