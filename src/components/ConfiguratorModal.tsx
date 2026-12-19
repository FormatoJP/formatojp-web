import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  BANK_ALIAS,
  CATALOG,
  FINISH_OPTIONS,
  ROOM_LIST,
  ROOM_STYLES,
  SIZE_KEYS,
  WHATSAPP_NUMBER,
} from '../data/catalog';
import {
  PRINT_SPEC_TEXT,
  SET_DISCOUNT_PCT,
  buildConsultWhatsAppUrl,
  calculateItemPrice,
  calculateOuterDimensions,
  calculateSimulatorGeometry,
  calculateTransferPrice,
  formatARS,
  getArtworkCardPricingMeta,
  getEditionInfoForSize,
  isSizeAvailableForArtwork,
} from '../utils/pricing';
import { SIMULATOR_ROOM_SCENES } from '../data/editorialAssets';
import { ArtworkLocationMap } from './ArtworkLocationMap';
import { ShippingQuickQuote } from './ShippingQuickQuote';
import type { Artwork, FinishId, RoomEnvKey, SizeKey, TabKey } from '../types';

interface ConfiguratorModalProps {
  isOpen: boolean;
  artworkId: string;
  size: SizeKey;
  finish: FinishId;
  room: RoomEnvKey;
  mapsApiKey: string;
  onShowToast?: (message: string) => void;
  onCopyAlias?: () => void;
  onClose: () => void;
  onNavigateTab?: (tab: TabKey) => void;
  onSelectArtwork?: (artworkId: string) => void;
  onSelectRoom: (room: RoomEnvKey) => void;
  onSelectSize: (size: SizeKey) => void;
  onSelectFinish: (finish: FinishId) => void;
  onAddToCart: (qty?: number) => void;
  onAddPairToCart?: (companionArtworkId: string) => void;
  onOpenInWallBuilder?: () => void;
  onOpenPairInWallBuilder?: (companionArtworkId: string) => void;
  onBuyNow: (qty?: number) => void;
}

function getShuffledCarouselWorks(current: Artwork, limit = 6): Artwork[] {
  const pool = CATALOG.filter((item) => item.id !== current.id);
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  return pool.slice(0, Math.min(limit, pool.length));
}

type InfoTabKey = 'envios' | 'obra' | 'pagos';

function SimilarCardImage({ src, alt }: { src: string; alt: string }) {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(false);
  }, [src]);

  return (
    <div
      className={`relative w-full aspect-[4/5] rounded-xl overflow-hidden bg-linen border border-hairline/70 ${
        loaded ? '' : 'animate-pulse'
      }`}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        draggable={false}
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`w-full h-full object-cover object-[50%_18%] group-hover:scale-[1.03] transition-all duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}

export function ConfiguratorModal({
  isOpen,
  artworkId,
  size,
  finish,
  room,
  mapsApiKey,
  onShowToast,
  onCopyAlias,
  onClose,
  onNavigateTab,
  onSelectArtwork,
  onSelectRoom,
  onSelectSize,
  onSelectFinish,
  onAddToCart,
  onAddPairToCart,
  onOpenInWallBuilder,
  onOpenPairInWallBuilder,
  onBuyNow,
}: ConfiguratorModalProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const modalBodyRef = useRef<HTMLDivElement | null>(null);
  const titleBlockRef = useRef<HTMLDivElement | null>(null);
  const similarRailRef = useRef<HTMLDivElement | null>(null);
  const carouselWrapTimerRef = useRef<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const [stageWidthPx, setStageWidthPx] = useState<number>(560);
  const [stageHeightPx, setStageHeightPx] = useState<number>(560);
  const [useFallbackImg, setUseFallbackImg] = useState<boolean>(false);
  const [imgLoaded, setImgLoaded] = useState<boolean>(false);
  const [hoveredSize, setHoveredSize] = useState<SizeKey | null>(null);
  const [hoveredFinish, setHoveredFinish] = useState<FinishId | null>(null);
  const [openDropdown, setOpenDropdown] = useState<'size' | 'finish' | null>(null);
  const [infoTab, setInfoTab] = useState<InfoTabKey>('envios');
  const [shareOpen, setShareOpen] = useState<boolean>(false);
  const [carouselSeed, setCarouselSeed] = useState<number>(0);
  const [activeCarouselIdx, setActiveCarouselIdx] = useState<number>(0);
  const [isCarouselPaused, setIsCarouselPaused] = useState<boolean>(false);
  const [carouselResetTick, setCarouselResetTick] = useState<number>(0);
  const [showSoloPhoto, setShowSoloPhoto] = useState<boolean>(false);

  const art = CATALOG.find((item) => item.id === artworkId) || CATALOG[0];
  const primaryImgUrl = art.pureImage || art.images[1] || art.image;
  const fallbackImgUrl = art.image || art.images[0] || primaryImgUrl;
  const activeImgSrc = useFallbackImg ? fallbackImgUrl : primaryImgUrl;

  const similarWorks = useMemo(
    () => getShuffledCarouselWorks(art, 6),
    [art, carouselSeed],
  );
  const loopedCarouselWorks = useMemo(
    () => (similarWorks.length > 0 ? [...similarWorks, ...similarWorks] : []),
    [similarWorks],
  );

  const getCarouselMetrics = () => {
    const rail = similarRailRef.current;
    if (!rail || similarWorks.length === 0) return null;
    const firstCard = rail.querySelector<HTMLElement>('[data-carousel-card="0"]');
    const secondCard = rail.querySelector<HTMLElement>('[data-carousel-card="1"]');
    const stride =
      firstCard && secondCard
        ? Math.max(160, secondCard.offsetLeft - firstCard.offsetLeft)
        : (firstCard?.offsetWidth || 210) + 16;
    const singleSetWidth = stride * similarWorks.length;
    return { rail, stride, singleSetWidth };
  };

  const handleStageTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleStageTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      const currentIdx = ROOM_LIST.findIndex((r) => r.key === room);
      if (currentIdx >= 0) {
        const nextIdx =
          dx < 0
            ? (currentIdx + 1) % ROOM_LIST.length
            : (currentIdx - 1 + ROOM_LIST.length) % ROOM_LIST.length;
        setShowSoloPhoto(false);
        onSelectRoom(ROOM_LIST[nextIdx].key);
      }
    }
  };

  const scrollSimilarRail = (delta: number, isManual = false) => {
    if (isManual) {
      setCarouselResetTick((prev) => prev + 1);
    }
    const metrics = getCarouselMetrics();
    if (!metrics) return;
    const { rail, stride, singleSetWidth } = metrics;
    const count = similarWorks.length;
    if (carouselWrapTimerRef.current !== null) {
      window.clearTimeout(carouselWrapTimerRef.current);
      carouselWrapTimerRef.current = null;
    }

    const currentIdx = Math.round(rail.scrollLeft / stride);

    if (delta < 0 && currentIdx <= 0) {
      rail.scrollTo({ left: singleSetWidth, behavior: 'instant' as ScrollBehavior });
      requestAnimationFrame(() => {
        rail.scrollTo({ left: (count - 1) * stride, behavior: 'smooth' });
      });
      setActiveCarouselIdx(count - 1);
      return;
    }

    if (delta > 0 && currentIdx >= count) {
      const normalizedIdx = currentIdx % count;
      rail.scrollTo({ left: normalizedIdx * stride, behavior: 'instant' as ScrollBehavior });
      requestAnimationFrame(() => {
        rail.scrollTo({ left: (normalizedIdx + 1) * stride, behavior: 'smooth' });
      });
      setActiveCarouselIdx((normalizedIdx + 1) % count);
      return;
    }

    const targetIdx = currentIdx + delta;
    rail.scrollTo({ left: Math.max(0, targetIdx * stride), behavior: 'smooth' });
    setActiveCarouselIdx(((targetIdx % count) + count) % count);
  };

  const jumpSimilarTo = (targetIdx: number) => {
    setCarouselResetTick((prev) => prev + 1);
    const metrics = getCarouselMetrics();
    if (!metrics) return;
    const { rail, stride } = metrics;
    if (carouselWrapTimerRef.current !== null) {
      window.clearTimeout(carouselWrapTimerRef.current);
      carouselWrapTimerRef.current = null;
    }
    rail.scrollTo({ left: targetIdx * stride, behavior: 'smooth' });
    setActiveCarouselIdx(targetIdx);
  };

  const handleSimilarScroll = () => {
    const metrics = getCarouselMetrics();
    if (!metrics) return;
    const { rail, stride, singleSetWidth } = metrics;
    const count = similarWorks.length;
    const idx = ((Math.round(rail.scrollLeft / stride) % count) + count) % count;
    setActiveCarouselIdx(idx);

    if (carouselWrapTimerRef.current !== null) {
      window.clearTimeout(carouselWrapTimerRef.current);
    }
    carouselWrapTimerRef.current = window.setTimeout(() => {
      carouselWrapTimerRef.current = null;
      if (rail.scrollLeft >= singleSetWidth - 2) {
        rail.scrollTo({
          left: Math.max(0, rail.scrollLeft - singleSetWidth),
          behavior: 'instant' as ScrollBehavior,
        });
      }
    }, 180);
  };

  // Reiniciar vista y renovar conjunto de 6 fotos al abrir o cambiar de obra
  useEffect(() => {
    if (!isOpen) return;
    setUseFallbackImg(false);
    setImgLoaded(false);
    setHoveredSize(null);
    setHoveredFinish(null);
    setOpenDropdown(null);
    setInfoTab('envios');
    setShareOpen(false);
    setShowSoloPhoto(false);
    setCarouselSeed((prev) => prev + 1);
    setActiveCarouselIdx(0);
    setIsCarouselPaused(false);
    if (carouselWrapTimerRef.current !== null) {
      window.clearTimeout(carouselWrapTimerRef.current);
      carouselWrapTimerRef.current = null;
    }
    if (similarRailRef.current) {
      similarRailRef.current.scrollLeft = 0;
    }
    if (modalBodyRef.current) {
      modalBodyRef.current.scrollTo({ top: 0 });
    }
  }, [isOpen, artworkId]);

  useEffect(() => {
    return () => {
      if (carouselWrapTimerRef.current !== null) {
        window.clearTimeout(carouselWrapTimerRef.current);
      }
    };
  }, []);

  // Precargar en segundo plano las 4 imágenes de ambiente para evitar flash gris al cambiar de escenario
  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;
    const preloaded: HTMLImageElement[] = [];
    Object.values(SIMULATOR_ROOM_SCENES).forEach((scene) => {
      if (!scene.image) return;
      const img = new window.Image();
      img.decoding = 'async';
      img.src = scene.image;
      preloaded.push(img);
    });
    return () => {
      preloaded.length = 0;
    };
  }, [isOpen]);

  // Carrusel automático suave que recorre las 6 obras y se pausa al interactuar
  useEffect(() => {
    if (!isOpen || isCarouselPaused || similarWorks.length <= 1) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      scrollSimilarRail(1);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [isOpen, isCarouselPaused, similarWorks, carouselResetTick]);

  // Medir ancho real del escenario para calcular el espesor exacto de la moldura (1,5 cm por lado)
  useLayoutEffect(() => {
    if (!isOpen) return;
    const el = stageRef.current;
    if (!el) return;

    const updateStageSize = () => {
      if (el.clientWidth > 0) {
        setStageWidthPx(el.clientWidth);
      }
      if (el.clientHeight > 0) {
        setStageHeightPx(el.clientHeight);
      }
    };

    updateStageSize();
    const rafId = requestAnimationFrame(updateStageSize);

    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateStageSize) : null;
    observer?.observe(el);
    window.addEventListener('resize', updateStageSize);

    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('resize', updateStageSize);
    };
  }, [isOpen, artworkId]);

  // Cerrar con Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (shareOpen) {
          setShareOpen(false);
        } else {
          onClose();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, shareOpen, onClose]);

  // Mantener las opciones desplegadas justo debajo de la imagen fija en pantallas angostas
  useEffect(() => {
    if (!isOpen || openDropdown === null) return;
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) return;
    const rafId = requestAnimationFrame(() => {
      const body = modalBodyRef.current;
      const titleEl = titleBlockRef.current;
      if (!body || !titleEl) return;
      const targetTop = Math.max(0, titleEl.offsetTop + titleEl.offsetHeight + 16);
      body.scrollTo({ top: targetTop, behavior: 'smooth' });
    });
    return () => cancelAnimationFrame(rafId);
  }, [isOpen, openDropdown]);

  if (!isOpen) return null;

  const currentRoom = ROOM_STYLES[room] || ROOM_STYLES['living-claro'];
  const currentScene = SIMULATOR_ROOM_SCENES[room] || SIMULATOR_ROOM_SCENES['living-claro'];

  // Estado confirmado (precios y especificaciones)
  const finishObj = FINISH_OPTIONS.find((f) => f.id === finish) || FINISH_OPTIONS[0];
  const activeDims = calculateOuterDimensions(size, finish, art.orientation || 'portrait');
  const outerDimText = activeDims.outerLabel;
  const committedIsLamina = activeDims.isLamina;

  const unitPrice = calculateItemPrice(size, finish);
  const finalTotalPrice = unitPrice;
  const transferTotalPrice = calculateTransferPrice(finalTotalPrice);
  const installmentPrice = Math.round(finalTotalPrice / 3);
  const consultUrl = buildConsultWhatsAppUrl(art, size, finish, 'single');
  const editionInfo = getEditionInfoForSize(size);
  const setDiscountPctLabel = Math.round(SET_DISCOUNT_PCT * 100);

  // Estado en vivo del simulador (responde al hover o foco en escritorio)
  const previewSize: SizeKey = hoveredSize ?? size;
  const previewFinish: FinishId = hoveredFinish ?? finish;
  const previewGeom = calculateSimulatorGeometry(
    previewSize,
    previewFinish,
    stageWidthPx,
    'single',
    art.orientation || 'portrait',
    currentScene.wallWidthCm,
  );

  const frameBoxClass = previewGeom.isLamina
    ? 'box-border transition-all duration-300 ease-out bg-transparent rounded-none flex items-center justify-center'
    : `box-border transition-all duration-300 ease-out ${
        previewGeom.isSmoked ? 'wood-smoked' : 'wood-natural'
      } rounded-[2px] flex items-center justify-center`;

  const laminaPaperShadow =
    '0 5px 14px -3px rgba(20, 18, 15, 0.24), 0 1px 4px rgba(20, 18, 15, 0.14)';
  const activeWallShadow = previewGeom.isLamina ? laminaPaperShadow : currentScene.frameShadow;

  // Escala física 1:1 en centímetros reales contra el ancho medido del muro visible de cada ambiente
  const trueWidthPct = Math.min(72, previewGeom.widthPercent);
  const furnitureRatio = previewGeom.totalWidthCm / Math.max(1, currentScene.furnitureWidthCm);
  const targetFrameWidthPx = (stageWidthPx * trueWidthPct) / 100;
  const hangZoneHeightPct = Math.max(
    25,
    100 - currentScene.hangTopPct - currentScene.hangBottomPct,
  );
  const availableHangHeightPx = (stageHeightPx * hangZoneHeightPct) / 100;
  const frameAspectRatio = previewGeom.totalWidthCm / Math.max(1, previewGeom.totalHeightCm);
  const maxNonDistortedWidthPx = availableHangHeightPx * frameAspectRatio * 0.96;
  const renderedFrameWidthPx = Math.max(
    36,
    stageHeightPx > 0 ? Math.min(targetFrameWidthPx, maxNonDistortedWidthPx) : targetFrameWidthPx,
  );
  const effectivePanelWidthPercent =
    stageWidthPx > 0 ? (renderedFrameWidthPx / stageWidthPx) * 100 : trueWidthPct;

  // Moldura real de 1,5 cm/lado y paspartú proporcional en píxeles exactos por centímetro
  const pxPerRenderedCm = renderedFrameWidthPx / Math.max(1, previewGeom.totalWidthCm);
  const effectiveFramePx = previewGeom.isLamina
    ? 0
    : Math.max(2, Math.min(10, Math.round(previewGeom.frameThicknessCm * pxPerRenderedCm * 10) / 10));
  const effectiveMatPx =
    previewGeom.hasPaspartu && !previewGeom.isLamina
      ? Math.max(2.5, Math.min(16, Math.round(previewGeom.matCm * pxPerRenderedCm * 10) / 10))
      : 0;

  const shareUrl = typeof window !== 'undefined' ? window.location.href : 'https://formatojp.com.ar';
  const shareText = `Mirá esta obra de Formato JP: "${art.title}" (${art.location}) en madera maciza de algarrobo.`;

  const handleCopyShareLink = () => {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard
        .writeText(shareUrl)
        .then(() => onShowToast?.('Enlace de la obra copiado'))
        .catch(() => onShowToast?.('Enlace listo para compartir'));
    } else {
      onShowToast?.('Enlace listo para compartir');
    }
    setShareOpen(false);
  };

  return (
    <div
      id="configurator-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`Taller & Simulador — ${art.title}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-ink/75 backdrop-blur-sm flex items-center justify-center p-0 sm:p-4 lg:p-6 overflow-hidden"
    >
      <div className="relative bg-alabaster text-ink w-full sm:max-w-[600px] lg:max-w-6xl h-[100dvh] sm:h-[94dvh] rounded-none sm:rounded-2xl border-0 sm:border border-hairline shadow-2xl overflow-hidden flex flex-col">
        {/* Barra superior de galería: ruta editorial + compartir discreto + cerrar */}
        <header className="shrink-0 px-4 sm:px-6 lg:px-8 py-3 bg-alabaster/95 backdrop-blur-xs border-b border-hairline flex items-center justify-between gap-3 z-30">
          <nav
            aria-label="Ruta de la obra"
            className="flex items-center gap-1.5 text-sm text-muted min-w-0 truncate"
          >
            <button
              type="button"
              onClick={() => (onNavigateTab ? onNavigateTab('inicio') : onClose())}
              className="hover:text-ink font-medium transition-colors shrink-0"
            >
              Inicio
            </button>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              onClick={() => (onNavigateTab ? onNavigateTab(art.series) : onClose())}
              className="hover:text-ink font-medium transition-colors shrink-0"
            >
              {art.seriesLabel}
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-ink font-semibold truncate">{art.title}</span>
          </nav>

          <div className="relative flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="cfg-share-toggle"
              aria-expanded={shareOpen}
              aria-label="Compartir obra"
              onClick={() => setShareOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 h-9 rounded-full border border-hairline bg-linen/60 hover:bg-linen text-sm font-medium text-ink transition-colors"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                />
              </svg>
              <span className="hidden sm:inline">Compartir</span>
            </button>

            {shareOpen && (
              <div
                data-testid="cfg-share-menu"
                className="absolute right-10 top-11 w-56 rounded-xl border border-hairline bg-alabaster shadow-xl p-1.5 z-40 text-sm font-medium"
              >
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="w-full px-3 py-2 rounded-lg text-left text-ink hover:bg-linen transition-colors flex items-center justify-between"
                >
                  <span>Copiar enlace</span>
                  <span className="text-muted">↗</span>
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setShareOpen(false)}
                  className="block w-full px-3 py-2 rounded-lg text-left text-ink hover:bg-linen transition-colors"
                >
                  Enviar por WhatsApp
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setShareOpen(false)}
                  className="block w-full px-3 py-2 rounded-lg text-left text-ink hover:bg-linen transition-colors"
                >
                  Compartir en Facebook
                </a>
                <a
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setShareOpen(false)}
                  className="block w-full px-3 py-2 rounded-lg text-left text-ink hover:bg-linen transition-colors"
                >
                  Compartir en X
                </a>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-full border border-hairline bg-linen/60 hover:bg-ink hover:text-alabaster text-ink transition-colors"
              aria-label="Cerrar configurador"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </header>

        {/* Scroll único, fluido e ininterrumpido de punta a punta */}
        <div
          ref={modalBodyRef}
          id="cfg-modal-body"
          data-testid="cfg-modal-body"
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain"
        >
          {/* CUERPO PRINCIPAL DE ATELIER */}
          <div className="px-4 sm:px-6 lg:px-8 pt-3.5 sm:pt-4 pb-10">
            {/* Encabezado curatorial limpio sobre la fotografía y el simulador */}
            <div
              ref={titleBlockRef}
              className="mb-3 lg:mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-0.5"
            >
              <h3
                id="cfg-modal-header"
                className="font-serif text-3xl sm:text-4xl text-ink font-medium leading-tight tracking-normal text-balance"
              >
                {art.title}
              </h3>
              {art.location && (
                <p
                  data-testid="cfg-modal-location"
                  className="inline-flex items-center gap-1 text-xs sm:text-[13px] text-muted/90 font-normal leading-snug"
                >
                  <svg
                    className="w-3.5 h-3.5 text-algarrobo/75 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
                    />
                  </svg>
                  <span>{art.location}</span>
                </p>
              )}
            </div>

            <div className="lg:grid lg:grid-cols-12 lg:gap-10 lg:items-start">
            {/* IZQUIERDA (de borde a borde sin márgenes blancos laterales en móvil/tablet; fija al elegir medidas/marcos) */}
            <div
              className={`-mx-4 sm:-mx-6 lg:mx-0 lg:col-span-6 lg:sticky lg:top-6 space-y-2.5 transition-all duration-300 ${
                openDropdown !== null
                  ? 'sticky top-0 z-20 pt-0 pb-2.5 bg-alabaster/95 backdrop-blur-xs border-b border-hairline shadow-xs lg:z-auto lg:pt-0 lg:pb-0 lg:bg-transparent lg:backdrop-blur-none lg:border-b-0 lg:shadow-none'
                  : ''
              }`}
            >
              <div
                ref={stageRef}
                id="room-stage"
                data-testid="room-stage"
                onTouchStart={handleStageTouchStart}
                onTouchEnd={handleStageTouchEnd}
                className={`relative w-full rounded-none lg:rounded-2xl overflow-hidden border-y border-x-0 lg:border border-hairline transition-all duration-300 touch-pan-y shadow-xs ${
                  openDropdown !== null
                    ? 'h-[37dvh] min-h-[245px] max-h-[320px] lg:h-auto lg:min-h-0 lg:max-h-none lg:aspect-square'
                    : 'aspect-square'
                }`}
                style={{ backgroundColor: currentRoom.wallBg }}
              >
                {/* Cámara del ambiente */}
                <div
                  data-testid="room-camera-layer"
                  className={`relative w-full h-full transition-opacity duration-300 ${
                    showSoloPhoto ? 'opacity-0 pointer-events-none' : 'opacity-100'
                  }`}
                >
                  <img
                    src={currentScene.image}
                    alt={currentScene.alt}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className={`absolute inset-0 w-full h-full select-none pointer-events-none transition-all duration-300 ${currentScene.bgImgClass}`}
                  />

                  <div
                    className="absolute inset-x-0 z-10 flex items-center justify-center"
                    style={{
                      top: `${currentScene.hangTopPct}%`,
                      bottom: `${currentScene.hangBottomPct}%`,
                      left: `${(currentScene.hangCenterXPct - 50) * 2}%`,
                    }}
                  >
                    <div
                      id="cfg-frame-box"
                      data-testid="cfg-frame-box"
                      data-preview-size={previewSize}
                      data-preview-finish={previewFinish}
                      data-sofa-ratio={Math.round(furnitureRatio * 100)}
                      data-outer-cm={`${previewGeom.totalWidthCm}x${previewGeom.totalHeightCm}`}
                      data-frame-mm={previewGeom.frameThicknessMm}
                      data-mat-cm={previewGeom.matCm}
                      data-wood={
                        previewGeom.isLamina ? 'none' : previewGeom.isSmoked ? 'smoked' : 'natural'
                      }
                      className={`${frameBoxClass} max-h-full shrink-0`}
                      style={{
                        width: `${effectivePanelWidthPercent.toFixed(2)}%`,
                        aspectRatio: `${previewGeom.totalWidthCm} / ${previewGeom.totalHeightCm}`,
                        padding: `${effectiveFramePx}px`,
                        boxShadow: activeWallShadow,
                      }}
                    >
                      <div
                        id="cfg-mat-box"
                        className={`relative box-border w-full h-full transition-all duration-300 ease-out flex items-center justify-center overflow-hidden ${
                          previewGeom.isLamina ? 'bg-transparent' : 'bg-[#FAF9F5]'
                        }`}
                        style={{
                          padding: `${effectiveMatPx}px`,
                          boxShadow: previewGeom.isLamina
                            ? 'none'
                            : 'inset 0 2px 6px rgba(24, 16, 10, 0.36), inset 0 0 0 1px rgba(24, 16, 10, 0.16)',
                        }}
                      >
                        <div
                          className={`relative w-full h-full overflow-hidden bg-linen ${
                            !imgLoaded ? 'animate-pulse' : ''
                          } ${
                            previewGeom.hasPaspartu && !previewGeom.isLamina
                              ? 'ring-1 ring-black/12 shadow-[inset_0_1px_2px_rgba(0,0,0,0.18)]'
                              : ''
                          }`}
                        >
                          <img
                            key={`${art.id}-${activeImgSrc}`}
                            id="cfg-artwork-img"
                            src={activeImgSrc}
                            alt={`${art.title} (${previewGeom.innerWidthCm} × ${previewGeom.innerHeightCm} cm)`}
                            loading="eager"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            onLoad={() => setImgLoaded(true)}
                            onError={() => {
                              if (
                                !useFallbackImg &&
                                fallbackImgUrl &&
                                fallbackImgUrl !== primaryImgUrl
                              ) {
                                setUseFallbackImg(true);
                              } else {
                                setImgLoaded(true);
                              }
                            }}
                            className={`w-full h-full object-cover transition-opacity duration-300 ${
                              imgLoaded ? 'opacity-100' : 'opacity-0'
                            }`}
                          />
                        </div>
                        <div
                          id="cfg-frame-inner-shadow"
                          className="absolute inset-0 pointer-events-none transition-opacity duration-300"
                          style={{
                            opacity: previewGeom.isLamina ? 0 : 1,
                            boxShadow:
                              'inset 0 2px 6px rgba(22, 14, 8, 0.36), inset 0 0 2px rgba(22, 14, 8, 0.22)',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Vista limpia de fotografía original en solitario */}
                <div
                  data-testid="cfg-solo-photo-layer"
                  className={`absolute inset-0 z-10 bg-[#F3F1EC] flex items-center justify-center p-4 sm:p-6 transition-opacity duration-300 ${
                    showSoloPhoto ? 'opacity-100' : 'opacity-0 pointer-events-none'
                  }`}
                >
                  <img
                    src={activeImgSrc}
                    alt={`${art.title} — Fotografía original`}
                    referrerPolicy="no-referrer"
                    className="max-w-full max-h-full object-contain rounded-sm shadow-md select-none"
                  />
                </div>

                {/* Botón muy sutil para alternar foto original en solitario */}
                <button
                  type="button"
                  data-testid="cfg-toggle-solo-photo"
                  onClick={() => setShowSoloPhoto((prev) => !prev)}
                  aria-pressed={showSoloPhoto}
                  aria-label={
                    showSoloPhoto
                      ? `Ver ${art.title} en ambiente`
                      : `Ver fotografía original de ${art.title}`
                  }
                  className="absolute top-2.5 right-2.5 z-20 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-ink/30 backdrop-blur-md border border-white/15 text-white/85 text-[11px] font-normal tracking-[0.01em] leading-none opacity-75 hover:opacity-100 hover:bg-ink/55 hover:text-white active:scale-95 transition-all cursor-pointer"
                >
                  {showSoloPhoto ? (
                    <svg
                      className="w-3 h-3 shrink-0"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <rect x="4" y="4" width="16" height="16" rx="1.5" />
                      <rect x="7.5" y="7.5" width="9" height="9" rx="0.5" />
                    </svg>
                  ) : (
                    <svg
                      className="w-3 h-3 shrink-0"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M2.25 12s3.75-6.75 9.75-6.75S21.75 12 21.75 12s-3.75 6.75-9.75 6.75S2.25 12 2.25 12z"
                      />
                      <circle cx="12" cy="12" r="2.75" />
                    </svg>
                  )}
                  <span>{showSoloPhoto ? 'En pared' : 'Ver foto'}</span>
                </button>
              </div>

              {/* Barra segmentada limpia de 4 ambientes + puente directo WhatsApp */}
              <div className="px-4 sm:px-6 lg:px-0 space-y-2.5">
                <div className="flex items-center gap-1 p-1 rounded-xl bg-linen/80 border border-hairline/80">
                {ROOM_LIST.map((r) => {
                  const isSelected = !showSoloPhoto && r.key === room;
                  const roomLabel =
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
                        setShowSoloPhoto(false);
                        onSelectRoom(r.key);
                      }}
                      className={`room-btn flex-auto py-2 px-1.5 sm:px-2 rounded-lg text-xs sm:text-[13px] font-semibold whitespace-nowrap text-center transition-all ${
                        isSelected
                          ? 'bg-alabaster text-ink shadow-xs border border-hairline/70'
                          : 'text-muted hover:text-ink'
                      }`}
                    >
                      {roomLabel}
                    </button>
                  );
                })}
                </div>

                {/* Puentes directos debajo del simulador */}
                <div className="space-y-2.5 text-center lg:text-left">
                  {onOpenInWallBuilder && (
                    <button
                      type="button"
                      data-testid="cfg-open-wall-builder"
                      onClick={onOpenInWallBuilder}
                      className="w-full min-h-[42px] px-4 py-2.5 rounded-xl border border-algarrobo/45 bg-alabaster hover:bg-algarrobo hover:text-alabaster hover:border-algarrobo text-algarrobo text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>Probar esta obra en Armá tu pared</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  )}

                  <p className="text-xs sm:text-[13px] text-muted leading-snug">
                    <a
                      href={consultUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="cfg-own-wall-whatsapp"
                      className="inline-flex flex-wrap items-center justify-center lg:justify-start gap-1 text-muted hover:text-algarrobo transition-colors"
                    >
                      <span>¿Querés verla en tu propia pared?</span>
                      <span className="font-semibold text-ink underline underline-offset-4 decoration-hairline hover:text-algarrobo hover:decoration-algarrobo">
                        Mandame una foto por WhatsApp y te armo el montaje sin cargo →
                      </span>
                    </a>
                  </p>
                </div>
              </div>
            </div>

            {/* DERECHA: Pestañas desplegables de Medida y Marco, luego precios, compra y dossier */}
            <div className="lg:col-span-6 mt-5 lg:mt-0 space-y-5">
              {/* 1 & 2. Pestañas desplegables limpias para Medida y Marco */}
              <div className="space-y-2.5">
                {/* Desplegable discreto de 1 toque "¿Qué medida elegir?" */}
                <details
                  data-testid="cfg-size-guide"
                  className="group rounded-xl border border-hairline/80 bg-linen/45 px-3.5 py-2 text-xs sm:text-[13px] text-muted"
                >
                  <summary className="flex items-center justify-between gap-2 cursor-pointer list-none font-semibold text-ink select-none">
                    <span className="inline-flex items-center gap-1.5">
                      <span aria-hidden="true" className="text-algarrobo">?</span>
                      <span>¿Qué medida elegir?</span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="text-muted text-xs transition-transform duration-200 group-open:rotate-180"
                    >
                      ▾
                    </span>
                  </summary>
                  <ul className="mt-2 pt-2 border-t border-hairline/75 space-y-1.5 leading-snug">
                    <li>
                      <strong className="font-semibold text-ink">Escritorio, mesa de luz o regalo:</strong>{' '}
                      20×30 o 30×40 cm.
                    </li>
                    <li>
                      <strong className="font-semibold text-ink">Sillón de 2 cuerpos o respaldo de cama:</strong>{' '}
                      40×60 cm o dupla de 30×40 cm.
                    </li>
                    <li>
                      <strong className="font-semibold text-ink">Sillón de 3 cuerpos o pared principal amplia:</strong>{' '}
                      50×70, 60×80 cm o tríptico de 40×60 cm.
                    </li>
                  </ul>
                </details>

                {/* Pestaña desplegable 1: Elegir Medida */}
                <div className="rounded-xl border border-hairline bg-white/85 overflow-hidden transition-colors">
                  <button
                    type="button"
                    data-testid="cfg-size-dropdown-trigger"
                    aria-expanded={openDropdown === 'size'}
                    onClick={() => setOpenDropdown((prev) => (prev === 'size' ? null : 'size'))}
                    className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-linen/45 transition-colors"
                  >
                    <div className="min-w-0">
                      <span className="block text-[15px] font-semibold text-ink leading-tight">
                        Elegir Medida:
                      </span>
                      <span className="mt-1 flex flex-wrap items-center gap-x-1.5 text-sm text-algarrobo font-semibold tabular-nums">
                        <span>{activeDims.innerLabel}</span>
                        <span className="text-muted font-normal">
                          {committedIsLamina ? '· Sin marco' : `· Final ${outerDimText}`}
                        </span>
                      </span>
                      <span
                        data-testid="cfg-size-edition-pill"
                        className={`mt-1 block text-xs leading-snug ${
                          editionInfo.isLimited
                            ? 'text-algarrobo font-semibold'
                            : 'text-muted font-normal'
                        }`}
                      >
                        {editionInfo.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {openDropdown === 'size' && (
                        <span className="text-xs sm:text-sm font-semibold text-algarrobo">Listo</span>
                      )}
                      <svg
                        className={`w-4 h-4 text-ink/80 shrink-0 transition-transform duration-200 ${
                          openDropdown === 'size' ? 'rotate-90 text-algarrobo' : ''
                        }`}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </button>

                  {openDropdown === 'size' && (
                    <div
                      id="cfg-size-options"
                      data-testid="cfg-size-options"
                      onMouseLeave={() => setHoveredSize(null)}
                      onBlur={(e) => {
                        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                          setHoveredSize(null);
                        }
                      }}
                      className="border-t border-hairline bg-alabaster/70 p-2.5 space-y-1.5"
                    >
                      {SIZE_KEYS.map((key) => {
                        const isAvailable = isSizeAvailableForArtwork(art, key);
                        const isSelected = key === size && isAvailable;
                        const livePrice = calculateItemPrice(key, finish);
                        const dims = calculateOuterDimensions(
                          key,
                          finish,
                          art.orientation || 'portrait',
                        );

                        return (
                          <button
                            key={key}
                            type="button"
                            disabled={!isAvailable}
                            data-testid={`cfg-size-${key}`}
                            aria-pressed={isSelected}
                            onPointerEnter={(e) => {
                              if (isAvailable && e.pointerType !== 'touch') {
                                setHoveredSize(key);
                              }
                            }}
                            onFocus={() => {
                              if (isAvailable) setHoveredSize(key);
                            }}
                            onClick={() => {
                              if (isAvailable) {
                                setHoveredSize(null);
                                onSelectSize(key);
                              }
                            }}
                            className={`w-full px-3.5 py-3 rounded-lg border text-left transition-all flex items-center justify-between gap-3 ${
                              !isAvailable
                                ? 'bg-linen/40 text-muted/50 border-hairline/60 cursor-not-allowed'
                                : isSelected
                                  ? 'bg-ink text-alabaster border-ink shadow-xs'
                                  : 'bg-white text-ink border-hairline/80 hover:border-algarrobo hover:bg-linen/50'
                            }`}
                          >
                            <div className="min-w-0">
                              <span className="block text-sm font-semibold leading-tight tabular-nums">
                                {dims.innerLabel}
                              </span>
                              <span
                                className={`block text-xs sm:text-sm leading-tight mt-0.5 tabular-nums ${
                                  isSelected ? 'text-alabaster/85' : 'text-muted'
                                }`}
                              >
                                {dims.isLamina
                                  ? 'Lámina en tubo (sin marco)'
                                  : `Final con marco: ${dims.outerLabel}`}
                              </span>
                            </div>
                            <div className="text-right tabular-nums whitespace-nowrap shrink-0">
                              <span
                                className={`block text-sm font-semibold leading-tight ${
                                  isSelected ? 'text-amber-200' : 'text-ink'
                                }`}
                              >
                                {formatARS(livePrice)}
                              </span>
                              <span
                                className={`block text-xs font-medium leading-tight mt-0.5 ${
                                  isSelected ? 'text-alabaster/85' : 'text-algarrobo'
                                }`}
                              >
                                Tf. {formatARS(calculateTransferPrice(livePrice))}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Pestaña desplegable 2: Elegir Marco y Terminación */}
                <div className="rounded-xl border border-hairline bg-white/85 overflow-hidden transition-colors">
                  <button
                    type="button"
                    data-testid="cfg-finish-dropdown-trigger"
                    aria-expanded={openDropdown === 'finish'}
                    onClick={() =>
                      setOpenDropdown((prev) => (prev === 'finish' ? null : 'finish'))
                    }
                    className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-linen/45 transition-colors"
                  >
                    <div className="min-w-0">
                      <span className="block text-[15px] font-semibold text-ink leading-tight">
                        Elegir Marco y Terminación:
                      </span>
                      <span
                        data-testid="cfg-selected-finish-label"
                        className="mt-1 inline-flex items-center gap-2 text-sm text-algarrobo font-semibold truncate max-w-full"
                      >
                        <span
                          aria-hidden="true"
                          className={`w-4 h-4 rounded-[3px] shrink-0 flex items-center justify-center ${
                            finish === 'lamina-tubo'
                              ? 'bg-white border border-ink/25'
                              : finish === 'algarrobo-ahumado' ||
                                  finish === 'algarrobo-ahumado-sangre'
                                ? 'bg-[#24140B] border border-[#110803]'
                                : 'bg-[#9A683D] border border-[#573419]'
                          }`}
                        >
                          {(finish === 'algarrobo-paspartu' ||
                            finish === 'algarrobo-ahumado') && (
                            <span className="w-1.5 h-1.5 rounded-[1px] bg-[#FAF9F5]" />
                          )}
                        </span>
                        <span className="truncate">{finishObj.name}</span>
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {openDropdown === 'finish' && (
                        <span className="text-xs sm:text-sm font-semibold text-algarrobo">Listo</span>
                      )}
                      <svg
                        className={`w-4 h-4 text-ink/80 shrink-0 transition-transform duration-200 ${
                          openDropdown === 'finish' ? 'rotate-90 text-algarrobo' : ''
                        }`}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </button>

                  {openDropdown === 'finish' && (
                    <div
                      id="cfg-finish-options"
                      data-testid="cfg-finish-options"
                      onMouseLeave={() => setHoveredFinish(null)}
                      onBlur={(e) => {
                        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                          setHoveredFinish(null);
                        }
                      }}
                      className="border-t border-hairline bg-alabaster/70 p-2.5 space-y-1.5"
                    >
                      {FINISH_OPTIONS.map((opt) => {
                        const isSelected = opt.id === finish;
                        const isLaminaOpt = opt.id === 'lamina-tubo';
                        const isDarkWoodOpt =
                          opt.id === 'algarrobo-ahumado' ||
                          opt.id === 'algarrobo-ahumado-sangre';
                        const hasMatOpt =
                          opt.id === 'algarrobo-paspartu' || opt.id === 'algarrobo-ahumado';

                        return (
                          <button
                            key={opt.id}
                            type="button"
                            data-testid={`cfg-finish-${opt.id}`}
                            aria-pressed={isSelected}
                            onPointerEnter={(e) => {
                              if (e.pointerType !== 'touch') {
                                setHoveredFinish(opt.id);
                              }
                            }}
                            onFocus={() => setHoveredFinish(opt.id)}
                            onClick={() => {
                              setHoveredFinish(null);
                              onSelectFinish(opt.id);
                            }}
                            className={`w-full px-3.5 py-3 rounded-lg border text-left transition-all flex items-center gap-3 ${
                              isSelected
                                ? 'bg-linen border-algarrobo ring-1 ring-algarrobo/25'
                                : 'bg-white border-hairline/80 hover:border-algarrobo/70 hover:bg-linen/45'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                              <span
                                aria-hidden="true"
                                className={`w-5 h-5 rounded-[4px] shrink-0 flex items-center justify-center ${
                                  isLaminaOpt
                                    ? 'bg-white border border-ink/25'
                                    : isDarkWoodOpt
                                      ? 'bg-[#24140B] border border-[#110803]'
                                      : 'bg-[#9A683D] border border-[#573419]'
                                }`}
                              >
                                {hasMatOpt && (
                                  <span className="w-2.5 h-2.5 rounded-[1px] bg-[#FAF9F5]" />
                                )}
                              </span>
                              <div className="min-w-0">
                                <span className="block text-sm font-semibold text-ink leading-tight">
                                  {opt.name}
                                </span>
                                <span className="block text-xs sm:text-sm text-muted leading-snug mt-0.5">
                                  {opt.desc}
                                </span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* 3. Tarjeta única de precio */}
              <div
                data-testid="cfg-unified-price-card"
                className="rounded-2xl border border-hairline bg-white/75 px-5 py-4 sm:px-6 sm:py-5 space-y-2.5"
              >
                <p
                  id="cfg-price"
                  className="font-serif text-[34px] sm:text-[38px] font-semibold text-[#1C1917] leading-none tracking-normal tabular-nums"
                >
                  {formatARS(finalTotalPrice)}
                </p>

                <p
                  id="cfg-transfer-price"
                  className="font-sans text-[15px] sm:text-base font-semibold text-[#7C4A2D] leading-snug tabular-nums"
                >
                  {formatARS(transferTotalPrice)} con Transferencia · 10% OFF
                </p>

                <div className="pt-0.5">
                  <span
                    id="cfg-installments"
                    className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-linen border border-hairline font-sans text-xs font-semibold tracking-[0.04em] uppercase text-[#1C1917] leading-none tabular-nums"
                  >
                    3 CUOTAS SIN INTERÉS DE {formatARS(installmentPrice)}
                  </span>
                </div>
              </div>

              {/* 4. Botones de acción y pie informativo */}
              <div className="space-y-3 pt-0.5">
                <div className="flex items-center gap-2.5">
                  {/* Botón principal negro */}
                  <button
                    type="button"
                    data-testid="cfg-buy-now"
                    onClick={() => onBuyNow(1)}
                    className="flex-1 min-w-0 h-12 px-5 rounded-full bg-[#1C1917] text-alabaster text-sm sm:text-[15px] font-semibold hover:bg-[#7C4A2D] transition-colors shadow-xs whitespace-nowrap"
                  >
                    Comprar ahora
                  </button>

                  {/* Botón secundario */}
                  <button
                    type="button"
                    data-testid="cfg-add-to-cart"
                    aria-label="Agregar al carrito"
                    onClick={() => onAddToCart(1)}
                    className="shrink-0 h-12 px-5 rounded-full border border-hairline bg-alabaster text-[#1C1917] text-sm font-semibold hover:bg-linen hover:border-[#1C1917]/30 transition-colors whitespace-nowrap inline-flex items-center justify-center cursor-pointer"
                  >
                    Agregar al carrito
                  </button>
                </div>

                {/* Pie informativo debajo de los botones */}
                <p className="text-sm text-muted pt-0.5">
                  Fabricación artesanal bajo demanda · 5 a 7 días hábiles
                </p>
              </div>

              {/* 6. Dossier organizado en 3 pestañas limpias (Envíos · Obra y Materiales · Medios de Pago) */}
              <div className="pt-2 border-t border-hairline">
                <div
                  role="tablist"
                  aria-label="Información de entrega, materiales y pago"
                  className="flex items-center gap-4 sm:gap-5 border-b border-hairline text-sm overflow-x-auto no-scrollbar"
                >
                  {(
                    [
                      { key: 'envios', label: 'Envíos' },
                      { key: 'obra', label: 'Obra y Materiales' },
                      { key: 'pagos', label: 'Medios de Pago' },
                    ] as const
                  ).map((tab) => {
                    const active = infoTab === tab.key;
                    return (
                      <button
                        key={tab.key}
                        id={`cfg-info-tab-${tab.key}`}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        aria-controls={`cfg-panel-${tab.key}`}
                        data-testid={`cfg-info-tab-${tab.key}`}
                        onClick={() => setInfoTab(tab.key)}
                        className={`pb-2.5 font-semibold whitespace-nowrap transition-colors border-b-2 -mb-px cursor-pointer ${
                          active
                            ? 'border-ink text-ink'
                            : 'border-transparent text-muted hover:text-ink'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* PESTAÑA 1: Resumen conciso de envíos + cotizador rápido */}
                {infoTab === 'envios' && (
                  <div
                    key={`${art.id}-envios`}
                    id="cfg-panel-envios"
                    role="tabpanel"
                    aria-labelledby="cfg-info-tab-envios"
                    data-testid="cfg-panel-envios"
                    className="pt-4 space-y-3.5 text-sm"
                  >
                    <div className="rounded-xl border border-hairline bg-white/80 p-3.5 space-y-2 text-xs sm:text-sm text-muted leading-relaxed">
                      <p>
                        <strong className="font-semibold text-ink">Plazo de taller:</strong>{' '}
                        5 a 7 días hábiles de armado artesanal en Santiago del Estero antes del despacho.
                      </p>
                      <p>
                        <strong className="font-semibold text-ink">Embalaje y gran formato:</strong>{' '}
                        despacho rígido asegurado a todo el país (en 50×70 y 60×80 cm al interior se envía armado sin vidrio para evitar roturas, o por transporte especial).
                      </p>
                      <p>
                        <strong className="font-semibold text-ink">Cotizador rápido:</strong>{' '}
                        elegí tu provincia abajo para estimar tiempos y modalidad, o enviá tu consulta directa.
                      </p>
                      {onNavigateTab && (
                        <div className="pt-1">
                          <button
                            type="button"
                            data-testid="cfg-shipping-taller-link"
                            onClick={() => onNavigateTab('taller')}
                            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-algarrobo hover:text-ink underline underline-offset-4 decoration-algarrobo/40 hover:decoration-ink transition-colors cursor-pointer"
                          >
                            <span>Ver detalle completo en El Taller</span>
                            <span aria-hidden="true">→</span>
                          </button>
                        </div>
                      )}
                    </div>

                    <ShippingQuickQuote
                      artwork={art}
                      sizeKey={size}
                      finishId={finish}
                      compact
                    />
                  </div>
                )}

                {/* PESTAÑA 2: Contexto de la obra + Especificaciones del cuadro + Certificado de origen */}
                {infoTab === 'obra' && (
                  <div
                    key={`${art.id}-obra`}
                    id="cfg-panel-obra"
                    role="tabpanel"
                    aria-labelledby="cfg-info-tab-obra"
                    data-testid="cfg-panel-obra"
                    className="pt-4 space-y-4 text-sm text-ink leading-relaxed"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-ink">
                        Fotografía documental de autor por José Pavoni (@formatojp)
                      </p>
                      <span
                        data-testid="cfg-edition-badge"
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold leading-none border ${
                          editionInfo.isLimited
                            ? 'bg-algarrobo/10 border-algarrobo/30 text-algarrobo'
                            : 'bg-linen border-hairline text-muted'
                        }`}
                      >
                        {editionInfo.label}
                      </span>
                    </div>

                    {/* Bloque A: Contexto de la obra */}
                    <div className="rounded-xl border border-hairline bg-white/80 p-4 space-y-2.5">
                      <p className="text-xs uppercase tracking-[0.14em] text-algarrobo font-semibold">
                        Contexto de la obra
                      </p>
                      {art.location && (
                        <p className="text-sm text-ink font-medium leading-snug">
                          {art.location}
                        </p>
                      )}
                      {art.story?.trim() && (
                        <p className="text-sm text-muted leading-relaxed">
                          {art.story.trim()}
                        </p>
                      )}
                      <ArtworkLocationMap
                        artwork={art}
                        apiKey={mapsApiKey}
                        onCopySuccess={onShowToast}
                      />
                    </div>

                    {/* Bloque B: Especificaciones del cuadro y certificado de origen */}
                    <div className="rounded-xl border border-hairline bg-white/80 p-4 space-y-3">
                      <div className="space-y-1.5">
                        <p className="text-xs uppercase tracking-[0.14em] text-algarrobo font-semibold">
                          Especificaciones del cuadro
                        </p>
                        <ul className="space-y-1.5 text-sm text-muted leading-relaxed">
                          <li>
                            <strong className="font-semibold text-ink">Marco de algarrobo:</strong>{' '}
                            madera maciza de algarrobo del monte lijada y sellada a mano (frente/profundidad de 2 cm en 20×30 y 30×40 cm; 2,5 cm en 40×60 cm y formatos mayores).
                          </li>
                          <li>
                            <strong className="font-semibold text-ink">Impresión y conservación:</strong>{' '}
                            {PRINT_SPEC_TEXT}. Paspartú libre de ácido en versiones con margen.
                          </li>
                          <li>
                            <strong className="font-semibold text-ink">Vidrio y respaldo:</strong>{' '}
                            vidrio protector (en 50×70 y 60×80 cm al interior del país se despacha armado en algarrobo sin vidrio para evitar roturas, o por transporte especial a coordinar) y contratapa rígida de fibrofácil de 3 mm lista para colgar.
                          </li>
                        </ul>
                      </div>

                      <div className="pt-2.5 border-t border-hairline/75 space-y-1">
                        <p className="text-xs uppercase tracking-[0.14em] text-algarrobo font-semibold">
                          Certificado de origen al dorso
                        </p>
                        <p className="text-sm text-muted leading-relaxed">
                          Incluye certificado de origen firmado al dorso por José Pavoni con título de la obra, paraje, coordenadas GPS exactas de la toma y detalle del algarrobo.
                        </p>
                      </div>
                    </div>

                    <p className="text-sm text-muted leading-relaxed">
                      Todos nuestros cuadros enmarcados se entregan{' '}
                      <strong className="font-semibold text-ink">listos para colgar</strong>.{' '}
                      {art.productionTime}.
                    </p>
                  </div>
                )}

                {/* PESTAÑA 3: Medios de Pago y Financiación */}
                {infoTab === 'pagos' && (
                  <div
                    key={`${art.id}-pagos`}
                    id="cfg-panel-pagos"
                    role="tabpanel"
                    aria-labelledby="cfg-info-tab-pagos"
                    data-testid="cfg-panel-pagos"
                    className="pt-4 space-y-3.5 text-sm text-ink"
                  >
                    <div className="p-4 rounded-xl bg-linen/70 border border-hairline flex items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-ink">
                          Transferencia o depósito bancario · 10% OFF
                        </p>
                        <p className="text-sm text-muted mt-1 tabular-nums">
                          Total: <strong className="font-semibold text-algarrobo">{formatARS(transferTotalPrice)}</strong>{' '}
                          · Alias <span className="font-mono font-semibold text-ink">{BANK_ALIAS}</span>
                        </p>
                      </div>
                      {onCopyAlias && (
                        <button
                          type="button"
                          onClick={onCopyAlias}
                          className="px-3.5 py-2 rounded-full bg-alabaster border border-hairline text-xs sm:text-sm font-semibold text-ink hover:bg-ink hover:text-alabaster transition-colors shrink-0"
                        >
                          Copiar alias
                        </button>
                      )}
                    </div>

                    <div className="divide-y divide-hairline/80 border-y border-hairline/80">
                      <div className="py-3 flex items-baseline justify-between gap-3">
                        <div>
                          <p className="font-semibold text-ink">3 cuotas sin interés</p>
                          <p className="text-sm text-muted mt-0.5">
                            Visa, Mastercard, American Express y débito vía Mercado Pago
                          </p>
                        </div>
                        <span className="font-semibold text-ink tabular-nums shrink-0">
                          3 × {formatARS(installmentPrice)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            </div>
          </div>

          {/* 7. EXPLORACIÓN EDITORIAL (carrusel rotativo de 6 obras que se renueva en cada actualización) */}
          <section
            aria-label="Otras obras que dialogan con esta pieza"
            data-testid="cfg-similar-works"
            onMouseEnter={() => setIsCarouselPaused(true)}
            onMouseLeave={() => setIsCarouselPaused(false)}
            onTouchStart={() => setIsCarouselPaused(true)}
            onTouchEnd={() => setIsCarouselPaused(false)}
            className="border-t border-hairline bg-linen/45 px-4 sm:px-6 lg:px-8 py-8"
          >
            <div className="mb-5 space-y-1">
              <h4 className="font-serif text-2xl sm:text-[26px] text-ink font-medium leading-tight tracking-normal">
                Otras obras que dialogan con esta pieza
              </h4>
              {SET_DISCOUNT_PCT > 0 && (
                <p className="text-xs sm:text-sm text-muted">
                  Armá una dupla o tríptico en <span className="font-medium text-ink">{activeDims.innerLabel}</span> con {setDiscountPctLabel}% OFF en conjunto (no acumulable con otros descuentos).
                </p>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => scrollSimilarRail(-1, true)}
                aria-label="Obra anterior del carrusel"
                className="absolute left-1.5 sm:-left-3.5 top-[122px] sm:top-[138px] -translate-y-1/2 z-10 w-9 h-9 rounded-full border border-hairline bg-alabaster/92 hover:bg-ink hover:text-alabaster hover:border-ink text-ink shadow-md backdrop-blur-xs flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              <button
                type="button"
                onClick={() => scrollSimilarRail(1, true)}
                aria-label="Obra siguiente del carrusel"
                className="absolute right-1.5 sm:-right-3.5 top-[122px] sm:top-[138px] -translate-y-1/2 z-10 w-9 h-9 rounded-full border border-hairline bg-alabaster/92 hover:bg-ink hover:text-alabaster hover:border-ink text-ink shadow-md backdrop-blur-xs flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>

              <div
                ref={similarRailRef}
                onScroll={handleSimilarScroll}
                className="flex gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1"
              >
                {loopedCarouselWorks.map((item, idx) => {
                  const isClone = idx >= similarWorks.length;
                  const cardMeta = getArtworkCardPricingMeta(item);
                  return (
                    <div
                      key={`${item.id}-${isClone ? 'loop' : 'base'}`}
                      data-carousel-card={idx}
                      aria-hidden={isClone || undefined}
                      className="snap-start shrink-0 w-[195px] sm:w-[220px] flex flex-col justify-between gap-2.5"
                    >
                      <button
                        type="button"
                        data-testid={!isClone ? `cfg-similar-card-${item.id}` : undefined}
                        tabIndex={isClone ? -1 : 0}
                        onClick={() => onSelectArtwork?.(item.id)}
                        className="group w-full text-left space-y-2.5 cursor-pointer"
                      >
                        <SimilarCardImage src={item.image} alt={item.title} />
                        <div className="space-y-0.5 px-0.5">
                          <p className="font-serif font-medium text-lg text-ink group-hover:text-algarrobo transition-colors leading-tight tracking-normal line-clamp-1">
                            {item.title}
                          </p>
                          <p className="pt-0.5 text-sm font-semibold text-ink tabular-nums">
                            Desde {cardMeta.formattedMinPrice}
                          </p>
                        </div>
                      </button>

                      {(onAddPairToCart || onOpenPairInWallBuilder) && (
                        <div className="space-y-1.5">
                          {onAddPairToCart && (
                            <button
                              type="button"
                              data-testid={!isClone ? `cfg-add-pair-${item.id}` : undefined}
                              tabIndex={isClone ? -1 : 0}
                              onClick={() => onAddPairToCart(item.id)}
                              className="w-full py-2 px-2.5 rounded-lg border border-algarrobo/35 bg-alabaster hover:bg-ink hover:text-alabaster hover:border-ink text-algarrobo text-[11.5px] font-semibold leading-tight transition-colors cursor-pointer text-center"
                            >
                              {SET_DISCOUNT_PCT > 0
                                ? `Sumar dupla al carrito · ${setDiscountPctLabel}% OFF en conjunto`
                                : 'Sumar dupla al carrito'}
                            </button>
                          )}
                          {onOpenPairInWallBuilder && (
                            <button
                              type="button"
                              data-testid={!isClone ? `cfg-view-pair-wall-${item.id}` : undefined}
                              tabIndex={isClone ? -1 : 0}
                              onClick={() => onOpenPairInWallBuilder(item.id)}
                              className="w-full min-h-[34px] py-1.5 text-[11.5px] font-medium text-muted hover:text-algarrobo underline underline-offset-2 decoration-hairline hover:decoration-algarrobo transition-colors cursor-pointer flex items-center justify-center text-center"
                            >
                              Ver esta dupla en mi pared
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Indicadores discretos de las 6 obras del carrusel */}
            <div
              className="mt-4 flex items-center justify-center gap-1.5"
              role="tablist"
              aria-label="Posición del carrusel de obras"
            >
              {similarWorks.map((item, idx) => {
                const isActive = idx === activeCarouselIdx;
                return (
                  <button
                    key={`dot-${item.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Ver obra ${idx + 1} de ${similarWorks.length}: ${item.title}`}
                    onClick={() => jumpSimilarTo(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      isActive ? 'w-6 bg-algarrobo' : 'w-1.5 bg-ink/20 hover:bg-ink/40'
                    }`}
                  />
                );
              })}
            </div>
          </section>

          {/* 8. Pie sobrio de taller Formato JP */}
          <footer className="border-t border-hairline bg-alabaster px-4 sm:px-6 lg:px-8 py-5 pb-8 sm:pb-5 flex flex-wrap items-center justify-between gap-4 text-sm text-muted">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-medium text-ink">
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hola José, te consulto por los cuadros de Formato JP.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-algarrobo transition-colors tabular-nums"
              >
                +54 9 385 579-9313
              </a>
              <a
                href="https://instagram.com/formatojp"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-algarrobo transition-colors"
              >
                @formatojp
              </a>
              <span className="text-muted font-normal">Santiago del Estero</span>
            </div>
          </footer>
        </div>

        {/* Barra fija inferior de compra solo en celular */}
        <div
          data-testid="cfg-mobile-sticky-bar"
          className="sm:hidden shrink-0 border-t border-hairline bg-alabaster/98 backdrop-blur-sm px-4 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-3 shadow-[0_-4px_16px_rgba(24,24,22,0.06)] z-30"
        >
          <div className="min-w-0">
            <span className="block text-[11px] font-medium text-muted leading-none tabular-nums truncate">
              {activeDims.innerLabel}
            </span>
            <span className="block font-serif text-lg font-semibold text-ink leading-tight mt-0.5 tabular-nums">
              {formatARS(finalTotalPrice)}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onAddToCart(1)}
              className="h-10 px-3 rounded-full border border-hairline bg-white text-ink text-xs font-semibold hover:bg-linen transition-colors whitespace-nowrap cursor-pointer"
            >
              Agregar al carrito
            </button>
            <button
              type="button"
              onClick={() => onBuyNow(1)}
              className="h-10 px-4 rounded-full bg-[#1C1917] text-alabaster text-xs font-semibold hover:bg-[#7C4A2D] transition-colors shadow-xs whitespace-nowrap"
            >
              Comprar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
