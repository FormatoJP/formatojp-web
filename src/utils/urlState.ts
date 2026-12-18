import { CATALOG, SIZE_KEYS } from '../data/catalog';
import type { SizeKey, TabKey } from '../types';

const VALID_TABS: ReadonlySet<string> = new Set<TabKey>([
  'inicio',
  'autoctono',
  'ciudad-secreta',
  'arma-tu-pared',
  'taller',
  'sobre',
]);

const VALID_SIZES: ReadonlySet<string> = new Set<SizeKey>(SIZE_KEYS);

export interface AppUrlState {
  tab: TabKey;
  artworkId: string | null;
  size: SizeKey | null;
}

export function parseAppUrlState(search: string): AppUrlState {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const rawTab = params.get('tab') || '';
  const rawObra = params.get('obra') || '';
  const rawMedida = params.get('medida') || '';

  const matchedArtwork = rawObra ? CATALOG.find((item) => item.id === rawObra) || null : null;
  const tab: TabKey = VALID_TABS.has(rawTab)
    ? (rawTab as TabKey)
    : matchedArtwork
      ? matchedArtwork.series
      : 'inicio';

  const size: SizeKey | null = VALID_SIZES.has(rawMedida) ? (rawMedida as SizeKey) : null;

  return {
    tab,
    artworkId: matchedArtwork ? matchedArtwork.id : null,
    size,
  };
}

export function buildAppUrlSearch(state: {
  tab: TabKey;
  artworkId?: string | null;
  size?: SizeKey | null;
}): string {
  const params = new URLSearchParams();
  if (state.tab && state.tab !== 'inicio') {
    params.set('tab', state.tab);
  }
  if (state.artworkId) {
    params.set('obra', state.artworkId);
    if (state.size) {
      params.set('medida', state.size);
    }
  }
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export function buildArtworkShareUrl(
  origin: string,
  pathname: string,
  artworkId: string,
  size?: SizeKey | null,
): string {
  const artwork = CATALOG.find((item) => item.id === artworkId);
  const search = buildAppUrlSearch({
    tab: artwork ? artwork.series : 'inicio',
    artworkId,
    size: size || null,
  });
  return `${origin}${pathname}${search}`;
}
