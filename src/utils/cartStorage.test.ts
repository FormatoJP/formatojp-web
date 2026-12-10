import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CART_STORAGE_KEY,
  loadPersistedCartState,
  sanitizePersistedCartState,
  savePersistedCartState,
} from './cartStorage';

test('sanitizePersistedCartState recomputes authoritative prices and drops invalid entries', () => {
  const result = sanitizePersistedCartState({
    shipping: 'exterior',
    payment: 'mercadopago',
    cart: [
      {
        artworkId: 'aut-09',
        size: '40x60',
        finish: 'algarrobo-paspartu',
        unitPrice: 1, // tampered/stale price should be overwritten
        qty: 2,
      },
      {
        artworkId: 'non-existent',
        size: '40x60',
        finish: 'algarrobo-paspartu',
        qty: 1,
      },
      {
        artworkId: 'aut-01',
        size: '50x70',
        finish: 'algarrobo-ahumado',
        qty: 0,
      },
    ],
  });

  assert.equal(result.shipping, 'exterior');
  assert.equal(result.payment, 'mercadopago');
  assert.equal(result.cart.length, 1);
  assert.equal(result.cart[0].title, 'Locomotora 9090');
  assert.equal(result.cart[0].unitPrice, 135000);
  assert.equal(result.cart[0].qty, 2);
});

test('loadPersistedCartState and savePersistedCartState round-trip safely with storage', () => {
  const store = new Map<string, string>();
  const fakeStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
  };

  savePersistedCartState(
    {
      shipping: 'argentina',
      payment: 'transferencia',
      cart: [
        {
          artworkId: 'aut-09',
          title: 'Locomotora 9090',
          seriesLabel: 'Autóctono',
          image: '',
          size: '50x70',
          sizeLabel: '50 × 70 cm',
          finish: 'algarrobo-ahumado',
          finishName: 'Algarrobo Oscuro + Paspartú',
          unitPrice: 185000,
          qty: 1,
        },
      ],
    },
    fakeStorage,
  );

  assert.ok(store.has(CART_STORAGE_KEY));
  const loaded = loadPersistedCartState(fakeStorage);
  assert.equal(loaded.cart.length, 1);
  assert.equal(loaded.cart[0].size, '50x70');
  assert.equal(loaded.cart[0].unitPrice, 185000);

  // Corrupted JSON falls back cleanly
  store.set(CART_STORAGE_KEY, '{not-json');
  const fallback = loadPersistedCartState(fakeStorage);
  assert.equal(fallback.cart.length, 0);
  assert.equal(fallback.shipping, 'argentina');
  assert.equal(fallback.payment, 'transferencia');
});
