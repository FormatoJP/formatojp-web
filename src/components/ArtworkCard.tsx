import { useEffect, useRef, useState } from 'react';
import { CATALOG } from '../data/catalog';
import type { Artwork } from '../types';

interface ArtworkCardProps {
  artwork: Artwork;
  currentSlide: number;
  onSetSlide: (artworkId: string, slideIdx: number) => void;
  onOpenConfigurator: (artworkId: string) => void;
  onOpenImmersive: (globalIdx: number, slideIdx: number) => void;
}

export function ArtworkCard({
  artwork,
  currentSlide,
  onSetSlide,
  onOpenConfigurator,
  onOpenImmersive,
}: ArtworkCardProps) {
  const globalIdx = CATALOG.findIndex((item) => item.id === artwork.id);
  const slides = artwork.images;
  const totalSlides = slides.length;
  const isTopTenMockup = (artwork.seriesIndex ?? 99) < 10;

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

  const [dragPercent, setDragPercent] = useState<number | null>(null);
  const currentSlideRef = useRef(currentSlide);
  currentSlideRef.current = currentSlide;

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
        setDragPercent(null);
        return;
      }

      if (rawEvent.cancelable) {
        rawEvent.preventDefault();
      }

      g.hasMoved = true;
      const width = container.offsetWidth || 1;
      setDragPercent((dx / width) * 100);
    };

    const handleEnd = () => {
      const g = gestureRef.current;
      if (!g.active) return;
      const { startX, lastX, isHorizontal, hasMoved } = g;
      g.active = false;
      setDragPercent(null);

      if (hasMoved) {
        suppressClickUntilRef.current = Date.now() + 320;
      }

      const container = containerRef.current;
      if (isHorizontal && hasMoved && container) {
        const diffX = startX - lastX;
        const threshold = Math.min(34, (container.offsetWidth || 200) * 0.15);
        if (Math.abs(diffX) >= threshold) {
          const delta = diffX > 0 ? 1 : -1;
          const next = ((currentSlideRef.current + delta) % totalSlides + totalSlides) % totalSlides;
          onSetSlide(artwork.id, next);
        }
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (gestureRef.current.active && e.touches.length === 1) {
        handleMove(e.touches[0].clientX, e.touches[0].clientY, e);
      }
    };
    const onMouseMove = (e: MouseEvent) => {
      if (gestureRef.current.active) {
        handleMove(e.clientX, e.clientY, e);
      }
    };

    document.addEventListener('touchmove', onTouchMove, { passive: false });
    document.addEventListener('touchend', handleEnd);
    document.addEventListener('touchcancel', handleEnd);
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', handleEnd);

    return () => {
      document.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('touchend', handleEnd);
      document.removeEventListener('touchcancel', handleEnd);
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', handleEnd);
    };
  }, [artwork.id, onSetSlide, totalSlides]);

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

  const stepSlide = (delta: number) => {
    const next = ((currentSlide + delta) % totalSlides + totalSlides) % totalSlides;
    onSetSlide(artwork.id, next);
  };

  const translatePercent = -currentSlide * 100 + (dragPercent ?? 0);

  return (
    <article
      data-testid={`artwork-card-${artwork.id}`}
      className="group flex flex-col justify-between bg-alabaster rounded-xl border border-hairline/90 overflow-hidden hover:border-algarrobo/45 transition-all duration-300"
    >
      <div>
        {/* Carrusel de 2 imágenes: Ambiente + Obra pura */}
        <div
          ref={containerRef}
          className="relative aspect-[4/5] bg-[#F3F1EC] overflow-hidden select-none"
          style={{ touchAction: 'pan-y' }}
          data-carousel-id={artwork.id}
          onTouchStart={(e) => {
            if ((e.target as HTMLElement).closest('button')) return;
            if (e.touches.length === 1) {
              startGesture(e.touches[0].clientX, e.touches[0].clientY);
            }
          }}
          onMouseDown={(e) => {
            if (e.button !== 0 || (e.target as HTMLElement).closest('button')) return;
            startGesture(e.clientX, e.clientY);
          }}
        >
          {/* Pista deslizante de 2 diapositivas */}
          <div
            data-carousel-track={artwork.id}
            className={`flex w-full h-full will-change-transform ${
              dragPercent === null ? 'transition-transform duration-300 ease-out' : ''
            }`}
            style={{ transform: `translateX(${translatePercent}%)` }}
          >
            {slides.map((imgUrl, sIdx) => {
              const isMockupFocal = sIdx === 0 && isTopTenMockup;
              return (
                <img
                  key={`${artwork.id}-slide-${sIdx}`}
                  src={imgUrl}
                  alt={`${artwork.title} — ${sIdx === 0 ? 'Vista en ambiente' : 'Fotografía pura'}`}
                  loading="lazy"
                  draggable={false}
                  onClick={(e) => {
                    if (Date.now() < suppressClickUntilRef.current) {
                      e.preventDefault();
                      e.stopPropagation();
                      return;
                    }
                    onOpenImmersive(globalIdx, sIdx);
                  }}
                  onError={(e) => {
                    const target = e.currentTarget;
                    target.onerror = null;
                    target.src = `https://placehold.co/600x750/EFECE6/181816?text=${encodeURIComponent(
                      `${artwork.title} (${sIdx + 1}/${totalSlides})`,
                    )}`;
                  }}
                  className={`w-full min-w-full h-full shrink-0 cursor-pointer select-none transition-transform duration-500 ease-out ${
                    sIdx === 1
                      ? 'object-contain bg-[#F3F1EC] p-2.5 group-hover:scale-[1.02]'
                      : isMockupFocal
                        ? 'object-cover scale-[1.06] group-hover:scale-[1.09]'
                        : 'object-cover group-hover:scale-[1.02]'
                  }`}
                />
              );
            })}
          </div>

          {/* Flechas discretas visibles al pasar el cursor en escritorio */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              stepSlide(-1);
            }}
            aria-label={`Vista anterior de ${artwork.title}`}
            className="hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-black/45 hover:bg-black/75 text-white items-center justify-center backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              stepSlide(1);
            }}
            aria-label={`Siguiente vista de ${artwork.title}`}
            className="hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-black/45 hover:bg-black/75 text-white items-center justify-center backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Acción discreta de vista fuera de la fotografía: Foto pura / En pared + Edición Limitada */}
        <div className="px-2.5 sm:px-4 pt-2 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              stepSlide(1);
            }}
            aria-label={`Ver ${artwork.title} ${currentSlide === 0 ? 'foto pura' : 'en ambiente'}`}
            className="text-[9px] sm:text-[10px] text-muted hover:text-algarrobo transition-colors"
          >
            {currentSlide === 0 ? 'Ver foto pura' : 'Ver en pared'}
          </button>
          {artwork.isLimitedEdition && (
            <span className="text-[9px] sm:text-[10px] uppercase tracking-wider text-algarrobo font-medium truncate">
              Edición Limitada
            </span>
          )}
        </div>

        {/* Información esencial con anclaje territorial */}
        <div className="p-2.5 sm:p-4 pt-1.5 pb-1.5 sm:pb-2">
          <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.14em] sm:tracking-[0.16em] text-muted truncate">
            {artwork.location}
          </p>
          <h3 className="font-serif text-base sm:text-xl text-ink mt-0.5 leading-snug line-clamp-1">
            {artwork.title}
          </h3>
        </div>
      </div>

      {/* Acción principal clara y directa */}
      <div className="p-2.5 sm:p-4 pt-2 sm:pt-3">
        <button
          type="button"
          onClick={() => onOpenConfigurator(artwork.id)}
          aria-label={`Ver medidas de ${artwork.title}`}
          className="w-full py-2 sm:py-2.5 px-3 rounded-full bg-ink text-alabaster text-[11px] sm:text-xs font-medium hover:bg-algarrobo transition-colors text-center whitespace-nowrap"
        >
          Ver medidas
        </button>
      </div>
    </article>
  );
}
