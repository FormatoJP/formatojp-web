import { AUTOCTONO_COUNT, CATALOG, CIUDAD_SECRETA_COUNT } from '../data/catalog';
import { filterArtworks, getFilterOptionsForSeries } from '../utils/pricing';
import { ArtworkCard } from './ArtworkCard';
import type { SeriesKey } from '../types';

interface CollectionViewProps {
  series: SeriesKey;
  activeFilter: string;
  cardSlides: Record<string, number>;
  onSetFilter: (series: SeriesKey, filterValue: string) => void;
  onSetCardSlide: (artworkId: string, slideIdx: number) => void;
  onOpenConfigurator: (artworkId: string) => void;
  onOpenImmersive: (globalIdx: number, slideIdx: number) => void;
}

export function CollectionView({
  series,
  activeFilter,
  cardSlides,
  onSetFilter,
  onSetCardSlide,
  onOpenConfigurator,
  onOpenImmersive,
}: CollectionViewProps) {
  const isAutoctono = series === 'autoctono';
  const totalSeriesCount = isAutoctono ? AUTOCTONO_COUNT : CIUDAD_SECRETA_COUNT;
  const filterOptions = getFilterOptionsForSeries(series).filter(
    (opt) => opt === 'Todas' || filterArtworks(CATALOG, series, opt).length > 0,
  );
  const works = filterArtworks(CATALOG, series, activeFilter);

  return (
    <section id={`view-${series}`} className="view-section">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-24 sm:pt-24 pb-12 sm:pb-16">
        {/* Encabezado de colección */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 pb-6 sm:pb-8 border-b border-hairline">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-algarrobo font-medium mb-1.5 sm:mb-2">
              {isAutoctono
                ? `Colección 01 · Fotografía Rural (${AUTOCTONO_COUNT} obras)`
                : `Colección 02 · Fotografía Urbana (${CIUDAD_SECRETA_COUNT} obras)`}
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl font-normal text-ink">
              {isAutoctono ? 'Autóctono' : 'Ciudad Secreta'}
            </h1>
            <p className="hidden sm:block text-sm sm:text-base text-muted font-light mt-2 max-w-xl">
              {isAutoctono
                ? 'Desde el monte adentro, para conectar con todos los sentidos. Fotografías desde las entrañas del territorio santiagueño.'
                : 'Entre las calles, la gente y la ciudad que avanza con su ritmo. Incluye la serie especial Plaza Libertad.'}
            </p>
          </div>
          <div className="self-start md:self-auto text-left md:text-right">
            <p className="text-xs font-medium text-ink">Cuadros en algarrobo desde $64.900</p>
            <p className="text-[11px] text-algarrobo mt-0.5">
              10% OFF transferencia · 3 cuotas sin interés
            </p>
          </div>
        </div>

        {/* Filtros por atmósfera, subcolección Plaza Libertad y edición */}
        <div className="py-4 sm:py-6 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {filterOptions.map((opt) => {
            const isActive = activeFilter === opt;
            const label = opt === 'Todas' ? `Todas (${totalSeriesCount})` : opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => onSetFilter(series, opt)}
                className={`px-4 py-1.5 rounded-full text-xs whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-ink text-alabaster font-medium'
                    : 'bg-linen/80 text-muted hover:text-ink border border-hairline'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Grilla de obras (2 por fila en móvil) */}
        <div
          id={`grid-${series}`}
          data-testid={`grid-${series}`}
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 lg:gap-8 mt-2 sm:mt-4"
        >
          {works.map((art) => (
            <ArtworkCard
              key={art.id}
              artwork={art}
              currentSlide={cardSlides[art.id] || 0}
              onSetSlide={onSetCardSlide}
              onOpenConfigurator={onOpenConfigurator}
              onOpenImmersive={onOpenImmersive}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
