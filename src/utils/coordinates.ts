import type { ArtworkCoordinates } from '../types';

const STORAGE_KEY = 'formatojp_artwork_coords_v1';

export function isValidLatLng(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

/**
 * Parses decimal coordinate pairs ("-27.7875, -64.2597" or "-27.7875 -64.2597")
 * as well as Google Maps URLs containing "@lat,lng" or "query=lat,lng" / "q=lat,lng".
 */
export function parseCoordinatesInput(raw: string): { lat: number; lng: number } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Try Google Maps URL patterns first: @lat,lng or q=lat,lng or query=lat,lng
  const urlMatch = trimmed.match(/(?:@|[?&](?:q|query)=)\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/i);
  if (urlMatch) {
    const lat = Number(urlMatch[1]);
    const lng = Number(urlMatch[2]);
    return isValidLatLng(lat, lng) ? { lat: roundCoord(lat), lng: roundCoord(lng) } : null;
  }

  // Standard decimal pair: "-27.7875, -64.2597", "-27.7875; -64.2597", or "-27.7875 -64.2597"
  const pairMatch = trimmed.match(/^\s*(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)\s*$/);
  if (pairMatch) {
    const lat = Number(pairMatch[1]);
    const lng = Number(pairMatch[2]);
    return isValidLatLng(lat, lng) ? { lat: roundCoord(lat), lng: roundCoord(lng) } : null;
  }

  return null;
}

export function roundCoord(value: number): number {
  return Math.round(value * 1_000_000) / 1_000_000;
}

export function formatCoordinatesDecimal(lat: number, lng: number): string {
  return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}

export function formatCoordinatesCompact(lat: number, lng: number, display?: string): string {
  if (display && display.trim()) {
    return display.trim();
  }
  return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
}

function toDMS(value: number, positiveHemisphere: string, negativeHemisphere: string): string {
  const hemisphere = value >= 0 ? positiveHemisphere : negativeHemisphere;
  const abs = Math.abs(value);
  const degrees = Math.floor(abs);
  const minutesFull = (abs - degrees) * 60;
  const minutes = Math.floor(minutesFull);
  const seconds = (minutesFull - minutes) * 60;
  return `${degrees}°${String(minutes).padStart(2, '0')}'${seconds.toFixed(1)}"${hemisphere}`;
}

export function formatCoordinatesDMS(lat: number, lng: number): string {
  return `${toDMS(lat, 'N', 'S')} · ${toDMS(lng, 'E', 'O')}`;
}

/**
 * Builds a clean Google Maps location query grounded in the artwork's location string.
 */
export function buildLocationQuery(location: string): string {
  const cleaned = location
    .replace(/\s*·\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) {
    return 'Santiago del Estero, Argentina';
  }

  const lower = cleaned.toLowerCase();
  if (lower.includes('argentina')) {
    return cleaned;
  }
  if (lower.includes('santiago del estero') || lower.includes('santiagueño')) {
    const normalized = cleaned.replace(/monte santiagueño/i, 'Santiago del Estero');
    return `${normalized}, Argentina`;
  }
  return `${cleaned}, Santiago del Estero, Argentina`;
}

export type EmbedMapType = 'roadmap' | 'satellite';

export interface MapsEmbedPlaceParams {
  apiKey: string;
  query: string;
  coords?: { lat: number; lng: number } | null;
  mapType?: EmbedMapType;
  zoom?: number;
}

/**
 * Builds a Google Maps Embed API `place` mode URL (unlimited free usage).
 */
export function buildMapsEmbedPlaceUrl({
  apiKey,
  query,
  coords,
  mapType = 'roadmap',
  zoom,
}: MapsEmbedPlaceParams): string {
  const hasValidCoords = Boolean(coords && isValidLatLng(coords.lat, coords.lng));
  const qValue = hasValidCoords
    ? `${coords!.lat},${coords!.lng}`
    : query.trim() || 'Santiago del Estero, Argentina';
  const resolvedZoom = zoom ?? (hasValidCoords ? 15 : 13);

  const params = new URLSearchParams({
    key: apiKey.trim(),
    q: qValue,
    zoom: String(resolvedZoom),
    maptype: mapType,
    language: 'es',
    region: 'AR',
  });

  return `https://www.google.com/maps/embed/v1/place?${params.toString()}`;
}

export function buildGoogleMapsExternalUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat},${lng}`)}`;
}

export function buildGoogleMapsPinUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps?q=${lat.toFixed(4)},${lng.toFixed(4)}`;
}

export function buildGoogleMapsQueryExternalUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    query.trim() || 'Santiago del Estero, Argentina',
  )}`;
}

export function loadAllSavedCoordinates(): Record<string, ArtworkCoordinates> {
  if (typeof window === 'undefined' || !window.localStorage) return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, ArtworkCoordinates>;
    if (!parsed || typeof parsed !== 'object') return {};
    const safe: Record<string, ArtworkCoordinates> = {};
    for (const [id, entry] of Object.entries(parsed)) {
      if (
        entry &&
        typeof entry.lat === 'number' &&
        typeof entry.lng === 'number' &&
        isValidLatLng(entry.lat, entry.lng)
      ) {
        safe[id] = {
          lat: roundCoord(entry.lat),
          lng: roundCoord(entry.lng),
          placeLabel: typeof entry.placeLabel === 'string' ? entry.placeLabel : undefined,
        };
      }
    }
    return safe;
  } catch {
    return {};
  }
}

export function saveArtworkCoordinates(
  artworkId: string,
  coords: ArtworkCoordinates,
): Record<string, ArtworkCoordinates> {
  const current = loadAllSavedCoordinates();
  const next: Record<string, ArtworkCoordinates> = {
    ...current,
    [artworkId]: {
      lat: roundCoord(coords.lat),
      lng: roundCoord(coords.lng),
      placeLabel: coords.placeLabel,
    },
  };
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  return next;
}

export function clearArtworkCoordinates(artworkId: string): Record<string, ArtworkCoordinates> {
  const current = loadAllSavedCoordinates();
  const next = { ...current };
  delete next[artworkId];
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  return next;
}
