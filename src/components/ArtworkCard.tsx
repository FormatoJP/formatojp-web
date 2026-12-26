import { useEffect, useRef, useState } from 'react';
import { getArtworkCardPricingMeta } from '../utils/pricing';
import { resolveArtworkImageUrl } from '../data/editorialAssets';
import type { Artwork } from '../types';

interface ArtworkCardProps {
  artwork: Artwork;
  currentSlide: number;
  onSetSlide: (artworkId: string, slideIdx: number) => void;
  onOpenConfigurator: (artworkId: string) => void;
}

export function ArtworkCard({
  artwork,
  currentSlide,
  onSetSlide,
  onOpenConfigurator,
}: ArtworkCardProps) {
  const mockupImgUrl = resolveArtworkImageUrl(artwork.image || artwork.images[0]);
  const pureImgUrl = resolveArtworkImageUrl(
    artwork.pureImage || artwork.images[1] || mockupImgUrl,
  );
  const isTopTenMockup = (artwork.seriesIndex ?? 99) < 10;
  const pricingMeta = getArtworkCardPricingMeta(artwork);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const suppressClickUntilRef = useRef<number>(0);
  const gestureRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    lastX: number;
    isHorizontal: boolean | null;
    hasMoved: boolean;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    isHorizontal: null,
    hasMoved: false,
  });

  const currentSlideRef = useRef(currentSlide);
  currentSlideRef.current = currentSlide;

  const showPurePhoto = currentSlide === 1;
  const [mockupLoaded, setMockupLoaded] = useState(false);
  const [pureLoaded, setPureLoaded] = useState(false);

  useEffect(() => {
    setMockupLoaded(false);
  }, [mockupImgUrl]);

  useEffect(() => {
    setPureLoaded(false);
  }, [pureImgUrl]);

  useEffect(() => {
    const handleMove = (clientX: number, clientY: number, rawEvent: Event) => {
      const g = gestureRef.current;
      const container = containerRef.current;
      if (!g.active || !container) return;

      const dx = clientX - g.startX;
      const dy = clientY - g.startY;
      g.lastX = clientX;

      if (g.isHorizontal === null) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        g.isHorizontal = Math.abs(dx) > Math.abs(dy);
      }

      if (!g.isHorizontal) {
        g.active = false;
        return;
      }

      if (rawEvent.cancelable) {
        rawEvent.preventDefault();
      }

      g.hasMoved = true;
    };

    const handleEnd = () => {
      const g = gestureRef.current;
      if (!g.active) return;
      const { startX, lastX, isHorizontal, hasMoved } = g;
      g.active = false;

      if (hasMoved) {
        suppressClickUntilRef.current = Date.now() + 320;
      }

      const container = containerRef.current;
      if (isHorizontal && hasMoved && container) {
        const diffX = startX - lastX;
        const threshold = Math.min(34, (container.offsetWidth || 200) * 0.15);
        if (Math.abs(diffX) >= threshold) {
          const next = currentSlideRef.current === 0 ? 1 : 0;
          onSetSlide(artwork.id, next);
        }
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (gestureRef.current.active && e.touches.length === 1) {
        handleMove(e.touches[0].clientX, e.touches[0].clientY, e);
      }
    };

    document.addEventListener('touchmove', onTouchMove, { passive: false });
    document.addEventListener('touchend', handleEnd);
    document.addEventListener('touchcancel', handleEnd);

    return () => {
      document.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('touchend', handleEnd);
      document.removeEventListener('touchcancel', handleEnd);
    };
  }, [artwork.id, onSetSlide]);

  const startGesture = (clientX: number, clientY: number) => {
    gestureRef.current = {
      active: true,
      startX: clientX,
      startY: clientY,
      lastX: clientX,
      isHorizontal: null,
      hasMoved: false,
    };
  };

  const togglePurePhoto = () => {
    onSetSlide(artwork.id, showPurePhoto ? 0 : 1);
  };

  return (
    <article
      data-testid={`artwork-card-${artwork.id}`}
      role="button"
      tabIndex={0}
      aria-label={`Ver obra y medidas de ${artwork.title}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenConfigurator(artwork.id);
        }
      }}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        if (Date.now() < suppressClickUntilRef.current) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        onOpenConfigurator(artwork.id);
      }}
      className="group flex flex-col h-full bg-alabaster rounded-xl border border-hairline/90 overflow-hidden hover:border-algarrobo/45 transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-algarrobo/50"
    >
      {/* Vista previa en pared (en escritorio se mantiene el cuadro ambientado; en móvil se puede alternar con toque) */}
      <div
        ref={containerRef}
        data-carousel-id={artwork.id}
        data-view-mode={showPurePhoto ? 'pure' : 'mockup'}
        className="relative aspect-[4/5] bg-[#F3F1EC] overflow-hidden select-none shrink-0"
        style={{ touchAction: 'pan-y' }}
        onTouchStart={(e) => {
          if ((e.target as HTMLElement).closest('button')) return;
          if (e.touches.length === 1) {
            startGesture(e.touches[0].clientX, e.touches[0].clientY);
          }
        }}
      >
        {/* Fondo animado suave mientras carga la fotografía */}
        {((!showPurePhoto && !mockupLoaded) || (showPurePhoto && !pureLoaded)) && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[#E9E4DB] animate-pulse pointer-events-none"
          />
        )}

        {/* Capa principal: vista en ambiente (cuadro enmarcado en pared) */}
        <img
          src={mockupImgUrl}
          width={600}
          height={750}
          alt={`${artwork.title} — Vista en ambiente`}
          loading="lazy"
          decoding="async"
          draggable={false}
          onLoad={() => setMockupLoaded(true)}
          onError={(e) => {
            const target = e.currentTarget;
            target.onerror = null;
            target.src = `https://placehold.co/600x750/EFECE6/181816?text=${encodeURIComponent(
              artwork.title,
            )}`;
            setMockupLoaded(true);
          }}
          className={`absolute inset-0 w-full h-full select-none transition-all duration-500 ease-out ${
            isTopTenMockup
              ? 'object-cover scale-[1.06] group-hover:scale-[1.08]'
              : 'object-cover group-hover:scale-[1.02]'
          } ${showPurePhoto || !mockupLoaded ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
        />

        {/* Capa de fotografía original en solitario */}
        <img
          src={pureImgUrl}
          width={600}
          height={750}
          alt={`${artwork.title} — Fotografía original`}
          loading="lazy"
          decoding="async"
          draggable={false}
          onLoad={() => setPureLoaded(true)}
          onError={(e) => {
            const target = e.currentTarget;
            target.onerror = null;
            target.src = mockupImgUrl;
            setPureLoaded(true);
          }}
          className={`absolute inset-0 w-full h-full object-contain bg-[#F3F1EC] p-2.5 sm:p-3 select-none transition-opacity duration-300 ease-out ${
            showPurePhoto && pureLoaded ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        />

        {/* Botón discreto para alternar entre cuadro en pared y fotografía original */}
        <button
          type="button"
          data-testid={`card-toggle-photo-${artwork.id}`}
          aria-pressed={showPurePhoto}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            togglePurePhoto();
          }}
          aria-label={`Ver ${showPurePhoto ? 'en pared' : 'fotografía original'} de ${artwork.title}`}
          className="absolute top-2 right-2 z-20 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#181816]/45 backdrop-blur-sm border border-white/15 text-white/90 text-[10.5px] font-normal leading-none hover:bg-[#181816]/65 active:scale-95 transition-all cursor-pointer after:content-[''] after:absolute after:-inset-2"
        >
          {showPurePhoto ? (
            <svg
              className="w-2.5 h-2.5 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <rect x="4" y="4" width="16" height="16" rx="1.5" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 8h8v8H8z" />
            </svg>
          ) : (
            <svg
              className="w-2.5 h-2.5 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5"
              />
            </svg>
          )}
          <span>{showPurePhoto ? 'En pared' : 'Ver foto'}</span>
        </button>
      </div>

      {/* Bloque editorial limpio: título y precio unificado */}
      <div className="flex flex-1 flex-col justify-between gap-2 sm:gap-2.5 p-3.5 sm:p-4">
        <h3 className="font-serif font-medium text-[16px] md:text-xl text-ink leading-snug md:leading-tight tracking-normal line-clamp-2 group-hover:text-algarrobo transition-colors">
          {artwork.title}
        </h3>

        <p
          data-testid={`card-price-summary-${artwork.id}`}
          className="text-sm md:text-[15px] font-sans leading-snug tabular-nums truncate"
        >
          <span className="font-semibold text-ink">
            Desde {pricingMeta.formattedMinPrice}
          </span>
        </p>
      </div>
    </article>
  );
}
