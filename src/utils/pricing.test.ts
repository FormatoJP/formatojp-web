import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUTOCTONO_COUNT,
  AUTOCTONO_SEGMENTS,
  CATALOG,
  CIUDAD_SECRETA_COUNT,
  CRAFT_LAYERS,
  FEATURED_ARTWORKS,
  SIZE_KEYS,
  SIZE_PRICES,
} from '../data/catalog';
import {
  buildOrderSummaryText,
  buildOrderWhatsAppUrl,
  calculateCartTotals,
  calculateItemPrice,
  calculateOuterDimensions,
  calculateSimulatorGeometry,
  calculateTransferPrice,
  createCartItemFromConfig,
  filterArtworks,
  getArtworkCardPricingMeta,
  getFilterOptionsForSeries,
  getPreferredSizeForArtwork,
  groupAutoctonoBySegment,
  isSizeAvailableForArtwork,
} from './pricing';
import type { CartItem } from '../types';

test('catalog preserves exact collection counts and featured works', () => {
  assert.equal(AUTOCTONO_COUNT, 50);
  assert.equal(CIUDAD_SECRETA_COUNT, 6);
  assert.equal(CATALOG.length, 56);
  assert.equal(FEATURED_ARTWORKS.length, 4);
  assert.equal(SIZE_KEYS.length, 5);

  const catedral = CATALOG.find((item) => item.title === 'Catedral Basílica');
  assert.ok(catedral);
  assert.equal(catedral.series, 'ciudad-secreta');
  assert.equal(catedral.images.length, 2);
  assert.equal(catedral.orientation, 'landscape');

  const expectedNewCiudadSecreta = [
    { id: 'ciu-02', title: 'Puente Carretero', orientation: 'portrait' },
    { id: 'ciu-03', title: 'Voy por la Pedro', orientation: 'portrait' },
    { id: 'ciu-04', title: 'Cruzando el puente', orientation: 'portrait' },
    { id: 'ciu-05', title: 'La casa y la torre', orientation: 'portrait' },
    { id: 'ciu-06', title: 'Algodón de Azúcar', orientation: 'portrait' },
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
    { id: 'aut-18', title: 'Compañero del naranjal', orientation: 'landscape' },
    { id: 'aut-19', title: 'Piel agrietada', orientation: 'portrait' },
    { id: 'aut-20', title: 'Umbral del monte', orientation: 'portrait' },
    { id: 'aut-21', title: 'Corredor de eucaliptos', orientation: 'portrait' },
    { id: 'aut-22', title: 'La casa en el telar', orientation: 'portrait' },
    { id: 'aut-23', title: 'Color sobre la piedra', orientation: 'portrait' },
    { id: 'aut-24', title: 'Horizonte en calma', orientation: 'landscape' },
    { id: 'aut-25', title: 'Frontera del monte', orientation: 'portrait' },
    { id: 'aut-26', title: 'Vigía del salitral', orientation: 'landscape' },
    { id: 'aut-27', title: 'Otra perspectiva del Salado', orientation: 'portrait' },
    { id: 'aut-28', title: 'Vías hacia el Horizonte', orientation: 'portrait' },
    { id: 'aut-29', title: 'Mirar desde el tejido', orientation: 'portrait' },
    { id: 'aut-30', title: 'Geometría salvaje', orientation: 'portrait' },
    { id: 'aut-31', title: 'Arco de algarrobos', orientation: 'portrait' },
    { id: 'aut-32', title: 'Bebedero de espinas', orientation: 'portrait' },
    { id: 'aut-33', title: 'Brújula de tierra adentro', orientation: 'portrait' },
    { id: 'aut-34', title: 'Último pétalo', orientation: 'portrait' },
    { id: 'aut-35', title: 'A rienda corta', orientation: 'landscape' },
    { id: 'aut-36', title: 'Un alto en el paraje', orientation: 'portrait' },
    { id: 'aut-37', title: 'Brote entre agujas', orientation: 'portrait' },
    { id: 'aut-38', title: 'Alquimia de tintes', orientation: 'portrait' },
    { id: 'aut-39', title: 'Hebra que no se corta', orientation: 'portrait' },
    { id: 'aut-40', title: 'El último botero', orientation: 'portrait' },
    { id: 'aut-41', title: 'Barca en descanso', orientation: 'portrait' },
    { id: 'aut-42', title: 'Flor suspendida', orientation: 'landscape' },
    { id: 'aut-43', title: 'Presencia en el llano', orientation: 'landscape' },
    { id: 'aut-44', title: 'Rumbo a Tintina', orientation: 'landscape' },
    { id: 'aut-45', title: 'Pava', orientation: 'portrait' },
    { id: 'aut-46', title: 'Tres puertas de adobe', orientation: 'landscape' },
    { id: 'aut-47', title: 'Seguir el riel', orientation: 'portrait' },
    { id: 'aut-48', title: 'Acero sobre el Salado', orientation: 'portrait' },
    { id: 'aut-49', title: 'Antes del ruedo', orientation: 'landscape' },
    { id: 'aut-50', title: 'Latido de Figueroa', orientation: 'portrait' },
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

test('calculateItemPrice and calculateTransferPrice handle all 5 sizes and 5 workshop finishes accurately', () => {
  assert.equal(calculateItemPrice('20x30', 'algarrobo-paspartu'), 64900);
  assert.equal(calculateTransferPrice(SIZE_PRICES['20x30'].price), 58400);
  assert.equal(calculateItemPrice('30x40', 'algarrobo-paspartu'), 92000);
  assert.equal(calculateTransferPrice(SIZE_PRICES['30x40'].price), 82800);
  assert.equal(calculateItemPrice('40x60', 'algarrobo-paspartu'), 149000);
  assert.equal(calculateTransferPrice(SIZE_PRICES['40x60'].price), 134100);
  assert.equal(calculateItemPrice('50x70', 'algarrobo-paspartu'), 210000);
  assert.equal(calculateTransferPrice(SIZE_PRICES['50x70'].price), 189000);
  assert.equal(calculateItemPrice('60x80', 'algarrobo-paspartu'), 280000);
  assert.equal(calculateTransferPrice(SIZE_PRICES['60x80'].price), 252000);

  // 2. Marco Claro sin paspartú (-5%)
  assert.equal(calculateItemPrice('40x60', 'algarrobo-sangre'), Math.round(149000 * 0.95));
  // 3. Marco Oscuro + Paspartú (+$6.000 sobre base)
  assert.equal(calculateItemPrice('40x60', 'algarrobo-ahumado'), 155000);
  // 4. Marco Oscuro sin paspartú (+$6.000 sobre Marco Claro sin paspartú)
  assert.equal(
    calculateItemPrice('40x60', 'algarrobo-ahumado-sangre'),
    Math.round(149000 * 0.95) + 6000,
  );
  assert.equal(
    calculateItemPrice('50x70', 'algarrobo-ahumado-sangre'),
    Math.round(210000 * 0.95) + 6000,
  );
  // 5. Lámina sola (-35%)
  assert.equal(calculateItemPrice('60x80', 'lamina-tubo'), Math.round(280000 * 0.65));
});

test('calculateOuterDimensions and calculateSimulatorGeometry enforce +1.5 cm per side (+3 cm total) for all framed finishes', () => {
  // Cualquier opción con marco suma +1,5 cm por lado (+3 cm totales en ancho y alto)
  const small = calculateSimulatorGeometry('20x30', 'algarrobo-paspartu', 520);
  assert.equal(small.frameThicknessCm, 1.5);
  assert.equal(small.frameThicknessMm, 15);
  assert.equal(small.hasPaspartu, true);
  assert.equal(small.isSmoked, false);
  assert.equal(small.innerWidthCm, 20);
  assert.equal(small.innerHeightCm, 30);
  assert.equal(small.totalWidthCm, 23); // 20 + 3
  assert.equal(small.totalHeightCm, 33); // 30 + 3
  assert.equal(small.combinedWidthCm, 23);

  const medium = calculateSimulatorGeometry('40x60', 'algarrobo-paspartu', 520);
  assert.equal(medium.frameThicknessMm, 15);
  assert.equal(medium.totalWidthCm, 43); // 40 + 3
  assert.equal(medium.totalHeightCm, 63); // 60 + 3

  const diptych = calculateSimulatorGeometry('40x60', 'algarrobo-paspartu', 520, 'diptych');
  assert.equal(diptych.panelCount, 2);
  assert.equal(diptych.gapCm, 8);
  assert.equal(diptych.combinedWidthCm, 43 * 2 + 8); // 94 cm

  const triptych = calculateSimulatorGeometry('30x40', 'algarrobo-paspartu', 520, 'triptych');
  assert.equal(triptych.panelCount, 3);
  assert.equal(triptych.combinedWidthCm, 33 * 3 + 16); // 115 cm

  // Marco Oscuro + Paspartú
  const largeDarkMat = calculateSimulatorGeometry('50x70', 'algarrobo-ahumado', 520);
  assert.equal(largeDarkMat.frameThicknessCm, 1.5);
  assert.equal(largeDarkMat.isSmoked, true);
  assert.equal(largeDarkMat.hasPaspartu, true);
  assert.equal(largeDarkMat.innerWidthCm, 50);
  assert.equal(largeDarkMat.innerHeightCm, 70);
  assert.equal(largeDarkMat.totalWidthCm, 53); // 50 + 3
  assert.equal(largeDarkMat.totalHeightCm, 73); // 70 + 3

  // Sin paspartú (Marco Claro y Marco Oscuro): también +1,5 cm por lado (+3 cm totales)
  const xlClaroSangre = calculateSimulatorGeometry('60x80', 'algarrobo-sangre', 520);
  assert.equal(xlClaroSangre.frameThicknessCm, 1.5);
  assert.equal(xlClaroSangre.matCm, 0);
  assert.equal(xlClaroSangre.hasPaspartu, false);
  assert.equal(xlClaroSangre.isSmoked, false);
  assert.equal(xlClaroSangre.totalWidthCm, 63); // 60 + 3
  assert.equal(xlClaroSangre.totalHeightCm, 83); // 80 + 3

  const darkSangre = calculateSimulatorGeometry('50x70', 'algarrobo-ahumado-sangre', 520);
  assert.equal(darkSangre.frameThicknessCm, 1.5);
  assert.equal(darkSangre.matCm, 0);
  assert.equal(darkSangre.hasPaspartu, false);
  assert.equal(darkSangre.isSmoked, true);
  assert.equal(darkSangre.totalWidthCm, 53); // 50 + 3
  assert.equal(darkSangre.totalHeightCm, 73); // 70 + 3

  // Lámina sola: medida exacta de la fotografía (+0 cm)
  const lamina = calculateSimulatorGeometry('60x80', 'lamina-tubo', 520);
  assert.equal(lamina.isLamina, true);
  assert.equal(lamina.frameThicknessCm, 0);
  assert.equal(lamina.frameThicknessMm, 0);
  assert.equal(lamina.framePx, 0);
  assert.equal(lamina.matPaddingPx, 0);
  assert.equal(lamina.totalWidthCm, 60);
  assert.equal(lamina.totalHeightCm, 80);

  const dims50x70Mat = calculateOuterDimensions('50x70', 'algarrobo-paspartu');
  assert.equal(dims50x70Mat.innerLabel, '50 × 70 cm');
  assert.equal(dims50x70Mat.outerLabel, '53 × 73 cm');

  const dims50x70Sangre = calculateOuterDimensions('50x70', 'algarrobo-ahumado-sangre');
  assert.equal(dims50x70Sangre.outerLabel, '53 × 73 cm');

  const dims50x70Lamina = calculateOuterDimensions('50x70', 'lamina-tubo');
  assert.equal(dims50x70Lamina.outerLabel, '50 × 70 cm');
});

test('all 5 catalog sizes are available for every artwork including Limited Editions', () => {
  for (const art of CATALOG) {
    for (const key of SIZE_KEYS) {
      assert.equal(
        isSizeAvailableForArtwork(art, key),
        true,
        `Expected ${key} to be available for ${art.id} (${art.title})`,
      );
    }
  }

  const limited = CATALOG.find((a) => a.id === 'aut-09')!; // Hierro detenido (9090)
  assert.equal(getPreferredSizeForArtwork(limited, '20x30'), '20x30');
  assert.equal(getPreferredSizeForArtwork(limited, '30x40'), '30x40');
  assert.equal(getPreferredSizeForArtwork(limited, '50x70'), '50x70');

  const standard = CATALOG.find((a) => a.id === 'aut-02')!;
  assert.equal(getPreferredSizeForArtwork(limited), '40x60');
  assert.equal(getPreferredSizeForArtwork(standard), '40x60');
  assert.equal(getPreferredSizeForArtwork(standard, '20x30'), '20x30');
});

test('calculateCartTotals computes 10% transfer discount and 0 discount for Mercado Pago', () => {
  const sampleCart: CartItem[] = [
    {
      artworkId: 'aut-01',
      title: 'Ojo en las alturas',
      seriesLabel: 'Autóctono',
      image: CATALOG[0].image,
      size: '40x60',
      sizeLabel: '40 × 60 cm',
      finish: 'algarrobo-paspartu',
      finishName: 'Algarrobo Natural + Paspartú Blanco',
      unitPrice: 149000,
      qty: 2,
    },
  ];

  const transfer = calculateCartTotals(sampleCart, 'transferencia');
  assert.equal(transfer.subtotal, 298000);
  assert.equal(transfer.discount, 29800);
  assert.equal(transfer.total, 268200);
  assert.equal(transfer.totalCount, 2);

  const mp = calculateCartTotals(sampleCart, 'mercadopago');
  assert.equal(mp.subtotal, 298000);
  assert.equal(mp.discount, 0);
  assert.equal(mp.total, 298000);

  const summary = buildOrderSummaryText(sampleCart, 'argentina', 'transferencia', 'FJP-1234');
  assert.match(summary, /FJP-1234/);
  assert.match(summary, /Ojo en las alturas/);
  assert.match(summary, /40 × 60 cm/);
  assert.match(summary, /Algarrobo Natural \+ Paspartú Blanco/);
  assert.match(summary, /Transferencia \(10% OFF\)/);
  assert.match(summary, /Descuento 10% OFF/);
  assert.match(summary, /Monto final: \$268\.200/);
  assert.doesNotMatch(summary, /tubo r[íi]gido/i);

  const directItem = createCartItemFromConfig(CATALOG[0], '50x70', 'algarrobo-ahumado', 1);
  assert.equal(directItem.size, '50x70');
  assert.equal(directItem.sizeLabel, '50 × 70 cm');
  assert.equal(directItem.finish, 'algarrobo-ahumado');
  assert.equal(directItem.unitPrice, 216000);

  const installmentsSummary = buildOrderSummaryText(
    [directItem],
    'argentina',
    'mercadopago',
    'FJP-5678',
  );
  assert.match(installmentsSummary, /FJP-5678/);
  assert.match(installmentsSummary, new RegExp(CATALOG[0].title));
  assert.match(installmentsSummary, /50 × 70 cm/);
  assert.match(installmentsSummary, /Marco Oscuro \+ Paspartú/);
  assert.match(installmentsSummary, /3 cuotas sin interés/);
  assert.match(installmentsSummary, /Monto final: \$216\.000/);
  assert.match(installmentsSummary, /link oficial de pago/i);

  const waUrl = buildOrderWhatsAppUrl([directItem], 'argentina', 'mercadopago', 'FJP-5678');
  assert.ok(waUrl.startsWith('https://wa.me/'));
  const decoded = decodeURIComponent(waUrl.split('?text=')[1] || '');
  assert.equal(decoded, installmentsSummary);
});

test('filterArtworks filters Plaza Libertad and Edición Limitada accurately', () => {
  const plaza = filterArtworks(CATALOG, 'ciudad-secreta', 'Plaza Libertad');
  assert.equal(plaza.length, 1);

  const autoctonoLimited = filterArtworks(CATALOG, 'autoctono', 'Edición Limitada');
  assert.equal(autoctonoLimited.length, 4);

  const landscape = calculateSimulatorGeometry('40x60', 'algarrobo-paspartu', 520, 'single', 'landscape');
  assert.equal(landscape.innerWidthCm, 60);
  assert.equal(landscape.innerHeightCm, 40);
  assert.equal(landscape.totalWidthCm, 63);
  assert.equal(landscape.totalHeightCm, 43);
});

test('Autóctono assigns every artwork to one of 4 thematic segments and supports combined filtering', () => {
  const autoctonoWorks = CATALOG.filter((item) => item.series === 'autoctono');
  const validKeys = new Set(AUTOCTONO_SEGMENTS.map((s) => s.key));

  for (const art of autoctonoWorks) {
    assert.ok(art.segment, `Expected segment on ${art.id} (${art.title})`);
    assert.ok(validKeys.has(art.segment), `Invalid segment ${art.segment} on ${art.id}`);
  }

  const grouped = groupAutoctonoBySegment(autoctonoWorks);
  assert.equal(grouped.length, 4);
  assert.deepEqual(
    grouped.map((g) => ({ label: g.segment.label, count: g.artworks.length })),
    [
      { label: 'Monte, Tierra y Flora', count: 14 },
      { label: 'Oficios', count: 8 },
      { label: 'Arquitectura y Caminos', count: 20 },
      { label: 'Animales', count: 8 },
    ],
  );

  const totalGrouped = grouped.reduce((sum, g) => sum + g.artworks.length, 0);
  assert.equal(totalGrouped, AUTOCTONO_COUNT);

  const options = getFilterOptionsForSeries('autoctono');
  assert.deepEqual(options, [
    'Todas',
    'Monte, Tierra y Flora',
    'Oficios',
    'Arquitectura y Caminos',
    'Animales',
    'Edición Limitada',
  ]);

  const animalesAll = filterArtworks(CATALOG, 'autoctono', 'Animales');
  assert.equal(animalesAll.length, 8);
  assert.ok(animalesAll.some((a) => a.title === 'Antes del ruedo'));
  assert.ok(animalesAll.some((a) => a.title === 'Latido de Figueroa'));

  const animalesWarm = filterArtworks(CATALOG, 'autoctono', 'Animales', 'Calidez y Tierra');
  assert.ok(animalesWarm.length > 0 && animalesWarm.length < animalesAll.length);
  assert.ok(animalesWarm.every((a) => a.atmosphere === 'Calidez y Tierra' && a.segment === 'animales'));
});

test('getArtworkCardPricingMeta computes dynamic starting price, 30x40 wall preview price, and size counts', () => {
  const standardMeta = getArtworkCardPricingMeta(CATALOG[0]);
  assert.equal(standardMeta.minPrice, 64900);
  assert.equal(standardMeta.formattedMinPrice, '$64.900');
  assert.equal(standardMeta.sizeCount, 5);
  assert.equal(standardMeta.summaryText, 'Desde $64.900 · 5 medidas disponibles');
  assert.equal(standardMeta.price30x40, 92000);
  assert.equal(standardMeta.formattedPrice30x40, '$92.000');
  assert.equal(standardMeta.wallPreviewPriceText, '30 × 40 cm · $92.000');

  const subsetArtwork = {
    ...CATALOG[0],
    availableSizes: ['40x60', '50x70', '60x80'] as const,
  };
  const subsetMeta = getArtworkCardPricingMeta({
    ...subsetArtwork,
    availableSizes: [...subsetArtwork.availableSizes],
  });
  assert.equal(subsetMeta.minPrice, 149000);
  assert.equal(subsetMeta.sizeCount, 3);
  assert.equal(subsetMeta.summaryText, 'Desde $149.000 · 3 medidas disponibles');
  assert.equal(subsetMeta.wallPreviewPriceText, null);

  const singleSizeMeta = getArtworkCardPricingMeta({
    ...CATALOG[0],
    availableSizes: ['50x70'],
  });
  assert.equal(singleSizeMeta.summaryText, 'Desde $210.000 · 1 medida disponible');
});

test('CRAFT_LAYERS includes 5 workshop layers with merged backing, sealing, and hanger details in layer 5', () => {
  assert.equal(CRAFT_LAYERS.length, 5);
  for (const [idx, layer] of CRAFT_LAYERS.entries()) {
    assert.equal(layer.num, idx + 1);
    assert.match(layer.imageUrl, /^\/images\/taller\/capa-\d+-[a-z]+\.jpg$/);
    assert.ok(layer.imageAlt.length > 15);
  }
  assert.match(CRAFT_LAYERS[4].desc, /sellado perimetral/i);
  assert.match(CRAFT_LAYERS[4].desc, /herraje met[áa]lico/i);
});

test('all 56 catalog artworks define explicit orientation and horizontal works render landscape', () => {
  for (const art of CATALOG) {
    assert.ok(
      art.orientation === 'portrait' || art.orientation === 'landscape',
      `Missing explicit orientation on ${art.id} (${art.title})`,
    );
  }
  const hierro = CATALOG.find((a) => a.id === 'aut-09')!;
  assert.equal(hierro.orientation, 'landscape');
  const ojo = CATALOG.find((a) => a.id === 'aut-01')!;
  assert.equal(ojo.orientation, 'portrait');

  // Verify strictly linear physical scaling against a 197 cm calibrated wall
  const g20 = calculateSimulatorGeometry('20x30', 'algarrobo-paspartu', 390, 'single', 'portrait', 197);
  const g30 = calculateSimulatorGeometry('30x40', 'algarrobo-paspartu', 390, 'single', 'portrait', 197);
  const g40 = calculateSimulatorGeometry('40x60', 'algarrobo-paspartu', 390, 'single', 'portrait', 197);
  const g50 = calculateSimulatorGeometry('50x70', 'algarrobo-paspartu', 390, 'single', 'portrait', 197);
  const g60 = calculateSimulatorGeometry('60x80', 'algarrobo-paspartu', 390, 'single', 'portrait', 197);
  assert.ok(Math.abs(g60.widthPercent / g20.widthPercent - 63 / 23) < 1e-6);
  assert.ok(Math.abs(g50.widthPercent / g30.widthPercent - 53 / 33) < 1e-6);
  assert.ok(g20.widthPercent < g30.widthPercent && g30.widthPercent < g40.widthPercent);
  assert.ok(g40.widthPercent < g50.widthPercent && g50.widthPercent < g60.widthPercent);
});
