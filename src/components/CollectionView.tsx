import { useEffect, useState } from 'react';
import { AUTOCTONO_SEGMENTS, CATALOG } from '../data/catalog';
import {
  filterArtworks,
  getAutoctonoSegmentByLabel,
  groupAutoctonoBySegment,
} from '../utils/pricing';
import { ArtworkCard } from './ArtworkCard';
import type { SeriesKey } from '../types';

interface CollectionViewProps {
  series: SeriesKey;
  activeFilter: string;
  cardSlides: Record<string, number>;
  onSetFilter: (series: SeriesKey, filterValue: string) => void;
  onSetCardSlide: (artworkId: string, slideIdx: number) => void;
  onOpenConfigurator: (artworkId: string) => void;
}

export function CollectionView({
  series,
  activeFilter,
  cardSlides,
  onSetFilter,
  onSetCardSlide,
  onOpenConfigurator,
}: CollectionViewProps) {
  const isAutoctono = series === 'autoctono';
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 520);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const works = filterArtworks(CATALOG, series, activeFilter);

  const selectedSegment = isAutoctono ? getAutoctonoSegmentByLabel(activeFilter) : undefined;
  const shouldShowSegmentedChapters = isAutoctono && activeFilter === 'Todas';
  const segmentedGroups = shouldShowSegmentedChapters ? groupAutoctonoBySegment(works) : [];

  return (
    <section id={`view-${series}`} className="view-section">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-24 pb-16 sm:pb-20">
        {/* Encabezado de colección */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 pb-6 sm:pb-8 border-b border-hairline">
          <div>
            <h1 className="font-serif text-3xl sm:text-5xl font-medium leading-tight tracking-normal text-ink">
              {isAutoctono ? 'Autóctono' : 'Ciudad Secreta'}
            </h1>
            <p className="text-[15px] sm:text-base text-muted font-normal leading-relaxed mt-2.5 max-w-2xl">
              {isAutoctono
                ? 'El pulso real del monte santiagueño, su fauna, su luz y sus silencios, capturados en el instante exacto y enmarcados a mano en algarrobo para llevar la fuerza de nuestra tierra a tus espacios.'
                : 'La otra mirada de Santiago del Estero: arquitectura con historia, siluetas al atardecer y la luz irrepetible de sus calles, convertidas en cuadros con carácter para habitar tus espacios.'}
            </p>
          </div>
        </div>

        {/* Atajos rápidos por categoría en Autóctono (pensados para pulgar en celular) */}
        {isAutoctono && (
          <nav
            aria-label="Filtrar categorías de Autóctono"
            className="mt-4 -mx-3 px-3 sm:mx-0 sm:px-0 overflow-x-auto pb-2"
          >
            <div className="inline-flex items-center gap-2 min-w-max">
              <button
                type="button"
                onClick={() => onSetFilter(series, 'Todas')}
                className={`min-h-[40px] px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
                  activeFilter === 'Todas'
                    ? 'bg-ink text-alabaster'
                    : 'bg-linen text-ink border border-hairline hover:border-ink/40'
                }`}
              >
                Todas ({CATALOG.filter((w) => w.series === 'autoctono').length})
              </button>
              {AUTOCTONO_SEGMENTS.map((segment) => {
                const count = CATALOG.filter(
                  (w) => w.series === 'autoctono' && w.segment === segment.key,
                ).length;
                const isActive = activeFilter === segment.label;
                return (
                  <button
                    key={segment.key}
                    type="button"
                    onClick={() => onSetFilter(series, segment.label)}
                    className={`min-h-[40px] px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-algarrobo text-alabaster font-semibold'
                        : 'bg-white text-ink border border-hairline hover:border-algarrobo/60'
                    }`}
                  >
                    {segment.label} ({count})
                  </button>
                );
              })}
            </div>
          </nav>
        )}

        {/* Vista editorial por capítulos (4 segmentos) cuando Autóctono muestra "Todas" */}
        {shouldShowSegmentedChapters ? (
          works.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-serif font-medium text-2xl text-ink">
                No hay obras con esta combinación de filtros
              </p>
              <button
                type="button"
                onClick={() => onSetFilter(series, 'Todas')}
                className="mt-4 px-5 py-2.5 rounded-full bg-ink text-alabaster text-sm font-semibold hover:bg-algarrobo transition-colors"
              >
                Ver todas las obras
              </button>
            </div>
          ) : (
            <div id={`grid-${series}`} data-testid={`grid-${series}`} className="mt-6 sm:mt-8 space-y-12 sm:space-y-16">
              {segmentedGroups.map(({ segment, artworks }, groupIdx) => (
                <section
                  key={segment.key}
                  id={`segment-${segment.key}`}
                  data-testid={`segment-${segment.key}`}
                  className={groupIdx > 0 ? 'pt-8 sm:pt-10 border-t border-hairline' : ''}
                >
                  <div className="mb-5 sm:mb-7">
                    <h2 className="font-serif text-2xl sm:text-3xl font-medium leading-tight tracking-normal text-ink">
                      {segment.label}
                    </h2>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 lg:gap-8">
                    {artworks.map((art) => (
                      <ArtworkCard
                        key={art.id}
                        artwork={art}
                        currentSlide={cardSlides[art.id] || 0}
                        onSetSlide={onSetCardSlide}
                        onOpenConfigurator={onOpenConfigurator}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )
        ) : (
          <>
            {/* Encabezado curatorial enfocado cuando se selecciona un segmento específico */}
            {isAutoctono && (
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-6 mt-5 sm:mt-6 mb-5 sm:mb-7">
                <div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-medium leading-tight tracking-normal text-ink">
                    {selectedSegment ? selectedSegment.label : activeFilter}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onSetFilter(series, 'Todas')}
                  className="self-start sm:self-auto text-sm text-algarrobo hover:text-ink font-semibold transition-colors whitespace-nowrap"
                >
                  ← Ver los {AUTOCTONO_SEGMENTS.length} segmentos
                </button>
              </div>
            )}

            {works.length === 0 ? (
              <div className="py-16 text-center">
                <p className="font-serif font-medium text-2xl text-ink">
                  No hay obras disponibles en esta selección
                </p>
                <button
                  type="button"
                  onClick={() => onSetFilter(series, 'Todas')}
                  className="mt-4 px-5 py-2.5 rounded-full bg-ink text-alabaster text-sm font-semibold hover:bg-algarrobo transition-colors"
                >
                  Ver todas las obras
                </button>
              </div>
            ) : (
              <div
                id={`grid-${series}`}
                data-testid={`grid-${series}`}
                className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 lg:gap-8 mt-6 sm:mt-8"
              >
                {works.map((art) => (
                  <ArtworkCard
                    key={art.id}
                    artwork={art}
                    currentSlide={cardSlides[art.id] || 0}
                    onSetSlide={onSetCardSlide}
                    onOpenConfigurator={onOpenConfigurator}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Botón flotante para volver arriba en recorridos largos */}
      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Volver arriba"
          className="fixed bottom-5 right-4 sm:right-6 z-30 min-h-[44px] px-4 py-2.5 rounded-full bg-ink text-alabaster border border-white/15 shadow-lg text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-algarrobo active:scale-95 transition-all"
        >
          <span aria-hidden="true">↑</span>
          <span>Arriba</span>
        </button>
      )}
    </section>
  );
}
