import { useEffect } from 'react';
import { CATALOG } from '../data/catalog';

interface ImmersiveRoomModalProps {
  isOpen: boolean;
  index: number;
  slideIndex: number;
  onClose: () => void;
  onStep: (delta: number) => void;
  onSetSlide: (slideIdx: number) => void;
  onConfigure: (artworkId: string) => void;
}

export function ImmersiveRoomModal({
  isOpen,
  index,
  slideIndex,
  onClose,
  onStep,
  onSetSlide,
  onConfigure,
}: ImmersiveRoomModalProps) {
  const art = CATALOG[index] || CATALOG[0];
  const totalSlides = art.images.length || 2;
  const safeSlideIdx = Math.min(slideIndex || 0, totalSlides - 1);

  // Navegación por teclado en vista de exposición
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') onStep(1);
      if (e.key === 'ArrowLeft') onStep(-1);
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onStep, onClose]);

  if (!isOpen) return null;

  return (
    <div
      id="immersive-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`Vista de exposición — ${art.title}`}
      className="fixed inset-0 z-50 bg-galleryDark text-alabaster flex flex-col justify-between overflow-hidden"
    >
      {/* Barra superior limpia */}
      <div className="px-4 sm:px-8 py-4 flex items-center justify-between border-b border-white/10 bg-galleryDark/90 backdrop-blur-md z-20">
        <div className="flex items-center gap-4">
          <span className="font-serif text-lg tracking-[0.16em] text-alabaster">
            VISTA DE GALERÍA
          </span>
          <span id="imm-counter" className="text-xs text-white/50 font-mono">
            {String(index + 1).padStart(2, '0')} / {CATALOG.length}
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Selector de 2 vistas de la obra */}
          <div
            id="imm-slide-switcher"
            className="inline-flex items-center gap-1 px-1.5 py-1 rounded-full border border-white/20 bg-white/5 text-[11px]"
          >
            <button
              type="button"
              onClick={() => onSetSlide(0)}
              className={
                safeSlideIdx === 0
                  ? 'px-2.5 py-0.5 rounded-full bg-white text-ink font-medium transition-colors'
                  : 'px-2.5 py-0.5 rounded-full text-white/75 hover:text-white transition-colors'
              }
            >
              Ambiente
            </button>
            <button
              type="button"
              onClick={() => onSetSlide(1)}
              className={
                safeSlideIdx === 1
                  ? 'px-2.5 py-0.5 rounded-full bg-white text-ink font-medium transition-colors'
                  : 'px-2.5 py-0.5 rounded-full text-white/75 hover:text-white transition-colors'
              }
            >
              Obra pura
            </button>
          </div>

          {/* Botón Cerrar */}
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Cerrar vista de galería"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Escenario Central de Obra */}
      <div className="relative flex-1 flex items-center justify-center px-4 sm:px-16 py-6 overflow-hidden">
        <button
          type="button"
          onClick={() => onStep(-1)}
          className="absolute left-2 sm:left-6 z-20 p-3 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-white transition-colors"
          aria-label="Obra anterior"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <div className="max-h-full max-w-4xl flex items-center justify-center">
          <img
            id="imm-image"
            src={art.images[safeSlideIdx] || art.image}
            alt={`${art.title} — ${safeSlideIdx === 0 ? 'Vista en ambiente' : 'Obra pura'}`}
            className="max-h-[58vh] sm:max-h-[64vh] w-auto object-contain rounded-[2px] artwork-frame-shadow-dark transition-all duration-500"
          />
        </div>

        <button
          type="button"
          onClick={() => onStep(1)}
          className="absolute right-2 sm:right-6 z-20 p-3 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-white transition-colors"
          aria-label="Obra siguiente"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Placa Curatorial Inferior */}
      <div className="px-4 sm:px-8 py-5 border-t border-white/10 bg-galleryCard/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-[11px] uppercase tracking-[0.22em] text-amber-300">
                {art.seriesLabel.toUpperCase()}
              </span>
              <span className="text-white/25">•</span>
              <span className="text-xs text-white/60">{art.location}</span>
              {art.isLimitedEdition && (
                <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 border border-amber-400/30">
                  Edición Limitada
                </span>
              )}
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl text-white font-normal">{art.title}</h2>
            <p className="text-xs sm:text-sm text-white/75 font-light leading-relaxed">{art.story}</p>
            {art.logNote && (
              <p className="text-[11px] text-white/50 font-light leading-snug">{art.logNote}</p>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onConfigure(art.id)}
              className="px-6 py-3 rounded-full bg-alabaster text-ink text-xs sm:text-sm font-medium hover:bg-amber-100 transition-colors"
            >
              Ver medidas
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
