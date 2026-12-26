import {
  buildGoogleMapsPinUrl,
  buildGoogleMapsQueryExternalUrl,
  buildLocationQuery,
  formatCoordinatesCompact,
} from '../utils/coordinates';
import type { Artwork } from '../types';

interface ArtworkLocationMapProps {
  artwork: Artwork;
  apiKey?: string;
  onCopySuccess?: (message: string) => void;
}

export function ArtworkLocationMap({ artwork }: ArtworkLocationMapProps) {
  const locationQuery = buildLocationQuery(artwork.location);
  const activeCoords = artwork.coordinates ?? null;

  const externalMapsUrl = activeCoords
    ? buildGoogleMapsPinUrl(activeCoords.lat, activeCoords.lng)
    : buildGoogleMapsQueryExternalUrl(locationQuery);

  return (
    <div id="cfg-location-map-section" data-testid="cfg-location-map-section" className="pt-0.5">
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm leading-snug">
        <a
          href={externalMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="cfg-map-external-link"
          aria-label={`Ver ubicación de ${artwork.title} en Google Maps`}
          className="inline-flex items-center gap-1.5 text-ink font-medium hover:text-algarrobo transition-colors group focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-algarrobo rounded-xs"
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
            Ver ubicación en Google Maps
          </span>
          <span aria-hidden="true" className="text-muted group-hover:text-algarrobo">
            ↗
          </span>
        </a>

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
            </a>
          </>
        )}
      </div>
    </div>
  );
}
