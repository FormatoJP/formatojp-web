import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUTOCTONO_COUNT,
  CATALOG,
  CIUDAD_SECRETA_COUNT,
  FEATURED_ARTWORKS,
  SIZE_KEYS,
  SIZE_PRICES,
} from '../data/catalog';
import {
  buildOrderSummaryText,
  calculateCartTotals,
  calculateItemPrice,
  calculateSimulatorGeometry,
  calculateTransferPrice,
  filterArtworks,
  getPreferredSizeForArtwork,
  isSizeAvailableForArtwork,
} from './pricing';
import type { CartItem } from '../types';

test('catalog preserves exact collection counts and featured works', () => {
  assert.equal(AUTOCTONO_COUNT, 31);
  assert.equal(CIUDAD_SECRETA_COUNT, 6);
  assert.equal(CATALOG.length, 37);
  assert.equal(FEATURED_ARTWORKS.length, 4);
  assert.equal(SIZE_KEYS.length, 5);

  const catedral = CATALOG.find((item) => item.title === 'Catedral Basílica');
  assert.ok(catedral);
  assert.equal(catedral.series, 'ciudad-secreta');
  assert.equal(catedral.images.length, 2);
  assert.equal(catedral.orientation, 'landscape');

  const expectedNewCiudadSecreta = [
    { id: 'ciu-02', title: 'Atardecer en el Puente', orientation: 'portrait' },
    { id: 'ciu-03', title: 'Paso en Bicicleta', orientation: 'portrait' },
    { id: 'ciu-04', title: 'Cruce al Ocaso', orientation: 'portrait' },
    { id: 'ciu-05', title: 'Tejas y Torre Ibarra', orientation: 'portrait' },
    { id: 'ciu-06', title: 'Copos de Noche', orientation: 'portrait' },
  ] as const;

  for (const spec of expectedNewCiudadSecreta) {
    const found = CATALOG.find((item) => item.id === spec.id);
    assert.ok(found, `Missing ${spec.id}`);
    assert.equal(found.title, spec.title);
    assert.equal(found.series, 'ciudad-secreta');
    assert.equal(found.images.length, 2);
    assert.equal(found.orientation, spec.orientation);
    assert.notEqual(found.images[0], found.images[1]);
  }

  const expectedNewAutoctono = [
    { id: 'aut-18', title: 'Guardián del Naranjal', orientation: 'landscape' },
    { id: 'aut-19', title: 'Tierra Quebrada', orientation: 'portrait' },
    { id: 'aut-20', title: 'Sendero del Monte', orientation: 'portrait' },
    { id: 'aut-21', title: 'Alameda de Eucaliptos', orientation: 'portrait' },
    { id: 'aut-22', title: 'Manos del Telar', orientation: 'portrait' },
    { id: 'aut-23', title: 'Flor del Monte', orientation: 'portrait' },
    { id: 'aut-24', title: 'Pirca y Monte', orientation: 'landscape' },
    { id: 'aut-25', title: 'Tranquera del Monte', orientation: 'portrait' },
    { id: 'aut-26', title: 'Brote en la Salina', orientation: 'landscape' },
    { id: 'aut-27', title: 'Puente de Palos', orientation: 'portrait' },
    { id: 'aut-28', title: 'Vías hacia el Horizonte', orientation: 'portrait' },
    { id: 'aut-29', title: 'Cielo entre Mimbre', orientation: 'portrait' },
    { id: 'aut-30', title: 'Cardón Escultórico', orientation: 'portrait' },
    { id: 'aut-31', title: 'Rancho bajo el Monte', orientation: 'portrait' },
  ] as const;

  for (const spec of expectedNewAutoctono) {
    const found = CATALOG.find((item) => item.id === spec.id);
    assert.ok(found, `Missing ${spec.id}`);
    assert.equal(found.title, spec.title);
    assert.equal(found.series, 'autoctono');
    assert.equal(found.images.length, 2);
    assert.equal(found.orientation, spec.orientation);
    assert.notEqual(found.images[0], found.images[1]);
  }
});

test('calculateItemPrice and calculateTransferPrice handle all 5 sizes and 4 finishes accurately', () => {
  assert.equal(calculateItemPrice('20x30', 'algarrobo-paspartu'), 64900);
  assert.equal(calculateTransferPrice(SIZE_PRICES['20x30'].price), 58400);
  assert.equal(calculateItemPrice('30x40', 'algarrobo-paspartu'), 92000);
  assert.equal(calculateTransferPrice(SIZE_PRICES['30x40'].price), 82800);
  assert.equal(calculateItemPrice('40x60', 'algarrobo-paspartu'), 135000);
  assert.equal(calculateTransferPrice(SIZE_PRICES['40x60'].price), 121500);
  assert.equal(calculateItemPrice('50x70', 'algarrobo-paspartu'), 179000);
  assert.equal(calculateTransferPrice(SIZE_PRICES['50x70'].price), 161100);
  assert.equal(calculateItemPrice('60x80', 'algarrobo-paspartu'), 229000);
  assert.equal(calculateTransferPrice(SIZE_PRICES['60x80'].price), 206100);

  assert.equal(calculateItemPrice('40x60', 'algarrobo-sangre'), Math.round(135000 * 0.95));
  assert.equal(calculateItemPrice('40x60', 'algarrobo-ahumado'), 141000);
  assert.equal(calculateItemPrice('60x80', 'lamina-tubo'), Math.round(229000 * 0.65));
});

test('calculateSimulatorGeometry enforces 25 mm/30 mm and computes single, diptych, and triptych spans', () => {
  const small = calculateSimulatorGeometry('20x30', 'algarrobo-paspartu', 520);
  assert.equal(small.frameThicknessMm, 25);
  assert.equal(small.matCm, 2.5);
  assert.equal(small.totalWidthCm, 30); // 20 + 2*2.5 + 2*2.5
  assert.equal(small.totalHeightCm, 40); // 30 + 2*2.5 + 2*2.5
  assert.equal(small.combinedWidthCm, 30);

  const medium = calculateSimulatorGeometry('40x60', 'algarrobo-paspartu', 520);
  assert.equal(medium.frameThicknessMm, 25);
  assert.equal(medium.matCm, 4.0);
  assert.equal(medium.totalWidthCm, 53); // 40 + 8 + 5
  assert.equal(medium.totalHeightCm, 73); // 60 + 8 + 5

  const diptych = calculateSimulatorGeometry('40x60', 'algarrobo-paspartu', 520, 'diptych');
  assert.equal(diptych.panelCount, 2);
  assert.equal(diptych.gapCm, 8);
  assert.equal(diptych.combinedWidthCm, 53 * 2 + 8); // 114 cm

  const triptych = calculateSimulatorGeometry('30x40', 'algarrobo-paspartu', 520, 'triptych');
  assert.equal(triptych.panelCount, 3);
  assert.equal(triptych.combinedWidthCm, 40 * 3 + 16); // 136 cm

  const large = calculateSimulatorGeometry('50x70', 'algarrobo-ahumado', 520);
  assert.equal(large.frameThicknessMm, 30);
  assert.equal(large.isSmoked, true);
  assert.equal(large.matCm, 4.0);
  assert.equal(large.totalWidthCm, 64); // 50 + 8 + 6

  const xlSangre = calculateSimulatorGeometry('60x80', 'algarrobo-sangre', 520);
  assert.equal(xlSangre.frameThicknessMm, 30);
  assert.equal(xlSangre.matCm, 0);
  assert.equal(xlSangre.totalWidthCm, 66); // 60 + 0 + 6

  const lamina = calculateSimulatorGeometry('60x80', 'lamina-tubo', 520);
  assert.equal(lamina.isLamina, true);
  assert.equal(lamina.frameThicknessMm, 0);
  assert.equal(lamina.framePx, 0);
  assert.equal(lamina.matPaddingPx, 0);
  assert.equal(lamina.totalWidthCm, 60);
});

test('getPreferredSizeForArtwork enforces availableSizes for Limited Editions', () => {
  const limited = CATALOG.find((a) => a.id === 'aut-09')!; // Locomotora 9090 (40x60+)
  assert.equal(isSizeAvailableForArtwork(limited, '20x30'), false);
  assert.equal(isSizeAvailableForArtwork(limited, '30x40'), false);
  assert.equal(isSizeAvailableForArtwork(limited, '40x60'), true);
  assert.equal(getPreferredSizeForArtwork(limited, '20x30'), '40x60');
  assert.equal(getPreferredSizeForArtwork(limited, '50x70'), '50x70');

  const standard = CATALOG.find((a) => a.id === 'aut-02')!;
  assert.equal(isSizeAvailableForArtwork(standard, '20x30'), true);
  assert.equal(getPreferredSizeForArtwork(standard, '20x30'), '20x30');
});

test('calculateCartTotals computes 10% transfer discount and 0 discount for Mercado Pago', () => {
  const sampleCart: CartItem[] = [
    {
      artworkId: 'aut-01',
      title: 'Rey de los cielos',
      seriesLabel: 'Autóctono',
      image: CATALOG[0].image,
      size: '40x60',
      sizeLabel: '40 × 60 cm',
      finish: 'algarrobo-paspartu',
      finishName: 'Algarrobo Natural + Paspartú Blanco',
      unitPrice: 135000,
      qty: 2,
    },
  ];

  const transfer = calculateCartTotals(sampleCart, 'transferencia');
  assert.equal(transfer.subtotal, 270000);
  assert.equal(transfer.discount, 27000);
  assert.equal(transfer.total, 243000);
  assert.equal(transfer.totalCount, 2);

  const mp = calculateCartTotals(sampleCart, 'mercadopago');
  assert.equal(mp.subtotal, 270000);
  assert.equal(mp.discount, 0);
  assert.equal(mp.total, 270000);

  const summary = buildOrderSummaryText(sampleCart, 'argentina', 'transferencia', 'FJP-1234');
  assert.match(summary, /FJP-1234/);
  assert.match(summary, /Rey de los cielos/);
  assert.match(summary, /Descuento 10% OFF/);
  assert.doesNotMatch(summary, /tubo r[íi]gido/i);
});

test('filterArtworks filters Plaza Libertad and Edición Limitada accurately', () => {
  const plaza = filterArtworks(CATALOG, 'ciudad-secreta', 'Plaza Libertad');
  assert.equal(plaza.length, 1);

  const autoctonoLimited = filterArtworks(CATALOG, 'autoctono', 'Edición Limitada');
  assert.equal(autoctonoLimited.length, 4);

  const landscape = calculateSimulatorGeometry('40x60', 'algarrobo-paspartu', 520, 'single', 'landscape');
  assert.equal(landscape.totalWidthCm, 73);
  assert.equal(landscape.totalHeightCm, 53);
});
