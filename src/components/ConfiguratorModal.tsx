import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  CATALOG,
  FINISH_OPTIONS,
  ROOM_LIST,
  ROOM_STYLES,
  SIZE_KEYS,
  SIZE_PRICES,
} from '../data/catalog';
import {
  WALL_ARRANGEMENT_META,
  buildConsultWhatsAppUrl,
  calculateItemPrice,
  calculateSimulatorGeometry,
  calculateTransferPrice,
  formatARS,
  isSizeAvailableForArtwork,
} from '../utils/pricing';
import { buildArtworkShareUrl } from '../utils/urlState';
import { ArtworkLocationMap } from './ArtworkLocationMap';
import type { FinishId, RoomEnvKey, SizeKey, WallArrangement } from '../types';

const ARRANGEMENTS: WallArrangement[] = ['single', 'diptych', 'triptych'];

interface ConfiguratorModalProps {
  isOpen: boolean;
  artworkId: string;
  size: SizeKey;
  finish: FinishId;
  room: RoomEnvKey;
  mapsApiKey: string;
  onShowToast?: (message: string) => void;
  onClose: () => void;
  onSelectRoom: (room: RoomEnvKey) => void;
  onSelectSize: (size: SizeKey) => void;
  onSelectFinish: (finish: FinishId) => void;
  onAddToCart: (qty?: number) => void;
}

export function ConfiguratorModal({
  isOpen,
  artworkId,
  size,
  finish,
  room,
  mapsApiKey,
  onShowToast,
  onClose,
  onSelectRoom,
  onSelectSize,
  onSelectFinish,
  onAddToCart,
}: ConfiguratorModalProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<HTMLDivElement | null>(null);
  const [stageWidthPx, setStageWidthPx] = useState<number>(560);
  const [viewMode, setViewMode] = useState<'scale' | 'detail'>('scale');
  const [arrangement, setArrangement] = useState<WallArrangement>('single');
  const [useFallbackImg, setUseFallbackImg] = useState<boolean>(false);
  const [imgLoaded, setImgLoaded] = useState<boolean>(false);

  const art = CATALOG.find((item) => item.id === artworkId) || CATALOG[0];
  const primaryImgUrl = art.pureImage || art.images[1] || art.image;
  const fallbackImgUrl = art.image || art.images[0] || primaryImgUrl;
  const activeImgSrc = useFallbackImg ? fallbackImgUrl : primaryImgUrl;

  // Reiniciar vista, composición, scroll de controles y estado de imagen al cambiar de obra o abrir el simulador
  useEffect(() => {
    if (!isOpen) return;
    setViewMode('scale');
    setArrangement('single');
    setUseFallbackImg(false);
    setImgLoaded(false);
    if (controlsRef.current) {
      controlsRef.current.scrollTop = 0;
    }
  }, [isOpen, artworkId]);

  // Medir ancho real del escenario para recalcular grosor proporcional de 25 mm y 30 mm en píxeles
  useLayoutEffect(() => {
    if (!isOpen) return;
    const el = stageRef.current;
    if (!el) return;

    const updateWidth = () => {
      if (el.clientWidth > 0) {
        setStageWidthPx(el.clientWidth);
      }
    };

    updateWidth();
    const rafId = requestAnimationFrame(updateWidth);

    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateWidth) : null;
    observer?.observe(el);
    window.addEventListener('resize', updateWidth);

    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('resize', updateWidth);
    };
  }, [isOpen, artworkId, viewMode, arrangement]);

  // Cerrar con Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeObj = SIZE_PRICES[size] || SIZE_PRICES['40x60'];
  const currentRoom = ROOM_STYLES[room] || ROOM_STYLES['living-claro'];
  const geom = calculateSimulatorGeometry(
    size,
    finish,
    stageWidthPx,
    arrangement,
    art.orientation || 'portrait',
  );

  const finalUnitPrice = calculateItemPrice(size, finish);
  const finalTotalPrice = finalUnitPrice * geom.panelCount;
  const transferTotalPrice = calculateTransferPrice(finalTotalPrice);
  const installmentPrice = Math.round(finalTotalPrice / 3);
  const consultUrl = buildConsultWhatsAppUrl(art, size, finish, arrangement);

  const frameBoxClass = geom.isLamina
    ? 'box-border transition-all duration-300 bg-white rounded-[1px] shadow-xl flex items-center justify-center'
    : `box-border transition-all duration-300 ${
        geom.isSmoked ? 'wood-smoked' : 'wood-natural'
      } rounded-[2px] flex items-center justify-center`;

  const outerDimText = `${Math.round(geom.totalWidthCm)} × ${Math.round(geom.totalHeightCm)} cm`;
  const scaleBadgeText =
    geom.panelCount > 1
      ? `${WALL_ARRANGEMENT_META[arrangement].label} · Ancho total: ${Math.round(geom.combinedWidthCm)} cm (sep. ${geom.gapCm} cm)`
      : geom.isLamina
        ? `Fotografía sin marco · ${sizeObj.label}`
        : `Foto ${sizeObj.label} · Cuadro final ${outerDimText} · Marco ${geom.frameThicknessMm} mm`;

  const isDetailMode = viewMode === 'detail';
  const detailFramePx = geom.isLamina ? 0 : geom.isLargeFormat ? 14 : 11;
  const detailMatPx = geom.hasPaspartu && !geom.isLamina ? (sizeObj.wCm <= 30 ? 12 : 18) : 0;

  // Ajuste de seguridad proporcional para trípticos grandes para que jamás se corten en el muro
  const fitFactor =
    !isDetailMode && geom.combinedWidthPercent > 88 ? 88 / geom.combinedWidthPercent : 1;
  const effectivePanelWidthPercent = geom.widthPercent * fitFactor;
  const effectiveFramePx = geom.isLamina ? 0 : Math.max(2.5, geom.framePx * fitFactor);
  const effectiveMatPx = geom.matPaddingPx > 0 ? Math.max(3, geom.matPaddingPx * fitFactor) : 0;
  const effectiveGapPx = geom.gapPx > 0 ? Math.max(6, geom.gapPx * fitFactor) : 0;

  const panelIndices = isDetailMode
    ? [0]
    : Array.from({ length: geom.panelCount }, (_, idx) => idx);

  const handleShareLink = () => {
    const shareUrl = buildArtworkShareUrl(window.location.origin, window.location.pathname, art.id, size);
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      void navigator.clipboard.writeText(shareUrl).then(() => {
        onShowToast?.(`Enlace copiado para «${art.title}»`);
      });
    } else {
      onShowToast?.('Enlace listo en la barra de direcciones');
    }
  };

  const priceHeading =
    geom.panelCount === 1
      ? 'Valor de la pieza'
      : geom.panelCount === 2
        ? 'Valor del díptico (×2)'
        : 'Valor del tríptico (×3)';

  const ctaLabel =
    geom.panelCount === 1
      ? 'Agregar a mi selección'
      : geom.panelCount === 2
        ? 'Agregar díptico (×2) a mi selección'
        : 'Agregar tríptico (×3) a mi selección';

  return (
    <div
      id="configurator-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`Simulador a Escala Real — ${art.title}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-ink/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 lg:p-6 overflow-hidden"
    >
      <div className="bg-alabaster text-ink w-full max-w-6xl max-h-[94dvh] rounded-2xl border border-hairline shadow-2xl overflow-hidden flex flex-col">
        {/* Barra superior modal (siempre visible) */}
        <div className="shrink-0 px-4 sm:px-8 py-3 sm:py-4 border-b border-hairline flex items-center justify-between gap-3 bg-linen/60">
          <div className="min-w-0 pr-2">
            <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-algarrobo font-medium block">
              Simulador a Escala Real
            </span>
            <h3 id="cfg-modal-header" className="font-serif text-lg sm:text-2xl text-ink truncate">
              {art.title}
            </h3>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleShareLink}
              data-testid="cfg-share-btn"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-hairline bg-alabaster text-[11px] text-muted hover:text-ink hover:border-ink/30 transition-colors whitespace-nowrap"
              title="Copiar enlace directo a esta obra"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244"
                />
              </svg>
              <span>Compartir</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full hover:bg-black/5 text-ink shrink-0"
              aria-label="Cerrar configurador"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Cuerpo Split: Simulador fijo/siempre visible (Izq / Arriba) + Controles desplazables (Der / Abajo) */}
        <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-12 overflow-hidden">
          {/* IZQUIERDA / ARRIBA: Ambiente Arquitectónico a Escala */}
          <div className="shrink-0 lg:col-span-7 p-3 sm:p-5 lg:p-6 bg-linen/40 border-b lg:border-b-0 lg:border-r border-hairline flex flex-col justify-start gap-2.5 lg:overflow-y-auto">
            {/* Selector de Ambiente + Composición en pared */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {ROOM_LIST.map((r) => {
                  const isSelected = r.key === room;
                  const shortRoomLabel =
                    r.key === 'living-claro'
                      ? 'Living Claro'
                      : r.key === 'living-oscuro'
                        ? 'Living Oscuro'
                        : r.key === 'estudio'
                          ? 'Estudio'
                          : r.buttonLabel;
                  return (
                    <button
                      key={r.key}
                      type="button"
                      onClick={() => {
                        setViewMode('scale');
                        onSelectRoom(r.key);
                      }}
                      className={
                        isSelected && !isDetailMode
                          ? 'room-btn px-2.5 py-1 rounded-full text-[11px] font-medium bg-ink text-alabaster whitespace-nowrap'
                          : 'room-btn px-2.5 py-1 rounded-full text-[11px] font-medium bg-alabaster border border-hairline text-ink whitespace-nowrap hover:border-ink/35'
                      }
                    >
                      {shortRoomLabel}
                    </button>
                  );
                })}
              </div>

              <div
                role="group"
                aria-label="Composición en pared"
                className="inline-flex items-center rounded-full border border-hairline bg-alabaster p-0.5 shrink-0"
              >
                {ARRANGEMENTS.map((arrKey) => {
                  const active = arrangement === arrKey && !isDetailMode;
                  return (
                    <button
                      key={arrKey}
                      type="button"
                      data-testid={`cfg-arrangement-${arrKey}`}
                      aria-pressed={active}
                      onClick={() => {
                        setViewMode('scale');
                        setArrangement(arrKey);
                      }}
                      className={`px-2.5 py-1 rounded-full text-[10.5px] font-medium whitespace-nowrap ${
                        active
                          ? 'bg-ink text-alabaster shadow-2xs'
                          : 'bg-transparent text-muted hover:text-ink'
                      }`}
                    >
                      {WALL_ARRANGEMENT_META[arrKey].shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Lienzo del Ambiente (Escala matemática: 100% ancho = 260 cm de muro) */}
            <div
              ref={stageRef}
              id="room-stage"
              data-testid="room-stage"
              className="relative w-full h-[215px] sm:h-[290px] lg:h-auto lg:aspect-[4/3] rounded-xl overflow-hidden border border-hairline transition-colors duration-500 flex flex-col items-center justify-between pt-8 sm:pt-10 px-4"
              style={{ backgroundColor: currentRoom.wallBg }}
            >
              {/* Iluminación ambiental superior */}
              <div className="absolute inset-0 bg-gradient-to-b from-white/25 via-transparent to-black/15 pointer-events-none" />

              {/* Etiqueta de escala real y medidas exteriores finales */}
              <span
                id="cfg-scale-label"
                data-testid="cfg-scale-label"
                className="absolute top-2.5 left-3 right-3 z-20 flex items-center justify-between gap-2 pointer-events-none"
              >
                <span className="px-2.5 py-0.5 rounded-full bg-ink/75 text-alabaster text-[10px] tracking-wide backdrop-blur-xs truncate">
                  {isDetailMode ? `Vista en detalle · ${art.title}` : scaleBadgeText}
                </span>
                <button
                  type="button"
                  onClick={() => setViewMode((prev) => (prev === 'scale' ? 'detail' : 'scale'))}
                  className="pointer-events-auto px-2.5 py-0.5 rounded-full bg-alabaster/90 hover:bg-alabaster text-ink text-[10px] font-medium shadow-xs transition-colors whitespace-nowrap shrink-0"
                >
                  {isDetailMode ? 'Ver en pared' : 'Ampliar obra'}
                </button>
              </span>

              {/* Cuadro(s) escalado(s) respecto a un muro de 260 cm (o ampliado sin recorte en modo detalle) */}
              <div
                className={`relative z-10 flex-1 min-h-0 flex items-center justify-center w-full ${
                  isDetailMode ? 'pb-4' : 'pb-2'
                }`}
                style={{ gap: `${isDetailMode ? 0 : effectiveGapPx}px` }}
              >
                {panelIndices.map((panelIdx) => (
                  <div
                    key={panelIdx}
                    id={panelIdx === 0 ? 'cfg-frame-box' : undefined}
                    data-testid={panelIdx === 0 ? 'cfg-frame-box' : `cfg-frame-box-${panelIdx}`}
                    data-frame-mm={geom.frameThicknessMm}
                    data-wood={geom.isLamina ? 'none' : geom.isSmoked ? 'smoked' : 'natural'}
                    onClick={() => setViewMode((prev) => (prev === 'scale' ? 'detail' : 'scale'))}
                    title={isDetailMode ? 'Volver a escala real en pared' : 'Ampliar fotografía enmarcada'}
                    className={`${frameBoxClass} cursor-pointer max-h-full shrink-0`}
                    style={
                      isDetailMode
                        ? {
                            height: '95%',
                            maxWidth: '88%',
                            aspectRatio: `${geom.totalWidthCm} / ${geom.totalHeightCm}`,
                            padding: `${detailFramePx}px`,
                          }
                        : {
                            width: `${effectivePanelWidthPercent.toFixed(2)}%`,
                            aspectRatio: `${geom.totalWidthCm} / ${geom.totalHeightCm}`,
                            padding: `${effectiveFramePx}px`,
                          }
                    }
                  >
                    <div
                      id={panelIdx === 0 ? 'cfg-mat-box' : undefined}
                      className="relative box-border w-full h-full bg-[#FAF9F5] transition-all duration-300 flex items-center justify-center overflow-hidden"
                      style={{
                        padding: `${isDetailMode ? detailMatPx : effectiveMatPx}px`,
                        boxShadow: geom.isLamina
                          ? 'none'
                          : 'inset 0 2px 6px rgba(24, 16, 10, 0.38), inset 0 0 0 1px rgba(24, 16, 10, 0.18)',
                      }}
                    >
                      <img
                        key={`${art.id}-${activeImgSrc}-${panelIdx}`}
                        id={panelIdx === 0 ? 'cfg-artwork-img' : undefined}
                        src={activeImgSrc}
                        alt={`${art.title} (${sizeObj.label})`}
                        loading="eager"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onLoad={() => setImgLoaded(true)}
                        onError={() => {
                          if (!useFallbackImg && fallbackImgUrl && fallbackImgUrl !== primaryImgUrl) {
                            setUseFallbackImg(true);
                          } else {
                            setImgLoaded(true);
                          }
                        }}
                        className={`w-full h-full transition-opacity duration-200 ${
                          isDetailMode ? 'object-contain bg-[#FAF9F5]' : 'object-cover'
                        } ${imgLoaded ? 'opacity-100' : 'opacity-90'}`}
                      />
                      {/* Sombra interior proyectada por el espesor de la moldura sobre el paspartú y la fotografía */}
                      <div
                        id={panelIdx === 0 ? 'cfg-frame-inner-shadow' : undefined}
                        className="absolute inset-0 pointer-events-none transition-opacity duration-300"
                        style={{
                          opacity: geom.isLamina ? 0 : 1,
                          boxShadow:
                            'inset 0 2px 6px rgba(22, 14, 8, 0.36), inset 0 0 2px rgba(22, 14, 8, 0.22)',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Mobiliario inferior a escala (visible en vista de pared) */}
              {!isDetailMode && (
                <div
                  id="room-furniture"
                  className="relative z-10 w-[76%] h-9 sm:h-12 lg:h-14 rounded-t-xl border-t border-x border-black/10 shadow-md flex items-center justify-center px-2"
                  style={{ backgroundColor: currentRoom.furnBg }}
                >
                  <span
                    id="room-furniture-label"
                    className="text-[9px] sm:text-[10px] uppercase tracking-[0.16em] font-medium truncate"
                    style={{ color: currentRoom.furnText }}
                  >
                    {currentRoom.label}
                  </span>
                </div>
              )}
            </div>

            {/* Micro-ficha técnica exterior bajo el escenario */}
            <div className="hidden sm:flex items-center justify-between gap-2 text-[11px] text-muted px-0.5">
              <span>
                {geom.isLamina
                  ? `Medida de la fotografía: ${sizeObj.label} (sin marco)`
                  : `Medida exterior terminada: ${outerDimText} · Moldura ${geom.frameThicknessMm} mm${
                      geom.hasPaspartu ? ` + paspartú ${geom.matCm} cm` : ''
                    }`}
              </span>
              <span className="shrink-0 text-ink/70">{art.productionTime}</span>
            </div>
          </div>

          {/* DERECHA / ABAJO: Detalle + Opciones desplazables y Pie de Compra siempre visible */}
          <div className="flex-1 min-h-0 lg:col-span-5 flex flex-col overflow-hidden">
            <div
              ref={controlsRef}
              className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-7 pt-4 sm:pt-5 lg:pt-6 pb-4 space-y-4"
            >
              <div className="space-y-1.5 pb-3.5 border-b border-hairline/75">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px]">
                  <span className="uppercase tracking-[0.2em] text-algarrobo font-medium">
                    {art.seriesLabel}
                  </span>
                  <span className="text-muted/50" aria-hidden="true">·</span>
                  <span className="text-muted">{art.location}</span>
                  {art.isLimitedEdition && (
                    <>
                      <span className="text-muted/50" aria-hidden="true">·</span>
                      <span className="text-ink font-medium">Edición Limitada</span>
                    </>
                  )}
                </div>
                <h4 className="font-serif text-2xl sm:text-3xl text-ink leading-tight">
                  {art.title}
                </h4>
                <p className="text-xs text-ink/80 font-light leading-relaxed">{art.story}</p>
                {art.isLimitedEdition && art.editionText && (
                  <p className="text-[11px] text-algarrobo font-medium leading-snug pt-0.5">
                    {art.editionText}
                  </p>
                )}

                {/* Detalle discreto de ubicación en mapa junto a la descripción */}
                <ArtworkLocationMap
                  artwork={art}
                  apiKey={mapsApiKey}
                  onCopySuccess={onShowToast}
                />
              </div>

              {/* Selector de Medida */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs uppercase tracking-[0.18em] text-muted">
                    1. Elegí la medida
                  </span>
                  {art.isLimitedEdition && (
                    <span className="text-[10px] text-algarrobo font-medium">
                      Edición de colección desde 40 × 60 cm
                    </span>
                  )}
                </div>
                <div id="cfg-size-options" className="grid grid-cols-3 gap-2">
                  {SIZE_KEYS.map((key) => {
                    const item = SIZE_PRICES[key];
                    const isAvailable = isSizeAvailableForArtwork(art, key);
                    const isSelected = key === size && isAvailable;
                    return (
                      <button
                        key={key}
                        type="button"
                        disabled={!isAvailable}
                        data-testid={`cfg-size-${key}`}
                        onClick={() => {
                          if (isAvailable) onSelectSize(key);
                        }}
                        title={
                          isAvailable
                            ? `${item.label} — ${item.decorGuide}`
                            : 'Disponible a partir de 40 × 60 cm para Edición Limitada'
                        }
                        className={`py-2 px-2.5 rounded-xl border text-left transition-all ${
                          !isAvailable
                            ? 'bg-linen/50 text-muted/60 border-hairline/70 cursor-not-allowed opacity-65'
                            : isSelected
                              ? 'bg-ink text-alabaster border-ink shadow-xs'
                              : 'bg-alabaster text-ink border-hairline hover:border-ink/40'
                        }`}
                      >
                        <span className="block text-xs font-medium">{item.label}</span>
                        {isAvailable ? (
                          <>
                            <span
                              className={`block text-[11px] font-semibold tabular-nums mt-0.5 ${
                                isSelected ? 'text-alabaster' : 'text-ink'
                              }`}
                            >
                              {formatARS(item.price)}
                            </span>
                            <span
                              className={`block text-[9.5px] tabular-nums leading-tight mt-0.5 ${
                                isSelected ? 'text-amber-200/95' : 'text-algarrobo'
                              }`}
                            >
                              Transf. {formatARS(item.transferPrice)}
                            </span>
                          </>
                        ) : (
                          <span className="block text-[9.5px] leading-tight mt-1 text-muted">
                            Solo 40×60+
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <p
                  data-testid="cfg-decor-guide"
                  className="text-[11px] text-muted mt-2 leading-snug"
                >
                  <span className="text-ink font-medium">{sizeObj.label}:</span> {sizeObj.decorGuide}.
                </p>
              </div>

              {/* Selector de Terminación */}
              <div>
                <span className="block text-xs uppercase tracking-[0.18em] text-muted mb-2">
                  2. Terminación de taller
                </span>
                <div id="cfg-finish-options" className="space-y-2">
                  {FINISH_OPTIONS.map((opt) => {
                    const isSelected = opt.id === finish;
                    const optPrice = calculateItemPrice(size, opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onSelectFinish(opt.id)}
                        className={`w-full p-2.5 sm:p-3 rounded-xl border text-left transition-all flex items-start justify-between gap-3 ${
                          isSelected
                            ? 'bg-linen border-algarrobo shadow-2xs'
                            : 'bg-alabaster border-hairline hover:border-ink/30'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                                isSelected ? 'border-algarrobo' : 'border-muted/50'
                              }`}
                            >
                              {isSelected && (
                                <span className="w-2 h-2 rounded-full bg-algarrobo" />
                              )}
                            </span>
                            <span className="text-xs font-medium text-ink">{opt.name}</span>
                          </div>
                          <p className="text-[11px] text-muted mt-1 pl-5.5 leading-snug">
                            {opt.desc}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="block text-xs font-semibold text-ink tabular-nums">
                            {formatARS(optPrice)}
                          </span>
                          <span className="block text-[10px] text-algarrobo/90 tabular-nums mt-0.5">
                            Transf. {formatARS(calculateTransferPrice(optPrice))}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bloque de Precio y Agregar al Carrito siempre visible */}
            <div className="shrink-0 px-4 sm:px-6 lg:px-7 py-3.5 sm:py-4 border-t border-hairline bg-alabaster space-y-2.5">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-muted block">
                    {priceHeading}
                  </span>
                  <span id="cfg-price" className="font-serif text-2xl sm:text-3xl text-ink font-medium leading-none">
                    {formatARS(finalTotalPrice)}
                  </span>
                </div>
                <div className="text-right">
                  <p id="cfg-transfer-price" className="text-xs font-medium text-algarrobo">
                    {formatARS(transferTotalPrice)} con 10% OFF transf.
                  </p>
                  <p id="cfg-installments" className="text-[11px] text-muted">
                    o 3 cuotas sin interés de {formatARS(installmentPrice)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                data-testid="cfg-add-to-cart"
                onClick={() => onAddToCart(geom.panelCount)}
                className="w-full py-3 px-6 rounded-full bg-ink text-alabaster text-xs sm:text-sm font-medium hover:bg-algarrobo transition-colors shadow-sm"
              >
                {ctaLabel}
              </button>

              <p className="text-[10.5px] text-center text-muted leading-snug">
                Embalaje rígido asegurado · Garantía de taller ante rotura en traslado
              </p>

              <a
                href={consultUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full text-center text-[11px] text-muted hover:text-algarrobo underline underline-offset-4 transition-colors"
              >
                ¿Dudás con la medida? Consultar esta obra con foto de tu pared &rarr;
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
