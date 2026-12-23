import { CATALOG, FINISH_OPTIONS, SIZE_PRICES } from '../data/catalog';
import { calculateItemPrice } from './pricing';
import type { CartItem, FinishId, PaymentMode, ShippingMode, SizeKey } from '../types';

export const CART_STORAGE_KEY = 'formatojp_cart_v1';

export interface PersistedCartState {
  cart: CartItem[];
  shipping: ShippingMode;
  payment: PaymentMode;
  isGift: boolean;
  giftNote: string;
}

const DEFAULT_CART_STATE: PersistedCartState = {
  cart: [],
  shipping: 'argentina',
  payment: 'transferencia',
  isGift: false,
  giftNote: '',
};

export function sanitizePersistedCartState(raw: unknown): PersistedCartState {
  if (!raw || typeof raw !== 'object') return DEFAULT_CART_STATE;
  const obj = raw as Record<string, unknown>;

  const shipping: ShippingMode = obj.shipping === 'exterior' ? 'exterior' : 'argentina';
  const payment: PaymentMode = obj.payment === 'mercadopago' ? 'mercadopago' : 'transferencia';
  const isGift = obj.isGift === true;
  const giftNote = typeof obj.giftNote === 'string' ? obj.giftNote.slice(0, 140) : '';

  if (!Array.isArray(obj.cart)) {
    return { cart: [], shipping, payment, isGift, giftNote };
  }

  const validItems: CartItem[] = [];
  for (const entry of obj.cart) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as Record<string, unknown>;
    const artwork = CATALOG.find((a) => a.id === item.artworkId);
    const sizeKey = typeof item.size === 'string' ? (item.size as SizeKey) : null;
    const finishId = typeof item.finish === 'string' ? (item.finish as FinishId) : null;
    const qty = typeof item.qty === 'number' && Number.isFinite(item.qty) ? Math.floor(item.qty) : 0;

    if (!artwork || !sizeKey || !SIZE_PRICES[sizeKey] || !finishId || qty <= 0) continue;
    const finishObj = FINISH_OPTIONS.find((f) => f.id === finishId);
    if (!finishObj) continue;

    // Recompute authoritative unit price & labels from current catalog
    const unitPrice = calculateItemPrice(sizeKey, finishId);
    validItems.push({
      artworkId: artwork.id,
      title: artwork.title,
      seriesLabel: artwork.seriesLabel,
      image: artwork.image,
      size: sizeKey,
      sizeLabel: SIZE_PRICES[sizeKey].label,
      finish: finishId,
      finishName: finishObj.name,
      unitPrice,
      qty: Math.min(qty, 20),
    });
  }

  return { cart: validItems, shipping, payment, isGift, giftNote };
}

export function loadPersistedCartState(storage?: Pick<Storage, 'getItem'> | null): PersistedCartState {
  try {
    const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
    if (!target) return DEFAULT_CART_STATE;
    const raw = target.getItem(CART_STORAGE_KEY);
    if (!raw) return DEFAULT_CART_STATE;
    return sanitizePersistedCartState(JSON.parse(raw));
  } catch {
    return DEFAULT_CART_STATE;
  }
}

export function savePersistedCartState(
  state: Omit<PersistedCartState, 'isGift' | 'giftNote'> & Partial<Pick<PersistedCartState, 'isGift' | 'giftNote'>>,
  storage?: Pick<Storage, 'setItem'> | null,
): void {
  try {
    const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
    if (!target) return;
    const payload: PersistedCartState = {
      cart: state.cart,
      shipping: state.shipping,
      payment: state.payment,
      isGift: state.isGift === true,
      giftNote: typeof state.giftNote === 'string' ? state.giftNote.slice(0, 140) : '',
    };
    target.setItem(CART_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota / private-browsing errors gracefully
  }
}
