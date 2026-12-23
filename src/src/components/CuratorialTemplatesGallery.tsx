import { useEffect, useMemo, useState } from 'react';
import {
  COUNT_FILTER_OPTIONS,
  SPACE_FILTER_OPTIONS,
  SYMMETRY_FILTER_OPTIONS,
  WALL_TEMPLATES,
  computeWallTemplateGeometry,
  type CountRangeFilterKey,
  type RectBoxCm,
  type SpaceFilterKey,
  type SymmetryFilterKey,
  type WallTemplateSpec,
} from '../data/wallTemplates';
import { calculateOuterDimensions } from '../utils/pricing';
import { getWallFurnitureSpec } from '../utils/wallBuilder';

interface CuratorialTemplatesGalleryProps {
  activeTemplateId: string | null;
  currentCompositionWidthCm: number;
  currentGapCm: number;
  currentFurnitureWidthCm: number;
  onApplyTemplate: (template: WallTemplateSpec, scrollToStage?: boolean) => void;
}

/**
 * Alzado arquitectónico SVG a escala real para cada una de las 10 plantillas.
 * Muestra silueta de marcos, eje museográfico 145–152 cm, brechas/cotas sutiles,
 * repisas (en Picture Ledge), siluetas 3D punteadas (en Mixed-Media) y escalera.
 */
export function CuratorialElevationSvg({
  template,
  isActive = false,
  variant = 'card',
}: {
  template: WallTemplateSpec;
  isActive?: boolean;
  variant?: 'compact' | 'card' | 'detail';
}) {
  const viewW = variant === 'compact' ? 140 : variant === 'detail' ? 420 : 280;
  const viewH = variant === 'compact' ? 72 : variant === 'detail' ? 210 : 148;

  const schematic = useMemo(() => {
    const boxes: RectBoxCm[] = template.slots.map((slot) => {
      const dims = calculateOuterDimensions(
        slot.size,
        template.forcedFinish ?? 'algarrobo-paspartu',
        slot.preferredOrientation || 'portrait',
      );
      return { w: dims.outerWidthCm, h: dims.outerHeightCm };
    });

    const furnSpec = getWallFurnitureSpec(template.idealFurniture);
    const hasFurn = furnSpec.id !== 'ninguno' && furnSpec.heightCm > 0;
    const anchorBottom = hasFurn ? furnSpec.heightCm + 18 : null;

    const computed = computeWallTemplateGeometry(
      boxes,
      template.geometry,
      template.idealWallWidthCm,
      template.idealHangingHeightCm,
      template.defaultGapCm,
      anchorBottom,
    );

    const wallW = template.idealWallWidthCm;
    const wallH = template.idealWallHeightCm;

    // En modo compact nos enfocamos en el bounding box de la composición para máxima legibilidad
    if (variant === 'compact') {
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
        ...computed.ledges.map((ld) => ({
          l: ld.cx - ld.w / 2,
          r: ld.cx + ld.w / 2,
          b: ld.topYCm - ld.thicknessCm,
          t: ld.topYCm,
        })),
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

      const rects = computed.frames
        .map((p, idx) => ({
          idx,
          x: mapX(p.cx - p.w / 2),
          y: mapY(p.cy + p.h / 2),
          w: p.w * scale,
          h: p.h * scale,
          zLayer: p.zLayer ?? 0,
        }))
        .sort((a, b) => a.zLayer - b.zLayer);

      const objects3d = computed.objects3d.map((o) => ({
        id: o.id,
        label: o.label,
        shape: o.shape,
        x: mapX(o.cx - o.w / 2),
        y: mapY(o.cy + o.h / 2),
        w: o.w * scale,
        h: o.h * scale,
      }));

      const ledges = computed.ledges.map((ld) => ({
        id: ld.id,
        x: mapX(ld.cx - ld.w / 2),
        y: mapY(ld.topYCm),
        w: ld.w * scale,
        h: Math.max(2, ld.thicknessCm * scale),
      }));

      const stairPoints =
        template.geometry === 'escalera-5' && rects.length >= 2
          ? rects
              .map((r, idx) => {
                const stepY = Math.min(viewH - 3, r.y + r.h + 4);
                const nextX = idx < rects.length - 1 ? rects[idx + 1].x : r.x + r.w + 4;
                return `${(r.x - 2).toFixed(1)},${stepY.toFixed(1)} ${nextX.toFixed(1)},${stepY.toFixed(1)}`;
              })
              .join(' ')
          : null;

      return {
        wallRect: null,
        rects,
        objects3d,
        ledges,
        eyeAxisY: offsetY + (compH * scale) / 2,
        stairPoints,
        furnitureRect: null,
        gapCallout: null,
        totalWidthCallout: null,
      };
    }

    // En modo 'card' o 'detail': alzado arquitectónico completo de pared a escala con cotas
    const padLeft = variant === 'detail' ? 36 : 24;
    const padRight = variant === 'detail' ? 24 : 16;
    const padTop = variant === 'detail' ? 22 : 16;
    const padBottom = variant === 'detail' ? 22 : 16;

    const availW = viewW - padLeft - padRight;
    const availH = viewH - padTop - padBottom;
    const scale = Math.min(availW / wallW, availH / wallH);
    const drawW = wallW * scale;
    const drawH = wallH * scale;
    const ox = padLeft + (availW - drawW) / 2;
    const oy = padTop + (availH - drawH) / 2;

    const mapX = (cm: number) => ox + cm * scale;
    const mapY = (cm: number) => oy + (wallH - cm) * scale;

    const rects = computed.frames
      .map((p, idx) => ({
        idx,
        x: mapX(p.cx - p.w / 2),
        y: mapY(p.cy + p.h / 2),
        w: p.w * scale,
        h: p.h * scale,
        zLayer: p.zLayer ?? 0,
        cxCm: p.cx,
        cyCm: p.cy,
        wCm: p.w,
        hCm: p.h,
      }))
      .sort((a, b) => a.zLayer - b.zLayer);

    const objects3d = computed.objects3d.map((o) => ({
      id: o.id,
      label: o.label,
      shape: o.shape,
      x: mapX(o.cx - o.w / 2),
      y: mapY(o.cy + o.h / 2),
      w: o.w * scale,
      h: o.h * scale,
    }));

    const ledges = computed.ledges.map((ld) => ({
      id: ld.id,
      x: mapX(ld.cx - ld.w / 2),
      y: mapY(ld.topYCm),
      w: ld.w * scale,
      h: Math.max(2.5, ld.thicknessCm * scale),
    }));

    // Eje visual 148 cm (dentro de 145–152 cm)
    const eyeAxisY = mapY(148);

    // Silueta de mueble si aplica
    const furnitureRect = hasFurn
      ? {
          x: mapX((wallW - furnSpec.widthCm) / 2),
          y: mapY(furnSpec.heightCm),
          w: furnSpec.widthCm * scale,
          h: furnSpec.heightCm * scale,
          label: furnSpec.shortLabel,
        }
      : null;

    // Escalera para Forma 07 (Escalera Diagonal)
    const stairPoints =
      template.geometry === 'escalera-5' && computed.frames.length >= 2
        ? (() => {
            const ordered = computed.frames;
            const pts: string[] = [];
            const startX = Math.max(0, ordered[0].cx - ordered[0].w / 2 - 12);
            pts.push(`${mapX(startX).toFixed(1)},${mapY(0).toFixed(1)}`);
            ordered.forEach((pf, idx) => {
              const treadH = Math.max(0, pf.cy - 148);
              const stepL =
                idx === 0
                  ? startX
                  : (ordered[idx - 1].cx + ordered[idx - 1].w / 2 + (pf.cx - pf.w / 2)) / 2;
              const stepR =
                idx === ordered.length - 1
                  ? Math.min(wallW, pf.cx + pf.w / 2 + 16)
                  : (pf.cx + pf.w / 2 + (ordered[idx + 1].cx - ordered[idx + 1].w / 2)) / 2;
              pts.push(`${mapX(stepL).toFixed(1)},${mapY(treadH).toFixed(1)}`);
              pts.push(`${mapX(stepR).toFixed(1)},${mapY(treadH).toFixed(1)}`);
            });
            const endX = Math.min(
              wallW,
              ordered[ordered.length - 1].cx + ordered[ordered.length - 1].w / 2 + 16,
            );
            pts.push(`${mapX(endX).toFixed(1)},${mapY(0).toFixed(1)}`);
            return pts.join(' ');
          })()
        : null;

    // Cota de ancho total de la composición arriba
    const minLeftCm = Math.min(...computed.frames.map((f) => f.cx - f.w / 2));
    const maxRightCm = Math.max(...computed.frames.map((f) => f.cx + f.w / 2));
    const maxTopCm = Math.max(...computed.frames.map((f) => f.cy + f.h / 2));
    const totalWidthCm = Math.round(maxRightCm - minLeftCm);
    const totalWidthCallout = {
      x1: mapX(minLeftCm),
      x2: mapX(maxRightCm),
      y: Math.max(oy + 6, mapY(maxTopCm) - (variant === 'detail' ? 10 : 7)),
      label: `${totalWidthCm} cm`,
    };

    // Cota de brecha entre los 2 primeros cuadros adyacentes
    const gapCallout =
      computed.frames.length >= 2
        ? {
            x:
              template.geometry === 'column'
                ? mapX(computed.frames[0].cx + computed.frames[0].w / 2) + 6
                : mapX((computed.frames[0].cx + computed.frames[1].cx) / 2),
            y:
              template.geometry === 'column'
                ? mapY((computed.frames[0].cy + computed.frames[1].cy) / 2)
                : mapY(Math.min(...computed.frames.map((f) => f.cy - f.h / 2))) + 9,
            label: template.spacingCalloutLabel,
          }
        : null;

    return {
      wallRect: { x: ox, y: oy, w: drawW, h: drawH },
      rects,
      objects3d,
      ledges,
      eyeAxisY,
      stairPoints,
      furnitureRect,
      gapCallout,
      totalWidthCallout,
    };
  }, [template, variant, viewW, viewH]);

  const frameFill = isActive ? '#7A4B2A' : '#3B2313';
  const accentStroke = isActive ? '#7A4B2A' : '#8A5A3B';

  return (
    <svg
      viewBox={`0 0 ${viewW} ${viewH}`}
      className="w-full h-full block"
      role="img"
      aria-label={`Diagrama arquitectónico de ${template.name}`}
    >
      {/* Marco del alzado de pared (en tarjeta y detalle) */}
      {schematic.wallRect && (
        <g>
          <rect
            x={schematic.wallRect.x}
            y={schematic.wallRect.y}
            width={schematic.wallRect.w}
            height={schematic.wallRect.h}
            rx="2"
            fill="#F8F7F4"
            stroke="#D6D1C7"
            strokeWidth="0.9"
          />
          {/* Zócalo sutil */}
          <line
            x1={schematic.wallRect.x}
            y1={schematic.wallRect.y + schematic.wallRect.h - 2}
            x2={schematic.wallRect.x + schematic.wallRect.w}
            y2={schematic.wallRect.y + schematic.wallRect.h - 2}
            stroke="#C7C0B4"
            strokeWidth="1.2"
          />
          {/* Línea de eje visual museográfico 145–152 cm */}
          {template.geometry !== 'escalera-5' && (
            <g>
              <line
                x1={schematic.wallRect.x}
                y1={schematic.eyeAxisY}
                x2={schematic.wallRect.x + schematic.wallRect.w}
                y2={schematic.eyeAxisY}
                stroke={accentStroke}
                strokeWidth="0.7"
                strokeDasharray="3 2.5"
                strokeOpacity="0.45"
              />
              <text
                x={schematic.wallRect.x - 3}
                y={schematic.eyeAxisY + 2.5}
                textAnchor="end"
                fontSize={variant === 'detail' ? '8.5' : '6.5'}
                fill="#78716C"
                fontFamily="ui-sans-serif, system-ui, sans-serif"
              >
                148
              </text>
            </g>
          )}
        </g>
      )}

      {/* Silueta de mueble si aplica */}
      {schematic.furnitureRect && (
        <g>
          <rect
            x={schematic.furnitureRect.x}
            y={schematic.furnitureRect.y}
            width={schematic.furnitureRect.w}
            height={schematic.furnitureRect.h}
            rx="2"
            fill="#E7E2D8"
            stroke="#BEB7AA"
            strokeWidth="0.8"
          />
          {variant === 'detail' && (
            <text
              x={schematic.furnitureRect.x + schematic.furnitureRect.w / 2}
              y={schematic.furnitureRect.y + schematic.furnitureRect.h / 2 + 3}
              textAnchor="middle"
              fontSize="8.5"
              fill="#78716C"
              fontFamily="ui-sans-serif, system-ui, sans-serif"
            >
              {schematic.furnitureRect.label}
            </text>
          )}
        </g>
      )}

      {/* Silueta escalonada para Escalera Diagonal */}
      {schematic.stairPoints &&
        (variant === 'compact' ? (
          <polyline
            points={schematic.stairPoints}
            fill="none"
            stroke={accentStroke}
            strokeWidth="1"
            strokeDasharray="2 1.5"
            strokeOpacity="0.65"
          />
        ) : (
          <polygon
            points={schematic.stairPoints}
            fill="#E5E0D7"
            fillOpacity="0.75"
            stroke="#BEB7AA"
            strokeWidth="0.8"
          />
        ))}

      {/* Repisas estrechas paralelas (Picture Ledge) */}
      {schematic.ledges.map((ld) => (
        <rect
          key={ld.id}
          x={ld.x}
          y={ld.y}
          width={ld.w}
          height={ld.h}
          rx="1"
          fill="#6C4930"
          fillOpacity="0.85"
        />
      ))}

      {/* Objetos 3D punteados (Pared Mixta Tridimensional) */}
      {schematic.objects3d.map((o) =>
        o.shape === 'circle' ? (
          <circle
            key={o.id}
            cx={o.x + o.w / 2}
            cy={o.y + o.h / 2}
            r={Math.min(o.w, o.h) / 2}
            fill="#7A4B2A"
            fillOpacity="0.06"
            stroke={accentStroke}
            strokeWidth={variant === 'compact' ? '0.9' : '1'}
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
            stroke={accentStroke}
            strokeWidth={variant === 'compact' ? '0.9' : '1'}
            strokeDasharray="2.5 2"
          />
        ),
      )}

      {/* Marcos proporcionales ordenados por profundidad (soporta solape en Picture Ledge) */}
      {schematic.rects.map((r) => {
        const inset1 = variant === 'compact' ? 1.1 : 1.8;
        const inset2 = variant === 'compact' ? 2.1 : 3.4;
        return (
          <g key={r.idx}>
            {r.zLayer > 0 && (
              <rect
                x={r.x + 1.5}
                y={r.y + 1.5}
                width={r.w}
                height={r.h}
                rx="1"
                fill="#1C1917"
                fillOpacity="0.18"
              />
            )}
            <rect
              x={r.x}
              y={r.y}
              width={r.w}
              height={r.h}
              rx="1"
              fill={frameFill}
              fillOpacity={r.zLayer > 0 ? 0.98 : isActive ? 0.92 : 0.84}
            />
            <rect
              x={r.x + inset1}
              y={r.y + inset1}
              width={Math.max(1, r.w - inset1 * 2)}
              height={Math.max(1, r.h - inset1 * 2)}
              fill="#F8F7F4"
            />
            <rect
              x={r.x + inset2}
              y={r.y + inset2}
              width={Math.max(0.5, r.w - inset2 * 2)}
              height={Math.max(0.5, r.h - inset2 * 2)}
              fill={isActive ? '#7A4B2A' : '#44403C'}
              fillOpacity={r.zLayer > 0 ? 0.28 : isActive ? 0.22 : 0.16}
            />
          </g>
        );
      })}

      {/* Cota superior de ancho total de la composición */}
      {schematic.totalWidthCallout && (
        <g>
          <line
            x1={schematic.totalWidthCallout.x1}
            y1={schematic.totalWidthCallout.y}
            x2={schematic.totalWidthCallout.x2}
            y2={schematic.totalWidthCallout.y}
            stroke="#78716C"
            strokeWidth="0.65"
          />
          <line
            x1={schematic.totalWidthCallout.x1}
            y1={schematic.totalWidthCallout.y - 2}
            x2={schematic.totalWidthCallout.x1}
            y2={schematic.totalWidthCallout.y + 2}
            stroke="#78716C"
            strokeWidth="0.65"
          />
          <line
            x1={schematic.totalWidthCallout.x2}
            y1={schematic.totalWidthCallout.y - 2}
            x2={schematic.totalWidthCallout.x2}
            y2={schematic.totalWidthCallout.y + 2}
            stroke="#78716C"
            strokeWidth="0.65"
          />
          <text
            x={(schematic.totalWidthCallout.x1 + schematic.totalWidthCallout.x2) / 2}
            y={schematic.totalWidthCallout.y - 2.5}
            textAnchor="middle"
            fontSize={variant === 'detail' ? '9' : '7'}
            fontWeight="600"
            fill="#57534E"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            {schematic.totalWidthCallout.label}
          </text>
        </g>
      )}

      {/* Etiqueta de brecha / espaciado y pared sugerida en tarjeta/detalle */}
      {schematic.wallRect && (
        <g>
          <text
            x={schematic.wallRect.x + schematic.wallRect.w - 3}
            y={schematic.wallRect.y + schematic.wallRect.h + (variant === 'detail' ? 13 : 10)}
            textAnchor="end"
            fontSize={variant === 'detail' ? '8.5' : '6.8'}
            fill="#78716C"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            Pared {template.idealWallWidthCm} × {template.idealWallHeightCm} cm · Brecha{' '}
            {template.spacingCalloutLabel}
          </text>
        </g>
      )}
    </svg>
  );
}

/**
 * Galería curatorial interactiva de las 10 mejores organizaciones de cuadros en paredes,
 * con filtros por espacio/simetría/cantidad, modal de especificaciones técnicas
 * y guía + calculadora de reglas curatoriales museográficas.
 */
export function CuratorialTemplatesGallery({
  activeTemplateId,
  currentCompositionWidthCm,
  currentGapCm,
  currentFurnitureWidthCm,
  onApplyTemplate,
}: CuratorialTemplatesGalleryProps) {
  const [spaceFilter, setSpaceFilter] = useState<SpaceFilterKey>('todos');
  const [symmetryFilter, setSymmetryFilter] = useState<SymmetryFilterKey>('todas');
  const [countFilter, setCountFilter] = useState<CountRangeFilterKey>('todas');
  const [specModalTemplate, setSpecModalTemplate] = useState<WallTemplateSpec | null>(null);

  // Estado de la Calculadora Curatorial Global
  const [eyeMode, setEyeMode] = useState<'standing' | 'seated'>('standing');
  const [calcFurnitureWidthCm, setCalcFurnitureWidthCm] = useState<number>(
    currentFurnitureWidthCm > 0 ? currentFurnitureWidthCm : 200,
  );

  useEffect(() => {
    if (currentFurnitureWidthCm > 0) {
      setCalcFurnitureWidthCm(currentFurnitureWidthCm);
    }
  }, [currentFurnitureWidthCm]);

  useEffect(() => {
    if (!specModalTemplate) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSpecModalTemplate(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [specModalTemplate]);

  const filteredTemplates = useMemo(() => {
    return WALL_TEMPLATES.filter((tpl) => {
      if (spaceFilter !== 'todos' && !tpl.spaces.includes(spaceFilter)) return false;
      if (symmetryFilter !== 'todas' && tpl.symmetry !== symmetryFilter) return false;
      if (countFilter !== 'todas' && tpl.countRange !== countFilter) return false;
      return true;
    });
  }, [spaceFilter, symmetryFilter, countFilter]);

  const minIdealWidthCm = Math.round(calcFurnitureWidthCm * 0.6);
  const maxIdealWidthCm = Math.round(calcFurnitureWidthCm * 0.75);
  const currentRatioPct =
    calcFurnitureWidthCm > 0
      ? Math.round((currentCompositionWidthCm / calcFurnitureWidthCm) * 100)
      : 0;
  const meetsTwoThirdsRule =
    currentCompositionWidthCm > 0 && currentRatioPct >= 60 && currentRatioPct <= 75;
  const exceedsFragmentationLimit = currentGapCm > 12;

  const hasActiveFilters =
    spaceFilter !== 'todos' || symmetryFilter !== 'todas' || countFilter !== 'todas';

  return (
    <section
      aria-labelledby="curatorial-gallery-heading"
      data-testid="curatorial-templates-gallery"
      className="mt-10 sm:mt-14 pt-8 sm:pt-10 border-t border-hairline"
    >
      <div className="rounded-2xl border border-hairline bg-[#F8F7F4] p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-8">
        {/* Encabezado editorial compacto */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
          <div className="max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.18em] text-algarrobo font-semibold">
              Guía de curaduría Fine Art
            </p>
            <h2
              id="curatorial-gallery-heading"
              className="font-serif text-2xl sm:text-3xl font-medium text-ink mt-1 leading-tight text-balance"
            >
              Las 10 plantillas listas para tu ambiente
            </h2>
            <p className="text-sm text-muted mt-1 leading-relaxed">
              Tocá cualquier plantilla para abrir su ambiente de muestra listo arriba o consultá su ficha técnica.
            </p>
          </div>
          <div className="text-xs text-muted tabular-nums shrink-0">
            <strong className="text-ink font-semibold">{filteredTemplates.length}</strong> de{' '}
            {WALL_TEMPLATES.length} plantillas
          </div>
        </div>

        {/* Reglas Curatoriales Globales + Calculadora integrada (Regla de los 2/3) */}
        <div
          data-testid="curatorial-rules-calculator"
          className="grid grid-cols-1 lg:grid-cols-3 gap-3.5"
        >
          {/* Regla 1: Altura de ojo museográfica */}
          <div className="rounded-xl border border-hairline bg-alabaster p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] uppercase tracking-[0.14em] text-algarrobo font-semibold">
                  01 · Eje visual museográfico
                </span>
                <span className="text-xs font-semibold text-ink tabular-nums">
                  {eyeMode === 'standing' ? '145–152 cm' : '135–145 cm'}
                </span>
              </div>
              <p className="text-xs text-muted leading-relaxed">
                {eyeMode === 'standing'
                  ? 'Centro visual del conjunto a 145–152 cm del suelo para galerías, livings, pasillos y recibidores.'
                  : 'Bajá el centro visual a 135–145 cm en comedores o rincones donde la obra se contempla sentado.'}
              </p>
            </div>
            <div className="inline-flex p-0.5 rounded-lg bg-linen border border-hairline w-fit">
              <button
                type="button"
                onClick={() => setEyeMode('standing')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                  eyeMode === 'standing' ? 'bg-ink text-alabaster' : 'text-muted hover:text-ink'
                }`}
              >
                De pie (145–152)
              </button>
              <button
                type="button"
                onClick={() => setEyeMode('seated')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                  eyeMode === 'seated' ? 'bg-ink text-alabaster' : 'text-muted hover:text-ink'
                }`}
              >
                Comedor (135–145)
              </button>
            </div>
          </div>

          {/* Regla 2: Calculadora Regla de los 2/3 sobre muebles */}
          <div className="rounded-xl border border-hairline bg-alabaster p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] uppercase tracking-[0.14em] text-algarrobo font-semibold">
                02 · Regla de los 2/3 sobre mueble
              </span>
              <span className="text-xs font-semibold text-ink tabular-nums">
                Mueble: {calcFurnitureWidthCm} cm
              </span>
            </div>
            <input
              type="range"
              min={100}
              max={320}
              step={10}
              value={calcFurnitureWidthCm}
              aria-label="Ancho del mueble inferior en centímetros"
              onChange={(e) => setCalcFurnitureWidthCm(Number(e.target.value))}
              className="w-full accent-algarrobo h-1.5 bg-hairline rounded-lg cursor-pointer"
            />
            <div className="flex flex-wrap items-center justify-between gap-1 text-xs tabular-nums">
              <span className="text-muted">
                Conjunto ideal (60–75%):{' '}
                <strong className="text-ink font-semibold">
                  {minIdealWidthCm}–{maxIdealWidthCm} cm
                </strong>
              </span>
              <span className="text-muted">Altura libre: 15–25 cm</span>
            </div>
            {currentCompositionWidthCm > 0 && (
              <p
                className={`text-[11.5px] leading-snug tabular-nums ${
                  meetsTwoThirdsRule ? 'text-emerald-800 font-medium' : 'text-muted'
                }`}
              >
                Tu pared actual mide {Math.round(currentCompositionWidthCm)} cm ({currentRatioPct}%
                del mueble)
                {meetsTwoThirdsRule
                  ? ' — proporción óptima.'
                  : currentRatioPct < 60
                    ? ' — podés ampliar medidas o sumar un cuadro.'
                    : ' — ideal para muro libre o sofá más ancho.'}
              </p>
            )}
          </div>

          {/* Regla 3: Límite de fragmentación */}
          <div className="rounded-xl border border-hairline bg-alabaster p-4 flex flex-col justify-between gap-2.5">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] uppercase tracking-[0.14em] text-algarrobo font-semibold">
                  03 · Límite de fragmentación
                </span>
                <span className="text-xs font-semibold text-ink tabular-nums">Máx. 12 cm</span>
              </div>
              <p className="text-xs text-muted leading-relaxed">
                Nunca superes los 12 cm de separación entre cuadros de un mismo grupo: más allá de
                esa brecha las piezas pierden diálogo y se leen aisladas.
              </p>
            </div>
            <div className="flex items-center justify-between text-[11.5px] pt-1 border-t border-hairline tabular-nums">
              <span className="text-muted">Separación actual en tu muro:</span>
              <span
                className={`font-semibold ${
                  exceedsFragmentationLimit ? 'text-amber-800' : 'text-ink'
                }`}
              >
                {currentGapCm} cm {exceedsFragmentationLimit ? '(supera 12 cm)' : '· unidad OK'}
              </span>
            </div>
          </div>
        </div>

        {/* Barra de filtros interactivos: Espacio, Simetría, Cantidad */}
        <div className="space-y-2.5 border-y border-hairline py-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] uppercase tracking-[0.12em] text-muted font-semibold min-w-[68px]">
              Espacio
            </span>
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar por espacio">
              {SPACE_FILTER_OPTIONS.map((opt) => {
                const active = spaceFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`curatorial-filter-space-${opt.id}`}
                    onClick={() => setSpaceFilter(opt.id)}
                    className={`h-8 px-3 rounded-md text-xs transition-colors cursor-pointer ${
                      active
                        ? 'bg-ink text-alabaster font-semibold'
                        : 'border border-hairline bg-alabaster text-muted hover:text-ink hover:border-ink/40 font-medium'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar por simetría">
                <span className="text-[11px] uppercase tracking-[0.12em] text-muted font-semibold min-w-[68px]">
                  Simetría
                </span>
                {SYMMETRY_FILTER_OPTIONS.map((opt) => {
                  const active = symmetryFilter === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      data-testid={`curatorial-filter-symmetry-${opt.id}`}
                      onClick={() => setSymmetryFilter(opt.id)}
                      className={`h-8 px-2.5 rounded-md text-xs transition-colors cursor-pointer ${
                        active
                          ? 'border-[1.5px] border-algarrobo bg-linen text-ink font-semibold'
                          : 'border border-hairline bg-alabaster text-muted hover:text-ink font-medium'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar por cantidad de cuadros">
                <span className="text-[11px] uppercase tracking-[0.12em] text-muted font-semibold">
                  Cantidad
                </span>
                {COUNT_FILTER_OPTIONS.map((opt) => {
                  const active = countFilter === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      data-testid={`curatorial-filter-count-${opt.id}`}
                      onClick={() => setCountFilter(opt.id)}
                      className={`h-8 px-2.5 rounded-md text-xs transition-colors cursor-pointer ${
                        active
                          ? 'border-[1.5px] border-algarrobo bg-linen text-ink font-semibold'
                          : 'border border-hairline bg-alabaster text-muted hover:text-ink font-medium'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSpaceFilter('todos');
                  setSymmetryFilter('todas');
                  setCountFilter('todas');
                }}
                className="text-xs font-semibold text-algarrobo hover:underline cursor-pointer"
              >
                Limpiar filtros
              </button>
            )}
          </div>
        </div>

        {/* Grilla de tarjetas interactivas de las 10 plantillas */}
        {filteredTemplates.length === 0 ? (
          <div className="py-12 text-center space-y-2.5">
            <p className="text-sm text-muted">
              No hay plantillas que combinen exactamente esos tres filtros.
            </p>
            <button
              type="button"
              onClick={() => {
                setSpaceFilter('todos');
                setSymmetryFilter('todas');
                setCountFilter('todas');
              }}
              className="px-4 py-2 rounded-lg border border-hairline bg-alabaster text-xs font-semibold text-ink hover:bg-linen cursor-pointer"
            >
              Ver las 10 organizaciones
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
            {filteredTemplates.map((tpl) => {
              const isActive = activeTemplateId === tpl.id;
              return (
                <article
                  key={tpl.id}
                  data-testid={`curatorial-card-${tpl.id}`}
                  className={`rounded-xl border flex flex-col justify-between overflow-hidden transition-all ${
                    isActive
                      ? 'border-algarrobo bg-alabaster ring-1 ring-algarrobo/35 shadow-sm'
                      : 'border-hairline bg-alabaster hover:border-ink/35'
                  }`}
                >
                  <div>
                    {/* Alzado SVG compacto y legible */}
                    <div className="border-b border-hairline bg-[#F4F2EC] p-2 h-[112px]">
                      <CuratorialElevationSvg template={tpl} isActive={isActive} variant="card" />
                    </div>

                    {/* Resumen ultra-breve de 2 líneas */}
                    <div className="p-3 space-y-1">
                      <h3 className="font-serif text-[15px] font-medium text-ink leading-snug truncate">
                        {tpl.name}
                      </h3>
                      <p className="text-xs text-ink/85 leading-snug truncate">
                        {tpl.ultraShortSummary}
                      </p>
                      <p className="text-[11px] text-muted tabular-nums truncate">
                        {tpl.spacingCalloutLabel} · {tpl.symmetryLabel}
                      </p>
                    </div>
                  </div>

                  {/* Acciones compactas */}
                  <div className="px-3 pb-3 pt-1 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onApplyTemplate(tpl, true)}
                      data-testid={`curatorial-apply-${tpl.id}`}
                      className={`flex-1 min-h-[34px] px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-algarrobo text-alabaster hover:bg-algarroboDark'
                          : 'bg-ink text-alabaster hover:bg-ink/90'
                      }`}
                    >
                      {isActive ? 'Activa' : 'Ver muestra'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSpecModalTemplate(tpl)}
                      data-testid={`curatorial-specs-${tpl.id}`}
                      className="min-h-[34px] px-2.5 rounded-lg border border-hairline bg-linen/60 hover:bg-linen text-xs font-semibold text-ink transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Ficha
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal de Especificaciones Técnicas y Curatoriales */}
      {specModalTemplate && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Especificaciones de ${specModalTemplate.name}`}
          data-testid="curatorial-specs-modal"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSpecModalTemplate(null);
          }}
          className="fixed inset-0 z-50 bg-ink/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="bg-[#F8F7F4] text-ink w-full sm:max-w-2xl max-h-[92dvh] rounded-t-3xl sm:rounded-2xl border border-hairline shadow-2xl flex flex-col overflow-hidden">
            {/* Header compacto */}
            <div className="py-3.5 px-4 sm:px-6 border-b border-hairline bg-alabaster flex items-start justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-[0.14em] text-algarrobo font-semibold">
                  Ficha curatorial · {specModalTemplate.englishName}
                </p>
                <h3 className="font-serif text-xl sm:text-2xl font-medium text-ink leading-tight mt-0.5">
                  {specModalTemplate.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSpecModalTemplate(null)}
                aria-label="Cerrar especificaciones"
                className="w-9 h-9 rounded-full border border-hairline bg-linen/70 hover:bg-linen text-ink flex items-center justify-center shrink-0 cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Cuerpo scrollable único */}
            <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-4 space-y-5">
              {/* Alzado técnico ampliado */}
              <div className="rounded-xl border border-hairline bg-[#F4F2EC] p-3 h-[210px] sm:h-[235px]">
                <CuratorialElevationSvg
                  template={specModalTemplate}
                  isActive={activeTemplateId === specModalTemplate.id}
                  variant="detail"
                />
              </div>

              {/* Grilla de especificaciones exactas */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-hairline bg-alabaster p-3.5 space-y-1">
                  <p className="text-[11px] uppercase tracking-[0.12em] text-muted font-semibold">
                    Medidas recomendadas
                  </p>
                  <p className="text-ink font-medium leading-relaxed tabular-nums">
                    {specModalTemplate.recommendedMeasuresText}
                  </p>
                </div>

                <div className="rounded-xl border border-hairline bg-alabaster p-3.5 space-y-1">
                  <p className="text-[11px] uppercase tracking-[0.12em] text-muted font-semibold">
                    Separación exacta
                  </p>
                  <p className="text-ink font-medium leading-relaxed">
                    {specModalTemplate.spacingRule}
                  </p>
                </div>

                <div className="rounded-xl border border-hairline bg-alabaster p-3.5 space-y-1">
                  <p className="text-[11px] uppercase tracking-[0.12em] text-muted font-semibold">
                    Eje visual de colgado
                  </p>
                  <p className="text-ink font-medium tabular-nums">
                    {specModalTemplate.eyeAxisLabel}
                  </p>
                </div>

                <div className="rounded-xl border border-hairline bg-alabaster p-3.5 space-y-1.5">
                  <p className="text-[11px] uppercase tracking-[0.12em] text-muted font-semibold">
                    Dificultad de instalación
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-ink">{specModalTemplate.difficulty}</span>
                    <div className="flex items-center gap-1" aria-hidden="true">
                      {[1, 2, 3].map((lvl) => (
                        <span
                          key={lvl}
                          className={`w-5 h-1.5 rounded-full ${
                            lvl <= specModalTemplate.difficultyLevel
                              ? 'bg-algarrobo'
                              : 'bg-hairline'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Estructura y consejos de marcos / paspartú */}
              <div className="rounded-xl border border-hairline bg-alabaster p-4 space-y-2">
                <h4 className="text-xs uppercase tracking-[0.12em] text-algarrobo font-semibold">
                  Consejos de marcos y paspartú
                </h4>
                <p className="text-sm text-ink/90 leading-relaxed">
                  {specModalTemplate.framingAdvice}
                </p>
              </div>

              {/* Claves de montaje */}
              <div className="rounded-xl border border-hairline bg-alabaster p-4 space-y-2">
                <h4 className="text-xs uppercase tracking-[0.12em] text-algarrobo font-semibold">
                  Claves de montaje en pared
                </h4>
                <ul className="space-y-1.5 text-xs sm:text-sm text-ink/85 leading-relaxed list-disc pl-4">
                  {specModalTemplate.installationTips.map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Footer fijo */}
            <div className="py-3 px-4 sm:px-6 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-hairline bg-alabaster flex items-center justify-between gap-3 shrink-0">
              <div className="text-xs text-muted tabular-nums min-w-0 truncate">
                {specModalTemplate.countSummary} · Pared {specModalTemplate.idealWallWidthCm} ×{' '}
                {specModalTemplate.idealWallHeightCm} cm
              </div>
              <button
                type="button"
                data-testid="curatorial-specs-apply-btn"
                onClick={() => {
                  const chosen = specModalTemplate;
                  setSpecModalTemplate(null);
                  onApplyTemplate(chosen, true);
                }}
                className="min-h-[42px] px-5 rounded-xl bg-algarrobo text-alabaster hover:bg-algarroboDark text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Probar esta plantilla en mi pared
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
