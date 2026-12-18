import { useEffect, useRef } from 'react';
import { getArtworkCardPricingMeta } from '../utils/pricing';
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
  const mockupImgUrl = artwork.image || artwork.images[0];
  const pureImgUrl = artwork.pureImage || artwork.images[1] || mockupImgUrl;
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
        {/* Capa principal: vista en ambiente (cuadro enmarcado en pared) */}
        <img
          src={mockupImgUrl}
          alt={`${artwork.title} — Vista en ambiente`}
          loading="lazy"
          draggable={false}
          onError={(e) => {
            const target = e.currentTarget;
            target.onerror = null;
            target.src = `https://placehold.co/600x750/EFECE6/181816?text=${encodeURIComponent(
              artwork.title,
            )}`;
          }}
          className={`absolute inset-0 w-full h-full select-none transition-all duration-500 ease-out ${
            isTopTenMockup
              ? 'object-cover scale-[1.06] group-hover:scale-[1.08]'
              : 'object-cover group-hover:scale-[1.02]'
          } ${showPurePhoto ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
        />

        {/* Capa de fotografía original en solitario */}
        <img
          src={pureImgUrl}
          alt={`${artwork.title} — Fotografía original`}
          loading="lazy"
          draggable={false}
          onError={(e) => {
            const target = e.currentTarget;
            target.onerror = null;
            target.src = mockupImgUrl;
          }}
          className={`absolute inset-0 w-full h-full object-contain bg-[#F3F1EC] p-2.5 sm:p-3 select-none transition-opacity duration-300 ease-out ${
            showPurePhoto ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        />

        {/* Botón muy sutil para ver la fotografía original en solitario */}
        <button
          type="button"
          data-testid={`card-toggle-photo-${artwork.id}`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            togglePurePhoto();
          }}
          aria-pressed={showPurePhoto}
          aria-label={
            showPurePhoto
              ? `Ver ${artwork.title} en ambiente`
              : `Ver fotografía original de ${artwork.title}`
          }
          className="absolute top-2 right-2 z-20 inline-flex items-center gap-1.5 min-h-[38px] sm:min-h-[34px] px-3 py-1.5 rounded-full bg-[#181816]/75 backdrop-blur-md border border-white/25 text-white text-xs font-medium tracking-[0.01em] leading-none shadow-sm hover:bg-[#181816]/95 active:scale-95 transition-all cursor-pointer"
        >
          {showPurePhoto ? (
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
