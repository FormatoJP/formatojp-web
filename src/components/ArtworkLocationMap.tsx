import { useCallback, useEffect, useState } from 'react';
import {
  buildGoogleMapsPinUrl,
  buildGoogleMapsQueryExternalUrl,
  buildLocationQuery,
  buildMapsEmbedPlaceUrl,
  formatCoordinatesCompact,
} from '../utils/coordinates';
import type { EmbedMapType } from '../utils/coordinates';
import type { Artwork } from '../types';

interface ArtworkLocationMapProps {
  artwork: Artwork;
  apiKey: string;
  onCopySuccess?: (message: string) => void;
}

export function ArtworkLocationMap({
  artwork,
  apiKey,
  onCopySuccess,
}: ArtworkLocationMapProps) {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [mapType, setMapType] = useState<EmbedMapType>('roadmap');

  const locationQuery = buildLocationQuery(artwork.location);
  const activeCoords = artwork.coordinates ?? null;

  // Siempre iniciar colapsado al cambiar de obra para priorizar la compra
  useEffect(() => {
    setIsExpanded(false);
  }, [artwork.id]);

  const toggleExpanded = useCallback(() => {
    setIsExpanded((prev) => !prev);
  }, []);

  const handleCopyCoords = useCallback(() => {
    if (!activeCoords) return;
    const text = formatCoordinatesCompact(activeCoords.lat, activeCoords.lng, activeCoords.display);
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      void navigator.clipboard.writeText(text).then(() => {
        onCopySuccess?.(`Coordenadas copiadas: ${text}`);
      });
    }
  }, [activeCoords, onCopySuccess]);

  const embedUrl =
    isExpanded && apiKey
      ? buildMapsEmbedPlaceUrl({
          apiKey,
          query: locationQuery,
          coords: activeCoords,
          mapType,
        })
      : '';

  const externalMapsUrl = activeCoords
    ? buildGoogleMapsPinUrl(activeCoords.lat, activeCoords.lng)
    : buildGoogleMapsQueryExternalUrl(locationQuery);

  return (
    <div id="cfg-location-map-section" data-testid="cfg-location-map-section" className="pt-0.5">
      {/* Detalle editorial discreto junto a la descripción (solo lectura, cero fricción de compra) */}
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm leading-snug">
        <button
          type="button"
          onClick={toggleExpanded}
          aria-expanded={isExpanded}
          aria-controls="cfg-location-map-panel"
          data-testid="cfg-map-toggle"
          className="inline-flex items-center gap-1.5 text-ink font-medium hover:text-algarrobo transition-colors cursor-pointer group focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-algarrobo rounded-xs"
        >
          <svg
            className="w-4 h-4 text-algarrobo shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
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
          <span className="underline underline-offset-4 decoration-hairline group-hover:decoration-algarrobo whitespace-nowrap">
            {isExpanded ? 'Ocultar mapa' : 'Ver mapa de la toma'}
          </span>
          <svg
            className={`w-3.5 h-3.5 text-muted transition-transform duration-200 shrink-0 ${
              isExpanded ? 'rotate-180' : ''
            }`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
          </svg>
        </button>

        {activeCoords && (
          <>
            <span className="text-hairline" aria-hidden="true">
              ·
            </span>
            <a
              href={externalMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="cfg-coords-inline"
              aria-label={`Abrir coordenadas de ${artwork.title} en Google Maps`}
              className="font-mono tabular-nums text-xs sm:text-sm text-muted hover:text-algarrobo underline-offset-4 hover:underline transition-colors inline-flex items-center gap-0.5"
            >
              <span>
                {formatCoordinatesCompact(activeCoords.lat, activeCoords.lng, activeCoords.display)}
              </span>
              <span aria-hidden="true">↗</span>
            </a>
          </>
        )}
      </div>

      {/* Panel desplegable bajo demanda (solo se monta el iframe cuando el cliente lo abre) */}
      {isExpanded && (
        <div
          id="cfg-location-map-panel"
          data-testid="cfg-location-map-panel"
          className="mt-2.5 rounded-xl border border-hairline bg-linen/45 overflow-hidden"
        >
          {/* Barra superior minimalista */}
          <div className="px-3 py-2 border-b border-hairline/75 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              {apiKey && (
                <div
                  role="group"
                  aria-label="Tipo de mapa"
                  className="inline-flex items-center gap-1"
                >
                  <button
                    type="button"
                    aria-pressed={mapType === 'roadmap'}
                    onClick={() => setMapType('roadmap')}
                    className={`px-1.5 py-0.5 rounded-xs transition-colors whitespace-nowrap ${
                      mapType === 'roadmap'
                        ? 'text-ink font-semibold underline underline-offset-4 decoration-algarrobo'
                        : 'text-muted hover:text-ink font-medium'
                    }`}
                  >
                    Mapa
                  </button>
                  <span className="text-hairline" aria-hidden="true">
                    /
                  </span>
                  <button
                    type="button"
                    aria-pressed={mapType === 'satellite'}
                    onClick={() => setMapType('satellite')}
                    className={`px-1.5 py-0.5 rounded-xs transition-colors whitespace-nowrap ${
                      mapType === 'satellite'
                        ? 'text-ink font-semibold underline underline-offset-4 decoration-algarrobo'
                        : 'text-muted hover:text-ink font-medium'
                    }`}
                  >
                    Satélite
                  </button>
                </div>
              )}
            </div>
            <span className="text-muted truncate text-right font-medium">
              {activeCoords?.placeLabel || artwork.location}
            </span>
          </div>

          {/* Contenedor Maps Embed API (mínimo estricto >= 200px de ancho y alto) */}
          <div className="relative w-full min-h-[205px] h-[210px] bg-[#E8E3D9]">
            {!apiKey ? (
              <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
                <p className="text-sm font-semibold text-ink">Google Maps no configurado</p>
                <p className="text-sm text-muted mt-1 max-w-xs">
                  Configurá la clave de Google Maps Platform para visualizar el mapa de cada obra.
                </p>
              </div>
            ) : (
              <iframe
                data-testid="cfg-embed-map-iframe"
                title={`Mapa de ubicación — ${artwork.title} (${artwork.location})`}
                src={embedUrl}
                width="100%"
                height="210"
                style={{ border: 0 }}
                loading="lazy"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                className="w-full h-full block"
              />
            )}
          </div>

          {/* Pie compacto con coordenadas y enlace externo */}
          <div className="px-3 py-2 bg-alabaster/90 border-t border-hairline/75 flex flex-wrap items-center justify-between gap-2 text-xs">
            {activeCoords ? (
              <span
                data-testid="cfg-coords-decimal"
                className="font-mono tabular-nums text-ink font-medium"
              >
                {formatCoordinatesCompact(activeCoords.lat, activeCoords.lng, activeCoords.display)}
              </span>
            ) : (
              <span className="text-muted truncate">{artwork.location}</span>
            )}

            <div className="flex items-center gap-2 shrink-0">
              {activeCoords && (
                <>
                  <button
                    type="button"
                    onClick={handleCopyCoords}
                    className="text-muted hover:text-ink font-medium transition-colors underline underline-offset-2 whitespace-nowrap"
                  >
                    Copiar
                  </button>
                  <span className="text-hairline" aria-hidden="true">
                    ·
                  </span>
                </>
              )}
              <a
                href={externalMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-algarrobo hover:text-ink transition-colors inline-flex items-center gap-0.5 whitespace-nowrap"
              >
                <span>Abrir en Google Maps</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
