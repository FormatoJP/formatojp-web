import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGoogleMapsExternalUrl,
  buildGoogleMapsPinUrl,
  buildGoogleMapsQueryExternalUrl,
  buildLocationQuery,
  buildMapsEmbedPlaceUrl,
  formatCoordinatesCompact,
  formatCoordinatesDMS,
  formatCoordinatesDecimal,
  isValidLatLng,
  parseCoordinatesInput,
} from './coordinates';

test('isValidLatLng validates latitude and longitude bounds', () => {
  assert.equal(isValidLatLng(-27.7875, -64.2597), true);
  assert.equal(isValidLatLng(90, 180), true);
  assert.equal(isValidLatLng(-90, -180), true);
  assert.equal(isValidLatLng(91, 0), false);
  assert.equal(isValidLatLng(0, -181), false);
  assert.equal(isValidLatLng(Number.NaN, -64), false);
});

test('parseCoordinatesInput handles decimal pairs and Google Maps URLs', () => {
  assert.deepEqual(parseCoordinatesInput('-27.7875, -64.2597'), { lat: -27.7875, lng: -64.2597 });
  assert.deepEqual(parseCoordinatesInput('-27.7875 -64.2597'), { lat: -27.7875, lng: -64.2597 });
  assert.deepEqual(
    parseCoordinatesInput('https://www.google.com/maps/@-28.151234,-63.539876,15z'),
    { lat: -28.151234, lng: -63.539876 },
  );
  assert.deepEqual(
    parseCoordinatesInput('https://www.google.com/maps/search/?api=1&query=-27.7834,-64.2642'),
    { lat: -27.7834, lng: -64.2642 },
  );
  assert.equal(parseCoordinatesInput('not coordinates'), null);
  assert.equal(parseCoordinatesInput('95.1, -64.2'), null);
});

test('formatCoordinatesDecimal and formatCoordinatesDMS format cleanly', () => {
  assert.equal(formatCoordinatesDecimal(-27.7875, -64.2597), '-27.78750, -64.25970');
  const dms = formatCoordinatesDMS(-27.7875, -64.2597);
  assert.ok(dms.includes('27°47'));
  assert.ok(dms.includes('S'));
  assert.ok(dms.includes('64°15'));
  assert.ok(dms.includes('O'));
});

test('buildLocationQuery anchors artwork locations to Santiago del Estero, Argentina', () => {
  assert.equal(
    buildLocationQuery('Plaza Libertad · Santiago del Estero'),
    'Plaza Libertad, Santiago del Estero, Argentina',
  );
  assert.equal(
    buildLocationQuery('Parque Aguirre'),
    'Parque Aguirre, Santiago del Estero, Argentina',
  );
  assert.equal(
    buildLocationQuery('Garza, Santiago del Estero'),
    'Garza, Santiago del Estero, Argentina',
  );
  assert.equal(
    buildLocationQuery('Monte santiagueño'),
    'Santiago del Estero, Argentina',
  );
});

test('buildGoogleMapsExternalUrl, buildGoogleMapsPinUrl and buildGoogleMapsQueryExternalUrl produce valid URLs', () => {
  assert.equal(
    buildGoogleMapsExternalUrl(-27.7875, -64.2597),
    'https://www.google.com/maps/search/?api=1&query=-27.7875%2C-64.2597',
  );
  assert.equal(
    buildGoogleMapsPinUrl(-28.8, -63.4167),
    'https://www.google.com/maps?q=-28.8000,-63.4167',
  );
  assert.equal(formatCoordinatesCompact(-28.8, -63.4167), '-28.8000, -63.4167');
  assert.equal(
    formatCoordinatesCompact(-28.8, -63.4167, '-28.8000, -63.4167'),
    '-28.8000, -63.4167',
  );
  assert.equal(
    buildGoogleMapsQueryExternalUrl('Garza, Santiago del Estero, Argentina'),
    'https://www.google.com/maps/search/?api=1&query=Garza%2C%20Santiago%20del%20Estero%2C%20Argentina',
  );
});

test('buildMapsEmbedPlaceUrl constructs Embed API place URLs with location or exact GPS', () => {
  const byLocation = new URL(
    buildMapsEmbedPlaceUrl({
      apiKey: 'TEST_KEY',
      query: 'Garza, Santiago del Estero, Argentina',
    }),
  );
  assert.equal(byLocation.origin + byLocation.pathname, 'https://www.google.com/maps/embed/v1/place');
  assert.equal(byLocation.searchParams.get('key'), 'TEST_KEY');
  assert.equal(byLocation.searchParams.get('q'), 'Garza, Santiago del Estero, Argentina');
  assert.equal(byLocation.searchParams.get('zoom'), '13');
  assert.equal(byLocation.searchParams.get('maptype'), 'roadmap');
  assert.equal(byLocation.searchParams.get('language'), 'es');
  assert.equal(byLocation.searchParams.get('region'), 'AR');
  assert.equal(byLocation.searchParams.get('solution_id'), null);

  const byCoords = new URL(
    buildMapsEmbedPlaceUrl({
      apiKey: 'TEST_KEY',
      query: 'Garza, Santiago del Estero, Argentina',
      coords: { lat: -28.15123, lng: -63.53988 },
      mapType: 'satellite',
    }),
  );
  assert.equal(byCoords.searchParams.get('q'), '-28.15123,-63.53988');
  assert.equal(byCoords.searchParams.get('zoom'), '15');
  assert.equal(byCoords.searchParams.get('maptype'), 'satellite');
  assert.equal(byCoords.searchParams.get('solution_id'), null);
});
